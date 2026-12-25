/**
 * Font feature e2e: sends a markdown-rich turn and checks the real chat DOM
 * (heading, paragraph, strong, table, inline code, code block) under custom
 * font stacks + scheme, host user-font fallback, and theme-off restoration.
 * Artifacts: .dsh/tmp/e2e/shots/fonts-chat.png and fonts-summary.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const E2E = path.join(ROOT, '.dsh', 'tmp', 'e2e')
const SHOTS = path.join(E2E, 'shots')
const consoleErrors = []
const checks = []
const check = (name, ok, detail) => {
  checks.push({ name, ok: Boolean(ok), ...(detail === undefined ? {} : { detail }) })
  if (!ok) console.error(`FAIL ${name}: ${JSON.stringify(detail)}`)
}
const setPrefs = async (page, patch) => {
  await page.evaluate((p) => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    Object.assign(prefs, p)
    localStorage.setItem('oh-my-jing:prefs', JSON.stringify(prefs))
  }, patch)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(800)
}
const readFonts = (page) => page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel)
    if (el === null) return null
    const cs = getComputedStyle(el)
    return { font: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight }
  }
  const body = getComputedStyle(document.body)
  return {
    attrs: ['prose', 'ui', 'code'].map((k) => document.body.hasAttribute(`data-dsh-jing-font-${k}`)),
    uiVar: body.getPropertyValue('--dsw-font-family').trim(),
    codeVar: body.getPropertyValue('--ds-font-family-code').trim(),
    p: pick('[data-conversation-scroll] p'),
    h1: pick('[data-conversation-scroll] h1'),
    strong: pick('[data-conversation-scroll] strong'),
    th: pick('[data-conversation-scroll] th'),
    td: pick('[data-conversation-scroll] td'),
    inlineCode: pick('[data-conversation-scroll] :not(pre) > code'),
    blockCode: pick('[data-conversation-scroll] pre code'),
  }
})
let mock
let host
let browser
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  mock.setScenario('fonts-markdown')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await setPrefs(page, { fontScheme: 'serif', fontProse: 'LXGW WenKai', fontUi: 'Inter', fontCode: 'JetBrains Mono' })
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('字体渲染测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 30000 })
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll] h1') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(600)
  const on = await readFonts(page)
  check('font attrs on', on.attrs.every(Boolean), on.attrs)
  check('UI stack custom + host fallback', on.uiVar.startsWith("'Inter', ") && on.uiVar.includes('PingFang SC') === true, on.uiVar)
  check('code stack custom + host fallback', on.codeVar.startsWith("'JetBrains Mono', ") && on.codeVar.includes('SF Mono') === true, on.codeVar)
  check('paragraph uses prose stack', on.p !== null && on.p.font.startsWith('"LXGW WenKai", Georgia'), on.p)
  check('heading uses prose stack', on.h1 !== null && on.h1.font.startsWith('"LXGW WenKai", Georgia'), on.h1)
  check('heading keeps host size/weight', on.h1 !== null && on.h1.size === '21px' && on.h1.weight === '700', on.h1)
  check('strong uses prose stack', on.strong !== null && on.strong.font.startsWith('"LXGW WenKai", Georgia'), on.strong)
  check('table cells use prose stack', on.th !== null && on.td !== null && on.th.font.startsWith('"LXGW WenKai", Georgia') && on.td.font.startsWith('"LXGW WenKai", Georgia'), { th: on.th, td: on.td })
  check('inline code uses code stack', on.inlineCode !== null && on.inlineCode.font.startsWith('"JetBrains Mono", '), on.inlineCode)
  check('code block uses code stack', on.blockCode !== null && on.blockCode.font.startsWith('"JetBrains Mono", '), on.blockCode)
  await page.screenshot({ path: path.join(SHOTS, 'fonts-chat.png') })

  // Host's own user-font setting must survive ahead of the default stack.
  const hostFallback = await page.evaluate(() => {
    document.body.style.setProperty('--dsh-font-family-text', "'HostText'")
    document.body.style.setProperty('--dsh-font-family-code', "'HostCode'")
    const cs = getComputedStyle(document.body)
    const out = {
      ui: cs.getPropertyValue('--dsw-font-family').trim(),
      code: cs.getPropertyValue('--ds-font-family-code').trim(),
    }
    document.body.style.removeProperty('--dsh-font-family-text')
    document.body.style.removeProperty('--dsh-font-family-code')
    return out
  })
  check('UI keeps host user list + CJK fallback', hostFallback.ui.includes("'Inter', 'HostText'") && hostFallback.ui.includes('PingFang SC'), hostFallback.ui)
  check('code keeps host user list + fallback', hostFallback.code.includes("'JetBrains Mono', 'HostCode'") && hostFallback.code.includes('SF Mono'), hostFallback.code)

  // Theme off: fonts return to the host stack, attributes are cleared.
  await setPrefs(page, { themeEnabled: false })
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll] h1') !== null, undefined, { timeout: 10000 })
  await page.waitForTimeout(400)
  const off = await readFonts(page)
  check('theme off clears font attrs', off.attrs.every((x) => x === false), off.attrs)
  check('theme off returns paragraph font', off.p !== null && !off.p.font.includes('LXGW WenKai') && off.p.font.includes('-apple-system'), off.p)
  check('theme off returns heading font', off.h1 !== null && !off.h1.font.includes('LXGW WenKai'), off.h1)
  check('theme off returns code font', off.blockCode !== null && off.blockCode.font.startsWith('"SF Mono"'), off.blockCode)
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  fs.writeFileSync(path.join(SHOTS, 'fonts-summary.json'), JSON.stringify({ checks, on, off, consoleErrors }, null, 2))
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  if (mock) mock.stop?.()
}
