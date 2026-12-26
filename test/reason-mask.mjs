/**
 * Reasoning window bottom edge stays crisp: only a capped moving window may
 * fade its top edge; the newest/bottom line must not use a bottom fade mask.
 */
import path from 'node:path'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
let host
let mock
let browser
try {
  mock = await startMockLlm()
  mock.setScenario('thinking-long')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'zh-CN', colorScheme: 'light' })
  const page = await context.newPage()
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('展开思考看看底部')
  await page.keyboard.press('Enter')
  const deadline = Date.now() + 15000
  let info = null
  while (Date.now() < deadline) {
    info = await page.evaluate(() => {
      const win = document.querySelector('[data-variant="think"][data-expanded] [data-dsh-jing-reason-window]')
      if (win === null) return null
      const style = getComputedStyle(win)
      return {
        mask: style.maskImage || style.webkitMaskImage || 'none',
        capped: win.hasAttribute('data-dsh-jing-reason-capped'),
        height: Math.round(win.getBoundingClientRect().height),
      }
    })
    if (info !== null) break
    await page.waitForTimeout(80)
  }
  const normalized = info === null ? '' : info.mask
  check('expanded thinking window exists while running', info !== null, info)
  check('reasoning window never applies a bottom fade mask', info !== null
    && !/transparent\s+(?:at\s+)?(?:100%|100\.0%)/i.test(normalized)
    && !/transparent\s+0(?:px)?\s*,\s*black[\s\S]*,\s*transparent/i.test(normalized), info)
  check('no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3))
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), checks }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
  await context.close()
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock?.stop?.()
}
