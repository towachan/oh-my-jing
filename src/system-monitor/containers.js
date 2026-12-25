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

export async function collectContainers(signal) {
  const rows = []
  const ps = await runCommand('docker', ['ps', '--format', '{{json .}}'], { timeout: 5000, signal })
  if (ps.ok) {
    for (const item of parseJsonLines(ps.stdout)) {
      rows.push({
        name: typeof item.Names === 'string' ? item.Names : '',
        state: typeof item.State === 'string' ? item.State : '',
        status: typeof item.Status === 'string' ? item.Status : '',
        image: typeof item.Image === 'string' ? item.Image : '',
        ports: typeof item.Ports === 'string' ? item.Ports : '',
      })
    }
  }
  const stats = new Map()
  const statResult = await runCommand('docker', ['stats', '--no-stream', '--format', '{{json .}}'], { timeout: 6000, signal })
  if (statResult.ok) {
    for (const item of parseJsonLines(statResult.stdout)) {
      stats.set(typeof item.Name === 'string' ? item.Name : '', {
        cpu_percent: typeof item.CPUPerc === 'string' ? item.CPUPerc : '',
        mem_usage: typeof item.MemUsage === 'string' ? item.MemUsage : '',
        mem_percent: typeof item.MemPerc === 'string' ? item.MemPerc : '',
      })
    }
  }
  return rows.map((row) => Object.assign(row, stats.get(row.name) ?? {}))
}

/** Background 5s cache so HTTP requests never wait on `docker stats`. */
export function createContainerCache({ env = process.env, logger } = {}) {
  const disabled = env.OH_MY_JING_MONITOR_DISABLE_BG === '1'
  let rows = []
  let ready = false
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
    inFlight = collectContainers(local.signal)
      .then((next) => {
        if (stopped) return
        rows = next
        if (!ready) ready = true
      })
      .catch((error) => { if (!stopped && error?.name !== 'AbortError') warn(`system-monitor: containers failed: ${error?.message ?? error}`) })
      .finally(() => {
        if (controller === local) controller = null
        inFlight = null
      })
    return inFlight
  }

  const schedule = (delay) => {
    if (stopped || disabled) return
    if (timer !== null) clearTimeout(timer)
    timer = setTimeout(async () => {
      timer = null
      await refresh()
      schedule(5000)
    }, delay)
  }

  return {
    start() {
      if (stopped || disabled) return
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
