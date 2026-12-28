/**
 * Settings-page e2e: opens the Oh My Jing settings section in a scratch DSH
 * Web host, exercises every control, checks persistence across a reload and
 * checks that preference changes re-render the chat features live.
 * Artifacts: .dsh/tmp/e2e/shots/settings-*.png and settings-summary.json.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const E2E = path.join(ROOT, '.dsh', 'tmp', 'e2e')
const SHOTS = artifactDir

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
  const cs = getComputedStyle(document.body)
  return {
    title: root.querySelector('.dsh-jing-settings-title')?.textContent ?? null,
    navIcon: document.querySelector('.dsh-jing-settings-nav-icon') !== null,
    groups: root.querySelectorAll('.dsh-jing-settings-group').length,
    settingsTab: root.getAttribute('data-settings-tab'),
    tabs: [...root.querySelectorAll('.dsh-jing-settings-tab')].map((el) => ({ id: el.getAttribute('data-settings-tab'), selected: el.getAttribute('aria-selected') === 'true', label: el.textContent })),
    visibleGroups: [...root.querySelectorAll('.dsh-jing-settings-group')].filter((el) => !el.hidden).map((el) => el.querySelector('.dsh-jing-settings-group-title')?.textContent ?? ''),
    switches,
    segments,
    prefs,
    chatAnimAttr: document.body.hasAttribute('data-dsh-jing-chat-anim'),
    processColumnAttr: document.body.hasAttribute('data-dsh-jing-process-column'),
    runningColorAttr: document.body.getAttribute('data-dsh-jing-running-color'),
    themeAttr: document.body.hasAttribute('data-oh-my-jing'),
    banner: root.querySelector('.dsh-jing-settings-banner')?.textContent ?? null,
    palettes: {
      options: [...root.querySelectorAll('.dsh-jing-palette')].map((el) => el.dataset.palette),
      active: root.querySelector('.dsh-jing-palette[data-active]')?.dataset.palette ?? null,
      labels: [...root.querySelectorAll('.dsh-jing-palette-name')].map((el) => el.textContent),
    },
    tokens: {
      brand: cs.getPropertyValue('--dsw-alias-brand-primary').trim(),
      bg: cs.getPropertyValue('--dsw-alias-bg-base').trim(),
      sidebar: cs.getPropertyValue('--dsw-specific-sidebar-fill').trim(),
    },
    fonts: {
      inputs: [...root.querySelectorAll('.dsh-jing-font-input')].map((el) => ({
        role: el.getAttribute('data-font-role'),
        value: el.value,
        disabled: el.disabled,
      })),
      proseAttr: document.body.hasAttribute('data-dsh-jing-font-prose'),
      uiAttr: document.body.hasAttribute('data-dsh-jing-font-ui'),
      codeAttr: document.body.hasAttribute('data-dsh-jing-font-code'),
      proseVar: cs.getPropertyValue('--dsh-jing-font-prose').trim(),
      uiVar: cs.getPropertyValue('--dsh-jing-font-ui').trim(),
      codeVar: cs.getPropertyValue('--dsh-jing-font-code').trim(),
      uiFamily: cs.getPropertyValue('--dsw-font-family').trim(),
      codeFamily: cs.getPropertyValue('--ds-font-family-code').trim(),
    },
  }
})

const contrastReport = () => page.evaluate(() => {
  const read = (token) => {
    const el = document.createElement('span')
    el.style.color = `var(${token})`
    document.body.appendChild(el)
    const value = getComputedStyle(el).color
    el.remove()
    return value
  }
  const rgb = (text) => {
    const m = text.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
    if (m === null) return null
    return [Number(m[1]), Number(m[2]), Number(m[3])]
  }
  const lum = (c) => {
    const lin = c.map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
  }
  const ratio = (a, b) => {
    const ca = rgb(read(a)); const cb = rgb(read(b))
    if (ca === null || cb === null) return 0
    const la = lum(ca); const lb = lum(cb)
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
  }
  const pairs = [
    ['--dsw-alias-label-primary', '--dsw-alias-bg-base', 4.5],
    ['--dsw-alias-label-primary', '--dsw-alias-bg-layer-2', 4.5],
    ['--dsw-alias-label-secondary', '--dsw-alias-bg-base', 4.5],
    ['--dsw-alias-label-secondary', '--dsw-alias-bg-layer-2', 4.5],
    ['--dsw-alias-state-warn-label', '--dsw-alias-bg-base', 4.5],
    ['--dsw-alias-label-primary', '--dsh-jing-flow-bg', 4.5],
    ['--dsw-alias-label-secondary', '--dsh-jing-flow-bg', 4.5],
    ['--dsw-alias-label-tertiary', '--dsh-jing-flow-bg', 3.0],
    ['--dsw-alias-link', '--dsh-jing-flow-bg', 4.5],
    ['--dsw-alias-state-warn-label', '--dsh-jing-flow-bg', 4.5],
    ['--dsw-alias-label-tertiary', '--dsw-alias-bg-base', 3.0],
    ['--dsw-alias-link', '--dsw-alias-bg-base', 4.5],
    ['--dsw-alias-label-primary-foreground', '--dsw-alias-button-primary-fill', 4.5],
    ['--dsw-alias-label-on-color', '--dsw-alias-button-info-fill', 4.5],
    ['--dsw-alias-hovercard-label-primary', '--dsw-alias-hovercard-bg', 4.5],
    ['--dsw-alias-hovercard-label-secondary', '--dsw-alias-hovercard-bg', 4.5],
    ['--dsw-alias-toast-action', '--dsw-alias-toast-bg', 4.5],
    ['--dsw-alias-label-primary', '--dsw-specific-sidebar-fill', 4.5],
    ['--dsw-alias-label-secondary', '--dsw-specific-sidebar-fill', 4.5],
    ['--dsw-alias-link', '--dsw-specific-sidebar-fill', 4.5],
  ]
  return {
    dark: document.body.hasAttribute('data-ds-dark-theme'),
    pairs: pairs.map(([fg, bg, min]) => ({ fg, bg, min, ratio: Math.round(ratio(fg, bg) * 100) / 100 })),
  }
})

const activateTab = async (id) => {
  if (id === undefined || id === null) return
  const tab = page.locator(`.dsh-jing-settings-tab[data-settings-tab="${id}"]`)
  if (await tab.count() === 0) return
  if ((await tab.getAttribute('aria-selected')) !== 'true') {
    await tab.click()
    await page.waitForTimeout(90)
  }
}
const ensureTabForLocator = async (locator) => {
  const group = await locator.first().evaluate((el) => el.closest('[data-settings-group]')?.getAttribute('data-settings-group')).catch(() => null)
  await activateTab(group)
}
const clickPalette = async (id) => {
  const button = page.locator(`.dsh-jing-palette[data-palette="${id}"]`)
  await ensureTabForLocator(button)
  await button.click()
  await page.waitForTimeout(250)
}
const clickSwitch = async (label) => {
  const button = page.locator(`.dsh-jing-settings [role="switch"][aria-label="${label}"]`)
  await ensureTabForLocator(button)
  await button.click()
  await page.waitForTimeout(120)
}
const clickSegment = async (label, option) => {
  const button = page.locator(`.dsh-jing-settings .dsh-jing-segment[aria-label="${label}"] button`, { hasText: option }).first()
  await ensureTabForLocator(button)
  await button.click()
  await page.waitForTimeout(120)
}
const fillFont = async (role, value) => {
  const input = page.locator(`.dsh-jing-settings .dsh-jing-font-input[data-font-role="${role}"]`)
  await ensureTabForLocator(input)
  await input.fill(value)
  await input.press('Enter')
  await page.waitForTimeout(180)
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
  check('title', s?.title === '主题设置', s?.title)
  check('ten groups', s?.groups === 10, s?.groups)
  check('settings tabs split categories and show appearance by default', s?.settingsTab === 'appearance'
    && s?.tabs.length === 3 && s.tabs.every((tab) => tab.label.length > 0)
    && s?.tabs.find((tab) => tab.id === 'appearance')?.selected === true
    && JSON.stringify(s?.visibleGroups) === JSON.stringify(['主题外观', '配色方案', '字体']), { tabs: s?.tabs, visible: s?.visibleGroups })
  await activateTab('extras')
  s = await readSettings()
  check('settings tabs switch to extensions', s?.settingsTab === 'extras'
    && JSON.stringify(s?.visibleGroups) === JSON.stringify(['桌面角色', '系统监控', '补充信息', '调试']), { tabs: s?.tabs, visible: s?.visibleGroups })
  await activateTab('chat')
  s = await readSettings()
  check('settings tabs switch to chat and input', s?.settingsTab === 'chat'
    && JSON.stringify(s?.visibleGroups) === JSON.stringify(['输入框', '聊天区动效', '阅读与滚动']), { tabs: s?.tabs, visible: s?.visibleGroups })
  await activateTab('appearance')
  s = await readSettings()
  check('three palettes offered', JSON.stringify(s?.palettes?.options) === '["sapphire","violet","nocturne"]', s?.palettes)
  check('palette labels', JSON.stringify(s?.palettes?.labels) === '["深海蓝","星界紫","夜曲蓝"]', s?.palettes?.labels)
  check('default palette sapphire', s?.palettes?.active === 'sapphire' && s?.tokens?.brand === '#3464A4', { palettes: s?.palettes, tokens: s?.tokens })
  await clickPalette('violet')
  s = await readSettings()
  check('palette violet applied live', s?.prefs?.palette === 'violet' && s?.palettes?.active === 'violet'
    && s?.tokens?.brand === '#644BB4' && s?.tokens?.bg === '#E1DCEC', { palettes: s?.palettes, tokens: s?.tokens })
  await clickPalette('nocturne')
  s = await readSettings()
  check('palette nocturne applied live', s?.prefs?.palette === 'nocturne' && s?.palettes?.active === 'nocturne'
    && s?.tokens?.brand === '#746CAF' && s?.tokens?.bg === '#E0E2EC', { palettes: s?.palettes, tokens: s?.tokens })
  await clickPalette('sapphire')
  s = await readSettings()
  check('palette sapphire back', s?.prefs?.palette === 'sapphire' && s?.tokens?.brand === '#3464A4', s?.tokens)
  check('monitor settings group present', await page.locator('.dsh-jing-settings-group-title', { hasText: '系统监控' }).count() === 1)
  check('monitor switches default off', s?.switches.find((x) => x.label === '启用系统监控')?.checked === false
    && s?.switches.find((x) => x.label === '启用 journalctl 日志')?.checked === false
    && s?.switches.find((x) => x.label === '启用 journalctl 日志')?.disabled === true, s?.switches)
  const journalDesc = await page.locator('.dsh-jing-settings-row', { has: page.locator('.dsh-jing-settings-row-title', { hasText: '启用 journalctl 日志' }) }).locator('.dsh-jing-settings-row-desc').textContent()
  check('journal switch explains default off and user-group permission fallback', journalDesc.includes('默认关闭') && journalDesc.includes('systemd-journal') && journalDesc.includes('adm') && journalDesc.includes('journalctl --user'), journalDesc)
  check('sidebar mini absent while monitor defaults off', await page.locator('.dsh-jing-mon-mini').count() === 0)
  await clickSwitch('启用系统监控')
  s = await readSettings()
  check('monitor switch on shows sidebar mini and enables journal switch while journal stays off', s?.prefs?.monitorEnabled === true
    && s?.switches.find((x) => x.label === '启用系统监控')?.checked === true
    && s?.switches.find((x) => x.label === '启用 journalctl 日志')?.checked === false
    && s?.switches.find((x) => x.label === '启用 journalctl 日志')?.disabled === false
    && await page.locator('.dsh-jing-mon-mini').count() === 1, { prefs: s?.prefs, switches: s?.switches })
  await clickSwitch('启用 journalctl 日志')
  s = await readSettings()
  check('journal switch turns on independently while monitor stays on', s?.prefs?.monitorJournal === true
    && s?.switches.find((x) => x.label === '启用 journalctl 日志')?.checked === true
    && s?.prefs?.monitorEnabled === true, { prefs: s?.prefs, switches: s?.switches })
  await clickSwitch('启用系统监控')
  s = await readSettings()
  check('monitor switch off hides sidebar mini, disables journal/focus controls and preserves journal enabled state', s?.prefs?.monitorEnabled === false
    && s?.prefs?.monitorJournal === true
    && s?.switches.find((x) => x.label === '启用系统监控')?.checked === false
    && s?.switches.find((x) => x.label === '启用 journalctl 日志')?.disabled === true
    && await page.locator('.dsh-jing-focus-add input').isDisabled() === true
    && await page.locator('.dsh-jing-mon-mini').count() === 0, { prefs: s?.prefs, switches: s?.switches })
  await clickSwitch('启用系统监控')
  s = await readSettings()
  check('monitor switch back on restores sidebar mini and enabled journal/focus controls', s?.prefs?.monitorEnabled === true
    && s?.switches.find((x) => x.label === '启用 journalctl 日志')?.disabled === false
    && s?.switches.find((x) => x.label === '启用 journalctl 日志')?.checked === true
    && await page.locator('.dsh-jing-focus-add input').isDisabled() === false
    && await page.locator('.dsh-jing-mon-mini').count() === 1, { prefs: s?.prefs, switches: s?.switches })
  check('activity source settings group present', await page.locator('.dsh-jing-settings-group-title', { hasText: '补充信息' }).count() === 1
    && await page.locator('.dsh-jing-activity-config > .dsh-jing-activity-empty').count() === 1)
  await page.locator('.dsh-jing-activity-add input').nth(0).fill('alpha')
  await page.locator('.dsh-jing-activity-add input').nth(1).fill('阿尔法')
  await page.locator('.dsh-jing-activity-add select').selectOption('sparkle')
  await page.locator('.dsh-jing-activity-add .dsh-jing-activity-button').click()
  await page.waitForTimeout(160)
  s = await readSettings()
  check('activity source can be added with label and icon', JSON.stringify(s?.prefs?.activitySources) ===
    JSON.stringify([{ source: 'alpha', label: '阿尔法', icon: 'sparkle' }])
    && await page.locator('.dsh-jing-activity-row').count() === 1, s?.prefs?.activitySources)
  const rowLabel = page.locator('.dsh-jing-activity-row .dsh-jing-activity-input')
  await rowLabel.fill('阿尔法改')
  await rowLabel.press('Enter')
  await page.waitForTimeout(160)
  s = await readSettings()
  check('activity source label edits are saved', s?.prefs?.activitySources?.[0]?.label === '阿尔法改', s?.prefs?.activitySources)
  await page.locator('.dsh-jing-activity-row .dsh-jing-activity-button').click()
  await page.waitForTimeout(160)
  s = await readSettings()
  check('activity source can be removed and empty state returns', Array.isArray(s?.prefs?.activitySources) && s.prefs.activitySources.length === 0
    && await page.locator('.dsh-jing-activity-config > .dsh-jing-activity-empty').count() === 1, s?.prefs?.activitySources)
  await page.locator('.dsh-jing-activity-rule-add input').fill('run_*')
  await page.locator('.dsh-jing-activity-rule-add select').selectOption('terminal')
  await page.locator('.dsh-jing-activity-rule-add .dsh-jing-activity-button').click()
  await page.waitForTimeout(160)
  s = await readSettings()
  check('tool icon rule can be added with wildcard match and icon', JSON.stringify(s?.prefs?.activityIconRules) ===
    JSON.stringify([{ match: 'run_*', icon: 'terminal' }])
    && await page.locator('.dsh-jing-activity-rules .dsh-jing-activity-row').count() === 1, s?.prefs?.activityIconRules)
  await page.locator('.dsh-jing-activity-rule-add input').fill('Run_*')
  await page.locator('.dsh-jing-activity-rule-add .dsh-jing-activity-button').click()
  await page.waitForTimeout(120)
  s = await readSettings()
  check('duplicate tool icon rule (case-insensitive) is rejected', s?.prefs?.activityIconRules?.length === 1
    && await page.locator('.dsh-jing-activity-rules .dsh-jing-activity-error').count() === 1, s?.prefs?.activityIconRules)
  await page.locator('.dsh-jing-activity-rules .dsh-jing-activity-row .dsh-jing-activity-button').click()
  await page.waitForTimeout(160)
  s = await readSettings()
  check('tool icon rule can be removed by trash button', JSON.stringify(s?.prefs?.activityIconRules ?? []) === '[]', s?.prefs?.activityIconRules)
  check('monitor focus prefixes default empty', JSON.stringify(s?.prefs?.monitorFocusServices ?? []) === '[]'
    && await page.locator('.dsh-jing-focus-empty').count() === 1, s?.prefs?.monitorFocusServices)
  await page.locator('.dsh-jing-focus-add input').fill('docker')
  await page.locator('.dsh-jing-focus-add input').press('Enter')
  await page.waitForTimeout(160)
  s = await readSettings()
  check('monitor focus prefix can be added by Enter', JSON.stringify(s?.prefs?.monitorFocusServices) === JSON.stringify(['docker'])
    && await page.locator('.dsh-jing-focus-chip').count() === 1, s?.prefs?.monitorFocusServices)
  await page.locator('.dsh-jing-focus-add input').fill('docker')
  await page.locator('.dsh-jing-focus-add .dsh-jing-activity-button').click()
  await page.waitForTimeout(120)
  s = await readSettings()
  check('duplicate monitor focus prefix is rejected', JSON.stringify(s?.prefs?.monitorFocusServices) === JSON.stringify(['docker'])
    && await page.locator('.dsh-jing-activity-error').count() === 1, s?.prefs?.monitorFocusServices)
  await page.locator('.dsh-jing-focus-chip button').click()
  await page.waitForTimeout(160)
  s = await readSettings()
  check('monitor focus prefix can be removed by trash button', JSON.stringify(s?.prefs?.monitorFocusServices ?? []) === '[]'
    && await page.locator('.dsh-jing-focus-empty').count() === 1, s?.prefs?.monitorFocusServices)
  check('no peer banner', s?.banner === null, s?.banner)
  check('default themeEnabled on', s?.switches.find((x) => x.label === '应用主题')?.checked === true && s?.themeAttr === true)
  check('default chatAnimations on', s?.switches.find((x) => x.label === '启用聊天区动效')?.checked === true)
  check('default reasoning stepped', s?.segments.find((x) => x.label === '思考内容显示')?.active === '两行步进', s?.segments)
  check('default chatReveal on', s?.switches.find((x) => x.label === '新文字淡入')?.checked === true)
  check('default chatSend on', s?.switches.find((x) => x.label === '消息气泡动画')?.checked === true)
  check('default messageEnter flight', s?.segments.find((x) => x.label === '入场方式')?.active === '从输入框飞上来')
  check('default answerAnchor off', s?.switches.find((x) => x.label === '回答首行定位')?.checked === false)
  check('default processRows flat', s?.segments.find((x) => x.label === '过程行布局')?.active === '平铺' && s?.processColumnAttr === false, s?.segments)
  check('default questionCard on', s?.switches.find((x) => x.label === '重绘提问卡片')?.checked === true)
  check('default runningColor brand', s?.segments.find((x) => x.label === '运行状态颜色')?.active === '发送按钮色'
    && s?.runningColorAttr === 'brand', { segments: s?.segments, attr: s?.runningColorAttr })
  check('default caretMotion typing', s?.segments.find((x) => x.label === '光标动画')?.active === '跟随滑动', s?.segments)
  check('chat-anim body attr on', s?.chatAnimAttr === true)
  check('default font scheme is built-in Sarasa', s?.segments.find((x) => x.label === '字体风格')?.active === '内置默认'
    && s?.fonts?.proseAttr === true && s?.fonts?.proseVar.replace(/["']/g, '').startsWith('OhMyJing Sarasa Mono SC, Sarasa Mono SC, '), s?.fonts)
  check('default UI/code fonts are built-in Noto and Fira', s?.prefs?.fontScheme === 'builtin' && s?.prefs?.fontProse === ''
    && s?.prefs?.fontUi === 'Noto Sans SC' && s?.prefs?.fontCode === 'Fira Code'
    && s?.fonts?.inputs.map((x) => x.value).join('|') === '|Noto Sans SC|Fira Code'
    && s?.fonts?.uiVar.replace(/["']/g, '').startsWith('OhMyJing Noto Sans SC, Noto Sans SC, ')
    && s?.fonts?.codeVar.replace(/["']/g, '').startsWith('OhMyJing Fira Code, Fira Code, '), s?.fonts)

  // Font feature: scheme + per-role custom stacks (prose/UI/code) reach the body.
  await clickSegment('字体风格', '衬线正文')
  s = await readSettings()
  check('font scheme serif saved', s?.prefs?.fontScheme === 'serif' && s?.segments.find((x) => x.label === '字体风格')?.active === '衬线正文', s?.prefs)
  check('serif prose var set', s?.fonts?.proseAttr === true && s?.fonts?.proseVar.includes('Georgia') === true, s?.fonts)
  await fillFont('prose', 'LXGW WenKai')
  s = await readSettings()
  check('prose custom saved', s?.prefs?.fontProse === 'LXGW WenKai', s?.prefs)
  check('prose stack prefers custom', s?.fonts?.proseVar.startsWith("'LXGW WenKai', ") === true, s?.fonts)
  await fillFont('prose', '霞鹜文楷，思源宋体')
  s = await readSettings()
  check('CJK comma splits prose stack', s?.prefs?.fontProse === '霞鹜文楷, 思源宋体'
    && s?.fonts?.proseVar.startsWith("'霞鹜文楷', '思源宋体', Georgia") === true, { prefs: s?.prefs?.fontProse, proseVar: s?.fonts?.proseVar })
  await fillFont('prose', '-apple-system, BlinkMacSystemFont')
  s = await readSettings()
  check('system font keywords unquoted', s?.prefs?.fontProse === '-apple-system, BlinkMacSystemFont'
    && s?.fonts?.proseVar.startsWith('-apple-system, BlinkMacSystemFont, Georgia') === true, { prefs: s?.prefs?.fontProse, proseVar: s?.fonts?.proseVar })
  await fillFont('prose', 'A; color: red')
  s = await readSettings()
  check('invalid font entry filtered', s?.prefs?.fontProse === ''
    && s?.fonts?.inputs.find((x) => x.role === 'prose')?.value === ''
    && s?.fonts?.proseVar.includes('Georgia') === true, { prefs: s?.prefs?.fontProse, fonts: s?.fonts })
  await fillFont('prose', 'LXGW WenKai')
  await fillFont('ui', 'Inter')
  s = await readSettings()
  check('ui font applied', s?.fonts?.uiAttr === true && s?.fonts?.uiVar.startsWith("'Inter', ") === true && s?.fonts?.uiFamily.startsWith("'Inter', ") === true, s?.fonts)
  await fillFont('code', 'JetBrains Mono')
  s = await readSettings()
  check('code font applied', s?.fonts?.codeAttr === true && s?.fonts?.codeVar.startsWith("'JetBrains Mono', ") === true && s?.fonts?.codeFamily.startsWith("'JetBrains Mono', ") === true, s?.fonts)
  await fillFont('ui', Array.from({ length: 14 }, (_, i) => `StackFont${i + 1}`).join(', '))
  s = await readSettings()
  check('font stack capped at 12', s?.prefs?.fontUi.split(', ').length === 12, s?.prefs?.fontUi)
  await fillFont('ui', 'Inter')
  s = await readSettings()
  check('ui custom restored', s?.prefs?.fontUi === 'Inter' && s?.fonts?.uiVar.startsWith("'Inter', ") === true, s?.fonts)
  await shot('01a-fonts-custom')

  // Theme master switch off: no tokens, no skin hook, dependent controls disabled.
  await clickSwitch('应用主题')
  s = await readSettings()
  check('theme off persisted', s?.prefs?.themeEnabled === false, s?.prefs)
  check('theme body attr off', s?.themeAttr === false)
  check('theme tokens cleared', s?.tokens?.brand !== '#3464A4' && s?.tokens?.bg !== '#DDE3EE', s?.tokens)
  check('palette cards disabled', await page.locator('.dsh-jing-palette[disabled]').count() === 3)
  check('motion disabled when theme off', s?.switches.find((x) => x.label === '启用聊天区动效')?.disabled === true)
  check('font controls disabled when theme off', s?.fonts?.proseAttr === false && s?.fonts?.uiAttr === false && s?.fonts?.codeAttr === false
    && s?.fonts?.inputs.every((x) => x.disabled === true) === true
    && s?.segments.find((x) => x.label === '字体风格')?.disabled === true
    && s?.segments.find((x) => x.label === '重绘范围')?.disabled === true
    && s?.segments.find((x) => x.label === '过程行布局')?.disabled === true
    && s?.segments.find((x) => x.label === '光标动画')?.disabled === true
    && s?.switches.find((x) => x.label === '重绘提问卡片')?.disabled === true, s?.fonts)
  check('settings remains rendered', s !== null && s.title === '主题设置' && s.groups === 10 && s?.navIcon === true, { title: s?.title, groups: s?.groups, navIcon: s?.navIcon })
  await shot('01b-theme-off')
  await clickSwitch('应用主题')
  s = await readSettings()
  check('theme on restored', s?.prefs?.themeEnabled === true && s?.themeAttr === true
    && s?.tokens?.brand === '#3464A4' && s?.switches.find((x) => x.label === '启用聊天区动效')?.disabled === false, { themeAttr: s?.themeAttr, tokens: s?.tokens })
  check('fonts restored after theme on', s?.fonts?.proseAttr === true && s?.fonts?.uiAttr === true && s?.fonts?.codeAttr === true
    && s?.fonts?.proseVar.startsWith("'LXGW WenKai', ") === true, s?.fonts)

  // Reset fonts to defaults before the animation checks.
  await clickSegment('字体风格', '跟随 DSH')
  await fillFont('prose', '')
  await fillFont('ui', '')
  await fillFont('code', '')
  s = await readSettings()
  check('fonts reset to defaults', s?.fonts?.proseAttr === false && s?.fonts?.uiAttr === true && s?.fonts?.codeAttr === true
    && s?.prefs?.fontScheme === 'host' && s?.prefs?.fontProse === ''
    && s?.prefs?.fontUi === 'Noto Sans SC' && s?.prefs?.fontCode === 'Fira Code'
    && s?.fonts?.uiVar.replace(/["']/g, '').startsWith('OhMyJing Noto Sans SC, Noto Sans SC, ')
    && s?.fonts?.codeVar.replace(/["']/g, '').startsWith('OhMyJing Fira Code, Fira Code, '), s?.fonts)

  // Composer restyle controls: default off, gap disabled until scope is on.
  check('default composer scope off', s?.segments.find((x) => x.label === '重绘范围')?.active === '关闭', s?.segments)
  check('composer gap disabled when off', s?.segments.find((x) => x.label === '底部间距')?.disabled === true, s?.segments)
  await clickSegment('重绘范围', '仅首页')
  s = await readSettings()
  check('composer gap disabled for hero scope', s?.prefs?.composerScope === 'hero'
    && s?.segments.find((x) => x.label === '底部间距')?.disabled === true, s?.prefs)
  await clickSegment('重绘范围', '全部')
  s = await readSettings()
  check('composer scope all saved', s?.prefs?.composerScope === 'all'
    && s?.segments.find((x) => x.label === '重绘范围')?.active === '全部'
    && s?.segments.find((x) => x.label === '底部间距')?.disabled === false, s?.prefs)
  await clickSegment('底部间距', '宽松')
  s = await readSettings()
  check('composer gap roomy saved', s?.prefs?.composerBottomGap === 'roomy'
    && s?.segments.find((x) => x.label === '底部间距')?.active === '宽松', s?.prefs)
  await clickSegment('重绘范围', '仅对话')
  s = await readSettings()
  check('composer conversation scope gap enabled', s?.prefs?.composerScope === 'conversation'
    && s?.segments.find((x) => x.label === '底部间距')?.disabled === false, s?.prefs)
  await clickSegment('底部间距', '紧凑')
  s = await readSettings()
  check('composer gap compact saved', s?.prefs?.composerBottomGap === 'compact'
    && s?.segments.find((x) => x.label === '底部间距')?.active === '紧凑', s?.prefs)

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
  await clickSegment('过程行布局', '单列')
  await clickSegment('运行状态颜色', '暖金色')
  await clickSwitch('重绘提问卡片')
  s = await readSettings()
  check('questionCard off saved', s?.prefs?.questionCard === false
    && s?.switches.find((x) => x.label === '重绘提问卡片')?.checked === false, s?.prefs)
  check('processRows column saved', s?.prefs?.processRows === 'column'
    && s?.segments.find((x) => x.label === '过程行布局')?.active === '单列'
    && s?.processColumnAttr === true, s?.prefs)
  check('reasoning collapsed saved', s?.prefs?.reasoningDisplay === 'collapsed', s?.prefs)
  check('chatReveal off saved', s?.prefs?.chatReveal === 'off', s?.prefs)
  check('messageEnter grow saved', s?.prefs?.messageEnter === 'grow', s?.prefs)
  check('answerAnchor on saved', s?.prefs?.answerAnchor === true, s?.prefs)
  check('runningColor warm saved', s?.prefs?.runningColor === 'warm'
    && s?.segments.find((x) => x.label === '运行状态颜色')?.active === '暖金色'
    && s?.runningColorAttr === 'warm', { prefs: s?.prefs, attr: s?.runningColorAttr })
  check('messageEnter grow active', s?.segments.find((x) => x.label === '入场方式')?.active === '在原地长出来')
  await clickSegment('光标动画', '直接跳到')
  s = await readSettings()
  check('caretMotion off saved', s?.prefs?.caretMotion === 'off'
    && s?.segments.find((x) => x.label === '光标动画')?.active === '直接跳到', s?.prefs)
  await shot('03-custom')

  // Palette joins the persisted preferences.
  await clickPalette('violet')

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
  check('persist processRows column', s?.segments.find((x) => x.label === '过程行布局')?.active === '单列'
    && s?.prefs?.processRows === 'column' && s?.processColumnAttr === true, s?.prefs)
  check('persist questionCard off', s?.switches.find((x) => x.label === '重绘提问卡片')?.checked === false && s?.prefs?.questionCard === false, s?.prefs)
  check('persist runningColor warm', s?.segments.find((x) => x.label === '运行状态颜色')?.active === '暖金色'
    && s?.prefs?.runningColor === 'warm' && s?.runningColorAttr === 'warm', { prefs: s?.prefs, attr: s?.runningColorAttr })
  check('persist caretMotion off', s?.segments.find((x) => x.label === '光标动画')?.active === '直接跳到'
    && s?.prefs?.caretMotion === 'off', s?.prefs)
  check('persist palette violet', s?.palettes?.active === 'violet' && s?.tokens?.brand === '#644BB4', { palettes: s?.palettes, tokens: s?.tokens })
  check('persist composer scope conversation', s?.segments.find((x) => x.label === '重绘范围')?.active === '仅对话' && s?.prefs?.composerScope === 'conversation', s?.prefs)
  check('persist composer gap compact', s?.segments.find((x) => x.label === '底部间距')?.active === '紧凑' && s?.prefs?.composerBottomGap === 'compact', s?.prefs)
  await shot('04-after-reload')
  await clickPalette('sapphire')
  await clickSegment('重绘范围', '关闭')
  await clickSegment('过程行布局', '平铺')
  await clickSegment('运行状态颜色', '发送按钮色')
  await clickSegment('光标动画', '跟随滑动')
  await clickSwitch('重绘提问卡片')
  s = await readSettings()
  check('palette back to sapphire', s?.tokens?.brand === '#3464A4', s?.tokens)
  check('questionCard restored on after reload', s?.prefs?.questionCard === true && s?.switches.find((x) => x.label === '重绘提问卡片')?.checked === true, s?.prefs)
  check('processRows reset flat after reload', s?.prefs?.processRows === 'flat' && s?.processColumnAttr === false, s?.prefs)
  check('runningColor reset brand after reload', s?.prefs?.runningColor === 'brand'
    && s?.segments.find((x) => x.label === '运行状态颜色')?.active === '发送按钮色'
    && s?.runningColorAttr === 'brand', { prefs: s?.prefs, attr: s?.runningColorAttr })
  check('caretMotion reset typing after reload', s?.prefs?.caretMotion === 'typing'
    && s?.segments.find((x) => x.label === '光标动画')?.active === '跟随滑动', s?.prefs)
  check('composer reset off after reload', s?.prefs?.composerScope === 'off' && s?.segments.find((x) => x.label === '底部间距')?.disabled === true, s?.prefs)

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

  // Contrast checks across all three palettes in light and dark.
  const expected = {
    sapphire: { light: ['#3464A4', '#DDE3EE', '#E3E8F2'], dark: ['#3464A4', '#07080B', '#0F1115'] },
    violet: { light: ['#644BB4', '#E1DCEC', '#E6E2F0'], dark: ['#644BB4', '#08060C', '#0F0C15'] },
    nocturne: { light: ['#746CAF', '#E0E2EC', '#E5E7F0'], dark: ['#746CAF', '#07080C', '#0E1017'] },
  }
  const tokenPair = () => page.evaluate(() => {
    const cs = getComputedStyle(document.body)
    return {
      brand: cs.getPropertyValue('--dsw-alias-brand-primary').trim(),
      bg: cs.getPropertyValue('--dsw-alias-bg-base').trim(),
      flow: cs.getPropertyValue('--dsh-jing-flow-bg').trim(),
    }
  })
  await openSettings()
  for (const palette of ['sapphire', 'violet', 'nocturne']) {
    await clickPalette(palette)
    const tokens = await tokenPair()
    check(`light ${palette} tokens`, tokens.brand === expected[palette].light[0] && tokens.bg === expected[palette].light[1] && tokens.flow === expected[palette].light[2], tokens)
    const report = await contrastReport()
    for (const pair of report.pairs) {
      check(`light ${palette} contrast ${pair.fg} on ${pair.bg} >= ${pair.min}`, pair.ratio >= pair.min, pair)
    }
  }
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.waitForTimeout(400)
  for (const palette of ['sapphire', 'violet', 'nocturne']) {
    await clickPalette(palette)
    const tokens = await tokenPair()
    check(`dark ${palette} tokens`, tokens.brand === expected[palette].dark[0] && tokens.bg === expected[palette].dark[1] && tokens.flow === expected[palette].dark[2], tokens)
    const report = await contrastReport()
    check(`dark ${palette} theme active`, report.dark === true, report.dark)
    for (const pair of report.pairs) {
      check(`dark ${palette} contrast ${pair.fg} on ${pair.bg} >= ${pair.min}`, pair.ratio >= pair.min, pair)
    }
  }
  await closeSettings()
  await page.emulateMedia({ colorScheme: 'light' })
  await page.waitForTimeout(300)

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
