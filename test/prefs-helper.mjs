/**
 * Test helpers for Host-backed user preferences.
 * Tests seed the real Host store (or call the real owner route) instead of
 * writing localStorage directly: localStorage is only a first-paint cache and
 * the Host file is authoritative after boot.
 */
import fs from 'node:fs'
import path from 'node:path'

export const prefsFile = (home) => path.join(home, 'oh-my-jing', 'prefs.json')

export function seedHostPrefs(home, prefs, { revision } = {}) {
  const file = prefsFile(home)
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
  let current = 0
  try { current = JSON.parse(fs.readFileSync(file, 'utf8')).revision ?? 0 } catch {}
  const nextRevision = typeof revision === 'number' ? revision : (Number.isInteger(current) && current >= 0 ? current + 1 : 1)
  fs.writeFileSync(file, JSON.stringify({
    schemaVersion: 1,
    revision: nextRevision,
    updatedAt: new Date().toISOString(),
    prefs: prefs ?? {},
  }), { mode: 0o600 })
  try { fs.chmodSync(file, 0o600) } catch {}
  return nextRevision
}

export function clearHostPrefs(home) {
  try { fs.rmSync(prefsFile(home), { force: true }) } catch {}
}

async function callPrefs(page, method, payload) {
  return page.evaluate(async ({ method, payload }) => {
    const response = await fetch(new URL('oh-my-jing/prefs', document.baseURI), {
      method,
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const snapshot = await response.json()
    if (!response.ok) throw new Error(`prefs ${method} failed: ${response.status} ${JSON.stringify(snapshot)}`)
    const current = JSON.parse(localStorage.getItem('oh-my-jing:prefs') || '{}')
    const stored = payload?.prefs !== undefined ? (snapshot.prefs ?? {}) : { ...current, ...(payload?.patch ?? {}), ...(snapshot.prefs ?? {}) }
    const raw = JSON.stringify(stored)
    localStorage.setItem('oh-my-jing:prefs', raw)
    localStorage.removeItem('oh-my-jing:prefs:pending')
    window.dispatchEvent(new StorageEvent('storage', { key: 'oh-my-jing:prefs', newValue: raw }))
    return snapshot
  }, { method, payload })
}

/** Patch a few keys through the real Host route and refresh the local cache. */
export async function patchHostPrefs(page, patch) {
  return callPrefs(page, 'PATCH', { patch })
}

/** Replace the whole Host prefs object through the real Host route. */
export async function replaceHostPrefs(page, prefs) {
  return callPrefs(page, 'PUT', { prefs })
}
