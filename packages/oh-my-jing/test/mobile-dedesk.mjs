/**
 * Mobile de-desktopification e2e: S4a mobile token skeleton + S0 bottom sheet
 * base and the S1 "more" entry (readonly stats sheet).
 * Artifacts: .dsh/tmp/e2e/shots/mobile-dedesk-*.png.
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

const openMobile = async (browser, host, { width = 390, height = 844, prefs = {} } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(400)
  await replaceHostPrefs(page, { composerScope: 'all', ...prefs })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(400)
  return { context, page }
}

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

const readSheet = (page) => page.evaluate(() => {
  const sheet = document.querySelector('[data-dsh-jing-sheet]')
  if (!sheet) return null
  const r = sheet.getBoundingClientRect()
  const style = getComputedStyle(sheet)
  const backdrop = document.querySelector('[data-dsh-jing-sheet-backdrop]')
  const layer = document.querySelector('[data-dsh-jing-sheet-layer]')
  const lr = layer?.getBoundingClientRect()
  const bodyStyle = getComputedStyle(document.body)
  return {
    layerRect: lr ? { x: Math.round(lr.x), y: Math.round(lr.y), w: Math.round(lr.width), h: Math.round(lr.height), bottom: Math.round(lr.bottom) } : null,
    vvTop: bodyStyle.getPropertyValue('--dsh-jing-vv-top').trim(),
    vvHeight: bodyStyle.getPropertyValue('--dsh-jing-vv-height').trim(),
    vvAttr: document.body.hasAttribute('data-dsh-jing-vv'),
    count: document.querySelectorAll('[data-dsh-jing-sheet]').length,
    role: sheet.getAttribute('role'),
    modal: sheet.getAttribute('aria-modal'),
    title: sheet.querySelector('.dsh-jing-sheet-title')?.textContent ?? null,
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), right: Math.round(r.right) },
    radiusTop: parseFloat(style.borderTopLeftRadius),
    maxHeight: style.maxHeight,
    hasGrabber: sheet.querySelector('.dsh-jing-sheet-grabber') !== null,
    closeLabel: sheet.querySelector('[data-dsh-jing-sheet-close]')?.getAttribute('aria-label') ?? null,
    closeSize: (() => { const b = sheet.querySelector('[data-dsh-jing-sheet-close]')?.getBoundingClientRect(); return b ? { w: Math.round(b.width), h: Math.round(b.height) } : null })(),
    stats: [...sheet.querySelectorAll('[data-dsh-jing-sheet-stats] .dsh-jing-sheet-stat')].map((row) => [row.querySelector('dt')?.textContent ?? '', row.querySelector('dd')?.textContent ?? '']),
    hasBackdrop: backdrop !== null,
    docW: document.documentElement.scrollWidth,
    vw: innerWidth,
    vh: innerHeight,
    activeTag: document.activeElement?.tagName ?? null,
    activeIsSheet: document.activeElement === sheet,
  }
})

const moreInfo = (page) => page.evaluate(() => {
  const btn = document.querySelector('[data-dsh-jing-mobile-more]')
  if (!btn) return null
  const r = btn.getBoundingClientRect()
  const center = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2))
  const edge = document.elementFromPoint(Math.round(r.left) - 4, Math.round(r.top + r.height / 2))
  return {
    label: btn.getAttribute('aria-label'),
    visible: r.width > 0 && r.height > 0,
    inComposer: Boolean(btn.closest('[data-composer-card]')),
    size: { w: Math.round(r.width), h: Math.round(r.height) },
    labelIsSelf: center === btn || btn.contains(center),
    hitAreaExtended: edge === btn || btn.contains(edge),
  }
})

const mock = await startMockLlm()
let host
let browser
try {
  host = await startHost({ mockUrl: mock.url })
  browser = await launchBrowser()

  // 390x844 phone: tokens, phone marker, more button, sheet basics
  {
    const { context, page } = await openMobile(browser, host)
    const tokens = await page.evaluate(() => {
      const s = getComputedStyle(document.body)
      return {
        marked: document.body.hasAttribute('data-oh-my-jing') && document.body.hasAttribute('data-dsh-jing-mobile'),
        spaceLg: s.getPropertyValue('--dsh-jing-m-space-lg').trim(),
        spaceXl: s.getPropertyValue('--dsh-jing-m-space-xl').trim(),
        radiusLg: s.getPropertyValue('--dsh-jing-m-radius-lg').trim(),
        contentBlur: s.getPropertyValue('--dsh-jing-m-content-blur').trim(),
        durationBase: s.getPropertyValue('--dsh-jing-m-duration-base').trim(),
        ease: s.getPropertyValue('--dsh-jing-m-ease-standard').trim(),
        sheetMax: s.getPropertyValue('--dsh-jing-m-sheet-max-height').trim(),
      }
    })
    check('390: phone marker and token skeleton are present', tokens.marked && tokens.spaceLg === '16px' && tokens.spaceXl === '24px'
      && tokens.radiusLg === '16px' && tokens.contentBlur === 'none' && tokens.durationBase === '220ms'
      && tokens.ease !== '' && tokens.sheetMax === 'min(55dvh, 440px)', tokens)

    await send(page, '手机端更多信息', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
    await page.waitForTimeout(500)
    const glass = await page.evaluate(() => {
      const panel = document.querySelector('.dsh-jing-flow-panel')
      const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
      return panel && header ? { panel: getComputedStyle(panel).backdropFilter, header: getComputedStyle(header).backdropFilter } : null
    })
    check('390: phone content panel drops backdrop blur while header keeps material',
      glass !== null && glass.panel === 'none' && glass.header !== 'none', glass)
    const panelShape = await page.evaluate(() => {
      const panel = document.querySelector('.dsh-jing-flow-panel')
      const col = document.querySelector('[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])')
      if (!panel || !col) return null
      const r = panel.getBoundingClientRect(); const cs = getComputedStyle(panel)
      return {
        vw: innerWidth, x: Math.round(r.x), w: Math.round(r.width), right: Math.round(r.right),
        colW: Math.round(col.getBoundingClientRect().width),
        border: cs.borderTopWidth, radius: cs.borderTopLeftRadius,
      }
    })
    check('390: conversation panel is full-bleed without a rounded frame',
      panelShape !== null && panelShape.x === 0 && Math.abs(panelShape.w - panelShape.colW) <= 1
      && panelShape.right >= panelShape.vw - 8 && panelShape.border === '0px' && panelShape.radius === '0px', panelShape)
    const surfaceGlass = await page.evaluate(() => {
      const el = document.createElement('div')
      el.setAttribute('data-dsh-jing-question-surface', '')
      document.body.appendChild(el)
      const value = getComputedStyle(el).backdropFilter
      el.remove()
      return { value, cardAttr: document.body.hasAttribute('data-dsh-jing-question-card') }
    })
    check('390: light question surface drops backdrop blur on phones', surfaceGlass.cardAttr && surfaceGlass.value === 'none', surfaceGlass)

    const headerLayout = await page.evaluate(() => {
      const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) } }
      const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
      const leading = document.querySelector('[data-shell-leading]')
      const title = header?.querySelector('[class*="_titleCluster"]')
      const toggle = document.querySelector('[data-session-panel-toggle]')
      const parts = toggle ? [...toggle.children].filter((el) => String(el.className).includes('_part')).map((el) => ({ collapsed: el.hasAttribute('data-collapsed'), width: Math.round(el.getBoundingClientRect().width) })) : []
      const glyph = toggle ? toggle.querySelector(':scope > [class*="_glyph"]') : null
      const preset = header?.querySelector('[class*="_headerActions"] [class*="_label"]')
      const crumbs = header?.querySelector('[class*="_crumbs"]')
      return { leading: R(leading), title: R(title), toggle: R(toggle), parts, glyphColumns: glyph ? getComputedStyle(glyph).gridTemplateColumns : null, glyphCollapsed: glyph?.hasAttribute('data-collapsed') ?? null, preset: R(preset), crumbs: R(crumbs) }
    })
    check('390: header title clears the sidebar opener and the idle panel toggle stays icon-sized',
      headerLayout.leading !== null && headerLayout.title !== null && headerLayout.leading.right <= headerLayout.title.x
      && headerLayout.toggle !== null && headerLayout.toggle.w <= 32
      && headerLayout.parts.every((part) => part.collapsed && part.width === 0)
      && headerLayout.glyphColumns !== null && headerLayout.glyphColumns !== '0fr' && headerLayout.glyphCollapsed === false
      && headerLayout.preset !== null && headerLayout.preset.w <= 32
      && headerLayout.title.w >= 160 && headerLayout.crumbs !== null && headerLayout.crumbs.w >= 90, headerLayout)
    const islandRestore = await page.evaluate(() => {
      const toggle = document.querySelector('[data-session-panel-toggle]')
      const glyph = toggle?.querySelector(':scope > [class*="_glyph"]')
      const part = toggle ? [...toggle.children].find((el) => String(el.className).includes('_part')) : null
      if (!toggle || !glyph || !part) return null
      const state = { glyph: glyph.hasAttribute('data-collapsed'), part: part.hasAttribute('data-collapsed'), running: toggle.hasAttribute('data-running') }
      glyph.setAttribute('data-collapsed', '')
      part.removeAttribute('data-collapsed')
      toggle.setAttribute('data-running', '')
      return state
    })
    await page.waitForTimeout(500)
    const island = await page.evaluate(() => {
      const toggle = document.querySelector('[data-session-panel-toggle]')
      const glyph = toggle?.querySelector(':scope > [class*="_glyph"]')
      const part = toggle ? [...toggle.children].find((el) => String(el.className).includes('_part')) : null
      const r = toggle?.getBoundingClientRect()
      const icon = part?.querySelector(':scope > * [class*="_icon"]')
      return {
        width: r ? Math.round(r.width) : null,
        glyphWidth: glyph ? Math.round(glyph.getBoundingClientRect().width) : null,
        partWidth: part ? Math.round(part.getBoundingClientRect().width) : null,
        iconVisible: icon ? getComputedStyle(icon).visibility !== 'hidden' && icon.getBoundingClientRect().width > 0 : null,
        running: toggle?.hasAttribute('data-running') ?? null,
      }
    })
    check('390: running work swaps the idle glyph for the compact source icon island',
      islandRestore !== null && island.width !== null && island.width > 28 && island.width <= 64
      && island.glyphWidth === 0 && island.partWidth > 0 && island.iconVisible === true && island.running === true, { islandRestore, island })
    if (islandRestore !== null) {
      await page.evaluate((state) => {
        const toggle = document.querySelector('[data-session-panel-toggle]')
        const glyph = toggle?.querySelector(':scope > [class*="_glyph"]')
        const part = toggle ? [...toggle.children].find((el) => String(el.className).includes('_part')) : null
        if (!toggle || !glyph || !part) return
        if (state.glyph) glyph.setAttribute('data-collapsed', ''); else glyph.removeAttribute('data-collapsed')
        if (state.part) part.setAttribute('data-collapsed', ''); else part.removeAttribute('data-collapsed')
        if (state.running) toggle.setAttribute('data-running', ''); else toggle.removeAttribute('data-running')
      }, islandRestore)
      await page.waitForTimeout(500)
    }
    const pwa = await page.evaluate(async () => {
      const res = await fetch(new URL('manifest.webmanifest', document.baseURI))
      const manifest = await res.json()
      const meta = (name) => document.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? null
      return {
        status: res.status, ct: res.headers.get('content-type'), cache: res.headers.get('cache-control'),
        manifest,
        bar: meta('apple-mobile-web-app-status-bar-style'), capable: meta('apple-mobile-web-app-capable'),
        themeColors: document.querySelectorAll('meta[name="theme-color"]').length,
      }
    })
    check('390: PWA manifest route serves theme colours anonymously and head meta is injected once',
      pwa.status === 200 && (pwa.ct ?? '').includes('application/manifest+json') && pwa.cache === 'no-cache'
      && pwa.manifest.name === 'DeepSeek Harness' && pwa.manifest.display === 'standalone'
      && pwa.manifest.icons?.length === 3 && pwa.manifest.background_color === '#DDE3EE' && pwa.manifest.theme_color === '#DDE3EE'
      && pwa.bar === 'default' && pwa.capable === 'yes' && pwa.themeColors === 1, pwa)

    const before = await moreInfo(page)
    check('390: more button renders in the composer tool row on phones', before !== null && before.visible && before.inComposer
      && before.label === '更多会话信息' && before.labelIsSelf && before.hitAreaExtended, before)

    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.waitForTimeout(400)
    const sheet = await readSheet(page)
    check('390: bottom sheet opens as a modal dialog with title, stats, close and backdrop', sheet !== null && sheet.count === 1
      && sheet.role === 'dialog' && sheet.modal === 'true' && sheet.title === '会话信息'
      && sheet.hasGrabber && sheet.hasBackdrop && sheet.closeLabel === '关闭' && sheet.stats.length > 0
      && sheet.stats.some(([label, value]) => label !== '' && value !== ''), sheet)
    check('390: sheet sits at the bottom, inside the viewport and within the 55dvh/440px cap',
      sheet !== null && sheet.rect.w <= sheet.vw && sheet.rect.x >= 0 && sheet.rect.right <= sheet.vw + 1
      && Math.abs(sheet.rect.bottom - sheet.vh) <= 1 && sheet.rect.h <= 440 + 1 && sheet.rect.h <= Math.round(sheet.vh * 0.55) + 1
      && sheet.docW <= sheet.vw && sheet.radiusTop === 16 && sheet.closeSize.w >= 44 && sheet.closeSize.h >= 44, sheet)
    const origin = await page.evaluate(() => {
      const sheetEl = document.querySelector('[data-dsh-jing-sheet]')
      const trigger = document.querySelector('[data-dsh-jing-mobile-more]')
      if (!sheetEl || !trigger) return null
      const sr = sheetEl.getBoundingClientRect()
      const tr = trigger.getBoundingClientRect()
      const style = getComputedStyle(sheetEl)
      return { originX: parseFloat(style.transformOrigin.split(' ')[0]), expected: tr.left + tr.width / 2 - sr.left, animation: style.animationName }
    })
    check('390: sheet expands from its trigger corner with the sheet-in animation',
      origin !== null && Math.abs(origin.originX - origin.expected) <= 2 && origin.animation === 'dsh-jing-sheet-in', origin)
    const coloredStats = await page.evaluate(() => [...document.querySelectorAll('[data-dsh-jing-sheet-stats] dd[data-dsh-jing-stat-colored]')].map((el) => ({ key: el.parentElement?.getAttribute('data-dsh-jing-stat'), color: getComputedStyle(el).color, text: el.textContent })))
    check('390: session info sheet keeps the theme dynamic value colours', coloredStats.length >= 1
      && coloredStats.every((row) => row.color !== 'rgb(0, 0, 0)' && row.text !== ''), coloredStats)
    await page.screenshot({ path: path.join(SHOTS, 'mobile-dedesk-sheet.png') })

    await page.locator('[data-dsh-jing-sheet-close]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    await page.waitForTimeout(80)
    const restored = await page.evaluate(() => document.activeElement?.hasAttribute('data-dsh-jing-mobile-more') === true)
    check('390: closing the sheet restores focus to its trigger', restored)

    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    check('390: Escape closes the sheet', true)

    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.locator('[data-dsh-jing-sheet-backdrop]').click({ position: { x: 8, y: 8 } })
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    check('390: backdrop click closes the sheet', true)

    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.evaluate(() => document.querySelector('[data-dsh-jing-mobile-more]').click())
    await page.waitForTimeout(120)
    const replaced = await readSheet(page)
    check('390: the sheet host keeps a single layer when reopened', replaced !== null && replaced.count === 1, replaced)
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })

    // S1: single-row header, hidden dock, running row compact, scroll collapse/restore
    const dockHidden = await page.evaluate(() => {
      const dock = document.querySelector('[data-composer-dock]')
      return dock === null ? true : getComputedStyle(dock).display === 'none'
    })
    check('390: dock statistics are hidden on phones', dockHidden)
    await page.evaluate(async () => {
      const el = document.querySelector('[data-conversation-scroll]')
      if (el) el.scrollTop = 0
      await new Promise((resolve) => setTimeout(resolve, 260))
    })
    const headerCompact = await page.evaluate(() => {
      const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
      const tabs = header?.querySelector('[class*="_tabs"]')
      const hr = header?.getBoundingClientRect()
      const tr = tabs?.getBoundingClientRect()
      return hr && tr ? { h: Math.round(hr.height), bottom: Math.round(hr.bottom), tabsIn: tr.top >= hr.top - 1 && tr.bottom <= hr.bottom + 1, tabsW: Math.round(tr.width) } : null
    })
    check('390: mobile header is a single ≤48px row with view tabs folded into the row/host more menu',
      headerCompact !== null && headerCompact.h > 0 && headerCompact.h <= 48 && headerCompact.tabsIn, headerCompact)

    const headerAnim = await page.evaluate(async () => {
      const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
      const leading = document.querySelector('[data-shell-leading]')
      if (!header) return null
      const read = () => {
        const hcs = getComputedStyle(header)
        const lcs = leading ? getComputedStyle(leading) : null
        return {
          h: +header.getBoundingClientRect().height.toFixed(1), opacity: +Number(hcs.opacity).toFixed(2), transform: hcs.transform,
          leadingOpacity: leading ? +Number(lcs.opacity).toFixed(2) : null, leadingTransform: leading ? lcs.transform : null,
        }
      }
      const before = read()
      document.body.setAttribute('data-dsh-jing-mobile-header', 'collapsed')
      await new Promise((resolve) => setTimeout(resolve, 80))
      const mid = read()
      const collapsed = read()
      document.body.removeAttribute('data-dsh-jing-mobile-header')
      await new Promise((resolve) => setTimeout(resolve, 360))
      const after = read()
      return {
        before, mid, after,
        headerTransition: getComputedStyle(header).transitionProperty,
        leadingTransition: leading ? getComputedStyle(leading).transitionProperty : null,
      }
    })
    check('390: header and sidebar opener animate between shown and collapsed states without shifting',
      headerAnim !== null
      && /height/.test(headerAnim.headerTransition) && /opacity/.test(headerAnim.headerTransition)
      && !/transform/.test(headerAnim.headerTransition)
      && headerAnim.leadingTransition !== null && /opacity/.test(headerAnim.leadingTransition) && !/transform/.test(headerAnim.leadingTransition)
      && headerAnim.mid.h > 1 && headerAnim.mid.h < headerAnim.before.h - 1
      && headerAnim.mid.opacity > 0.01 && headerAnim.mid.opacity < 0.99
      && headerAnim.mid.transform === 'none'
      && (headerAnim.mid.leadingOpacity === null || (headerAnim.mid.leadingOpacity > 0.01 && headerAnim.mid.leadingOpacity < 0.99))
      && (headerAnim.mid.leadingTransform === null || headerAnim.mid.leadingTransform === 'none')
      && headerAnim.after.h >= headerAnim.before.h - 1 && headerAnim.after.opacity === 1
      && (headerAnim.after.leadingOpacity === null || headerAnim.after.leadingOpacity === 1), headerAnim)

    await send(page, '长回答用于滚动测试', 'reply-longer')
    await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length >= 2, null, { timeout: 30000 })
    await page.waitForTimeout(600)
    const scrollInfo = await page.evaluate(async () => {
      const el = document.querySelector('[data-conversation-scroll]')
      if (!el) return null
      const flow = el.querySelector('[data-chat-flow]')
      const flowDocTop = () => flow ? Math.round((flow.getBoundingClientRect().top + el.scrollTop) * 10) / 10 : null
      const max = el.scrollHeight - el.clientHeight
      const flowTopBefore = flowDocTop()
      el.scrollTop = 0
      await new Promise((resolve) => setTimeout(resolve, 120))
      for (let i = 0; i < 14; i += 1) {
        document.dispatchEvent(new Event('touchmove', { bubbles: true }))
        el.scrollTop = Math.min(max, el.scrollTop + 20)
        await new Promise((resolve) => setTimeout(resolve, 35))
      }
      await new Promise((resolve) => setTimeout(resolve, 360))
      const collapsedAttr = document.body.getAttribute('data-dsh-jing-mobile-header')
      const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
      const collapsedH = header ? Math.round(header.getBoundingClientRect().height) : null
      const flowTopCollapsed = flowDocTop()
      const collapseOpacity = header ? getComputedStyle(header).opacity : null
      const leading = document.querySelector('[data-shell-leading]')
      const leadingCollapsed = leading ? { opacity: getComputedStyle(leading).opacity, pointer: getComputedStyle(leading).pointerEvents } : null
      await new Promise((resolve) => setTimeout(resolve, 260))
      for (let i = 0; i < 5; i += 1) {
        document.dispatchEvent(new Event('touchmove', { bubbles: true }))
        el.scrollTop = Math.max(0, el.scrollTop - 10)
        await new Promise((resolve) => setTimeout(resolve, 35))
      }
      await new Promise((resolve) => setTimeout(resolve, 360))
      const expandedAttr = document.body.getAttribute('data-dsh-jing-mobile-header')
      const expandedH = header ? Math.round(header.getBoundingClientRect().height) : null
      const flowTopExpanded = flowDocTop()
      const leadingExpanded = leading ? { opacity: getComputedStyle(leading).opacity, pointer: getComputedStyle(leading).pointerEvents } : null
      return { max: Math.round(max), collapsedAttr, collapsedH, collapseOpacity, leadingCollapsed, expandedAttr, expandedH, leadingExpanded, flowTopBefore, flowTopCollapsed, flowTopExpanded }
    })
    check('390: scrolling down collapses the header and sidebar opener together, scrolling up restores both',
      scrollInfo !== null && scrollInfo.max >= 140 && scrollInfo.collapsedAttr === 'collapsed'
      && scrollInfo.collapsedH === 0 && scrollInfo.collapseOpacity === '0'
      && (scrollInfo.leadingCollapsed === null || (scrollInfo.leadingCollapsed.opacity === '0' && scrollInfo.leadingCollapsed.pointer === 'none'))
      && scrollInfo.expandedAttr === null && scrollInfo.expandedH === 48
      && (scrollInfo.leadingExpanded === null || (scrollInfo.leadingExpanded.opacity === '1' && scrollInfo.leadingExpanded.pointer !== 'none'))
      && scrollInfo.flowTopBefore !== null
      && Math.abs(scrollInfo.flowTopCollapsed - scrollInfo.flowTopBefore) <= 1
      && Math.abs(scrollInfo.flowTopExpanded - scrollInfo.flowTopBefore) <= 1, scrollInfo)

    await send(page, '运行行压缩测试', 'running-hold')
    await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
    await page.waitForTimeout(300)
    const running = await page.evaluate(() => {
      const el = document.querySelector('[data-dsh-jing-composer-status]')
      if (!el) return null
      const r = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      return { h: Math.round(r.height), lineHeight: style.lineHeight, overflow: style.overflow, scrollH: el.scrollHeight, clientH: el.clientHeight }
    })
    check('390: mirrored running row stays a compact single line (≤24px)',
      running !== null && running.h <= 24 && running.lineHeight === '20px' && running.overflow === 'hidden', running)
    await page.waitForTimeout(4300)

    // S2: turn-tail actions hidden, process summary fold and long-press action sheet
    await send(page, '过程区降密度测试', 'multi-tool')
    await page.waitForFunction(() => document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length >= 4, null, { timeout: 30000 })
    await page.waitForTimeout(900)
    const density = await page.evaluate(() => {
      const tails = [...document.querySelectorAll('[data-chat-flow-kind="turn-tail"]')]
      const actions = tails.at(-1)?.querySelector('[data-turn-tail] > [data-clock]')
      const buttons = [...document.querySelectorAll('button[data-turn-process]')]
      const button = buttons.at(-1)
      const summary = button?.querySelector('[data-dsh-jing-turn-summary]')
      const r = button?.getBoundingClientRect()
      const hostLabel = button?.querySelector('[class*="_label"]')
      return {
        actionsDisplay: actions ? getComputedStyle(actions).display : null,
        buttons: buttons.length,
        expanded: button?.getAttribute('aria-expanded') ?? null,
        summaryText: summary?.textContent ?? null,
        summaryVisible: summary !== null && summary.getBoundingClientRect().height > 0,
        hostLabelDisplay: hostLabel ? getComputedStyle(hostLabel).display : null,
        buttonH: r ? Math.round(r.height) : null,
      }
    })
    check('390: turn-tail actions are hidden by default on phones',
      density.actionsDisplay === 'none', density)
    check('390: completed process folds to a compact "处理过程 · N 步" summary row',
      density.buttons >= 1 && density.expanded === 'false' && /^处理过程 · \d+ 步$/.test(density.summaryText ?? '')
      && density.summaryVisible && density.hostLabelDisplay === 'none' && density.buttonH !== null && density.buttonH <= 36, density)

    await page.locator('button[data-turn-process]').last().click()
    await page.waitForTimeout(500)
    const expanded = await page.evaluate(() => {
      const button = [...document.querySelectorAll('button[data-turn-process]')].at(-1)
      const members = [...document.querySelectorAll('[data-turn-process-member="true"]')].filter((el) => {
        const r = el.getBoundingClientRect()
        return r.height > 0 && r.width > 0 && getComputedStyle(el).visibility !== 'hidden'
      })
      return { expanded: button?.getAttribute('aria-expanded') ?? null, visibleMembers: members.length, summary: button?.querySelector('[data-dsh-jing-turn-summary]')?.textContent ?? null }
    })
    check('390: tapping the summary expands the turn process and stays expanded', expanded.expanded === 'true'
      && expanded.visibleMembers > 0 && /^处理过程 · \d+ 步$/.test(expanded.summary ?? ''), expanded)
    await page.locator('button[data-turn-process]').last().click()
    await page.waitForTimeout(300)

    const answer = page.locator('[data-chat-flow-kind="assistant-step"]:not([data-turn-process-member]):not([hidden])').last()
    const box = await answer.boundingBox()
    check('390: last answer row is visible before message actions', box !== null && box.width > 0 && box.height > 0, box)
    if (box !== null) {
      await page.mouse.move(box.x + Math.min(box.width - 12, 60), box.y + Math.min(box.height - 8, 16))
      await page.mouse.down()
      await page.waitForTimeout(650)
      await page.mouse.up()
      await page.waitForTimeout(250)
      const longPress = await page.evaluate(() => {
        const answer = document.querySelector('[data-chat-flow-kind="assistant-step"]:not([data-turn-process-member])')
        return {
          sheet: document.querySelector('[data-dsh-jing-sheet]') !== null,
          selectable: answer ? getComputedStyle(answer).userSelect : null,
          flowSelectable: getComputedStyle(document.querySelector('[data-chat-flow]')).userSelect,
          moreButtons: document.querySelectorAll('[data-dsh-jing-message-more]').length,
        }
      })
      check('390: long-press on answer text leaves selection to the system without opening the action sheet',
        longPress.sheet === false && (longPress.selectable === 'text' || longPress.selectable === 'auto')
        && longPress.flowSelectable === 'text', longPress)
    }
    const moreButton = page.locator('[data-dsh-jing-message-more]').last()
    await moreButton.waitFor({ state: 'visible', timeout: 5000 })
    const more = await moreButton.evaluate((el) => {
      const r = el.getBoundingClientRect()
      const after = getComputedStyle(el, '::after')
      return {
        label: el.getAttribute('aria-label'),
        hasPopup: el.getAttribute('aria-haspopup'),
        text: el.textContent,
        w: Math.round(r.width), h: Math.round(r.height),
        hitInset: after.inset,
        inTurnTail: el.closest('[data-chat-flow-kind="turn-tail"]') !== null,
      }
    })
    check('390: phone turns expose a compact visible more button for answer actions',
      more.label === '回答操作' && more.hasPopup === 'dialog' && more.text.trim() === '⋯'
      && more.w > 0 && more.h > 0 && more.inTurnTail, more)
    await moreButton.click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.waitForTimeout(300)
    const actionSheet = await page.evaluate(() => {
      const sheet = document.querySelector('[data-dsh-jing-sheet]')
      const actions = [...(sheet?.querySelectorAll('[data-dsh-jing-sheet-action]') ?? [])].map((el) => el.getAttribute('data-dsh-jing-sheet-action'))
      return { id: sheet?.getAttribute('data-dsh-jing-sheet-id'), title: sheet?.querySelector('.dsh-jing-sheet-title')?.textContent ?? null, actions }
    })
    check('390: tapping the message more button opens the action sheet with proxy buttons',
      actionSheet.id === 'oh-my-jing-message-actions' && actionSheet.title === '回答操作'
      && actionSheet.actions.length >= 2 && actionSheet.actions.includes('复制'), actionSheet)
    await page.locator('[data-dsh-jing-sheet-action]').first().click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    check('390: tapping a sheet action closes the action sheet', true)
    const turnGap = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('[data-slot="conversation.chat.flow"] > [data-chat-flow-kind="user"]')]
      const results = []
      for (const row of rows) {
        let prev = row.previousElementSibling
        const hiddenSkipped = prev?.hasAttribute('hidden') ? prev.previousElementSibling : null
        const source = hiddenSkipped ?? prev
        if (source?.getAttribute('data-chat-flow-kind') !== 'turn-tail') continue
        results.push({ marginTop: getComputedStyle(row).marginTop, gap: Math.round(row.getBoundingClientRect().top - source.getBoundingClientRect().bottom) })
      }
      return results
    })
    check('390: user bubble after a turn-tail (file-changes card) keeps a 16px turn gap',
      turnGap.length >= 1 && turnGap.every((item) => item.marginTop === '16px'), turnGap)

    // S3b: host menu (model selector) becomes a bottom sheet with close button
    const modelTrigger = page.locator('[data-slot="conversation.input.model"] button').first()
    await modelTrigger.click()
    await page.waitForSelector('[data-model-menu]', { timeout: 5000 })
    await page.waitForTimeout(300)
    const hostSheet = await page.evaluate(() => {
      const menu = document.querySelector('[data-model-menu]')
      if (!menu) return null
      const r = menu.getBoundingClientRect()
      const style = getComputedStyle(menu)
      return {
        attr: menu.hasAttribute('data-dsh-jing-host-sheet'),
        pos: style.position,
        left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height),
        radius: parseFloat(style.borderTopLeftRadius), transform: style.transform,
        maxHeight: style.maxHeight, vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth,
        close: menu.querySelector(':scope > [data-dsh-jing-host-sheet-close]')?.getAttribute('aria-label') ?? null,
        closeRect: (() => { const b = menu.querySelector(':scope > [data-dsh-jing-host-sheet-close]')?.getBoundingClientRect(); return b ? { w: Math.round(b.width), h: Math.round(b.height) } : null })(),
      }
    })
    const menuEffort = await page.evaluate(() => {
      const menu = document.querySelector('[data-model-menu]')
      if (!menu) return null
      const values = [...menu.querySelectorAll('[class*="_cellValue"]')].map((el) => ({
        text: el.textContent, tier: el.getAttribute('data-dsh-jing-effort-tier'), color: getComputedStyle(el).color,
      }))
      return values
    })
    check('390: model menu reasoning effort value uses the themed effort colour',
      menuEffort !== null && menuEffort.some((row) => row.tier === 'high' && row.color !== menuEffort.find((other) => other.tier === null)?.color), menuEffort)
    check('390: host model menu is restyled as a bottom sheet with grabber space and close button',
      hostSheet !== null && hostSheet.attr && hostSheet.pos === 'fixed' && hostSheet.left >= 0 && hostSheet.right <= hostSheet.vw + 1
      && Math.abs(hostSheet.bottom - hostSheet.vh) <= 1 && hostSheet.h <= 440 && hostSheet.radius === 16
      && hostSheet.close === '关闭' && hostSheet.closeRect !== null && hostSheet.closeRect.w >= 44 && hostSheet.closeRect.h >= 44, hostSheet)
    await page.locator('[data-dsh-jing-host-sheet-close]').first().click()
    await page.waitForSelector('[data-model-menu]', { state: 'detached', timeout: 5000 })
    check('390: host sheet close button dismisses the host menu', true)

    await modelTrigger.click()
    await page.waitForSelector('[data-model-menu]', { timeout: 5000 })
    await page.waitForTimeout(260)
    const hostBox = await page.locator('[data-model-menu]').boundingBox()
    if (hostBox !== null) {
      await page.mouse.move(hostBox.x + hostBox.width / 2, hostBox.y + 12)
      await page.mouse.down()
      await page.mouse.move(hostBox.x + hostBox.width / 2, hostBox.y + 12 + 36, { steps: 3 })
      const hostDrag = await page.evaluate(() => document.querySelector('[data-model-menu]')?.style.getPropertyValue('--dsh-jing-host-sheet-dy') ?? '')
      await page.mouse.move(hostBox.x + hostBox.width / 2, hostBox.y + 12 + hostBox.height * 0.6, { steps: 5 })
      await page.mouse.up()
      await page.waitForSelector('[data-model-menu]', { state: 'detached', timeout: 5000 })
      check('390: dragging a host sheet top area down follows and dismisses it', hostDrag !== '' && hostDrag !== '0px', hostDrag)
    }

    // Shared Menu portal (views "more" menu) also lands as a bottom sheet
    await page.evaluate(async () => { const el = document.querySelector('[data-conversation-scroll]'); if (el) el.scrollTop = 0; await new Promise((resolve) => setTimeout(resolve, 260)) })
    const viewsMore = page.locator('button[aria-label="更多会话视图"]').first()
    if (await viewsMore.count() > 0) {
      await viewsMore.click()
      await page.waitForSelector('[role="menu"][data-dsh-jing-host-sheet]', { timeout: 5000 })
      await page.waitForTimeout(260)
      const shared = await page.evaluate(() => {
        const menu = document.querySelector('[role="menu"][data-dsh-jing-host-sheet]')
        if (!menu) return null
        const r = menu.getBoundingClientRect()
        const style = getComputedStyle(menu)
        return { left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), pos: style.position, vw: innerWidth, vh: innerHeight, radius: parseFloat(style.borderTopLeftRadius), hasClose: menu.querySelector(':scope > [data-dsh-jing-host-sheet-close]') !== null }
      })
      check('390: shared host menu becomes a bottom sheet with close button',
        shared !== null && shared.pos === 'fixed' && shared.left >= 0 && shared.right <= shared.vw + 1
        && Math.abs(shared.bottom - shared.vh) <= 1 && shared.h <= 440 && shared.radius === 16 && shared.hasClose, shared)
      await page.locator('[data-dsh-jing-host-sheet-close]').last().click()
      await page.waitForSelector('[role="menu"][data-dsh-jing-host-sheet]', { state: 'detached', timeout: 5000 })
      check('390: shared host sheet closes via its close button', true)
    }

    // S5: swipe down on the sheet header follows the finger and closes; reduced motion disables sheet animation
    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.waitForTimeout(300)
    const headBox = await page.locator('.dsh-jing-sheet-head').boundingBox()
    const sheetH = await page.evaluate(() => Math.round(document.querySelector('[data-dsh-jing-sheet]').getBoundingClientRect().height))
    if (headBox !== null) {
      await page.mouse.move(headBox.x + headBox.width / 2, headBox.y + headBox.height / 2)
      await page.mouse.down()
      const midY = headBox.y + headBox.height / 2 + 40
      await page.mouse.move(headBox.x + headBox.width / 2, midY, { steps: 4 })
      const dragState = await page.evaluate(() => {
        const el = document.querySelector('[data-dsh-jing-sheet]')
        return el ? { transform: getComputedStyle(el).transform, transition: getComputedStyle(el).transition } : null
      })
      await page.mouse.move(headBox.x + headBox.width / 2, headBox.y + headBox.height / 2 + sheetH * 0.6, { steps: 6 })
      await page.mouse.up()
      await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
      const dragTransition = dragState?.transform?.match(/matrix\(1, 0, 0, 1, 0, ([0-9.]+)\)/)
      check('390: dragging the sheet header down follows the finger and closes the sheet',
        dragState !== null && (dragState.transition === 'none' || dragState.transition.includes('0s'))
        && dragTransition !== null && Number(dragTransition[1]) >= 24, dragState)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.waitForTimeout(120)
    const reduced = await page.evaluate(() => ({ sheet: getComputedStyle(document.querySelector('[data-dsh-jing-sheet]')).animationName, backdrop: getComputedStyle(document.querySelector('[data-dsh-jing-sheet-backdrop]')).animationName }))
    check('390: prefers-reduced-motion disables sheet and backdrop animation', reduced.sheet === 'none' && reduced.backdrop === 'none', reduced)
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    // S3b + keyboard: the + command menu is a bottom sheet inside the visible band,
    // scrollable above the header/sidebar opener instead of clipping off-screen.
    await page.evaluate(async () => {
      const vv = window.visualViewport
      Object.defineProperty(vv, 'height', { configurable: true, get: () => 500 })
      Object.defineProperty(vv, 'offsetTop', { configurable: true, get: () => 10 })
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 220))
    })
    await page.locator('[data-composer-card] [class*="_add"]').first().click()
    await page.waitForSelector('[data-trigger-menu][data-dsh-jing-host-sheet]', { timeout: 5000 })
    await page.waitForTimeout(300)
    const plusMenu = await page.evaluate(() => {
      const menu = document.querySelector('[data-trigger-menu]')
      const frame = document.querySelector('#root > [data-slot="root"] > div')
      const lead = document.querySelector('[data-shell-leading]')
      if (!menu || !frame) return null
      const mr = menu.getBoundingClientRect()
      const fr = frame.getBoundingClientRect()
      const lr = lead?.getBoundingClientRect() ?? null
      const close = menu.querySelector(':scope > [data-dsh-jing-host-sheet-close]')?.getBoundingClientRect() ?? null
      return {
        top: Math.round(mr.top), bottom: Math.round(mr.bottom), h: Math.round(mr.height),
        frameTop: Math.round(fr.top), frameBottom: Math.round(fr.bottom),
        leadingBottom: lr ? Math.round(lr.bottom) : null,
        overlapsLeading: lr ? !(mr.bottom <= lr.top || mr.top >= lr.bottom || mr.right <= lr.left || mr.left >= lr.right) : false,
        closeInView: close ? close.top >= fr.top && close.bottom <= fr.bottom : false,
        overflowY: getComputedStyle(menu).overflowY,
        pos: getComputedStyle(menu).position,
      }
    })
    check('390: keyboard-open + menu stays inside the visible band, scrolls and clears the sidebar button',
      plusMenu !== null && plusMenu.pos === 'fixed' && plusMenu.top >= plusMenu.frameTop + 56
      && plusMenu.bottom <= plusMenu.frameBottom + 1 && plusMenu.bottom <= 510 + 1 && plusMenu.overlapsLeading === false
      && plusMenu.closeInView && plusMenu.overflowY === 'auto', plusMenu)
    const scrollLock = await page.evaluate(async () => {
      const sc = document.querySelector('[data-conversation-scroll]')
      const menu = document.querySelector('[data-trigger-menu]')
      const before = sc.scrollTop
      const style = getComputedStyle(sc).overflowY
      const attr = document.body.hasAttribute('data-dsh-jing-host-sheet-open')
      // A touchmove inside a scrollable part of the menu must stay allowed.
      const inner = [...menu.querySelectorAll('*')].find((el) => {
        const cs = getComputedStyle(el)
        return (cs.overflowY === 'auto' || cs.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1
      }) ?? menu
      const probe = new Event('touchmove', { bubbles: true, cancelable: true })
      ;(inner === menu ? menu : inner.querySelector('*') ?? inner).dispatchEvent(probe)
      const allowedInside = !probe.defaultPrevented
      const outside = new Event('touchmove', { bubbles: true, cancelable: true })
      sc.dispatchEvent(outside)
      const blockedOutside = outside.defaultPrevented
      await new Promise((resolve) => setTimeout(resolve, 60))
      const after = sc.scrollTop
      return { before: Math.round(before), after: Math.round(after), overflowY: style, attr, allowedInside, blockedOutside, menuScrollable: menu.scrollHeight > menu.clientHeight + 1 }
    })
    check('390: keyboard-open + menu locks the conversation scroll behind it while keeping menu scrolling',
      scrollLock.attr === true && scrollLock.overflowY === 'hidden' && scrollLock.before === scrollLock.after
      && (!scrollLock.menuScrollable || scrollLock.allowedInside) && scrollLock.blockedOutside, scrollLock)
    await page.locator('[data-trigger-menu] [data-dsh-jing-host-sheet-close]').click()
    await page.waitForSelector('[data-trigger-menu]', { state: 'detached', timeout: 5000 }).catch(() => {})
    await page.evaluate(async () => {
      const vv = window.visualViewport
      delete vv.height
      delete vv.offsetTop
      vv.dispatchEvent(new Event('resize'))
      await new Promise((resolve) => setTimeout(resolve, 180))
    })

    // M1: leaving the phone breakpoint closes an open sheet and clears the marker
    await page.locator('[data-dsh-jing-mobile-more]').click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.setViewportSize({ width: 900, height: 700 })
    await page.waitForFunction(() => window.history.state?.dshJingMobileSheet === undefined || window.history.state?.dshJingMobileSheet === null, null, { timeout: 2500 }).catch(() => {})
    await page.waitForTimeout(100)
    const afterResize = await page.evaluate(() => ({
      sheet: document.querySelectorAll('[data-dsh-jing-sheet]').length,
      mobile: document.body.hasAttribute('data-dsh-jing-mobile'),
      histSheet: window.history.state?.dshJingMobileSheet ?? null,
    }))
    check('390: resizing to desktop closes the open sheet and clears mobile history state',
      afterResize.sheet === 0 && afterResize.mobile === false && afterResize.histSheet === null, afterResize)
    await context.close()
  }

  // New-session hero on phones: the host grid header keeps the right-sidebar control on the right,
  // the composer toolbar is actually tappable, and the + trigger menu lands inside the viewport.
  {
    const { context, page } = await openMobile(browser, host)
    const heroHeader = await page.evaluate(() => {
      const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) } }
      const header = document.querySelector('[data-slot="conversation.header"] header')
      const right = header?.querySelector('button[aria-label="打开右侧边栏"]')
      const opener = document.querySelector('[data-sidebar-opener]')
      const hr = R(header), rr = R(right), or = R(opener)
      return {
        phase: document.querySelector('[data-phase]')?.getAttribute('data-phase'),
        display: header ? getComputedStyle(header).display : null,
        hasTabs: header?.querySelector('[data-conversation-tabs]') !== null,
        header: hr, right: rr, opener: or,
        overlap: Boolean(rr && or && rr.x < or.right && rr.right > or.x && rr.y < or.bottom && rr.bottom > or.y),
      }
    })
    check('390 hero: header keeps the host grid and the right-sidebar button does not overlap the sidebar opener',
      heroHeader.phase === 'hero' && heroHeader.display === 'grid' && heroHeader.hasTabs === false
      && heroHeader.right !== null && heroHeader.opener !== null && heroHeader.overlap === false
      && heroHeader.right.x >= heroHeader.header.w - 70, heroHeader)

    const heroButtons = await page.evaluate(() => [...document.querySelectorAll('[data-composer-card] button')]
      .filter((b) => b.getBoundingClientRect().width > 0)
      .map((b) => {
        const r = b.getBoundingClientRect()
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        return { aria: b.getAttribute('aria-label'), same: hit === b || b.contains(hit), hitAria: hit?.closest('button')?.getAttribute('aria-label') }
      }))
    check('390 hero: every composer toolbar button is its own hit target (no stretched send hit area)',
      heroButtons.length >= 4 && heroButtons.every((b) => b.same), heroButtons)

    await page.locator('[data-composer-card] [class*="_add"]').first().tap()
    await page.waitForSelector('[data-trigger-menu][data-dsh-jing-host-sheet]', { timeout: 5000 })
    await page.waitForTimeout(250)
    const heroPlus = await page.evaluate(() => {
      const menu = document.querySelector('[data-trigger-menu]')
      const card = document.querySelector('[data-composer-card]')
      if (!menu) return null
      const r = menu.getBoundingClientRect()
      return {
        top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width),
        vh: innerHeight, vw: innerWidth,
        cardBackdrop: getComputedStyle(card).backdropFilter,
      }
    })
    check('390 hero: the + trigger menu is a bottom sheet inside the viewport',
      heroPlus !== null && heroPlus.top >= 0 && heroPlus.bottom <= heroPlus.vh + 1 && heroPlus.bottom >= heroPlus.vh - 2
      && heroPlus.w <= heroPlus.vw + 1 && heroPlus.cardBackdrop === 'none', heroPlus)
    await page.locator('[data-trigger-menu] [data-dsh-jing-host-sheet-close]').tap()
    await page.waitForSelector('[data-trigger-menu]', { state: 'detached', timeout: 5000 }).catch(() => {})

    await page.locator('[data-sidebar-opener]').first().tap()
    await page.waitForTimeout(350)
    await page.locator('button', { hasText: '新会话' }).first().tap()
    await page.waitForTimeout(700)
    const afterNew = await page.evaluate(() => {
      const btn = document.querySelector('[data-composer-card] button[aria-label^="选择模型"]')
      const r = btn?.getBoundingClientRect()
      const hit = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null
      return {
        collapsed: document.querySelector('[data-sidebar-drawer]')?.getAttribute('data-sidebar-collapsed'),
        transport: document.querySelectorAll('[data-dsh-jing-host-sheet], [data-dsh-jing-sheet]').length,
        hostOpen: document.body.hasAttribute('data-dsh-jing-host-sheet-open'),
        sheetOpen: document.body.hasAttribute('data-dsh-jing-sheet-open'),
        sidebarClose: document.querySelector('[data-slot="sidebar"] [data-dsh-jing-host-sheet-close]') !== null,
        modelHit: hit ? hit === btn || btn.contains(hit) : false,
      }
    })
    check('390 hero: closing the sidebar via New Session leaves no stale host sheet and keeps the composer tappable',
      afterNew.collapsed === 'true' && afterNew.transport === 0 && afterNew.hostOpen === false && afterNew.sheetOpen === false
      && afterNew.sidebarClose === false && afterNew.modelHit === true, afterNew)
    await context.close()
  }

  // Phone toolbar buttons: tapping Stop with a dismissed keyboard must not refocus the composer editor.
  {
    const { context, page } = await openMobile(browser, host)
    const composerFocused = () => page.evaluate(() => {
      const active = document.activeElement
      return active instanceof Element && active.closest('[data-composer-input]') !== null
    })
    const stopButton = page.locator('[data-composer-card] button[aria-label="停止生成"]').first()

    await send(page, '停止按钮失焦测试', 'multi-tool-many')
    await page.waitForSelector('[data-chat-running]', { state: 'attached', timeout: 15000 })
    await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
    await page.waitForTimeout(150)
    const blurredBefore = await composerFocused()
    await stopButton.tap()
    await page.waitForTimeout(200)
    const blurredAfter = await composerFocused()
    await page.waitForFunction(() => document.querySelector('[data-chat-running]') === null, undefined, { timeout: 15000 }).catch(() => {})
    const stopped = await page.evaluate(() => document.querySelector('[data-chat-running]') === null)
    check('390: tapping Stop with the keyboard dismissed does not focus the composer editor',
      blurredBefore === false && blurredAfter === false && stopped, { blurredBefore, blurredAfter, stopped })

    await context.close()
  }

  // Phone state-driven running row: refreshes from the Session state, independent of the host's in-transcript row.
  {
    const { context, page } = await openMobile(browser, host)
    await send(page, '运行行状态驱动测试', 'multi-tool-slow')
    await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
    const read = () => page.evaluate(() => {
      const status = document.querySelector('[data-dsh-jing-composer-status]')
      const textEl = status?.querySelector('.dsh-jing-composer-status-text')
      const row = document.querySelector('[data-chat-running]')
      return {
        status: status ? { h: Math.round(status.getBoundingClientRect().height), text: textEl?.textContent ?? '' } : null,
        rowHolding: row?.hasAttribute('data-holding') ?? null,
        rowDisplay: row ? getComputedStyle(row).display : null,
        attr: document.querySelector('[data-conversation-content]')?.hasAttribute('data-dsh-jing-composer-running') ?? false,
      }
    })
    const before = await read()
    await page.evaluate(() => { document.querySelector('[data-chat-running]')?.setAttribute('data-holding', '') })
    await page.waitForTimeout(1400)
    const held = await read()
    check('390: state-driven running row stays visible and keeps its own clock when the host row is holding',
      held.status !== null && held.status.h > 0 && held.status.text.includes('用时') && held.attr
      && held.rowHolding === true && held.status.text !== before.status.text, { before, held })

    await page.evaluate(() => { document.querySelector('[data-chat-running]')?.remove() })
    await page.waitForTimeout(1400)
    const absent = await read()
    check('390: state-driven running row stays visible and keeps timing with no host running row in the DOM',
      absent.status !== null && absent.status.h > 0 && absent.status.text.includes('用时')
      && absent.status.text !== held.status.text, { held, absent })
    await context.close()
  }

  // Fallback: while our row exists it hides the host row; removing our row reveals the host row again.
  {
    const { context, page } = await openMobile(browser, host)
    await send(page, '宿主运行行兜底测试', 'multi-tool-slow')
    await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
    const fallback = await page.evaluate(() => {
      const row = document.querySelector('[data-chat-running]')
      const status = document.querySelector('[data-dsh-jing-composer-status]')
      const hiddenWhileStatus = row ? getComputedStyle(row).display : null
      status?.remove()
      const revealed = row ? getComputedStyle(row).display : null
      return { hiddenWhileStatus, revealed }
    })
    check('390: the host running row is only hidden while the state-driven replacement exists',
      fallback.hiddenWhileStatus === 'none' && fallback.revealed !== null && fallback.revealed !== 'none', fallback)
    await context.close()
  }

  // S3a: phone settings grouped list, drill-down and option bottom sheet
  {
    const { context, page } = await openMobile(browser, host)
    await page.locator('[data-sidebar-opener]').first().click()
    await page.waitForTimeout(350)
    await page.locator('button[aria-label="账号菜单"]').first().click({ force: true })
    await page.waitForTimeout(300)
    await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    await page.waitForTimeout(350)
    await page.locator('nav button', { hasText: 'Oh My Jing' }).first().click({ force: true })
    await page.waitForSelector('.dsh-jing-settings', { timeout: 8000 })
    await page.waitForTimeout(350)
    const home = await page.evaluate(() => {
      const root = document.querySelector('.dsh-jing-settings')
      const entries = [...root.querySelectorAll('[data-dsh-jing-settings-entry]')].map((el) => el.getAttribute('data-dsh-jing-settings-entry'))
      const categories = [...root.querySelectorAll('.dsh-jing-mobile-settings-category-title')].map((el) => el.textContent)
      const tabs = root.querySelector('.dsh-jing-settings-tabs')
      return {
        page: root.getAttribute('data-dsh-jing-mobile-page'), entries, categories,
        tabsDisplay: tabs ? getComputedStyle(tabs).display : null,
        docW: document.documentElement.scrollWidth, vw: innerWidth,
        rootSw: root.scrollWidth, rootCw: root.clientWidth,
      }
    })
    check('390 settings: home is a grouped list of ten entries with hidden tabs and no overflow',
      home.page === 'home' && home.entries.length === 10 && home.entries.includes('fonts') && home.entries.includes('monitor')
      && home.categories.length === 3 && home.tabsDisplay === 'none' && home.docW <= home.vw && home.rootSw <= home.rootCw + 1, home)

    const scrollProbe = await page.evaluate(() => {
      const findScroller = () => {
        let el = document.querySelector('.dsh-jing-settings')?.parentElement ?? null
        while (el !== null) {
          const cs = getComputedStyle(el)
          if (cs.overflowY === 'auto' || cs.overflowY === 'scroll') return el
          el = el.parentElement
        }
        return document.scrollingElement
      }
      const scroller = findScroller()
      scroller.scrollTop = 120
      return Math.round(scroller.scrollTop)
    })
    await page.locator('[data-dsh-jing-settings-entry="debug"]').click()
    await page.waitForFunction(() => document.querySelector('.dsh-jing-settings')?.getAttribute('data-dsh-jing-mobile-page') === 'debug', null, { timeout: 5000 })
    await page.waitForTimeout(160)
    const subScroll = await page.evaluate(() => {
      let el = document.querySelector('.dsh-jing-settings')?.parentElement ?? null
      while (el !== null) {
        const cs = getComputedStyle(el)
        if (cs.overflowY === 'auto' || cs.overflowY === 'scroll') return Math.round(el.scrollTop)
        el = el.parentElement
      }
      return -1
    })
    await page.evaluate(() => {
      let el = document.querySelector('.dsh-jing-settings')?.parentElement ?? null
      while (el !== null) {
        const cs = getComputedStyle(el)
        if (cs.overflowY === 'auto' || cs.overflowY === 'scroll') { el.scrollTop = 260; return }
        el = el.parentElement
      }
    })
    await page.locator('[data-dsh-jing-settings-back]').click()
    await page.waitForFunction(() => document.querySelector('.dsh-jing-settings')?.getAttribute('data-dsh-jing-mobile-page') === 'home', null, { timeout: 5000 })
    await page.waitForTimeout(160)
    const homeRestored = await page.evaluate(() => {
      let el = document.querySelector('.dsh-jing-settings')?.parentElement ?? null
      while (el !== null) {
        const cs = getComputedStyle(el)
        if (cs.overflowY === 'auto' || cs.overflowY === 'scroll') return Math.round(el.scrollTop)
        el = el.parentElement
      }
      return -1
    })
    check('390 settings: subpage opens at the top and back restores the outer list scroll position',
      subScroll === 0 && Math.abs(homeRestored - scrollProbe) <= 2, { scrollProbe, subScroll, homeRestored })

    await page.locator('[data-dsh-jing-settings-entry="fonts"]').click()
    await page.waitForTimeout(200)
    const sub = await page.evaluate(() => {
      const root = document.querySelector('.dsh-jing-settings')
      const visibleGroups = [...root.querySelectorAll('.dsh-jing-settings-group')].filter((el) => !el.hidden)
      const visibleSegments = [...root.querySelectorAll('.dsh-jing-segment')].filter((el) => el.getBoundingClientRect().width > 0)
      const pickers = [...root.querySelectorAll('[data-dsh-jing-mobile-select]')].filter((el) => el.getBoundingClientRect().width > 0)
      return {
        page: root.getAttribute('data-dsh-jing-mobile-page'),
        group: visibleGroups[0]?.querySelector('.dsh-jing-settings-group-title')?.textContent ?? null,
        back: root.querySelector('[data-dsh-jing-settings-back]')?.textContent ?? null,
        visibleSegments: visibleSegments.length,
        pickers: pickers.map((el) => ({ label: el.getAttribute('aria-label'), value: el.textContent, h: Math.round(el.getBoundingClientRect().height) })),
      }
    })
    check('390 settings: group opens as a subpage with back button and row pickers instead of segments',
      sub.page === 'fonts' && sub.group === '字体' && sub.back !== null && sub.visibleSegments === 0
      && sub.pickers.length >= 1 && sub.pickers.every((picker) => picker.h >= 40), sub)
    const pickerHit = await page.evaluate(() => {
      const el = document.querySelector('.dsh-jing-settings-group:not([hidden]) [data-dsh-jing-mobile-select]')
      if (!el) return null
      const r = el.getBoundingClientRect()
      const a = getComputedStyle(el, '::after')
      const cx = r.left + r.width / 2
      const top = document.elementFromPoint(cx, r.top - 1)
      const bottom = document.elementFromPoint(cx, r.bottom + 1)
      return { w: Math.round(r.width), h: Math.round(r.height), pseudoW: a.width, pseudoH: a.height, topHit: top === el || el.contains(top), bottomHit: bottom === el || el.contains(bottom) }
    })
    check('390 settings: picker keeps 40px visual with 44px touch hit area',
      pickerHit !== null && pickerHit.h === 40 && pickerHit.pseudoH === '44px'
      && pickerHit.topHit && pickerHit.bottomHit, pickerHit)

    const picker = page.locator('.dsh-jing-settings-group:not([hidden]) [data-dsh-jing-mobile-select]').first()
    const beforeValue = (await picker.locator('.dsh-jing-mobile-select-value').textContent()) ?? ''
    await picker.click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.waitForTimeout(260)
    const optionSheet = await page.evaluate(() => {
      const sheet = document.querySelector('[data-dsh-jing-sheet]')
      return {
        id: sheet?.getAttribute('data-dsh-jing-sheet-id'),
        title: sheet?.querySelector('.dsh-jing-sheet-title')?.textContent ?? null,
        options: [...(sheet?.querySelectorAll('[data-dsh-jing-sheet-option]') ?? [])].map((el) => ({ value: el.getAttribute('data-dsh-jing-sheet-option'), text: el.textContent, active: el.hasAttribute('data-active'), h: Math.round(el.getBoundingClientRect().height) })),
      }
    })
    check('390 settings: option picker opens a single-select bottom sheet',
      optionSheet.id === 'oh-my-jing-option' && optionSheet.title !== null && optionSheet.options.length >= 2
      && optionSheet.options.some((option) => option.active) && optionSheet.options.every((option) => option.h >= 48), optionSheet)
    const chosen = page.locator('[data-dsh-jing-sheet-option]:not([data-active])').first()
    const chosenLabel = ((await chosen.locator('.dsh-jing-sheet-option-label').textContent()) ?? '').trim()
    await chosen.click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    await page.waitForTimeout(150)
    const afterValue = ((await picker.locator('.dsh-jing-mobile-select-value').textContent()) ?? '').trim()
    check('390 settings: choosing an option writes it and closes the sheet',
      chosenLabel !== '' && afterValue === chosenLabel && afterValue !== beforeValue.trim(), { beforeValue, afterValue, chosenLabel })

    await picker.click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.waitForTimeout(200)
    const systemOption = page.locator('[data-dsh-jing-sheet-option="system"]')
    const hasSystemOption = await systemOption.count() > 0
    if (hasSystemOption) {
      await systemOption.click()
      await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
      await page.waitForTimeout(150)
      const sysFont = await page.evaluate(() => ({
        value: document.querySelector('.dsh-jing-settings-group:not([hidden]) [data-dsh-jing-mobile-select] .dsh-jing-mobile-select-value')?.textContent ?? null,
        prose: getComputedStyle(document.body).getPropertyValue('--dsh-jing-font-prose'),
        proseAttr: document.body.hasAttribute('data-dsh-jing-font-prose'),
      }))
      check('390 settings: follow-system font scheme exists and applies the system font stack',
        sysFont.value === '跟随系统' && sysFont.proseAttr && sysFont.prose.includes('system-ui'), sysFont)
    } else {
      check('390 settings: follow-system font scheme exists and applies the system font stack', false, { hasSystemOption })
    }

    await picker.click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    await page.evaluate(() => window.history.back())
    await page.waitForSelector('[data-dsh-jing-sheet]', { state: 'detached', timeout: 5000 })
    const afterPopSheet = await page.evaluate(() => ({
      page: document.querySelector('.dsh-jing-settings')?.getAttribute('data-dsh-jing-mobile-page'),
      sheet: document.querySelectorAll('[data-dsh-jing-sheet]').length,
    }))
    check('390 settings: browser back closes the option sheet and keeps the subpage',
      afterPopSheet.sheet === 0 && afterPopSheet.page === 'fonts', afterPopSheet)

    await page.locator('[data-dsh-jing-settings-back]').click()
    await page.waitForFunction(() => document.querySelector('.dsh-jing-settings')?.getAttribute('data-dsh-jing-mobile-page') === 'home', null, { timeout: 5000 })
    const backHome = await page.evaluate(() => document.querySelector('.dsh-jing-settings')?.getAttribute('data-dsh-jing-mobile-page'))
    check('390 settings: back returns to the grouped list', backHome === 'home', backHome)

    await page.locator('[data-dsh-jing-settings-entry="fonts"]').click()
    await page.waitForFunction(() => document.querySelector('.dsh-jing-settings')?.getAttribute('data-dsh-jing-mobile-page') === 'fonts', null, { timeout: 5000 })
    await page.evaluate(() => window.history.back())
    await page.waitForFunction(() => document.querySelector('.dsh-jing-settings')?.getAttribute('data-dsh-jing-mobile-page') === 'home', null, { timeout: 5000 })
    check('390 settings: browser back leaves a subpage for the grouped list', true)
    await page.setViewportSize({ width: 844, height: 390 })
    await page.waitForTimeout(350)
    const landscape = await page.evaluate(() => {
      const root = document.querySelector('.dsh-jing-settings')
      const entry = root?.querySelector('[data-dsh-jing-settings-entry]')
      const tabs = root?.querySelector('.dsh-jing-settings-tabs')
      const er = entry?.getBoundingClientRect()
      const style = entry ? getComputedStyle(entry) : null
      return {
        mobile: document.body.hasAttribute('data-dsh-jing-mobile'),
        entries: root?.querySelectorAll('[data-dsh-jing-settings-entry]').length ?? 0,
        tabsDisplay: tabs ? getComputedStyle(tabs).display : null,
        entryDisplay: style?.display ?? null,
        entryH: er ? Math.round(er.height) : null,
        entryBorder: style?.borderTopStyle ?? null,
        bg: style?.backgroundColor ?? null,
        rootSw: root?.scrollWidth ?? null, rootCw: root?.clientWidth ?? null, docW: document.documentElement.scrollWidth, vw: innerWidth,
      }
    })
    check('844x390 landscape: phone settings keep grouped-list styling and hide tabs',
      landscape.mobile && landscape.entries === 10 && landscape.tabsDisplay === 'none'
      && landscape.entryDisplay === 'flex' && landscape.entryH >= 48 && landscape.bg === 'rgba(0, 0, 0, 0)'
      && landscape.rootSw <= landscape.rootCw + 1 && landscape.docW <= landscape.vw, landscape)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForTimeout(300)

    await page.locator('[data-dsh-jing-settings-entry="fonts"]').click()
    await page.waitForFunction(() => document.querySelector('.dsh-jing-settings')?.getAttribute('data-dsh-jing-mobile-page') === 'fonts', null, { timeout: 5000 })
    await page.locator('.dsh-jing-settings-group:not([hidden]) [data-dsh-jing-mobile-select]').first().click()
    await page.waitForSelector('[data-dsh-jing-sheet]', { timeout: 5000 })
    const switched = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll('[data-shortcut-modal="settings"] nav button')].filter((button) => !button.textContent.includes('Oh My Jing'))
      if (buttons.length === 0) return false
      buttons[0].click()
      return true
    })
    await page.waitForTimeout(500)
    const cleanup = await page.evaluate(() => ({
      settings: document.querySelectorAll('.dsh-jing-settings').length,
      sheet: document.querySelectorAll('[data-dsh-jing-sheet]').length,
      histPage: window.history.state?.dshJingSettingsPage ?? null,
      histSheet: window.history.state?.dshJingMobileSheet ?? null,
    }))
    check('390 settings: unmounting with nested sheet clears both history entries',
      switched && cleanup.settings === 0 && cleanup.sheet === 0 && cleanup.histPage === null && cleanup.histSheet === null, cleanup)
    await context.close()
  }

  // Desktop 900x700: phone-only entry and marker stay off
  {
    const context = await browser.newContext({ viewport: { width: 900, height: 700 }, locale: 'zh-CN' })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(400)
    await replaceHostPrefs(page, { composerScope: 'all' })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(400)
    await send(page, '桌面无手机入口', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
    const desk = await page.evaluate(() => ({
      marked: document.body.hasAttribute('data-dsh-jing-mobile'),
      more: document.querySelectorAll('[data-dsh-jing-mobile-more]').length,
      sheet: document.querySelectorAll('[data-dsh-jing-sheet]').length,
      summary: document.querySelectorAll('[data-dsh-jing-turn-summary]').length,
      tailActions: (() => { const el = document.querySelector('[data-chat-flow-kind="turn-tail"] [data-turn-tail] > [data-clock]'); return el ? getComputedStyle(el).display : null })(),
    }))
    check('900x700: phone marker, more entry, sheet, summary fold and hidden actions stay off', desk.marked === false && desk.more === 0
      && desk.sheet === 0 && desk.summary === 0 && desk.tailActions !== 'none', desk)
    await context.close()
  }

  // themeEnabled=false: revert to host look, no phone marker or entry
  {
    const { context, page } = await openMobile(browser, host, { prefs: { themeEnabled: false } })
    await send(page, '关闭主题后无更多入口', 'text-overflow')
    await page.waitForSelector('[data-chat-flow-kind="turn-tail"]', { state: 'attached', timeout: 25000 })
    await page.waitForTimeout(400)
    const off = await page.evaluate(() => ({
      marked: document.body.hasAttribute('data-dsh-jing-mobile'),
      more: document.querySelectorAll('[data-dsh-jing-mobile-more]').length,
      skin: document.body.hasAttribute('data-oh-my-jing'),
    }))
    check('themeEnabled=false: phone marker and more entry are removed', off.marked === false && off.more === 0 && off.skin === false, off)
    const pwaOff = await page.evaluate(async () => {
      const res = await fetch(new URL('manifest.webmanifest', document.baseURI))
      const manifest = await res.json()
      return { status: res.status, background: manifest.background_color, theme: manifest.theme_color }
    })
    check('themeEnabled=false: PWA manifest colours fall back to white', pwaOff.status === 200 && pwaOff.background === '#ffffff' && pwaOff.theme === '#ffffff', pwaOff)
    const metaOff = await page.evaluate(() => ({
      capable: document.querySelectorAll('meta[name="apple-mobile-web-app-capable"]').length,
      bar: document.querySelectorAll('meta[name="apple-mobile-web-app-status-bar-style"]').length,
    }))
    check('themeEnabled=false: PWA head meta injection is omitted', metaOff.capable === 0 && metaOff.bar === 0, metaOff)
    await context.close()
  }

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
