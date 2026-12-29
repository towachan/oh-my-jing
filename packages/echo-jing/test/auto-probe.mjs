/** Auto-trigger probe: auto suggestions, persistence, manual retention/preemption, silent failures. */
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
const suggestionCount = () => mock.requests.filter(r => r.isSuggestion).length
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
  await page.locator('[data-echo-jing-bar] .echo-jing-bar-close').click()
  await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })
}
const openWithPrefs = async (prefs, fn) => {
  const host = await startHost({
    mockUrl: mock.url,
    extraPatch: AUX_PATCH,
    prepare(home) {
      const dir = path.join(home, 'echo-jing')
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, 'prefs.json'), JSON.stringify(prefs))
    },
  })
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  try {
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(900)
    await fn(page, host)
  } finally {
    await context.close().catch(() => {})
    await host.stop()
  }
}
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  browser = await chromium.launch()

  // 1) Auto mode: sampleRate 1, cooldown 0.
  await openWithPrefs({ enabled: true, triggerMode: 'auto', sampleRate: 1, cooldownMs: 0 }, async (page) => {
    mock.setSuggestion('继续，并确认下一步。', { delayMs: 0 })
    const start = suggestionCount()
    await send(page, '第一轮')
    await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
    check('auto suggestion appears after a completed turn without a click', suggestionCount() === start + 1, { start, now: suggestionCount() })
    check('auto suggestion shows the model text', await page.locator('.echo-jing-bar-text').textContent() === '继续，并确认下一步。')
    await page.waitForTimeout(6000)
    check('auto suggestion does not auto-dismiss', await page.locator('[data-echo-jing-bar]').count() === 1
      && await page.locator('.echo-jing-bar-text').textContent() === '继续，并确认下一步。')
    await page.screenshot({ path: path.join(SHOTS, 'auto-probe.png') })

    await dismissBar(page)
    const beforeManual = suggestionCount()
    await page.locator('[data-echo-jing-trigger]').click()
    await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
    check('manual button still works in auto mode', suggestionCount() === beforeManual + 1, { beforeManual, now: suggestionCount() })
    await dismissBar(page)

    const beforeKey = suggestionCount()
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.press('Control+C')
    await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
    check('Ctrl+C still works in auto mode', suggestionCount() === beforeKey + 1, { beforeKey, now: suggestionCount() })
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })

    // Auto in-flight can be preempted by the manual button.
    mock.setSuggestion('延迟的自动建议', { delayMs: 1500 })
    const beforePreempt = suggestionCount()
    await send(page, '第二轮')
    await page.waitForSelector('[data-echo-jing-trigger][data-loading]', { timeout: 15000 })
    check('auto request enters loading state', await page.locator('.echo-jing-spinner').count() === 1
      && await page.locator('[data-echo-jing-trigger]').getAttribute('data-loading-trigger') === 'auto')
    check('trigger button stays enabled while auto is loading', await page.locator('[data-echo-jing-trigger]').isEnabled())
    const abortedBefore = mock.abortedCount
    mock.setSuggestion('手动抢占建议', { delayMs: 0 })
    await page.locator('[data-echo-jing-trigger]').click()
    await page.waitForFunction(() => document.querySelector('.echo-jing-bar-text')?.textContent === '手动抢占建议', undefined, { timeout: 15000 })
    check('manual click preempts an in-flight auto request', suggestionCount() === beforePreempt + 2, { beforePreempt, now: suggestionCount() })
    check('preempted auto upstream request was aborted', mock.abortedCount >= abortedBefore + 1, { abortedBefore, now: mock.abortedCount })
    await dismissBar(page)

    // Auto in-flight can be preempted by Ctrl+C.
    mock.setSuggestion('延迟的自动建议二', { delayMs: 1500 })
    const beforeKeyPreempt = suggestionCount()
    await send(page, '第三轮')
    await page.waitForSelector('[data-echo-jing-trigger][data-loading]', { timeout: 15000 })
    mock.setSuggestion('快捷键抢占建议', { delayMs: 0 })
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.press('Control+C')
    await page.waitForFunction(() => document.querySelector('.echo-jing-bar-text')?.textContent === '快捷键抢占建议', undefined, { timeout: 15000 })
    check('Ctrl+C preempts an in-flight auto request', suggestionCount() === beforeKeyPreempt + 2, { beforeKeyPreempt, now: suggestionCount() })
    await dismissBar(page)

    // Auto failure is silent (no notice, no bar).
    mock.setSuggestion('截断的建议', { delayMs: 0, stopReason: 'max_tokens' })
    const beforeFail = suggestionCount()
    await send(page, '第四轮')
    await page.waitForTimeout(1500)
    check('auto failure request was sent', suggestionCount() === beforeFail + 1, { beforeFail, now: suggestionCount() })
    check('auto failure shows no suggestion bar', await page.locator('[data-echo-jing-bar]').count() === 0)
    check('auto failure shows no notice', await page.locator('[data-echo-jing-notice]').count() === 0)
  })

  // 2) Manual mode: no automatic requests.
  mock.setSuggestion('继续，并确认下一步。', { delayMs: 0 })
  await openWithPrefs({ enabled: true, triggerMode: 'manual' }, async (page) => {
    const before = suggestionCount()
    await send(page, '手动模式')
    await page.waitForTimeout(1500)
    check('manual mode sends no auto suggestion request', suggestionCount() === before, { before, now: suggestionCount() })
    check('manual mode shows no automatic bar', await page.locator('[data-echo-jing-bar]').count() === 0)
    await page.locator('[data-echo-jing-trigger]').click()
    await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
    check('manual mode still allows manual generation', suggestionCount() === before + 1)
  })

  // 3) Sample rate 0: auto never triggers.
  await openWithPrefs({ enabled: true, triggerMode: 'auto', sampleRate: 0, cooldownMs: 0 }, async (page) => {
    const before = suggestionCount()
    await send(page, '采样零')
    await page.waitForTimeout(1500)
    check('sampleRate 0 sends no auto suggestion request', suggestionCount() === before, { before, now: suggestionCount() })
  })

  // 4) Auto mode: an aborted turn must not trigger an automatic suggestion.
  await openWithPrefs({ enabled: true, triggerMode: 'auto', sampleRate: 1, cooldownMs: 0 }, async (page) => {
    mock.setSuggestion('继续，并确认下一步。', { delayMs: 0 })
    mock.setNormal('Echo probe reply.', { delayMs: 0 })
    const beforeFirst = suggestionCount()
    await send(page, '正常轮')
    await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
    check('auto mode normal turn triggers once', suggestionCount() === beforeFirst + 1, { beforeFirst, now: suggestionCount() })
    await dismissBar(page)
    const beforeAbort = suggestionCount()
    mock.setNormal('慢回复', { delayMs: 8000 })
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type('被中止的轮')
    await page.keyboard.press('Enter')
    await page.waitForSelector('[data-chat-running]', { timeout: 10000 })
    await page.waitForTimeout(300)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(120)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.querySelectorAll('[data-chat-running]').length === 0, undefined, { timeout: 15000 })
    await page.waitForTimeout(1200)
    check('aborted turn in auto mode sends no auto suggestion request', suggestionCount() === beforeAbort, { beforeAbort, now: suggestionCount() })
    check('aborted turn in auto mode shows no bar', await page.locator('[data-echo-jing-bar]').count() === 0)
    mock.setNormal('Echo probe reply.', { delayMs: 0 })
  })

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
