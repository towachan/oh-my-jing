/**
 * Light theme e2e: pastel wash + etched dots, white porcelain/frosted panel,
 * acrylic header/sidebar/composer pill, tinted shadows across palettes.
 * Artifacts: .dsh/tmp/e2e/shots/light-atmosphere-*.png.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = path.join(HERE, '..', '.dsh', 'tmp', 'e2e', 'shots')
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const alphaOf = (text) => { const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(text ?? ''); return m ? Number(m[1]) : null }
const setPrefs = async (page, patch) => {
  await page.evaluate((p) => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ ...prefs, ...p }))
  }, patch)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 30000 })
  await page.waitForTimeout(600)
}
const readSurfaces = (page) => page.evaluate(() => {
  const cs = (el) => (el ? getComputedStyle(el) : null)
  const panel = document.querySelector('.dsh-jing-flow-panel')
  const pill = document.querySelector('[data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]') ?? document.querySelector('[data-composer-card]')
  const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
  const slot = document.querySelector('[data-slot="sidebar"]')
  const sidebar = slot?.querySelector(':scope > div')
  const content = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
  const contentAfter = content ? getComputedStyle(content, '::after') : null
  const column = document.querySelector('[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])')
  const columnCs = column ? getComputedStyle(column) : null
  const sidebarAfter = sidebar ? getComputedStyle(sidebar, '::after') : null
  const headerAfter = header ? getComputedStyle(header, '::after') : null
  const bodyBefore = getComputedStyle(document.body, '::before')
  const seat = document.querySelector('[data-composer-seat]')
  const seatCs = seat ? getComputedStyle(seat) : null
  const pc = cs(panel); const qc = cs(pill); const hc = cs(header); const sc = cs(sidebar)
  return {
    panelBg: pc?.backgroundColor ?? null, panelBackdrop: pc?.backdropFilter ?? null, panelShadow: pc?.boxShadow ?? null,
    panelBorder: pc?.borderColor ?? null,
    pillBg: qc?.backgroundColor ?? null, pillBackdrop: qc?.backdropFilter ?? null, pillShadow: qc?.boxShadow ?? null,
    headerBg: hc?.backgroundColor ?? null, headerBackdrop: hc?.backdropFilter ?? null,
    headerShadow: hc?.boxShadow ?? null,
    headerAfterContent: headerAfter?.content ?? null,
    headerAfterBackdrop: headerAfter?.backdropFilter ?? null,
    headerAfterMask: headerAfter?.maskImage ?? headerAfter?.webkitMaskImage ?? null,
    rimH: bodyBefore?.height ?? null,
    rimBg: bodyBefore?.backgroundImage ?? null,
    rimPos: bodyBefore?.position ?? null,
    seatBg: seatCs?.backgroundColor ?? null,
    seatBackdrop: seatCs?.backdropFilter ?? null,
    sidebarBg: sc?.backgroundColor ?? null, sidebarBackdrop: sc?.backdropFilter ?? null,
    contentLineMask: contentAfter?.maskImage ?? contentAfter?.webkitMaskImage ?? null,
    contentLineOpacity: contentAfter?.opacity ?? null,
    contentLinePosition: contentAfter?.maskPosition ?? contentAfter?.webkitMaskPosition ?? null,
    contentLineSize: contentAfter?.maskSize ?? contentAfter?.webkitMaskSize ?? null,
    sidebarLineMask: sidebarAfter?.maskImage ?? sidebarAfter?.webkitMaskImage ?? null,
    sidebarLineOpacity: sidebarAfter?.opacity ?? null,
    columnLineBg: columnCs?.backgroundImage ?? null,
    columnLineAttachment: columnCs?.backgroundAttachment ?? null,
  }
})

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('text-overflow')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'light' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => { localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ composerScope: 'all' })) })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(600)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('浅色氛围测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
  await page.waitForTimeout(700)

  const deepseek = await readSurfaces(page)
  check('light flow panel is flat frosted glass (no shadow)', deepseek.panelBg === 'rgba(255, 255, 255, 0.48)'
    && (deepseek.panelBackdrop ?? '').includes('blur(24px)')
    && deepseek.panelShadow === 'none' && (deepseek.panelBorder ?? '').includes('rgba('), deepseek)
  check('light conversation pill is flat frosted acrylic (no shadow)', (deepseek.pillBg ?? '').startsWith('rgba(255, 255, 255,')
    && alphaOf(deepseek.pillBg) < 1 && alphaOf(deepseek.pillBg) > 0.4
    && (deepseek.pillBackdrop ?? '').includes('blur(20px)') && deepseek.pillShadow === 'none', deepseek)
  check('light header uses flat glass + global 2px rim (no diffuse glow/shadow)', (deepseek.headerBg ?? '').startsWith('rgba(255, 255, 255,')
    && (deepseek.headerBackdrop ?? '').includes('blur(24px)')
    && deepseek.headerShadow === 'none'
    && deepseek.headerAfterContent !== 'none' && (deepseek.headerAfterBackdrop ?? '').includes('blur(12px)')
    && (deepseek.headerAfterMask ?? '').includes('linear-gradient')
    && deepseek.rimH === '2px' && (deepseek.rimBg ?? '').includes('linear-gradient') && deepseek.rimPos === 'fixed'
    && deepseek.headerBg !== deepseek.sidebarBg
    && (deepseek.sidebarBg ?? '').startsWith('rgba(') && alphaOf(deepseek.sidebarBg) < 1
    && (deepseek.sidebarBackdrop ?? '').includes('blur(20px)'), deepseek)
  check('light conversation outer background carries bottom-right line art', (deepseek.contentLineMask ?? '').includes('url(')
    && deepseek.contentLineOpacity === '0.24'
    && (deepseek.contentLineSize ?? '').includes('340px')
    && (deepseek.contentLinePosition ?? '').includes('28px') && (deepseek.contentLinePosition ?? '').includes('148px')
    && (deepseek.sidebarLineMask ?? '').includes('url(') && deepseek.sidebarLineOpacity === '0.22', deepseek)
  check('active conversation column no longer paints line art inside the panel', deepseek.columnLineBg === 'none', deepseek.columnLineBg)
  check('light composer seat is transparent blurred glass over the canvas', deepseek.seatBg === 'rgba(0, 0, 0, 0)'
    && (deepseek.seatBackdrop ?? '').includes('blur(20px)'), { bg: deepseek.seatBg, backdrop: deepseek.seatBackdrop })
  await page.screenshot({ path: path.join(SHOTS, 'light-atmosphere-chat.png') })

  await setPrefs(page, { palette: 'gemini' })
  const gemini = await readSurfaces(page)
  check('gemini light sidebar/panel border switch palette tint', gemini.sidebarBg !== deepseek.sidebarBg
    && (gemini.panelBorder ?? '').includes('rgba(17, 11, 34') && gemini.panelShadow === 'none'
    && gemini.contentLineMask !== deepseek.contentLineMask, gemini)
  await page.screenshot({ path: path.join(SHOTS, 'light-atmosphere-gemini.png') })

  await setPrefs(page, { palette: 'kimi' })
  const kimi = await readSurfaces(page)
  check('kimi light sidebar/panel border switch palette tint', kimi.sidebarBg !== deepseek.sidebarBg
    && kimi.sidebarBg !== gemini.sidebarBg
    && (kimi.panelBorder ?? '').includes('rgba(18, 20, 41') && kimi.panelShadow === 'none'
    && kimi.contentLineMask !== deepseek.contentLineMask && kimi.contentLineMask !== gemini.contentLineMask, kimi)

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
