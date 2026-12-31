/**
 * Theme B2b e2e: form editor, partial design overrides, live preview and JSON sync.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import themeConfig from '../theme.config.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const waitFor = async (fn, timeout = 8000, interval = 100) => {
  const start = Date.now()
  while (Date.now() - start < timeout) { if (await fn()) return true; await new Promise((resolve) => setTimeout(resolve, interval)) }
  return false
}
const openSettings = async (page) => {
  if (await page.locator('.dsh-jing-settings').count() > 0) return
  if (await page.locator('nav button', { hasText: 'Oh My Jing' }).count() === 0) {
    if (await page.locator('button[aria-label="设置"]').count() > 0) await page.locator('button[aria-label="设置"]').first().click()
    else {
      await page.locator('button[aria-label="账号菜单"]').click()
      await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    }
  }
  await page.locator('nav button', { hasText: 'Oh My Jing' }).first().click()
  await page.waitForSelector('.dsh-jing-settings', { timeout: 10000 })
  await page.waitForTimeout(250)
}
const setColor = async (locator, value) => {
  await locator.evaluate((el, color) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(el, color)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
}
const read = (page) => page.evaluate(() => ({
  palette: document.body.getAttribute('data-dsh-jing-palette'),
  rev: document.body.getAttribute('data-dsh-jing-theme-rev'),
  brand: getComputedStyle(document.body).getPropertyValue('--dsw-alias-brand-primary').trim(),
  radius: getComputedStyle(document.body).getPropertyValue('--dsh-design-panel-radius').trim(),
  form: document.querySelector('.dsh-jing-theme-form') !== null,
  json: document.querySelector('.dsh-jing-theme-json') !== null,
  customStyle: document.getElementById('oh-my-jing-custom-style')?.textContent ?? '',
  notice: document.querySelector('.dsh-jing-theme-notice')?.textContent ?? '',
  error: document.querySelector('.dsh-jing-theme-error')?.textContent ?? '',
  docW: document.documentElement.scrollWidth,
  vw: innerWidth,
  settingsW: document.querySelector('.dsh-jing-settings')?.scrollWidth ?? null,
  settingsC: document.querySelector('.dsh-jing-settings')?.clientWidth ?? null,
}))
const makeTheme = (id) => {
  const theme = structuredClone(themeConfig.themes[0])
  theme.id = id
  theme.name = { zh: `${id} 主题`, en: `${id} theme` }
  return theme
}
const mock = await startMockLlm()
let host
let browser
try {
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: 'light' })
  const page = await context.newPage()
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await openSettings(page)

  // Import a base external theme through the existing JSON path.
  await page.locator('input[data-theme-file]').setInputFiles({ name: 'form-theme.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeTheme('form-theme'))) })
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="import"]')
  await page.locator('.dsh-jing-theme-save').click()
  await page.waitForFunction(() => document.querySelector('.dsh-jing-palette-card[data-theme-id="form-theme"]') !== null, undefined, { timeout: 10000 })
  await waitFor(async () => (await read(page)).palette === 'form-theme')
  const savedHostFile = path.join(host.home, 'oh-my-jing', 'themes', 'form-theme.json')
  const before = await read(page)

  // Edit opens the form by default; preview takes over without touching saved data.
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  const opened = await read(page)
  check('external theme editor opens the form view by default', opened.form && !opened.json, opened)
  const wrap = await page.evaluate(() => ({
    seed: document.querySelector('.dsh-jing-theme-form input[aria-label="secondary"]')?.closest('label') !== null,
    base: document.querySelector('.dsh-jing-theme-form input[aria-label="light.background"]')?.closest('label') !== null,
  }))
  check('colour fields are not wrapped in label elements (blank label area does not open the picker)', wrap.seed === false && wrap.base === false, wrap)
  await setColor(page.locator('.dsh-jing-theme-form input[aria-label="secondary"]'), '#2e7d32')
  await waitFor(async () => (await read(page)).brand !== before.brand, 4000)
  const preview = await read(page)
  check('form colour change live-previews as a preview signature without saving', preview.brand !== before.brand
    && preview.rev.startsWith('preview:') && preview.palette === 'form-theme', { before, preview })
  const diskDuringPreview = JSON.parse(fs.readFileSync(savedHostFile, 'utf8'))
  check('preview does not write the Host theme file', diskDuringPreview.theme.secondary === themeConfig.themes[0].secondary, diskDuringPreview.theme.secondary)

  // Cancel restores the saved theme and leaves Host untouched.
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()
  await waitFor(async () => (await read(page)).brand === before.brand)
  const cancelled = await read(page)
  check('cancel restores the saved theme and removes the preview signature', cancelled.brand === before.brand
    && cancelled.rev.startsWith('preview:') === false && cancelled.form === false, cancelled)

  // Edit form and save: color persists to Host.
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await setColor(page.locator('.dsh-jing-theme-form input[aria-label="secondary"]'), '#2e7d32')
  await page.waitForTimeout(250)
  await page.locator('.dsh-jing-theme-save').click()
  await waitFor(async () => (await read(page)).form === false)
  const savedColor = JSON.parse(fs.readFileSync(savedHostFile, 'utf8')).theme
  const afterSave = await read(page)
  check('saving the form persists seed colour to Host and keeps the theme applied', savedColor.secondary === '#2e7d32'
    && afterSave.brand !== before.brand && afterSave.rev.startsWith('preview:') === false, { savedColor, afterSave })

  // Design override is partial and previews; reset removes it; save writes only overrides.
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await page.locator('details[data-design-group="shape"] summary').click()
  const numericHints = await page.evaluate(() => [...document.querySelectorAll('.dsh-jing-theme-editor input[type="number"]')]
    .map((el) => ({ label: el.getAttribute('aria-label'), mode: el.getAttribute('inputmode'), hint: el.getAttribute('enterkeyhint') })))
  check('theme number inputs request decimal keyboard and done key',
    numericHints.length > 0 && numericHints.every((item) => item.mode === 'decimal' && item.hint === 'done'), numericHints)
  await page.locator('.dsh-jing-theme-form input[aria-label="shape.panelRadius"]').fill('26')
  await waitFor(async () => (await read(page)).radius === '26px', 4000)
  const designPreview = await read(page)
  check('design field edit previews the CSS variable', designPreview.radius === '26px' && designPreview.rev.startsWith('preview:'), designPreview)
  await page.locator('.dsh-jing-theme-save').click()
  await waitFor(async () => (await read(page)).form === false)
  const designFile = JSON.parse(fs.readFileSync(savedHostFile, 'utf8')).theme.design
  check('partial design override is saved without materialising defaults', JSON.stringify(designFile) === JSON.stringify({ shape: { panelRadius: 26 } }), designFile)
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  const reset = await page.locator('[data-theme-reset="shape.panelRadius"]').count()
  check('overridden design field exposes a reset control', reset === 1, reset)
  await page.locator('details[data-design-group="shape"] summary').click()
  await page.locator('[data-theme-reset="shape.panelRadius"]').click()
  await waitFor(async () => (await read(page)).radius !== '26px', 4000)
  const defaultRadius = await read(page)
  check('reset-to-default removes the design override and restores the default value', defaultRadius.radius !== '26px', defaultRadius)
  await page.locator('.dsh-jing-theme-save').click()
  await waitFor(async () => (await read(page)).form === false)
  check('reset override is saved as no design override', JSON.parse(fs.readFileSync(savedHostFile, 'utf8')).theme.design === undefined)

  // JSON/form sync.
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await page.locator('.dsh-jing-theme-editor-tab[data-theme-editor-tab="json"]').click()
  await page.waitForSelector('.dsh-jing-theme-json')
  const jsonText = await page.locator('.dsh-jing-theme-json').inputValue()
  const parsedJson = JSON.parse(jsonText)
  parsedJson.name = { zh: 'JSON 改名', en: 'JSON name' }
  await page.locator('.dsh-jing-theme-json').fill(JSON.stringify(parsedJson))
  await page.locator('.dsh-jing-theme-editor-tab[data-theme-editor-tab="form"]').click()
  await page.waitForSelector('.dsh-jing-theme-form')
  const nameZh = await page.locator('.dsh-jing-theme-form input[aria-label="名称（中文）"]').inputValue()
  check('JSON edits sync back to the form draft', nameZh === 'JSON 改名', nameZh)
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()

  // customCss field in the form updates style preview.
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await page.locator('.dsh-jing-theme-form textarea[data-theme-custom-css]').fill(':scope { --dsh-jing-css-probe: rgb(20, 30, 40); }')
  await waitFor(async () => (await read(page)).customStyle.includes('--dsh-jing-css-probe'), 4000)
  check('form customCss field previews scoped custom CSS', (await read(page)).customStyle.includes('@scope'))
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()

  // Invalid JSON blocks switching back to the form (no silent discard).
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await page.locator('.dsh-jing-theme-editor-tab[data-theme-editor-tab="json"]').click()
  await page.locator('.dsh-jing-theme-json').fill('{ broken json')
  const blocked = await page.locator('.dsh-jing-theme-editor-tab[data-theme-editor-tab="form"]').isDisabled()
  check('invalid JSON disables switching back to the form view', blocked === true, blocked)
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()

  // Local customCss validation failure clears the live preview (reverts saved theme).
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await setColor(page.locator('.dsh-jing-theme-form input[aria-label="secondary"]'), '#336699')
  await waitFor(async () => (await read(page)).rev.startsWith('preview:'), 4000)
  await page.locator('.dsh-jing-theme-form textarea[data-theme-custom-css]').fill('@import url("https://evil.example/x.css");')
  await page.locator('.dsh-jing-theme-save').click()
  await waitFor(async () => (await read(page)).rev.startsWith('preview:') === false, 4000)
  const rejected = await read(page)
  check('local invalid customCss rejection clears preview and reports an error', rejected.rev.startsWith('preview:') === false && rejected.error.includes('customCss'), rejected)
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()

  // Copy mode allows editing the new id in the form (edit mode locks it).
  await page.locator('.dsh-jing-theme-tools .dsh-jing-theme-button', { hasText: '复制为自定义' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="copy"]')
  const copyId = page.locator('.dsh-jing-theme-form input[aria-label="主题 id"]')
  const copyIdEnabled = await copyId.isEnabled()
  await copyId.fill('copy-form-theme')
  const copyIdValue = await copyId.inputValue()
  check('copy mode form allows editing the theme id', copyIdEnabled && copyIdValue === 'copy-form-theme', { copyIdEnabled, copyIdValue })
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()

  // 390px mobile layout with form + expanded design group.
  await page.locator('.dsh-jing-palette-card[data-theme-id="form-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await page.locator('details[data-design-group="dock"] summary').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(350)
  const mobile = await read(page)
  check('form editor with expanded dock group fits a 390px viewport', mobile.docW <= mobile.vw
    && mobile.settingsW <= mobile.settingsC + 1 && mobile.form === true, mobile)
  await page.screenshot({ path: path.join(SHOTS, 'themes-b2-mobile-form.png') })
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()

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
  mock.stop?.()
}
