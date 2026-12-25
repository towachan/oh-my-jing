import { promises as fsp } from 'node:fs'
import { join } from 'node:path'

async function readInt(path) {
  try {
    const value = Number.parseInt((await fsp.readFile(path, 'utf8')).trim(), 10)
    return Number.isInteger(value) ? value : null
  } catch {
    return null
  }
}

async function readTempC(path) {
  const value = await readInt(path)
  return value === null ? null : Math.round(value / 100) / 10
}

export async function sensorsSnapshot() {
  const temps = {}
  const fans = []
  let directories = []
  try {
    directories = (await fsp.readdir('/sys/class/hwmon')).slice().sort()
  } catch {
    return { temps, fans }
  }
  const names = new Map()
  for (const name of directories) {
    try { names.set(name, (await fsp.readFile(join('/sys/class/hwmon', name, 'name'), 'utf8')).trim()) }
    catch { /* unreadable sensor directory */ }
  }
  const find = (wanted) => directories.find((name) => names.get(name) === wanted)
  const k10 = find('k10temp')
  if (k10) temps.cpu = await readTempC(join('/sys/class/hwmon', k10, 'temp1_input'))
  const amdgpu = find('amdgpu')
  if (amdgpu) temps.gpu = await readTempC(join('/sys/class/hwmon', amdgpu, 'temp1_input'))
  const nct = find('nct6687')
  if (nct) {
    temps.board = await readTempC(join('/sys/class/hwmon', nct, 'temp1_input'))
    for (let index = 1; index <= 10; index += 1) {
      const rpm = await readInt(join('/sys/class/hwmon', nct, `fan${index}_input`))
      if (rpm) fans.push({ channel: `fan${index}`, rpm })
    }
  }
  const mem = []
  const nvme = []
  for (const directory of directories) {
    const name = names.get(directory)
    if (name === 'spd5118') {
      const value = await readTempC(join('/sys/class/hwmon', directory, 'temp1_input'))
      if (value !== null) mem.push(value)
    } else if (name === 'nvme') {
      const value = await readTempC(join('/sys/class/hwmon', directory, 'temp1_input'))
      if (value !== null) nvme.push(value)
    }
  }
  if (mem.length > 0) temps.mem = mem
  if (nvme.length > 0) temps.nvme = nvme
  for (const key of Object.keys(temps)) {
    if (temps[key] === null) delete temps[key]
  }
  return { temps, fans }
}
