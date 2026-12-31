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
import { browserName, launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, prefsFile, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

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
const readLayout = (page) => page.evaluate(() => {
  const R = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, right: b.right, bottom: b.bottom } }
  const cs = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el) : null }
  const panel = R('.dsh-jing-flow-panel'); const card = R('[data-composer-card]'); const dock = R('[data-composer-dock]'); const status = R('[data-dsh-jing-composer-status]')
  const panelEl = document.querySelector('.dsh-jing-flow-panel'); const panelCs = panelEl ? getComputedStyle(panelEl) : null
  const seat = R('[data-composer-seat]')
  const pill = R('[data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]')
  const colEl = document.querySelector('[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])')
  const col = colEl ? getComputedStyle(colEl) : null
  const activity = cs('[data-composer-dock] [data-composer-stat="activity"]')
  const usage = cs('[data-composer-dock] [data-composer-stat="usage"]')
  const dockEl = document.querySelector('[data-composer-dock]')
  const dockDisplay = dockEl ? getComputedStyle(dockEl).display : null
  const contentEl = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
  const contentAfter = contentEl ? getComputedStyle(contentEl, '::after') : null
  const addBtn = document.querySelector('[data-composer-card] [class*="_add"]')
  const primaryBtn = document.querySelector('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
    ?? document.querySelector('[data-composer-card] button[class*="_primary"]')
  const primaryRect = primaryBtn ? primaryBtn.getBoundingClientRect() : null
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
    panelBorder: panelCs?.borderTopWidth ?? null, panelRadius: panelCs?.borderTopLeftRadius ?? null,
    pill: norm(pill), sendBtn: norm(primaryRect),
    inputFs: document.querySelector('[data-composer-input]') ? getComputedStyle(document.querySelector('[data-composer-input]')).fontSize : null,
    placeholderFs: document.querySelector('[data-composer-placeholder]') ? getComputedStyle(document.querySelector('[data-composer-placeholder]')).fontSize : null,
    colWidth: colEl ? Math.round(colEl.getBoundingClientRect().width) : null, colPadL: col?.paddingLeft ?? null, colPadR: col?.paddingRight ?? null,
    activityDisplay: activity?.display ?? null, usageDisplay: usage?.display ?? null,
    dockDisplay,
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
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
    await page.waitForTimeout(600)
    const m = await readLayout(page)
    check('390: hero line art kept, active chat line art hidden on phone', heroLine === '0.24' && m.lineOpacity === '0', { heroLine, active: m.lineOpacity })
    check('390: phone touch targets are at least 32px', m.addSize !== null && m.primarySize !== null && m.triggerSize !== null
      && m.addSize.w >= 32 && m.addSize.h >= 32 && m.primarySize.w >= 32 && m.primarySize.h >= 32
      && m.triggerSize.h >= 32, { add: m.addSize, primary: m.primarySize, trigger: m.triggerSize })
    check('390: no horizontal page overflow', m.docW <= m.vw, m)
    check('390: composer placeholder is content-sized while the editable stays 16px', m.inputFs === '16px' && m.placeholderFs === '14px',
      { inputFs: m.inputFs, placeholderFs: m.placeholderFs })
    check('390: conversation panel is full-bleed without a frame', m.panel !== null && m.card !== null
      && m.panel.x === 0 && m.colWidth !== null && Math.abs(m.panel.w - m.colWidth) <= 1
      && m.panelBorder === '0px' && m.panelRadius === '0px'
      && m.colPadL === '16px' && m.colPadR === '16px'
      && m.card.x >= 12 && m.card.right <= m.vw - 12, m)
    check('390: composer keeps bottom room with dock hidden on phones', m.card !== null && m.dockDisplay === 'none'
      && m.vh - m.card.bottom >= 12 && m.card.bottom <= m.vh, m)
    check('390: send button is centred in the input pill', m.pill !== null && m.sendBtn !== null
      && m.sendBtn.y >= m.pill.y && m.sendBtn.bottom <= m.pill.bottom
      && m.sendBtn.x >= m.pill.x && m.sendBtn.right <= m.pill.right
      && Math.abs((m.sendBtn.y - m.pill.y) - (m.pill.bottom - m.sendBtn.bottom)) <= 1, { pill: m.pill, send: m.sendBtn })
    const composerHits = await page.evaluate(() => {
      const add = document.querySelector('[data-composer-card] [class*="_add"]')
      const send = document.querySelector('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
      const probe = (el) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        const after = getComputedStyle(el, '::after')
        const cx = r.left + r.width / 2; const cy = r.top + r.height / 2
        const points = [[0, -21], [0, 21], [-21, 0], [21, 0]]
        const hits = points.map(([dx, dy]) => {
          const t = document.elementFromPoint(cx + dx, cy + dy)
          return { dx, dy, hit: t === el || el.contains(t), got: t ? t.tagName : null }
        })
        return { w: Math.round(r.width), h: Math.round(r.height), pseudoW: after.width, pseudoH: after.height, hits }
      }
      return { add: probe(add), send: probe(send) }
    })
    check('390: composer add/send keep 32px visuals with 44px touch hit areas',
      composerHits.add !== null && composerHits.send !== null
      && composerHits.add.w === 32 && composerHits.add.pseudoW === '44px' && composerHits.add.pseudoH === '44px'
      && composerHits.send.w === 32 && composerHits.send.pseudoW === '44px' && composerHits.send.pseudoH === '44px'
      && composerHits.add.hits.every((point) => point.hit) && composerHits.send.hits.every((point) => point.hit), composerHits)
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

  // Bundled Sarasa Mono SC subset on phones: the custom prose stack loads both
  // weights from the same-origin font route without a locally installed font.
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await patchHostPrefs(page, { fontProse: 'Sarasa Mono SC', fontUi: 'Noto Sans SC', fontCode: 'Fira Code' })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(500)
    const bundledFont = await page.evaluate(async () => {
      const regular = await document.fonts.load('16px "OhMyJing Sarasa Mono SC"', '中文Aa')
      const bold = await document.fonts.load('700 16px "OhMyJing Sarasa Mono SC"', '中文Aa')
      const notoRegular = await document.fonts.load('16px "OhMyJing Noto Sans SC"', '中文Aa')
      const notoSemi = await document.fonts.load('600 16px "OhMyJing Noto Sans SC"', '中文Aa')
      const firaRegular = await document.fonts.load('16px "OhMyJing Fira Code"', 'const x = 1')
      const style = document.getElementById('oh-my-jing-font-face-style')
      const body = getComputedStyle(document.body)
      const res = await fetch(new URL('oh-my-jing/fonts/sarasa-mono-sc-700-f9ba6eb7.woff2', document.baseURI))
      const bytes = await res.arrayBuffer()
      const resNoto = await fetch(new URL('oh-my-jing/fonts/noto-sans-sc-vf-e60598ef.woff2', document.baseURI))
      const notoBytes = (await resNoto.arrayBuffer()).byteLength
      const resFira = await fetch(new URL('oh-my-jing/fonts/fira-code-vf-408e876a.woff2', document.baseURI))
      const firaBytes = (await resFira.arrayBuffer()).byteLength
      return {
        loaded: regular.length > 0 && bold.length > 0,
        checkRegular: document.fonts.check('16px "OhMyJing Sarasa Mono SC"', '中文Aa'),
        checkBold: document.fonts.check('700 16px "OhMyJing Sarasa Mono SC"', '中文Aa'),
        proseVar: body.getPropertyValue('--dsh-jing-font-prose').trim(),
        uiVar: body.getPropertyValue('--dsw-font-family').trim(),
        codeVar: body.getPropertyValue('--ds-font-family-code').trim(),
        styleExists: style !== null,
        route: { status: res.status, type: res.headers.get('content-type'), size: bytes.byteLength },
        notoLoaded: notoRegular.length > 0 && notoSemi.length > 0 && document.fonts.check('600 16px "OhMyJing Noto Sans SC"', '中文Aa'),
        firaLoaded: firaRegular.length > 0 && document.fonts.check('700 16px "OhMyJing Fira Code"', 'const x = 1'),
        notoRoute: { status: resNoto.status, type: resNoto.headers.get('content-type'), size: notoBytes },
        firaRoute: { status: resFira.status, type: resFira.headers.get('content-type'), size: firaBytes },
      }
    })
    check('390 bundled font: Sarasa subset loads for prose Regular and Bold', bundledFont.loaded
      && bundledFont.checkRegular && bundledFont.checkBold && bundledFont.styleExists
      && bundledFont.proseVar.replace(/["']/g, '').startsWith('OhMyJing Sarasa Mono SC, Sarasa Mono SC, ')
      && bundledFont.route.status === 200 && bundledFont.route.type === 'font/woff2' && bundledFont.route.size > 1500000, bundledFont)
    check('390 bundled fonts: Noto Sans SC UI and Fira Code code load on phones', bundledFont.notoLoaded && bundledFont.firaLoaded
      && bundledFont.uiVar.replace(/["']/g, '').startsWith('OhMyJing Noto Sans SC, Noto Sans SC, ')
      && bundledFont.codeVar.replace(/["']/g, '').startsWith('OhMyJing Fira Code, Fira Code, ')
      && bundledFont.notoRoute.status === 200 && bundledFont.notoRoute.type === 'font/woff2' && bundledFont.notoRoute.size > 2000000
      && bundledFont.firaRoute.status === 200 && bundledFont.firaRoute.type === 'font/woff2' && bundledFont.firaRoute.size > 100000, bundledFont)
    await context.close()
  }

  // Mobile running status: a long activity wording shrinks inside the available
  // row width instead of dropping the whole word behind an early ellipsis.
  {
    mock.setScenario('multi-tool-slow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await send(page, '运行行长文案测试', 'multi-tool-slow')
    await page.waitForFunction(() => {
      const word = document.querySelector('[data-dsh-jing-composer-status] .dsh-jing-composer-status-word')
      return word !== null && (word.textContent ?? '').includes('正在运行命令')
    }, undefined, { timeout: 15000 })
    await page.waitForTimeout(120)
    const runText = await page.evaluate(() => {
      const st = document.querySelector('[data-dsh-jing-composer-status]')
      const textEl = st?.querySelector('.dsh-jing-composer-status-text')
      if (!st || !textEl) return null
      const word = textEl.querySelector('.dsh-jing-composer-status-word')
      const parts = [...textEl.querySelectorAll('.dsh-jing-composer-status-part')]
      const rect = (el) => { const b = el.getBoundingClientRect(); return { l: Math.round(b.left * 10) / 10, r: Math.round(b.right * 10) / 10, w: Math.round(b.width * 10) / 10 } }
      const ts = getComputedStyle(textEl)
      const ws = word ? getComputedStyle(word) : null
      const sr = st.getBoundingClientRect()
      const tr = textEl.getBoundingClientRect()
      return {
        display: ts.display,
        text: rect(textEl), word: word ? rect(word) : null,
        prefix: parts[0] ? rect(parts[0]) : null, suffix: parts[1] ? rect(parts[1]) : null,
        wordText: word?.textContent ?? '',
        wordOverflow: word ? ws.overflow : null, wordEllipsis: word ? ws.textOverflow : null,
        wordScrollW: word?.scrollWidth ?? null, wordClientW: word?.clientWidth ?? null,
        textScrollW: textEl.scrollWidth, textClientW: textEl.clientWidth,
        stRight: Math.round(sr.right * 10) / 10, textRight: Math.round(tr.right * 10) / 10,
      }
    })
    check('390 running: long activity wording uses the remaining row width', runText !== null
      && runText.display === 'flex' && runText.wordText.includes('正在运行命令')
      && runText.word !== null && runText.word.w >= 150
      && runText.textScrollW <= runText.textClientW + 1
      && runText.wordOverflow === 'hidden' && runText.wordEllipsis === 'ellipsis'
      && runText.wordScrollW > runText.wordClientW
      && runText.textRight <= runText.stRight + 1, runText)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-running-long.png') })
    await context.close()
  }

  // 320x568 narrow
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 320, height: 568, scheme: 'light' })
    await send(page, '窄屏基础测试', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
    await page.waitForTimeout(600)
    const m = await readLayout(page)
    check('320: no horizontal page overflow', m.docW <= m.vw, m)
    check('320: conversation panel is full-bleed without a frame and content keeps usable width', m.panel !== null
      && m.panel.x === 0 && m.colWidth !== null && Math.abs(m.panel.w - m.colWidth) <= 1
      && m.panelBorder === '0px' && m.panelRadius === '0px'
      && m.colPadL === '16px' && m.colPadR === '16px' && m.colWidth - 32 >= 240, m)
    check('320: composer keeps bottom room with dock hidden on phones', m.card !== null && m.dockDisplay === 'none'
      && m.vh - m.card.bottom >= 10 && m.card.bottom <= m.vh, m)
    check('320: message actions do not overlap timestamp or overflow row', m.actionOverlap === false && m.actionOverflow === false, m)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-320-chat.png') })
    await context.close()
  }

  // 390x844 dark: same basic footer fixes
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'dark' })
    await send(page, '暗色手机端基础测试', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
    await page.waitForTimeout(600)
    const m = await readLayout(page)
    check('390 dark: panel/footer basics hold in dark theme', m.panel !== null && m.card !== null && m.dockDisplay === 'none'
      && m.panel.x === 0 && m.panelBorder === '0px' && m.panelRadius === '0px'
      && m.vh - m.card.bottom >= 12 && m.card.bottom <= m.vh, m)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-390-dark-chat.png') })
    await context.close()
  }

  // 390 process rows (thinking / running commands / context) compact
  {
    mock.setScenario('multi-tool')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await send(page, '手机过程条目紧凑测试', 'multi-tool')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 30000 })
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
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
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

  // Mobile polish, first batch: touch feedback, message details, selection
  // bounds, tab row, and wide markdown table on a 390px phone.
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await send(page, '手机端样式第一批', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
    await page.waitForTimeout(500)
    const chat = await page.evaluate(async () => {
      const cs = (el, pseudo) => el ? getComputedStyle(el, pseudo) : null
      const bodyStyle = cs(document.body)
      const tap = bodyStyle.webkitTapHighlightColor || bodyStyle.getPropertyValue('-webkit-tap-highlight-color')
      const clockEnd = document.querySelector('[data-chat-flow] [data-clock="end"]')
      const timeEnd = clockEnd?.querySelector('[class*="_timeEnd"]') ?? null
      const timeStart = document.querySelector('[data-chat-flow] [data-clock="start"] [class*="_timeStart"]') ?? null
      const header = document.querySelector('[data-slot="conversation.header"] header')
      const seat = document.querySelector('[data-composer-seat]')
      const input = document.querySelector('[data-composer-input]')
      const flow = document.querySelector('[data-chat-flow]')
      const tabs = document.querySelector('[data-slot="conversation.header"] [data-conversation-tabs]')
      const tabsRow = tabs?.parentElement ?? null
      const tip = document.createElement('span')
      tip.setAttribute('role', 'tooltip'); tip.textContent = 't'
      const pinned = document.createElement('span')
      pinned.setAttribute('role', 'tooltip'); pinned.setAttribute('data-pinned', 'true'); pinned.textContent = 'p'
      document.body.append(tip, pinned)
      const tipDisplay = getComputedStyle(tip).display
      const pinnedDisplay = getComputedStyle(pinned).display
      tip.remove(); pinned.remove()
      const md = flow?.querySelector('[class*="_markdown"]') ?? flow?.querySelector('[data-markdown-variant]')
      const mdP = md?.querySelector('p') ?? null
      let img = null
      if (md !== null && md !== undefined) {
        img = document.createElement('img')
        img.alt = ''
        img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%222000%22/%3E'
        md.append(img)
        try { await img.decode() } catch {}
      }
      const imgRect = img ? img.getBoundingClientRect() : null
      const imgMaxH = img ? cs(img).maxHeight : null
      img?.remove()
      const plainImg = document.createElement('img')
      plainImg.src = img?.src ?? 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2264%22 height=%2264%22/%3E'
      plainImg.style.width = '64px'; plainImg.style.height = '64px'
      const holder = document.createElement('div')
      holder.setAttribute('data-message-attachments', '')
      holder.append(plainImg)
      flow?.append(holder)
      const attachmentMaxH = cs(plainImg).maxHeight
      const attachmentH = Math.round(plainImg.getBoundingClientRect().height)
      holder.remove()
      return {
        coarse: matchMedia('(pointer: coarse) and (hover: none)').matches,
        tap,
        timeEnd: timeEnd ? { overflow: cs(timeEnd).overflow, textOverflow: cs(timeEnd).textOverflow, whiteSpace: cs(timeEnd).whiteSpace } : null,
        timeStart: timeStart ? { overflow: cs(timeStart).overflow, textOverflow: cs(timeStart).textOverflow } : null,
        clockEndOverflow: clockEnd ? cs(clockEnd).overflow : null,
        headerSelect: header ? cs(header).userSelect : null,
        seatSelect: seat ? cs(seat).userSelect : null,
        flowSelect: flow ? cs(flow).userSelect : null,
        inputSelect: input ? cs(input).userSelect : null,
        tipDisplay, pinnedDisplay,
        imgH: imgRect ? Math.round(imgRect.height) : null,
        imgMaxH,
        attachmentMaxH, attachmentH,
        tabs: tabs ? { wrap: cs(tabs).flexWrap, overflowX: cs(tabs).overflowX, touchAction: cs(tabs).touchAction } : null,
        tabsRow: tabsRow ? cs(tabsRow).flexWrap : null,
        mdPWrap: mdP ? cs(mdP).textWrap : null,
        mdPW: mdP ? Math.round(mdP.getBoundingClientRect().width) : null,
        mdW: md ? Math.round(md.getBoundingClientRect().width) : null,
        clockNumeric: clockEnd ? cs(clockEnd).fontVariantNumeric : null,
      }
    })
    check('390: touch context matches coarse/no-hover and tap highlight is transparent', chat.coarse && chat.tap === 'rgba(0, 0, 0, 0)', chat)
    check('390: message clock row clips and time ellipsizes', chat.clockEndOverflow === 'hidden'
      && chat.timeEnd !== null && chat.timeEnd.overflow === 'hidden' && chat.timeEnd.textOverflow === 'ellipsis' && chat.timeEnd.whiteSpace === 'nowrap'
      && chat.timeStart !== null && chat.timeStart.overflow === 'hidden' && chat.timeStart.textOverflow === 'ellipsis', chat)
    check('390: chrome selection is disabled while chat/input text stays selectable', chat.headerSelect === 'none'
      && chat.seatSelect === 'none' && chat.flowSelect === 'text' && chat.inputSelect === 'text', chat)
    check('390: hover-only tooltip is hidden while pinned tooltip stays', chat.tipDisplay === 'none' && chat.pinnedDisplay !== 'none', chat)
    check('390: markdown image height is capped while attachment image keeps its size', chat.imgH !== null && chat.imgH <= 220
      && chat.attachmentMaxH === 'none' && chat.attachmentH === 64, chat)
    check('390: header tab row stays on one line and scrolls horizontally', chat.tabs !== null
      && chat.tabs.wrap === 'nowrap' && chat.tabs.overflowX === 'auto' && chat.tabs.touchAction === 'pan-x'
      && chat.tabsRow === 'nowrap', chat)
    check('390: markdown paragraphs keep normal wrapping without narrowing the phone column',
      chat.mdPWrap === 'wrap' && chat.mdPW !== null && chat.mdW !== null && chat.mdPW === chat.mdW
      && chat.clockNumeric === 'tabular-nums', chat)

    mock.setScenario('mobile-table')
    await send(page, '手机端宽表测试', 'mobile-table')
    await page.waitForSelector('.md-table-wide', { timeout: 25000 })
    await page.waitForTimeout(400)
    const table = await page.evaluate(() => {
      const wrap = document.querySelector('.md-table-wide')
      if (!wrap) return null
      const ths = [...wrap.querySelectorAll('th')]
      const r = wrap.getBoundingClientRect()
      const heading = document.querySelector('.md-table-wide')?.closest('[class*="_markdown"]')?.querySelector('h2')
      const td = wrap.querySelector('td')
      return {
        headingWrap: heading ? getComputedStyle(heading).textWrap : null,
        cellNumeric: td ? getComputedStyle(td).fontVariantNumeric : null,
        vw: innerWidth, docW: document.documentElement.scrollWidth,
        wrapX: getComputedStyle(wrap).overflowX,
        overflow: wrap.scrollWidth > wrap.clientWidth,
        wrapRight: Math.round(r.right),
        thCount: ths.length,
        thMaxH: ths.length > 0 ? Math.max(...ths.map((th) => Math.round(th.getBoundingClientRect().height))) : null,
        thNowrap: ths.every((th) => getComputedStyle(th).whiteSpace === 'nowrap'),
      }
    })
    check('390: wide markdown table scrolls inside its wrapper with readable headers', table !== null
      && table.vw === 390 && table.docW <= table.vw && table.wrapX === 'auto' && table.overflow
      && table.wrapRight <= table.vw + 1 && table.thCount >= 4 && table.thMaxH !== null && table.thMaxH <= 140, table)
    check('390: mobile markdown headings balance and table cells use tabular numerals',
      table !== null && table.headingWrap === 'balance' && table.cellNumeric === 'tabular-nums', table)
    await context.close()
  }

  // 390 settings: 16px inputs, touch targets, hover gating, press feedback.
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
    const probes = await page.evaluate(() => {
      const root = document.querySelector('.dsh-jing-settings')
      if (root === null) return null
      const box = document.createElement('div')
      box.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;z-index:-1;'
      box.innerHTML = '<button class="dsh-jing-settings-tab">t</button>'
        + '<button class="dsh-jing-theme-button">b</button>'
        + '<button class="dsh-jing-segment-option">s</button>'
        + '<button class="dsh-jing-activity-button">a</button>'
        + '<input class="dsh-jing-theme-input">'
        + '<div class="dsh-jing-theme-editor"><textarea></textarea></div>'
        + '<select class="dsh-jing-activity-select"></select>'
        + '<input class="dsh-jing-font-input">'
        + '<div class="dsh-jing-activity-row"></div>'
      root.append(box)
      const q = (s) => box.querySelector(s)
      const h = (s) => Math.round(q(s).getBoundingClientRect().height)
      const fs = (s) => parseFloat(getComputedStyle(q(s)).fontSize)
      const result = {
        tabH: h('.dsh-jing-settings-tab'), themeBtnH: h('.dsh-jing-theme-button'), segmentH: h('.dsh-jing-segment-option'),
        activityBtnH: h('.dsh-jing-activity-button'), inputH: h('.dsh-jing-theme-input'), fontInputH: h('.dsh-jing-font-input'),
        themeInputFont: fs('.dsh-jing-theme-input'), textareaFont: fs('.dsh-jing-theme-editor textarea'), selectFont: fs('.dsh-jing-activity-select'), fontInputFont: fs('.dsh-jing-font-input'),
        activityRowWrap: getComputedStyle(q('.dsh-jing-activity-row')).flexWrap,
        switchAfter: null, switchHit: false,
      }
      box.remove()
      const sw = document.createElement('button')
      sw.className = 'dsh-jing-switch'
      sw.style.cssText = 'position:fixed;left:120px;top:140px;z-index:99999;'
      root.append(sw)
      const r = sw.getBoundingClientRect()
      const after = getComputedStyle(sw, '::after')
      result.switchAfter = { content: after.content, position: after.position }
      result.switchHit = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.bottom + 6)) === sw
      sw.remove()
      return result
    })
    await page.evaluate(() => {
      const root = document.querySelector('.dsh-jing-settings')
      const btn = document.createElement('button')
      btn.id = 'probe-hover-tab'; btn.className = 'dsh-jing-settings-tab'; btn.textContent = 'hover'
      btn.style.cssText = 'position:fixed;left:140px;top:260px;z-index:99999;'
      root.append(btn)
    })
    await page.mouse.move(170, 275)
    await page.waitForTimeout(120)
    const hover = await page.evaluate(() => ({
      bg: getComputedStyle(document.querySelector('#probe-hover-tab')).backgroundColor,
      hoverNone: matchMedia('(hover: none)').matches,
    }))
    await page.mouse.down()
    await page.waitForTimeout(50)
    const active = await page.evaluate(() => {
      const el = document.querySelector('#probe-hover-tab')
      return { filter: getComputedStyle(el).filter, active: el.matches(':active') }
    })
    await page.mouse.up()
    await page.evaluate(() => { document.querySelector('#probe-hover-tab')?.remove() })
    check('390 settings: own inputs are 16px on coarse pointers', probes !== null
      && probes.themeInputFont >= 16 && probes.textareaFont >= 16 && probes.selectFont >= 16 && probes.fontInputFont >= 16, probes)
    check('390 settings: touch targets reach 40px or expand hit area', probes !== null
      && probes.tabH >= 40 && probes.themeBtnH >= 40 && probes.segmentH >= 40 && probes.activityBtnH >= 40
      && probes.inputH >= 40 && probes.fontInputH >= 40 && probes.activityRowWrap === 'wrap'
      && probes.switchAfter?.content !== 'none' && probes.switchAfter?.position === 'absolute' && probes.switchHit, probes)
    check('390 settings: hover paint is gated off on touch while press feedback stays', probes !== null
      && hover.hoverNone === true && hover.bg === 'rgba(0, 0, 0, 0)'
      && active.active === true && active.filter.includes('brightness'), { probes, hover, active })
    await page.locator('[data-dsh-jing-settings-entry="theme"]').first().click()
    await page.waitForTimeout(160)
    const realRows = await page.evaluate(() => {
      const root = document.querySelector('.dsh-jing-settings')
      const rr = root.getBoundingClientRect()
      const rows = [...root.querySelectorAll('.dsh-jing-settings-row')].filter((row) => row.getBoundingClientRect().width > 0)
      return {
        docSw: document.documentElement.scrollWidth, vw: innerWidth,
        rootSw: root.scrollWidth, rootCw: root.clientWidth,
        minText: Math.min(...rows.map((row) => Math.round(row.querySelector('.dsh-jing-settings-row-text').getBoundingClientRect().width))),
        overflow: rows.filter((row) => {
          const control = row.querySelector('.dsh-jing-settings-row-control').getBoundingClientRect()
          return control.right > rr.right + 1 || control.left < rr.left - 1
        }).length,
      }
    })
    check('390 settings: rows keep readable copy and controls inside the card', realRows.docSw <= realRows.vw
      && realRows.rootSw <= realRows.rootCw + 1 && realRows.minText >= 80 && realRows.overflow === 0, realRows)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-settings-polish.png') })
    await context.close()
  }

  // 320 settings page and the plugin-detail inline settings page.
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 320, height: 760, scheme: 'light' })
    await page.locator('[data-sidebar-opener]').first().click()
    await page.waitForTimeout(350)
    await page.locator('button[aria-label="账号菜单"]').first().click({ force: true })
    await page.waitForTimeout(300)
    await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    await page.waitForTimeout(350)
    await page.locator('nav button', { hasText: 'Oh My Jing' }).first().click({ force: true })
    await page.waitForSelector('.dsh-jing-settings', { timeout: 8000 })
    await page.waitForTimeout(300)
    const entryIds = await page.evaluate(() => [...document.querySelectorAll('[data-dsh-jing-settings-entry]')].map((el) => el.getAttribute('data-dsh-jing-settings-entry')))
    check('320 settings: home lists all ten groups grouped by category', entryIds.length === 10, entryIds)
    const modalGroups = []
    for (const id of entryIds) {
      await page.locator(`[data-dsh-jing-settings-entry="${id}"]`).click()
      await page.waitForTimeout(160)
      modalGroups.push(await page.evaluate(() => {
        const root = document.querySelector('.dsh-jing-settings')
        const rr = root.getBoundingClientRect()
        const rows = [...root.querySelectorAll('.dsh-jing-settings-row')].filter((row) => row.getBoundingClientRect().width > 0)
        return {
          group: root.querySelector('.dsh-jing-settings-group:not([hidden]) .dsh-jing-settings-group-title')?.textContent ?? null,
          back: root.querySelector('[data-dsh-jing-settings-back]')?.textContent ?? null,
          docSw: document.documentElement.scrollWidth, vw: innerWidth,
          rootSw: root.scrollWidth, rootCw: root.clientWidth,
          minText: rows.length === 0 ? 100 : Math.min(...rows.map((row) => Math.round(row.querySelector('.dsh-jing-settings-row-text').getBoundingClientRect().width))),
          overflow: rows.filter((row) => {
            const control = row.querySelector('.dsh-jing-settings-row-control').getBoundingClientRect()
            return control.right > rr.right + 1 || control.left < rr.left - 1
          }).length,
        }
      }))
      await page.locator('[data-dsh-jing-settings-back]').click()
      await page.waitForTimeout(90)
    }
    check('320 settings: all groups drill down with readable copy, visible back and no page overflow', modalGroups.length === 10
      && modalGroups.every((group) => group.group !== null && group.back !== null && group.docSw <= group.vw && group.rootSw <= group.rootCw + 1
        && group.minText >= 80 && group.overflow === 0), modalGroups)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-settings-320.png') })
    await context.close()
  }
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await page.locator('[data-sidebar-opener]').first().click()
    await page.waitForTimeout(400)
    await page.locator('button[aria-label="插件"]').first().click({ force: true })
    await page.waitForTimeout(1000)
    await page.locator('button, [role="button"], a').filter({ hasText: /Oh My Jing|oh-my-jing/i }).first().click({ force: true })
    await page.waitForTimeout(800)
    await page.locator('button[aria-label="配置 Oh My Jing"]').first().click({ force: true })
    await page.waitForSelector('[data-plugin-config] .dsh-jing-settings', { timeout: 10000 })
    await page.waitForTimeout(400)
    const scanInline = () => page.evaluate(() => {
      const root = document.querySelector('[data-plugin-config] .dsh-jing-settings')
      if (!root) return null
      const rr = root.getBoundingClientRect()
      const rows = [...root.querySelectorAll('.dsh-jing-settings-row')].filter((row) => row.getBoundingClientRect().width > 0)
      return {
        docSw: document.documentElement.scrollWidth, vw: innerWidth,
        rootSw: root.scrollWidth, rootCw: root.clientWidth,
        group: root.querySelector('.dsh-jing-settings-group:not([hidden]) .dsh-jing-settings-group-title')?.textContent ?? null,
        tab: root.querySelector('.dsh-jing-settings-tab[aria-selected="true"]')?.textContent ?? null,
        tabsDisplay: root.querySelector('.dsh-jing-settings-tabs') ? getComputedStyle(root.querySelector('.dsh-jing-settings-tabs')).display : null,
        minText: rows.length === 0 ? 100 : Math.min(...rows.map((row) => Math.round(row.querySelector('.dsh-jing-settings-row-text').getBoundingClientRect().width))),
        overflow: rows.filter((row) => {
          const control = row.querySelector('.dsh-jing-settings-row-control').getBoundingClientRect()
          return control.right > rr.right + 1 || control.left < rr.left - 1
        }).length,
      }
    })
    await page.locator('[data-plugin-config] [data-dsh-jing-settings-entry="theme"]').click()
    await page.waitForTimeout(160)
    const inlineAppearance = await scanInline()
    await page.locator('[data-plugin-config] [data-dsh-jing-settings-back]').click()
    await page.waitForTimeout(100)
    await page.locator('[data-plugin-config] [data-dsh-jing-settings-entry="composer"]').click()
    await page.waitForTimeout(250)
    const inlineChat = await scanInline()
    check('390 plugin detail: inline settings drill down and stay free of overflow or squeezed rows', inlineAppearance !== null && inlineChat !== null
      && inlineAppearance.tabsDisplay === 'none' && inlineChat.tabsDisplay === 'none'
      && inlineAppearance.group === '主题外观' && inlineChat.group === '输入框'
      && [inlineAppearance, inlineChat].every((scan) => scan.docSw <= scan.vw && scan.rootSw <= scan.rootCw + 1
        && scan.minText >= 80 && scan.overflow === 0), { inlineAppearance, inlineChat })
    await page.screenshot({ path: path.join(SHOTS, 'mobile-plugin-inline-settings.png') })
    await context.close()
  }

  // 390 question card: one scroll surface, sticky footer, floating pure-action header.
  {
    mock.setScenario('ask-question-mobile')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await send(page, '手机端提问卡样式', 'ask-question-mobile')
    await page.waitForSelector('[data-dsh-jing-question-surface]', { timeout: 25000 })
    await page.waitForTimeout(500)
    const q = await page.evaluate(() => {
      const surface = document.querySelector('[data-dsh-jing-question-surface]')
      if (surface === null) return null
      const scroll = surface.querySelector(':scope > [data-question-scroll]')
      const footer = surface.querySelector(':scope > footer')
      const header = surface.querySelector(':scope > header')
      const titleWrap = scroll?.querySelector(':scope > div:first-child')
      const btn = header?.querySelector('button')
      const expand = header?.querySelector('[data-dsh-jing-question-expand]')
      const expandRect = expand?.getBoundingClientRect() ?? null
      const actions = header?.querySelector(':scope > div:last-child')
      const closeBtn = actions?.querySelector(':scope > button:last-of-type')
      const cs = (el, pseudo) => el ? getComputedStyle(el, pseudo) : null
      const afterBox = (el) => { if (!el) return null; const a = cs(el, '::after'); return { content: a.content, position: a.position, w: a.width, h: a.height } }
      const s = surface.getBoundingClientRect()
      const h = header?.getBoundingClientRect() ?? null
      return {
        vw: innerWidth, docW: document.documentElement.scrollWidth,
        surfaceOverflowY: cs(surface).overflowY, surfaceOverflowX: cs(surface).overflowX,
        surfaceOverflow: surface.scrollWidth <= surface.clientWidth + 1,
        bodyOverflowY: cs(scroll)?.overflowY ?? null,
        footerPosition: cs(footer)?.position ?? null, footerBg: cs(footer)?.backgroundColor ?? null,
        headerPosition: cs(header)?.position ?? null, headerZ: cs(header)?.zIndex ?? null,
        headerRightGap: h ? Math.round(s.right - h.right) : null,
        headerTopGap: h ? Math.round(h.top - s.top) : null,
        btnPosition: cs(btn)?.position ?? null,
        btnHitAfter: afterBox(btn),
        expandHitAfter: afterBox(expand),
        titleWrap: cs(titleWrap)?.overflowWrap ?? null,
        titlePadRight: cs(titleWrap)?.paddingRight ?? null,
        headerButtonCount: header ? header.querySelectorAll(':scope > div > button').length : 0,
        expandBeforeClose: expand != null && closeBtn != null && expand.parentElement === actions && expand.nextElementSibling === closeBtn,
        expand: expand === undefined ? null : {
          label: expand.getAttribute('aria-label'), expanded: expand.getAttribute('aria-expanded'),
          w: expandRect ? Math.round(expandRect.width) : 0, h: expandRect ? Math.round(expandRect.height) : 0,
        },
      }
    })
    check('390 question card: whole card scrolls once with sticky footer and floating actions', q !== null
      && q.docW <= q.vw && q.surfaceOverflowY === 'auto' && q.surfaceOverflowX === 'hidden'
      && q.bodyOverflowY === 'visible' && q.footerPosition === 'sticky'
      && q.headerPosition === 'absolute' && q.headerZ === '2'
      && q.headerRightGap !== null && q.headerRightGap <= 10
      && q.headerTopGap !== null && q.headerTopGap <= 10
      && q.btnPosition === 'relative' && q.btnHitAfter?.content !== 'none' && q.btnHitAfter?.position === 'absolute'
      && q.btnHitAfter?.w === '44px' && q.btnHitAfter?.h === '44px'
      && q.expandHitAfter?.w === '44px' && q.expandHitAfter?.h === '44px'
      && q.titleWrap === 'anywhere' && q.titlePadRight === '104px' && q.surfaceOverflow
      && q.expand !== null && q.expand.label === '展开回答' && q.expand.expanded === 'false'
      && q.expand.w === 24 && q.expand.h === 24
      && q.headerButtonCount === 3 && q.expandBeforeClose === true, q)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-question-card.png') })
    await context.close()
  }

  // Second batch 12: manual fullscreen question card + answer field kept in
  // the visible band when the keyboard shrinks the viewport.
  {
    mock.setScenario('ask-question-mobile-long')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await send(page, '手机端提问卡全屏', 'ask-question-mobile-long')
    await page.waitForSelector('[data-dsh-jing-question-surface]', { timeout: 25000 })
    await page.waitForTimeout(500)
    const before = await page.evaluate(() => {
      const surface = document.querySelector('[data-dsh-jing-question-surface]')
      const mount = surface?.closest('.dsh-jing-question-flow-item')
      const btn = surface?.querySelector('[data-dsh-jing-question-expand]')
      return {
        scrollable: surface ? surface.scrollHeight > surface.clientHeight + 40 : false,
        btnExists: btn != null, expanded: btn?.getAttribute('aria-expanded') ?? null,
        mountHeight: mount ? Math.round(mount.getBoundingClientRect().height) : 0,
        surfacePos: surface ? getComputedStyle(surface).position : null,
      }
    })
    check('390 question fullscreen: long card offers a collapsed expand button', before.scrollable && before.btnExists
      && before.expanded === 'false' && before.surfacePos !== 'fixed' && before.mountHeight > 100, before)
    await page.locator('[data-dsh-jing-question-expand]').click()
    await page.waitForTimeout(250)
    const full = await page.evaluate(() => {
      const surface = document.querySelector('[data-dsh-jing-question-surface]')
      const mount = surface?.closest('.dsh-jing-question-flow-item')
      const header = document.querySelector('[data-slot="conversation.header"] header')
      const seat = document.querySelector('[data-composer-seat]')
      const card = seat?.querySelector('[data-composer-card]')
      const btn = surface?.querySelector('[data-dsh-jing-question-expand]')
      const s = surface?.getBoundingClientRect()
      const h = header?.getBoundingClientRect()
      const st = seat?.getBoundingClientRect()
      const c = card?.getBoundingClientRect()
      const m = mount?.getBoundingClientRect()
      return {
        attr: mount?.hasAttribute('data-dsh-jing-question-full') ?? false,
        aria: btn?.getAttribute('aria-expanded') ?? null,
        pos: surface ? getComputedStyle(surface).position : null,
        zIndex: surface ? getComputedStyle(surface).zIndex : null,
        maxHeight: surface ? getComputedStyle(surface).maxHeight : null,
        top: s ? Math.round(s.top) : null, bottom: s ? Math.round(s.bottom) : null,
        left: s ? Math.round(s.left) : null, width: s ? Math.round(s.width) : null,
        headerBottom: h ? Math.round(h.bottom) : null,
        seatTop: st ? Math.round(st.top) : null,
        cardLeft: c ? Math.round(c.left) : null, cardWidth: c ? Math.round(c.width) : null,
        mountHeight: m ? Math.round(m.height) : 0,
        inFlow: mount?.parentElement?.hasAttribute('data-chat-flow') ?? false,
      }
    })
    check('390 question fullscreen: expands into the header-to-composer band and keeps its flow slot', full.attr
      && full.aria === 'true' && full.pos === 'fixed' && full.inFlow
      && full.zIndex === '10' && full.maxHeight === 'none'
      && full.top >= full.headerBottom + 6 && full.bottom <= full.seatTop - 6
      && Math.abs((full.bottom - full.top) - (full.seatTop - full.headerBottom - 16)) <= 2
      && full.cardWidth !== null && Math.abs(full.width - full.cardWidth) <= 2
      && Math.abs(full.left - full.cardLeft) <= 2
      && Math.abs(full.mountHeight - before.mountHeight) <= 2, full)
    await page.locator('.dsh-jing-question-custom-label').click()
    await page.waitForTimeout(300)
    const anchored = await page.evaluate(async () => {
      const surface = document.querySelector('[data-dsh-jing-question-surface]')
      const textarea = surface?.querySelector('textarea')
      if (!surface || !textarea) return null
      surface.scrollTop = 0
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const first = surface.getBoundingClientRect()
      const beforeShrink = textarea.getBoundingClientRect()
      const shown = beforeShrink.height > 0
      const vv = window.visualViewport
      Object.defineProperty(vv, 'height', { configurable: true, get: () => 420 })
      Object.defineProperty(vv, 'offsetTop', { configurable: true, get: () => 0 })
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 420))
      const s = surface.getBoundingClientRect()
      const f = surface.querySelector(':scope > footer').getBoundingClientRect()
      const h = document.querySelector('[data-slot="conversation.header"] header').getBoundingClientRect()
      const seat = document.querySelector('[data-composer-seat]').getBoundingClientRect()
      const field = textarea.getBoundingClientRect()
      return {
        shown,
        wasOut: shown && beforeShrink.bottom > first.bottom - 20,
        focused: document.activeElement === textarea,
        headerBottom: Math.round(h.bottom), seatTop: Math.round(seat.top),
        surfaceTop: Math.round(s.top), surfaceBottom: Math.round(s.bottom),
        footerTop: Math.round(f.top),
        fieldTop: Math.round(field.top), fieldBottom: Math.round(field.bottom),
        scrollTop: Math.round(surface.scrollTop),
      }
    })
    check('390 question fullscreen: keyboard shrink keeps the card in the band and scrolls the answer field into view', anchored !== null
      && anchored.shown && anchored.wasOut && anchored.focused && anchored.scrollTop > 0
      && anchored.surfaceTop >= anchored.headerBottom + 6
      && anchored.surfaceBottom <= Math.min(anchored.seatTop, 420) - 6
      && anchored.fieldTop >= anchored.surfaceTop
      && anchored.fieldBottom <= anchored.footerTop + 2, anchored)
    await page.evaluate(async () => {
      const vv = window.visualViewport
      delete vv.height
      delete vv.offsetTop
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 220))
    })
    await page.locator('[data-dsh-jing-question-expand]').click()
    await page.waitForTimeout(200)
    const collapsed = await page.evaluate(() => {
      const surface = document.querySelector('[data-dsh-jing-question-surface]')
      const mount = surface?.closest('.dsh-jing-question-flow-item')
      const btn = surface?.querySelector('[data-dsh-jing-question-expand]')
      return {
        attr: mount?.hasAttribute('data-dsh-jing-question-full') ?? false,
        mountHeightStyle: mount?.style.height ?? null,
        pos: surface ? getComputedStyle(surface).position : null,
        aria: btn?.getAttribute('aria-expanded') ?? null,
        inFlow: mount?.previousElementSibling?.matches('[data-slot="conversation.chat.flow"]') ?? false,
      }
    })
    check('390 question fullscreen: collapsing returns the card to the flow', !collapsed.attr && collapsed.mountHeightStyle === ''
      && collapsed.pos !== 'fixed' && collapsed.aria === 'false' && collapsed.inFlow, collapsed)
    await page.locator('[data-dsh-jing-question-expand]').click()
    await page.waitForTimeout(180)
    await page.locator('[data-dsh-jing-question-surface] > header button').first().click()
    await page.waitForTimeout(350)
    const minimized = await page.evaluate(() => {
      const surface = document.querySelector('[data-dsh-jing-question-surface]')
      const mount = surface?.closest('.dsh-jing-question-flow-item')
      return {
        expand: surface?.querySelector('[data-dsh-jing-question-expand]') != null,
        attr: mount?.hasAttribute('data-dsh-jing-question-full') ?? false,
        pos: surface ? getComputedStyle(surface).position : null,
        titled: surface?.querySelector(':scope > header')?.classList.contains('dsh-jing-question-titled') ?? false,
      }
    })
    check('390 question fullscreen: minimizing drops expand and fullscreen state', !minimized.expand && !minimized.attr
      && minimized.pos !== 'fixed' && minimized.titled, minimized)
    await context.close()
  }

  // Second batch 9/10/14: viewport meta + safe areas, visualViewport model,
  // selection chrome.
  {
    mock.setScenario('text-overflow')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    await send(page, '手机端视口与选区', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
    await page.waitForTimeout(500)
    const base = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="viewport"]')?.content ?? ''
      const root = document.documentElement
      const body = document.body
      const frame = document.querySelector('#root > [data-slot="root"] > div')
      const phase = document.querySelector('[data-phase]')
      const shellHeader = document.querySelector('[data-slot="conversation.header"] header')
      const mainContent = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
      const seatEl = document.querySelector('[data-composer-seat]')
      const style = getComputedStyle(root)
      const fr = frame?.getBoundingClientRect() ?? null
      return {
        meta,
        phaseHasHeader: phase != null && shellHeader != null && phase.contains(shellHeader),
        phaseHasContent: phase != null && mainContent != null && phase.contains(mainContent),
        frameExists: frame != null,
        seatHasCard: seatEl != null && seatEl.querySelector('[data-composer-card]') != null,
        safeAttr: body.hasAttribute('data-dsh-jing-safe-area'),
        vvAttr: body.hasAttribute('data-dsh-jing-vv'),
        vvHeight: style.getPropertyValue('--dsh-jing-vv-height'),
        vvTop: style.getPropertyValue('--dsh-jing-vv-top'),
        stable: style.getPropertyValue('--dsh-jing-vh-stable'),
        framePos: frame ? getComputedStyle(frame).position : null,
        frameRect: fr ? { top: Math.round(fr.top), height: Math.round(fr.height) } : null,
        innerH: window.innerHeight,
        htmlOverflow: getComputedStyle(root).overflow,
        bodyOverflow: getComputedStyle(body).overflow,
      }
    })
    check('390 viewport: meta claims viewport-fit=cover and frame follows the visible band', base.meta.includes('viewport-fit=cover')
      && base.phaseHasHeader && base.phaseHasContent && base.frameExists && base.seatHasCard
      && base.safeAttr && base.vvAttr && base.framePos === 'fixed'
      && base.frameRect !== null && base.frameRect.top === 0 && Math.abs(base.frameRect.height - base.innerH) <= 1
      && base.vvHeight === `${base.innerH}px` && base.stable === `${base.innerH}px`
      && base.htmlOverflow === 'hidden' && base.bodyOverflow === 'hidden', base)
    const keyboard = await page.evaluate(async () => {
      const vv = window.visualViewport
      const frame = document.querySelector('#root > [data-slot="root"] > div')
      const seat = document.querySelector('[data-composer-seat]')
      Object.defineProperty(vv, 'height', { configurable: true, get: () => 500 })
      Object.defineProperty(vv, 'offsetTop', { configurable: true, get: () => 20 })
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 180))
      const cs = getComputedStyle(document.documentElement)
      const fr = frame.getBoundingClientRect()
      const sr = seat.getBoundingClientRect()
      return {
        vvHeight: cs.getPropertyValue('--dsh-jing-vv-height'),
        vvTop: cs.getPropertyValue('--dsh-jing-vv-top'),
        stable: cs.getPropertyValue('--dsh-jing-vh-stable'),
        frameTop: Math.round(fr.top), frameHeight: Math.round(fr.height), seatBottom: Math.round(sr.bottom),
      }
    })
    check('390 viewport: simulated keyboard shrinks/pans the shell and keeps the composer in the visible band', keyboard.vvHeight === '500px'
      && keyboard.vvTop === '20px' && keyboard.frameTop === 20 && keyboard.frameHeight === 500
      && keyboard.seatBottom <= 520 + 1 && keyboard.stable === `${base.innerH}px`, keyboard)
    const zoom = await page.evaluate(async () => {
      const vv = window.visualViewport
      Object.defineProperty(vv, 'scale', { configurable: true, get: () => 2 })
      Object.defineProperty(vv, 'height', { configurable: true, get: () => 220 })
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 180))
      const frame = document.querySelector('#root > [data-slot="root"] > div')
      const cs = getComputedStyle(document.documentElement)
      return {
        vvHeight: cs.getPropertyValue('--dsh-jing-vv-height'),
        frameHeight: Math.round(frame.getBoundingClientRect().height),
      }
    })
    check('390 viewport: pinch zoom freezes the visible-band model', zoom.vvHeight === '500px' && zoom.frameHeight === 500, zoom)
    await page.evaluate(async () => {
      const vv = window.visualViewport
      delete vv.scale
      delete vv.height
      delete vv.offsetTop
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 180))
    })
    const selection = await page.evaluate(async () => {
      const flow = document.querySelector('[data-chat-flow]')
      const header = document.querySelector('[data-slot="conversation.header"] header')
      const lead = document.querySelector('[data-shell-leading]')
      const pickText = () => {
        const walker = document.createTreeWalker(flow, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode()
        while (node !== null && (node.textContent ?? '').trim() === '') node = walker.nextNode()
        return node
      }
      const wait = () => new Promise((resolve) => setTimeout(resolve, 120))
      const select = (range) => {
        const sel = window.getSelection()
        sel.removeAllRanges(); sel.addRange(range)
      }
      const text = pickText()
      const range = document.createRange()
      range.setStart(text, 0); range.setEnd(text, Math.min(2, text.textContent.length))
      select(range)
      await wait()
      const active = {
        attr: document.documentElement.hasAttribute('data-dsh-jing-selecting'),
        headerPE: header ? getComputedStyle(header).pointerEvents : null,
        leadPE: lead ? getComputedStyle(lead).pointerEvents : null,
      }
      const headerText = header ? document.createTreeWalker(header, NodeFilter.SHOW_TEXT).nextNode() : null
      let cross = { attr: false }
      if (headerText !== null) {
        try {
          const crossRange = document.createRange()
          crossRange.setStart(headerText, 0)
          crossRange.setEnd(text, Math.min(2, text.textContent.length))
          select(crossRange)
          await wait()
          cross = { attr: document.documentElement.hasAttribute('data-dsh-jing-selecting') }
        } catch (error) { cross = { error: String(error).slice(0, 80) } }
      }
      const editable = document.createElement('div')
      editable.contentEditable = 'true'; editable.textContent = 'abc'
      flow.append(editable)
      const editRange = document.createRange()
      editRange.setStart(editable.firstChild, 0); editRange.setEnd(editable.firstChild, 2)
      select(editRange)
      await wait()
      const inEditable = { attr: document.documentElement.hasAttribute('data-dsh-jing-selecting') }
      editable.remove()
      window.getSelection().removeAllRanges()
      await wait()
      const cleared = {
        attr: document.documentElement.hasAttribute('data-dsh-jing-selecting'),
        headerPE: header ? getComputedStyle(header).pointerEvents : null,
      }
      return { active, cross, inEditable, cleared }
    })
    check('390 selection: chat selection disables header hit-testing and collapsing restores it', selection.active.attr
      && selection.active.headerPE === 'none' && selection.active.leadPE === 'none'
      && selection.cross?.attr === true && selection.inEditable.attr === false
      && selection.cleared.attr === false && selection.cleared.headerPE !== 'none', selection)
    if (browserName === 'chromium') {
      const cdp = await context.newCDPSession(page)
      await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, bottom: 34, left: 0, right: 0 } })
      await page.waitForTimeout(120)
      const safe = await page.evaluate(() => {
        const frame = document.querySelector('#root > [data-slot="root"] > div')
        const seat = document.querySelector('[data-composer-seat]')
        const root = document.querySelector('[data-dsh-jing-composer-root="conversation"]')
        const fs = getComputedStyle(frame)
        const gapAttr = document.body.getAttribute('data-dsh-jing-composer-gap')
        document.body.setAttribute('data-dsh-jing-composer-gap', 'roomy')
        const roomyPad = root ? getComputedStyle(root).paddingBottom : null
        if (gapAttr === null) document.body.removeAttribute('data-dsh-jing-composer-gap')
        else document.body.setAttribute('data-dsh-jing-composer-gap', gapAttr)
        return {
          padTop: fs.paddingTop, padBottom: fs.paddingBottom, seatPadBottom: getComputedStyle(seat).paddingBottom,
          rootPad: root ? getComputedStyle(root).paddingBottom : null, roomyPad,
        }
      })
      check('390 safe area: top inset stays on frame, bottom inset moves into the composer seat (16px cap)', safe.padTop === '47px'
        && safe.padBottom === '0px' && safe.seatPadBottom === '16px'
        && (safe.rootPad === null || (safe.rootPad === '0px' && safe.roomyPad === '0px')), safe)
      await page.locator('[data-sidebar-opener]').first().click()
      await page.waitForTimeout(350)
      await page.locator('button[aria-label="账号菜单"]').first().click({ force: true })
      await page.waitForTimeout(300)
      await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
      await page.waitForTimeout(400)
      const st = await page.evaluate(() => {
        const overlay = document.querySelector('[role="presentation"]:has(> [data-shortcut-modal="settings"])')
        const panel = document.querySelector('[data-shortcut-modal="settings"]')
        if (overlay === null || panel === null) return null
        const os = getComputedStyle(overlay)
        const r = panel.getBoundingClientRect()
        return { padTop: os.paddingTop, padBottom: os.paddingBottom, panelTop: Math.round(r.top), panelBottom: Math.round(r.bottom) }
      })
      check('390 safe area: settings overlay pads top/bottom and panel stays inside the safe box', st !== null
        && st.padTop === '47px' && st.padBottom === '34px' && st.panelTop >= 47 && st.panelBottom <= 844 - 34, st)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(250)
    }
    await patchHostPrefs(page, { themeEnabled: false })
    await page.waitForTimeout(450)
    const off = await page.evaluate(() => ({
      meta: document.querySelector('meta[name="viewport"]')?.content ?? '',
      safeAttr: document.body.hasAttribute('data-dsh-jing-safe-area'),
      vvAttr: document.body.hasAttribute('data-dsh-jing-vv'),
      vars: getComputedStyle(document.documentElement).getPropertyValue('--dsh-jing-vv-height'),
      selecting: document.documentElement.hasAttribute('data-dsh-jing-selecting'),
    }))
    await patchHostPrefs(page, { themeEnabled: true })
    await page.waitForTimeout(500)
    const on = await page.evaluate(() => ({
      meta: document.querySelector('meta[name="viewport"]')?.content ?? '',
      safeAttr: document.body.hasAttribute('data-dsh-jing-safe-area'),
      vvAttr: document.body.hasAttribute('data-dsh-jing-vv'),
    }))
    check('390 viewport: theme off restores host meta and removes attrs, theme on re-arms', off.meta === 'width=device-width, initial-scale=1'
      && !off.safeAttr && !off.vvAttr && off.vars.trim() === '' && !off.selecting
      && on.meta.includes('viewport-fit=cover') && on.safeAttr && on.vvAttr, { off, on })
    await context.close()
  }

  // Landscape safe-area insets (CDP, Chromium only): frame eats left/right.
  if (browserName === 'chromium') {
    const { context, page } = await openMobile(browser, host, { width: 844, height: 390, scheme: 'light' })
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, bottom: 21, left: 44, right: 44 } })
    await page.waitForTimeout(150)
    const land = await page.evaluate(() => {
      const frame = document.querySelector('#root > [data-slot="root"] > div')
      const fs = getComputedStyle(frame)
      return {
        vw: innerWidth, docW: document.documentElement.scrollWidth,
        padLeft: fs.paddingLeft, padRight: fs.paddingRight, padBottom: fs.paddingBottom,
        frameLeft: Math.round(frame.getBoundingClientRect().left),
        frameWidth: Math.round(frame.getBoundingClientRect().width),
      }
    })
    check('844x390 landscape safe area: frame eats left/right insets and keeps bottom inset for the seat', land.padLeft === '44px'
      && land.padRight === '44px' && land.padBottom === '0px' && land.docW <= land.vw
      && land.frameLeft === 0 && land.frameWidth === land.vw, land)
    await context.close()
  }

  // Second batch 11: Enter inserts a newline on phones; send button submits.
  {
    mock.setScenario('text-fast')
    const { context, page } = await openMobile(browser, host, { width: 390, height: 844, scheme: 'light' })
    const input = page.locator('[data-composer-input]')
    await input.focus()
    await page.keyboard.type('第一行')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(150)
    await page.keyboard.type('第二行')
    await page.waitForTimeout(150)
    const before = await page.evaluate(() => {
      const input = document.querySelector('[data-composer-input]')
      return {
        bubbles: document.querySelectorAll('[data-message-bubble]').length,
        newline: input !== null && ((input.innerText ?? '').includes('\n') || input.querySelector('br') !== null || (input.textContent ?? '').includes('\n')),
      }
    })
    check('390 enter: Enter inserts a newline and does not send', before.bubbles === 0 && before.newline, before)
    await page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]').first().click()
    await page.waitForSelector('[data-message-bubble]', { timeout: 15000 })
    await page.waitForTimeout(250)
    const sent = await page.evaluate(() => {
      const bubbles = [...document.querySelectorAll('[data-message-bubble]')]
      const text = bubbles.map((b) => b.textContent ?? '').join('\n')
      return { count: bubbles.length, text }
    })
    check('390 enter: send button submits both lines together', sent.count >= 1 && sent.text.includes('第一行') && sent.text.includes('第二行'), sent)
    await context.close()
  }

  // On-device debug HUD: hash flag mounts live readings; close removes it.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'zh-CN', colorScheme: 'light' })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    await page.goto(`${host.url}#oh-my-jing-debug`, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForSelector('.dsh-jing-debug-hud', { timeout: 8000 })
    await page.waitForTimeout(900)
    const hud = await page.evaluate(() => {
      const el = document.querySelector('.dsh-jing-debug-hud')
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        text: el.textContent,
        top: Math.round(r.top), right: Math.round(r.right), width: Math.round(r.width), vw: innerWidth,
        attr: document.body.hasAttribute('data-dsh-jing-debug'),
      }
    })
    check('390 debug HUD: hash flag shows live readings and stays narrow inside viewport', hud !== null && hud.attr
      && hud.text.includes('meta:') && hud.text.includes('env:') && hud.text.includes('visual:')
      && hud.text.includes('frame:') && hud.text.includes('seat:')
      && hud.top >= 8 && hud.right <= hud.vw + 1 && hud.width <= Math.ceil(hud.vw * 0.65), hud)
    const hudKeyboard = await page.evaluate(async () => {
      const vv = window.visualViewport
      Object.defineProperty(vv, 'height', { configurable: true, get: () => 500 })
      Object.defineProperty(vv, 'offsetTop', { configurable: true, get: () => 20 })
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 200))
      const el = document.querySelector('.dsh-jing-debug-hud')
      const r = el?.getBoundingClientRect()
      const out = r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height), width: Math.round(r.width) } : null
      delete vv.height
      delete vv.offsetTop
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 180))
      return out
    })
    check('390 debug HUD: stays inside the visible band when the keyboard pans the viewport', hudKeyboard !== null
      && hudKeyboard.top >= 20 + 6 && hudKeyboard.top <= 20 + 10 && hudKeyboard.bottom <= 20 + 500 + 1
      && hudKeyboard.height > 0 && hudKeyboard.width <= 260, hudKeyboard)
    await page.locator('.dsh-jing-debug-hud-close').click()
    await page.waitForTimeout(120)
    const closed = await page.evaluate(() => ({
      exists: document.querySelector('.dsh-jing-debug-hud') !== null,
      attr: document.body.hasAttribute('data-dsh-jing-debug'),
    }))
    check('390 debug HUD: close removes the HUD and body flag', !closed.exists && !closed.attr, closed)
    await page.evaluate(() => { location.hash = '' })
    await page.waitForTimeout(200)
    await patchHostPrefs(page, { debugHud: true })
    await page.waitForTimeout(600)
    const prefOn = await page.evaluate(() => document.querySelector('.dsh-jing-debug-hud') !== null)
    if (prefOn) await page.locator('.dsh-jing-debug-hud-close').click()
    await page.waitForTimeout(800)
    const prefOff = await page.evaluate(() => document.querySelector('.dsh-jing-debug-hud') !== null)
    const hostDebug = JSON.parse(fs.readFileSync(prefsFile(host.home), 'utf8'))?.prefs?.debugHud
    check('390 debug HUD: settings pref opens HUD and HUD close syncs the pref off', prefOn && !prefOff && hostDebug === false, { prefOn, prefOff, hostDebug })
    await context.close()
  }

  // 900x700 fine-pointer window: the phone-only polish must stay off, while
  // desktop hover still paints.
  {
    const context = await browser.newContext({ viewport: { width: 900, height: 700 }, locale: 'zh-CN', colorScheme: 'light' })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(500)
    const desk = await page.evaluate(() => {
      const header = document.querySelector('[data-slot="conversation.header"] header')
      const box = document.createElement('div')
      box.style.cssText = 'position:fixed;left:120px;top:120px;z-index:99999;'
      box.innerHTML = '<input class="dsh-jing-theme-input"><button class="dsh-jing-settings-tab">t</button>'
      document.body.append(box)
      const input = box.querySelector('input')
      const tab = box.querySelector('button')
      const r = tab.getBoundingClientRect()
      const tip = document.createElement('span')
      tip.setAttribute('role', 'tooltip'); tip.textContent = 't'
      document.body.append(tip)
      const out = {
        coarse: matchMedia('(pointer: coarse)').matches,
        hoverHover: matchMedia('(hover: hover)').matches,
        headerSelect: header ? getComputedStyle(header).userSelect : null,
        inputFont: parseFloat(getComputedStyle(input).fontSize),
        tabH: Math.round(r.height),
        tipDisplay: getComputedStyle(tip).display,
        tabPoint: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) },
        meta: document.querySelector('meta[name="viewport"]')?.content ?? '',
        safeAttr: document.body.hasAttribute('data-dsh-jing-safe-area'),
        vvAttr: document.body.hasAttribute('data-dsh-jing-vv'),
      }
      tip.remove()
      return out
    })
    await page.mouse.move(desk.tabPoint.x, desk.tabPoint.y)
    await page.waitForTimeout(120)
    const hoverBg = await page.evaluate(() => getComputedStyle(document.querySelector('.dsh-jing-settings-tab')).backgroundColor)
    check('900x700 fine pointer: phone-only CSS stays off while desktop hover still works', desk.coarse === false
      && desk.hoverHover === true && desk.headerSelect !== 'none' && desk.inputFont < 16 && desk.tabH < 40
      && desk.tipDisplay !== 'none' && hoverBg !== 'rgba(0, 0, 0, 0)'
      && desk.meta === 'width=device-width, initial-scale=1' && !desk.safeAttr && !desk.vvAttr, { ...desk, hoverBg })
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
