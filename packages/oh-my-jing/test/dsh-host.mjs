/**
 * Boots a scratch, isolated DSH Web host for the e2e lane: its own $DSH_HOME
 * under .dsh/tmp/e2e/home (or .dsh/tmp/e2e/lanes/<E2E_LANE>/home for parallel lanes), the workspace seeded before boot, this plugin linked
 * into the scratch web profile, and the model route pointed at the local mock.
 */
import { spawn, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { E2E_ROOT } from './artifacts.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE_E2E = E2E_ROOT
const LANE = process.env.E2E_LANE
const E2E = LANE ? path.join(BASE_E2E, 'lanes', LANE) : BASE_E2E

const PROXY_KEYS = ['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy']

function seedWorkspace(home) {
  const directory = path.join(home, 'workspace')
  fs.mkdirSync(directory, { recursive: true })
  fs.mkdirSync(path.join(home, 'storages'), { recursive: true })
  fs.writeFileSync(path.join(directory, 'lane-note.md'), '# E2E lane workspace\n')
  const id = randomUUID()
  const now = new Date().toISOString()
  fs.writeFileSync(path.join(home, 'storages', 'workspace.json'), `${JSON.stringify({
    unit: { name: 'workspace', version: 2 },
    global: {
      initialized: true,
      workspaceIds: [id],
      archivedSessionIds: [],
      pinnedSessionIds: [],
      defaultWorkspaceId: id,
    },
    tables: {
      workspaces: {
        [id]: { path: directory, title: 'e2e-workspace', sessionIds: [], createdAt: now, updatedAt: now },
      },
    },
  }, null, 2)}\n`)
}

/** Environment for pnpm/dsh inside the sandbox: store and lock dirs stay in the workspace. */
export function laneEnv(home) {
  const env = { ...process.env }
  for (const key of PROXY_KEYS) delete env[key]
  const runtime = path.join(E2E, 'run')
  const shared = path.join(BASE_E2E)
  fs.mkdirSync(runtime, { recursive: true })
  try { fs.chmodSync(runtime, 0o700) } catch {}
  return {
    ...env,
    DSH_HOME: home,
    XDG_RUNTIME_DIR: runtime,
    PNPM_HOME: path.join(shared, 'pnpm-home'),
    pnpm_config_store_dir: path.join(shared, 'pnpm-store'),
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
  }
}

/**
 * @param options.mockUrl - base URL of the scripted model service.
 * @param options.preset - default agent preset id (`standard` keeps the legacy
 *   preset enabled for native-tool mock scenarios; `ptc` runs the alpha default
 *   preset with legacy presets off).
 * @returns `{ url, home, profile, stop(), exited }`; `url` carries the launch token.
 */
export async function startHost({ mockUrl, timeoutMs = 120000, fresh = true, plugin = ROOT, plugins = null, extraPatch = [], preset = 'standard' } = {}) {
  const home = path.join(E2E, 'home')
  const profile = 'web'
  if (fresh) fs.rmSync(home, { recursive: true, force: true })
  fs.mkdirSync(home, { recursive: true })
  seedWorkspace(home)
  const env = laneEnv(home)

  for (const entry of plugins ?? [plugin]) {
    const add = spawnSync('dsh', ['plugin', '--profile', profile, 'add', entry], { env, encoding: 'utf8' })
    if (add.status !== 0) {
      throw new Error(`dsh plugin add failed (${add.status}):\n${add.stdout}\n${add.stderr}`)
    }
  }

  const overlay = path.join(home, 'e2e.patch.yml')
  fs.writeFileSync(overlay, [
    '- id: llm-deepseek',
    '  config:',
    `    baseURL: ${mockUrl}`,
    '    apiKeyEnv: DSH_E2E_MOCK_KEY',
    '- id: ui-settings-general',
    '  config:',
    "    welcomeNoticeVersion: '2026-09-28.1'",
    '- id: ui-settings-models',
    '  config:',
    '    credentialOnboarding: false',
    '- id: agent-preset-registry',
    '  config:',
    `    default: ${preset}`,
    ...(preset === 'standard' ? ['    legacyEnabled: true'] : []),
    ...extraPatch,
    '',
  ].join('\n'))

  const child = spawn('dsh', ['--profile', profile, '--patch', overlay, '--port', '0', '--no-open', '--host', '127.0.0.1'], {
    env: { ...env, DSH_E2E_MOCK_KEY: 'mock-key' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  const exited = new Promise((resolve) => {
    child.on('exit', (code, signal) => resolve({ code, signal }))
  })

  const url = await new Promise((resolve, reject) => {
    let output = ''
    const timer = setTimeout(() => {
      child.kill('SIGTERM')
      reject(new Error(`no dsh web URL within ${timeoutMs} ms; output so far:\n${output}`))
    }, timeoutMs)
    const watch = (chunk) => {
      output += chunk.toString()
      const match = output.match(/dsh web: (http\S+)/)
      if (match !== null) {
        clearTimeout(timer)
        resolve(match[1])
      }
    }
    child.stdout.on('data', watch)
    child.stderr.on('data', watch)
    child.on('exit', () => {
      clearTimeout(timer)
      reject(new Error(`dsh web exited before printing a URL:\n${output}`))
    })
  })

  const stop = async () => {
    if (child.exitCode !== null || child.signalCode !== null) return
    child.kill('SIGTERM')
    const killed = await Promise.race([
      exited.then(() => true),
      new Promise((resolve) => setTimeout(() => resolve(false), 5000)),
    ])
    if (!killed) child.kill('SIGKILL')
  }

  return { url, home, profile, stop, exited }
}
