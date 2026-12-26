import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Read-only same-origin route serving the bundled subsetted web fonts. */
export const FONTS_ROUTE = '/oh-my-jing/fonts'

const FONTS_DIR = fileURLToPath(new URL('../../assets/fonts/', import.meta.url))
const ALLOWED = new Map([
  ['sarasa-mono-sc-400-52308bdd.woff2', 'sarasa-mono-sc/sarasa-mono-sc-400-52308bdd.woff2'],
  ['sarasa-mono-sc-700-f9ba6eb7.woff2', 'sarasa-mono-sc/sarasa-mono-sc-700-f9ba6eb7.woff2'],
  ['fira-code-vf-408e876a.woff2', 'fira-code/fira-code-vf-408e876a.woff2'],
  ['noto-sans-sc-vf-e60598ef.woff2', 'noto-sans-sc/noto-sans-sc-vf-e60598ef.woff2'],
])
const cache = new Map()

function bytesOf(name) {
  if (cache.has(name)) return cache.get(name)
  const data = readFileSync(join(FONTS_DIR, ALLOWED.get(name)))
  cache.set(name, data)
  return data
}

function sendText(res, status, text) {
  res.writeHead(status, {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(text)
}

/**
 * @param {{ refusal: (req: unknown, peer: unknown) => number | undefined }} options
 */
export function createFontsHandler({ refusal }) {
  return async function handle(req, res, peer) {
    const method = req.method === undefined ? 'GET' : req.method
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { allow: 'GET, HEAD' })
      res.end()
      return
    }
    const denied = refusal(req, peer)
    if (denied !== undefined) {
      sendText(res, denied, denied === 401 ? 'unauthorized' : 'forbidden')
      return
    }
    let pathname = String(req.url ?? '').split('?', 1)[0]
    if (/^https?:\/\//i.test(pathname)) {
      try { pathname = new URL(pathname).pathname } catch { pathname = '' }
    }
    if (!pathname.startsWith(`${FONTS_ROUTE}/`)) {
      sendText(res, 404, 'not found')
      return
    }
    const name = pathname.slice(FONTS_ROUTE.length + 1)
    if (!ALLOWED.has(name)) {
      sendText(res, 404, 'not found')
      return
    }
    try {
      const data = bytesOf(name)
      res.writeHead(200, {
        'content-type': 'font/woff2',
        'content-length': String(data.length),
        'cache-control': 'private, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
      })
      res.end(method === 'HEAD' ? undefined : data)
    } catch {
      sendText(res, 404, 'not found')
    }
  }
}
