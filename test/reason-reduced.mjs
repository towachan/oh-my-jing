/**
 * Reduced-motion check: the reasoning height cap remains active without the
 * stepping animation (the bug seen in iOS PWA when Reduce Motion is enabled).
 */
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
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'zh-CN', colorScheme: 'light', reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('减弱动态效果下展开思考')
  await page.keyboard.press('Enter')
  const deadline = Date.now() + 15000
  let info = null
  while (Date.now() < deadline) {
    info = await page.evaluate(() => {
      const win = document.querySelector('[data-variant="think"][data-expanded] [data-dsh-jing-reason-window]')
      if (win === null) return null
      const text = win.querySelector('[data-dsh-jing-reason-text]')
      return {
        capped: win.hasAttribute('data-dsh-jing-reason-capped'),
        height: Math.round(win.getBoundingClientRect().height),
        textHeight: text === null ? null : text.offsetHeight,
        transition: text === null ? null : getComputedStyle(text).transitionDuration,
        transform: text === null ? null : getComputedStyle(text).transform,
      }
    })
    if (info !== null && info.capped && info.textHeight > info.height) break
    await page.waitForTimeout(80)
  }
  check('with Reduce Motion, expanded thinking still gets a capped window', info !== null && info.capped === true && info.textHeight > info.height && info.height <= 300, info)
  check('stepping animation is disabled under Reduce Motion', info !== null && info.transition === '0s', info)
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
