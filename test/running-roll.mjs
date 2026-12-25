/**
 * Running-status wording roll e2e: the mirrored composer status line keeps the
 * clock text still while the activity phrase rolls upward (out -8px, in +8px).
 */
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const installProbe = (page) => page.evaluate(() => {
  window.__roll = { calls: [], hostOuts: [], words: [] }
  const original = Element.prototype.animate
  Element.prototype.animate = function (keyframes, options) {
    if (this instanceof Element && this.classList.contains('dsh-jing-composer-status-word')) {
      window.__roll.calls.push({
        at: Math.round(performance.now()),
        word: this.textContent,
        transforms: Array.isArray(keyframes) ? keyframes.map((frame) => frame.transform ?? null) : [],
        duration: options && typeof options === 'object' ? options.duration : null,
      })
    } else if (this instanceof Element && this.hasAttribute('data-dsh-jing-status-word')
      && this.closest('[data-chat-running]') !== null
      && Array.isArray(keyframes) && keyframes[0]?.transform === 'translateY(0px)'
      && keyframes[1]?.transform === 'translateY(-8px)') {
      window.__roll.hostOuts.push({ at: Math.round(performance.now()), word: this.textContent })
    }
    return original.call(this, keyframes, options)
  }
  window.__rollTimer = setInterval(() => {
    const el = document.querySelector('.dsh-jing-composer-status-word')
    if (el === null) return
    const word = el.textContent ?? ''
    if (window.__roll.words[window.__roll.words.length - 1] !== word) window.__roll.words.push(word)
  }, 25)
  window.__roll.ghostFrames = 0
  const sample = () => {
    const el = document.querySelector('.dsh-jing-composer-status-word')
    if (el !== null) {
      const waapi = el.getAnimations().filter((animation) => !(typeof CSSAnimation !== 'undefined' && animation instanceof CSSAnimation))
      const finishedFill = waapi.some((animation) => animation.playState === 'finished' && animation.effect?.getTiming?.().fill === 'forwards')
      const running = waapi.some((animation) => animation.playState === 'running')
      if (finishedFill && running) window.__roll.ghostFrames += 1
    }
    window.__roll.ghostRaf = requestAnimationFrame(sample)
  }
  window.__roll.ghostRaf = requestAnimationFrame(sample)
})
const sendPrompt = async (page, prompt) => {
  await page.locator('[data-composer-input]').click()
  await page.keyboard.type(prompt)
  await page.keyboard.press('Enter')
}

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('multi-tool-slow')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await installProbe(page)
  await sendPrompt(page, '运行行滚动测试')
  await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
  await page.waitForFunction(() => {
    const calls = window.__roll?.calls ?? []
    return calls.length >= 2 && new Set(window.__roll.words).size >= 2
  }, undefined, { timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(300)
  const result = await page.evaluate(() => {
    const calls = window.__roll.calls
    const status = document.querySelector('[data-dsh-jing-composer-status]')
    const text = status?.querySelector('.dsh-jing-composer-status-text')
    const word = status?.querySelector('.dsh-jing-composer-status-word')
    const cs = word ? getComputedStyle(word) : null
    cancelAnimationFrame(window.__roll.ghostRaf)
    return {
      calls,
      hostOuts: window.__roll.hostOuts,
      words: window.__roll.words,
      ghostFrames: window.__roll.ghostFrames,
      text: status?.textContent?.trim() ?? null,
      wordText: word?.textContent ?? null,
      wordBg: cs?.backgroundImage ?? null,
      wordAnim: cs?.animationName ?? null,
      hostText: document.querySelector('[data-chat-running] [class*="_runningText"]')?.textContent ?? null,
    }
  })
  const out = result.calls.find((c) => c.transforms.includes('translateY(-8px)'))
  const inn = result.calls.find((c) => c.transforms.includes('translateY(8px)'))
  check('mirror splits activity wording into its own animatable span', result.wordText !== null && result.wordText.length > 0
    && result.wordBg?.includes('linear-gradient') === true && result.wordAnim?.includes('shimmer') === true, result)
  check('activity wording change plays an upward out animation', out !== undefined && out.transforms[0] === 'translateY(0px)'
    && out.transforms[1] === 'translateY(-8px)' && out.duration === 120, { out, calls: result.calls })
  check('new wording enters from below and text follows host', inn !== undefined && inn.transforms[0] === 'translateY(8px)'
    && inn.transforms[1] === 'translateY(0px)' && inn.duration === 150
    && out !== undefined && inn.at >= out.at && inn.word !== out.word
    && result.words.length >= 2 && result.text?.includes(result.wordText) === true
    && result.text?.startsWith('用时') === true
    && result.text.indexOf('用时') < result.text.indexOf(result.wordText)
    && result.hostText?.includes(result.wordText) === true, { inn, out, words: result.words, text: result.text, hostText: result.hostText, word: result.wordText })
  check('animation pairs only swap different wording (clock ticks stay still)', result.calls.length >= 2
    && result.calls.length % 2 === 0
    && result.calls.every((call, index) => index % 2 === 1 || call.word !== result.calls[index + 1]?.word), result.calls)
  const promptPairs = result.calls
    .map((call) => ({ mirrorOut: call, hostOut: result.hostOuts.find((host) => host.word === call.word && host.at <= call.at && call.at - host.at < 90) }))
    .filter((pair) => pair.hostOut !== undefined)
  check('mirror starts its out roll in the same frame as the host target change', promptPairs.length >= 1
    && promptPairs.some((pair) => pair.mirrorOut.at - pair.hostOut.at <= 45), { calls: result.calls, hostOuts: result.hostOuts })
  check('out layer is cancelled before the incoming word, no residual ghost layer', result.ghostFrames === 0, { ghostFrames: result.ghostFrames })
  await context.close()

  // Reduced motion: wording updates without any WAAPI animation.
  mock.setScenario('multi-tool-slow')
  const reducedContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN', colorScheme: 'dark', reducedMotion: 'reduce' })
  const reducedPage = await reducedContext.newPage()
  reducedPage.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`reduced: ${m.text()}`) })
  await reducedPage.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await reducedPage.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await reducedPage.waitForTimeout(400)
  await installProbe(reducedPage)
  await sendPrompt(reducedPage, '运行行滚动减弱动效测试')
  await reducedPage.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
  await reducedPage.waitForFunction(() => new Set(window.__roll?.words ?? []).size >= 2, undefined, { timeout: 20000 }).catch(() => {})
  await reducedPage.waitForTimeout(250)
  const reduced = await reducedPage.evaluate(() => ({ calls: window.__roll.calls.length, words: window.__roll.words }))
  check('reduced motion updates wording without rolling', reduced.calls === 0 && new Set(reduced.words).size >= 2, reduced)
  await reducedContext.close()
} catch (error) {
  console.error('ERROR', error.message)
  checks.push({ name: 'run', ok: false, detail: error.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter((c) => !c.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
