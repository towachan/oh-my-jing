import { runCommand } from './exec.js'

function parseJsonLines(stdout) {
  const rows = []
  for (const raw of stdout.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    try { rows.push(JSON.parse(line)) } catch {}
  }
  return rows
}

async function collectResult(signal, runtime) {
  if (runtime === null || runtime === undefined) return { rows: [], missing: false }
  const rows = []
  const ps = await runCommand(runtime, ['ps', '--format', '{{json .}}'], { timeout: 5000, signal })
  if (!ps.ok) {
    return { rows: [], missing: ps.error?.code === 'ENOENT' }
  }
  for (const item of parseJsonLines(ps.stdout)) {
    const names = Array.isArray(item.Names) ? item.Names.join(', ') : item.Names
    const ports = item.Ports === undefined || item.Ports === null
      ? ''
      : (typeof item.Ports === 'string' ? item.Ports : JSON.stringify(item.Ports))
    rows.push({
      name: typeof names === 'string' ? names : '',
      state: typeof item.State === 'string' ? item.State : '',
      status: typeof item.Status === 'string' ? item.Status : '',
      image: typeof item.Image === 'string' ? item.Image : '',
      ports,
    })
  }
  const stats = new Map()
  if (rows.length > 0) {
    const statResult = await runCommand(runtime, ['stats', '--no-stream', '--format', '{{json .}}'], { timeout: 6000, signal })
    if (statResult.ok) {
      for (const item of parseJsonLines(statResult.stdout)) {
        stats.set(typeof item.Name === 'string' ? item.Name : '', {
          cpu_percent: typeof item.CPUPerc === 'string' ? item.CPUPerc : '',
          mem_usage: typeof item.MemUsage === 'string' ? item.MemUsage : '',
          mem_percent: typeof item.MemPerc === 'string' ? item.MemPerc : '',
        })
      }
    }
  }
  return { rows: rows.map((row) => Object.assign(row, stats.get(row.name) ?? {})), missing: false }
}

export async function collectContainers(signal, runtime = 'docker') {
  return (await collectResult(signal, runtime)).rows
}

/** Background 5s cache so HTTP requests never wait on `docker stats`. */
export function createContainerCache({ config, env = process.env, logger } = {}) {
  const disabled = env.OH_MY_JING_MONITOR_DISABLE_BG === '1'
  const runtime = config?.containerRuntime === undefined ? 'docker' : config.containerRuntime
  const intervalMs = config?.containersMs ?? 5000
  let rows = []
  let ready = runtime === null
  let missing = false
  let timer = null
  let controller = null
  let stopped = false
  let inFlight = null

  const warn = (message) => { try { logger?.warn?.(message) } catch {} }

  const refresh = () => {
    if (stopped) return Promise.resolve()
    if (inFlight !== null) return inFlight
    const local = new AbortController()
    controller = local
    inFlight = collectResult(local.signal, runtime)
      .then((result) => {
        if (stopped) return
        rows = result.rows
        missing = result.missing
        ready = true
      })
      .catch((error) => { if (!stopped && error?.name !== 'AbortError') warn(`system-monitor: containers failed: ${error?.message ?? error}`) })
      .finally(() => {
        if (controller === local) controller = null
        inFlight = null
      })
    return inFlight
  }

  const schedule = (delay) => {
    if (stopped || disabled || runtime === null) return
    if (timer !== null) clearTimeout(timer)
    timer = setTimeout(async () => {
      timer = null
      await refresh()
      schedule(missing ? 60000 : intervalMs)
    }, delay)
  }

  return {
    start() {
      if (stopped || disabled || runtime === null) return
      schedule(0)
    },
    pause() {
      if (timer !== null) clearTimeout(timer)
      timer = null
      controller?.abort()
      controller = null
    },
    stop() {
      stopped = true
      if (timer !== null) clearTimeout(timer)
      timer = null
      controller?.abort()
      controller = null
    },
    containers: () => rows.slice(),
    ready: () => ready,
    refresh,
  }
}
