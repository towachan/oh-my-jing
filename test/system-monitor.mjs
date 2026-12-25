/**
 * System Monitor e2e: integrated Node monitor API, the generic 「系统监控」 tab
 * next to 对话/轨迹, React dashboard, non-clickable sidebar mini status, and
 * theme on/off styling.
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

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('text-overflow')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()

  const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  const apiResponses = new Map()
  let snapshotPayload = null
  page.on('response', async (response) => {
    const url = response.url()
    if (!url.includes('/oh-my-jing/monitor/api/')) return
    const pathname = url.slice(url.indexOf('/oh-my-jing/monitor/api/') + '/oh-my-jing/monitor/api/'.length)
    apiResponses.set(pathname, response.status())
    if (pathname === 'snapshot') {
      try { snapshotPayload = await response.json() } catch {}
    }
  })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  const hero = await page.evaluate(() => {
    const mini = document.querySelector('.dsh-jing-mon-mini')
    return {
      tabs: [...document.querySelectorAll('[data-conversation-tabs] [role="tab"]')].map((el) => el.textContent),
      mini: mini !== null, miniText: mini?.textContent ?? '',
      miniButton: document.querySelector('.dsh-jing-mon-mini button') !== null,
      miniRole: mini?.getAttribute('role') ?? null,
      miniTabIndex: mini?.getAttribute('tabindex') ?? null,
      miniCursor: mini ? getComputedStyle(mini).cursor : null,
    }
  })
  check('sidebar shows non-clickable monitor mini status even on the home view', hero.mini && hero.miniText.includes('CPU') && hero.miniText.includes('TEMP')
    && hero.miniText.includes('MEM') && hero.miniText.includes('DISK') && hero.miniText.includes('NET')
    && hero.miniButton === false && hero.miniRole === null && hero.miniTabIndex === null && hero.miniCursor !== 'pointer', hero)

  await page.locator('[data-composer-input]').click()
  await page.keyboard.type('测试系统监控')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(1200)
  await page.waitForFunction(() => [...document.querySelectorAll('[data-conversation-tabs] [role="tab"]')].some((el) => el.textContent === '系统监控'), undefined, { timeout: 15000 })
  const tabs = await page.evaluate(() => [...document.querySelectorAll('[data-conversation-tabs] [role="tab"]')].map((el) => el.textContent))
  check('conversation tab strip adds the generic System Monitor tab after chat/trajectory', tabs[0] === '对话' && tabs[1] === '轨迹' && tabs[2] === '系统监控', tabs)

  await page.locator('[data-conversation-tabs] [role="tab"]', { hasText: '系统监控' }).first().click()
  await page.waitForSelector('.dsh-jing-mon-view', { timeout: 10000 })
  await page.waitForFunction(() => document.querySelectorAll('.dsh-jing-mon-card').length >= 8, undefined, { timeout: 15000 })
  await page.waitForTimeout(900)
  const view = await page.evaluate(() => {
    const root = document.querySelector('.dsh-jing-mon-view')
    const scroll = root?.querySelector('.dsh-jing-mon-scroll')
    const card = root?.querySelector('.dsh-jing-mon-card')
    const style = card ? getComputedStyle(card) : null
    const scrollStyle = scroll ? getComputedStyle(scroll) : null
    return {
      overlay: root?.hasAttribute('data-conversation-composer-overlay') ?? false,
      isolation: root ? getComputedStyle(root).isolation : null,
      rootHeight: Math.round(root?.getBoundingClientRect().height ?? 0),
      cards: root?.querySelectorAll('.dsh-jing-mon-card').length ?? 0,
      canvases: root?.querySelectorAll('canvas').length ?? 0,
      tables: root?.querySelectorAll('table').length ?? 0,
      text: root?.innerText ?? '',
      cardBg: style?.backgroundColor ?? null, cardBorder: style?.borderColor ?? null,
      paddingBottom: scrollStyle?.paddingBottom ?? null,
      scrollable: scroll ? scroll.scrollHeight > scroll.clientHeight : false,
      scrollHeight: scroll?.scrollHeight ?? 0, clientHeight: scroll?.clientHeight ?? 0,
      mini: document.querySelector('.dsh-jing-mon-mini')?.textContent ?? '',
    }
  })
  const requiredText = ['系统监控', '温度 / 风扇', 'CPU', '内存', '磁盘', '网络', 'systemd 服务', '进程 Top', '日志', '容器', '更新于']
  check('React monitor view renders all cards/canvases/tables with generic labels', view.overlay && view.isolation === 'isolate'
    && view.rootHeight > 400 && view.cards === 8 && view.canvases === 5 && view.tables === 4
    && requiredText.every((text) => view.text.includes(text)), { ...view, text: view.text.slice(0, 200) })
  const pad = Number.parseFloat(view.paddingBottom)
  check('view uses composer-overlay layout with bottom clearance and its own scroll', view.scrollable && Number.isFinite(pad) && pad >= 150, { paddingBottom: view.paddingBottom, scrollHeight: view.scrollHeight, clientHeight: view.clientHeight })
  check('monitor cards use theme surface/border tokens instead of hardcoded dark colors', /rgb/.test(view.cardBg ?? '') && view.cardBg !== 'rgba(0, 0, 0, 0)' && /rgb/.test(view.cardBorder ?? ''), { bg: view.cardBg, border: view.cardBorder })

  check('all four monitor API routes answer 200 from the integrated Node backend', apiResponses.get('snapshot') === 200
    && apiResponses.get('history?range=1h') === 200 && apiResponses.get('processes') === 200 && apiResponses.get('journal?lines=30') === 200, Object.fromEntries(apiResponses))
  check('snapshot payload has the expected host/cpu/memory/disks/services/sensors/containers shape', snapshotPayload !== null
    && typeof snapshotPayload.host?.hostname === 'string' && Array.isArray(snapshotPayload.cpu?.per_core)
    && typeof snapshotPayload.memory?.total === 'number' && Array.isArray(snapshotPayload.disks)
    && Array.isArray(snapshotPayload.services_system) && Array.isArray(snapshotPayload.services_user)
    && Array.isArray(snapshotPayload.containers) && typeof snapshotPayload.containers_ready === 'boolean'
    && typeof snapshotPayload.sensors?.temps === 'object' && typeof snapshotPayload.updated_at === 'number', snapshotPayload && {
      host: Object.keys(snapshotPayload.host ?? {}), cpu: Object.keys(snapshotPayload.cpu ?? {}),
      keys: Object.keys(snapshotPayload),
    })
  await page.screenshot({ path: path.join(SHOTS, 'system-monitor.png') })

  // Switching back to chat keeps the monitor tab available.
  await page.locator('[data-conversation-tabs] [role="tab"]', { hasText: '对话' }).first().click()
  await page.waitForSelector('[data-slot="conversation.chat.flow"]', { timeout: 5000 }).catch(() => {})
  check('switching back to 对话 works', await page.locator('[data-conversation-tabs] [role="tab"]', { hasText: '系统监控' }).count() === 1)
  await context.close()

  // Theme off must keep the monitor view and sidebar mini usable with DSH tokens.
  const context2 = await browser.newContext({ viewport: { width: 1200, height: 820 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page2 = await context2.newPage()
  page2.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page2.addInitScript(() => {
    try { localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ themeEnabled: false })) } catch {}
  })
  await page2.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page2.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page2.waitForTimeout(500)
  await page2.locator('[data-composer-input]').click()
  await page2.keyboard.type('主题关闭监控')
  await page2.keyboard.press('Enter')
  await page2.waitForFunction(() => [...document.querySelectorAll('[data-conversation-tabs] [role="tab"]')].some((el) => el.textContent === '系统监控'), undefined, { timeout: 15000 })
  await page2.locator('[data-conversation-tabs] [role="tab"]', { hasText: '系统监控' }).first().click()
  await page2.waitForSelector('.dsh-jing-mon-view .dsh-jing-mon-card', { timeout: 15000 })
  await page2.waitForTimeout(500)
  const off = await page2.evaluate(() => {
    const root = document.querySelector('.dsh-jing-mon-view')
    const mini = document.querySelector('.dsh-jing-mon-mini')
    const card = root?.querySelector('.dsh-jing-mon-card')
    return {
      themeOn: document.body.hasAttribute('data-oh-my-jing'),
      view: root !== null, cards: root?.querySelectorAll('.dsh-jing-mon-card').length ?? 0,
      mini: mini !== null, miniText: mini?.textContent ?? '',
      cardBg: card ? getComputedStyle(card).backgroundColor : null,
      text: root?.innerText?.includes('系统监控') ?? false,
    }
  })
  check('themeEnabled=false still renders monitor view and sidebar mini with tokens', off.themeOn === false && off.view && off.cards >= 8 && off.mini
    && off.miniText.includes('CPU') && off.cardBg !== 'rgba(0, 0, 0, 0)' && off.text, off)
  await context2.close()
} catch (error) {
  console.error('ERROR', error.message)
  checks.push({ name: 'run', ok: false, detail: error.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter((item) => !item.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
