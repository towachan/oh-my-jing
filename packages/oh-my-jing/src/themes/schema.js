// Shared, DOM-free theme validation used by the build script and the Host
// external-theme store. Keep this module free of Node-only imports and side
// effects so it can also be exercised from pure Node tests.

const REQUIRED_COLORS = ['background', 'surface', 'primaryText', 'secondaryText', 'primaryButton', 'secondaryButton', 'accent', 'divider']
const ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/
const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

export class ThemeValidationError extends Error {
  constructor(message, code = 'invalid-theme', field = null) {
    super(message)
    this.name = 'ThemeValidationError'
    this.code = code
    this.field = field
  }
}
const fail = (message, code = 'invalid-theme', field = null) => { throw new ThemeValidationError(message, code, field) }
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const hasDangerousKeys = (value, seen = new Set()) => {
  if (value === null || typeof value !== 'object') return false
  if (seen.has(value)) return true
  seen.add(value)
  let found = false
  if (Array.isArray(value)) {
    if (value.some((entry) => hasDangerousKeys(entry, seen))) found = true
  } else {
    for (const key of Object.getOwnPropertyNames(value)) {
      if (DANGEROUS_KEYS.has(key) || hasDangerousKeys(value[key], seen)) { found = true; break }
    }
  }
  seen.delete(value)
  return found
}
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
    if (value.length > 64) fail(`${where} must contain at most 64 entries`, 'invalid-design', where)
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
    if (value > 1e9) fail(`${where} must be at most 1e9`, 'invalid-design', where)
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


function checkDecodedSvg(encoded, where) {
  let decoded = encoded
  try { decoded = decodeURIComponent(encoded) } catch { fail(`${where} has malformed percent-encoded SVG data`, 'invalid-svg', where) }
  if (/<\/?(?:script|style|foreignObject|iframe|object|embed)|@import|url\s*\(|javascript:|\bon[a-z]+\s*=|(?:xlink:)?href\s*=/i.test(decoded)) {
    fail(`${where} contains a forbidden SVG fragment`, 'invalid-svg', where)
  }
}

function checkStyleValue(value, where, { strictUrl = false } = {}) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 20000) fail(`${where} must be a non-empty string`, 'invalid-style', where)
  if (/[{};]/.test(value)) fail(`${where} contains a forbidden CSS delimiter ({} or ;)`, 'invalid-style', where)
  if (/[\r\n\\]/.test(value) || value.includes('/*') || value.includes('*/') || /@import/i.test(value)) fail(`${where} contains forbidden CSS escapes or comments`, 'invalid-style', where)
  if (/<\/?(?:script|style)|<!--|javascript:|\bon[a-z]+\s*=|expression\s*\(/i.test(value)) fail(`${where} contains a forbidden CSS fragment`, 'invalid-style', where)
  if (/(?:^|[^a-z0-9_-])(?:-webkit-image-set|image-set|image|src)\s*\(/i.test(value)) fail(`${where} uses a forbidden CSS image function`, 'invalid-style', where)
  if (strictUrl) {
    if (!value.startsWith('data:image/svg+xml,')) fail(`${where} must be a data:image/svg+xml URL`, 'invalid-svg', where)
    if (/["\\\r\n]/.test(value.slice('data:image/svg+xml,'.length))) fail(`${where} contains characters not allowed in an SVG data URL`, 'invalid-svg', where)
    checkDecodedSvg(value.slice('data:image/svg+xml,'.length), where)
    return
  }
  // Parse every url(...) token strictly: mixed/unescaped quotes or a missing
  // closing parenthesis must never be skipped as "not a URL".
  const urlStart = /url\s*\(/gi
  let match
  while ((match = urlStart.exec(value)) !== null) {
    let index = urlStart.lastIndex
    while (index < value.length && /\s/.test(value[index])) index += 1
    let url = ''
    if (value[index] === '"' || value[index] === "'") {
      const quote = value[index]
      index += 1
      const start = index
      while (index < value.length && value[index] !== quote) index += 1
      if (index >= value.length) fail(`${where} has a malformed URL (unterminated quote)`, 'invalid-style', where)
      url = value.slice(start, index)
      index += 1
      while (index < value.length && /\s/.test(value[index])) index += 1
      if (value[index] !== ')') fail(`${where} has a malformed URL (unexpected characters after quote)`, 'invalid-style', where)
    } else {
      const start = index
      while (index < value.length && value[index] !== ')') {
        if (/["'\s(]/.test(value[index])) fail(`${where} has a malformed URL`, 'invalid-style', where)
        index += 1
      }
      if (index >= value.length) fail(`${where} has a malformed URL (missing closing parenthesis)`, 'invalid-style', where)
      url = value.slice(start, index)
    }
    if (!/^data:image\/svg\+xml,/i.test(url)) fail(`${where} may only embed data:image/svg+xml URLs`, 'invalid-style', where)
    checkDecodedSvg(url.slice('data:image/svg+xml,'.length), where)
    urlStart.lastIndex = index + 1
  }
}

const MAX_CUSTOM_CSS_BYTES = 64 * 1024
const CUSTOM_CSS_AT_RULES = new Set(['media', 'supports', 'container', 'layer'])
const CUSTOM_CSS_FORBIDDEN_FUNCTIONS = /(?:^|[^a-z0-9_-])(?:-webkit-image-set|image-set|image|src|cross-fade|-webkit-cross-fade|element)\s*\(/i

function validateCustomCss(css, where = 'customCss') {
  if (typeof css !== 'string') fail(`${where} must be a string`, 'invalid-custom-css', where)
  if (Buffer.byteLength(css, 'utf8') > MAX_CUSTOM_CSS_BYTES) fail(`${where} exceeds 64 KiB`, 'custom-css-too-large', where)
  if (css.trim() === '') return
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(css)) fail(`${where} contains control characters`, 'invalid-custom-css', where)
  if (css.includes('\\')) fail(`${where} must not contain CSS escapes`, 'invalid-custom-css', where)
  const lower = css.toLowerCase()
  if (/<\/?style\b|<\/?script\b|<!--|-->|javascript:|vbscript:/.test(lower)) fail(`${where} contains forbidden HTML/script markup`, 'invalid-custom-css', where)
  // Build a same-length skeleton with comments and strings removed; delimiters,
  // at-rules, selectors and function names are checked on this stream.
  const chars = css.split('')
  const blank = (from, to) => { for (let i = from; i < to; i += 1) if (chars[i] !== '\n' && chars[i] !== '\r') chars[i] = ' ' }
  let index = 0
  while (index < chars.length) {
    if (css[index] === '/' && css[index + 1] === '*') {
      const end = css.indexOf('*/', index + 2)
      if (end < 0) fail(`${where} has an unterminated comment`, 'invalid-custom-css', where)
      blank(index, end + 2)
      index = end + 2
    } else if (css[index] === '"' || css[index] === "'") {
      const quote = css[index]
      let cursor = index + 1
      while (cursor < css.length && css[cursor] !== quote) {
        if (css[cursor] === '\n' || css[cursor] === '\r') fail(`${where} has a newline inside a string`, 'invalid-custom-css', where)
        cursor += 1
      }
      if (cursor >= css.length) fail(`${where} has an unterminated string`, 'invalid-custom-css', where)
      blank(index + 1, cursor)
      index = cursor + 1
    } else {
      index += 1
    }
  }
  const skeleton = chars.join('')
  const stack = []
  for (let cursor = 0; cursor < skeleton.length; cursor += 1) {
    const ch = skeleton[cursor]
    if (ch === '{' || ch === '(' || ch === '[') stack.push(ch)
    else if (ch === '}' || ch === ')' || ch === ']') {
      const open = ch === '}' ? '{' : ch === ')' ? '(' : '['
      if (stack.length === 0 || stack[stack.length - 1] !== open) fail(`${where} has unbalanced brackets`, 'invalid-custom-css', where)
      stack.pop()
    }
  }
  if (stack.length !== 0) fail(`${where} has unbalanced brackets`, 'invalid-custom-css', where)
  for (const match of skeleton.matchAll(/@([a-zA-Z-]+)/g)) {
    if (!CUSTOM_CSS_AT_RULES.has(match[1].toLowerCase())) fail(`${where} uses unsupported at-rule @${match[1]}`, 'invalid-custom-css', where)
  }
  if (CUSTOM_CSS_FORBIDDEN_FUNCTIONS.test(skeleton)) fail(`${where} uses a forbidden CSS function`, 'invalid-custom-css', where)
  if (/\b(?:expression|-moz-binding|behavior)\s*\(|behavior\s*:/i.test(skeleton)) fail(`${where} contains a forbidden CSS expression`, 'invalid-custom-css', where)
  const urlPattern = /url\s*\(/gi
  let urlMatch
  while ((urlMatch = urlPattern.exec(skeleton)) !== null) {
    if (urlMatch.index > 0 && /[a-z0-9_-]/i.test(skeleton[urlMatch.index - 1])) continue
    let cursor = urlMatch.index + urlMatch[0].length
    while (cursor < css.length && /\s/.test(css[cursor])) cursor += 1
    let url = ''
    if (css[cursor] === '"' || css[cursor] === "'") {
      const quote = css[cursor]
      cursor += 1
      const start = cursor
      while (cursor < css.length && css[cursor] !== quote) cursor += 1
      if (cursor >= css.length) fail(`${where} has an unterminated URL string`, 'invalid-custom-css', where)
      url = css.slice(start, cursor)
      cursor += 1
      while (cursor < css.length && /\s/.test(css[cursor])) cursor += 1
      if (css[cursor] !== ')') fail(`${where} has a malformed URL`, 'invalid-custom-css', where)
    } else {
      fail(`${where} URL values must be quoted`, 'invalid-custom-css', where)
    }
    if (!/^data:image\/svg\+xml,/i.test(url)) fail(`${where} may only embed data:image/svg+xml URLs`, 'invalid-custom-css', where)
    try { checkDecodedSvg(url.slice('data:image/svg+xml,'.length), where) } catch (error) {
      throw new ThemeValidationError(error instanceof Error ? error.message : 'invalid customCss SVG', 'invalid-custom-css', where)
    }
    urlPattern.lastIndex = cursor + 1
  }
}

function checkName(value, where) {
  if (typeof value === 'string') {
    if (value.trim() === '') fail(`${where} must not be empty`, 'invalid-name', where)
    if (value.length > 80 || /[\r\n]/.test(value)) fail(`${where} must be a single line of at most 80 characters`, 'invalid-name', where)
    return
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length === 0) fail(`${where} must be a non-empty string or locale map`, 'invalid-name', where)
  for (const key of Object.keys(value)) if (key !== 'zh' && key !== 'en') fail(`${where}.${key} is not a supported locale`, 'invalid-name', where)
  for (const lang of ['zh', 'en']) {
    const text = value[lang]
    if (typeof text !== 'string' || text.trim() === '' || text.length > 80 || /[\r\n]/.test(text)) fail(`${where}.${lang} must be a single-line non-empty string of at most 80 characters`, 'invalid-name', where)
  }
}

function checkStringMap(map, where, { keys = true } = {}) {
  if (map === null || typeof map !== 'object' || Array.isArray(map)) fail(`${where} must be an object`, 'invalid-style', where)
  if (Object.keys(map).length > 128) fail(`${where} contains too many entries`, 'invalid-style', where)
  for (const [key, value] of Object.entries(map)) {
    if (keys && !/^--[a-zA-Z0-9_-]{1,80}$/.test(key)) fail(`${where}.${key} is not a CSS custom property`, 'invalid-style', where)
    checkStyleValue(value, keys ? `${where}.${key}` : `${where}`)
  }
}

const THEME_KEYS = new Set(['id', 'name', 'swatch', 'primary', 'secondary', 'accent', 'warm', 'darkSurface', 'darkText', 'darkFilled', 'light', 'dark', 'styles', 'design'])
const COLOR_KEYS = new Set(REQUIRED_COLORS)
const STYLE_KEYS = new Set(['light', 'dark', 'lightCode', 'bubble', 'runningIcon'])
const BUBBLE_KEYS = new Set(['light', 'dark'])
const RUNNING_ICON_KEYS = new Set(['kind', 'mask', 'animation'])

function validateTheme(theme, { designDefaults = null, where = 'theme', allowCustomCss = false } = {}) {
  if (theme === null || typeof theme !== 'object' || Array.isArray(theme)) fail(`${where} must be an object`, 'invalid-theme', where)
  if (hasDangerousKeys(theme)) fail(`${where} contains a dangerous object key`, 'invalid-theme', where)
  if (Object.hasOwn(theme, 'customCss')) {
    if (!allowCustomCss) fail(`${where}.customCss is only supported for external themes`, 'custom-css-unsupported', `${where}.customCss`)
    validateCustomCss(theme.customCss, `${where}.customCss`)
  }
  for (const key of Object.keys(theme)) if (key !== 'customCss' && !THEME_KEYS.has(key)) fail(`${where}.${key} is not a recognised theme key`, 'invalid-theme', `${where}.${key}`)
  if (typeof theme.id !== 'string' || !ID_RE.test(theme.id)) fail(`${where}.id must match ${ID_RE}`, 'invalid-theme', `${where}.id`)
  checkName(theme.name, `${where}.name`)
  if (!Array.isArray(theme.swatch) || theme.swatch.length < 2 || theme.swatch.length > 8 || theme.swatch.some((color) => typeof color !== 'string' || !HEX_RE.test(color))) fail(`${where}.swatch must contain 2 to 8 hex colours`, 'invalid-theme', `${where}.swatch`)
  for (const key of ['primary', 'secondary', 'accent', 'warm', 'darkSurface', 'darkText']) {
    if (typeof theme[key] !== 'string' || !HEX_RE.test(theme[key])) fail(`${where}.${key} must be a hex colour`, 'invalid-theme', `${where}.${key}`)
  }
  if (typeof theme.darkFilled !== 'boolean') fail(`${where}.darkFilled must be boolean`, 'invalid-theme', `${where}.darkFilled`)
  for (const mode of ['light', 'dark']) {
    const colors = theme[mode]
    if (colors === null || typeof colors !== 'object' || Array.isArray(colors)) fail(`${where}.${mode} must be an object`, 'invalid-theme', `${where}.${mode}`)
    for (const key of Object.keys(colors)) if (!COLOR_KEYS.has(key)) fail(`${where}.${mode}.${key} is not a recognised colour key`, 'invalid-theme', `${where}.${mode}.${key}`)
    for (const key of REQUIRED_COLORS) {
      if (typeof colors[key] !== 'string' || !HEX_RE.test(colors[key])) fail(`${where}.${mode}.${key} must be a hex colour`, 'invalid-theme', `${where}.${mode}.${key}`)
    }
  }
  const styles = theme.styles
  if (styles === null || typeof styles !== 'object' || Array.isArray(styles)) fail(`${where}.styles must be an object`, 'invalid-theme', `${where}.styles`)
  for (const key of Object.keys(styles)) if (!STYLE_KEYS.has(key)) fail(`${where}.styles.${key} is not a recognised style section`, 'invalid-theme', `${where}.styles.${key}`)
  for (const key of ['light', 'dark', 'lightCode']) checkStringMap(styles[key], `${where}.styles.${key}`)
  if (styles.bubble === null || typeof styles.bubble !== 'object' || Array.isArray(styles.bubble)) fail(`${where}.styles.bubble must be an object`, 'invalid-theme', `${where}.styles.bubble`)
  for (const key of Object.keys(styles.bubble)) if (!BUBBLE_KEYS.has(key)) fail(`${where}.styles.bubble.${key} is not a recognised bubble section`, 'invalid-theme', `${where}.styles.bubble.${key}`)
  for (const key of ['light', 'dark']) checkStringMap(styles.bubble[key], `${where}.styles.bubble.${key}`)
  const running = styles.runningIcon
  if (running === null || typeof running !== 'object' || Array.isArray(running)) fail(`${where}.styles.runningIcon must be an object`, 'invalid-theme', `${where}.styles.runningIcon`)
  for (const key of Object.keys(running)) if (!RUNNING_ICON_KEYS.has(key)) fail(`${where}.styles.runningIcon.${key} is not a recognised running icon key`, 'invalid-theme', `${where}.styles.runningIcon.${key}`)
  if (running.kind === 'host') {
    if (Object.keys(running).some((key) => key !== 'kind')) fail(`${where}.styles.runningIcon must only contain kind for host`, 'invalid-theme', `${where}.styles.runningIcon`)
  } else if (running.kind === 'mask') {
    if (typeof running.mask !== 'string' || !running.mask.startsWith('data:image/svg+xml,')) fail(`${where}.styles.runningIcon.mask must be a data:image/svg+xml URL`, 'invalid-svg', `${where}.styles.runningIcon.mask`)
    checkStyleValue(running.mask, `${where}.styles.runningIcon.mask`, { strictUrl: true })
    if (typeof running.animation !== 'string' || !/^[a-zA-Z0-9_-]+\s+\d+(?:\.\d+)?s\s+ease-in-out\s+infinite$/.test(running.animation)) fail(`${where}.styles.runningIcon.animation must look like "name 2.2s ease-in-out infinite"`, 'invalid-theme', `${where}.styles.runningIcon.animation`)
  } else fail(`${where}.styles.runningIcon.kind must be "host" or "mask"`, 'invalid-theme', `${where}.styles.runningIcon.kind`)
  if (theme.design !== undefined) {
    try {
      validateDesignValue(DESIGN_SHAPE, theme.design, `${where}.design`, true)
      if (designDefaults !== null) validateDock(mergeDesign(designDefaults, theme.design), `${where}.design`)
    } catch (error) {
      if (error instanceof ThemeValidationError) {
        if (error.code === 'invalid-theme') error.code = 'invalid-design'
        if (!error.field) error.field = `${where}.design`
      }
      throw error
    }
  }
}

function validateThemeConfig(config) {
  if (config === null || typeof config !== 'object' || Array.isArray(config)) fail('default export must be an object')
  if (config.schemaVersion !== 1) fail('schemaVersion must be 1')
  if (!Array.isArray(config.themes) || config.themes.length === 0) fail('themes must be a non-empty array')
  if (!isPlainObject(config.design) || !isPlainObject(config.design.defaults)) fail('design.defaults must be an object')
  validateDesignValue(DESIGN_SHAPE, config.design.defaults, 'design.defaults', false)
  validateDock(config.design.defaults, 'design.defaults')
  const ids = new Set()
  for (const [index, theme] of config.themes.entries()) {
    const where = `themes[${index}]`
    validateTheme(theme, { designDefaults: config.design.defaults, where })
    if (ids.has(theme.id)) fail(`duplicate theme id ${theme.id}`)
    ids.add(theme.id)
  }
  if (typeof config.defaultTheme !== 'string' || !ids.has(config.defaultTheme)) fail('defaultTheme must reference a theme id')
  if (config.legacyThemeIds !== undefined) {
    if (!isPlainObject(config.legacyThemeIds)) fail('legacyThemeIds must be an object')
    for (const [from, to] of Object.entries(config.legacyThemeIds)) {
      if (!ID_RE.test(from)) fail(`legacyThemeIds.${from} is not a valid theme id`)
      if (ids.has(from)) fail(`legacyThemeIds.${from} must not shadow a built-in theme id`)
      if (typeof to !== 'string' || !ids.has(to)) fail(`legacyThemeIds.${from} must reference a built-in theme id`)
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
  if (fonts.defaults !== undefined) {
    if (fonts.defaults === null || typeof fonts.defaults !== 'object' || Array.isArray(fonts.defaults)) fail('fonts.defaults must be an object')
    for (const key of ['ui', 'code']) {
      const value = fonts.defaults[key]
      if (value !== undefined && (typeof value !== 'string' || value.length > 400 || /[\r\n]/.test(value))) {
        fail(`fonts.defaults.${key} must be a single-line string`)
      }
    }
  }
  if (fonts.fallbacks === null || typeof fonts.fallbacks !== 'object') fail('fonts.fallbacks must be an object')
  checkStyleValue(fonts.fallbacks.ui, 'fonts.fallbacks.ui')
  checkStyleValue(fonts.fallbacks.code, 'fonts.fallbacks.code')
}

export { REQUIRED_COLORS, ID_RE, HEX_RE, DESIGN_SHAPE, MAX_CUSTOM_CSS_BYTES, mergeDesign, hasDangerousKeys, validateCustomCss, validateTheme, validateThemeConfig }

