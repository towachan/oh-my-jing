/**
 * Parent-group auto expand/collapse timing e2e (detailed / verbose / foldedReplies=final):
 * - While a turn is processing (including after an interim reply text and after
 *   every source item already finished), every source group auto-expands.
 * - When the answer row streams its text, the groups auto-collapse.
 * - A new running turn wakes an idle activity poller immediately.
 */
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const firstScenario = {
  steps: [
    {
      thinking: ['先想一想。'],
      toolUse: [{ name: 'bash', input: { command: 'sleep 6' } }],
      text: ['中途说明：我先跑个命令。'],
      pieceDelayMs: 20,
    },
    {
      thinking: ['再想一想。'],
      text: ['最终', '回答', '来了', '，', '这是', '流式', '输出', '的', '文字', '。'],
      pieceDelayMs: 250,
    },
  ],
}
const secondScenario = {
  steps: [
    {
      holdMs: 3500,
      thinking: ['第二轮先想想。'],
      text: ['第二轮', '回答', '来了', '。'],
      pieceDelayMs: 250,
    },
  ],
}
const cases = [
  { label: 'detailed', extraPatch: [], wake: true },
  { label: 'verbose', extraPatch: ['- id: ui-chat', '  config:', '    transcriptView: verbose'] },
  { label: 'final-replies', extraPatch: ['- id: ui-chat', '  config:', '    foldedReplies: final'] },
]

const mock = await startMockLlm()
let browser
try {
  browser = await chromium.launch()
  for (const testCase of cases) {
    let host
    let context
    try {
      await fetch(`${mock.url}/__scenario`, { method: 'POST', body: JSON.stringify({ scenario: firstScenario }) })
      host = await startHost({ mockUrl: mock.url, extraPatch: testCase.extraPatch })
      context = await browser.newContext({ viewport: { width: 1360, height: 920 }, locale: 'zh-CN', colorScheme: 'dark' })
      const page = await context.newPage()
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`[${testCase.label}] ${m.text()}`) })
      const now = Date.now()
      let activityItems = [
        { id: 'esc-1', source: 'mock-review', status: 'running', text: '提权自检 · bash', time: now, turn: 1 },
        { id: 'acp-1', source: 'mock-acp', status: 'running', text: 'read_file · a.js', time: now + 1, turn: 1 },
      ]
      await page.route('**/session-activity/list', async (route) => {
        const body = JSON.parse(route.request().postData() || '{}')
        const payload = body.payload ?? {}
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
          type: 'server-response', rpcId: body.rpcId,
          result: { ok: true, value: { sessionId: payload.sessionId ?? 'x', revision: 1, runId: `autofold-${testCase.label}`, turnKey: '1:1000', items: activityItems } },
        }) })
      })
      await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
      await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
      await page.waitForTimeout(400)
      await page.locator('[data-composer-input]').click()
      await page.keyboard.type('父分组自动展开时机')
      await page.keyboard.press('Enter')
      await page.waitForSelector('.session-activity-flow', { timeout: 20000 })

      const readGroups = () => page.evaluate(() => {
        const groups = [...document.querySelectorAll('.session-activity-flow-group')]
        return {
          count: groups.length,
          open: groups.length > 0 && groups.every((g) => g.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') === 'true'),
          bodyOpen: groups.length > 0 && groups.every((g) => g.querySelector(':scope > .session-activity-flow-group-items')?.hasAttribute('data-open')),
          midText: [...document.querySelectorAll('[data-chat-flow-kind="assistant-step"]')].some((el) => (el.textContent ?? '').includes('中途说明')),
          finalStreaming: [...document.querySelectorAll('[data-chat-flow-kind="assistant-step"]')].some((el) => (el.textContent ?? '').includes('最终回答') && el.querySelector('[data-streaming]') !== null),
          toolShimmer: [...document.querySelectorAll('[data-step-process] button[data-process-activity]')].some((h) => h.querySelector('[data-shimmer]') !== null),
          hasProcessMembers: document.querySelector('[data-step-process] [data-turn-process-member]') !== null,
          answerRowMember: document.querySelector('[data-chat-flow-kind="assistant-step"]:not([data-step-process])[data-chat-group-part="response"]')?.hasAttribute('data-turn-process-member') ?? null,
        }
      })

      // 1) Processing with an interim reply text already present: both groups expand.
      await page.waitForFunction(() => {
        const mid = [...document.querySelectorAll('[data-chat-flow-kind="assistant-step"]')].some((el) => (el.textContent ?? '').includes('中途说明'))
        const shimmer = [...document.querySelectorAll('[data-step-process] button[data-process-activity]')].some((h) => h.querySelector('[data-shimmer]') !== null)
        return mid && shimmer && document.querySelectorAll('.session-activity-flow-group').length === 2
      }, undefined, { timeout: 20000 })
      const expanded = await page.waitForFunction(() => {
        const groups = [...document.querySelectorAll('.session-activity-flow-group')]
        return groups.length === 2 && groups.every((g) => g.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') === 'true'
          && g.querySelector(':scope > .session-activity-flow-group-items')?.hasAttribute('data-open'))
      }, undefined, { timeout: 3000 }).then(() => true).catch(() => false)
      const beforeDone = await readGroups()
      check(`[${testCase.label}] presentation mode applied to the scratch host`,
        beforeDone.hasProcessMembers === (testCase.label !== 'verbose')
        && beforeDone.answerRowMember === (testCase.label === 'final-replies'), beforeDone)
      check(`[${testCase.label}] parent groups auto-expand during processing after intermediate reply text`, expanded && beforeDone.count === 2, beforeDone)

      // 2) All source items finish while processing continues: groups stay expanded until the answer streams.
      activityItems = activityItems.map((item) => ({ ...item, status: 'done' }))
      await page.waitForTimeout(2500)
      const afterDone = await readGroups()
      check(`[${testCase.label}] parent groups stay expanded after child items finish while processing continues`,
        afterDone.count === 2 && afterDone.open && afterDone.bodyOpen && afterDone.midText && afterDone.toolShimmer && !afterDone.finalStreaming, afterDone)

      // 3) Answer row streaming collapses the groups.
      const collapsedAtOutputStart = await page.waitForFunction(() => {
        const groups = [...document.querySelectorAll('.session-activity-flow-group')]
        const streaming = [...document.querySelectorAll('[data-chat-flow-kind="assistant-step"]')].some((el) => (el.textContent ?? '').includes('最终回答') && el.querySelector('[data-streaming]') !== null)
        return streaming && groups.length > 0 && groups.every((group) => group.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') === 'false'
          && group.querySelector(':scope > .session-activity-flow-group-items')?.hasAttribute('data-open') === false)
      }, undefined, { timeout: 20000 }).then(() => true).catch(() => false)
      check(`[${testCase.label}] parent groups collapse while the answer streams`, collapsedAtOutputStart)

      if (testCase.wake === true) {
        // Wait until the turn closed and the idle poller is armed, then start a new turn with a done item for turn 2.
        await page.waitForFunction(() => document.querySelector('[data-chat-running]') === null, undefined, { timeout: 20000 })
        await page.waitForTimeout(3000)
        activityItems = [{ id: 'esc-2', source: 'mock-review', status: 'done', text: '第二轮自检', time: Date.now(), turn: 2 }]
        await fetch(`${mock.url}/__scenario`, { method: 'POST', body: JSON.stringify({ scenario: secondScenario }) })
        const startedAt = Date.now()
        await page.locator('[data-composer-input]').click()
        await page.keyboard.type('第二轮唤醒')
        await page.keyboard.press('Enter')
        const woke = await page.waitForFunction(() => {
          const group = document.querySelector('.session-activity-flow[data-session-activity-turn="2"] .session-activity-flow-group[data-session-activity-group="mock-review"]')
          return group !== null && group.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') === 'true'
        }, undefined, { timeout: 3000 }).then(() => true).catch(() => false)
        check('[detailed] new running turn wakes the idle activity poller within 3s', woke && Date.now() - startedAt < 3000, Date.now() - startedAt)
      }
    } catch (error) {
      console.error('ERROR', testCase.label, error.message)
      checks.push({ name: `[${testCase.label}] run`, ok: false, detail: error.message })
    } finally {
      if (context) await context.close()
      if (host) await host.stop()
    }
  }
} catch (error) {
  console.error('ERROR', error.message)
  checks.push({ name: 'run', ok: false, detail: error.message })
} finally {
  if (browser) await browser.close()
  mock.stop?.()
}
const failed = checks.filter((item) => !item.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
