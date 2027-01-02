/**
 * Default alpha preset smoke e2e (`ptc`): the model routes tools through
 * `run_code` instead of direct tool calls. Verify the running row, composer
 * card, nested program-call row and tail following under that preset.
 */
import { launchBrowser } from './browser.mjs'
import { startMockLlm } from './mock-llm.mjs'
import { startHost } from './dsh-host.mjs'

const checks = []
const consoleErrors = []
const check = (name, ok, detail) => { checks.push({ name, ok: Boolean(ok), ...(ok ? {} : { detail }) }); if (!ok) console.error('FAIL', name, JSON.stringify(detail)) }
const scenario = {
  steps: [
    {
      thinking: ['先跑一个 PTC 程序。'],
      toolUse: [{
        name: 'run_code',
        input: {
          code: "inspect(await tools.bash({ description: '查看工作区', command: 'sleep 1.2 && printf ptc-ok' }))",
          description: '查看工作区',
        },
      }],
      pieceDelayMs: 10,
    },
    { thinking: ['程序返回后整理回答。'], text: ['PTC 冒烟回答：', '运行行、', '输入卡和滚动跟随正常。'], pieceDelayMs: 30 },
  ],
}
const mock = await startMockLlm()
let host = null
let browser = null
try {
  browser = await launchBrowser()
  for (const spec of [{ label: 'desktop', width: 1280, height: 900 }, { label: 'phone', width: 390, height: 844, mobile: true }]) {
    const reqStart = mock.requests.length
    await fetch(mock.url + '/__scenario', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scenario }) })
    host = await startHost({ mockUrl: mock.url, preset: 'ptc' })
    const context = await browser.newContext({
      viewport: { width: spec.width, height: spec.height },
      deviceScaleFactor: spec.mobile ? 2 : 1,
      isMobile: spec.mobile === true,
      hasTouch: spec.mobile === true,
      locale: 'zh-CN',
      colorScheme: 'dark',
    })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`${spec.label}: ${m.text()}`) })
    page.on('pageerror', (error) => consoleErrors.push(`${spec.label}: pageerror: ${error.message}`))
    await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForSelector('[data-composer-input]', { timeout: 60000 })
    await page.waitForTimeout(500)
    await page.evaluate(() => document.querySelector('[data-composer-input]')?.focus())
    await page.keyboard.type('PTC 冒烟')
    const primary = page.locator('[data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]')
    if (await primary.count() > 0) await primary.first().click()
    else await page.locator('[data-composer-card] button[class*="_primary"]').first().click()

    await page.waitForSelector('[data-dsh-jing-composer-status]', { timeout: 15000 })
    const running = await page.evaluate(() => {
      const R = (el) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { x: Math.round(r.x * 10) / 10, right: Math.round(r.right * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }
      }
      const status = document.querySelector('[data-dsh-jing-composer-status]')
      const card = document.querySelector('[data-composer-card]')
      return {
        status: R(status), card: R(card),
        statusText: status?.querySelector('.dsh-jing-composer-status-text')?.textContent ?? '',
      }
    })
    check(`${spec.label}: running row appears under the ptc preset and aligns with the composer card`,
      running.status !== null && running.card !== null
      && Math.abs(running.status.x - running.card.x) <= 1 && Math.abs(running.status.right - running.card.right) <= 1
      && running.status.h > 0 && running.statusText.includes('用时') && running.statusText.trim().length > 0, running)

    await page.waitForSelector('[data-program-call="run_code"]', { state: 'attached', timeout: 15000 })
    const tools = await page.evaluate(() => ({
      programCall: document.querySelector('[data-program-call]') !== null,
      programName: document.querySelector('[data-program-call]')?.getAttribute('data-program-call') ?? null,
      programState: document.querySelector('[data-program-call]')?.getAttribute('data-state') ?? null,
    }))
    check(`${spec.label}: ptc renders the run_code program-call row`, tools.programCall && tools.programName === 'run_code', tools)

    await page.waitForFunction(() => (
      document.querySelectorAll('[data-chat-flow-kind="turn-tail"]').length > 0
      && document.querySelectorAll('[data-dsh-jing-composer-status]').length === 0
      && document.querySelectorAll('[data-streaming]').length === 0
    ), undefined, { timeout: 20000 })
    await page.waitForTimeout(500)
    const settled = await page.evaluate(() => {
      const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
      const scroller = flow?.closest('[data-conversation-scroll]')
      const top = scroller ? Math.round(scroller.scrollTop) : null
      const floor = scroller ? Math.round(scroller.scrollHeight - scroller.clientHeight) : null
      const card = document.querySelector('[data-composer-card]')
      const cr = card?.getBoundingClientRect()
      return {
        following: flow?.closest('[data-chat-following-tail]') !== null,
        top, floor,
        card: cr ? { w: Math.round(cr.width), h: Math.round(cr.height) } : null,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth,
        programRows: document.querySelectorAll('[data-program-call="run_code"]').length,
        finalText: (flow?.textContent ?? '').includes('PTC 冒烟回答'),
      }
    })
    check(`${spec.label}: ptc turn ends at the tail with the composer and final answer intact`,
      settled.following && settled.top !== null && settled.floor !== null
      && Math.abs(settled.floor - settled.top) <= 2 && settled.card !== null && settled.card.w > 0 && settled.card.h > 0
      && settled.scrollWidth <= settled.innerWidth + 1 && settled.programRows > 0
      && settled.finalText, settled)
    const requests = mock.requests.slice(reqStart).filter((request) => request.tools > 0)
    check(`${spec.label}: the session sends only the ptc run_code tool schema`, requests.length >= 2 && requests.every((request) => request.tools === 1), requests)
    await context.close()
    await host.stop()
    host = null
  }
  check('no console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3))
} catch (error) {
  console.error('ERROR', error)
  checks.push({ name: 'run', ok: false, detail: error.message })
} finally {
  if (browser) await browser.close()
  if (host) await host.stop()
  mock.stop?.()
}
const failed = checks.filter((c) => !c.ok)
console.log(JSON.stringify({ ok: failed.length === 0 && consoleErrors.length === 0, total: checks.length, failed: failed.map((c) => c.name), consoleErrors }, null, 1))
process.exit(failed.length === 0 && consoleErrors.length === 0 ? 0 : 1)
