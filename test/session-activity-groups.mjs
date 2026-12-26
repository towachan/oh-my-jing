/**
 * Generic supplemental-activity source grouping e2e:
 * every source groups into its own parent row; configured and generic labels
 * are shown; single/multi children,
 * default collapse, auto-expand for active sources and per-source details.
 */
import { chromium } from './node_modules/playwright/index.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'
import { patchHostPrefs, replaceHostPrefs, seedHostPrefs } from './prefs-helper.mjs'

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }

const now = Date.now()
const items = [
  { id: 'esc-1', source: 'alpha', status: 'done', text: '工具检查 · bash → 自动放行', time: now - 60000, statusText: '自动放行', description: ['模式: 自动放行'], lines: ['模型: deepseek', '模式: 自动放行', '来源: 权限请求'], turn: 1 },
  { id: 'esc-2', source: 'alpha', status: 'done', text: '工具检查 · sudo ls', time: now - 59000, statusText: '拒绝', description: ['模式: 拒绝'], turn: 1 },
  { id: 'beta-1', source: 'beta', status: 'done', text: 'read_file · src/foo.js', icon: 'terminal', time: now - 58000, description: ['行号: 1-40'], turn: 1 },
  { id: 'beta-2', source: 'beta', status: 'done', text: 'run_command · npm test', icon: 'constructor', time: now - 57000, description: ['sandbox: workspace-write'], lines: ['npm test'], turn: 1 },
  { id: 'custom-1', source: 'gamma', status: 'running', text: '通用来源条目 1', time: now - 56000, turn: 1 },
  { id: 'custom-2', source: 'gamma', status: 'done', text: '通用来源条目 2', time: now - 55000, turn: 1 },
]
let activityItems = items
const mock = await startMockLlm()
let host
let browser
try {
  await fetch(`${mock.url}/__scenario`, { method: 'POST', body: JSON.stringify({ scenario: { holdMs: 5000, text: ['开始输出。', '继续输出。', '还有内容。'], pieceDelayMs: 400 } }) })
  host = await startHost({ mockUrl: mock.url })
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1360, height: 920 }, locale: 'zh-CN', colorScheme: 'dark' })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  await page.route('**/session-activity/list', async (route) => {
    const body = JSON.parse(route.request().postData() || '{}')
    const payload = body.payload ?? {}
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      type: 'server-response', rpcId: body.rpcId,
      result: { ok: true, value: { sessionId: payload.sessionId ?? 'x', revision: 1, runId: 'groups-e2e', turnKey: '1:1000', items: activityItems } },
    }) })
  })
  await page.addInitScript(() => {
    try {
      localStorage.setItem('oh-my-jing:prefs', JSON.stringify({
        activitySources: [
          { source: 'alpha', label: '阿尔法', icon: 'sparkle' },
          { source: 'beta', label: '贝塔', icon: 'bolt' },
        ],
        activityIconRules: [
          { match: 'read_*', icon: 'file' },
          { match: 'run_command', icon: 'terminal' },
          { match: '工具*', icon: 'file' },
        ],
      }))
    } catch {}
  })
  seedHostPrefs(host.home, {
    activitySources: [
      { source: 'alpha', label: '阿尔法', icon: 'sparkle' },
      { source: 'beta', label: '贝塔', icon: 'bolt' },
    ],
    activityIconRules: [
      { match: 'read_*', icon: 'file' },
      { match: 'run_command', icon: 'terminal' },
      { match: '工具*', icon: 'file' },
    ],
  })
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
  await page.waitForTimeout(400)
  await page.locator('[data-composer-input]').click()
  await page.keyboard.type('通用来源分组')
  await page.keyboard.press('Enter')
  await page.waitForSelector('.session-activity-flow', { timeout: 20000 })
  await page.waitForTimeout(500)

  const initial = await page.evaluate(() => {
    const flow = document.querySelector('.session-activity-flow')
    const groups = [...(flow?.querySelectorAll(':scope > .session-activity-flow-group') ?? [])]
    return {
      directItems: [...(flow?.children ?? [])].filter((el) => !el.classList.contains('session-activity-flow-group')).length,
      groups: groups.map((group) => ({
        source: group.getAttribute('data-session-activity-group'),
        label: group.querySelector('.session-activity-flow-text')?.textContent ?? null,
        expanded: group.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null,
        bodyOpen: group.querySelector('.session-activity-flow-group-items')?.hasAttribute('data-open') ?? false,
        children: group.querySelectorAll('.session-activity-flow-group-items .session-activity-flow-item').length,
        icon: group.querySelector(':scope > .session-activity-flow-summary .session-activity-flow-leading')?.getAttribute('data-activity-icon') ?? null,
        paddingRight: group.querySelector('.session-activity-flow-group-inner') ? getComputedStyle(group.querySelector('.session-activity-flow-group-inner')).paddingRight : null,
        childExpanded: [...group.querySelectorAll('.session-activity-flow-group-items .session-activity-flow-item')].map((row) => row.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null),
      })),
      dots: document.querySelectorAll('.session-activity-flow-dot').length,
    }
  })
  const labels = initial.groups.map((group) => group.label)
  check('all sources group by source with configured/generic labels',
    initial.directItems === 0 && initial.groups.length === 3
    && labels.join('|') === '阿尔法（2）|贝塔（2）|gamma（2）'
    && initial.groups.map((group) => group.source).join('|') === 'alpha|beta|gamma', initial)
  const alphaGroup = initial.groups[0]
  const betaGroup = initial.groups[1]
  const gammaGroup = initial.groups[2]
  check('all source groups default expanded during the active turn (children default collapsed)',
    alphaGroup.expanded === 'true' && alphaGroup.bodyOpen === true && alphaGroup.children === 2
    && betaGroup.expanded === 'true' && betaGroup.bodyOpen === true && betaGroup.children === 2
    && gammaGroup.expanded === 'true' && gammaGroup.bodyOpen === true && gammaGroup.children === 2
    && [...alphaGroup.childExpanded, ...betaGroup.childExpanded, ...gammaGroup.childExpanded].length === 6
    && [...alphaGroup.childExpanded, ...betaGroup.childExpanded, ...gammaGroup.childExpanded].every((v) => v === 'false')
    && initial.dots === 0, initial)
  check('group icons use source config and item icons use optional item.icon with safe fallback',
    alphaGroup.icon === 'sparkle' && betaGroup.icon === 'bolt' && gammaGroup.icon === 'bolt', initial)
  check('parent group child rows keep right padding away from the scrollbar',
    initial.groups.every((group) => group.paddingRight === '12px'), initial.groups.map((group) => group.paddingRight))

  const alphaSummary = page.locator('.session-activity-flow-group[data-session-activity-group="alpha"] > .session-activity-flow-summary')
  await alphaSummary.click()
  await page.waitForTimeout(240)
  const folded = await page.evaluate(() => {
    const group = document.querySelector('.session-activity-flow-group[data-session-activity-group="alpha"]')
    return group?.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null
  })
  check('clicking an auto-expanded group collapses it manually while the turn is active', folded === 'false', folded)
  await alphaSummary.click()
  await page.waitForTimeout(260)
  const opened = await page.evaluate(() => {
    const groups = [...document.querySelectorAll('.session-activity-flow-group')]
    const alphaGroup = groups.find((group) => group.getAttribute('data-session-activity-group') === 'alpha')
    const rows = [...alphaGroup.querySelectorAll('.session-activity-flow-group-items .session-activity-flow-item')]
    return {
      expanded: alphaGroup.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null,
      rows: rows.map((row) => row.querySelector('.session-activity-flow-text')?.textContent ?? null),
      childExpanded: rows.map((row) => row.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null),
      childIcons: rows.map((row) => row.querySelector('.session-activity-flow-leading')?.getAttribute('data-activity-icon') ?? null),
      hasEscapeText: alphaGroup.textContent.includes('工具检查 · bash → 自动放行'),
    }
  })
  check('clicking a generic source group expands its child rows (children still default collapsed)',
    opened.expanded === 'true' && opened.rows.length === 2
    && opened.rows[0] === '工具检查 · bash → 自动放行' && opened.rows[1] === '工具检查 · sudo ls'
    && opened.childExpanded.every((v) => v === 'false') && opened.hasEscapeText
    && opened.childIcons.length === 2 && opened.childIcons.every((icon) => icon === 'file'), opened)

  const betaIcons = await page.evaluate(() => {
    const group = document.querySelector('.session-activity-flow-group[data-session-activity-group="beta"]')
    const icons = [...group.querySelectorAll('.session-activity-flow-group-items .session-activity-flow-item > .session-activity-flow-summary .session-activity-flow-leading')].map((el) => el.getAttribute('data-activity-icon'))
    return { icons, expanded: group.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null }
  })
  check('item.icon wins; invalid icons fall through to configured tool-icon rules without using group icon', betaIcons.expanded === 'true'
    && betaIcons.icons.length === 2 && betaIcons.icons[0] === 'terminal' && betaIcons.icons[1] === 'terminal', betaIcons)
  const gammaIcons = await page.evaluate(() => {
    const group = document.querySelector('.session-activity-flow-group[data-session-activity-group="gamma"]')
    return [...group.querySelectorAll('.session-activity-flow-group-items .session-activity-flow-item > .session-activity-flow-summary .session-activity-flow-leading')].map((el) => el.getAttribute('data-activity-icon'))
  })
  check('invalid/unknown item icons with no matching rule safely fall back to bolt', gammaIcons.length === 2 && gammaIcons.every((icon) => icon === 'bolt'), gammaIcons)

  await page.locator('.session-activity-flow-group[data-session-activity-group="alpha"] .session-activity-flow-group-items .session-activity-flow-summary').first().click()
  await page.waitForTimeout(220)
  const detail = await page.evaluate(() => {
    const group = document.querySelector('.session-activity-flow-group[data-session-activity-group="alpha"]')
    const child = group?.querySelector('.session-activity-flow-group-items .session-activity-flow-item')
    const details = child?.querySelector('.session-activity-details')
    return {
      open: details?.hasAttribute('data-open') ?? false,
      text: details?.textContent ?? '',
      rows: [...(details?.querySelectorAll('.session-activity-line') ?? [])].map((el) => el.textContent),
      hasCodeBlock: details?.querySelector('.session-activity-lines') !== null,
      childExpanded: child?.querySelector('.session-activity-flow-summary')?.getAttribute('aria-expanded') ?? null,
    }
  })
  check('generic source child details keep source label, dedupe and non-code formatting for short lines',
    detail.open === true && detail.childExpanded === 'true'
    && detail.text.includes('来源: alpha') && detail.rows.filter((row) => row === '模式: 自动放行').length === 1
    && detail.text.includes('模型: deepseek') && detail.hasCodeBlock === false, detail)
  activityItems = items.map((item) => ({ ...item, status: 'done' }))
  const collapsedAtOutputStart = await page.waitForFunction(() => {
    const groups = [...document.querySelectorAll('.session-activity-flow-group')]
    const streaming = document.querySelector('[data-streaming]') !== null
    return streaming && groups.length > 0 && groups.every((group) => group.querySelector(':scope > .session-activity-flow-summary')?.getAttribute('aria-expanded') === 'false'
      && group.querySelector(':scope > .session-activity-flow-group-items')?.hasAttribute('data-open') === false)
  }, undefined, { timeout: 15000 }).then(() => true).catch(() => false)
  check('parent groups collapse when the assistant answer starts outputting (still streaming)', collapsedAtOutputStart)
  await context.close()
} catch (error) {
  console.error('ERROR', error.message)
  checks.push({ name: 'run', ok: false, detail: error.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter((item) => !item.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed, consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
