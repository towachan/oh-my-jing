/**
 * Running-row alignment e2e: with the DSH task panel above the composer, the
 * mirrored running row's icon/title line up with the task panel header content.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const mock = await startMockLlm()
let host
let browser
try {
  await fetch(`${mock.url}/__scenario`, {
    method: 'POST',
    body: JSON.stringify({ scenario: { steps: [
      { thinking: ['先记录任务。'], toolUse: [{ name: 'todo_write', input: { todos: [
        { content: '起草文档', status: 'in_progress' },
        { content: '复核方案', status: 'pending' },
        { content: '落盘', status: 'pending' },
      ] } }], pieceDelayMs: 10 },
      { holdMs: 10000, text: ['完成。'], pieceDelayMs: 20 },
    ] } }),
  })
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('任务对齐')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
  await page.waitForSelector('[data-testid="todo-panel"]', { timeout: 15000 })
  await page.waitForTimeout(1500)
  const measure = () => page.evaluate(() => {
    const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x * 10) / 10, right: Math.round(r.right * 10) / 10, w: Math.round(r.width * 10) / 10 } }
    const status = document.querySelector('[data-dsh-jing-composer-status]')
    const icon = status?.querySelector('.dsh-jing-composer-status-icon')
    const text = status?.querySelector('.dsh-jing-composer-status-text')
    const card = document.querySelector('[data-composer-card]')
    const todo = document.querySelector('[data-testid="todo-panel"]')
    return {
      status: R(status), icon: R(icon), text: R(text), card: R(card),
      todo: R(todo),
      todoLead: R(todo?.querySelector('[class*="_lead"]')),
      todoTitle: R(todo?.querySelector('[class*="_title"]')),
    }
  })
  for (const spec of [{ label: 'desktop', width: 1400, height: 900 }, { label: 'phone', width: 390, height: 844 }]) {
    await page.setViewportSize({ width: spec.width, height: spec.height })
    await page.waitForTimeout(450)
    const m = await measure()
    check(`${spec.label}: running row box stays aligned with the composer card`, m.status !== null && m.card !== null
      && Math.abs(m.status.x - m.card.x) <= 1 && Math.abs(m.status.right - m.card.right) <= 1, m)
    check(`${spec.label}: task panel aligns with the composer card`, m.todo !== null && m.card !== null
      && Math.abs(m.todo.x - m.card.x) <= 1 && Math.abs(m.todo.right - m.card.right) <= 1, m)
    check(`${spec.label}: running-row icon/text align with the task panel header`, m.icon !== null && m.text !== null && m.todoLead !== null && m.todoTitle !== null
      && Math.abs(m.icon.x - m.todoLead.x) <= 3 && Math.abs(m.text.x - m.todoTitle.x) <= 3, m)
    await page.screenshot({ path: path.join(SHOTS, `running-align-${spec.label}.png`) })
  }
  await context.close()
  check('no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3))
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), checks }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
