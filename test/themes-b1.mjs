/**
 * Theme B1 e2e: Host external theme JSON import/export/copy/edit/delete,
 * runtime application, cache, unknown palette fallback and mobile fit.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs } from './prefs-helper.mjs'
import themeConfig from '../theme.config.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const makeTheme = (id, overrides = {}) => {
  const theme = structuredClone(themeConfig.themes[0])
  theme.id = id
  theme.name = { zh: `${id} 主题`, en: `${id} theme` }
  return { ...theme, ...overrides }
}
const waitFor = async (fn, timeout = 8000, interval = 100) => {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    if (await fn()) return true
    await new Promise((resolve) => setTimeout(resolve, interval))
  }
  return false
}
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
  const nav = page.locator('nav button', { hasText: 'Oh My Jing' }).first()
  await nav.waitFor({ timeout: 10000 })
  await nav.click()
  await page.waitForSelector('.dsh-jing-settings', { timeout: 10000 })
  await page.waitForTimeout(250)
}
const showJsonEditor = async (page) => {
  const tab = page.locator('.dsh-jing-theme-editor-tab[data-theme-editor-tab="json"]')
  if (await tab.count() > 0 && (await tab.getAttribute('aria-selected')) !== 'true') await tab.click()
  await page.waitForSelector('.dsh-jing-theme-json')
}
const readThemeUi = (page) => page.evaluate(() => {
  const root = document.querySelector('.dsh-jing-settings')
  const tree = root?.querySelector('.dsh-jing-theme-editor')
  return {
    bodyPalette: document.body.getAttribute('data-dsh-jing-palette'),
    bodyRev: document.body.getAttribute('data-dsh-jing-theme-rev'),
    paletteStyle: document.getElementById('oh-my-jing-palette-style')?.textContent ?? '',
    cards: [...document.querySelectorAll('.dsh-jing-palette-card')].map((el) => el.getAttribute('data-theme-id')),
    active: document.querySelector('.dsh-jing-palette[data-active]')?.getAttribute('data-palette') ?? null,
    customBadge: document.querySelector('.dsh-jing-palette-card[data-theme-id="ocean"] .dsh-jing-palette-badge')?.textContent ?? null,
    missing: root?.querySelector('.dsh-jing-theme-missing')?.textContent ?? null,
    error: tree ? root?.querySelector('.dsh-jing-theme-error')?.textContent ?? '' : root?.querySelector('.dsh-jing-theme-error')?.textContent ?? '',
    notice: root?.querySelector('.dsh-jing-theme-notice')?.textContent ?? '',
    cache: localStorage.getItem('oh-my-jing:theme-cache'),
    prefs: JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}'),
    docW: document.documentElement.scrollWidth,
    vw: innerWidth,
    settingsW: root?.scrollWidth ?? null,
    settingsC: root?.clientWidth ?? null,
  }
})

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

  const initial = await readThemeUi(page)
  check('B1 settings starts with only the three built-in themes and theme tools', initial.cards.join(',') === 'sapphire,violet,nocturne'
    && (await page.locator('.dsh-jing-theme-tools .dsh-jing-theme-button').count()) === 3, initial)

  // Import a valid custom theme through the real file input + editor.
  const ocean = makeTheme('ocean', {
    styles: { ...makeTheme('ocean').styles, light: { ...makeTheme('ocean').styles.light, '--dsh-jing-probe': 'rgb(1, 2, 3)' } },
    design: { shape: { panelRadius: 21 } },
  })
  await page.locator('input[data-theme-file]').setInputFiles({ name: 'ocean.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(ocean)) })
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="import"]')
  await page.locator('.dsh-jing-theme-save').click()
  await page.waitForFunction(() => document.querySelector('.dsh-jing-palette-card[data-theme-id="ocean"]') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(500)
  const imported = await readThemeUi(page)
  const hostFile = path.join(host.home, 'oh-my-jing', 'themes', 'ocean.json')
  check('import saves a Host envelope, adds the custom card, applies theme tokens/design and caches it', fs.existsSync(hostFile)
    && imported.bodyPalette === 'ocean' && imported.active === 'ocean'
    && imported.customBadge === '自定义' && imported.paletteStyle.includes('--dsh-jing-probe: rgb(1, 2, 3);')
    && imported.paletteStyle.includes('--dsh-design-panel-radius: 21px;')
    && imported.cache !== null && JSON.parse(imported.cache).theme.id === 'ocean'
    && JSON.parse(fs.readFileSync(hostFile, 'utf8')).theme.id === 'ocean', imported)

  // Dark mode: changing only the top-level secondary seed must update brand
  // tokens, which drive the running row and the brand caret colour.
  {
    const darkContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: 'dark' })
    const darkPage = await darkContext.newPage()
    darkPage.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(`dark: ${msg.text()}`) })
    await darkPage.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await darkPage.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await waitFor(() => darkPage.evaluate(() => document.body.getAttribute('data-dsh-jing-palette') === 'ocean'), 8000, 150)
    const before = await darkPage.evaluate(() => getComputedStyle(document.body).getPropertyValue('--dsw-alias-button-primary-fill').trim())
    const green = { ...ocean, secondary: '#2E7D32' }
    await page.evaluate(async (theme) => {
      const response = await fetch(new URL('oh-my-jing/themes/ocean', document.baseURI), {
        method: 'PUT', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(theme),
      })
      if (!response.ok) throw new Error(`PUT theme failed: ${response.status}`)
    }, green)
    await darkPage.reload({ waitUntil: 'domcontentloaded' })
    await darkPage.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await waitFor(() => darkPage.evaluate(() => document.body.getAttribute('data-dsh-jing-palette') === 'ocean'), 8000, 150)
    const after = await darkPage.evaluate(() => getComputedStyle(document.body).getPropertyValue('--dsw-alias-button-primary-fill').trim())
    check('dark-mode brand token follows the secondary seed of an external theme', before !== '' && after !== '' && before !== after, { before, after })
    await darkContext.close()
  }

  // Export the selected external theme.
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.dsh-jing-theme-tools .dsh-jing-theme-button', { hasText: '导出当前主题' }).click(),
  ])
  const exported = JSON.parse(fs.readFileSync(await download.path(), 'utf8'))
  check('export downloads the bare theme JSON object', exported.id === 'ocean' && exported.name.zh === 'ocean 主题' && exported.customCss === undefined, exported.id)

  // Copy as custom and save as a new id.
  await page.locator('.dsh-jing-theme-tools .dsh-jing-theme-button', { hasText: '复制为自定义' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="copy"]')
  await showJsonEditor(page)
  const copyText = await page.locator('.dsh-jing-theme-json').inputValue()
  check('copy pre-fills a fresh id based on the selected theme', JSON.parse(copyText).id === 'ocean-copy', JSON.parse(copyText).id)
  await page.locator('.dsh-jing-theme-save').click()
  await page.waitForFunction(() => document.querySelector('.dsh-jing-palette-card[data-theme-id="ocean-copy"]') !== null, undefined, { timeout: 10000 })
  await waitFor(async () => (await readThemeUi(page)).bodyPalette === 'ocean-copy')
  const copied = await readThemeUi(page)
  check('copy creates a second external theme and selects it', copied.cards.includes('ocean-copy') && copied.bodyPalette === 'ocean-copy'
    && fs.existsSync(path.join(host.home, 'oh-my-jing', 'themes', 'ocean-copy.json')), copied.cards)

  // A second browser context loads the Host-selected external theme and picks up later changes on focus.
  const contextB = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: 'light' })
  const pageB = await contextB.newPage()
  pageB.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(`B: ${msg.text()}`) })
  pageB.on('pageerror', (error) => consoleErrors.push(`B pageerror: ${error.message}`))
  await pageB.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await pageB.waitForSelector('[data-composer-input]', { timeout: 60000 })
  const bLoaded = await waitFor(() => pageB.evaluate(() => document.body.getAttribute('data-dsh-jing-palette') === 'ocean-copy'), 8000, 150)
  check('a second browser context loads the selected external theme from Host', bLoaded)
  await page.locator('.dsh-jing-palette[data-palette="ocean"]').click()
  await waitFor(async () => (await readThemeUi(page)).bodyPalette === 'ocean')
  await new Promise((resolve) => setTimeout(resolve, 1700))
  await pageB.evaluate(() => window.dispatchEvent(new Event('focus')))
  const bSynced = await waitFor(() => pageB.evaluate(() => document.body.getAttribute('data-dsh-jing-palette') === 'ocean'), 8000, 150)
  check('focus readback refreshes both prefs and the external theme registry in another context', bSynced)
  await contextB.close()

  // Edit the same id: colors/design change must re-apply even though palette id is unchanged.
  await page.locator('.dsh-jing-palette[data-palette="ocean"]').click()
  await waitFor(async () => (await readThemeUi(page)).bodyPalette === 'ocean')
  const revBefore = (await readThemeUi(page)).bodyRev
  const card = page.locator('.dsh-jing-palette-card[data-theme-id="ocean"]')
  await card.locator('.dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '编辑主题' }).click()
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="edit"]')
  await showJsonEditor(page)
  const edited = makeTheme('ocean', {
    styles: { ...ocean.styles, light: { ...ocean.styles.light, '--dsh-jing-probe': 'rgb(9, 9, 9)' } },
    design: { shape: { panelRadius: 23 } },
  })
  await page.locator('.dsh-jing-theme-json').fill(JSON.stringify(edited))
  await page.locator('.dsh-jing-theme-save').click()
  await waitFor(async () => (await readThemeUi(page)).paletteStyle.includes('--dsh-jing-probe: rgb(9, 9, 9);'))
  const afterEdit = await readThemeUi(page)
  check('same-id edit re-applies palette CSS and bumps the theme revision', afterEdit.paletteStyle.includes('--dsh-design-panel-radius: 23px;')
    && afterEdit.bodyRev !== revBefore, { revBefore, afterRev: afterEdit.bodyRev })

  // Invalid customCss is rejected in B1 with a localized error and no card.
  await page.locator('.dsh-jing-theme-tools .dsh-jing-theme-button', { hasText: '导入 JSON' }).click()
  await page.locator('input[data-theme-file]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...makeTheme('bad-css'), customCss: '@import url("https://evil.example/x.css");' })) })
  await page.waitForSelector('.dsh-jing-theme-editor[data-theme-editor="import"]')
  await page.locator('.dsh-jing-theme-save').click()
  await page.waitForSelector('.dsh-jing-theme-error')
  const bad = await readThemeUi(page)
  check('invalid customCss is rejected with a clear localized message', bad.cards.includes('bad-css') === false
    && bad.error.includes('customCss'), bad.error)
  await page.locator('.dsh-jing-theme-editor .dsh-jing-theme-button', { hasText: '取消' }).click()

  // Delete the selected external theme: falls back to the default and clears cache.
  await page.locator('.dsh-jing-palette[data-palette="ocean"]').click()
  await waitFor(async () => (await readThemeUi(page)).bodyPalette === 'ocean')
  page.once('dialog', (dialog) => { void dialog.accept() })
  await page.locator('.dsh-jing-palette-card[data-theme-id="ocean"] .dsh-jing-palette-actions .dsh-jing-theme-button', { hasText: '删除' }).click()
  await waitFor(async () => !(await readThemeUi(page)).cards.includes('ocean'))
  const deleted = await readThemeUi(page)
  check('deleting the selected external theme falls back to the default and clears its file/cache', deleted.bodyPalette === 'sapphire'
    && deleted.prefs.palette === 'sapphire' && !fs.existsSync(hostFile)
    && deleted.cache === null, deleted)

  // A valid but missing palette id is preserved on startup and only reset by explicit user action.
  await patchHostPrefs(page, { palette: 'missing-theme' })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await openSettings(page)
  const missing = await readThemeUi(page)
  check('unknown external palette stays selected, falls back visually and shows a hint', missing.bodyPalette === 'sapphire'
    && missing.prefs.palette === 'missing-theme' && missing.missing !== null && missing.missing.includes('missing-theme'), missing)
  await page.locator('.dsh-jing-theme-missing .dsh-jing-theme-button').click()
  await waitFor(async () => (await readThemeUi(page)).prefs.palette === 'sapphire')
  check('the hint action writes the default theme explicitly', (await readThemeUi(page)).prefs.palette === 'sapphire')

  // Mobile layout with external cards/tools/editor stays inside the viewport.
  await page.locator('.dsh-jing-theme-tools .dsh-jing-theme-button', { hasText: '复制为自定义' }).click()
  await page.locator('.dsh-jing-theme-save').click()
  await waitFor(async () => (await readThemeUi(page)).cards.includes('sapphire-copy'))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(350)
  const mobile = await readThemeUi(page)
  check('settings with custom theme cards/tools/editor fits a 390px viewport', mobile.docW <= mobile.vw && mobile.settingsW <= mobile.settingsC + 1
    && mobile.cards.includes('sapphire-copy'), mobile)
  await page.screenshot({ path: path.join(SHOTS, 'themes-b1-mobile-settings.png') })

  // Reload keeps the selected copy from Host and cache.
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  const reloaded = await page.evaluate(() => ({ bodyPalette: document.body.getAttribute('data-dsh-jing-palette'), cache: localStorage.getItem('oh-my-jing:theme-cache') }))
  check('selected custom theme persists across reload through Host/cache', reloaded.bodyPalette === 'sapphire-copy' && reloaded.cache !== null
    && JSON.parse(reloaded.cache).theme.id === 'sapphire-copy', reloaded)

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
