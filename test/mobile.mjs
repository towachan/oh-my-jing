/**
 * Mobile basics e2e (≤560px): composer footer breathing room and condense
 * dock, running status aligned with the input card, panel aligned with the
 * card, and 320px message actions clear of the timestamp.
 * Artifacts: .dsh/tmp/e2e/shots/mobile-*.png.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const rect = (r) => r === null ? null : ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) })
const openMobile = async (browser, host, { width, height, scheme }) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN', colorScheme: scheme })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await replaceHostPrefs(page, { composerScope: 'all' })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  return { context, page }
}
const send = async (page, text, scenario) => {
  mock.setScenario(scenario)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type(text)
  await page.keyboard.press('Enter')
}
const readLayout = (page) => page.evaluate(() => {
  const R = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, right: b.right, bottom: b.bottom } }
  const cs = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el) : null }
  const panel = R('.dsh-jing-flow-panel'); const card = R('[data-composer-card]'); const dock = R('[data-composer-dock]'); const status = R('[data-dsh-jing-composer-status]')
  const seat = R('[data-composer-seat]')
  const colEl = document.querySelector('[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])')
  const col = colEl ? getComputedStyle(colEl) : null
  const activity = cs('[data-composer-dock] [data-composer-stat="activity"]')
  const usage = cs('[data-composer-dock] [data-composer-stat="usage"]')
  const dockEl = document.querySelector('[data-composer-dock]')
  const contentEl = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
  const contentAfter = contentEl ? getComputedStyle(contentEl, '::after') : null
  const addBtn = document.querySelector('[data-composer-card] [class*="_add"]')
  const primaryBtn = document.querySelector('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
    ?? document.querySelector('[data-composer-card] button[class*="_primary"]')
  const triggerBtn = document.querySelector('[data-composer-card] button[class*="_trigger"]')
  const btnSize = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height) } }
  const rows = [...document.querySelectorAll('[data-chat-flow-kind="assistant"]')].filter((el) => el.getBoundingClientRect().height > 0)
  const rowEl = rows[rows.length - 1] ?? null
  let actionOverlap = false; let actionOverflow = false
  if (rowEl) {
    const rowRect = rowEl.getBoundingClientRect()
    const buttons = [...rowEl.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 })
    const time = [...rowEl.querySelectorAll('time,span,div')].find((el) => el.children.length === 0 && /^\\d{1,2}:\\d{2}$/.test((el.textContent ?? '').trim()) && el.getBoundingClientRect().width > 0)
    const all = [...buttons, ...(time ? [time] : [])]
    const rs = all.map((el) => el.getBoundingClientRect())
    for (let i = 0; i < rs.length; i += 1) {
      const a = rs[i]
      if (a.right > rowRect.right + 1) actionOverflow = true
      for (let j = i + 1; j < rs.length; j += 1) {
        const b = rs[j]
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left)
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
        if (w > 1 && h > 1) actionOverlap = true
      }
    }
  }
  const norm = (r) => r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w ?? r.width), h: Math.round(r.h ?? r.height), right: Math.round(r.right ?? r.x + (r.w ?? r.width)), bottom: Math.round(r.bottom ?? r.y + (r.h ?? r.height)) } : null
  return {
    vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth,
    panel: norm(panel), card: norm(card), dock: norm(dock), status: norm(status), seat: norm(seat),
    colWidth: colEl ? Math.round(colEl.getBoundingClientRect().width) : null, colPadL: col?.paddingLeft ?? null, colPadR: col?.paddingRight ?? null,
    activityDisplay: activity?.display ?? null, usageDisplay: usage?.display ?? null,
    dockScrollW: dockEl?.scrollWidth ?? null, dockClientW: dockEl?.clientWidth ?? null,
    actionOverlap, actionOverflow,
    lineOpacity: contentAfter?.opacity ?? null,
    addSize: btnSize(addBtn), primarySize: btnSize(primaryBtn), triggerSize: btnSize(triggerBtn),
  }
})

const mock = await startMockLlm()
let host
let browser
try {
  host = await startHost({ mockUrl: mock.url })
  browser = await launchBrowser()

  // 390x844 light, active chat, scope all
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    const heroLine = await page.evaluate(() => {
      const el = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
      return el ? getComputedStyle(el, '::after').opacity : null
    })
    await send(page, '手机端基础测试', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    await page.waitForTimeout(600)
    const m = await readLayout(page)
    check('390: hero line art kept, active chat line art hidden on phone', heroLine === '0.24' && m.lineOpacity === '0', { heroLine, active: m.lineOpacity })
    check('390: phone touch targets are at least 32px', m.addSize !== null && m.primarySize !== null && m.triggerSize !== null
      && m.addSize.w >= 32 && m.addSize.h >= 32 && m.primarySize.w >= 32 && m.primarySize.h >= 32
      && m.triggerSize.h >= 32, { add: m.addSize, primary: m.primarySize, trigger: m.triggerSize })
    check('390: no horizontal page overflow', m.docW <= m.vw, m)
    check('390: panel aligns with input card', m.panel !== null && m.card !== null
      && Math.abs(m.panel.x - m.card.x) <= 1 && Math.abs(m.panel.right - m.card.right) <= 1
      && m.colPadL === '14px' && m.colPadR === '14px', m)
    check('390: composer footer has gap, bottom room and condensed dock', m.card !== null && m.dock !== null
      && m.dock.y - m.card.bottom >= 6 && m.vh - m.dock.bottom >= 12
      && m.activityDisplay === 'none' && m.usageDisplay !== 'none'
      && m.dockScrollW <= m.dockClientW + 1, m)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-390-chat.png') })

    // running status alignment
    await send(page, '运行状态对齐', 'running-hold')
    await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
    await page.waitForTimeout(350)
    const r = await readLayout(page)
    check('390: running status aligns with input card and stays above it', r.status !== null && r.card !== null
      && Math.abs(r.status.x - r.card.x) <= 1 && Math.abs(r.status.right - r.card.right) <= 1
      && r.status.bottom <= r.card.y - 4, r)
    check('390: running panel ends close above the running status row', r.panel !== null && r.status !== null
      && r.status.y - r.panel.bottom >= 4 && r.status.y - r.panel.bottom <= 14, { panelBottom: r.panel?.bottom, statusTop: r.status?.y })
    await page.screenshot({ path: path.join(SHOTS, 'mobile-390-running.png') })
    await context.close()
  }

  // 320x568 narrow
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 320, height: 568, scheme: 'light' })
    await send(page, '窄屏基础测试', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    await page.waitForTimeout(600)
    const m = await readLayout(page)
    check('320: no horizontal page overflow', m.docW <= m.vw, m)
    check('320: panel aligns with card and content keeps usable width', m.panel !== null && m.card !== null
      && Math.abs(m.panel.x - m.card.x) <= 1 && Math.abs(m.panel.right - m.card.right) <= 1
      && m.colWidth !== null && m.colWidth - 28 >= 240, m)
    check('320: composer footer has gap/bottom room and only usage+context remain', m.card !== null && m.dock !== null
      && m.dock.y - m.card.bottom >= 6 && m.vh - m.dock.bottom >= 10
      && m.activityDisplay === 'none' && m.dockScrollW <= m.dockClientW + 1, m)
    check('320: message actions do not overlap timestamp or overflow row', m.actionOverlap === false && m.actionOverflow === false, m)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-320-chat.png') })
    await context.close()
  }

  // 390x844 dark: same basic footer fixes
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'dark' })
    await send(page, '暗色手机端基础测试', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    await page.waitForTimeout(600)
    const m = await readLayout(page)
    check('390 dark: panel/footer basics hold in dark theme', m.panel !== null && m.card !== null && m.dock !== null
      && Math.abs(m.panel.x - m.card.x) <= 1 && m.dock.y - m.card.bottom >= 6
      && m.vh - m.dock.bottom >= 12 && m.activityDisplay === 'none', m)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-390-dark-chat.png') })
    await context.close()
  }

  // 390 process rows (thinking / running commands / context) compact
  {
    mock.setScenario('multi-tool')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await send(page, '手机过程条目紧凑测试', 'multi-tool')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 30000 })
    await page.waitForTimeout(500)
    await page.locator('button[data-turn-process]').first().click({ force: true })
    await page.waitForTimeout(350)
    await page.locator('button[data-process-activity]').first().click({ force: true })
    await page.waitForTimeout(500)
    const p = await page.evaluate(() => {
      const h = (el) => Math.round(el.getBoundingClientRect().height)
      const turn = document.querySelector('button[data-turn-process]')
      const activity = document.querySelector('button[data-process-activity]')
      const rows = [...document.querySelectorAll('[data-step-process-body] [data-disclosure-row]')].filter((el) => el.getBoundingClientRect().height > 0)
      const members = [...document.querySelectorAll('[data-step-process-body] [data-chat-flow-key]')].filter((el) => el.getBoundingClientRect().height > 0)
      const thinkRows = rows.filter((el) => (el.textContent ?? '').trim().startsWith('思考'))
      const thinkHeights = thinkRows.map((el) => h(el.closest('[data-chat-flow-key]') ?? el)).filter((v) => v > 0)
      return {
        turnH: turn ? h(turn) : null,
        activityH: activity ? h(activity) : null,
        rowMax: rows.length > 0 ? Math.max(...rows.map(h)) : null,
        rowCount: rows.length,
        memberMarginMax: members.length > 0 ? Math.max(...members.map((el) => parseFloat(getComputedStyle(el).marginTop))) : null,
        memberHMax: members.length > 0 ? Math.max(...members.map(h)) : null,
        thinkHMax: thinkHeights.length > 0 ? Math.max(...thinkHeights) : null,
        thinkHMin: thinkHeights.length > 0 ? Math.min(...thinkHeights) : null,
      }
    })
    check('390: thinking/running process rows are compact', p.turnH !== null && p.turnH <= 28
      && p.activityH !== null && p.activityH <= 24
      && p.rowCount > 0 && p.rowMax <= 20 && p.memberMarginMax !== null && p.memberMarginMax <= 2
      && p.memberHMax !== null && p.memberHMax <= 24
      && p.thinkHMax !== null && p.thinkHMax <= 20 && p.thinkHMin === p.thinkHMax, p)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-390-process.png') })
    await context.close()
  }

  // 844x390 landscape: compact header/composer, dock hidden, more transcript height
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 844, height: 390, scheme: 'light' })
    await send(page, '横屏紧凑测试', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    await page.waitForTimeout(600)
    const l = await page.evaluate(() => {
      const R = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right), bottom: Math.round(b.bottom) } }
      const header = R('[data-slot="conversation.header"] header')
      const panel = R('.dsh-jing-flow-panel')
      const seat = R('[data-composer-seat]')
      const dock = document.querySelector('[data-composer-dock]')
      return { vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth, header, panel, seat, dockDisplay: dock ? getComputedStyle(dock).display : null }
    })
    check('844x390 landscape: header/composer compact and dock hidden', l.docW <= l.vw
      && l.header !== null && l.header.h <= 70 && l.seat !== null && l.seat.h <= 100
      && l.dockDisplay === 'none' && l.panel !== null && (l.panel.bottom - l.header.bottom) >= 145, l)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-landscape-chat.png') })
    await context.close()
  }

  // 390 settings page: no horizontal overflow, controls inside viewport
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await page.locator('[data-sidebar-opener]').first().click()
    await page.waitForTimeout(350)
    await page.locator('button[aria-label="账号菜单"]').first().click({ force: true })
    await page.waitForTimeout(300)
    await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    await page.waitForTimeout(350)
    await page.locator('nav button', { hasText: 'Oh My Jing' }).first().click({ force: true })
    await page.waitForSelector('.dsh-jing-settings', { timeout: 8000 })
    await page.waitForTimeout(350)
    const st = await page.evaluate(() => {
      const root = document.querySelector('.dsh-jing-settings')
      if (!root) return null
      const r = root.getBoundingClientRect()
      const over = [...root.querySelectorAll('*')].filter((el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.right > innerWidth + 1 || b.left < -1) }).slice(0, 4).map((el) => ({ tag: el.tagName, cls: String(el.className).slice(0, 24) }))
      return { vw: innerWidth, docW: document.documentElement.scrollWidth, root: { x: Math.round(r.x), right: Math.round(r.right), w: Math.round(r.width) }, scrollW: root.scrollWidth, clientW: root.clientWidth, over }
    })
    check('390 settings page fits the phone viewport', st !== null && st.docW <= st.vw
      && st.root.x >= 0 && st.root.right <= st.vw && st.scrollW <= st.clientW + 1 && st.over.length === 0, st)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-settings.png') })
    await context.close()
  }

  // Short running transcript: the flow panel must stay content-sized instead
  // of painting a large empty card above the running row.
  {
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await send(page, '短内容运行态面板', 'running-hold')
    await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
    await page.waitForTimeout(500)
    const g = await page.evaluate(() => {
      const R = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { y: Math.round(b.y), bottom: Math.round(b.bottom), h: Math.round(b.height) } }
      return {
        panel: R(document.querySelector('.dsh-jing-flow-panel')),
        status: R(document.querySelector('[data-dsh-jing-composer-status]')),
        col: R(document.querySelector('[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])')),
      }
    })
    check('390: short running transcript keeps the panel content-sized (no giant empty panel)', g.panel !== null && g.status !== null && g.col !== null
      && g.panel.bottom <= g.col.bottom + 2 && g.panel.bottom < g.status.y - 80, g)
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
