/** Fold durable session turn events into the minimal state a suggestion gate needs. */

export function initialTurnState() {
  return { running: false, lastTurn: null, lastReason: null }
}

export function applyTurnEvent(state, event) {
  if (event === null || typeof event !== 'object') return state
  const current = state ?? initialTurnState()
  if (event.type === 'turn/start') {
    const turn = event.data?.turn
    if (!Number.isInteger(turn)) return current
    return { running: true, lastTurn: turn, lastReason: null }
  }
  if (event.type === 'turn/end') {
    const turn = event.data?.turn
    const reason = event.data?.reason?.kind
    if (!Number.isInteger(turn)) return current
    return {
      running: false,
      lastTurn: turn,
      lastReason: typeof reason === 'string' ? reason : null,
    }
  }
  return current
}

export function foldTurnEvents(events) {
  let state = initialTurnState()
  if (!Array.isArray(events)) return state
  for (const event of events) state = applyTurnEvent(state, event)
  return state
}

export function isCompletedTurn(state) {
  return state !== null
    && typeof state === 'object'
    && state.running === false
    && state.lastReason === 'completed'
    && Number.isInteger(state.lastTurn)
}
