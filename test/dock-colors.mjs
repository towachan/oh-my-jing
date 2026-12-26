/**
 * Composer dock colour feedback: reasoning-effort tier colours + context
 * occupancy percentage/ring ramp (calm green → amber → hot red), light/dark.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const readDock = (page) => page.evaluate(() => {
  const effort = document.querySelector('[data-composer-card] :is([class*="_triggerEffort"], [class*="_triggerCaption"])')
  const ctx = document.querySelector('[data-composer-dock] [class*="_trigger"][aria-label*="%"]')
  const fill = ctx ? ctx.querySelector('circle[class*="_fill"]') : null
  const cs = (el) => (el ? getComputedStyle(el) : null)
  const ec = cs(effort); const cc = cs(ctx); const fc = cs(fill)
  const labels = {}
  for (const pill of document.querySelectorAll('[data-composer-dock] [data-composer-stat]')) {
    const stat = pill.getAttribute('data-composer-stat')
    const label = pill.querySelector('[class*="_label"]')
    if (!label) continue
    const lc = getComputedStyle(label)
    labels[stat] = {
      part: label.getAttribute('data-dsh-jing-stat'),
      tier: label.getAttribute('data-dsh-jing-stat-tier'),
      bg: label.style.backgroundImage,
      color: lc.color,
      clip: lc.backgroundClip || lc.webkitBackgroundClip,
      text: label.textContent,
      icon: pill.querySelector('svg') ? getComputedStyle(pill.querySelector('svg')).color : null,
    }
  }
  const activeRow = document.querySelector('[data-slot="sidebar"] [data-row-key^="session:"][aria-selected="true"]')
  const activeTab = document.querySelector('[data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] [class*="_tabActive"]')
  return {
    activeBar: activeRow ? getComputedStyle(activeRow, '::before').backgroundColor : null,
    activeTab: activeTab ? { color: getComputedStyle(activeTab).color, bar: getComputedStyle(activeTab, '::after').backgroundColor } : null,
    effort: effort ? { text: effort.textContent.trim(), tier: effort.getAttribute('data-dsh-jing-effort-tier'), color: ec.color } : null,
    ctx: ctx ? { aria: ctx.getAttribute('aria-label'), tier: ctx.getAttribute('data-dsh-jing-context-tier'), color: cc.color, stroke: fc?.stroke ?? null } : null,
    labels,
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
  await page.locator('[data-composer-card] :is([class*="_triggerEffort"], [class*="_triggerCaption"])').first().evaluate((el, next) => { el.textContent = next }, label)
  await page.waitForTimeout(160)
}
const setStatText = async (page, stat, text) => {
  await page.evaluate(({ stat, text }) => {
    const pill = document.querySelector(`[data-composer-dock] [data-composer-stat="${stat}"]`)
    const label = pill?.querySelector('[class*="_label"]')
    const sep = label?.querySelector('[class*="_sep"]')
    let node = sep?.nextSibling ?? null
    while (node !== null && !(node.nodeType === 3 && node.nodeValue.trim() !== '')) node = node.nextSibling
    if (node !== null) node.nodeValue = text
  }, { stat, text })
  await page.waitForTimeout(180)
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
    await replaceHostPrefs(page, { composerScope: 'all', palette: 'deepseek' })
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
    const secondaryAccent = await resolveVar(page, '--dsh-jing-secondary-accent')
    const d = await readDock(page)
    check(`${mode}: dock controls are marked`, d.effort !== null && d.effort.tier === 'high'
      && d.ctx !== null && d.ctx.tier === 'calm', d)
    check(`${mode}: High effort gets palette secondary accent colour`, d.effort !== null && d.effort.text === 'High'
      && d.effort.color === secondaryAccent && (mode !== 'dark' || secondaryAccent !== link),
      { effort: d.effort, secondaryAccent, link })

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

    const red = mode === 'light' ? 'rgb(175, 81, 77)' : 'rgb(213, 116, 106)'
    const green = mode === 'light' ? 'rgb(70, 120, 78)' : 'rgb(111, 175, 115)'
    const d2 = await readDock(page)
    const cache0 = d2.labels.usage ?? null
    const speed78 = d2.labels.activity ?? null
    check(`${mode}: dock icons use palette secondary accent`, d2.labels.usage?.icon === secondaryAccent
      && d2.labels.activity?.icon === secondaryAccent, { usage: d2.labels.usage?.icon, activity: d2.labels.activity?.icon, secondaryAccent })
    check(`${mode}: active session left bar uses palette secondary accent`, d2.activeBar === secondaryAccent
      && (mode !== 'dark' || d2.activeBar !== link), { activeBar: d2.activeBar, secondaryAccent, link })
    check(`${mode}: active view tab label + underline use palette secondary accent`, d2.activeTab !== null
      && d2.activeTab.color === secondaryAccent && d2.activeTab.bar === secondaryAccent
      && (mode !== 'dark' || d2.activeTab.color !== link), { activeTab: d2.activeTab, secondaryAccent, link })
    check(`${mode}: cache-hit and tok/s labels are marked + gradient-coloured`, cache0 !== null && speed78 !== null
      && cache0.part === 'cache' && cache0.tier === 'low' && cache0.clip === 'text'
      && cache0.bg.includes('linear-gradient') && cache0.bg.includes(red)
      && cache0.text.includes('缓存命中 0%')
      && speed78.part === 'speed' && speed78.tier === '2' && speed78.clip === 'text'
      && speed78.bg.includes('linear-gradient') && speed78.text.includes('tok/s'), { cache0, speed78 })
    await setStatText(page, 'usage', '缓存命中 99%')
    const cache99 = (await readDock(page)).labels.usage ?? null
    check(`${mode}: cache-hit 99% turns green`, cache99 !== null && cache99.tier === 'high'
      && cache99.bg.includes(green) && cache99.bg !== cache0.bg
      && cache99.text.includes('缓存命中 99%'), { cache99 })
    await setStatText(page, 'usage', '缓存命中 0%')
    await setStatText(page, 'activity', '10 tok/s')
    const speed10 = (await readDock(page)).labels.activity ?? null
    check(`${mode}: slow tok/s turns red`, speed10 !== null && speed10.tier === 'low'
      && speed10.bg.includes(red) && speed10.bg !== speed78.bg, { speed10 })
    await setStatText(page, 'activity', '150 tok/s')
    const speed150 = (await readDock(page)).labels.activity ?? null
    check(`${mode}: fast tok/s turns green`, speed150 !== null && speed150.tier === 'high'
      && speed150.bg.includes(green) && speed150.bg !== speed10.bg, { speed150 })
    await setStatText(page, 'activity', '78 tok/s')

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
    await page.evaluate(async () => {
      const input = document.querySelector('[data-composer-input]')
      if (input) input.blur()
      await new Promise((resolve) => setTimeout(resolve, 180))
    })
    await page.locator('[data-composer-input]').focus()
    await page.waitForTimeout(200)
    const focusInfo = await page.evaluate(() => {
      const card = document.querySelector('[data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]')
        ?? document.querySelector('[data-composer-card]')
      if (!card) return null
      const before = getComputedStyle(card, '::before')
      const probe = document.createElement('span')
      probe.style.backgroundImage = document.body.hasAttribute('data-ds-dark-theme')
        ? 'linear-gradient(90deg, transparent, color-mix(in srgb, var(--dsh-jing-secondary-accent) 85%, #FFFFFF 15%), transparent)'
        : 'linear-gradient(90deg, transparent, var(--dsh-jing-secondary-accent), transparent)'
      document.body.appendChild(probe)
      const expectedLine = getComputedStyle(probe).backgroundImage
      probe.remove()
      return {
        border: getComputedStyle(card).borderTopColor,
        lineOpacity: getComputedStyle(card, '::before').opacity,
        lineBg: before.backgroundImage,
        expectedLine,
      }
    })
    check(`${mode}: composer focus border + top highlight use secondary accent`, focusInfo !== null
      && focusInfo.border === secondaryAccent && focusInfo.lineOpacity === '1'
      && focusInfo.lineBg === focusInfo.expectedLine
      && (mode !== 'dark' || focusInfo.border !== link),
      { focusInfo, secondaryAccent, link })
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
