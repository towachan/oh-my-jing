// Unit lane for the integrated System Monitor host service.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createSystemMonitor } from '../src/system-monitor/service.js'
import { journalScope } from '../src/system-monitor/journal.js'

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
