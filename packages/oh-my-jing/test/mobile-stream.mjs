/**
 * Mobile streaming checks: reasoning height cap (normal + Reduce Motion) and
 * chat auto-follow on a 390x844 touch viewport. Runs on Chromium or WebKit via
 * E2E_BROWSER=webkit.
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// The turn-end regression needs a composer task-dock card. Load the Host's
// bundled Timeline plugin (external, a direct dependency of the installed
// `@deepseek-ai/dsh` package; not an oh-my-jing dependency) from the host
// CLI's module tree, so the fixture matches what the Host ships.
const dshBin = execFileSync('which', ['dsh'], { encoding: 'utf8' }).trim()
const dshRequire = createRequire(fs.realpathSync(dshBin))
const timelinePlugin = path.dirname(dshRequire.resolve('@deepseek-ai/dsh-timeline/package.json'))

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
  host = await startHost({ mockUrl: mock.url, plugins: [ROOT, timelinePlugin] })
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
  // A turn closing while the textarea seat also holds a task-dock card: the
  // process fold glide must keep following the current floor instead of
  // restoring a stale scrollTop (which used to show the desktop back-to-bottom
  // button on phones after sending a message).
  {
    await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ scenario: { steps: [
      { thinking: ['先建任务树。'], toolUse: [{ name: 'timeline_tree', input: { action: 'start', title: '任务进度' } }] },
      { text: longHistory, pieceDelayMs: 1 },
      { text: ['第一轮完成。'], pieceDelayMs: 10 },
    ] } }) })
    const { context, page } = await open()
    await send(page, '铺长历史并挂任务卡')
    await page.waitForFunction(() => (
      document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
      && document.querySelectorAll('[data-chat-running]').length === 0
      && document.querySelectorAll('[data-streaming]').length === 0
      && document.querySelector('.timeline-dock') !== null
    ), undefined, { timeout: 30000 })
    await page.waitForTimeout(400)
    await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ scenario: { steps: [
      { text: Array.from({ length: 12 }, (_, i) => `第二轮输出第 ${i + 1} 段。`), pieceDelayMs: 200 },
      { text: ['第二轮完成。'], pieceDelayMs: 10 },
    ] } }) })
    await send(page, '发送后保持贴底')
    await page.waitForFunction(() => (
      document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 1
      && document.querySelectorAll('[data-chat-running]').length === 0
      && document.querySelectorAll('[data-streaming]').length === 0
    ), undefined, { timeout: 20000 })
    await page.waitForTimeout(500)
    const settled = await page.evaluate(() => {
      const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
      const scroller = flow?.closest('[data-conversation-scroll]')
      const top = scroller ? Math.round(scroller.scrollTop) : null
      const floor = scroller ? Math.round(scroller.scrollHeight - scroller.clientHeight) : null
      const visibleBack = [...document.querySelectorAll('button')]
        .filter((b) => ['回到底部', 'Back to bottom'].includes(b.getAttribute('aria-label') ?? ''))
        .filter((b) => {
          const r = b.getBoundingClientRect()
          const cs = getComputedStyle(b)
          return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'
        })
      return {
        dock: document.querySelector('.timeline-dock') !== null,
        following: flow?.closest('[data-chat-following-tail]') !== null,
        top, floor,
        desktopButton: document.querySelector('[data-dsh-jing-follow-tail]') !== null,
        visibleBack: visibleBack.length,
        jumpVisible: document.body.hasAttribute('data-dsh-jing-session-jump-visible'),
      }
    })
    check('phone stays at the tail after a turn closes beside a task-dock card', settled.dock && settled.following
      && settled.top !== null && settled.floor !== null && Math.abs(settled.floor - settled.top) <= 2
      && settled.desktopButton === false && settled.visibleBack === 0 && settled.jumpVisible === false, settled)
    await context.close()
  }
  // Wide viewport: the timeline and goal cards (including their inner bars)
  // share the composer card edges; their own inner max-width used to subtract
  // four dock insets once the card hit its max width.
  {
    await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ scenario: { steps: [
      { thinking: ['先建任务树和目标。'], toolUse: [
        { name: 'timeline_tree', input: { action: 'start', title: '任务进度' } },
        { name: 'create_goal', input: { objective: '验证卡片对齐' } },
      ] },
      { text: ['卡片已建好。'], pieceDelayMs: 10 },
    ] } }) })
    const { context, page } = await open({ viewport: { width: 1922, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 })
    await send(page, '看卡片对齐')
    await page.waitForSelector('.timeline-dock', { timeout: 15000 })
    await page.waitForSelector('[data-goal-bar]', { timeout: 15000 })
    await page.waitForTimeout(500)
    const alignment = await page.evaluate(() => {
      const R = (el) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { x: Math.round(r.x * 10) / 10, right: Math.round(r.right * 10) / 10, w: Math.round(r.width * 10) / 10 }
      }
      const card = R(document.querySelector('[data-composer-card]'))
      const timeline = R(document.querySelector('.timeline-dock'))
      const timelineBar = R(document.querySelector('.timeline-dock > .timeline-dock-bar'))
      const goal = R(document.querySelector('[data-goal-bar]'))
      const goalBar = R(document.querySelector('[data-goal-bar] > [class*="_bar"]'))
      const aligned = (rect) => rect !== null && card !== null
        && Math.abs(rect.x - card.x) <= 1 && Math.abs(rect.right - card.right) <= 1
      return { card, timeline, timelineBar, goal, goalBar, aligned: aligned(timeline) && aligned(timelineBar) && aligned(goal) && aligned(goalBar) }
    })
    check('wide viewport: timeline and goal cards align with the composer card edges', alignment.card !== null
      && alignment.card.w > 680 && alignment.timeline && alignment.timelineBar && alignment.goal && alignment.goalBar
      && alignment.aligned, alignment)
    await context.close()
  }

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
