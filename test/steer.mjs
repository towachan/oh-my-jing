/**
 * Steering e2e: while a turn is running, steer a queued message from the dock
 * and check its bubble is not covered by the pinned running row's seam cover.
 * Artifacts: .dsh/tmp/e2e/shots/steer-*.png and steer-summary.json.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const E2E = path.join(ROOT, '.dsh', 'tmp', 'e2e')
const SHOTS = artifactDir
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
  mock.setScenario('wait-long')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(800)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('第一句')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelector('[data-chat-running]') !== null, undefined, { timeout: 15000 })
  await page.waitForTimeout(600)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('插话消息测试')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(600)
  const steerButton = page.locator('button[aria-label="插话发送"]').first()
  check('steer button present', await steerButton.count() > 0)
  await steerButton.click()
  await page.waitForTimeout(1200)
  const info = await page.evaluate(() => {
    const texts = [...document.querySelectorAll('*')].filter((el) => el.children.length === 0 && (el.textContent || '').includes('插话消息测试'))
    const bubble = texts.length === 0 ? null : (texts[0].closest('[data-message-bubble]') ?? null)
    const run = document.querySelector('[data-chat-running]')
    const br = bubble === null ? null : bubble.getBoundingClientRect()
    const rr = run === null ? null : run.getBoundingClientRect()
    const after = run === null ? null : getComputedStyle(run, '::after')
    const topElems = br === null ? [] : document.elementsFromPoint(br.left + br.width / 2, br.top + 3).slice(0, 4).map((el) => el.getAttribute('data-message-bubble') !== null || el.closest('[data-message-bubble]') !== null ? 'bubble' : el.className.toString().slice(0, 30))
    return {
      bubble: br === null ? null : { top: br.top, bottom: br.bottom, height: br.height },
      running: rr === null ? null : { bottom: rr.bottom, attrs: [...run.attributes].map((a) => a.name).filter((n) => n.startsWith('data-')).join(',') },
      afterContent: after === null ? null : after.content,
      topElems,
    }
  })
  check('steered bubble visible', info.bubble !== null && info.bubble.height >= 40, info)
  check('running row not marked tail', info.running !== null && !info.running.attrs.includes('data-dsh-jing-tail'), info.running)
  check('seam cover disabled', info.afterContent === 'none', info.afterContent)
  check('bubble top not covered', info.topElems[0] === 'bubble', info.topElems)
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await page.screenshot({ path: path.join(SHOTS, 'steer-bubble.png') })
  fs.writeFileSync(path.join(SHOTS, 'steer-summary.json'), JSON.stringify({ checks, info, consoleErrors }, null, 2))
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
