import { MAX_PREFS_BYTES, PREFS_SCHEMA_VERSION, hasDangerousKeys } from './schema.js'
import { PrefsError } from './store.js'

const PREFIX = '/oh-my-jing/prefs'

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
    const finish = (value) => {
      if (done) return
      done = true
      resolve(value)
    }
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

export function createPrefsHandler(store) {
  return async function handle(req, res, peer) {
    try {
      if (!isOwner(peer)) {
        sendJson(res, 403, { ok: false, error: 'forbidden' }, req.method)
        return
      }
      const method = req.method === undefined ? 'GET' : req.method
      if (method === 'GET' || method === 'HEAD') {
        sendJson(res, 200, await store.get(), method)
        return
      }
      if (method !== 'PATCH' && method !== 'PUT') {
        sendJson(res, 405, { ok: false, error: 'method-not-allowed' }, method, { allow: 'GET, HEAD, PATCH, PUT' })
        return
      }
      const contentType = String(req.headers?.['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase()
      if (contentType !== 'application/json') {
        sendJson(res, 415, { ok: false, error: 'unsupported-media-type' }, method)
        return
      }
      const body = await readBody(req, MAX_PREFS_BYTES)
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
      if (method === 'PATCH') {
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed) ||
            parsed.patch === null || typeof parsed.patch !== 'object' || Array.isArray(parsed.patch)) {
          sendJson(res, 400, { ok: false, error: 'invalid-patch' }, method)
          return
        }
        const saved = await store.patch(parsed.patch, { baseRevision: parsed.baseRevision })
        sendJson(res, 200, saved, method)
        return
      }
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed) ||
          parsed.prefs === null || typeof parsed.prefs !== 'object' || Array.isArray(parsed.prefs)) {
        sendJson(res, 400, { ok: false, error: 'invalid-prefs' }, method)
        return
      }
      const saved = await store.put(parsed.prefs, { onlyIfAbsent: parsed.onlyIfAbsent === true })
      sendJson(res, 200, saved, method)
    } catch (error) {
      if (res.headersSent || res.destroyed || res.writableEnded) return
      if (error instanceof PrefsError) {
        if (error.status === 409 && error.extra?.snapshot !== undefined) {
          sendJson(res, 409, { ok: false, error: error.code, ...error.extra.snapshot }, req.method)
          return
        }
        sendJson(res, error.status, { ok: false, error: error.code }, req.method)
        return
      }
      sendJson(res, 500, { ok: false, error: 'prefs-error' }, req.method)
    }
  }
}

export const PREFS_ROUTE = PREFIX
export { PREFS_SCHEMA_VERSION }
