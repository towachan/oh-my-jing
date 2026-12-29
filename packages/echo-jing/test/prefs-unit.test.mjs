import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createPrefsStore, normalizePatch, normalizeStored, PREFS_DEFAULTS, PrefsValidationError } from '../src/prefs.js'

const withDir = (fn) => {
  const dir = mkdtempSync(join(tmpdir(), 'echo-jing-prefs-'))
  try { return fn(dir) } finally { rmSync(dir, { recursive: true, force: true }) }
}

test('defaults are off and within documented values', () => {
  assert.deepEqual(PREFS_DEFAULTS, {
    enabled: false, maxChars: 120, maxTurns: 3, maxInputChars: 4000,
    timeoutMs: 15000, maxTokens: 256, stopOnNewline: false, shortcut: 'ctrl+c',
    triggerMode: 'manual', sampleRate: 0.25, cooldownMs: 30000,
  })
  assert.deepEqual(normalizeStored(null), PREFS_DEFAULTS)
})

test('normalizePatch validates known keys, ignores unknown keys', () => {
  assert.deepEqual(normalizePatch({ enabled: true, maxChars: 80, modelSource: 'primary' }), { enabled: true, maxChars: 80 })
  assert.deepEqual(normalizePatch({ shortcut: 'off' }), { shortcut: 'off' })
  assert.deepEqual(normalizePatch({ triggerMode: 'auto', sampleRate: 0, cooldownMs: 0 }), { triggerMode: 'auto', sampleRate: 0, cooldownMs: 0 })
  assert.deepEqual(normalizePatch({ triggerMode: 'manual', sampleRate: 1, cooldownMs: 3600000 }), { triggerMode: 'manual', sampleRate: 1, cooldownMs: 3600000 })
  assert.throws(() => normalizePatch({ triggerMode: 'always' }), PrefsValidationError)
  assert.throws(() => normalizePatch({ sampleRate: -0.1 }), PrefsValidationError)
  assert.throws(() => normalizePatch({ sampleRate: 1.1 }), PrefsValidationError)
  assert.throws(() => normalizePatch({ sampleRate: '0.5' }), PrefsValidationError)
  assert.throws(() => normalizePatch({ sampleRate: Number.NaN }), PrefsValidationError)
  assert.throws(() => normalizePatch({ cooldownMs: -1 }), PrefsValidationError)
  assert.throws(() => normalizePatch({ cooldownMs: 1.5 }), PrefsValidationError)
  assert.throws(() => normalizePatch({ cooldownMs: 3600001 }), PrefsValidationError)
  assert.throws(() => normalizePatch({ enabled: 'yes' }), PrefsValidationError)
  assert.throws(() => normalizePatch({ maxChars: 0 }), PrefsValidationError)
  assert.throws(() => normalizePatch({ maxTokens: 1.5 }), PrefsValidationError)
  assert.throws(() => normalizePatch({ shortcut: 'ctrl+space' }), PrefsValidationError)
  assert.throws(() => normalizePatch(JSON.parse('{"__proto__":{"x":1}}')), PrefsValidationError)
})

test('normalizeStored drops invalid and unknown values', () => {
  assert.deepEqual(normalizeStored({ enabled: 'x', maxChars: 999, maxTurns: 5, unknown: true }), { ...PREFS_DEFAULTS, maxTurns: 5 })
  assert.deepEqual(normalizeStored({ triggerMode: 'always', sampleRate: 2, cooldownMs: -5 }), PREFS_DEFAULTS)
  assert.deepEqual(normalizeStored({ triggerMode: 'auto', sampleRate: 0.5, cooldownMs: 12000 }), { ...PREFS_DEFAULTS, triggerMode: 'auto', sampleRate: 0.5, cooldownMs: 12000 })
})

test('store persists a patch and reloads it', () => withDir((dir) => {
  const store = createPrefsStore({ dir })
  assert.equal(store.get().enabled, false)
  const saved = store.patch({ enabled: true, maxChars: 90 })
  assert.equal(saved.enabled, true)
  assert.equal(saved.maxChars, 90)
  const onDisk = JSON.parse(readFileSync(join(dir, 'prefs.json'), 'utf8'))
  assert.equal(onDisk.enabled, true)
  const again = createPrefsStore({ dir })
  assert.equal(again.get().enabled, true)
  assert.equal(again.get().maxChars, 90)
}))

test('corrupt or invalid stored prefs fall back to defaults', () => withDir((dir) => {
  writeFileSync(join(dir, 'prefs.json'), '{bad json')
  assert.deepEqual(createPrefsStore({ dir }).get(), PREFS_DEFAULTS)
  writeFileSync(join(dir, 'prefs.json'), JSON.stringify({ enabled: true, maxChars: -1 }))
  assert.deepEqual(createPrefsStore({ dir }).get(), { ...PREFS_DEFAULTS, enabled: true })
}))
