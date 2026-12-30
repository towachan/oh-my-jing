/**
 * Mobile de-desktopification e2e: S4a mobile token skeleton + S0 bottom sheet
 * base and the S1 "more" entry (readonly stats sheet).
 * Artifacts: .dsh/tmp/e2e/shots/mobile-dedesk-*.png.
 */
import fs from 'node:fs'
import path from 'node:path'
import { artifactDir } from './artifacts.mjs'
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { replaceHostPrefs } from './prefs-helper.mjs'

const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const openMobile = async (browser, host, { width = 390, height = 844, prefs = {} } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(400)
  await replaceHostPrefs(page, { composerScope: 'all', ...prefs })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(400)
  return { context, page }
}

const clickSend = async (page) => {
  const primary = page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
  if (await primary.count() > 0) await primary.first().click()
  else await page.locator('[data-composer-card] button[class*="_primary"]').first().click()
}

const send = async (page, text, scenario) => {
  mock.setScenario(scenario)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type(text)
  await clickSend(page)
}

const readSheet = (page) => page.evaluate(() => {
  const sheet = document.querySelector('[data-dsh-jing-sheet]')
  if (!sheet) return null
  const r = sheet.getBoundingClientRect()
  const style = getComputedStyle(sheet)
  const backdrop = document.querySelector('[data-dsh-jing-sheet-backdrop]')
  const layer = document.querySelector('[data-dsh-jing-sheet-layer]')
  const lr = layer?.getBoundingClientRect()
  const bodyStyle = getComputedStyle(document.body)
  return {
    layerRect: lr ? { x: Math.round(lr.x), y: Math.round(lr.y), w: Math.round(lr.width), h: Math.round(lr.height), bottom: Math.round(lr.bottom) } : null,
    vvTop: bodyStyle.getPropertyValue('--dsh-jing-vv-top').trim(),
    vvHeight: bodyStyle.getPropertyValue('--dsh-jing-vv-height').trim(),
    vvAttr: document.body.hasAttribute('data-dsh-jing-vv'),
    count: document.querySelectorAll('[data-dsh-jing-sheet]').length,
    role: sheet.getAttribute('role'),
    modal: sheet.getAttribute('aria-modal'),
    title: sheet.querySelector('.dsh-jing-sheet-title')?.textContent ?? null,
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), right: Math.round(r.right) },
    radiusTop: parseFloat(style.borderTopLeftRadius),
    maxHeight: style.maxHeight,
    hasGrabber: sheet.querySelector('.dsh-jing-sheet-grabber') !== null,
    closeLabel: sheet.querySelector('[data-dsh-jing-sheet-close]')?.getAttribute('aria-label') ?? null,
    closeSize: (() => { const b = sheet.querySelector('[data-dsh-jing-sheet-close]')?.getBoundingClientRect(); return b ? { w: Math.round(b.width), h: Math.round(b.height) } : null })(),
    stats: [...sheet.querySelectorAll('[data-dsh-jing-sheet-stats] .dsh-jing-sheet-stat')].map((row) => [row.querySelector('dt')?.textContent ?? '', row.querySelector('dd')?.textContent ?? '']),
    hasBackdrop: backdrop !== null,
    docW: document.documentElement.scrollWidth,
    vw: innerWidth,
    vh: innerHeight,
    activeTag: document.activeElement?.tagName ?? null,
    activeIsSheet: document.activeElement === sheet,
  }
})

const moreInfo = (page) => page.evaluate(() => {
  const btn = document.querySelector('[data-dsh-jing-mobile-more]')
  if (!btn) return null
  const r = btn.getBoundingClientRect()
  const center = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2))
  const edge = document.elementFromPoint(Math.round(r.left) - 4, Math.round(r.top + r.height / 2))
  return {
    label: btn.getAttribute('aria-label'),
    visible: r.width > 0 && r.height > 0,
    inComposer: Boolean(btn.closest('[data-composer-card]')),
    size: { w: Math.round(r.width), h: Math.round(r.height) },
    labelIsSelf: center === btn || btn.contains(center),
    hitAreaExtended: edge === btn || btn.contains(edge),
  }
})

const mock = await startMockLlm()
let host
let browser
try {
  host = await startHost({ mockUrl: mock.url })
  browser = await launchBrowser()

  // 390x844 phone: tokens, phone marker, more button, sheet basics
  {
    const { context, page } = await openMobile(browser, host)
    const tokens = await page.evaluate(() => {
      const s = getComputedStyle(document.body)
      return {
        marked: document.body.hasAttribute('data-oh-my-jing') && document.body.hasAttribute('data-dsh-jing-mobile'),
        spaceLg: s.getPropertyValue('--dsh-jing-m-space-lg').trim(),
        spaceXl: s.getPropertyValue('--dsh-jing-m-space-xl').trim(),
        radiusLg: s.getPropertyValue('--dsh-jing-m-radius-lg').trim(),
        contentBlur: s.getPropertyValue('--dsh-jing-m-content-blur').trim(),
        durationBase: s.getPropertyValue('--dsh-jing-m-duration-base').trim(),
        ease: s.getPropertyValue('--dsh-jing-m-ease-standard').trim(),
        sheetMax: s.getPropertyValue('--dsh-jing-m-sheet-max-height').trim(),
      }
    })
    check('390: phone marker and token skeleton are present', tokens.marked && tokens.spaceLg === '16px' && tokens.spaceXl === '24px'
      && tokens.radiusLg === '16px' && tokens.contentBlur === '0px' && tokens.durationBase === '220ms'
      && tokens.ease !== '' && tokens.sheetMax === 'min(55dvh, 440px)', tokens)

    await send(page, '手机端更多信息', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    await page.waitForTimeout(500)

    const before = await moreInfo(page)
    check('390: more button renders in the composer tool row on phones', before !== null && before.visible && before.inComposer
      && before.label === '更多会话信息' && before.labelIsSelf && before.hitAreaExtended, before)

    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.waitForTimeout(400)
    const sheet = await readSheet(page)
    check('390: bottom sheet opens as a modal dialog with title, stats, close and backdrop', sheet !== null && sheet.count === 1
      && sheet.role === 'dialog' && sheet.modal === 'true' && sheet.title === '会话信息'
      && sheet.hasGrabber && sheet.hasBackdrop && sheet.closeLabel === '关闭' && sheet.stats.length > 0
      && sheet.stats.some(([label, value]) => label !== '' && value !== ''), sheet)
    check('390: sheet sits at the bottom, inside the viewport and within the 55dvh/440px cap',
      sheet !== null && sheet.rect.w <= sheet.vw && sheet.rect.x >= 0 && sheet.rect.right <= sheet.vw + 1
      && Math.abs(sheet.rect.bottom - sheet.vh) <= 1 && sheet.rect.h <= 440 + 1 && sheet.rect.h <= Math.round(sheet.vh * 0.55) + 1
      && sheet.docW <= sheet.vw && sheet.radiusTop === 16 && sheet.closeSize.w >= 44 && sheet.closeSize.h >= 44, sheet)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-dedesk-sheet.png') })

    await page.locator('[data-dsh-jing-sheet-close]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    await page.waitForTimeout(80)
    const restored = await page.evaluate(() => document.activeElement?.hasAttribute('data-dsh-jing-mobile-more') === true)
    check('390: closing the sheet restores focus to its trigger', restored)

    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    check('390: Escape closes the sheet', true)

    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.locator('[data-dsh-jing-sheet-backdrop]').click({ position: { x: 8, y: 8 } })
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    check('390: backdrop click closes the sheet', true)

    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.evaluate(() => document.querySelector('[data-dsh-jing-mobile-more]').click())
    await page.waitForTimeout(120)
    const replaced = await readSheet(page)
    check('390: the sheet host keeps a single layer when reopened', replaced !== null && replaced.count === 1, replaced)
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })

    // S1: single-row header, hidden dock, running row compact, scroll collapse/restore
    const dockHidden = await page.evaluate(() => {
      const dock = document.querySelector('[data-composer-dock]')
      return dock === null ? true : getComputedStyle(dock).display === 'none'
    })
    check('390: dock statistics are hidden on phones', dockHidden)
    await page.evaluate(async () => {
      const el = document.querySelector('[data-conversation-scroll]')
      if (el) el.scrollTop = 0
      await new Promise((resolve) => setTimeout(resolve, 260))
    })
    const headerCompact = await page.evaluate(() => {
      const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
      const tabs = header?.querySelector('[class*="_tabs"]')
      const hr = header?.getBoundingClientRect()
      const tr = tabs?.getBoundingClientRect()
      return hr && tr ? { h: Math.round(hr.height), bottom: Math.round(hr.bottom), tabsIn: tr.top >= hr.top - 1 && tr.bottom <= hr.bottom + 1, tabsW: Math.round(tr.width) } : null
    })
    check('390: mobile header is a single ≤48px row with view tabs folded into the row/host more menu',
      headerCompact !== null && headerCompact.h > 0 && headerCompact.h <= 48 && headerCompact.tabsIn, headerCompact)

    await send(page, '长回答用于滚动测试', 'reply-longer')
    await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length >= 2, null, { timeout: 30000 })
    await page.waitForTimeout(600)
    const scrollInfo = await page.evaluate(async () => {
      const el = document.querySelector('[data-conversation-scroll]')
      if (!el) return null
      const max = el.scrollHeight - el.clientHeight
      el.scrollTop = 0
      await new Promise((resolve) => setTimeout(resolve, 120))
      for (let i = 0; i < 14; i += 1) {
        document.dispatchEvent(new Event('touchmove', { bubbles: true }))
        el.scrollTop = Math.min(max, el.scrollTop + 20)
        await new Promise((resolve) => setTimeout(resolve, 35))
      }
      await new Promise((resolve) => setTimeout(resolve, 360))
      const collapsedAttr = document.body.getAttribute('data-dsh-jing-mobile-header')
      const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
      const collapsedH = header ? Math.round(header.getBoundingClientRect().height) : null
      const collapseOpacity = header ? getComputedStyle(header).opacity : null
      await new Promise((resolve) => setTimeout(resolve, 260))
      for (let i = 0; i < 5; i += 1) {
        document.dispatchEvent(new Event('touchmove', { bubbles: true }))
        el.scrollTop = Math.max(0, el.scrollTop - 10)
        await new Promise((resolve) => setTimeout(resolve, 35))
      }
      await new Promise((resolve) => setTimeout(resolve, 360))
      const expandedAttr = document.body.getAttribute('data-dsh-jing-mobile-header')
      const expandedH = header ? Math.round(header.getBoundingClientRect().height) : null
      return { max: Math.round(max), collapsedAttr, collapsedH, collapseOpacity, expandedAttr, expandedH }
    })
    check('390: scrolling down collapses the header and scrolling up restores it',
      scrollInfo !== null && scrollInfo.max >= 140 && scrollInfo.collapsedAttr === 'collapsed'
      && scrollInfo.collapsedH === 0 && scrollInfo.collapseOpacity === '0'
      && scrollInfo.expandedAttr === null && scrollInfo.expandedH === 48, scrollInfo)

    await send(page, '运行行压缩测试', 'running-hold')
    await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
    await page.waitForTimeout(300)
    const running = await page.evaluate(() => {
      const el = document.querySelector('[data-dsh-jing-composer-status]')
      if (!el) return null
      const r = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      return { h: Math.round(r.height), lineHeight: style.lineHeight, overflow: style.overflow, scrollH: el.scrollHeight, clientH: el.clientHeight }
    })
    check('390: mirrored running row stays a compact single line (≤24px)',
      running !== null && running.h <= 24 && running.lineHeight === '20px' && running.overflow === 'hidden', running)
    await page.waitForTimeout(4300)
    await context.close()
  }

  // Desktop 900x700: phone-only entry and marker stay off
  {
    const context = await browser.newContext({ viewport: { width: 900, height: 700 }, locale: 'zh-CN' })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(400)
    await replaceHostPrefs(page, { composerScope: 'all' })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(400)
    await send(page, '桌面无手机入口', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    const desk = await page.evaluate(() => ({
      marked: document.body.hasAttribute('data-dsh-jing-mobile'),
      more: document.querySelectorAll('[data-dsh-jing-mobile-more]').length,
      sheet: document.querySelectorAll('[data-dsh-jing-sheet]').length,
    }))
    check('900x700: phone marker, more entry and sheet stay absent', desk.marked === false && desk.more === 0 && desk.sheet === 0, desk)
    await context.close()
  }

  // themeEnabled=false: revert to host look, no phone marker or entry
  {
    const { context, page } = await openMobile(browser, host, { prefs: { themeEnabled: false } })
    await send(page, '关闭主题后无更多入口', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    await page.waitForTimeout(400)
    const off = await page.evaluate(() => ({
      marked: document.body.hasAttribute('data-dsh-jing-mobile'),
      more: document.querySelectorAll('[data-dsh-jing-mobile-more]').length,
      skin: document.body.hasAttribute('data-oh-my-jing'),
    }))
    check('themeEnabled=false: phone marker and more entry are removed', off.marked === false && off.more === 0 && off.skin === false, off)
    await context.close()
  }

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
