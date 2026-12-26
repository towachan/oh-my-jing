/**
 * Attribute supplemental activity items to the Agent turn that was active at
 * the item's timestamp. The session log is the source of truth for turn
 * boundaries; items themselves stay in the plugin-owned JSON store.
 */
export function turnForTime(turns, time) {
  let chosen = null
  for (const turn of turns) {
    if (typeof turn.start !== 'number' || turn.start > time) break
    chosen = turn.turn
  }
  return chosen
}

export function turnsFromEvents(events, seed = []) {
  const turns = seed.map((turn) => ({ ...turn }))
  for (const event of events) {
    if (event === null || typeof event !== 'object') continue
    if (event.type === 'turn/start') {
      const turn = event.data?.turn
      if (Number.isInteger(turn)) {
        const existing = turns.findIndex((entry) => entry.turn === turn)
        if (existing >= 0) turns[existing] = { turn, start: event.time }
        else turns.push({ turn, start: event.time })
        turns.sort((a, b) => a.start - b.start || a.turn - b.turn)
      }
    } else if (event.type === 'turn/end') {
      const turn = event.data?.turn
      const entry = turns.find((candidate) => candidate.turn === turn)
      if (entry !== undefined) entry.end = event.time
    }
  }
  return turns
}

export function attachTurns(items, turns) {
  if (!Array.isArray(items) || items.length === 0 || turns.length === 0) return items
  return items.map((item) => {
    if (item === null || typeof item !== 'object') return item
    if (Number.isInteger(item.turn) && item.turn >= 0) return item
    if (typeof item.time !== 'number') return item
    const turn = turnForTime(turns, item.time)
    return turn === null ? item : { ...item, turn }
  })
}

/**
 * Create an incremental turn timeline reader backed by the live Session log.
 * @param ctx - host context exposing the `sessions` service.
 */
export function createTurnEnricher(ctx) {
  const cache = new Map()
  const persistedTurns = async (sessionId) => {
    const persistence = typeof ctx?.get === 'function' ? ctx.get('sessionPersistence') : undefined
    if (persistence === undefined || typeof persistence.open !== 'function') return null
    let handle
    try {
      handle = await persistence.open(sessionId, 'read')
      const result = await handle.read(0)
      const events = Array.isArray(result?.events) ? result.events : []
      return turnsFromEvents(events, [])
    } catch {
      return null
    } finally {
      try { await handle?.close?.() } catch { /* ignore close failure */ }
    }
  }
  const turnsOf = async (sessionId) => {
    const sessions = typeof ctx?.get === 'function' ? ctx.get('sessions') : undefined
    const session = sessions?.get?.(sessionId)
    if (session === undefined || typeof session.seq !== 'number' || typeof session.readEvents !== 'function') {
      // Historical sub-sessions are no longer attached to the in-memory
      // `sessions` store after they close. Fall back to the durable session log
      // so activity items keep their turn attribution and stay visible.
      const cached = cache.get(sessionId)
      if (cached !== undefined && cached.persisted === true) return cached.turns
      const turns = await persistedTurns(sessionId)
      if (turns !== null) {
        cache.set(sessionId, { session: null, seq: -1, turns, persisted: true })
        return turns
      }
      return null
    }
    let entry = cache.get(sessionId)
    if (entry === undefined || entry.persisted === true || entry.session !== session || entry.seq > session.seq) {
      entry = { session, seq: 0, turns: [] }
      cache.set(sessionId, entry)
    }
    if (entry.seq < session.seq) {
      const events = await session.readEvents(entry.seq, session.seq)
      entry.turns = turnsFromEvents(events, entry.turns)
      entry.seq = session.seq
    }
    return entry.turns
  }
  const enrich = async (sessionId, items) => {
    const turns = await turnsOf(sessionId)
    if (turns === null || !Array.isArray(items) || items.length === 0) return items
    return attachTurns(items, turns)
  }
  const turnKey = async (sessionId) => {
    try {
      const turns = await turnsOf(sessionId)
      if (turns === null) return null
      return turns.map(turn => `${turn.turn}:${turn.start}`).join(',')
    } catch {
      return null
    }
  }
  enrich.turnKey = turnKey
  return enrich
}
