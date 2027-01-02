/**
 * Composer restyle e2e: checks the hero and conversation composer cards under
 * the scope/gap prefs (real DSH DOM), typing/sending still works, and theme off
 * clears all marks/styles.
 * Artifacts: .dsh/tmp/e2e/shots/composer-*.png and composer-summary.json.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const SHOTS = artifactDir
const consoleErrors = []
let lastStep = 'init'
const checks = []
const check = (name, ok, detail) => {
  checks.push({ name, ok: Boolean(ok), ...(detail === undefined ? {} : { detail }) })
  if (!ok) console.error(`FAIL ${name}: ${JSON.stringify(detail)}`)
}
const setPrefs = async (page, patch) => {
  await patchHostPrefs(page, patch)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)
}
const storePrefs = async (page, patch) => {
  await patchHostPrefs(page, patch)
  await page.waitForTimeout(280)
}
const readComposer = (page) => page.evaluate(() => {
  const card = document.querySelector('[data-conversation-content]:not([data-conversation-variant="embedded"]) [data-composer-card]')
    ?? document.querySelector('[data-composer-card]')
  if (!card) return null
  const container = card.closest('[data-conversation-content]')
  const input = card.querySelector('[data-composer-input]')
  const placeholder = card.querySelector('[data-composer-placeholder]')
  const root = card.parentElement
  const scroll = card.querySelector('[data-input-scroll]')
  const send = card.querySelector('button[class*="_primary"]')
  const tools = card.querySelector('[class*="_tools"]')
  const controls = card.querySelector('[class*="_standardControls"]')
  const cs = getComputedStyle(card)
  const scs = scroll ? getComputedStyle(scroll) : null
  const probe = document.createElement('div')
  probe.style.position = 'absolute'
  probe.style.visibility = 'hidden'
  probe.style.borderTopLeftRadius = 'var(--dsw-radius-panel)'
  document.documentElement.appendChild(probe)
  const hostRadius = getComputedStyle(probe).borderTopLeftRadius
  probe.remove()
  const rectOf = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), width: Math.round(r.width), height: Math.round(r.height) } }
  return {
    phase: container?.getAttribute('data-content-phase') ?? null,
    marker: card.getAttribute('data-dsh-jing-composer'),
    radius: cs.borderTopLeftRadius,
    hostRadius,
    border: cs.borderTopWidth,
    font: cs.fontSize,
    inputMinHeight: input ? getComputedStyle(input).minHeight : null,
    placeholder: placeholder?.textContent ?? null,
    rootPadBottom: root ? getComputedStyle(root).paddingBottom : null,
    bodyScope: document.body.getAttribute('data-dsh-jing-composer-scope'),
    bodyGap: document.body.getAttribute('data-dsh-jing-composer-gap'),
    cardDisplay: cs.display,
    cardBg: cs.backgroundColor,
    scroll: scroll ? { radius: scs.borderTopLeftRadius, border: scs.borderTopWidth, minHeight: scs.minHeight, ...rectOf(scroll) } : null,
    send: rectOf(send),
    tools: rectOf(tools),
    controls: rectOf(controls),
  }
})
let mock
let host
let browser
try {
  fs.mkdirSync(SHOTS, { recursive: true })
  mock = await startMockLlm()
  mock.setScenario('thinking-short')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`[${lastStep}] ${m.text()}`) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(900)
  lastStep = 'heroBase'
  const heroBase = await readComposer(page)
  check('hero baseline off', heroBase?.phase === 'hero' && heroBase.marker === null && heroBase.radius === heroBase.hostRadius && heroBase.border === '0px' && heroBase.bodyScope === null, heroBase)
  check('baseline placeholder present', typeof heroBase?.placeholder === 'string' && heroBase.placeholder.length > 0, heroBase?.placeholder)

  lastStep = 'heroAll setPrefs'
  await setPrefs(page, { composerScope: 'all', composerBottomGap: 'roomy' })
  const heroAll = await readComposer(page)
  check('hero all marked', heroAll?.marker === 'hero' && heroAll.bodyScope === 'all' && heroAll.bodyGap === 'roomy', heroAll)
  check('hero restyled', heroAll?.radius === '18px' && heroAll.border === '1px' && heroAll.font === '15px' && heroAll.inputMinHeight === '86px', heroAll)
  check('hero placeholder text unchanged', heroAll?.placeholder === heroBase.placeholder, { before: heroBase?.placeholder, after: heroAll?.placeholder })
  check('hero keeps its own bottom spacing', heroAll?.rootPadBottom === '0px', heroAll?.rootPadBottom)

  // Type and send from the restyled hero composer; the active composer follows.
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('输入框重绘测试一')
  await page.keyboard.press('Enter')
  lastStep = 'send1'
  await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { timeout: 25000 })
  await page.waitForTimeout(700)
  const chatAll = await readComposer(page)
  check('conversation all marked', chatAll?.phase === 'active' && chatAll.marker === 'conversation', chatAll)
  check('conversation inline card is transparent', chatAll?.border === '0px' && chatAll.cardBg === 'rgba(0, 0, 0, 0)' && chatAll.cardDisplay === 'flex', chatAll)
  check('conversation input pill styled', chatAll?.scroll?.radius === '14px' && chatAll.scroll.border === '1px' && chatAll.scroll.minHeight === '40px' && chatAll.inputMinHeight === '24px', chatAll?.scroll)
  check('send button sits inside the pill', chatAll?.send !== null && chatAll?.scroll !== null
    && chatAll.send.left >= chatAll.scroll.left && chatAll.send.right <= chatAll.scroll.right
    && chatAll.send.top >= chatAll.scroll.top && chatAll.send.bottom <= chatAll.scroll.bottom, { send: chatAll?.send, scroll: chatAll?.scroll })
  check('send button vertically centred in pill', chatAll?.send !== null && chatAll?.scroll !== null
    && Math.abs((chatAll.send.top - chatAll.scroll.top) - (chatAll.scroll.bottom - chatAll.send.bottom)) <= 1,
    { topGap: chatAll?.send?.top - chatAll?.scroll?.top, bottomGap: chatAll?.scroll?.bottom - chatAll?.send?.bottom })
  check('toolbar row sits below the pill', chatAll?.tools !== null && chatAll?.controls !== null && chatAll?.scroll !== null
    && chatAll.tools.top >= chatAll.scroll.bottom && chatAll.controls.top >= chatAll.scroll.bottom, { tools: chatAll?.tools, controls: chatAll?.controls, scroll: chatAll?.scroll })
  check('model controls keep their full label width', chatAll?.controls !== null && chatAll.controls.width > 120, chatAll?.controls)
  check('model controls align to the pill right edge', chatAll?.controls !== null && chatAll?.scroll !== null
    && chatAll.scroll.right - chatAll.controls.right <= 4, { scrollRight: chatAll?.scroll?.right, controlsRight: chatAll?.controls?.right })
  check('conversation roomy gap', chatAll?.rootPadBottom === '16px', chatAll?.rootPadBottom)
  const styleProbe = await page.evaluate(() => {
    const resolve = (token) => {
      const el = document.createElement('span')
      el.style.color = `var(${token})`
      document.body.appendChild(el)
      const color = getComputedStyle(el).color
      el.remove()
      return color
    }
    const card = document.querySelector('[data-conversation-content][data-content-phase="active"] [data-composer-card]')
    const dock = document.querySelector('[data-composer-dock]')
    const add = card?.querySelector('[class*="_add"]')
    const primary = card?.querySelector('button[class*="_primary"]')
    const effort = card?.querySelector(':is([class*="_triggerEffort"], [class*="_triggerCaption"])')
    const pill = dock?.querySelector('[data-composer-stat] [class*="_pill"]')
    const meter = dock?.querySelector('[class*="_trigger"]')
    const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } }
    const cs = (el) => el ? getComputedStyle(el) : null
    return {
      link: resolve('--dsw-alias-link'),
      secondary: resolve('--dsw-alias-label-secondary'),
      secondaryAccent: resolve('--dsh-jing-secondary-accent'),
      dark: document.body.hasAttribute('data-ds-dark-theme'),
      add: rect(add), addRadius: cs(add)?.borderTopLeftRadius ?? null,
      primary: rect(primary), primaryRadius: cs(primary)?.borderTopLeftRadius ?? null,
      effortColor: cs(effort)?.color ?? null,
      pillColor: cs(pill)?.color ?? null,
      meterColor: cs(meter)?.color ?? null,
    }
  })
  check('add and primary buttons are compact rounded squares', styleProbe.add?.w === 28 && styleProbe.add?.h === 28 && styleProbe.addRadius === '8px'
    && styleProbe.primary?.w === 28 && styleProbe.primary?.h === 28 && styleProbe.primaryRadius === '8px', styleProbe)
  check('effort label uses palette secondary accent', styleProbe.effortColor !== null
    && styleProbe.effortColor === styleProbe.secondaryAccent, styleProbe)
  check('dock stats use readable text + calm context ramp', styleProbe.pillColor === styleProbe.secondary
    && styleProbe.meterColor === (styleProbe.dark ? 'rgb(111, 175, 115)' : 'rgb(70, 120, 78)'), styleProbe)
  const dockRow = await page.evaluate(() => {
    const root = document.querySelector('[data-dsh-jing-composer-root="conversation"]')
    if (!root) return null
    const card = root.querySelector('[data-composer-card]')
    const dock = root.querySelector(':scope > [data-composer-dock]')
    const tools = card?.querySelector('[class*="_tools"]')
    const controls = card?.querySelector('[class*="_standardControls"]')
    const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width) } }
    const d = rect(dock); const t = rect(tools); const c = rect(controls)
    return {
      inline: root.hasAttribute('data-dsh-jing-composer-dock-inline'),
      shift: root.style.getPropertyValue('--dsh-jing-composer-dock-shift'),
      dock: d, tools: t, controls: c,
      centerDiff: d && c ? Math.abs((d.top + d.bottom) / 2 - (c.top + c.bottom) / 2) : null,
    }
  })
  check('dock stats share the model-selector toolbar row', dockRow?.inline === true
    && dockRow.dock !== null && dockRow.tools !== null && dockRow.controls !== null
    && dockRow.dock.left >= dockRow.tools.right - 1 && dockRow.dock.right <= dockRow.controls.left + 1
    && dockRow.centerDiff <= 2, dockRow)
  const dockFallback = await page.evaluate(async () => {
    const wait = (ms = 380) => new Promise((resolve) => setTimeout(resolve, ms))
    const root = document.querySelector('[data-dsh-jing-composer-root="conversation"]')
    const card = root?.querySelector(':scope > [data-composer-card]')
    const dock = root?.querySelector(':scope > [data-composer-dock]')
    if (!root || !card || !dock) return null
    const prevMax = card.style.maxWidth
    card.style.maxWidth = '300px'
    await wait()
    const narrow = { inline: root.hasAttribute('data-dsh-jing-composer-dock-inline'), below: Math.round(dock.getBoundingClientRect().top) >= Math.round(card.getBoundingClientRect().bottom) }
    if (prevMax === '') card.style.removeProperty('max-width')
    else card.style.maxWidth = prevMax
    await wait()
    return { narrow, restored: root.hasAttribute('data-dsh-jing-composer-dock-inline') }
  })
  check('dock returns below the card when too narrow', dockFallback !== null
    && dockFallback.narrow.inline === false && dockFallback.narrow.below === true && dockFallback.restored === true, dockFallback)
  await page.screenshot({ path: path.join(SHOTS, 'composer-chat-roomy.png') })

  // Typing/sending still works in the restyled conversation composer.
  mock.setScenario('thinking-short')
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('输入框重绘测试二')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length >= 2, undefined, { timeout: 25000 })
  await page.waitForTimeout(600)
  const afterSend = await page.evaluate(() => ({
    users: document.querySelectorAll('[data-chat-flow-kind="user"]').length,
    value: (document.querySelector('[data-composer-input]')?.textContent ?? '').trim(),
  }))
  check('typing and sending still works', afterSend.users >= 2 && afterSend.value === '', afterSend)

  lastStep = 'chatCompact setPrefs'
  await setPrefs(page, { composerScope: 'all', composerBottomGap: 'compact' })
  const chatCompact = await readComposer(page)
  check('conversation compact gap', chatCompact?.phase === 'active' && chatCompact.marker === 'conversation' && chatCompact.rootPadBottom === '0px', chatCompact)

  lastStep = 'chatTheme setPrefs'
  await setPrefs(page, { composerScope: 'all', composerBottomGap: 'theme' })
  const chatTheme = await readComposer(page)
  check('conversation default gap is host 4px', chatTheme?.rootPadBottom === '4px', chatTheme)

  // Hot sync (no reload): gap changes update the root padding before the next paint.
  lastStep = 'hotRoomy'
  await storePrefs(page, { composerBottomGap: 'roomy' })
  const hotRoomy = await readComposer(page)
  check('gap hot-switches to roomy', hotRoomy?.rootPadBottom === '16px' && hotRoomy.marker === 'conversation', hotRoomy)
  await storePrefs(page, { composerBottomGap: 'compact' })
  const hotCompact = await readComposer(page)
  check('gap hot-switches to compact', hotCompact?.rootPadBottom === '0px' && hotCompact.marker === 'conversation', hotCompact)

  // Make the transcript scrollable, then leave the tail to show the follow button.
  lastStep = 'long turn'
  mock.setScenario('text-overflow')
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('准备滚动测试')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length >= 3, undefined, { timeout: 30000 })
  await page.waitForTimeout(700)
  await page.mouse.move(700, 300)
  await page.mouse.wheel(0, -800)
  await page.waitForTimeout(700)
  const arrowBefore = await page.evaluate(() => {
    const b = document.querySelector('[data-dsh-jing-follow-tail]')
    return b === null ? null : { bottom: b.getBoundingClientRect().bottom, padBottom: getComputedStyle(document.querySelector('[data-composer-card]').parentElement).paddingBottom }
  })
  check('jump-to-bottom button appears after scrolling up', arrowBefore !== null, arrowBefore)
  const arrowCenters = await page.evaluate(() => {
    const b = document.querySelector('[data-dsh-jing-follow-tail]')
    if (b === null) return null
    const center = (sel) => { const el = document.querySelector(sel); if (el === null) return null; const r = el.getBoundingClientRect(); return Math.round((r.left + r.width / 2) * 10) / 10 }
    return {
      button: center('[data-dsh-jing-follow-tail]'),
      flow: center('[data-conversation-scroll] [data-chat-flow]'),
      card: center('[data-composer-card]'),
      scroller: center('[data-conversation-scroll]'),
    }
  })
  check('jump-to-bottom button is centered on the conversation column, not the whole content canvas',
    arrowCenters !== null && arrowCenters.flow !== null && arrowCenters.card !== null
    && Math.abs(arrowCenters.button - arrowCenters.flow) <= 1
    && Math.abs(arrowCenters.button - arrowCenters.card) <= 1
    && (arrowCenters.scroller === null || arrowCenters.scroller === arrowCenters.flow || Math.abs(arrowCenters.button - arrowCenters.scroller) > 2), arrowCenters)
  await storePrefs(page, { composerBottomGap: 'roomy' })
  await page.waitForTimeout(450)
  const arrowAfter = await page.evaluate(() => {
    const b = document.querySelector('[data-dsh-jing-follow-tail]')
    return b === null ? null : { bottom: b.getBoundingClientRect().bottom, padBottom: getComputedStyle(document.querySelector('[data-composer-card]').parentElement).paddingBottom }
  })
  check('follow-tail button tracks composer seat gap', arrowBefore !== null && arrowAfter !== null
    && arrowAfter.padBottom === '16px' && Math.abs((arrowBefore.bottom - arrowAfter.bottom) - 16) <= 2, { arrowBefore, arrowAfter })
  const dockBarControl = await page.evaluate(async () => {
    const card = document.querySelector('[data-conversation-content][data-conversation-variant="main"] [data-composer-card]')
    const slot = card.closest('[data-conversation-content]').querySelector('[data-slot="conversation.input.dock"]')
    const status = document.querySelector('[data-dsh-jing-composer-status]')
    const prior = status?.style.display ?? null
    if (status) status.style.display = 'none'
    const wrap = document.createElement('div')
    wrap.style.display = 'contents'
    const bar = document.createElement('div')
    bar.setAttribute('data-suggestion-strip', '')
    bar.style.cssText = 'height:52px;width:300px;margin:0 auto 6px;border:1px solid #555;border-radius:10px;background:#222;'
    wrap.appendChild(bar)
    slot.appendChild(wrap)
    await new Promise((resolve) => setTimeout(resolve, 450))
    const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) } }
    const result = { arrow: R(document.querySelector('[data-dsh-jing-follow-tail]')), dockBar: R(bar) }
    bar.remove()
    if (status) status.style.display = prior ?? ''
    await new Promise((resolve) => setTimeout(resolve, 350))
    return result
  })
  check('desktop return-to-bottom button lifts above a visible input-dock suggestion strip',
    dockBarControl.arrow !== null && dockBarControl.dockBar !== null
    && dockBarControl.arrow.bottom <= dockBarControl.dockBar.top - 4, dockBarControl)
  await storePrefs(page, { composerBottomGap: 'theme' })

  // Conversation-only scope: active marked, embedded previews untouched.
  lastStep = 'convScope setPrefs'
  await setPrefs(page, { composerScope: 'conversation', composerBottomGap: 'theme' })
  const chatConvScope = await readComposer(page)
  check('conversation scope styles conversation', chatConvScope?.phase === 'active' && chatConvScope.marker === 'conversation' && chatConvScope.border === '0px' && chatConvScope.scroll?.radius === '14px', chatConvScope)
  const convTrigger = await page.evaluate(async () => {
    const card = document.querySelector('[data-conversation-content][data-content-phase="active"] [data-composer-card]')
    const input = card?.querySelector('[data-composer-input]')
    const scroll = card?.querySelector('[data-input-scroll]')
    if (!card || !input || !scroll) return null
    const wait = () => new Promise((resolve) => setTimeout(resolve, 260))
    input.setAttribute('aria-haspopup', 'menu')
    await wait()
    const during = {
      ring: getComputedStyle(card, '::after').display,
      borderStyle: getComputedStyle(scroll).borderTopStyle,
      borderColor: getComputedStyle(scroll).borderTopColor,
    }
    input.removeAttribute('aria-haspopup')
    await wait()
    const after = { ring: getComputedStyle(card, '::after').display, borderStyle: getComputedStyle(scroll).borderTopStyle }
    return { during, after }
  })
  check('conversation workspace trigger puts dashed ring on pill', convTrigger !== null
    && convTrigger.during.ring === 'none' && convTrigger.during.borderStyle === 'dashed' && convTrigger.after.borderStyle === 'solid', convTrigger)

  // Toolbar focus must not light the pill focus ring.
  const focusRing = await page.evaluate(async () => {
    const wait = () => new Promise((resolve) => setTimeout(resolve, 260))
    const card = document.querySelector('[data-conversation-content][data-content-phase="active"] [data-composer-card]')
    const scroll = card?.querySelector('[data-input-scroll]')
    const add = card?.querySelector('[class*="_tools"] button')
    if (!card || !scroll || !add) return null
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    await wait()
    const cs = getComputedStyle(scroll)
    const before = { border: cs.borderTopColor, shadow: cs.boxShadow }
    add.focus()
    await wait()
    const cf = getComputedStyle(scroll)
    const during = { border: cf.borderTopColor, shadow: cf.boxShadow, focused: document.activeElement === add }
    add.blur()
    await wait()
    return { before, during }
  })
  check('toolbar focus does not light pill ring', focusRing !== null && focusRing.during.focused === true
    && focusRing.before.border === focusRing.during.border && focusRing.before.shadow === focusRing.during.shadow, focusRing)

  // Larger host content font delta grows the pill's line height.
  const largeFont = await page.evaluate(async () => {
    const wait = () => new Promise((resolve) => setTimeout(resolve, 80))
    const card = document.querySelector('[data-conversation-content][data-content-phase="active"] [data-composer-card]')
    const input = card?.querySelector('[data-composer-input]')
    const placeholder = card?.querySelector('[data-composer-placeholder]')
    if (!card || !input) return null
    const base = getComputedStyle(input).lineHeight
    document.body.style.setProperty('--dsh-content-font-delta', '4px')
    await wait()
    const grown = { input: getComputedStyle(input).lineHeight, placeholder: placeholder ? getComputedStyle(placeholder).lineHeight : null }
    document.body.style.removeProperty('--dsh-content-font-delta')
    await wait()
    return { base, grown, restored: getComputedStyle(input).lineHeight }
  })
  check('pill line-height follows host font delta', largeFont !== null && largeFont.base === '24px'
    && largeFont.grown.input === '28px' && largeFont.grown.placeholder === '28px' && largeFont.restored === '24px', largeFont)

  // Row height changes are observed and keep the send button centred in the pill.
  const rowGrowth = await page.evaluate(async () => {
    const wait = (ms = 360) => new Promise((resolve) => setTimeout(resolve, ms))
    const card = document.querySelector('[data-conversation-content][data-content-phase="active"] [data-composer-card]')
    const row = card?.querySelector(':scope > [class*="_row"]')
    const scroll = card?.querySelector('[data-input-scroll]')
    const send = card?.querySelector('button[class*="_primary"]')
    if (!card || !row || !scroll || !send) return null
    const rect = (el) => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height) } }
    const before = { rowHeight: Math.round(row.getBoundingClientRect().height) }
    row.style.paddingBottom = '20px'
    await wait()
    const s = rect(scroll); const b = rect(send)
    const grown = {
      rowHeight: Math.round(row.getBoundingClientRect().height),
      rowVar: card.style.getPropertyValue('--dsh-jing-composer-row-h'),
      topGap: b.top - s.top,
      bottomGap: s.bottom - b.bottom,
    }
    row.style.removeProperty('padding-bottom')
    await wait()
    const restored = { rowHeight: Math.round(row.getBoundingClientRect().height), rowVar: card.style.getPropertyValue('--dsh-jing-composer-row-h') }
    return { before, grown, restored }
  })
  check('row observer tracks toolbar height changes', rowGrowth !== null
    && rowGrowth.grown.rowHeight === rowGrowth.before.rowHeight + 20
    && rowGrowth.grown.rowVar === `${rowGrowth.grown.rowHeight}px`
    && Math.abs(rowGrowth.grown.topGap - rowGrowth.grown.bottomGap) <= 1
    && rowGrowth.restored.rowVar === `${rowGrowth.restored.rowHeight}px`, rowGrowth)

  // Synthetic conversation card: dual primary buttons + attachment rail spacing.
  const synthetic = await page.evaluate(async () => {
    const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))
    const wrap = document.createElement('div')
    wrap.id = '__inline_composer_test'
    wrap.setAttribute('data-conversation-content', '')
    wrap.setAttribute('data-conversation-variant', 'main')
    wrap.setAttribute('data-content-phase', 'active')
    wrap.style.cssText = 'position:fixed;left:0;top:0;width:520px;height:200px;z-index:99999;background:#000;'
    wrap.innerHTML = `<div data-composer-seat><div data-composer-card style="position:relative;width:500px">
      <div data-slot="conversation.input.attachments"><div class="x_rail"></div></div>
      <div data-input-scroll><div data-composer-input></div></div>
      <div class="x_row"><div class="x_tools"></div><div class="x_trailing">
        <div class="x_standardControls"><button class="x_placeholderBtn"></button></div>
        <button class="x_primary" id="__p1" style="width:32px;height:32px"></button>
        <button class="x_primary" id="__p2" style="width:32px;height:32px"></button>
      </div></div>
    </div></div>`
    document.body.appendChild(wrap)
    await wait()
    const card = wrap.querySelector('[data-composer-card]')
    const scroll = wrap.querySelector('[data-input-scroll]')
    const rail = wrap.querySelector('.x_rail')
    const p1 = wrap.querySelector('#__p1')
    const p2 = wrap.querySelector('#__p2')
    const r1 = p1.getBoundingClientRect(); const r2 = p2.getBoundingClientRect()
    const hit1 = document.elementFromPoint(r1.left + r1.width / 2, r1.top + r1.height / 2)
    const hit2 = document.elementFromPoint(r2.left + r2.width / 2, r2.top + r2.height / 2)
    const result = {
      marker: card.getAttribute('data-dsh-jing-composer'),
      padRight: getComputedStyle(scroll).paddingRight,
      railMarginBottom: getComputedStyle(rail).marginBottom,
      p1Right: Math.round(r1.right), p2Right: Math.round(r2.right),
      hit1: hit1?.id ?? hit1?.tagName ?? null,
      hit2: hit2?.id ?? hit2?.tagName ?? null,
    }
    wrap.remove()
    await wait()
    return result
  })
  check('dual primary buttons do not overlap', synthetic !== null && synthetic.marker === 'conversation'
    && synthetic.p2Right - synthetic.p1Right >= 34 && synthetic.padRight === '82px'
    && synthetic.hit1 === '__p1' && synthetic.hit2 === '__p2', synthetic)
  check('attachment rail margin reset above pill', synthetic !== null && synthetic.railMarginBottom === '0px', synthetic)

  // Multiline draft keeps the host height cap while restyled. Use one bulk
  // insert: rapid synthetic Shift+Enter keystrokes trip a pre-existing host
  // Lexical/store warning (#185) even with this plugin's theme disabled.
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.insertText(Array.from({ length: 16 }, (_, i) => `line ${i + 1}`).join('\n'))
  await page.waitForTimeout(400)
  const draft = await page.evaluate(() => {
    const scroll = document.querySelector('[data-composer-input]')?.closest('[data-input-scroll]')
    const cap = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dsh-composer-text-max-height'))
      || Number.parseFloat(getComputedStyle(document.querySelector('[data-composer-card]')).getPropertyValue('--dsh-composer-text-max-height'))
      || 336
    return { height: scroll ? scroll.clientHeight : null, scrollHeight: scroll ? scroll.scrollHeight : null, cap }
  })
  check('multiline draft capped and scrollable', draft.height !== null && draft.cap > 0 && draft.height <= draft.cap + 1 && draft.scrollHeight > draft.height, draft)
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Backspace')
  await page.waitForTimeout(200)

  lastStep = 'embedded synthetic'
  await page.evaluate(() => {
    const wrap = document.createElement('div')
    wrap.id = '__embedded_composer_test'
    wrap.setAttribute('data-conversation-content', '')
    wrap.setAttribute('data-conversation-variant', 'embedded')
    wrap.setAttribute('data-content-phase', 'active')
    wrap.innerHTML = '<div data-composer-seat><div data-composer-card><div data-composer-input></div></div></div>'
    document.body.appendChild(wrap)
  })
  await page.waitForTimeout(300)
  const embeddedMarker = await page.evaluate(() => document.querySelector('#__embedded_composer_test [data-composer-card]')?.getAttribute('data-dsh-jing-composer'))
  check('embedded composer shares conversation treatment', embeddedMarker === 'conversation', embeddedMarker)
  await page.evaluate(() => document.querySelector('#__embedded_composer_test')?.remove())

  lastStep = 'heroScope setPrefs'
  await setPrefs(page, { composerScope: 'hero' })
  const chatHeroScope = await readComposer(page)
  check('hero scope leaves conversation unstyled', chatHeroScope?.phase === 'active' && chatHeroScope.marker === null && chatHeroScope.radius === chatHeroScope.hostRadius && chatHeroScope.rootPadBottom === '4px', chatHeroScope)

  // Start a new session to land on the hero page; conversation scope skips it.
  lastStep = 'new chat'
  const newChat = page.locator('button', { hasText: '新会话' }).first()
  if (await newChat.count() > 0) await newChat.click()
  await page.waitForFunction(() => document.querySelector('[data-conversation-content][data-content-phase="hero"] [data-composer-card]') !== null, undefined, { timeout: 15000 })
  await page.waitForTimeout(500)
  const heroHeroScope = await readComposer(page)
  check('hero scope styles hero', heroHeroScope?.phase === 'hero' && heroHeroScope.marker === 'hero' && heroHeroScope.radius === '18px' && heroHeroScope.inputMinHeight === '86px', heroHeroScope)

  // Hot scope switch on the hero page (no reload).
  lastStep = 'hot conv scope'
  await storePrefs(page, { composerScope: 'conversation' })
  const heroConvScope = await readComposer(page)
  check('conversation scope clears hero mark live', heroConvScope?.phase === 'hero' && heroConvScope.marker === null && heroConvScope.radius === heroConvScope.hostRadius, heroConvScope)
  lastStep = 'hot hero scope'
  await storePrefs(page, { composerScope: 'hero' })
  const heroOnly = await readComposer(page)
  check('hero scope restores hero mark live', heroOnly?.phase === 'hero' && heroOnly.marker === 'hero' && heroOnly.radius === '18px', heroOnly)

  // Workspace-trigger state: dashed picker frame shares the 18px radius and our solid border is hidden.
  lastStep = 'trigger'
  const trigger = await page.evaluate(async () => {
    const card = document.querySelector('[data-conversation-content][data-content-phase="hero"] [data-composer-card]')
    const input = card?.querySelector('[data-composer-input]')
    if (!card || !input) return null
    const wait = () => new Promise((resolve) => setTimeout(resolve, 260))
    const before = { radiusVar: getComputedStyle(card).getPropertyValue('--dsw-radius-panel').trim(), border: getComputedStyle(card).borderTopColor }
    input.setAttribute('aria-haspopup', 'menu')
    await wait()
    const during = { border: getComputedStyle(card).borderTopColor }
    input.removeAttribute('aria-haspopup')
    await wait()
    const after = { border: getComputedStyle(card).borderTopColor }
    return { before, during, after }
  })
  check('workspace trigger shares 18px radius and hides solid border', trigger !== null && trigger.before.radiusVar === '18px' && trigger.during.border === 'rgba(0, 0, 0, 0)' && trigger.after.border !== 'rgba(0, 0, 0, 0)', trigger)

  // Theme off removes the marks and styles even with scope all stored.
  // Running turn: stop tooltip shows one Esc keycap with a ×2 hint, not two Escs.
  lastStep = 'tooltip dedup'
  mock.setScenario('multi-tool-many')
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('提示快捷键测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-running]', { state: 'attached', timeout: 15000 })
  await page.waitForTimeout(200)
  await page.locator('[data-composer-card] button[class*="_primary"]').first().hover()
  await page.waitForTimeout(900)
  const tooltip = await page.evaluate(() => {
    const tips = [...document.querySelectorAll('[role="tooltip"]')].filter((el) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'
    })
    const tip = tips.find((el) => (el.textContent ?? '').includes('停止'))
    if (!tip) return null
    const keys = [...tip.querySelectorAll('kbd')].map((k) => ({
      text: k.textContent,
      display: getComputedStyle(k).display,
      after: getComputedStyle(k, '::after').content,
      repeat: k.getAttribute('data-dsh-jing-keycap-repeat'),
      dedup: k.hasAttribute('data-dsh-jing-keycap-dedup'),
    }))
    return { text: tip.textContent, keys }
  })
  check('stop tooltip collapses duplicate Esc into Esc ×2', tooltip !== null && tooltip.keys.length >= 2
    && tooltip.keys[0].display !== 'none' && tooltip.keys[0].after.includes('×2')
    && tooltip.keys[1].display === 'none', tooltip)
  await page.mouse.move(10, 10)
  await page.waitForFunction(() => document.querySelector('[data-chat-running]') === null, undefined, { timeout: 30000 })
  await page.waitForTimeout(400)

  lastStep = 'theme off setPrefs'
  await setPrefs(page, { themeEnabled: false, composerScope: 'all' })
  const themeOff = await readComposer(page)
  const themeOffCleanup = await page.evaluate(() => ({
    roots: document.querySelectorAll('[data-dsh-jing-composer-root]').length,
    rowVar: document.querySelector('[data-composer-card]')?.style.getPropertyValue('--dsh-jing-composer-row-h') ?? '',
    keycaps: document.querySelectorAll('[data-dsh-jing-keycap-dedup], [data-dsh-jing-keycap-repeat]').length,
  }))
  check('theme off clears composer restyle', themeOff?.marker === null && themeOff.bodyScope === null && themeOff.bodyGap === null && themeOff.radius === themeOff.hostRadius && themeOff.border === '0px', themeOff)
  check('theme off clears composer markers, row var and keycap marks', themeOffCleanup.roots === 0 && themeOffCleanup.rowVar === '' && themeOffCleanup.keycaps === 0, themeOffCleanup)
  check('no console errors', consoleErrors.length === 0, consoleErrors)
  fs.writeFileSync(path.join(SHOTS, 'composer-summary.json'), JSON.stringify({ checks, heroBase, heroAll, chatAll, chatCompact, chatTheme, chatHeroScope, heroOnly, themeOff, consoleErrors }, null, 2))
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
