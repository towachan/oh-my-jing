import { readFileSync, promises as fsp } from 'node:fs'
import os from 'node:os'

const round = (value, digits = 1) => {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function readCpuTimes() {
  const lines = readFileSync('/proc/stat', 'utf8').split('\n')
  let total = null
  const cores = []
  for (const line of lines) {
    if (!line.startsWith('cpu')) break
    const parts = line.trim().split(/\s+/)
    if (parts[0] === 'cpu') {
      total = parts.slice(1).map(Number)
    } else if (/^cpu\d+$/.test(parts[0])) {
      cores.push(parts.slice(1).map(Number))
    }
  }
  return { total: total ?? [0], cores }
}

function cpuPercent(prev, curr) {
  const idleOf = (times) => (times[3] ?? 0) + (times[4] ?? 0)
  const totalOf = (times) => times.reduce((sum, value) => sum + (Number.isFinite(value) ? value : 0), 0)
  const totalDelta = totalOf(curr) - totalOf(prev)
  if (totalDelta <= 0) return 0
  const idleDelta = idleOf(curr) - idleOf(prev)
  const busy = Math.max(0, Math.min(totalDelta, totalDelta - idleDelta))
  return round((busy / totalDelta) * 100, 1)
}

function readMemory() {
  const info = new Map()
  for (const line of readFileSync('/proc/meminfo', 'utf8').split('\n')) {
    const match = line.match(/^([^:]+):\s+(\d+)/)
    if (match !== null) info.set(match[1], Number(match[2]) * 1024)
  }
  const total = info.get('MemTotal') ?? 0
  const available = info.has('MemAvailable')
    ? info.get('MemAvailable')
    : (info.get('MemFree') ?? 0) + (info.get('Buffers') ?? 0) + (info.get('Cached') ?? 0)
  const used = Math.max(0, total - available)
  const swapTotal = info.get('SwapTotal') ?? 0
  const swapFree = info.get('SwapFree') ?? 0
  const swapUsed = Math.max(0, swapTotal - swapFree)
  return {
    total,
    used,
    percent: total > 0 ? round((used / total) * 100, 1) : 0,
    swap_total: swapTotal,
    swap_used: swapUsed,
    swap_percent: swapTotal > 0 ? round((swapUsed / swapTotal) * 100, 1) : 0,
  }
}

function decodeMount(value) {
  return value.replace(/\\([0-7]{3})/g, (_match, code) => String.fromCharCode(Number.parseInt(code, 8)))
}

function readMounts() {
  const allowed = new Set(['zfs'])
  try {
    for (const line of readFileSync('/proc/filesystems', 'utf8').split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('nodev ')) continue
      const type = trimmed.split(/\s+/)[0]
      if (type) allowed.add(type)
    }
  } catch {}
  const rows = []
  const seen = new Set()
  try {
    for (const line of readFileSync('/proc/self/mounts', 'utf8').split('\n')) {
      if (!line.trim()) continue
      const [device, rawMount, fstype] = line.split(/\s+/)
      if (!device || !rawMount || !fstype) continue
      if (!allowed.has(fstype)) continue
      if (fstype === '' || fstype === 'squashfs' || fstype === 'tmpfs' || fstype === 'devtmpfs') continue
      const mount = decodeMount(rawMount)
      if (!mount || seen.has(mount)) continue
      seen.add(mount)
      rows.push({ mount, fstype })
    }
  } catch {}
  return rows
}

async function readDisks() {
  const mounts = readMounts()
  const results = await Promise.all(mounts.map(async ({ mount, fstype }) => {
    try {
      const stat = await fsp.statfs(mount)
      const frsize = Number(stat.frsize ?? stat.bsize ?? 0)
      const total = Number(stat.blocks ?? 0) * frsize
      const free = Number(stat.bfree ?? 0) * frsize
      const avail = Number(stat.bavail ?? 0) * frsize
      const used = Math.max(0, total - free)
      const denom = used + avail
      const percent = denom > 0 ? round((used / denom) * 100, 1) : 0
      return { mount, fstype, total, used, percent }
    } catch {
      return null
    }
  }))
  return results.filter(Boolean)
}

function readNetwork() {
  let rx = 0
  let tx = 0
  try {
    const lines = readFileSync('/proc/net/dev', 'utf8').split('\n').slice(2)
    for (const line of lines) {
      const at = line.indexOf(':')
      if (at < 0) continue
      const fields = line.slice(at + 1).trim().split(/\s+/)
      const rxBytes = Number(fields[0])
      const txBytes = Number(fields[8])
      if (Number.isFinite(rxBytes)) rx += rxBytes
      if (Number.isFinite(txBytes)) tx += txBytes
    }
  } catch {}
  return { rx, tx }
}

function readOsName() {
  try {
    for (const line of readFileSync('/etc/os-release', 'utf8').split('\n')) {
      if (!line.startsWith('PRETTY_NAME=')) continue
      return line.slice('PRETTY_NAME='.length).trim().replace(/^"|"$/g, '')
    }
  } catch {}
  return os.type()
}

function readBootTime() {
  try {
    const match = readFileSync('/proc/stat', 'utf8').match(/^btime\s+(\d+)/m)
    if (match !== null) return Number(match[1])
  } catch {}
  return Math.floor(Date.now() / 1000 - os.uptime())
}

/** One sampler owns its previous CPU/network counters so independent pollers do not cut windows. */
export class SystemSampler {
  constructor() {
    this.previousCpu = readCpuTimes()
    this.previousNet = readNetwork()
    this.previousNetAt = process.hrtime.bigint()
  }

  sampleDeltas() {
    const currentCpu = readCpuTimes()
    const overall = cpuPercent(this.previousCpu.total, currentCpu.total)
    const cores = currentCpu.cores.length === this.previousCpu.cores.length
      ? currentCpu.cores.map((times, index) => cpuPercent(this.previousCpu.cores[index], times))
      : currentCpu.cores.map(() => 0)
    this.previousCpu = currentCpu

    const currentNet = readNetwork()
    const now = process.hrtime.bigint()
    const seconds = Math.max(Number(now - this.previousNetAt) / 1e9, 0.001)
    const previous = this.previousNet
    this.previousNet = currentNet
    this.previousNetAt = now
    const network = {
      rx_rate: round(Math.max(currentNet.rx - previous.rx, 0) / seconds, 1),
      tx_rate: round(Math.max(currentNet.tx - previous.tx, 0) / seconds, 1),
      rx_total: currentNet.rx,
      tx_total: currentNet.tx,
    }
    return {
      cpu: { percent: overall, count: cores.length, per_core: cores },
      network,
    }
  }

  async snapshot() {
    const { cpu, network } = this.sampleDeltas()
    return {
      host: {
        hostname: os.hostname(),
        os: readOsName(),
        kernel: os.release(),
        uptime_seconds: Math.max(0, Math.floor(Date.now() / 1000 - readBootTime())),
        load: os.loadavg().map((value) => round(value, 2)),
      },
      cpu,
      memory: readMemory(),
      disks: await readDisks(),
      network,
    }
  }
}
