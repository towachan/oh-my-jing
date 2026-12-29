/** Gate probe: an aborted turn must not produce a suggestion or call the model. */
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
      fs.writeFileSync(path.join(dir, 'prefs.json'), JSON.stringify({ enabled: true }))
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

  // First turn completes normally.
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('第一轮')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
  ), undefined, { timeout: 40000 })
  await page.waitForTimeout(500)

  // Second turn is slow and gets stopped by the user.
  mock.setNormal('慢回复', { delayMs: 8000 })
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('第二轮')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-running]', { timeout: 10000 })
  await page.waitForTimeout(300)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(120)
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => document.querySelectorAll('[data-chat-running]').length === 0, undefined, { timeout: 15000 })
  await page.waitForTimeout(600)

  const trigger = page.locator('[data-echo-jing-trigger]')
  check('trigger still rendered after abort', await trigger.count() === 1)
  const before = mock.requests.filter(r => r.isSuggestion).length
  await trigger.click()
  await page.waitForTimeout(1500)
  const after = mock.requests.filter(r => r.isSuggestion).length
  check('aborted turn does not call the model', after === before, { before, after })
  check('aborted turn shows no suggestion bar', await page.locator('[data-echo-jing-bar]').count() === 0)
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await page.screenshot({ path: path.join(SHOTS, 'gate-probe.png') })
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
