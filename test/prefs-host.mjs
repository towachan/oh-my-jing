/**
 * Host-backed preferences e2e: first migration, Host priority, persistence
 * and cross-browser focus refresh.
 */
import fs from 'node:fs'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { clearHostPrefs, patchHostPrefs, prefsFile, seedHostPrefs } from './prefs-helper.mjs'

const checks = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const readHost = (home) => JSON.parse(fs.readFileSync(prefsFile(home), 'utf8'))
const waitFor = async (fn, timeout = 5000, interval = 100) => {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    if (await fn()) return true
    await new Promise((resolve) => setTimeout(resolve, interval))
  }
  return false
}
const openPluginSettings = async (page) => {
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
  await page.waitForTimeout(250)
}
const openPage = async (browser, host, { initPrefs, colorScheme = 'light' } = {}) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme })
  if (initPrefs !== undefined) {
    await context.addInitScript((prefs) => {
      try { localStorage.setItem('oh-my-jing:prefs', JSON.stringify(prefs)) } catch {}
    }, initPrefs)
  }
  const page = await context.newPage()
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  return { context, page }
}

const mock = await startMockLlm()
let host
let browser
try {
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()

  // 1) Fresh browser with empty localStorage must not create a Host file.
  clearHostPrefs(host.home)
  {
    const { context } = await openPage(browser, host)
    await context.pages()[0].waitForTimeout(900)
    check('fresh browser with no local prefs does not create Host prefs', fs.existsSync(prefsFile(host.home)) === false)
    await context.close()
  }

  // 2) Legacy localStorage migrates once, normalizes historical enums, drops junk keys and preserves valid unknown IDs.
  clearHostPrefs(host.home)
  {
    const { context, page } = await openPage(browser, host, {
      initPrefs: { palette: 'external-custom-theme', fontScheme: 'external-font', caretColor: 'link', themeEnabled: false, fontProse: 'Georgia\nserif', bogus: 1 },
    })
    const migrated = await waitFor(() => fs.existsSync(prefsFile(host.home)))
    const envelope = migrated ? readHost(host.home) : null
    check('legacy localStorage migrates to Host with normalized values and unknown IDs preserved', migrated
      && envelope.revision === 1 && envelope.prefs.palette === 'external-custom-theme'
      && envelope.prefs.fontScheme === 'external-font' && envelope.prefs.caretColor === 'native'
      && envelope.prefs.themeEnabled === false && envelope.prefs.fontProse === 'Georgia serif'
      && !Object.hasOwn(envelope.prefs, 'bogus'), envelope)
    const cached = await page.evaluate(() => JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}'))
    check('migrated local cache keeps unknown palette/fontScheme IDs', cached.palette === 'external-custom-theme'
      && cached.fontScheme === 'external-font' && cached.caretColor === 'native', cached)
    await openPluginSettings(page)
    await page.locator('.dsh-jing-settings [role="switch"][aria-label="应用主题"]').click()
    await page.waitForTimeout(250)
    await page.locator('.dsh-jing-palette[data-palette="sapphire"]').click()
    await page.waitForTimeout(500)
    const reset = await waitFor(() => readHost(host.home).prefs.palette === 'sapphire', 4000, 120)
    check('explicitly choosing a built-in palette clears an unknown stored palette ID', reset
      && readHost(host.home).prefs.palette === 'sapphire', readHost(host.home).prefs)
    await context.close()
  }

  // 3) Host prefs win over a stale localStorage cache after boot.
  clearHostPrefs(host.home)
  seedHostPrefs(host.home, { palette: 'nocturne', themeEnabled: true })
  {
    const { context, page } = await openPage(browser, host, { initPrefs: { palette: 'violet', themeEnabled: true } })
    const applied = await waitFor(() => page.evaluate(() => document.body.getAttribute('data-dsh-jing-palette') === 'nocturne'))
    check('Host prefs override stale localStorage cache', applied)
    await context.close()
  }

  // 4) Host API persistence + cross-context focus readback.
  clearHostPrefs(host.home)
  seedHostPrefs(host.home, { palette: 'sapphire', themeEnabled: true })
  {
    const a = await openPage(browser, host)
    await patchHostPrefs(a.page, { palette: 'nocturne' })
    const b = await openPage(browser, host)
    const bApplied = await waitFor(() => b.page.evaluate(() => document.body.getAttribute('data-dsh-jing-palette') === 'nocturne'))
    check('another browser context loads Host prefs', bApplied)
    await patchHostPrefs(a.page, { palette: 'violet' })
    await new Promise((resolve) => setTimeout(resolve, 1700))
    await b.page.evaluate(() => window.dispatchEvent(new Event('focus')))
    const synced = await waitFor(() => b.page.evaluate(() => document.body.getAttribute('data-dsh-jing-palette') === 'violet'), 6000, 150)
    check('focus readback syncs a remote Host change into an already-open context', synced)
    check('Host file keeps the latest revision', readHost(host.home).revision >= 3)
    await a.context.close()
    await b.context.close()
  }

  // 5) Offline write keeps local cache/pending, then syncs after recovery via focus readback.
  clearHostPrefs(host.home)
  seedHostPrefs(host.home, { palette: 'sapphire', themeEnabled: true })
  {
    const { context, page } = await openPage(browser, host)
    await openPluginSettings(page)
    let failWrites = true
    await page.route('**/oh-my-jing/prefs', async (route) => {
      if (failWrites && route.request().method() !== 'GET') return route.abort()
      return route.continue()
    })
    await page.locator('.dsh-jing-palette[data-palette="violet"]').click()
    await page.waitForTimeout(500)
    const local = await page.evaluate(() => ({
      prefs: JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}'),
      pending: localStorage.getItem('oh-my-jing:prefs:pending'),
    }))
    check('failed Host write keeps local prefs and pending patch', local.prefs.palette === 'violet'
      && local.pending !== null && JSON.parse(local.pending).palette === 'violet'
      && readHost(host.home).prefs.palette === 'sapphire', { local, host: readHost(host.home).prefs })
    failWrites = false
    await page.unroute('**/oh-my-jing/prefs')
    await new Promise((resolve) => setTimeout(resolve, 1700))
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    const synced = await waitFor(() => readHost(host.home).prefs.palette === 'violet', 6000, 150)
    const pendingAfter = await page.evaluate(() => localStorage.getItem('oh-my-jing:prefs:pending'))
    check('focus readback flushes pending local prefs after Host recovery', synced && pendingAfter === null, { synced, pendingAfter, host: readHost(host.home).prefs })
    await context.close()
  }

  // 6) themeEnabled=false persists through Host and local cache across reload.
  clearHostPrefs(host.home)
  {
    const { context, page } = await openPage(browser, host)
    await patchHostPrefs(page, { themeEnabled: false })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(700)
    const off = await page.evaluate(() => ({ themeAttr: document.body.hasAttribute('data-oh-my-jing'), prefs: JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}') }))
    check('themeEnabled=false persists across reload through Host', off.themeAttr === false && off.prefs.themeEnabled === false
      && readHost(host.home).prefs.themeEnabled === false, off)
    await context.close()
  }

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
