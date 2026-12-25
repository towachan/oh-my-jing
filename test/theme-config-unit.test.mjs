// Theme config centralization: build sync, frozen derived tokens and generated CSS.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import themeConfig from '../theme.config.js'
import { validate } from '../scripts/build-client.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const clientSource = readFileSync(join(root, 'client.js'), 'utf8')
const start = clientSource.indexOf('    // @theme-config:start')
const end = clientSource.indexOf('    // A fold is rolling', start)
assert.ok(start >= 0 && end > start)
const runtime = new Function(`${clientSource.slice(start, end)}; return { THEME_CONFIG, PALETTE_IDS, FONT_SCHEMES, resolveTheme, buildThemeTokens, buildPaletteStyleCss }`)()
const expectedHashes = JSON.parse(readFileSync(join(root, 'test/fixtures/theme-token-hashes.json'), 'utf8'))
const ids = themeConfig.themes.map((theme) => theme.id)

test('client.js inline config matches theme.config.js and preserves theme order', () => {
  assert.deepEqual(runtime.THEME_CONFIG, themeConfig)
  assert.deepEqual(runtime.PALETTE_IDS, ids)
  assert.equal(ids.length, 3)
  assert.equal(themeConfig.defaultTheme, 'deepseek')
  assert.deepEqual(runtime.FONT_SCHEMES.map((scheme) => scheme.id), ['host', 'serif', 'kai'])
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
  const gemini = runtime.resolveTheme('gemini')
  const geminiCss = runtime.buildPaletteStyleCss(gemini)
  assert.ok(geminiCss.includes('--dsw-alias-markdown-code-block: #0D0915;'))
  assert.ok(geminiCss.includes('--dsw-alias-markdown-code-block-banner: #1D0C21;'))
  const kimiCss = runtime.buildPaletteStyleCss(runtime.resolveTheme('kimi'))
  assert.ok(kimiCss.includes('--dsw-alias-markdown-code-block: #0E0F1F;'))
  assert.ok(kimiCss.includes('--dsw-alias-markdown-code-block-banner: #18192D;'))
})

test('font presets are centralized in theme.config.js', () => {
  const fonts = themeConfig.fonts
  assert.equal(fonts.defaultScheme, 'host')
  assert.equal(fonts.schemes.find((scheme) => scheme.id === 'host').isHostDefault, true)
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
})
