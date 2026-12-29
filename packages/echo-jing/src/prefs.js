/** Host-side prefs for Echo Jing. */
import { chmodSync, lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

export const PREFS_DEFAULTS = Object.freeze({
  enabled: false,
  maxChars: 120,
  maxTurns: 3,
  maxInputChars: 4000,
  timeoutMs: 15000,
  maxTokens: 256,
  stopOnNewline: false,
  shortcut: 'ctrl+c',
  triggerMode: 'manual',
  sampleRate: 0.25,
  cooldownMs: 30000,
})

const INT_FIELDS = Object.freeze({
  maxChars: [1, 500],
  maxTurns: [1, 10],
  maxInputChars: [200, 20000],
  timeoutMs: [1000, 120000],
  maxTokens: [16, 2048],
  cooldownMs: [0, 3600000],
})
export const SHORTCUTS = Object.freeze(['ctrl+c', 'off'])
const SHORTCUT_SET = new Set(SHORTCUTS)
export const TRIGGER_MODES = Object.freeze(['manual', 'auto'])
const TRIGGER_MODE_SET = new Set(TRIGGER_MODES)
const KNOWN_KEYS = new Set(['enabled', ...Object.keys(INT_FIELDS), 'stopOnNewline', 'shortcut', 'triggerMode', 'sampleRate'])
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const MAX_PREFS_BYTES = 64 * 1024

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function hasDangerousKeys(value, seen = new Set()) {
  if (value === null || typeof value !== 'object') return false
  if (seen.has(value)) return true
  seen.add(value)
  if (Array.isArray(value)) {
    if (value.some(entry => hasDangerousKeys(entry, seen))) return true
  } else {
    for (const key of Object.getOwnPropertyNames(value)) {
      if (DANGEROUS_KEYS.has(key)) return true
      if (hasDangerousKeys(value[key], seen)) return true
    }
  }
  seen.delete(value)
  return false
}

export class PrefsValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'PrefsValidationError'
    this.code = 'echo-jing/bad-request'
  }
}

function normalizeValue(key, value) {
  if (key === 'enabled' || key === 'stopOnNewline') {
    if (typeof value !== 'boolean') throw new PrefsValidationError(`${key} must be a boolean`)
    return value
  }
  if (key === 'shortcut') {
    if (typeof value !== 'string' || !SHORTCUT_SET.has(value)) throw new PrefsValidationError(`shortcut must be one of ${SHORTCUTS.join(', ')}`)
    return value
  }
  if (key === 'triggerMode') {
    if (typeof value !== 'string' || !TRIGGER_MODE_SET.has(value)) throw new PrefsValidationError(`triggerMode must be one of ${TRIGGER_MODES.join(', ')}`)
    return value
  }
  if (key === 'sampleRate') {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) {
      throw new PrefsValidationError('sampleRate must be a number in [0, 1]')
    }
    return value
  }
  const range = INT_FIELDS[key]
  if (!Array.isArray(range)) throw new PrefsValidationError(`unknown prefs key: ${key}`)
  if (typeof value !== 'number' || !Number.isInteger(value) || value < range[0] || value > range[1]) {
    throw new PrefsValidationError(`${key} must be an integer in [${range[0]}, ${range[1]}]`)
  }
  return value
}

/** Validate a client patch. Unknown keys are ignored; known keys are strict. */
export function normalizePatch(input) {
  if (!isPlainObject(input) || hasDangerousKeys(input)) throw new PrefsValidationError('prefs patch must be a plain object')
  const out = {}
  for (const key of KNOWN_KEYS) {
    if (Object.prototype.hasOwnProperty.call(input, key) && input[key] !== undefined) {
      out[key] = normalizeValue(key, input[key])
    }
  }
  return out
}

/** Normalize a stored object: defaults for missing/invalid values, unknown keys ignored. */
export function normalizeStored(raw) {
  const out = { ...PREFS_DEFAULTS }
  if (!isPlainObject(raw)) return out
  for (const key of KNOWN_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(raw, key)) continue
    try { out[key] = normalizeValue(key, raw[key]) } catch { /* keep default */ }
  }
  return out
}

export function resolvePrefsDir(ctx) {
  try {
    const resolve = typeof ctx?.get === 'function' ? ctx.get('dshHomePath') : undefined
    if (typeof resolve === 'function') {
      const dir = resolve('echo-jing')
      if (typeof dir === 'string' && dir !== '') return dir
    }
  } catch { /* fall through */ }
  const home = typeof process.env.DSH_HOME === 'string' && process.env.DSH_HOME !== ''
    ? process.env.DSH_HOME
    : join(homedir(), '.dsh')
  return join(home, 'echo-jing')
}

export function createPrefsStore({ dir, logger } = {}) {
  if (typeof dir !== 'string' || dir === '') throw new Error('echo-jing prefs store requires a directory')
  const file = join(dir, 'prefs.json')
  const warn = (message) => { try { logger?.warn?.(`echo-jing prefs: ${message}`) } catch {} }

  const load = () => {
    try {
      const dirStat = lstatSync(dir)
      if (!dirStat.isDirectory() || dirStat.isSymbolicLink()) {
        warn('invalid prefs directory; using defaults')
        return { ...PREFS_DEFAULTS }
      }
      const stat = lstatSync(file)
      if (!stat.isFile() || stat.isSymbolicLink() || stat.size <= 0 || stat.size > MAX_PREFS_BYTES) {
        warn('invalid prefs file; using defaults')
        return { ...PREFS_DEFAULTS }
      }
      return normalizeStored(JSON.parse(readFileSync(file, 'utf8')))
    } catch (error) {
      if (error?.code !== 'ENOENT') warn('could not read prefs; using defaults')
      return { ...PREFS_DEFAULTS }
    }
  }

  let prefs = load()

  const save = (next) => {
    mkdirSync(dir, { recursive: true, mode: 0o700 })
    const dirStat = lstatSync(dir)
    if (!dirStat.isDirectory() || dirStat.isSymbolicLink()) throw new Error('echo-jing prefs directory must be a regular directory')
    try { chmodSync(dir, 0o700) } catch {}
    const temp = join(dir, `.prefs-${randomUUID()}.tmp`)
    try {
      writeFileSync(temp, `${JSON.stringify(next, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
      try { chmodSync(temp, 0o600) } catch {}
      renameSync(temp, file)
    } catch (error) {
      try { rmSync(temp, { force: true }) } catch {}
      throw error
    }
  }

  return {
    file,
    get() { return { ...prefs } },
    patch(input) {
      const normalized = normalizePatch(input)
      const next = { ...prefs, ...normalized }
      save(next)
      prefs = next
      return { ...prefs }
    },
    reload() {
      prefs = load()
      return { ...prefs }
    },
  }
}
