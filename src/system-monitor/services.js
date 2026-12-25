import { runCommand } from './exec.js'

function parseUnits(stdout) {
  const rows = []
  for (const raw of stdout.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const parts = line.split(/\s+/)
    if (parts.length < 4) continue
    rows.push({
      name: parts[0],
      load: parts[1],
      active: parts[2],
      sub: parts[3],
      description: parts.slice(4).join(' '),
    })
  }
  return rows
}

async function listUnits(user, signal) {
  const args = ['list-units', '--type=service', '--all', '--no-pager', '--plain', '--no-legend']
  if (user) args.unshift('--user')
  const result = await runCommand('systemctl', args, { timeout: 5000, signal })
  return result.ok ? parseUnits(result.stdout) : []
}

export function systemServices(signal) { return listUnits(false, signal) }
export function userServices(signal) { return listUnits(true, signal) }
