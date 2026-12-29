/**
 * Run all e2e files concurrently, each in its own DSH home/runtime lane.
 * Usage: node test/run-e2e.mjs [--jobs N] [--filter text]
 * E2E_BROWSER=webkit switches every test to WebKit.
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { E2E_ROOT } from './artifacts.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const TEST = path.join(ROOT, 'test')
const EXCLUDE = new Set(['artifacts.mjs', 'browser.mjs', 'dsh-host.mjs', 'mock-llm.mjs', 'prefs-helper.mjs', 'run.mjs', 'run-e2e.mjs'])
const args = process.argv.slice(2)
const option = (name, fallback) => {
  const index = args.indexOf(name)
  return index >= 0 && args[index + 1] !== undefined ? args[index + 1] : fallback
}
const jobs = Math.max(1, Number(option('--jobs', process.env.E2E_JOBS || '4')))
const filter = option('--filter', '')
const runId = option('--run-id', '')
const browserLabel = (process.env.E2E_BROWSER || 'chromium').toLowerCase().replace(/[^a-z0-9_-]/g, '')
const lanePrefix = `${browserLabel}-${runId || process.pid}`.replace(/[^a-z0-9_-]/g, '')
fs.mkdirSync(path.join(E2E_ROOT, 'lanes'), { recursive: true })
const tests = fs.readdirSync(TEST)
  .filter((name) => name.endsWith('.mjs') && !name.endsWith('.test.mjs') && !EXCLUDE.has(name))
  .filter((name) => filter === '' || name.includes(filter))
  .sort()
const results = []
let index = 0
let failed = 0
const started = Date.now()
const runOne = (name) => new Promise((resolve) => {
  const begin = Date.now()
  const env = { ...process.env, E2E_LANE: `${lanePrefix}-${name.replace(/\.mjs$/, '')}` }
  const child = spawn(process.execPath, [path.join(TEST, name)], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] })
  let output = ''
  child.stdout.on('data', (chunk) => { output += chunk })
  child.stderr.on('data', (chunk) => { output += chunk })
  child.on('exit', (code, signal) => {
    const seconds = ((Date.now() - begin) / 1000).toFixed(1)
    const ok = code === 0 && signal === null
    if (!ok) failed += 1
    const line = `${ok ? 'PASS' : 'FAIL'} ${name} (${seconds}s)`
    console.log(line)
    if (!ok) {
      console.log(output.trim().split('\n').slice(-30).join('\n'))
    }
    results.push({ name, ok, code, signal, seconds: Number(seconds), output })
    resolve()
  })
})
const worker = async () => {
  while (index < tests.length) {
    const current = tests[index]
    index += 1
    await runOne(current)
  }
}
await Promise.all(Array.from({ length: Math.min(jobs, tests.length) }, worker))
const total = ((Date.now() - started) / 1000).toFixed(1)
const sum = results.reduce((value, item) => value + item.seconds, 0).toFixed(1)
console.log(JSON.stringify({
  ok: failed === 0,
  total: results.length,
  failed: results.filter((item) => !item.ok).map((item) => item.name),
  jobs,
  browser: process.env.E2E_BROWSER || 'chromium',
  wallSeconds: Number(total),
  sumOfTestSeconds: Number(sum),
}, null, 1))
process.exitCode = failed === 0 ? 0 : 1
