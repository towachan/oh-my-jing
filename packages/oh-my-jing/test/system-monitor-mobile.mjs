/**
 * System Monitor mobile e2e: 390/320 portrait, 844x390 landscape and the
 * Extensions settings tab. Checks overflow, single-column cards, internal
 * table scrolling and ≥32px touch targets.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { seedHostPrefs } from './prefs-helper.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const openMobile = async (browser, host, { width, height, scheme }) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN', colorScheme: scheme })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  return { context, page }
}

const readMonitor = (page) => page.evaluate(() => {
  const root = document.querySelector('.dsh-jing-mon-view')
  if (root === null) return null
  const scroll = root.querySelector('.dsh-jing-mon-scroll')
  const cards = [...root.querySelectorAll('.dsh-jing-mon-card')]
  const rect = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height } }
  const ranges = [...root.querySelectorAll('.dsh-jing-mon-range')].map((el) => rect(el))
  const toggle = root.querySelector('.dsh-jing-mon-toggle')
  const input = root.querySelector('.dsh-jing-mon-input')
  const hit = (el) => { if (!el) return null; const a = getComputedStyle(el, '::after'); return { w: a.width, h: a.height } }
  const rangeHits = [...root.querySelectorAll('.dsh-jing-mon-range')].map(hit)
  const toggleHit = hit(toggle)
  const wraps = [...root.querySelectorAll('.dsh-jing-mon-table-wrap')].map((el) => ({ overflowX: getComputedStyle(el).overflowX, clientW: el.clientWidth, scrollW: el.scrollWidth, right: rect(el).right }))
  const grids = ['grid3', 'grid2', 'tables'].map((key) => {
    const el = root.querySelector(`.dsh-jing-mon-${key}`)
    return el === null ? null : getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length
  })
  const over = [...root.querySelectorAll('*')].filter((el) => {
    if (el.closest('.dsh-jing-mon-table-wrap, .dsh-jing-mon-sensors') !== null && el !== el.closest('.dsh-jing-mon-table-wrap, .dsh-jing-mon-sensors')) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && (r.right > innerWidth + 1 || r.left < -1)
  }).length
  return {
    vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth,
    rootW: root.clientWidth, rootScrollW: root.scrollWidth,
    scrollW: scroll?.scrollWidth ?? null, scrollClientW: scroll?.clientWidth ?? null,
    scrollH: scroll?.scrollHeight ?? null, scrollClientH: scroll?.clientHeight ?? null,
    minCardLeft: cards.length === 0 ? null : Math.min(...cards.map((el) => rect(el).left)),
    maxCardRight: cards.length === 0 ? null : Math.max(...cards.map((el) => rect(el).right)),
    cards: cards.length, canvases: root.querySelectorAll('canvas').length, tables: root.querySelectorAll('table').length,
    grids, rangesH: ranges.map((r) => Math.round(r.height)), toggleH: toggle ? Math.round(rect(toggle).height) : null,
    rangeHits, toggleHit,
    inputH: input ? Math.round(rect(input).height) : null,
    inputFont: input ? parseFloat(getComputedStyle(input).fontSize) : null,
    wraps, over,
  }
})

const openMonitor = async (page, label, scheme) => {
  mock.setScenario('text-overflow')
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type(`监控移动端 ${label}`)
  {
    const primary = page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
    if (await primary.count() > 0) await primary.first().click()
    else await page.locator('[data-composer-card] button[class*="_primary"]').first().click()
  }
  await page.waitForFunction(() => [...document.querySelectorAll('[data-conversation-tabs] [role="tab"]')].some((el) => el.textContent === '系统监控')
    || document.querySelector('button[aria-label="更多会话视图"]') !== null, undefined, { timeout: 20000 })
  let opened = false
  const directMonitor = page.locator('[data-conversation-tabs] [role="tab"]', { hasText: '系统监控' })
  if (await directMonitor.count() > 0 && await directMonitor.first().isVisible()) {
    try {
      await directMonitor.first().click({ timeout: 3000 })
      opened = true
    } catch {}
  }
  if (!opened) {
    // DSH collapses overflow conversation views into a "more" menu on mobile;
    // the slot can land slightly after the first frame, so retry briefly.
    for (let attempt = 0; attempt < 6 && !opened; attempt += 1) {
      const more = page.locator('button[aria-label="更多会话视图"]')
      if (await more.count() > 0) {
        await more.first().click()
        await page.waitForTimeout(250)
        const item = page.locator('[role="menuitem"], [role="menu"] button', { hasText: '系统监控' }).first()
        if (await item.count() > 0 && await item.isVisible()) {
          await item.click()
          opened = true
          break
        }
        await page.keyboard.press('Escape')
      }
      await page.waitForTimeout(300)
    }
  }
  if (!opened) throw new Error('system monitor view entry not found')
  await page.waitForSelector('.dsh-jing-mon-view', { timeout: 10000 })
  await page.waitForFunction(() => document.querySelectorAll('.dsh-jing-mon-card').length >= 8, undefined, { timeout: 15000 })
  await page.waitForTimeout(900)
  await page.screenshot({ path: path.join(SHOTS, `monitor-mobile-${label}-${scheme}.png`) })
}

const mock = await startMockLlm()
let host
let browser
try {
  host = await startHost({ mockUrl: mock.url })
  seedHostPrefs(host.home, { monitorEnabled: true, monitorJournal: true, monitorFocusServices: ['docker'] })
  browser = await launchBrowser()

  for (const spec of [
    { label: '390', width: 390, height: 844, scheme: 'light' },
    { label: '390-dark', width: 390, height: 844, scheme: 'dark' },
    { label: '320', width: 320, height: 568, scheme: 'light' },
    { label: 'landscape', width: 844, height: 390, scheme: 'light' },
  ]) {
    const { context, page } = await openMobile(browser, host, spec)
    await openMonitor(page, spec.label, spec.scheme)
    const m = await readMonitor(page)
    const touchTargetsOk = spec.label === 'landscape'
      ? (m.rangesH.length > 0 && m.rangesH.every((h) => h >= 40) && m.inputH >= 40 && (m.toggleH === null || m.toggleH >= 40))
      : (m.rangesH.length > 0 && m.rangesH.every((h) => h >= 40) && m.inputH >= 40 && (m.toggleH === null || m.toggleH >= 40))
    check(`${spec.label}: monitor page has no horizontal overflow and cards stay in the viewport`, m !== null
      && m.docW <= m.vw && m.rootScrollW <= m.rootW + 1 && (m.scrollW ?? 0) <= (m.scrollClientW ?? 0) + 1
      && m.over === 0 && m.minCardLeft >= -1 && m.maxCardRight <= m.vw + 1, m)
    check(`${spec.label}: monitor cards collapse to one column on narrow widths`, m !== null
      && m.cards === 8 && m.canvases === 5 && m.tables >= 3 && m.grids.every((cols) => cols === 1), m)
    check(`${spec.label}: monitor touch targets, 16px filter input and internal table scrollers are usable`, touchTargetsOk
      && m.rangeHits.length > 0 && m.rangeHits.every((h) => parseFloat(h.h) >= 44)
      && (m.toggleHit === null || parseFloat(m.toggleHit.h) >= 44)
      && m.inputFont >= 16 && m.wraps.length >= 1 && m.wraps.every((wrap) => wrap.overflowX === 'auto' && wrap.right <= m.vw + 1), m)
    check(`${spec.label}: monitor view scrolls independently`, m !== null && m.scrollH > m.scrollClientH && m.scrollClientH > 0, m)
    await context.close()
  }

  // Monitor settings group under the Extensions tab on a 390px phone.
  {
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await page.locator('[data-sidebar-opener]').first().click()
    await page.waitForTimeout(350)
    await page.locator('button[aria-label="账号菜单"]').first().click({ force: true })
    await page.waitForTimeout(300)
    await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    await page.waitForTimeout(350)
    await page.locator('nav button', { hasText: 'Oh My Jing' }).first().click({ force: true })
    await page.waitForSelector('.dsh-jing-settings', { timeout: 8000 })
    await page.locator('[data-dsh-jing-settings-entry="monitor"]').click()
    await page.waitForTimeout(300)
    const st = await page.evaluate(() => {
      const root = document.querySelector('.dsh-jing-settings')
      if (root === null) return null
      const focus = root.querySelector('.dsh-jing-focus-editor')
      const extraTitles = [...root.querySelectorAll('[data-settings-group="extras"] .dsh-jing-settings-group-title')].map((el) => el.textContent)
      const over = [...root.querySelectorAll('*')].filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && (r.right > innerWidth + 1 || r.left < -1)
      }).slice(0, 4).map((el) => ({ tag: el.tagName, cls: String(el.className).slice(0, 28) }))
      return {
        vw: innerWidth, docW: document.documentElement.scrollWidth,
        settingsScrollW: root.scrollWidth, clientW: root.clientWidth,
        extraTitles,
        focus: focus ? { left: Math.round(focus.getBoundingClientRect().left), right: Math.round(focus.getBoundingClientRect().right), w: Math.round(focus.getBoundingClientRect().width) } : null,
        over,
      }
    })
    check('390 monitor settings (Monitor group) fit the phone viewport', st !== null
      && st.docW <= st.vw && st.settingsScrollW <= st.clientW + 1 && st.over.length === 0
      && st.extraTitles.includes('系统监控') && st.focus !== null && st.focus.left >= 0 && st.focus.right <= st.vw + 1, st)
    await page.screenshot({ path: path.join(SHOTS, 'monitor-mobile-settings-extras.png') })
    await context.close()
  }

  check('no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3))
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), checks }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
