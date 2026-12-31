/**
 * Session scroll e2e: switching between two desktop Sessions restores each
 * transcript's semantic scroll position instead of the transient first-layout
 * position (the host restores before the conversation width is published).
 * Artifacts: .dsh/tmp/e2e/shots/session-scroll.png and session-scroll-summary.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { artifactDir } from './artifacts.mjs'
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const SHOTS = artifactDir
const consoleErrors = []
const checks = []
const check = (name, ok, detail) => {
  checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) })
  if (!ok) console.error('FAIL', name, JSON.stringify(detail))
}

const mock = await startMockLlm()
let host
let browser
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  host = await startHost({ mockUrl: mock.url })
  browser = await launchBrowser()
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  // WebKit reports the host's width-observer cascade as a benign pageerror.
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) consoleErrors.push(`pageerror: ${e.message}`) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(800)

  const send = async (text, scenario) => {
    mock.setScenario(scenario)
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type(text)
    const primary = page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
    if (await primary.count() > 0) await primary.first().click()
    else await page.locator('[data-composer-card] button[class*="_primary"]').first().click()
    await page.waitForFunction(() => document.querySelectorAll('[data-chat-running]').length === 0, null, { timeout: 30000 })
    await page.waitForTimeout(650)
  }
  const rows = () => page.evaluate(() => [...document.querySelectorAll('[data-slot="sidebar"] [data-row-key^="session:"]')]
    .map((el) => ({ key: el.getAttribute('data-row-key'), selected: el.getAttribute('aria-selected') })))
  const selectedKey = async () => (await rows()).find((row) => row.selected === 'true')?.key ?? null
  const switchTo = async (key) => {
    await page.locator(`[data-slot="sidebar"] [data-row-key="${key}"]`).click()
    const sessionId = key.slice('session:'.length)
    await page.waitForFunction((id) => document.querySelector('[data-conversation-content][data-conversation-variant="main"]')?.getAttribute('data-conversation-session') === id, sessionId, { timeout: 8000 })
    await page.waitForTimeout(700)
  }
  const read = () => page.evaluate(() => {
    const sc = document.querySelector('[data-conversation-content][data-conversation-variant="main"] [data-conversation-scroll]')
    if (!sc) return null
    const sr = sc.getBoundingClientRect()
    const flow = sc.querySelector('[data-chat-flow]:not([data-step-process-content])')
    let anchor = null
    for (const row of flow?.querySelectorAll('[data-chat-anchor-key]') ?? []) {
      if (row.hidden || row.getAttribute('data-chat-flow-kind') === 'turn-process') continue
      const r = row.getBoundingClientRect()
      if (r.height <= 0 || r.bottom <= sr.top || r.top >= sr.bottom) continue
      if (anchor === null || r.top < anchor.rect.top) anchor = { row, rect: r }
    }
    return {
      top: Math.round(sc.scrollTop * 10) / 10,
      max: Math.round((sc.scrollHeight - sc.clientHeight) * 10) / 10,
      anchor: anchor ? { key: anchor.row.getAttribute('data-chat-anchor-key'), top: Math.round((anchor.rect.top - sr.top) * 10) / 10 } : null,
    }
  })
  const setTop = async (frac) => {
    await page.evaluate((f) => {
      const sc = document.querySelector('[data-conversation-content][data-conversation-variant="main"] [data-conversation-scroll]')
      sc.scrollTop = Math.round((sc.scrollHeight - sc.clientHeight) * f)
    }, frac)
    await page.waitForTimeout(900)
    return read()
  }
  const samePosition = (left, right) => left !== null && right !== null
    && Math.abs(left.top - right.top) <= 1.5
    && left.anchor !== null && right.anchor !== null
    && left.anchor.key === right.anchor.key && Math.abs(left.anchor.top - right.anchor.top) <= 1.5

  for (let i = 1; i <= 3; i += 1) await send(`会话 A 消息 ${i}`, 'reply-longer')
  const aKey = await selectedKey()
  check('session A created', aKey !== null, aKey)
  await page.locator('button', { hasText: '新会话' }).first().click()
  await page.waitForTimeout(900)
  for (let i = 1; i <= 2; i += 1) await send(`会话 B 消息 ${i}`, 'reply-longer')
  const bKey = await selectedKey()
  check('session B created', bKey !== null && bKey !== aKey, { aKey, bKey })

  const bBefore = await setTop(0.55)
  await switchTo(aKey)
  const aBefore = await setTop(0.4)
  await switchTo(bKey)
  const bAfter = await read()
  check('session B keeps its scroll position after switching to A and back',
    samePosition(bBefore, bAfter), { before: bBefore, after: bAfter })
  await switchTo(aKey)
  const aAfter = await read()
  check('session A keeps its scroll position after switching to B and back',
    samePosition(aBefore, aAfter), { before: aBefore, after: aAfter })

  const aNearTail = await setTop(0.9)
  await switchTo(bKey)
  await switchTo(aKey)
  const aNearTailAfter = await read()
  check('session A keeps a near-tail scroll position across a round trip',
    samePosition(aNearTail, aNearTailAfter), { before: aNearTail, after: aNearTailAfter })

  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await page.screenshot({ path: path.join(SHOTS, 'session-scroll.png') })
  fs.writeFileSync(path.join(SHOTS, 'session-scroll-summary.json'), JSON.stringify({
    checks,
    positions: { aBefore, aAfter, aNearTail, aNearTailAfter, bBefore, bAfter },
    consoleErrors,
  }, null, 2))
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
  await context.close()
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
