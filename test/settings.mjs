/**
 * Settings-page e2e: opens the Oh My Jing settings section in a scratch DSH
 * Web host, exercises every control, checks persistence across a reload and
 * checks that preference changes re-render the chat features live.
 * Artifacts: .dsh/tmp/e2e/shots/settings-*.png and settings-summary.json.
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

const checks = []
const check = (name, ok, detail) => {
  checks.push({ name, ok: Boolean(ok), ...(detail === undefined ? {} : { detail }) })
  if (!ok) console.error(`FAIL ${name}: ${JSON.stringify(detail)}`)
}
const consoleErrors = []
let mock
let host
let browser
let context
let page

const shot = (tag) => page.screenshot({ path: path.join(SHOTS, `settings-${tag}.png`) })

const readSettings = () => page.evaluate(() => {
  const root = document.querySelector('.dsh-jing-settings')
  if (root === null) return null
  const switches = [...root.querySelectorAll('[role="switch"]')].map((el) => ({
    label: el.getAttribute('aria-label'),
    checked: el.getAttribute('aria-checked') === 'true',
    disabled: el.disabled,
  }))
  const segments = [...root.querySelectorAll('.dsh-jing-segment')].map((seg) => ({
    label: seg.getAttribute('aria-label'),
    active: seg.querySelector('[data-active]')?.textContent ?? null,
    disabled: [...seg.querySelectorAll('button')].every((button) => button.disabled),
  }))
  let prefs = null
  try { prefs = JSON.parse(window.localStorage.getItem('oh-my-jing:prefs') || 'null') } catch {}
  return {
    title: root.querySelector('.dsh-jing-settings-title')?.textContent ?? null,
    groups: root.querySelectorAll('.dsh-jing-settings-group').length,
    switches,
    segments,
    prefs,
    chatAnimAttr: document.body.hasAttribute('data-dsh-jing-chat-anim'),
    banner: root.querySelector('.dsh-jing-settings-banner')?.textContent ?? null,
  }
})

const clickSwitch = async (label) => {
  await page.locator(`.dsh-jing-settings [role="switch"][aria-label="${label}"]`).click()
  await page.waitForTimeout(120)
}
const clickSegment = async (label, option) => {
  await page.locator(`.dsh-jing-settings .dsh-jing-segment[aria-label="${label}"] button`, { hasText: option }).first().click()
  await page.waitForTimeout(120)
}
const openSettings = async () => {
  if (await page.locator('.dsh-jing-settings').count() > 0) return
  if (await page.locator('nav button', { hasText: 'Oh My Jing' }).count() === 0) {
    if (await page.locator('button[aria-label="设置"]').count() > 0) {
      await page.locator('button[aria-label="设置"]').first().click()
    } else {
      // A fresh scratch profile has no sidebar settings trigger; the account menu carries Settings.
      await page.locator('button[aria-label="账号菜单"]').click()
      await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    }
  }
  const nav = page.locator('nav button', { hasText: 'Oh My Jing' }).first()
  await nav.waitFor({ timeout: 10000 })
  await nav.click()
  await page.waitForSelector('.dsh-jing-settings', { timeout: 10000 })
  await page.waitForTimeout(200)
}
const closeSettings = async () => {
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
}

const sendPrompt = async (prompt, scenario) => {
  if (scenario) mock.setScenario(scenario)
  const before = await page.locator('[data-chat-flow-kind="user"]').count()
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type(prompt)
  await page.keyboard.press('Enter')
  await page.waitForFunction((n) => document.querySelectorAll('[data-chat-flow-kind="user"]').length > n, before, { timeout: 15000 })
  return before
}

const waitTurnDone = async () => {
  await page.waitForFunction(() => (
    document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
    && document.querySelectorAll('[data-chat-running]').length === 0
    && document.querySelectorAll('[data-streaming]').length === 0
  ), undefined, { timeout: 30000 })
  await page.waitForTimeout(900)
}

// Collects transient facts while one turn streams.
const observeTurn = async (beforeUsers) => {
  await page.evaluate((n) => {
    window.__obs = { revealKeys: 0, ghost: 0, sending: 0, windowSeen: 0, thinkExpandedRunning: 0, assistantTopRel: null, running: 0 }
    const tick = () => {
      const reg = globalThis.CSS && globalThis.CSS.highlights
      if (reg && typeof reg.forEach === 'function') {
        let keys = 0
        reg.forEach((value, key) => { if (String(key).includes('-tok-')) keys += 1 })
        if (keys > 0) window.__obs.revealKeys += 1
      }
      if (document.querySelector('[data-dsh-jing-ghost]') !== null) window.__obs.ghost += 1
      if (document.querySelector('[data-dsh-jing-sending]') !== null) window.__obs.sending += 1
      if (document.querySelector('[data-dsh-jing-reason-window]') !== null) window.__obs.windowSeen += 1
      const think = document.querySelector('[data-variant="think"][data-state="running"]')
      if (think !== null && think.hasAttribute('data-expanded')) window.__obs.thinkExpandedRunning += 1
      if (document.querySelector('[data-chat-running]') !== null) window.__obs.running += 1
      const scroller = document.querySelector('[data-conversation-scroll]')
      const answer = [...document.querySelectorAll('[data-chat-flow-kind="assistant-step"]')]
        .filter((el) => el.getAttribute('data-turn-process-member') === null)
        .pop()
      if (scroller !== null && answer !== undefined && window.__obs.assistantTopRel === null
        && document.querySelector('[data-streaming]') !== null) {
        window.__obs.assistantTopRel = Math.round(answer.getBoundingClientRect().top - scroller.getBoundingClientRect().top)
      }
      if (window.__obs.done !== true) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, beforeUsers)
}
const readObs = () => page.evaluate(() => { window.__obs.done = true; return window.__obs })

try {
  fs.mkdirSync(SHOTS, { recursive: true })
  for (const file of fs.readdirSync(SHOTS)) {
    if (file.startsWith('settings-')) fs.rmSync(path.join(SHOTS, file))
  }
  mock = await startMockLlm()
  mock.setScenario('thinking-short')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN' })
  page = await context.newPage()
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))

  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(1200)

  await openSettings()
  await shot('01-open-zh')
  let s = await readSettings()
  check('settings page open', s !== null)
  check('title', s?.title === '聊天区动效', s?.title)
  check('two groups', s?.groups === 2, s?.groups)
  check('no peer banner', s?.banner === null, s?.banner)
  check('default chatAnimations on', s?.switches.find((x) => x.label === '启用聊天区动效')?.checked === true)
  check('default reasoning stepped', s?.segments.find((x) => x.label === '思考内容显示')?.active === '两行步进', s?.segments)
  check('default chatReveal on', s?.switches.find((x) => x.label === '新文字淡入')?.checked === true)
  check('default chatSend on', s?.switches.find((x) => x.label === '消息气泡动画')?.checked === true)
  check('default messageEnter flight', s?.segments.find((x) => x.label === '入场方式')?.active === '从输入框飞上来')
  check('default answerAnchor off', s?.switches.find((x) => x.label === '回答首行定位')?.checked === false)
  check('chat-anim body attr on', s?.chatAnimAttr === true)

  // Master switch off: dependent controls disable, answerAnchor stays independent.
  await clickSwitch('启用聊天区动效')
  s = await readSettings()
  check('chatAnimations off persisted', s?.prefs?.chatAnimations === false, s?.prefs)
  check('chat-anim body attr off', s?.chatAnimAttr === false)
  check('reasoning disabled', s?.segments.find((x) => x.label === '思考内容显示')?.disabled === true)
  check('chatReveal disabled', s?.switches.find((x) => x.label === '新文字淡入')?.disabled === true)
  check('chatSend disabled', s?.switches.find((x) => x.label === '消息气泡动画')?.disabled === true)
  check('messageEnter disabled', s?.segments.find((x) => x.label === '入场方式')?.disabled === true)
  check('answerAnchor stays enabled', s?.switches.find((x) => x.label === '回答首行定位')?.disabled === false)
  await shot('02-master-off')
  await clickSwitch('启用聊天区动效')
  s = await readSettings()
  check('chatAnimations on again', s?.chatAnimAttr === true && s?.switches.find((x) => x.label === '启用聊天区动效')?.checked === true)

  // Per-control writes.
  await clickSegment('思考内容显示', '保持折叠')
  await clickSwitch('新文字淡入')
  await clickSwitch('消息气泡动画')
  s = await readSettings()
  check('chatSend off disables messageEnter', s?.segments.find((x) => x.label === '入场方式')?.disabled === true)
  await clickSwitch('消息气泡动画')
  await clickSegment('入场方式', '在原地长出来')
  await clickSwitch('回答首行定位')
  s = await readSettings()
  check('reasoning collapsed saved', s?.prefs?.reasoningDisplay === 'collapsed', s?.prefs)
  check('chatReveal off saved', s?.prefs?.chatReveal === 'off', s?.prefs)
  check('messageEnter grow saved', s?.prefs?.messageEnter === 'grow', s?.prefs)
  check('answerAnchor on saved', s?.prefs?.answerAnchor === true, s?.prefs)
  check('messageEnter grow active', s?.segments.find((x) => x.label === '入场方式')?.active === '在原地长出来')
  await shot('03-custom')

  // Reload: prefs and controls persist.
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(1200)
  await openSettings()
  s = await readSettings()
  check('persist reasoning collapsed', s?.segments.find((x) => x.label === '思考内容显示')?.active === '保持折叠', s?.segments)
  check('persist chatReveal off', s?.switches.find((x) => x.label === '新文字淡入')?.checked === false)
  check('persist messageEnter grow', s?.segments.find((x) => x.label === '入场方式')?.active === '在原地长出来')
  check('persist answerAnchor on', s?.switches.find((x) => x.label === '回答首行定位')?.checked === true)
  await shot('04-after-reload')

  // Live behaviour with the custom prefs (no reload after changing each pref):
  // reasoning collapsed → thinking row never auto-expands, no stream window;
  // chatReveal off → no highlight runs; messageEnter grow → no flight ghost.
  await closeSettings()
  let before = await sendPrompt('测试设置热生效：思考折叠与气泡入场', 'thinking-short')
  await observeTurn(before)
  await waitTurnDone()
  let obs = await readObs()
  check('collapsed: no stream window seen', obs.windowSeen === 0, obs)
  check('collapsed: think never auto-expanded while running', obs.thinkExpandedRunning === 0, obs)
  check('chatReveal off: no highlight runs', obs.revealKeys === 0, obs)
  check('grow: no flight ghost', obs.ghost === 0 && obs.sending === 0, obs)

  // Now change prefs in the open settings dialog and verify they apply live.
  await openSettings()
  await clickSegment('思考内容显示', '两行步进')
  await clickSwitch('新文字淡入')
  await clickSegment('入场方式', '从输入框飞上来')
  await closeSettings()
  before = await sendPrompt('测试设置热生效：恢复淡入与飞入', 'text-slow')
  await observeTurn(before)
  await waitTurnDone()
  obs = await readObs()
  check('reveal on: highlight runs seen', obs.revealKeys > 0, obs)
  check('flight: ghost seen', obs.ghost > 0, obs)

  // Mid-stream preference switch: long thinking then toggle the master switch off/on.
  await openSettings()
  before = await sendPrompt('测试流式过程中切换设置', 'thinking-long')
  await page.waitForTimeout(400)
  await clickSwitch('启用聊天区动效')
  await page.waitForTimeout(250)
  const midOff = await page.evaluate(() => ({
    attr: document.body.hasAttribute('data-dsh-jing-chat-anim'),
    windows: document.querySelectorAll('[data-dsh-jing-reason-window]').length,
    summaries: document.querySelectorAll('.dsh-jing-process-summary').length,
  }))
  await clickSwitch('启用聊天区动效')
  await page.waitForTimeout(250)
  const midOn = await page.evaluate(() => ({
    attr: document.body.hasAttribute('data-dsh-jing-chat-anim'),
    windows: document.querySelectorAll('[data-dsh-jing-reason-window]').length,
  }))
  check('mid-stream off clears animation DOM', midOff.attr === false && midOff.windows === 0, midOff)
  check('mid-stream on restores animation', midOn.attr === true, midOn)
  await shot('05-midstream-toggled')
  await closeSettings()
  await waitTurnDone()
  const post = await page.evaluate(() => ({
    thinks: [...document.querySelectorAll('[data-variant="think"]')].map((row) => row.getAttribute('data-state')),
    summary: document.querySelector('.dsh-jing-process-summary')?.textContent ?? null,
  }))
  check('mid-stream toggle: turn completes', post.thinks.length > 0, post)

  check('no console errors', consoleErrors.length === 0, consoleErrors)
  fs.writeFileSync(path.join(SHOTS, 'settings-summary.json'), JSON.stringify({
    checks,
    consoleErrors,
  }, null, 2))
  const failed = checks.filter((c) => !c.ok)
  console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
  process.exitCode = failed.length === 0 ? 0 : 1
} catch (error) {
  console.error('ERROR', error)
  fs.writeFileSync(path.join(SHOTS, 'settings-summary.json'), JSON.stringify({
    checks, error: String(error), consoleErrors,
  }, null, 2))
  process.exitCode = 1
} finally {
  if (page) { try { await shot('99-final') } catch {} }
  if (browser) await browser.close()
  if (host) await host.stop()
  if (mock) mock.stop?.()
}
