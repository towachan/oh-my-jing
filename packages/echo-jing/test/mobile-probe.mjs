/** Mobile probe: responsive suggestion bar, hidden Tab hint, touch targets, tap accept. */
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
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  host = await startHost({
    mockUrl: mock.url,
    extraPatch: [
      '- id: auxiliary-model-input-suggestion',
      '  config:',
      '    model:',
      '      provider: deepseek-official',
      '      model: echo-aux-model',
    ],
    prepare(home) {
      const dir = path.join(home, 'echo-jing')
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, 'prefs.json'), JSON.stringify({ enabled: true, triggerMode: 'manual' }))
    },
  })
  browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    locale: 'zh-CN',
    colorScheme: 'dark',
  })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('手机端测试')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
  ), undefined, { timeout: 40000 })
  await page.waitForTimeout(600)

  const trigger = page.locator('[data-echo-jing-trigger]')
  check('trigger visible on mobile', await trigger.isVisible())
  const triggerBox = await trigger.boundingBox()
  check('trigger touch target is at least 32px', triggerBox !== null && triggerBox.width >= 32 && triggerBox.height >= 32, triggerBox)
  const triggerHit = await page.evaluate(() => {
    const el = document.querySelector('[data-echo-jing-trigger]')
    if (!el) return null
    const r = el.getBoundingClientRect(); const a = getComputedStyle(el, '::after')
    const cx = r.left + r.width / 2; const cy = r.top + r.height / 2
    const top = document.elementFromPoint(cx, cy - 21); const bottom = document.elementFromPoint(cx, cy + 21)
    return { w: Math.round(r.width), h: Math.round(r.height), pseudoW: a.width, pseudoH: a.height, topHit: top === el || el.contains(top), bottomHit: bottom === el || el.contains(bottom) }
  })
  check('trigger keeps 34px visual with 44px touch hit area', triggerHit !== null && triggerHit.w === 34 && triggerHit.h === 34
    && triggerHit.pseudoW === '44px' && triggerHit.pseudoH === '44px' && triggerHit.topHit && triggerHit.bottomHit, triggerHit)
  await trigger.tap()
  await page.waitForSelector('[data-echo-jing-bar]', { timeout: 15000 })
  check('suggestion bar visible on mobile', await page.locator('[data-echo-jing-bar]').isVisible())
  check('Tab hint is hidden on mobile', await page.locator('.echo-jing-kbd').evaluate((el) => getComputedStyle(el).display === 'none'))
  const barBox = await page.locator('[data-echo-jing-bar]').boundingBox()
  const closeBox = await page.locator('.echo-jing-bar-close').boundingBox()
  const acceptBox = await page.locator('.echo-jing-bar-accept').boundingBox()
  check('suggestion bar stays inside the viewport', barBox !== null && barBox.x >= 0 && barBox.x + barBox.width <= 390.5, barBox)
  check('close button touch target is at least 36px', closeBox !== null && closeBox.width >= 36 && closeBox.height >= 36, closeBox)
  const barHits = await page.evaluate(() => {
    const box = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect(); const a = getComputedStyle(el, '::after')
      return { w: Math.round(r.width), h: Math.round(r.height), pseudoW: a.width, pseudoH: a.height }
    }
    return { close: box('.echo-jing-bar-close'), accept: box('.echo-jing-bar-accept') }
  })
  check('suggestion bar close/accept keep visuals with 44px touch hit areas',
    barHits.close !== null && barHits.accept !== null
    && barHits.close.w === 40 && barHits.close.h === 40 && barHits.close.pseudoW === '44px' && barHits.close.pseudoH === '44px'
    && barHits.accept.h === 40 && barHits.accept.pseudoH === '44px', barHits)
  check('accept touch target is at least 36px tall', acceptBox !== null && acceptBox.height >= 36, acceptBox)
  check('page has no horizontal overflow', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
  await page.screenshot({ path: path.join(SHOTS, 'mobile-probe.png') })

  const turnsBefore = await page.locator('[data-chat-flow-kind="turn-tail"]').count()
  await page.locator('.echo-jing-bar-accept').tap()
  await page.waitForFunction(() => document.querySelector('[data-echo-jing-bar]') === null, undefined, { timeout: 5000 })
  await page.waitForTimeout(150)
  const draft = await page.evaluate(() => document.querySelector('[data-composer-input]')?.textContent ?? '')
  check('tap accept fills the draft', draft.includes('继续，并确认下一步。'), draft)
  check('tap accept does not send', await page.locator('[data-chat-flow-kind="turn-tail"]').count() === turnsBefore)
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
