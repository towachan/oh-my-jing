import test from 'node:test'
import assert from 'node:assert/strict'
import { createAutoGate } from '../src/auto-gate.js'

const input = (overrides = {}) => ({ turn: 1, sampleRate: 1, cooldownMs: 30000, ...overrides })

test('sampleRate 0 never allows; sampleRate 1 allows once per turn', () => {
  const gate = createAutoGate({ now: () => 1000, sample: () => 0 })
  assert.deepEqual(gate.check('s1', input({ sampleRate: 0 })), { allow: false, reason: 'not-sampled' })
  assert.deepEqual(gate.check('s1', input({ turn: 2, sampleRate: 0 })), { allow: false, reason: 'not-sampled' })
  assert.deepEqual(gate.check('s1', input({ turn: 3, sampleRate: 1, cooldownMs: 0 })), { allow: true })
  assert.deepEqual(gate.check('s1', input({ turn: 3, sampleRate: 1, cooldownMs: 0 })), { allow: false, reason: 'duplicate-turn' })
})

test('a missed sample locks the turn but does not start the cooldown', () => {
  let t = 1000
  const rolls = [0.9, 0.1]
  const gate = createAutoGate({ now: () => t, sample: () => rolls.shift() ?? 0.1 })
  assert.deepEqual(gate.check('s1', input({ turn: 1, sampleRate: 0.25 })), { allow: false, reason: 'not-sampled' })
  t = 1100
  assert.deepEqual(gate.check('s1', input({ turn: 1, sampleRate: 0.25 })), { allow: false, reason: 'duplicate-turn' })
  assert.deepEqual(gate.check('s1', input({ turn: 2, sampleRate: 0.25 })), { allow: true })
})

test('cooldown boundary: elapsed equal to cooldown allows, shorter rejects, and locks the turn', () => {
  let t = 1000
  const gate = createAutoGate({ now: () => t, sample: () => 0 })
  assert.deepEqual(gate.check('s1', input({ turn: 1, cooldownMs: 0 })), { allow: true })
  t = 1000 + 29999
  assert.deepEqual(gate.check('s1', input({ turn: 2, cooldownMs: 30000 })), { allow: false, reason: 'cooldown' })
  assert.deepEqual(gate.check('s1', input({ turn: 2, cooldownMs: 30000 })), { allow: false, reason: 'duplicate-turn' })
  t = 1000 + 30000
  assert.deepEqual(gate.check('s1', input({ turn: 3, cooldownMs: 30000 })), { allow: true })
})

test('turns and sessions are independent; clear resets state', () => {
  let t = 0
  const gate = createAutoGate({ now: () => t, sample: () => 0 })
  assert.deepEqual(gate.check('s1', input({ turn: 1, cooldownMs: 0 })), { allow: true })
  assert.deepEqual(gate.check('s2', input({ turn: 1, cooldownMs: 0 })), { allow: true })
  gate.clear('s1')
  t = 10
  assert.deepEqual(gate.check('s1', input({ turn: 1, cooldownMs: 30000 })), { allow: true })
  gate.clearAll()
  assert.deepEqual(gate.check('s2', input({ turn: 1, cooldownMs: 30000 })), { allow: true })
})
