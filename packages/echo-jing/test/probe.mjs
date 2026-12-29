/** Phase-1 echo-jing probe: manual click -> suggestion bar -> Tab fills draft only. */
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

  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('请给我推荐下一步')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-streaming]').length === 0
    && document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
  ), undefined, { timeout: 40000 })
  await page.waitForTimeout(700)

  const trigger = page.locator('[data-echo-jing-trigger]')
  await trigger.waitFor({ timeout: 10000 })
  check('trigger visible', await trigger.isVisible())
  check('trigger enabled', await trigger.isEnabled())
  const turnsBefore = await page.locator('[data-chat-flow-kind="turn-tail"]').count()
  const requestsBefore = mock.requests.length
  await trigger.click()
  await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
  const barText = await page.locator('.echo-jing-bar-text').textContent()
  check('suggestion text shown', barText === '继续，并确认下一步。', barText)

  const suggestionRequests = mock.requests.slice(requestsBefore).filter(r => r.isSuggestion)
  check('suggestion request sent once', suggestionRequests.length === 1, suggestionRequests.length)
  const fire = suggestionRequests[0]?.request ?? {}
  const serialized = JSON.stringify(fire)
  check('suggestion request has no tools', !Array.isArray(fire.tools) || fire.tools.length === 0)
  check('suggestion follows the auxiliary-model task route', fire.model === 'echo-aux-model', fire.model)
  check('suggestion request carries transcript', serialized.includes('请给我推荐下一步') && serialized.includes('Echo probe reply.'))

  await page.screenshot({ path: path.join(SHOTS, 'probe-suggestion.png') })
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.press('Tab')
  await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })
  await page.waitForTimeout(200)
  const draft = await page.evaluate(() => document.querySelector('[data-composer-input]')?.textContent ?? '')
  check('Tab fills the draft', draft.includes('继续，并确认下一步。'), draft)
  const turnsAfter = await page.locator('[data-chat-flow-kind="turn-tail"]').count()
  check('Tab does not send a message', turnsAfter === turnsBefore, { turnsBefore, turnsAfter })
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await page.screenshot({ path: path.join(SHOTS, 'probe-accepted.png') })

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
