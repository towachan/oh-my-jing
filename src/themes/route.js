import { MAX_THEME_FILE_BYTES, THEMES_ROUTE, THEMES_SCHEMA_VERSION, ThemeStoreError } from './store.js'
import { hasDangerousKeys } from './schema.js'

const PREFIX = THEMES_ROUTE
const MAX_BODY = MAX_THEME_FILE_BYTES

function sendJson(res, status, payload, method = 'GET', extra = {}) {
  const body = Buffer.from(JSON.stringify(payload))
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(body.byteLength),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...extra,
  })
  res.end(method === 'HEAD' ? undefined : body)
}

function readBody(req, limit) {
  return new Promise((resolve) => {
    const chunks = []
    let size = 0
    let done = false
    const finish = (value) => { if (!done) { done = true; resolve(value) } }
    req.on('data', (chunk) => {
      if (done) return
      const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      size += bytes.byteLength
      if (size > limit) {
        finish({ ok: false, overflow: true })
        try { req.resume() } catch {}
        return
      }
      chunks.push(bytes)
    })
    req.on('end', () => finish({ ok: true, body: Buffer.concat(chunks) }))
    req.on('error', () => finish({ ok: false, aborted: true }))
    req.on('aborted', () => finish({ ok: false, aborted: true }))
    req.on('close', () => { if (!req.complete) finish({ ok: false, aborted: true }) })
  })
}

function isOwner(peer) {
  return peer !== null && typeof peer === 'object' && peer.signal?.aborted !== true && peer.principal?.kind === 'owner'
}

function parsePath(rawUrl) {
  let pathname = String(rawUrl ?? '').split('?', 1)[0]
  if (/^https?:\/\//i.test(pathname)) {
    try { pathname = new URL(pathname).pathname } catch { return null }
  }
  if (pathname === PREFIX) return { kind: 'collection' }
  if (pathname === `${PREFIX}/import`) return { kind: 'import' }
  if (pathname.startsWith(`${PREFIX}/`)) {
    const id = pathname.slice(PREFIX.length + 1)
    if (!/^[a-z0-9][a-z0-9_-]{0,47}$/.test(id) || id === 'import') return null
    return { kind: 'item', id }
  }
  return null
}

export function createThemesHandler(store) {
  return async function handle(req, res, peer) {
    try {
      if (!isOwner(peer)) {
        sendJson(res, 403, { ok: false, error: 'forbidden' }, req.method)
        return
      }
      const method = req.method === undefined ? 'GET' : req.method
      const route = parsePath(req.url)
      if (route === null) {
        sendJson(res, 404, { ok: false, error: 'not-found' }, method)
        return
      }
      if (route.kind === 'collection') {
        if (method === 'GET' || method === 'HEAD') {
          const result = await store.list()
          sendJson(res, 200, { schemaVersion: THEMES_SCHEMA_VERSION, ...result }, method)
          return
        }
        sendJson(res, 405, { ok: false, error: 'method-not-allowed' }, method, { allow: 'GET, HEAD' })
        return
      }
      if (route.kind === 'import') {
        if (method !== 'POST') {
          sendJson(res, 405, { ok: false, error: 'method-not-allowed' }, method, { allow: 'POST' })
          return
        }
        return await saveBody(res, req, method, async (parsed) => store.import(parsed))
      }
      if (method === 'GET' || method === 'HEAD') {
        sendJson(res, 404, { ok: false, error: 'not-found' }, method)
        return
      }
      if (method !== 'PUT' && method !== 'DELETE') {
        sendJson(res, 405, { ok: false, error: 'method-not-allowed' }, method, { allow: 'PUT, DELETE' })
        return
      }
      if (method === 'DELETE') {
        const deleted = await store.delete(route.id)
        sendJson(res, 200, { schemaVersion: THEMES_SCHEMA_VERSION, deleted }, method)
        return
      }
      return await saveBody(res, req, method, async (parsed) => store.put(route.id, parsed))
    } catch (error) {
      if (res.headersSent || res.destroyed || res.writableEnded) return
      if (error instanceof ThemeStoreError) {
        sendJson(res, error.status, { ok: false, error: error.code, ...(error.field ? { field: error.field } : {}) }, req.method)
        return
      }
      sendJson(res, 500, { ok: false, error: 'theme-error' }, req.method)
    }
  }

  async function saveBody(res, req, method, save) {
    const contentType = String(req?.headers?.['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase()
    if (contentType !== 'application/json') {
      sendJson(res, 415, { ok: false, error: 'unsupported-media-type' }, method)
      return
    }
    const body = await readBody(req, MAX_BODY)
    if (!body.ok) {
      sendJson(res, body.overflow ? 413 : 400, { ok: false, error: body.overflow ? 'payload-too-large' : 'request-aborted' }, method)
      return
    }
    let parsed
    try { parsed = JSON.parse(body.body.toString('utf8')) } catch {
      sendJson(res, 400, { ok: false, error: 'invalid-json' }, method)
      return
    }
    if (hasDangerousKeys(parsed)) {
      sendJson(res, 400, { ok: false, error: 'forbidden-key' }, method)
      return
    }
    const saved = await save(parsed)
    sendJson(res, 200, { schemaVersion: THEMES_SCHEMA_VERSION, theme: saved }, method)
  }
}

export const THEMES_PATH = PREFIX
