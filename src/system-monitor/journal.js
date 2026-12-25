import { readFileSync } from 'node:fs'
import { runCommand } from './exec.js'

function groupGids() {
  const gids = new Set()
  try {
    for (const line of readFileSync('/etc/group', 'utf8').split('\n')) {
      const [name, , gid] = line.split(':')
      if (name === 'systemd-journal' || name === 'adm') {
        const value = Number.parseInt(gid, 10)
        if (Number.isInteger(value)) gids.add(value)
      }
    }
  } catch {}
  return gids
}

/** Whether the DSH process can read the full system journal without extra group membership. */
export function journalScope() {
  const groups = new Set(typeof process.getgroups === 'function' ? process.getgroups() : [])
  if (typeof process.getgid === 'function') groups.add(process.getgid())
  for (const gid of groupGids()) {
    if (groups.has(gid)) return 'system'
  }
  return 'user'
}

export async function recentJournal(lines = 30, unit = null, { signal, scope = journalScope() } = {}) {
  const args = ['-q', '-n', String(lines), '--no-pager', '-o', 'short-iso']
  if (scope === 'user') args.unshift('--user')
  if (unit) args.push('-u', unit)
  const result = await runCommand('journalctl', args, { timeout: 5000, signal })
  if (!result.ok) return []
  const rows = result.stdout.split(/\r?\n/)
  if (rows.length > 0 && rows[rows.length - 1] === '') rows.pop()
  return rows.slice(-lines)
}
