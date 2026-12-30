/** Pending-input probe: an unsettled steering message kept in the inbox after Stop must block auto suggestions. */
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
const AUX_PATCH = [
  '- id: auxiliary-model-input-suggestion',
  '  config:',
  '    model:',
  '      provider: deepseek-official',
  '      model: echo-aux-model',
]
let mock
let browser
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  browser = await chromium.launch()
  const host = await startHost({
    mockUrl: mock.url,
    extraPatch: AUX_PATCH,
    prepare(home) {
      const dir = path.join(home, 'echo-jing')
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, 'prefs.json'), JSON.stringify({ enabled: true, triggerMode: 'auto', sampleRate: 1, cooldownMs: 0 }))
    },
  })
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  const suggestRequests = []
  page.on('request', (req) => {
    if (req.method() === 'POST' && req.url().includes('echo-jing/suggest')) {
      suggestRequests.push({ at: Date.now(), body: req.postData() })
    }
  })
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  try {
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(900)

    mock.setSuggestion('不应出现的自动建议', { delayMs: 0 })
    mock.setNormal('慢回复', { delayMs: 6000 })

    // Start a slow turn so the composer is busy and plain Enter is a queue/steer action.
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type('第一轮')
    await page.keyboard.press('Enter')
    await page.waitForSelector('[data-chat-running]', { timeout: 10000 })
    await page.waitForTimeout(500)

    // Ctrl+Enter while busy sends a steering message (next-step) instead of a queued next-turn message.
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type('插话消息')
    await page.keyboard.press('Control+Enter')
    await page.waitForFunction(() => (
      document.body.innerText.includes('插话消息')
      && (document.querySelector('[data-composer-input]')?.textContent ?? '') === ''
    ), undefined, { timeout: 10000 })
    await page.waitForTimeout(400)
    check('steering message was submitted while running', await page.evaluate(() => document.body.innerText.includes('插话消息')))
    check('no auto suggestion before the running turn stops', suggestRequests.length === 0, { count: suggestRequests.length })

    // Stop the turn: the host keeps the inbox (keepInbox), so the steering message stays unsettled while the
    // composer is empty and the session is idle again.
    const beforeStop = suggestRequests.length
    await page.keyboard.press('Escape')
    await page.waitForTimeout(120)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.querySelectorAll('[data-chat-running]').length === 0, undefined, { timeout: 15000 })
    await page.waitForTimeout(1500)

    const afterStop = suggestRequests.slice(beforeStop)
    check('steering message is still shown after Stop', await page.evaluate(() => document.body.innerText.includes('插话消息')))
    check('composer is empty after Stop', await page.evaluate(() => (document.querySelector('[data-composer-input]')?.textContent ?? '') === ''))
    check('trigger button is enabled in the pending-input window', await page.locator('[data-echo-jing-trigger]').isEnabled())
    check('no auto suggestion request is sent while unsettled steering input is pending', afterStop.length === 0, { afterStop })
    check('no suggestion bar appears', await page.locator('[data-echo-jing-bar]').count() === 0)
    check('no suggestion notice appears', await page.locator('[data-echo-jing-notice]').count() === 0)
    check('suggestion model was not called', mock.requests.filter(r => r.isSuggestion).length === 0)
    await page.screenshot({ path: path.join(SHOTS, 'pending-input-probe.png') })
  } finally {
    await context.close().catch(() => {})
    await host.stop()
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
  if (mock) await mock.stop()
}
