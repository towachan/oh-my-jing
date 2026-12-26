/**
 * Answer-first-line anchor e2e: the live answer row keeps a 12px gap below
 * the conversation scroller top instead of sticking to the top bar.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs } from './prefs-helper.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const shots = artifactDir
fs.mkdirSync(shots, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const waitFor = async (fn, timeout = 8000, interval = 100) => {
  const start = Date.now()
  while (Date.now() - start < timeout) { if (await fn()) return true; await new Promise((resolve) => setTimeout(resolve, interval)) }
  return false
}
let host
let mock
let browser
try {
  mock = await startMockLlm()
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'zh-CN', colorScheme: 'light' })
  const page = await context.newPage()
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await patchHostPrefs(page, { answerAnchor: true })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(600)
  const longHistory = Array.from({ length: 28 }, (_value, index) => `第 ${index + 1} 段历史内容，用来让对话区产生可滚动高度。保持段落足够长以便滚动条出现。`)
  await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ scenario: { steps: [
    { text: longHistory, pieceDelayMs: 1 },
    { text: Array.from({ length: 48 }, (_value, index) => `第 ${index + 1} 段流式回答，用来验证首行定位。内容需要足够长，才能让这一行被锚定到对话区顶部。`), pieceDelayMs: 90 },
  ] } }) })
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('先铺一段长历史')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
    && document.querySelectorAll('[data-streaming]').length === 0
    && document.querySelectorAll('[data-chat-running]').length === 0
  ), undefined, { timeout: 20000 })
  await page.waitForTimeout(500)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('测试回答首行定位')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-flow-kind="assistant-step"] [data-streaming]', { timeout: 15000 })
  await waitFor(() => page.evaluate(() => {
    const row = [...document.querySelectorAll('[data-chat-flow-kind="assistant-step"]:not([data-turn-process-member])')].reverse().find((el) => el.querySelector('[data-streaming]') !== null)
    const scroller = row?.closest('[data-conversation-scroll]')
    if (!row || !scroller) return false
    const gap = row.getBoundingClientRect().top - scroller.getBoundingClientRect().top
    return gap >= 10 && gap <= 14
  }), 6000, 80)
  const data = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('[data-chat-flow-kind="assistant-step"]:not([data-turn-process-member])')]
    const row = rows.reverse().find((el) => el.querySelector('[data-streaming]') !== null)
    const scroller = row?.closest('[data-conversation-scroll]')
    if (!row || !scroller) return null
    const rowTop = row.getBoundingClientRect().top
    const scrollerTop = scroller.getBoundingClientRect().top
    return {
      rowGap: Math.round(rowTop - scrollerTop),
      scrollTop: Math.round(scroller.scrollTop),
      floor: Math.round(scroller.scrollHeight - scroller.clientHeight),
      streaming: row.querySelector('[data-streaming]') !== null,
    }
  })
  check('anchored answer row sits 12px below the scroller top', data && Math.abs(data.rowGap - 12) <= 2, data)
  check('anchor keeps the streaming answer off the floor', data && data.streaming && data.scrollTop < data.floor - 1, data)
  await page.screenshot({ path: path.join(shots, 'answer-anchor.png') })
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
