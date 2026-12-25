/**
 * Dark-atmosphere e2e: checks the dark-only top glow, card top highlight,
 * hero dot grid + palette line art, glass composer/input with focus glow, and
 * that light mode keeps the host surfaces untouched.
 * Artifacts: .dsh/tmp/e2e/shots/dark-atmosphere-*.png.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const E2E = path.join(HERE, '..', '.dsh', 'tmp', 'e2e')
const SHOTS = path.join(E2E, 'shots')
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const setPrefs = async (page, patch) => {
  await page.evaluate((p) => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    Object.assign(prefs, p)
    localStorage.setItem('oh-my-jing:prefs', JSON.stringify(prefs))
  }, patch)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(800)
}
const alphaOf = (value) => {
  if (value.startsWith('rgb(')) return 1
  const srgb = /color\(srgb [^)]*?\/\s*([0-9.]+)\)/.exec(value)
  if (srgb) return Number(srgb[1])
  const m = /rgba\([^)]*?,\s*([0-9.]+)\)/.exec(value)
  return m ? Number(m[1]) : null
}

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('thinking-short')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)

  const readHero = () => page.evaluate(() => {
    const content = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
    const before = content ? getComputedStyle(content, '::before') : null
    const after = content ? getComputedStyle(content, '::after') : null
    const card = document.querySelector('[data-composer-card]')
    const cs = card ? getComputedStyle(card) : null
    const bodyCs = getComputedStyle(document.body)
    return {
      dark: document.body.hasAttribute('data-ds-dark-theme'),
      glow1: bodyCs.getPropertyValue('--dsh-jing-dark-glow-1').trim(),
      glow2: bodyCs.getPropertyValue('--dsh-jing-dark-glow-2').trim(),
      glass: bodyCs.getPropertyValue('--dsh-jing-dark-glass').trim(),
      art: bodyCs.getPropertyValue('--dsh-jing-hero-art').trim(),
      contentBg: content ? getComputedStyle(content).backgroundImage : null,
      dotBg: before?.backgroundImage ?? null,
      dotMask: before?.maskImage ?? before?.webkitMaskImage ?? null,
      artMask: after?.maskImage ?? after?.webkitMaskImage ?? null,
      artOpacity: after?.opacity ?? null,
      cardBg: cs?.backgroundColor ?? null,
      cardBackdrop: cs?.backdropFilter ?? null,
      cardShadow: cs?.boxShadow ?? null,
    }
  })
  const hero = await readHero()
  check('dark palette provides glow/glass/art vars', hero.dark === true && hero.glow1 !== '' && hero.glow2 !== ''
    && hero.glass !== '' && hero.art.includes('data:image/svg'), { glow1: hero.glow1, glow2: hero.glow2, glass: hero.glass, artLen: hero.art.length })
  check('main canvas keeps layered palette glow (under the flat header)', (hero.contentBg ?? '').includes('radial-gradient'), hero.contentBg)
  check('hero paints fading dot grid', (hero.dotBg ?? '').includes('radial-gradient') && (hero.dotMask ?? '').includes('radial-gradient'), { dotBg: hero.dotBg, dotMask: hero.dotMask })
  check('hero paints low-opacity line art mask', (hero.artMask ?? '').includes('data:image/svg') && Number(hero.artOpacity) >= 0.2 && Number(hero.artOpacity) <= 0.35, { mask: (hero.artMask ?? '').slice(0, 80), opacity: hero.artOpacity })
  check('composer card uses flat dark glass (no shadow)', (hero.cardBg ?? '').startsWith('rgba(')
    && alphaOf(hero.cardBg) < 1 && alphaOf(hero.cardBg) > 0.5
    && (hero.cardBackdrop ?? '').includes('blur(20px)') && hero.cardShadow === 'none', { cardBg: hero.cardBg, backdrop: hero.cardBackdrop, shadow: hero.cardShadow })

  const readCardFocus = () => page.evaluate(() => {
    const card = document.querySelector('[data-composer-card]')
    if (!card) return null
    const c = getComputedStyle(card)
    const before = getComputedStyle(card, '::before')
    return { shadow: c.boxShadow, border: c.borderColor, lineOpacity: before.opacity, lineBg: before.backgroundImage }
  })
  await page.evaluate(async () => { const input = document.querySelector('[data-composer-input]'); if (input) input.blur(); await new Promise((r) => setTimeout(r, 300)) })
  const focusBefore = await readCardFocus()
  await page.locator('[data-composer-input]').focus()
  await page.waitForTimeout(280)
  const focusAfter = await readCardFocus()
  check('composer focus adds 1px linear accent line (no glow)', focusBefore !== null && focusAfter !== null
    && focusBefore.shadow === 'none' && focusAfter.shadow === 'none'
    && focusBefore.lineOpacity === '0' && focusAfter.lineOpacity === '1'
    && (focusAfter.lineBg ?? '').includes('linear-gradient')
    && focusAfter.border !== focusBefore.border, { before: focusBefore, after: focusAfter })
  const sidebar = await page.evaluate(() => {
    const slot = document.querySelector('[data-slot="sidebar"]')
    const root = slot?.querySelector(':scope > div')
    const col = slot?.parentElement
    if (!root || !col) return null
    const r = root.getBoundingClientRect(); const cs = getComputedStyle(root); const cc = getComputedStyle(col)
    return {
      width: Math.round(r.width),
      colBg: cc.backgroundColor, colBgImg: cc.backgroundImage,
      rootBg: cs.backgroundColor, rootBgImg: cs.backgroundImage, rootBackdrop: cs.backdropFilter, rootShadow: cs.boxShadow,
    }
  })
  check('left sidebar uses flat dark glass + 1px divider', sidebar !== null && sidebar.width > 100
    && sidebar.colBgImg === 'none' && sidebar.rootBgImg === 'none'
    && alphaOf(sidebar.rootBg) !== null && alphaOf(sidebar.rootBg) > 0.4 && alphaOf(sidebar.rootBg) < 1
    && (sidebar.rootBackdrop ?? '').includes('blur(18px)') && (sidebar.rootShadow ?? '').includes('inset'), sidebar)
  const header = await page.evaluate(() => {
    const h = document.querySelector('[data-phase] [data-slot="conversation.header"] header[data-window-drag]')
    if (!h) return null
    const c = getComputedStyle(h); const a = getComputedStyle(h, '::after')
    const b = getComputedStyle(document.body, '::before')
    return { bg: c.backgroundColor, bgImg: c.backgroundImage, backdrop: c.backdropFilter, shadow: c.boxShadow, border: c.borderBottomWidth, borderColor: c.borderBottomColor, afterContent: a.content, afterBackdrop: a.backdropFilter, afterMask: a.maskImage ?? a.webkitMaskImage, rimH: b.height, rimBg: b.backgroundImage, rimPos: b.position }
  })
  check('conversation top header uses flat dark glass + global 2px rim', header !== null
    && alphaOf(header.bg) !== null && alphaOf(header.bg) > 0.4 && alphaOf(header.bg) < 1
    && (header.backdrop ?? '').includes('blur(20px)') && header.shadow === 'none'
    && header.border === '1px' && (header.bgImg ?? '').includes('linear-gradient')
    && header.rimH === '2px' && (header.rimBg ?? '').includes('linear-gradient') && header.rimPos === 'fixed'
    && header.afterContent !== 'none' && (header.afterBackdrop ?? '').includes('blur(12px)') && (header.afterMask ?? '').includes('linear-gradient'), header)
  await page.screenshot({ path: path.join(SHOTS, 'dark-atmosphere-hero.png') })

  await setPrefs(page, { composerScope: 'all' })
  const markedHero = await readHero()
  check('marked hero card also glass', markedHero.cardBg.startsWith('rgba(') && alphaOf(markedHero.cardBg) < 1
    && markedHero.cardBackdrop.includes('blur(20px)'), { bg: markedHero.cardBg, backdrop: markedHero.cardBackdrop })

  mock.setScenario('thinking-long')
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('暗色氛围测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-running]', { state: 'attached', timeout: 15000 })
  await page.waitForSelector('[data-variant="think"][data-expanded] [data-open] [data-disclosure-header]', { timeout: 15000 })
  await page.waitForTimeout(500)
  const runningLayers = await page.evaluate(() => {
    const hostRow = document.querySelector('[data-chat-running]')
    const status = document.querySelector('[data-dsh-jing-composer-status]')
    const card = document.querySelector('[data-composer-card]')
    const panel = document.querySelector('.dsh-jing-flow-panel')
    const header = document.querySelector('[data-variant="think"][data-expanded] [data-open] [data-disclosure-header]')
    const cs = (el) => { if (!el) return null; const c = getComputedStyle(el); return { bg: c.backgroundColor, backdrop: c.backdropFilter, display: c.display } }
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { left: Math.round(b.left), top: Math.round(b.top), bottom: Math.round(b.bottom), right: Math.round(b.right) } }
    return {
      host: cs(hostRow), header: cs(header),
      status: r(status), statusText: status?.querySelector('.dsh-jing-composer-status-text')?.textContent ?? null,
      statusIcon: status?.querySelector('[class*="_runningIcon"]') !== null,
      card: r(card), panel: r(panel),
    }
  })
  check('host running row is hidden while composer status mirrors it', runningLayers.host !== null
    && runningLayers.host.display === 'none' && runningLayers.status !== null
    && runningLayers.statusText !== null && runningLayers.statusText.length > 0 && runningLayers.statusIcon === true, runningLayers)
  check('composer status sits left-aligned above the input card', runningLayers.status !== null && runningLayers.card !== null
    && Math.abs(runningLayers.status.left - runningLayers.card.left) <= 3
    && runningLayers.status.bottom <= runningLayers.card.top - 4
    && runningLayers.panel !== null && runningLayers.panel.bottom <= runningLayers.status.top - 6, runningLayers)
  check('thinking header still uses transparent blur in dark glass', runningLayers.header !== null
    && runningLayers.header.bg === 'rgba(0, 0, 0, 0)' && runningLayers.header.backdrop.includes('blur(18px)'), runningLayers)
  await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
  await page.waitForTimeout(800)
  const chat = await page.evaluate(() => {
    const card = document.querySelector('[data-conversation-content][data-content-phase="active"] [data-composer-card]')
    const pill = card?.querySelector('[data-input-scroll]')
    const panel = document.querySelector('.dsh-jing-flow-panel')
    const pcs = pill ? getComputedStyle(pill) : null
    const ccs = card ? getComputedStyle(card) : null
    const panelCs = panel ? getComputedStyle(panel) : null
    return {
      pillBg: pcs?.backgroundColor ?? null,
      pillBackdrop: pcs?.backdropFilter ?? null,
      pillShadow: pcs?.boxShadow ?? null,
      cardBackdrop: ccs?.backdropFilter ?? null,
      contentDotMask: (() => {
        const content = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
        if (!content) return null
        const cs = getComputedStyle(content, '::before')
        return cs.maskImage ?? cs.webkitMaskImage ?? null
      })(),
      panelBg: panelCs?.backgroundImage ?? null,
      panelColor: panelCs?.backgroundColor ?? null,
      panelBackdrop: panelCs?.backdropFilter ?? null,
      panelShadow: panelCs?.boxShadow ?? null,
    }
  })
  check('conversation pill uses flat dark glass (no shadow)', (chat.pillBg ?? '').startsWith('rgba(')
    && alphaOf(chat.pillBg) < 1 && (chat.pillBackdrop ?? '').includes('blur(20px)') && chat.pillShadow === 'none', chat)
  check('transparent conversation card does not blur the whole card', chat.cardBackdrop === 'none', chat.cardBackdrop)
  check('active main background dots fade from the bottom edge', (chat.contentDotMask ?? '').includes('at 50% 68%'), chat.contentDotMask)
  check('flow panel is flat glass (no glow/shadow)', chat.panelBg === 'none'
    && chat.panelShadow === 'none' && alphaOf(chat.panelColor) !== null
    && alphaOf(chat.panelColor) < 1 && alphaOf(chat.panelColor) > 0.4
    && (chat.panelBackdrop ?? '').includes('blur(24px)'), chat)
  await page.screenshot({ path: path.join(SHOTS, 'dark-atmosphere-chat.png') })

  // Add a long turn so the transcript is taller than the viewport, then scroll
  // to the top: the panel must end above the composer with a visible gap.
  mock.setScenario('text-overflow')
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('长对话面板间距测试')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length >= 2, undefined, { timeout: 30000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => { const sc = document.querySelector('[data-conversation-scroll]'); if (sc) sc.scrollTop = 0 })
  await page.waitForTimeout(500)
  const gap = await page.evaluate(() => {
    const panel = document.querySelector('.dsh-jing-flow-panel')
    const card = document.querySelector('[data-composer-card]')
    const seat = document.querySelector('[data-composer-seat]')
    const sc = document.querySelector('[data-conversation-scroll]')
    if (!panel || !card || !seat) return null
    const p = panel.getBoundingClientRect(); const c = card.getBoundingClientRect(); const s = seat.getBoundingClientRect()
    const cs = getComputedStyle(seat)
    return {
      scrollable: sc !== null && sc.scrollHeight - sc.clientHeight > 100,
      scrollTop: Math.round(sc?.scrollTop ?? -1),
      panelBottom: Math.round(p.bottom), cardTop: Math.round(c.top), seatTop: Math.round(s.top),
      gap: Math.round(c.top - p.bottom), panelHeight: Math.round(p.height),
      paddingTop: cs.paddingTop, bg: cs.backgroundColor,
    }
  })
  check('scrolled-up panel leaves a gap above the composer', gap !== null
    && gap.scrollable === true && gap.scrollTop === 0 && gap.panelHeight > 100
    && gap.gap >= 10 && gap.panelBottom <= gap.cardTop - 10 && gap.paddingTop === '16px', gap)
  const fade = await page.evaluate(() => {
    const seat = document.querySelector('[data-composer-seat]')
    if (!seat) return null
    const before = getComputedStyle(seat, '::before')
    return { height: before.height, bg: before.backgroundImage, bottom: before.bottom, pointer: before.pointerEvents }
  })
  check('conversation bottom has a soft content fade above the composer', fade !== null
    && fade.height === '24px' && fade.bg.includes('linear-gradient') && fade.pointer === 'none', fade)
  await page.screenshot({ path: path.join(SHOTS, 'dark-atmosphere-chat-gap.png') })

  // While a slow turn runs, scrolling up must keep the running row pinned
  // above the composer with padding inside the panel edge.
  mock.setScenario('running-hold')
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('运行行滚动吸附测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-running]', { state: 'attached', timeout: 15000 })
  await page.waitForTimeout(500)
  const readStatus = () => page.evaluate(() => {
    const sc = document.querySelector('[data-conversation-scroll]')
    const row = document.querySelector('[data-chat-running]')
    const status = document.querySelector('[data-dsh-jing-composer-status]')
    const panel = document.querySelector('.dsh-jing-flow-panel')
    const card = document.querySelector('[data-composer-card]')
    if (!sc || !row || !status || !panel || !card) return null
    const r = (el) => { const b = el.getBoundingClientRect(); return { left: Math.round(b.left), top: Math.round(b.top), bottom: Math.round(b.bottom), height: Math.round(b.height) } }
    const sr = r(status); const pr = r(panel); const cr = r(card)
    return {
      scrollTop: Math.round(sc.scrollTop),
      hostDisplay: getComputedStyle(row).display,
      statusTop: sr.top, statusBottom: sr.bottom, statusLeft: sr.left, statusHeight: sr.height,
      panelBottom: pr.bottom, cardTop: cr.top, cardLeft: cr.left,
      text: status.querySelector('.dsh-jing-composer-status-text')?.textContent ?? null,
      columnPadBottom: (() => { const col = document.querySelector('[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])'); return col ? getComputedStyle(col).paddingBottom : null })(),
    }
  })
  const tailStatus = await readStatus()
  check('running status attaches to the input card at the tail', tailStatus !== null
    && tailStatus.hostDisplay === 'none' && Math.abs(tailStatus.statusLeft - tailStatus.cardLeft) <= 3
    && tailStatus.statusBottom <= tailStatus.cardTop - 4
    && tailStatus.panelBottom <= tailStatus.statusTop - 6
    && tailStatus.text !== null && tailStatus.text.length > 0 && tailStatus.columnPadBottom === '28px', tailStatus)
  await page.evaluate(() => { const sc = document.querySelector('[data-conversation-scroll]'); if (sc) sc.scrollTop = 0 })
  await page.waitForTimeout(450)
  const scrolledStatus = await readStatus()
  check('running status stays with the input card when scrolled up', scrolledStatus !== null
    && scrolledStatus.scrollTop === 0 && scrolledStatus.hostDisplay === 'none'
    && Math.abs(scrolledStatus.statusTop - tailStatus.statusTop) <= 2
    && scrolledStatus.statusBottom <= scrolledStatus.cardTop - 4
    && scrolledStatus.panelBottom <= scrolledStatus.statusTop - 6, scrolledStatus)
  await page.screenshot({ path: path.join(SHOTS, 'dark-atmosphere-chat-running-scroll.png') })
  await page.waitForFunction(() => document.querySelector('[data-chat-running]') === null, undefined, { timeout: 15000 })
  await page.waitForTimeout(300)

  await setPrefs(page, { palette: 'gemini' })
  const gemini = await readHero()
  check('gemini switches glow/glass/art vars', gemini.glow1 === 'rgba(100, 75, 180, 0.22)' && gemini.glass === 'rgba(26, 22, 36, 0.72)'
    && gemini.art !== hero.art, { glow1: gemini.glow1, glass: gemini.glass, artChanged: gemini.art !== hero.art })
  await setPrefs(page, { palette: 'kimi' })
  const kimi = await readHero()
  check('kimi switches glow/glass/art vars', kimi.glow1 === 'rgba(122, 114, 184, 0.22)' && kimi.glass === 'rgba(24, 28, 39, 0.72)'
    && kimi.art !== gemini.art && kimi.art !== hero.art, { glow1: kimi.glow1, glass: kimi.glass })

  // Light mode: tinted wash + etched dots, frosted white glass, tinted shadows.
  const lightContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'light' })
  const lightPage = await lightContext.newPage()
  lightPage.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await lightPage.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await lightPage.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await lightPage.waitForTimeout(800)
  const light = await lightPage.evaluate(() => {
    const root = document.querySelector('[data-phase]')
    const content = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
    const before = content ? getComputedStyle(content, '::before') : null
    const card = document.querySelector('[data-composer-card]')
    const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
    const slot = document.querySelector('[data-slot="sidebar"]')
    const sidebar = slot?.querySelector(':scope > div')
    const sidebarCol = slot?.parentElement
    const cs = (el) => (el ? getComputedStyle(el) : null)
    const cc = cs(card); const hc = cs(header); const sc = cs(sidebar); const colcs = cs(sidebarCol)
    return {
      dark: document.body.hasAttribute('data-ds-dark-theme'),
      rootWash: cs(root)?.backgroundImage ?? null,
      contentBg: content ? getComputedStyle(content).backgroundImage : null,
      dotBg: before?.backgroundImage ?? null,
      dotMask: before?.maskImage ?? before?.webkitMaskImage ?? null,
      cardBg: cc?.backgroundColor ?? null, cardBackdrop: cc?.backdropFilter ?? null, cardShadow: cc?.boxShadow ?? null,
      headerBg: hc?.backgroundColor ?? null, headerBackdrop: hc?.backdropFilter ?? null, headerShadow: hc?.boxShadow ?? null,
      sidebarBg: sc?.backgroundColor ?? null, sidebarBackdrop: sc?.backdropFilter ?? null,
      sidebarColBg: colcs?.backgroundImage ?? null,
    }
  })
  check('light canvas keeps flat tint + layered washes + etched dot grid', light.dark === false
    && (light.rootWash ?? '').includes('linear-gradient')
    && (light.contentBg ?? '').includes('radial-gradient')
    && (light.dotBg ?? '').includes('radial-gradient') && (light.dotMask ?? '').includes('72%'), light)
  check('light cards, header and sidebar use flat frosted glass', light.dark === false
    && (light.cardBg ?? '').startsWith('rgba(') && alphaOf(light.cardBg) < 1 && alphaOf(light.cardBg) > 0.4
    && (light.cardBackdrop ?? '').includes('blur(20px)') && light.cardShadow === 'none'
    && (light.headerBg ?? '').startsWith('rgba(') && (light.headerBackdrop ?? '').includes('blur(24px)')
    && (light.sidebarBg ?? '').startsWith('rgba(') && (light.sidebarBackdrop ?? '').includes('blur(20px)')
    && light.sidebarColBg === 'none', light)
  await lightPage.screenshot({ path: path.join(SHOTS, 'dark-atmosphere-light-hero.png') })
  await lightContext.close()

  check('no console errors', consoleErrors.length === 0, consoleErrors)
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
