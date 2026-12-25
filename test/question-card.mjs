/**
 * Question-card e2e: mock asks two questions; the theme relocates/restyles the
 * first card, adds the custom label and submit hint, answers it, verifies the
 * settled reply styling, then disables the pref on the second card and checks
 * the host card is handed back intact.
 * Artifacts: .dsh/tmp/e2e/shots/question-card*.png.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const E2E = path.join(HERE, '..', '.dsh', 'tmp', 'e2e')
const SHOTS = path.join(E2E, 'shots')
fs.mkdirSync(SHOTS, { recursive: true })
const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const storePrefs = async (page, patch) => {
  await page.evaluate((p) => {
    const prefs = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    Object.assign(prefs, p)
    const next = JSON.stringify(prefs)
    localStorage.setItem('oh-my-jing:prefs', next)
    window.dispatchEvent(new StorageEvent('storage', { key: 'oh-my-jing:prefs', newValue: next }))
  }, patch)
  await page.waitForTimeout(450)
}

const mock = await startMockLlm()
let host
let browser
try {
  mock.setScenario('ask-question-twice')
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type('提问卡片测试')
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-dsh-jing-question-surface]', { timeout: 20000 })
  await page.waitForTimeout(600)

  const readCard = () => page.evaluate(() => {
    const frame = document.querySelector('[data-question-key]')
    const surface = document.querySelector('[data-dsh-jing-question-surface]')
    const item = surface?.closest('.dsh-jing-question-flow-item')
    const flow = document.querySelector('[data-slot="conversation.chat.flow"]')
    const seat = frame?.closest('[data-composer-seat]')
    const fallback = seat?.querySelector('[data-chain-overlay-fallback="conversation.composer"]')
    const cs = surface ? getComputedStyle(surface) : null
    const header = surface?.querySelector(':scope > header')
    const customRow = surface?.querySelector('[data-dsh-jing-question-custom]')
    const customLabel = surface?.querySelector('.dsh-jing-question-custom-label')
    const shortcut = surface?.querySelector('.dsh-jing-question-submit-shortcut')
    const submit = surface?.querySelector(':scope > footer > div:last-child > button:not([aria-label]):last-child')
    const firstOption = surface?.querySelector('[data-option-row] button[role]')
    const active = document.activeElement
    return {
      frameExists: frame != null,
      relocated: frame?.hasAttribute('data-dsh-jing-question-relocated') ?? false,
      frameDisplay: frame ? getComputedStyle(frame).display : null,
      surfaceExists: surface != null,
      itemExists: item != null,
      itemAfterFlow: item != null && flow != null && item.parentElement === flow.parentElement && item.previousElementSibling === flow,
      surfaceInItem: item != null && surface != null && item.contains(surface),
      radius: cs?.borderTopLeftRadius ?? null,
      border: cs?.borderTopWidth ?? null,
      bg: cs?.backgroundColor ?? null,
      optionRows: surface?.querySelectorAll('[data-option-row]').length ?? 0,
      customMode: customRow?.getAttribute('data-dsh-jing-question-custom') ?? null,
      customLabel: customLabel?.textContent ?? null,
      customLabelRole: customLabel?.getAttribute('role') ?? null,
      customActive: customRow?.hasAttribute('data-dsh-jing-question-custom-active') ?? false,
      customChoice: surface?.hasAttribute('data-dsh-jing-question-custom-choice') ?? false,
      textareaFocused: active !== null && active.tagName === 'TEXTAREA' && surface?.contains(active) === true,
      headerButtons: surface?.querySelectorAll(':scope > header button').length ?? 0,
      headerDisplay: header ? getComputedStyle(header).display : null,
      headerTitled: header?.classList.contains('dsh-jing-question-titled') ?? false,
      shortcut: shortcut?.textContent ?? null,
      submitDisabled: submit?.disabled ?? null,
      firstOptionChecked: firstOption?.getAttribute('aria-checked') ?? null,
      fallbackDisplay: fallback ? getComputedStyle(fallback).display : null,
    }
  })

  const card = await readCard()
  check('question frame hidden after relocation', card.frameExists && card.relocated && card.frameDisplay === 'none', card)
  check('question surface moved to end of conversation flow', card.surfaceExists && card.itemExists && card.itemAfterFlow && card.surfaceInItem, card)
  check('question surface restyled', card.radius === '14px' && card.border === '1px', card)
  check('custom option row gets label', card.optionRows >= 2 && card.customMode === 'row' && card.customLabel === '其他' && card.customLabelRole === 'radio', card)
  check('header keeps its minimize and close controls visible', card.headerButtons >= 2 && card.headerDisplay === 'flex' && card.headerTitled === false, card)
  const optionAlignment = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('[data-dsh-jing-question-surface] [data-option-row]')]
    return rows.map((row) => {
      const button = row.querySelector('button[role]')
      const mark = button?.firstElementChild
      if (!button || !mark) return null
      const b = button.getBoundingClientRect()
      const m = mark.getBoundingClientRect()
      return {
        role: button.getAttribute('role'),
        hasDescription: row.querySelector('[data-option-description]') !== null,
        delta: Math.abs((b.top + b.bottom) / 2 - (m.top + m.bottom) / 2),
      }
    })
  })
  check('single-choice radio is vertically centred in each option row', optionAlignment.length >= 2
    && optionAlignment.every((row) => row !== null && row.role === 'radio' && row.delta <= 1), optionAlignment)
  check('submit button gets Enter hint', card.shortcut !== null && card.shortcut.includes('Enter'), card)
  check('composer fallback shown while card relocated', card.fallbackDisplay === 'contents', card)
  await page.screenshot({ path: path.join(SHOTS, 'question-card.png') })

  const minimize = page.locator('[data-dsh-jing-question-surface] > header button').first()
  await minimize.click()
  await page.waitForTimeout(450)
  const minimized = await readCard()
  check('minimizing updates the header class through the observer', minimized.headerTitled === true && minimized.headerDisplay === 'flex', minimized)
  await page.locator('[data-dsh-jing-question-surface] > header button').first().click()
  await page.waitForTimeout(450)

  await page.locator('.dsh-jing-question-custom-label').first().click()
  await page.waitForTimeout(350)
  const custom = await readCard()
  check('custom label selects and focuses the custom answer', custom.customActive === true && custom.customChoice === true && custom.textareaFocused === true, custom)

  await page.locator('[data-dsh-jing-question-surface] [data-option-row] button[role]').first().click()
  await page.waitForTimeout(300)
  const selected = await readCard()
  check('choosing an option clears custom choice and enables submit', selected.customChoice === false && selected.firstOptionChecked === 'true' && selected.submitDisabled === false, selected)

  await page.locator('[data-dsh-jing-question-surface] > footer > div:last-child > button:not([aria-label]):last-child').click()
  await page.waitForFunction(() => document.querySelectorAll('[data-question-key]').length === 0 || document.querySelector('[data-dsh-jing-question-surface]') === null, undefined, { timeout: 15000 })
  await page.waitForSelector('[data-dsh-jing-question-surface]', { timeout: 20000 })
  await page.waitForTimeout(700)
  const second = await readCard()
  check('second question card is relocated and styled too', second.relocated && second.itemAfterFlow && second.radius === '14px' && second.customLabel === '其他', second)
  check('multi-question card hides Enter hint on Next step', second.shortcut === null, second)

  const reply = await page.evaluate(() => {
    const el = document.querySelector('[data-question-reply]')
    if (!el) return null
    const dt = el.querySelector('dt')
    const dd = el.querySelector('dd')
    const dtCs = dt ? getComputedStyle(dt) : null
    const ddCs = dd ? getComputedStyle(dd) : null
    return { exists: true, dtSize: dtCs?.fontSize ?? null, ddWeight: ddCs?.fontWeight ?? null, ddText: dd?.textContent ?? null }
  })
  check('settled question reply exists and is restyled', reply !== null && reply.dtSize === '12px' && reply.ddWeight === '500', reply)
  await page.screenshot({ path: path.join(SHOTS, 'question-card-second.png') })

  // Multi-question paging reuses the custom row DOM: clearing the selection
  // state and refreshing the radio/checkbox role must survive the page change.
  await page.locator('.dsh-jing-question-custom-label').first().click()
  await page.waitForTimeout(300)
  const multiCustom = await readCard()
  check('custom label role follows single-select question', multiCustom.customMode === 'row' && multiCustom.customLabelRole === 'radio'
    && multiCustom.customChoice === true && multiCustom.customActive === true, multiCustom)
  await page.locator('[data-dsh-jing-question-surface] > footer > div:last-child > button:not([aria-label]):last-child').click()
  await page.waitForTimeout(500)
  const multiPage = await readCard()
  check('next question clears custom state and switches label role to checkbox', multiPage.customMode === 'row'
    && multiPage.customLabelRole === 'checkbox' && multiPage.customChoice === false && multiPage.customActive === false, multiPage)
  await page.screenshot({ path: path.join(SHOTS, 'question-card-multi.png') })

  await storePrefs(page, { questionCard: false })
  const off = await readCard()
  check('turning questionCard off hands the pending card back', off.surfaceExists === false
    && off.frameExists === true && off.relocated === false && off.frameDisplay !== 'none'
    && off.itemExists === false && off.fallbackDisplay === 'none', off)
  const frameShape = await page.evaluate(() => {
    const frame = document.querySelector('[data-question-key]')
    const section = frame?.querySelector(':scope > section')
    return frame ? { hasSection: section !== null, sectionSurface: section?.hasAttribute('data-dsh-jing-question-surface') ?? false, sectionParentIsFrame: section?.parentElement === frame } : null
  })
  check('host frame contains its section again', frameShape !== null && frameShape.hasSection && frameShape.sectionParentIsFrame && frameShape.sectionSurface === false, frameShape)

  await storePrefs(page, { questionCard: true })
  const back = await readCard()
  check('turning questionCard back on relocates the card again', back.surfaceExists === true && back.relocated === true && back.itemAfterFlow === true, back)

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
