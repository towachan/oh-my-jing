/**
 * System Monitor e2e: integrated Node monitor API, the generic 「系统监控」 tab
 * next to 对话/轨迹, React dashboard, non-clickable sidebar mini status, and
 * theme on/off styling.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = artifactDir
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
  await page.addInitScript(() => {
    try { localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ monitorEnabled: true, monitorJournal: true })) } catch {}
  })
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
  seedHostPrefs(host.home, { monitorEnabled: true, monitorJournal: true })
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
  await page.waitForFunction(() => document.querySelectorAll('.dsh-jing-mon-card').length >= 8
    && document.querySelectorAll('.dsh-jing-mon-view table').length >= 4, undefined, { timeout: 15000 })
  await page.waitForTimeout(900)
  const view = await page.evaluate(() => {
    const root = document.querySelector('.dsh-jing-mon-view')
    const scroll = root?.querySelector('.dsh-jing-mon-scroll')
    const card = root?.querySelector('.dsh-jing-mon-card')
    const style = card ? getComputedStyle(card) : null
    const scrollStyle = scroll ? getComputedStyle(scroll) : null
    return {
      isolation: root ? getComputedStyle(root).isolation : null,
      rootOverflow: root ? getComputedStyle(root).overflow : null,
      rootFlexGrow: root ? getComputedStyle(root).flexGrow : null,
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
      showAllToggles: root?.querySelectorAll('.dsh-jing-mon-toggle input[type="checkbox"]').length ?? 0,
      composerDisplay: (() => { const seat = document.querySelector('[data-conversation-content][data-conversation-variant="main"] [data-composer-seat]'); return seat ? getComputedStyle(seat).display : null })(),
      rootBg: root ? getComputedStyle(root).backgroundColor : null,
      rootColor: root ? getComputedStyle(root).color : null,
      rootFont: root ? getComputedStyle(root).fontFamily : null,
      expectedFontSize: (() => { const probe = document.createElement('span'); probe.style.fontSize = 'var(--dsh-content-font-size, 14px)'; document.body.appendChild(probe); const value = getComputedStyle(probe).fontSize; probe.remove(); return value })(),
      fontSizeChecks: ['.dsh-jing-mon-scroll', '.dsh-jing-mon-head h2', '.dsh-jing-mon-host', '.dsh-jing-mon-muted', '.dsh-jing-mon-card h3', '.dsh-jing-mon-card h4', '.dsh-jing-mon-table', '.dsh-jing-mon-sensor', '.dsh-jing-mon-journal', '.dsh-jing-mon-range']
        .map((selector) => { const el = root?.querySelector(selector); return { selector, size: el ? getComputedStyle(el).fontSize : null } }),
      expectedBg: (() => { const probe = document.createElement('span'); probe.style.backgroundColor = 'var(--dsh-jing-flow-bg, var(--dsw-alias-bg-document-preview, var(--dsw-alias-bg-base)))'; document.body.appendChild(probe); const value = getComputedStyle(probe).backgroundColor; probe.remove(); return value })(),
      expectedColor: (() => { const probe = document.createElement('span'); probe.style.color = 'var(--dsw-alias-label-primary)'; document.body.appendChild(probe); const value = getComputedStyle(probe).color; probe.remove(); return value })(),
      expectedRootFont: (() => { const probe = document.createElement('span'); probe.style.fontFamily = 'var(--dsh-jing-font-prose, var(--dsw-font-family))'; document.body.appendChild(probe); const value = getComputedStyle(probe).fontFamily; probe.remove(); return value })(),
      bodyFont: getComputedStyle(document.body).fontFamily,
    }
  })
  const requiredText = ['系统监控', '温度 / 风扇', 'CPU', '内存', '磁盘', '网络', 'systemd 服务', '进程 Top', '日志', '容器', '更新于']
  check('React monitor view renders all cards/canvases/tables with generic labels', view.isolation === 'isolate'
    && view.rootHeight > 400 && view.cards === 8 && view.canvases === 5 && view.tables === 4
    && requiredText.every((text) => view.text.includes(text)), { ...view, text: view.text.slice(0, 200) })
  const pad = Number.parseFloat(view.paddingBottom)
  check('monitor view fills its flex area (no composer-overlay marker), hides the input card and scrolls on its own', view.rootOverflow === 'hidden'
    && view.rootFlexGrow === '1' && view.rootHeight > 400
    && view.scrollable && view.composerDisplay === 'none' && Number.isFinite(pad) && pad < 60, { rootOverflow: view.rootOverflow, rootFlexGrow: view.rootFlexGrow, rootHeight: view.rootHeight, paddingBottom: view.paddingBottom, scrollHeight: view.scrollHeight, clientHeight: view.clientHeight, composerDisplay: view.composerDisplay })
  check('monitor cards use theme surface/border tokens instead of hardcoded dark colors', /rgb/.test(view.cardBg ?? '') && view.cardBg !== 'rgba(0, 0, 0, 0)' && /rgb/.test(view.cardBorder ?? ''), { bg: view.cardBg, border: view.cardBorder })
  check('monitor view background, text color and font follow the active theme', view.rootBg === view.expectedBg && view.rootColor === view.expectedColor && view.rootFont === view.expectedRootFont, { rootBg: view.rootBg, expectedBg: view.expectedBg, rootColor: view.rootColor, expectedColor: view.expectedColor, rootFont: view.rootFont, expectedRootFont: view.expectedRootFont })
  check('monitor detail text uses the conversation body font size', view.fontSizeChecks.every((item) => item.size === view.expectedFontSize), { expected: view.expectedFontSize, values: view.fontSizeChecks })

  check('all four monitor API routes answer 200 from the integrated Node backend', apiResponses.get('snapshot') === 200
    && apiResponses.get('history?range=1h') === 200 && apiResponses.get('processes') === 200 && apiResponses.get('journal?lines=30') === 200, Object.fromEntries(apiResponses))
  check('snapshot payload has the expected host/cpu/memory/disks/services/sensors/containers shape', snapshotPayload !== null
    && typeof snapshotPayload.host?.hostname === 'string' && Array.isArray(snapshotPayload.cpu?.per_core)
    && typeof snapshotPayload.memory?.total === 'number' && Array.isArray(snapshotPayload.disks)
    && Array.isArray(snapshotPayload.services_system) && Array.isArray(snapshotPayload.services_user)
    && Array.isArray(snapshotPayload.containers) && typeof snapshotPayload.containers_ready === 'boolean'
    && Array.isArray(snapshotPayload.sensors?.items) && typeof snapshotPayload.updated_at === 'number', snapshotPayload && {
      host: Object.keys(snapshotPayload.host ?? {}), cpu: Object.keys(snapshotPayload.cpu ?? {}),
      keys: Object.keys(snapshotPayload),
    })
  check('empty focus-service list hides the show-all toggle and shows all active system services', view.showAllToggles === 0, { showAllToggles: view.showAllToggles })
  const miniAfter = await page.evaluate(() => document.querySelector('.dsh-jing-mon-mini')?.textContent ?? '')
  const hasTempItem = Array.isArray(snapshotPayload?.sensors?.items) && snapshotPayload.sensors.items.some((item) => item.kind === 'temp' && Number.isFinite(item.value))
  check('sidebar mini TEMP line shows a real temperature when temperature sensors exist', !hasTempItem || /TEMP\s*[-\d.]+\s*°C/.test(miniAfter), { miniAfter, hasTempItem })
  await page.screenshot({ path: path.join(SHOTS, 'system-monitor.png') })

  // Switching back to chat keeps the monitor tab available.
  await page.locator('[data-conversation-tabs] [role="tab"]', { hasText: '对话' }).first().click()
  await page.waitForSelector('[data-slot="conversation.chat.flow"]', { timeout: 5000 }).catch(() => {})
  const chatSeat = await page.evaluate(() => {
    const seat = document.querySelector('[data-conversation-content][data-conversation-variant="main"] [data-composer-seat]')
    return { monitorTab: [...document.querySelectorAll('[data-conversation-tabs] [role="tab"]')].some((el) => el.textContent === '系统监控'), display: seat ? getComputedStyle(seat).display : null }
  })
  check('switching back to 对话 works and restores the input card', chatSeat.monitorTab && chatSeat.display !== 'none', chatSeat)
  await context.close()

  // Theme off must keep the monitor view and sidebar mini usable with DSH tokens.
  const context2 = await browser.newContext({ viewport: { width: 1200, height: 820 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page2 = await context2.newPage()
  page2.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page2.addInitScript(() => {
    try { localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ themeEnabled: false, monitorEnabled: true, monitorJournal: true })) } catch {}
  })
  seedHostPrefs(host.home, { themeEnabled: false, monitorEnabled: true, monitorJournal: true })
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

  // Themed light palette + custom prose/UI fonts, with journalctl switch off:
  // verify font/colour tokens, journal card/fetch removal and the process card.
  const context3 = await browser.newContext({ viewport: { width: 1250, height: 850 }, locale: 'zh-CN', colorScheme: 'light' })
  const page3 = await context3.newPage()
  page3.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  const journalRequests3 = []
  page3.on('request', (request) => { if (request.url().includes('/oh-my-jing/monitor/api/journal')) journalRequests3.push(request.url()) })
  await page3.addInitScript(() => {
    try {
      localStorage.setItem('oh-my-jing:prefs', JSON.stringify({
        themeEnabled: true, palette: 'gemini', fontScheme: 'serif', fontUi: 'Georgia', fontCode: 'JetBrains Mono', monitorEnabled: true, monitorJournal: false, monitorFocusServices: ['__no-match-service__'],
      }))
    } catch {}
  })
  seedHostPrefs(host.home, {
    themeEnabled: true, palette: 'gemini', fontScheme: 'serif', fontUi: 'Georgia', fontCode: 'JetBrains Mono',
    monitorEnabled: true, monitorJournal: false, monitorFocusServices: ['__no-match-service__'],
  })
  await page3.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page3.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page3.waitForTimeout(400)
  await page3.locator('[data-composer-input]').click()
  await page3.keyboard.type('主题与日志开关')
  await page3.keyboard.press('Enter')
  await page3.waitForFunction(() => [...document.querySelectorAll('[data-conversation-tabs] [role="tab"]')].some((el) => el.textContent === '系统监控'), undefined, { timeout: 15000 })
  await page3.locator('[data-conversation-tabs] [role="tab"]', { hasText: '系统监控' }).first().click()
  await page3.waitForSelector('.dsh-jing-mon-view .dsh-jing-mon-card', { timeout: 15000 })
  await page3.waitForTimeout(700)
  const themed = await page3.evaluate(() => {
    const root = document.querySelector('.dsh-jing-mon-view')
    const card = root?.querySelector('.dsh-jing-mon-card')
    const resolve = (property, expression) => { const probe = document.createElement('span'); probe.style[property] = expression; document.body.appendChild(probe); const value = getComputedStyle(probe)[property]; probe.remove(); return value }
    return {
      themeOn: document.body.hasAttribute('data-oh-my-jing'),
      palette: document.body.getAttribute('data-dsh-jing-palette'),
      dark: document.body.hasAttribute('data-ds-dark-theme'),
      font: root ? getComputedStyle(root).fontFamily : '',
      bg: root ? getComputedStyle(root).backgroundColor : '',
      expectedBg: resolve('backgroundColor', 'var(--dsh-jing-flow-bg, var(--dsw-alias-bg-document-preview, var(--dsw-alias-bg-base)))'),
      color: root ? getComputedStyle(root).color : '',
      expectedColor: resolve('color', 'var(--dsw-alias-label-primary)'),
      cardBg: card ? getComputedStyle(card).backgroundColor : '',
      journalCard: root?.querySelector('.dsh-jing-mon-journal') !== null,
      cards: root?.querySelectorAll('.dsh-jing-mon-card').length ?? 0,
      hasProcesses: root?.innerText?.includes('进程 Top') ?? false,
      showAllToggles: root?.querySelectorAll('.dsh-jing-mon-toggle input[type="checkbox"]').length ?? 0,
      noMatchText: root?.innerText?.includes('没有匹配的服务') ?? false,
    }
  })
  check('themed light palette and custom font drive monitor font and colours', themed.themeOn && themed.palette === 'gemini' && themed.dark === false
    && themed.font.includes('Georgia') && themed.bg === themed.expectedBg && themed.color === themed.expectedColor
    && /rgb/.test(themed.cardBg) && themed.cardBg !== 'rgba(0, 0, 0, 0)', themed)
  check('journalctl switch off removes the journal card, stops journal polling and keeps processes', themed.journalCard === false && journalRequests3.length === 0
    && themed.cards === 7 && themed.hasProcesses, { ...themed, journalRequests: journalRequests3.length })
  check('configured focus-service prefixes filter the default system service rows and show the all toggle', themed.showAllToggles === 1
    && themed.noMatchText === true, { showAllToggles: themed.showAllToggles, noMatchText: themed.noMatchText })
  await context3.close()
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
