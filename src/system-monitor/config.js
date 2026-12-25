/**
 * Monitor configuration: env > plugin config.monitor > defaults.
 * Invalid values warn and fall back; they never throw or block plugin loading.
 */
export const MONITOR_DEFAULTS = Object.freeze({
  snapshotMs: 2000,
  idleMs: 30000,
  historyMs: 10000,
  retentionHours: 24,
  containersMs: 5000,
  processCacheMs: 2500,
  processTop: 10,
  containerRuntime: 'docker',
})

const ENV = {
  snapshotMs: 'OH_MY_JING_MONITOR_SNAPSHOT_MS',
  idleMs: 'OH_MY_JING_MONITOR_IDLE_MS',
  historyMs: 'OH_MY_JING_MONITOR_HISTORY_MS',
  retentionHours: 'OH_MY_JING_MONITOR_RETENTION_HOURS',
  containersMs: 'OH_MY_JING_MONITOR_CONTAINERS_MS',
  processCacheMs: 'OH_MY_JING_MONITOR_PROCESS_CACHE_MS',
  processTop: 'OH_MY_JING_MONITOR_PROCESS_TOP',
  containerRuntime: 'OH_MY_JING_MONITOR_CONTAINER_RUNTIME',
}

const RANGES = {
  snapshotMs: [500, 60000],
  idleMs: [5000, 3600000],
  historyMs: [1000, 300000],
  retentionHours: [1, 720],
  containersMs: [1000, 300000],
  processCacheMs: [500, 60000],
  processTop: [1, 100],
}

function parseInteger(value) {
  if (typeof value === 'number' && Number.isInteger(value)) return value
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim())
  return undefined
}

function resolveInteger(name, env, pluginConfig, warn) {
  const [min, max] = RANGES[name]
  const fallback = MONITOR_DEFAULTS[name]
  const envRaw = env[ENV[name]]
  if (envRaw !== undefined && envRaw !== null && envRaw !== '') {
    const value = parseInteger(envRaw)
    if (value !== undefined && value >= min && value <= max) return value
    warn(`invalid ${ENV[name]}; expected integer ${min}..${max}; using default ${fallback}`)
    return fallback
  }
  const configRaw = pluginConfig?.[name]
  if (configRaw !== undefined && configRaw !== null) {
    const value = parseInteger(configRaw)
    if (value !== undefined && value >= min && value <= max) return value
    warn(`invalid monitor.${name}; expected integer ${min}..${max}; using default ${fallback}`)
    return fallback
  }
  return fallback
}

function resolveRuntime(env, pluginConfig, warn) {
  const envValue = env[ENV.containerRuntime]
  const raw = envValue !== undefined && envValue !== null && envValue !== ''
    ? envValue
    : pluginConfig?.containerRuntime
  if (raw === undefined || raw === null || raw === '') return MONITOR_DEFAULTS.containerRuntime
  if (typeof raw === 'string') {
    const value = raw.trim()
    const lower = value.toLowerCase()
    if (lower === 'off' || lower === 'none' || lower === 'disabled') return null
    if (/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(value)) return value
  }
  warn(`invalid ${ENV.containerRuntime} or monitor.containerRuntime; using default ${MONITOR_DEFAULTS.containerRuntime}`)
  return MONITOR_DEFAULTS.containerRuntime
}

export function resolveMonitorConfig({ env = process.env, pluginConfig, logger } = {}) {
  const warn = (message) => { try { logger?.warn?.(`oh-my-jing monitor: ${message}`) } catch {} }
  if (pluginConfig !== undefined && pluginConfig !== null && (typeof pluginConfig !== 'object' || Array.isArray(pluginConfig))) {
    warn('monitor plugin config must be an object; ignoring it')
    pluginConfig = undefined
  }
  const config = {}
  for (const name of Object.keys(RANGES)) {
    config[name] = resolveInteger(name, env, pluginConfig, warn)
  }
  const minimumIdle = Math.max(config.snapshotMs * 2, 5000)
  if (config.idleMs < minimumIdle) {
    warn(`monitor.idleMs ${config.idleMs} is too small for snapshotMs ${config.snapshotMs}; clamping to ${minimumIdle}`)
    config.idleMs = minimumIdle
  }
  config.containerRuntime = resolveRuntime(env, pluginConfig, warn)
  return config
}
