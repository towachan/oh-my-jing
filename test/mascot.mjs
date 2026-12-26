/**
 * M6 mascot packs e2e: local ZIP import (aboutme-pets-style metadata + standard
 * pack), optional large-sheet conversion, host storage/catalogue, desktop
 * mascot player, persistence, invalid-pack error and removal.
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
const aboutmeZip = makeZip({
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
const bigZip = makeZip({
  'test-big/manifest.json': JSON.stringify({ schemaVersion: 1, id: 'test-big', name: 'Big Pack', models: ['big'], idleAnimationId: 'big-idle' }),
  'test-big/actions.json': JSON.stringify({
    schemaVersion: 1,
    animations: [{
      id: 'big-idle', name: 'Big idle', category: 'Idle', mode: 'loop',
      sources: { webp: 'spritesheet/big.webp' },
      spritesheet: { frameWidth: 320, frameHeight: 16, columns: 1, rows: 1, frameCount: 1, fps: 1 },
    }],
  }),
  'test-big/mappings.json': JSON.stringify({ idle: ['big-idle'] }),
  'test-big/avatar.webp': BIG,
  'test-big/spritesheet/big.webp': BIG,
})
const badZip = makeZip({ 'bad/README.md': 'no manifest\n' })
fs.writeFileSync(path.join(FIX, 'test-pack.zip'), aboutmeZip)
fs.writeFileSync(path.join(FIX, 'test-big.zip'), bigZip)
fs.writeFileSync(path.join(FIX, 'bad.zip'), badZip)

const openSettings = async (page) => {
  if (await page.locator('.dsh-jing-settings').count() === 0) {
    if (await page.locator('nav button', { hasText: 'Oh My Jing' }).count() === 0) {
      if (await page.locator('button[aria-label="设置"]').count() > 0) {
        await page.locator('button[aria-label="设置"]').first().click()
      } else {
        await page.locator('button[aria-label="账号菜单"]').click()
        await page.locator('[role="menuitem"]', { hasText: '设置' }).first().click()
      }
    }
    await page.locator('nav button', { hasText: 'Oh My Jing' }).first().click()
  }
  await page.waitForSelector('.dsh-jing-settings', { timeout: 10000 })
  const tab = page.locator('.dsh-jing-settings-tab[data-settings-tab="extras"]')
  if (await tab.count() > 0 && (await tab.getAttribute('aria-selected')) !== 'true') {
    await tab.click()
    await page.waitForTimeout(100)
  }
  await page.waitForTimeout(200)
}
const closeSettings = async (page) => {
  if (await page.locator('.dsh-jing-settings').count() === 0) return
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)
}
const importZip = async (page, file) => {
  await page.locator('input[data-mascot-import="zip"]').setInputFiles(path.join(FIX, file))
}

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('text-overflow')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1360, height: 920 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  page.on('dialog', (dialog) => { void dialog.accept() })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await replaceHostPrefs(page, { composerScope: 'all', mascotEnabled: false })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(500)
  await openSettings(page)
  check('mascot settings group is present', (await page.locator('.dsh-jing-settings-group').count()) === 10)
  check('mascot settings group title', await page.locator('.dsh-jing-settings-group-title', { hasText: '桌面角色' }).count() === 1)

  await importZip(page, 'test-pack.zip')
  await page.waitForSelector('.dsh-jing-mascot-item[data-mascot-pack="test-pack"]', { timeout: 30000 })
  await page.waitForTimeout(300)
  const afterImport = await page.evaluate(async () => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    const res = await fetch(new URL('oh-my-jing/mascots', document.baseURI))
    const cat = await res.json()
    const item = cat.packs.find(p => p.id === 'test-pack')
    const packRes = await fetch(new URL(`oh-my-jing/mascots?id=test-pack&rev=${item.rev}`, document.baseURI))
    const pack = (await packRes.json()).pack
    const licRes = await fetch(new URL(`oh-my-jing/mascots?id=test-pack&rev=${item.rev}&file=license`, document.baseURI))
    return { prefs, cat, pack, license: await licRes.text(), itemText: document.querySelector('.dsh-jing-mascot-item[data-mascot-pack="test-pack"]')?.textContent ?? '' }
  })
  check('aboutme-pets zip import stores normalized pack on host', afterImport.pack.id === 'test-pack'
    && afterImport.pack.actions.length === 4 && afterImport.pack.defaults.idle?.[0] === '待机'
    && afterImport.pack.defaults.thinking?.includes('工作')
    && afterImport.pack.defaults['poke-left']?.includes('挥手')
    && afterImport.pack.defaults.drag?.[0] === '拖拽'
    && afterImport.pack.actions.find(a => a.id === '挥手')?.audio === true, afterImport.pack)
  check('import auto-selects pack and preserves license', afterImport.prefs.mascotPack === 'test-pack'
    && afterImport.prefs.mascotEnabled === true
    && afterImport.license.includes('Synthetic test fixture license')
    && afterImport.itemText.includes('Test Pack') && afterImport.itemText.includes('4 个动作')
    && afterImport.itemText.includes('含 LICENSE'), { prefs: afterImport.prefs, license: afterImport.license, itemText: afterImport.itemText })

  await closeSettings(page)
  await page.waitForSelector('.dsh-jing-mascot[data-ready]', { timeout: 15000 })
  const player = await page.evaluate(() => {
    const host = document.querySelector('.dsh-jing-mascot')
    const canvas = host?.querySelector('canvas')
    return host && canvas ? {
      packId: host.getAttribute('data-pack-id'), action: host.getAttribute('data-action'),
      scene: host.getAttribute('data-scene'), width: canvas.width, height: canvas.height,
      display: getComputedStyle(host).display, bodyAttr: document.body.hasAttribute('data-dsh-jing-mascot'),
      rect: (() => { const r = host.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) } })(),
    } : null
  })
  check('desktop mascot player mounts near composer in idle', player !== null && player.packId === 'test-pack'
    && player.action === '待机' && player.scene === 'base:idle'
    && player.width === 16 && player.height === 16 && player.display !== 'none'
    && player.bodyAttr === true && player.rect.h > 50 && player.rect.w > 50, player)
  await page.screenshot({ path: path.join(SHOTS, 'mascot-desktop.png') })
  await page.locator('.dsh-jing-mascot canvas').click({ position: { x: 8, y: 8 } })
  await page.waitForFunction(() => document.querySelector('.dsh-jing-mascot')?.getAttribute('data-action') === '挥手', { timeout: 2000 }).catch(() => {})
  const clicked = await page.evaluate(() => document.querySelector('.dsh-jing-mascot')?.getAttribute('data-action'))
  check('clicking mascot plays a mapped reaction action', clicked === '挥手', { clicked })

  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForSelector('.dsh-jing-mascot[data-ready]', { timeout: 15000 })
  const persisted = await page.evaluate(() => ({
    packId: document.querySelector('.dsh-jing-mascot')?.getAttribute('data-pack-id'),
    action: document.querySelector('.dsh-jing-mascot')?.getAttribute('data-action'),
  }))
  check('mascot selection and host pack survive reload', persisted.packId === 'test-pack' && persisted.action === '待机', persisted)

  await openSettings(page)
  await page.locator('input[data-mascot-import="zip"]').setInputFiles(path.join(FIX, 'bad.zip'))
  await page.waitForSelector('.dsh-jing-mascot-status[data-error]', { timeout: 15000 })
  const badError = await page.locator('.dsh-jing-mascot-status[data-error]').textContent()
  check('invalid zip reports a clear error', (badError ?? '').includes('manifest.json'), badError)

  await importZip(page, 'test-big.zip')
  await page.waitForSelector('.dsh-jing-mascot-item[data-mascot-pack="test-big"]', { timeout: 40000 })
  const bigPack = await page.evaluate(async () => {
    const res = await fetch(new URL('oh-my-jing/mascots', document.baseURI))
    const cat = await res.json()
    const item = cat.packs.find(p => p.id === 'test-big')
    const packRes = await fetch(new URL(`oh-my-jing/mascots?id=test-big&rev=${item.rev}`, document.baseURI))
    const pack = (await packRes.json()).pack
    return { item, action: pack.actions[0] }
  })
  check('large spritesheet is converted to a compact 160×200 atlas on import', bigPack.action?.width === 160
    && bigPack.action?.height === 200 && bigPack.action?.columns === 10
    && bigPack.action?.frames === 1 && bigPack.item?.count === 1, bigPack)

  const items = page.locator('.dsh-jing-mascot-item')
  check('two packs remain listed after imports', (await items.count()) === 2, await items.count())
  // Remove the active big pack and verify the player unmounts.
  await page.locator('.dsh-jing-mascot-item[data-mascot-pack="test-big"] .dsh-jing-mascot-button', { hasText: '移除' }).click()
  await page.waitForFunction(() => !document.querySelector('.dsh-jing-mascot-item[data-mascot-pack="test-big"]'), { timeout: 15000 })
  await page.waitForTimeout(400)
  const afterRemove = await page.evaluate(async () => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    const cat = await (await fetch(new URL('oh-my-jing/mascots', document.baseURI))).json()
    return { prefs, packs: cat.packs.map(p => p.id), mascot: document.querySelector('.dsh-jing-mascot') !== null }
  })
  check('removing active pack clears selection and host storage', afterRemove.packs.length === 1
    && afterRemove.packs[0] === 'test-pack' && afterRemove.prefs.mascotPack === ''
    && afterRemove.prefs.mascotEnabled === false && afterRemove.mascot === false, afterRemove)
  await context.close()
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
