/** Auto coordination probe: switching sessions must not mis-trigger; two tabs dedupe per turn. */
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
let host
let browser
const suggestionCount = () => mock.requests.filter(r => r.isSuggestion).length
const readSession = (page) => page.evaluate(() => document.querySelector('[data-composer-card]')?.getAttribute('data-composer-session') ?? null)
const waitTurnDone = async (page, before) => {
  await page.waitForFunction((count) => (
    document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > count
  ), before, { timeout: 40000 })
}
const send = async (page, text) => {
  const before = await page.locator('[data-chat-flow-kind="turn-tail"]').count()
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type(text)
  await page.keyboard.press('Enter')
  await waitTurnDone(page, before)
}
const dismissBar = async (page) => {
  if (await page.locator('[data-echo-jing-bar]').count() === 0) return
  await page.locator('[data-echo-jing-bar] .echo-jing-bar-close').click()
  await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })
}
const ensureSession = async (page, id) => {
  if (await readSession(page) === id) return true
  const items = page.locator('[role="treeitem"]')
  const count = await items.count()
  for (let i = 1; i < count; i += 1) {
    await items.nth(i).click().catch(() => {})
    await page.waitForTimeout(400)
    if (await readSession(page) === id) return true
  }
  return false
}
const openPage = async (context) => {
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)
  return page
}
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  host = await startHost({
    mockUrl: mock.url,
    extraPatch: AUX_PATCH,
    prepare(home) {
      const dir = path.join(home, 'echo-jing')
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, 'prefs.json'), JSON.stringify({ enabled: true, triggerMode: 'auto', sampleRate: 1, cooldownMs: 0 }))
    },
  })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'zh-CN', colorScheme: 'dark' })

  // 1) Switching from a running session A to idle completed session B must not trigger auto for B.
  const page = await openPage(context)
  const consoleErrorsLocal = consoleErrors
  mock.setSuggestion('继续，并确认下一步。', { delayMs: 0 })
  await send(page, '会话A')
  await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
  await dismissBar(page)
  const sessionA = await readSession(page)
  check('session A created', typeof sessionA === 'string' && sessionA.length > 0, sessionA)
  await page.locator('button[aria-label="新建会话"]:visible').first().click()
  await page.waitForTimeout(600)
  await send(page, '会话B')
  await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
  await dismissBar(page)
  const sessionB = await readSession(page)
  check('session B created and differs from A', typeof sessionB === 'string' && sessionB !== sessionA, { sessionA, sessionB })

  check('switched back to session A', await ensureSession(page, sessionA))
  mock.setNormal('Echo probe reply.', { delayMs: 1500 })
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  const turnsBeforeRunning = await page.locator('[data-chat-flow-kind="turn-tail"]').count()
  await page.keyboard.type('A 运行中')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-running]', { timeout: 5000 })
  check('switched to idle session B while A is running', await ensureSession(page, sessionB))
  const countAtSwitch = suggestionCount()
  await page.waitForTimeout(1500)
  check('switching to an idle completed session does not auto-trigger', suggestionCount() === countAtSwitch, { countAtSwitch, now: suggestionCount() })
  await page.waitForFunction((count) => (
    document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > count
  ), turnsBeforeRunning, { timeout: 40000 }).catch(() => {})
  check('returned to session A after completion', await ensureSession(page, sessionA))
  await page.waitForTimeout(900)
  check('reopening a session completed in the background does not auto-trigger', suggestionCount() === countAtSwitch, { countAtSwitch, now: suggestionCount() })
  const visible1 = await page.evaluate(() => document.visibilityState)
  check('page is visible for multi-tab check', visible1 === 'visible', visible1)
  await page.screenshot({ path: path.join(SHOTS, 'auto-coordination-probe.png') })

  // 2) Two visible pages on the same session: one completed turn makes at most one model call.
  const page2 = await openPage(context)
  check('second page opened the same session', await ensureSession(page2, sessionA))
  await page2.waitForTimeout(700)
  const beforeTurn = suggestionCount()
  mock.setNormal('Echo probe reply.', { delayMs: 1200 })
  const visible2 = await page2.evaluate(() => document.visibilityState)
  await send(page, '多标签轮次')
  await page.waitForTimeout(2000)
  const afterTurn = suggestionCount()
  check('two tabs on the same session make exactly one auto suggestion call', afterTurn === beforeTurn + 1, { beforeTurn, afterTurn, visible1, visible2 })
  const barCount = (await page.locator('[data-echo-jing-bar]').count()) + (await page2.locator('[data-echo-jing-bar]').count())
  check('a suggestion bar is shown in at least one tab', barCount >= 1, barCount)
  check('no console errors', consoleErrorsLocal.length === 0, consoleErrorsLocal)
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
