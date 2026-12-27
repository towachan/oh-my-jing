/**
 * Mirror running-row wait badge placement e2e:
 * the 「暂未响应」 badge sits right after the visible running text instead of
 * being pushed to the far right edge of the status row.
 */
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const mock = await startMockLlm()
let host
let browser
try {
  await fetch(`${mock.url}/__scenario`, {
    method: 'POST',
    body: JSON.stringify({ scenario: { holdMs: 16000, text: ['迟到的回答。'], pieceDelayMs: 20 } }),
  })
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1360, height: 920 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(400)
  await page.locator('[data-composer-input]').click()
  await page.keyboard.type('等待徽标位置')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 20000 })
  await page.waitForFunction(() => {
    const badge = document.querySelector('[data-dsh-jing-composer-badge]')
    return badge !== null && badge.style.display !== 'none' && badge.textContent.trim() !== ''
  }, undefined, { timeout: 20000 })
  await page.waitForTimeout(300)

  const measure = () => page.evaluate(() => {
    const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x * 10) / 10, right: Math.round(r.right * 10) / 10, w: Math.round(r.width * 10) / 10 } }
    const status = document.querySelector('[data-dsh-jing-composer-status]')
    const text = status?.querySelector('.dsh-jing-composer-status-text')
    const badge = status?.querySelector('[data-dsh-jing-composer-badge]')
    let textRight = null
    if (text) {
      const range = document.createRange()
      range.selectNodeContents(text)
      const rects = [...range.getClientRects()].filter((r) => r.width > 0 || r.height > 0)
      textRight = rects.length > 0 ? Math.round(Math.max(...rects.map((r) => r.right)) * 10) / 10 : null
    }
    return {
      status: R(status),
      text: R(text),
      badge: R(badge),
      badgeText: badge?.textContent ?? null,
      textRight,
      gap: textRight !== null && badge ? Math.round((badge.getBoundingClientRect().left - textRight) * 10) / 10 : null,
      trailing: status && badge ? Math.round((status.getBoundingClientRect().right - badge.getBoundingClientRect().right) * 10) / 10 : null,
      style: badge ? { display: getComputedStyle(badge).display, marginLeft: getComputedStyle(badge).marginLeft } : null,
    }
  })

  for (const spec of [{ label: 'desktop', width: 1360, height: 920 }, { label: 'phone', width: 390, height: 844 }]) {
    await page.setViewportSize({ width: spec.width, height: spec.height })
    await page.waitForTimeout(450)
    const m = await measure()
    check(`${spec.label}: wait badge sits right after the visible running text`, m.badgeText === '暂未响应'
      && m.gap !== null && m.gap >= 0 && m.gap <= 16
      && m.trailing !== null && m.trailing > 20, m)
  }
  await context.close()
} catch (error) {
  console.error('ERROR', error.message)
  checks.push({ name: 'run', ok: false, detail: error.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter((item) => !item.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
