/** PWA manifest and iOS standalone metadata for the phone shell. */

export const PWA_MANIFEST_ROUTE = '/manifest.webmanifest'

const HOST_ICONS = [
  { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
]

const HEX_COLOR = /^#[0-9a-f]{6}$/i
const WHITE = { theme: '#ffffff', background: '#ffffff' }

/**
 * Pick the static manifest colours from the active oh-my-jing palette.
 * The manifest can carry only one colour pair; the host preference narrows
 * light/dark, while "system" uses the light palette variant.
 */
export function resolvePwaColors({ prefs, preference, builtinThemes = [], externalThemes = [], defaultThemeId = 'sapphire' } = {}) {
  if (prefs === null || typeof prefs !== 'object' || prefs.themeEnabled === false) return WHITE
  const all = [...builtinThemes, ...externalThemes].filter((theme) => theme !== null && typeof theme === 'object')
  const paletteId = typeof prefs.palette === 'string' ? prefs.palette : ''
  const theme = all.find((item) => item.id === paletteId)
    ?? all.find((item) => item.id === defaultThemeId)
    ?? all[0]
  if (theme === undefined) return WHITE
  const variant = preference === 'dark' ? theme.dark : theme.light
  const background = variant !== null && typeof variant === 'object' && HEX_COLOR.test(variant.background ?? '') ? variant.background : WHITE.background
  return { theme: background, background }
}

export function buildPwaManifest(colors = WHITE) {
  const background = HEX_COLOR.test(colors?.background ?? '') ? colors.background : WHITE.background
  const theme = HEX_COLOR.test(colors?.theme ?? '') ? colors.theme : WHITE.theme
  return {
    name: 'DeepSeek Harness',
    short_name: 'DSH',
    start_url: './',
    scope: './',
    display: 'standalone',
    background_color: background,
    theme_color: theme,
    icons: HOST_ICONS.map((icon) => ({ ...icon })),
  }
}

/** iOS standalone status bar colour; dark pages use translucent white text. */
export function pwaStatusBarStyle(preference) {
  return preference === 'dark' ? 'black-translucent' : 'default'
}

export function buildPwaHeadMeta(preference) {
  const style = pwaStatusBarStyle(preference)
  return [
    '<meta name="apple-mobile-web-app-capable" content="yes" />',
    `<meta name="apple-mobile-web-app-status-bar-style" content="${style}" />`,
  ].join('\n')
}
