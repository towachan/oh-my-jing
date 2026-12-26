/**
 * Theme B2a e2e: scoped customCss injection, cleanup, updates and @scope fallback.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import themeConfig from '../theme.config.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = path.join(HERE, '..', '.dsh', 'tmp', 'e2e', 'shots')
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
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
const makeTheme = (id, customCss) => {
  const theme = structuredClone(themeConfig.themes[0])
  theme.id = id
  theme.name = { zh: `${id} 主题`, en: `${id} theme` }
  if (customCss !== undefined) theme.customCss = customCss
  return theme
}
const showJsonEditor = async (page) => {
  const tab = page.locator('.dsh-jing-theme-editor-tab[data-theme-editor-tab="json"]')
  if (await tab.count() > 0 && (await tab.getAttribute('aria-selected')) !== 'true') await tab.click()
  await page.waitForSelector('.dsh-jing-theme-json')
}
const readCssState = (page) => page.evaluate(() => {
  const style = document.getElementById('oh-my-jing-custom-style')
  const bodyStyle = getComputedStyle(document.body)
  return {
    exists: style !== null,
    text: style?.textContent ?? '',
    probe: bodyStyle.getPropertyValue('--dsh-jing-css-probe').trim(),
    media: bodyStyle.getPropertyValue('--dsh-jing-css-media').trim(),
    palette: document.body.getAttribute('data-dsh-jing-palette'),
    prefs: JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}'),
  }
})
const waitFor = async (fn, timeout = 8000, interval = 100) => {
  const start = Date.now()
  while (Date.now() - start < timeout) { if (await fn()) return true; await new Promise((resolve) => setTimeout(resolve, interval)) }
  return false
}

const mock = await startMockLlm()
let host
let browser
try {
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, locale: 'zh-CN', colorScheme: 'light' })
  const page = await context.newPage()
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await openSettings(page)

  const css = ':scope { --dsh-jing-css-probe: rgb(7, 8, 9); }\n@media (min-width: 1px) { :scope { --dsh-jing-css-media: rgb(10, 20, 30); } }\n.dsh-jing-settings { display: none !important; }'
  await page.locator('input[data-theme-file]').setInputFiles({ name: 'css-theme.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeTheme('css-theme', css))) })
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="import"]')
  await page.locator('.dsh-jing-theme-save').click()
  await page.waitForFunction(() => document.querySelector('.dsh-jing-palette-card[data-theme-id="css-theme"]') !== null, undefined, { timeout: 10000 })
  await waitFor(async () => (await readCssState(page)).probe === 'rgb(7, 8, 9)')
  const injected = await readCssState(page)
  check('customCss is injected in a scoped, settings-excluded style after importing an external theme', injected.exists
    && injected.palette === 'css-theme'
    && injected.text.startsWith('@scope (body[data-oh-my-jing][data-dsh-jing-palette="css-theme"]) to (.dsh-jing-settings) {')
    && injected.probe === 'rgb(7, 8, 9)' && injected.media === 'rgb(10, 20, 30)'
    && await page.evaluate(() => getComputedStyle(document.querySelector('.dsh-jing-settings')).display !== 'none'), injected)

  // Switching to a built-in theme removes the custom style; switching back re-injects it.
  await page.locator('.dsh-jing-palette[data-palette="deepseek"]').click()
  await waitFor(async () => (await readCssState(page)).palette === 'deepseek')
  check('switching to a built-in theme removes customCss style', (await readCssState(page)).exists === false)
  await page.locator('.dsh-jing-palette[data-palette="css-theme"]').click()
  await waitFor(async () => (await readCssState(page)).palette === 'css-theme')
  const back = await readCssState(page)
  check('switching back re-injects the scoped customCss', back.exists && back.probe === 'rgb(7, 8, 9)')

  // Same-id update changes the injected CSS.
  await page.locator('.dsh-jing-palette-card[data-theme-id="css-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await showJsonEditor(page)
  const updated = makeTheme('css-theme', ':scope { --dsh-jing-css-probe: rgb(11, 12, 13); }')
  await page.locator('.dsh-jing-theme-json').fill(JSON.stringify(updated))
  await page.locator('.dsh-jing-theme-save').click()
  await waitFor(async () => (await readCssState(page)).probe === 'rgb(11, 12, 13)')
  check('same-id edit updates the injected customCss', (await readCssState(page)).text.includes('rgb(11, 12, 13)'))

  // Invalid customCss is rejected client-side and keeps the previous preview/theme.
  await page.locator('.dsh-jing-palette-card[data-theme-id="css-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await showJsonEditor(page)
  await page.locator('.dsh-jing-theme-json').fill(JSON.stringify(makeTheme('css-theme', '@property --x { syntax: "<color>"; initial-value: red; }')))
  await page.locator('.dsh-jing-theme-save').click()
  const invalid = await page.evaluate(() => ({ error: document.querySelector('.dsh-jing-theme-error')?.textContent ?? '', style: document.getElementById('oh-my-jing-custom-style')?.textContent ?? '' }))
  check('invalid customCss is rejected in the editor and keeps the previous style', invalid.error.includes('customCss') && invalid.style.includes('rgb(11, 12, 13)'), invalid)
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()

  // Theme off removes customCss; re-enabling restores it.
  const themeSwitch = page.locator('.dsh-jing-settings [role="switch"][aria-label="应用主题"]')
  await themeSwitch.click()
  await waitFor(async () => (await readCssState(page)).exists === false)
  check('themeEnabled=false removes customCss style', (await readCssState(page)).exists === false)
  await themeSwitch.click()
  await waitFor(async () => (await readCssState(page)).exists === true)
  check('re-enabling theme restores customCss style', (await readCssState(page)).exists === true)

  // Unsupported @scope: style is skipped, tokens/theme still apply, settings hint appears.
  const unsupportedContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: 'light' })
  await unsupportedContext.addInitScript(() => {
    try { Object.defineProperty(window, 'CSSScopeRule', { value: undefined, configurable: true }) } catch {}
  })
  const unsupportedPage = await unsupportedContext.newPage()
  unsupportedPage.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(`unsupported: ${msg.text()}`) })
  await unsupportedPage.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await unsupportedPage.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await waitFor(() => unsupportedPage.evaluate(() => document.body.getAttribute('data-dsh-jing-palette') === 'css-theme'))
  await unsupportedPage.waitForTimeout(500)
  const noScope = await readCssState(unsupportedPage)
  await openSettings(unsupportedPage)
  const hint = await unsupportedPage.evaluate(() => [...document.querySelectorAll('.dsh-jing-theme-missing')].map((el) => el.textContent).join(' '))
  check('without @scope support customCss is skipped, base theme still applies and a hint is shown', noScope.exists === false
    && noScope.palette === 'css-theme' && hint.includes('@scope'), { noScope, hint })
  await unsupportedContext.close()

  // Deleting the current theme removes the style and returns to default.
  page.once('dialog', (dialog) => { void dialog.accept() })
  await page.locator('.dsh-jing-palette-card[data-theme-id="css-theme"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '删除' }).click()
  await waitFor(async () => (await readCssState(page)).palette === 'deepseek')
  const afterDelete = await readCssState(page)
  check('deleting the selected external theme removes customCss and falls back to default', afterDelete.exists === false
    && afterDelete.palette === 'deepseek' && afterDelete.prefs.palette === 'deepseek', afterDelete)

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
