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
const MAX_LINE_ENTRIES = 64
const MAX_LINE_CHARS = 16 * 1024
const MAX_MEMORY_SESSIONS = 64

export function isValidSessionId(value) {
  return typeof value === 'string' && value !== '.' && value !== '..' && SESSION_ID_RE.test(value)
}

function clipText(text, max) {
  if (text.length <= max) return text
  if (max <= 1) return '…'
  let cut = max - 1
  const code = text.charCodeAt(cut - 1)
  if (code >= 0xD800 && code <= 0xDBFF) cut -= 1
  return `${text.slice(0, cut)}…`
}

function singleLine(value, max) {
  if (typeof value !== 'string') return undefined
  const text = value.replace(/\s+/g, ' ').trim()
  if (text === '') return undefined
  return clipText(text, max)
}

function multiLine(value, max) {
  if (typeof value !== 'string') return undefined
  const text = value.replace(/\r\n?/g, '\n').trimEnd()
  if (text.trim() === '') return undefined
  return clipText(text, max)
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
  if (typeof input.icon === 'string') {
    const icon = input.icon.trim()
    if (/^[a-z0-9_-]{1,32}$/.test(icon)) item.icon = icon
  }
  const statusText = singleLine(input.statusText, 120)
  if (statusText !== undefined) item.statusText = statusText
  const description = boundedList(input.description, entry => singleLine(entry, 300), 8)
  if (description !== undefined) item.description = description
  const lines = boundedList(input.lines, entry => multiLine(entry, MAX_LINE_CHARS), MAX_LINE_ENTRIES)
  if (lines !== undefined) item.lines = lines
  if (typeof input.durationMs === 'number' && Number.isFinite(input.durationMs) && input.durationMs >= 0) {
    item.durationMs = Math.round(input.durationMs)
  }

  const fitted = fitItemToBudget(item, limits.maxItemBytes)
  return fitted
}

function fitEntryToBudget(item, list, index, maxBytes) {
  const chars = Array.from(list[index])
  let low = 0
  let high = chars.length
  let best = null
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    const candidate = `${chars.slice(0, mid).join('')}${mid < chars.length ? '…' : ''}`
    list[index] = candidate
    if (byteLength(item) <= maxBytes) {
      best = candidate
      low = mid + 1
    } else {
      high = mid - 1
    }
  }
  if (best === null) return false
  list[index] = best
  return true
}

function trimStringList(item, key, maxBytes) {
  const list = item[key]
  if (list === undefined) return
  let guard = 0
  while (list.length > 0 && byteLength(item) > maxBytes && guard < 10000) {
    guard += 1
    const index = list.length - 1
    if (fitEntryToBudget(item, list, index, maxBytes)) {
      if (byteLength(item) <= maxBytes) return
      // The last entry was already as short as possible but the item is still
      // over budget because of earlier content; drop this entry and continue.
      if (list[index] === '') {
        list.splice(index, 1)
        if (list.length === 0) delete item[key]
      }
      continue
    }
    list.splice(index, 1)
    if (list.length === 0) delete item[key]
  }
}

/** Fit an oversized item by trimming the tail of the last detail entries first,
 * preserving the leading command/info text wherever possible. */
function fitItemToBudget(item, maxBytes) {
  if (byteLength(item) <= maxBytes) return item
  trimStringList(item, 'lines', maxBytes)
  trimStringList(item, 'description', maxBytes)
  if (byteLength(item) > maxBytes && item.icon !== undefined) delete item.icon
  if (byteLength(item) > maxBytes) item.text = singleLine(item.text, 120) ?? item.text
  if (byteLength(item) > maxBytes) return null
  return item
}

function groupBySource(entries) {
  const groups = new Map()
  for (const entry of entries) {
    const source = typeof entry.item.source === 'string' ? entry.item.source : ''
    const list = groups.get(source)
    if (list === undefined) groups.set(source, [entry])
    else list.push(entry)
  }
  return groups
}

function groupMetric(entries, mode) {
  let value = 0
  for (const entry of entries) value += mode === 'count' ? 1 : entry.bytes
  return value
}

/** Remove one settled item from the currently largest source (by the limiting
 * dimension); only when every item is active remove the oldest active item from
 * the largest source. This keeps a noisy source from evicting a small source. */
function removeFair(entries, mode, keyOf = (entry) => entry.item) {
  const groups = [...groupBySource(entries).entries()].map(([source, list]) => ({
    source,
    list,
    value: groupMetric(list, mode),
    bytes: list.reduce((sum, entry) => sum + entry.bytes, 0),
    oldest: Math.min(...list.map(entry => entry.item.time)),
  }))
  groups.sort((left, right) => right.value - left.value
    || right.bytes - left.bytes
    || left.oldest - right.oldest
    || String(left.source).localeCompare(String(right.source)))
  const oldestSettled = (list) => [...list]
    .sort((left, right) => left.item.time - right.item.time)
    .find(entry => !ACTIVE_STATUSES.has(entry.item.status))
  for (const group of groups) {
    const victim = oldestSettled(group.list)
    if (victim !== undefined) {
      return {
        entries: entries.filter(entry => entry !== victim),
        removed: keyOf(victim),
        removedBytes: victim.bytes,
      }
    }
  }
  const largest = groups[0]
  if (largest === undefined) return null
  const victim = [...largest.list].sort((left, right) => left.item.time - right.item.time)[0]
  return {
    entries: entries.filter(entry => entry !== victim),
    removed: keyOf(victim),
    removedBytes: victim.bytes,
  }
}

/** Apply count and serialized-byte limits, dropping old settled items from the
 * largest source first per dimension so sources cannot crowd each other out. */
export function trimItems(items, limits) {
  let entries = items.map(item => ({ item, bytes: byteLength(item) + 1 }))
  while (entries.length > limits.maxItemsPerSession) {
    const result = removeFair(entries, 'count')
    if (result === null) break
    entries = result.entries
  }
  let approxBytes = entries.reduce((sum, entry) => sum + entry.bytes, 0)
  while (entries.length > 0 && approxBytes > limits.maxSessionBytes) {
    const result = removeFair(entries, 'bytes')
    if (result === null) break
    entries = result.entries
    approxBytes -= result.removedBytes
  }
  let next = entries.map(entry => entry.item).sort((left, right) => left.time - right.time)
  // One exact serialization pass as a guard for array/meta + persisted store
  // wrapper overhead (version/sessionId/runId/updatedAt).
  const persistedBytes = (items) => byteLength({
    version: STORE_VERSION,
    sessionId: 'x'.repeat(128),
    runId: 'x'.repeat(36),
    updatedAt: 0,
    items,
  })
  let exact = persistedBytes(next)
  while (next.length > 0 && exact > limits.maxSessionBytes) {
    const sized = next.map(item => ({ item, bytes: byteLength(item) + 1 }))
    const result = removeFair(sized, 'bytes', (entry) => entry.item)
    if (result === null) break
    const victim = result.removed
    next = next.filter(item => item !== victim)
    exact = persistedBytes(next)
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
  let revisionCounter = 0
  const nextRevision = () => {
    revisionCounter += 1
    return revisionCounter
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
    states.delete(sessionId)
    states.set(sessionId, state)
    const memoryCap = Math.min(MAX_MEMORY_SESSIONS, effectiveLimits.maxSessions)
    if (states.size <= memoryCap) return
    for (const key of states.keys()) {
      if (states.size <= memoryCap) break
      if (key === sessionId || queues.has(key)) continue
      states.delete(key)
    }
  }

  async function loadSession(sessionId) {
    const existing = states.get(sessionId)
    if (existing?.loaded === true) {
      // Refresh recency so a hot polled session is not evicted as if FIFO.
      if (states.get(sessionId) === existing) {
        states.delete(sessionId)
        states.set(sessionId, existing)
      }
      return existing
    }
    const state = { loaded: true, items: new Map(), revision: nextRevision() }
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
      state.revision = nextRevision()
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
    const normalizedId = singleLine(input?.id, 200)
    const existing = normalizedId === undefined ? undefined : state.items.get(normalizedId)
    const normalized = normalizeItem(input, {
      now,
      limits: effectiveLimits,
      fallbackTime: existing?.time,
    })
    if (normalized === null) {
      warn(`rejected invalid activity item for session ${sessionId}`)
      return false
    }
    if (existing !== undefined && byteLength(existing) === byteLength(normalized)
      && JSON.stringify(existing) === JSON.stringify(normalized)) return true
    const previous = state.items
    const next = new Map(state.items)
    next.set(normalized.id, normalized)
    state.items = next
    const saved = await persist(sessionId)
    if (!saved) state.items = previous
    return saved
  }

  async function listNow(sessionId, options) {
    const state = await loadSession(sessionId)
    if (options !== null && typeof options === 'object'
      && options.sinceRunId === runId && options.sinceRevision === state.revision) {
      return { sessionId, revision: state.revision, runId, unchanged: true }
    }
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

  function list(sessionId, options) {
    if (!isValidSessionId(sessionId)) {
      return Promise.resolve({ sessionId: typeof sessionId === 'string' ? sessionId : '', revision: 0, runId, items: [] })
    }
    return serial(sessionId, () => listNow(sessionId, options)).catch((error) => {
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
