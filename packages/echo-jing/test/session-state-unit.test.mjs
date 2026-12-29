import test from 'node:test'
import assert from 'node:assert/strict'
import { applyTurnEvent, foldTurnEvents, initialTurnState, isCompletedTurn } from '../src/session-state.js'

test('turn events fold into completed/aborted/running states', () => {
  const events = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  const state = foldTurnEvents(events)
  assert.deepEqual(state, { running: false, lastTurn: 1, lastReason: 'completed' })
  assert.equal(isCompletedTurn(state), true)
})

test('aborted, error, max-tokens, and in-flight turns are not completed', () => {
  for (const reason of ['aborted', 'blocked', 'error', 'max-tokens', 'interrupted', 'forked']) {
    const state = foldTurnEvents([
      { type: 'turn/start', data: { turn: 2 } },
      { type: 'turn/end', data: { turn: 2, reason: { kind: reason } } },
    ])
    assert.equal(isCompletedTurn(state), false, reason)
  }
  const running = applyTurnEvent(initialTurnState(), { type: 'turn/start', data: { turn: 3 } })
  assert.deepEqual(running, { running: true, lastTurn: 3, lastReason: null })
  assert.equal(isCompletedTurn(running), false)
})

test('unrelated events keep the previous state', () => {
  const state = { running: false, lastTurn: 1, lastReason: 'completed' }
  assert.equal(applyTurnEvent(state, { type: 'user/message', data: {} }), state)
  assert.equal(applyTurnEvent(state, null), state)
  assert.equal(isCompletedTurn(initialTurnState()), false)
  assert.equal(isCompletedTurn(null), false)
})
