/**
 * Mobile streaming checks: reasoning height cap (normal + Reduce Motion) and
 * chat auto-follow on a 390x844 touch viewport. Runs on Chromium or WebKit via
 * E2E_BROWSER=webkit.
 */
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const waitFor = async (fn, timeout = 10000, interval = 80) => {
  const start = Date.now()
  while (Date.now() - start < timeout) { if (await fn()) return true; await new Promise((resolve) => setTimeout(resolve, interval)) }
  return false
}
let host
let mock
let browser
try {
  mock = await startMockLlm()
  host = await startHost({ mockUrl: mock.url })
  browser = await launchBrowser()
  const open = async (options = {}) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'zh-CN', colorScheme: 'light', ...options })
    const page = await context.newPage()
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
    page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(500)
    return { context, page }
  }
  const send = async (page, text) => {
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type(text)
    const primary = page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
    if (await primary.count() > 0) await primary.first().click()
    else await page.locator('[data-composer-card] button[class*="_primary"]').first().click()
  }
  const readReasonWindow = (page) => page.evaluate(() => {
    const win = document.querySelector('[data-variant="think"][data-expanded] [data-dsh-jing-reason-window]')
    if (win === null) return null
    const text = win.querySelector('[data-dsh-jing-reason-text]')
    return {
      capped: win.hasAttribute('data-dsh-jing-reason-capped'),
      height: Math.round(win.getBoundingClientRect().height),
      textHeight: text === null ? null : text.offsetHeight,
      transition: text === null ? null : getComputedStyle(text).transitionDuration,
    }
  })
  for (const [label, reducedMotion] of [['normal', 'no-preference'], ['reduce', 'reduce']]) {
    await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ name: 'thinking-long' }) })
    const { context, page } = await open({ reducedMotion })
    await send(page, `手机思考高度限制 ${label}`)
    await waitFor(async () => {
      const info = await readReasonWindow(page)
      return info !== null && info.capped === true
    }, 12000)
    const info = await readReasonWindow(page)
    check(`${label}: expanded thinking keeps its phone height cap`, info !== null && info.capped === true && info.textHeight > info.height && info.height > 240 && info.height <= 264, info)
    if (label === 'reduce') check('reduce: stepping transition is disabled', info !== null && info.transition === '0s', info)
    await context.close()
  }

  // Completed (non-streaming) expanded thinking uses the same phone cap and
  // scrolls inside the block instead of growing with the transcript.
  {
    await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ name: 'thinking-long' }) })
    const { context, page } = await open()
    await send(page, '手机已完成思考高度限制')
    await page.waitForFunction(() => (
      document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
      && document.querySelectorAll('[data-chat-running]').length === 0
    ), undefined, { timeout: 30000 })
    await page.waitForTimeout(600)
    const turnToggle = page.locator('[data-chat-flow-kind="turn-process"] button[aria-expanded]').first()
    if (await turnToggle.count() > 0) { await turnToggle.click(); await page.waitForTimeout(400) }
    const groupToggle = page.locator('[data-step-process] button[data-process-activity]').first()
    if (await groupToggle.count() > 0 && await groupToggle.isVisible()) { await groupToggle.click(); await page.waitForTimeout(400) }
    const thinkRow = page.locator('[data-variant="think"] [data-disclosure-row]').first()
    if (await thinkRow.count() > 0 && await thinkRow.isVisible()) { await thinkRow.click(); await page.waitForTimeout(500) }
    const done = await page.evaluate(() => {
      const row = document.querySelector('[data-variant="think"][data-expanded]')
      const body = row?.querySelector('[class*="_thinkBody"]')
      if (!body) return null
      const cs = getComputedStyle(body)
      return {
        height: Math.round(body.getBoundingClientRect().height),
        clientHeight: body.clientHeight,
        scrollHeight: body.scrollHeight,
        maxHeight: cs.maxHeight,
        overflowY: cs.overflowY,
      }
    })
    check('completed expanded thinking uses the phone height cap and scrolls internally',
      done !== null && done.maxHeight === '260px' && done.overflowY === 'auto'
      && done.scrollHeight > done.clientHeight + 100 && done.height >= 200 && done.height <= 280, done)
    await context.close()
  }

  const longHistory = Array.from({ length: 28 }, (_value, index) => `第 ${index + 1} 段历史内容，用来让手机视口产生可滚动高度。`)
  await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ scenario: { steps: [
    { text: longHistory, pieceDelayMs: 1 },
    { text: Array.from({ length: 30 }, (_value, index) => `第 ${index + 1} 段流式输出。`), pieceDelayMs: 120 },
  ] } }) })
  const { context, page } = await open()
  await send(page, '铺长历史')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
    && document.querySelectorAll('[data-streaming]').length === 0
    && document.querySelectorAll('[data-chat-running]').length === 0
  ), undefined, { timeout: 20000 })
  await page.waitForTimeout(400)
  await page.evaluate(() => {
    window.__follow = []
    const id = setInterval(() => {
      const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
      const scroller = flow?.closest('[data-conversation-scroll]')
      if (scroller) window.__follow.push({
        top: Math.round(scroller.scrollTop),
        floor: Math.round(scroller.scrollHeight - scroller.clientHeight),
        following: flow.closest('[data-chat-following-tail]') !== null,
        streaming: document.querySelectorAll('[data-streaming]').length,
      })
    }, 100)
    window.__followTimer = id
  })
  await send(page, '手机自动滚动')
  await page.waitForFunction(() => document.querySelectorAll('[data-streaming]').length > 0, undefined, { timeout: 10000 })
  await page.waitForTimeout(1600)
  const followed = await page.evaluate(() => {
    clearInterval(window.__followTimer)
    const samples = window.__follow.filter((sample) => sample.streaming > 0)
    return {
      count: samples.length,
      bad: samples.filter((sample) => !sample.following || sample.floor - sample.top > 4).slice(0, 3),
      maxDelta: samples.length === 0 ? null : Math.max(...samples.map((sample) => sample.floor - sample.top)),
    }
  })
  check('mobile streaming keeps following the tail and reaches the floor', followed.count > 0 && followed.bad.length === 0 && followed.maxDelta <= 4, followed)
  check('no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3))
  await context.close()
  const failed = checks.filter((item) => !item.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((item) => item.name), checks }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock?.stop?.()
}
