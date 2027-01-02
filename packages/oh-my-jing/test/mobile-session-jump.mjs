/**
 * Mobile session jump e2e: builds a long session (28 short turns so the Host
 * windows history into pages), reloads, then verifies the four-key jump bar
 * (prev/next/top/bottom) on a 390px phone: visibility rules, 44px targets,
 * visible-band alignment, host history paging, pinned rapid presses, native
 * return-to-bottom handoff, selection hiding and the no-console-error gate.
 * Artifacts: .dsh/tmp/e2e/shots/mobile-session-jump-*.png.
 */
import fs from 'node:fs'
import path from 'node:path'
import { artifactDir } from './artifacts.mjs'
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { replaceHostPrefs } from './prefs-helper.mjs'

const SHOTS = artifactDir
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const mock = await startMockLlm()
let host
let browser
const clickSend = async (page) => {
  const primary = page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
  if (await primary.count() > 0) await primary.first().click()
  else await page.locator('[data-composer-card] button[class*="_primary"]').first().click()
}
const send = async (page, text, scenario) => {
  mock.setScenario(scenario)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type(text)
  await clickSend(page)
}

const readState = (page) => page.evaluate(() => {
  const scroller = document.querySelector('[data-conversation-scroll]')
  const flow = scroller?.querySelector('[data-chat-flow]') ?? null
  const bar = document.querySelector('[data-dsh-jing-session-jump]')
  const barRect = bar ? bar.getBoundingClientRect() : null
  const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
  const headerRect = header ? header.getBoundingClientRect() : null
  const scRect = scroller ? scroller.getBoundingClientRect() : null
  const bandTop = Math.max(scRect?.top ?? 0, headerRect?.height > 0 ? headerRect.bottom : 0)
  const rows = [...(flow?.querySelectorAll('[data-chat-anchor-key]') ?? [])].filter((el) => {
    if (!['user', 'steering', 'assistant-step', 'question-reply'].includes(el.getAttribute('data-chat-flow-kind'))) return false
    if (el.hasAttribute('data-turn-process-member') || el.getAttribute('data-chat-group-part') === 'reasoning') return false
    if (el.closest('[data-step-process-content], [hidden], [data-turn-process-hidden]') !== null) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  })
  const rowIndex = rows.findIndex((row) => row.getBoundingClientRect().bottom > bandTop + 4)
  const activeRow = rowIndex >= 0 ? rows[rowIndex] : null
  const hist = scroller?.querySelector('[data-chat-history]') ?? null
  const histButton = hist ? hist.querySelector('button') : null
  const native = document.querySelector('[data-dsh-jing-session-jump-native]')
  const card = [...document.querySelectorAll('[data-composer-card]')].filter((el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  }).sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0] ?? null
  const buttons = bar ? [...bar.querySelectorAll('button')].map((button) => {
    const r = button.getBoundingClientRect()
    return {
      action: button.getAttribute('data-dsh-jing-jump-action'),
      label: button.getAttribute('aria-label'),
      disabled: button.disabled,
      w: Math.round(r.width),
      h: Math.round(r.height),
      visible: r.width > 0 && r.height > 0,
    }
  }) : []
  return {
    scrollTop: Math.round(scroller?.scrollTop ?? -1),
    maxScroll: Math.round((scroller?.scrollHeight ?? 0) - (scroller?.clientHeight ?? 0)),
    rows: rows.length,
    rowIndex,
    rowKey: activeRow?.getAttribute('data-chat-anchor-key') ?? null,
    rowTop: activeRow ? Math.round(activeRow.getBoundingClientRect().top - bandTop) : null,
    bandTop: Math.round(bandTop),
    headerCollapsed: document.body.hasAttribute('data-dsh-jing-mobile-header'),
    barHidden: bar ? bar.hidden : null,
    bar: barRect ? { x: Math.round(barRect.x), right: Math.round(barRect.right), y: Math.round(barRect.y), bottom: Math.round(barRect.bottom), w: Math.round(barRect.width), h: Math.round(barRect.height) } : null,
    cardTop: card ? Math.round(card.getBoundingClientRect().top) : null,
    cardCenter: card ? Math.round((card.getBoundingClientRect().left + card.getBoundingClientRect().width / 2) * 10) / 10 : null,
    scrollerCenter: scRect ? Math.round(scRect.left + scRect.width / 2) : null,
    buttons,
    bodyVisibleAttr: document.body.hasAttribute('data-dsh-jing-session-jump-visible'),
    native: native ? { label: native.getAttribute('aria-label'), display: getComputedStyle(native).display } : null,
    hist: hist ? { status: hist.getAttribute('data-chat-history'), disabled: histButton?.disabled ?? null } : null,
    following: document.querySelector('[data-chat-following-tail]') !== null,
  }
})

const gestureScroll = (page, delta) => page.evaluate((dy) => {
  const scroller = document.querySelector('[data-conversation-scroll]')
  scroller.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'touch', clientX: 200, clientY: 400 }))
  scroller.dispatchEvent(new Event('touchstart', { bubbles: true }))
  scroller.dispatchEvent(new Event('touchmove', { bubbles: true }))
  scroller.scrollTop += dy
  scroller.dispatchEvent(new Event('scroll'))
  scroller.dispatchEvent(new Event('touchend', { bubbles: true }))
  scroller.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'touch' }))
}, delta).then(() => page.waitForTimeout(250))

const clickJump = (page, action) => page.evaluate((name) => {
  document.querySelector(`[data-dsh-jing-session-jump] button[data-dsh-jing-jump-action="${name}"]`).click()
}, action)

const waitAligned = async (page, expectedIndex, timeout = 4000) => {
  const started = Date.now()
  let lastScrollTop = null
  let stable = 0
  while (Date.now() - started < timeout) {
    const state = await readState(page)
    if (state.rowIndex === expectedIndex && state.rowTop !== null && Math.abs(state.rowTop - 12) <= 2) {
      if (lastScrollTop !== null && state.scrollTop === lastScrollTop) {
        stable += 1
        if (stable >= 2) return true
      } else {
        stable = 0
      }
      lastScrollTop = state.scrollTop
    } else {
      stable = 0
      lastScrollTop = null
    }
    await page.waitForTimeout(80)
  }
  return false
}

try {
  host = await startHost({ mockUrl: mock.url })
  browser = await launchBrowser()
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN', colorScheme: 'light' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await replaceHostPrefs(page, { composerScope: 'all' })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)

  // 28 short turns = 56 user/assistant messages, enough for the Host's
  // PAGE_MESSAGES=50 tail window to leave an older page.
  for (let index = 0; index < 28; index += 1) {
    await send(page, `长会话第 ${index + 1} 条消息`, 'text-fast')
    await page.waitForFunction((count) => (
      document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length >= count
      && document.querySelectorAll('[data-chat-running]').length === 0
      && document.querySelectorAll('[data-streaming]').length === 0
    ), index + 1, { timeout: 20000 })
  }
  await page.waitForTimeout(800)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForSelector('[data-chat-history]', { timeout: 15000 })
  await page.waitForTimeout(1500)

  const start = await readState(page)
  check('long session opens with a paged window and an older-history button', start.rows === 50 && start.hist?.status === 'idle' && start.hist?.disabled === false, start)
  check('jump bar starts hidden while following the tail', start.barHidden === true && start.following === true && start.native === null && start.bodyVisibleAttr === false, start)

  // Cross-page prev: jump to the first loaded row and press prev immediately so
  // the Host history button must load the older page; the bar must align to the
  // previous page's last visible message without bouncing back to the old anchor.
  const crossStart = await page.evaluate(() => {
    const scroller = document.querySelector('[data-conversation-scroll]')
    const flow = scroller.querySelector('[data-chat-flow]')
    const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
    const bandTop = Math.max(scroller.getBoundingClientRect().top, header ? header.getBoundingClientRect().bottom : 0)
    const rows = [...flow.querySelectorAll('[data-chat-anchor-key]')].filter((el) => {
      if (!['user', 'steering', 'assistant-step', 'question-reply'].includes(el.getAttribute('data-chat-flow-kind'))) return false
      if (el.hasAttribute('data-turn-process-member') || el.getAttribute('data-chat-group-part') === 'reasoning') return false
      if (el.closest('[data-step-process-content], [hidden], [data-turn-process-hidden]') !== null) return false
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    })
    const first = rows[0]
    scroller.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: 200, clientY: 400 }))
    scroller.scrollTop += first.getBoundingClientRect().top - bandTop - 12
    scroller.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: 'touch' }))
    document.querySelector('[data-dsh-jing-session-jump] button[data-dsh-jing-jump-action="prev"]').click()
    return { oldFirst: first.getAttribute('data-chat-anchor-key'), rows: rows.length }
  })
  const crossLoaded = await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length === 28, undefined, { timeout: 15000 }).then(() => true).catch(() => false)
  const crossAligned = await waitAligned(page, 5, 6000)
  await page.waitForTimeout(500)
  const cross = await readState(page)
  check('prev at the first loaded message loads the older page and aligns the previous visible row without bouncing',
    crossStart.rows === 50 && crossLoaded && crossAligned && cross.rows === 56 && cross.rowIndex === 5
    && Math.abs(cross.rowTop - 12) <= 2 && cross.hist?.disabled === true && cross.scrollTop > 0, { crossStart, cross })

  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForSelector('[data-chat-history]', { timeout: 15000 })
  await page.waitForTimeout(1500)
  const afterReload = await readState(page)
  check('reloading returns to the tail window with an older-history button', afterReload.rows === 50 && afterReload.hist?.status === 'idle' && afterReload.barHidden === true, afterReload)

  await gestureScroll(page, -700)
  const shown = await readState(page)
  const labels = Object.fromEntries(shown.buttons.map((button) => [button.action, button.label]))
  check('manual scroll up reveals the four-key jump bar and hides the host return-to-bottom button',
    shown.barHidden === false && shown.bodyVisibleAttr === true && shown.following === false
    && shown.buttons.length === 4 && shown.buttons.every((button) => button.w === 44 && button.h === 44 && button.visible)
    && shown.buttons.map((button) => button.action).join(',') === 'prev,next,top,bottom'
    && labels.prev === '上一条消息' && labels.next === '下一条消息' && labels.top === '回到顶部' && labels.bottom === '回到底部'
    && shown.native?.label === '回到底部' && shown.native?.display === 'none', shown)
  check('jump bar sits centred above the composer card', shown.bar !== null && shown.cardTop !== null && shown.cardCenter !== null
    && shown.bar.bottom <= shown.cardTop && shown.bar.x >= 0 && shown.bar.right <= 390
    && Math.abs((shown.bar.x + shown.bar.w / 2) - shown.cardCenter) <= 1, shown)
  const dockBarOn = await page.evaluate(async () => {
    const card = document.querySelector('[data-conversation-content][data-conversation-variant="main"] [data-composer-card]')
    const slot = card.closest('[data-conversation-content]').querySelector('[data-slot="conversation.input.dock"]')
    const wrap = document.createElement('div')
    wrap.style.display = 'contents'
    const bar = document.createElement('div')
    bar.setAttribute('data-suggestion-strip', '')
    bar.style.cssText = 'height:52px;width:300px;margin:0 auto 6px;border:1px solid #555;border-radius:10px;background:#222;'
    wrap.appendChild(bar)
    slot.appendChild(wrap)
    await new Promise((resolve) => setTimeout(resolve, 450))
    const R = (el) => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) } }
    const jump = document.querySelector('[data-dsh-jing-session-jump]:not([hidden])')
    const result = { jump: jump ? R(jump) : null, dockBar: R(bar) }
    return result
  })
  check('jump bar lifts above a visible input-dock suggestion strip instead of covering it',
    dockBarOn.jump !== null && dockBarOn.dockBar !== null
    && dockBarOn.jump.bottom <= dockBarOn.dockBar.top - 4, dockBarOn)
  await page.evaluate(() => { document.querySelector('[data-suggestion-strip]')?.remove() })
  await page.waitForTimeout(350)
  await page.screenshot({ path: path.join(SHOTS, 'mobile-session-jump-visible.png') })

  // Opening the phone sidebar drawer hides the bar; closing it restores it.
  await page.locator('[data-sidebar-opener]').first().click()
  await page.waitForTimeout(400)
  const sidebarOpen = await readState(page)
  check('opening the phone sidebar drawer hides the jump bar', sidebarOpen.barHidden === true && sidebarOpen.bodyVisibleAttr === false, sidebarOpen)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  const sidebarClosed = await readState(page)
  check('closing the phone sidebar drawer restores the jump bar', sidebarClosed.barHidden === false && sidebarClosed.bodyVisibleAttr === true, sidebarClosed)

  // prev/next align the adjacent message to the visible band top + 12px.
  const beforePrev = await readState(page)
  await clickJump(page, 'prev')
  const prevAligned = await waitAligned(page, beforePrev.rowIndex - 1)
  const afterPrev = await readState(page)
  check('prev aligns the previous message 12px below the visible band top',
    prevAligned && afterPrev.rowIndex === beforePrev.rowIndex - 1 && Math.abs(afterPrev.rowTop - 12) <= 2
    && afterPrev.scrollTop < beforePrev.scrollTop && afterPrev.headerCollapsed === false, { beforePrev, afterPrev })

  // A recent touchmove makes the header eligible to collapse on scroll-up
  // gestures; programmatic next jumps must suppress that collapse.
  await page.evaluate(() => document.dispatchEvent(new Event('touchmove', { bubbles: true })))
  await clickJump(page, 'next')
  const nextAligned = await waitAligned(page, afterPrev.rowIndex + 1)
  await page.waitForTimeout(300)
  const afterNext = await readState(page)
  check('next aligns the following message and keeps the header expanded during programmatic scroll',
    nextAligned && afterNext.rowIndex === afterPrev.rowIndex + 1 && Math.abs(afterNext.rowTop - 12) <= 2
    && afterNext.scrollTop > afterPrev.scrollTop && afterNext.headerCollapsed === false, { afterPrev, afterNext })

  // Two rapid prev presses must step two messages using the pinned target.
  await page.evaluate(() => {
    const prev = document.querySelector('[data-dsh-jing-session-jump] button[data-dsh-jing-jump-action="prev"]')
    prev.click()
    prev.click()
  })
  const rapidAligned = await waitAligned(page, afterNext.rowIndex - 2)
  const afterRapid = await readState(page)
  check('rapid prev presses step through consecutive messages from the pinned anchor',
    rapidAligned && afterRapid.rowIndex === afterNext.rowIndex - 2 && Math.abs(afterRapid.rowTop - 12) <= 2, { afterNext, afterRapid })

  // Collapse the header with a user downward swipe, then press top: the top
  // jump must expand the header even inside the programmatic suppress window.
  await page.waitForTimeout(1000)
  await page.evaluate(() => {
    const scroller = document.querySelector('[data-conversation-scroll]')
    document.dispatchEvent(new Event('touchmove', { bubbles: true }))
    scroller.scrollTop += 160
    scroller.dispatchEvent(new Event('scroll'))
  })
  await page.waitForTimeout(350)
  const collapsed = await readState(page)
  check('downward swipe collapses the phone header before top is pressed', collapsed.headerCollapsed === true, collapsed)

  // Top scrolls to the very start; the Host then auto-loads the older page.
  await clickJump(page, 'top')
  await page.waitForFunction(() => document.querySelector('[data-conversation-scroll]')?.scrollTop === 0, undefined, { timeout: 5000 }).catch(() => {})
  await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length === 28, undefined, { timeout: 15000 }).catch(() => {})
  await page.waitForTimeout(600)
  const top = await readState(page)
  check('top returns to scrollTop 0, loads the older page, expands the header and disables top/prev at the start',
    top.scrollTop === 0 && top.rows === 56 && top.rowIndex === 0 && top.hist?.disabled === true
    && top.headerCollapsed === false
    && top.buttons.find((b) => b.action === 'top')?.disabled === true
    && top.buttons.find((b) => b.action === 'prev')?.disabled === true, top)

  // Selection mode hides the bar and hands the native button back.
  await page.evaluate(() => document.documentElement.setAttribute('data-dsh-jing-selecting', ''))
  await page.waitForTimeout(250)
  const selecting = await readState(page)
  check('text selection hides the jump bar and restores the host return-to-bottom button',
    selecting.barHidden === true && selecting.bodyVisibleAttr === false
    && selecting.native !== null && selecting.native.display !== 'none', selecting)
  await page.evaluate(() => document.documentElement.removeAttribute('data-dsh-jing-selecting'))
  await page.waitForTimeout(250)
  const restored = await readState(page)
  check('leaving selection shows the jump bar again', restored.barHidden === false && restored.bodyVisibleAttr === true, restored)

  // Bottom hands back to the Host: following resumes, bar hides, native button is gone.
  await clickJump(page, 'bottom')
  await page.waitForFunction(() => document.querySelector('[data-chat-following-tail]') !== null, undefined, { timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(500)
  const bottom = await readState(page)
  check('bottom restores tail following, hides the bar and removes the native button',
    bottom.following === true && bottom.barHidden === true && bottom.bodyVisibleAttr === false
    && bottom.native === null && bottom.scrollTop >= bottom.maxScroll - 2, bottom)
  await page.screenshot({ path: path.join(SHOTS, 'mobile-session-jump-bottom.png') })

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.waitForTimeout(500)
  const desktop = await page.evaluate(() => ({
    mobile: document.body.hasAttribute('data-dsh-jing-mobile'),
    bar: document.querySelector('[data-dsh-jing-session-jump]') !== null,
    nativeMarked: document.querySelector('[data-dsh-jing-session-jump-native]') !== null,
    visibleAttr: document.body.hasAttribute('data-dsh-jing-session-jump-visible'),
  }))
  check('leaving the phone breakpoint removes the jump bar and its markers',
    desktop.mobile === false && desktop.bar === false && desktop.nativeMarked === false && desktop.visibleAttr === false, desktop)

  check('no console errors', consoleErrors.length === 0, consoleErrors)
  await context.close()
} catch (error) {
  console.error('ERROR', error)
  consoleErrors.push(`test error: ${error.message}`)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  await mock.stop?.()
}
const failed = checks.filter((c) => !c.ok)
const passed = failed.length === 0 && checks.length > 0 && consoleErrors.length === 0
console.log(JSON.stringify({ ok: passed, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
if (!passed) process.exitCode = 1
