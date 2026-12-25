/**
 * Dark code-block palette e2e: palette-tinted body/header, tinted frame with
 * top highlight, soft foreground and pastel syntax tokens, across palettes.
 * Artifacts: .dsh/tmp/e2e/shots/dark-code-*.png.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const E2E = path.join(HERE, '..', '.dsh', 'tmp', 'e2e')
const SHOTS = path.join(E2E, 'shots')
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const setPalette = async (page, palette) => {
  await page.evaluate((id) => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    prefs.palette = id
    localStorage.setItem('oh-my-jing:prefs', JSON.stringify(prefs))
  }, palette)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-code-wrap]', { timeout: 30000 })
  await page.waitForTimeout(600)
}
const readCode = (page) => page.evaluate(() => {
  const wrap = document.querySelector('[data-code-wrap]')
  const banner = wrap?.querySelector('[data-code-block-banner]')
  const pre = wrap?.querySelector('pre')
  const code = wrap?.querySelector('pre code')
  if (!wrap || !banner || !pre || !code) return null
  const cs = getComputedStyle(wrap)
  const bs = getComputedStyle(banner)
  const ps = getComputedStyle(pre)
  const spans = [...code.querySelectorAll('span span')].map((el) => ({ text: el.textContent, color: getComputedStyle(el).color }))
  const inline = [...document.querySelectorAll('[data-chat-flow] code')].find((el) => el.closest('[data-code-wrap]') === null)
  const inlineBg = inline ? getComputedStyle(inline).backgroundColor : null
  const colorOf = (needle) => spans.find((s) => s.text.includes(needle))?.color ?? null
  return {
    bg: cs.backgroundColor, radius: cs.borderTopLeftRadius, shadow: cs.boxShadow,
    wrapBorderWidth: cs.borderTopWidth, wrapBorderColor: cs.borderTopColor,
    bannerBg: bs.backgroundColor, bannerBorder: bs.borderBottomWidth, bannerBorderColor: bs.borderBottomColor,
    bannerColor: bs.color,
    preColor: ps.color, codeColor: getComputedStyle(code).color,
    keyword: colorOf('const'), string: colorOf('whale'), number: colorOf('42'),
    plain: getComputedStyle(wrap.querySelector('[class*="_plain"]') ?? code).color,
    spans, inlineBg,
  }
})

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('code-colors')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('代码块配色测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-code-wrap]', { timeout: 25000 })
  await page.waitForTimeout(700)

  const deepseek = await readCode(page)
  check('deepseek code body/banner are palette-tinted dark', deepseek !== null
    && deepseek.bg === 'rgb(13, 17, 29)' && deepseek.bannerBg === 'rgb(19, 33, 48)'
    && deepseek.radius === '8px' && deepseek.bannerBorder === '1px' && deepseek.shadow === 'none', deepseek)
  check('code frame is flat (1px tinted border, no shadow)', deepseek !== null
    && deepseek.shadow === 'none' && deepseek.wrapBorderWidth === '1px'
    && (deepseek.wrapBorderColor ?? '').includes('rgba(74, 179, 214, 0.32)'), { shadow: deepseek?.shadow, border: deepseek?.wrapBorderColor, width: deepseek?.wrapBorderWidth })
  check('inline code chip has visible palette tint', deepseek !== null && deepseek.inlineBg === 'rgb(21, 36, 57)', deepseek?.inlineBg)
  check('code foreground uses soft cool white', deepseek !== null
    && deepseek.preColor === 'rgb(220, 230, 245)' && deepseek.codeColor === 'rgb(220, 230, 245)', { pre: deepseek?.preColor, code: deepseek?.codeColor })
  check('syntax tokens use pastel theme + warm gold strings', deepseek !== null
    && deepseek.keyword === 'rgb(147, 199, 255)'
    && deepseek.string === 'rgb(226, 188, 127)'
    && deepseek.number === 'rgb(235, 203, 150)', { kw: deepseek?.keyword, str: deepseek?.string, num: deepseek?.number, spans: deepseek?.spans })
  await page.screenshot({ path: path.join(SHOTS, 'dark-code-deepseek.png') })

  await setPalette(page, 'gemini')
  const gemini = await readCode(page)
  check('gemini code block switches tint and tokens', gemini !== null
    && gemini.bg !== deepseek.bg && gemini.bannerBg !== deepseek.bannerBg
    && gemini.keyword === 'rgb(214, 180, 255)' && gemini.preColor === 'rgb(231, 224, 245)', gemini)
  await page.screenshot({ path: path.join(SHOTS, 'dark-code-gemini.png') })

  await setPalette(page, 'kimi')
  const kimi = await readCode(page)
  check('kimi code block switches tint and tokens', kimi !== null
    && kimi.bg !== deepseek.bg && kimi.bg !== gemini.bg
    && kimi.keyword === 'rgb(168, 185, 255)' && kimi.preColor === 'rgb(223, 231, 245)', kimi)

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
