window.__ModuleLoader__.load({
  id: 'oh-my-jing',
  factory(require) {
    let React = null
    try {
      if (typeof require === 'function') React = require('react')
    } catch {}
    const h = React !== null && typeof React.createElement === 'function' ? React.createElement : null
    // Colour palettes: three schemes derived from character palettes (see
    // docs/palettes.md). Each seed set is turned into DSH alias tokens below;
    // values that fail text contrast are adjusted by ensureContrast instead of
    // being used verbatim.
    const PALETTE_IDS = ['deepseek', 'gemini', 'kimi']
    const PALETTES = {
      deepseek: {
        name: { zh: '深海蓝', en: 'Deep Sapphire' },
        swatch: ['#1B274B', '#3464A4', '#4AB3D6', '#D0A150'],
        primary: '#1B274B',
        secondary: '#3464A4',
        accent: '#4AB3D6',
        warm: '#D0A150',
        darkSurface: '#15181E',
        darkText: '#B6BECC',
        darkFilled: true,
        light: {
          background: '#DDE3EE', surface: '#ECF0F7', primaryText: '#121726', secondaryText: '#6E82A5',
          primaryButton: '#1B274B', secondaryButton: '#3464A4', accent: '#4AB3D6', divider: '#E2E8F0',
        },
        dark: {
          background: '#07080B', surface: '#181B22', primaryText: '#B6BECC', secondaryText: '#98A1AF',
          primaryButton: '#3464A4', secondaryButton: '#181B22', accent: '#4AB3D6', divider: '#23262E',
        },
      },
      gemini: {
        name: { zh: '星界紫', en: 'Celestial Violet' },
        swatch: ['#1E1438', '#644BB4', '#C846D4', '#ECA938'],
        primary: '#1E1438',
        secondary: '#644BB4',
        accent: '#C846D4',
        warm: '#ECA938',
        darkSurface: '#1A1624',
        darkText: '#C1BBD2',
        darkFilled: true,
        light: {
          background: '#E1DCEC', surface: '#EEECF6', primaryText: '#110B22', secondaryText: '#7B7099',
          primaryButton: '#1E1438', secondaryButton: '#644BB4', accent: '#C846D4', divider: '#E6E1F2',
        },
        dark: {
          background: '#08060C', surface: '#181420', primaryText: '#C1BBD2', secondaryText: '#9F97B6',
          primaryButton: '#644BB4', secondaryButton: '#181420', accent: '#C846D4', divider: '#241F31',
        },
      },
      kimi: {
        name: { zh: '夜曲蓝', en: 'Nocturne Blue' },
        swatch: ['#1F244D', '#7A72B8', '#5D9CEC', '#D9BE7A'],
        primary: '#1F244D',
        secondary: '#7A72B8',
        accent: '#5D9CEC',
        warm: '#D9BE7A',
        darkSurface: '#181C27',
        darkText: '#BBC2D2',
        darkFilled: true,
        light: {
          background: '#E0E2EC', surface: '#EDEEF7', primaryText: '#121429', secondaryText: '#7E84A3',
          primaryButton: '#1F244D', secondaryButton: '#7A72B8', accent: '#5D9CEC', divider: '#E4E7F2',
        },
        dark: {
          background: '#07080C', surface: '#161A24', primaryText: '#BBC2D2', secondaryText: '#9BA3B7',
          primaryButton: '#7A72B8', secondaryButton: '#161A24', accent: '#5D9CEC', divider: '#222736',
        },
      },
    }

    const hexToRgb = (hex) => {
      const value = String(hex).replace('#', '')
      const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
      return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)]
    }
    const rgbToHex = (rgb) => ('#' + rgb.map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0')).join('')).toUpperCase()
    const mix = (a, b, t) => {
      const ca = hexToRgb(a)
      const cb = hexToRgb(b)
      return rgbToHex([ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, ca[2] + (cb[2] - ca[2]) * t])
    }
    const rgba = (hex, alpha) => {
      const c = hexToRgb(hex)
      return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`
    }
    const luminance = (hex) => {
      const c = hexToRgb(hex).map((v) => {
        const s = v / 255
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    }
    const contrastRatio = (a, b) => {
      const la = luminance(a)
      const lb = luminance(b)
      return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
    }
    // Move a colour toward black (on light backgrounds) or white (on dark
    // backgrounds) until it meets the required contrast ratio.
    const ensureContrast = (fg, bg, min) => {
      if (contrastRatio(fg, bg) >= min) return fg
      const target = luminance(bg) > 0.4 ? '#000000' : '#FFFFFF'
      for (let step = 1; step <= 20; step += 1) {
        const candidate = mix(fg, target, step / 20)
        if (contrastRatio(candidate, bg) >= min) return candidate
      }
      return target
    }

    // Font feature helpers: normalize user-entered family names so they can be
    // safely serialized into CSS font-family lists (no quotes, commas, or
    // declaration punctuation), and compose role stacks for the theme.
    const FONT_STACK_MAX = 12
    const FONT_GENERIC_FAMILIES = new Set([
      'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif',
      'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong',
      '-apple-system', 'blinkmacsystemfont',
    ])
    const FONT_NAME_RE = /^[\p{L}\p{N} ._+\-]+$/u
    const normalizeFontFamilyName = (raw) => {
      if (typeof raw !== 'string') return ''
      const collapsed = raw.replace(/["']/g, '').replace(/\s+/g, ' ').trim()
      if (collapsed.length === 0 || collapsed.length > 64) return ''
      if (!FONT_NAME_RE.test(collapsed)) return ''
      return collapsed
    }
    const parseFontStackText = (text) => {
      if (typeof text !== 'string') return []
      const out = []
      const seen = new Set()
      for (const part of text.split(/[,，]/)) {
        const name = normalizeFontFamilyName(part)
        if (name === '') continue
        const key = name.toLowerCase()
        if (seen.has(key)) continue
        seen.add(key)
        out.push(name)
        if (out.length >= FONT_STACK_MAX) break
      }
      return out
    }
    const formatFontFamily = (name) => FONT_GENERIC_FAMILIES.has(name.toLowerCase()) ? name : `'${name.replace(/'/g, "")}'`
    const formatFontStack = (list) => list.map(formatFontFamily).join(', ')
    const FONT_PROSE_BASE = {
      host: 'var(--dsw-font-family)',
      serif: "Georgia, 'Times New Roman', 'Noto Serif SC', 'Noto Serif CJK SC', 'Source Han Serif SC', 'Songti SC', STSong, 'PingFang SC', 'Microsoft YaHei', SimSun, serif",
      kai: "'LXGW WenKai', 'LXGW WenKai Screen', 'Kaiti SC', KaiTi, STKaiti, 'AR PL UKai CN', 'Noto Serif SC', 'Songti SC', 'PingFang SC', 'Microsoft YaHei', serif",
    }
    // Mirror the host body declarations exactly: the user list leads, then the
    // built-in stack repeats so CJK fallbacks survive a Latin-only user list.
    const FONT_UI_FALLBACK = 'var(--dsh-font-family-text, var(--dsh-font-family-text-default)), var(--dsh-font-family-text-default)'
    const FONT_CODE_FALLBACK = 'var(--dsh-font-family-code, var(--dsh-font-family-code-default)), var(--dsh-font-family-code-default)'
    const clearTypography = () => {
      if (typeof document === 'undefined' || document.body === null) return
      const body = document.body
      body.removeAttribute('data-dsh-jing-font-prose')
      body.removeAttribute('data-dsh-jing-font-ui')
      body.removeAttribute('data-dsh-jing-font-code')
      body.style.removeProperty('--dsh-jing-font-prose')
      body.style.removeProperty('--dsh-jing-font-ui')
      body.style.removeProperty('--dsh-jing-font-code')
    }
    const clearComposerRestyle = () => {
      if (typeof document === 'undefined' || document.body === null) return
      document.body.removeAttribute('data-dsh-jing-composer-scope')
      document.body.removeAttribute('data-dsh-jing-composer-gap')
      for (const card of document.querySelectorAll('[data-dsh-jing-composer]')) card.removeAttribute('data-dsh-jing-composer')
      for (const root of document.querySelectorAll('[data-dsh-jing-composer-root]')) {
        root.removeAttribute('data-dsh-jing-composer-root')
        root.removeAttribute('data-dsh-jing-composer-dock-inline')
        root.style.removeProperty('--dsh-jing-composer-dock-shift')
      }
      for (const card of document.querySelectorAll('[data-composer-card]')) card.style.removeProperty('--dsh-jing-composer-row-h')
    }
    const applyTypography = (prefs) => {
      if (typeof document === 'undefined' || document.body === null) return
      if (prefs.themeEnabled === false) {
        clearTypography()
        return
      }
      const body = document.body
      const proseCustom = parseFontStackText(prefs.fontProse)
      const uiCustom = parseFontStackText(prefs.fontUi)
      const codeCustom = parseFontStackText(prefs.fontCode)
      const scheme = prefs.fontScheme === 'serif' || prefs.fontScheme === 'kai' ? prefs.fontScheme : 'host'
      const proseBase = FONT_PROSE_BASE[scheme]
      if (proseCustom.length > 0 || scheme !== 'host') {
        const stack = `${proseCustom.length > 0 ? `${formatFontStack(proseCustom)}, ` : ''}${proseBase}`
        body.setAttribute('data-dsh-jing-font-prose', '')
        body.style.setProperty('--dsh-jing-font-prose', stack)
      } else {
        body.removeAttribute('data-dsh-jing-font-prose')
        body.style.removeProperty('--dsh-jing-font-prose')
      }
      if (uiCustom.length > 0) {
        body.setAttribute('data-dsh-jing-font-ui', '')
        body.style.setProperty('--dsh-jing-font-ui', `${formatFontStack(uiCustom)}, ${FONT_UI_FALLBACK}`)
      } else {
        body.removeAttribute('data-dsh-jing-font-ui')
        body.style.removeProperty('--dsh-jing-font-ui')
      }
      if (codeCustom.length > 0) {
        body.setAttribute('data-dsh-jing-font-code', '')
        body.style.setProperty('--dsh-jing-font-code', `${formatFontStack(codeCustom)}, ${FONT_CODE_FALLBACK}`)
      } else {
        body.removeAttribute('data-dsh-jing-font-code')
        body.style.removeProperty('--dsh-jing-font-code')
      }
    }

    function buildThemeTokens(id) {
      const p = PALETTES[id] ?? PALETTES.deepseek
      const L = p.light
      const D = p.dark
      const white = '#FFFFFF'
      const pair = (light, dark) => ({ light, dark })
      const popBg = p.darkSurface
      const popText = p.darkText
      // The conversation flow panel is a theme-tinted surface (light wash /
      // deep theme blue); text colours are checked against it as well.
      // Light mode keeps the outer canvas on the palette background and lifts
      // the flow panel toward the surface tone (after both seeds were dimmed).
      const lCanvas = L.background
      const lFlow = mix(L.background, L.surface, 0.40)
      const dFlow = mix(D.background, D.surface, 0.45)
      // The left sidebar is a deep palette-tinted blue in dark mode; text
      // colours must also hold contrast on it (and on the canvas and panel).
      const lSidebar = mix(L.background, p.secondary, 0.12)
      const dSidebar = mix(D.background, p.primary, 0.30)
      const lCode = mix(L.background, p.secondary, 0.10)
      const lCodeBanner = mix(L.background, p.secondary, 0.16)
      // Corrected text / link colours (WCAG AA for body text), valid on the
      // base canvas, the conversation panel and the sidebar.
      const ensureOnBoth = (fg, panel, base, min) => ensureContrast(ensureContrast(fg, panel, min), base, min)
      const ensureOnAll = (fg, base, panel, sidebar, min) => ensureContrast(ensureContrast(ensureContrast(fg, panel, min), base, min), sidebar, min)
      const lSecondary = ensureContrast(ensureOnAll(L.secondaryText, lCanvas, lFlow, lSidebar, 4.5), lCodeBanner, 4.5)
      const dSecondary = ensureOnAll(D.secondaryText, D.background, dFlow, dSidebar, 4.5)
      const lTertiary = ensureOnAll(mix(L.secondaryText, L.background, 0.16), lCanvas, lFlow, lSidebar, 3.0)
      const dTertiary = ensureOnAll(mix(D.secondaryText, D.background, 0.16), D.background, dFlow, dSidebar, 3.0)
      const lLink = ensureOnAll(p.secondary, lCanvas, lFlow, lSidebar, 4.5)
      const dLink = ensureOnAll(p.accent, D.background, dFlow, dSidebar, 4.5)
      const lSecondaryAccent = ensureOnAll(p.secondary, lCanvas, lFlow, lSidebar, 4.5)
      const dSecondaryAccent = ensureOnAll(p.secondary, D.background, dFlow, dSidebar, 4.5)
      // Brand fills are the theme's saturated secondary hue with white text in
      // both modes (darkFilled keeps this polarity for dark too); the bright
      // accent hue is reserved for highlights, links, focus and selection.
      const lBrand = ensureContrast(p.secondary, white, 4.5)
      const dBrand = p.darkFilled ? ensureContrast(D.primaryButton, white, 4.5) : D.primaryText
      const lBrandHover = ensureContrast(mix(lBrand, '#000000', 0.10), white, 4.5)
      const dBrandHover = p.darkFilled
        ? ensureContrast(mix(dBrand, white, 0.14), white, 4.5)
        : ensureContrast(mix(dBrand, D.background, 0.12), D.background, 4.5)
      const infoFill = ensureContrast(p.secondary, white, 4.5)
      const infoHover = ensureContrast(mix(infoFill, white, 0.12), white, 4.5)
      // Warm gold is for small highlights/badges (warn label, status accents),
      // adjusted for text contrast on each base.
      const warm = p.warm
      const lWarnLabel = ensureOnAll(warm, lCanvas, lFlow, lSidebar, 4.5)
      const dWarnLabel = ensureOnBoth(warm, dFlow, D.background, 4.5)
      const lWarnPrimary = ensureOnAll(warm, lCanvas, lFlow, lSidebar, 3.0)
      const dWarnPrimary = ensureOnBoth(warm, dFlow, D.background, 3.0)
      const popSecondary = ensureContrast(mix(popText, popBg, 0.32), popBg, 4.5)
      const popTertiary = ensureContrast(mix(popText, popBg, 0.48), popBg, 3.0)
      const popAction = ensureContrast(p.accent, popBg, 4.5)
      // Shared surfaces. Dark code blocks are palette-tinted (never neutral
      // grey): body just above the near-black canvas, banner one step lighter.
      const dCode = mix(D.background, p.primary, 0.28)
      const dCodeBanner = mix(dCode, p.accent, 0.10)
      const dInlineCode = mix(D.background, p.secondary, 0.30)
      return {
        '--dsw-alias-bg-base': pair(lCanvas, D.background),
        '--dsw-alias-bg-document-preview': pair(lFlow, dFlow),
        '--dsh-jing-flow-bg': pair(lFlow, dFlow),
        '--dsw-alias-bg-layer-1': pair(L.surface, D.surface),
        '--dsw-alias-bg-layer-2': pair(mix(L.surface, L.background, 0.55), mix(D.surface, p.darkText, 0.04)),
        '--dsw-alias-bg-layer-3': pair(mix(L.surface, L.background, 0.35), mix(D.surface, p.darkText, 0.08)),
        '--dsw-alias-card-fill': pair(mix(L.surface, L.background, 0.5), mix(D.background, D.surface, 0.65)),
        '--dsw-alias-card-fill-hover': pair(mix(L.surface, p.secondary, 0.05), mix(D.surface, p.darkText, 0.07)),
        '--dsw-alias-bg-module-platform': pair(mix(L.background, p.secondary, 0.07), mix(D.background, D.surface, 0.5)),
        '--dsw-specific-sidebar-fill': pair(lSidebar, dSidebar),
        '--dsw-specific-sidebar-nav-item-active': pair(mix(lSidebar, p.secondary, 0.14), mix(D.surface, p.accent, 0.12)),
        '--dsw-specific-sidebar-nav-item-active-accent': pair(mix(lSidebar, p.accent, 0.30), mix(D.surface, p.accent, 0.32)),
        '--dsw-alias-markdown-code-block': pair(lCode, dCode),
        '--dsw-alias-markdown-code-block-banner': pair(lCodeBanner, dCodeBanner),
        '--dsw-alias-markdown-inline-code': pair(lCode, dInlineCode),
        '--dsw-alias-markdown-tag': pair(lCode, dInlineCode),
        '--dsw-alias-markdown-citation': pair(mix(L.surface, L.background, 0.55), mix(D.background, D.surface, 0.6)),
        '--dsw-alias-markdown-placeholder': pair(mix(L.surface, L.background, 0.55), mix(D.background, D.surface, 0.6)),
        '--dsw-specific-bubble': pair(mix(L.surface, p.secondary, 0.10), mix(mix(D.background, D.surface, 0.7), p.accent, 0.08)),
        '--dsw-specific-bubble-highlight': pair(mix(L.surface, p.accent, 0.30), mix(mix(D.background, D.surface, 0.7), p.accent, 0.26)),
        '--dsw-specific-input-major': pair(L.surface, mix(D.surface, p.darkText, 0.03)),
        '--dsw-specific-selector': pair(mix(L.surface, L.background, 0.75), mix(D.surface, p.darkText, 0.07)),
        '--dsw-menu-surface-fill': pair(rgba('#FFFFFF', 0.78), rgba(D.surface, 0.78)),
        '--dsw-specific-menu': pair(rgba('#FFFFFF', 0.78), rgba(D.surface, 0.78)),
        '--dsw-alias-label-primary': pair(L.primaryText, D.primaryText),
        '--dsw-alias-label-primary-bluish': pair(L.primaryText, D.primaryText),
        '--dsw-alias-label-secondary': pair(lSecondary, dSecondary),
        '--dsw-alias-label-tertiary': pair(lTertiary, dTertiary),
        '--dsw-alias-label-caption': pair(lTertiary, dTertiary),
        '--dsw-alias-label-dimmed': pair(mix(L.secondaryText, L.background, 0.5), mix(D.secondaryText, D.background, 0.5)),
        '--dsw-alias-link': pair(lLink, dLink),
        '--dsh-jing-secondary-accent': pair(lSecondaryAccent, dSecondaryAccent),
        '--dsw-alias-border-l1': pair(rgba(L.primaryText, 0.07), rgba(D.primaryText, 0.11)),
        '--dsw-alias-border-l2': pair(rgba(L.primaryText, 0.13), rgba(D.primaryText, 0.17)),
        '--dsw-alias-border-l2-darkmode-thin': pair(rgba(L.primaryText, 0.10), rgba(D.primaryText, 0.10)),
        '--dsw-alias-border-l3': pair(rgba(L.primaryText, 0.18), rgba(D.primaryText, 0.23)),
        '--dsw-alias-border-l4': pair(rgba(L.primaryText, 0.24), rgba(D.primaryText, 0.29)),
        '--dsw-alias-border-selected': pair(lLink, dLink),
        '--dsw-alias-appearance-selected-border': pair(lLink, dLink),
        '--dsw-alias-brand-primary': pair(lBrand, dBrand),
        '--dsw-alias-brand-text': pair(L.primaryText, D.primaryText),
        '--dsw-alias-brand-primary-invert': pair(L.primaryText, D.primaryText),
        '--dsw-alias-brand-primary-new-colorprimary-new-color': pair(lLink, dLink),
        '--dsw-alias-label-primary-foreground': pair(white, p.darkFilled ? white : D.background),
        '--dsw-alias-button-primary-fill': pair(lBrand, dBrand),
        '--dsw-alias-button-primary-hover': pair(lBrandHover, dBrandHover),
        '--dsw-alias-button-primary-dimmed': pair(mix(lBrand, L.background, 0.55), mix(dBrand, D.background, 0.55)),
        '--dsw-alias-button-contrast-fill': pair(L.primaryText, D.primaryText),
        '--dsw-alias-button-info-fill': pair(infoFill, infoFill),
        '--dsw-alias-button-info-hover': pair(infoHover, infoHover),
        '--dsw-alias-button-ghost-active-fill': pair(mix(L.background, p.secondary, 0.10), mix(D.background, p.accent, 0.16)),
        '--dsw-alias-button-ghost-active-hover': pair(mix(L.background, p.secondary, 0.16), mix(D.background, p.accent, 0.24)),
        '--dsw-alias-button-ghost-active-border': pair(mix(L.background, p.secondary, 0.55), mix(D.background, p.accent, 0.5)),
        '--dsw-alias-button-floating-fill': pair(L.surface, mix(D.surface, p.darkText, 0.06)),
        '--dsw-alias-button-floating-hover': pair(mix(L.surface, L.background, 0.55), mix(D.surface, p.darkText, 0.10)),
        '--dsw-alias-button-elevated-fill': pair(L.surface, mix(D.surface, p.darkText, 0.05)),
        '--dsw-alias-interactive-bg-hover': pair(rgba(L.primaryText, 0.06), rgba(D.primaryText, 0.08)),
        '--dsw-alias-interactive-bg-active': pair(rgba(L.primaryText, 0.10), rgba(D.primaryText, 0.14)),
        '--dsw-alias-interactive-bg-hover-accent': pair(rgba(p.secondary, 0.14), rgba(p.accent, 0.22)),
        '--dsw-alias-interactive-bg-hover-solid': pair(mix(L.surface, L.background, 0.4), mix(D.surface, p.darkText, 0.06)),
        '--dsw-alias-state-business-primary': pair(lLink, dLink),
        '--dsw-alias-state-business-tertiary': pair(mix(L.background, p.secondary, 0.12), mix(D.background, p.accent, 0.18)),
        '--dsw-alias-state-warn-label': pair(lWarnLabel, dWarnLabel),
        '--dsw-alias-state-warn-primary': pair(lWarnPrimary, dWarnPrimary),
        '--dsw-alias-state-warn-secondary': pair(lWarnPrimary, mix(warm, '#FFFFFF', 0.15)),
        '--dsw-alias-state-warn-tertiary': pair(mix(L.background, warm, 0.14), mix(D.background, warm, 0.16)),
        '--dsw-alias-trajectory-accent': pair(lLink, dLink),
        '--dsw-alias-hovercard-bg': pair(popBg, popBg),
        '--dsw-alias-hovercard-label-primary': pair(popText, popText),
        '--dsw-alias-hovercard-label-secondary': pair(popSecondary, popSecondary),
        '--dsw-alias-hovercard-label-tertiary': pair(popTertiary, popTertiary),
        '--dsw-alias-tooltip-bg': pair(popBg, popBg),
        '--dsw-alias-tooltip-label': pair(popText, popText),
        '--dsw-alias-tooltip-key-bg': pair(mix(popBg, white, 0.16), mix(popBg, white, 0.16)),
        '--dsw-alias-toast-bg': pair(popBg, popBg),
        '--dsw-alias-toast-label': pair(popText, popText),
        '--dsw-alias-toast-action': pair(popAction, popAction),
      }
    }

    // A fold is rolling: the stream window holds its height and the stream slide stays off.
    let foldBusyUntil = 0
    const markFoldBusy = (ms) => {
      foldBusyUntil = Math.max(foldBusyUntil, performance.now() + ms)
    }
    const foldIsBusy = () => performance.now() < foldBusyUntil
    // Answer-first-line anchoring owns the scroll position while it is active.
    let answerAnchorHold = false

    // Preferences live in localStorage under one browser-scoped key. The settings
    // page reads and writes this store; features subscribe and adopt changes
    // live. A storage failure keeps the in-memory value so the UI does not bounce.
    const PREF_STORAGE_KEY = 'oh-my-jing:prefs'
    const LEGACY_PREF_STORAGE_KEY = 'oh-my-jing:prefs'
    const normalizePrefs = (stored) => ({
      chatAnimations: stored.chatAnimations !== false,
      reasoningDisplay: stored.reasoningDisplay === 'continuous' || stored.reasoningDisplay === 'collapsed'
        ? stored.reasoningDisplay
        : 'stepped',
      chatReveal: stored.chatReveal === 'off' ? 'off' : 'on',
      chatSend: stored.chatSend !== false,
      messageEnter: stored.messageEnter === 'grow' ? 'grow' : 'flight',
      answerAnchor: stored.answerAnchor === true,
      palette: stored.palette === 'gemini' || stored.palette === 'kimi' ? stored.palette : 'deepseek',
      themeEnabled: stored.themeEnabled !== false,
      fontScheme: stored.fontScheme === 'serif' || stored.fontScheme === 'kai' ? stored.fontScheme : 'host',
      fontProse: typeof stored.fontProse === 'string' ? stored.fontProse.slice(0, 400) : '',
      fontUi: typeof stored.fontUi === 'string' ? stored.fontUi.slice(0, 400) : '',
      fontCode: typeof stored.fontCode === 'string' ? stored.fontCode.slice(0, 400) : '',
      composerScope: stored.composerScope === 'hero' || stored.composerScope === 'conversation' || stored.composerScope === 'all'
        ? stored.composerScope
        : 'off',
      composerBottomGap: stored.composerBottomGap === 'compact' || stored.composerBottomGap === 'roomy'
        ? stored.composerBottomGap
        : 'theme',
      processRows: stored.processRows === 'column' ? 'column' : 'flat',
      questionCard: stored.questionCard !== false,
      runningColor: ['link', 'warm', 'secondary'].includes(stored.runningColor) ? stored.runningColor : 'brand',
    })
    const readStoredPrefs = () => {
      let raw = null
      try {
        raw = window.localStorage.getItem(PREF_STORAGE_KEY)
        if (raw === null) {
          const legacy = window.localStorage.getItem(LEGACY_PREF_STORAGE_KEY)
          if (legacy !== null) {
            window.localStorage.setItem(PREF_STORAGE_KEY, legacy)
            raw = legacy
          }
        }
      } catch {}
      let stored = {}
      try { stored = JSON.parse(raw || '{}') || {} } catch {}
      return normalizePrefs(stored)
    }
    let currentPrefs = null
    const prefsListeners = new Set()
    const prefsEqual = (a, b) => a.chatAnimations === b.chatAnimations
      && a.reasoningDisplay === b.reasoningDisplay
      && a.chatReveal === b.chatReveal
      && a.chatSend === b.chatSend
      && a.messageEnter === b.messageEnter
      && a.answerAnchor === b.answerAnchor
      && a.palette === b.palette
      && a.themeEnabled === b.themeEnabled
      && a.fontScheme === b.fontScheme
      && a.fontProse === b.fontProse
      && a.fontUi === b.fontUi
      && a.fontCode === b.fontCode
      && a.composerScope === b.composerScope
      && a.composerBottomGap === b.composerBottomGap
      && a.processRows === b.processRows
      && a.questionCard === b.questionCard
      && a.runningColor === b.runningColor
    const getPrefs = () => {
      if (currentPrefs === null) currentPrefs = readStoredPrefs()
      return currentPrefs
    }
    const publishPrefs = (next) => {
      const previous = getPrefs()
      if (prefsEqual(previous, next)) return
      currentPrefs = next
      for (const listener of [...prefsListeners]) {
        try { listener(next) } catch (error) { console.error('[oh-my-jing] prefs listener failed', error) }
      }
    }
    const subscribePrefs = (listener) => {
      prefsListeners.add(listener)
      return () => { prefsListeners.delete(listener) }
    }
    const writePrefs = (patch) => {
      const next = normalizePrefs({ ...getPrefs(), ...patch })
      if (prefsEqual(getPrefs(), next)) return
      try { window.localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(next)) } catch {}
      publishPrefs(next)
    }
    const adoptStoredPrefs = () => {
      publishPrefs(readStoredPrefs())
    }

    // The peer chat plugin owns the chat interactions ported here: yield when it is on the page.
    const CHAT_UX_ENTRY = 'dsh-chat-ux'
    const hasChatUxPeer = () => {
      if (document.getElementById('dsh-chat-ux-style') !== null) return true
      const entries = window.__DSH_BOOT__ && Array.isArray(window.__DSH_BOOT__.entries) ? window.__DSH_BOOT__.entries : []
      return entries.some((entry) => {
        const id = entry && typeof entry.id === 'string' ? entry.id : ''
        return id === CHAT_UX_ENTRY
          || id.endsWith(`/${CHAT_UX_ENTRY}`)
          || id.startsWith(`${CHAT_UX_ENTRY}@`)
          || id.includes(`/${CHAT_UX_ENTRY}@`)
          || id.endsWith(`:${CHAT_UX_ENTRY}`)
          || id.includes(`:${CHAT_UX_ENTRY}@`)
      })
    }

    /**
     * Chat-area streaming animation: as streamed content grows while the reader
     * follows the tail, the conversation column is drawn a little lower and
     * glides back up instead of jumping. Behaviour follows an external
     * MIT-licensed plugin chat-follow (see NOTICE.md); this is a small rewrite,
     * not a copy. It never writes scroll positions, so the host keeps owning
     * the follow state.
     */
    function installChatFollow() {
      if (typeof document === 'undefined' || document.body === null) return () => {}

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const SLIDE_MS = 240
      const GLIDE = 'cubic-bezier(0.22, 0.61, 0.36, 1)'
      const MAX_LEAD = 1200
      const DENSE_GAP_MS = 40
      const CALM_GAP_MS = 100

      let column = null
      let scroller = null
      let lastHeight = 0
      let lastGrowthAt = 0
      let every = 0
      let dense = false
      let denseCount = 0
      let calmCount = 0
      let glide = null
      let scanQueued = false
      let disposed = false
      let readerHoldUntil = 0
      let lastScrollTop = null
      let resizeObserver = null
      let submissionHoldUntil = 0
      const SUBMISSION_ROWS = '[data-chat-flow-kind="user"], [data-submission-echo]'
      const submissionHeld = () => performance.now() < submissionHoldUntil

      const timelineNow = () => document.timeline && document.timeline.currentTime != null
        ? Number(document.timeline.currentTime)
        : performance.now()

      const findColumn = () => {
        for (const scope of document.querySelectorAll('[data-conversation-scroll]')) {
          const flow = scope.querySelector('[data-chat-flow]')
          if (flow !== null && flow.getClientRects().length > 0) return flow
        }
        return null
      }

      const stopGlide = () => {
        if (glide === null) return
        const current = glide
        glide = null
        try { current.anim.cancel() } catch {}
        for (const counter of current.counters) {
          try { counter.cancel() } catch {}
        }
      }

      const carried = () => {
        if (glide === null || column === null) return 0
        const transform = getComputedStyle(column).transform
        if (!transform || transform === 'none') return 0
        const match = /matrix\(([^)]+)\)/.exec(transform)
        if (match === null) return 0
        const ty = Number.parseFloat(match[1].split(',')[5])
        return Number.isFinite(ty) && ty > 0 ? ty : 0
      }

      const isStreaming = () => {
        if (column === null) return false
        if (column.querySelector('[data-chat-running]') !== null) return true
        const kids = column.children
        for (let i = Math.max(0, kids.length - 3); i < kids.length; i += 1) {
          if (kids[i].querySelector('[data-streaming], [data-shimmer]') !== null) return true
        }
        return false
      }

      const following = () => column !== null && column.closest('[data-chat-following-tail]') !== null

      const scrollerCanScroll = () => scroller !== null && scroller.scrollHeight - scroller.clientHeight > 1
      const startSlide = (distance) => {
        if (performance.now() < readerHoldUntil || column === null || reduceMotion.matches || !following() || !isStreaming() || foldIsBusy() || submissionHeld() || answerAnchorHold || !scrollerCanScroll()) {
          stopGlide()
          return
        }
        const from = Math.min(MAX_LEAD, carried() + distance)
        const duration = every > 0 ? Math.min(SLIDE_MS, Math.max(every, 1)) : SLIDE_MS
        stopGlide()
        const anim = column.animate(
          [{ transform: `translateY(${from}px)` }, { transform: 'translateY(0px)' }],
          { duration, easing: GLIDE },
        )
        // The live turn's running row is pinned at the tail; the column's
        // temporary offset would move it, so it gets the same slide reversed
        // and stays put while the content glides.
        const counters = []
        for (const row of column.querySelectorAll('[data-chat-running]')) {
          if (!(row instanceof HTMLElement)) continue
          counters.push(row.animate(
            [{ transform: `translateY(${-from}px)` }, { transform: 'translateY(0px)' }],
            { duration, easing: GLIDE },
          ))
        }
        const slide = { anim, counters, from, duration }
        glide = slide
        anim.onfinish = () => { if (glide === slide) glide = null }
        anim.oncancel = () => { if (glide === slide) glide = null }
      }

      const onResize = () => {
        if (column === null) return
        const height = column.getBoundingClientRect().height
        const delta = height - lastHeight
        lastHeight = height
        const scrollTop = scroller === null ? null : scroller.scrollTop
        const previousScrollTop = lastScrollTop
        lastScrollTop = scrollTop
        // The host pins the end in its own ResizeObserver before ours runs (our
        // observer is created when the column attaches): the scroll movement is
        // what the column slide must give back, not the column's own growth.
        const moved = previousScrollTop === null || scrollTop === null ? 0 : scrollTop - previousScrollTop
        if (delta < 0) {
          stopGlide()
          return
        }
        if (delta === 0) return
        if (foldIsBusy()) {
          stopGlide()
          return
        }
        // The reader's own message (and the rows the new turn opens with) is
        // still taking its place: leave the host's placement alone, as the
        // reference chat-follow does for 1200ms after a send.
        if (submissionHeld()) {
          stopGlide()
          lastGrowthAt = 0
          every = 0
          return
        }
        const at = timelineNow()
        const gap = lastGrowthAt === 0 ? 0 : at - lastGrowthAt
        lastGrowthAt = at
        if (gap > 0) {
          every = every === 0 ? gap : Math.min(gap, every * 0.6 + gap * 0.4)
          if (gap <= DENSE_GAP_MS) {
            denseCount += 1
            calmCount = 0
            if (denseCount >= 2) dense = true
          } else if (gap >= CALM_GAP_MS) {
            dense = false
            denseCount = 0
            calmCount = 0
          } else {
            calmCount += 1
            denseCount = 0
            if (calmCount >= 2) dense = false
          }
        }
        if (dense) {
          stopGlide()
          return
        }
        if (moved < 0) stopGlide()
        if (moved > 0) startSlide(moved)
      }

      const onScroll = () => {
        const top = scroller === null ? null : scroller.scrollTop
        if (top !== null && lastScrollTop !== null && top < lastScrollTop - 0.5) {
          // Scrolling upward while the host still treats the reader as near the
          // floor: pause the column glide so growth does not tug the panel in
          // the opposite direction frame after frame.
          readerHoldUntil = performance.now() + 450
          stopGlide()
        }
        if (top !== null) lastScrollTop = top
        if (!following() || reduceMotion.matches) stopGlide()
      }

      const onAttribute = () => {
        if (!following()) stopGlide()
      }

      const attributeObserver = new MutationObserver(onAttribute)

      const bindScroll = () => {
        if (scroller !== null) scroller.addEventListener('scroll', onScroll, { passive: true })
      }
      const unbindScroll = () => {
        if (scroller !== null) scroller.removeEventListener('scroll', onScroll)
      }

      const attach = (next) => {
        stopGlide()
        unbindScroll()
        column = next
        scroller = column.closest('[data-conversation-scroll]')
        bindScroll()
        lastHeight = column.getBoundingClientRect().height
        lastGrowthAt = 0
        every = 0
        dense = false
        denseCount = 0
        calmCount = 0
        lastScrollTop = scroller === null ? null : scroller.scrollTop
        // Created here, after the host's ChatView has created its own observers,
        // so our callback runs after the host's scroll pin in the same frame.
        if (resizeObserver === null) {
          resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
              if (entry.target === column) onResize()
            }
          })
        }
        resizeObserver.observe(column)
      }

      const detach = () => {
        stopGlide()
        unbindScroll()
        if (column !== null && resizeObserver !== null) resizeObserver.unobserve(column)
        column = null
        scroller = null
        lastScrollTop = null
      }

      const scan = () => {
        scanQueued = false
        if (disposed) return
        if (column !== null && column.isConnected) {
          const nextScroller = column.closest('[data-conversation-scroll]')
          if (nextScroller === null) {
            detach()
          } else if (nextScroller !== scroller) {
            unbindScroll()
            scroller = nextScroller
            bindScroll()
            return
          } else {
            return
          }
        }
        const next = findColumn()
        if (next === column) return
        detach()
        if (next !== null) attach(next)
      }

      const queueScan = () => {
        if (disposed || scanQueued) return
        scanQueued = true
        queueMicrotask(scan)
      }

      const onReduceChange = () => {
        if (reduceMotion.matches) stopGlide()
        queueScan()
      }

      const domObserver = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type !== 'childList') continue
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue
            if (node.matches(SUBMISSION_ROWS) || node.querySelector(SUBMISSION_ROWS) !== null) {
              submissionHoldUntil = performance.now() + 1200
            }
          }
        }
        queueScan()
      })
      domObserver.observe(document.body, { childList: true, subtree: true })
      attributeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-chat-following-tail'],
        subtree: true,
      })
      reduceMotion.addEventListener('change', onReduceChange)
      scan()

      return () => {
        disposed = true
        domObserver.disconnect()
        attributeObserver.disconnect()
        reduceMotion.removeEventListener('change', onReduceChange)
        detach()
        if (resizeObserver !== null) resizeObserver.disconnect()
      }
    }

    /**
     * Reasoning auto-fold (chat-fold, first cut): a thinking row opens while the
     * model is working and closes itself when the row settles. It works through
     * the host's own disclosure control, so the host keeps owning the revealed
     * state; rows the reader opens after settling are left alone. Behaviour
     * follows an external MIT-licensed theme plugin chat-fold (see NOTICE.md).
     */
    function installReasoningAutoFold(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs.reasoningDisplay === 'collapsed') return () => {}

      const THINK_ROW = '[data-variant="think"]'
      const autoOpened = new WeakSet()
      const pending = new WeakMap()
      let queued = false
      let frame = 0

      const controlOf = (row) => row.querySelector('[data-disclosure-row][role="button"], [role="button"], button')

      const clickControl = (row, want) => {
        const control = controlOf(row)
        if (control === null || typeof control.click !== 'function') return false
        pending.set(row, want)
        markFoldBusy(260)
        control.click()
        return true
      }

      const reconcile = () => {
        queued = false
        frame = 0
        for (const row of document.querySelectorAll(THINK_ROW)) {
          const running = row.getAttribute('data-state') === 'running'
          const expanded = row.hasAttribute('data-expanded')
          if (pending.has(row)) {
            if (expanded === pending.get(row)) pending.delete(row)
            else continue
          }
          if (running) {
            if (!expanded) {
              if (clickControl(row, true)) autoOpened.add(row)
            } else {
              autoOpened.add(row)
            }
          } else if (expanded && autoOpened.has(row)) {
            if (clickControl(row, false)) autoOpened.delete(row)
          }
        }
      }

      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }

      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-state', 'data-expanded'],
      })
      reconcile()

      return () => {
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
      }
    }

    /**
     * Reasoning stream window (chat-fold, second cut): while a thinking row is
     * running and expanded, its body is kept under a height cap that shows the
     * newest lines stepping up every HOLD_MS. Adapted from the behaviour of
     * an external MIT-licensed theme plugin chat-fold (see NOTICE.md).
     */
    const CHAT_STYLE = `
body[data-oh-my-jing] [data-dsh-jing-reason-window] {
  --dsh-jing-reason-fade: 28px;
  --dsh-jing-reason-fade-near: 12px;
  overflow: hidden;
  height: var(--dsh-jing-reason-window-height, auto);
  -webkit-mask-image: linear-gradient(to bottom, black calc(100% - var(--dsh-jing-reason-fade-near)), transparent 100%);
  mask-image: linear-gradient(to bottom, black calc(100% - var(--dsh-jing-reason-fade-near)), transparent 100%);
}
body[data-oh-my-jing] [data-dsh-jing-reason-window][data-dsh-jing-reason-capped] {
  -webkit-mask-image: linear-gradient(transparent 0, black var(--dsh-jing-reason-fade), black calc(100% - var(--dsh-jing-reason-fade)), transparent 100%);
  mask-image: linear-gradient(transparent 0, black var(--dsh-jing-reason-fade), black calc(100% - var(--dsh-jing-reason-fade)), transparent 100%);
}
body[data-oh-my-jing] [data-dsh-jing-reason-window] [data-dsh-jing-reason-text] {
  transform: translateY(0);
  transition: transform 500ms cubic-bezier(0.22, 0.61, 0.36, 1);
}
body[data-oh-my-jing] [data-dsh-jing-reason-window][data-dsh-jing-reason-capped] [data-dsh-jing-reason-text] {
  will-change: transform;
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing] [data-dsh-jing-reason-window] {
    height: auto !important;
    -webkit-mask-image: none;
    mask-image: none;
  }
  body[data-oh-my-jing] [data-dsh-jing-reason-window] [data-dsh-jing-reason-text] {
    transform: none !important;
    transition: none;
  }
}
body[data-oh-my-jing] [data-dsh-jing-summary-replaced] { display: none; }
body[data-oh-my-jing] [data-dsh-jing-status-word] { display: inline-block; white-space: pre; }
body[data-oh-my-jing] [data-dsh-jing-sending] { visibility: hidden !important; }
body[data-oh-my-jing] [data-dsh-jing-ghost] { margin: 0 !important; max-width: none !important; pointer-events: none !important; }
body[data-oh-my-jing] {
  --dsh-jing-running-color: var(--dsw-alias-button-primary-fill, var(--dsw-alias-link, var(--dsw-alias-label-deep-diving, currentColor)));
}
body[data-oh-my-jing][data-dsh-jing-running-color="brand"],
body[data-oh-my-jing][data-dsh-jing-running-color="theme"] {
  --dsh-jing-running-color: var(--dsw-alias-button-primary-fill, var(--dsw-alias-link, var(--dsw-alias-label-deep-diving, currentColor)));
}
body[data-oh-my-jing][data-dsh-jing-running-color="link"] {
  --dsh-jing-running-color: var(--dsw-alias-link, var(--dsw-alias-label-deep-diving, currentColor));
}
body[data-oh-my-jing][data-dsh-jing-running-color="warm"] {
  --dsh-jing-running-color: var(--dsw-alias-state-warn-label, var(--dsw-alias-link));
}
body[data-oh-my-jing][data-dsh-jing-running-color="secondary"] {
  --dsh-jing-running-color: var(--dsw-alias-label-secondary, var(--dsw-alias-link));
}
body[data-oh-my-jing] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"] {
  width: calc(24px + var(--dsh-content-font-delta, 0px));
  height: calc(24px + var(--dsh-content-font-delta, 0px));
  color: var(--dsh-jing-running-color, var(--dsw-alias-link, currentColor));
}
body[data-oh-my-jing] [data-chat-running] [class*="_runningText"] {
  position: relative;
  top: 2px;
}
/* Per-palette running icon, unified as hollow line art: Deep Sapphire keeps
   the host whale tail, Celestial Violet draws a four-point sparkle outline and
   Nocturne Blue a crescent moon outline. All use the palette link colour and a
   matching 1-unit stroke in the 16-unit viewBox. */
body[data-oh-my-jing][data-dsh-jing-palette="gemini"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"] > *,
body[data-oh-my-jing][data-dsh-jing-palette="kimi"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"] > * {
  display: none !important;
}
body[data-oh-my-jing][data-dsh-jing-palette="gemini"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"]::before,
body[data-oh-my-jing][data-dsh-jing-palette="kimi"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"]::before {
  content: '';
  position: absolute;
  inset: 0;
  display: block;
  background-color: var(--dsh-jing-running-color, var(--dsw-alias-link, currentColor));
  -webkit-mask: center / contain no-repeat var(--dsh-jing-running-mask);
  mask: center / contain no-repeat var(--dsh-jing-running-mask);
}
body[data-oh-my-jing][data-dsh-jing-palette="gemini"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"] {
  --dsh-jing-running-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1' stroke-linejoin='round' d='M8 1.8 9.7 6.3 14.2 8 9.7 9.7 8 14.2 6.3 9.7 1.8 8 6.3 6.3Z'/%3E%3C/svg%3E");
}
body[data-oh-my-jing][data-dsh-jing-palette="gemini"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"]::before {
  animation: dsh-jing-icon-twinkle 2.2s ease-in-out infinite;
}
body[data-oh-my-jing][data-dsh-jing-palette="kimi"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"] {
  --dsh-jing-running-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1' stroke-linejoin='round' d='M12 4.1A5.6 5.6 0 1 0 12 11.9A4.1 4.1 0 0 1 12 4.1Z'/%3E%3C/svg%3E");
}
body[data-oh-my-jing][data-dsh-jing-palette="kimi"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"]::before {
  animation: dsh-jing-icon-float 2.6s ease-in-out infinite;
}
@keyframes dsh-jing-icon-twinkle {
  0%, 100% { transform: scale(0.92) rotate(0deg); opacity: 0.78; }
  50% { transform: scale(1.06) rotate(10deg); opacity: 1; }
}
@keyframes dsh-jing-icon-float {
  0%, 100% { transform: translateY(0) rotate(-6deg); }
  50% { transform: translateY(-1.5px) rotate(4deg); }
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing][data-dsh-jing-palette="gemini"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"]::before,
  body[data-oh-my-jing][data-dsh-jing-palette="kimi"] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"]::before {
    animation: none;
  }
}
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin] {
  position: sticky;
  bottom: var(--dsh-jing-running-bottom, 0px);
  z-index: 1;
  box-sizing: border-box;
  padding: 4px 12px 8px;
  background: var(--dsh-jing-panel-surface, var(--dsh-jing-flow-bg, var(--dsw-alias-bg-base, #ffffff)));
}
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
  background: var(--dsh-jing-panel-surface, var(--dsh-jing-flow-bg, var(--dsw-alias-bg-base)));
}
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin][data-dsh-jing-tail]::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  height: 17px;
  background: inherit;
  pointer-events: none;
}
/* Process row column layout: an expanded process group becomes a framed card
   with rows stacked one per line and hairline separators between them. The
   host keeps owning the disclosure rows and their open/closed state. */
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process] > [data-step-process-body]:not([hidden]) {
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l1, transparent);
  border-radius: 8px;
  scrollbar-gutter: auto;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-flow-kind] {
  margin-top: 0;
  padding-inline: 12px;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-flow-kind]:not(:first-child) {
  border-top: 0.5px solid var(--dsw-alias-border-l1, transparent);
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-group-part="response"] {
  padding-block: 8px;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-group-part="reasoning"]:last-child {
  padding-bottom: 6px;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] [data-disclosure-row] {
  min-height: 36px;
  box-sizing: border-box;
  padding-block: 6px;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] [data-variant="think"]:not([data-expanded]) {
  height: calc(36px + var(--dsh-content-font-delta, 0px));
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] [data-current-subcall] {
  height: calc(36px + var(--dsh-content-font-delta, 0px));
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] :is([data-disclosure-header], [data-disclosure-row]) + :is(div, section, pre, ul) {
  padding-bottom: 10px;
}
body[data-oh-my-jing] .dsh-jing-process-summary { pointer-events: none; position: relative; display: inline-flex; flex: 1 1 auto; align-items: baseline; min-width: 0; overflow: hidden; white-space: nowrap; }
body[data-oh-my-jing] .dsh-jing-process-summary-part { display: inline-flex; flex: none; align-items: baseline; }
body[data-oh-my-jing] .dsh-jing-process-summary-words { white-space: pre; }
body[data-oh-my-jing] .dsh-jing-process-summary-roll { position: relative; display: inline-flex; flex-shrink: 0; justify-content: center; overflow: hidden; font-variant-numeric: tabular-nums; }
body[data-oh-my-jing] .dsh-jing-process-summary-sizer { visibility: hidden; }
body[data-oh-my-jing] .dsh-jing-process-summary-digit { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
body[data-oh-my-jing] .dsh-jing-process-summary-digit[data-dsh-jing-roll="exit"] { animation: dsh-jing-summary-roll-out 160ms cubic-bezier(0.4, 0, 0.2, 1) forwards; }
body[data-oh-my-jing] .dsh-jing-process-summary-digit[data-dsh-jing-roll="enter"] { animation: dsh-jing-summary-roll-in 160ms cubic-bezier(0.4, 0, 0.2, 1) forwards; }
@keyframes dsh-jing-summary-roll-out { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-100%); opacity: 0; } }
@keyframes dsh-jing-summary-roll-in { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing] .dsh-jing-process-summary-digit { animation: none !important; }
}
body[data-oh-my-jing] .dsh-jing-wait-badge { display: inline-flex; align-items: center; margin-left: 8px; padding: 0 5px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-label, #b26a00) 35%, transparent); border-radius: 4px; font-size: 11px; line-height: 14px; white-space: nowrap; color: var(--dsw-alias-state-warn-label, #b26a00); background: color-mix(in srgb, var(--dsw-alias-state-warn-label, #b26a00) 16%, transparent); }
body[data-oh-my-jing] [data-dsh-jing-follow-tail] { position: fixed !important; left: var(--dsh-jing-follow-tail-left, 50vw) !important; bottom: var(--dsh-jing-follow-tail-bottom, 80px) !important; right: auto !important; top: auto !important; transform: translateX(-50%) !important; z-index: 2 !important; }
body[data-oh-my-jing] [data-dsh-jing-message-fold="collapsed"] { box-sizing: border-box; max-height: 320px; overflow: hidden; -webkit-mask-image: linear-gradient(to bottom, black calc(100% - 40px), transparent 100%); mask-image: linear-gradient(to bottom, black calc(100% - 40px), transparent 100%); }
body[data-oh-my-jing] .dsh-jing-message-fold-toggle { margin-top: 2px; padding: 2px 8px; border: none; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 13px; line-height: 20px; cursor: pointer; }
body[data-oh-my-jing] .dsh-jing-message-fold-toggle:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
body[data-oh-my-jing] .dsh-jing-message-fold-toggle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #0e7490); outline-offset: 1px; }
@starting-style {
  body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-open] > [data-disclosure-header] + :is(div, section, pre, ul) {
    opacity: 0;
    translate: 0 -2px;
  }
  body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-step-process] > [data-step-process-body] {
    opacity: 0;
    translate: 0 -2px;
  }
}
body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-open] > [data-disclosure-header] + :is(div, section, pre, ul) {
  transition: opacity 120ms ease-out, translate 120ms ease-out;
}
body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-step-process] > [data-step-process-body] {
  transition: opacity 120ms ease-out, translate 120ms ease-out;
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-open] > [data-disclosure-header] + :is(div, section, pre, ul),
  body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-step-process] > [data-step-process-body] {
    opacity: 1;
    translate: none;
    transition: none;
  }
}
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-0) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 0%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-1) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 26.53%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-2) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 48.98%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-3) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 67.35%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-4) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 82.65%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-5) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 94.9%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-6) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 97.96%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-7) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 100%, transparent); }

/* Conversation flow panel: a slightly raised column over the base canvas.
   Only the top-level chat column carries data-chat-flow; process-group content
   rows also use data-chat-flow and must stay plain. The visible card is a
   sibling layer (installFlowPanel) so chat-follow's column transform does not
   drag the card's bottom edge with the running row pinned. */
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) {
  box-sizing: border-box;
  border: 1px solid transparent;
  padding: 16px 28px 28px;
  margin-bottom: 24px;
}
body[data-oh-my-jing] .dsh-jing-flow-panel {
  position: absolute;
  pointer-events: none;
  box-sizing: border-box;
  background: var(--dsh-jing-flow-bg, transparent);
  border: 1px solid var(--dsw-alias-border-l2, transparent);
  border-radius: 18px;
}

/* Right sidebar file previews share the conversation flow surface. The
   document-preview token is mapped globally above; pane/code/markdown/source
   previews resolve bg-base / bg-layer-1, so rebind them inside this scope. */
body[data-oh-my-jing] [data-sidebar-right-panel],
body[data-oh-my-jing] [data-document-preview] {
  --dsw-alias-bg-base: var(--dsh-jing-flow-bg);
  --dsw-alias-bg-layer-1: var(--dsh-jing-flow-bg);
}

/* Light mode: process activity rows (thinking, commands, tool rows and their
   disclosure headers) use the darker secondary ink instead of tertiary. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-disclosure-row],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-turn-process],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-process-activity] {
  color: var(--dsw-alias-label-secondary);
}

/* Code blocks and expanded command bodies: a palette-tinted card with a
   visible hairline so they read as their own surface over the flow panel. */
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-code-wrap] {
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2, transparent);
}
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-variant="others"] pre,
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-variant="bash"] pre {
  border-width: 1px;
  border-color: var(--dsw-alias-border-l2, transparent);
}

/* Font feature: optional per-role font stacks. UI and code overrides rebind the
   host body variables (with the host's two-part CJK fallback); prose rebinds the
   host's markdown shorthand tokens inside the conversation scroller, keeping
   their weight/size/line-height sub-variables intact and leaving code tokens on
   the code stack. No DOM class-name selectors are used. */
body[data-oh-my-jing][data-dsh-jing-font-ui] { --dsw-font-family: var(--dsh-jing-font-ui); }
body[data-oh-my-jing][data-dsh-jing-font-code] {
  --ds-font-family-code: var(--dsh-jing-font-code);
  --dsw-font-mono: var(--dsh-jing-font-code);
}
/* Composer controls: compact rounded-square add and send/stop buttons. */
/* Conversation footer: reserve a small opaque band above the input card so the
   scrolling conversation panel can end with a visible gap above the composer. */
body[data-oh-my-jing] [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat] {
  padding-top: 16px;
  background: var(--dsw-alias-bg-base);
}
/* Soft fade at the bottom of the conversation panel so scrolled-up rows and
   cards end in a padding-like gradient instead of being cut at the border. */
body[data-oh-my-jing] [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat]::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 100%;
  height: 24px;
  pointer-events: none;
  background: linear-gradient(180deg, transparent 0%, var(--dsw-alias-bg-base) 100%);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat]::before {
  background: linear-gradient(180deg, transparent 0%, var(--dsw-alias-bg-base) 100%);
}
/* Running status attached to the composer: a left-aligned line above the input
   card (not inside the conversation panel). The host running row stays in the
   DOM for updates but is hidden while we mirror it here. */
body[data-oh-my-jing] [data-dsh-jing-composer-status] {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  max-width: var(--dsh-composer-card-max-width, 100%);
  margin: 0 auto 6px;
  padding: 0 2px;
  min-height: 28px;
  color: var(--dsh-jing-running-color, var(--dsw-alias-link, var(--dsw-alias-label-deep-diving, currentColor)));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: calc(22px + var(--dsh-content-font-delta, 0px));
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  min-width: 24px;
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background-image: linear-gradient(105deg,
    var(--dsh-jing-running-color) 0%,
    var(--dsh-jing-running-color) 38%,
    color-mix(in srgb, var(--dsh-jing-running-color) 45%, #FFFFFF) 50%,
    var(--dsh-jing-running-color) 62%,
    var(--dsh-jing-running-color) 100%);
  background-size: 260% 100%;
  background-position: 100% 50%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: dsh-jing-running-shimmer 2.2s linear infinite;
}
@keyframes dsh-jing-running-shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: -60% 50%; }
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-text {
    background-image: none;
    -webkit-background-clip: border-box;
    background-clip: border-box;
    -webkit-text-fill-color: currentColor;
    animation: none;
  }
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-wait-badge {
  margin-left: 2px;
  flex: none;
}
body[data-oh-my-jing] [data-conversation-content][data-dsh-jing-composer-running] [data-chat-running] {
  display: none !important;
}
body[data-oh-my-jing] [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat]:has([data-dsh-jing-composer-status]) {
  padding-top: 8px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [class*="_add"],
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"] {
  width: 28px;
  height: 28px;
  border-radius: 8px;
}
body[data-oh-my-jing] [data-composer-card] [class*="_triggerEffort"] {
  color: var(--dsh-jing-effort-color, var(--dsw-alias-link, var(--dsw-alias-label-secondary)));
  font-weight: 500;
}
body[data-oh-my-jing] [data-composer-card] [class*="_triggerEffort"][data-dsh-jing-effort-tier="low"] {
  --dsh-jing-effort-color: var(--dsw-alias-label-secondary);
}
body[data-oh-my-jing] [data-composer-card] [class*="_triggerEffort"][data-dsh-jing-effort-tier="medium"] {
  --dsh-jing-effort-color: color-mix(in srgb, var(--dsw-alias-link) 60%, var(--dsw-alias-label-tertiary) 40%);
}
body[data-oh-my-jing] [data-composer-card] [class*="_triggerEffort"][data-dsh-jing-effort-tier="high"] {
  --dsh-jing-effort-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
body[data-oh-my-jing] [data-composer-card] [class*="_triggerEffort"][data-dsh-jing-effort-tier="max"] {
  --dsh-jing-effort-color: var(--dsw-alias-state-warn-label);
}
/* Context occupancy percentage + ring ramp: calm green (≤40%), amber (62%),
   hot red (≥80%), interpolated in Oklch; JS sets the two custom properties. */
body[data-oh-my-jing] [data-composer-dock] [class*="_trigger"][data-dsh-jing-context-tier] {
  color: var(--dsh-jing-context-ink, var(--dsw-alias-link, var(--dsw-alias-label-secondary))) !important;
}
body[data-oh-my-jing] [data-composer-dock] [class*="_trigger"][data-dsh-jing-context-tier] svg circle[class*="_fill"] {
  stroke: var(--dsh-jing-context-graphic, var(--dsw-alias-link)) !important;
}
/* Cache-hit and tok/s values are coloured with a text-clipped two-stop
   gradient (base for the other text, ramp colour for the second segment);
   JS writes the measured gradient on the label without moving host nodes. */
body[data-oh-my-jing] [data-composer-dock] [data-composer-stat] [class*="_label"][data-dsh-jing-stat] {
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent !important;
  -webkit-text-fill-color: transparent;
}
body[data-oh-my-jing] [data-composer-dock] [data-composer-stat] [class*="_label"][data-dsh-jing-stat] [class*="_sep"] {
  -webkit-text-fill-color: currentColor;
}
/* Statistics under the conversation composer: readable values, accent icons
   and context percentage. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [data-composer-stat] [class*="_pill"] {
  color: var(--dsw-alias-label-secondary);
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [data-composer-stat] svg {
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link, currentColor));
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [data-composer-stat] [class*="_sep"] {
  color: var(--dsw-alias-label-tertiary);
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [class*="_trigger"] {
  color: var(--dsw-alias-link, var(--dsw-alias-label-secondary));
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [class*="_trigger"] svg {
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link, currentColor));
}
/* Repeated shortcut keycaps (e.g. double Esc to stop) collapse into one
   "Esc ×2" cap so the tooltip does not read as two duplicate Esc keys. */
body[data-oh-my-jing] [role="tooltip"] kbd[data-dsh-jing-keycap-dedup] {
  display: none;
}
body[data-oh-my-jing] [role="tooltip"] kbd[data-dsh-jing-keycap-repeat] {
  min-width: 0;
  padding: 0 4px;
}
body[data-oh-my-jing] [role="tooltip"] kbd[data-dsh-jing-keycap-repeat]::after {
  content: ' ×' attr(data-dsh-jing-keycap-repeat);
}

/* Composer restyle v1: applies only to cards marked by installComposerMarks. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] {
  --dsw-radius-panel: 18px;
  border-radius: 18px;
  border: 1px solid var(--dsw-alias-border-l2, transparent);
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1));
  box-shadow: var(--dsw-shadow-lv2, none);
  gap: 8px;
  padding-top: 6px;
  font-size: calc(var(--dsh-content-font-size, 14px) + 1px);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 16%, transparent), var(--dsw-shadow-lv2, none);
}
/* The no-workspace trigger draws its own dashed picker frame via ::after;
   keep our solid border out of its way (both share --dsw-radius-panel). */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer]:has([data-composer-input][aria-haspopup="menu"]),
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer]:has([data-composer-input][aria-haspopup="menu"]):focus-within {
  border-color: transparent;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"] [data-composer-input] {
  min-height: 86px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] {
  --dsh-jing-composer-gap-px: 4px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope][data-dsh-jing-composer-gap="compact"] [data-dsh-jing-composer-root="conversation"] {
  padding-bottom: 0;
  --dsh-jing-composer-gap-px: 0px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope][data-dsh-jing-composer-gap="roomy"] [data-dsh-jing-composer-root="conversation"] {
  padding-bottom: 16px;
  --dsh-jing-composer-gap-px: 16px;
}
/* Dock statistics get compact spacing in the conversation composer; when the
   card is wide enough (decided in installComposerMarks) they move onto the
   toolbar row between the tools and the model selector. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] {
  gap: 6px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] [data-composer-stat] [class*="_pill"],
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] [class*="_trigger"] {
  padding-left: 5px;
  padding-right: 5px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"][data-dsh-jing-composer-dock-inline] {
  position: relative;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"][data-dsh-jing-composer-dock-inline] > [data-composer-dock] {
  position: absolute;
  left: 50%;
  bottom: calc(var(--dsh-jing-composer-gap-px, 4px) + 3px);
  transform: translateX(calc(-50% + var(--dsh-jing-composer-dock-shift, 0px)));
  padding-top: 0;
  z-index: 1;
  pointer-events: none;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"][data-dsh-jing-composer-dock-inline] > [data-composer-dock] > * {
  pointer-events: auto;
}

/* Conversation inline layout: the input becomes its own pill, the toolbar row
   (tools and model controls) sits on the canvas underneath, and the send/stop
   button is placed inside the pill's bottom-right corner. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  padding: 0;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:focus-within {
  border-color: transparent;
  box-shadow: none;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] {
  margin: 0;
  width: 100%;
  max-width: 100%;
  min-height: 40px;
  height: auto;
  padding: 8px 48px 8px 14px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2, transparent);
  border-radius: 14px;
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1));
  box-shadow: var(--dsw-shadow-lv1, none);
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  z-index: 2;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 16%, transparent), var(--dsw-shadow-lv1, none);
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] [data-composer-input] {
  min-height: calc(24px + var(--dsh-content-font-delta, 0px));
  height: auto;
  padding: 0;
  line-height: calc(24px + var(--dsh-content-font-delta, 0px));
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] [data-composer-placeholder] {
  top: 0;
  left: 0;
  right: 0;
  height: calc(24px + var(--dsh-content-font-delta, 0px));
  line-height: calc(24px + var(--dsh-content-font-delta, 0px));
  white-space: nowrap;
}
/* Attachments sit directly above the pill: cancel the host's -6px pull so the
   card's 6px gap separates the rail from the input. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] [data-slot="conversation.input.attachments"] > [class*="_rail"] {
  margin-bottom: 0;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] {
  padding: 0 2px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"] {
  position: absolute;
  right: 10px;
  bottom: calc(var(--dsh-jing-composer-row-h, 28px) + 13px);
  margin: 0;
  z-index: 3;
}
/* Running + steering sends two primary buttons briefly; keep Stop clickable to
   the left of the second button and reserve room for both inside the pill. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]:has(~ button[class*="_primary"]) {
  right: 44px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has(button[class*="_primary"] ~ button[class*="_primary"]) > [data-input-scroll] {
  padding-right: 82px;
}
/* The activity slot is always mounted (an empty inner slot); hide it while it
   holds nothing so it does not add the toolbar gap to the model controls. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > [class*="_activity"]:not([class*="_activityExpanded"]):has(> [data-slot]:only-child:empty) {
  display: none;
}
/* No workspace picked yet: move the host's dashed picker ring onto the pill. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has([data-composer-input][aria-haspopup="menu"])::after {
  display: none !important;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has([data-composer-input][aria-haspopup="menu"]) > [data-input-scroll] {
  border-style: dashed;
  border-color: var(--dsw-alias-border-l4, var(--dsw-alias-border-l2));
  box-shadow: none;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has([data-composer-input][aria-haspopup="menu"]) > [data-input-scroll]:hover,
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has([data-composer-input][aria-haspopup="menu"]:focus-visible) > [data-input-scroll] {
  border-color: var(--dsw-alias-state-business-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 22%, transparent);
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] { transition: none; }
}
@media (pointer: coarse) {
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] {
    font-size: max(16px, calc(var(--dsh-content-font-size, 14px) + 1px));
  }
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] { transition: none; }
}

body[data-oh-my-jing][data-dsh-jing-font-prose] [data-conversation-scroll] {
  --dsw-font-markdown-base: var(--dsw-font-markdown-base-font-weight) var(--dsw-font-markdown-base-font-size) / var(--dsw-font-markdown-base-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-base-strong: var(--dsw-font-markdown-base-strong-font-weight) var(--dsw-font-markdown-base-strong-font-size) / var(--dsw-font-markdown-base-strong-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-h1: var(--dsw-font-markdown-h1-font-weight) var(--dsw-font-markdown-h1-font-size) / var(--dsw-font-markdown-h1-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-h2: var(--dsw-font-markdown-h2-font-weight) var(--dsw-font-markdown-h2-font-size) / var(--dsw-font-markdown-h2-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-h3: var(--dsw-font-markdown-h3-font-weight) var(--dsw-font-markdown-h3-font-size) / var(--dsw-font-markdown-h3-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-h4: var(--dsw-font-markdown-h4-font-weight) var(--dsw-font-markdown-h4-font-size) / var(--dsw-font-markdown-h4-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-table-head: var(--dsw-font-markdown-table-head-font-weight) var(--dsw-font-markdown-table-head-font-size) / var(--dsw-font-markdown-table-head-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-table: var(--dsw-font-markdown-table-font-weight) var(--dsw-font-markdown-table-font-size) / var(--dsw-font-markdown-table-line-height) var(--dsh-jing-font-prose);
}



/* Question-card restyle: the model question card moves to the end of the
   conversation flow, and the settled question-reply block gets matching type.
   Tokens stay on our DSH alias palette; the host keeps the card's state and
   events, we only paint and relocate its section. */
body[data-oh-my-jing][data-dsh-jing-question-card] .dsh-jing-question-flow-item {
  --dsh-jing-question-head: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 80%, transparent);
  --dsh-jing-question-divider: var(--dsw-alias-border-l1, transparent);
  --dsh-jing-question-timing: 160ms ease;
  --dsh-jing-question-field-ring: var(--dsw-alias-link, var(--dsw-alias-brand-primary, #3464a4));
  --dsh-jing-question-chip: var(--dsw-alias-bg-layer-2);
}
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-relocated] {
  display: none;
}

/* The card takes the composer card's width and lines up with it: the composer
   stands its side clearance wider than the conversation column on either side,
   so the card is centred on the column and overhangs it by the same amount.
   Every question then draws at one width, whatever its title's length. */
body[data-oh-my-jing][data-dsh-jing-question-card] .dsh-jing-question-flow-item {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin-left: 0;
  padding: 8px 0;
}

/* The question owns the grey heading band. The host's expanded header carries
   only the window controls in the common case, so it leaves the layout; a
   minimized card keeps its header because the question then lives there. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] {
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-specific-input-major);
  padding-bottom: 0;
}

body[data-oh-my-jing][data-dsh-jing-question-card]:not([data-ds-dark-theme]) [data-dsh-jing-question-surface] {
  box-shadow: none;
}

body[data-oh-my-jing][data-dsh-jing-question-card][data-ds-dark-theme] [data-dsh-jing-question-surface] {
  box-shadow: none;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px 0 16px;
  background: transparent;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > header.dsh-jing-question-titled {
  padding: 12px 12px 12px 16px;
  background: var(--dsh-jing-question-head);
  border-bottom: 1px solid var(--dsh-jing-question-divider);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] > div:first-child {
  flex-shrink: 0;
  margin: 0;
  padding: 12px 48px 12px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsh-jing-question-head);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] > div:first-child > h2,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > header > div > h2 {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size, 14px);
  font-weight: 500;
  line-height: 22px;
  /* The lines are evened out so the last one never carries a lone character;
     the edge stays ragged, since a question's paths and identifiers cannot
     break and justified lines would open wide gaps before them. */
  text-wrap: pretty;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] > div:first-child > button {
  right: 16px;
  bottom: 14px;
}

/* Options read as rows of one list: a rule between adjacent rows, with the
   radio or checkbox and both lines of copy aligned to the same left grid. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] > div:is([role="radiogroup"], [role="group"]) {
  gap: 0;
  margin: 0;
  padding: 0;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] {
  min-height: 0;
  border: 0;
  border-bottom: 1px solid var(--dsh-jing-question-divider);
  border-radius: 0;
  background: transparent;
  transition: background-color var(--dsh-jing-question-timing);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row]:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] {
  align-items: center;
  min-height: 0;
  gap: 12px;
  padding: 10px 16px;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 22px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] > :last-child {
  flex-direction: column;
  flex-wrap: nowrap;
  align-items: stretch;
  gap: 2px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] > :last-child > :first-child > :first-child {
  font-size: inherit;
  font-weight: 500;
  line-height: inherit;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] > :last-child > :last-child:not(:first-child) {
  width: 100%;
  margin: 0;
  padding: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] > :last-child > :first-child > :last-child:not(:first-child) {
  background: color-mix(in srgb, var(--dsh-jing-question-field-ring) 10%, transparent);
  color: var(--dsh-jing-question-field-ring);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[aria-expanded] {
  right: 16px;
  bottom: 12px;
}

/* Single-choice marks are radios. Their number yields to a hollow ring; the
   chosen one thickens into the selection blue, its centre staying the row's
   own surface rather than taking any ink of its own — a painted centre reads
   as a white disc wherever the row is dark. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role="radio"] > :first-child,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="radiogroup"] > [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  box-sizing: border-box;
  position: relative;
  display: grid;
  place-items: center;
  width: 20px;
  min-width: 20px;
  height: 20px;
  min-height: 20px;
  aspect-ratio: 1;
  flex: 0 0 20px;
  margin-top: 0;
  padding: 0;
  corner-shape: initial;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 50%;
  background: transparent;
  color: transparent;
  font-size: 0;
  /* The chosen mark thickens into a 5px ring, and that thickness is read as the
     border's width (behaviour/composer). The width transition re-lays out this
     20px mark on each frame, cheap at this size; a shadow ring would change
     what the measurement reads. */
  transition: border-color var(--dsh-jing-question-timing), border-width var(--dsh-jing-question-timing);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not([data-dsh-jing-question-custom-choice]) [data-option-row] > button[role="radio"][aria-checked="true"] > :first-child,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="radiogroup"] > [data-dsh-jing-question-custom-active]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  border-color: var(--dsh-jing-question-field-ring);
  border-width: 5px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role="checkbox"] > :first-child,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="group"] > [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  margin-top: 0;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role="checkbox"][aria-checked="true"] > :first-child,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="group"] > [data-dsh-jing-question-custom-active]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  color: var(--dsw-alias-bg-base);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role="checkbox"][aria-checked="true"] > :first-child::before,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="group"] > [data-dsh-jing-question-custom-active]:not([data-dsh-jing-question-custom="free"]) > :first-child::before {
  border-color: var(--dsh-jing-question-field-ring);
  background: var(--dsh-jing-question-field-ring);
}

/* The custom answer takes one of two host shapes. An option row carries its mark
   and a growing field beside it, drawn here as a continuous list. A question with
   no options instead draws its field boxed in the answer group, and that box is
   the host's whole answer: it keeps the host's own grid, outline and type, and
   question-card.ts only marks it. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  gap: 6px 12px;
  min-height: 0;
  padding: 10px 16px;
  border: 0;
  border-radius: 0;
  background: transparent;
  cursor: pointer;
  transition: background-color var(--dsh-jing-question-timing);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]):hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  grid-row: 1;
  grid-column: 1;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom] .dsh-jing-question-custom-label {
  grid-column: 2;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size, 14px);
  font-weight: 500;
  line-height: 22px;
  text-align: left;
  cursor: pointer;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > div {
  --dsh-answer-field-padding: 8px 12px;
  display: none;
  grid-row: 2;
  grid-column: 2;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 10px;
  background: var(--dsw-specific-input-major);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom-active]:not([data-dsh-jing-question-custom="free"]) > div {
  display: grid;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > div:focus-within {
  border-color: var(--dsh-jing-question-field-ring);
}

/* A question with no options asks for one typed answer, and the host's own box is
   that field: it takes the composer card's face instead of the host's — the
   same free height above a one-line floor, the same hairline that deepens under
   focus rather than taking the accent, and the room the option list would have
   given it under the heading band. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] :is([role="radiogroup"], [role="group"]) > [data-dsh-jing-question-custom="free"] {
  margin: 12px 16px;
  min-height: 36px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-specific-input-major);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] :is([role="radiogroup"], [role="group"]) > [data-dsh-jing-question-custom="free"]:focus-within {
  border-color: var(--dsw-alias-border-l2);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer {
  justify-content: flex-end;
  gap: 12px;
  margin: 0;
  padding: 8px 16px 12px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div.dsh-jing-question-pager-idle {
  display: none;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div:last-child {
  gap: 12px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div:last-child > button:not([aria-label]) {
  min-height: 36px;
  padding: 7px 14px;
  border: 0;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div:last-child > button:not([aria-label]):first-child {
  background: var(--dsh-jing-question-chip);
  color: var(--dsw-alias-label-primary);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div:last-child > button:not([aria-label]):last-child {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--dsw-alias-label-primary);
  color: var(--dsw-alias-bg-base);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] .dsh-jing-question-submit-shortcut {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
  font-size: 12px;
  line-height: 14px;
}

/* The settled reply: the bubble the host mounts for the answer the reader
   gave, with the question it answers above it. The question reads as the
   caption of the pair, the answer as the line that carries the weight. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-question-reply] dl {
  margin: 0;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-question-reply] dt {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
  font-weight: 400;
  color: var(--dsw-alias-label-caption);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-question-reply] dd {
  margin: 2px 0 0;
  font-size: 13px;
  line-height: 1.5;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-composer-seat]:has([data-question-key][data-dsh-jing-question-relocated]) [data-chain-overlay-fallback="conversation.composer"] {
  display: contents !important;
}
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] [class*="_detail"] {
  margin: 8px 16px;
}


/* Dark atmosphere: a near-black canvas with a faint palette glow from the top,
   a 1px top highlight on cards, dot-grid + palette line art on the empty hero,
   and glass composer/input surfaces with an accent focus glow. Light mode and
   theme-off keep the host look untouched. */
body[data-oh-my-jing][data-ds-dark-theme] {
  /* Opaque approximation of the frosted conversation panel over the canvas,
     used by sticky rows that must hide scrolling transcript beneath them. */
  --dsh-jing-panel-surface: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 58%, var(--dsw-alias-bg-base));
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-palette="deepseek"] {
  --dsh-jing-dark-glow-1: rgba(52, 100, 164, 0.22);
  --dsh-jing-dark-glow-2: rgba(74, 179, 214, 0.14);
  --dsh-jing-dark-glass: rgba(21, 24, 30, 0.72);
  --dsh-jing-dark-dot: rgba(244, 247, 252, 0.15);
  --dsh-jing-top-highlight: rgba(244, 247, 252, 0.12);
  --dsh-jing-code-border: rgba(74, 179, 214, 0.32);
  --dsh-jing-code-top-glow: rgba(244, 247, 252, 0.12);
  --dsh-jing-code-header-text: #8AA0C2;
  --shiki-foreground: #DCE6F5;
  --shiki-token-constant: #EBCB96;
  --shiki-token-string: #D9B06A;
  --shiki-token-string-expression: #E2BC7F;
  --shiki-token-comment: #7E90AD;
  --shiki-token-keyword: #93C7FF;
  --shiki-token-parameter: #F0A98C;
  --shiki-token-function: #7FD2EC;
  --shiki-token-punctuation: #9AA9C4;
  --shiki-token-link: #7FD0F0;
  --dsh-jing-hero-art: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22330%22%20rx%3D%22170%22%20ry%3D%2238%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22330%22%20rx%3D%22280%22%20ry%3D%2262%22%20opacity%3D%22.6%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22330%22%20rx%3D%22400%22%20ry%3D%2290%22%20opacity%3D%22.35%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22330%22%20rx%3D%22530%22%20ry%3D%22122%22%20opacity%3D%22.18%22%2F%3E%3Cpath%20d%3D%22M265%20190c30-14%2060-14%2090%200s60%2014%2090%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M770%20175c26-12%2052-12%2078%200s52%2012%2078%200%22%20opacity%3D%22.4%22%2F%3E%3Ccircle%20cx%3D%22820%22%20cy%3D%22225%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22365%22%20cy%3D%22255%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22930%22%20cy%3D%22410%22%20r%3D%222.5%22%2F%3E%3C%2Fsvg%3E");
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-palette="gemini"] {
  --dsh-jing-dark-glow-1: rgba(100, 75, 180, 0.22);
  --dsh-jing-dark-glow-2: rgba(200, 70, 212, 0.14);
  --dsh-jing-dark-glass: rgba(26, 22, 36, 0.72);
  --dsh-jing-dark-dot: rgba(244, 240, 255, 0.15);
  --dsh-jing-top-highlight: rgba(244, 240, 255, 0.12);
  --dsh-jing-code-border: rgba(200, 70, 212, 0.32);
  --dsh-jing-code-top-glow: rgba(244, 240, 255, 0.12);
  --dsh-jing-code-header-text: #9E92B8;
  --shiki-foreground: #E7E0F5;
  --shiki-token-constant: #EBC890;
  --shiki-token-string: #D9B67A;
  --shiki-token-string-expression: #E6C289;
  --shiki-token-comment: #9186A8;
  --shiki-token-keyword: #D6B4FF;
  --shiki-token-parameter: #F2A69E;
  --shiki-token-function: #E7A6EE;
  --shiki-token-punctuation: #B5AAC6;
  --shiki-token-link: #DDA6F2;
  --dsh-jing-hero-art: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22360%22%20ry%3D%22105%22%20transform%3D%22rotate%28-16%20600%20310%29%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22220%22%20ry%3D%2274%22%20transform%3D%22rotate%2824%20600%20310%29%22%20opacity%3D%22.55%22%2F%3E%3Cpath%20d%3D%22M600%20258l6%2046%2046%206-46%206-6%2046-6-46-46-6%2046-6z%22%20opacity%3D%22.55%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22250%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22900%22%20cy%3D%22360%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22760%22%20cy%3D%22180%22%20r%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M320%20330l4%2012%2012%204-12%204-4%2012-4-12-12-4%2012-4z%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M880%20250l3%209%209%203-9%203-3%209-3-9-9-3%209-3z%22%20opacity%3D%22.45%22%2F%3E%3C%2Fsvg%3E");
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-palette="kimi"] {
  --dsh-jing-dark-glow-1: rgba(122, 114, 184, 0.22);
  --dsh-jing-dark-glow-2: rgba(93, 156, 236, 0.14);
  --dsh-jing-dark-glass: rgba(24, 28, 39, 0.72);
  --dsh-jing-dark-dot: rgba(240, 244, 255, 0.15);
  --dsh-jing-top-highlight: rgba(240, 244, 255, 0.12);
  --dsh-jing-code-border: rgba(93, 156, 236, 0.32);
  --dsh-jing-code-top-glow: rgba(240, 244, 255, 0.12);
  --dsh-jing-code-header-text: #8D9BB8;
  --shiki-foreground: #DFE7F5;
  --shiki-token-constant: #E8CE9A;
  --shiki-token-string: #D9BF8A;
  --shiki-token-string-expression: #E4CD9A;
  --shiki-token-comment: #8090AC;
  --shiki-token-keyword: #A8B9FF;
  --shiki-token-parameter: #F0AD91;
  --shiki-token-function: #9BC8F5;
  --shiki-token-punctuation: #A6B0C8;
  --shiki-token-link: #8DC4F2;
  --dsh-jing-hero-art: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M795%20150a95%2095%200%201%200%2070%20155%20112%20112%200%201%201-70-155z%22%2F%3E%3Cpath%20d%3D%22M160%20300c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M160%20326c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.42%22%2F%3E%3Cpath%20d%3D%22M160%20352c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.34%22%2F%3E%3Cpath%20d%3D%22M160%20378c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.26%22%2F%3E%3Cpath%20d%3D%22M160%20404c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.18%22%2F%3E%3Ccircle%20cx%3D%22500%22%20cy%3D%22352%22%20r%3D%2214%22%2F%3E%3Cpath%20d%3D%22M514%20352V292%22%2F%3E%3Cpath%20d%3D%22M514%20292c20%206%2034%2016%2040%2030%22%2F%3E%3Ccircle%20cx%3D%22810%22%20cy%3D%22378%22%20r%3D%2211%22%2F%3E%3Cpath%20d%3D%22M821%20378v-48%22%2F%3E%3Cpath%20d%3D%22M821%20330c16%209%2026%2022%2030%2038%22%2F%3E%3C%2Fsvg%3E");
}
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"] {
  isolation: isolate;
  background-image:
    radial-gradient(42% 36% at 34% 16%, color-mix(in srgb, var(--dsw-alias-link) 16%, transparent) 0%, transparent 70%),
    radial-gradient(46% 38% at 68% 10%, var(--dsh-jing-dark-glow-1) 0%, transparent 72%),
    radial-gradient(32% 28% at 88% 2%, var(--dsh-jing-dark-glow-2) 0%, transparent 65%);
  background-repeat: no-repeat;
}
/* The frosted conversation panel: lower opacity + stronger blur so the palette
   aurora and faint dot grid behind it actually read as glass. */
body[data-oh-my-jing][data-ds-dark-theme] .dsh-jing-flow-panel {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #1e2028) 58%, transparent);
  background-image: none;
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  backdrop-filter: blur(24px) saturate(160%);
  border-color: color-mix(in srgb, var(--dsw-alias-border-l2) 72%, var(--dsw-alias-link) 18%);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-question-card] [data-dsh-jing-question-surface] {
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"]::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-image: radial-gradient(var(--dsh-jing-dark-dot) 1.2px, transparent 1.2px);
  background-size: 20px 20px;
  -webkit-mask-image: radial-gradient(ellipse 78% 58% at 50% 34%, #000 10%, transparent 76%);
  mask-image: radial-gradient(ellipse 78% 58% at 50% 34%, #000 10%, transparent 76%);
}
/* Conversation top header glass: a faint palette wash sits behind the header
   strip and the header itself is tinted frosted glass with a top highlight and
   tinted bottom hairline. */
body[data-oh-my-jing][data-ds-dark-theme] [data-phase]:has(> [data-slot="conversation.header"]) {
  background-image:
    radial-gradient(220px 60% at 0% 46%, color-mix(in srgb, var(--dsw-alias-link) 9%, transparent) 0%, transparent 72%),
    radial-gradient(170px 46% at 0% 30%, color-mix(in srgb, var(--dsh-jing-dark-glow-1) 50%, transparent) 0%, transparent 72%);
  background-repeat: no-repeat;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-phase] [data-slot="conversation.header"] header[data-window-drag] {
  position: relative;
  z-index: 6;
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 56%, transparent);
  background-image: linear-gradient(180deg,
    color-mix(in srgb, var(--dsw-alias-link) 3%, transparent) 0%,
    color-mix(in srgb, var(--dsw-alias-link) 2%, transparent) 100%);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  backdrop-filter: blur(20px) saturate(150%);
  border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 72%, var(--dsw-alias-link) 18%);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-phase] [data-slot="conversation.header"] header[data-window-drag]::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 24px;
  pointer-events: none;
  background: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-base) 82%, transparent) 0%, transparent 100%);
  -webkit-backdrop-filter: blur(12px) saturate(140%);
  backdrop-filter: blur(12px) saturate(140%);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
}
/* Left sidebar dark glass: the outer column carries a faint palette aurora and
   dot field, and the sidebar root sits over it as frosted glass with a top
   highlight and a subtle right-edge stroke. */
body[data-oh-my-jing][data-ds-dark-theme] div:has(> [data-slot="sidebar"]) {
  background-color: var(--dsw-alias-bg-base);
  background-image: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-slot="sidebar"] > div {
  background-color: color-mix(in srgb, var(--dsw-specific-sidebar-fill) 56%, transparent);
  background-image: none;
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  backdrop-filter: blur(18px) saturate(140%);
  box-shadow: inset -1px 0 0 0 color-mix(in srgb, var(--dsw-alias-border-l2) 80%, transparent);
}
/* Active conversation: anchor the fading dot grid at the bottom of the pure
   black main canvas (outside/below the glass conversation panel). */
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"]:not([data-content-phase="hero"])::before {
  -webkit-mask-image: radial-gradient(ellipse 80% 42% at 50% 68%, #000 12%, transparent 78%);
  mask-image: radial-gradient(ellipse 80% 42% at 50% 68%, #000 12%, transparent 78%);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"][data-content-phase="hero"]::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-color: var(--dsw-alias-link);
  opacity: 0.28;
  -webkit-mask-image: var(--dsh-jing-hero-art);
  mask-image: var(--dsh-jing-hero-art);
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center 36%;
  mask-position: center 36%;
  -webkit-mask-size: min(880px, 82%) auto;
  mask-size: min(880px, 82%) auto;
}
/* Glass composer card (scope off / hero) + accent focus glow. */
body[data-oh-my-jing][data-ds-dark-theme] [data-composer-card]:not([data-dsh-jing-composer="conversation"]) {
  position: relative;
  background: var(--dsh-jing-dark-glass);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  backdrop-filter: blur(20px) saturate(150%);
  box-shadow: none;
  transition: border-color 160ms ease;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-composer-card]:not([data-dsh-jing-composer="conversation"]):focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-composer-card]:not([data-dsh-jing-composer="conversation"])::before,
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]::before,
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]::before {
  content: "";
  position: absolute;
  left: 16%;
  right: 16%;
  top: 0;
  height: 1px;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--dsh-jing-secondary-accent) 85%, #FFFFFF 15%), transparent);
  transition: opacity 160ms ease;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-composer-card]:not([data-dsh-jing-composer="conversation"]):focus-within::before,
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]:focus-within::before,
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within::before {
  opacity: 1;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"] {
  position: relative;
  background: var(--dsh-jing-dark-glass);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  backdrop-filter: blur(20px) saturate(150%);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] {
  background: var(--dsh-jing-dark-glass);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  backdrop-filter: blur(20px) saturate(150%);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
/* Dark code blocks: palette-tinted terminal modules (scheme A) with a lighter
   header band, hairline divider, tinted 1px frame + top highlight + soft shadow
   and a pastel-on-dark Shiki palette (warm gold reserved for strings/constants). */
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content] [data-code-wrap],
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] {
  --dsl-code-block-border-radius: 8px;
  box-sizing: border-box;
  border: 1px solid var(--dsh-jing-code-border);
  border-radius: 8px;
  background: var(--dsw-alias-markdown-code-block);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] > [class*="_bannerWrap"] {
  background-color: var(--dsw-alias-markdown-code-block-banner);
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] [data-code-block-banner] {
  background: var(--dsw-alias-markdown-code-block-banner);
  border-bottom: 1px solid var(--dsh-jing-code-border);
  color: var(--dsh-jing-code-header-text);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] [data-code-block-banner] [class*="_language"],
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] [data-code-block-banner] [class*="_action"] {
  color: var(--dsh-jing-code-header-text);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] pre,
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] pre code,
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] [class*="_plain"] {
  color: var(--shiki-foreground);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] pre {
  padding: 12px 22px 18px;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-menu-material="translucent"] > div[aria-hidden="true"]:first-child {
  box-shadow: inset 0 1px 0 0 var(--dsh-jing-top-highlight);
}
/* With a translucent glass panel, the sticky running row and expanded-thinking
   header cannot use an opaque flat fill (it no longer matches the panel).
   Keep them transparent and blur what scrolls underneath so they take the
   panel's own colour; unsupported browsers fall back to the panel surface. */
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin],
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
  background: transparent;
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  backdrop-filter: blur(18px) saturate(150%);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin],
  body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
    background: var(--dsh-jing-panel-surface, var(--dsh-jing-flow-bg, var(--dsw-alias-bg-base)));
  }
}
/* Light atmosphere: tinted canvas + pastel wash, etched micro-dot grid,
   white porcelain/frosted acrylic cards, tinted diffused shadows and subtle
   white inset highlights. Uses the same palette hues in a light key. */
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-palette="deepseek"] {
  --dsh-jing-light-wash-1: rgba(74, 179, 214, 0.17);
  --dsh-jing-light-wash-2: rgba(52, 100, 164, 0.10);
  --dsh-jing-light-dot: rgba(27, 39, 75, 0.10);
  --dsh-jing-light-border: rgba(27, 39, 75, 0.08);
  --dsh-jing-light-highlight: rgba(255, 255, 255, 0.90);
  --dsh-jing-light-glass: rgba(255, 255, 255, 0.76);
  --dsh-jing-light-panel: rgba(255, 255, 255, 0.78);
  --dsh-jing-light-sidebar: rgba(196, 221, 243, 0.62);
  --dsh-jing-light-shadow: 0 1px 2px rgba(27, 39, 75, 0.04), 0 8px 24px -6px rgba(27, 39, 75, 0.08);
  --dsh-jing-light-shadow-card: 0 1px 2px rgba(27, 39, 75, 0.04), 0 12px 32px -8px rgba(27, 39, 75, 0.10);
  --dsh-jing-light-composer-shadow: 0 1px 2px rgba(27, 39, 75, 0.04), 0 10px 28px -8px rgba(27, 39, 75, 0.12);
  --dsh-jing-light-panel-solid: color-mix(in srgb, #FFFFFF 78%, var(--dsh-jing-flow-bg));  --dsh-jing-light-art: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M600%20360C560%20300%20500%20250%20420%20230C410%20300%20450%20370%20520%20420C550%20440%20580%20460%20600%20520%22%2F%3E%3Cpath%20d%3D%22M600%20360C640%20300%20700%20250%20780%20230C790%20300%20750%20370%20680%20420C650%20440%20620%20460%20600%20520%22%2F%3E%3Cpath%20d%3D%22M480%20480c30-14%2060-14%2090%200s60%2014%2090%200%2060-14%2090%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M250%20120c34-16%2068-16%20102%200s68%2016%20102%200%22%20opacity%3D%22.4%22%2F%3E%3Cpath%20d%3D%22M700%2090c26-12%2052-12%2078%200s52%2012%2078%200%22%20opacity%3D%22.35%22%2F%3E%3Ccircle%20cx%3D%22880%22%20cy%3D%22180%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22220%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22840%22%20cy%3D%22420%22%20r%3D%222.5%22%2F%3E%3C%2Fsvg%3E");  --dsh-jing-light-art-color: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%233464A4%22%20stroke-opacity%3D%220.14%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M600%20360C560%20300%20500%20250%20420%20230C410%20300%20450%20370%20520%20420C550%20440%20580%20460%20600%20520%22%2F%3E%3Cpath%20d%3D%22M600%20360C640%20300%20700%20250%20780%20230C790%20300%20750%20370%20680%20420C650%20440%20620%20460%20600%20520%22%2F%3E%3Cpath%20d%3D%22M480%20480c30-14%2060-14%2090%200s60%2014%2090%200%2060-14%2090%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M250%20120c34-16%2068-16%20102%200s68%2016%20102%200%22%20opacity%3D%22.4%22%2F%3E%3Cpath%20d%3D%22M700%2090c26-12%2052-12%2078%200s52%2012%2078%200%22%20opacity%3D%22.35%22%2F%3E%3Ccircle%20cx%3D%22880%22%20cy%3D%22180%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22220%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22840%22%20cy%3D%22420%22%20r%3D%222.5%22%2F%3E%3C%2Fsvg%3E");
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-palette="gemini"] {
  --dsh-jing-light-wash-1: rgba(200, 70, 212, 0.12);
  --dsh-jing-light-wash-2: rgba(100, 75, 180, 0.10);
  --dsh-jing-light-dot: rgba(17, 11, 34, 0.10);
  --dsh-jing-light-border: rgba(17, 11, 34, 0.08);
  --dsh-jing-light-highlight: rgba(255, 255, 255, 0.90);
  --dsh-jing-light-glass: rgba(255, 255, 255, 0.76);
  --dsh-jing-light-panel: rgba(255, 255, 255, 0.78);
  --dsh-jing-light-sidebar: rgba(223, 207, 246, 0.62);
  --dsh-jing-light-shadow: 0 1px 2px rgba(17, 11, 34, 0.04), 0 8px 24px -6px rgba(17, 11, 34, 0.08);
  --dsh-jing-light-shadow-card: 0 1px 2px rgba(17, 11, 34, 0.04), 0 12px 32px -8px rgba(17, 11, 34, 0.10);
  --dsh-jing-light-composer-shadow: 0 1px 2px rgba(17, 11, 34, 0.04), 0 10px 28px -8px rgba(17, 11, 34, 0.12);
  --dsh-jing-light-panel-solid: color-mix(in srgb, #FFFFFF 78%, var(--dsh-jing-flow-bg));  --dsh-jing-light-art: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22360%22%20ry%3D%22105%22%20transform%3D%22rotate%28-16%20600%20310%29%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22220%22%20ry%3D%2274%22%20transform%3D%22rotate%2824%20600%20310%29%22%20opacity%3D%22.55%22%2F%3E%3Cpath%20d%3D%22M600%20258l6%2046%2046%206-46%206-6%2046-6-46-46-6%2046-6z%22%20opacity%3D%22.55%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22250%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22900%22%20cy%3D%22360%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22760%22%20cy%3D%22180%22%20r%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M320%20330l4%2012%2012%204-12%204-4%2012-4-12-12-4%2012-4z%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M880%20250l3%209%209%203-9%203-3%209-3-9-9-3%209-3z%22%20opacity%3D%22.45%22%2F%3E%3C%2Fsvg%3E");  --dsh-jing-light-art-color: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23644BB4%22%20stroke-opacity%3D%220.14%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22360%22%20ry%3D%22105%22%20transform%3D%22rotate%28-16%20600%20310%29%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22220%22%20ry%3D%2274%22%20transform%3D%22rotate%2824%20600%20310%29%22%20opacity%3D%22.55%22%2F%3E%3Cpath%20d%3D%22M600%20258l6%2046%2046%206-46%206-6%2046-6-46-46-6%2046-6z%22%20opacity%3D%22.55%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22250%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22900%22%20cy%3D%22360%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22760%22%20cy%3D%22180%22%20r%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M320%20330l4%2012%2012%204-12%204-4%2012-4-12-12-4%2012-4z%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M880%20250l3%209%209%203-9%203-3%209-3-9-9-3%209-3z%22%20opacity%3D%22.45%22%2F%3E%3C%2Fsvg%3E");
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-palette="kimi"] {
  --dsh-jing-light-wash-1: rgba(93, 156, 236, 0.14);
  --dsh-jing-light-wash-2: rgba(122, 114, 184, 0.10);
  --dsh-jing-light-dot: rgba(18, 20, 41, 0.10);
  --dsh-jing-light-border: rgba(18, 20, 41, 0.08);
  --dsh-jing-light-highlight: rgba(255, 255, 255, 0.90);
  --dsh-jing-light-glass: rgba(255, 255, 255, 0.76);
  --dsh-jing-light-panel: rgba(255, 255, 255, 0.78);
  --dsh-jing-light-sidebar: rgba(204, 218, 246, 0.62);
  --dsh-jing-light-shadow: 0 1px 2px rgba(18, 20, 41, 0.04), 0 8px 24px -6px rgba(18, 20, 41, 0.08);
  --dsh-jing-light-shadow-card: 0 1px 2px rgba(18, 20, 41, 0.04), 0 12px 32px -8px rgba(18, 20, 41, 0.10);
  --dsh-jing-light-composer-shadow: 0 1px 2px rgba(18, 20, 41, 0.04), 0 10px 28px -8px rgba(18, 20, 41, 0.12);
  --dsh-jing-light-panel-solid: color-mix(in srgb, #FFFFFF 78%, var(--dsh-jing-flow-bg));  --dsh-jing-light-art: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M795%20150a95%2095%200%201%200%2070%20155%20112%20112%200%201%201-70-155z%22%2F%3E%3Cpath%20d%3D%22M160%20300c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M160%20326c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.42%22%2F%3E%3Cpath%20d%3D%22M160%20352c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.34%22%2F%3E%3Cpath%20d%3D%22M160%20378c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.26%22%2F%3E%3Cpath%20d%3D%22M160%20404c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.18%22%2F%3E%3Ccircle%20cx%3D%22500%22%20cy%3D%22352%22%20r%3D%2214%22%2F%3E%3Cpath%20d%3D%22M514%20352V292%22%2F%3E%3Cpath%20d%3D%22M514%20292c20%206%2034%2016%2040%2030%22%2F%3E%3Ccircle%20cx%3D%22810%22%20cy%3D%22378%22%20r%3D%2211%22%2F%3E%3Cpath%20d%3D%22M821%20378v-48%22%2F%3E%3Cpath%20d%3D%22M821%20330c16%209%2026%2022%2030%2038%22%2F%3E%3C%2Fsvg%3E");  --dsh-jing-light-art-color: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23746CAF%22%20stroke-opacity%3D%220.14%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M795%20150a95%2095%200%201%200%2070%20155%20112%20112%200%201%201-70-155z%22%2F%3E%3Cpath%20d%3D%22M160%20300c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M160%20326c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.42%22%2F%3E%3Cpath%20d%3D%22M160%20352c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.34%22%2F%3E%3Cpath%20d%3D%22M160%20378c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.26%22%2F%3E%3Cpath%20d%3D%22M160%20404c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.18%22%2F%3E%3Ccircle%20cx%3D%22500%22%20cy%3D%22352%22%20r%3D%2214%22%2F%3E%3Cpath%20d%3D%22M514%20352V292%22%2F%3E%3Cpath%20d%3D%22M514%20292c20%206%2034%2016%2040%2030%22%2F%3E%3Ccircle%20cx%3D%22810%22%20cy%3D%22378%22%20r%3D%2211%22%2F%3E%3Cpath%20d%3D%22M821%20378v-48%22%2F%3E%3Cpath%20d%3D%22M821%20330c16%209%2026%2022%2030%2038%22%2F%3E%3C%2Fsvg%3E");
}
/* Soft pastel wash at the top of the conversation root. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-phase]:has(> [data-slot="conversation.header"]) {
  background-color: var(--dsw-alias-bg-base);
  background-image: linear-gradient(180deg,
    color-mix(in srgb, var(--dsw-alias-link) 10%, transparent) 0%,
    color-mix(in srgb, var(--dsw-alias-link) 6%, transparent) 50%,
    color-mix(in srgb, var(--dsw-alias-link) 10%, transparent) 100%);
  background-repeat: no-repeat;
}
/* Etched micro-dot grid behind the hero and active main canvas. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"] {
  isolation: isolate;
  background-image:
    radial-gradient(60% 48% at 50% 0%, var(--dsh-jing-light-wash-1) 0%, transparent 74%),
    radial-gradient(42% 38% at 88% 8%, var(--dsh-jing-light-wash-2) 0%, transparent 72%),
    radial-gradient(58% 54% at 94% 82%, var(--dsh-jing-light-wash-1) 0%, transparent 80%),
    radial-gradient(52% 50% at 4% 94%, var(--dsh-jing-light-wash-2) 0%, transparent 80%);
  background-repeat: no-repeat;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"]::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-image: radial-gradient(var(--dsh-jing-light-dot) 1px, transparent 1px);
  background-size: 20px 20px;
  -webkit-mask-image: radial-gradient(ellipse 72% 54% at 50% 32%, #000 10%, transparent 76%);
  mask-image: radial-gradient(ellipse 72% 54% at 50% 32%, #000 10%, transparent 76%);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"]::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-color: var(--dsw-alias-link);
  opacity: 0.24;
  -webkit-mask-image: var(--dsh-jing-light-art);
  mask-image: var(--dsh-jing-light-art);
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: right 28px bottom 148px;
  mask-position: right 28px bottom 148px;
  -webkit-mask-size: 340px auto;
  mask-size: 340px auto;
}
/* White porcelain conversation panel with tinted diffused shadow. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) .dsh-jing-flow-panel {
  background-color: rgba(255, 255, 255, 0.48);
  background-image: none;
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border-color: var(--dsh-jing-light-border);
  box-shadow: none;
}
/* Light composer seat shares the tinted canvas bottom so the footer band does
   not read as a flat grey rectangle against the palette-washed canvas. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat] {
  background: transparent;
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat]::before {
  background: none;
}
/* Frosted light acrylic header. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-phase] [data-slot="conversation.header"] header[data-window-drag] {
  position: relative;
  z-index: 6;
  background-color: rgba(255, 255, 255, 0.54);
  background-image: linear-gradient(180deg,
    color-mix(in srgb, var(--dsw-alias-link) 3%, transparent) 0%,
    color-mix(in srgb, var(--dsw-alias-link) 2%, transparent) 100%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border-bottom: 1px solid var(--dsh-jing-light-border);
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-phase] [data-slot="conversation.header"] header[data-window-drag]::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 24px;
  pointer-events: none;
  background: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-base) 82%, transparent) 0%, transparent 100%);
  -webkit-backdrop-filter: blur(12px) saturate(140%);
  backdrop-filter: blur(12px) saturate(140%);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
}
/* Sidebar: pastel wash + dots at the bottom under a frosted tinted glass root. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) div:has(> [data-slot="sidebar"]) {
  background-color: var(--dsw-alias-bg-base);
  background-image: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-slot="sidebar"] > div {
  position: relative;
  background-color: var(--dsh-jing-light-sidebar);
  background-image: none;
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  box-shadow: inset -1px 0 0 0 var(--dsh-jing-light-border);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-slot="sidebar"] > div::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-color: var(--dsw-alias-link);
  opacity: 0.22;
  -webkit-mask-image: var(--dsh-jing-light-art);
  mask-image: var(--dsh-jing-light-art);
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: right -34px bottom 18px;
  mask-position: right -34px bottom 18px;
  -webkit-mask-size: 300px auto;
  mask-size: 300px auto;
}
/* Light frosted composer surfaces (hero card, scope-off card and inline pill). */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-composer-card]:not([data-dsh-jing-composer="conversation"]) {
  position: relative;
  background: var(--dsh-jing-light-glass);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  border-color: var(--dsh-jing-light-border);
  box-shadow: none;
  transition: border-color 160ms ease;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-composer-card]:not([data-dsh-jing-composer="conversation"]):focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-composer-card]:not([data-dsh-jing-composer="conversation"])::before,
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]::before,
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]::before {
  content: "";
  position: absolute;
  left: 16%;
  right: 16%;
  top: 0;
  height: 1px;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(90deg, transparent, var(--dsh-jing-secondary-accent), transparent);
  transition: opacity 160ms ease;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-composer-card]:not([data-dsh-jing-composer="conversation"]):focus-within::before,
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]:focus-within::before,
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within::before {
  opacity: 1;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"] {
  position: relative;
  background: var(--dsh-jing-light-glass);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  border-color: var(--dsh-jing-light-border);
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] {
  background: var(--dsh-jing-light-glass);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  border-color: var(--dsh-jing-light-border);
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
/* Question surface: white porcelain with a tinted shadow in light mode. */
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-question-card] [data-dsh-jing-question-surface] {
  background-color: var(--dsh-jing-light-glass);
  border-color: var(--dsh-jing-light-border);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  box-shadow: none;
}
/* Sticky rows over the light frosted panel stay transparent + blurred. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
  background: transparent;
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin],
  body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
    background: var(--dsh-jing-light-panel-solid, var(--dsh-jing-flow-bg));
  }
}
/* Light translucent menus get a white inset top highlight. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-menu-material="translucent"] > div[aria-hidden="true"]:first-child {
  box-shadow: inset 0 1px 0 0 var(--dsh-jing-light-highlight);
}
/* Hybrid light code blocks: the UI stays bright, but fenced code blocks become
   dark palette-tinted terminal modules (with pastel dark syntax colours) so
   code reads as a clear visual anchor; thinking compact markdown inherits the
   same module (with explicit colour restoration because compact markdown
   otherwise forces color: inherit !important). */
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-palette="deepseek"] [data-code-wrap] {
  --dsw-alias-markdown-code-block: #0D111D;
  --dsw-alias-markdown-code-block-banner: #132130;
  --dsh-jing-code-border: rgba(74, 179, 214, 0.32);
  --dsh-jing-code-top-glow: rgba(244, 247, 252, 0.12);
  --dsh-jing-code-header-text: #8AA0C2;
  --shiki-foreground: #DCE6F5;
  --shiki-token-constant: #EBCB96;
  --shiki-token-string: #D9B06A;
  --shiki-token-string-expression: #E2BC7F;
  --shiki-token-comment: #7E90AD;
  --shiki-token-keyword: #93C7FF;
  --shiki-token-parameter: #F0A98C;
  --shiki-token-function: #7FD2EC;
  --shiki-token-punctuation: #9AA9C4;
  --shiki-token-link: #7FD0F0;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-palette="gemini"] [data-code-wrap] {
  --dsw-alias-markdown-code-block: #0D0915;
  --dsw-alias-markdown-code-block-banner: #1D0C21;
  --dsh-jing-code-border: rgba(200, 70, 212, 0.32);
  --dsh-jing-code-top-glow: rgba(244, 240, 255, 0.12);
  --dsh-jing-code-header-text: #9E92B8;
  --shiki-foreground: #E7E0F5;
  --shiki-token-constant: #EBC890;
  --shiki-token-string: #D9B67A;
  --shiki-token-string-expression: #E6C289;
  --shiki-token-comment: #9186A8;
  --shiki-token-keyword: #D6B4FF;
  --shiki-token-parameter: #F2A69E;
  --shiki-token-function: #E7A6EE;
  --shiki-token-punctuation: #B5AAC6;
  --shiki-token-link: #DDA6F2;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-palette="kimi"] [data-code-wrap] {
  --dsw-alias-markdown-code-block: #0E0F1F;
  --dsw-alias-markdown-code-block-banner: #18192D;
  --dsh-jing-code-border: rgba(93, 156, 236, 0.32);
  --dsh-jing-code-top-glow: rgba(240, 244, 255, 0.12);
  --dsh-jing-code-header-text: #8D9BB8;
  --shiki-foreground: #DFE7F5;
  --shiki-token-constant: #E8CE9A;
  --shiki-token-string: #D9BF8A;
  --shiki-token-string-expression: #E4CD9A;
  --shiki-token-comment: #8090AC;
  --shiki-token-keyword: #A8B9FF;
  --shiki-token-parameter: #F0AD91;
  --shiki-token-function: #9BC8F5;
  --shiki-token-punctuation: #A6B0C8;
  --shiki-token-link: #8DC4F2;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content] [data-code-wrap],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] {
  --dsl-code-block-border-radius: 8px;
  box-sizing: border-box;
  border: 1px solid var(--dsh-jing-code-border);
  border-radius: 8px;
  background: var(--dsw-alias-markdown-code-block);
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] > [class*="_bannerWrap"] {
  background-color: var(--dsw-alias-markdown-code-block-banner);
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] [data-code-block-banner] {
  background: var(--dsw-alias-markdown-code-block-banner);
  border-bottom: 1px solid var(--dsh-jing-code-border);
  color: var(--dsh-jing-code-header-text);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] [data-code-block-banner] [class*="_language"],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] [data-code-block-banner] [class*="_action"] {
  color: var(--dsh-jing-code-header-text);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] pre,
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] pre code,
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] [class*="_plain"] {
  color: var(--shiki-foreground);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] pre {
  padding: 12px 22px 18px;
}
/* Thinking compact markdown forces color: inherit !important on code spans;
   restore the dark-module foreground and token colours so thinking code stays
   legible instead of inheriting the muted thinking ink. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre,
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre code,
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span {
  color: var(--shiki-foreground) !important;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-constant"] { color: var(--shiki-token-constant) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-string-expression"] { color: var(--shiki-token-string-expression) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-string"] { color: var(--shiki-token-string) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-comment"] { color: var(--shiki-token-comment) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-keyword"] { color: var(--shiki-token-keyword) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-parameter"] { color: var(--shiki-token-parameter) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-function"] { color: var(--shiki-token-function) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-punctuation"] { color: var(--shiki-token-punctuation) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-link"] { color: var(--shiki-token-link) !important; }
/* Thinking non-code text: host compact markdown uses the tertiary ink; lift
   it to a deeper primary/secondary mix for comfortable reading against the
   frosted panel (code blocks/chips keep their own colours above). */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-markdown-variant="compact"] {
  color: color-mix(in srgb, var(--dsw-alias-label-primary) 72%, var(--dsw-alias-label-secondary) 28%);
}
body[data-oh-my-jing] [data-variant="think"][data-expanded] [class*="_thinkBody"] {
  border-left: 2px solid color-mix(in srgb, var(--dsh-jing-secondary-accent, var(--dsw-alias-link)) 72%, transparent);
  padding-left: calc(20px + var(--dsh-content-font-delta, 0px));
}
/* Thinking inline code: high-contrast light chip + primary ink instead of
   muted thinking ink on the darker shared inline-code fill. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] :not(pre) > code {
  color: var(--dsw-alias-label-primary);
  background-color: color-mix(in srgb, var(--dsh-jing-secondary-accent, var(--dsw-alias-link)) 9%, #FFFFFF);
  border-color: color-mix(in srgb, var(--dsh-jing-secondary-accent, var(--dsw-alias-link)) 26%, transparent);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.7);
}

/* Flat user message bubble: palette-tinted 1px border, zero shadow, cut
   bottom-right corner with a localized warm-gold L accent; inline code chip. */
body[data-oh-my-jing] {
  --dsh-jing-bubble-bg: #e1ecf9;
  --dsh-jing-bubble-border: #bdd4ee;
  --dsh-jing-bubble-text: #121726;
  --dsh-jing-bubble-code-bg: rgba(27, 39, 75, 0.08);
  --dsh-jing-bubble-accent: #D0A150;
}
body[data-oh-my-jing][data-ds-dark-theme] {
  --dsh-jing-bubble-bg: #131e36;
  --dsh-jing-bubble-border: #284575;
  --dsh-jing-bubble-text: #b6becc;
  --dsh-jing-bubble-code-bg: #0b1222;
  --dsh-jing-bubble-accent: #D0A150;
}
body[data-oh-my-jing][data-dsh-jing-palette="gemini"] {
  --dsh-jing-bubble-bg: #eae3fa;
  --dsh-jing-bubble-border: #d0c2f0;
  --dsh-jing-bubble-text: #110b22;
  --dsh-jing-bubble-code-bg: rgba(30, 20, 56, 0.08);
  --dsh-jing-bubble-accent: #ECA938;
}
body[data-oh-my-jing][data-dsh-jing-palette="gemini"][data-ds-dark-theme] {
  --dsh-jing-bubble-bg: #1b1333;
  --dsh-jing-bubble-border: #3f2e73;
  --dsh-jing-bubble-text: #c1bbd2;
  --dsh-jing-bubble-code-bg: #100a20;
  --dsh-jing-bubble-accent: #ECA938;
}
body[data-oh-my-jing][data-dsh-jing-palette="kimi"] {
  --dsh-jing-bubble-bg: #e4e8fa;
  --dsh-jing-bubble-border: #c5cce8;
  --dsh-jing-bubble-text: #121429;
  --dsh-jing-bubble-code-bg: rgba(31, 36, 77, 0.08);
  --dsh-jing-bubble-accent: #D9BE7A;
}
body[data-oh-my-jing][data-dsh-jing-palette="kimi"][data-ds-dark-theme] {
  --dsh-jing-bubble-bg: #161b38;
  --dsh-jing-bubble-border: #3a3f73;
  --dsh-jing-bubble-text: #bbc2d2;
  --dsh-jing-bubble-code-bg: #0d1024;
  --dsh-jing-bubble-accent: #D9BE7A;
}
body[data-oh-my-jing] div:has(> [data-message-bubble]) {
  max-width: 78%;
}
body[data-oh-my-jing] [data-message-bubble] {
  position: relative;
  max-width: 100%;
  margin-left: auto;
  padding: 10px 14px;
  background-color: var(--dsh-jing-bubble-bg);
  color: var(--dsh-jing-bubble-text);
  border: 1px solid var(--dsh-jing-bubble-border);
  border-radius: 10px 10px 2px 10px;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.6;
  box-shadow: none;
}
body[data-oh-my-jing] [data-message-bubble]::after {
  content: "";
  position: absolute;
  left: -1px;
  top: -1px;
  right: auto;
  bottom: auto;
  width: 12px;
  height: 12px;
  box-sizing: border-box;
  pointer-events: none;
  border-left: 2px solid var(--dsh-jing-bubble-accent);
  border-top: 2px solid var(--dsh-jing-bubble-accent);
  border-top-left-radius: 10px;
}
body[data-oh-my-jing] [data-message-bubble] code {
  padding: 1px 5px;
  border-radius: 4px;
  background-color: var(--dsh-jing-bubble-code-bg) !important;
  font-size: 0.9em;
  box-shadow: none;
}
body[data-oh-my-jing] [data-message-bubble] pre code {
  padding: 0;
  border-radius: 0;
  background: transparent !important;
  font-size: inherit;
  box-shadow: none;
}
/* Flat window top rim (1.5-2px linear light strip across the whole shell). */
body[data-oh-my-jing]::before {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 100;
  pointer-events: none;
  background: linear-gradient(90deg,
    transparent 0%,
    color-mix(in srgb, var(--dsw-alias-link) 65%, transparent) 25%,
    color-mix(in srgb, var(--dsw-alias-link) 45%, #FFFFFF 55%) 50%,
    color-mix(in srgb, var(--dsw-alias-link) 65%, transparent) 75%,
    transparent 100%);
}
/* Localized active marker: 2px vertical accent bar on the active session/nav item. */
body[data-oh-my-jing] [data-slot="sidebar"] [data-row-key^="session:"][aria-selected="true"],
body[data-oh-my-jing] [data-slot="sidebar"] [aria-current="page"] {
  position: relative;
}
body[data-oh-my-jing] [data-slot="sidebar"] [data-row-key^="session:"][aria-selected="true"]::before,
body[data-oh-my-jing] [data-slot="sidebar"] [aria-current="page"]::before {
  content: "";
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 2px;
  border-radius: 2px;
  pointer-events: none;
  background-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
/* Active conversation view tab (对话 / 轨迹): palette secondary accent for
   both label and 2px underline instead of the host business/link blue. */
body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] [class*="_tabActive"] {
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] [class*="_tabActive"]::after {
  background: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] [class*="_viewsMoreActive"] {
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
/* Mobile basics: tighten panel/content side padding, keep composer footer off
   the bottom edge with breathing room, condense the stats dock on narrow
   screens, align the running status row with the input card, and give the
   message action row room at 320px. */
@media (max-width: 560px) {
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) {
    width: calc(100% + 32px);
    max-width: none;
    margin-left: -16px;
    margin-right: -16px;
    padding: 12px 14px 20px;
  }
  body[data-oh-my-jing] [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat] {
    padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  }
  body[data-oh-my-jing] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] {
    margin-top: 8px;
  }
  body[data-oh-my-jing] [data-composer-dock] [data-composer-stat="activity"] {
    display: none;
  }
  body[data-oh-my-jing] [data-dsh-jing-composer-status] {
    width: calc(100% - 32px);
    max-width: calc(100% - 32px);
    margin-left: auto;
    margin-right: auto;
  }
  /* Let the extended panel paint below a short transcript down to the running
     row (host scroll content clips overflow-y by default). */
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-following-tail] {
    overflow-y: visible;
  }
  /* Touch targets: 32px controls on phones (desktop stays 28px). */
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [class*="_add"],
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"] {
    width: 32px;
    height: 32px;
    border-radius: 9px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [class*="_row"] button[class*="_trigger"] {
    height: 32px;
    min-height: 32px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] {
    padding-right: 52px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]:has(~ button[class*="_primary"]) {
    right: 48px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has(button[class*="_primary"] ~ button[class*="_primary"]) > [data-input-scroll] {
    padding-right: 88px;
  }
  /* Active chat's line art would sit behind the (nearly full-width) glass
     panel on phones; hide it there while keeping the hero and sidebar art. */
  body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"]:not([data-content-phase="hero"])::after {
    opacity: 0;
  }
  /* Compact conversation process entries (thinking / running commands /
     context rows): shorter rows and tighter gaps inside process groups. */
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-turn-process] {
    height: calc(28px + var(--dsh-content-font-delta, 0px));
    padding-bottom: 4px;
    font-size: 13px;
    line-height: 20px;
    min-height: 0;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] > [data-chat-flow-kind="turn-process"] {
    margin-top: 8px !important;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-step-process],
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [class*="_root"]:has(> * > button[data-process-activity]) {
    margin-top: 8px !important;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-process-activity] {
    padding-bottom: 4px;
    font-size: 13px;
    line-height: 20px;
    min-height: 0;
    height: 24px;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-step-process-body] [data-chat-flow-key] {
    margin-top: 2px !important;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-step-process-body] [data-disclosure-row] {
    height: calc(20px + var(--dsh-content-font-delta, 0px));
    min-height: 0;
    line-height: 20px;
    font-size: 13px;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-variant="think"]:not([data-expanded]) {
    height: calc(20px + var(--dsh-content-font-delta, 0px));
    min-height: 0;
    line-height: 20px;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-variant="think"] [class*="_thinkBody"] {
    padding: 2px 0 2px calc(14px + var(--dsh-content-font-delta, 0px));
  }
  body[data-oh-my-jing] [data-variant="think"] [data-markdown-variant="compact"] :is(p, ul, ol, blockquote) {
    margin-top: 2px;
    margin-bottom: 2px;
  }
}
/* Short landscape phones: compact header/column/composer so the transcript
   keeps a useful viewport; drop the stats dock and bottom seat padding. */
@media (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) {
    padding: 8px 20px 14px;
  }
  body[data-oh-my-jing] [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat] {
    padding-top: 8px;
    padding-bottom: 8px;
  }
  body[data-oh-my-jing] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] {
    display: none;
  }
  body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] {
    min-height: 0;
    padding-top: 4px;
    padding-bottom: 4px;
  }
  body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] {
    margin-top: 4px;
  }
}

`
    const SETTINGS_STYLE = `/* Settings page: rendered in Settings and on the Plugins detail page. */
.dsh-jing-settings { display: flex; flex-direction: column; gap: 20px; width: 100%; min-width: 0; padding: 8px 0; box-sizing: border-box; color: var(--dsw-alias-label-primary); font-family: var(--dsw-font-family); }
.dsh-jing-settings-head { display: flex; flex-direction: column; gap: 4px; }
.dsh-jing-settings-title { margin: 0; font-size: 18px; line-height: 28px; font-weight: 500; }
.dsh-jing-settings-desc { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-settings-banner { padding: 10px 12px; border-radius: 10px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-warn-label); background: color-mix(in srgb, var(--dsw-alias-state-warn-label) 14%, transparent); }
.dsh-jing-settings-group { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dsh-jing-settings-group-title { margin: 0; font-size: 13px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-jing-settings-card { min-width: 0; padding: 0 16px; border: 0.5px solid var(--dsw-alias-settings-card-stroke); border-radius: var(--dsw-radius-xl); background: var(--dsw-alias-settings-card-fill); }
.dsh-jing-settings-card-top,
.dsh-jing-settings-row { display: flex; align-items: center; gap: 16px; padding: 14px 0; min-width: 0; }
.dsh-jing-settings-card-top { border-bottom: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-settings-row + .dsh-jing-settings-row { border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-settings-row-sub .dsh-jing-settings-row-text { padding-left: 14px; }
.dsh-jing-settings-row-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dsh-jing-settings-row-title { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-jing-settings-row-desc { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-settings-row-control { flex: none; display: flex; align-items: center; }
.dsh-jing-settings-row[data-disabled] .dsh-jing-settings-row-text,
.dsh-jing-settings-row[data-disabled] .dsh-jing-settings-row-control { opacity: 0.45; }
.dsh-jing-settings-foot { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.dsh-jing-settings-palettes { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; }
.dsh-jing-settings-palette-desc { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-palette-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
.dsh-jing-palette { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 13px; line-height: 20px; text-align: left; cursor: pointer; transition: background-color 140ms ease, border-color 140ms ease; }
.dsh-jing-palette:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-jing-palette[data-active] { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary); }
.dsh-jing-palette:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
.dsh-jing-palette-swatches { display: flex; gap: 4px; }
.dsh-jing-palette-swatch { width: 16px; height: 16px; border-radius: 50%; border: 0.5px solid var(--dsw-alias-border-l3); box-sizing: border-box; }
.dsh-jing-palette-name { font-weight: 500; }
.dsh-jing-switch { position: relative; flex: none; width: 38px; height: 22px; padding: 0; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); cursor: pointer; transition: background-color 160ms ease, border-color 160ms ease; }
.dsh-jing-switch[data-checked] { background: var(--dsw-alias-link, #3464a4); border-color: transparent; }
.dsh-jing-switch-thumb { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-bg-base, #fff); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2); transition: transform 160ms cubic-bezier(0.22, 0.61, 0.36, 1); }
.dsh-jing-switch[data-checked] .dsh-jing-switch-thumb { transform: translateX(16px); }
.dsh-jing-switch:disabled, .dsh-jing-segment-option:disabled { cursor: default; }
.dsh-jing-switch:disabled { opacity: 0.45; }
.dsh-jing-switch:focus-visible, .dsh-jing-segment-option:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary, #0e7490)); outline-offset: 2px; }
.dsh-jing-segment { display: inline-flex; flex-wrap: wrap; justify-content: flex-end; gap: 2px; padding: 2px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); border: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-segment-option { padding: 3px 10px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 12px; line-height: 18px; cursor: pointer; white-space: nowrap; }
.dsh-jing-segment-option[data-active] { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08); }
.dsh-jing-segment-option:disabled { opacity: 0.55; }
.dsh-jing-palette:disabled { opacity: 0.45; cursor: default; }
.dsh-jing-palette:disabled:hover { background: var(--dsw-alias-bg-layer-1); }
.dsh-jing-settings-card-top[data-disabled] .dsh-jing-settings-row-text,
.dsh-jing-settings-card-top[data-disabled] .dsh-jing-settings-row-control { opacity: 0.45; }
.dsh-jing-font-input { width: 220px; max-width: 46vw; height: 30px; padding: 4px 10px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; line-height: 18px; }
.dsh-jing-font-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dsh-jing-font-input:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary)); outline-offset: 1px; border-color: var(--dsw-alias-border-selected); }
.dsh-jing-font-input:disabled { opacity: 0.45; }
.dsh-jing-font-preview { display: flex; flex-direction: column; gap: 4px; padding: 2px 0 14px; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-font-preview-prose { font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }
.dsh-jing-font-preview-code { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
`

    const SETTINGS_NS = 'oh-my-jing'
    const SETTINGS_TEXT = {
      zh: {
        nav: 'Oh My Jing',
        title: '主题设置',
        desc: '主题的配色与聊天区动效设置，改动即时生效。',
        motionGroup: '聊天区动效',
        motionGroupDesc: '滚动、折叠、文字淡入与发送气泡的动效。',
        chatAnimations: '启用聊天区动效',
        chatAnimationsDesc: '关闭后聊天区保持宿主默认的静态表现。',
        reasoningTitle: '思考内容显示',
        reasoningDesc: '运行中思考文字的展示方式。',
        reasoningStepped: '两行步进',
        reasoningContinuous: '逐字跟随',
        reasoningCollapsed: '保持折叠',
        chatRevealTitle: '新文字淡入',
        chatRevealDesc: '流式回答里新到的字先淡后实。',
        chatSendTitle: '消息气泡动画',
        chatSendDesc: '发送后用户消息气泡是否播放入场动画。',
        messageEnterTitle: '入场方式',
        messageEnterDesc: '发送气泡的入场方式。',
        messageEnterFlight: '从输入框飞上来',
        messageEnterGrow: '在原地长出来',
        readingGroup: '阅读与滚动',
        processRowsTitle: '过程行布局',
        processRowsDesc: '展开的过程组（思考 / 工具行）用宿主平铺列表，还是收进带分隔线的单列卡片。',
        processRowsFlat: '平铺',
        processRowsColumn: '单列',
        runningColorTitle: '运行状态颜色',
        runningColorDesc: '运行行的动态图标与文字共用一种颜色，默认为主题的发送按钮色。',
        runningColorBrand: '发送按钮色',
        runningColorLink: '链接色',
        runningColorWarm: '暖金色',
        runningColorSecondary: '次文字',
        questionCardTitle: '重绘提问卡片',
        questionCardDesc: '把模型提问卡片重绘为卡片样式并移到对话末尾；已回答的提问块同步重绘。',
        answerAnchorTitle: '回答首行定位',
        answerAnchorDesc: '回答开始生成时把首行对齐到对话区顶部；滚动后自动释放。',
        foot: '设置保存在此浏览器，改动即时生效。',
        peerBanner: '检测到 dsh-chat-ux 已启用：聊天区动效由它接管，下面的动效开关暂不生效。',
        themeGroup: '主题外观',
        applyTheme: '应用主题',
        applyThemeDesc: '关闭后不应用配色、皮肤与聊天增强，恢复 DSH 默认外观。',
        paletteGroup: '配色方案',
        paletteGroupDesc: '主题的整体配色，切换即时生效。',
        fontGroup: '字体',
        fontGroupDesc: '正文、界面与代码的字体选择；自定义字体名用逗号分隔，优先于字体方案。',
        fontSchemeTitle: '字体风格',
        fontSchemeDesc: '正文与标题的字体方案；界面和代码保持各自字体栈，可用下方自定义覆盖。',
        fontSchemeHost: '跟随 DSH',
        fontSchemeSerif: '衬线正文',
        fontSchemeKai: '楷体正文',
        fontProseTitle: '正文字体',
        fontProseDesc: '回答与思考正文优先使用的字体，留空跟随字体风格。',
        fontUiTitle: '界面字体',
        fontUiDesc: '菜单、侧栏、输入框等界面文字优先使用的字体，留空跟随 DSH。',
        fontCodeTitle: '代码字体',
        fontCodeDesc: '代码块与行内代码优先使用的字体，留空跟随 DSH。',
        fontInputPlaceholder: '如：LXGW WenKai, Georgia',
        fontPreviewProse: '深海寻鲸 · The quick brown fox 0123',
        fontPreviewCode: 'const jing = 42; // 代码字体预览',
        composerGroup: '输入框',
        composerGroupDesc: '重绘输入框外观与底部间距；不改动输入、粘贴与草稿内容。',
        composerScopeTitle: '重绘范围',
        composerScopeDesc: '选择在首页、对话页还是两处应用输入框重绘。',
        composerScopeOff: '关闭',
        composerScopeHero: '仅首页',
        composerScopeConversation: '仅对话',
        composerScopeAll: '全部',
        composerBottomGapTitle: '底部间距',
        composerBottomGapDesc: '对话页输入框与窗口底部之间的留白。',
        composerGapCompact: '紧凑',
        composerGapTheme: '默认',
        composerGapRoomy: '宽松',
        paletteDeepseek: '深海蓝',
        paletteGemini: '星界紫',
        paletteKimi: '夜曲蓝',
      },
      en: {
        nav: 'Oh My Jing',
        title: 'Theme settings',
        desc: 'Colour scheme and chat-area animation preferences for the whale theme. Changes apply immediately.',
        motionGroup: 'Chat-area animation',
        motionGroupDesc: 'Scrolling, folding, text fade and message entrance motion.',
        chatAnimations: 'Enable chat-area animations',
        chatAnimationsDesc: 'When off, the chat area keeps the host’s default static behaviour.',
        reasoningTitle: 'Reasoning display',
        reasoningDesc: 'How running reasoning text is shown.',
        reasoningStepped: 'Two-line steps',
        reasoningContinuous: 'As it arrives',
        reasoningCollapsed: 'Keep collapsed',
        chatRevealTitle: 'New-text fade',
        chatRevealDesc: 'New characters in a streaming reply fade in.',
        chatSendTitle: 'Message bubble animation',
        chatSendDesc: 'Whether a sent user message plays an entrance animation.',
        messageEnterTitle: 'Entrance',
        messageEnterDesc: 'How the sent bubble enters.',
        messageEnterFlight: 'Flies up from the composer',
        messageEnterGrow: 'Grows into place',
        readingGroup: 'Reading & scrolling',
        processRowsTitle: 'Process row layout',
        processRowsDesc: 'Expanded process groups (thinking / tool rows) use the host flat list or a framed single-column card with dividers.',
        processRowsFlat: 'Flat',
        processRowsColumn: 'Column',
        runningColorTitle: 'Running status colour',
        runningColorDesc: 'Animated icon and text of the running line share one colour, defaulting to the theme’s send-button colour.',
        runningColorBrand: 'Send button',
        runningColorLink: 'Link',
        runningColorWarm: 'Warm gold',
        runningColorSecondary: 'Secondary',
        questionCardTitle: 'Question card restyle',
        questionCardDesc: 'Restyle model question cards and place them at the end of the conversation; answered question blocks are restyled too.',
        answerAnchorTitle: "Anchor at the answer's first line",
        answerAnchorDesc: 'Align the first line of the answer to the top of the conversation when generation begins; scrolling releases it.',
        foot: 'Saved in this browser. Changes apply immediately.',
        peerBanner: 'dsh-chat-ux is enabled: it takes over the chat-area animation, so the motion switches below have no effect.',
        themeGroup: 'Theme',
        applyTheme: 'Apply theme',
        applyThemeDesc: 'When off, no palette, skin or chat enhancements are applied; DSH’s default appearance returns.',
        paletteGroup: 'Colour scheme',
        paletteGroupDesc: 'Overall colour scheme of the theme; switching applies immediately.',
        fontGroup: 'Fonts',
        fontGroupDesc: 'Fonts for prose, interface and code; comma-separated family names take priority over the font scheme.',
        fontSchemeTitle: 'Font scheme',
        fontSchemeDesc: 'Font scheme for prose and headings; interface and code keep their own stacks unless overridden below.',
        fontSchemeHost: 'Follow DSH',
        fontSchemeSerif: 'Serif prose',
        fontSchemeKai: 'Kaiti prose',
        fontProseTitle: 'Prose font',
        fontProseDesc: 'Families preferred for answers and reasoning prose; empty follows the font scheme.',
        fontUiTitle: 'Interface font',
        fontUiDesc: 'Families preferred for menus, sidebar and inputs; empty follows DSH.',
        fontCodeTitle: 'Code font',
        fontCodeDesc: 'Families preferred for code blocks and inline code; empty follows DSH.',
        fontInputPlaceholder: 'e.g. LXGW WenKai, Georgia',
        fontPreviewProse: 'Deep Sapphire · The quick brown fox 0123',
        fontPreviewCode: 'const jing = 42; // code font preview',
        composerGroup: 'Composer',
        composerGroupDesc: 'Restyle the composer card and its bottom gap; typing, paste and drafts are untouched.',
        composerScopeTitle: 'Restyle scope',
        composerScopeDesc: 'Apply the composer restyle on the home screen, in conversations, or both.',
        composerScopeOff: 'Off',
        composerScopeHero: 'Home only',
        composerScopeConversation: 'Conversation only',
        composerScopeAll: 'All',
        composerBottomGapTitle: 'Bottom gap',
        composerBottomGapDesc: 'Space between the conversation composer and the bottom edge.',
        composerGapCompact: 'Compact',
        composerGapTheme: 'Default',
        composerGapRoomy: 'Roomy',
        paletteDeepseek: 'Deep Sapphire',
        paletteGemini: 'Celestial Violet',
        paletteKimi: 'Nocturne Blue',
      },
    }

    function makeSettingsSection() {
      const PALETTE_LABEL_KEYS = { deepseek: 'paletteDeepseek', gemini: 'paletteGemini', kimi: 'paletteKimi' }
      const PaletteOption = ({ palette, active, onPick, t, disabled }) => h('button', {
        type: 'button',
        className: 'dsh-jing-palette',
        'data-active': active === true ? '' : undefined,
        'aria-pressed': active === true,
        'data-palette': palette,
        disabled: disabled === true,
        onClick: () => { if (disabled !== true) onPick(palette) },
      },
        h('span', { className: 'dsh-jing-palette-swatches', 'aria-hidden': 'true' },
          PALETTES[palette].swatch.map((color) => h('span', {
            key: color,
            className: 'dsh-jing-palette-swatch',
            style: { background: color },
          }))),
        h('span', { className: 'dsh-jing-palette-name' }, t(PALETTE_LABEL_KEYS[palette])))

      const Row = ({ title, desc, sub, disabled, control }) => h('div', {
        className: 'dsh-jing-settings-row' + (sub === true ? ' dsh-jing-settings-row-sub' : ''),
        'data-disabled': disabled === true ? '' : undefined,
      },
        h('div', { className: 'dsh-jing-settings-row-text' },
          h('div', { className: 'dsh-jing-settings-row-title' }, title),
          desc ? h('div', { className: 'dsh-jing-settings-row-desc' }, desc) : null),
        h('div', { className: 'dsh-jing-settings-row-control' }, control))

      const FontInput = ({ role, value, label, placeholder, disabled, onCommit }) => {
        const [draft, setDraft] = React.useState(value)
        React.useEffect(() => { setDraft(value) }, [value])
        const commit = () => {
          // Write the normalized list back so filtered/duplicate entries are
          // visible in the field instead of silently disappearing.
          const canonical = parseFontStackText(draft).join(', ')
          if (canonical !== draft) setDraft(canonical)
          if (canonical !== value) onCommit(canonical)
        }
        return h('input', {
          type: 'text',
          className: 'dsh-jing-font-input',
          'data-font-role': role,
          'aria-label': label,
          value: draft,
          placeholder,
          disabled: disabled === true,
          spellCheck: false,
          autoComplete: 'off',
          onChange: (event) => setDraft(event.target.value),
          onBlur: commit,
          onKeyDown: (event) => {
            if (event.nativeEvent && (event.nativeEvent.isComposing || event.keyCode === 229)) return
            if (event.key === 'Enter') {
              event.preventDefault()
              event.currentTarget.blur()
            }
          },
        })
      }

      const Switch = ({ checked, onChange, label, disabled }) => h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': checked === true,
        'aria-label': label,
        className: 'dsh-jing-switch',
        'data-checked': checked === true ? '' : undefined,
        disabled: disabled === true,
        onClick: () => onChange(checked !== true),
      }, h('span', { className: 'dsh-jing-switch-thumb', 'aria-hidden': 'true' }))

      const Segment = ({ value, options, onChange, label, disabled }) => h('div', {
        className: 'dsh-jing-segment',
        role: 'group',
        'aria-label': label,
      }, options.map((option) => h('button', {
        key: option.value,
        type: 'button',
        className: 'dsh-jing-segment-option',
        'data-active': option.value === value ? '' : undefined,
        'aria-pressed': option.value === value,
        disabled: disabled === true,
        onClick: () => onChange(option.value),
      }, option.label)))

      return function SettingsSection(props) {
        const fallbackT = (key) => SETTINGS_TEXT.zh[key] ?? key
        const t = props !== null && typeof props.t === 'function' ? props.t : fallbackT
        const [prefs, setPrefs] = React.useState(() => getPrefs())
        const [peer] = React.useState(() => hasChatUxPeer())
        React.useEffect(() => subscribePrefs((next) => setPrefs(next)), [])
        const themeOff = prefs.themeEnabled === false
        const motionOff = peer || themeOff || !prefs.chatAnimations
        const enterOff = motionOff || !prefs.chatSend
        return h('div', { className: 'dsh-jing-settings' },
          h('div', { className: 'dsh-jing-settings-head' },
            h('h2', { className: 'dsh-jing-settings-title' }, t('title')),
            h('p', { className: 'dsh-jing-settings-desc' }, t('desc'))),
          peer ? h('div', { className: 'dsh-jing-settings-banner', role: 'status' }, t('peerBanner')) : null,
          h('section', { className: 'dsh-jing-settings-group' },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('themeGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('applyTheme'),
                desc: t('applyThemeDesc'),
                control: h(Switch, {
                  checked: prefs.themeEnabled !== false,
                  label: t('applyTheme'),
                  onChange: (on) => writePrefs({ themeEnabled: on }),
                }),
              }))),
          h('section', { className: 'dsh-jing-settings-group' },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('paletteGroup')),
            h('div', { className: 'dsh-jing-settings-card dsh-jing-settings-palettes' },
              h('p', { className: 'dsh-jing-settings-palette-desc' }, t('paletteGroupDesc')),
              h('div', { className: 'dsh-jing-palette-options', role: 'group', 'aria-label': t('paletteGroup') },
                PALETTE_IDS.map((palette) => h(PaletteOption, {
                  key: palette,
                  palette,
                  active: prefs.palette === palette,
                  t,
                  disabled: themeOff,
                  onPick: (value) => writePrefs({ palette: value }),
                }))))),
          h('section', { className: 'dsh-jing-settings-group' },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('fontGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('fontSchemeTitle'),
                desc: t('fontSchemeDesc'),
                disabled: themeOff,
                control: h(Segment, {
                  value: prefs.fontScheme,
                  label: t('fontSchemeTitle'),
                  disabled: themeOff,
                  options: [
                    { value: 'host', label: t('fontSchemeHost') },
                    { value: 'serif', label: t('fontSchemeSerif') },
                    { value: 'kai', label: t('fontSchemeKai') },
                  ],
                  onChange: (value) => writePrefs({ fontScheme: value }),
                }),
              }),
              h(Row, {
                title: t('fontProseTitle'),
                desc: t('fontProseDesc'),
                disabled: themeOff,
                control: h(FontInput, {
                  role: 'prose',
                  value: prefs.fontProse,
                  label: t('fontProseTitle'),
                  placeholder: t('fontInputPlaceholder'),
                  disabled: themeOff,
                  onCommit: (value) => writePrefs({ fontProse: value }),
                }),
              }),
              h(Row, {
                title: t('fontUiTitle'),
                desc: t('fontUiDesc'),
                disabled: themeOff,
                control: h(FontInput, {
                  role: 'ui',
                  value: prefs.fontUi,
                  label: t('fontUiTitle'),
                  placeholder: t('fontInputPlaceholder'),
                  disabled: themeOff,
                  onCommit: (value) => writePrefs({ fontUi: value }),
                }),
              }),
              h(Row, {
                title: t('fontCodeTitle'),
                desc: t('fontCodeDesc'),
                disabled: themeOff,
                control: h(FontInput, {
                  role: 'code',
                  value: prefs.fontCode,
                  label: t('fontCodeTitle'),
                  placeholder: t('fontInputPlaceholder'),
                  disabled: themeOff,
                  onCommit: (value) => writePrefs({ fontCode: value }),
                }),
              }),
              h('div', { className: 'dsh-jing-font-preview', 'aria-hidden': 'true' },
                h('div', { className: 'dsh-jing-font-preview-prose', style: { fontFamily: 'var(--dsh-jing-font-prose, var(--dsw-font-family))' } }, t('fontPreviewProse')),
                h('div', { className: 'dsh-jing-font-preview-code', style: { fontFamily: 'var(--ds-font-family-code)' } }, t('fontPreviewCode'))))),
          h('section', { className: 'dsh-jing-settings-group' },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('composerGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('composerScopeTitle'),
                desc: t('composerScopeDesc'),
                disabled: themeOff,
                control: h(Segment, {
                  value: prefs.composerScope,
                  label: t('composerScopeTitle'),
                  disabled: themeOff,
                  options: [
                    { value: 'off', label: t('composerScopeOff') },
                    { value: 'hero', label: t('composerScopeHero') },
                    { value: 'conversation', label: t('composerScopeConversation') },
                    { value: 'all', label: t('composerScopeAll') },
                  ],
                  onChange: (value) => writePrefs({ composerScope: value }),
                }),
              }),
              h(Row, {
                title: t('composerBottomGapTitle'),
                desc: t('composerBottomGapDesc'),
                disabled: themeOff || prefs.composerScope === 'off' || prefs.composerScope === 'hero',
                control: h(Segment, {
                  value: prefs.composerBottomGap,
                  label: t('composerBottomGapTitle'),
                  disabled: themeOff || prefs.composerScope === 'off' || prefs.composerScope === 'hero',
                  options: [
                    { value: 'compact', label: t('composerGapCompact') },
                    { value: 'theme', label: t('composerGapTheme') },
                    { value: 'roomy', label: t('composerGapRoomy') },
                  ],
                  onChange: (value) => writePrefs({ composerBottomGap: value }),
                }),
              }),
              h(Row, {
                title: t('runningColorTitle'),
                desc: t('runningColorDesc'),
                disabled: themeOff,
                control: h(Segment, {
                  value: prefs.runningColor,
                  label: t('runningColorTitle'),
                  disabled: themeOff,
                  options: [
                    { value: 'brand', label: t('runningColorBrand') },
                    { value: 'link', label: t('runningColorLink') },
                    { value: 'warm', label: t('runningColorWarm') },
                    { value: 'secondary', label: t('runningColorSecondary') },
                  ],
                  onChange: (value) => writePrefs({ runningColor: value }),
                }),
              }))),
          h('section', { className: 'dsh-jing-settings-group' },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('motionGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h('div', { className: 'dsh-jing-settings-card-top', 'data-disabled': peer || themeOff ? '' : undefined },
                h('div', { className: 'dsh-jing-settings-row-text' },
                  h('div', { className: 'dsh-jing-settings-row-title' }, t('chatAnimations')),
                  h('div', { className: 'dsh-jing-settings-row-desc' }, t('chatAnimationsDesc'))),
                h(Switch, {
                  checked: prefs.chatAnimations,
                  label: t('chatAnimations'),
                  disabled: peer || themeOff,
                  onChange: (on) => writePrefs({ chatAnimations: on }),
                })),
              h(Row, {
                title: t('reasoningTitle'),
                desc: t('reasoningDesc'),
                disabled: motionOff,
                control: h(Segment, {
                  value: prefs.reasoningDisplay,
                  label: t('reasoningTitle'),
                  disabled: motionOff,
                  options: [
                    { value: 'stepped', label: t('reasoningStepped') },
                    { value: 'continuous', label: t('reasoningContinuous') },
                    { value: 'collapsed', label: t('reasoningCollapsed') },
                  ],
                  onChange: (value) => writePrefs({ reasoningDisplay: value }),
                }),
              }),
              h(Row, {
                title: t('chatRevealTitle'),
                desc: t('chatRevealDesc'),
                disabled: motionOff,
                control: h(Switch, {
                  checked: prefs.chatReveal !== 'off',
                  label: t('chatRevealTitle'),
                  disabled: motionOff,
                  onChange: (on) => writePrefs({ chatReveal: on ? 'on' : 'off' }),
                }),
              }),
              h(Row, {
                title: t('chatSendTitle'),
                desc: t('chatSendDesc'),
                disabled: motionOff,
                control: h(Switch, {
                  checked: prefs.chatSend,
                  label: t('chatSendTitle'),
                  disabled: motionOff,
                  onChange: (on) => writePrefs({ chatSend: on }),
                }),
              }),
              h(Row, {
                title: t('messageEnterTitle'),
                desc: t('messageEnterDesc'),
                sub: true,
                disabled: enterOff,
                control: h(Segment, {
                  value: prefs.messageEnter,
                  label: t('messageEnterTitle'),
                  disabled: enterOff,
                  options: [
                    { value: 'flight', label: t('messageEnterFlight') },
                    { value: 'grow', label: t('messageEnterGrow') },
                  ],
                  onChange: (value) => writePrefs({ messageEnter: value }),
                }),
              })),
          ),
          h('section', { className: 'dsh-jing-settings-group' },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('readingGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('processRowsTitle'),
                desc: t('processRowsDesc'),
                disabled: themeOff,
                control: h(Segment, {
                  value: prefs.processRows,
                  label: t('processRowsTitle'),
                  disabled: themeOff,
                  options: [
                    { value: 'flat', label: t('processRowsFlat') },
                    { value: 'column', label: t('processRowsColumn') },
                  ],
                  onChange: (value) => writePrefs({ processRows: value }),
                }),
              }),
              h(Row, {
                title: t('questionCardTitle'),
                desc: t('questionCardDesc'),
                disabled: themeOff,
                control: h(Switch, {
                  checked: prefs.questionCard !== false,
                  label: t('questionCardTitle'),
                  disabled: themeOff,
                  onChange: (on) => writePrefs({ questionCard: on }),
                }),
              }),
              h(Row, {
                title: t('answerAnchorTitle'),
                desc: t('answerAnchorDesc'),
                disabled: peer || themeOff,
                control: h(Switch, {
                  checked: prefs.answerAnchor,
                  label: t('answerAnchorTitle'),
                  disabled: peer || themeOff,
                  onChange: (on) => writePrefs({ answerAnchor: on }),
                }),
              }))),
          h('p', { className: 'dsh-jing-settings-foot' }, t('foot')))
      }
    }

    const SettingsSection = makeSettingsSection()

    function installReasoningStream(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs.reasoningDisplay !== 'stepped') return () => {}

      const THINK_ROW = '[data-variant="think"]'
      const TEXT = '[data-markdown-variant]'
      const WINDOW = 'data-dsh-jing-reason-window'
      const TEXT_ATTR = 'data-dsh-jing-reason-text'
      const CAPPED = 'data-dsh-jing-reason-capped'
      const HEIGHT_PROP = '--dsh-jing-reason-window-height'
      const STEP_LINES = 2
      const CAP_PX = 280
      const HOLD_MS = 840
      const STEP_MS = 500

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const windows = new Map()
      let queued = false
      let frame = 0

      const textOf = (row) => {
        const text = row.querySelector(TEXT)
        return text !== null && text.offsetHeight > 0 ? text : null
      }

      const windowOf = (row, text) => {
        let node = text.parentElement
        while (node !== null && node !== row) {
          if (getComputedStyle(node).display !== 'contents') return node
          node = node.parentElement
        }
        return null
      }

      const lineHeightOf = (text) => {
        const value = Number.parseFloat(getComputedStyle(text).lineHeight)
        return Number.isFinite(value) && value > 0 ? value : 20
      }

      const clearWindow = (row) => {
        const state = windows.get(row)
        if (state === undefined) return
        clearTimeout(state.timer)
        windows.delete(row)
        state.window.removeAttribute(WINDOW)
        state.window.removeAttribute(CAPPED)
        state.window.style.removeProperty(HEIGHT_PROP)
        state.text.removeAttribute(TEXT_ATTR)
        state.text.style.removeProperty('transform')
        state.text.style.removeProperty('transition-duration')
      }

      const measureOf = (state) => {
        if (state.lineHeight <= 0) state.lineHeight = lineHeightOf(state.text)
        const stepPx = Math.max(1, Math.round(state.lineHeight * STEP_LINES))
        const textHeight = state.text.offsetHeight
        const height = Math.min(textHeight, CAP_PX)
        return { height, capped: height >= CAP_PX, reachable: Math.max(0, textHeight - height), stepPx }
      }

      const writeHeight = (state, measure) => {
        const value = measure.capped ? `${Math.max(0, measure.height)}px` : ''
        if (state.window.style.getPropertyValue(HEIGHT_PROP) !== value) {
          if (value === '') state.window.style.removeProperty(HEIGHT_PROP)
          else state.window.style.setProperty(HEIGHT_PROP, value)
        }
        if (measure.capped !== state.window.hasAttribute(CAPPED)) {
          state.window.toggleAttribute(CAPPED, measure.capped)
        }
      }

      const writeOffset = (state, offset) => {
        if (offset === state.offset) return
        state.offset = offset
        if (offset === 0) state.text.style.removeProperty('transform')
        else state.text.style.transform = `translateY(${-offset}px)`
      }

      /** Update the window height; when advance is true also catch the text up whole steps toward the newest line. */
      const settle = (state, advance) => {
        const measure = measureOf(state)
        writeHeight(state, measure)
        if (!measure.capped) {
          writeOffset(state, 0)
          return
        }
        let target = state.offset
        if (advance) {
          const steps = Math.max(1, Math.floor((measure.reachable - state.offset) / measure.stepPx))
          target = Math.min(state.offset + steps * measure.stepPx, measure.reachable)
        } else {
          target = Math.min(state.offset, measure.reachable)
        }
        const distance = target - state.offset
        if (distance > 0) {
          const pace = Math.round(distance * STEP_MS / Math.max(1, measure.stepPx))
          state.text.style.transitionDuration = `${Math.min(HOLD_MS, Math.max(STEP_MS, pace))}ms`
        }
        writeOffset(state, target)
      }

      const scheduleTick = (row, state) => {
        if (state.timer !== 0 || windows.get(row) !== state || document.hidden) return
        state.timer = setTimeout(() => {
          state.timer = 0
          if (windows.get(row) !== state) return
          const expanded = row.hasAttribute('data-expanded')
          const active = row.getAttribute('data-state') === 'running'
            && expanded
            && !reduceMotion.matches
          if (!active) {
            if (state.active) {
              state.active = false
              state.holdUntil = performance.now() + 600
            }
            // Hold the window until the auto-fold's collapse lands (busy) or the grace runs out.
            if (row.isConnected && expanded && (foldIsBusy() || performance.now() < state.holdUntil)) {
              scheduleTick(row, state)
            } else {
              clearWindow(row)
            }
            return
          }
          state.active = true
          state.holdUntil = 0
          settle(state, true)
          scheduleTick(row, state)
        }, HOLD_MS)
      }

      const reconcile = () => {
        queued = false
        frame = 0
        for (const row of document.querySelectorAll(THINK_ROW)) {
          const expanded = row.hasAttribute('data-expanded')
          const active = row.getAttribute('data-state') === 'running'
            && expanded
            && !reduceMotion.matches
          if (!active) {
            const state = windows.get(row)
            if (state === undefined) continue
            if (state.active) {
              state.active = false
              state.holdUntil = performance.now() + 600
            }
            // A fold is rolling (or about to): keep the capped window until the fold lands.
            const holding = expanded && (foldIsBusy() || performance.now() < state.holdUntil)
            if (!holding) {
              clearWindow(row)
              continue
            }
            settle(state, false)
            scheduleTick(row, state)
            continue
          }
          const existing = windows.get(row)
          if (existing !== undefined) {
            existing.active = true
            existing.holdUntil = 0
          }
          const text = textOf(row)
          if (text === null) {
            clearWindow(row)
            continue
          }
          const win = windowOf(row, text)
          if (win === null) {
            clearWindow(row)
            continue
          }
          let state = windows.get(row)
          if (state !== undefined && (state.text !== text || state.window !== win)) {
            clearWindow(row)
            state = undefined
          }
          if (state === undefined) {
            state = { window: win, text, timer: 0, offset: 0, lineHeight: 0, active: true, holdUntil: 0 }
            windows.set(row, state)
            win.setAttribute(WINDOW, '')
            text.setAttribute(TEXT_ATTR, '')
            settle(state, true)
            scheduleTick(row, state)
          } else {
            settle(state, false)
          }
        }
        for (const [row] of [...windows]) {
          if (!row.isConnected) clearWindow(row)
        }
      }

      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }

      const onVisibility = () => {
        for (const [row, state] of windows) {
          if (document.hidden) {
            if (state.timer !== 0) {
              clearTimeout(state.timer)
              state.timer = 0
            }
          } else {
            scheduleTick(row, state)
          }
        }
      }

      const onReduceChange = () => {
        if (reduceMotion.matches) {
          for (const row of [...windows.keys()]) clearWindow(row)
        }
        queue()
      }

      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-state', 'data-expanded'],
      })
      document.addEventListener('visibilitychange', onVisibility)
      reduceMotion.addEventListener('change', onReduceChange)
      reconcile()

      return () => {
        observer.disconnect()
        document.removeEventListener('visibilitychange', onVisibility)
        reduceMotion.removeEventListener('change', onReduceChange)
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const row of [...windows.keys()]) clearWindow(row)
      }
    }

    /**
     * Fold height glide for thinking rows: opening rolls the body down from 0;
     * closing is intercepted on the host control, rolled up, then replayed so
     * React still performs the real unmount. A cut-down take on the fold glide
     * in an external MIT-licensed theme plugin chat-fold (see NOTICE.md).
     */
    function installFoldGlide() {
      if (typeof document === 'undefined' || document.body === null) return () => {}

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const GLIDE_MS = 180
      const GLIDE_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)'
      // Longer folds take longer: 180ms for a small one, up to 380ms for a tall
      // block (about 270ms for the ~170px turn-process fold).
      const durationFor = (distance) => Math.round(Math.min(380, Math.max(180, 260 * Math.sqrt(Math.max(distance, 1) / 150))))
      const closing = new WeakSet()
      let replaying = false
      let disposed = false
      const activeAnims = new Set()
      const frameIds = new Set()
      const later = (fn) => {
        const id = requestAnimationFrame(() => {
          frameIds.delete(id)
          if (!disposed) fn()
        })
        frameIds.add(id)
      }
      // Host-driven collapses (a thinking disclosure reset, a turn process group
      // folding at the answer) land in one frame. Keep the last laid-out height of
      // each fold root and FLIP it from the old height down to the new one.
      const lastHeights = new WeakMap()
      const lastScrollTops = new WeakMap()
      const collapsing = new WeakSet()
      const tracked = new WeakSet()
      const heightObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target instanceof HTMLElement) lastHeights.set(entry.target, entry.target.getBoundingClientRect().height)
        }
      })
      const track = (element) => {
        if (tracked.has(element)) return
        tracked.add(element)
        heightObserver.observe(element)
        lastHeights.set(element, element.getBoundingClientRect().height)
      }
      const trackNode = (node) => {
        if (!(node instanceof Element)) return
        if (node.matches('[data-variant="think"], [data-step-process], [data-turn-process-member]')) track(node)
        for (const element of node.querySelectorAll('[data-variant="think"], [data-step-process], [data-turn-process-member]')) track(element)
      }
      const smoothCollapse = (root) => {
        if (reduceMotion.matches || collapsing.has(root)) return
        const previous = lastHeights.get(root)
        if (previous === undefined) return
        const scroller = root.closest('[data-conversation-scroll]')
        const savedTop = scroller === null ? null : (lastScrollTops.get(scroller) ?? scroller.scrollTop)
        const current = root.getBoundingClientRect().height
        if (!(previous - current > 4)) return
        collapsing.add(root)
        markFoldBusy(durationFor(previous - current) + 60)
        const previousBox = root.style.boxSizing
        root.style.boxSizing = 'border-box'
        const anim = root.animate(
          [{ height: `${previous}px`, overflow: 'hidden' }, { height: `${current}px`, overflow: 'hidden' }],
          { duration: durationFor(previous - current), easing: GLIDE_EASE },
        )
        activeAnims.add(anim)
        if (scroller !== null && savedTop !== null) {
          // Reading the collapsed height above made the browser clamp scrollTop
          // to the shorter content; once the first animated frame restores the
          // old height, put the reader's position back before this frame paints.
          void root.getBoundingClientRect()
          const max = scroller.scrollHeight - scroller.clientHeight
          scroller.scrollTop = Math.max(0, Math.min(savedTop, max))
        }
        const done = () => {
          activeAnims.delete(anim)
          collapsing.delete(root)
          if (previousBox === '') root.style.removeProperty('box-sizing')
          else root.style.boxSizing = previousBox
          lastHeights.set(root, root.getBoundingClientRect().height)
        }
        anim.onfinish = done
        anim.oncancel = done
        anim.jingRestore = done
      }
      const onScrollCapture = (event) => {
        const target = event.target
        if (target instanceof Element && target.matches('[data-conversation-scroll]')) {
          lastScrollTops.set(target, target.scrollTop)
        }
      }

      const bodyOf = (row) => {
        const header = row.querySelector('[data-disclosure-header]')
        if (header === null) return null
        const next = header.nextElementSibling
        return next instanceof HTMLElement ? next : null
      }

      const rollOpen = (body) => {
        if (body === null || !body.isConnected || reduceMotion.matches) return
        const height = body.getBoundingClientRect().height
        if (height <= 0) return
        const duration = durationFor(height)
        markFoldBusy(duration + 60)
        // getBoundingClientRect is border-box; the host boxes are content-box by
        // default, so animate under border-box and restore it afterwards.
        const previousBox = body.style.boxSizing
        body.style.boxSizing = 'border-box'
        const style = getComputedStyle(body)
        const box = {
          paddingTop: style.paddingTop, paddingBottom: style.paddingBottom,
          marginTop: style.marginTop, marginBottom: style.marginBottom,
        }
        const anim = body.animate(
          [
            { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px', overflow: 'hidden' },
            { height: `${height}px`, ...box, overflow: 'hidden' },
          ],
          { duration, easing: GLIDE_EASE },
        )
        activeAnims.add(anim)
        const restore = () => {
          activeAnims.delete(anim)
          if (previousBox === '') body.style.removeProperty('box-sizing')
          else body.style.boxSizing = previousBox
        }
        anim.onfinish = restore
        anim.oncancel = restore
        anim.jingRestore = restore
      }

      const turnMembers = (button) => {
        const flow = button.closest('[data-chat-flow]')
        const turn = button.getAttribute('data-turn-process')
        if (flow === null || turn === null) return []
        return [...flow.querySelectorAll('[data-turn-process-member]')].filter((row) => row.getAttribute('data-chat-turn') === turn)
      }

      const rollOpenRow = (row) => {
        if (reduceMotion.matches || !row.isConnected || row.hasAttribute('hidden')) return
        const height = row.getBoundingClientRect().height
        if (height <= 0) return
        const gap = Number.parseFloat(getComputedStyle(row).marginTop) || 0
        const duration = durationFor(height)
        markFoldBusy(duration + 60)
        const previousBox = row.style.boxSizing
        row.style.boxSizing = 'border-box'
        const anim = row.animate(
          [{ height: '0px', marginTop: '0px', opacity: 0, overflow: 'hidden' }, { height: `${height}px`, marginTop: `${gap}px`, opacity: 1, overflow: 'hidden' }],
          { duration, easing: GLIDE_EASE },
        )
        activeAnims.add(anim)
        const restore = () => {
          activeAnims.delete(anim)
          if (previousBox === '') row.style.removeProperty('box-sizing')
          else row.style.boxSizing = previousBox
        }
        anim.onfinish = restore
        anim.oncancel = restore
        anim.jingRestore = restore
      }

      const closeRows = (owner, rows, scroller, savedTop, atBottom) => {
        if (closing.has(owner)) return false
        const parts = []
        let total = 0
        for (const row of rows) {
          const height = row.getBoundingClientRect().height
          if (height <= 0) continue
          const gap = Number.parseFloat(getComputedStyle(row).marginTop) || 0
          parts.push({ row, height, gap, previousBox: row.style.boxSizing })
          total += height + gap
        }
        if (parts.length === 0) return false
        closing.add(owner)
        const duration = durationFor(total)
        markFoldBusy(duration + 60)
        const animations = []
        for (const part of parts) {
          const { row, height, gap, previousBox } = part
          row.style.boxSizing = 'border-box'
          const anim = row.animate(
            [{ height: `${height}px`, marginTop: `${gap}px`, overflow: 'hidden' }, { height: '0px', marginTop: '0px', overflow: 'hidden' }],
            { duration, easing: GLIDE_EASE, fill: 'forwards' },
          )
          activeAnims.add(anim)
          const restore = () => {
            activeAnims.delete(anim)
            if (previousBox === '') row.style.removeProperty('box-sizing')
            else row.style.boxSizing = previousBox
          }
          animations.push({ anim, restore })
          anim.jingRestore = restore
        }
        const cleanup = () => {
          for (const { anim, restore } of animations) {
            anim.onfinish = null
            anim.oncancel = null
            try { anim.cancel() } catch {}
            restore()
          }
        }
        let replayed = false
        const replay = () => {
          if (replayed) return
          replayed = true
          closing.delete(owner)
          if (disposed || !owner.isConnected || owner.getAttribute('aria-expanded') !== 'true') {
            cleanup()
            return
          }
          replaying = true
          try { owner.click() } finally { replaying = false }
          // Keep the zero height until the host's hidden attribute lands, then clean up.
          later(cleanup)
        }
        const last = animations[animations.length - 1].anim
        last.onfinish = replay
        last.oncancel = replay
        if (scroller !== null && savedTop !== null) {
          const restoreScroll = () => {
            if (!scroller.isConnected) return
            const max = scroller.scrollHeight - scroller.clientHeight
            const target = atBottom ? max : savedTop
            if (Math.abs(scroller.scrollTop - target) > 1) scroller.scrollTop = target
          }
          restoreScroll()
          later(() => {
            restoreScroll()
            if (document.activeElement === owner) owner.blur()
          })
        }
        return true
      }

      const closeGlide = (owner, body, lookupControl, stillOpen) => {
        if (closing.has(owner)) return false
        const height = body.getBoundingClientRect().height
        if (height <= 0) return false
        closing.add(owner)
        const duration = durationFor(height)
        markFoldBusy(duration + 60)
        const previousBox = body.style.boxSizing
        body.style.boxSizing = 'border-box'
        const style = getComputedStyle(body)
        const anim = body.animate(
          [
            { height: `${height}px`, paddingTop: style.paddingTop, paddingBottom: style.paddingBottom, marginTop: style.marginTop, marginBottom: style.marginBottom, overflow: 'hidden' },
            { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px', overflow: 'hidden' },
          ],
          { duration, easing: GLIDE_EASE },
        )
        activeAnims.add(anim)
        const restore = () => {
          activeAnims.delete(anim)
          if (previousBox === '') body.style.removeProperty('box-sizing')
          else body.style.boxSizing = previousBox
        }
        let replayed = false
        const replay = () => {
          if (replayed) return
          replayed = true
          restore()
          closing.delete(owner)
          if (disposed) return
          // The host may fold the finished turn's process group mid-glide and
          // take the body (cancelling the animation): replay the click at once
          // so the state still lands, through a live control if it was replaced.
          if (!owner.isConnected || !stillOpen()) return
          const live = lookupControl()
          if (live === null) return
          replaying = true
          try { live.click() } finally { replaying = false }
        }
        anim.onfinish = replay
        anim.oncancel = replay
        anim.jingRestore = restore
        return true
      }

      const onClick = (event) => {
        if (replaying || reduceMotion.matches) return
        const target = event.target
        if (!(target instanceof Element)) return
        const turnButton = target.closest('button[data-turn-process]')
        if (turnButton !== null) {
          if (turnButton.disabled || turnButton.getAttribute('aria-expanded') !== 'true') return
          const rows = turnMembers(turnButton).filter((row) => !row.hasAttribute('hidden'))
          if (rows.length === 0) return
          const scroller = turnButton.closest('[data-conversation-scroll]')
          const savedTop = scroller === null ? null : scroller.scrollTop
          const atBottom = scroller !== null && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25
          const started = closeRows(turnButton, rows, scroller, savedTop, atBottom)
          if (started) {
            event.preventDefault()
            event.stopPropagation()
          }
          return
        }
        const processHeader = target.closest('button[data-process-activity]')
        if (processHeader !== null) {
          const group = processHeader.closest('[data-step-process]')
          if (group === null || group.hasAttribute('data-group-expanded-mode')) return
          const body = group.querySelector('[data-step-process-body]')
          if (body === null || body.hasAttribute('hidden')) return
          const started = closeGlide(group, body, () => processHeader.isConnected ? processHeader : group.querySelector('button[data-process-activity]'), () => !body.hasAttribute('hidden'))
          if (started) {
            event.preventDefault()
            event.stopPropagation()
          }
          return
        }
        const control = target.closest('[data-disclosure-row][role="button"], [data-disclosure-row][data-expandable="true"]')
        if (control === null) return
        const root = control.closest('[data-open]')
        if (root === null) return
        const header = root.querySelector(':scope > [data-disclosure-header]')
        const body = header === null ? null : header.nextElementSibling
        if (!(body instanceof HTMLElement)) return
        const started = closeGlide(root, body, () => control.isConnected ? control : root.querySelector('[data-disclosure-row][role="button"], [role="button"], button'), () => root.hasAttribute('data-open'))
        if (started) {
          event.preventDefault()
          event.stopPropagation()
        }
      }

      const observer = new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) trackNode(node)
          if (record.type !== 'attributes') continue
          const target = record.target
          if (!(target instanceof Element)) continue
          if (record.attributeName === 'data-expanded') {
            if (!target.matches('[data-variant="think"]')) continue
            if (!target.hasAttribute('data-expanded') && target.closest('[data-step-process-body][hidden]') === null) smoothCollapse(target)
          } else if (record.attributeName === 'data-open') {
            if (!target.hasAttribute('data-open')) continue
            const thinking = target.closest('[data-variant="think"]')
            // A running thinking row streams while it opens: animating a height
            // target measured at insertion clips the text that arrived meanwhile
            // and snaps to the real height when the glide ends. Let the natural
            // growth (and the CSS fade) carry it; completed rows still glide.
            if (thinking !== null && thinking.getAttribute('data-state') === 'running') continue
            const header = target.querySelector(':scope > [data-disclosure-header]')
            const body = header === null ? null : header.nextElementSibling
            if (body instanceof HTMLElement) {
              markFoldBusy(GLIDE_MS + 120)
              rollOpen(body)
            }
          } else if (record.attributeName === 'hidden') {
            if (target.matches('[data-turn-process-member]')) {
              if (!target.hasAttribute('hidden')) {
                if (record.oldValue !== null) rollOpenRow(target)
              } else if (target.closest('[data-step-process-body][hidden]') === null) {
                smoothCollapse(target)
              }
              continue
            }
            if (!target.matches('[data-step-process-body]')) continue
            if (!target.hasAttribute('hidden')) {
              if (record.oldValue === null) continue
              rollOpen(target)
            } else {
              const group = target.closest('[data-step-process]')
              if (group !== null) smoothCollapse(group)
            }
          }
        }
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-expanded', 'hidden', 'data-open'],
        attributeOldValue: true,
      })
      document.addEventListener('click', onClick, true)
      document.addEventListener('scroll', onScrollCapture, true)
      for (const element of document.querySelectorAll('[data-variant="think"], [data-step-process], [data-turn-process-member]')) track(element)

      return () => {
        if (disposed) return
        disposed = true
        observer.disconnect()
        heightObserver.disconnect()
        document.removeEventListener('click', onClick, true)
        document.removeEventListener('scroll', onScrollCapture, true)
        for (const id of frameIds) cancelAnimationFrame(id)
        frameIds.clear()
        for (const anim of [...activeAnims]) {
          anim.onfinish = null
          anim.oncancel = null
          try { anim.cancel() } catch {}
          if (typeof anim.jingRestore === 'function') anim.jingRestore()
        }
        activeAnims.clear()
      }
    }

    /**
     * Capped process-group catch-up (chat-follow): when a capped process body
     * overflows and the reader is not holding it, ease its own scroll to the end
     * as content grows. Behaviour after an external MIT-licensed plugin chat-follow (see NOTICE.md).
     */
    function installProcessFollow() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const BODY = '[data-step-process-body]'
      const CONTENT = '[data-step-process-content]'
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const CATCH_UP_GAP = 40
      const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])
      const held = new WeakSet()
      const live = new Map()
      const pending = new Set()
      let queued = false
      let frame = 0

      const gapOf = (body) => body.scrollHeight - body.clientHeight - body.scrollTop
      const followable = (body) => body.isConnected
        && body.closest('[hidden]') === null
        && body.closest('[data-group-expanded-mode]') === null
        && body.scrollHeight - body.clientHeight > 0
      const check = (body) => {
        if (!followable(body) || held.has(body)) return
        if (gapOf(body) <= CATCH_UP_GAP) return
        if (reduceMotion.matches) body.scrollTop = body.scrollHeight
        else body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' })
      }
      const queue = (body) => {
        if (!body.isConnected) return
        pending.add(body)
        if (queued) return
        queued = true
        frame = requestAnimationFrame(() => {
          queued = false
          frame = 0
          const list = [...pending]
          pending.clear()
          for (const item of list) check(item)
        })
      }
      const onIntent = (event) => {
        const body = event.currentTarget
        if (event.type === 'keydown' && !(event instanceof KeyboardEvent && SCROLL_KEYS.has(event.key))) return
        held.add(body)
      }
      const onScroll = (event) => {
        const body = event.currentTarget
        if (gapOf(body) <= 4) held.delete(body)
      }
      const watchContent = (state, body) => {
        const content = body.querySelector(CONTENT)
        if (content === state.content) return
        if (state.content !== null) state.ro.unobserve(state.content)
        state.content = content
        if (content !== null) state.ro.observe(content)
      }
      const attach = (body) => {
        if (live.has(body)) return
        const ro = new ResizeObserver(() => queue(body))
        live.set(body, { ro, content: null })
        ro.observe(body)
        watchContent(live.get(body), body)
        body.addEventListener('scroll', onScroll, { passive: true })
        body.addEventListener('wheel', onIntent, { passive: true })
        body.addEventListener('touchstart', onIntent, { passive: true })
        body.addEventListener('pointerdown', onIntent, { passive: true })
        body.addEventListener('keydown', onIntent)
        queue(body)
      }
      const detach = (body) => {
        const state = live.get(body)
        if (state === undefined) return
        live.delete(body)
        held.delete(body)
        state.ro.disconnect()
        body.removeEventListener('scroll', onScroll)
        body.removeEventListener('wheel', onIntent)
        body.removeEventListener('touchstart', onIntent)
        body.removeEventListener('pointerdown', onIntent)
        body.removeEventListener('keydown', onIntent)
      }
      const scan = () => {
        for (const body of document.querySelectorAll(BODY)) attach(body)
        for (const body of [...live.keys()]) {
          if (!body.isConnected) detach(body)
          else watchContent(live.get(body), body)
        }
      }
      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type === 'childList') {
            const body = record.target instanceof Element ? record.target.closest(BODY) : null
            if (body !== null) queue(body)
          } else if (record.attributeName === 'hidden' || record.attributeName === 'data-group-expanded-mode') {
            const target = record.target
            const body = target instanceof Element && target.matches(BODY)
              ? target
              : target instanceof Element ? target.querySelector(BODY) : null
            if (body !== null) queue(body)
          }
        }
        scan()
      })
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-group-expanded-mode'],
      })
      scan()
      return () => {
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const body of [...live.keys()]) detach(body)
        pending.clear()
      }
    }

    /**
     * Reposition the host's own "back to bottom" button above the lowest visible
     * composer card, centred on the conversation column. The host keeps the
     * button's visibility and click. (After an external plugin chat-follow.)
     */
    /**
     * New conversation rows (thinking, tool calls, commands, process rows)
     * rise in slightly instead of popping: a short fade with a 4px upward
     * settle. Only rows added while the flow is already mounted animate;
     * session switches and hidden rows are left alone.
     */
    function installRowEnter() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const ROW = '[data-chat-flow-kind]'
      const SKIP_KIND = new Set(['user', 'steering', 'turn-tail', 'question-reply'])
      const running = new Set()
      const animateRow = (row) => {
        if (!(row instanceof Element) || !row.isConnected) return
        const kind = row.getAttribute('data-chat-flow-kind')
        if (kind === null || SKIP_KIND.has(kind)) return
        if (row.hasAttribute('hidden') || row.closest('[hidden]') !== null) return
        if (row.closest('[data-chat-running]') !== null) return
        if (row.getBoundingClientRect().height <= 0) return
        const anim = row.animate(
          [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0px)' }],
          { duration: 180, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' },
        )
        running.add(anim)
        const done = () => running.delete(anim)
        anim.onfinish = done
        anim.oncancel = done
      }
      const observer = new MutationObserver((records) => {
        if (reduceMotion.matches) return
        for (const record of records) {
          if (record.type !== 'childList') continue
          const parent = record.target
          if (!(parent instanceof Element) || parent.closest('[data-chat-flow]') === null) continue
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue
            if (node.matches('[data-chat-flow]') || node.querySelector('[data-chat-flow]') !== null) continue
            if (node.matches(ROW)) animateRow(node)
            for (const row of node.querySelectorAll(ROW)) animateRow(row)
          }
        }
      })
      observer.observe(document.body, { subtree: true, childList: true })
      return () => {
        observer.disconnect()
        for (const anim of running) {
          try { anim.cancel() } catch {}
        }
        running.clear()
      }
    }

    /**
     * Sent-message entrances (chat-send): the reader's message either grows in
     * place from its bubble corner ("grow") or flies up from the composer input
     * as a ghost copy of the bubble ("flight", default; after an external plugin
     * chat-send, MIT). The provisional submission echo and its replacement user
     * row keep their layout box (visibility: hidden) while the entrance plays.
     */
    function installChatSend(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs === undefined || prefs.chatSend === false) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const HIDDEN = 'data-dsh-jing-sending'
      const GHOST = 'data-dsh-jing-ghost'
      const FLOW = '[data-chat-flow]'
      const ECHO = '[data-submission-echo]'
      const USER_ROW = '[data-chat-flow-kind="user"]'
      const mode = prefs.messageEnter === 'grow' ? 'grow' : 'flight'
      const handled = new WeakSet()
      for (const echo of document.querySelectorAll(ECHO)) handled.add(echo)
      let active = null
      let rescue = 0
      const clearRescue = () => {
        if (rescue !== 0) {
          clearTimeout(rescue)
          rescue = 0
        }
      }
      const hide = (state, element) => {
        if (!(element instanceof HTMLElement)) return
        if (!element.hasAttribute(HIDDEN)) {
          element.setAttribute(HIDDEN, '')
          state.hidden.add(element)
        }
      }
      const reveal = (state) => {
        for (const element of state.hidden) element.removeAttribute(HIDDEN)
        state.hidden.clear()
      }
      const cleanup = (state) => {
        for (const anim of state.anims) {
          try { anim.cancel() } catch {}
        }
        state.anims.length = 0
        if (state.ghost !== null) {
          state.ghost.remove()
          state.ghost = null
        }
        reveal(state)
      }
      const finish = (state) => {
        if (active !== state) return
        active = null
        clearRescue()
        cleanup(state)
      }
      const rectOf = (element) => {
        if (!(element instanceof Element)) return null
        const rect = element.getBoundingClientRect()
        return rect.width > 0 && rect.height > 0
          ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
          : null
      }
      const bubbleOf = (row) => (row instanceof Element ? row.querySelector('[data-message-bubble]') : null)
      const composerOrigin = () => {
        const card = document.querySelector('[data-composer-card]') ?? document.querySelector('[data-composer-seat]')
        if (!(card instanceof HTMLElement)) return null
        const rect = card.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) return null
        return {
          left: rect.left + 14,
          top: rect.top + 10,
          width: Math.max(80, rect.width - 28),
          height: 38,
        }
      }
      const growBubble = (state, row) => {
        if (active !== state) return
        reveal(state)
        const target = bubbleOf(row) ?? (row instanceof HTMLElement ? row : null)
        if (target === null || reduceMotion.matches) {
          finish(state)
          return
        }
        const anim = target.animate(
          [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
          { duration: 320, easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)', transformOrigin: '100% 100%' },
        )
        state.anims.push(anim)
        anim.onfinish = () => finish(state)
        anim.oncancel = () => finish(state)
      }
      const startGrow = (echo) => {
        const state = { mode: 'grow', echo, row: null, hidden: new Set(), anims: [], ghost: null }
        active = state
        const bubble = bubbleOf(echo)
        if (bubble === null || reduceMotion.matches) {
          active = null
          return
        }
        hide(state, echo)
        rescue = setTimeout(() => finish(state), 1500)
        state.growInto = (row) => growBubble(state, row)
      }
      const startFlight = (echo) => {
        const bubble = bubbleOf(echo)
        const destination = rectOf(bubble)
        const origin = composerOrigin()
        if (bubble === null || destination === null || origin === null || reduceMotion.matches) return false
        const state = {
          mode: 'flight', echo, row: null, hidden: new Set(), anims: [], ghost: null,
          destination, flightEnded: false, landed: false,
        }
        active = state
        hide(state, echo)
        const ghost = bubble.cloneNode(true)
        ghost.setAttribute(GHOST, '')
        ghost.removeAttribute('id')
        for (const child of ghost.querySelectorAll('[id]')) child.removeAttribute('id')
        Object.assign(ghost.style, {
          position: 'fixed',
          left: `${origin.left}px`,
          top: `${origin.top}px`,
          width: `${origin.width}px`,
          height: `${origin.height}px`,
          margin: '0',
          boxSizing: 'border-box',
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: '9999',
        })
        document.body.appendChild(ghost)
        state.ghost = ghost
        const flight = ghost.animate(
          [
            { left: `${origin.left}px`, top: `${origin.top}px`, width: `${origin.width}px`, height: `${origin.height}px`, opacity: 0.65 },
            { left: `${destination.left}px`, top: `${destination.top}px`, width: `${destination.width}px`, height: `${destination.height}px`, opacity: 1 },
          ],
          { duration: 400, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'forwards' },
        )
        state.anims.push(flight)
        rescue = setTimeout(() => finish(state), 2200)
        const land = () => {
          if (active !== state || state.landed) return
          state.landed = true
          const row = state.row ?? (state.echo.isConnected ? state.echo : null)
          const target = rectOf(bubbleOf(row))
          const aligned = target !== null
            && Math.abs(target.left - destination.left) < 1
            && Math.abs(target.top - destination.top) < 1
            && Math.abs(target.width - destination.width) < 1
            && Math.abs(target.height - destination.height) < 1
          if (target === null || aligned || reduceMotion.matches) {
            finish(state)
            return
          }
          const landing = ghost.animate(
            [
              { left: `${destination.left}px`, top: `${destination.top}px`, width: `${destination.width}px`, height: `${destination.height}px`, opacity: 1 },
              { left: `${target.left}px`, top: `${target.top}px`, width: `${target.width}px`, height: `${target.height}px`, opacity: 1 },
            ],
            { duration: 150, easing: 'ease-out', fill: 'forwards' },
          )
          state.anims.push(landing)
          landing.onfinish = () => finish(state)
          landing.oncancel = () => finish(state)
        }
        flight.onfinish = () => {
          if (active === state) land()
        }
        flight.oncancel = () => {
          if (active === state) finish(state)
        }
        return true
      }
      const start = (echo) => {
        if (reduceMotion.matches) {
          handled.add(echo)
          return
        }
        if (active !== null) finish(active)
        handled.add(echo)
        if (mode === 'grow') {
          startGrow(echo)
          return
        }
        if (!startFlight(echo)) startGrow(echo)
      }
      const noticeUserRow = (row) => {
        if (active === null || active.row === row) return
        active.row = row
        if (active.mode === 'grow') {
          if (typeof active.growInto === 'function') active.growInto(row)
        } else if (active.mode === 'flight') {
          if (!active.flightEnded) hide(active, row)
        }
      }
      const scan = () => {
        for (const echo of document.querySelectorAll('[data-chat-flow] [data-submission-echo]')) {
          if (!handled.has(echo)) start(echo)
        }
        if (active === null) return
        const rows = document.querySelectorAll('[data-chat-flow] [data-chat-flow-kind="user"]')
        const row = rows.length === 0 ? null : rows[rows.length - 1]
        if (row !== null) noticeUserRow(row)
      }
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          const target = record.target
          if (record.type === 'childList') {
            if (target instanceof Element && target.closest(FLOW) !== null) {
              relevant = true
              break
            }
          } else if (record.type === 'attributes' && record.attributeName === 'data-chat-flow-kind'
            && target instanceof Element && target.closest(FLOW) !== null) {
            relevant = true
            break
          }
        }
        if (relevant) scan()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-chat-flow-kind'],
      })
      return () => {
        observer.disconnect()
        clearRescue()
        if (active !== null) {
          const state = active
          active = null
          cleanup(state)
        }
      }
    }

    /**
     * Answer-first-line anchor (chat-anchor, opt-in via prefs.answerAnchor):
     * when the live answer's streaming mark appears while the reader follows
     * the tail, carry the answer's first line to the top of the transcript and
     * hold the position there while it grows, instead of chasing its last line.
     */
    function installAnswerAnchor(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs === undefined || prefs.answerAnchor !== true) return () => {}
      const FLOW = '[data-chat-flow]'
      const ANSWER = '[data-chat-flow-kind="assistant-step"]:not([data-turn-process-member])'
      const STREAMING = '[data-streaming]'
      const anchoredRows = new WeakSet()
      let anchored = null
      let observer = null
      let lastWritten = null
      let cancelFrame = 0
      let finishTimer = 0
      const scrollerOf = (row) => row.closest('[data-conversation-scroll]')
      const stopWatch = () => {
        if (observer !== null) {
          observer.disconnect()
          observer = null
        }
        if (cancelFrame !== 0) {
          cancelAnimationFrame(cancelFrame)
          cancelFrame = 0
        }
        if (finishTimer !== 0) {
          clearTimeout(finishTimer)
          finishTimer = 0
        }
        answerAnchorHold = false
        lastWritten = null
      }
      const release = () => {
        anchored = null
        stopWatch()
      }
      const align = () => {
        const row = anchored
        if (row === null || !row.isConnected) {
          release()
          return
        }
        const scroller = scrollerOf(row)
        if (scroller === null) {
          release()
          return
        }
        const top = scroller.scrollTop + row.getBoundingClientRect().top - scroller.getBoundingClientRect().top
        const target = Math.max(0, Math.min(top, scroller.scrollHeight - scroller.clientHeight))
        if (Math.abs(scroller.scrollTop - target) > 1) {
          lastWritten = target
          scroller.scrollTop = target
        }
      }
      const liveAnswer = () => {
        const flow = document.querySelector(FLOW)
        if (flow === null) return null
        const rows = flow.querySelectorAll(ANSWER)
        for (let i = rows.length - 1; i >= 0; i -= 1) {
          if (rows[i].querySelector(STREAMING) !== null) return rows[i]
        }
        return null
      }
      const anchorNow = () => {
        cancelFrame = 0
        if (anchored !== null) {
          if (!anchored.isConnected) {
            release()
          } else if (anchored.querySelector(STREAMING) === null) {
            // The streaming mark can be swapped while the answer re-renders;
            // only give up when it stays gone (the answer finished).
            if (finishTimer === 0) {
              finishTimer = setTimeout(() => {
                finishTimer = 0
                if (anchored !== null && anchored.querySelector(STREAMING) === null) release()
              }, 400)
            }
            return
          } else if (finishTimer !== 0) {
            clearTimeout(finishTimer)
            finishTimer = 0
          }
        }
        const row = liveAnswer()
        if (row === null || anchoredRows.has(row)) return
        const flow = row.closest(FLOW)
        if (flow === null || flow.closest('[data-chat-following-tail]') === null) return
        const scroller = scrollerOf(row)
        if (scroller === null) return
        release()
        anchoredRows.add(row)
        anchored = row
        answerAnchorHold = true
        align()
        observer = new ResizeObserver(() => {
          if (anchored === row) align()
        })
        observer.observe(row)
        const column = row.closest(FLOW)
        if (column !== null) observer.observe(column)
      }
      const schedule = () => {
        if (cancelFrame === 0) cancelFrame = requestAnimationFrame(anchorNow)
      }
      const onReaderIntent = (event) => {
        if (anchored === null) return
        if (event.type === 'keydown') {
          const target = event.target
          const tag = target instanceof Element ? target.tagName : ''
          if (tag === 'INPUT' || tag === 'TEXTAREA' || (target instanceof Element && target.isContentEditable)) return
          if (!['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) return
        } else if (event.type === 'pointerdown') {
          const scroller = scrollerOf(anchored)
          if (scroller === null || event.target !== scroller) return
        }
        release()
      }
      const mutationObserver = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          const target = record.target
          const element = target instanceof Element ? target : target.parentElement
          if (element === null || element.closest(FLOW) === null) continue
          if (record.type === 'attributes'
            && (record.attributeName === 'data-streaming' || record.attributeName === 'data-chat-flow-kind')) {
            relevant = true
            break
          }
          if (record.type === 'childList') {
            for (const node of record.addedNodes) {
              if (node instanceof Element && (node.matches(STREAMING) || node.querySelector(STREAMING) !== null)) {
                relevant = true
                break
              }
            }
            if (relevant) break
          }
        }
        if (relevant) schedule()
      })
      mutationObserver.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-streaming', 'data-chat-flow-kind'],
      })
      document.addEventListener('wheel', onReaderIntent, { passive: true, capture: true })
      document.addEventListener('touchstart', onReaderIntent, { passive: true, capture: true })
      document.addEventListener('pointerdown', onReaderIntent, true)
      document.addEventListener('keydown', onReaderIntent, true)
      return () => {
        mutationObserver.disconnect()
        document.removeEventListener('wheel', onReaderIntent, true)
        document.removeEventListener('touchstart', onReaderIntent, true)
        document.removeEventListener('pointerdown', onReaderIntent, true)
        document.removeEventListener('keydown', onReaderIntent, true)
        release()
      }
    }

    /**
     * Pin the live running row just above the composer while the reader
     * follows the tail, so growing content (and the stream slide, which the
     * row counter-slides) never pushes the "深度求索中…" line around.
     */
    /**
     * Flow cards: paint the themed panel as a positioned sibling behind the
     * top-level chat column. Keeping the card outside the column means our
     * chat-follow translateY (and its counter-slide on the running row) cannot
     * drag the card's bottom edge downward every time streamed content grows.
     */
    function installFlowPanel() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const COLUMN = '[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])'
      const PANEL_ATTR = 'data-dsh-jing-flow-panel'
      const entries = new Map()
      let queued = false
      let frame = 0
      let resizeObserver = null
      let observer = null

      const translateYOf = (element) => {
        const transform = getComputedStyle(element).transform
        if (!transform || transform === 'none') return 0
        const match = /matrix\(([^)]+)\)/.exec(transform)
        if (match === null) return 0
        const ty = Number.parseFloat(match[1].split(',')[5])
        return Number.isFinite(ty) ? ty : 0
      }
      const detach = (column) => {
        const entry = entries.get(column)
        if (entry === undefined) return
        entries.delete(column)
        entry.panel.remove()
        if (resizeObserver !== null) {
          resizeObserver.unobserve(column)
          resizeObserver.unobserve(entry.parent)
        }
        let parentUsed = false
        for (const other of entries.values()) if (other.parent === entry.parent) parentUsed = true
        if (!parentUsed) {
          if (entry.prevPosition === '') entry.parent.style.removeProperty('position')
          else entry.parent.style.setProperty('position', entry.prevPosition, entry.prevPriority)
        }
      }
      const attach = (column) => {
        const parent = column.parentElement
        if (parent === null) return null
        const prevPosition = parent.style.getPropertyValue('position')
        const prevPriority = parent.style.getPropertyPriority('position')
        if (getComputedStyle(parent).position === 'static') parent.style.setProperty('position', 'relative')
        const panel = document.createElement('div')
        panel.className = 'dsh-jing-flow-panel'
        panel.setAttribute(PANEL_ATTR, '')
        panel.setAttribute('aria-hidden', 'true')
        parent.insertBefore(panel, column)
        const entry = { panel, parent, prevPosition, prevPriority }
        entries.set(column, entry)
        if (resizeObserver !== null) {
          resizeObserver.observe(column)
          resizeObserver.observe(parent)
        }
        return entry
      }
      const place = (column, entry) => {
        const rect = column.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) {
          if (entry.panel.style.display !== 'none') entry.panel.style.display = 'none'
          return
        }
        if (entry.panel.style.display === 'none') entry.panel.style.removeProperty('display')
        const ty = translateYOf(column)
        const parentRect = entry.parent.getBoundingClientRect()
        const parentStyle = getComputedStyle(entry.parent)
        const originLeft = parentRect.left + (Number.parseFloat(parentStyle.borderLeftWidth) || 0)
        const originTop = parentRect.top + (Number.parseFloat(parentStyle.borderTopWidth) || 0)
        // Stop the panel above the composer seat with a small gap when the
        // transcript scrolls up under the sticky footer; otherwise its bottom
        // edge would sit flush against (and behind) the input card.
        const content = column.closest('[data-conversation-content]')
        const seat = content === null ? null : content.querySelector('[data-composer-seat]')
        const seatRect = seat === null ? null : seat.getBoundingClientRect()
        let bottom = rect.bottom
        if (seatRect !== null && seatRect.height > 0) {
          const limit = seatRect.top - 1
          // On phones keep the running status row close to the panel when the
          // transcript is short or scrolled to the tail (otherwise the column's
          // bottom padding leaves a large canvas gap above the running row).
          const runningStatus = seat.querySelector('[data-dsh-jing-composer-status]') !== null
          const phone = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 560px)').matches
          bottom = runningStatus && phone ? limit : Math.min(bottom, limit)
        }
        const height = Math.max(0, bottom - rect.top)
        if (height <= 0) {
          if (entry.panel.style.display !== 'none') entry.panel.style.display = 'none'
          return
        }
        if (entry.panel.style.display === 'none') entry.panel.style.removeProperty('display')
        entry.panel.style.left = `${rect.left - originLeft}px`
        entry.panel.style.top = `${rect.top - ty - originTop}px`
        entry.panel.style.width = `${rect.width}px`
        entry.panel.style.height = `${height}px`
      }
      const update = () => {
        queued = false
        frame = 0
        const columns = new Set(document.querySelectorAll(COLUMN))
        for (const column of [...entries.keys()]) {
          if (!columns.has(column) || !column.isConnected || entries.get(column)?.parent !== column.parentElement) detach(column)
        }
        for (const column of columns) {
          if (!column.isConnected) continue
          const entry = entries.get(column) ?? attach(column)
          if (entry !== null) place(column, entry)
        }
      }
      const schedule = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(update)
      }
      resizeObserver = new ResizeObserver(() => {
        // Keep the card's height in step with the column in the same frame as
        // streamed growth and fold animations.
        if (frame !== 0) { cancelAnimationFrame(frame); frame = 0 }
        queued = false
        update()
      })
      observer = new MutationObserver(schedule)
      observer.observe(document.body, { childList: true, subtree: true })
      window.addEventListener('resize', schedule)
      window.addEventListener('scroll', schedule, true)
      schedule()
      return () => {
        observer.disconnect()
        window.removeEventListener('resize', schedule)
        window.removeEventListener('scroll', schedule, true)
        if (frame !== 0) cancelAnimationFrame(frame)
        if (resizeObserver !== null) resizeObserver.disconnect()
        for (const column of [...entries.keys()]) detach(column)
        entries.clear()
      }
    }


    /**
     * Composer running status: mirror the host running row's icon/text/badge
     * into a left-aligned status line directly above the input card, hide the
     * in-panel host running row, and let the conversation panel end above it.
     * The host row stays mounted and keeps updating, so its timers, word swaps
     * and wait badge remain authoritative; we only mirror their result.
     */
    function installComposerRunningStatus() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const STATUS = 'data-dsh-jing-composer-status'
      const RUNNING_ATTR = 'data-dsh-jing-composer-running'
      const CONTENT = '[data-conversation-content][data-conversation-variant="main"][data-content-phase="active"]'
      let status = null
      let iconWrap = null
      let textEl = null
      let badgeEl = null
      let statusSeat = null
      let statusContent = null
      let iconSrc = null
      let iconClone = null
      let iconHtml = ''
      let queued = false
      let frame = 0
      const clear = () => {
        if (statusContent !== null) {
          statusContent.removeAttribute(RUNNING_ATTR)
          statusContent = null
        }
        if (status !== null) {
          status.remove()
          status = null
        }
        iconWrap = null
        textEl = null
        badgeEl = null
        statusSeat = null
        iconSrc = null
        iconClone = null
        iconHtml = ''
      }
      const ensure = (seat) => {
        if (status !== null && statusSeat === seat) return
        clear()
        status = document.createElement('div')
        status.setAttribute(STATUS, '')
        status.setAttribute('role', 'status')
        iconWrap = document.createElement('span')
        iconWrap.className = 'dsh-jing-composer-status-icon'
        textEl = document.createElement('span')
        textEl.className = 'dsh-jing-composer-status-text'
        badgeEl = document.createElement('span')
        badgeEl.className = 'dsh-jing-wait-badge'
        badgeEl.setAttribute('data-dsh-jing-composer-badge', '')
        badgeEl.style.display = 'none'
        status.append(iconWrap, textEl, badgeEl)
        statusSeat = seat
        seat.insertBefore(status, seat.firstChild)
      }
      const syncIcon = (row) => {
        const src = row.querySelector('[class*="_runningIcon"]')
        if (src === null) return
        const html = src.innerHTML
        if (iconSrc !== src) {
          iconSrc = src
          iconHtml = html
          iconClone = src.cloneNode(true)
          if (iconClone instanceof Element) iconClone.setAttribute('aria-hidden', 'true')
          iconWrap.replaceChildren(iconClone)
          return
        }
        if (iconHtml !== html && iconClone !== null) {
          iconHtml = html
          iconClone.innerHTML = html
        }
      }
      const sync = () => {
        queued = false
        frame = 0
        const content = document.querySelector(CONTENT)
        const row = content === null ? null : content.querySelector('[data-chat-running]')
        if (content === null || row === null || row.hasAttribute('data-holding')) {
          clear()
          return
        }
        const seat = content.querySelector('[data-composer-seat]')
        if (seat === null) {
          clear()
          return
        }
        if (status === null || statusSeat !== seat || status.parentElement !== seat) {
          if (status !== null && statusSeat !== seat) clear()
          if (status === null) {
            ensure(seat)
          } else if (status.parentElement !== seat) {
            seat.insertBefore(status, seat.firstChild)
            statusSeat = seat
          }
        }
        if (statusContent !== content) {
          if (statusContent !== null) statusContent.removeAttribute(RUNNING_ATTR)
          statusContent = content
          statusContent.setAttribute(RUNNING_ATTR, '')
        }
        statusContent.setAttribute(RUNNING_ATTR, '')
        const hostText = row.querySelector('[class*="_runningText"]')
        const text = hostText === null ? '' : hostText.textContent ?? ''
        if (textEl !== null && textEl.textContent !== text) textEl.textContent = text
        const hostBadge = row.querySelector('[data-dsh-jing-wait-badge]')
        if (badgeEl !== null) {
          const badgeText = hostBadge === null ? '' : hostBadge.textContent ?? ''
          if (badgeText === '') {
            if (badgeEl.style.display !== 'none') badgeEl.style.display = 'none'
          } else {
            if (badgeEl.textContent !== badgeText) badgeEl.textContent = badgeText
            if (badgeEl.style.display !== 'inline-flex') badgeEl.style.display = 'inline-flex'
          }
        }
        syncIcon(row)
        if (seat.firstElementChild !== status) seat.insertBefore(status, seat.firstChild)
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(sync)
      }
      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-chat-running', 'data-content-phase', 'data-conversation-variant', 'data-holding'],
      })
      sync()
      return () => {
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        clear()
      }
    }

    /**
     * Question-card restyle: move the host's model question card (the
     * section inside [data-question-key]) to the end of the conversation flow,
     * restyle it via CSS, add an "Other" label beside the host's custom answer
     * field, and add an Enter hint to the submit button. The host keeps owning
     * the card's state and events; cleanup moves the section back.
     */
    const EFFORT_TIER_ATTR = 'data-dsh-jing-effort-tier'
    const CONTEXT_TIER_ATTR = 'data-dsh-jing-context-tier'
    const CONTEXT_STOPS = {
      light: [{ at: 40, color: '#46784e' }, { at: 62, color: '#af784e' }, { at: 80, color: '#af514d' }],
      dark: [{ at: 40, color: '#6faf73' }, { at: 62, color: '#cb936c' }, { at: 80, color: '#d5746a' }],
    }
    const STAT_TONE_COLORS = {
      light: ['#af514d', '#af784e', '#8b6d42', '#779756', '#6da173', '#46784e'],
      dark: ['#d5746a', '#cb936c', '#c09f66', '#b0c988', '#a2dda4', '#6faf73'],
    }
    const CACHE_HIT_STOPS = [90, 92, 94, 96, 98, 99]
    const SPEED_STOPS = [20, 40, 70, 100, 130]
    const effortTierOf = (label) => {
      const text = String(label || '').trim().toLowerCase()
      if (text === '') return null
      if (/(max|maximum|highest|ultra|最高|极高|最大)/.test(text)) return 'max'
      if (/(high|高|强)/.test(text)) return 'high'
      if (/(medium|mid|中|均衡)/.test(text)) return 'medium'
      if (/(low|minimal|min|低|最低|轻)/.test(text)) return 'low'
      return null
    }
    const contextRampPaint = (percent, dark) => {
      const stops = dark ? CONTEXT_STOPS.dark : CONTEXT_STOPS.light
      if (percent <= stops[0].at) return { color: stops[0].color, tier: 'calm' }
      if (percent >= stops[stops.length - 1].at) return { color: stops[stops.length - 1].color, tier: 'danger' }
      let i = 0
      while (i < stops.length - 2 && percent >= stops[i + 1].at) i += 1
      const a = stops[i]
      const b = stops[i + 1]
      const t = (percent - a.at) / (b.at - a.at)
      const bp = Math.round(Math.max(0, Math.min(1, t)) * 100)
      return {
        color: `color-mix(in oklch, ${a.color} ${100 - bp}%, ${b.color})`,
        tier: i === 0 ? 'mid' : 'hot',
      }
    }
    const statRampPaint = (value, thresholds, dark) => {
      const colors = dark ? STAT_TONE_COLORS.dark : STAT_TONE_COLORS.light
      if (value <= thresholds[0]) return { color: colors[0], tier: 'low' }
      if (value >= thresholds[thresholds.length - 1]) return { color: colors[colors.length - 1], tier: 'high' }
      let i = 0
      while (i < thresholds.length - 2 && value >= thresholds[i + 1]) i += 1
      const a = thresholds[i]
      const b = thresholds[i + 1]
      const p = Math.round(Math.max(0, Math.min(1, (value - a) / (b - a))) * 100)
      return { color: `color-mix(in oklch, ${colors[i]} ${100 - p}%, ${colors[i + 1]})`, tier: String(i) }
    }
    function installDockColors() {
      let frame = 0
      const probe = document.createElement('span')
      probe.setAttribute('aria-hidden', 'true')
      probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;visibility:hidden;color:var(--dsw-alias-label-secondary)'
      document.body.appendChild(probe)
      const baseInk = () => {
        const color = getComputedStyle(probe).color
        return color && color !== 'rgba(0, 0, 0, 0)' ? color : 'currentColor'
      }
      const statLabels = new Set()
      const resizeObserver = typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => schedule())
        : null
      const schedule = () => {
        if (frame !== 0) return
        frame = window.requestAnimationFrame(() => {
          frame = 0
          scan()
        })
      }
      const applyEffort = (el) => {
        const tier = effortTierOf(el.textContent)
        if (tier === null) {
          if (el.hasAttribute(EFFORT_TIER_ATTR)) el.removeAttribute(EFFORT_TIER_ATTR)
        } else if (el.getAttribute(EFFORT_TIER_ATTR) !== tier) {
          el.setAttribute(EFFORT_TIER_ATTR, tier)
        }
      }
      const applyContext = (el, dark) => {
        const label = `${el.getAttribute('aria-label') || ''} ${el.textContent || ''}`
        const match = /(\d+(?:[.,]\d+)?)\s*%/.exec(label)
        if (match === null) {
          if (el.hasAttribute(CONTEXT_TIER_ATTR)) el.removeAttribute(CONTEXT_TIER_ATTR)
          el.style.removeProperty('--dsh-jing-context-ink')
          el.style.removeProperty('--dsh-jing-context-graphic')
          return
        }
        const percent = Math.max(0, Math.min(100, Number(match[1].replace(',', '.'))))
        if (!Number.isFinite(percent)) return
        const paint = contextRampPaint(percent, dark)
        if (el.getAttribute(CONTEXT_TIER_ATTR) !== paint.tier) el.setAttribute(CONTEXT_TIER_ATTR, paint.tier)
        if (el.style.getPropertyValue('--dsh-jing-context-ink') !== paint.color) {
          el.style.setProperty('--dsh-jing-context-ink', paint.color)
          el.style.setProperty('--dsh-jing-context-graphic', paint.color)
        }
      }
      const secondTextOf = (label) => {
        const sep = label.querySelector('[class*="_sep"]')
        if (sep === null) return null
        let node = sep.nextSibling
        while (node !== null) {
          if (node.nodeType === 3 && node.nodeValue.trim() !== '') return node
          node = node.nextSibling
        }
        return null
      }
      const clearStatLabel = (label) => {
        label.removeAttribute('data-dsh-jing-stat')
        label.removeAttribute('data-dsh-jing-stat-tier')
        for (const prop of ['background-image', 'background-clip', '-webkit-background-clip', 'color', '-webkit-text-fill-color']) {
          label.style.removeProperty(prop)
        }
      }
      const applyStatLabel = (label, stat, textNode, paint) => {
        label.setAttribute('data-dsh-jing-stat', stat)
        label.setAttribute('data-dsh-jing-stat-tier', paint.tier)
        if (resizeObserver !== null && !statLabels.has(label)) {
          statLabels.add(label)
          resizeObserver.observe(label)
        }
        const range = document.createRange()
        range.selectNodeContents(textNode)
        const tr = range.getBoundingClientRect()
        const lr = label.getBoundingClientRect()
        if (tr.width <= 0 || lr.width <= 0) return
        const x1 = Math.max(0, Math.round(tr.left - lr.left))
        const x2 = Math.min(Math.round(lr.width), Math.max(x1, Math.round(tr.right - lr.left)))
        const base = baseInk()
        const bg = `linear-gradient(90deg, ${base} 0px, ${base} ${x1}px, ${paint.color} ${x1}px, ${paint.color} ${x2}px, ${base} ${x2}px, ${base} 100%)`
        if (label.style.backgroundImage !== bg) label.style.backgroundImage = bg
        label.style.backgroundClip = 'text'
        label.style.webkitBackgroundClip = 'text'
        label.style.color = 'transparent'
        label.style.webkitTextFillColor = 'transparent'
      }
      const scan = () => {
        if (!document.body.hasAttribute('data-oh-my-jing')) return
        const dark = document.body.hasAttribute('data-ds-dark-theme')
        for (const root of document.querySelectorAll('[data-composer-card]')) {
          for (const el of root.querySelectorAll('[class*="_triggerEffort"]')) applyEffort(el)
        }
        for (const dock of document.querySelectorAll('[data-composer-dock]')) {
          for (const el of dock.querySelectorAll('[class*="_trigger"][aria-label*="%"]')) applyContext(el, dark)
          for (const pill of dock.querySelectorAll('[data-composer-stat]')) {
            const stat = pill.getAttribute('data-composer-stat')
            if (stat !== 'activity' && stat !== 'usage') continue
            const label = pill.querySelector('[class*="_label"]')
            if (label === null) continue
            const node = secondTextOf(label)
            if (node === null) { clearStatLabel(label); continue }
            const text = node.nodeValue || ''
            if (stat === 'activity') {
              const m = /(\d+(?:[.,]\d+)?)\s*tok\/s/i.exec(text)
              if (m === null) { clearStatLabel(label); continue }
              const value = Number(m[1].replace(',', '.'))
              if (!Number.isFinite(value)) { clearStatLabel(label); continue }
              applyStatLabel(label, 'speed', node, statRampPaint(value, SPEED_STOPS, dark))
            } else {
              const m = /(\d+(?:[.,]\d+)?)\s*%/.exec(text)
              if (m === null) { clearStatLabel(label); continue }
              const value = Number(m[1].replace(',', '.'))
              if (!Number.isFinite(value)) { clearStatLabel(label); continue }
              applyStatLabel(label, 'cache', node, statRampPaint(value, CACHE_HIT_STOPS, dark))
            }
          }
        }
      }
      const related = (node) => {
        if (node === document.body) return true
        const el = node.nodeType === 1 ? node : node.parentElement
        if (el === null) return false
        if (el.closest('[data-composer-card], [data-composer-dock]') !== null) return true
        return el.matches('[data-composer-card], [data-composer-dock]') || el.querySelector('[data-composer-card], [data-composer-dock]') !== null
      }
      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type === 'childList') {
            for (const node of record.addedNodes) if (related(node)) { schedule(); return }
            for (const node of record.removedNodes) if (related(node)) { schedule(); return }
          } else if (related(record.target)) {
            schedule()
            return
          }
        }
      })
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['aria-label', 'data-ds-dark-theme', 'data-dsh-jing-palette', 'style'],
      })
      window.addEventListener('resize', schedule)
      scan()
      return () => {
        observer.disconnect()
        window.removeEventListener('resize', schedule)
        if (resizeObserver !== null) resizeObserver.disconnect()
        statLabels.clear()
        probe.remove()
        if (frame !== 0) {
          window.cancelAnimationFrame(frame)
          frame = 0
        }
        for (const el of document.querySelectorAll(`[${EFFORT_TIER_ATTR}]`)) el.removeAttribute(EFFORT_TIER_ATTR)
        for (const el of document.querySelectorAll(`[${CONTEXT_TIER_ATTR}]`)) {
          el.removeAttribute(CONTEXT_TIER_ATTR)
          el.style.removeProperty('--dsh-jing-context-ink')
          el.style.removeProperty('--dsh-jing-context-graphic')
        }
        for (const el of document.querySelectorAll('[data-dsh-jing-stat]')) clearStatLabel(el)
      }
    }
    function installQuestionCard() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const QUESTION = '[data-question-key]'
      const FLOW_SLOT = '[data-slot="conversation.chat.flow"]'
      const CONTENT = '[data-conversation-content]'
      const COMPOSER = '[data-composer-seat]'
      const RELOCATED = 'data-dsh-jing-question-relocated'
      const SURFACE = 'data-dsh-jing-question-surface'
      const CUSTOM = 'data-dsh-jing-question-custom'
      const CUSTOM_ACTIVE = 'data-dsh-jing-question-custom-active'
      const CUSTOM_CHOICE = 'data-dsh-jing-question-custom-choice'
      const CUSTOM_LABEL = 'dsh-jing-question-custom-label'
      const SHORTCUT = 'dsh-jing-question-submit-shortcut'
      const FLOW_ITEM = 'dsh-jing-question-flow-item'
      const TITLED = 'dsh-jing-question-titled'
      const PAGER_IDLE = 'dsh-jing-question-pager-idle'
      const CUSTOM_ROW = ':is([role="radiogroup"], [role="group"]) > div:has(textarea)'
      const FREE_TEXT = ':is([role="radiogroup"], [role="group"]) > div:has(> textarea)'
      const zh = () => (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh')
      let released = false
      const placements = new Map()
      const labels = new Map()
      let customSelected = new WeakSet()
      const pendingFrames = new Set()
      const queue = (write) => {
        const id = requestAnimationFrame(() => {
          pendingFrames.delete(id)
          if (!released) write()
        })
        pendingFrames.add(id)
      }
      const buildShortcut = () => {
        const shortcut = document.createElement('span')
        shortcut.className = SHORTCUT
        shortcut.setAttribute('aria-hidden', 'true')
        const label = document.createElement('span')
        label.textContent = 'Enter'
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        icon.setAttribute('viewBox', '0 0 16 16')
        icon.setAttribute('width', '12')
        icon.setAttribute('height', '12')
        icon.setAttribute('aria-hidden', 'true')
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        path.setAttribute('d', 'M12 3v5.5H4M6.5 6 4 8.5 6.5 11')
        path.setAttribute('fill', 'none')
        path.setAttribute('stroke', 'currentColor')
        path.setAttribute('stroke-width', '1.4')
        path.setAttribute('stroke-linecap', 'round')
        path.setAttribute('stroke-linejoin', 'round')
        icon.append(path)
        shortcut.append(label, icon)
        return shortcut
      }
      const place = (frame) => {
        const standing = placements.get(frame)
        if (standing !== undefined) return standing
        const surface = frame.querySelector(':scope > section')
        if (surface === null) return null
        const content = frame.closest(CONTENT)
        const flow = content?.querySelector(FLOW_SLOT) ?? null
        const seat = frame.closest(COMPOSER)
        if (content === null || flow === null || flow.parentElement === null || seat === null) return null
        const mount = document.createElement('div')
        mount.className = FLOW_ITEM
        frame.setAttribute(RELOCATED, '')
        surface.setAttribute(SURFACE, '')
        flow.parentElement.insertBefore(mount, flow.nextSibling)
        mount.append(surface)
        placements.set(frame, { surface, mount, seat })
        return placements.get(frame)
      }
      const releasePlacement = (frame, placement) => {
        if (placement.surface.parentElement === placement.mount) frame.append(placement.surface)
        placement.surface.removeAttribute(SURFACE)
        placement.surface.removeAttribute(CUSTOM_CHOICE)
        placement.surface.querySelector(':scope > header')?.classList.remove(TITLED)
        placement.surface.querySelector(':scope > footer > div:first-child')?.classList.remove(PAGER_IDLE)
        for (const shortcut of placement.surface.querySelectorAll(`.${SHORTCUT}`)) shortcut.remove()
        for (const row of placement.surface.querySelectorAll(`[${CUSTOM}]`)) {
          row.removeAttribute(CUSTOM)
          row.removeAttribute(CUSTOM_ACTIVE)
        }
        frame.removeAttribute(RELOCATED)
        placement.mount.remove()
      }
      const syncCustomAnswers = (surface, seen, placement) => {
        const questionId = surface.getAttribute('aria-labelledby') ?? ''
        if (placement.questionId !== undefined && placement.questionId !== questionId) {
          for (const row of surface.querySelectorAll(CUSTOM_ROW)) customSelected.delete(row)
        }
        placement.questionId = questionId
        let customChoice = false
        for (const row of surface.querySelectorAll(CUSTOM_ROW)) {
          seen.add(row)
          const freeText = row.matches(FREE_TEXT)
          const role = row.parentElement?.getAttribute('role') === 'group' ? 'checkbox' : 'radio'
          let label = labels.get(row)
          if (label === undefined) {
            label = document.createElement('button')
            label.type = 'button'
            label.className = CUSTOM_LABEL
            labels.set(row, label)
          }
          label.setAttribute('role', role)
          if (freeText) {
            if (label.isConnected) label.remove()
            labels.delete(row)
          } else {
            if (row.children[1] !== label) row.insertBefore(label, row.children[1] ?? null)
            const text = zh() ? '其他' : 'Other'
            if (label.textContent !== text) label.textContent = text
          }
          row.setAttribute(CUSTOM, freeText ? 'free' : 'row')
          const textarea = row.querySelector('textarea')
          const active = customSelected.has(row) || (textarea !== null && textarea.value.trim() !== '')
          row.toggleAttribute(CUSTOM_ACTIVE, active)
          const checkedText = String(active)
          if (label.getAttribute('aria-checked') !== checkedText) label.setAttribute('aria-checked', checkedText)
          if (active && customSelected.has(row) && role === 'radio') customChoice = true
        }
        surface.toggleAttribute(CUSTOM_CHOICE, customChoice)
      }
      const syncSurfaceChrome = (surface) => {
        const header = surface.querySelector(':scope > header')
        if (header !== null) header.classList.toggle(TITLED, header.querySelector('h2') !== null)
        const pager = surface.querySelector(':scope > footer > div:first-child')
        let pagerIdle = false
        if (pager !== null) {
          const first = pager.querySelector(':scope > button:first-child')
          const last = pager.querySelector(':scope > button:last-child')
          const bothDisabled = first instanceof HTMLButtonElement && last instanceof HTMLButtonElement && first.disabled && last.disabled
          pagerIdle = bothDisabled
          pager.classList.toggle(PAGER_IDLE, bothDisabled)
        }
        const submit = surface.querySelector(':scope > footer > div:last-child > button:not([aria-label]):last-child')
        if (submit !== null) {
          const existing = submit.querySelector(`.${SHORTCUT}`)
          const want = pagerIdle && !submit.disabled
          if (!want) existing?.remove()
          else if (existing === null) submit.append(buildShortcut())
        }
      }
      const onChoice = (event) => {
        if (released || !(event.target instanceof Element)) return
        const surface = event.target.closest(`[${SURFACE}]`)
        if (surface === null) return
        const custom = event.target.closest(CUSTOM_ROW)
        if (custom !== null && surface.contains(custom)) {
          customSelected.add(custom)
          queue(() => {
            if (!custom.isConnected) return
            sync()
            custom.querySelector('textarea')?.focus()
          })
          return
        }
        if (event.target.closest('[data-option-row] > button[role]') === null) return
        for (const row of surface.querySelectorAll(CUSTOM_ROW)) customSelected.delete(row)
        queue(sync)
      }
      const onInput = (event) => {
        if (released || !(event.target instanceof Element)) return
        if (event.target.closest(`[${SURFACE}]`) === null) return
        if (event.target.matches('textarea') || event.target.querySelector?.('textarea') !== null) queue(sync)
      }
      const sync = () => {
        if (released) return
        const seenRows = new Set()
        const seenFrames = new Set()
        for (const frame of document.querySelectorAll(QUESTION)) {
          const placement = place(frame)
          if (placement === null) continue
          seenFrames.add(frame)
          syncCustomAnswers(placement.surface, seenRows, placement)
          syncSurfaceChrome(placement.surface)
        }
        for (const [frame, placement] of [...placements]) {
          if (seenFrames.has(frame)) continue
          releasePlacement(frame, placement)
          placements.delete(frame)
        }
        for (const [row, label] of [...labels]) {
          if (seenRows.has(row)) continue
          label.remove()
          row.removeAttribute(CUSTOM)
          row.removeAttribute(CUSTOM_ACTIVE)
          customSelected.delete(row)
          labels.delete(row)
        }
      }
      const scopeOf = (el) => el instanceof Element && (
        el.closest(QUESTION) !== null
        || el.closest(`[${SURFACE}]`) !== null
        || el.closest(`.${FLOW_ITEM}`) !== null
        || el.matches(FLOW_SLOT)
        || el.closest(FLOW_SLOT) !== null
      )
      const relevantNode = (node) => node instanceof Element && (
        node.matches(QUESTION) || node.querySelector(QUESTION) !== null
        || node.matches(FLOW_SLOT) || node.querySelector(FLOW_SLOT) !== null
        || node.matches(`.${FLOW_ITEM}`) || node.querySelector(`.${FLOW_ITEM}`) !== null
        || node.matches(`[${SURFACE}]`) || node.querySelector(`[${SURFACE}]`) !== null
      )
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          if (scopeOf(record.target)) { relevant = true; break }
          if (record.type === 'childList') {
            for (const node of [...record.addedNodes, ...record.removedNodes]) {
              if (relevantNode(node)) { relevant = true; break }
            }
            if (relevant) break
          }
        }
        if (relevant) sync()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['disabled', 'aria-labelledby'],
      })
      document.addEventListener('click', onChoice)
      document.addEventListener('input', onInput)
      sync()
      return () => {
        released = true
        for (const id of pendingFrames) cancelAnimationFrame(id)
        pendingFrames.clear()
        document.removeEventListener('click', onChoice)
        document.removeEventListener('input', onInput)
        observer.disconnect()
        for (const [frame, placement] of placements) releasePlacement(frame, placement)
        placements.clear()
        for (const [row, label] of labels) {
          label.remove()
          row.removeAttribute(CUSTOM)
          row.removeAttribute(CUSTOM_ACTIVE)
        }
        labels.clear()
        customSelected = new WeakSet()
      }
    }

    /**
     * Composer restyle v1: mark the main composer cards that the current scope
     * covers (hero vs conversation), so the stylesheet can restyle them without
     * touching the host editor, paste, or IME behaviour. Embedded subagent
     * composers are left alone, and phase changes (hero ↔ active) re-mark.
     */
    function installComposerMarks(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const scope = prefs.composerScope
      if (scope !== 'hero' && scope !== 'conversation' && scope !== 'all') return () => {}
      const ATTR = 'data-dsh-jing-composer'
      const ROOT_ATTR = 'data-dsh-jing-composer-root'
      const ROW_VAR = '--dsh-jing-composer-row-h'
      const DOCK_INLINE = 'data-dsh-jing-composer-dock-inline'
      const DOCK_SHIFT = '--dsh-jing-composer-dock-shift'
      const INTERESTING = '[data-composer-card], [data-conversation-content], [data-composer-seat]'
      const watchedRows = new Map()
      const watchedCards = new Set()
      const updateDockInline = (card) => {
        const root = card.parentElement
        if (root === null) return
        if (card.getAttribute(ATTR) !== 'conversation') {
          root.removeAttribute(DOCK_INLINE)
          root.style.removeProperty(DOCK_SHIFT)
          return
        }
        const dock = root.querySelector(':scope > [data-composer-dock]')
        const row = card.querySelector(':scope > [class*="_row"]')
        const tools = row === null ? null : row.querySelector(':scope > [class*="_tools"]')
        const controls = row === null ? null : row.querySelector(':scope > [class*="_trailing"] > [class*="_standardControls"]')
        if (dock === null || tools === null || controls === null) {
          root.removeAttribute(DOCK_INLINE)
          root.style.removeProperty(DOCK_SHIFT)
          return
        }
        const cardRect = card.getBoundingClientRect()
        const toolsRect = tools.getBoundingClientRect()
        const controlsRect = controls.getBoundingClientRect()
        const dockWidth = dock.getBoundingClientRect().width
        const space = controlsRect.left - toolsRect.right
        const need = toolsRect.width + controlsRect.width + dockWidth + 20
        if (dockWidth > 0 && cardRect.width >= need && space >= dockWidth + 8) {
          const shift = (toolsRect.right + controlsRect.left) / 2 - (cardRect.left + cardRect.right) / 2
          root.style.setProperty(DOCK_SHIFT, `${Math.round(shift * 10) / 10}px`)
          root.setAttribute(DOCK_INLINE, '')
        } else {
          root.removeAttribute(DOCK_INLINE)
          root.style.removeProperty(DOCK_SHIFT)
        }
      }
      const rowObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const row = entry.target
          const card = watchedRows.get(row)
          if (card === undefined) continue
          card.style.setProperty(ROW_VAR, `${row.getBoundingClientRect().height}px`)
          updateDockInline(card)
        }
      })
      const cardObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const target = entry.target
          if (!(target instanceof Element)) continue
          const card = target.matches('[data-composer-card]')
            ? target
            : target.parentElement?.querySelector(':scope > [data-composer-card]') ?? null
          if (card instanceof Element) updateDockInline(card)
        }
      })
      const setRowWatch = (card, row) => {
        for (const [watched, owner] of [...watchedRows]) {
          if (owner === card && watched !== row) {
            rowObserver.unobserve(watched)
            watchedRows.delete(watched)
          }
        }
        if (row === null) {
          card.style.removeProperty(ROW_VAR)
          return
        }
        if (!watchedRows.has(row)) {
          watchedRows.set(row, card)
          rowObserver.observe(row, { box: 'border-box' })
        }
        card.style.setProperty(ROW_VAR, `${row.getBoundingClientRect().height}px`)
      }
      const kindOf = (card) => {
        const container = card.closest('[data-conversation-content]')
        if (container === null) return null
        if (container.getAttribute('data-conversation-variant') !== 'main') return null
        const phase = container.getAttribute('data-content-phase')
        if (phase === 'hero') return 'hero'
        if (phase === 'active') return 'conversation'
        return null
      }
      const sync = () => {
        for (const [row, card] of [...watchedRows]) {
          if (!row.isConnected || !card.isConnected) {
            rowObserver.unobserve(row)
            watchedRows.delete(row)
          }
        }
        for (const card of [...watchedCards]) {
          if (!card.isConnected) {
            cardObserver.unobserve(card)
            watchedCards.delete(card)
          }
        }
        for (const card of document.querySelectorAll('[data-composer-card]')) {
          const kind = kindOf(card)
          const want = kind !== null && (scope === 'all' || scope === kind) ? kind : null
          if (want === null) {
            if (card.hasAttribute(ATTR)) card.removeAttribute(ATTR)
          } else if (card.getAttribute(ATTR) !== want) {
            card.setAttribute(ATTR, want)
          }
          const root = card.parentElement
          if (root !== null) {
            if (want === 'conversation') {
              if (root.getAttribute(ROOT_ATTR) !== 'conversation') root.setAttribute(ROOT_ATTR, 'conversation')
            } else if (root.hasAttribute(ROOT_ATTR)) {
              root.removeAttribute(ROOT_ATTR)
            }
          }
          const row = want === 'conversation' ? card.querySelector(':scope > [class*="_row"]') : null
          setRowWatch(card, row)
          if (want === 'conversation') {
            if (!watchedCards.has(card)) {
              watchedCards.add(card)
              cardObserver.observe(card)
            }
            const dock = root?.querySelector(':scope > [data-composer-dock]') ?? null
            if (dock !== null) cardObserver.observe(dock)
            updateDockInline(card)
          } else {
            if (watchedCards.delete(card)) cardObserver.unobserve(card)
            if (root !== null) {
              root.removeAttribute(DOCK_INLINE)
              root.style.removeProperty(DOCK_SHIFT)
            }
          }
        }
      }
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          if (record.type === 'attributes') {
            relevant = true
            break
          }
          for (const node of [...record.addedNodes, ...record.removedNodes]) {
            if (!(node instanceof Element)) continue
            if (node.matches(INTERESTING) || node.querySelector(INTERESTING) !== null) {
              relevant = true
              break
            }
          }
          if (relevant) break
        }
        if (relevant) sync()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-content-phase', 'data-conversation-variant'],
      })
      sync()
      return () => {
        observer.disconnect()
        rowObserver.disconnect()
        cardObserver.disconnect()
        watchedRows.clear()
        watchedCards.clear()
        for (const card of document.querySelectorAll(`[${ATTR}]`)) card.removeAttribute(ATTR)
        for (const root of document.querySelectorAll(`[${ROOT_ATTR}]`)) {
          root.removeAttribute(ROOT_ATTR)
          root.removeAttribute(DOCK_INLINE)
          root.style.removeProperty(DOCK_SHIFT)
        }
        for (const card of document.querySelectorAll('[data-composer-card]')) card.style.removeProperty(ROW_VAR)
      }
    }

    /**
     * Collapse repeated adjacent shortcut keycaps in tooltips — the host's stop
     * shortcut is a double Escape (`Esc Esc`), which otherwise reads like a
     * duplicated keycap. Marks the run's first key with a repeat count and hides
     * the following duplicates; CSS renders "Esc ×2".
     */
    function installKeycapDedup() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const DEDUP = 'data-dsh-jing-keycap-dedup'
      const REPEAT = 'data-dsh-jing-keycap-repeat'
      const sync = () => {
        for (const tooltip of document.querySelectorAll('[role="tooltip"]')) {
          const keys = [...tooltip.querySelectorAll('kbd')]
          for (const key of keys) {
            key.removeAttribute(DEDUP)
            key.removeAttribute(REPEAT)
          }
          let i = 0
          while (i < keys.length) {
            const text = (keys[i].textContent ?? '').trim()
            let j = i + 1
            while (j < keys.length && text !== '' && (keys[j].textContent ?? '').trim() === text) j += 1
            if (j - i > 1) {
              keys[i].setAttribute(REPEAT, String(j - i))
              for (let k = i + 1; k < j; k += 1) keys[k].setAttribute(DEDUP, '')
            }
            i = j
          }
        }
      }
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          for (const node of [...record.addedNodes, ...record.removedNodes]) {
            if (!(node instanceof Element)) continue
            if (node.matches('[role="tooltip"]') || node.querySelector('[role="tooltip"], kbd') !== null) {
              relevant = true
              break
            }
          }
          if (relevant) break
        }
        if (relevant) sync()
      })
      observer.observe(document.body, { subtree: true, childList: true })
      sync()
      return () => {
        observer.disconnect()
        for (const key of document.querySelectorAll(`[${DEDUP}], [${REPEAT}]`)) {
          key.removeAttribute(DEDUP)
          key.removeAttribute(REPEAT)
        }
      }
    }

    function installRunningPin() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const PIN = 'data-dsh-jing-pin'
      const TAIL = 'data-dsh-jing-tail'
      const BOTTOM = '--dsh-jing-running-bottom'
      let queued = false
      let frame = 0
      let marked = null
      let watchedScroller = null
      let watchedCard = null
      let watchedSeat = null
      const sizeObserver = new ResizeObserver(() => queue())
      const clearMark = (row) => {
        if (row === null) return
        row.removeAttribute(PIN)
        row.removeAttribute(TAIL)
        row.style.removeProperty(BOTTOM)
      }
      const update = () => {
        queued = false
        frame = 0
        const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
        const scroller = flow === null ? null : flow.closest('[data-conversation-scroll]')
        const row = flow === null ? null : flow.querySelector('[data-chat-running]')
        if (marked !== null && marked !== row) {
          clearMark(marked)
          marked = null
        }
        if (row === null || scroller === null) return
        if (row.getBoundingClientRect().height === 0) {
          clearMark(row)
          marked = null
          return
        }
        const visibleCards = [...document.querySelectorAll('[data-composer-card]')].filter((card) => {
          const rect = card.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0
        })
        let card = visibleCards.length === 0 ? null
          : visibleCards.reduce((lowest, item) => item.getBoundingClientRect().top > lowest.getBoundingClientRect().top ? item : lowest)
        if (card === null) card = scroller.querySelector('[data-composer-seat]')
        if (card === null) return
        const scRect = scroller.getBoundingClientRect()
        const cardRect = card.getBoundingClientRect()
        const seat = card.matches('[data-composer-seat]') ? card : card.closest('[data-composer-seat]')
        const anchorTop = seat !== null ? seat.getBoundingClientRect().top - 1 : cardRect.top - 17
        const bottom = Math.round(Math.max(0, scRect.bottom - anchorTop))
        row.setAttribute(PIN, '')
        row.style.setProperty(BOTTOM, `${bottom}px`)
        // The seam cover below the row must not paint over rows that follow it
        // (for example a steering message sent during the turn).
        let hasFollowing = false
        const rowRect = row.getBoundingClientRect()
        const followingNodes = [
          ...flow.querySelectorAll('[data-chat-flow-key], [data-message-bubble], [data-pending-steering], [data-submission-echo]'),
          ...(flow.parentElement?.querySelectorAll('.dsh-jing-question-flow-item') ?? []),
        ]
        for (const element of followingNodes) {
          if (row.contains(element)) continue
          const r = element.getBoundingClientRect()
          if (r.height > 0 && r.top >= rowRect.bottom - 1) {
            hasFollowing = true
            break
          }
        }
        if (hasFollowing) row.removeAttribute(TAIL)
        else row.setAttribute(TAIL, '')
        marked = row
        if (watchedScroller !== scroller) {
          if (watchedScroller !== null) sizeObserver.unobserve(watchedScroller)
          watchedScroller = scroller
          sizeObserver.observe(scroller)
        }
        if (watchedCard !== card) {
          if (watchedCard !== null) sizeObserver.unobserve(watchedCard)
          watchedCard = card
          sizeObserver.observe(card)
        }
        if (watchedSeat !== seat) {
          if (watchedSeat !== null) sizeObserver.unobserve(watchedSeat)
          watchedSeat = seat
          if (seat !== null) sizeObserver.observe(seat)
        }
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(update)
      }
      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-chat-following-tail', 'data-chat-running', 'data-expanded', 'data-open', 'hidden', 'data-state'],
      })
      const poll = setInterval(queue, 180)
      document.addEventListener('scroll', queue, true)
      window.addEventListener('resize', queue)
      queue()
      return () => {
        observer.disconnect()
        sizeObserver.disconnect()
        clearInterval(poll)
        document.removeEventListener('scroll', queue, true)
        window.removeEventListener('resize', queue)
        if (frame !== 0) cancelAnimationFrame(frame)
        clearMark(marked)
        marked = null
        watchedScroller = null
        watchedCard = null
        watchedSeat = null
      }
    }

    function installFollowTail() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const ATTR = 'data-dsh-jing-follow-tail'
      const LEFT = '--dsh-jing-follow-tail-left'
      const BOTTOM = '--dsh-jing-follow-tail-bottom'
      let queued = false
      let frame = 0
      let marked = null
      let watchedScroller = null
      let watchedCard = null
      let watchedSeat = null
      const sizeObserver = new ResizeObserver(() => queue())
      const clearMark = (button) => {
        if (button === null) return
        button.removeAttribute(ATTR)
        button.style.removeProperty(LEFT)
        button.style.removeProperty(BOTTOM)
      }
      const update = () => {
        queued = false
        frame = 0
        const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
        const scroller = flow === null ? null : flow.closest('[data-conversation-scroll]')
        const root = flow === null || flow.parentElement === null ? null : flow.parentElement.parentElement
        const slot = root === null ? null : root.nextElementSibling
        const button = slot === null ? null : slot.querySelector('button')
        if (marked !== null && marked !== button) {
          clearMark(marked)
          marked = null
        }
        if (button === null || scroller === null) return
        const visibleCards = [...document.querySelectorAll('[data-composer-card]')].filter((card) => {
          const rect = card.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0
        })
        let card = visibleCards.length === 0 ? null
          : visibleCards.reduce((lowest, item) => item.getBoundingClientRect().top > lowest.getBoundingClientRect().top ? item : lowest)
        if (card === null) card = scroller.querySelector('[data-composer-seat]')
        if (card === null) return
        const scRect = scroller.getBoundingClientRect()
        const cardRect = card.getBoundingClientRect()
        const left = Math.round(scRect.left + scRect.width / 2)
        const pinned = scroller.querySelector('[data-chat-running][data-dsh-jing-pin]')
        const pinnedHeight = pinned === null ? 0 : pinned.getBoundingClientRect().height
        const statusEl = document.querySelector('[data-dsh-jing-composer-status]')
        const statusRect = statusEl === null ? null : statusEl.getBoundingClientRect()
        const bottom = statusRect !== null && statusRect.height > 0
          ? Math.round(Math.max(0, window.innerHeight - statusRect.top + 8))
          : Math.round(Math.max(0, window.innerHeight - cardRect.top) + 12 + (pinned === null ? 0 : pinnedHeight + 13))
        button.setAttribute(ATTR, '')
        button.style.setProperty(LEFT, `${left}px`)
        button.style.setProperty(BOTTOM, `${bottom}px`)
        marked = button
        if (watchedScroller !== scroller) {
          if (watchedScroller !== null) sizeObserver.unobserve(watchedScroller)
          watchedScroller = scroller
          sizeObserver.observe(scroller)
        }
        if (watchedCard !== card) {
          if (watchedCard !== null) sizeObserver.unobserve(watchedCard)
          watchedCard = card
          sizeObserver.observe(card)
        }
        const seat = card.matches('[data-composer-seat]') ? card : card.closest('[data-composer-seat]')
        if (watchedSeat !== seat) {
          if (watchedSeat !== null) sizeObserver.unobserve(watchedSeat)
          watchedSeat = seat
          if (seat !== null) sizeObserver.observe(seat)
        }
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(update)
      }
      const onScroll = () => queue()
      document.addEventListener('scroll', onScroll, true)
      window.addEventListener('resize', queue)
      const observer = new MutationObserver(queue)
      observer.observe(document.body, { childList: true, subtree: true })
      queue()
      return () => {
        document.removeEventListener('scroll', onScroll, true)
        window.removeEventListener('resize', queue)
        observer.disconnect()
        sizeObserver.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        clearMark(marked)
        watchedSeat = null
      }
    }

    /**
     * Process groups fold themselves: a running group stays open; a finished
     * group closes, except the last group of a turn that has not produced its
     * answer yet. A group the reader toggled in its current phase is left alone.
     */
    function installProcessAutoFold() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const GROUPS = '[data-step-process]'
      const HEADER = 'button[data-process-activity]'
      const BODY = '[data-step-process-body]'
      const ANSWER = '[data-chat-flow-kind="assistant-step"]:not([data-turn-process-member])'
      const CLOSED = 'closed'
      const RUNNING = 'running'
      const touched = new WeakMap()
      const pending = new WeakMap()
      let queued = false
      let disposed = false
      let frame = 0
      const frames = new Set()
      const later = (fn) => {
        const id = requestAnimationFrame(() => {
          frames.delete(id)
          if (!disposed) fn()
        })
        frames.add(id)
      }

      const phaseOf = (group) => {
        const header = group.querySelector(HEADER)
        return header !== null && header.querySelector('[data-shimmer]') !== null ? RUNNING : CLOSED
      }
      const hiddenWanted = (group) => {
        if (group.hasAttribute('data-group-expanded-mode')) return null
        if (phaseOf(group) === RUNNING) return false
        const flow = group.closest('[data-chat-flow]')
        const turn = group.getAttribute('data-chat-turn')
        if (flow === null || turn === null) return true
        const sameTurn = [...flow.querySelectorAll(GROUPS)].filter((item) => item.getAttribute('data-chat-turn') === turn)
        const last = sameTurn[sameTurn.length - 1]
        if (last === group) {
          const answered = [...flow.querySelectorAll(ANSWER)].some((row) => row.getAttribute('data-chat-turn') === turn)
          if (!answered) return false
        }
        return true
      }
      const reconcile = () => {
        queued = false
        frame = 0
        for (const group of document.querySelectorAll(GROUPS)) {
          if (!group.isConnected) continue
          const header = group.querySelector(HEADER)
          const body = group.querySelector(BODY)
          if (header === null || body === null) continue
          const phase = phaseOf(group)
          if (touched.get(group) === phase) continue
          const want = hiddenWanted(group)
          if (want === null) continue
          const hidden = body.hasAttribute('hidden')
          if (pending.has(group)) {
            if (hidden === pending.get(group)) pending.delete(group)
            else continue
          }
          if (hidden === want) continue
          const scroller = group.closest('[data-conversation-scroll]')
          const previousTop = scroller === null ? null : scroller.scrollTop
          const atBottom = scroller !== null
            && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25
          pending.set(group, want)
          markFoldBusy(260)
          header.click()
          if (scroller !== null) {
            const restore = () => {
              if (!scroller.isConnected || previousTop === null) return
              const max = scroller.scrollHeight - scroller.clientHeight
              const target = atBottom ? max : previousTop
              if (Math.abs(scroller.scrollTop - target) > 1) scroller.scrollTop = target
            }
            // The host focuses the header inside its click handler, which scrolls the
            // transcript to it; put the position back in the same task and again next frame.
            restore()
            later(() => {
              restore()
              if (document.activeElement === header) header.blur()
            })
          }
        }
      }
      const queue = () => {
        if (disposed || queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }
      const onPress = (event) => {
        if (!event.isTrusted || !(event.target instanceof Element)) return
        const header = event.target.closest(HEADER)
        if (header === null) return
        const group = header.closest(GROUPS)
        if (group !== null) touched.set(group, phaseOf(group))
      }
      document.addEventListener('click', onPress, true)
      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-shimmer', 'data-group-expanded-mode', 'data-chat-flow-kind'],
      })
      reconcile()
      return () => {
        disposed = true
        observer.disconnect()
        document.removeEventListener('click', onPress, true)
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const id of frames) cancelAnimationFrame(id)
        frames.clear()
      }
    }

    /** Long reader messages fold to a 320px cap with a fade and a 展开全文/收起 toggle. */
    function installMessageFold() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const ROW = '[data-chat-flow-kind="user"], [data-chat-flow-kind="steering"], [data-submission-echo]'
      const BUBBLE = '[data-message-bubble]'
      const FOLD = 'data-dsh-jing-message-fold'
      const TOGGLE = 'dsh-jing-message-fold-toggle'
      const CAP = 320
      const FADE = 40
      const choices = new WeakMap()
      const tallBy = new WeakMap()
      const toggles = new Map()
      const owners = new WeakMap()
      let queued = false
      let frame = 0

      const label = (collapsed) => {
        const zh = (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh')
        return collapsed ? (zh ? '展开全文' : 'Show the whole message') : (zh ? '收起' : 'Show less')
      }
      const dropToggle = (bubble) => {
        const toggle = toggles.get(bubble)
        if (toggle === undefined) return
        toggles.delete(bubble)
        owners.delete(toggle)
        toggle.remove()
      }
      const decide = (bubble) => {
        const tall = bubble.scrollHeight >= CAP + FADE
        tallBy.set(bubble, tall)
        return tall
      }
      const apply = (bubble, tall) => {
        const collapsed = tall && choices.get(bubble) !== 'expanded'
        if (collapsed) bubble.setAttribute(FOLD, 'collapsed')
        else bubble.removeAttribute(FOLD)
        if (!tall) {
          dropToggle(bubble)
          return
        }
        let toggle = toggles.get(bubble)
        if (toggle === undefined || !toggle.isConnected) {
          toggle = document.createElement('button')
          toggle.type = 'button'
          toggle.className = TOGGLE
          toggles.set(bubble, toggle)
          owners.set(toggle, bubble)
          bubble.after(toggle)
        }
        const text = label(collapsed)
        if (toggle.textContent !== text) toggle.textContent = text
      }
      const settleBubble = (bubble) => {
        if (!bubble.isConnected) return
        apply(bubble, decide(bubble))
      }
      const reconcile = () => {
        queued = false
        frame = 0
        for (const row of document.querySelectorAll(ROW)) {
          for (const bubble of row.querySelectorAll(BUBBLE)) settleBubble(bubble)
        }
        for (const [bubble] of toggles) {
          if (!bubble.isConnected) dropToggle(bubble)
        }
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }
      const onPress = (event) => {
        if (!(event.target instanceof Element)) return
        const toggle = event.target.closest('.' + TOGGLE)
        if (toggle === null) return
        const bubble = owners.get(toggle)
        if (bubble === undefined) return
        event.preventDefault()
        event.stopPropagation()
        choices.set(bubble, choices.get(bubble) === 'expanded' ? 'collapsed' : 'expanded')
        apply(bubble, tallBy.get(bubble) === true || decide(bubble))
      }
      document.addEventListener('click', onPress, true)
      const observer = new MutationObserver(queue)
      observer.observe(document.body, { childList: true, subtree: true, characterData: true })
      window.addEventListener('resize', queue)
      reconcile()
      return () => {
        document.removeEventListener('click', onPress, true)
        window.removeEventListener('resize', queue)
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const bubble of [...toggles.keys()]) dropToggle(bubble)
        for (const bubble of document.querySelectorAll(`[${FOLD}]`)) bubble.removeAttribute(FOLD)
      }
    }

    /** Replace a process group's header words with a count summary (思考×N · 输出×N …). */
    function installProcessSummary() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const GROUPS = '[data-step-process]'
      const HEADER = 'button[data-process-activity]'
      const CONTENT = '[data-step-process-content]'
      const SUMMARY_CLASS = 'dsh-jing-process-summary'
      const REPLACED = 'data-dsh-jing-summary-replaced'
      const ROLL_ATTR = 'data-dsh-jing-roll'
      const ROLL_MS = 160
      const FIGURES = ['thinking', 'output', 'tool', 'record']
      const states = new WeakMap()
      const active = new Map()
      let queued = false
      let frame = 0

      const zh = () => (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh')
      const templates = () => zh()
        ? {
            full: {
              sep: '，',
              figures: {
                thinking: () => ['执行 ', ' 次思考'], output: () => ['输出 ', ' 段文字'],
                tool: () => ['调用 ', ' 次工具'], record: () => ['记录 ', ' 条'],
              },
            },
            compact: {
              sep: ' · ',
              figures: {
                thinking: () => ['思考×', ''], output: () => ['输出×', ''],
                tool: () => ['工具×', ''], record: () => ['记录×', ''],
              },
            },
          }
        : {
            full: {
              sep: ', ',
              figures: {
                thinking: (n) => ['', n === 1 ? ' thought' : ' thoughts'],
                output: (n) => ['', n === 1 ? ' output' : ' outputs'],
                tool: (n) => ['', n === 1 ? ' tool call' : ' tool calls'],
                record: (n) => ['', n === 1 ? ' record' : ' records'],
              },
            },
            compact: {
              sep: ' · ',
              figures: {
                thinking: () => ['Thinking×', ''], output: () => ['Output×', ''],
                tool: () => ['Tools×', ''], record: () => ['Records×', ''],
              },
            },
          }
      const countsOf = (content) => {
        const counts = { thinking: 0, output: 0, tool: 0, record: 0 }
        for (const row of content.children) {
          const kind = row.getAttribute('data-chat-flow-kind')
          if (kind === null) continue
          if (kind === 'assistant-step') {
            if (row.getAttribute('data-chat-group-part') === 'reasoning') counts.thinking += 1
            else counts.output += 1
          } else if (kind === 'tool-call') counts.tool += 1
          else counts.record += 1
        }
        return counts
      }
      const createPart = (figure) => {
        const el = document.createElement('span')
        el.className = 'dsh-jing-process-summary-part'
        el.setAttribute('data-figure', figure)
        const before = document.createElement('span')
        before.className = 'dsh-jing-process-summary-words'
        const roll = document.createElement('span')
        roll.className = 'dsh-jing-process-summary-roll'
        const sizer = document.createElement('span')
        sizer.className = 'dsh-jing-process-summary-sizer'
        roll.appendChild(sizer)
        const after = document.createElement('span')
        after.className = 'dsh-jing-process-summary-words'
        el.append(before, roll, after)
        return { figure, el, before, roll, sizer, after }
      }
      const setCount = (state, part, count) => {
        const text = String(count)
        if (part.sizer.textContent !== text) part.sizer.textContent = text
        let current = null
        for (const child of part.roll.children) {
          if (child === part.sizer) continue
          const status = child.getAttribute(ROLL_ATTR)
          if (status !== null && status !== 'exit') {
            current = child
            break
          }
        }
        if (current !== null && current.textContent === text) return
        const animate = current !== null && state.settled && !reduceMotion.matches
        if (current !== null) {
          if (animate) {
            current.setAttribute(ROLL_ATTR, 'exit')
            const timer = setTimeout(() => {
              state.timers.delete(timer)
              current.remove()
            }, ROLL_MS)
            state.timers.add(timer)
          } else {
            current.remove()
          }
        }
        const digit = document.createElement('span')
        digit.className = 'dsh-jing-process-summary-digit'
        digit.textContent = text
        digit.setAttribute(ROLL_ATTR, animate ? 'enter' : 'settled')
        part.roll.appendChild(digit)
      }
      const render = (state, counts, form) => {
        const spec = templates()[form]
        let index = 0
        const alive = new Set()
        for (const figure of FIGURES) {
          const count = counts[figure]
          if (count <= 0) continue
          let part = state.parts.get(figure) ?? null
          if (part === null) {
            part = createPart(figure)
            state.parts.set(figure, part)
          }
          const [beforeText, afterText] = spec.figures[figure](count)
          const lead = (index === 0 ? '' : spec.sep) + beforeText
          if (part.before.textContent !== lead) part.before.textContent = lead
          if (part.after.textContent !== afterText) part.after.textContent = afterText
          setCount(state, part, count)
          alive.add(figure)
          index += 1
        }
        for (const [figure, part] of [...state.parts]) {
          if (alive.has(figure)) continue
          part.el.remove()
          state.parts.delete(figure)
        }
        for (const figure of FIGURES) {
          const part = state.parts.get(figure)
          if (part !== undefined) state.span.appendChild(part.el)
        }
        state.form = form
        state.settled = true
      }
      const cleanupGroup = (state) => {
        for (const timer of state.timers) clearTimeout(timer)
        state.timers.clear()
        state.label.removeAttribute(REPLACED)
        state.span.remove()
        active.delete(state.group)
      }
      const reconcile = () => {
        queued = false
        frame = 0
        for (const [group, state] of [...active]) {
          if (group.isConnected) continue
          cleanupGroup(state)
          states.delete(group)
        }
        for (const group of document.querySelectorAll(GROUPS)) {
          if (!group.isConnected) continue
          const header = group.querySelector(HEADER)
          const content = group.querySelector(CONTENT)
          if (header === null || content === null) continue
          const counts = countsOf(content)
          const total = counts.thinking + counts.output + counts.tool + counts.record
          let state = states.get(group)
          if (total === 0) {
            if (state !== undefined) {
              cleanupGroup(state)
              states.delete(group)
            }
            continue
          }
          if (state === undefined) {
            const label = header.querySelector(':scope > :not([aria-hidden="true"])')
            if (label === null) continue
            const span = document.createElement('span')
            span.className = SUMMARY_CLASS
            span.setAttribute('aria-hidden', 'true')
            label.setAttribute(REPLACED, '')
            header.appendChild(span)
            state = { group, label, span, key: '', parts: new Map(), timers: new Set(), form: '', settled: false }
            states.set(group, state)
            active.set(group, state)
          }
          const key = JSON.stringify(counts)
          if (state.key === key) continue
          state.key = key
          render(state, counts, 'full')
          if (header.scrollWidth > header.clientWidth + 1) render(state, counts, 'compact')
        }
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }
      const observer = new MutationObserver(queue)
      observer.observe(document.body, { childList: true, subtree: true, characterData: true })
      reconcile()
      return () => {
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const [group, state] of [...active]) {
          cleanupGroup(state)
          states.delete(group)
        }
        active.clear()
      }
    }

    /**
     * New-text fade (chat-reveal): characters arriving in a streaming container
     * start faint and settle to their own colour. Uses the CSS Custom Highlight
     * API so the streamed text itself is never rewritten. Behaviour after
     * an external MIT-licensed plugin chat-reveal (see NOTICE.md).
     */
    function installChatReveal() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const registry = typeof CSS !== 'undefined' ? CSS.highlights : null
      const HighlightCtor = typeof Highlight === 'function' ? Highlight : null
      if (registry == null || HighlightCtor === null) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      if (reduceMotion.matches) return () => {}
      const STEPS = 8
      const FADE_MS = 240
      const STAGGER_MS = 4.8
      const FIRST_SIGHT_LIMIT = 200
      const REWRITE_LIMIT = 64
      const PREFIX = 'dsh-jing-tok-'
      const RUN_ATTR = 'data-dsh-jing-reveal-run'
      const RUN_COLOR = '--dsh-jing-run-color'
      const CONTAINER = '[data-streaming]'
      const snapshots = new WeakMap()
      const runs = []
      const highlights = new Array(STEPS).fill(null)
      let frame = 0
      let stopped = false

      const markParent = (node) => {
        const parent = node.parentElement
        if (parent === null || parent.hasAttribute(RUN_ATTR)) return
        parent.setAttribute(RUN_ATTR, '')
        parent.style.setProperty(RUN_COLOR, getComputedStyle(parent).color)
      }
      const schedule = () => {
        if (frame !== 0 || stopped) return
        frame = requestAnimationFrame(() => { frame = 0; paint() })
      }
      const paint = () => {
        const at = performance.now()
        const buckets = Array.from({ length: STEPS }, () => [])
        for (let i = runs.length - 1; i >= 0; i -= 1) {
          const run = runs[i]
          if (!run.node.isConnected || run.node.parentElement === null || run.node.parentElement.closest(CONTAINER) === null) {
            runs.splice(i, 1)
            continue
          }
          const age = at - run.bornAt
          if (age >= FADE_MS) {
            runs.splice(i, 1)
            continue
          }
          const step = Math.max(0, Math.min(STEPS - 1, Math.floor((Math.max(age, 0) / FADE_MS) * STEPS)))
          buckets[step].push(run)
        }
        for (let step = 0; step < STEPS; step += 1) {
          let highlight = highlights[step]
          if (buckets[step].length === 0) {
            if (highlight !== null && highlight.size > 0) highlight.clear()
            continue
          }
          if (highlight === null) {
            highlight = new HighlightCtor()
            highlights[step] = highlight
            registry.set(PREFIX + step, highlight)
          } else {
            highlight.clear()
          }
          for (const run of buckets[step]) {
            markParent(run.node)
            try {
              highlight.add(new StaticRange({
                startContainer: run.node, startOffset: run.start,
                endContainer: run.node, endOffset: run.end,
              }))
            } catch {}
          }
        }
        if (runs.length > 0) schedule()
      }
      const addFresh = (entries, from, to) => {
        if (to <= from) return
        // Start every batch from now. A cursor carried across batches drifts
        // into the future under fast streaming (large chunks arriving faster
        // than the stagger budget), leaving text at step 0 (fully transparent)
        // until the cursor catches up.
        const base = performance.now()
        const pieces = []
        let total = 0
        for (const entry of entries) {
          const start = Math.max(from, entry.start)
          const end = Math.min(to, entry.end)
          if (end <= start) continue
          pieces.push({ node: entry.node, start: start - entry.start, end: end - entry.start, length: end - start })
          total += end - start
        }
        if (pieces.length === 0) return
        // Stagger is bounded for the whole batch: one large chunk rendered as many
        // small text nodes must not leave its tail transparent for seconds.
        const spread = Math.min(24, total * STAGGER_MS)
        let offset = 0
        for (const piece of pieces) {
          runs.push({ node: piece.node, start: piece.start, end: piece.end, bornAt: base + (total > 0 ? spread * (offset / total) : 0) })
          offset += piece.length
        }
      }
      const scanContainer = (container) => {
        const previous = snapshots.get(container) ?? null
        const entries = []
        let cur = ''
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode()
        while (node !== null) {
          const start = cur.length
          cur += node.data
          entries.push({ node, start, end: cur.length })
          node = walker.nextNode()
        }
        snapshots.set(container, { text: cur, entries })
        if (previous === null) {
          // A container first seen after install with little text is a new answer:
          // its opening characters count as new. A long one is history (or a
          // re-rendered code block) and is not replayed.
          if (cur.length > 0 && cur.length <= FIRST_SIGHT_LIMIT) addFresh(entries, 0, cur.length)
          return
        }
        const oldText = previous.text
        if (cur === oldText) return
        // Compare the container's whole text, not per-node: a re-rendered node
        // (inline code spans are rebuilt by the streaming markdown parser) whose
        // characters did not move is layout, not new text, and must not fade again.
        let p = 0
        const maxPrefix = Math.min(oldText.length, cur.length)
        while (p < maxPrefix && oldText[p] === cur[p]) p += 1
        let suffix = 0
        while (suffix < oldText.length - p && suffix < cur.length - p
          && oldText[oldText.length - 1 - suffix] === cur[cur.length - 1 - suffix]) suffix += 1
        const oldMiddle = oldText.length - p - suffix
        const newMiddle = cur.length - p - suffix
        if (newMiddle <= 0) return
        if (oldMiddle === 0) {
          if (newMiddle > FIRST_SIGHT_LIMIT) return
          addFresh(entries, p, cur.length - suffix)
          return
        }
        if (oldMiddle * newMiddle > 4096 || newMiddle > REWRITE_LIMIT) return
        addFresh(entries, p, cur.length - suffix)
      }
      const scanAll = () => {
        for (const container of document.querySelectorAll(CONTAINER)) scanContainer(container)
        if (runs.length > 0) paint()
      }
      const observer = new MutationObserver((records) => {
        let inside = false
        for (const record of records) {
          if (record.type === 'attributes') { inside = true; break }
          const target = record.target
          const element = target instanceof Element ? target : target.parentElement
          if (element !== null && (element.matches(CONTAINER) || element.closest(CONTAINER) !== null)) { inside = true; break }
          for (const node of record.addedNodes) {
            if (node instanceof Element && (node.matches(CONTAINER) || node.querySelector(CONTAINER) !== null)) { inside = true; break }
          }
          if (inside) break
        }
        if (inside) scanAll()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-streaming'],
      })
      scanAll()
      return () => {
        stopped = true
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        for (let step = 0; step < STEPS; step += 1) {
          const highlight = highlights[step]
          if (highlight !== null) {
            highlight.clear()
            registry.delete(PREFIX + step)
          }
          highlights[step] = null
        }
        runs.length = 0
        for (const parent of document.querySelectorAll(`[${RUN_ATTR}]`)) {
          parent.removeAttribute(RUN_ATTR)
          parent.style.removeProperty(RUN_COLOR)
        }
      }
    }

    /**
     * Keep the live "深度求索中，用时 …" line in step with what the turn is
     * actually doing: running a command, calling a tool, reading a file, ...
     * The host keeps the row, the whale tail and the running clock; only the
     * default phrase is swapped for the current activity (the host re-renders
     * its own text every second, so the swap is re-applied right after each
     * render, before the browser paints).
     */
    function installRunningStatus() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const RUNNING = '[data-chat-running]'
      const PHRASES = ['深度求索中', 'Deep diving', '深掘り中']
      const zh = () => (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh')
      const wordsOf = () => zh()
        ? {
            read: '正在读取文件', readImage: '正在读取图片', search: '正在搜索代码', write: '正在写入文件',
            edit: '正在编辑文件', commands: '正在运行命令', code: '正在运行代码', webSearch: '正在搜索网页',
            webFetch: '正在访问网页', subagents: '正在协调子智能体', plan: '正在更新计划', questions: '等待你的操作',
            tools: '正在调用工具',
            'preparing.read': '准备读取文件', 'preparing.readImage': '准备读取图片', 'preparing.search': '准备搜索代码',
            'preparing.write': '准备写入文件', 'preparing.edit': '准备编辑文件', 'preparing.commands': '准备运行命令',
            'preparing.code': '准备运行代码', 'preparing.webSearch': '准备搜索网页', 'preparing.webFetch': '准备访问网页',
            'preparing.subagents': '准备协调子智能体', 'preparing.plan': '准备更新计划',
            'preparing.questions': '准备提问', 'preparing.tools': '准备调用工具',
          }
        : {
            read: 'Reading files', readImage: 'Reading images', search: 'Searching code', write: 'Writing files',
            edit: 'Editing files', commands: 'Running commands', code: 'Running code',
            webSearch: 'Searching the web', webFetch: 'Visiting web pages', subagents: 'Coordinating subagents',
            plan: 'Updating the plan', questions: 'Waiting for your action', tools: 'Calling tools',
            'preparing.read': 'Preparing to read files', 'preparing.readImage': 'Preparing to read images',
            'preparing.search': 'Preparing to search code', 'preparing.write': 'Preparing to write files',
            'preparing.edit': 'Preparing to edit files', 'preparing.commands': 'Preparing to run commands',
            'preparing.code': 'Preparing to run code', 'preparing.webSearch': 'Preparing to search the web',
            'preparing.webFetch': 'Preparing to visit web pages', 'preparing.subagents': 'Preparing to coordinate subagents',
            'preparing.plan': 'Preparing to update the plan', 'preparing.questions': 'Preparing questions',
            'preparing.tools': 'Preparing tool calls',
          }
      const activityOf = (name) => {
        if (name === 'read') return 'read'
        if (name === 'read_image') return 'readImage'
        if (name === 'grep' || name === 'glob' || name.endsWith('_inspect')) return 'search'
        if (name === 'write') return 'write'
        if (name === 'edit' || name === 'apply_patch') return 'edit'
        if (['bash', 'pwsh', 'exec_command', 'write_stdin'].includes(name) || name.startsWith('terminal_')) return 'commands'
        if (name === 'run_code' || name === 'cua_run_code') return 'code'
        if (name === 'web_search') return 'webSearch'
        if (name === 'web_fetch') return 'webFetch'
        if (name === 'subagent' || name.startsWith('subagent_')) return 'subagents'
        if (['todo_write', 'create_goal', 'update_goal', 'get_goal'].includes(name)) return 'plan'
        if (name === 'ask_user_question' || name === 'request_user_input') return 'questions'
        return 'tools'
      }
      const STATE_WORDS = ['运行中', 'Running', '実行中', 'corriendo', '正在运行']
      const summaryOf = (row) => {
        if (!(row instanceof HTMLElement)) return ''
        const lines = row.innerText.split('\n').map((line) => line.trim()).filter(Boolean)
        while (lines.length > 0 && STATE_WORDS.includes(lines[0])) lines.shift()
        if (lines.length < 2) return ''
        return lines.slice(1).join(' · ').replace(/\s+/g, ' ').trim()
      }
      const activityNow = () => {
        const flow = document.querySelector('[data-chat-flow]')
        if (flow === null) return null
        const rows = flow.querySelectorAll('[data-tool][data-state], [data-program-call][data-state], [data-variant="others"][data-state], [data-sample][data-state], [data-team-command][data-state]')
        for (let i = rows.length - 1; i >= 0; i -= 1) {
          const row = rows[i]
          const state = row.getAttribute('data-state')
          if (state !== 'running' && state !== 'preparing') continue
          let activity = 'commands'
          if (row.hasAttribute('data-tool')) activity = activityOf(row.getAttribute('data-tool') || '')
          else if (row.hasAttribute('data-program-call')) activity = activityOf(row.getAttribute('data-program-call') || '')
          else if (row.hasAttribute('data-sample')) activity = row.getAttribute('data-sample') === 'bash' ? 'commands' : 'tools'
          return { activity, preparing: state === 'preparing', detail: state === 'running' ? summaryOf(row) : '' }
        }
        return null
      }
      const states = new WeakMap()
      const openStates = new Map()
      // Carried across rebuilt running rows inside a turn: the host builds a
      // fresh row at a step boundary (thinking ends, a tool starts), and the
      // new row should still swap from the previous wording.
      let lastWord
      // Overtime badge: the model has said nothing for this long while the turn waits on it.
      const OVERTIME_MS = 10000
      let waitStart = 0
      let badge = null
      const baseTextNode = (running) => {
        const walker = document.createTreeWalker(running, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode()
        while (node !== null) {
          const parent = node.parentElement
          if (parent !== null
            && parent.closest('[role="status"]') === null
            && parent.closest('[aria-hidden="true"]') === null) return node
          node = walker.nextNode()
        }
        return null
      }
      // Split the host label into an animatable wording span and a static
      // remainder (the ", 用时 X 分 Y 秒 ···" clock suffix), so a wording swap
      // never moves the elapsed time.
      const setupState = (running, state) => {
        const node = baseTextNode(running)
        if (node === null || node.parentElement === null) return false
        const raw = node.data
        const phrase = PHRASES.find((item) => raw.includes(item))
        if (phrase === undefined) return false
        const at = raw.indexOf(phrase)
        const span = document.createElement('span')
        span.setAttribute('data-dsh-jing-status-word', '')
        if (at === 0) node.parentElement.insertBefore(span, node)
        else node.parentElement.insertBefore(span, node.nextSibling)
        state.raw = raw
        state.phrase = phrase
        state.prefix = at === 0
        state.suffixText = at === 0 ? raw.slice(phrase.length) : raw.slice(0, at)
        state.textNode = node
        state.wordSpan = span
        return true
      }
      const sync = (running, state, word) => {
        if (state.textNode === null || state.wordSpan === null) return
        const value = state.textNode.data
        const phrase = PHRASES.find((item) => value.includes(item))
        if (phrase !== undefined) {
          state.raw = value
          state.phrase = phrase
          state.suffixText = state.prefix ? value.slice(phrase.length) : value.slice(0, value.indexOf(phrase))
        }
        const shown = word === null ? state.phrase : word
        if (state.textNode.data !== state.suffixText) state.textNode.data = state.suffixText
        if (state.wordSpan.textContent !== shown) state.wordSpan.textContent = shown
        const full = state.prefix ? shown + state.suffixText : state.suffixText + shown
        for (const element of running.querySelectorAll('[data-shimmer-text]')) {
          if (element.getAttribute('data-shimmer-text') !== full) element.setAttribute('data-shimmer-text', full)
        }
      }
      const beginSwap = (running, state, from, to) => {
        const span = state.wordSpan
        if (span === null || reduceMotion.matches) {
          state.applied = to
          state.swap = null
          sync(running, state, to)
          return
        }
        const swap = {
          from,
          to,
          phase: 'out',
          outAnim: span.animate(
            [
              { transform: 'translateY(0px)', opacity: 1, filter: 'blur(0px)' },
              { transform: 'translateY(-8px)', opacity: 0, filter: 'blur(2px)' },
            ],
            { duration: 120, easing: 'ease-in-out', fill: 'forwards' },
          ),
          inAnim: null,
        }
        state.swap = swap
        sync(running, state, from)
        swap.outAnim.finished.then(() => {
          if (state.swap !== swap || !running.isConnected) return undefined
          swap.phase = 'in'
          state.applied = to
          sync(running, state, to)
          swap.inAnim = span.animate(
            [
              { transform: 'translateY(8px)', opacity: 0, filter: 'blur(2px)' },
              { transform: 'translateY(0px)', opacity: 1, filter: 'blur(0px)' },
            ],
            { duration: 150, easing: 'ease-in-out' },
          )
          return swap.inAnim.finished
        }).then(() => {
          if (state.swap !== swap) return
          try { swap.outAnim.cancel() } catch {}
          if (swap.inAnim !== null) {
            try { swap.inAnim.cancel() } catch {}
          }
          state.swap = null
          const next = state.pending
          state.pending = undefined
          if (running.isConnected && next !== undefined && next !== state.applied) {
            const previous = state.applied
            state.applied = next
            beginSwap(running, state, previous, next)
          } else {
            sync(running, state, state.applied)
          }
        }).catch(() => {
          if (state.swap !== swap) return
          state.swap = null
          try { swap.outAnim.cancel() } catch {}
          if (swap.inAnim !== null) {
            try { swap.inAnim.cancel() } catch {}
          }
        })
      }
      const stateOf = (running) => {
        let state = states.get(running)
        if (state === undefined) {
          state = {
            applied: undefined, swap: null, pending: undefined,
            wordSpan: null, textNode: null, raw: '', phrase: '', prefix: true, suffixText: '',
          }
          states.set(running, state)
          openStates.set(running, state)
        }
        return state
      }
      const restoreState = (running, state) => {
        if (state.swap !== null) {
          try { state.swap.outAnim.cancel() } catch {}
          if (state.swap.inAnim !== null) {
            try { state.swap.inAnim.cancel() } catch {}
          }
          state.swap = null
        }
        if (state.wordSpan !== null) state.wordSpan.remove()
        state.wordSpan = null
        if (state.textNode !== null && state.raw !== '' && state.textNode.isConnected) state.textNode.data = state.raw
        for (const element of running.querySelectorAll('[data-shimmer-text]')) {
          if (state.raw !== '') element.setAttribute('data-shimmer-text', state.raw)
        }
        state.textNode = null
      }
      let badgeAnim = null
      let badgeTimer = 0
      const clearBadgeLeave = () => {
        if (badgeAnim !== null) {
          badgeAnim.onfinish = null
          badgeAnim.oncancel = null
          try { badgeAnim.cancel() } catch {}
          badgeAnim = null
        }
        if (badgeTimer !== 0) {
          clearTimeout(badgeTimer)
          badgeTimer = 0
        }
      }
      const removeBadge = (immediate = false) => {
        const element = badge
        badge = null
        clearBadgeLeave()
        if (element === null || !element.isConnected) return
        if (immediate || reduceMotion.matches) {
          element.remove()
          return
        }
        const anim = element.animate(
          [
            { transform: 'translate(0, 0) scale(1)', opacity: 1, filter: 'blur(0px)' },
            { transform: 'translate(-6px, 6px) scale(0)', opacity: 0, filter: 'blur(2px)' },
          ],
          { duration: 120, easing: 'ease-in' },
        )
        const done = () => {
          if (badgeAnim === anim) badgeAnim = null
          if (badgeTimer !== 0) { clearTimeout(badgeTimer); badgeTimer = 0 }
          element.remove()
        }
        badgeAnim = anim
        anim.onfinish = done
        anim.oncancel = done
        badgeTimer = setTimeout(done, 200)
      }
      const showBadge = (running) => {
        if (badge !== null && badge.isConnected) return
        clearBadgeLeave()
        if (badge !== null) badge.remove()
        const content = running.querySelector('[class*="_runningContent"]') ?? running
        const element = document.createElement('span')
        element.className = 'dsh-jing-wait-badge'
        element.setAttribute('data-dsh-jing-wait-badge', '')
        element.textContent = zh() ? '暂未响应' : 'No response yet'
        content.appendChild(element)
        badge = element
        if (!reduceMotion.matches) {
          element.animate(
            [
              { transform: 'translate(-8px, 8px) scale(0)', opacity: 0, filter: 'blur(2px)' },
              { transform: 'translate(0, 0) scale(1)', opacity: 1, filter: 'blur(0px)' },
            ],
            { duration: 180, easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)' },
          )
        }
      }
      const checkOvertime = (running, act) => {
        if (running === null || running.hasAttribute('data-holding')) {
          waitStart = 0
          removeBadge()
          return
        }
        const flow = running.closest('[data-chat-flow]')
        const idle = act === null
          && document.querySelector('[data-variant="think"][data-state="running"]') === null
          && (flow === null || flow.querySelector('[data-streaming]') === null)
        if (!idle) {
          waitStart = 0
          removeBadge()
          return
        }
        const now = performance.now()
        if (waitStart === 0) waitStart = now
        if (now - waitStart >= OVERTIME_MS) showBadge(running)
      }
      const update = () => {
        const running = document.querySelector(RUNNING)
        if (running === null) {
          lastWord = null
          for (const [element, state] of [...openStates]) {
            if (element.isConnected) restoreState(element, state)
            openStates.delete(element)
          }
          return
        }
        for (const [element, state] of [...openStates]) {
          if (element === running) continue
          if (element.isConnected) restoreState(element, state)
          openStates.delete(element)
        }
        const act = activityNow()
        const table = wordsOf()
        const word = act === null ? null
          : table[(act.preparing ? 'preparing.' : '') + act.activity] ?? table[act.activity] ?? null
        const state = stateOf(running)
        const detail = (() => {
          if (act === null || act.preparing || act.detail === '') return null
          const clean = act.detail.length > 32 ? `${act.detail.slice(0, 31).trimEnd()}…` : act.detail
          if (word === null) return null
          if (act.activity === 'read' || act.activity === 'readImage') return zh() ? `正在读取 ${clean}` : `Reading ${clean}`
          if (act.activity === 'edit') return zh() ? `正在编辑 ${clean}` : `Editing ${clean}`
          if (act.activity === 'write') return zh() ? `正在写入 ${clean}` : `Writing ${clean}`
          return zh() ? `${word}：${clean}` : `${word}: ${clean}`
        })()
        const targetWord = detail ?? word
        checkOvertime(running, act)
        if (state.wordSpan !== null && !state.wordSpan.isConnected) {
          // The host re-rendered its label and dropped the injected span.
          state.wordSpan = null
          if (state.textNode !== null && state.textNode.isConnected && state.textNode.parentElement !== null) {
            const span = document.createElement('span')
            span.setAttribute('data-dsh-jing-status-word', '')
            if (state.prefix) state.textNode.parentElement.insertBefore(span, state.textNode)
            else state.textNode.parentElement.insertBefore(span, state.textNode.nextSibling)
            state.wordSpan = span
          } else {
            state.textNode = null
          }
        }
        if (state.textNode === null && !setupState(running, state)) return
        if (state.applied === undefined && lastWord !== undefined && lastWord !== targetWord) {
          const previousWord = lastWord
          state.applied = targetWord
          lastWord = targetWord
          state.pending = undefined
          beginSwap(running, state, previousWord, targetWord)
          return
        }
        lastWord = targetWord
        if (state.swap !== null) {
          sync(running, state, state.swap.phase === 'out' ? state.swap.from : state.swap.to)
          if (targetWord !== state.swap.to) state.pending = targetWord
          return
        }
        if (state.applied === undefined) {
          state.applied = targetWord
          sync(running, state, targetWord)
          return
        }
        if (state.applied === targetWord) {
          state.pending = undefined
          sync(running, state, targetWord)
          return
        }
        const from = state.applied
        state.applied = targetWord
        state.pending = undefined
        beginSwap(running, state, from, targetWord)
      }
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          const target = record.target
          const element = target instanceof Element ? target : target.parentElement
          if (element !== null && element.closest(RUNNING) !== null) {
            relevant = true
            break
          }
          if (record.type === 'attributes') {
            const name = record.attributeName
            if (name === 'data-state' || name === 'data-tool' || name === 'data-program-call'
              || name === 'hidden' || name === 'data-chat-running') {
              relevant = true
              break
            }
          } else if (record.type === 'childList') {
            for (const node of [...record.addedNodes, ...record.removedNodes]) {
              if (!(node instanceof Element)) continue
              if (node.matches(RUNNING) || node.querySelector(RUNNING) !== null
                || node.matches('[data-tool],[data-program-call],[data-variant="others"]')
                || node.querySelector('[data-tool],[data-program-call],[data-variant="others"]') !== null) {
                relevant = true
                break
              }
            }
            if (relevant) break
          }
        }
        if (relevant) update()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-shimmer-text', 'data-state', 'data-tool', 'data-program-call', 'data-chat-running', 'hidden'],
      })
      const overtimeTimer = setInterval(() => {
        const running = document.querySelector(RUNNING)
        if (running === null) {
          waitStart = 0
          removeBadge()
          return
        }
        checkOvertime(running, activityNow())
      }, 400)
      update()
      return () => {
        clearInterval(overtimeTimer)
        observer.disconnect()
        removeBadge(true)
        for (const [element, state] of [...openStates]) {
          if (element.isConnected) restoreState(element, state)
          openStates.delete(element)
        }
      }
    }

    return {
      inject: ['theme', 'slots', 'locale'],
      apply(ctx) {
        let paletteDispose = null
        let appliedPalette = null
        const applyPalette = (id) => {
          if (id === null) {
            if (paletteDispose !== null) {
              paletteDispose()
              paletteDispose = null
            }
            appliedPalette = null
            return
          }
          if (id === appliedPalette && paletteDispose !== null) return
          if (paletteDispose !== null) {
            paletteDispose()
            paletteDispose = null
            appliedPalette = null
          }
          paletteDispose = ctx.theme.overrideTokens('oh-my-jing', buildThemeTokens(id))
          appliedPalette = id
        }
        ctx.effect(() => {
          const style = document.createElement('style')
          style.id = 'oh-my-jing-style'
          style.setAttribute('data-plugin', 'oh-my-jing')
          style.textContent = CHAT_STYLE
          document.head.appendChild(style)
          const settingsStyle = document.createElement('style')
          settingsStyle.id = 'oh-my-jing-settings-style'
          settingsStyle.setAttribute('data-plugin', 'oh-my-jing')
          settingsStyle.textContent = SETTINGS_STYLE
          document.head.appendChild(settingsStyle)
          return () => {
            style.remove()
            settingsStyle.remove()
            clearTypography()
            clearComposerRestyle()
            document.body.removeAttribute('data-oh-my-jing')
            document.body.removeAttribute('data-dsh-jing-chat-anim')
            document.body.removeAttribute('data-dsh-jing-palette')
            document.body.removeAttribute('data-dsh-jing-process-column')
            document.body.removeAttribute('data-dsh-jing-question-card')
            document.body.removeAttribute('data-dsh-jing-running-color')
          }
        })

        // Feature groups reconcile by preference signature: a setting change
        // disposes and rebuilds only the groups whose effective condition moved,
        // so unrelated user state (touched folds, expanded messages) survives.
        const groups = new Map()
        const applyFeatures = (prefs) => {
          if (prefs.themeEnabled === false) {
            // "Use DSH default": drop every skin token, style hook and chat
            // feature so the host looks/behaves exactly as it does without us.
            // The settings page stays styled through its own stylesheet.
            applyPalette(null)
            for (const group of groups.values()) group.dispose()
            groups.clear()
            clearTypography()
            clearComposerRestyle()
            document.body.removeAttribute('data-oh-my-jing')
            document.body.removeAttribute('data-dsh-jing-chat-anim')
            document.body.removeAttribute('data-dsh-jing-palette')
            document.body.removeAttribute('data-dsh-jing-running-color')
            foldBusyUntil = 0
            return
          }
          document.body.setAttribute('data-oh-my-jing', '')
          document.body.setAttribute('data-dsh-jing-palette', prefs.palette)
          document.body.setAttribute('data-dsh-jing-running-color', prefs.runningColor || 'brand')
          applyTypography(prefs)
          if (prefs.composerScope !== 'off') {
            document.body.setAttribute('data-dsh-jing-composer-scope', prefs.composerScope)
            document.body.setAttribute('data-dsh-jing-composer-gap', prefs.composerBottomGap)
          } else {
            document.body.removeAttribute('data-dsh-jing-composer-scope')
            document.body.removeAttribute('data-dsh-jing-composer-gap')
          }
          applyPalette(prefs.palette)
          const peer = hasChatUxPeer()
          if (prefs.chatAnimations && !peer) document.body.setAttribute('data-dsh-jing-chat-anim', '')
          else document.body.removeAttribute('data-dsh-jing-chat-anim')
          if (!prefs.chatAnimations || peer) foldBusyUntil = 0
          const wanted = [
            ['core', !peer && prefs.chatAnimations ? 'on' : 'off', () => [
              installChatFollow,
              installProcessFollow,
              installFollowTail,
              installRunningPin,
              installFoldGlide,
              installProcessAutoFold,
              installMessageFold,
              installProcessSummary,
              installRowEnter,
            ]],
            ['reasoning', !peer && prefs.chatAnimations ? prefs.reasoningDisplay : 'off', () => [
              () => installReasoningAutoFold(prefs),
              () => installReasoningStream(prefs),
            ]],
            ['chatSend', !peer && prefs.chatAnimations ? `${prefs.chatSend ? 'on' : 'off'}:${prefs.messageEnter}` : 'off', () => [
              () => installChatSend(prefs),
            ]],
            ['chatReveal', !peer && prefs.chatAnimations && prefs.chatReveal !== 'off' ? 'on' : 'off', () => [
              installChatReveal,
            ]],
            ['answerAnchor', !peer && prefs.answerAnchor ? 'on' : 'off', () => [
              () => installAnswerAnchor(prefs),
            ]],
            ['runningStatus', peer ? 'off' : 'on', () => [
              installRunningStatus,
              installComposerRunningStatus,
            ]],
            ['flowPanel', 'on', () => [
              installFlowPanel,
            ]],
            ['composerRestyle', prefs.composerScope === 'off' ? 'off' : prefs.composerScope, () => [
              () => installComposerMarks(prefs),
            ]],
            ['processColumn', prefs.processRows === 'column' ? 'column' : 'off', () => [
              () => {
                document.body.setAttribute('data-dsh-jing-process-column', '')
                return () => document.body.removeAttribute('data-dsh-jing-process-column')
              },
            ]],
            ['questionCard', prefs.questionCard !== false ? 'on' : 'off', () => [
              () => {
                document.body.setAttribute('data-dsh-jing-question-card', '')
                const dispose = installQuestionCard()
                return () => {
                  if (typeof dispose === 'function') dispose()
                  document.body.removeAttribute('data-dsh-jing-question-card')
                }
              },
            ]],
            ['keycapDedup', 'on', () => [
              installKeycapDedup,
            ]],
            ['dockColors', 'on', () => [
              installDockColors,
            ]],
          ]
          for (const [name, signature, installers] of wanted) {
            const current = groups.get(name)
            if (current !== undefined && current.signature === signature) continue
            if (current !== undefined) {
              groups.delete(name)
              current.dispose()
            }
            if (signature === 'off') continue
            const disposers = []
            for (const install of installers()) {
              const dispose = install()
              if (typeof dispose === 'function') disposers.push(dispose)
            }
            groups.set(name, {
              signature,
              dispose: () => {
                for (const dispose of disposers.reverse()) {
                  try { dispose() } catch (error) { console.error('[oh-my-jing] feature cleanup failed', error) }
                }
              },
            })
          }
        }
        ctx.effect(() => {
          try { applyFeatures(getPrefs()) } catch (error) { console.error('[oh-my-jing] init failed', error) }
          const unsubscribe = subscribePrefs((next) => {
            try { applyFeatures(next) } catch (error) { console.error('[oh-my-jing] reconcile failed', error) }
          })
          return () => {
            unsubscribe()
            for (const group of groups.values()) group.dispose()
            groups.clear()
            if (paletteDispose !== null) {
              paletteDispose()
              paletteDispose = null
              appliedPalette = null
            }
          }
        })
        ctx.effect(() => {
          const onStorage = (event) => {
            if (event.key === null || event.key === PREF_STORAGE_KEY) adoptStoredPrefs()
          }
          window.addEventListener('storage', onStorage)
          return () => window.removeEventListener('storage', onStorage)
        })

        // Settings page: registered once under settings.section, which the host
        // renders both in the Settings dialog and on the Plugins detail page.
        ctx.effect(() => ctx.locale.register(SETTINGS_NS, SETTINGS_TEXT))
        if (h !== null) {
          const t = ctx.locale.bind(SETTINGS_NS)
          ctx.slots.inject('settings.section', () => ctx.slots.register({
            name: 'settings.section',
            id: 'oh-my-jing',
            order: 35,
            label: () => t('nav'),
            locale: SETTINGS_NS,
          }, SettingsSection))
        }
      },
    }
  },
})
