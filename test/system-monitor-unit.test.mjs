// Unit lane for the integrated System Monitor host service.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createSystemMonitor } from '../src/system-monitor/service.js'
import { journalScope } from '../src/system-monitor/journal.js'
import { sensorsSnapshot } from '../src/system-monitor/sensors.js'
import { resolveMonitorConfig, MONITOR_DEFAULTS } from '../src/system-monitor/config.js'

const owner = { principal: { kind: 'owner' } }
const guest = { principal: { kind: 'guest' } }

test('snapshot route exposes the monitor contract, owner auth and read-only headers', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'oh-my-jing-monitor-'))
  const monitor = createSystemMonitor({
    ctx: { get: (name) => name === 'dshHomePath' ? () => dir : undefined },
    env: { ...process.env, OH_MY_JING_MONITOR_DISABLE_BG: '1' },
  })
  try {
    const denied = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/snapshot'), guest)
    assert.equal(denied.status, 403)
    assert.equal(denied.headers.get('cache-control'), 'no-store')
    const response = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/snapshot'), owner)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    const data = await response.json()
    for (const key of ['host', 'cpu', 'memory', 'disks', 'network', 'services_system', 'services_user', 'containers', 'containers_ready', 'sensors', 'updated_at']) {
      assert.ok(key in data, `missing ${key}`)
    }
    assert.ok(data.cpu.count > 0)
    assert.ok(data.memory.total > 0)
    assert.ok(Array.isArray(data.disks))
    assert.ok(Array.isArray(data.services_system))
    assert.equal(typeof data.containers_ready, 'boolean')
    assert.equal(typeof data.updated_at, 'number')
    // Disk percent follows the used/(used+bavail) metric formula (not used/total).
    for (const disk of data.disks) {
      assert.ok(disk.percent >= 0 && disk.percent <= 100)
      assert.ok(disk.used <= disk.total)
    }
    const head = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/snapshot', { method: 'HEAD' }), owner)
    assert.equal(head.status, 200)
    assert.equal((await head.text()).length, 0)
    const post = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/snapshot', { method: 'POST' }), owner)
    assert.equal(post.status, 405)
    const missing = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/nope'), owner)
    assert.equal(missing.status, 404)
  } finally {
    monitor.stop()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('history, processes and journal routes keep validation and local data shapes', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'oh-my-jing-monitor-'))
  const monitor = createSystemMonitor({
    ctx: { get: (name) => name === 'dshHomePath' ? () => dir : undefined },
    env: { ...process.env, OH_MY_JING_MONITOR_DISABLE_BG: '1' },
  })
  try {
    monitor._internal.containers.stop()
    await monitor._internal.history.sampleOnce()
    const historyResponse = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/history?range=1h'), owner)
    assert.equal(historyResponse.status, 200)
    const history = await historyResponse.json()
    assert.ok(Array.isArray(history))
    assert.ok(history.length >= 1)
    assert.ok('ts' in history[0] && 'cpu' in history[0] && 'mem' in history[0] && 'rx' in history[0] && 'tx' in history[0])
    const fallbackHistory = await (await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/history?range=bogus'), owner)).json()
    assert.ok(Array.isArray(fallbackHistory))

    const processesResponse = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/processes'), owner)
    assert.equal(processesResponse.status, 200)
    const processes = await processesResponse.json()
    assert.ok(Array.isArray(processes))
    for (const process of processes) {
      assert.ok(Number.isInteger(process.pid))
      assert.equal(typeof process.cpu, 'number')
      assert.equal(typeof process.mem, 'number')
      assert.equal(typeof process.command, 'string')
    }

    const journalResponse = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/journal?lines=5'), owner)
    assert.equal(journalResponse.status, 200)
    const journal = await journalResponse.json()
    assert.ok(Array.isArray(journal.lines))
    assert.ok(journal.lines.length <= 5)
    assert.ok(journal.scope === 'system' || journal.scope === 'user')
    assert.equal(journal.scope, journalScope())
    assert.equal((await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/journal?unit=-bad'), owner)).status, 400)
    assert.equal((await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/journal?unit=bad unit'), owner)).status, 400)
    assert.equal((await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/journal?lines=abc'), owner)).status, 400)
  } finally {
    monitor.stop()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('background samplers start/stop cleanly without leaving timers or blocking requests', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'oh-my-jing-monitor-'))
  const monitor = createSystemMonitor({
    ctx: { get: (name) => name === 'dshHomePath' ? () => dir : undefined },
    env: { ...process.env },
  })
  try {
    monitor.start()
    const response = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/snapshot'), owner)
    assert.equal(response.status, 200)
    const data = await response.json()
    assert.ok(data.host.hostname.length > 0)
    assert.ok(Array.isArray(data.cpu.per_core))
    monitor.stop()
    // stop is idempotent
    monitor.stop()
    const afterStop = await monitor.handle(new Request('http://local/oh-my-jing/monitor/api/snapshot'), owner)
    assert.equal(afterStop.status, 503)
  } finally {
    monitor.stop()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('generic hwmon scanner returns stable ids, filters noise and handles duplicates', async () => {
  const root = mkdtempSync(join(tmpdir(), 'oh-my-jing-hwmon-'))
  try {
    const chip = (dir, name, files) => {
      const path = join(root, dir)
      mkdirSync(path, { recursive: true })
      writeFileSync(join(path, 'name'), `${name}\n`)
      for (const [file, value] of Object.entries(files)) writeFileSync(join(path, file), `${value}\n`)
    }
    chip('hwmon0', 'chip-a', { temp1_input: 37500, temp1_label: 'Tctl' })
    chip('hwmon1', 'chip-b', {
      temp1_input: 30000, temp1_label: 'Dup',
      temp2_input: 1000, temp2_label: 'Dup',
      temp10_input: 50000, temp10_label: 'Ten',
      temp11_input: 200000, // implausible, skipped
      fan1_input: 1115, fan2_input: 0, fan10_input: 999,
    })
    chip('hwmon2', 'chip-c', { temp1_input: 24250 })
    chip('hwmon3', 'chip-c', { temp1_input: 22750 })
    const sensors = await sensorsSnapshot(root)
    const temps = sensors.items.filter((item) => item.kind === 'temp')
    const fans = sensors.items.filter((item) => item.kind === 'fan')
    assert.ok(Array.isArray(sensors.items))
    assert.equal(sensors.items.every((item) => typeof item.id === 'string' && item.id.includes(':')), true)
    assert.equal(new Set(sensors.items.map((item) => item.id)).size, sensors.items.length)
    assert.deepEqual(temps.map((item) => item.label), ['Tctl', 'Dup', 'Dup', 'Ten', '', ''])
    assert.deepEqual(temps.map((item) => item.value), [37.5, 30, 1, 50, 24.3, 22.8])
    assert.deepEqual(fans.map((item) => item.channel), ['fan1', 'fan10'])
    assert.deepEqual(fans.map((item) => item.value), [1115, 999])
    assert.ok(temps.some((item) => item.channel === 'temp10') && temps.some((item) => item.hwmon === 'hwmon3'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('monitor config validates env/plugin values, clamps idle and supports runtime off', () => {
  const warnings = []
  const logger = { warn: (message) => warnings.push(message) }
  const defaults = resolveMonitorConfig({ env: {}, pluginConfig: undefined, logger })
  assert.deepEqual(defaults, MONITOR_DEFAULTS)
  const configured = resolveMonitorConfig({
    env: { OH_MY_JING_MONITOR_SNAPSHOT_MS: '1000', OH_MY_JING_MONITOR_IDLE_MS: '2000', OH_MY_JING_MONITOR_CONTAINER_RUNTIME: 'off' },
    pluginConfig: { historyMs: 5000, processTop: 20, containerRuntime: 'docker' },
    logger,
  })
  assert.equal(configured.snapshotMs, 1000)
  assert.equal(configured.idleMs, MONITOR_DEFAULTS.idleMs)
  assert.equal(configured.historyMs, 5000)
  assert.equal(configured.processTop, 20)
  assert.equal(configured.containerRuntime, null)
  assert.ok(warnings.some((message) => message.includes('IDLE_MS')))
  const clamped = resolveMonitorConfig({
    env: { OH_MY_JING_MONITOR_SNAPSHOT_MS: '10000', OH_MY_JING_MONITOR_IDLE_MS: '5000' },
    logger,
  })
  assert.equal(clamped.snapshotMs, 10000)
  assert.equal(clamped.idleMs, 20000)
  assert.ok(warnings.some((message) => message.includes('clamping to 20000')))
  const bad = resolveMonitorConfig({
    env: { OH_MY_JING_MONITOR_SNAPSHOT_MS: '10ms', OH_MY_JING_MONITOR_CONTAINER_RUNTIME: '../bad' },
    pluginConfig: { processTop: 0 },
    logger,
  })
  assert.equal(bad.snapshotMs, MONITOR_DEFAULTS.snapshotMs)
  assert.equal(bad.processTop, MONITOR_DEFAULTS.processTop)
  assert.equal(bad.containerRuntime, 'docker')
  assert.ok(warnings.length >= 3)
  const offByPlugin = resolveMonitorConfig({ env: {}, pluginConfig: { containerRuntime: 'none' }, logger })
  assert.equal(offByPlugin.containerRuntime, null)
})
