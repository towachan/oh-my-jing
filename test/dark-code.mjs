/**
 * Dark code-block palette e2e: palette-tinted body/header, tinted frame with
 * top highlight, soft foreground and pastel syntax tokens, across palettes.
 * Artifacts: .dsh/tmp/e2e/shots/dark-code-*.png.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const E2E = path.join(HERE, '..', '.dsh', 'tmp', 'e2e')
const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const setPalette = async (page, palette) => {
  await patchHostPrefs(page, { palette })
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

  const sapphire = await readCode(page)
  check('sapphire code body/banner are palette-tinted dark', sapphire !== null
    && sapphire.bg === 'rgb(13, 17, 29)' && sapphire.bannerBg === 'rgb(19, 33, 48)'
    && sapphire.radius === '8px' && sapphire.bannerBorder === '1px' && sapphire.shadow === 'none', sapphire)
  check('code frame is flat (1px tinted border, no shadow)', sapphire !== null
    && sapphire.shadow === 'none' && sapphire.wrapBorderWidth === '1px'
    && (sapphire.wrapBorderColor ?? '').includes('rgba(74, 179, 214, 0.32)'), { shadow: sapphire?.shadow, border: sapphire?.wrapBorderColor, width: sapphire?.wrapBorderWidth })
  check('inline code chip has visible palette tint', sapphire !== null && sapphire.inlineBg === 'rgb(21, 36, 57)', sapphire?.inlineBg)
  check('code foreground uses soft cool white', sapphire !== null
    && sapphire.preColor === 'rgb(220, 230, 245)' && sapphire.codeColor === 'rgb(220, 230, 245)', { pre: sapphire?.preColor, code: sapphire?.codeColor })
  check('syntax tokens use pastel theme + warm gold strings', sapphire !== null
    && sapphire.keyword === 'rgb(147, 199, 255)'
    && sapphire.string === 'rgb(226, 188, 127)'
    && sapphire.number === 'rgb(235, 203, 150)', { kw: sapphire?.keyword, str: sapphire?.string, num: sapphire?.number, spans: sapphire?.spans })
  await page.screenshot({ path: path.join(SHOTS, 'dark-code-sapphire.png') })

  await setPalette(page, 'violet')
  const violet = await readCode(page)
  check('violet code block switches tint and tokens', violet !== null
    && violet.bg !== sapphire.bg && violet.bannerBg !== sapphire.bannerBg
    && violet.keyword === 'rgb(214, 180, 255)' && violet.preColor === 'rgb(231, 224, 245)', violet)
  await page.screenshot({ path: path.join(SHOTS, 'dark-code-violet.png') })

  await setPalette(page, 'nocturne')
  const nocturne = await readCode(page)
  check('nocturne code block switches tint and tokens', nocturne !== null
    && nocturne.bg !== sapphire.bg && nocturne.bg !== violet.bg
    && nocturne.keyword === 'rgb(168, 185, 255)' && nocturne.preColor === 'rgb(223, 231, 245)', nocturne)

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
