/** Per-session automatic trigger gate: per-turn dedupe, cooldown, and sampling. */

/**
 * Create the in-memory auto gate.
 * @param {{ now?: () => number, sample?: () => number }} [options] monotonic clock and RNG (injectable for tests)
 */
export function createAutoGate({ now = () => performance.now(), sample = Math.random } = {}) {
  const states = new Map()
  const stateFor = (sessionId) => {
    let state = states.get(sessionId)
    if (state === undefined) {
      state = { lastAutoAt: null, lastEvaluatedTurn: null }
      states.set(sessionId, state)
    }
    return state
  }
  return {
    /**
     * Evaluate one automatic trigger attempt for a completed turn.
     * A turn is evaluated at most once; cooldown only advances on an allowed trigger.
     * @param {string} sessionId
     * @param {{ turn: number, sampleRate: number, cooldownMs: number }} input
     * @returns {{ allow: true } | { allow: false, reason: 'duplicate-turn' | 'cooldown' | 'not-sampled' }}
     */
    check(sessionId, { turn, sampleRate, cooldownMs }) {
      const state = stateFor(sessionId)
      if (state.lastEvaluatedTurn !== null && turn === state.lastEvaluatedTurn) {
        return { allow: false, reason: 'duplicate-turn' }
      }
      state.lastEvaluatedTurn = turn
      const at = now()
      if (state.lastAutoAt !== null && at - state.lastAutoAt < cooldownMs) {
        return { allow: false, reason: 'cooldown' }
      }
      if (!(sample() < sampleRate)) return { allow: false, reason: 'not-sampled' }
      state.lastAutoAt = at
      return { allow: true }
    },
    clear(sessionId) { states.delete(sessionId) },
    clearAll() { states.clear() },
  }
}
