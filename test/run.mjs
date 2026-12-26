/**
 * Drives one scripted chat turn against the scratch DSH Web host and reports
 * what the plugin did while streaming. Usage: node test/run.mjs <scenario>
 * Artifacts: .dsh/tmp/e2e/shots/<scenario>-*.png, <scenario>-summary.json and
 * <scenario>-samples.json (per-frame readings).
 */
import fs from 'node:fs'
import { artifactDir } from './artifacts.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { startMockLlm, SCENARIOS } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const E2E = path.join(ROOT, '.dsh', 'tmp', 'e2e')
const SHOTS = artifactDir

const scenarioName = process.argv[2] ?? 'thinking-long'
const label = process.env.E2E_LABEL ?? ''
const artifact = label === '' ? scenarioName : `${label}-${scenarioName}`
if (!SCENARIOS[scenarioName]) {
  console.error(`unknown scenario "${scenarioName}"; known: ${Object.keys(SCENARIOS).join(', ')}`)
  process.exit(2)
}

const countChanges = (list) => {
  let changes = 0
  let prev
  for (const value of list) {
    if (prev !== undefined && value !== prev) changes += 1
    prev = value
  }
  return changes
}

const consoleErrors = []
let mock
let host
let browser
let context
let page

try {
  fs.mkdirSync(SHOTS, { recursive: true })
  for (const file of fs.readdirSync(SHOTS)) {
    if (file.startsWith(`${artifact}-`)) fs.rmSync(path.join(SHOTS, file))
  }
  mock = await startMockLlm()
  mock.setScenario(scenarioName)
  host = await startHost({ mockUrl: mock.url, plugin: process.env.E2E_PLUGIN || undefined })
  if (process.env.E2E_PREFS) {
    try { seedHostPrefs(host.home, JSON.parse(process.env.E2E_PREFS)) } catch {}
  }
  browser = await chromium.launch()
  const height = Number(process.env.E2E_VIEWPORT_HEIGHT ?? 1000)
  const width = Number(process.env.E2E_VIEWPORT_WIDTH ?? 1440)
  const recordVideo = process.env.E2E_VIDEO === '1'
  context = await browser.newContext({
    viewport: { width, height },
    locale: 'zh-CN',
    ...(recordVideo ? { recordVideo: { dir: path.join(E2E, 'videos', artifact), size: { width, height } } } : {}),
  })
  if (process.env.E2E_CONTENT_WIDTH) {
    const contentWidth = process.env.E2E_CONTENT_WIDTH
    await context.addInitScript((raw) => {
      try { window.localStorage.setItem('dsh.conversation.contentWidth', raw) } catch {}
    }, contentWidth)
  }
  if (process.env.E2E_PREFS) {
    const prefs = process.env.E2E_PREFS
    await context.addInitScript((raw) => {
      try { window.localStorage.setItem('oh-my-jing:prefs', raw) } catch {}
    }, prefs)
  }
  page = await context.newPage()
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))

  const shot = (tag) => page.screenshot({ path: path.join(SHOTS, `${artifact}-${tag}.png`) })

  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(1500)
  await shot('00-before')

  await page.evaluate(() => {
    window.__e2e = { samples: [] }
    const ty = (el) => {
      if (el === null) return null
      const transform = getComputedStyle(el).transform
      if (!transform || transform === 'none') return 0
      const match = /matrix\(([^)]+)\)/.exec(transform)
      if (match === null) return 0
      const value = Number.parseFloat(match[1].split(',')[5])
      return Number.isFinite(value) ? value : 0
    }
    const read = () => {
      const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
      const sc = flow === null ? null : flow.closest('[data-conversation-scroll]')
      const flowYs = [...document.querySelectorAll('[data-chat-flow]')].map((el) => ty(el) ?? 0)
      const maxFlow = flowYs.reduce((best, value) => Math.abs(value) > Math.abs(best) ? value : best, 0)
      const think = document.querySelector('[data-variant="think"]')
      const win = think === null ? null : think.querySelector('[data-dsh-jing-reason-window], [data-dsh-claude-reason-window]')
      const text = win === null ? null : win.querySelector('[data-dsh-jing-reason-text], [data-dsh-claude-reason-text]')
      return {
        t: Math.round(performance.now()),
        flowY: maxFlow,
        scrollTop: sc === null ? null : Math.round(sc.scrollTop),
        scrollH: sc === null ? null : sc.scrollHeight,
        clientH: sc === null ? null : sc.clientHeight,
        following: flow !== null && flow.closest('[data-chat-following-tail]') !== null,
        streaming: document.querySelectorAll('[data-streaming]').length,
        reveal: (() => {
          let n = 0
          const reg = globalThis.CSS && globalThis.CSS.highlights
          if (reg && typeof reg.forEach === 'function') reg.forEach((h, k) => { if (String(k).includes('-tok-')) n += h.size })
          return n
        })(),
        running: document.querySelectorAll('[data-state="running"]').length,
        assistant: document.querySelectorAll('[data-chat-flow-kind="assistant-step"]').length,
        users: document.querySelectorAll('[data-chat-flow-kind="user"], [data-submission-echo]').length,
        chatRunning: document.querySelectorAll('[data-chat-running]').length,
        turnTail: document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length,
        think: think === null ? null : {
          state: think.getAttribute('data-state'),
          expanded: think.hasAttribute('data-expanded'),
          h: Math.round(think.getBoundingClientRect().height),
          top: Math.round(think.getBoundingClientRect().top),
        },
        win: win === null ? null : {
          height: Math.round(win.getBoundingClientRect().height),
          styleHeight: win.style.getPropertyValue('--dsh-jing-reason-window-height'),
          capped: (win.hasAttribute('data-dsh-jing-reason-capped') || win.hasAttribute('data-dsh-claude-reason-capped')),
          y: ty(text),
        },
        text: text === null ? null : {
          h: text.offsetHeight,
          rectH: Math.round(text.getBoundingClientRect().height),
          lineHeight: getComputedStyle(text).lineHeight,
          transform: text.style.transform,
          transition: text.style.transitionDuration,
        },
      }
    }
    const sample = () => {
      window.__e2e.samples.push(read())
      if (window.__e2e.samples.length < 3600) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })

  const prompt = SCENARIOS[scenarioName].prompt ?? `请给出简短回答（测试场景：${scenarioName}）。`
  await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
  await page.keyboard.type(prompt)
  await page.waitForTimeout(200)
  await page.keyboard.press('Enter')
  await page.waitForSelector('[data-chat-flow-kind="user"]', { state: 'attached', timeout: 20000 })

  const flags = {}
  let debugStream = null
  const deadline = Date.now() + 60000
  let settled = false
  while (Date.now() < deadline) {
    const state = await page.evaluate(() => {
      const think = document.querySelector('[data-variant="think"]')
      const win = document.querySelector('[data-dsh-jing-reason-window], [data-dsh-claude-reason-window]')
      const text = win === null ? null : win.querySelector('[data-dsh-jing-reason-text], [data-dsh-claude-reason-text]')
      const transform = text === null ? '' : getComputedStyle(text).transform
      const match = /matrix\(([^)]+)\)/.exec(transform)
      return {
        thinkRunning: think !== null && think.getAttribute('data-state') === 'running',
        thinkExpanded: think !== null && think.hasAttribute('data-expanded'),
        capped: win !== null && (win.hasAttribute('data-dsh-jing-reason-capped') || win.hasAttribute('data-dsh-claude-reason-capped')),
        y: match === null ? 0 : Math.abs(Number.parseFloat(match[1].split(',')[5])) || 0,
        assistant: document.querySelectorAll('[data-chat-flow-kind="assistant-step"]').length > 0,
        turnTail: document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0,
        running: document.querySelectorAll('[data-state="running"]').length,
        streaming: document.querySelectorAll('[data-streaming]').length,
      }
    })
    if (!flags.open && state.thinkRunning && state.thinkExpanded) {
      flags.open = true
      await shot('01-thinking-open')
    }
    if (!flags.capped && state.capped) {
      flags.capped = true
      await shot('02-thinking-capped')
    }
    if (!flags.stepped && state.y > 2) {
      flags.stepped = true
      await shot('03-thinking-step')
    }
    if (!flags.output && state.assistant) {
      flags.output = true
      debugStream = await page.evaluate(() => {
        const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
        const kids = flow === null ? [] : [...flow.children]
        return {
          bodyAttrs: [...document.body.attributes].map((a) => a.name).filter((n) => n.startsWith('data-')).join(' '),
          motion: document.body.getAttribute('data-dsh-claude-motion'),
          flows: document.querySelectorAll('[data-chat-flow]').length,
          kids: kids.length,
          lastKids: kids.slice(-4).map((el) => ({ streaming: el.querySelector('[data-streaming]') !== null, shimmer: el.querySelector('[data-shimmer]') !== null, kind: el.getAttribute('data-chat-flow-kind') })),
          following: flow !== null && flow.closest('[data-chat-following-tail]') !== null,
          flowTransform: flow === null ? null : getComputedStyle(flow).transform,
        }
      })
      await shot('04-output')
    }
    if (state.turnTail && state.running === 0 && state.streaming === 0) {
      settled = true
      break
    }
    await page.waitForTimeout(100)
  }
  if (!settled) throw new Error('turn did not settle in time')
  await page.waitForTimeout(500)
  await shot('05-after-turn')

  const debug = await page.evaluate(() => {
    const box = (el) => {
      const r = el.getBoundingClientRect()
      return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) }
    }
    const visible = (el) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    }
    return {
      groups: [...document.querySelectorAll('button[data-turn-process], button[data-process-activity]')].map((b) => ({
        attrs: [...b.attributes].map((a) => `${a.name}=${a.value}`).join(' '),
        box: box(b),
      })),
      thinks: [...document.querySelectorAll('[data-variant="think"]')].map((row) => {
        const control = row.querySelector('[data-disclosure-row][role="button"]')
        return {
          state: row.getAttribute('data-state'),
          expanded: row.hasAttribute('data-expanded'),
          visible: visible(row),
          box: box(row),
          controlVisible: control !== null && visible(control),
          parentHidden: row.closest('[hidden]') !== null,
        }
      }),
    }
  })


  const extra = await page.evaluate(() => ({
    groups: [...document.querySelectorAll('[data-step-process]')].map((group) => ({
      kinds: [...(group.querySelector('[data-step-process-content]')?.children ?? [])].map((el) => el.getAttribute('data-chat-flow-kind')),
      hidden: group.querySelector('[data-step-process-body]')?.hasAttribute('hidden') ?? null,
      header: (group.querySelector('button[data-process-activity]')?.textContent ?? '').trim(),
      summary: (() => {
        const span = group.querySelector('.dsh-jing-process-summary')
        if (span === null) return ''
        const parts = [...span.querySelectorAll('.dsh-jing-process-summary-part')]
        if (parts.length === 0) return span.textContent ?? ''
        return parts.map((part) => {
          const kids = [...part.children]
          const roll = kids[1]
          const digit = roll === undefined ? '' : ([...roll.querySelectorAll('.dsh-jing-process-summary-digit')]
            .find((el) => el.getAttribute('data-dsh-jing-roll') !== 'exit')?.textContent ?? '')
          return (kids[0]?.textContent ?? '') + digit + (kids[2]?.textContent ?? '')
        }).join('')
      })(),
      replaced: group.querySelectorAll('[data-dsh-jing-summary-replaced]').length,
    })),
    processBodies: [...document.querySelectorAll('[data-step-process-body]')].map((body) => ({
      hidden: body.hasAttribute('hidden'),
      scrollH: body.scrollHeight,
      clientH: body.clientHeight,
      scrollTop: Math.round(body.scrollTop),
    })),
    messageFolds: [...document.querySelectorAll('[data-message-bubble]')].map((bubble) => ({
      fold: bubble.getAttribute('data-dsh-jing-message-fold'),
      scrollH: bubble.scrollHeight,
      h: Math.round(bubble.getBoundingClientRect().height),
    })),
    foldToggles: [...document.querySelectorAll('.dsh-jing-message-fold-toggle')].map((toggle) => toggle.textContent),
  }))


  let messageToggle = null
  try {
    const toggle = page.locator('.dsh-jing-message-fold-toggle').first()
    if (await toggle.count() > 0) {
      const before = await page.evaluate(() => {
        const bubble = document.querySelector('[data-message-bubble]')
        return { fold: bubble?.getAttribute('data-dsh-jing-message-fold') ?? null, h: Math.round(bubble?.getBoundingClientRect().height ?? 0) }
      })
      await toggle.click()
      await page.waitForTimeout(300)
      const after = await page.evaluate(() => {
        const bubble = document.querySelector('[data-message-bubble]')
        const button = document.querySelector('.dsh-jing-message-fold-toggle')
        return { fold: bubble?.getAttribute('data-dsh-jing-message-fold') ?? null, h: Math.round(bubble?.getBoundingClientRect().height ?? 0), label: button?.textContent ?? null }
      })
      await shot('09-message-expanded')
      messageToggle = { before, after }
    }
  } catch (error) {
    messageToggle = { error: String(error) }
  }

  const afterTurn = await page.evaluate(() => ({
    thinks: [...document.querySelectorAll('[data-variant="think"]')].map((row) => ({
      state: row.getAttribute('data-state'),
      expanded: row.hasAttribute('data-expanded'),
    })),
    windows: document.querySelectorAll('[data-dsh-jing-reason-window], [data-dsh-claude-reason-window]').length,
  }))

  // Manual open after settle must stay open (never auto-collapsed). The host
  // folds the finished turn's process group by default; open both levels first.
  let manual = null
  try {
    for (const selector of ['button[data-turn-process]', 'button[data-process-activity]']) {
      const button = page.locator(`${selector}[aria-expanded="false"]`).first()
      if (await button.count() > 0) {
        await button.click({ timeout: 5000 })
        await page.waitForTimeout(400)
      }
    }
    const control = page.locator('[data-variant="think"] [data-disclosure-row][role="button"]:visible').first()
    if (await control.count() > 0) {
      await control.click({ timeout: 5000 })
      await page.waitForTimeout(800)
      await shot('06-manual-open')
      await page.waitForTimeout(1200)
      manual = await page.evaluate(() => [...document.querySelectorAll('[data-variant="think"]')].map((row) => ({
        state: row.getAttribute('data-state'),
        expanded: row.hasAttribute('data-expanded'),
      })))
      await shot('07-manual-open-still')
    }
  } catch (error) {
    manual = { error: String(error) }
  }


  let follow = null
  try {
    await page.evaluate(() => {
      const scroller = document.querySelector('[data-conversation-scroll]')
      if (scroller !== null) scroller.scrollTop = Math.max(0, scroller.scrollTop - 400)
    })
    await page.waitForTimeout(500)
    await shot('08-scrolled-up')
    follow = await page.evaluate(() => {
      const button = document.querySelector('[data-dsh-jing-follow-tail]')
      const rect = button?.getBoundingClientRect()
      const cards = [...document.querySelectorAll('[data-composer-card]')].filter((card) => card.getBoundingClientRect().height > 0)
      const card = cards.length === 0 ? null : cards.reduce((lowest, item) => item.getBoundingClientRect().top > lowest.getBoundingClientRect().top ? item : lowest)
      const cardRect = card?.getBoundingClientRect()
      const anyButton = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === '回到底部' || b.getAttribute('aria-label') === 'Back to bottom')
      const anyRect = anyButton?.getBoundingClientRect()
      return {
        attributed: button !== null,
        anyButton: anyButton !== undefined,
        anyRect: anyRect === undefined ? null : { cx: Math.round(anyRect.left + anyRect.width / 2), top: Math.round(anyRect.top), bottom: Math.round(anyRect.bottom) },
        rect: rect === undefined ? null : { cx: Math.round(rect.left + rect.width / 2), top: Math.round(rect.top), bottom: Math.round(rect.bottom), w: Math.round(rect.width), h: Math.round(rect.height) },
        cardTop: cardRect === undefined ? null : Math.round(cardRect.top),
      }
    })
  } catch (error) {
    follow = { error: String(error) }
  }


  let synthProcess = null
  if (process.env.E2E_SYNTH_PROCESS) {
    await page.evaluate(() => {
      const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
      const group = document.createElement('div')
      group.setAttribute('data-step-process', '')
      group.setAttribute('data-chat-turn', 'synth')
      const head = document.createElement('button')
      head.type = 'button'
      head.setAttribute('data-process-activity', 'thinking')
      head.innerHTML = '<span data-shimmer>synth</span>'
      const body = document.createElement('div')
      body.setAttribute('data-step-process-body', '')
      body.style.cssText = 'height:100px;overflow:auto'
      const content = document.createElement('div')
      content.setAttribute('data-step-process-content', '')
      for (let i = 0; i < 40; i += 1) {
        const line = document.createElement('div')
        line.style.height = '20px'
        line.textContent = 'line ' + i
        content.appendChild(line)
      }
      body.appendChild(content)
      group.appendChild(head)
      group.appendChild(body)
      flow.appendChild(group)
    })
    await page.waitForTimeout(900)
    synthProcess = await page.evaluate(() => {
      const body = document.querySelector('[data-step-process-body][style*="height:100px"]') ?? [...document.querySelectorAll('[data-step-process-body]')].pop()
      return { scrollTop: Math.round(body.scrollTop), max: body.scrollHeight - body.clientHeight, hidden: body.hasAttribute('hidden') }
    })
    await shot('10-synth-process')
  }

  const samples = await page.evaluate(() => window.__e2e.samples)
  let videoFile = null
  if (process.env.E2E_VIDEO === '1') {
    const video = page.video()
    if (video !== null) {
      await context.close()
      videoFile = path.join(E2E, 'videos', `${artifact}.webm`)
      fs.mkdirSync(path.dirname(videoFile), { recursive: true })
      await video.saveAs(videoFile)
    }
  }
  fs.writeFileSync(path.join(SHOTS, `${artifact}-samples.json`), `${JSON.stringify(samples)}\n`)
  const summary = {
    scenario: scenarioName,
    video: videoFile,
    debugStream,
    flags,
    debug,
    afterTurn,
    extra,
    messageToggle,
    follow,
    synthProcess,
    manual,
    samples: samples.length,
    flowFrames: samples.filter((s) => Math.abs(s.flowY ?? 0) > 0.5).length,
    maxFlowY: Math.round(Math.max(0, ...samples.map((s) => s.flowY ?? 0))),
    revealFrames: samples.filter((s) => (s.reveal ?? 0) > 0).length,
    maxReveal: Math.round(Math.max(0, ...samples.map((s) => s.reveal ?? 0))),
    thinkRunningFrames: samples.filter((s) => s.think?.state === 'running').length,
    autoExpandedRunningFrames: samples.filter((s) => s.think?.state === 'running' && s.think?.expanded).length,
    maxWindowHeight: Math.round(Math.max(0, ...samples.map((s) => s.win?.height ?? 0))),
    cappedFrames: samples.filter((s) => s.win?.capped).length,
    maxWindowY: Math.round(Math.max(0, ...samples.map((s) => Math.abs(s.win?.y ?? 0)))),
    stepChanges: countChanges(samples.map((s) => s.text?.transform ?? '')),
    okExpandedHeights: [...new Set(samples.filter((s) => s.think?.state === 'ok' && s.think?.expanded).map((s) => s.think.h))].sort((a, b) => a - b),
    consoleErrors,
    requests: mock.requests.length,
    shots: fs.readdirSync(SHOTS).filter((file) => file.startsWith(`${artifact}-`) && file.endsWith('.png')).sort(),
  }
  fs.writeFileSync(path.join(SHOTS, `${artifact}-summary.json`), `${JSON.stringify(summary, null, 2)}\n`)
  console.log(JSON.stringify(summary, null, 2))
} catch (error) {
  console.error('E2E failed:', error)
  process.exitCode = 1
} finally {
  await browser?.close().catch(() => {})
  await host?.stop().catch(() => {})
  await mock?.stop().catch(() => {})
}
