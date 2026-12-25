/**
 * Follow e2e: after a long first turn (scrollable history), run a 20-step tool
 * turn with the custom font prefs and verify the transcript keeps following the
 * tail (following-tail stays on, scrollTop stays at the floor, no jump-to-bottom
 * button) throughout and after the turn.
 * Artifacts: .dsh/tmp/e2e/shots/follow-chat.png and follow-summary.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const E2E = path.join(ROOT, '.dsh', 'tmp', 'e2e')
const SHOTS = path.join(E2E, 'shots')
const consoleErrors = []
const checks = []
const check = (name, ok, detail) => {
  checks.push({ name, ok: Boolean(ok), ...(detail === undefined ? {} : { detail }) })
  if (!ok) console.error(`FAIL ${name}: ${JSON.stringify(detail)}`)
}
let mock
let host
let browser
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  mock.setScenario('spanner-session')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    Object.assign(prefs, { fontScheme: 'serif', fontProse: 'LXGW WenKai', fontUi: 'Inter', fontCode: 'JetBrains Mono' })
    localStorage.setItem('oh-my-jing:prefs', JSON.stringify(prefs))
  })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('详细介绍 SpannerCG')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-streaming]').length === 0
    && document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
  ), undefined, { timeout: 40000 })
  await page.waitForTimeout(800)

  mock.setScenario('multi-tool-many')
  await page.evaluate(() => {
    window.__follow = []
    const tick = () => {
      const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
      const sc = flow === null ? null : flow.closest('[data-conversation-scroll]')
      window.__follow.push({
        t: Math.round(performance.now()),
        following: flow !== null && flow.closest('[data-chat-following-tail]') !== null,
        top: sc === null ? null : Math.round(sc.scrollTop * 10) / 10,
        floor: sc === null ? null : Math.round((sc.scrollHeight - sc.clientHeight) * 10) / 10,
        running: document.querySelectorAll('[data-chat-running]').length,
        tails: document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length,
        arrow: document.querySelector('[data-dsh-jing-follow-tail]') !== null
          || [...document.querySelectorAll('button')].some((b) => b.getAttribute('aria-label') === '回到底部' || b.getAttribute('aria-label') === 'Back to bottom'),
      })
      if (window.__follow.length < 4000) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('多步工具自动滚动回归')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 1, undefined, { timeout: 45000 })
  await page.waitForTimeout(1200)
  const data = await page.evaluate(() => window.__follow)
  const flowSamples = data.filter((s) => s.top !== null)
  let breaks = 0
  const breakAt = []
  let wasFollowing = true
  let seenFlow = false
  for (const s of data) {
    if (s.top !== null) seenFlow = true
    if (!seenFlow) { wasFollowing = s.following; continue }
    if (wasFollowing && s.following === false && s.tails <= 1) {
      breaks += 1
      if (breakAt.length < 6) breakAt.push(s)
    }
    wasFollowing = s.following
  }
  const runningSamples = flowSamples.filter((s) => s.running > 0)
  const offFloor = flowSamples.filter((s) => s.following && s.top < s.floor - 30)
  const last = flowSamples[flowSamples.length - 1] ?? null
  check('flow samples collected', flowSamples.length > 20, flowSamples.length)
  check('samples during running', runningSamples.length > 0, runningSamples.length)
  check('following never dropped mid-turn', breaks === 0, breakAt)
  check('never off floor while following', offFloor.length === 0, offFloor.slice(0, 3))
  check('turn ends following tail at floor', last !== null && last.following === true && Math.abs(last.top - last.floor) <= 2, last)
  check('no jump-to-bottom button at end', last !== null && last.arrow === false, last)
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await page.screenshot({ path: path.join(SHOTS, 'follow-chat.png') })
  fs.writeFileSync(path.join(SHOTS, 'follow-summary.json'), JSON.stringify({ checks, samples: data.length, runningSamples: runningSamples.length, last, consoleErrors }, null, 2))
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  if (mock) mock.stop?.()
}
