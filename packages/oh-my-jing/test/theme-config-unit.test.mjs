// Theme config centralization: build sync, frozen derived tokens and generated CSS.
import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import themeConfig from '../theme.config.js'
import { validate } from '../scripts/build-client.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const clientSource = readFileSync(join(root, 'client.js'), 'utf8')
const start = clientSource.indexOf('    // @theme-config:start')
const end = clientSource.indexOf('    // A fold is rolling', start)
assert.ok(start >= 0 && end > start)
const runtime = new Function(`${clientSource.slice(start, end)}; return { THEME_CONFIG, PALETTE_IDS, FONT_SCHEMES, resolveTheme, resolveDesign, buildThemeTokens, buildPaletteStyleCss }`)()
const expectedHashes = JSON.parse(readFileSync(join(root, 'test/fixtures/theme-token-hashes.json'), 'utf8'))
const ids = themeConfig.themes.map((theme) => theme.id)

test('client.js inline config matches theme.config.js and preserves theme order', () => {
  assert.deepEqual(runtime.THEME_CONFIG, themeConfig)
  assert.deepEqual(runtime.PALETTE_IDS, ids)
  assert.equal(ids.length, 3)
  assert.equal(themeConfig.defaultTheme, 'sapphire')
  assert.equal(runtime.resolveTheme('deepseek').id, 'sapphire')
  assert.equal(runtime.resolveTheme('gemini').id, 'violet')
  assert.equal(runtime.resolveTheme('kimi').id, 'nocturne')
  assert.deepEqual(runtime.FONT_SCHEMES.map((scheme) => scheme.id), ['builtin', 'host', 'serif', 'kai', 'system'])
  assert.equal(runtime.resolveTheme('does-not-exist').id, themeConfig.defaultTheme)
})

test('derived DSH tokens for all built-in themes stay frozen', () => {
  for (const id of ids) {
    const tokens = runtime.buildThemeTokens(id)
    assert.equal(Object.keys(tokens).length, 77)
    for (const [name, pair] of Object.entries(tokens)) {
      assert.equal(typeof pair.light, 'string', `${id} ${name}.light`)
      assert.equal(typeof pair.dark, 'string', `${id} ${name}.dark`)
    }
    const sorted = Object.fromEntries(Object.keys(tokens).sort().map((name) => [name, tokens[name]]))
    const hash = createHash('sha256').update(JSON.stringify(sorted)).digest('hex')
    assert.equal(hash, expectedHashes[id], `${id} tokens changed; update test/fixtures/theme-token-hashes.json only for an intentional palette change`)
  }
})

test('generated palette stylesheet is theme-scoped, light/dark aware and has no palette-id CSS', () => {
  for (const theme of themeConfig.themes) {
    const css = runtime.buildPaletteStyleCss(theme)
    assert.ok(css.includes('body[data-oh-my-jing]'))
    assert.ok(css.includes('body[data-oh-my-jing]:not([data-ds-dark-theme]) {'))
    assert.ok(css.includes('body[data-oh-my-jing][data-ds-dark-theme]'))
    assert.ok(css.includes('body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap]'))
    assert.equal(css.includes('data-dsh-jing-palette='), false)
    assert.equal(/--dsh-jing-(?:light-art-color|code-top-glow|light-panel|light-shadow|light-shadow-card|light-composer-shadow)\s*:/.test(css), false)
    const running = theme.styles.runningIcon
    if (running.kind === 'host') assert.equal(css.includes('runningIcon'), false)
    else {
      assert.ok(css.includes('--dsh-jing-running-mask'))
      assert.ok(css.includes(running.animation.split(' ')[0]))
      assert.ok(css.includes('prefers-reduced-motion: reduce'))
    }
    assert.ok(css.includes('--dsh-jing-bubble-bg'))
  }
  const violet = runtime.resolveTheme('violet')
  const violetCss = runtime.buildPaletteStyleCss(violet)
  assert.ok(violetCss.includes('--dsw-alias-markdown-code-block: #0D0915;'))
  assert.ok(violetCss.includes('--dsw-alias-markdown-code-block-banner: #1D0C21;'))
  const nocturneCss = runtime.buildPaletteStyleCss(runtime.resolveTheme('nocturne'))
  assert.ok(nocturneCss.includes('--dsw-alias-markdown-code-block: #0E0F1F;'))
  assert.ok(nocturneCss.includes('--dsw-alias-markdown-code-block-banner: #18192D;'))
})

test('font presets are centralized in theme.config.js', () => {
  const fonts = themeConfig.fonts
  assert.equal(fonts.defaultScheme, 'builtin')
  assert.equal(fonts.schemes.find((scheme) => scheme.id === 'host').isHostDefault, true)
  assert.match(fonts.schemes.find((scheme) => scheme.id === 'builtin').prose, /Sarasa Mono SC/)
  assert.match(fonts.schemes.find((scheme) => scheme.id === 'system').prose, /system-ui/)
  assert.equal(fonts.defaults.ui, 'Noto Sans SC')
  assert.equal(fonts.defaults.code, 'Fira Code')
  for (const scheme of fonts.schemes) {
    assert.equal(typeof scheme.name.zh, 'string')
    assert.equal(typeof scheme.name.en, 'string')
    assert.equal(typeof scheme.prose, 'string')
  }
})

test('theme config validation rejects unsafe or malformed values', () => {
  assert.doesNotThrow(() => validate(themeConfig))
  const badCss = structuredClone(themeConfig)
  badCss.themes[0].styles.light['--bad'] = 'url(http://example.com/x.css)'
  assert.throws(() => validate(badCss), /data:image\/svg\+xml|forbidden/)
  const badSvg = structuredClone(themeConfig)
  badSvg.themes[1].styles.runningIcon.mask = 'data:image/svg+xml,<script>alert(1)</script>'
  assert.throws(() => validate(badSvg), /forbidden CSS fragment/)
  const badId = structuredClone(themeConfig)
  badId.themes[1].id = badId.themes[0].id
  assert.throws(() => validate(badId), /duplicate theme id/)
  const badAnimation = structuredClone(themeConfig)
  badAnimation.themes[1].styles.runningIcon.animation = 'evil; animation: none'
  assert.throws(() => validate(badAnimation), /animation/)
  const goodDesign = structuredClone(themeConfig)
  goodDesign.themes[0].design = { codeBlock: { radius: 12 }, thinking: { textMix: [60, 40] } }
  assert.doesNotThrow(() => validate(goodDesign))
  const missingDefault = structuredClone(themeConfig)
  delete missingDefault.design.defaults.codeBlock.radius
  assert.throws(() => validate(missingDefault), /required in design.defaults/)
  const wrongMix = structuredClone(themeConfig)
  wrongMix.themes[0].design = { thinking: { textMix: [60, 30] } }
  assert.throws(() => validate(wrongMix), /sum to 100/)
  const overOpacity = structuredClone(themeConfig)
  overOpacity.themes[0].design = { settings: { disabledOpacity: 1.2 } }
  assert.throws(() => validate(overOpacity), /0\.\.1/)
  const overWidth = structuredClone(themeConfig)
  overWidth.themes[0].design = { bubble: { maxWidth: 250 } }
  assert.throws(() => validate(overWidth), /0\.\.100/)
  const badEase = structuredClone(themeConfig)
  badEase.themes[0].design = { motion: { rowEnterEase: 'not-an-easing' } }
  assert.throws(() => validate(badEase), /timing function/)
  const protoKey = structuredClone(themeConfig)
  protoKey.themes[0].design = { codeBlock: { toString: {} } }
  assert.throws(() => validate(protoKey), /not a recognised design key/)
  const shortDock = structuredClone(themeConfig)
  shortDock.design.defaults.dock.cacheHitStops = [99, 95]
  assert.throws(() => validate(shortDock), /strictly increasing/)
  const shortColors = structuredClone(themeConfig)
  shortColors.themes[0].design = { dock: { statToneColors: { dark: ['#111111', '#222222'], light: themeConfig.design.defaults.dock.statToneColors.light } } }
  assert.throws(() => validate(shortColors), /at least as many colours/)
  const badDesign = structuredClone(themeConfig)
  badDesign.themes[0].design = { codeBlock: { radius: -1 } }
  assert.throws(() => validate(badDesign), /non-negative number/)
  const badDesignKey = structuredClone(themeConfig)
  badDesignKey.themes[0].design = { codeBlock: { radius: 8, bogus: 1 } }
  assert.throws(() => validate(badDesignKey), /not a recognised design key/)
})

test('valid unknown palette IDs are preserved for external themes; unknown fonts fall back without writing localStorage', () => {
  const prefsEnd = clientSource.indexOf('    const prefsListeners = new Set()', start)
  assert.ok(prefsEnd > start)
  const store = new Map([['oh-my-jing:prefs', JSON.stringify({ palette: 'external-custom-theme', fontScheme: 'external-font', themeEnabled: false })]])
  let writes = 0
  const fakeWindow = {
    localStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => { writes += 1; store.set(key, value) },
    },
  }
  const prefsRuntime = new Function('window', `${clientSource.slice(start, prefsEnd)}; return { normalizePrefs, prepareStoredPrefs, readStoredPrefs }`)(fakeWindow)
  const prefs = prefsRuntime.readStoredPrefs()
  assert.equal(prefs.palette, 'external-custom-theme')
  assert.equal(prefs.fontScheme, themeConfig.fonts.defaultScheme)
  assert.equal(prefs.themeEnabled, false)
  assert.equal(writes, 0)
  assert.equal(JSON.parse(store.get('oh-my-jing:prefs')).palette, 'external-custom-theme')
  assert.equal(prefsRuntime.normalizePrefs({ palette: 'Bad ID' }).palette, themeConfig.defaultTheme)
  assert.equal(prefsRuntime.normalizePrefs({ palette: 'deepseek' }).palette, 'sapphire')
  assert.equal(prefsRuntime.normalizePrefs({ palette: 'gemini' }).palette, 'violet')
  assert.equal(prefsRuntime.normalizePrefs({ palette: 'kimi' }).palette, 'nocturne')
  const storedLegacy = prefsRuntime.prepareStoredPrefs({ palette: 'gemini', fontScheme: 'builtin' }, prefsRuntime.normalizePrefs({ palette: 'gemini', fontScheme: 'builtin' }))
  assert.equal(storedLegacy.palette, 'violet')
  assert.equal(storedLegacy.fontScheme, 'builtin')
  store.set('oh-my-jing:prefs', JSON.stringify({ palette: 'deepseek' }))
  assert.equal(prefsRuntime.readStoredPrefs().palette, 'sapphire')
  assert.equal(writes, 0)
})

test('validation rejects short/long hex, missing names, encoded SVG scripts and mask escape', () => {
  const badHex = structuredClone(themeConfig)
  badHex.themes[0].primary = '#1234'
  assert.throws(() => validate(badHex), /hex colour/)
  const badName = structuredClone(themeConfig)
  delete badName.themes[0].name
  assert.throws(() => validate(badName), /name/)
  const badLegacy = structuredClone(themeConfig)
  badLegacy.legacyThemeIds = { old: 'missing-theme' }
  assert.throws(() => validate(badLegacy), /legacyThemeIds/)
  const shadowLegacy = structuredClone(themeConfig)
  shadowLegacy.legacyThemeIds = { sapphire: 'violet' }
  assert.throws(() => validate(shadowLegacy), /legacyThemeIds/)
  const badEncoded = structuredClone(themeConfig)
  badEncoded.themes[0].styles.light['--x'] = 'url("data:image/svg+xml,%3Cscript%3Ealert(1)%3C/script%3E")'
  assert.throws(() => validate(badEncoded), /SVG fragment/)
  const badEscape = structuredClone(themeConfig)
  badEscape.themes[0].styles.light['--x'] = 'u\\72l(http://example.com/a.png)'
  assert.throws(() => validate(badEscape), /CSS escapes/)
  const badMask = structuredClone(themeConfig)
  badMask.themes[1].styles.runningIcon.mask = 'data:image/svg+xml,a") var(--x'
  assert.throws(() => validate(badMask), /forbidden CSS|SVG data URL/)
  const badQuoted = structuredClone(themeConfig)
  badQuoted.themes[1].styles.runningIcon.mask = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cscript%3Ealert(1)%3C/script%3E%3C/svg%3E"
  assert.throws(() => validate(badQuoted), /SVG fragment/)
  const badSecondUrl = structuredClone(themeConfig)
  badSecondUrl.themes[0].styles.light['--x'] = 'url("data:image/svg+xml,%3Csvg/%3E"), url("data:image/svg+xml,%3Cscript%3Ealert(1)%3C/script%3E")'
  assert.throws(() => validate(badSecondUrl), /SVG fragment/)
})

test('build-client script checks drift, preserves $& and escapes line separators', () => {
  const temp = mkdtempSync(join(tmpdir(), 'oh-my-jing-theme-build-'))
  try {
    mkdirSync(join(temp, 'scripts'))
    mkdirSync(join(temp, 'src', 'themes'), { recursive: true })
    copyFileSync(join(root, 'scripts/build-client.mjs'), join(temp, 'scripts/build-client.mjs'))
    copyFileSync(join(root, 'src/themes/schema.js'), join(temp, 'src/themes/schema.js'))
    const config = structuredClone(themeConfig)
    config.meta = { probe: "$& $` $' $$ \u2028 \u2029" }
    writeFileSync(join(temp, 'theme.config.js'), `export default ${JSON.stringify(config)}\n`)
    const fixture = 'const before = 1\n    // @theme-config:start\n    const THEME_CONFIG = null;\n    // @theme-config:end\nconst after = 1\n'
    writeFileSync(join(temp, 'client.js'), fixture)
    const run = (...args) => spawnSync(process.execPath, [join(temp, 'scripts/build-client.mjs'), ...args], { cwd: temp, encoding: 'utf8' })
    assert.notEqual(run('--check').status, 0)
    const built = run()
    assert.equal(built.status, 0, built.stderr)
    const output = readFileSync(join(temp, 'client.js'), 'utf8')
    assert.ok(output.includes('$&'))
    assert.equal(output.includes('\u2028'), false)
    assert.ok(output.includes('\\u2028'))
    assert.equal(run('--check').status, 0)
    writeFileSync(join(temp, 'client.js'), `${fixture}    // @theme-config:start\n`)
    assert.notEqual(run('--check').status, 0)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
})

test('theme-level design overrides merge with shared defaults and emit CSS variables', () => {
  const base = runtime.resolveTheme('sapphire')
  const defaults = themeConfig.design.defaults
  assert.equal(runtime.resolveDesign(base).codeBlock.radius, defaults.codeBlock.radius)
  const custom = {
    ...base,
    design: { codeBlock: { radius: 12 }, thinking: { textMix: [60, 40] }, glass: { panelDarkBlur: 28 } },
  }
  const merged = runtime.resolveDesign(custom)
  assert.equal(merged.codeBlock.radius, 12)
  assert.equal(merged.codeBlock.borderWidth, defaults.codeBlock.borderWidth)
  assert.deepEqual(merged.thinking.textMix, [60, 40])
  assert.equal(merged.glass.panelDarkBlur, 28)
  assert.equal(merged.glass.panelLightBlur, defaults.glass.panelLightBlur)
  const css = runtime.buildPaletteStyleCss(custom)
  assert.ok(css.includes('--dsh-design-code-radius: 12px;'))
  assert.ok(css.includes('--dsh-design-think-text-p: 60%;'))
  assert.ok(css.includes('--dsh-design-think-text-s: 40%;'))
  assert.ok(css.includes('--dsh-design-panel-dark-filter: blur(28px) saturate(160%);'))
  const customBase = runtime.buildPaletteStyleCss(base)
  assert.ok(customBase.includes('--dsh-design-code-radius: 8px;'))
  assert.ok(customBase.includes('--dsh-design-panel-dark-filter: blur(24px) saturate(160%);'))
})

test('resolveDesign(null) falls back to shared defaults for theme-off', () => {
  assert.deepEqual(runtime.resolveDesign(null), themeConfig.design.defaults)
})
