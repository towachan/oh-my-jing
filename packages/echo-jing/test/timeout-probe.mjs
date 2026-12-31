/** Timeout probe: a slow model response is aborted and never shown. */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { artifactDir } from './artifacts.mjs'

const SHOTS = artifactDir
const checks = []
const consoleErrors = []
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
  mock.setSuggestion('不应出现的超时建议', { delayMs: 2500 })
  host = await startHost({
    mockUrl: mock.url,
    extraPatch: [
      '- id: auxiliary-model-input-suggestion',
      '  config:',
      '    model:',
      '      provider: deepseek-official',
      '      model: echo-aux-model',
    ],
    prepare(home) {
      const dir = path.join(home, 'echo-jing')
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, 'prefs.json'), JSON.stringify({ enabled: true, timeoutMs: 1000 }))
    },
  })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('给我一个建议')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
  ), undefined, { timeout: 40000 })
  await page.waitForTimeout(500)

  const trigger = page.locator('[data-echo-jing-trigger]')
  await trigger.click()
  await page.waitForTimeout(250)
  check('loading marks the trigger and shows a spinner instead of the sparkle',
    await trigger.getAttribute('data-loading') === ''
    && await trigger.locator('.echo-jing-spinner').count() === 1
    && await trigger.locator('svg').count() === 0)
  await page.waitForTimeout(150)
  const sent = mock.requests.filter(r => r.isSuggestion).length
  check('suggestion request was sent', sent === 1, sent)
  await page.waitForTimeout(2400)
  check('late suggestion is not shown', await page.locator('[data-echo-jing-bar]').count() === 0)
  check('upstream request was aborted on timeout', mock.abortedCount >= 1, mock.abortedCount)
  check('timeout shows a timeout notice', await page.locator('.echo-jing-notice-text').textContent().catch(() => null) === '生成超时，请重试')
  await page.waitForTimeout(4200)
  check('manual timeout notice stays until the user acts', await page.locator('[data-echo-jing-notice]').count() === 1)
  await page.locator('.echo-jing-notice-close').click()
  await page.waitForSelector('[data-echo-jing-notice]', { state: 'detached', timeout: 3000 })
  check('notice close button dismisses the timeout notice', await page.locator('[data-echo-jing-notice]').count() === 0)
  check('trigger is idle again and the spinner is replaced by the sparkle',
    await trigger.getAttribute('data-loading') === null
    && await trigger.isEnabled()
    && await trigger.locator('.echo-jing-spinner').count() === 0
    && await trigger.locator('svg').count() === 1)
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await page.screenshot({ path: path.join(SHOTS, 'timeout-probe.png') })
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  console.error('host output tail:\n', typeof host?.output === 'function' ? host.output().split('\n').slice(-30).join('\n') : '')
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  if (mock) await mock.stop()
}
