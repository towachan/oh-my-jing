// Unit lane for the integrated session-activity host helpers.
import test from 'node:test'
import assert from 'node:assert/strict'
import { attachTurns, createTurnEnricher, turnForTime, turnsFromEvents } from '../src/session-activity/turns.js'
import { createRpcHandler } from '../src/session-activity/rpc.js'
import { DEFAULT_CONFIG } from '../src/session-activity/config.js'
import { resolveConfig } from '../src/session-activity/config.js'
import { createSessionActivityStore, normalizeItem, trimItems } from '../src/session-activity/store.js'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('turn timeline maps item timestamps to the latest started turn, including legacy items', () => {
  const turns = turnsFromEvents([
    { type: 'turn/start', time: 1000, data: { turn: 1 } },
    { type: 'turn/end', time: 2000, data: { turn: 1 } },
    { type: 'turn/start', time: 3000, data: { turn: 2 } },
    { type: 'turn/end', time: 4000, data: { turn: 2 } },
  ])
  assert.equal(turns.length, 2)
  assert.equal(turnForTime(turns, 900), null)
  assert.equal(turnForTime(turns, 1500), 1)
  assert.equal(turnForTime(turns, 2500), 1) // just after a turn end still belongs to it
  assert.equal(turnForTime(turns, 3600), 2)
  const mapped = attachTurns([
    { id: 'a', time: 1500 },
    { id: 'b', time: 3600 },
    { id: 'c', time: 500 },
    { id: 'd', time: 3600, turn: 2 },
  ], turns)
  assert.equal(mapped[0].turn, 1)
  assert.equal(mapped[1].turn, 2)
  assert.equal('turn' in mapped[2], false)
  assert.equal(mapped[3].turn, 2)
})

test('turn enricher reads Session events incrementally and tolerates missing sessions', async () => {
  const calls = []
  const session = {
    seq: 2,
    async readEvents(from, to) {
      calls.push([from, to])
      if (from === 0) return [
        { type: 'turn/start', time: 1000, data: { turn: 1 } },
        { type: 'turn/end', time: 2000, data: { turn: 1 } },
      ]
      return [{ type: 'turn/start', time: 3000, data: { turn: 2 } }]
    },
  }
  const ctx = { get: (name) => name === 'sessions' ? { get: (id) => id === 's1' ? session : undefined } : undefined }
  const enrich = createTurnEnricher(ctx)
  const first = await enrich('s1', [{ id: 'a', time: 1500 }])
  assert.equal(first[0].turn, 1)
  session.seq = 4
  const second = await enrich('s1', [{ id: 'b', time: 3500 }])
  assert.equal(second[0].turn, 2)
  assert.deepEqual(calls, [[0, 2], [2, 4]])
  assert.deepEqual(await enrich('missing', [{ id: 'c', time: 3500 }]), [{ id: 'c', time: 3500 }])
  assert.equal(await enrich.turnKey('missing'), null)
  const brokenCtx = { get: (name) => name === 'sessions' ? { get: () => ({ seq: 2, readEvents: async () => { throw new Error('log unavailable') } }) } : undefined }
  const broken = createTurnEnricher(brokenCtx)
  await assert.rejects(() => broken('s1', [{ id: 'x', time: 1500 }]))
  assert.equal(await broken.turnKey('s1'), null)
})

test('turn enricher falls back to the durable session log for a closed sub-session', async () => {
  let closed = false
  const persistence = {
    async open(id, access) {
      assert.equal(id, 'sub-1')
      assert.equal(access, 'read')
      return {
        async read(offset) {
          assert.equal(offset, 0)
          return { events: [
            { type: 'turn/start', time: 1000, data: { turn: 3 } },
            { type: 'turn/end', time: 2000, data: { turn: 3 } },
          ] }
        },
        async close() { closed = true },
      }
    },
  }
  const ctx = {
    get: (name) => name === 'sessions' ? { get: () => undefined } : name === 'sessionPersistence' ? persistence : undefined,
  }
  const enrich = createTurnEnricher(ctx)
  const items = await enrich('sub-1', [{ id: 'a', time: 1500 }])
  assert.equal(items[0].turn, 3)
  assert.equal(closed, true)
  assert.equal(await enrich.turnKey('sub-1'), '3:1000')
})

test('RPC list adds turn metadata, keeps raw store shape on failure, and stays owner-only', async () => {
  const service = { list: async () => ({ sessionId: 's1', revision: 1, runId: 'r', items: [{ id: 'a', time: 1500 }] }) }
  const handler = createRpcHandler(service, { enrich: async (_id, items) => items.map((item) => ({ ...item, turn: 1 })) })
  const ok = await handler('list', { sessionId: 's1' }, undefined, { principal: { kind: 'owner' } })
  assert.equal(ok.ok, true)
  assert.equal(ok.value.items[0].turn, 1)
  const denied = await handler('list', { sessionId: 's1' }, undefined, { principal: { kind: 'guest' } })
  assert.equal(denied.ok, false)
  assert.equal(denied.error.code, 'session-activity/forbidden')
  const fallback = createRpcHandler(service, { enrich: async () => { throw new Error('no log') } })
  const raw = await fallback('list', { sessionId: 's1' }, undefined, { principal: { kind: 'owner' } })
  assert.equal(raw.ok, true)
  assert.equal('turn' in raw.value.items[0], false)
})

test('capacity defaults and budget truncation preserve command output instead of dropping the whole line', () => {
  assert.equal(DEFAULT_CONFIG.maxItemBytes, 32 * 1024)
  assert.equal(DEFAULT_CONFIG.maxItemsPerSession, 500)
  assert.equal(DEFAULT_CONFIG.maxSessionBytes, 1024 * 1024)
  const output = `${'x'.repeat(1490)}\n${'y'.repeat(500)}`
  const tiny = normalizeItem({
    id: 'a', source: 'source-a', status: 'done', text: 'run_command', time: 1,
    lines: ['  command --flag', output],
  }, { limits: { ...DEFAULT_CONFIG, maxItemBytes: 600 } })
  assert.equal(tiny.lines.length, 2)
  assert.ok(tiny.lines[0].startsWith('  command --flag'))
  assert.ok(tiny.lines[1].endsWith('…'))
  assert.ok(Buffer.byteLength(JSON.stringify(tiny), 'utf8') <= 600)

  // Max observed raw command (6.7KiB) + output (10KiB) with escape-heavy output fits 32KiB.
  const maxItem = normalizeItem({
    id: 'a', source: 'source-a', status: 'done', text: 'run_command · big', time: 1,
    lines: ['c'.repeat(6742), 'a\n'.repeat(5120)],
  })
  assert.equal(maxItem.lines.length, 2)
  assert.ok(maxItem.lines[1].length >= 10239)
  assert.ok(Buffer.byteLength(JSON.stringify(maxItem), 'utf8') <= DEFAULT_CONFIG.maxItemBytes)
})

test('fair trimming removes from the largest source per limiting dimension', () => {
  const item = (id, source, time, pad = 0) => ({
    id, source, status: 'done', text: `${source}-${id}-${'x'.repeat(pad)}`, time,
  })
  const byCount = trimItems([
    item('a1', 'a', 1), item('a2', 'a', 2), item('a3', 'a', 3), item('a4', 'a', 4), item('a5', 'a', 5),
    item('b1', 'b', 1), item('b2', 'b', 2),
  ], { maxItemsPerSession: 4, maxSessionBytes: 10_000 })
  assert.deepEqual(byCount.filter(x => x.source === 'b').map(x => x.id), ['b1', 'b2'])
  assert.deepEqual(byCount.filter(x => x.source === 'a').map(x => x.id), ['a4', 'a5'])

  const bigA = item('a1', 'a', 1, 1000)
  const bigB = item('b1', 'b', 1, 3000)
  const byBytes = trimItems([bigA, bigB], { maxItemsPerSession: 10, maxSessionBytes: 3500 })
  assert.deepEqual(byBytes.map(x => x.id), ['a1'])
})

test('store revisions are monotonic across cache eviction and unchanged short-circuits only in memory', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'oh-my-jing-sa-'))
  try {
    const store = createSessionActivityStore({ dir, limits: DEFAULT_CONFIG, logger: { warn() {} }, runId: 'r1' })
    const input = { id: 'one', source: 'source-a', status: 'done', text: 'read_file', time: 1000, lines: ['a\nb'] }
    assert.equal(await store.upsert('s1', input), true)
    const first = await store.list('s1')
    const withItems = await store.list('s1', { sinceRevision: first.revision, sinceRunId: 'r1' })
    assert.equal(withItems.unchanged, true)
    assert.equal('items' in withItems, false)
    const after = await store.list('s1', { sinceRevision: first.revision - 1, sinceRunId: 'r1' })
    assert.ok(Array.isArray(after.items))
    // Same upsert does not advance revision or rewrite.
    const unchangedUpsert = await store.upsert('s1', input)
    assert.equal(unchangedUpsert, true)
    const beforeEvict = await store.list('s1')
    assert.equal(beforeEvict.revision, first.revision)
    for (let index = 0; index < 70; index += 1) await store.list(`filler-${index}`)
    const afterEvict = await store.list('s1')
    assert.notEqual(afterEvict.revision, beforeEvict.revision)
    const stale = await store.list('s1', { sinceRevision: beforeEvict.revision, sinceRunId: 'r1' })
    assert.ok(Array.isArray(stale.items))
    await store.close()

    const restored = createSessionActivityStore({ dir, limits: DEFAULT_CONFIG, logger: { warn() {} }, runId: 'r2' })
    const freshRun = await restored.list('s1', { sinceRevision: afterEvict.revision, sinceRunId: 'r1' })
    assert.ok(Array.isArray(freshRun.items))
    await restored.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('RPC unchanged requires matching turnKey cursor and returns bad-request for partial cursors', async () => {
  let heads = 0
  const service = {
    list: async (_sessionId, options) => {
      if (options !== undefined) {
        heads += 1
        if (options.sinceRevision === 5 && options.sinceRunId === 'r1') {
          return { sessionId: 's1', revision: 5, runId: 'r1', unchanged: true }
        }
      }
      return { sessionId: 's1', revision: 5, runId: 'r1', items: [{ id: 'a', source: 'source-a', status: 'done', text: 'x', time: 1500 }] }
    },
  }
  let turn = '1:1000'
  const handler = createRpcHandler(service, {
    turnKey: async () => turn,
    enrich: async (_sessionId, items) => items.map((item) => ({ ...item, turn: 1 })),
  })
  const owner = { principal: { kind: 'owner' } }
  const full = await handler('list', { sessionId: 's1' }, undefined, owner)
  assert.equal(full.ok, true)
  assert.equal(full.value.turnKey, '1:1000')
  assert.equal(full.value.items[0].turn, 1)
  const same = await handler('list', { sessionId: 's1', sinceRevision: 5, sinceRunId: 'r1', sinceTurnKey: '1:1000' }, undefined, owner)
  assert.equal(same.ok, true)
  assert.equal(same.value.unchanged, true)
  assert.equal('items' in same.value, false)
  assert.equal(heads, 1)
  // New turn timeline invalidates the cursor even when store revision is unchanged.
  turn = '1:1000,2:2000'
  const moved = await handler('list', { sessionId: 's1', sinceRevision: 5, sinceRunId: 'r1', sinceTurnKey: '1:1000' }, undefined, owner)
  assert.equal(moved.ok, true)
  assert.ok(Array.isArray(moved.value.items))
  assert.equal(moved.value.turnKey, '1:1000,2:2000')
  const bad = await handler('list', { sessionId: 's1', sinceRevision: 5 }, undefined, owner)
  assert.equal(bad.ok, false)
  assert.equal(bad.error.code, 'session-activity/bad-request')
})

test('escape-heavy and surrogate-edge truncation stays within budget and never drops the whole line', () => {
  const item = normalizeItem({
    id: 'a', source: 'source-a', status: 'done', text: 'run_command', time: 1,
    lines: ['cmd', '"'.repeat(6000)],
  }, { limits: { ...DEFAULT_CONFIG, maxItemBytes: 5000 } })
  assert.equal(item.lines.length, 2)
  assert.ok(item.lines[1].length > 100)
  assert.ok(item.lines[1].endsWith('…'))
  assert.ok(Buffer.byteLength(JSON.stringify(item), 'utf8') <= 5000)

  const ansi = normalizeItem({
    id: 'a', source: 'source-a', status: 'done', text: 'run_command', time: 1,
    lines: ['cmd', '\u001b'.repeat(2000)],
  }, { limits: { ...DEFAULT_CONFIG, maxItemBytes: 4000 } })
  assert.equal(ansi.lines.length, 2)
  assert.ok(ansi.lines[1].length > 10)
  assert.ok(Buffer.byteLength(JSON.stringify(ansi), 'utf8') <= 4000)

  const clipped = normalizeItem({
    id: 'a', source: 'source-a', status: 'done', text: '😀'.repeat(200), time: 1,
  }, { limits: DEFAULT_CONFIG })
  // text max 300 -> cut at 299 would split an emoji; verify no lone surrogate remains.
  const hasLone = (text) => Buffer.from(text, 'utf8').toString('utf8') !== text
  assert.equal(hasLone(clipped.text), false)
  assert.ok(clipped.text.endsWith('…'))
})

test('LRU keeps hot sessions cached and normalized ids hit no-op; persisted file stays within session cap', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'oh-my-jing-sa2-'))
  try {
    const limits = { ...DEFAULT_CONFIG, maxSessionBytes: 2000 }
    const store = createSessionActivityStore({ dir, limits, logger: { warn() {} }, runId: 'r1' })
    const base = { id: 'one', source: 'source-a', status: 'done', text: 'read_file', time: 1000 }
    assert.equal(await store.upsert('hot', base), true)
    const hot = await store.list('hot')
    for (let index = 0; index < 63; index += 1) await store.list(`filler-${index}`)
    const refreshed = await store.list('hot')
    assert.equal(refreshed.revision, hot.revision)
    await store.list('filler-63')
    const stillHot = await store.list('hot')
    assert.equal(stillHot.revision, hot.revision)

    const before = await store.list('hot')
    assert.equal(await store.upsert('hot', { ...base, id: ' one ' }), true)
    const after = await store.list('hot')
    assert.equal(after.revision, before.revision)

    const big = await store.upsert('big', {
      id: 'big', source: 'source-a', status: 'done', text: 'run_command', time: 1,
      lines: ['cmd', 'x'.repeat(5000)],
    })
    assert.equal(big, true)
    const stored = JSON.parse(readFileSync(join(dir, 'big.json'), 'utf8'))
    assert.ok(Buffer.byteLength(JSON.stringify(stored), 'utf8') <= limits.maxSessionBytes)
    await store.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('RPC drops turnKey when enrich throws so the client does not cache a turn-less baseline', async () => {
  const service = { list: async () => ({ sessionId: 's1', revision: 3, runId: 'r1', items: [{ id: 'a', status: 'done', source: 'source-a', text: 'x', time: 1500 }] }) }
  const handler = createRpcHandler(service, {
    turnKey: async () => '1:1000',
    enrich: async () => { throw new Error('transient read failure') },
  })
  const result = await handler('list', { sessionId: 's1' }, undefined, { principal: { kind: 'owner' } })
  assert.equal(result.ok, true)
  assert.equal('turnKey' in result.value, false)
  assert.equal(result.value.items[0].turn, undefined)
})

test('optional icon is validated, preserved and omitted from over-budget items', () => {
  const good = normalizeItem({ id: 'i1', source: 's', status: 'done', text: 't', icon: 'terminal', time: 1 }, { limits: { ...DEFAULT_CONFIG, maxItemBytes: 32 * 1024 } })
  assert.equal(good.icon, 'terminal')
  const bad = normalizeItem({ id: 'i2', source: 's', status: 'done', text: 't', icon: 'toString', time: 1 }, { limits: { ...DEFAULT_CONFIG, maxItemBytes: 32 * 1024 } })
  assert.equal('icon' in bad, false)
  const tiny = normalizeItem({ id: 'i3', source: 's', status: 'done', text: 'hello', icon: 'terminal', time: 1 }, { limits: { ...DEFAULT_CONFIG, maxItemBytes: 70 } })
  assert.ok(tiny !== null && !('icon' in tiny))
})

test('session-activity config rejects invalid values with its own error prefix', () => {
  assert.throws(() => resolveConfig({ maxItemsPerSession: 0 }), /session-activity: maxItemsPerSession/)
  assert.throws(() => resolveConfig({ bogus: 1 }), /session-activity: unknown config key/)
  assert.throws(() => resolveConfig({ maxSessionBytes: 100, maxItemBytes: 200 }), /session-activity: maxItemBytes/)
})
