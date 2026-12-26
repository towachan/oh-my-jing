/**
 * Embedded subagent-theme e2e: the right-sidebar subagent chat (Conversation
 * variant="embedded") gets the same mirrored running line, restyled composer
 * and desktop mascot (follows the newly opened/focused composer) as the main
 * conversation. Does not modify the parent session or persisted app data.
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateRawSync } from 'node:zlib'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = artifactDir
const FIX = path.join(HERE, '..', '.dsh', 'tmp', 'e2e', 'mascot-fixtures')
fs.mkdirSync(SHOTS, { recursive: true })
fs.mkdirSync(FIX, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const SHEET = Buffer.from('UklGRlYAAABXRUJQVlA4IEoAAADwAwCdASogABAAPpE8mEelo6KhMAgAsBIJagCdMoRwN4B+IHCAAcdQAP7gJX60wcuu/+PrkZivowQbk2U49ZgltcX5PDWfvmIAAA==', 'base64')
const BIG = Buffer.from('UklGRmgAAABXRUJQVlA4IFwAAACQBACdASpAARAAPpFIoEwlpCMiI0gAsBIJZwB5A/AN4AALW085cTfO6WjDQAAA/uAlf/yO/x8h//8gxMPBokYzCM6ZIMyegDwNnp+ekJwsCJVPgsoEZrqzQgAAAA==', 'base64')

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
  }
  return (crc ^ 0xffffffff) >>> 0
}
function makeZip(entries) {
  const locals = []
  const centrals = []
  let offset = 0
  for (const [name, value] of Object.entries(entries)) {
    const nameBuf = Buffer.from(name, 'utf8')
    const data = Buffer.isBuffer(value) ? value : Buffer.from(value)
    const comp = deflateRawSync(data)
    const crc = crc32(data)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x800, 6)
    local.writeUInt16LE(8, 8)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(comp.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    local.writeUInt16LE(0, 28)
    locals.push(local, nameBuf, comp)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x800, 8)
    central.writeUInt16LE(8, 10)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(comp.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(nameBuf.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE(0, 38)
    central.writeUInt32LE(offset, 42)
    centrals.push(central, nameBuf)
    offset += 30 + nameBuf.length + comp.length
  }
  const cd = Buffer.concat(centrals)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(Object.keys(entries).length, 8)
  eocd.writeUInt16LE(Object.keys(entries).length, 10)
  eocd.writeUInt32LE(cd.length, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)
  return Buffer.concat([...locals, cd, eocd])
}

const action = (id, category, extra = {}) => ({
  id, name: id, category, mode: 'loop',
  sources: { webp: 'spritesheet/待机.webp' },
  spritesheet: { frameWidth: 16, frameHeight: 16, columns: 2, rows: 1, frameCount: 2, fps: 1 },
  ...extra,
})
const testPackZip = makeZip({
  'test-pack/manifest.json': JSON.stringify({
    schemaVersion: 1, id: 'test-pack', name: 'Test Pack', idleAnimationId: '待机',
    movement: { dragAnimationId: '拖拽', speed: 40 },
    animations: [action('待机', '待机')],
  }),
  'test-pack/actions.json': JSON.stringify({
    schemaVersion: 1, petId: 'test-pack', animations: [
      action('待机', '待机'),
      action('工作', '工作状态'),
      action('挥手', '点击回应', { audio: 'audio/挥手.m4a' }),
      action('拖拽', '拖拽'),
    ],
  }),
  'test-pack/avatar.webp': SHEET,
  'test-pack/LICENSE': 'Synthetic test fixture license\n',
  'test-pack/spritesheet/待机.webp': SHEET,
  'test-pack/audio/挥手.m4a': Buffer.from('\x00\x00\x00\x18ftypM4A \x00\x00\x00\x00', 'binary'),
  'test-pack/README.md': 'ignored\n',
  'test-pack/spritesheet/待机.json': '{"ignored": true}',
})

fs.writeFileSync(path.join(FIX, 'test-pack.zip'), testPackZip)

const openSettings = async (page) => {
  if (await page.locator('.dsh-jing-settings').count() > 0) return
  if (await page.locator('nav button', { hasText: 'Oh My Jing' }).count() === 0) {
    if (await page.locator('button[aria-label="设置"]').count() > 0) {
      await page.locator('button[aria-label="设置"]').first().click()
    } else {
      await page.locator('button[aria-label="账号菜单"]').click()
      await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
    }
  }
  await page.locator('nav button', { hasText: 'Oh My Jing' }).first().click()
  await page.waitForSelector('.dsh-jing-settings', { timeout: 10000 })
  const tab = page.locator('.dsh-jing-settings-tab[data-settings-tab="extras"]')
  if (await tab.count() > 0 && (await tab.getAttribute('aria-selected')) !== 'true') {
    await tab.click()
    await page.waitForTimeout(100)
  }
  await page.waitForTimeout(200)
}

const mock = await startMockLlm()
let host
let browser
try {
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  let activityStatus = 'running'
  const activityTime = Date.now()
  await page.route('**/session-activity/list', async (route) => {
    const body = JSON.parse(route.request().postData() || '{}')
    const payload = body.payload ?? {}
    const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId : 'unknown'
    const items = Array.from({ length: 20 }, (_, index) => ({
      id: `item-${sessionId}-${index + 1}`, source: 'mock-source', status: activityStatus,
      text: index === 0 ? `工具测试 · ${sessionId.slice(0, 12)}` : `工具测试调用 ${index + 1}`,
      time: activityTime + index, turn: 1,
      description: ['指令摘要'], lines: ['$ echo test', `${sessionId.slice(0, 12)} output\nsecond line`],
    }))
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      type: 'server-response', rpcId: body.rpcId,
      result: { ok: true, value: { sessionId, revision: 1, runId: 'embedded-e2e', turnKey: '1:1000', items } },
    }) })
  })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await replaceHostPrefs(page, { composerScope: 'all', mascotEnabled: false })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await openSettings(page)
  await page.locator('input[data-mascot-import="zip"]').setInputFiles(path.join(FIX, 'test-pack.zip'))
  await page.waitForSelector('.dsh-jing-mascot-item[data-mascot-pack="test-pack"]', { timeout: 30000 })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)

  await fetch(`${mock.url}/__scenario`, {
    method: 'POST',
    body: JSON.stringify({
      scenario: {
        steps: [
          { thinking: ['先派一个子代理。'], toolUse: [{ name: 'subagent', input: { prompt: '子代理测试任务', description: '测试子代理' } }], pieceDelayMs: 10 },
          { thinking: ['子代理开始思考。'], text: ['子代理回答完成。'], pieceDelayMs: 80, holdMs: 12000 },
          { thinking: ['第二个请求思考。'], text: ['另一个回答。'], pieceDelayMs: 80, holdMs: 12000 },
          { thinking: ['第三个请求思考。'], text: ['第三个回答。'], pieceDelayMs: 80, holdMs: 12000 },
        ],
      },
    }),
  })
  await page.locator('[data-composer-input]').click()
  await page.keyboard.type('请派子代理')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-subagent-open-aside]', { timeout: 10000 })
  await page.locator('[data-subagent-open-aside]').first().click()
  await page.waitForSelector('[data-conversation-content][data-conversation-variant="embedded"]', { timeout: 10000 })
  await page.waitForSelector('[data-conversation-content][data-conversation-variant="embedded"] [data-dsh-jing-composer-status]', { timeout: 10000 })
  await page.waitForSelector('.dsh-jing-mascot[data-ready]', { timeout: 15000 })
  await page.waitForTimeout(800)

  const embedded = await page.evaluate(() => {
    const main = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
    const emb = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"]')
    const hostRow = emb?.querySelector('[data-chat-running]')
    const status = emb?.querySelector('[data-dsh-jing-composer-status]')
    const card = emb?.querySelector('[data-composer-card]')
    const capsule = emb?.querySelector('[data-input-scroll]')
    const mascot = document.querySelector('.dsh-jing-mascot')
    const near = (cardEl) => {
      if (!mascot || !cardEl) return false
      const mr = mascot.getBoundingClientRect()
      const cr = cardEl.getBoundingClientRect()
      return Math.abs(mr.right - (cr.right - 12)) < 40 && mr.bottom <= cr.top + 4 && cr.top - mr.bottom < 140
    }
    return {
      mainStatus: Boolean(main?.querySelector('[data-dsh-jing-composer-status]')),
      mainHostHidden: main?.querySelector('[data-chat-running]') ? getComputedStyle(main.querySelector('[data-chat-running]')).display : null,
      embStatus: Boolean(status),
      embStatusText: status?.textContent ?? '',
      embStatusHasWord: status?.querySelector('.dsh-jing-composer-status-word') !== null,
      embHostHidden: hostRow ? getComputedStyle(hostRow).display : null,
      embHostValue: hostRow?.getAttribute('data-dsh-jing-status-target') ?? null,
      embRunningAttr: emb?.hasAttribute('data-dsh-jing-composer-running') ?? false,
      embCardMark: card?.getAttribute('data-dsh-jing-composer') ?? null,
      embRootMark: card?.parentElement?.getAttribute('data-dsh-jing-composer-root') ?? null,
      embCapsuleStyled: capsule ? getComputedStyle(capsule).borderTopLeftRadius !== '0px' && getComputedStyle(capsule).display !== 'none' : false,
      embSeatPadding: emb?.querySelector('[data-composer-seat]') ? getComputedStyle(emb.querySelector('[data-composer-seat]')).paddingTop : null,
      mascotReady: mascot?.hasAttribute('data-ready') ?? false,
      mascotNearEmbedded: near(card),
      mascotCard: card?.getBoundingClientRect ? { x: Math.round(card.getBoundingClientRect().x), y: Math.round(card.getBoundingClientRect().y), w: Math.round(card.getBoundingClientRect().width) } : null,
    }
  })
  check('embedded subagent conversation mirrors its own running line and hides the host row', embedded.mainStatus && embedded.mainHostHidden === 'none'
    && embedded.embStatus && embedded.embRunningAttr && embedded.embHostHidden === 'none'
    && embedded.embStatusText.includes('用时') && embedded.embStatusHasWord, embedded)
  check('embedded composer receives conversation marks, root marker and seat padding', embedded.embCardMark === 'conversation'
    && embedded.embRootMark === 'conversation' && embedded.embCapsuleStyled && embedded.embSeatPadding === '8px', embedded)
  check('desktop mascot opens on the embedded subagent composer', embedded.mascotReady && embedded.mascotNearEmbedded, embedded)
  await page.screenshot({ path: path.join(SHOTS, 'embedded-subagent.png') })

  // Session activity must also decorate the embedded conversation, scoped to its own session.
  await page.waitForSelector('[data-conversation-content][data-conversation-variant="embedded"] .session-activity-flow', { timeout: 10000 })
  await page.waitForTimeout(400)
  const runningState = await page.evaluate(() => {
    const emb = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"]')
    const block = emb?.querySelector('.session-activity-flow')
    const group = block?.querySelector('.session-activity-flow-group')
    const groupSummary = group?.querySelector('.session-activity-flow-summary')
    const groupBody = group?.querySelector('.session-activity-flow-group-items')
    const groupInner = groupBody?.querySelector('.session-activity-flow-group-inner')
    const child = groupBody?.querySelector('.session-activity-flow-item')
    const childSummary = child?.querySelector('.session-activity-flow-summary')
    const childText = child?.querySelector('.session-activity-flow-text')
    const groupText = group?.querySelector('.session-activity-flow-text')
    const groupStyle = groupText ? getComputedStyle(groupText) : null
    const childStyle = childText ? getComputedStyle(childText) : null
    return {
      dots: document.querySelectorAll('.session-activity-flow-dot').length,
      groupExpanded: groupSummary?.getAttribute('aria-expanded') ?? null,
      groupBodyOpen: groupBody?.hasAttribute('data-open') ?? false,
      groupChildren: groupBody?.querySelectorAll('.session-activity-flow-item').length ?? 0,
      groupScrollTop: groupInner?.scrollTop ?? null,
      groupClientHeight: groupInner?.clientHeight ?? null,
      groupScrollHeight: groupInner?.scrollHeight ?? null,
      groupRunning: groupSummary?.hasAttribute('data-running') ?? false,
      groupShimmer: (groupStyle?.animationName ?? '').includes('session-activity-shimmer') && (groupStyle?.backgroundImage ?? '').includes('linear-gradient'),
      childRunning: childSummary?.hasAttribute('data-running') ?? false,
      childShimmer: (childStyle?.animationName ?? '').includes('session-activity-shimmer'),
      childExpanded: childSummary?.getAttribute('aria-expanded') ?? null,
      childDetailsOpen: child?.querySelector('.session-activity-details')?.hasAttribute('data-open') ?? false,
      childDetailsInert: child?.querySelector('.session-activity-details')?.inert ?? null,
      leadingIcons: document.querySelectorAll('.session-activity-flow-leading .session-activity-flow-icon svg').length,
      oldChevrons: document.querySelectorAll('.session-activity-flow-chevron').length,
      groupIconOpacity: groupSummary?.querySelector('.session-activity-flow-icon') ? getComputedStyle(groupSummary.querySelector('.session-activity-flow-icon')).opacity : null,
      groupUpOpacity: groupSummary?.querySelector('.session-activity-flow-chevron-up') ? getComputedStyle(groupSummary.querySelector('.session-activity-flow-chevron-up')).opacity : null,
      childIconOpacity: childSummary?.querySelector('.session-activity-flow-icon') ? getComputedStyle(childSummary.querySelector('.session-activity-flow-icon')).opacity : null,
      childDownOpacity: childSummary?.querySelector('.session-activity-flow-chevron-down') ? getComputedStyle(childSummary.querySelector('.session-activity-flow-chevron-down')).opacity : null,
    }
  })
  check('running source group auto-expands with shimmer and no status dot', runningState.dots === 0 && runningState.groupExpanded === 'true'
    && runningState.groupBodyOpen === true && runningState.groupChildren === 20
    && runningState.groupRunning && runningState.groupShimmer && runningState.childRunning && runningState.childShimmer, runningState)
  check('auto-expanded running source group scrolls its capped body to the latest child', runningState.groupScrollHeight !== null
    && runningState.groupClientHeight !== null && runningState.groupScrollHeight > runningState.groupClientHeight
    && runningState.groupScrollTop !== null
    && runningState.groupScrollTop + runningState.groupClientHeight >= runningState.groupScrollHeight - 2, {
      scrollTop: runningState.groupScrollTop,
      clientHeight: runningState.groupClientHeight,
      scrollHeight: runningState.groupScrollHeight,
    })
  check('source-group child rows stay collapsed by default', runningState.childExpanded === 'false' && runningState.childDetailsOpen === false && runningState.childDetailsInert === true, runningState)
  check('source group/child rows show icons with flow-style arrows (expanded up, collapsed icon)', runningState.leadingIcons >= 2 && runningState.oldChevrons === 0
    && runningState.groupIconOpacity === '0' && runningState.groupUpOpacity === '1'
    && runningState.childIconOpacity === '1' && runningState.childDownOpacity === '0', runningState)

  const embeddedChildSummary = page.locator('[data-conversation-content][data-conversation-variant="embedded"] .session-activity-flow-group-items .session-activity-flow-item:last-child .session-activity-flow-summary')
  const childBox = await embeddedChildSummary.boundingBox()
  if (childBox) await page.mouse.move(childBox.x + childBox.width / 2, childBox.y + childBox.height / 2)
  await page.waitForTimeout(180)
  const hoverState = await page.evaluate(() => {
    const child = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"] .session-activity-flow-group-items .session-activity-flow-item:last-child')
    const summary = child?.querySelector('.session-activity-flow-summary')
    return {
      icon: summary?.querySelector('.session-activity-flow-icon') ? getComputedStyle(summary.querySelector('.session-activity-flow-icon')).opacity : null,
      down: summary?.querySelector('.session-activity-flow-chevron-down') ? getComputedStyle(summary.querySelector('.session-activity-flow-chevron-down')).opacity : null,
      matchesHover: summary?.matches(':hover') ?? false,
    }
  })
  check('hovering a collapsed child swaps its icon for the down chevron', hoverState.icon === '0' && hoverState.down === '1', hoverState)
  await embeddedChildSummary.click()
  await page.waitForTimeout(100)
  const childMid = await page.evaluate(() => {
    const child = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"] .session-activity-flow-group-items .session-activity-flow-item:last-child')
    const details = child?.querySelector('.session-activity-details')
    return { height: details ? details.getBoundingClientRect().height : 0, transition: details ? getComputedStyle(details).transitionProperty : '' }
  })
  await page.waitForTimeout(220)
  const childOpen = await page.evaluate(() => {
    const child = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"] .session-activity-flow-group-items .session-activity-flow-item:last-child')
    const details = child?.querySelector('.session-activity-details')
    return { expanded: child?.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null, open: details?.hasAttribute('data-open') ?? false, inert: details?.inert ?? null, display: details ? getComputedStyle(details).display : null, height: details ? Math.round(details.getBoundingClientRect().height) : 0, text: details?.textContent ?? '', hasMono: details?.querySelector('.session-activity-lines') !== null }
  })
  check('clicking a source-group child expands its details with animated height', childOpen.expanded === 'true' && childOpen.open === true && childOpen.inert === false
    && childOpen.display === 'grid' && childOpen.height > 0 && childOpen.text.includes('$ echo test') && childOpen.hasMono
    && childMid.transition.includes('grid-template-rows') && childMid.height > 0 && childMid.height < childOpen.height,
    { childMid, childOpen })
  await embeddedChildSummary.click()
  await page.waitForTimeout(260)
  const childClosed = await page.evaluate(() => {
    const child = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"] .session-activity-flow-group-items .session-activity-flow-item:last-child')
    const details = child?.querySelector('.session-activity-details')
    return { expanded: child?.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null, open: details?.hasAttribute('data-open') ?? false, inert: details?.inert ?? null, height: details ? Math.round(details.getBoundingClientRect().height) : null, opacity: details ? getComputedStyle(details).opacity : null }
  })
  check('clicking the same source-group child again collapses it with animation back to zero height', childClosed.expanded === 'false' && childClosed.open === false
    && childClosed.inert === true && childClosed.height === 0 && childClosed.opacity === '0', childClosed)

  activityStatus = 'done'
  await page.waitForFunction(() => {
    const emb = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"]')
    const group = emb?.querySelector('.session-activity-flow-group')
    return group?.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') === 'false'
  }, undefined, { timeout: 6000 }).catch(() => {})
  await page.waitForTimeout(320)
  const settled = await page.evaluate(() => {
    const emb = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"]')
    const main = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
    const group = emb?.querySelector('.session-activity-flow-group')
    const body = group?.querySelector('.session-activity-flow-group-items')
    return {
      embExpanded: group?.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null,
      embBodyOpen: body?.hasAttribute('data-open') ?? false,
      embBodyHeight: body ? Math.round(body.getBoundingClientRect().height) : null,
      embBodyOpacity: body ? getComputedStyle(body).opacity : null,
      embRunning: group?.querySelector('.session-activity-flow-summary')?.hasAttribute('data-running') ?? false,
      mainExpanded: main?.querySelector('.session-activity-flow-group .session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null,
    }
  })
  check('finished source group stays expanded while the turn is active and drops the running shimmer', settled.embExpanded === 'true'
    && settled.embBodyOpen === true && settled.embBodyHeight > 0 && settled.embBodyOpacity === '1'
    && settled.embRunning === false && settled.mainExpanded === 'true', settled)

  // Expand groups manually (if collapsed) to check session isolation.
  const embeddedGroupSummary = page.locator('[data-conversation-content][data-conversation-variant="embedded"] .session-activity-flow-group > .session-activity-flow-summary').first()
  const mainGroupSummary = page.locator('[data-conversation-content][data-conversation-variant="main"] .session-activity-flow-group > .session-activity-flow-summary').first()
  if ((await embeddedGroupSummary.getAttribute('aria-expanded')) !== 'true') await embeddedGroupSummary.click()
  if ((await mainGroupSummary.getAttribute('aria-expanded')) !== 'true') await mainGroupSummary.click()
  await page.waitForTimeout(260)
  const activity = await page.evaluate(() => {
    const main = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
    const emb = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"]')
    const mainSession = main?.getAttribute('data-conversation-session') ?? ''
    const embSession = emb?.getAttribute('data-conversation-session') ?? ''
    const embBlock = emb?.querySelector('.session-activity-flow')
    const mainBlock = main?.querySelector('.session-activity-flow')
    const group = embBlock?.querySelector('.session-activity-flow-group')
    const groupInner = group?.querySelector('.session-activity-flow-group-inner')
    const embChild = embBlock?.querySelector('[data-session-activity-item]')
    const mainGroup = mainBlock?.querySelector('.session-activity-flow-group')
    const mainChild = mainBlock?.querySelector('[data-session-activity-item]')
    return {
      embSession, mainSession,
      embHasBlock: Boolean(embBlock), embTurn: embBlock?.getAttribute('data-session-activity-turn') ?? null,
      embItemId: embChild?.getAttribute('data-session-activity-item') ?? null,
      embChildText: embChild?.querySelector('.session-activity-flow-text')?.textContent ?? null,
      embBlockInsideProcess: embBlock?.parentElement?.hasAttribute('data-step-process-content') ?? false,
      embGroupText: group?.querySelector('.session-activity-flow-text')?.textContent ?? null,
      embGroupExpanded: group?.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null,
      embGroupHeight: groupInner ? Math.round(groupInner.getBoundingClientRect().height) : null,
      embGroupOverflowY: groupInner ? getComputedStyle(groupInner).overflowY : null,
      embGroupScrollable: groupInner ? groupInner.scrollHeight > groupInner.clientHeight : false,
      embGroupMaxHeight: groupInner ? getComputedStyle(groupInner).maxHeight : null,
      mainHasBlock: Boolean(mainBlock),
      mainItemId: mainChild?.getAttribute('data-session-activity-item') ?? null,
      mainGroupText: mainGroup?.querySelector('.session-activity-flow-text')?.textContent ?? null,
      mainContainsEmb: mainChild?.getAttribute('data-session-activity-item')?.includes(embSession) ?? false,
      embContainsMain: embChild?.getAttribute('data-session-activity-item')?.includes(mainSession) ?? false,
      embContainsOwn: embChild?.getAttribute('data-session-activity-item')?.includes(embSession) ?? false,
    }
  })
  check('embedded subagent conversation renders its own session-activity source group after manual expand', activity.embHasBlock
    && activity.embTurn === '1' && activity.embItemId === `item-${activity.embSession}-1`
    && activity.embGroupText === 'mock-source（20）' && activity.embGroupExpanded === 'true'
    && activity.embContainsOwn && !activity.embContainsMain
    && activity.embChildText?.includes(activity.embSession.slice(0, 12)), activity)
  check('main conversation keeps only its own session-activity items', activity.mainHasBlock
    && activity.mainItemId === `item-${activity.mainSession}-1` && activity.mainGroupText === 'mock-source（20）'
    && activity.mainContainsEmb === false && activity.mainSession !== activity.embSession, activity)
  check('expanded source parent group is capped at the 280px thinking-stream height and scrolls internally', activity.embGroupHeight !== null
    && activity.embGroupHeight <= 280 && activity.embGroupHeight > 0 && activity.embGroupOverflowY === 'auto'
    && activity.embGroupScrollable === true && /280px/.test(activity.embGroupMaxHeight ?? ''), {
      height: activity.embGroupHeight, overflowY: activity.embGroupOverflowY,
      scrollable: activity.embGroupScrollable, maxHeight: activity.embGroupMaxHeight,
    })

  const mainInput = await page.locator('[data-conversation-content][data-conversation-variant="main"] [data-composer-input]').boundingBox()
  if (mainInput) await page.mouse.click(mainInput.x + mainInput.width / 2, mainInput.y + mainInput.height / 2)
  await page.waitForTimeout(500)
  const moved = await page.evaluate(() => {
    const mainCard = document.querySelector('[data-conversation-content][data-conversation-variant="main"] [data-composer-card]')
    const mascot = document.querySelector('.dsh-jing-mascot')
    if (!mascot || !mainCard) return { nearMain: false, missing: true }
    const mr = mascot.getBoundingClientRect()
    const cr = mainCard.getBoundingClientRect()
    return { nearMain: Math.abs(mr.right - (cr.right - 12)) < 40 && mr.bottom <= cr.top + 4 && cr.top - mr.bottom < 140 }
  })
  check('clicking/focusing the main composer moves mascot back to main', moved.nearMain === true, moved)
  await context.close()
} catch (error) {
  console.error('ERROR', error.message)
  checks.push({ name: 'run', ok: false, detail: error.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter(c => !c.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
