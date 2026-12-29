/**
 * Host half of echo-jing.
 *
 * Owner-only RPC channel `/echo-jing`:
 *   prefs.get / prefs.patch / suggest
 *
 * `suggest` accepts `manual` and (in `triggerMode: 'auto'`) `auto` triggers.
 * It is gated by the latest durable turn/end reason (completed), applies the
 * per-turn/cooldown/sample gate for auto requests, reads only direct user text
 * plus the final assistant text per recent round, calls the host LLM runtime
 * on a short-lived suggestion request (never a session turn), and returns one
 * single-line suggestion or none. It never writes session history.
 */
import { buildSuggestionContext, buildSuggestionSystemPrompt, buildSuggestionUserPrompt, parseSuggestion } from './src/context.js'
import { createPrefsStore, resolvePrefsDir, PrefsValidationError } from './src/prefs.js'
import { applyTurnEvent, foldTurnEvents, initialTurnState, isCompletedTurn } from './src/session-state.js'
import { createAutoGate } from './src/auto-gate.js'

export const name = 'echo-jing'
export const inject = ['llm', 'sessions']

const RPC_CHANNEL = '/echo-jing'
const AUX_TASK_ID = 'input-suggestion'
const SESSION_ID_RE = /^[A-Za-z0-9._-]{1,128}$/
const MAX_CONVERSATION_CHARS = 20000

const ok = (value) => ({ ok: true, value })
const failure = (code, message) => ({ ok: false, error: { code, message, details: {} } })
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const sessionIdOf = (session) => {
  const id = session?.id
  if (typeof id === 'string' && id !== '') return id
  if (typeof id === 'number') return String(id)
  if (id !== undefined && id !== null) return String(id)
  return null
}

export function apply(ctx) {
  const warn = (message) => {
    const line = String(message).replace(/\s+/g, ' ').trim().slice(0, 300)
    try { ctx.logger?.warn?.(`echo-jing: ${line}`) } catch {}
  }
  const prefsStore = createPrefsStore({ dir: resolvePrefsDir(ctx), logger: { warn } })
  const states = new Map()
  const inflight = new Map()
  const autoGate = createAutoGate()

  let auxSlot = null
  let auxReady = null
  const ensureAux = () => {
    if (auxReady !== null) return auxReady
    auxReady = (async () => {
      try {
        const { AuxiliaryModel } = await import('@deepseek-ai/dsh-auxiliary-model')
        auxSlot = AuxiliaryModel.bindSlot(ctx, {
          id: AUX_TASK_ID,
          label: { en: 'Input suggestion', zh: '输入建议' },
          defaultModel: 'auxiliary',
          defaultEffort: 'lowest',
        }, 'bundle')
      } catch (error) {
        warn(`auxiliary model task unavailable (${error instanceof Error ? error.message : 'load failed'})`)
      }
    })()
    return auxReady
  }
  void ensureAux()

  const sessions = () => (typeof ctx.get === 'function' ? ctx.get('sessions') : ctx.sessions)

  const stateFor = async (session, sessionId) => {
    const cached = states.get(sessionId)
    if (cached !== undefined) return cached
    let state = initialTurnState()
    try {
      const end = typeof session?.seq === 'number' ? session.seq : 0
      if (end > 0 && typeof session.readEvents === 'function') {
        const events = await session.readEvents(0, end)
        state = foldTurnEvents(events)
      }
    } catch {
      warn('could not read session turn state')
    }
    const raced = states.get(sessionId)
    if (raced !== undefined) return raced
    states.set(sessionId, state)
    return state
  }

  const primaryRouteOf = (session) => {
    try {
      const context = typeof session.requestContext === 'function' ? session.requestContext() : undefined
      if (context && typeof context.provider === 'string' && typeof context.model === 'string') {
        return { provider: context.provider, model: context.model }
      }
      const header = typeof session.requestHeader === 'function' ? session.requestHeader() : undefined
      const config = header?.config
      if (config && typeof config.provider === 'string' && typeof config.model === 'string') {
        return { provider: config.provider, model: config.model }
      }
    } catch { /* fall through */ }
    return undefined
  }

  const resolveRoute = async (session, signal) => {
    await ensureAux()
    const primary = () => primaryRouteOf(session)
    if (auxSlot !== null) {
      try {
        return await auxSlot.resolve(primary, signal)
      } catch (error) {
        if (signal?.aborted) throw error
        warn(`auxiliary route unavailable; falling back to the session model (${error instanceof Error ? error.name : 'error'})`)
      }
    }
    const route = primary()
    if (route === undefined) return null
    return { route, configure: undefined }
  }

  const runSuggestion = async (payload, requestSignal) => {
    const sessionId = payload.sessionId
    if (typeof sessionId !== 'string' || !SESSION_ID_RE.test(sessionId)) {
      return failure('echo-jing/bad-request', 'invalid sessionId')
    }
    const trigger = payload.trigger
    if (trigger !== 'manual' && trigger !== 'auto') return ok({ status: 'rejected' })
    let prefs = prefsStore.get()
    if (trigger === 'auto' && prefs.triggerMode !== 'auto') return ok({ status: 'rejected' })
    if (!prefs.enabled) return ok({ status: 'disabled' })
    const session = sessions()?.get?.(sessionId)
    if (session === undefined || session === null) return ok({ status: 'unavailable', reason: 'no-session' })

    const snapshot = await stateFor(session, sessionId)
    prefs = prefsStore.get()
    if (!prefs.enabled) return ok({ status: 'disabled' })
    if (trigger === 'auto' && prefs.triggerMode !== 'auto') return ok({ status: 'rejected' })
    if (!isCompletedTurn(snapshot)) return ok({ status: 'unavailable', reason: 'not-ready' })

    const previous = inflight.get(sessionId)
    if (trigger === 'auto') {
      if (previous !== undefined) return ok({ status: 'none', reason: 'busy' })
      const decision = autoGate.check(sessionId, {
        turn: snapshot.lastTurn,
        sampleRate: prefs.sampleRate,
        cooldownMs: prefs.cooldownMs,
      })
      if (!decision.allow) return ok({ status: 'none', reason: decision.reason })
    } else if (previous !== undefined) {
      try { previous.controller.abort() } catch {}
    }
    const controller = new AbortController()
    const entry = { controller, trigger }
    const timeout = AbortSignal.timeout(prefs.timeoutMs)
    const signals = [controller.signal, timeout]
    if (requestSignal instanceof AbortSignal) signals.push(requestSignal)
    const combined = AbortSignal.any(signals)
    inflight.set(sessionId, entry)

    try {
      let messages
      try { messages = session.deriveMessages() } catch { messages = null }
      const context = buildSuggestionContext(messages, {
        maxTurns: prefs.maxTurns,
        maxInputChars: Math.min(prefs.maxInputChars, MAX_CONVERSATION_CHARS),
      })
      if (context === null) return ok({ status: 'none', reason: 'no-context' })

      const selection = await resolveRoute(session, combined)
      if (selection === null) return ok({ status: 'unavailable', reason: 'no-route' })

      const call = await ctx.llm.prepareCall(
        { ...selection.route, maxTokens: prefs.maxTokens },
        combined,
        selection.configure,
      )
      const options = {
        ...call.config,
        messages: [{
          role: 'user',
          content: [{ type: 'text', text: buildSuggestionUserPrompt(context.transcript) }],
        }],
        system: buildSuggestionSystemPrompt(prefs.maxChars),
        ...(prefs.stopOnNewline ? { stop: ['\n'] } : {}),
        sessionId,
        purpose: AUX_TASK_ID,
        signal: combined,
      }

      let raw = ''
      let finish = null
      let overflow = false
      const outputLimit = Math.max(512, prefs.maxChars * 8 + 512)
      for await (const chunk of call.stream(options)) {
        if (chunk === null || typeof chunk !== 'object') continue
        if (chunk.type === 'text-delta' && typeof chunk.text === 'string') {
          raw += chunk.text
          if (raw.length > outputLimit) {
            overflow = true
            controller.abort()
            break
          }
        } else if (chunk.type === 'finish') {
          finish = chunk.reason?.kind ?? null
        }
      }

      if (overflow) {
        warn('suggestion output exceeded the limit')
        return ok({ status: 'none', reason: 'overflow' })
      }
      if (combined.aborted) {
        if (timeout.aborted) warn(`suggestion timed out after ${prefs.timeoutMs}ms`)
        return ok({ status: 'none', reason: timeout.aborted ? 'timeout' : 'aborted' })
      }
      if (finish !== 'stop') {
        warn(`suggestion ended without stop (${String(finish ?? 'none')})`)
        return ok({ status: 'none', reason: 'incomplete' })
      }
      const now = await stateFor(session, sessionId)
      if (!isCompletedTurn(now) || now.lastTurn !== snapshot.lastTurn) return ok({ status: 'none', reason: 'stale' })
      const suggestion = parseSuggestion(raw, prefs.maxChars)
      if (suggestion === null) {
        if (!/^(?:none|null|n\/a)[.!。]?$/i.test(raw.trim())) warn('suggestion output rejected by the parser')
        return ok({ status: 'none', reason: raw.trim() === '' ? 'empty' : 'unparseable' })
      }
      return ok({ status: 'suggestion', suggestion })
    } catch (error) {
      if (!combined.aborted) warn(`suggestion failed (${error instanceof Error ? error.message : 'error'})`)
      const reason = timeout.aborted ? 'timeout' : combined.aborted ? 'aborted' : 'error'
      return ok({ status: 'none', reason })
    } finally {
      if (inflight.get(sessionId) === entry) inflight.delete(sessionId)
    }
  }

  const abortAll = () => {
    for (const entry of inflight.values()) {
      try { entry.controller.abort() } catch {}
    }
    inflight.clear()
  }

  const abortAuto = () => {
    for (const [id, entry] of inflight) {
      if (entry.trigger !== 'auto') continue
      try { entry.controller.abort() } catch {}
      inflight.delete(id)
    }
  }

  const handleRpc = async (endpoint, payload, signal, peer) => {
    if (peer?.principal?.kind !== 'owner') return failure('echo-jing/forbidden', 'forbidden')
    if (!isRecord(payload)) return failure('echo-jing/bad-request', 'invalid payload')
    try {
      if (endpoint === 'prefs.get') return ok({ prefs: prefsStore.get() })
      if (endpoint === 'prefs.patch') {
        const prefs = prefsStore.patch(payload.patch)
        if (!prefs.enabled) {
          abortAll()
          autoGate.clearAll()
        } else if (prefs.triggerMode === 'manual') {
          abortAuto()
          autoGate.clearAll()
        }
        return ok({ prefs })
      }
      if (endpoint === 'suggest') return await runSuggestion(payload, signal)
      return failure('echo-jing/not-found', 'unknown endpoint')
    } catch (error) {
      if (error instanceof PrefsValidationError) return failure('echo-jing/bad-request', error.message)
      warn(`rpc failed (${error instanceof Error ? error.message : 'error'})`)
      return failure('echo-jing/internal', 'request failed')
    }
  }

  const clearSession = (session) => {
    const id = sessionIdOf(session)
    if (id === null) return
    states.delete(id)
    autoGate.clear(id)
    const entry = inflight.get(id)
    if (entry !== undefined) {
      try { entry.controller.abort() } catch {}
      inflight.delete(id)
    }
  }

  ctx.on('session/event', (session, event) => {
    try {
      const id = sessionIdOf(session)
      if (id === null) return
      const current = states.get(id) ?? initialTurnState()
      const next = applyTurnEvent(current, event)
      if (next !== current) states.set(id, next)
    } catch { /* ignore malformed event */ }
  })
  ctx.on('session/disposed', (session) => { try { clearSession(session) } catch {} })

  ctx.inject(['connection', 'webServer'], (child) => {
    try {
      const dispose = child.connection.rpc.handle(RPC_CHANNEL, handleRpc)
      if (typeof dispose === 'function') {
        child.effect(() => dispose, 'echo-jing: rpc')
      }
    } catch {
      warn('rpc registration failed')
    }
  })

  ctx.effect(() => () => {
    abortAll()
    states.clear()
    autoGate.clearAll()
  }, 'echo-jing: cleanup')
}
