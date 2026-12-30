/**
 * Host entry of oh-my-jing.
 *
 * The theme itself lives in client.js; the host half only adds the private
 * mascot-pack store used by the local import feature:
 *   GET    /oh-my-jing/mascots                catalogue
 *   GET    /oh-my-jing/mascots?id&rev[&file]  pack metadata or media
 *   POST   /oh-my-jing/mascots                multipart import (normalized pack)
 *   DELETE /oh-my-jing/mascots?id&rev         remove an imported pack
 *   GET    /oh-my-jing/fonts/<file>.woff2     bundled subset web fonts (read-only)
 *
 * Pack files live under $DSH_HOME/oh-my-jing/mascots/<id>/; no third-party
 * artwork is shipped by this package.
 */
import { createHash, randomUUID } from 'node:crypto'
import {
  existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  renameSync, rmSync, writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, sep } from 'node:path'
import { resolveConfig, resolveDataDir } from './src/session-activity/config.js'
import { createRpcHandler, RPC_CHANNEL } from './src/session-activity/rpc.js'
import { createSessionActivityStore } from './src/session-activity/store.js'
import { createTurnEnricher } from './src/session-activity/turns.js'
import { createSystemMonitor } from './src/system-monitor/service.js'
import { createPrefsStore, resolvePrefsDir } from './src/prefs/store.js'
import { createPrefsHandler, PREFS_ROUTE } from './src/prefs/route.js'
import { createThemesStore, resolveThemesDir, THEMES_ROUTE } from './src/themes/store.js'
import { createThemesHandler } from './src/themes/route.js'
import { createFontsHandler, FONTS_ROUTE } from './src/fonts/route.js'
import { PWA_MANIFEST_ROUTE, buildPwaHeadMeta, buildPwaManifest, resolvePwaColors } from './src/pwa/manifest.js'
import themeConfig from './theme.config.js'

const ROUTE_PATH = '/oh-my-jing/mascots'
const MAX_IMPORT = 256 * 1024 * 1024
const MAX_ENTRY = 12 * 1024 * 1024
const MAX_JSON = 2 * 1024 * 1024
const PACK_ID = /^[a-z0-9][a-z0-9_-]{0,47}$/
const MAP_STATES = [
  'idle', 'extra', 'waiting', 'thinking', 'writing', 'preparing', 'read', 'write', 'edit',
  'terminal', 'search', 'web', 'tool', 'typing', 'music', 'building', 'assisting', 'conducting',
  'compacting', 'notification', 'happy', 'error', 'sleeping', 'waking', 'poke-left', 'poke-right',
  'tickle', 'drag', 'landing', 'input',
]
const ROOT_FILES = new Set(['manifest.json', 'actions.json', 'mappings.json', 'LICENSE', 'LICENSE.txt', 'avatar.webp'])
const SPRITE_FILE = /^spritesheet\/[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.webp$/
const AUDIO_FILE = /^audio\/[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.(m4a|mp3|aac|ogg|wav)$/
const IMAGE_MEDIA = { '.webp': 'image/webp' }
const AUDIO_MEDIA = { '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.wav': 'audio/wav' }

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function pluginPath(ctx, ...segments) {
  const resolve = typeof ctx?.get === 'function' ? ctx.get('dshHomePath') : undefined
  if (typeof resolve === 'function') return resolve('oh-my-jing', ...segments)
  return join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'oh-my-jing', ...segments)
}

function readPwaPrefs(ctx) {
  try {
    const raw = readFileSync(join(resolvePrefsDir(ctx), 'prefs.json'), 'utf8')
    const parsed = JSON.parse(raw)
    return isPlainObject(parsed?.prefs) ? parsed.prefs : {}
  } catch {
    return {}
  }
}

function readHostThemePreference(ctx) {
  try {
    const settings = typeof ctx?.get === 'function' ? ctx.get('settings') : undefined
    if (settings !== undefined && settings !== null && typeof settings.describe === 'function') {
      const list = settings.describe()
      const entry = Array.isArray(list) ? list.find((item) => item?.ns === 'ui-theme' || item?.id === 'ui-theme') : undefined
      const preference = entry?.value?.preference
      if (preference === 'light' || preference === 'dark' || preference === 'system') return preference
    }
  } catch {}
  return 'system'
}

function insideRoot(target, root) {
  const normTarget = process.platform === 'win32' ? target.toLowerCase() : target
  const normRoot = process.platform === 'win32' ? root.toLowerCase() : root
  const prefix = normRoot.endsWith(sep) ? normRoot : normRoot + sep
  return normTarget.startsWith(prefix)
}

function safeFile(path, max) {
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (!stat || !stat.isFile() || stat.isSymbolicLink() || stat.size <= 0 || stat.size > max) throw new Error('Invalid pack file')
  return stat
}

function safeJoin(base, relativePath) {
  if (typeof relativePath !== 'string' || relativePath === '' ||
      /[\0-\x1f\\:]/.test(relativePath) || relativePath.split('/').some(part => part === '' || part === '.' || part === '..')) {
    throw new Error('Invalid pack path')
  }
  const full = join(base, ...relativePath.split('/'))
  if (!insideRoot(full, base)) throw new Error('Invalid pack path')
  return full
}

function mediaType(path) {
  const dot = path.lastIndexOf('.')
  const ext = dot < 0 ? '' : path.slice(dot).toLowerCase()
  if (ext === '.webp') return IMAGE_MEDIA['.webp']
  if (ext === '.txt' || ext === 'LICENSE') return 'text/plain; charset=utf-8'
  return AUDIO_MEDIA[ext] ?? 'application/octet-stream'
}

function checkWebp(bytes) {
  if (bytes.length < 12 || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Invalid WebP file')
  }
}

function checkAudio(bytes, path) {
  if (bytes.length < 4) throw new Error('Invalid audio file')
  const ext = path.slice(path.lastIndexOf('.')).toLowerCase()
  if (ext === '.m4a' || ext === '.aac') {
    const head = bytes.toString('ascii', 0, Math.min(bytes.length, 16))
    if (!head.includes('ftyp') && bytes[0] !== 0xff) throw new Error('Invalid audio file')
    return
  }
  const ascii = bytes.toString('ascii', 0, Math.min(bytes.length, 12))
  if (ext === '.ogg' && ascii.startsWith('OggS')) return
  if (ext === '.wav' && ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WAVE') return
  if (ext === '.mp3' && (ascii.startsWith('ID3') || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0))) return
  throw new Error('Invalid audio file')
}

function validActionId(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 150
}

function validClip(value, length) {
  return Array.isArray(value) && value.length === 2 && value.every(Number.isInteger) &&
    value[0] >= 0 && value[0] < value[1] && value[1] <= length
}

function cycleLength(action) {
  return action.mode === 'pingpong' ? Math.max(action.frames, 2 * action.frames - 2) : action.frames
}

function parseJson(path, strict) {
  safeFile(path, MAX_JSON)
  let value
  try { value = JSON.parse(readFileSync(path, 'utf8')) } catch { throw new Error('Invalid pack JSON') }
  if (!isPlainObject(value)) throw new Error('Invalid pack JSON')
  if (strict && value.schemaVersion !== 1) throw new Error('Unsupported pack schema')
  return value
}

function readPack(dir, folderId, strict) {
  const manifest = parseJson(safeJoin(dir, 'manifest.json'), strict)
  const actionsDoc = parseJson(safeJoin(dir, 'actions.json'), strict)
  const id = manifest.id
  if (typeof id !== 'string' || !PACK_ID.test(id) || id !== folderId) throw new Error('Invalid mascot id')
  const name = typeof manifest.name === 'string' && manifest.name.trim() !== '' ? manifest.name.trim().slice(0, 120) : id
  const models = Array.isArray(manifest.models)
    ? [...new Set(manifest.models.filter(m => typeof m === 'string' && m.trim() !== '').map(m => m.trim().slice(0, 100)))].slice(0, 32)
    : []
  if (!Array.isArray(actionsDoc.animations) || actionsDoc.animations.length < 1 || actionsDoc.animations.length > 512) {
    throw new Error('Invalid actions')
  }
  const actions = []
  const files = []
  const seen = new Set()
  for (const raw of actionsDoc.animations) {
    if (!isPlainObject(raw) || !validActionId(raw.id) || seen.has(raw.id)) throw new Error('Invalid action id')
    seen.add(raw.id)
    const sources = raw.sources
    if (!isPlainObject(sources) || typeof sources.webp !== 'string' || !SPRITE_FILE.test(sources.webp)) {
      throw new Error('Invalid action spritesheet')
    }
    const webpPath = safeJoin(dir, sources.webp)
    safeFile(webpPath, MAX_ENTRY)
    checkWebp(readFileSync(webpPath))
    let audioPath = null
    if (typeof sources.audio === 'string' && sources.audio !== '') {
      if (!AUDIO_FILE.test(sources.audio)) throw new Error('Invalid action audio')
      const full = safeJoin(dir, sources.audio)
      safeFile(full, MAX_ENTRY)
      checkAudio(readFileSync(full), sources.audio)
      audioPath = full
    }
    const sheet = raw.spritesheet
    if (!isPlainObject(sheet)) throw new Error('Invalid spritesheet geometry')
    const width = sheet.frameWidth
    const height = sheet.frameHeight
    const columns = sheet.columns
    const frames = sheet.frameCount
    const fps = sheet.fps
    if (![width, height, columns, frames, fps].every(Number.isInteger) ||
        width < 1 || height < 1 || width > 1280 || height > 1280 ||
        columns < 1 || columns > 128 || frames < 1 || frames > 480 ||
        fps < 1 || fps > 60) throw new Error('Invalid action geometry')
    const rows = Math.ceil(frames / columns)
    if (width * columns > 16383 || height * rows > 16383 || width * columns * height * rows > 90_000_000) {
      throw new Error('Spritesheet too large')
    }
    const mode = raw.mode === 'once' || raw.mode === 'loop' || raw.mode === 'pingpong' ? raw.mode : 'loop'
    const still = Number.isInteger(raw.still) && raw.still >= 0 && raw.still < frames ? raw.still : 0
    let durs
    if (Array.isArray(raw.durs)) {
      if (raw.durs.length !== frames || !raw.durs.every(v => typeof v === 'number' && Number.isFinite(v) && v >= 8 && v <= 5000)) {
        if (strict) throw new Error('Invalid action durations')
      } else durs = raw.durs.slice()
    }
    let poses
    if (Array.isArray(raw.poses) && raw.poses.length === frames && raw.poses.every(v => typeof v === 'string' && /^[0-9a-f]{48}$/.test(v))) {
      poses = raw.poses.slice()
    }
    const category = typeof raw.category === 'string' ? raw.category.slice(0, 80) : ''
    const action = {
      id: raw.id,
      name: typeof raw.name === 'string' && raw.name.trim() !== '' ? raw.name.trim().slice(0, 150) : raw.id,
      category,
      mode,
      frames,
      columns,
      width,
      height,
      fps,
      still,
      audio: audioPath !== null,
      ...(durs ? { durs } : {}),
      ...(poses ? { poses } : {}),
    }
    actions.push(action)
    files.push({ webp: sources.webp, audio: sources.audio ?? null })
  }

  let mappings = null
  let defaultClips
  const mappingsPath = join(dir, 'mappings.json')
  if (existsSync(mappingsPath)) {
    mappings = parseJson(mappingsPath, false)
  }
  const defaults = {}
  if (mappings !== null) {
    for (const state of MAP_STATES) {
      const raw = mappings[state]
      if (!Array.isArray(raw)) continue
      const ids = [...new Set(raw.filter(validActionId).filter(actionId => seen.has(actionId)))].slice(0, 512)
      defaults[state] = ids
    }
    if (isPlainObject(mappings.clips)) {
      defaultClips = {}
      for (const [actionId, clip] of Object.entries(mappings.clips).slice(0, 512)) {
        const action = actions.find(item => item.id === actionId)
        if (!action || !validClip(clip, cycleLength(action))) continue
        const length = cycleLength(action)
        if (clip[0] > 0 || clip[1] < length) defaultClips[actionId] = [clip[0], clip[1]]
      }
      if (Object.keys(defaultClips).length === 0) defaultClips = undefined
    }
  }
  const idleId = typeof manifest.idleAnimationId === 'string' && seen.has(manifest.idleAnimationId)
    ? manifest.idleAnimationId
    : null
  if (!defaults.idle || defaults.idle.length === 0) {
    const fallback = idleId ?? (seen.has('idle') ? 'idle' : actions[0].id)
    defaults.idle = [fallback]
  }
  if (idleId === null) {
    const fallback = defaults.idle[0] ?? actions[0].id
    if (!defaults.idle.includes(fallback)) defaults.idle.unshift(fallback)
  }
  // Drop mappings to empty arrays only when intentionally present; absent
  // scenes stay absent so the player falls back to idle.
  for (const state of Object.keys(defaults)) {
    if (!Array.isArray(mappings?.[state]) && defaults[state].length === 0) delete defaults[state]
  }
  const neutralId = idleId ?? defaults.idle[0] ?? actions[0].id
  const avatarPath = join(dir, 'avatar.webp')
  let hasAvatar = false
  if (existsSync(avatarPath)) {
    safeFile(avatarPath, MAX_ENTRY)
    checkWebp(readFileSync(avatarPath))
    hasAvatar = true
  }
  const license = ['LICENSE', 'LICENSE.txt'].find(file => existsSync(join(dir, file))) ?? null
  if (license !== null) safeFile(join(dir, license), 256 * 1024)

  const hash = createHash('sha256')
  hash.update(JSON.stringify(manifest))
  hash.update(JSON.stringify(actions))
  hash.update(JSON.stringify(defaults))
  if (defaultClips) hash.update(JSON.stringify(defaultClips))
  for (const file of files) {
    for (const rel of [file.webp, file.audio]) {
      if (rel === null) continue
      const stat = safeFile(join(dir, ...rel.split('/')), MAX_ENTRY)
      hash.update(`${rel}:${stat.size}:${Math.round(stat.mtimeMs)}`)
    }
  }
  if (hasAvatar) {
    const stat = safeFile(avatarPath, MAX_ENTRY)
    hash.update(`avatar:${stat.size}:${Math.round(stat.mtimeMs)}`)
  }
  const rev = hash.digest('hex').slice(0, 16)
  const pack = {
    id,
    name,
    models,
    count: actions.length,
    rev,
    actions,
    defaults,
    neutralId,
    ...(defaultClips ? { defaultClips } : {}),
  }
  const summary = { id, name, models, count: actions.length, rev, hasAvatar, hasLicense: license !== null }
  return { pack, summary, files, avatar: hasAvatar ? 'avatar.webp' : null, license }
}

function sendJson(res, status, payload, method) {
  const body = Buffer.from(JSON.stringify(payload))
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(body.byteLength),
    'cache-control': 'no-store',
  })
  res.end(method === 'HEAD' ? undefined : body)
}

function routeFailure(res, error) {
  if (res.headersSent) res.destroy()
  else sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
}

function methodRefused(req, res, methods) {
  if (req.method !== undefined && methods.includes(req.method)) return false
  res.writeHead(405, { allow: methods.join(', ') })
  res.end()
  return true
}

function refusalOf(ctx, req, peer) {
  if (peer !== undefined) {
    if (peer === null || typeof peer !== 'object' || peer.signal?.aborted === true) return 403
    return peer.principal?.kind === 'owner' ? undefined : 403
  }
  const connection = typeof ctx?.get === 'function' ? ctx.get('connection') : undefined
  if (typeof connection?.requestRejection === 'function') return connection.requestRejection(req)
  const address = req.socket?.remoteAddress
  const plain = typeof address === 'string' && address.startsWith('::ffff:') ? address.slice(7) : address
  const loopback = plain === '::1' || (typeof plain === 'string' && /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(plain))
  if (!loopback) return 403
  const host = req.headers?.host
  if (typeof host !== 'string' || host === '' || /[@/?#\\\s]/.test(host) || !URL.canParse(`http://${host}`)) return 403
  const parsed = new URL(`http://${host}`)
  if (parsed.username !== '' || parsed.password !== '' || parsed.pathname !== '/') return 403
  const name = parsed.hostname
  if (name !== 'localhost' && name !== '[::1]' && !/^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(name)) return 403
  const site = req.headers?.['sec-fetch-site']
  if (site !== undefined && site !== 'same-origin' && site !== 'none') return 403
  const origin = req.headers?.origin
  if (origin === undefined) return undefined
  if (!URL.canParse(origin)) return 403
  return new URL(origin).host === parsed.host ? undefined : 403
}

function fenceRefused(ctx, req, res, peer) {
  const refused = refusalOf(ctx, req, peer)
  if (refused === undefined) return false
  sendJson(res, refused, { ok: false, error: refused === 401 ? 'unauthorized' : 'forbidden' }, req.method)
  return true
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
        req.resume()
        return
      }
      chunks.push(bytes)
    })
    req.on('end', () => finish({ ok: true, body: Buffer.concat(chunks) }))
    req.on('error', () => finish({ ok: false, overflow: false }))
  })
}

function validateEntryPath(key) {
  if (typeof key !== 'string' || key === '' || key.length > 180 || /[\0-\x1f\\:]/.test(key)) return false
  if (key.split('/').some(part => part === '' || part === '.' || part === '..')) return false
  return ROOT_FILES.has(key) || SPRITE_FILE.test(key) || AUDIO_FILE.test(key)
}

async function importPack(root, req, res, catalogue) {
  const contentType = req.headers?.['content-type'] ?? ''
  if (!contentType.startsWith('multipart/form-data;')) {
    sendJson(res, 400, { ok: false, error: 'Expected a mascot pack upload' })
    return
  }
  const read = await readBody(req, MAX_IMPORT + 1024 * 1024)
  if (!read.ok) {
    sendJson(res, read.overflow ? 413 : 400, { ok: false, error: read.overflow ? '角色包超过大小上限' : '请求读取失败' })
    return
  }
  let form
  try {
    form = await new Response(new Uint8Array(read.body), { headers: { 'content-type': contentType } }).formData()
  } catch {
    sendJson(res, 400, { ok: false, error: '无法解析角色包上传' })
    return
  }
  mkdirSync(root, { recursive: true, mode: 0o700 })
  if (!lstatSync(root).isDirectory()) throw new Error('Invalid mascot root')
  const stage = mkdtempSync(join(root, '.incoming-'))
  let installed = false
  try {
    let count = 0
    let total = 0
    const names = new Set()
    for (const [key, value] of form.entries()) {
      if (typeof value === 'string') throw new Error('Invalid pack entry')
      if (++count > 1100) throw new Error('角色包文件过多')
      if (!value.size || value.size > MAX_ENTRY) throw new Error('单个角色包文件过大')
      total += value.size
      if (total > MAX_IMPORT) throw new Error('角色包超过大小上限')
      if (!validateEntryPath(key)) throw new Error(`不支持的文件：${key}`)
      const canonical = key.normalize('NFC').toLowerCase()
      if (names.has(canonical)) throw new Error('角色包包含重复文件')
      names.add(canonical)
      const bytes = Buffer.from(await value.arrayBuffer())
      if (key.endsWith('.webp')) checkWebp(bytes)
      else if (key.startsWith('audio/')) checkAudio(bytes, key)
      const target = safeJoin(stage, key)
      const parent = dirname(target)
      if (parent !== stage) mkdirSync(parent, { recursive: true, mode: 0o700 })
      writeFileSync(target, bytes, { flag: 'wx', mode: 0o600 })
    }
    if (!names.has('manifest.json') || !names.has('actions.json')) throw new Error('角色包缺少 manifest.json 或 actions.json')
    const manifest = JSON.parse(readFileSync(safeJoin(stage, 'manifest.json'), 'utf8'))
    if (!isPlainObject(manifest) || typeof manifest.id !== 'string' || !PACK_ID.test(manifest.id)) throw new Error('角色包 ID 无效')
    readPack(stage, manifest.id, true)
    const target = join(root, manifest.id)
    if (existsSync(target)) {
      sendJson(res, 409, { ok: false, error: '同 ID 角色包已存在，请先移除再导入' })
      return
    }
    renameSync(stage, target)
    installed = true
    catalogue(res, manifest.id)
  } catch (error) {
    sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : '角色包无效' })
  } finally {
    if (!installed) {
      try { rmSync(stage, { recursive: true, force: true }) } catch {}
    }
  }
}

function mascotRoutes(ctx) {
  const root = pluginPath(ctx, 'mascots')
  let cache = new Map()
  let problems = []
  let scanned = false
  const scan = () => {
    problems = []
    cache = new Map()
    if (lstatSync(root, { throwIfNoEntry: false })?.isDirectory()) {
      for (const entry of readdirSync(root, { withFileTypes: true })) {
        if (!entry.isDirectory() || !PACK_ID.test(entry.name)) continue
        try {
          cache.set(entry.name, readPack(join(root, entry.name), entry.name))
        } catch (error) {
          problems.push(entry.name)
          ctx.logger?.warn?.(`oh-my-jing: mascot unavailable ${entry.name}: ${error instanceof Error ? error.message : String(error)}`)
        }
      }
    }
    scanned = true
  }
  const catalogue = (res, added, method) => {
    scan()
    const payload = {
      ok: true,
      packs: [...cache.values()].map(item => item.summary),
      problems,
    }
    if (added !== undefined) payload.added = added
    sendJson(res, 200, payload, method)
  }
  async function handle(req, res, peer) {
    if (methodRefused(req, res, ['GET', 'HEAD', 'POST', 'DELETE'])) return
    if (fenceRefused(ctx, req, res, peer)) return
    const query = new URL(req.url ?? '/', 'http://local').searchParams
    if (req.method === 'POST') {
      await importPack(root, req, res, catalogue)
      return
    }
    if (req.method === 'DELETE') {
      const id = query.get('id')
      const rev = query.get('rev')
      if (id === null || !PACK_ID.test(id)) return sendJson(res, 400, { ok: false, error: '角色包 ID 无效' })
      if (!scanned) scan()
      const entry = cache.get(id)
      if (!entry || entry.summary.rev !== rev) return sendJson(res, 404, { ok: false, error: '角色包不存在或已更新' })
      const dir = join(root, id)
      if (!insideRoot(dir, root)) return sendJson(res, 400, { ok: false })
      rmSync(dir, { recursive: true, force: true })
      catalogue(res, undefined, req.method)
      return
    }
    if (req.method === 'HEAD') {
      sendJson(res, 200, { ok: true }, 'HEAD')
      return
    }
    const id = query.get('id')
    const rev = query.get('rev')
    if (id === null) {
      if (query.has('refresh') || !scanned) scan()
      catalogue(res, undefined, req.method)
      return
    }
    if (!PACK_ID.test(id)) return sendJson(res, 404, { ok: false })
    if (!scanned) scan()
    const entry = cache.get(id)
    if (!entry || entry.summary.rev !== rev) return sendJson(res, 404, { ok: false })
    const file = query.get('file')
    if (file === null) {
      sendJson(res, 200, { ok: true, pack: entry.pack }, req.method)
      return
    }
    let relativePath = null
    if (file === 'avatar') {
      relativePath = entry.avatar
    } else if (/^\d{1,4}$/.test(file)) {
      const index = Number(file)
      const item = entry.files[index]
      if (!item) return sendJson(res, 404, { ok: false })
      relativePath = query.get('sound') === '1' ? item.audio : item.webp
    } else if (file === 'license') {
      relativePath = entry.license
    }
    if (relativePath === null) return sendJson(res, 404, { ok: false })
    try {
      const path = safeJoin(join(root, id), relativePath)
      const stat = safeFile(path, MAX_ENTRY)
      const data = readFileSync(path)
      res.writeHead(200, {
        'content-type': mediaType(relativePath),
        'content-length': String(data.length),
        'cache-control': 'private, max-age=86400',
        'x-content-type-options': 'nosniff',
      })
      res.end(req.method === 'HEAD' ? undefined : data)
    } catch {
      sendJson(res, 404, { ok: false })
    }
  }
  return {
    path: ROUTE_PATH,
    handler: (req, res, peer) => handle(req, res, peer).catch(error => routeFailure(res, error)),
  }
}

export function apply(ctx, pluginConfig) {
  const configRoot = pluginConfig !== null && typeof pluginConfig === 'object' && !Array.isArray(pluginConfig) ? pluginConfig : {}
  if (typeof ctx?.on === 'function' && typeof ctx?.effect === 'function') {
    ctx.effect(() => ctx.on('webserver/index-inject', (table) => {
      if (!Array.isArray(table)) return
      try {
        const prefs = readPwaPrefs(ctx)
        if (prefs.themeEnabled === false) return
        table.push({ kind: 'html', placement: 'head', html: buildPwaHeadMeta(readHostThemePreference(ctx)) })
      } catch {}
    }), 'oh-my-jing: pwa head meta')
  }
  // Session supplemental activity (integrated plugin service):
  // Host service + owner-only RPC + plugin-owned JSON store. If another plugin
  // (e.g. a standalone legacy provider) already provides the service, stand
  // down instead of registering a duplicate until the next host restart.
  const existing = typeof ctx?.get === 'function' ? ctx.get('sessionActivity') : undefined
  if (existing === undefined) {
    try {
      const config = resolveConfig(configRoot.sessionActivity)
      const dir = resolveDataDir(ctx, config)
      const warn = (message) => {
        const line = String(message).replace(/\s+/g, ' ').trim().slice(0, 400)
        try { ctx.logger?.warn?.(`oh-my-jing session-activity: ${line}`) } catch {}
        console.error(`[oh-my-jing session-activity] ${line}`)
      }
      const store = createSessionActivityStore({
        dir,
        limits: config,
        logger: { warn },
        runId: randomUUID(),
      })
      const service = {
        upsert: (sessionId, item) => store.upsert(sessionId, item),
        list: (sessionId, options) => store.list(sessionId, options),
      }
      ctx.effect(function* () {
        yield ctx.effect(() => () => store.close(), 'oh-my-jing: session-activity store')
        yield ctx.provide('sessionActivity', service)
      }, 'oh-my-jing: session-activity service')
      const enrich = createTurnEnricher(ctx)
      if (typeof ctx?.inject === 'function') {
        ctx.inject(['connection', 'webServer'], (child) => {
          child.connection.rpc.handle(RPC_CHANNEL, createRpcHandler(service, {
            enrich,
            turnKey: (sessionId) => enrich.turnKey(sessionId),
          }))
        })
      }
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: session-activity unavailable: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else {
    ctx?.logger?.warn?.('oh-my-jing: sessionActivity already provided; skipping integrated session-activity')
  }

  const mount = (scope) => {
    const server = scope?.webServer ?? (typeof ctx?.get === 'function' ? ctx.get('webServer') : undefined)
    if (!server || typeof server.register !== 'function') {
      ctx?.logger?.warn?.('oh-my-jing: web server unavailable; mascot pack routes not registered')
      return
    }
    const routes = mascotRoutes(ctx)
    const run = () => {
      try {
        const dispose = server.register({ path: routes.path, kind: 'exact', handler: routes.handler })
        return () => { if (typeof dispose === 'function') dispose() }
      } catch (error) {
        ctx?.logger?.warn?.(`oh-my-jing: mascot routes unavailable: ${error instanceof Error ? error.message : String(error)}`)
        return () => {}
      }
    }
    if (typeof scope?.effect === 'function') scope.effect(run, 'oh-my-jing: mascot packs')
    else run()
  }
  if (typeof ctx?.inject === 'function') {
    try {
      ctx.inject(['webServer'], mount)
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: webServer inject failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else {
    mount(ctx)
  }

  // Read-only system monitor (generic "System Monitor" view / sidebar mini):
  // Node collectors + owner-only same-origin JSON routes under /oh-my-jing/monitor.
  const mountMonitor = (scope) => {
    const server = scope?.webServer ?? (typeof ctx?.get === 'function' ? ctx.get('webServer') : undefined)
    if (!server || typeof server.register !== 'function') {
      ctx?.logger?.warn?.('oh-my-jing: web server unavailable; system monitor routes not registered')
      return
    }
    const monitor = createSystemMonitor({ ctx, env: process.env, pluginConfig: configRoot.monitor, logger: ctx?.logger })
    const run = () => {
      let disposeRoute = null
      try {
        disposeRoute = server.register({
          kind: 'prefix',
          path: monitor.prefix,
          resource: (request, peer) => monitor.handle(request, peer),
        })
      } catch (error) {
        ctx?.logger?.warn?.(`oh-my-jing: system monitor unavailable: ${error instanceof Error ? error.message : String(error)}`)
        monitor.stop()
        return () => {}
      }
      monitor.start()
      return () => {
        try { if (typeof disposeRoute === 'function') disposeRoute() } catch {}
        monitor.stop()
      }
    }
    if (typeof scope?.effect === 'function') scope.effect(run, 'oh-my-jing: system monitor')
    else run()
  }
  if (typeof ctx?.inject === 'function') {
    try {
      ctx.inject(['webServer'], mountMonitor)
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: monitor webServer inject failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else {
    mountMonitor(ctx)
  }

  // User preferences persistence (owner-only same-origin JSON store):
  // localStorage remains the client's first-paint cache/fallback; Host is primary.
  const mountPrefs = (scope) => {
    const server = scope?.webServer ?? (typeof ctx?.get === 'function' ? ctx.get('webServer') : undefined)
    if (!server || typeof server.register !== 'function') {
      ctx?.logger?.warn?.('oh-my-jing: web server unavailable; prefs routes not registered')
      return
    }
    let store = null
    let disposeRoute = null
    try {
      store = createPrefsStore({ dir: resolvePrefsDir(ctx), logger: ctx?.logger })
      disposeRoute = server.register({
        path: PREFS_ROUTE,
        kind: 'exact',
        handler: createPrefsHandler(store),
      })
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: prefs route unavailable: ${error instanceof Error ? error.message : String(error)}`)
      try { store?.close?.() } catch {}
      return
    }
    const dispose = () => {
      try { if (typeof disposeRoute === 'function') disposeRoute() } catch {}
      try { store?.close?.() } catch {}
    }
    if (typeof scope?.effect === 'function') scope.effect(() => dispose, 'oh-my-jing: prefs')
  }
  if (typeof ctx?.inject === 'function') {
    try {
      ctx.inject(['webServer'], mountPrefs)
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: prefs webServer inject failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else {
    mountPrefs(ctx)
  }

  // Bundled web-font subsets (same-origin, owner/local read-only). Font files
  // are static assets in the package; no user data or writes are involved.
  const mountFonts = (scope) => {
    const server = scope?.webServer ?? (typeof ctx?.get === 'function' ? ctx.get('webServer') : undefined)
    if (!server || typeof server.register !== 'function') {
      ctx?.logger?.warn?.('oh-my-jing: web server unavailable; font routes not registered')
      return
    }
    let disposeRoute = null
    try {
      disposeRoute = server.register({
        path: FONTS_ROUTE,
        kind: 'prefix',
        handler: createFontsHandler({ refusal: (req, peer) => refusalOf(ctx, req, peer) }),
      })
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: fonts route unavailable: ${error instanceof Error ? error.message : String(error)}`)
      return
    }
    const dispose = () => { try { if (typeof disposeRoute === 'function') disposeRoute() } catch {} }
    if (typeof scope?.effect === 'function') scope.effect(() => dispose, 'oh-my-jing: fonts')
    else dispose()
  }
  if (typeof ctx?.inject === 'function') {
    try {
      ctx.inject(['webServer'], mountFonts)
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: fonts webServer inject failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else {
    mountFonts(ctx)
  }

  // External themes (owner-only same-origin JSON store under
  // $DSH_HOME/oh-my-jing/themes). Built-in ids stay read-only from theme.config.js.
  const mountThemes = (scope) => {
    const server = scope?.webServer ?? (typeof ctx?.get === 'function' ? ctx.get('webServer') : undefined)
    if (!server || typeof server.register !== 'function') {
      ctx?.logger?.warn?.('oh-my-jing: web server unavailable; themes routes not registered')
      return
    }
    let store = null
    let disposeRoute = null
    try {
      store = createThemesStore({
        dir: resolveThemesDir(ctx),
        builtInIds: [
          ...(Array.isArray(themeConfig.themes) ? themeConfig.themes.map((theme) => theme.id) : []),
          ...(themeConfig.legacyThemeIds !== null && typeof themeConfig.legacyThemeIds === 'object' ? Object.keys(themeConfig.legacyThemeIds) : []),
        ],
        designDefaults: themeConfig.design?.defaults ?? null,
        logger: ctx?.logger,
      })
      disposeRoute = server.register({
        path: THEMES_ROUTE,
        kind: 'prefix',
        handler: createThemesHandler(store),
      })
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: themes route unavailable: ${error instanceof Error ? error.message : String(error)}`)
      try { store?.close?.() } catch {}
      return
    }
    const dispose = () => {
      try { if (typeof disposeRoute === 'function') disposeRoute() } catch {}
      try { store?.close?.() } catch {}
    }
    if (typeof scope?.effect === 'function') scope.effect(() => dispose, 'oh-my-jing: themes')
  }
  if (typeof ctx?.inject === 'function') {
    try {
      ctx.inject(['webServer'], mountThemes)
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: themes webServer inject failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else {
    mountThemes(ctx)
  }

  // PWA shell: static anonymous manifest route overriding the host fallback
  // with the active theme's background colour; no prefs beyond the colour pair
  // are exposed. The host keeps owning theme-color and the page shell.
  const mountPwa = (scope) => {
    const server = scope?.webServer ?? (typeof ctx?.get === 'function' ? ctx.get('webServer') : undefined)
    if (!server || typeof server.register !== 'function') {
      ctx?.logger?.warn?.('oh-my-jing: web server unavailable; PWA manifest route not registered')
      return
    }
    let themesStore = null
    try {
      themesStore = createThemesStore({
        dir: resolveThemesDir(ctx),
        builtInIds: [
          ...(Array.isArray(themeConfig.themes) ? themeConfig.themes.map((theme) => theme.id) : []),
          ...(themeConfig.legacyThemeIds !== null && typeof themeConfig.legacyThemeIds === 'object' ? Object.keys(themeConfig.legacyThemeIds) : []),
        ],
        designDefaults: themeConfig.design?.defaults ?? null,
        logger: ctx?.logger,
      })
    } catch {}
    const resource = async () => {
      const prefs = readPwaPrefs(ctx)
      const preference = readHostThemePreference(ctx)
      let externalThemes = []
      if (themesStore !== null) {
        try { externalThemes = (await themesStore.list())?.themes ?? [] } catch {}
      }
      const colors = resolvePwaColors({
        prefs,
        preference,
        builtinThemes: Array.isArray(themeConfig.themes) ? themeConfig.themes : [],
        externalThemes,
        defaultThemeId: themeConfig.defaultTheme,
      })
      return new Response(JSON.stringify(buildPwaManifest(colors), null, 2), {
        headers: {
          'content-type': 'application/manifest+json',
          'cache-control': 'no-cache',
          'x-content-type-options': 'nosniff',
        },
      })
    }
    let disposeRoute = null
    try {
      disposeRoute = server.register({
        path: PWA_MANIFEST_ROUTE,
        kind: 'exact',
        auth: 'anonymous',
        resource,
      })
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: PWA manifest route unavailable: ${error instanceof Error ? error.message : String(error)}`)
      try { themesStore?.close?.() } catch {}
      return
    }
    const dispose = () => {
      try { if (typeof disposeRoute === 'function') disposeRoute() } catch {}
      try { themesStore?.close?.() } catch {}
    }
    if (typeof scope?.effect === 'function') scope.effect(() => dispose, 'oh-my-jing: pwa manifest')
  }
  if (typeof ctx?.inject === 'function') {
    try {
      ctx.inject(['webServer'], mountPwa)
    } catch (error) {
      ctx?.logger?.warn?.(`oh-my-jing: PWA manifest webServer inject failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else {
    mountPwa(ctx)
  }
}
