#!/usr/bin/env node
// Inline theme.config.js into client.js without external dependencies.
// Usage: node scripts/build-client.mjs [--check]
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import themeConfig from '../theme.config.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const clientPath = join(root, 'client.js')
const START = '    // @theme-config:start'
const END = '    // @theme-config:end'
const REQUIRED_COLORS = ['background', 'surface', 'primaryText', 'secondaryText', 'primaryButton', 'secondaryButton', 'accent', 'divider']
const ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/
const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

const fail = (message) => { throw new Error(`theme.config.js: ${message}`) }

function checkDecodedSvg(value, where, { strictUrl = false } = {}) {
  const scan = (encoded) => {
    let decoded = encoded
    try { decoded = decodeURIComponent(encoded) } catch { fail(`${where} has malformed percent-encoded SVG data`) }
    if (/<\/?(?:script|foreignObject|iframe|object|embed)|javascript:|\bon[a-z]+\s*=|(?:xlink:)?href\s*=/i.test(decoded)) {
      fail(`${where} contains a forbidden SVG fragment`)
    }
  }
  if (strictUrl) {
    if (value.startsWith('data:image/svg+xml,')) scan(value.slice('data:image/svg+xml,'.length))
    return
  }
  for (const match of value.matchAll(/url\(\s*(?:"(data:image\/svg\+xml,[^"]*)"|'(data:image\/svg\+xml,[^']*)'|(data:image\/svg\+xml,[^)\s]+))\s*\)/gi)) {
    scan(match[1] ?? match[2] ?? match[3])
  }
}

function checkStyleValue(value, where, { strictUrl = false } = {}) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 20000) fail(`${where} must be a non-empty string`)
  if (/[{};]/.test(value)) fail(`${where} contains a forbidden CSS delimiter ({} or ;)`)
  if (/[\r\n\\]/.test(value) || value.includes('/*') || value.includes('*/') || /@import/i.test(value)) fail(`${where} contains forbidden CSS escapes or comments`)
  if (/<\/?(?:script|style)|<!--|javascript:|\bon[a-z]+\s*=|expression\s*\(/i.test(value)) fail(`${where} contains a forbidden CSS fragment`)
  if (/\b(?:image-set|-webkit-image-set|image|src)\s*\(/i.test(value)) fail(`${where} uses a forbidden CSS image function`)
  if (/url\(\s*(?!['"]?data:image\/svg\+xml,)/i.test(value)) fail(`${where} may only embed data:image/svg+xml URLs`)
  checkDecodedSvg(value, where, { strictUrl })
  if (strictUrl && /["\\\r\n]/.test(value)) fail(`${where} contains characters not allowed in an SVG data URL`)
}

function checkName(value, where) {
  if (typeof value === 'string') {
    if (value.trim() === '') fail(`${where} must not be empty`)
    return
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length === 0) fail(`${where} must be a non-empty string or locale map`)
  for (const lang of ['zh', 'en']) {
    if (typeof value[lang] !== 'string' || value[lang].trim() === '') fail(`${where}.${lang} must be a non-empty string`)
  }
}

function checkStringMap(map, where, { keys = true } = {}) {
  if (map === null || typeof map !== 'object' || Array.isArray(map)) fail(`${where} must be an object`)
  for (const [key, value] of Object.entries(map)) {
    if (keys && !/^--[a-zA-Z0-9_-]+$/.test(key)) fail(`${where}.${key} is not a CSS custom property`)
    checkStyleValue(value, keys ? `${where}.${key}` : `${where}`)
  }
}

function validate(config) {
  if (config === null || typeof config !== 'object' || Array.isArray(config)) fail('default export must be an object')
  if (config.schemaVersion !== 1) fail('schemaVersion must be 1')
  if (!Array.isArray(config.themes) || config.themes.length === 0) fail('themes must be a non-empty array')
  const ids = new Set()
  for (const [index, theme] of config.themes.entries()) {
    const where = `themes[${index}]`
    if (theme === null || typeof theme !== 'object' || Array.isArray(theme)) fail(`${where} must be an object`)
    if (typeof theme.id !== 'string' || !ID_RE.test(theme.id)) fail(`${where}.id must match ${ID_RE}`)
    if (ids.has(theme.id)) fail(`duplicate theme id ${theme.id}`)
    ids.add(theme.id)
    checkName(theme.name, `${where}.name`)
    if (!Array.isArray(theme.swatch) || theme.swatch.length < 2 || theme.swatch.some((color) => typeof color !== 'string' || !HEX_RE.test(color))) fail(`${where}.swatch must contain at least two hex colours`)
    for (const key of ['primary', 'secondary', 'accent', 'warm', 'darkSurface', 'darkText']) {
      if (typeof theme[key] !== 'string' || !HEX_RE.test(theme[key])) fail(`${where}.${key} must be a hex colour`)
    }
    if (typeof theme.darkFilled !== 'boolean') fail(`${where}.darkFilled must be boolean`)
    for (const mode of ['light', 'dark']) {
      const colors = theme[mode]
      if (colors === null || typeof colors !== 'object' || Array.isArray(colors)) fail(`${where}.${mode} must be an object`)
      for (const key of REQUIRED_COLORS) {
        if (typeof colors[key] !== 'string' || !HEX_RE.test(colors[key])) fail(`${where}.${mode}.${key} must be a hex colour`)
      }
    }
    const styles = theme.styles
    if (styles === null || typeof styles !== 'object' || Array.isArray(styles)) fail(`${where}.styles must be an object`)
    for (const key of ['light', 'dark', 'lightCode']) checkStringMap(styles[key], `${where}.styles.${key}`)
    if (styles.bubble === null || typeof styles.bubble !== 'object') fail(`${where}.styles.bubble must be an object`)
    for (const key of ['light', 'dark']) checkStringMap(styles.bubble[key], `${where}.styles.bubble.${key}`)
    const running = styles.runningIcon
    if (running === null || typeof running !== 'object') fail(`${where}.styles.runningIcon must be an object`)
    if (running.kind === 'host') {
      // host keeps the host's own whale icon
    } else if (running.kind === 'mask') {
      if (typeof running.mask !== 'string' || !running.mask.startsWith('data:image/svg+xml,')) fail(`${where}.styles.runningIcon.mask must be a data:image/svg+xml URL`)
      checkStyleValue(running.mask, `${where}.styles.runningIcon.mask`, { strictUrl: true })
      if (typeof running.animation !== 'string' || !/^[a-zA-Z0-9_-]+\s+\d+(?:\.\d+)?s\s+ease-in-out\s+infinite$/.test(running.animation)) fail(`${where}.styles.runningIcon.animation must look like "name 2.2s ease-in-out infinite"`)
    } else fail(`${where}.styles.runningIcon.kind must be "host" or "mask"`)
  }
  if (typeof config.defaultTheme !== 'string' || !ids.has(config.defaultTheme)) fail('defaultTheme must reference a theme id')
  const fonts = config.fonts
  if (fonts === null || typeof fonts !== 'object' || Array.isArray(fonts)) fail('fonts must be an object')
  if (!Array.isArray(fonts.schemes) || fonts.schemes.length === 0) fail('fonts.schemes must be a non-empty array')
  const schemeIds = new Set()
  for (const [index, scheme] of fonts.schemes.entries()) {
    const where = `fonts.schemes[${index}]`
    if (typeof scheme.id !== 'string' || !ID_RE.test(scheme.id)) fail(`${where}.id must match ${ID_RE}`)
    if (schemeIds.has(scheme.id)) fail(`duplicate font scheme id ${scheme.id}`)
    schemeIds.add(scheme.id)
    checkName(scheme.name, `${where}.name`)
    checkStyleValue(scheme.prose, `${where}.prose`)
    if (scheme.isHostDefault !== undefined && typeof scheme.isHostDefault !== 'boolean') fail(`${where}.isHostDefault must be boolean`)
  }
  if (typeof fonts.defaultScheme !== 'string' || !schemeIds.has(fonts.defaultScheme)) fail('fonts.defaultScheme must reference a scheme id')
  if (fonts.fallbacks === null || typeof fonts.fallbacks !== 'object') fail('fonts.fallbacks must be an object')
  checkStyleValue(fonts.fallbacks.ui, 'fonts.fallbacks.ui')
  checkStyleValue(fonts.fallbacks.code, 'fonts.fallbacks.code')
}

function serialize(config) {
  return JSON.stringify(config, null, 2)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

async function main() {
  const checkOnly = process.argv.includes('--check')
  validate(themeConfig)
  const raw = await readFile(clientPath, 'utf8')
  const source = raw.replace(/\r\n?/g, '\n')
  const lines = source.split('\n')
  const startLines = lines.map((line, index) => line === START ? index : -1).filter((index) => index >= 0)
  const endLines = lines.map((line, index) => line === END ? index : -1).filter((index) => index >= 0)
  if (startLines.length !== 1 || endLines.length !== 1) {
    console.error(`build-client: expected exactly one "${START}" and "${END}" line marker (found ${startLines.length}/${endLines.length})`)
    process.exit(1)
  }
  const start = startLines[0]
  const end = endLines[0]
  if (end < start) {
    console.error('build-client: theme-config end marker appears before start marker')
    process.exit(1)
  }
  const blockLines = [START, `    const THEME_CONFIG = ${serialize(themeConfig)};`, END]
  const next = [...lines.slice(0, start), ...blockLines, ...lines.slice(end + 1)].join('\n')
  if (next === raw) {
    console.log('build-client: client.js is already in sync')
    return
  }
  if (checkOnly) {
    console.error('build-client: client.js is out of sync with theme.config.js; run "node scripts/build-client.mjs"')
    process.exit(1)
  }
  await writeFile(clientPath, next, 'utf8')
  console.log('build-client: inlined theme.config.js into client.js')
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
export { validate }
