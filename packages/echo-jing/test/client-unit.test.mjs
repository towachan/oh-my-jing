import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const clientSource = readFileSync(fileURLToPath(new URL('../client.js', import.meta.url)), 'utf8')
const windowStub = { __ModuleLoader__: { load() {} } }
const hasPendingInput = new Function('window', `${clientSource}\n;return hasPendingInput`)(windowStub)

test('older host snapshots: pendingSubmissions decides', () => {
  assert.equal(hasPendingInput({ pendingSubmissions: [] }), false)
  assert.equal(hasPendingInput({ pendingSubmissions: [{ requestId: 'r1' }] }), true)
  assert.equal(hasPendingInput({}), false)
})

test('newer host snapshots: inbox.hasUnsettled decides', () => {
  assert.equal(hasPendingInput({ inbox: { hasUnsettled: false } }), false)
  assert.equal(hasPendingInput({ inbox: { hasUnsettled: true } }), true)
})

test('inbox wins when both shapes are present; malformed snapshots are safe', () => {
  assert.equal(hasPendingInput({ inbox: { hasUnsettled: false }, pendingSubmissions: [{ requestId: 'r1' }] }), false)
  assert.equal(hasPendingInput({ inbox: { hasUnsettled: true }, pendingSubmissions: [] }), true)
  assert.equal(hasPendingInput(undefined), false)
  assert.equal(hasPendingInput({ inbox: undefined, pendingSubmissions: null }), false)
})
