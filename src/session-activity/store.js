import { randomUUID } from 'node:crypto'
import { chmod, mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import { DEFAULT_CONFIG } from './config.js'
import { isRecord } from './util.js'

export const ACTIVITY_STATUSES = Object.freeze([
  'running', 'attention', 'waiting', 'done', 'failed', 'canceled', 'inactive',
])
const ACTIVE_STATUSES = new Set(['running', 'attention', 'waiting'])
const SESSION_ID_RE = /^[A-Za-z0-9._-]{1,128}$/
const STORE_VERSION = 1

export function isValidSessionId(value) {
  return typeof value === 'string' && value !== '.' && value !== '..' && SESSION_ID_RE.test(value)
}

function singleLine(value, max) {
  if (typeof value !== 'string') return undefined
  const text = value.replace(/\s+/g, ' ').trim()
  if (text === '') return undefined
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function multiLine(value, max) {
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  if (text === '') return undefined
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function boundedList(value, normalize, maxEntries) {
  if (!Array.isArray(value)) return undefined
  const out = []
  for (const entry of value) {
    if (out.length >= maxEntries) break
    const text = normalize(entry)
    if (text !== undefined) out.push(text)
  }
  return out.length > 0 ? out : undefined
}

function byteLength(value) {
  return Buffer.byteLength(JSON.stringify(value), 'utf8')
}

/**
 * Validate and normalize one producer item. Returns null for structurally
 * invalid input; over-long content is trimmed to the configured byte budget.
 */
export function normalizeItem(input, { now = () => Date.now(), limits = DEFAULT_CONFIG, fallbackTime } = {}) {
  if (!isRecord(input)) return null
  const id = singleLine(input.id, 200)
  const source = singleLine(input.source, 64)
  const status = typeof input.status === 'string' && ACTIVITY_STATUSES.includes(input.status)
    ? input.status
    : undefined
  const text = singleLine(input.text, 300)
  if (id === undefined || source === undefined || status === undefined || text === undefined) return null

  const item = {
    id,
    source,
    status,
    text,
    time: typeof input.time === 'number' && Number.isFinite(input.time) && input.time >= 0
      ? Math.round(input.time)
      : (typeof fallbackTime === 'number' && Number.isFinite(fallbackTime) ? fallbackTime : now()),
  }
  const statusText = singleLine(input.statusText, 120)
  if (statusText !== undefined) item.statusText = statusText
  const description = boundedList(input.description, entry => singleLine(entry, 300), 8)
  if (description !== undefined) item.description = description
  const lines = boundedList(input.lines, entry => multiLine(entry, 500), 30)
  if (lines !== undefined) item.lines = lines
  if (typeof input.durationMs === 'number' && Number.isFinite(input.durationMs) && input.durationMs >= 0) {
    item.durationMs = Math.round(input.durationMs)
  }

  if (byteLength(item) > limits.maxItemBytes) {
    while (item.lines !== undefined && byteLength(item) > limits.maxItemBytes && item.lines.length > 0) {
      item.lines = item.lines.slice(0, -1)
      if (item.lines.length === 0) delete item.lines
    }
    while (item.description !== undefined && byteLength(item) > limits.maxItemBytes && item.description.length > 0) {
      item.description = item.description.slice(0, -1)
      if (item.description.length === 0) delete item.description
    }
    if (byteLength(item) > limits.maxItemBytes) {
      item.text = singleLine(item.text, 120) ?? item.text
    }
    if (byteLength(item) > limits.maxItemBytes) return null
  }
  return item
}

function removeOldest(items) {
  const sorted = [...items].sort((left, right) => left.time - right.time)
  const settledIndex = sorted.findIndex(item => !ACTIVE_STATUSES.has(item.status))
  sorted.splice(settledIndex >= 0 ? settledIndex : 0, 1)
  return sorted
}

/** Apply count and serialized-byte limits, dropping old settled items first. */
export function trimItems(items, limits) {
  let next = [...items].sort((left, right) => left.time - right.time)
  while (next.length > limits.maxItemsPerSession) {
    next = removeOldest(next)
  }
  while (next.length > 0 && byteLength({ items: next }) > limits.maxSessionBytes) {
    next = removeOldest(next)
  }
  return next
}

function cloneItem(item) {
  return structuredClone(item)
}

function cloneItems(items) {
  return items.map(cloneItem)
}

/**
 * Per-session activity store. Writes are serialized per session and published
 * through atomic temp-file renames; every persistence failure is logged and
 * swallowed so callers never fail because display metadata could not be saved.
 */
export function createSessionActivityStore({
  dir,
  limits = DEFAULT_CONFIG,
  logger,
  runId = randomUUID(),
  now = () => Date.now(),
}) {
  if (typeof dir !== 'string' || dir === '') throw new TypeError('session-activity store requires a directory')
  const root = resolve(dir)
  const effectiveLimits = {
    maxItemsPerSession: limits.maxItemsPerSession ?? DEFAULT_CONFIG.maxItemsPerSession,
    maxSessionBytes: limits.maxSessionBytes ?? DEFAULT_CONFIG.maxSessionBytes,
    maxItemBytes: limits.maxItemBytes ?? DEFAULT_CONFIG.maxItemBytes,
    maxSessions: limits.maxSessions ?? DEFAULT_CONFIG.maxSessions,
  }
  const states = new Map()
  const queues = new Map()
  let closed = false
  const warn = (message) => {
    try { logger?.warn?.(`session-activity: ${message}`) } catch { /* logging must not throw */ }
  }

  const fileFor = (sessionId) => {
    const file = resolve(join(root, `${sessionId}.json`))
    if (!file.startsWith(`${root}${sep}`)) throw new Error('session-activity: path escapes storage root')
    return file
  }

  function serial(sessionId, task) {
    const previous = queues.get(sessionId) ?? Promise.resolve()
    const run = previous.then(task, task)
    const settled = run.catch(() => {})
    queues.set(sessionId, settled)
    void settled.finally(() => {
      if (queues.get(sessionId) === settled) queues.delete(sessionId)
    })
    return run
  }

  async function backupCorrupt(file, sessionId) {
    try {
      await rename(file, `${file}.corrupt-${now()}`)
      warn(`backed up unreadable store for session ${sessionId}`)
    } catch { /* best effort */ }
  }

  function rememberState(sessionId, state) {
    states.set(sessionId, state)
    if (states.size <= effectiveLimits.maxSessions) return
    for (const key of states.keys()) {
      if (states.size <= effectiveLimits.maxSessions) break
      if (key === sessionId || queues.has(key)) continue
      states.delete(key)
    }
  }

  async function loadSession(sessionId) {
    const existing = states.get(sessionId)
    if (existing?.loaded === true) return existing
    const state = { loaded: true, items: new Map(), revision: 0 }
    const file = fileFor(sessionId)
    let raw
    try {
      const info = await stat(file)
      if (!info.isFile() || info.size > effectiveLimits.maxSessionBytes * 2) {
        warn(`ignored oversized or non-file store for session ${sessionId}`)
        rememberState(sessionId, state)
        return state
      }
      raw = await readFile(file, 'utf8')
    } catch (error) {
      if (error?.code !== 'ENOENT') warn(`could not read store for session ${sessionId} (${error?.message ?? error})`)
      rememberState(sessionId, state)
      return state
    }

    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch {
      warn(`store for session ${sessionId} is not valid JSON`)
      await backupCorrupt(file, sessionId)
      rememberState(sessionId, state)
      return state
    }
    if (!isRecord(parsed) || parsed.version !== STORE_VERSION || !Array.isArray(parsed.items)) {
      warn(`store for session ${sessionId} has an unsupported shape`)
      await backupCorrupt(file, sessionId)
      rememberState(sessionId, state)
      return state
    }

    let stale = false
    for (const candidate of parsed.items) {
      const normalized = normalizeItem(candidate, { now, limits: effectiveLimits, fallbackTime: candidate?.time })
      if (normalized === null) continue
      if (parsed.runId !== runId && ACTIVE_STATUSES.has(normalized.status)) {
        normalized.status = 'canceled'
        delete normalized.statusText
        stale = true
      }
      state.items.set(normalized.id, normalized)
    }
    state.items = new Map(trimItems([...state.items.values()], effectiveLimits).map(item => [item.id, item]))
    rememberState(sessionId, state)
    if (stale) await persist(sessionId)
    return state
  }

  async function persist(sessionId) {
    const state = states.get(sessionId)
    if (state === undefined) return false
    const file = fileFor(sessionId)
    const items = trimItems([...state.items.values()], effectiveLimits)
    state.items = new Map(items.map(item => [item.id, item]))
    const payload = {
      version: STORE_VERSION,
      sessionId,
      runId,
      updatedAt: now(),
      items: cloneItems(items),
    }
    const temp = join(root, `.${sessionId}.${randomUUID()}.tmp`)
    try {
      await mkdir(root, { recursive: true, mode: 0o700 })
      await chmod(root, 0o700).catch(() => {})
      await writeFile(temp, JSON.stringify(payload), { mode: 0o600 })
      await rename(temp, file)
      await chmod(file, 0o600).catch(() => {})
      state.revision += 1
    } catch (error) {
      warn(`could not write store for session ${sessionId} (${error?.message ?? error})`)
      await unlink(temp).catch(() => {})
      return false
    }
    await enforceGlobalCap(file)
    return true
  }

  async function enforceGlobalCap(currentFile) {
    let entries
    try {
      entries = await readdir(root, { withFileTypes: true })
    } catch {
      return
    }
    const files = entries
      .filter(entry => entry.isFile() && entry.name.endsWith('.json'))
      .map(entry => ({ file: join(root, entry.name), sessionId: entry.name.slice(0, -5) }))
    if (files.length <= effectiveLimits.maxSessions) return
    const statted = []
    for (const entry of files) {
      try {
        const info = await stat(entry.file)
        statted.push({ ...entry, mtimeMs: info.mtimeMs })
      } catch { /* raced deletion */ }
    }
    statted.sort((left, right) => left.mtimeMs - right.mtimeMs)
    let excess = files.length - effectiveLimits.maxSessions
    for (const entry of statted) {
      if (excess <= 0) break
      if (resolve(entry.file) === resolve(currentFile)) continue
      if (queues.has(entry.sessionId)) continue
      try {
        await unlink(entry.file)
        states.delete(entry.sessionId)
        excess -= 1
      } catch { /* raced deletion */ }
    }
  }

  async function upsertNow(sessionId, input) {
    const state = await loadSession(sessionId)
    const existing = typeof input?.id === 'string' ? state.items.get(input.id) : undefined
    const normalized = normalizeItem(input, {
      now,
      limits: effectiveLimits,
      fallbackTime: existing?.time,
    })
    if (normalized === null) {
      warn(`rejected invalid activity item for session ${sessionId}`)
      return false
    }
    const previous = state.items
    const next = new Map(state.items)
    next.set(normalized.id, normalized)
    const trimmed = trimItems([...next.values()], effectiveLimits)
    state.items = new Map(trimmed.map(item => [item.id, item]))
    const saved = await persist(sessionId)
    if (!saved) state.items = previous
    return saved
  }

  async function listNow(sessionId) {
    const state = await loadSession(sessionId)
    const items = trimItems([...state.items.values()], effectiveLimits)
    return {
      sessionId,
      revision: state.revision,
      runId,
      items: cloneItems(items),
    }
  }

  function upsert(sessionId, input) {
    if (closed || !isValidSessionId(sessionId)) return Promise.resolve(false)
    return serial(sessionId, () => upsertNow(sessionId, input)).catch((error) => {
      warn(`upsert failed for session ${sessionId} (${error?.message ?? error})`)
      return false
    })
  }

  function list(sessionId) {
    if (!isValidSessionId(sessionId)) {
      return Promise.resolve({ sessionId: typeof sessionId === 'string' ? sessionId : '', revision: 0, runId, items: [] })
    }
    return serial(sessionId, () => listNow(sessionId)).catch((error) => {
      warn(`list failed for session ${sessionId} (${error?.message ?? error})`)
      return { sessionId, revision: 0, runId, items: [] }
    })
  }

  async function close() {
    closed = true
    await Promise.allSettled([...queues.values()])
  }

  return { upsert, list, close, runId, dir: root }
}
