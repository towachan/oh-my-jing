/**
 * Composer dock colour feedback: reasoning-effort tier colours + context
 * occupancy percentage/ring ramp (calm green → amber → hot red), light/dark.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = path.join(HERE, '..', '.dsh', 'tmp', 'e2e', 'shots')
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const readDock = (page) => page.evaluate(() => {
  const effort = document.querySelector('[data-composer-card] [class*="_triggerEffort"]')
  const ctx = document.querySelector('[data-composer-dock] [class*="_trigger"][aria-label*="%"]')
  const fill = ctx ? ctx.querySelector('circle[class*="_fill"]') : null
  const cs = (el) => (el ? getComputedStyle(el) : null)
  const ec = cs(effort); const cc = cs(ctx); const fc = cs(fill)
  return {
    effort: effort ? { text: effort.textContent.trim(), tier: effort.getAttribute('data-dsh-jing-effort-tier'), color: ec.color } : null,
    ctx: ctx ? { aria: ctx.getAttribute('aria-label'), tier: ctx.getAttribute('data-dsh-jing-context-tier'), color: cc.color, stroke: fc?.stroke ?? null } : null,
  }
})
const resolveVar = (page, name) => page.evaluate((n) => {
  const el = document.createElement('span')
  el.style.color = `var(${n})`
  document.body.appendChild(el)
  const color = getComputedStyle(el).color
  el.remove()
  return color
}, name)
const setEffort = async (page, label) => {
  await page.locator('[data-composer-card] [class*="_triggerEffort"]').first().evaluate((el, next) => { el.textContent = next }, label)
  await page.waitForTimeout(160)
}
const setContextPct = async (page, pct) => {
  await page.locator('[data-composer-dock] [class*="_trigger"][aria-label*="%"]').first().evaluate((el, next) => {
    el.setAttribute('aria-label', `上下文已用 ${next}%`)
  }, pct)
  await page.waitForTimeout(160)
}

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('text-overflow')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  for (const mode of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: mode })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(500)
    await page.evaluate(() => { localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ composerScope: 'all', palette: 'deepseek' })) })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(500)
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type('底栏颜色测试')
    await page.keyboard.press('Enter')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    await page.waitForTimeout(600)

    const link = await resolveVar(page, '--dsw-alias-link')
    const secondary = await resolveVar(page, '--dsw-alias-label-secondary')
    const warn = await resolveVar(page, '--dsw-alias-state-warn-label')
    const d = await readDock(page)
    check(`${mode}: dock controls are marked`, d.effort !== null && d.effort.tier === 'high'
      && d.ctx !== null && d.ctx.tier === 'calm', d)
    check(`${mode}: High effort gets theme link colour`, d.effort !== null && d.effort.text === 'High' && d.effort.color === link,
      { effort: d.effort, link })

    await setEffort(page, 'Low')
    const low = await readDock(page)
    check(`${mode}: Low effort is muted secondary`, low.effort !== null && low.effort.tier === 'low'
      && low.effort.color === secondary && low.effort.color !== link, { low: low.effort, secondary })
    await setEffort(page, 'Max')
    const max = await readDock(page)
    check(`${mode}: Max effort uses warm gold`, max.effort !== null && max.effort.tier === 'max'
      && max.effort.color === warn && max.effort.color !== link && max.effort.color !== secondary,
      { max: max.effort, warn })
    await setEffort(page, 'High')

    const calm = mode === 'light' ? 'rgb(70, 120, 78)' : 'rgb(111, 175, 115)'
    const hot = mode === 'light' ? 'rgb(175, 81, 77)' : 'rgb(213, 116, 106)'
    const c0 = await readDock(page)
    check(`${mode}: 0% context is calm green (text + ring)`, c0.ctx !== null && c0.ctx.color === calm && c0.ctx.stroke === calm,
      { ctx: c0.ctx, calm })
    await setContextPct(page, 50)
    const c50 = await readDock(page)
    check(`${mode}: 50% context shifts toward amber`, c50.ctx !== null && c50.ctx.tier === 'mid'
      && c50.ctx.color !== calm && c50.ctx.stroke === c50.ctx.color, { c50: c50.ctx })
    await setContextPct(page, 72)
    const c72 = await readDock(page)
    check(`${mode}: 72% context shifts into hot range`, c72.ctx !== null && c72.ctx.tier === 'hot'
      && c72.ctx.color !== c50.ctx.color && c72.ctx.stroke === c72.ctx.color, { c72: c72.ctx, c50: c50.ctx })
    await setContextPct(page, 92)
    const c92 = await readDock(page)
    check(`${mode}: 92% context reaches hot red`, c92.ctx !== null && c92.ctx.tier === 'danger'
      && c92.ctx.color === hot && c92.ctx.stroke === hot, { c92: c92.ctx, hot })
    await setContextPct(page, 0)
    await page.screenshot({ path: path.join(SHOTS, `dock-colors-${mode}.png`) })
    await context.close()
  }
} catch (e) {
  console.error('ERROR', e.message)
  checks.push({ name: 'run', ok: false, detail: e.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter((c) => !c.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
