/**
 * Lightbox zoom e2e: opens the host ImageLightbox from a markdown image and
 * verifies the theme's external zoom/pan enhancement (wheel, double-click,
 * drag bounds, single-click close, Esc reset/close, safe-area on phone).
 */
import fs from 'node:fs'
import path from 'node:path'
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { artifactDir } from './artifacts.mjs'

const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(detail === undefined ? {} : { detail }) }); if (!ok) console.error(`FAIL ${name}: ${JSON.stringify(detail)}`) }
const mock = await startMockLlm()
let host
let browser
const scenario = async () => {
  await fetch(mock.url + '/__scenario', { method: 'POST', body: JSON.stringify({ scenario: { text: [`![示例图](${mock.url}/__test-image.svg)\n`], pieceDelayMs: 5 } }) })
}
const openImage = async (page) => {
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('灯箱缩放测试')
  const primary = page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
  if (await primary.count() > 0) await primary.first().click()
  else await page.locator('[data-composer-card] button[class*="_primary"]').first().click()
  await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 30000 })
  await page.waitForSelector('button[class*="_imageButton"]', { timeout: 15000 })
  await page.locator('button[class*="_imageButton"]').first().click()
  await page.waitForSelector('body > div[role="dialog"][aria-modal="true"]', { timeout: 10000 })
  await page.waitForTimeout(350)
}
const readLightbox = (page) => page.evaluate(() => {
  const dialog = document.querySelector('body > div[role="dialog"][aria-modal="true"]')
  if (!dialog) return null
  const stage = dialog.querySelector(':scope > div')
  const img = stage?.querySelector(':scope > img')
  if (!stage || !img) return null
  const cs = getComputedStyle(img)
  return {
    marked: dialog.hasAttribute('data-dsh-jing-lightbox'),
    zoomed: dialog.hasAttribute('data-dsh-jing-lightbox-zoomed'),
    transform: img.style.transform,
    transformCss: cs.transform,
    img: img.getBoundingClientRect().toJSON(),
    stage: stage.getBoundingClientRect().toJSON(),
    stagePad: getComputedStyle(stage).padding,
    touchAction: cs.touchAction,
  }
})
try {
  host = await startHost({ mockUrl: mock.url })
  browser = await launchBrowser()

  // Desktop: wheel zoom, double-click zoom, drag bounds, Esc reset, single-click close.
  {
    await scenario()
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(600)
    await openImage(page)
    const opened = await readLightbox(page)
    check('desktop: host lightbox is enhanced without changing its structure', opened !== null && opened.marked && !opened.zoomed
      && opened.touchAction === 'none' && opened.transform === '', opened)
    const box = await page.locator('body > div[role="dialog"][aria-modal="true"] img').boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.wheel(0, -300)
    await page.waitForTimeout(200)
    const wheeled = await readLightbox(page)
    const wheelScale = wheeled ? Number((/scale\(([\d.]+)\)/.exec(wheeled.transform) ?? [0, '1'])[1]) : 1
    check('desktop: wheel zooms within 1x-4x', wheeled !== null && wheeled.zoomed && wheelScale > 1 && wheelScale <= 4, { wheeled, wheelScale })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
    const afterEsc = await readLightbox(page)
    check('desktop: Escape resets zoom before closing the lightbox', afterEsc !== null && !afterEsc.zoomed && afterEsc.transform === '', afterEsc)
    await page.locator('body > div[role="dialog"][aria-modal="true"] img').dblclick()
    await page.waitForTimeout(350)
    const dbl = await readLightbox(page)
    check('desktop: double click zooms to 2.5x', dbl !== null && dbl.zoomed && /scale\(2\.5\)/.test(dbl.transform), dbl)
    // Drag far right/left; the image edge must stop at the stage edge.
    const imgBox = await page.locator('body > div[role="dialog"][aria-modal="true"] img').boundingBox()
    const cx = imgBox.x + imgBox.width / 2
    const cy = imgBox.y + imgBox.height / 2
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    await page.mouse.move(cx + 2000, cy + 2000)
    await page.mouse.up()
    await page.waitForTimeout(120)
    const dragged = await readLightbox(page)
    check('desktop: pan is clamped to the stage bounds',
      dragged !== null && dragged.img.left >= dragged.stage.left + 1 && dragged.img.top >= dragged.stage.top + 1, dragged)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(100)
    const resetAfterDrag = await readLightbox(page)
    check('desktop: Escape resets zoom after panning without closing', resetAfterDrag !== null && !resetAfterDrag.zoomed, resetAfterDrag)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
    const closedByEsc = await readLightbox(page)
    check('desktop: a further Escape closes the lightbox', closedByEsc === null, closedByEsc)
    await page.locator('button[class*="_imageButton"]').first().click()
    await page.waitForSelector('body > div[role="dialog"][aria-modal="true"]', { timeout: 10000 })
    await page.waitForTimeout(250)
    await page.locator('body > div[role="dialog"][aria-modal="true"] img').click()
    await page.waitForTimeout(120)
    const stillOpen = await readLightbox(page)
    await page.waitForTimeout(320)
    const closed = await readLightbox(page)
    check('desktop: single click closes after the double-tap window', stillOpen !== null && closed === null, { stillOpen, closed })
    await page.screenshot({ path: path.join(SHOTS, 'lightbox-desktop.png') })
    await context.close()
  }

  // Phone: double tap zoom, single tap close and safe-area padding.
  {
    await scenario()
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN', colorScheme: 'dark' })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(600)
    await openImage(page)
    const phone = await readLightbox(page)
    check('phone: lightbox stage uses safe-area padding on phones', phone !== null && /^12px/.test(phone.stagePad)
      && phone.stage.left >= 0 && phone.img.left >= phone.stage.left - 1 && phone.img.right <= phone.stage.right + 1, phone)
    const box = await page.locator('body > div[role="dialog"][aria-modal="true"] img').boundingBox()
    const cx = box.x + box.width / 2
    const cy = box.y + box.height / 2
    await page.touchscreen.tap(cx, cy)
    await page.waitForTimeout(120)
    await page.touchscreen.tap(cx, cy)
    await page.waitForTimeout(350)
    const tapped = await readLightbox(page)
    check('phone: double tap zooms to 2.5x', tapped !== null && tapped.zoomed && /scale\(2\.5\)/.test(tapped.transform), tapped)
    await page.touchscreen.tap(cx, cy)
    await page.waitForTimeout(450)
    const closed = await readLightbox(page)
    check('phone: single tap closes the lightbox', closed === null, closed)
    // Reopen and simulate a 5px finger jitter: below the 8px drag threshold it
    // must still count as a tap and close.
    await page.locator('button[class*="_imageButton"]').first().click()
    await page.waitForSelector('body > div[role="dialog"][aria-modal="true"]', { timeout: 10000 })
    await page.waitForTimeout(250)
    await page.evaluate(() => {
      const dialog = document.querySelector('body > div[role="dialog"][aria-modal="true"]')
      const img = dialog.querySelector('img')
      const r = img.getBoundingClientRect()
      const x = r.left + r.width / 2
      const y = r.top + r.height / 2
      const fire = (type, px, py) => img.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 11, pointerType: 'touch', clientX: px, clientY: py }))
      fire('pointerdown', x, y)
      fire('pointermove', x + 4, y + 3)
      fire('pointerup', x + 4, y + 3)
    })
    await page.waitForTimeout(450)
    const jitterClosed = await readLightbox(page)
    check('phone: a 5px finger jitter still counts as a tap and closes', jitterClosed === null, jitterClosed)
    await page.screenshot({ path: path.join(SHOTS, 'lightbox-phone.png') })
    await context.close()
  }
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
