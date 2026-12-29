import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply } from '../index.js'

const text = (value) => ({ type: 'text', text: value })
const user = (value, kind = 'user') => ({ role: 'user', source: { kind }, content: [text(value)] })
const owner = { principal: { kind: 'owner' } }
const stranger = { principal: { kind: 'user' } }

function createHarness({ llm, sessions = new Map() } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'echo-jing-host-'))
  const handlers = new Map()
  const events = new Map()
  const cleanups = []
  const ctx = {
    logger: { warn() {} },
    llm,
    get(name) {
      if (name === 'sessions') return { get: (id) => sessions.get(id) }
      if (name === 'dshHomePath') return (...parts) => join(root, ...parts)
      return undefined
    },
    on(name, fn) {
      if (!events.has(name)) events.set(name, [])
      events.get(name).push(fn)
    },
    effect(fn) {
      const dispose = fn()
      if (typeof dispose === 'function') cleanups.push(dispose)
      return dispose
    },
    inject(_names, callback) {
      const child = {
        connection: { rpc: { handle(channel, handler) { handlers.set(channel, handler); return () => {} } } },
        effect: ctx.effect,
        get: ctx.get,
        logger: ctx.logger,
      }
      callback(child)
    },
  }
  apply(ctx)
  const rpc = handlers.get('/echo-jing')
  return {
    root,
    rpc,
    emit(name, ...args) { for (const fn of events.get(name) ?? []) fn(...args) },
    close() { for (const fn of cleanups) { try { fn() } catch {} } rmSync(root, { recursive: true, force: true }) },
  }
}

function createLlm({ pieces = ['继续下一步。'], finish = 'stop', hold = false } = {}) {
  const calls = []
  return {
    calls,
    async prepareCall(config, signal, configure) {
      const prepared = { ...config }
      if (typeof configure === 'function') {
        try { configure(prepared, { reasoning: { efforts: [] } }) } catch {}
      }
      return {
        config: { ...prepared, provider: config.provider, model: config.model },
        stream(options) {
          calls.push({ config: prepared, options, signal })
          return (async function* stream() {
            if (hold) await new Promise((resolve) => { options.signal.addEventListener('abort', resolve, { once: true }) })
            for (const piece of pieces) yield { type: 'text-delta', index: 0, text: piece }
            yield { type: 'finish', reason: { kind: finish } }
          })()
        },
      }
    },
  }
}

function makeSession({ id = 's1', events = [], messages = [], provider = 'deepseek-official', model = 'primary-model' } = {}) {
  return {
    id,
    seq: events.length,
    readEvents(from, to) { return Promise.resolve(events.slice(from, to)) },
    deriveMessages() { return messages },
    requestContext() { return { provider, model } },
  }
}

const completedEvents = (turn = 1) => [
  { type: 'turn/start', data: { turn } },
  { type: 'turn/end', data: { turn, reason: { kind: 'completed' } } },
]

test('owner-only RPC and strict prefs validation', async () => {
  const llm = createLlm()
  const h = createHarness({ llm })
  try {
    const denied = await h.rpc('prefs.get', {}, undefined, stranger)
    assert.equal(denied.ok, false)
    assert.equal(denied.error.code, 'echo-jing/forbidden')
    const defaults = await h.rpc('prefs.get', {}, undefined, owner)
    assert.equal(defaults.ok, true)
    assert.equal(defaults.value.prefs.enabled, false)
    const invalid = await h.rpc('prefs.patch', { patch: { enabled: true, maxChars: 999 } }, undefined, owner)
    assert.equal(invalid.ok, false)
    assert.equal(invalid.error.code, 'echo-jing/bad-request')
    const after = await h.rpc('prefs.get', {}, undefined, owner)
    assert.equal(after.value.prefs.enabled, false)
    const disabled = await h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.deepEqual(disabled.value, { status: 'disabled' })
    const auto = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.equal(auto.ok, true)
    assert.equal(auto.value.status, 'rejected')
    assert.equal(llm.calls.length, 0)
  } finally { h.close() }
})

test('recovers a pre-existing completed turn from session events and sends only whitelisted text', async () => {
  const sentinel = 'SENTINEL_SHOULD_NOT_BE_SENT'
  const llm = createLlm({ pieces: ['继续下一步。'] })
  const session = makeSession({
    events: completedEvents(1),
    messages: [
      { role: 'system', content: [text(sentinel)] },
      { role: 'developer', content: [text(sentinel)] },
      user(sentinel, 'agent.inject'),
      user('第一问'),
      { role: 'assistant', content: [{ type: 'reasoning', text: sentinel }, text('第一答')] },
      { role: 'assistant', content: [{ type: 'image', source: sentinel }, { type: 'file', name: sentinel }] },
      { role: 'tool', content: [text(sentinel)] },
    ],
  })
  const h = createHarness({ llm, sessions: new Map([['s1', session]]) })
  try {
    const patched = await h.rpc('prefs.patch', { patch: { enabled: true } }, undefined, owner)
    assert.equal(patched.value.prefs.enabled, true)
    const result = await h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.equal(result.ok, true)
    assert.deepEqual(result.value, { status: 'suggestion', suggestion: '继续下一步。' })
    assert.equal(llm.calls.length, 1)
    const { config, options } = llm.calls[0]
    assert.equal(config.provider, 'deepseek-official')
    assert.equal(config.model, 'primary-model')
    assert.equal(config.maxTokens, 256)
    assert.equal(Array.isArray(options.tools), false)
    const payload = JSON.stringify({ messages: options.messages, system: options.system })
    assert.match(payload, /第一问/)
    assert.match(payload, /第一答/)
    assert.equal(payload.includes(sentinel), false)
    const prefs = JSON.parse(readFileSync(join(h.root, 'echo-jing', 'prefs.json'), 'utf8'))
    assert.equal(prefs.enabled, true)
  } finally { h.close() }
})

test('turn gating: only a completed, no longer running turn may generate; live events update the gate', async () => {
  const llm = createLlm({ pieces: ['ok'] })
  const session = makeSession({ events: [], messages: [user('问题'), { role: 'assistant', content: [text('回答')] }] })
  const h = createHarness({ llm, sessions: new Map([['s1', session]]) })
  try {
    await h.rpc('prefs.patch', { patch: { enabled: true } }, undefined, owner)
    h.emit('session/event', session, { type: 'turn/start', data: { turn: 1 } })
    let result = await h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.equal(result.value.status, 'unavailable')
    assert.equal(result.value.reason, 'not-ready')
    h.emit('session/event', session, { type: 'turn/end', data: { turn: 1, reason: { kind: 'aborted' } } })
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.equal(result.value.status, 'unavailable')
    assert.equal(result.value.reason, 'not-ready')
    h.emit('session/event', session, { type: 'turn/start', data: { turn: 2 } })
    h.emit('session/event', session, { type: 'turn/end', data: { turn: 2, reason: { kind: 'completed' } } })
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.equal(result.value.status, 'suggestion')
    assert.equal(llm.calls.length, 1)
    h.emit('session/event', session, { type: 'turn/start', data: { turn: 3 } })
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.equal(result.value.status, 'unavailable')
    assert.equal(llm.calls.length, 1)
  } finally { h.close() }
})

test('unusable model output returns a reason code', async () => {
  const sessionInfo = { events: completedEvents(1), messages: [user('问'), { role: 'assistant', content: [text('答')] }] }
  const none = createLlm({ pieces: ['NONE'] })
  const h1 = createHarness({ llm: none, sessions: new Map([['s1', makeSession(sessionInfo)]]) })
  try {
    await h1.rpc('prefs.patch', { patch: { enabled: true } }, undefined, owner)
    const result = await h1.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.deepEqual(result.value, { status: 'none', reason: 'unparseable' })
  } finally { h1.close() }
  const cut = createLlm({ pieces: ['截断了'], finish: 'max-tokens' })
  const h2 = createHarness({ llm: cut, sessions: new Map([['s1', makeSession(sessionInfo)]]) })
  try {
    await h2.rpc('prefs.patch', { patch: { enabled: true } }, undefined, owner)
    const result = await h2.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.deepEqual(result.value, { status: 'none', reason: 'incomplete' })
  } finally { h2.close() }
})

test('disabling prefs aborts an in-flight request', async () => {
  const llm = createLlm({ hold: true })
  const session = makeSession({ events: completedEvents(1), messages: [user('问'), { role: 'assistant', content: [text('答')] }] })
  const h = createHarness({ llm, sessions: new Map([['s1', session]]) })
  try {
    await h.rpc('prefs.patch', { patch: { enabled: true } }, undefined, owner)
    const pending = h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    for (let i = 0; i < 50 && llm.calls.length === 0; i += 1) await new Promise((resolve) => setTimeout(resolve, 2))
    assert.equal(llm.calls.length, 1)
    await h.rpc('prefs.patch', { patch: { enabled: false } }, undefined, owner)
    const result = await pending
    assert.equal(result.ok, true)
    assert.equal(result.value.status, 'none')
    assert.equal(result.value.reason, 'aborted')
    assert.equal(llm.calls[0].signal.aborted, true)
  } finally { h.close() }
})

test('auto trigger requires auto mode, samples, and dedupes each turn', async () => {
  const llm = createLlm({ pieces: ['自动建议。'] })
  const session = makeSession({ events: completedEvents(1), messages: [user('问'), { role: 'assistant', content: [text('答')] }] })
  const h = createHarness({ llm, sessions: new Map([['s1', session]]) })
  try {
    await h.rpc('prefs.patch', { patch: { enabled: true } }, undefined, owner)
    let result = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.equal(result.value.status, 'rejected')
    assert.equal(llm.calls.length, 0)

    await h.rpc('prefs.patch', { patch: { triggerMode: 'auto', sampleRate: 0, cooldownMs: 0 } }, undefined, owner)
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.deepEqual(result.value, { status: 'none', reason: 'not-sampled' })
    assert.equal(llm.calls.length, 0)

    await h.rpc('prefs.patch', { patch: { sampleRate: 1 } }, undefined, owner)
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.deepEqual(result.value, { status: 'none', reason: 'duplicate-turn' })
    assert.equal(llm.calls.length, 0)

    h.emit('session/event', session, { type: 'turn/start', data: { turn: 2 } })
    h.emit('session/event', session, { type: 'turn/end', data: { turn: 2, reason: { kind: 'completed' } } })
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.equal(result.value.status, 'suggestion')
    assert.equal(llm.calls.length, 1)
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.deepEqual(result.value, { status: 'none', reason: 'duplicate-turn' })
    assert.equal(llm.calls.length, 1)

    h.emit('session/event', session, { type: 'turn/start', data: { turn: 3 } })
    h.emit('session/event', session, { type: 'turn/end', data: { turn: 3, reason: { kind: 'completed' } } })
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.equal(result.value.status, 'suggestion')
    assert.equal(llm.calls.length, 2)
  } finally { h.close() }
})

test('auto cooldown rejects a new turn but manual triggers ignore it and do not advance it', async () => {
  const llm = createLlm({ pieces: ['自动建议。'] })
  const session = makeSession({ events: completedEvents(1), messages: [user('问'), { role: 'assistant', content: [text('答')] }] })
  const h = createHarness({ llm, sessions: new Map([['s1', session]]) })
  try {
    await h.rpc('prefs.patch', { patch: { enabled: true, triggerMode: 'auto', sampleRate: 1, cooldownMs: 60000 } }, undefined, owner)
    let result = await h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.equal(result.value.status, 'suggestion')
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.equal(result.value.status, 'suggestion')
    assert.equal(llm.calls.length, 2)

    h.emit('session/event', session, { type: 'turn/start', data: { turn: 2 } })
    h.emit('session/event', session, { type: 'turn/end', data: { turn: 2, reason: { kind: 'completed' } } })
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.deepEqual(result.value, { status: 'none', reason: 'cooldown' })
    assert.equal(llm.calls.length, 2)
    result = await h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    assert.equal(result.value.status, 'suggestion')
    assert.equal(llm.calls.length, 3)
  } finally { h.close() }
})

test('manual request preempts an in-flight auto request', async () => {
  const llm = createLlm({ hold: true })
  const session = makeSession({ events: completedEvents(1), messages: [user('问'), { role: 'assistant', content: [text('答')] }] })
  const h = createHarness({ llm, sessions: new Map([['s1', session]]) })
  try {
    await h.rpc('prefs.patch', { patch: { enabled: true, triggerMode: 'auto', sampleRate: 1, cooldownMs: 0 } }, undefined, owner)
    const autoPending = h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    for (let i = 0; i < 50 && llm.calls.length < 1; i += 1) await new Promise((resolve) => setTimeout(resolve, 2))
    assert.equal(llm.calls.length, 1)
    const manualPending = h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    for (let i = 0; i < 50 && llm.calls.length < 2; i += 1) await new Promise((resolve) => setTimeout(resolve, 2))
    assert.equal(llm.calls.length, 2)
    assert.equal(llm.calls[0].signal.aborted, true)
    assert.equal(llm.calls[1].signal.aborted, false)
    await h.rpc('prefs.patch', { patch: { enabled: false } }, undefined, owner)
    const autoResult = await autoPending
    assert.deepEqual(autoResult.value, { status: 'none', reason: 'aborted' })
    const manualResult = await manualPending
    assert.deepEqual(manualResult.value, { status: 'none', reason: 'aborted' })
  } finally { h.close() }
})

test('auto request does not abort an in-flight manual request', async () => {
  const llm = createLlm({ hold: true })
  const session = makeSession({ events: completedEvents(1), messages: [user('问'), { role: 'assistant', content: [text('答')] }] })
  const h = createHarness({ llm, sessions: new Map([['s1', session]]) })
  try {
    await h.rpc('prefs.patch', { patch: { enabled: true, triggerMode: 'auto', sampleRate: 1, cooldownMs: 0 } }, undefined, owner)
    const manualPending = h.rpc('suggest', { sessionId: 's1', trigger: 'manual' }, undefined, owner)
    for (let i = 0; i < 50 && llm.calls.length < 1; i += 1) await new Promise((resolve) => setTimeout(resolve, 2))
    const autoResult = await h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    assert.deepEqual(autoResult.value, { status: 'none', reason: 'busy' })
    assert.equal(llm.calls.length, 1)
    assert.equal(llm.calls[0].signal.aborted, false)
    await h.rpc('prefs.patch', { patch: { enabled: false } }, undefined, owner)
    await manualPending
  } finally { h.close() }
})

test('switching triggerMode back to manual aborts auto requests but keeps in-flight manual requests', async () => {
  const llm = createLlm({ hold: true })
  const messages = [user('问'), { role: 'assistant', content: [text('答')] }]
  const sessionA = makeSession({ events: completedEvents(1), messages })
  const sessionB = makeSession({ id: 's2', events: completedEvents(1), messages })
  const h = createHarness({ llm, sessions: new Map([['s1', sessionA], ['s2', sessionB]]) })
  try {
    await h.rpc('prefs.patch', { patch: { enabled: true, triggerMode: 'auto', sampleRate: 1, cooldownMs: 0 } }, undefined, owner)
    const autoPending = h.rpc('suggest', { sessionId: 's1', trigger: 'auto' }, undefined, owner)
    for (let i = 0; i < 50 && llm.calls.length < 1; i += 1) await new Promise((resolve) => setTimeout(resolve, 2))
    const manualPending = h.rpc('suggest', { sessionId: 's2', trigger: 'manual' }, undefined, owner)
    for (let i = 0; i < 50 && llm.calls.length < 2; i += 1) await new Promise((resolve) => setTimeout(resolve, 2))
    assert.equal(llm.calls.length, 2)
    const patched = await h.rpc('prefs.patch', { patch: { triggerMode: 'manual' } }, undefined, owner)
    assert.equal(patched.value.prefs.triggerMode, 'manual')
    const result = await autoPending
    assert.deepEqual(result.value, { status: 'none', reason: 'aborted' })
    assert.equal(llm.calls[0].signal.aborted, true)
    assert.equal(llm.calls[1].signal.aborted, false)
    await h.rpc('prefs.patch', { patch: { enabled: false } }, undefined, owner)
    const manualResult = await manualPending
    assert.deepEqual(manualResult.value, { status: 'none', reason: 'aborted' })
  } finally { h.close() }
})
