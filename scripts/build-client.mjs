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
const DESIGN_SHAPE = {
  codeBlock: { radius: 0, borderWidth: 0, padding: '', bannerBorderWidth: 0, shadow: '' },
  thinking: { textMix: [0, 0], ruleWidth: 0, ruleMix: 0, rulePadding: 0, chipBgMix: 0, chipBorderMix: 0 },
  bubble: { maxWidth: 0, padding: '', radius: '', accentWidth: 0, accentSize: 0, accentRadius: 0 },
  glass: {
    headerFadeHeight: 0, headerFadeBlur: 0, headerFadeSaturate: 0,
    panelLightOpacity: 0, panelLightBlur: 0, panelLightSaturate: 0,
    panelDarkMix: 0, panelDarkBlur: 0, panelDarkSaturate: 0,
    headerLightBgOpacity: 0,
    lightGlassBlur: 0, lightGlassSaturate: 0,
    darkGlassBlur: 0, darkGlassSaturate: 0,
    sidebarDarkBlur: 0, sidebarDarkSaturate: 0,
    stickyLightBlur: 0, stickyLightSaturate: 0,
    stickyDarkBlur: 0, stickyDarkSaturate: 0,
    seatBlur: 0,
  },
  shape: { panelRadius: 0, cardRadius: 0, borderWidth: 0, topLine: 0 },
  runningRow: { lineHeight: 0, minHeight: 0, shimmerSeconds: 0 },
  sessionActivity: { groupMaxHeight: 0, rowMinHeight: 0, rowLineHeight: 0, rowPadding: '', rowRadius: 0, subRowMinHeight: 0, subRowPadding: '', shimmerSeconds: 0 },
  dock: {
    contextStops: { light: [{ at: 0, color: '#000000' }], dark: [{ at: 0, color: '#000000' }] },
    statToneColors: { light: ['#000000'], dark: ['#000000'] },
    cacheHitStops: [0], speedStops: [0],
  },
  settings: { cardPadding: '', cardBorder: '', cardRadius: '', rowGap: 0, rowPadding: '', titleSize: 0, titleLineHeight: 0, titleWeight: 0, descSize: 0, descLineHeight: 0, disabledOpacity: 0 },
  motion: {
    followSlideMs: 0, followDenseGapMs: 0, followCalmGapMs: 0, followGlideEase: '',
    reasoningHoldMs: 0, reasoningStepMs: 0, reasoningStepEase: '',
    foldGlideMs: 0, foldGlideEase: '', revealFadeMs: 0, revealStaggerMs: 0,
    summaryRollMs: 0, summaryRollEase: '', rowEnterMs: 0, rowEnterEase: '',
    sendGrowMs: 0, sendGrowEase: '', sendFlightMs: 0, sendFlightEase: '',
    sendLandMs: 0, sendLandEase: '', sendRescueMs: 0,
    wordOutMs: 0, wordInMs: 0, wordEase: '',
    badgeOutMs: 0, badgeOutEase: '', badgeInMs: 0, badgeInEase: '',
    focusSettleMs: 0, caretSlideMs: 0, caretSlideEase: '',
    caretBlinkMs: 0, caretBlinkTiming: '', overtimeMs: 0,
  },
}
const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const isHex = (value) => typeof value === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)
const TIMING_KEYWORDS = new Set(['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end'])
function validateTiming(value, where) {
  if (TIMING_KEYWORDS.has(value)) return
  const cubic = /^cubic-bezier\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/.exec(value)
  if (cubic !== null) {
    const nums = cubic.slice(1).map(Number)
    if (nums.some((n) => !Number.isFinite(n)) || nums[0] < 0 || nums[0] > 1 || nums[2] < 0 || nums[2] > 1) fail(`${where} must have x1/x2 in 0..1`)
    return
  }
  const steps = /^steps\(\s*(\d+)\s*(?:,\s*(start|end))?\s*\)$/.exec(value)
  if (steps !== null && Number(steps[1]) >= 1) return
  fail(`${where} must be a valid CSS timing function`)
}
const mergeDesign = (base, override) => {
  if (override === undefined) return base
  if (Array.isArray(base) || Array.isArray(override)) return override
  if (isPlainObject(base) && isPlainObject(override)) {
    const out = { ...base }
    for (const [key, value] of Object.entries(override)) if (value !== undefined) out[key] = key in base ? mergeDesign(base[key], value) : value
    return out
  }
  return override
}
function validateDock(design, where) {
  const dock = design.dock
  for (const mode of ['light', 'dark']) {
    const stops = dock.contextStops[mode]
    if (!Array.isArray(stops) || stops.length < 2) fail(`${where}.dock.contextStops.${mode} needs at least 2 stops`)
    for (let i = 1; i < stops.length; i += 1) if (!(stops[i].at > stops[i - 1].at)) fail(`${where}.dock.contextStops.${mode} must be strictly increasing`)
    if (dock.statToneColors[mode].length < Math.max(dock.cacheHitStops.length, dock.speedStops.length)) {
      fail(`${where}.dock.statToneColors.${mode} needs at least as many colours as the longest threshold list`)
    }
  }
  for (const key of ['cacheHitStops', 'speedStops']) {
    const list = dock[key]
    if (!Array.isArray(list) || list.length < 2) fail(`${where}.dock.${key} needs at least 2 thresholds`)
    for (let i = 1; i < list.length; i += 1) if (!(list[i] > list[i - 1])) fail(`${where}.dock.${key} must be strictly increasing`)
  }
}

function validateDesignValue(shape, value, where, partial) {
  if (Array.isArray(shape)) {
    if (!Array.isArray(value) || value.length === 0) fail(`${where} must be a non-empty array`)
    if (where.endsWith('textMix')) {
      if (value.length !== 2 || value.some((entry) => typeof entry !== 'number' || !Number.isFinite(entry) || entry < 0 || entry > 100)) fail(`${where} must be two numbers in 0..100`)
      if (Math.abs(value[0] + value[1] - 100) > 1e-6) fail(`${where} must sum to 100`)
      return
    }
    if (shape.length > 0 && isPlainObject(shape[0])) {
      for (const [index, entry] of value.entries()) {
        if (!isPlainObject(entry)) fail(`${where}[${index}] must be an object`)
        const keys = Object.keys(entry)
        if (keys.some((key) => !Object.hasOwn(shape[0], key))) fail(`${where}[${index}] has unknown key`)
        if (!('at' in entry) || typeof entry.at !== 'number' || !Number.isFinite(entry.at) || entry.at < 0 || entry.at > 100) fail(`${where}[${index}].at must be 0..100`)
        if (!isHex(entry.color)) fail(`${where}[${index}].color must be a hex colour`)
      }
      return
    }
    if (typeof shape[0] === 'string') {
      if (value.some((entry) => !isHex(entry))) fail(`${where} must contain hex colours`)
      return
    }
    if (value.some((entry) => typeof entry !== 'number' || !Number.isFinite(entry) || entry < 0)) fail(`${where} must contain non-negative numbers`)
    return
  }
  if (typeof shape === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) fail(`${where} must be a non-negative number`)
    if (/Opacity$/.test(where) && value > 1) fail(`${where} must be 0..1`)
    if (/(?:Mix$|maxWidth$)/.test(where) && value > 100) fail(`${where} must be 0..100`)
    if (/(?:Ms|Seconds)$/.test(where) && value <= 0) fail(`${where} must be greater than 0`)
    return
  }
  if (typeof shape === 'string') {
    if (typeof value !== 'string' || value === '') fail(`${where} must be a non-empty string`)
    if (isHex(shape)) {
      if (!isHex(value)) fail(`${where} must be a hex colour`)
    } else if (/(?:Ease|Timing)$/.test(where)) {
      validateTiming(value, where)
    } else {
      checkStyleValue(value, where)
    }
    return
  }
  if (!isPlainObject(value)) fail(`${where} must be an object`)
  for (const key of Object.keys(value)) {
    if (!Object.hasOwn(shape, key)) fail(`${where}.${key} is not a recognised design key`)
    validateDesignValue(shape[key], value[key], `${where}.${key}`, partial)
  }
  if (!partial) {
    for (const key of Object.keys(shape)) {
      if (!Object.hasOwn(value, key)) fail(`${where}.${key} is required in design.defaults`)
    }
  }
}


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
  if (!isPlainObject(config.design) || !isPlainObject(config.design.defaults)) fail('design.defaults must be an object')
  validateDesignValue(DESIGN_SHAPE, config.design.defaults, 'design.defaults', false)
  validateDock(config.design.defaults, 'design.defaults')
  for (const [index, theme] of config.themes.entries()) {
    if (theme.design !== undefined) {
      validateDesignValue(DESIGN_SHAPE, theme.design, `themes[${index}].design`, true)
      const merged = mergeDesign(config.design.defaults, theme.design)
      validateDock(merged, `themes[${index}].design`)
    }
  }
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
