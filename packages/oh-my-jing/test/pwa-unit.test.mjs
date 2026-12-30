import test from 'node:test'
import assert from 'node:assert/strict'
import themeConfig from '../theme.config.js'
import { buildPwaHeadMeta, buildPwaManifest, pwaStatusBarStyle, resolvePwaColors } from '../src/pwa/manifest.js'

const sapphire = themeConfig.themes.find((theme) => theme.id === 'sapphire')

test('PWA manifest colours follow the active palette and host light/dark preference', () => {
  const light = resolvePwaColors({ prefs: { palette: 'sapphire', themeEnabled: true }, preference: 'light', builtinThemes: themeConfig.themes })
  assert.deepEqual(light, { theme: sapphire.light.background, background: sapphire.light.background })
  const dark = resolvePwaColors({ prefs: { palette: 'sapphire' }, preference: 'dark', builtinThemes: themeConfig.themes })
  assert.equal(dark.background, sapphire.dark.background)
  const system = resolvePwaColors({ prefs: { palette: 'sapphire' }, preference: 'system', builtinThemes: themeConfig.themes })
  assert.equal(system.background, sapphire.light.background)
})

test('PWA manifest colours fall back when the theme is off or unknown', () => {
  const off = resolvePwaColors({ prefs: { palette: 'sapphire', themeEnabled: false }, preference: 'dark', builtinThemes: themeConfig.themes })
  assert.deepEqual(off, { theme: '#ffffff', background: '#ffffff' })
  const external = { id: 'custom-ocean', light: { background: '#112233' }, dark: { background: '#445566' } }
  const custom = resolvePwaColors({ prefs: { palette: 'custom-ocean' }, preference: 'dark', builtinThemes: themeConfig.themes, externalThemes: [external] })
  assert.equal(custom.background, '#445566')
  const missing = resolvePwaColors({ prefs: { palette: 'missing-id' }, preference: 'light', builtinThemes: themeConfig.themes, defaultThemeId: 'sapphire' })
  assert.equal(missing.background, sapphire.light.background)
})

test('PWA manifest keeps the host shell fields and only swaps the colour pair', () => {
  const manifest = buildPwaManifest({ background: '#112233', theme: '#112233' })
  assert.equal(manifest.name, 'DeepSeek Harness')
  assert.equal(manifest.short_name, 'DSH')
  assert.equal(manifest.start_url, './')
  assert.equal(manifest.scope, './')
  assert.equal(manifest.display, 'standalone')
  assert.equal(manifest.background_color, '#112233')
  assert.equal(manifest.theme_color, '#112233')
  assert.equal(manifest.icons.length, 3)
  assert.equal(buildPwaManifest({ background: 'bad', theme: null }).background_color, '#ffffff')
})

test('PWA iOS header meta reflects the host preference', () => {
  assert.equal(pwaStatusBarStyle('dark'), 'black-translucent')
  assert.equal(pwaStatusBarStyle('light'), 'default')
  const meta = buildPwaHeadMeta('dark')
  assert.match(meta, /apple-mobile-web-app-capable" content="yes"/)
  assert.match(meta, /apple-mobile-web-app-status-bar-style" content="black-translucent"/)
  assert.match(buildPwaHeadMeta('system'), /status-bar-style" content="default"/)
})
