/**
 * Light theme hybrid code blocks e2e: fenced code blocks become dark
 * palette-tinted terminal modules; thinking compact markdown restores light
 * code tokens, and thinking inline code switches to a high-contrast light chip.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import themeConfig from '../theme.config.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = path.join(HERE, '..', '.dsh', 'tmp', 'e2e', 'shots')
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('code-colors')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'light' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(600)
  await page.evaluate(() => { localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ composerScope: 'all' })) })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('浅色代码块测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-code-wrap]', { timeout: 25000 })
  await page.waitForTimeout(500)

  const readBlock = (selector) => page.evaluate((sel) => {
    const wrap = document.querySelector(sel)
    if (!wrap) return null
    const cs = (el) => { if (!el) return null; const c = getComputedStyle(el); return { bg: c.backgroundColor, color: c.color, shadow: c.boxShadow, radius: c.borderTopLeftRadius, borderW: c.borderTopWidth, borderColor: c.borderTopColor } }
    const banner = wrap.querySelector('[data-code-block-banner]')
    const spans = [...wrap.querySelectorAll('code span span')].map((s) => ({ text: s.textContent, color: getComputedStyle(s).color }))
    const colorOf = (needle) => spans.find((s) => s.text.includes(needle))?.color ?? null
    const tokenCss = getComputedStyle(wrap)
    return {
      wrap: cs(wrap), banner: cs(banner), pre: cs(wrap.querySelector('pre')),
      keyword: colorOf('const'), string: colorOf('whale'), comment: colorOf('注释'),
      vars: {
        fg: tokenCss.getPropertyValue('--shiki-foreground').trim(),
        bg: tokenCss.getPropertyValue('--dsw-alias-markdown-code-block').trim(),
      },
    }
  }, selector)

  const normal = await readBlock('[data-code-wrap]')
  check('light fenced code block becomes a flat dark palette-tinted module', normal !== null
    && normal.wrap.bg === 'rgb(13, 17, 29)' && normal.banner.bg === 'rgb(19, 33, 48)'
    && normal.wrap.radius === '8px' && normal.wrap.shadow === 'none'
    && normal.wrap.borderW === '1px' && (normal.wrap.borderColor ?? '').includes('rgba(74, 179, 214, 0.32)'), normal)
  check('light code block uses soft light foreground + pastel dark syntax', normal !== null
    && normal.pre.color === 'rgb(220, 230, 245)'
    && normal.keyword === 'rgb(147, 199, 255)'
    && normal.string === 'rgb(226, 188, 127)'
    && normal.comment === 'rgb(126, 144, 173)', normal)
  await page.screenshot({ path: path.join(SHOTS, 'light-code-normal.png') })
  const rgbFromHex = (hex) => {
    const full = String(hex).replace('#', '')
    const value = full.length === 3 ? full.split('').map((c) => c + c).join('') : full
    return `rgb(${parseInt(value.slice(0, 2), 16)}, ${parseInt(value.slice(2, 4), 16)}, ${parseInt(value.slice(4, 6), 16)})`
  }
  for (const theme of themeConfig.themes) {
    await page.evaluate((id) => {
      const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
      prefs.palette = id
      const raw = JSON.stringify(prefs)
      localStorage.setItem('oh-my-jing:prefs', raw)
      window.dispatchEvent(new StorageEvent('storage', { key: 'oh-my-jing:prefs', newValue: raw }))
    }, theme.id)
    await page.waitForTimeout(350)
    const block = await readBlock('[data-code-wrap]')
    const expectedBg = theme.styles.lightCode['--dsw-alias-markdown-code-block']
    const expectedBanner = theme.styles.lightCode['--dsw-alias-markdown-code-block-banner']
    check(`${theme.id}: light code block uses its configured Dark-Hybrid background`, block !== null
      && block.wrap.bg === rgbFromHex(expectedBg) && block.banner.bg === rgbFromHex(expectedBanner), { theme: theme.id, block, expectedBg, expectedBanner })
  }
  // Return to the default theme for the thinking-block checks below.
  await page.evaluate((defaultTheme) => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    prefs.palette = defaultTheme
    const raw = JSON.stringify(prefs)
    localStorage.setItem('oh-my-jing:prefs', raw)
    window.dispatchEvent(new StorageEvent('storage', { key: 'oh-my-jing:prefs', newValue: raw }))
  }, themeConfig.defaultTheme)
  await page.waitForTimeout(300)
  await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 }).catch(() => {})
  await page.waitForTimeout(400)

  mock.setScenario('thinking-code-slow')
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('思考区代码测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-variant="think"] [data-code-wrap]', { timeout: 15000 })
  await page.waitForTimeout(200)
  const thinking = await page.evaluate(() => {
    const think = document.querySelector('[data-variant="think"]')
    const inline = think?.querySelector(':not(pre) > code')
    const wrap = think?.querySelector('[data-code-wrap]')
    const md = think?.querySelector('[data-markdown-variant="compact"]')
    if (!inline || !wrap || !md) return null
    const tmp = document.createElement('span')
    tmp.style.color = 'var(--dsw-alias-label-tertiary)'
    document.body.appendChild(tmp)
    const tertiary = getComputedStyle(tmp).color
    tmp.remove()
    const lum = (text) => {
      let rgb = null
      const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(text ?? '')
      if (m !== null) rgb = [Number(m[1]), Number(m[2]), Number(m[3])]
      const c = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(text ?? '')
      if (rgb === null && c !== null) rgb = [Number(c[1]) * 255, Number(c[2]) * 255, Number(c[3]) * 255]
      if (rgb === null) return null
      const lin = rgb.map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
      return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
    }
    const mdColor = getComputedStyle(md).color
    const mdLum = lum(mdColor); const tertiaryLum = lum(tertiary)
    const ic = getComputedStyle(inline)
    const chipProbe = document.createElement('span')
    chipProbe.style.backgroundColor = 'color-mix(in srgb, var(--dsh-jing-secondary-accent) 9%, #FFFFFF)'
    document.body.appendChild(chipProbe)
    const chipBg = getComputedStyle(chipProbe).backgroundColor
    chipProbe.remove()
    const lineProbe = document.createElement('span')
    lineProbe.style.borderColor = 'color-mix(in srgb, var(--dsh-jing-secondary-accent) 72%, transparent)'
    lineProbe.style.borderStyle = 'solid'
    document.body.appendChild(lineProbe)
    const thinkLine = getComputedStyle(lineProbe).borderColor
    lineProbe.remove()
    const bodyEl = think.querySelector('[class*="_thinkBody"]')
    const pre = wrap.querySelector('pre')
    const spans = [...wrap.querySelectorAll('code span span')].map((s) => ({ text: s.textContent, color: getComputedStyle(s).color }))
    const colorOf = (needle) => spans.find((s) => s.text.includes(needle))?.color ?? null
    return {
      inline: { bg: ic.backgroundColor, color: ic.color, chipBg },
      leftLine: bodyEl ? getComputedStyle(bodyEl).borderLeftColor : null,
      thinkLine,
      pre: { color: getComputedStyle(pre).color, bg: getComputedStyle(wrap).backgroundColor },
      keyword: colorOf('const'), comment: colorOf('注释'),
      mdColor, mdLum, tertiaryLum,
    }
  })
  check('thinking fenced code keeps light text + dark syntax tokens', thinking !== null
    && thinking.pre.bg === 'rgb(13, 17, 29)' && thinking.pre.color === 'rgb(220, 230, 245)'
    && thinking.keyword === 'rgb(147, 199, 255)' && thinking.comment === 'rgb(126, 144, 173)', thinking)
  check('thinking inline code becomes a light high-contrast chip (secondary tint)', thinking !== null
    && thinking.inline.color === 'rgb(18, 23, 38)'
    && thinking.inline.bg === thinking.inline.chipBg
    && !thinking.inline.bg.startsWith('rgb(204'), thinking?.inline)
  check('thinking body left rule uses palette secondary accent', thinking !== null
    && thinking.leftLine !== null && thinking.leftLine === thinking.thinkLine,
    { leftLine: thinking?.leftLine, expected: thinking?.thinkLine })
  check('thinking non-code text uses a deeper ink than tertiary', thinking !== null
    && thinking.mdLum !== null && thinking.tertiaryLum !== null
    && thinking.mdLum < thinking.tertiaryLum - 0.03, { md: thinking?.mdColor, lum: thinking?.mdLum, tertiaryLum: thinking?.tertiaryLum })
  await page.screenshot({ path: path.join(SHOTS, 'light-code-thinking.png') })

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
