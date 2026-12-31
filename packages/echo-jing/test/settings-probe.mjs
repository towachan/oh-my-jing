/** Settings probe: default off -> enable via the Echo Jing settings section -> trigger appears. */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { artifactDir } from './artifacts.mjs'

const SHOTS = artifactDir
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => {
  checks.push({ name, ok: Boolean(ok), ...(detail === undefined ? {} : { detail }) })
  if (!ok) console.error(`FAIL ${name}: ${JSON.stringify(detail)}`)
}
let mock
let host
let browser
const openSettings = async (page) => {
  if (await page.locator('.echo-jing-settings').count() > 0) return
  if (await page.locator('nav button', { hasText: 'Echo Jing' }).count() === 0) {
    if (await page.locator('button[aria-label="设置"]').count() > 0) {
      await page.locator('button[aria-label="设置"]').first().click()
    } else {
      await page.locator('button[aria-label="账号菜单"]').click()
      await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    }
  }
  const nav = page.locator('nav button', { hasText: 'Echo Jing' }).first()
  await nav.waitFor({ timeout: 10000 })
  await nav.click()
  await page.waitForSelector('.echo-jing-settings', { timeout: 10000 })
  await page.waitForTimeout(200)
}
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)
  check('default off hides the trigger', await page.locator('[data-echo-jing-trigger]').count() === 0)
  check('default prefs file absent or disabled', !fs.existsSync(path.join(host.home, 'echo-jing', 'prefs.json')))

  await openSettings(page)
  check('settings section opens', await page.locator('.echo-jing-settings').count() === 1)
  const switchButton = page.locator('.echo-jing-settings [role="switch"][aria-label="启用输入建议"]')
  check('enable switch present', await switchButton.count() === 1)
  const numberHints = await page.evaluate(() => [...document.querySelectorAll('.echo-jing-settings input[type="number"]')]
    .map((el) => ({ aria: el.getAttribute('aria-label'), mode: el.getAttribute('inputmode'), hint: el.getAttribute('enterkeyhint') })))
  check('number inputs request numeric/decimal keyboard and done key',
    numberHints.length >= 7 && numberHints.every((item) => item.hint === 'done')
    && numberHints.filter((item) => item.mode === 'decimal').length === 1
    && numberHints.filter((item) => item.mode === 'numeric').length >= 6, numberHints)
  check('enable switch starts off', await switchButton.getAttribute('aria-checked') === 'false')
  const switchGeometry = async () => page.evaluate(() => {
    const btn = document.querySelector('.echo-jing-settings [role="switch"][aria-label="启用输入建议"]')
    const thumb = btn?.querySelector('span')
    if (!btn || !thumb) return null
    const b = btn.getBoundingClientRect()
    const t = thumb.getBoundingClientRect()
    return {
      width: +b.width.toFixed(1), height: +b.height.toFixed(1),
      inside: t.left >= b.left - 0.5 && t.right <= b.right + 0.5 && t.top >= b.top - 0.5 && t.bottom <= b.bottom + 0.5,
      offsetLeft: +(t.left - b.left).toFixed(1), offsetRight: +(b.right - t.right).toFixed(1),
    }
  })
  const offGeo = await switchGeometry()
  check('enable switch keeps its 38x22 pill and the thumb stays inside while off',
    offGeo !== null && Math.abs(offGeo.width - 38) < 0.6 && Math.abs(offGeo.height - 22) < 0.6 && offGeo.inside, offGeo)
  await switchButton.click()
  await page.waitForTimeout(250)
  const onGeo = await switchGeometry()
  check('enable switch thumb stays inside and mirrors the off-state inset while on',
    onGeo !== null && Math.abs(onGeo.width - 38) < 0.6 && onGeo.inside
    && Math.abs(onGeo.offsetLeft - offGeo.offsetRight) < 1.5
    && Math.abs(onGeo.offsetRight - offGeo.offsetLeft) < 1.5, { offGeo, onGeo })
  await page.locator('.echo-jing-save').click()
  await page.waitForFunction(() => document.querySelector('.echo-jing-status')?.textContent === '已保存', undefined, { timeout: 5000 })
  check('save reports success', true)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(250)
  const narrowGeo = await switchGeometry()
  check('enable switch is not squeezed at 390px width',
    narrowGeo !== null && Math.abs(narrowGeo.width - 38) < 0.6 && narrowGeo.inside, narrowGeo)
  await page.setViewportSize({ width: 1280, height: 860 })
  await page.waitForTimeout(150)
  const saved = JSON.parse(fs.readFileSync(path.join(host.home, 'echo-jing', 'prefs.json'), 'utf8'))
  check('prefs persisted enabled', saved.enabled === true, saved)
  const triggerSelect = page.locator('.echo-jing-settings label.echo-jing-field', { hasText: '触发方式' }).locator('select')
  check('trigger mode select present and defaults to manual', await triggerSelect.count() === 1 && await triggerSelect.inputValue() === 'manual')
  check('auto cost note present', (await page.locator('.echo-jing-settings').innerText()).includes('自动模式'))
  await triggerSelect.selectOption('auto')
  await page.locator('.echo-jing-settings label.echo-jing-field', { hasText: '自动采样率' }).locator('input').fill('0.5')
  await page.locator('.echo-jing-settings label.echo-jing-field', { hasText: '自动冷却' }).locator('input').fill('12000')
  await page.locator('.echo-jing-save').click()
  const prefsFile = path.join(host.home, 'echo-jing', 'prefs.json')
  for (let i = 0; i < 100; i += 1) {
    const current = JSON.parse(fs.readFileSync(prefsFile, 'utf8'))
    if (current.triggerMode === 'auto' && current.sampleRate === 0.5 && current.cooldownMs === 12000) break
    await page.waitForTimeout(30)
  }
  const autoSaved = JSON.parse(fs.readFileSync(prefsFile, 'utf8'))
  check('new prefs fields persist', autoSaved.triggerMode === 'auto' && autoSaved.sampleRate === 0.5 && autoSaved.cooldownMs === 12000, autoSaved)
  const rateInput = page.locator('.echo-jing-settings label.echo-jing-field', { hasText: '自动采样率' }).locator('input')
  const cooldownInput = page.locator('.echo-jing-settings label.echo-jing-field', { hasText: '自动冷却' }).locator('input')
  await rateInput.fill('')
  await page.locator('.echo-jing-save').click()
  await page.waitForFunction(() => document.querySelector('.echo-jing-status')?.textContent === '数值不合法，请检查范围', undefined, { timeout: 5000 })
  check('empty sample rate is rejected as invalid', true)
  check('empty sample rate does not overwrite prefs', JSON.parse(fs.readFileSync(prefsFile, 'utf8')).sampleRate === 0.5)
  await rateInput.fill('0.5')
  await cooldownInput.fill('')
  await page.locator('.echo-jing-save').click()
  await page.waitForFunction(() => document.querySelector('.echo-jing-status')?.textContent === '数值不合法，请检查范围', undefined, { timeout: 5000 })
  check('empty cooldown is rejected as invalid', true)
  check('empty cooldown does not overwrite prefs', JSON.parse(fs.readFileSync(prefsFile, 'utf8')).cooldownMs === 12000)
  await page.screenshot({ path: path.join(SHOTS, 'settings-probe.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  await page.waitForSelector('[data-echo-jing-trigger]', { timeout: 5000 })
  check('trigger appears after enabling', await page.locator('[data-echo-jing-trigger]').count() === 1)
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  console.error('host output tail:\n', typeof host?.output === 'function' ? host.output().split('\n').slice(-30).join('\n') : '')
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  if (mock) await mock.stop()
}
