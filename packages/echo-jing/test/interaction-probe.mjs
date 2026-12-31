/** Interaction probe: dismiss, typing clears/aborts, click accept, bar-key Escape. */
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
  await page.keyboard.type('第一轮')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
  ), undefined, { timeout: 40000 })
  await page.waitForTimeout(600)

  const trigger = page.locator('[data-echo-jing-trigger]')
  const focusEditor = () => page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  const clearDraft = async () => {
    await focusEditor()
    await page.keyboard.press('Control+A')
    await page.keyboard.press('Backspace')
    await page.waitForTimeout(120)
  }
  const requestSuggestion = async () => {
    await trigger.click()
    await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
  }

  // Esc dismisses (focus in editor).
  await requestSuggestion()
  await focusEditor()
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })
  check('Escape dismisses the suggestion', true)

  // Typing while loading clears and aborts the in-flight request.
  mock.setSuggestion('迟到的建议', { delayMs: 900 })
  await trigger.click()
  await page.waitForTimeout(150)
  await focusEditor()
  await page.keyboard.type('x')
  await page.waitForTimeout(1200)
  check('typing clears the loading suggestion', await page.locator('[data-echo-jing-bar]').count() === 0)
  const draftAfterTyping = await page.evaluate(() => document.querySelector('[data-composer-input]')?.textContent ?? '')
  check('typing keeps the typed draft', draftAfterTyping.includes('x'), draftAfterTyping)
  await clearDraft()

  // Click accept fills the draft and does not send.
  mock.setSuggestion('点击接受这条建议', { delayMs: 0 })
  const turnsBefore = await page.locator('[data-chat-flow-kind="turn-tail"]').count()
  await requestSuggestion()
  check('bar shows the new suggestion', (await page.locator('.echo-jing-bar-text').textContent()) === '点击接受这条建议')
  await page.locator('.echo-jing-bar-accept').click()
  await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })
  await page.waitForTimeout(150)
  const draftAfterClick = await page.evaluate(() => document.querySelector('[data-composer-input]')?.textContent ?? '')
  check('click accept fills the draft', draftAfterClick.includes('点击接受这条建议'), draftAfterClick)
  check('click accept does not send', (await page.locator('[data-chat-flow-kind="turn-tail"]').count()) === turnsBefore)
  await clearDraft()

  // Escape while focus is on the bar (bar keydown handler).
  mock.setSuggestion('条上 Esc 建议', { delayMs: 0 })
  await requestSuggestion()
  await page.locator('.echo-jing-bar-accept').focus()
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })
  check('Escape on the bar dismisses the suggestion', true)

  // Failed generations surface a notice instead of failing silently.
  mock.setSuggestion('NONE', { delayMs: 0 })
  await trigger.click()
  await page.waitForSelector('[data-echo-jing-notice]', { timeout: 15000 })
  check('NONE answer shows an empty-suggestion notice', (await page.locator('.echo-jing-notice-text').textContent()) === '没有合适的建议')
  check('NONE answer shows no suggestion bar', await page.locator('[data-echo-jing-bar]').count() === 0)

  mock.setSuggestion('截断的建议', { delayMs: 0, stopReason: 'max_tokens' })
  await trigger.click()
  await page.waitForFunction(() => document.querySelector('.echo-jing-notice-text')?.textContent === '未生成建议，请重试', undefined, { timeout: 15000 })
  check('incomplete model output shows a failure notice', true)
  check('incomplete model output shows no suggestion bar', await page.locator('[data-echo-jing-bar]').count() === 0)

  mock.setSuggestion('恢复后的建议', { delayMs: 0 })
  await trigger.click()
  await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
  check('a successful retry clears the failure notice',
    await page.locator('[data-echo-jing-notice]').count() === 0
    && await page.locator('.echo-jing-bar-text').textContent() === '恢复后的建议')
  mock.setSuggestion('NONE', { delayMs: 0 })
  await trigger.click()
  await page.waitForSelector('[data-echo-jing-notice]', { timeout: 15000 })
  await page.locator('.echo-jing-notice-close').click()
  await page.waitForSelector('[data-echo-jing-notice]', { state: 'detached', timeout: 3000 })
  check('notice close button dismisses the failure notice', await page.locator('[data-echo-jing-notice]').count() === 0)
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await page.screenshot({ path: path.join(SHOTS, 'interaction-probe.png') })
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
