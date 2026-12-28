// Host prefs persistence: schema parity, atomic store, corruption, auth and HTTP contract.
import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createPrefsStore, PrefsError } from '../src/prefs/store.js'
import { createPrefsHandler } from '../src/prefs/route.js'
import { PREFS_KEYS, MAX_PREFS_BYTES, validatePrefs } from '../src/prefs/schema.js'

const root = new URL('..', import.meta.url)
const clientSource = readFileSync(new URL('client.js', root), 'utf8')

const owner = { principal: { kind: 'owner' }, signal: { aborted: false } }
const guest = { principal: { kind: 'user' }, signal: { aborted: false } }
const makeStore = () => {
  const dir = mkdtempSync(join(tmpdir(), 'oh-my-jing-prefs-'))
  return { dir, store: createPrefsStore({ dir }) }
}
const makeReq = (method = 'GET', body = '', headers = {}) => {
  const req = new EventEmitter()
  req.method = method
  req.headers = headers
  req.complete = true
  req.resume = () => {}
  setImmediate(() => {
    if (body !== '') req.emit('data', Buffer.from(body))
    req.emit('end')
  })
  return req
}
const makeRes = () => ({
  headersSent: false,
  status: 0,
  headers: null,
  body: null,
  writeHead(status, headers) { this.status = status; this.headers = headers },
  end(body) { this.body = body === undefined ? '' : body.toString() },
})
const callRoute = async (handler, method, payload, peer, headers = {}) => {
  const res = makeRes()
  const body = payload === undefined ? '' : (typeof payload === 'string' ? payload : JSON.stringify(payload))
  await handler(makeReq(method, body, { 'content-type': 'application/json', ...headers }), res, peer)
  return { status: res.status, body: res.body === '' ? null : JSON.parse(res.body), headers: res.headers }
}

test('Host prefs schema keys stay in sync with client normalizePrefs (31 keys)', () => {
  const start = clientSource.indexOf('    const normalizePrefs = (stored) => ({')
  const end = clientSource.indexOf('    })', start)
  const body = clientSource.slice(start, end)
  const keys = [...body.matchAll(/^      ([A-Za-z][A-Za-z0-9]*):/gm)].map((match) => match[1])
  assert.equal(keys.length, 31)
  assert.deepEqual([...keys].sort(), [...PREFS_KEYS].sort())
})

test('store patches merge by key, increment revision and keep file private', async () => {
  const { dir, store } = makeStore()
  try {
    assert.deepEqual(await store.get(), { schemaVersion: 1, revision: 0, updatedAt: null, prefs: null })
    const first = await store.patch({ palette: 'violet', themeEnabled: false })
    assert.equal(first.revision, 1)
    assert.equal(first.prefs.palette, 'violet')
    const second = await store.patch({ palette: 'nocturne' })
    assert.equal(second.revision, 2)
    assert.equal(second.prefs.palette, 'nocturne')
    assert.equal(second.prefs.themeEnabled, false)
    const noop = await store.patch({})
    assert.equal(noop.revision, 2)
    const file = join(dir, 'prefs.json')
    assert.equal(statSync(file).mode & 0o777, 0o600)
    assert.equal(statSync(dir).mode & 0o777, 0o700)
    await assert.rejects(() => store.patch({ bogus: 1 }), (error) => error instanceof PrefsError && error.status === 400)
    const dangerous = JSON.parse('{"__proto__":{"x":1}}')
    await assert.rejects(() => store.patch(dangerous), (error) => error instanceof PrefsError && error.status === 400)
    assert.throws(() => validatePrefs({ activitySources: [{ source: 'x', icon: 'bogus' }] }), /invalid activitySources.icon/)
    assert.throws(() => validatePrefs({ monitorFocusServices: ['ok', 'bad\nline'] }), /invalid monitorFocusServices/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('concurrent patches are serialized and both survive', async () => {
  const { dir, store } = makeStore()
  try {
    const [a, b] = await Promise.all([store.patch({ themeEnabled: false }), store.patch({ chatAnimations: false })])
    assert.equal(a.revision, 1)
    assert.equal(b.revision, 2)
    const state = await store.get()
    assert.equal(state.revision, 2)
    assert.equal(state.prefs.themeEnabled, false)
    assert.equal(state.prefs.chatAnimations, false)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('put onlyIfAbsent returns 409 snapshot and corrupt file is quarantined', async () => {
  const { dir, store } = makeStore()
  try {
    const created = await store.put({ palette: 'sapphire', themeEnabled: false }, { onlyIfAbsent: true })
    assert.equal(created.revision, 1)
    await assert.rejects(() => store.put({ palette: 'violet' }, { onlyIfAbsent: true }), (error) => {
      assert.equal(error.status, 409)
      assert.equal(error.extra.snapshot.prefs.palette, 'sapphire')
      return true
    })
    const rev0 = join(dir, 'prefs.json')
    writeFileSync(rev0, JSON.stringify({ schemaVersion: 1, revision: 0, updatedAt: null, prefs: { palette: 'sapphire' } }), { mode: 0o600 })
    await assert.rejects(() => store.put({ palette: 'nocturne' }, { onlyIfAbsent: true }), (error) => error.status === 409)
    await store.patch({ palette: 'sapphire' })
    writeFileSync(rev0, '{bad json', { mode: 0o600 })
    const recovered = await store.get()
    assert.equal(recovered.revision, 0)
    assert.equal(recovered.prefs, null)
    assert.equal(recovered.recovered, true)
    assert.ok(readdirSync(dir).some((name) => name.startsWith('prefs.json.corrupt-')))
    const next = await store.patch({ palette: 'nocturne' })
    assert.equal(next.revision, 1)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('symlinked prefs file is rejected without following it', async () => {
  const { dir, store } = makeStore()
  const target = join(dir, 'target.json')
  try {
    writeFileSync(target, JSON.stringify({ schemaVersion: 1, revision: 1, updatedAt: null, prefs: { palette: 'sapphire' } }), { mode: 0o600 })
    symlinkSync(target, join(dir, 'prefs.json'))
    await assert.rejects(() => store.get(), (error) => error instanceof PrefsError && error.status === 500)
    assert.equal(JSON.parse(readFileSync(target, 'utf8')).revision, 1)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('route enforces owner, content-type, payload limits and returns snapshots', async () => {
  const { dir, store } = makeStore()
  try {
    const handler = createPrefsHandler(store)
    assert.equal((await callRoute(handler, 'GET', undefined, guest)).status, 403)
    assert.equal((await callRoute(handler, 'GET', undefined, undefined)).status, 403)
    const empty = await callRoute(handler, 'GET', undefined, owner)
    assert.equal(empty.status, 200)
    assert.equal(empty.body.revision, 0)
    assert.equal(empty.body.prefs, null)
    const noType = await callRoute(handler, 'PATCH', { patch: { palette: 'violet' } }, owner, { 'content-type': 'text/plain' })
    assert.equal(noType.status, 415)
    const patched = await callRoute(handler, 'PATCH', { patch: { palette: 'violet' } }, owner)
    assert.equal(patched.status, 200)
    assert.equal(patched.body.revision, 1)
    const conflict = await callRoute(handler, 'PUT', { prefs: { palette: 'nocturne' }, onlyIfAbsent: true }, owner)
    assert.equal(conflict.status, 409)
    assert.equal(conflict.body.prefs.palette, 'violet')
    assert.equal((await callRoute(handler, 'PATCH', '{bad', owner)).status, 400)
    assert.equal((await callRoute(handler, 'PATCH', '{"patch":{"bogus":1}}', owner)).status, 400)
    assert.equal((await callRoute(handler, 'POST', {}, owner)).status, 405)
    const huge = await callRoute(handler, 'PATCH', { patch: { fontProse: 'x'.repeat(MAX_PREFS_BYTES + 1) } }, owner)
    assert.equal(huge.status, 413)
    const aborted = await callRoute(handler, 'GET', undefined, { principal: { kind: 'owner' }, signal: { aborted: true } })
    assert.equal(aborted.status, 403)
    const head = await callRoute(handler, 'HEAD', undefined, owner)
    assert.equal(head.status, 200)
    const nestedBad = await callRoute(handler, 'PATCH', { patch: { activitySources: [{ source: 's', icon: 'file', extra: 1 }] } }, owner)
    assert.equal(nestedBad.status, 400)
    assert.throws(() => validatePrefs({ activityIconRules: [{ match: 'run_*', icon: 'terminal', extra: 1 }] }), /unknown key/)
    assert.equal(validatePrefs({ fontProse: 'ok' }), true)
    const put = await callRoute(handler, 'PUT', { prefs: { palette: 'nocturne', themeEnabled: true } }, owner)
    assert.equal(put.status, 200)
    assert.equal(put.body.revision, 2)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
