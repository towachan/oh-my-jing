import { randomUUID } from 'node:crypto'
import { chmodSync, lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { MAX_PREFS_BYTES, PREFS_SCHEMA_VERSION, hasDangerousKeys, validatePrefs } from './schema.js'

export function resolvePrefsDir(ctx) {
  try {
    const resolve = typeof ctx?.get === 'function' ? ctx.get('dshHomePath') : undefined
    if (typeof resolve === 'function') {
      const dir = resolve('oh-my-jing')
      if (typeof dir === 'string' && dir !== '') return dir
    }
  } catch {}
  const base = typeof process.env.DSH_HOME === 'string' && process.env.DSH_HOME !== ''
    ? process.env.DSH_HOME
    : join(homedir(), '.dsh')
  return join(base, 'oh-my-jing')
}

export class PrefsError extends Error {
  constructor(status, code, message = code, extra = {}) {
    super(message)
    this.name = 'PrefsError'
    this.status = status
    this.code = code
    this.extra = extra
  }
}

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const snapshot = (state, extra = {}) => ({
  schemaVersion: PREFS_SCHEMA_VERSION,
  revision: state.revision,
  updatedAt: state.updatedAt,
  prefs: state.prefs,
  ...extra,
})
const EMPTY_STATE = () => ({ revision: 0, updatedAt: null, prefs: null })

function validateEnvelope(value) {
  if (!isPlainObject(value) || value.schemaVersion !== PREFS_SCHEMA_VERSION) return false
  if (!Number.isInteger(value.revision) || value.revision < 0) return false
  if (value.updatedAt !== null && typeof value.updatedAt !== 'string') return false
  if (value.prefs !== null && !isPlainObject(value.prefs)) return false
  if (value.prefs !== null) {
    if (hasDangerousKeys(value.prefs)) return false
    try { validatePrefs(value.prefs) } catch { return false }
  }
  return true
}

export function createPrefsStore({ dir, logger } = {}) {
  if (typeof dir !== 'string' || dir === '') throw new Error('prefs store requires a directory')
  const file = join(dir, 'prefs.json')
  let queue = Promise.resolve()
  const warn = (message) => { try { logger?.warn?.(`oh-my-jing prefs: ${message}`) } catch {} }
  const enqueue = (task) => {
    const run = queue.then(task, task)
    queue = run.catch(() => {})
    return run
  }
  const ensureDir = () => {
    mkdirSync(dir, { recursive: true, mode: 0o700 })
    const stat = lstatSync(dir)
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new PrefsError(500, 'invalid-prefs-dir', 'prefs directory must be a regular directory')
    try { chmodSync(dir, 0o700) } catch {}
  }
  const quarantine = () => {
    const target = join(dir, `prefs.json.corrupt-${Date.now()}-${randomUUID().slice(0, 8)}`)
    try {
      renameSync(file, target)
      try { chmodSync(target, 0o600) } catch {}
    } catch (error) {
      throw new PrefsError(500, 'prefs-quarantine-failed', error instanceof Error ? error.message : String(error))
    }
  }
  const readState = () => {
    let stat
    try { stat = lstatSync(file) } catch (error) {
      if (error && error.code === 'ENOENT') return { state: EMPTY_STATE(), exists: false, recovered: false }
      throw new PrefsError(500, 'prefs-read-failed', error instanceof Error ? error.message : String(error))
    }
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) throw new PrefsError(500, 'invalid-prefs-file', 'prefs file is not a regular file')
    if (stat.size > MAX_PREFS_BYTES) {
      quarantine()
      warn('quarantined oversized prefs file')
      return { state: EMPTY_STATE(), exists: false, recovered: true }
    }
    let raw
    try { raw = readFileSync(file, 'utf8') } catch (error) {
      throw new PrefsError(500, 'prefs-read-failed', error instanceof Error ? error.message : String(error))
    }
    let parsed
    try { parsed = JSON.parse(raw) } catch {
      quarantine()
      warn('quarantined corrupt prefs file')
      return { state: EMPTY_STATE(), exists: false, recovered: true }
    }
    if (!validateEnvelope(parsed)) {
      quarantine()
      warn('quarantined invalid prefs file')
      return { state: EMPTY_STATE(), exists: false, recovered: true }
    }
    return { state: { revision: parsed.revision, updatedAt: parsed.updatedAt ?? null, prefs: parsed.prefs }, exists: true, recovered: false }
  }
  const writeState = (state) => {
    ensureDir()
    const payload = JSON.stringify({ schemaVersion: PREFS_SCHEMA_VERSION, revision: state.revision, updatedAt: state.updatedAt, prefs: state.prefs })
    if (Buffer.byteLength(payload, 'utf8') > MAX_PREFS_BYTES) throw new PrefsError(413, 'prefs-too-large', 'prefs file exceeds the size limit')
    const temp = join(dir, `.prefs.${randomUUID()}.tmp`)
    try {
      writeFileSync(temp, payload, { flag: 'wx', mode: 0o600 })
      renameSync(temp, file)
      try { chmodSync(file, 0o600) } catch {}
    } catch (error) {
      try { rmSync(temp, { force: true }) } catch {}
      throw new PrefsError(500, 'prefs-write-failed', error instanceof Error ? error.message : String(error))
    }
  }
  const validate = (value) => {
    try { validatePrefs(value) } catch (error) {
      if (error instanceof PrefsError) throw error
      throw new PrefsError(typeof error?.status === 'number' ? error.status : 400, typeof error?.code === 'string' ? error.code : 'invalid-prefs', error instanceof Error ? error.message : String(error))
    }
  }
  const read = () => {
    const readResult = readState()
    return snapshot(readResult.state, readResult.recovered ? { recovered: true } : {})
  }
  return {
    file,
    get: () => enqueue(() => read()),
    patch: (patch, { baseRevision } = {}) => enqueue(() => {
      validate(patch)
      const current = readState()
      if (Object.keys(patch).length === 0) {
        return snapshot(current.state, current.recovered ? { recovered: true } : {})
      }
      const merged = { ...(isPlainObject(current.state.prefs) ? current.state.prefs : {}), ...patch }
      if (hasDangerousKeys(merged)) throw new PrefsError(400, 'invalid-prefs')
      validate(merged)
      const next = { revision: current.state.revision + 1, updatedAt: new Date().toISOString(), prefs: merged }
      if (typeof baseRevision === 'number' && baseRevision > current.state.revision) {
        // stale client revision: still merge by key, return the latest snapshot.
      }
      writeState(next)
      return snapshot(next)
    }),
    put: (prefs, { onlyIfAbsent = false } = {}) => enqueue(() => {
      validate(prefs)
      const current = readState()
      if (onlyIfAbsent && (current.exists || current.state.revision > 0)) {
        throw new PrefsError(409, 'conflict', 'prefs already exist', { snapshot: snapshot(current.state) })
      }
      const next = { revision: current.state.revision + 1, updatedAt: new Date().toISOString(), prefs: { ...prefs } }
      writeState(next)
      return snapshot(next)
    }),
    close: () => { queue = Promise.resolve() },
  }
}
