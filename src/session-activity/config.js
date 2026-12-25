import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { isRecord } from './util.js'

export const DEFAULT_CONFIG = Object.freeze({
  storageDir: null,
  maxItemsPerSession: 500,
  maxSessionBytes: 1024 * 1024,
  maxItemBytes: 32 * 1024,
  maxSessions: 500,
})

const ALLOWED_KEYS = new Set(Object.keys(DEFAULT_CONFIG))

function requirePositiveInt(field, value) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw new TypeError(`dsh-session-activity: ${field} must be a positive integer`)
  }
  return value
}

export function resolveConfig(raw) {
  if (raw === undefined || raw === null) return { ...DEFAULT_CONFIG }
  if (!isRecord(raw)) {
    throw new TypeError('dsh-session-activity: plugin config must be an object')
  }
  for (const key of Object.keys(raw)) {
    if (!ALLOWED_KEYS.has(key)) {
      throw new TypeError(`dsh-session-activity: unknown config key "${key}"`)
    }
  }
  let storageDir = null
  if (raw.storageDir !== undefined && raw.storageDir !== null) {
    if (typeof raw.storageDir !== 'string' || raw.storageDir.trim() === '') {
      throw new TypeError('dsh-session-activity: storageDir must be a non-empty string or null')
    }
    storageDir = raw.storageDir.trim()
  }
  const maxItemsPerSession = raw.maxItemsPerSession === undefined
    ? DEFAULT_CONFIG.maxItemsPerSession
    : requirePositiveInt('maxItemsPerSession', raw.maxItemsPerSession)
  const maxSessionBytes = raw.maxSessionBytes === undefined
    ? DEFAULT_CONFIG.maxSessionBytes
    : requirePositiveInt('maxSessionBytes', raw.maxSessionBytes)
  const maxItemBytes = raw.maxItemBytes === undefined
    ? DEFAULT_CONFIG.maxItemBytes
    : requirePositiveInt('maxItemBytes', raw.maxItemBytes)
  const maxSessions = raw.maxSessions === undefined
    ? DEFAULT_CONFIG.maxSessions
    : requirePositiveInt('maxSessions', raw.maxSessions)
  if (maxItemBytes > maxSessionBytes) {
    throw new TypeError('dsh-session-activity: maxItemBytes must not exceed maxSessionBytes')
  }
  return { storageDir, maxItemsPerSession, maxSessionBytes, maxItemBytes, maxSessions }
}

/**
 * Resolve the plugin-owned JSON directory. `ctx.dshPath` is a path-joining
 * function (not a string); the environment fallback keeps isolated tests and
 * non-standard hosts working.
 */
export function resolveDataDir(ctx, config) {
  if (typeof config.storageDir === 'string' && config.storageDir !== '') {
    return resolve(config.storageDir)
  }
  let dshPath
  try {
    dshPath = typeof ctx?.get === 'function' ? ctx.get('dshPath') : undefined
  } catch {
    dshPath = undefined
  }
  if (typeof dshPath === 'function') {
    try {
      const resolved = dshPath('state', 'session-activity')
      if (typeof resolved === 'string' && resolved !== '') return resolve(resolved)
    } catch { /* fall through to the env fallback */ }
  }
  const home = typeof process.env.DSH_HOME === 'string' && process.env.DSH_HOME !== ''
    ? process.env.DSH_HOME
    : join(homedir(), '.dsh')
  return resolve(join(home, 'state', 'session-activity'))
}
