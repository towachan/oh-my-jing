/** Shared Host-side prefs schema (must stay in sync with client normalizePrefs). */
export const PREFS_SCHEMA_VERSION = 1
export const MAX_PREFS_BYTES = 128 * 1024
export const ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/

export const PREFS_KEYS = [
  'chatAnimations', 'reasoningDisplay', 'chatReveal', 'chatSend', 'messageEnter', 'answerAnchor',
  'palette', 'themeEnabled', 'fontScheme', 'fontProse', 'fontUi', 'fontCode',
  'composerScope', 'composerBottomGap', 'processRows', 'questionCard', 'runningColor',
  'mascotEnabled', 'mascotPack', 'mascotHeight', 'mascotSound',
  'caretMotion', 'caretColor', 'caretShape', 'monitorEnabled', 'monitorJournal',
  'activitySources', 'monitorFocusServices', 'activityIconRules', 'debugHud', 'mobileEnterNewline',
]
const KEY_SET = new Set(PREFS_KEYS)
const BOOLEAN_KEYS = new Set(['chatAnimations', 'chatSend', 'answerAnchor', 'themeEnabled', 'questionCard', 'mascotEnabled', 'mascotSound', 'monitorEnabled', 'monitorJournal', 'debugHud', 'mobileEnterNewline'])
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const ENUMS = {
  reasoningDisplay: new Set(['continuous', 'collapsed', 'stepped']),
  chatReveal: new Set(['off', 'on']),
  messageEnter: new Set(['grow', 'flight']),
  composerScope: new Set(['hero', 'conversation', 'all', 'off']),
  composerBottomGap: new Set(['compact', 'roomy', 'theme']),
  processRows: new Set(['column', 'flat']),
  runningColor: new Set(['link', 'warm', 'secondary', 'brand']),
  mascotHeight: new Set(['small', 'medium', 'large']),
  caretMotion: new Set(['off', 'typing']),
  caretColor: new Set(['brand', 'warm', 'secondary', 'native']),
  caretShape: new Set(['line', 'block']),
}
const STRING_KEYS = new Set(['fontProse', 'fontUi', 'fontCode'])
const ICONS = new Set(['auto', 'sparkle', 'terminal', 'file', 'memory', 'web', 'bolt'])
const RULE_ICONS = new Set(['sparkle', 'terminal', 'file', 'memory', 'web', 'bolt'])
const SINGLE_LINE = (value) => typeof value === 'string' && !/[\r\n]/.test(value)

export function hasDangerousKeys(value, seen = new Set()) {
  if (value === null || typeof value !== 'object') return false
  if (seen.has(value)) return true
  seen.add(value)
  if (Array.isArray(value)) {
    if (value.some((entry) => hasDangerousKeys(entry, seen))) return true
  } else {
    for (const key of Object.getOwnPropertyNames(value)) {
      if (DANGEROUS_KEYS.has(key)) return true
      if (hasDangerousKeys(value[key], seen)) return true
    }
  }
  seen.delete(value)
  return false
}

function invalid(message) {
  const error = new Error(message)
  error.code = 'invalid-prefs'
  error.status = 400
  return error
}

function validateActivitySources(value) {
  if (!Array.isArray(value) || value.length > 16) throw invalid('activitySources must be an array of at most 16 entries')
  for (const entry of value) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) throw invalid('invalid activitySources entry')
    if (typeof entry.source !== 'string' || entry.source.length === 0 || entry.source.length > 64 || !SINGLE_LINE(entry.source)) throw invalid('invalid activitySources.source')
    if (Object.keys(entry).some((key) => key !== 'source' && key !== 'label' && key !== 'icon')) throw invalid('activitySources has an unknown key')
    if (entry.label !== undefined && (typeof entry.label !== 'string' || entry.label.length > 60 || !SINGLE_LINE(entry.label))) throw invalid('invalid activitySources.label')
    if (entry.icon !== undefined && !ICONS.has(entry.icon)) throw invalid('invalid activitySources.icon')
  }
}
function validateIconRules(value) {
  if (!Array.isArray(value) || value.length > 32) throw invalid('activityIconRules must be an array of at most 32 entries')
  for (const entry of value) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) throw invalid('invalid activityIconRules entry')
    if (typeof entry.match !== 'string' || entry.match.length === 0 || entry.match.length > 64 || !SINGLE_LINE(entry.match)) throw invalid('invalid activityIconRules.match')
    const star = entry.match.indexOf('*')
    if (star !== -1 && (star !== entry.match.length - 1 || entry.match.length === 1)) throw invalid('invalid activityIconRules.match')
    if (Object.keys(entry).some((key) => key !== 'match' && key !== 'icon')) throw invalid('activityIconRules has an unknown key')
    if (!RULE_ICONS.has(entry.icon)) throw invalid('invalid activityIconRules.icon')
  }
}
function validateFocusList(value) {
  if (!Array.isArray(value) || value.length > 32) throw invalid('monitorFocusServices must be an array of at most 32 entries')
  for (const entry of value) {
    if (typeof entry !== 'string' || entry.length === 0 || entry.length > 64 || !SINGLE_LINE(entry)) throw invalid('invalid monitorFocusServices entry')
  }
}

export function validatePrefs(patch) {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) throw invalid('prefs must be a plain object')
  if (hasDangerousKeys(patch)) throw invalid('prefs contains a forbidden key')
  for (const key of Object.keys(patch)) {
    if (!KEY_SET.has(key)) throw invalid(`unknown prefs key: ${key}`)
    const value = patch[key]
    if (BOOLEAN_KEYS.has(key)) {
      if (typeof value !== 'boolean') throw invalid(`${key} must be boolean`)
    } else if (ENUMS[key] !== undefined) {
      if (typeof value !== 'string' || !ENUMS[key].has(value)) throw invalid(`invalid ${key}`)
    } else if (key === 'palette' || key === 'fontScheme') {
      if (typeof value !== 'string' || !ID_RE.test(value)) throw invalid(`invalid ${key}`)
    } else if (key === 'mascotPack') {
      if (typeof value !== 'string' || (value !== '' && !ID_RE.test(value))) throw invalid('invalid mascotPack')
    } else if (STRING_KEYS.has(key)) {
      if (typeof value !== 'string' || value.length > 400 || !SINGLE_LINE(value)) throw invalid(`invalid ${key}`)
    } else if (key === 'activitySources') validateActivitySources(value)
    else if (key === 'activityIconRules') validateIconRules(value)
    else if (key === 'monitorFocusServices') validateFocusList(value)
  }
  if (Buffer.byteLength(JSON.stringify(patch), 'utf8') > MAX_PREFS_BYTES) {
    const error = new Error('prefs too large')
    error.status = 413
    error.code = 'prefs-too-large'
    throw error
  }
  return true
}
