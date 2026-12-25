import { homedir } from 'node:os'
import { join } from 'node:path'
import { SystemSampler } from './system.js'
import { sensorsSnapshot } from './sensors.js'
import { systemServices, userServices } from './services.js'
import { journalScope, recentJournal } from './journal.js'
import { createContainerCache } from './containers.js'
import { createProcessSampler } from './processes.js'
import { createHistoryStore } from './history.js'
import { resolveMonitorConfig } from './config.js'

const PREFIX = '/oh-my-jing/monitor'
const RANGES = { '1h': 3600, '6h': 21600, '24h': 86400 }
const UNIT_RE = /^[A-Za-z0-9@._:-]{1,128}$/

function resolveDataDir(ctx) {
  try {
    const home = typeof ctx?.get === 'function' ? ctx.get('dshHomePath') : undefined
    if (typeof home === 'function') return home('oh-my-jing', 'monitor')
  } catch {}
  const base = typeof process.env.DSH_HOME === 'string' && process.env.DSH_HOME !== ''
    ? process.env.DSH_HOME
    : join(homedir(), '.dsh')
  return join(base, 'oh-my-jing', 'monitor')
}

function jsonResponse(payload, status = 200, method = 'GET', extra = {}) {
  const body = Buffer.from(JSON.stringify(payload))
  return new Response(method === 'HEAD' ? undefined : body, {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-length': String(body.byteLength),
      'cache-control': 'no-store',
      ...extra,
    },
  })
}

/**
 * A read-only host monitor: async collectors, cached snapshot, SQLite history,
 * and owner-only JSON routes under /oh-my-jing/monitor/api/*.
 */
export function createSystemMonitor({ ctx, env = process.env, pluginConfig, logger } = {}) {
  const config = resolveMonitorConfig({ env, pluginConfig, logger })
  const warn = (message) => {
    const line = String(message).replace(/\s+/g, ' ').trim().slice(0, 400)
    try { logger?.warn?.(line) } catch {}
    console.error(`[oh-my-jing monitor] ${line}`)
  }
  const disabled = env.OH_MY_JING_MONITOR_DISABLE_BG === '1'
  const dataDir = resolveDataDir(ctx)
  const realtimeSampler = new SystemSampler()
  const historySampler = new SystemSampler()
  const containers = createContainerCache({ config, env, logger: { warn } })
  const processes = createProcessSampler({ config, logger: { warn } })
  const history = createHistoryStore({ dbPath: join(dataDir, 'history.sqlite3'), sampler: historySampler, env, config, logger: { warn } })

  let started = false
  let stopped = false
  let active = false
  let snapshotCache = null
  let snapshotInFlight = null
  let timer = null
  let idleTimer = null
  let controller = null

  const buildSnapshot = async (signal) => {
    const [base, servicesSystem, servicesUser, sensors] = await Promise.all([
      realtimeSampler.snapshot(),
      systemServices(signal),
      userServices(signal),
      sensorsSnapshot(),
    ])
    return {
      ...base,
      services_system: servicesSystem,
      services_user: servicesUser,
      containers: containers.containers(),
      containers_ready: containers.ready(),
      sensors,
      updated_at: Math.round(Date.now()) / 1000,
    }
  }

  const refreshSnapshot = () => {
    if (snapshotInFlight !== null) return snapshotInFlight
    const signal = controller?.signal
    const local = new AbortController()
    const combined = signal !== undefined && typeof AbortSignal.any === 'function'
      ? AbortSignal.any([signal, local.signal])
      : local.signal
    const onAbort = () => local.abort()
    signal?.addEventListener('abort', onAbort, { once: true })
    snapshotInFlight = buildSnapshot(combined)
      .then((fresh) => {
        if (!stopped) snapshotCache = fresh
        return fresh
      })
      .finally(() => {
        signal?.removeEventListener('abort', onAbort)
        snapshotInFlight = null
      })
    return snapshotInFlight
  }

  const getSnapshot = async () => {
    if (stopped) return null
    if (snapshotCache !== null) return snapshotCache
    try {
      return await refreshSnapshot()
    } catch (error) {
      if (!stopped) warn(`snapshot failed: ${error?.message ?? error}`)
      return snapshotCache
    }
  }

  const scheduleSnapshot = (delay) => {
    if (stopped || disabled || !active) return
    if (timer !== null) clearTimeout(timer)
    timer = setTimeout(async () => {
      timer = null
      try { await refreshSnapshot() } catch (error) { if (!stopped) warn(`snapshot refresh failed: ${error?.message ?? error}`) }
      scheduleSnapshot(config.snapshotMs)
    }, delay)
  }

  // Background collectors start with the first authorized request and pause
  // after 30s without requests. A disabled monitor front-end therefore leaves
  // the DSH host idle without any timers or subprocesses.
  const activate = () => {
    if (!started || stopped || disabled || active) return
    active = true
    controller = new AbortController()
    containers.start()
    history.start()
    scheduleSnapshot(0)
  }
  const deactivate = () => {
    if (!active) return
    active = false
    if (timer !== null) clearTimeout(timer)
    timer = null
    controller?.abort()
    controller = null
    containers.pause()
    history.pause()
  }
  const touch = () => {
    if (!started || stopped || disabled) return
    if (!active) activate()
    if (idleTimer !== null) clearTimeout(idleTimer)
    idleTimer = setTimeout(() => {
      idleTimer = null
      deactivate()
    }, config.idleMs)
    idleTimer.unref?.()
  }

  const route = async (request, url) => {
    const suffix = url.pathname.startsWith(PREFIX) ? url.pathname.slice(PREFIX.length) : url.pathname
    if (suffix === '/api/snapshot') {
      const value = await getSnapshot()
      if (value === null) return jsonResponse({ error: 'unavailable' }, 503, request.method)
      return jsonResponse(value, 200, request.method)
    }
    if (suffix === '/api/history') {
      const range = url.searchParams.get('range') ?? '1h'
      return jsonResponse(history.query(RANGES[range] ?? RANGES['1h']), 200, request.method)
    }
    if (suffix === '/api/processes') {
      return jsonResponse(await processes.top(config.processTop), 200, request.method)
    }
    if (suffix === '/api/journal') {
      const rawLines = url.searchParams.get('lines') ?? '30'
      const parsed = Number.parseInt(rawLines, 10)
      if (!Number.isInteger(parsed)) return jsonResponse({ error: 'invalid lines' }, 400, request.method)
      const lines = Math.max(1, Math.min(parsed, 200))
      const unit = url.searchParams.get('unit')
      if (unit !== null && (!UNIT_RE.test(unit) || unit.startsWith('-'))) {
        return jsonResponse({ error: 'invalid unit' }, 400, request.method)
      }
      const scope = journalScope()
      const signal = request.signal
      const rows = await recentJournal(lines, unit, { signal, scope })
      return jsonResponse({ lines: rows, scope }, 200, request.method)
    }
    return jsonResponse({ error: 'not found' }, 404, request.method)
  }

  const handle = async (request, peer) => {
    try {
      if (peer?.principal?.kind !== 'owner') return jsonResponse({ error: 'forbidden' }, 403, request.method ?? 'GET')
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return jsonResponse({ error: 'method not allowed' }, 405, request.method, { allow: 'GET, HEAD' })
      }
      if (typeof request.url === 'string' && request.url.includes(`${PREFIX}/api/`)) touch()
      const url = new URL(request.url, 'http://127.0.0.1')
      return await route(request, url)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      warn(`request failed: ${message}`)
      return jsonResponse({ error: 'internal error' }, 500, request?.method ?? 'GET')
    }
  }

  return {
    prefix: PREFIX,
    handle,
    start() {
      if (started || stopped) return
      started = true
    },
    stop() {
      if (stopped) return
      stopped = true
      if (timer !== null) clearTimeout(timer)
      timer = null
      if (idleTimer !== null) clearTimeout(idleTimer)
      idleTimer = null
      active = false
      controller?.abort()
      controller = null
      containers.stop()
      processes.stop()
      history.stop()
      snapshotInFlight = null
    },
    // Exported for unit/integration tests.
    _internal: { buildSnapshot, history, containers, processes, dataDir },
  }
}
