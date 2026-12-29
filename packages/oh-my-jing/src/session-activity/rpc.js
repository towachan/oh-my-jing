import { isValidSessionId } from './store.js'

export const RPC_CHANNEL = '/session-activity'

function failure(code, message) {
  return { ok: false, error: { code, message, details: {} } }
}

/**
 * Owner-only RPC handler for the generic Connection channel. Exact routes and
 * custom channels do not inherit Gateway resource permissions, so the owner
 * principal check is enforced here.
 */
export function createRpcHandler(service, options = {}) {
  return async (endpoint, payload, _signal, peer) => {
    if (peer?.principal?.kind !== 'owner') return failure('session-activity/forbidden', 'forbidden')
    if (endpoint !== 'list') return failure('session-activity/not-found', 'unknown endpoint')
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
      return failure('session-activity/bad-request', 'invalid payload')
    }
    const sessionId = payload.sessionId
    if (!isValidSessionId(sessionId)) return failure('session-activity/bad-request', 'invalid sessionId')
    const hasSince = payload.sinceRevision !== undefined || payload.sinceRunId !== undefined || payload.sinceTurnKey !== undefined
    let since = null
    if (hasSince) {
      if (!Number.isInteger(payload.sinceRevision) || payload.sinceRevision < 0
        || typeof payload.sinceRunId !== 'string' || payload.sinceRunId === ''
        || typeof payload.sinceTurnKey !== 'string') {
        return failure('session-activity/bad-request', 'invalid since cursor')
      }
      since = {
        sinceRevision: payload.sinceRevision,
        sinceRunId: payload.sinceRunId,
        sinceTurnKey: payload.sinceTurnKey,
      }
    }
    try {
      let turnKey = null
      if (typeof options.turnKey === 'function') {
        try { turnKey = await options.turnKey(sessionId) } catch { turnKey = null }
      }
      if (since !== null && turnKey !== null && since.sinceTurnKey === turnKey) {
        const head = await service.list(sessionId, {
          sinceRevision: since.sinceRevision,
          sinceRunId: since.sinceRunId,
        })
        if (head?.unchanged === true && head.sessionId === sessionId
          && head.revision === since.sinceRevision && head.runId === since.sinceRunId) {
          return { ok: true, value: { sessionId, revision: head.revision, runId: head.runId, turnKey, unchanged: true } }
        }
      }
      const value = await service.list(sessionId)
      if (typeof options.enrich === 'function') {
        try {
          const items = await options.enrich(sessionId, value.items)
          const enriched = { ...value, items }
          if (turnKey !== null) enriched.turnKey = turnKey
          return { ok: true, value: enriched }
        } catch {
          return { ok: true, value }
        }
      }
      if (turnKey !== null && value !== null && typeof value === 'object') {
        return { ok: true, value: { ...value, turnKey } }
      }
      return { ok: true, value }
    } catch {
      return failure('session-activity/internal', 'could not read session activity')
    }
  }
}
