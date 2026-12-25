/**
 * User message bubble e2e: palette-tinted flat bubble, cut bottom-right corner
 * with warm-gold L accent, inline code chip, light/dark × three palettes.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = path.join(HERE, '..', '.dsh', 'tmp', 'e2e', 'shots')
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const EXPECT = {
  deepseek: {
    light: { bg: 'rgb(225, 236, 249)', border: 'rgb(189, 212, 238)', text: 'rgb(18, 23, 38)', code: 'rgba(27, 39, 75, 0.08)', gold: 'rgb(208, 161, 80)' },
    dark: { bg: 'rgb(19, 30, 54)', border: 'rgb(40, 69, 117)', text: 'rgb(182, 190, 204)', code: 'rgb(11, 18, 34)', gold: 'rgb(208, 161, 80)' },
  },
  gemini: {
    light: { bg: 'rgb(234, 227, 250)', border: 'rgb(208, 194, 240)', text: 'rgb(17, 11, 34)', code: 'rgba(30, 20, 56, 0.08)', gold: 'rgb(236, 169, 56)' },
    dark: { bg: 'rgb(27, 19, 51)', border: 'rgb(63, 46, 115)', text: 'rgb(193, 187, 210)', code: 'rgb(16, 10, 32)', gold: 'rgb(236, 169, 56)' },
  },
  kimi: {
    light: { bg: 'rgb(228, 232, 250)', border: 'rgb(197, 204, 232)', text: 'rgb(18, 20, 41)', code: 'rgba(31, 36, 77, 0.08)', gold: 'rgb(217, 190, 122)' },
    dark: { bg: 'rgb(22, 27, 56)', border: 'rgb(58, 63, 115)', text: 'rgb(187, 194, 210)', code: 'rgb(13, 16, 36)', gold: 'rgb(217, 190, 122)' },
  },
}

const setPrefs = async (page, patch) => {
  await page.evaluate((p) => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ ...prefs, ...p }))
  }, patch)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 30000 })
  await page.waitForSelector('[data-message-bubble]', { timeout: 30000 })
  await page.waitForTimeout(500)
}

const readBubble = (page) => page.evaluate(() => {
  const b = document.querySelector('[data-message-bubble]')
  if (!b) return null
  const cs = getComputedStyle(b)
  const after = getComputedStyle(b, '::after')
  let code = b.querySelector('code')
  let temp = null
  if (!code) {
    temp = document.createElement('code')
    temp.textContent = 'npm run dev'
    b.appendChild(temp)
    code = temp
  }
  const cc = code ? getComputedStyle(code) : null
  const parent = b.parentElement
  const content = b.closest('[data-conversation-content]') ?? b.closest('[data-conversation-scroll]')
  const pr = parent?.getBoundingClientRect()
  const br = b.getBoundingClientRect()
  const cr = content?.getBoundingClientRect()
  const out = {
    dark: document.body.hasAttribute('data-ds-dark-theme'),
    palette: document.body.getAttribute('data-dsh-jing-palette'),
    bg: cs.backgroundColor, border: cs.borderTopColor, borderW: cs.borderTopWidth, text: cs.color,
    radius: `${cs.borderTopLeftRadius}/${cs.borderTopRightRadius}/${cs.borderBottomRightRadius}/${cs.borderBottomLeftRadius}`,
    padding: cs.padding, font: cs.fontSize, line: cs.lineHeight, shadow: cs.boxShadow,
    parentMax: parent ? getComputedStyle(parent).maxWidth : null,
    bubbleW: Math.round(br.width), contentW: Math.round(cr?.width ?? 0), parentW: Math.round(pr?.width ?? 0),
    after: { content: after.content, w: after.width, h: after.height, bw: after.borderLeftWidth, left: after.borderLeftColor, top: after.borderTopColor, radius: after.borderTopLeftRadius },
    code: cc ? { bg: cc.backgroundColor, padding: cc.padding, radius: cc.borderRadius, font: cc.fontSize } : null,
  }
  if (temp) temp.remove()
  return out
})

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('text-overflow')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const TEXT = '请帮我检查一下这个命令 `npm run dev -- --host 0.0.0.0` 在当前项目里的实际行为，顺便说明一下为什么会触发这个问题，以及后续应该怎么排查。'
  for (const mode of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: mode })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(500)
    await page.evaluate(() => { localStorage.setItem('oh-my-jing:prefs', JSON.stringify({ composerScope: 'all', palette: 'deepseek' })) })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(500)
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type(TEXT)
    await page.keyboard.press('Enter')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
    await page.waitForSelector('[data-message-bubble]', { timeout: 10000 })
    await page.waitForTimeout(600)

    for (const palette of ['deepseek', 'gemini', 'kimi']) {
      await setPrefs(page, { palette })
      const b = await readBubble(page)
      const e = EXPECT[palette][mode]
      check(`${mode}/${palette}: bubble palette tokens`, b !== null
        && b.dark === (mode === 'dark') && b.palette === palette
        && b.bg === e.bg && b.border === e.border && b.text === e.text, b)
      check(`${mode}/${palette}: bubble is flat (radius/padding/shadow/max-width)`, b !== null
        && b.radius === '10px/10px/2px/10px' && b.padding === '10px 14px'
        && b.shadow === 'none' && b.borderW === '1px'
        && b.bubbleW <= Math.round(b.contentW * 0.8) + 2, b)
      check(`${mode}/${palette}: bubble gold corner + inline code chip`, b !== null
        && b.after.content !== 'none' && b.after.w === '12px' && b.after.h === '12px' && b.after.bw === '2px'
        && b.after.radius === '10px' && b.after.left === e.gold && b.after.top === e.gold
        && b.code !== null && b.code.bg === e.code
        && b.code.padding === '1px 5px' && b.code.radius === '4px', b)
      if (palette === 'deepseek') {
        await page.evaluate(() => { const sc = document.querySelector('[data-conversation-scroll]'); if (sc) sc.scrollTop = 0 })
        await page.waitForTimeout(400)
        await page.screenshot({ path: path.join(SHOTS, `bubble-${mode}.png`) })
      }
    }
    await context.close()
  }
} catch (e) {
  console.error('ERROR', e.message)
  checks.push({ name: 'run', ok: false, detail: e.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter((c) => !c.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
