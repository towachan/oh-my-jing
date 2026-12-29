import test from 'node:test'
import assert from 'node:assert/strict'
import { buildRounds, buildSuggestionContext, buildSuggestionSystemPrompt, buildSuggestionUserPrompt, parseSuggestion } from '../src/context.js'

const text = (value) => ({ type: 'text', text: value })
const user = (value, kind = 'user') => ({ role: 'user', source: { kind }, content: [text(value)] })
const assistant = (value) => ({ role: 'assistant', source: { kind: 'model' }, content: [text(value)] })

test('buildRounds keeps only direct user messages and last visible assistant text', () => {
  const messages = [
    { role: 'system', content: [text('system sentinel')] },
    { role: 'developer', content: [text('developer sentinel')] },
    user('injected', 'agent.inject'),
    user('first question'),
    assistant('first answer part'),
    { role: 'assistant', content: [{ type: 'reasoning', text: 'reasoning sentinel' }, text('first answer final'), { type: 'image', source: 'image sentinel' }, { type: 'file', name: 'file sentinel' }] },
    { role: 'tool', content: [text('tool sentinel')] },
    user('second question'),
    assistant('second answer'),
  ]
  const rounds = buildRounds(messages)
  assert.deepEqual(rounds, [
    { user: 'first question', assistant: 'first answer final' },
    { user: 'second question', assistant: 'second answer' },
  ])
})

test('buildSuggestionContext takes newest rounds within maxTurns and maxInputChars', () => {
  const messages = [
    user('one'), assistant('a1'),
    user('two'), assistant('a2'),
    user('three'), assistant('a3'),
  ]
  const three = buildSuggestionContext(messages, { maxTurns: 3, maxInputChars: 4000 })
  assert.match(three.transcript, /^User: one/)
  assert.equal(three.truncated, false)
  const one = buildSuggestionContext(messages, { maxTurns: 1, maxInputChars: 4000 })
  assert.equal(one.transcript, 'User: three\nAssistant: a3')
  const tight = buildSuggestionContext(messages, { maxTurns: 3, maxInputChars: 22 })
  assert.equal(tight.transcript.endsWith('Assistant: a3'), true)
  assert.equal(tight.truncated, true)
})

test('buildSuggestionContext clips a single oversized round without splitting a surrogate pair', () => {
  const messages = [user('😀'.repeat(5))]
  // "User: " + 5 emoji; budget 5 cuts inside an emoji pair.
  const context = buildSuggestionContext(messages, { maxTurns: 1, maxInputChars: 5 })
  assert.equal(context.truncated, true)
  assert.equal(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(context.transcript), false)
  assert.equal(context.transcript, '😀😀')
})

test('buildSuggestionContext returns null without direct user text', () => {
  assert.equal(buildSuggestionContext([{ role: 'system', content: [text('x')] }]), null)
  assert.equal(buildSuggestionContext([user('hidden', 'agent.inject')]), null)
})

test('prompts include length limit and transcript wrapper', () => {
  const system = buildSuggestionSystemPrompt(80)
  assert.match(system, /At most 80 characters/)
  assert.match(system, /NONE/)
  assert.equal(buildSuggestionUserPrompt('User: hi'), 'Conversation transcript (latest turns last):\n\nUser: hi')
})

test('parseSuggestion strips wrapping quotes, rejects NONE/overlong/newlines/control chars', () => {
  assert.equal(parseSuggestion('  "next step"  ', 20), 'next step')
  assert.equal(parseSuggestion('「继续」', 20), '继续')
  for (const value of ['', '   ', 'NONE', 'null', 'none.', 'n/a', 'first\nsecond', 'a\u0007b', '12345']) {
    assert.equal(parseSuggestion(value, 4), null, JSON.stringify(value))
  }
  assert.equal(parseSuggestion('four', 4), 'four')
  assert.equal(parseSuggestion('你好世界', 4), '你好世界')
  assert.equal(parseSuggestion('你好世界！', 4), null)
})
