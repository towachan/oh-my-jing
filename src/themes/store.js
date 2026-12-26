/**
 * Host-side store for user-imported themes.
 *
 * Files live at $DSH_HOME/oh-my-jing/themes/<id>.json as
 * { schemaVersion: 1, updatedAt, theme }. Only external ids are accepted;
 * built-in ids and the reserved "import" segment are rejected. Every file is
 * validated with the shared theme schema before it is listed or written.
 */
import { randomUUID } from 'node:crypto'
import { chmodSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { ID_RE, ThemeValidationError, hasDangerousKeys, validateTheme } from './schema.js'

export const THEMES_SCHEMA_VERSION = 1
export const THEMES_ROUTE = '/oh-my-jing/themes'
export const MAX_THEME_FILE_BYTES = 256 * 1024
export const MAX_THEMES = 64
const RESERVED_IDS = new Set(['import'])

export function resolveThemesDir(ctx) {
  try {
    const resolve = typeof ctx?.get === 'function' ? ctx.get('dshHomePath') : undefined
    if (typeof resolve === 'function') {
      const dir = resolve('oh-my-jing', 'themes')
      if (typeof dir === 'string' && dir !== '') return dir
    }
  } catch {}
  const base = typeof process.env.DSH_HOME === 'string' && process.env.DSH_HOME !== ''
    ? process.env.DSH_HOME
    : join(homedir(), '.dsh')
  return join(base, 'oh-my-jing', 'themes')
}

export class ThemeStoreError extends Error {
  constructor(status, code, message = code, field = null, extra = {}) {
    super(message)
    this.name = 'ThemeStoreError'
    this.status = status
    this.code = code
    this.field = field
    this.extra = extra
  }
}

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const isReserved = (id, builtInIds) => RESERVED_IDS.has(id) || builtInIds.has(id)

function normalizeInput(input, designDefaults) {
  if (hasDangerousKeys(input)) throw new ThemeStoreError(400, 'forbidden-key', 'theme contains a dangerous object key')
  let theme = input
  if (isPlainObject(theme) && Object.hasOwn(theme, 'theme')) {
    for (const key of Object.keys(theme)) if (key !== 'schemaVersion' && key !== 'updatedAt' && key !== 'theme') throw new ThemeStoreError(400, 'invalid-envelope', 'theme envelope has an unknown key')
    if (theme.schemaVersion !== undefined && theme.schemaVersion !== THEMES_SCHEMA_VERSION) {
      throw new ThemeStoreError(400, 'unsupported-schema', 'unsupported theme schema')
    }
    theme = theme.theme
  }
  if (hasDangerousKeys(theme)) throw new ThemeStoreError(400, 'forbidden-key', 'theme contains a dangerous object key')
  if (!isPlainObject(theme)) throw new ThemeStoreError(400, 'invalid-theme', 'theme must be an object')
  try {
    validateTheme(theme, { designDefaults, where: 'theme', allowCustomCss: true })
  } catch (error) {
    if (error instanceof ThemeValidationError) {
      throw new ThemeStoreError(error.code === 'custom-css-too-large' ? 413 : 400, error.code, error.message, error.field)
    }
    throw new ThemeStoreError(400, 'invalid-theme', 'invalid theme')
  }
  return theme
}

export function createThemesStore({ dir, builtInIds = [], designDefaults = null, maxThemes = MAX_THEMES, maxBytes = MAX_THEME_FILE_BYTES, logger } = {}) {
  if (typeof dir !== 'string' || dir === '') throw new Error('themes store requires a directory')
  const builtins = new Set(Array.isArray(builtInIds) ? builtInIds : [])
  const warn = (message) => { try { logger?.warn?.(`oh-my-jing themes: ${message}`) } catch {} }
  let queue = Promise.resolve()
  const enqueue = (task) => {
    const run = queue.then(task, task)
    queue = run.catch(() => {})
    return run
  }

  const ensureDir = () => {
    mkdirSync(dir, { recursive: true, mode: 0o700 })
    const stat = lstatSync(dir)
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new ThemeStoreError(500, 'invalid-themes-dir', 'themes directory must be a regular directory')
    try { chmodSync(dir, 0o700) } catch {}
  }
  const inspectDir = () => {
    let stat
    try { stat = lstatSync(dir) } catch (error) {
      if (error && error.code === 'ENOENT') return false
      throw new ThemeStoreError(500, 'themes-read-failed', 'cannot read themes directory')
    }
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new ThemeStoreError(500, 'invalid-themes-dir', 'themes directory must be a regular directory')
    return true
  }
  const targetPath = (id) => join(dir, `${id}.json`)
  const inspectTarget = (id) => {
    let stat
    try { stat = lstatSync(targetPath(id)) } catch (error) {
      if (error && error.code === 'ENOENT') return null
      throw new ThemeStoreError(500, 'theme-read-failed', 'cannot read theme file')
    }
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) throw new ThemeStoreError(500, 'invalid-theme-file', 'theme file is not a regular file')
    return stat
  }
  const assertExternalId = (id) => {
    if (typeof id !== 'string' || !ID_RE.test(id)) throw new ThemeStoreError(400, 'invalid-id', 'invalid theme id')
    if (isReserved(id, builtins)) throw new ThemeStoreError(400, 'reserved-id', 'theme id is reserved')
  }
  const readEnvelope = (name, base) => {
    const full = join(dir, name)
    const stat = lstatSync(full)
    if (!stat.isFile() || stat.isSymbolicLink()) throw new ThemeStoreError(500, 'invalid-theme-file', 'theme file is not a regular file')
    if (stat.size > maxBytes) throw new ThemeStoreError(413, 'theme-too-large', 'theme file is too large')
    let envelope
    try { envelope = JSON.parse(readFileSync(full, 'utf8')) } catch { throw new ThemeStoreError(400, 'invalid-json', 'theme file is not valid JSON') }
    if (hasDangerousKeys(envelope)) throw new ThemeStoreError(400, 'forbidden-key', 'theme file contains a dangerous object key')
    if (!isPlainObject(envelope) || envelope.schemaVersion !== THEMES_SCHEMA_VERSION || !isPlainObject(envelope.theme)) {
      throw new ThemeStoreError(400, 'invalid-envelope', 'theme file has an invalid envelope')
    }
    if (envelope.theme.id !== base) throw new ThemeStoreError(400, 'id-mismatch', 'theme id does not match its file name')
    try {
      validateTheme(envelope.theme, { designDefaults, where: 'theme', allowCustomCss: true })
    } catch (error) {
      if (error instanceof ThemeValidationError) throw new ThemeStoreError(error.code === 'custom-css-too-large' ? 413 : 400, error.code, error.message, error.field)
      throw new ThemeStoreError(400, 'invalid-theme', 'invalid theme')
    }
    return envelope.theme
  }
  const countThemeFiles = () => {
    try { return readdirSync(dir).filter((name) => name.endsWith('.json') && !name.startsWith('.')).length } catch { return 0 }
  }
  const writeTheme = (theme) => {
    ensureDir()
    const existing = inspectTarget(theme.id)
    const envelope = { schemaVersion: THEMES_SCHEMA_VERSION, updatedAt: new Date().toISOString(), theme }
    const data = JSON.stringify(envelope, null, 2)
    if (Buffer.byteLength(data, 'utf8') > maxBytes) throw new ThemeStoreError(413, 'theme-too-large', 'theme file is too large')
    const temp = join(dir, `.theme.${theme.id}.${randomUUID().slice(0, 8)}.tmp`)
    if (existing !== null) {
      // Keep the previous file intact until rename succeeds.
    }
    try {
      writeFileSync(temp, data, { mode: 0o600, flag: 'wx' })
      renameSync(temp, targetPath(theme.id))
      try { chmodSync(targetPath(theme.id), 0o600) } catch {}
    } catch (error) {
      try { rmSync(temp, { force: true }) } catch {}
      throw new ThemeStoreError(500, 'theme-write-failed', 'cannot write theme file')
    }
  }

  const listSync = () => {
    if (!inspectDir()) return { themes: [], errors: [] }
    const themes = []
    const errors = []
    const names = readdirSync(dir).filter((name) => name.endsWith('.json') && !name.startsWith('.')).sort()
    for (const name of names) {
      const base = name.slice(0, -5)
      try {
        if (!ID_RE.test(base) || isReserved(base, builtins)) throw new ThemeStoreError(400, 'reserved-id', 'theme id is reserved')
        const theme = readEnvelope(name, base)
        themes.push(theme)
      } catch (error) {
        const code = error instanceof ThemeStoreError ? error.code : 'invalid-theme'
        errors.push({ file: name, code, message: error instanceof ThemeStoreError ? error.message : 'invalid theme' })
      }
    }
    themes.sort((left, right) => left.id < right.id ? -1 : left.id > right.id ? 1 : 0)
    return { themes, errors }
  }

  const importSync = (input) => {
    const theme = normalizeInput(input, designDefaults)
    assertExternalId(theme.id)
    const dirExists = inspectDir()
    const existing = dirExists ? inspectTarget(theme.id) : null
    if (existing !== null) throw new ThemeStoreError(409, 'theme-exists', 'theme id already exists')
    if (countThemeFiles() >= maxThemes) throw new ThemeStoreError(409, 'too-many-themes', 'too many external themes')
    writeTheme(theme)
    return theme
  }
  const putSync = (id, input) => {
    assertExternalId(id)
    if (!inspectDir() || inspectTarget(id) === null) throw new ThemeStoreError(404, 'theme-not-found', 'theme not found')
    const theme = normalizeInput(input, designDefaults)
    if (theme.id !== id) throw new ThemeStoreError(400, 'id-mismatch', 'theme id does not match the path')
    writeTheme(theme)
    return theme
  }
  const deleteSync = (id) => {
    assertExternalId(id)
    if (!inspectDir() || inspectTarget(id) === null) throw new ThemeStoreError(404, 'theme-not-found', 'theme not found')
    try { unlinkSync(targetPath(id)) } catch { throw new ThemeStoreError(500, 'theme-delete-failed', 'cannot delete theme file') }
    return id
  }

  return {
    list: () => enqueue(() => listSync()),
    import: (input) => enqueue(() => importSync(input)),
    put: (id, input) => enqueue(() => putSync(id, input)),
    delete: (id) => enqueue(() => deleteSync(id)),
    close: () => queue.catch(() => {}),
    warn,
  }
}

export { ID_RE }
