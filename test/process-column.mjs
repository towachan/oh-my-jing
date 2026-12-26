/**
 * Process-row column layout e2e: enables the pref, opens a running multi-tool
 * turn so the process group is expanded, checks the framed single-column card
 * and its separators, then live-switches back to flat without a reload.
 */
import { chromium } from './node_modules/playwright/index.mjs'
import { artifactDir } from './artifacts.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const E2E = path.join(HERE, '..', '.dsh', 'tmp', 'e2e')
const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }) }
const storePrefs = async (page, patch) => {
  await patchHostPrefs(page, patch)
  await page.waitForTimeout(320)
}

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('multi-tool-slow')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await replaceHostPrefs(page, { processRows: 'column' })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('过程行单列布局测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-step-process-body]:not([hidden])', { timeout: 20000 })
  await page.waitForTimeout(600)

  const read = () => page.evaluate(() => {
    const body = document.querySelector('[data-step-process-body]:not([hidden])')
    const content = body?.querySelector('[data-step-process-content]')
    const rows = content ? [...content.children].filter((el) => el.matches('[data-chat-flow-kind]')) : []
    const visibleRows = rows.filter((el) => !el.hasAttribute('data-turn-process-hidden') && el.getBoundingClientRect().height > 0)
    const disclosure = content?.querySelector('[data-disclosure-row]')
    const cs = body ? getComputedStyle(body) : null
    const first = visibleRows[0] ?? null
    const second = visibleRows[1] ?? null
    const rowCs = first ? getComputedStyle(first) : null
    const secondCs = second ? getComputedStyle(second) : null
    const dcs = disclosure ? getComputedStyle(disclosure) : null
    return {
      attr: document.body.hasAttribute('data-dsh-jing-process-column'),
      border: cs?.borderTopWidth ?? null,
      borderStyle: cs?.borderTopStyle ?? null,
      radius: cs?.borderTopLeftRadius ?? null,
      rowCount: visibleRows.length,
      rowPadding: rowCs?.paddingLeft ?? null,
      rowMarginTop: rowCs?.marginTop ?? null,
      secondBorder: secondCs?.borderTopWidth ?? null,
      secondBorderStyle: secondCs?.borderTopStyle ?? null,
      disclosureMinHeight: dcs?.minHeight ?? null,
      disclosurePadTop: dcs?.paddingTop ?? null,
    }
  })

  const column = await read()
  check('body column attr on', column.attr === true, column)
  check('process card framed with 8px radius', column.border === '1px' && column.borderStyle === 'solid' && column.radius === '8px', column)
  check('process rows stacked with separators', column.rowCount >= 2 && column.rowPadding === '12px'
    && column.rowMarginTop === '0px' && column.secondBorder !== '0px' && column.secondBorderStyle === 'solid', column)
  check('disclosure rows keep 36px rhythm', column.disclosureMinHeight === '36px' && column.disclosurePadTop === '6px', column)
  await page.screenshot({ path: path.join(SHOTS, 'process-column.png') })

  await storePrefs(page, { processRows: 'flat' })
  const flat = await read()
  check('hot switch back to flat removes card styling', flat.attr === false
    && flat.border === '0px' && flat.rowPadding === '0px' && flat.secondBorder === '0px', flat)
  await storePrefs(page, { processRows: 'column' })
  const back = await read()
  check('hot switch to column restores card styling', back.attr === true && back.border === '1px' && back.radius === '8px', back)

  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'zh-CN', colorScheme: 'dark' })
  const mobilePage = await mobileContext.newPage()
  mobilePage.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await mobilePage.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await mobilePage.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await mobilePage.waitForTimeout(500)
  mock.setScenario('multi-tool-slow')
  await mobilePage.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await mobilePage.keyboard.type('手机端单列过程行高')
  const mobilePrimary = mobilePage.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
  if (await mobilePrimary.count() > 0) await mobilePrimary.first().click()
  else await mobilePage.locator('[data-composer-card] button[class*="_primary"]').first().click()
  await mobilePage.waitForSelector('[data-step-process-body]:not([hidden])', { timeout: 20000 })
  await mobilePage.waitForTimeout(900)
  const mobile = await mobilePage.evaluate(() => {
    const body = document.querySelector('[data-step-process-body]:not([hidden])')
    const content = body?.querySelector('[data-step-process-content]')
    const rows = content ? [...content.children].filter((el) => el.matches('[data-chat-flow-kind]') && el.getBoundingClientRect().height > 0) : []
    const info = rows.map((el) => {
      const rect = el.getBoundingClientRect()
      const disclosure = el.querySelector('[data-disclosure-row]')
      const think = el.querySelector('[data-variant="think"]:not([data-expanded])')
      const subcall = el.querySelector('[data-current-subcall]')
      const inner = disclosure ?? think ?? subcall
      const ics = inner ? getComputedStyle(inner) : null
      return {
        kind: el.getAttribute('data-chat-flow-kind'),
        top: rect.top, bottom: rect.bottom, h: rect.height, marginTop: getComputedStyle(el).marginTop,
        inner: disclosure !== null ? 'disclosure' : think !== null ? 'think' : subcall !== null ? 'subcall' : null,
        innerH: inner ? inner.getBoundingClientRect().height : 0,
        innerMinH: ics?.minHeight ?? null,
      }
    })
    const gaps = []
    for (let i = 1; i < info.length; i += 1) gaps.push(info[i].top - info[i - 1].bottom)
    return { attr: document.body.hasAttribute('data-dsh-jing-process-column'), docW: document.documentElement.scrollWidth, vw: innerWidth, count: info.length, gaps, info }
  })
  check('390 process-column: mobile rows keep the 36px card rhythm without gaps', mobile.attr && mobile.count >= 2
    && mobile.gaps.every((gap) => Math.abs(gap) <= 1)
    && mobile.info.every((row) => row.h >= 35 && row.h <= 37 && row.marginTop === '0px'
      && Math.abs(row.innerH - 36) <= 1 && row.innerMinH === '36px')
    && mobile.docW <= mobile.vw, mobile)
  await mobilePage.screenshot({ path: path.join(SHOTS, 'process-column-mobile.png') })
  await mobileContext.close()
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
