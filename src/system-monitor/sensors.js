import { promises as fsp } from 'node:fs'
import { join } from 'node:path'

export const SENSOR_ROOT = '/sys/class/hwmon'

async function readText(path) {
  try { return (await fsp.readFile(path, 'utf8')).trim() } catch { return '' }
}

async function readInt(path) {
  const text = await readText(path)
  if (!/^-?\d+$/.test(text)) return null
  const value = Number.parseInt(text, 10)
  return Number.isFinite(value) ? value : null
}

function naturalNumber(text, prefix) {
  const match = new RegExp(`^${prefix}(\\d+)$`).exec(text)
  return match === null ? Number.MAX_SAFE_INTEGER : Number(match[1])
}

/**
 * Discover every hwmon chip/channel generically: no hardware-name whitelist.
 * Returns structured items with a stable `${hwmon}:${channel}` id; the UI
 * composes labels/units. Unreadable channels and implausible values are skipped.
 */
export async function sensorsSnapshot(root = SENSOR_ROOT) {
  const items = []
  let directories = []
  try {
    directories = (await fsp.readdir(root)).filter((name) => /^hwmon\d+$/.test(name))
  } catch {
    return { items }
  }
  directories.sort((left, right) => naturalNumber(left, 'hwmon') - naturalNumber(right, 'hwmon'))
  for (const hwmon of directories) {
    const chip = await readText(join(root, hwmon, 'name'))
    if (chip === '') continue
    let entries = []
    try { entries = await fsp.readdir(join(root, hwmon)) } catch { continue }
    const channels = []
    for (const entry of entries) {
      const match = /^(temp|fan)(\d+)_input$/.exec(entry)
      if (match !== null) channels.push({ kind: match[1], channel: `${match[1]}${match[2]}`, order: Number(match[2]) })
    }
    channels.sort((left, right) => left.order - right.order)
    for (const { kind, channel } of channels) {
      const raw = await readInt(join(root, hwmon, `${channel}_input`))
      if (raw === null) continue
      const label = await readText(join(root, hwmon, `${channel}_label`))
      if (kind === 'temp') {
        const value = Math.round(raw / 100) / 10
        if (!Number.isFinite(value) || value < -50 || value > 150) continue
        items.push({ id: `${hwmon}:${channel}`, hwmon, kind: 'temp', chip, channel, label, value, unit: '°C' })
      } else {
        if (raw <= 0 || raw >= 50000) continue
        items.push({ id: `${hwmon}:${channel}`, hwmon, kind: 'fan', chip, channel, label, value: raw, unit: 'RPM' })
      }
    }
  }
  items.sort((left, right) => {
    if (left.kind !== right.kind) return left.kind === 'temp' ? -1 : 1
    const hw = naturalNumber(left.hwmon, 'hwmon') - naturalNumber(right.hwmon, 'hwmon')
    if (hw !== 0) return hw
    return naturalNumber(left.channel, left.kind) - naturalNumber(right.channel, right.kind)
  })
  return { items }
}
