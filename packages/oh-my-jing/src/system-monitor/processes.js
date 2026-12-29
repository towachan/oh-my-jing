import { promises as fsp } from 'node:fs'
import { readFileSync } from 'node:fs'
import { runCommand } from './exec.js'

const DEFAULT_CLK_TCK = 100
const PAGE_SIZE = 4096

function readMemTotal() {
  try {
    const match = readFileSync('/proc/meminfo', 'utf8').match(/^MemTotal:\s+(\d+)/m)
    if (match !== null) return Number(match[1]) * 1024
  } catch {}
  return 0
}

function parseStat(text) {
  const close = text.lastIndexOf(')')
  if (close < 2) return null
  const comm = text.slice(text.indexOf('(') + 1, close)
  const rest = text.slice(close + 2).trim().split(/\s+/)
  const utime = Number(rest[11])
  const stime = Number(rest[12])
  const starttime = rest[19]
  if (!Number.isFinite(utime) || !Number.isFinite(stime) || starttime === undefined) return null
  return { comm, ticks: utime + stime, starttime }
}

export function createProcessSampler({ config, logger } = {}) {
  const cacheMs = config?.processCacheMs ?? 2500
  let clkTck = null
  let previousAt = null
  let previous = new Map()
  let cachedAt = 0
  let cached = null
  let inFlight = null
  let stopped = false

  const warn = (message) => { try { logger?.warn?.(message) } catch {} }

  const tickRate = async () => {
    if (clkTck !== null) return clkTck
    const result = await runCommand('getconf', ['CLK_TCK'], { timeout: 1000 })
    const value = result.ok ? Number.parseInt(result.stdout.trim(), 10) : NaN
    clkTck = Number.isInteger(value) && value > 0 ? value : DEFAULT_CLK_TCK
    return clkTck
  }

  const sample = async () => {
    const clk = await tickRate()
    const memTotal = readMemTotal()
    const now = process.hrtime.bigint()
    const dt = previousAt === null ? 0 : Number(now - previousAt) / 1e9
    const nextCpu = new Map()
    const rows = []
    let entries = []
    try {
      entries = (await fsp.readdir('/proc', { withFileTypes: true }))
        .filter((entry) => entry.isDirectory() && /^\d+$/.test(entry.name))
        .map((entry) => entry.name)
    } catch (error) {
      if (!stopped) warn(`system-monitor: /proc unavailable: ${error?.message ?? error}`)
    }
    await Promise.all(entries.map(async (pidText) => {
      const pid = Number(pidText)
      try {
        const [statText, statmText, cmdline] = await Promise.all([
          fsp.readFile(`/proc/${pidText}/stat`, 'utf8'),
          fsp.readFile(`/proc/${pidText}/statm`, 'utf8'),
          fsp.readFile(`/proc/${pidText}/cmdline`, 'utf8'),
        ])
        const stat = parseStat(statText)
        if (stat === null) return
        const pages = Number.parseInt(statmText.trim().split(/\s+/)[1] ?? '0', 10)
        const rssPages = Number.isFinite(pages) ? pages : 0
        const previousEntry = previous.get(pid)
        const validPrevious = previousEntry !== undefined && previousEntry.starttime === stat.starttime
        const cpu = validPrevious && dt > 0
          ? Math.max((stat.ticks - previousEntry.ticks) / clk / dt * 100, 0)
          : 0
        nextCpu.set(pid, { ticks: stat.ticks, starttime: stat.starttime })
        const parts = cmdline.split('\0').filter(Boolean)
        const command = (parts.length > 0 ? parts.join(' ') : (stat.comm || String(pid))).slice(0, 120)
        const mem = memTotal > 0 ? (rssPages * PAGE_SIZE / memTotal) * 100 : 0
        rows.push({
          pid,
          cpu: Math.round(cpu * 10) / 10,
          mem: Math.round(mem * 10) / 10,
          command,
        })
      } catch { /* process exited or is unreadable */ }
    }))
    previous = nextCpu
    previousAt = now
    rows.sort((left, right) => right.cpu - left.cpu || right.mem - left.mem)
    return rows
  }

  return {
    async top(limit = 10) {
      if (stopped) return []
      if (cached !== null && Date.now() - cachedAt < cacheMs) return cached.slice(0, limit)
      if (inFlight === null) {
        inFlight = sample()
          .then((rows) => {
            if (stopped) return []
            cached = rows
            cachedAt = Date.now()
            return rows
          })
          .catch((error) => {
            if (!stopped) warn(`system-monitor: process sample failed: ${error?.message ?? error}`)
            return cached ?? []
          })
          .finally(() => { inFlight = null })
      }
      const rows = await inFlight
      return rows.slice(0, limit)
    },
    stop() {
      stopped = true
      cached = null
      inFlight = null
      previous.clear()
    },
  }
}
