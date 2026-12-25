// Unit lane for the integrated session-activity host helpers.
import test from 'node:test'
import assert from 'node:assert/strict'
import { attachTurns, createTurnEnricher, turnForTime, turnsFromEvents } from '../src/session-activity/turns.js'
import { createRpcHandler } from '../src/session-activity/rpc.js'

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
