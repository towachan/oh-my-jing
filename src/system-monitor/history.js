import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export function createHistoryStore({ dbPath, sampler, env = process.env, config, logger } = {}) {
  const disabled = env.OH_MY_JING_MONITOR_DISABLE_BG === '1'
  const sampleIntervalMs = config?.historyMs ?? 10_000
  const retentionSeconds = (config?.retentionHours ?? 24) * 3600
  let db = null
  let timer = null
  let stopped = false
  let lastData = null
  const warn = (message) => { try { logger?.warn?.(message) } catch {} }

  const open = () => {
    if (db !== null) return db
    mkdirSync(dirname(dbPath), { recursive: true })
    const next = new DatabaseSync(dbPath)
    next.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;')
    next.exec(`CREATE TABLE IF NOT EXISTS samples (
      ts INTEGER PRIMARY KEY,
      cpu REAL, mem REAL, swap REAL,
      rx REAL, tx REAL
    )`)
    db = next
    return db
  }

  const write = (data) => {
    const now = Math.floor(Date.now() / 1000)
    const conn = open()
    const insert = conn.prepare('INSERT OR REPLACE INTO samples(ts, cpu, mem, swap, rx, tx) VALUES(?,?,?,?,?,?)')
    insert.run(now, data.cpu.percent, data.memory.percent, data.memory.swap_percent, data.network.rx_rate, data.network.tx_rate)
    conn.prepare('DELETE FROM samples WHERE ts < ?').run(now - retentionSeconds)
  }

  const sampleOnce = async () => {
    if (stopped) return
    const data = await sampler.snapshot()
    lastData = data
    write(data)
  }

  const schedule = (delay) => {
    if (stopped || disabled) return
    if (timer !== null) clearTimeout(timer)
    timer = setTimeout(async () => {
      timer = null
      try { await sampleOnce() } catch (error) { if (!stopped) warn(`system-monitor: history sample failed: ${error?.message ?? error}`) }
      schedule(sampleIntervalMs)
    }, delay)
  }

  return {
    start() {
      if (stopped || disabled) return
      open()
      schedule(0)
    },
    pause() {
      if (timer !== null) clearTimeout(timer)
      timer = null
    },
    stop() {
      stopped = true
      if (timer !== null) clearTimeout(timer)
      timer = null
      try { db?.close() } catch {}
      db = null
      lastData = null
    },
    async sampleOnce() {
      try { await sampleOnce() } catch (error) { warn(`system-monitor: history sample failed: ${error?.message ?? error}`) }
    },
    query(seconds) {
      try {
        const conn = open()
        const rows = conn.prepare('SELECT ts, cpu, mem, swap, rx, tx FROM samples WHERE ts >= ? ORDER BY ts').all(Math.floor(Date.now() / 1000) - seconds)
        return rows.map((row) => ({ ts: row.ts, cpu: row.cpu, mem: row.mem, swap: row.swap, rx: row.rx, tx: row.tx }))
      } catch (error) {
        warn(`system-monitor: history query failed: ${error?.message ?? error}`)
        return []
      }
    },
    get lastData() { return lastData },
  }
}
