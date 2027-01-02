/**
 * Running status colour setting: icon + text share one palette token.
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
const resolveVar = (page, name) => page.evaluate((n) => {
  const el = document.createElement('span')
  el.style.color = `var(${n})`
  document.body.appendChild(el)
  const color = getComputedStyle(el).color
  el.remove()
  return color
}, name)
const readRunning = (page) => page.evaluate(() => {
  const status = document.querySelector('[data-dsh-jing-composer-status]')
  const icon = status?.querySelector('[class*="_runningIcon"]')
  const textEl = status?.querySelector('.dsh-jing-composer-status-word')
    ?? status?.querySelector('.dsh-jing-composer-status-part')
  const cs = status ? getComputedStyle(status) : null
  const ic = icon ? getComputedStyle(icon) : null
  const tc = textEl ? getComputedStyle(textEl) : null
  const before = icon ? getComputedStyle(icon, '::before') : null
  const child = icon?.firstElementChild ?? null
  const childStyle = child ? getComputedStyle(child) : null
  const still = icon?.querySelector('svg') ?? null
  const stillStyle = still ? getComputedStyle(still) : null
  return {
    attr: document.body.getAttribute('data-dsh-jing-running-color'),
    palette: document.body.getAttribute('data-dsh-jing-palette'),
    statusColor: cs?.color ?? null,
    statusFont: cs?.fontSize ?? null,
    iconColor: ic?.color ?? null,
    iconBefore: before?.content ?? null,
    iconMask: before?.maskImage ?? before?.webkitMaskImage ?? null,
    iconAnimation: before?.animationName ?? null,
    childDisplay: childStyle?.display ?? null,
    childMask: childStyle ? (childStyle.maskImage !== 'none' ? childStyle.maskImage : childStyle.webkitMaskImage) : null,
    stillDisplay: stillStyle?.display ?? null,
    textAnim: tc?.animationName ?? null,
    textBg: tc?.backgroundImage ?? null,
    text: status?.textContent?.trim().slice(0, 24) ?? null,
  }
})

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('running-hold')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  for (const mode of ['light', 'dark']) {
    const palette = mode === 'light' ? 'sapphire' : 'violet'
    const options = [
      { value: 'brand', token: '--dsw-alias-button-primary-fill' },
      { value: 'link', token: '--dsw-alias-link' },
      { value: 'warm', token: '--dsw-alias-state-warn-label' },
      { value: 'secondary', token: '--dsw-alias-label-secondary' },
    ]
    const distinct = await (async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: mode })
      const page = await context.newPage()
      await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
      await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
      await page.waitForTimeout(300)
      await replaceHostPrefs(page, { composerScope: 'all', palette })
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
      await page.waitForTimeout(300)
      const brand = await resolveVar(page, '--dsw-alias-button-primary-fill')
      const link = await resolveVar(page, '--dsw-alias-link')
      await context.close()
      return { brand, link }
    })()
    check(`${mode}/${palette}: send-button colour differs from link colour`, distinct.brand !== distinct.link, distinct)
    for (const option of options) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: mode })
      const page = await context.newPage()
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`${mode}/${option.value}: ${m.text()}`) })
      await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
      await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
      await page.waitForTimeout(400)
      await replaceHostPrefs(page, { composerScope: 'all', palette, runningColor: option.value })
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
      await page.waitForTimeout(400)
      const expected = await resolveVar(page, option.token)
      await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
      await page.keyboard.type('运行颜色测试')
      await page.keyboard.press('Enter')
      await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
      await page.waitForTimeout(300)
      const r = await readRunning(page)
      check(`${mode}/${palette}/${option.value}: icon + text share palette colour`, r.attr === option.value
        && r.text !== null && r.statusColor !== null && r.iconColor !== null
        && r.statusColor === expected && r.iconColor === expected,
      { ...r, expected })
      check(`${mode}/${palette}/${option.value}: running line is larger with shimmer sweep`, r.statusFont === '14px'
        && (r.textAnim ?? '').includes('shimmer') && (r.textBg ?? '').includes('linear-gradient'),
      { font: r.statusFont, anim: r.textAnim, bg: (r.textBg ?? '').slice(0, 140) })
      if (palette === 'sapphire') {
        check(`${mode}/${palette}: host running icon keeps the animated whale mask (no pseudo mask)`,
          r.childDisplay === 'block' && r.stillDisplay === 'none'
          && (r.childMask ?? '').includes('data:image/png')
          && (r.iconBefore === 'none' || r.iconBefore === 'normal' || r.iconBefore === null), { ...r })
      } else {
        check(`${mode}/${palette}: mask running icon hides host child and animates`, r.childDisplay === 'none'
          && (r.iconMask ?? '').includes('data:image/svg+xml') && (r.iconAnimation ?? '').includes('twinkle'), { ...r })
      }
      if (mode === 'dark' && option.value === 'warm') await page.screenshot({ path: path.join(SHOTS, 'running-color-warm.png') })
      if (mode === 'light' && option.value === 'brand') await page.screenshot({ path: path.join(SHOTS, 'running-color-brand.png') })
      await context.close()
    }
  }
  for (const extra of [{ palette: 'nocturne', animation: 'float', reducedMotion: 'no-preference' }, { palette: 'nocturne', animation: 'none', reducedMotion: 'reduce' }]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: 'light', reducedMotion: extra.reducedMotion })
    const page = await context.newPage()
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(300)
    await replaceHostPrefs(page, { composerScope: 'all', palette: extra.palette })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(300)
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type('运行图标测试')
    await page.keyboard.press('Enter')
    await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
    await page.waitForTimeout(300)
    const r = await readRunning(page)
    check(`${extra.palette}/${extra.reducedMotion}: mask animation follows theme and reduced-motion`, r.palette === extra.palette
      && r.childDisplay === 'none' && (r.iconMask ?? '').includes('data:image/svg+xml')
      && (extra.animation === 'none' ? (r.iconAnimation === 'none' || r.iconAnimation === '') : (r.iconAnimation ?? '').includes(extra.animation)), { ...r, expected: extra })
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
