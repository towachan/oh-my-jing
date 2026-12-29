/** Shortcut probe: Ctrl+C triggers the manual suggestion only in an empty main composer and never blocks native copy. */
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
const watchCtrlC = (page) => page.evaluate(() => {
  window.__echoShortcutPrevented = null
  const handler = (event) => {
    if (event.key.toLowerCase() !== 'c' || !event.ctrlKey) return
    window.__echoShortcutPrevented = event.defaultPrevented
    document.removeEventListener('keydown', handler)
  }
  document.addEventListener('keydown', handler)
})
const readPrevented = (page) => page.evaluate(() => window.__echoShortcutPrevented)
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
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'zh-CN', colorScheme: 'dark' })).newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('第一轮')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
  ), undefined, { timeout: 40000 })
  await page.waitForTimeout(500)

  const draftText = () => page.evaluate(() => document.querySelector('[data-composer-input]')?.textContent ?? '')

  // 1) Empty composer: Ctrl+C triggers one suggestion request and consumes the key.
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  const beforeEmpty = mock.requests.filter(r => r.isSuggestion).length
  await watchCtrlC(page)
  await page.keyboard.press('Control+C')
  await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
  const afterEmpty = mock.requests.filter(r => r.isSuggestion).length
  check('Ctrl+C in an empty composer sends one suggestion request', afterEmpty === beforeEmpty + 1, { before: beforeEmpty, after: afterEmpty })
  check('Ctrl+C shows the suggestion bar', (await page.locator('.echo-jing-bar-text').textContent()) === '继续，并确认下一步。')
  check('Ctrl+C does not insert text into the draft', await draftText() === '', await draftText())
  check('Ctrl+C is consumed while the composer is empty', await readPrevented(page) === true, await readPrevented(page))

  // 2) Composer with text: Ctrl+C must not trigger a request or block native copy.
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('x')
  await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })
  const beforeText = mock.requests.filter(r => r.isSuggestion).length
  await watchCtrlC(page)
  await page.keyboard.press('Control+C')
  await page.waitForTimeout(800)
  const afterText = mock.requests.filter(r => r.isSuggestion).length
  check('Ctrl+C with text sends no suggestion request', afterText === beforeText, { before: beforeText, after: afterText })
  check('Ctrl+C with text shows no suggestion bar', await page.locator('[data-echo-jing-bar]').count() === 0)
  check('Ctrl+C with text leaves the draft untouched', await draftText() === 'x', await draftText())
  check('Ctrl+C with text is not prevented (native copy works)', await readPrevented(page) === false, await readPrevented(page))

  await page.screenshot({ path: path.join(SHOTS, 'shortcut-probe.png') })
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
