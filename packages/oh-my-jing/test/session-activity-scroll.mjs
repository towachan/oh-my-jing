/**
 * Session-activity scroll regression (390 phone): a running activity item
 * added while the answer is streaming must not collapse its source group on
 * completion — collapsing content above the followed tail would shrink
 * scrollHeight and scroll the conversation up. The group stays open until the
 * reader leaves the tail, then collapses; scrollTop never moves up meanwhile.
 */
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const mock = await startMockLlm()
let host
let browser
let items = []
let revision = 1
const setItems = (next) => { items = next; revision += 1 }

try {
  await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ scenario: { steps: [
    { text: ['第一轮长回答。'.repeat(140)], pieceDelayMs: 1 },
    { text: Array.from({ length: 45 }, () => '流式回答片段。'), pieceDelayMs: 150 },
  ], pieceDelayMs: 10 } }) })
  host = await startHost({ mockUrl: mock.url })
  browser = await launchBrowser()
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); else if (m.text().includes('[acthold]')) console.log('PAGE', m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.route('**/session-activity/list', async (route) => {
    const body = JSON.parse(route.request().postData() || '{}')
    const payload = body.payload ?? {}
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      type: 'server-response', rpcId: body.rpcId,
      result: { ok: true, value: { sessionId: payload.sessionId ?? 'x', revision, runId: 'scroll-e2e', turnKey: '2:1000', items } },
    }) })
  })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  const send = async (text) => {
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type(text)
    const primary = page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
    if (await primary.count() > 0) await primary.first().click()
    else await page.locator('[data-composer-card] button[class*="_primary"]').first().click()
  }
  await send('第一轮长回答')
  await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0 && document.querySelectorAll('[data-chat-running]').length === 0, undefined, { timeout: 40000 })
  await page.waitForTimeout(600)
  await send('第二轮流式文字')
  await page.waitForSelector('[data-streaming]', { timeout: 20000 })
  await page.waitForTimeout(300)
  const followTail = () => page.evaluate(() => document.querySelector('[data-chat-following-tail]') !== null)
  if (!(await followTail())) {
    const back = page.locator('button[aria-label="回到底部"]').first()
    if (await back.count() > 0) await back.click({ timeout: 1000 }).catch(() => {})
    await page.waitForTimeout(600)
  }
  if (!(await followTail())) {
    await page.evaluate(() => { const sc = document.querySelector('[data-conversation-scroll]'); sc.scrollTop = sc.scrollHeight })
    await page.waitForTimeout(700)
  }
  const followingBefore = await followTail()

  const now = Date.now()
  setItems([{ id: 'a1', source: 'terminal', status: 'running', text: 'bash · 第1步', time: now, turn: 2 }])
  await page.waitForFunction(() => {
    const summary = document.querySelector('[data-session-activity-item] .session-activity-flow-summary')
    const group = document.querySelector('.session-activity-flow-group')
    return summary?.hasAttribute('data-running') === true
      && group?.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') === 'true'
  }, undefined, { timeout: 6000 })
  await page.waitForTimeout(250)
  await page.evaluate(() => {
    const scroller = document.querySelector('[data-conversation-scroll]')
    window.__scrollSeries = []
    const tick = () => {
      const sc = document.querySelector('[data-conversation-scroll]')
      window.__scrollSeries.push({ top: sc?.scrollTop ?? null, streaming: document.querySelectorAll('[data-streaming]').length, following: document.querySelector('[data-chat-following-tail]') !== null })
      if (window.__scrollSeries.length < 900) requestAnimationFrame(tick)
    }
    window.__scrollStart = scroller.scrollTop
    requestAnimationFrame(tick)
  })
  setItems([{ id: 'a1', source: 'terminal', status: 'done', statusText: '完成', text: 'bash · 第1步', time: now, turn: 2 }])
  await page.waitForFunction(() => {
    const summary = document.querySelector('[data-session-activity-item] .session-activity-flow-summary')
    return summary !== null && !summary.hasAttribute('data-running')
  }, undefined, { timeout: 6000 })
  await page.waitForTimeout(600)
  const result = await page.evaluate(() => {
    const series = window.__scrollSeries
    const tops = series.map((entry) => entry.top).filter((top) => top !== null)
    let biggestDrop = 0
    for (let i = 1; i < tops.length; i += 1) biggestDrop = Math.max(biggestDrop, tops[i - 1] - tops[i])
    const followTimeline = []
    let lastFollowing = null
    for (const entry of series) {
      if (entry.following !== lastFollowing) { followTimeline.push([entry.following, entry.top]); lastFollowing = entry.following }
    }
    const group = document.querySelector('.session-activity-flow-group')
    return {
      start: window.__scrollStart,
      last: tops[tops.length - 1] ?? null,
      biggestDrop: Math.round(biggestDrop * 10) / 10,
      frames: tops.length,
      streaming: document.querySelectorAll('[data-streaming]').length,
      following: document.querySelector('[data-chat-following-tail]') !== null,
      expanded: group?.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null,
      bodyOpen: group?.querySelector(':scope > .session-activity-flow-group-items')?.hasAttribute('data-open') ?? null,
      atBottom: (() => { const sc = document.querySelector('[data-conversation-scroll]'); return sc.scrollHeight - sc.scrollTop - sc.clientHeight <= 25 })(),
      followTimeline,
      tops: tops.slice(0, 8).concat(tops.slice(-4)),
    }
  })
  check('completing a running activity item while streaming keeps the group open and never scrolls the conversation up',
    followingBefore === true && result.atBottom === true && result.expanded === 'true' && result.bodyOpen === true
    && result.biggestDrop <= 1 && result.last > result.start, { followingBefore, result })

  // Leaving the tail lets the held group collapse without scrolling the reader.
  await page.evaluate(() => {
    const scroller = document.querySelector('[data-conversation-scroll]')
    scroller.scrollTop -= 360
    scroller.dispatchEvent(new Event('scroll'))
  })
  await page.waitForFunction(() => document.querySelector('[data-chat-following-tail]') === null, undefined, { timeout: 4000 }).catch(() => {})
  await page.waitForFunction(() => {
    const group = document.querySelector('.session-activity-flow-group')
    return group?.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') === 'false'
      && group?.querySelector(':scope > .session-activity-flow-group-items')?.hasAttribute('data-open') === false
  }, undefined, { timeout: 4000 }).then(() => true).catch(() => false)
  const left = await page.evaluate(() => {
    const sc = document.querySelector('[data-conversation-scroll]')
    const group = document.querySelector('.session-activity-flow-group')
    return {
      following: document.querySelector('[data-chat-following-tail]') !== null,
      expanded: group?.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null,
      bodyOpen: group?.querySelector(':scope > .session-activity-flow-group-items')?.hasAttribute('data-open') ?? null,
      top: sc.scrollTop,
    }
  })
  check('leaving the tail collapses the held activity group', left.following === false && left.expanded === 'false' && left.bodyOpen === false, left)

  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await context.close()
} catch (error) {
  console.error('ERROR', error)
  consoleErrors.push(`test error: ${error.message}`)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  await mock.stop?.()
}
const failed = checks.filter((c) => !c.ok)
const ok = failed.length === 0 && checks.length > 0 && consoleErrors.length === 0
console.log(JSON.stringify({ ok, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
if (!ok) process.exitCode = 1
