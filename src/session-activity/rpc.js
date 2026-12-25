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
    try {
      const value = await service.list(sessionId)
      if (typeof options.enrich === 'function') {
        try {
          const items = await options.enrich(sessionId, value.items)
          return { ok: true, value: { ...value, items } }
        } catch {
          return { ok: true, value }
        }
      }
      return { ok: true, value }
    } catch {
      return failure('session-activity/internal', 'could not read session activity')
    }
  }
}
