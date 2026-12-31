/**
 * Font feature e2e: sends a markdown-rich turn and checks the real chat DOM
 * (heading, paragraph, strong, table, inline code, code block) under custom
 * font stacks + scheme, host user-font fallback, and theme-off restoration.
 * Artifacts: .dsh/tmp/e2e/shots/fonts-chat.png and fonts-summary.json.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const SHOTS = artifactDir
const consoleErrors = []
const checks = []
const check = (name, ok, detail) => {
  checks.push({ name, ok: Boolean(ok), ...(detail === undefined ? {} : { detail }) })
  if (!ok) console.error(`FAIL ${name}: ${JSON.stringify(detail)}`)
}
const setPrefs = async (page, patch) => {
  await patchHostPrefs(page, patch)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(800)
}
const readFonts = (page) => page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel)
    if (el === null) return null
    const cs = getComputedStyle(el)
    return { font: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight }
  }
  const body = getComputedStyle(document.body)
  return {
    attrs: ['prose', 'ui', 'code'].map((k) => document.body.hasAttribute(`data-dsh-jing-font-${k}`)),
    uiVar: body.getPropertyValue('--dsw-font-family').trim(),
    codeVar: body.getPropertyValue('--ds-font-family-code').trim(),
    p: pick('[data-conversation-scroll] p'),
    h1: pick('[data-conversation-scroll] h1'),
    strong: pick('[data-conversation-scroll] strong'),
    th: pick('[data-conversation-scroll] th'),
    td: pick('[data-conversation-scroll] td'),
    inlineCode: pick('[data-conversation-scroll] :not(pre) > code'),
    blockCode: pick('[data-conversation-scroll] pre code'),
    faceStyle: document.getElementById('oh-my-jing-font-face-style') !== null,
  }
})
let mock
let host
let browser
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  mock.setScenario('fonts-markdown')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('字体渲染测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 30000 })
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll] h1') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(600)
  await setPrefs(page, { themeEnabled: false })
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll] h1') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(300)
  const hostHeading = await page.evaluate(() => {
    const h1 = document.querySelector('[data-conversation-scroll] h1')
    const strong = document.querySelector('[data-conversation-scroll] strong')
    const cs = h1 ? getComputedStyle(h1) : null
    return cs === null ? null : {
      size: cs.fontSize,
      weight: cs.fontWeight,
      strongWeight: strong ? getComputedStyle(strong).fontWeight : null,
    }
  })
  await setPrefs(page, { themeEnabled: true, fontScheme: 'serif', fontProse: 'LXGW WenKai', fontUi: 'Inter', fontCode: 'JetBrains Mono' })
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll] h1') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(600)
  const typography = await page.evaluate(() => {
    const md = document.querySelector('[data-conversation-scroll] [class*="_markdown"]')
    const q = (sel) => md?.querySelector(sel) ?? null
    const cs = (el) => el ? getComputedStyle(el) : null
    const p = q('p'); const h1 = q('h1'); const h4 = q('h4'); const pre = q('pre'); const link = q('a')
    const clock = document.querySelector('[data-chat-flow] [data-clock]')
    const cell = q('td')
    const rect = (el) => el ? el.getBoundingClientRect() : null
    const pRect = rect(p); const mdRect = rect(md); const preRect = rect(pre)
    const probe = document.createElement('span')
    probe.style.color = 'var(--dsw-alias-link)'
    document.body.appendChild(probe)
    const linkExpected = getComputedStyle(probe).color
    probe.remove()
    let wide = null
    if (md !== null) {
      const holder = document.createElement('div')
      holder.style.cssText = 'position:absolute;visibility:hidden;width:1000px;left:-9999px;top:0'
      const clone = md.cloneNode(true)
      holder.appendChild(clone)
      document.body.appendChild(holder)
      const wp = clone.querySelector('p'); const wpre = clone.querySelector('pre')
      wide = { pW: wp ? wp.getBoundingClientRect().width : null, preW: wpre ? wpre.getBoundingClientRect().width : null }
      holder.remove()
    }
    return {
      h1Wrap: cs(h1)?.textWrap ?? null,
      pWrap: cs(p)?.textWrap ?? null,
      h1Tracking: cs(h1)?.letterSpacing ?? null,
      h4Margin: h4 ? { top: cs(h4).marginTop, bottom: cs(h4).marginBottom } : null,
      pMaxWidth: cs(p)?.maxWidth ?? null,
      pW: pRect?.width ?? null, mdW: mdRect?.width ?? null, preW: preRect?.width ?? null,
      wide,
      pColor: cs(p)?.color ?? null,
      linkColor: cs(link)?.color ?? null, linkExpected,
      linkDeco: cs(link)?.textDecorationColor ?? null,
      clockNumeric: clock ? cs(clock).fontVariantNumeric : null,
      cellNumeric: cell ? cs(cell).fontVariantNumeric : null,
    }
  })
  check('typography: balanced headings, pretty paragraphs and tighter h4 rhythm',
    typography.h1Wrap === 'balance' && typography.pWrap === 'pretty'
    && typography.h1Tracking === '-0.2px'
    && typography.h4Margin !== null && typography.h4Margin.top === '20px' && typography.h4Margin.bottom === '8px', typography)
  check('typography: prose fills the normal column and caps only wide columns near 60em while code stays full width',
    typography.pW !== null && typography.mdW !== null && typography.preW !== null
    && typography.pMaxWidth === 'min(100%, 840px)'
    && Math.abs(typography.pW - typography.mdW) <= 1
    && typography.preW >= typography.mdW - 6
    && typography.wide !== null && typography.wide.pW !== null && typography.wide.preW !== null
    && Math.abs(typography.wide.pW - 840) <= 1 && typography.wide.preW >= 990, typography)
  check('typography: markdown links use the theme link colour while body text stays ink',
    typography.linkColor !== null && typography.linkColor === typography.linkExpected
    && typography.pColor !== null && typography.linkColor !== typography.pColor
    && typography.linkDeco !== null && typography.linkDeco.includes('0.55'), typography)
  check('typography: clocks and table cells use tabular numerals',
    typography.clockNumeric === 'tabular-nums' && typography.cellNumeric === 'tabular-nums', typography)
  const on = await readFonts(page)
  check('font attrs on', on.attrs.every(Boolean), on.attrs)
  check('UI stack custom + host fallback', on.uiVar.startsWith("'Inter', ") && on.uiVar.includes('PingFang SC') === true, on.uiVar)
  check('code stack custom + host fallback', on.codeVar.startsWith("'JetBrains Mono', ") && on.codeVar.includes('SF Mono') === true, on.codeVar)
  check('paragraph uses prose stack', on.p !== null && on.p.font.startsWith('"LXGW WenKai", Georgia'), on.p)
  check('heading uses prose stack', on.h1 !== null && on.h1.font.startsWith('"LXGW WenKai", Georgia'), on.h1)
  check('heading keeps host size/weight', on.h1 !== null && hostHeading !== null && on.h1.size === hostHeading.size && on.h1.weight === hostHeading.weight, { on: on.h1, host: hostHeading })
  check('strong uses prose stack', on.strong !== null && on.strong.font.startsWith('"LXGW WenKai", Georgia'), on.strong)
  check('table cells use prose stack', on.th !== null && on.td !== null && on.th.font.startsWith('"LXGW WenKai", Georgia') && on.td.font.startsWith('"LXGW WenKai", Georgia'), { th: on.th, td: on.td })
  check('inline code uses code stack', on.inlineCode !== null && on.inlineCode.font.startsWith('"JetBrains Mono", '), on.inlineCode)
  check('code block uses code stack', on.blockCode !== null && on.blockCode.font.startsWith('"JetBrains Mono", '), on.blockCode)
  await page.screenshot({ path: path.join(SHOTS, 'fonts-chat.png') })

  // Host's own user-font setting must survive ahead of the default stack.
  const hostFallback = await page.evaluate(() => {
    document.body.style.setProperty('--dsh-font-family-text', "'HostText'")
    document.body.style.setProperty('--dsh-font-family-code', "'HostCode'")
    const cs = getComputedStyle(document.body)
    const out = {
      ui: cs.getPropertyValue('--dsw-font-family').trim(),
      code: cs.getPropertyValue('--ds-font-family-code').trim(),
    }
    document.body.style.removeProperty('--dsh-font-family-text')
    document.body.style.removeProperty('--dsh-font-family-code')
    return out
  })
  check('UI keeps host user list + CJK fallback', hostFallback.ui.includes("'Inter', 'HostText'") && hostFallback.ui.includes('PingFang SC'), hostFallback.ui)
  check('code keeps host user list + fallback', hostFallback.code.includes("'JetBrains Mono', 'HostCode'") && hostFallback.code.includes('SF Mono'), hostFallback.code)

  // Bundled Sarasa Mono SC subset: original family name expands to the bundled
  // alias first, both weights load from the host route, rare glyphs fall back.
  await setPrefs(page, { fontProse: 'Sarasa Mono SC' })
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll] h1') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(300)
  const bundled = await page.evaluate(async () => {
    const style = document.getElementById('oh-my-jing-font-face-style')
    const loadedRegular = await document.fonts.load('16px "OhMyJing Sarasa Mono SC"', '中文Aa')
    const loadedBold = await document.fonts.load('700 16px "OhMyJing Sarasa Mono SC"', '中文Aa')
    const faces = [...document.fonts]
      .filter((face) => face.family.replace(/["']/g, '') === 'OhMyJing Sarasa Mono SC')
      .map((face) => ({ weight: face.weight, status: face.status }))
    const p = document.querySelector('[data-conversation-scroll] p')
    const strong = document.querySelector('[data-conversation-scroll] strong')
    const body = getComputedStyle(document.body)
    const res = await fetch(new URL('oh-my-jing/fonts/sarasa-mono-sc-400-52308bdd.woff2', document.baseURI))
    const bytes = await res.arrayBuffer()
    return {
      styleExists: style !== null,
      styleText: style?.textContent ?? '',
      loaded: loadedRegular.length > 0 && loadedBold.length > 0,
      checkRegular: document.fonts.check('16px "OhMyJing Sarasa Mono SC"', '中文Aa'),
      checkBold: document.fonts.check('700 16px "OhMyJing Sarasa Mono SC"', '中文Aa'),
      faces,
      proseVar: body.getPropertyValue('--dsh-jing-font-prose').trim(),
      pFont: p ? getComputedStyle(p).fontFamily : null,
      strongWeight: strong ? getComputedStyle(strong).fontWeight : null,
      strongFont: strong ? getComputedStyle(strong).fontFamily : null,
      route: { status: res.status, type: res.headers.get('content-type'), size: bytes.byteLength },
    }
  })
  check('bundled font face style and expanded stack', bundled.styleExists
    && bundled.styleText.includes("font-family: 'OhMyJing Sarasa Mono SC'")
    && bundled.styleText.includes('font-weight: 400') && bundled.styleText.includes('font-weight: 700')
    && bundled.proseVar.startsWith("'OhMyJing Sarasa Mono SC', 'Sarasa Mono SC', Georgia"), bundled)
  check('bundled Sarasa subset loads Regular and Bold from host route', bundled.loaded && bundled.checkRegular && bundled.checkBold
    && bundled.faces.some((face) => face.weight === '400' && face.status === 'loaded')
    && bundled.faces.some((face) => face.weight === '700' && face.status === 'loaded')
    && bundled.route.status === 200 && bundled.route.type === 'font/woff2' && bundled.route.size > 1500000, bundled)
  check('bundled prose stack drives paragraph and bold text', bundled.pFont !== null
    && bundled.pFont.startsWith('"OhMyJing Sarasa Mono SC", "Sarasa Mono SC", Georgia')
    && hostHeading !== null && hostHeading.strongWeight !== null
    && Number(bundled.strongWeight) === Number(hostHeading.strongWeight) && bundled.strongFont !== null
    && bundled.strongFont.startsWith('"OhMyJing Sarasa Mono SC"'), bundled)
  await page.screenshot({ path: path.join(SHOTS, 'fonts-bundled.png') })

  // Bundled variable fonts: Noto Sans SC (UI, wght 100..900) and Fira Code
  // (code, wght 300..700) expand the same way and load from the host route.
  await setPrefs(page, { fontUi: 'Noto Sans SC', fontCode: 'Fira Code' })
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll] h1') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(300)
  const bundledVf = await page.evaluate(async () => {
    const style = document.getElementById('oh-my-jing-font-face-style')
    const firaRegular = await document.fonts.load('400 16px "OhMyJing Fira Code"', 'const x = 1')
    const firaBold = await document.fonts.load('700 16px "OhMyJing Fira Code"', 'const x = 1')
    const notoRegular = await document.fonts.load('400 16px "OhMyJing Noto Sans SC"', '中文Aa')
    const notoSemi = await document.fonts.load('600 16px "OhMyJing Noto Sans SC"', '中文Aa')
    const faces = [...document.fonts].map((face) => ({
      family: face.family.replace(/["']/g, ''), weight: face.weight, status: face.status,
    }))
    const body = getComputedStyle(document.body)
    const inlineCode = document.querySelector('[data-conversation-scroll] :not(pre) > code')
    const resNoto = await fetch(new URL('oh-my-jing/fonts/noto-sans-sc-vf-e60598ef.woff2', document.baseURI))
    const notoBytes = (await resNoto.arrayBuffer()).byteLength
    const resFira = await fetch(new URL('oh-my-jing/fonts/fira-code-vf-408e876a.woff2', document.baseURI))
    const firaBytes = (await resFira.arrayBuffer()).byteLength
    return {
      styleText: style?.textContent ?? '',
      loaded: firaRegular.length > 0 && firaBold.length > 0 && notoRegular.length > 0 && notoSemi.length > 0,
      checkFira: document.fonts.check('700 16px "OhMyJing Fira Code"', 'const x = 1'),
      checkNoto: document.fonts.check('600 16px "OhMyJing Noto Sans SC"', '中文Aa'),
      faces,
      ui: body.getPropertyValue('--dsw-font-family').trim(),
      code: body.getPropertyValue('--ds-font-family-code').trim(),
      inlineCodeFont: inlineCode ? getComputedStyle(inlineCode).fontFamily : null,
      routes: [
        { status: resNoto.status, type: resNoto.headers.get('content-type'), size: notoBytes },
        { status: resFira.status, type: resFira.headers.get('content-type'), size: firaBytes },
      ],
    }
  })
  check('bundled variable fonts: Noto Sans SC UI and Fira Code code stacks load', bundledVf.loaded && bundledVf.checkFira && bundledVf.checkNoto
    && bundledVf.styleText.includes("font-family: 'OhMyJing Fira Code'") && bundledVf.styleText.includes('font-weight: 300 700')
    && bundledVf.styleText.includes("font-family: 'OhMyJing Noto Sans SC'") && bundledVf.styleText.includes('font-weight: 100 900')
    && bundledVf.ui.replace(/["']/g, '').startsWith('OhMyJing Noto Sans SC, Noto Sans SC, ')
    && bundledVf.code.replace(/["']/g, '').startsWith('OhMyJing Fira Code, Fira Code, ')
    && bundledVf.faces.some((face) => face.family === 'OhMyJing Fira Code' && face.status === 'loaded')
    && bundledVf.faces.some((face) => face.family === 'OhMyJing Noto Sans SC' && face.status === 'loaded')
    && bundledVf.routes.every((route) => route.status === 200 && route.type === 'font/woff2')
    && bundledVf.routes[0].size > 2000000 && bundledVf.routes[1].size > 100000
    && bundledVf.inlineCodeFont !== null && bundledVf.inlineCodeFont.startsWith('"OhMyJing Fira Code"'), bundledVf)
  await page.screenshot({ path: path.join(SHOTS, 'fonts-bundled-vf.png') })

  // Theme off: fonts return to the host stack, attributes are cleared.
  await setPrefs(page, { themeEnabled: false })
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll] h1') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(400)
  const off = await readFonts(page)
  check('theme off clears font attrs', off.attrs.every((x) => x === false), off.attrs)
  check('theme off returns paragraph font', off.p !== null && !off.p.font.includes('LXGW WenKai') && off.p.font.includes('-apple-system'), off.p)
  check('theme off returns heading font', off.h1 !== null && !off.h1.font.includes('LXGW WenKai'), off.h1)
  check('theme off returns code font', off.blockCode !== null && off.blockCode.font.startsWith('"SF Mono"'), off.blockCode)
  check('theme off removes bundled font-face style', off.faceStyle === false, { faceStyle: off.faceStyle })
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  fs.writeFileSync(path.join(SHOTS, 'fonts-summary.json'), JSON.stringify({ checks, on, off, consoleErrors }, null, 2))
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  if (mock) mock.stop?.()
}
