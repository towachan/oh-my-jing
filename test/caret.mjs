/**
 * Composer caret motion e2e: gliding custom caret on the rich composer,
 * native-caret fallback when off/reduced-motion, settings persistence, and
 * plain textarea coverage in a relocated question card.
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

const readCaret = (page) => page.evaluate(() => {
  const input = document.activeElement
  const layer = input?.parentElement?.querySelector(':scope > [data-dsh-jing-caret-layer]') ?? null
  const cs = input ? getComputedStyle(input) : null
  const ls = layer ? getComputedStyle(layer) : null
  const rect = layer ? layer.getBoundingClientRect() : null
  const ir = input ? input.getBoundingClientRect() : null
  return {
    tag: input?.tagName ?? null,
    marked: input?.hasAttribute('data-dsh-jing-caret') ?? false,
    caretColor: cs?.caretColor ?? null,
    layer: layer ? {
      rect: rect ? { x: rect.x, y: rect.y, w: rect.width, h: rect.height } : null,
      inputRect: ir ? { x: ir.x, y: ir.y, w: ir.width, h: ir.height } : null,
      visible: layer.hasAttribute('data-dsh-jing-caret-visible'),
      transform: layer.style.transform,
      height: layer.style.height,
      width: ls?.width ?? null,
      padding: ls?.padding ?? null,
      gridArea: ls?.gridArea ?? null,
      transitionDuration: ls?.transitionDuration ?? null,
      transitionProperty: ls?.transitionProperty ?? null,
      background: ls?.backgroundColor ?? null,
      animations: layer.getAnimations().map((a) => a.animationName ?? a.transitionProperty ?? ''),
      parentPosition: input?.parentElement ? getComputedStyle(input.parentElement).position : null,
    } : null,
  }
})
const openSettings = async (page) => {
  if (await page.locator('.dsh-jing-settings').count() > 0) return
  if (await page.locator('nav button', { hasText: 'Oh My Jing' }).count() === 0) {
    if (await page.locator('button[aria-label="设置"]').count() > 0) {
      await page.locator('button[aria-label="设置"]').first().click()
    } else {
      await page.locator('button[aria-label="账号菜单"]').click()
      await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    }
  }
  await page.locator('nav button', { hasText: 'Oh My Jing' }).first().click()
  await page.waitForSelector('.dsh-jing-settings', { timeout: 10000 })
  await page.waitForTimeout(200)
}
const closeSettings = async (page) => {
  if (await page.locator('.dsh-jing-settings').count() === 0) return
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)
}
const clickSegment = async (page, label, option) => {
  await page.locator(`.dsh-jing-segment[aria-label="${label}"] button`, { hasText: option }).click()
  await page.waitForTimeout(220)
}
const transformX = (value) => Number((/translate\(([-\d.]+)px/.exec(value || '') || [])[1] ?? NaN)

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('text-overflow')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1360, height: 920 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(600)

  await openSettings(page)
  const defaultSeg = await page.locator('.dsh-jing-segment[aria-label="光标动画"] [data-active]').textContent()
  check('settings exposes caret motion default gliding', defaultSeg === '跟随滑动', defaultSeg)
  await closeSettings(page)

  await page.locator('[data-composer-input]').click()
  await page.waitForSelector('[data-composer-input][data-dsh-jing-caret]', { timeout: 5000 })
  await page.waitForTimeout(220)
  const focused = await readCaret(page)
  check('rich composer gets a drawn caret layer and native caret hidden', focused.marked === true
    && focused.caretColor === 'rgba(0, 0, 0, 0)' && focused.layer?.visible === true
    && focused.layer.width === '2px' && focused.layer.padding === '0px'
    && focused.layer.parentPosition !== 'static', focused)
  check('drawn caret glides with transition and blinks', focused.layer?.transitionProperty.includes('transform') === true
    && focused.layer.transitionDuration === '0.08s'
    && focused.layer.animations.includes('dsh-jing-caret-blink'), focused.layer)
  check('drawn caret sits inside composer', focused.layer.rect.w === 2 && focused.layer.rect.h > 8
    && focused.layer.rect.x >= focused.layer.inputRect.x - 2
    && focused.layer.rect.y >= focused.layer.inputRect.y - 4
    && focused.layer.rect.y + focused.layer.rect.h <= focused.layer.inputRect.y + focused.layer.inputRect.h + 4, focused.layer)

  await page.keyboard.type('hello')
  await page.waitForTimeout(180)
  const typed = await readCaret(page)
  const xTyped = transformX(typed.layer?.transform)
  check('typing moves the caret to the right', Number.isFinite(xTyped) && xTyped > transformX(focused.layer.transform) + 10, { before: focused.layer.transform, after: typed.layer.transform })
  await page.keyboard.press('Home')
  await page.waitForTimeout(180)
  const home = await readCaret(page)
  const xHome = transformX(home.layer?.transform)
  check('Home moves the caret back left', Number.isFinite(xHome) && xHome < xTyped - 10, { typed: xTyped, home: xHome })
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(180)
  const arrow = await readCaret(page)
  check('ArrowRight moves the caret again', transformX(arrow.layer?.transform) > xHome, { home: xHome, arrow: arrow.layer?.transform })

  await page.keyboard.press('Shift+End')
  await page.waitForTimeout(150)
  const selected = await page.evaluate(() => ({
    marked: document.querySelector('[data-composer-input]')?.hasAttribute('data-dsh-jing-caret') ?? false,
    layers: document.querySelectorAll('[data-dsh-jing-caret-layer][data-dsh-jing-caret-visible]').length,
    caretColor: getComputedStyle(document.querySelector('[data-composer-input]')).caretColor,
  }))
  check('non-collapsed selection gives the native caret back', selected.marked === false && selected.layers === 0 && selected.caretColor !== 'rgba(0, 0, 0, 0)', selected)
  await page.keyboard.press('End')
  await page.waitForSelector('[data-composer-input][data-dsh-jing-caret]', { timeout: 5000 })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(250)
  const reduced = await page.evaluate(() => ({
    marked: document.querySelector('[data-composer-input]')?.hasAttribute('data-dsh-jing-caret') ?? false,
    layers: document.querySelectorAll('[data-dsh-jing-caret-layer]').length,
    caretColor: getComputedStyle(document.querySelector('[data-composer-input]')).caretColor,
  }))
  check('reduced motion restores the native caret', reduced.marked === false && reduced.layers === 0 && reduced.caretColor !== 'rgba(0, 0, 0, 0)', reduced)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForSelector('[data-composer-input][data-dsh-jing-caret]', { timeout: 5000 })
  await page.screenshot({ path: path.join(SHOTS, 'caret-composer.png') })

  await page.evaluate(() => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    prefs.themeEnabled = false
    const next = JSON.stringify(prefs)
    localStorage.setItem('oh-my-jing:prefs', next)
    window.dispatchEvent(new StorageEvent('storage', { key: 'oh-my-jing:prefs', newValue: next }))
  })
  await page.waitForTimeout(350)
  const themeOff = await page.evaluate(() => ({
    marked: document.querySelector('[data-composer-input]')?.hasAttribute('data-dsh-jing-caret') ?? false,
    layers: document.querySelectorAll('[data-dsh-jing-caret-layer]').length,
    hosts: document.querySelectorAll('[data-dsh-jing-caret-host]').length,
    theme: document.body.hasAttribute('data-oh-my-jing'),
    caretColor: getComputedStyle(document.querySelector('[data-composer-input]')).caretColor,
  }))
  check('theme off removes caret layers and restores native caret', themeOff.theme === false && themeOff.marked === false
    && themeOff.layers === 0 && themeOff.hosts === 0 && themeOff.caretColor !== 'rgba(0, 0, 0, 0)', themeOff)
  await page.evaluate(() => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    prefs.themeEnabled = true
    const next = JSON.stringify(prefs)
    localStorage.setItem('oh-my-jing:prefs', next)
    window.dispatchEvent(new StorageEvent('storage', { key: 'oh-my-jing:prefs', newValue: next }))
  })
  await page.waitForSelector('[data-composer-input][data-dsh-jing-caret]', { timeout: 5000 })

  await openSettings(page)
  await clickSegment(page, '光标动画', '直接跳到')
  const offPref = await page.evaluate(() => JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}').caretMotion)
  check('caret off is saved', offPref === 'off', offPref)
  await closeSettings(page)
  await page.locator('[data-composer-input]').click()
  await page.keyboard.type('!')
  await page.waitForTimeout(200)
  const offState = await page.evaluate(() => ({
    marked: document.querySelector('[data-composer-input]')?.hasAttribute('data-dsh-jing-caret') ?? false,
    layers: document.querySelectorAll('[data-dsh-jing-caret-layer]').length,
    caretColor: getComputedStyle(document.querySelector('[data-composer-input]')).caretColor,
    text: document.querySelector('[data-composer-input]')?.textContent ?? '',
  }))
  check('off restores the native caret', offState.marked === false && offState.layers === 0 && offState.caretColor !== 'rgba(0, 0, 0, 0)' && offState.text.includes('!'), offState)

  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await page.locator('[data-composer-input]').click()
  await page.keyboard.type('x')
  await page.waitForTimeout(200)
  const persistedOff = await page.evaluate(() => ({
    layers: document.querySelectorAll('[data-dsh-jing-caret-layer]').length,
    marked: document.querySelector('[data-composer-input]')?.hasAttribute('data-dsh-jing-caret') ?? false,
    pref: JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}').caretMotion,
  }))
  check('caret off persists across reload', persistedOff.layers === 0 && persistedOff.marked === false && persistedOff.pref === 'off', persistedOff)
  await openSettings(page)
  const offSeg = await page.locator('.dsh-jing-segment[aria-label="光标动画"] [data-active]').textContent()
  check('settings shows stored caret option', offSeg === '直接跳到', offSeg)
  await clickSegment(page, '光标动画', '跟随滑动')
  await closeSettings(page)

  // Plain textarea inside the relocated question card (custom "other" answer).
  mock.setScenario('ask-question-twice')
  await page.locator('[data-composer-input]').click()
  await page.keyboard.type('光标测试问题')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-dsh-jing-question-surface]', { timeout: 20000 })
  await page.waitForTimeout(500)
  await page.locator('.dsh-jing-question-custom-label').first().click()
  await page.waitForSelector('[data-dsh-jing-question-surface] textarea', { timeout: 5000 })
  await page.locator('[data-dsh-jing-question-surface] textarea').click()
  await page.waitForSelector('[data-dsh-jing-question-surface] textarea[data-dsh-jing-caret]', { timeout: 5000 })
  await page.waitForTimeout(200)
  const area = await readCaret(page)
  check('question textarea gets a reset 2px caret layer', area.tag === 'TEXTAREA' && area.marked === true
    && area.layer?.visible === true && area.layer.width === '2px' && area.layer.padding === '0px'
    && area.layer.gridArea === 'auto' && area.layer.parentPosition === 'relative'
    && area.caretColor === 'rgba(0, 0, 0, 0)', { tag: area.tag, marked: area.marked, layer: area.layer, caretColor: area.caretColor })
  const areaX0 = transformX(area.layer.transform)
  await page.keyboard.type('abc')
  await page.waitForTimeout(180)
  const area2 = await readCaret(page)
  check('question textarea caret follows typing', transformX(area2.layer?.transform) > areaX0, { before: areaX0, after: area2.layer?.transform })
  await page.screenshot({ path: path.join(SHOTS, 'caret-question.png') })
  await context.close()
} catch (error) {
  console.error('ERROR', error.message)
  checks.push({ name: 'run', ok: false, detail: error.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter((c) => !c.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
