window.__ModuleLoader__.load({
  id: 'echo-jing',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'echo-jing'
    const CHANNEL = '/echo-jing'
    const DEFAULTS = Object.freeze({
      enabled: false,
      maxChars: 120,
      maxTurns: 3,
      maxInputChars: 4000,
      timeoutMs: 15000,
      maxTokens: 256,
      stopOnNewline: false,
      shortcut: 'ctrl+c',
    })
    const SHORTCUTS = new Set(['ctrl+c', 'off'])
    const SHORTCUT_OPTIONS = [
      ['ctrl+c', 'shortcutCtrlC'],
      ['off', 'shortcutOff'],
    ]
    const INT_FIELDS = {
      maxChars: [1, 500],
      maxTurns: [1, 10],
      maxInputChars: [200, 20000],
      timeoutMs: [1000, 120000],
      maxTokens: [16, 2048],
    }
    const TEXT = {
      zh: {
        nav: 'Echo Jing',
        title: '输入建议',
        enabled: '启用输入建议',
        enabledHint: '默认关闭。开启后，在空输入框中手动请求生成下一条消息建议；只填入输入框，不会自动发送。',
        costNote: '每次生成会调用所配模型并产生真实费用；只发送最近对话的纯文本，不发送系统提示、工具输出和附件。',
        modelNote: '模型路由由 DSH 辅助模型任务「输入建议」（input-suggestion）控制：在插件详情页的模型设置中可选择跟随共享辅助模型、主模型或固定模型；不可用时回退当前会话模型。',
        maxChars: '建议长度上限（字符）',
        maxTurns: '上下文轮数',
        maxInputChars: '上下文字符预算',
        timeoutMs: '超时（毫秒）',
        maxTokens: '输出 token 上限',
        stopOnNewline: '请求换行停止（stop）',
        shortcut: '触发快捷键',
        shortcutCtrlC: 'Ctrl+C',
        shortcutOff: '关闭',
        save: '保存',
        saving: '保存中…',
        saved: '已保存',
        saveFailed: '保存失败',
        loading: '加载中…',
        loadFailed: '加载设置失败',
        retry: '重试',
        invalid: '数值不合法，请检查范围',
        trigger: '生成输入建议',
        generating: '正在生成建议…',
        suggestionTag: '建议',
        dismiss: '忽略建议',
        noticeFailed: '未生成建议，请重试',
        noticeTimeout: '生成超时，请重试',
        noticeEmpty: '没有合适的建议',
        noticeUnavailable: '当前无法生成建议',
      },
      en: {
        nav: 'Echo Jing',
        title: 'Input suggestion',
        enabled: 'Enable input suggestions',
        enabledHint: 'Off by default. When on, manually request a suggested next message in an empty composer; it only fills the draft and never sends it.',
        costNote: 'Each generation calls the configured model and may incur real charges. Only recent plain-text conversation is sent; system prompts, tool output and attachments are excluded.',
        modelNote: 'Model routing is controlled by the DSH auxiliary task "Input suggestion" (input-suggestion): choose the shared auxiliary model, the primary model, or a fixed model on this plugin detail page. When unavailable it falls back to the current session model.',
        maxChars: 'Suggestion length limit (characters)',
        maxTurns: 'Context turns',
        maxInputChars: 'Context character budget',
        timeoutMs: 'Timeout (ms)',
        maxTokens: 'Max output tokens',
        stopOnNewline: 'Stop on newline (stop)',
        shortcut: 'Trigger shortcut',
        shortcutCtrlC: 'Ctrl+C',
        shortcutOff: 'Off',
        save: 'Save',
        saving: 'Saving…',
        saved: 'Saved',
        saveFailed: 'Save failed',
        loading: 'Loading…',
        loadFailed: 'Failed to load settings',
        retry: 'Retry',
        invalid: 'Invalid value; check the range',
        trigger: 'Generate input suggestion',
        generating: 'Generating suggestion…',
        suggestionTag: 'Suggestion',
        dismiss: 'Dismiss suggestion',
        noticeFailed: 'No suggestion generated. Try again.',
        noticeTimeout: 'Suggestion timed out. Try again.',
        noticeEmpty: 'No suitable suggestion',
        noticeUnavailable: 'Suggestion is unavailable right now',
      },
    }
    const STYLE = `
.echo-jing-trigger{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,inherit);cursor:pointer}
.echo-jing-trigger:hover:not(:disabled){background:var(--dsw-alias-bg-hover,rgba(127,127,127,.12));color:var(--dsw-alias-label-primary,inherit)}
.echo-jing-trigger:disabled{opacity:.38;cursor:default}
.echo-jing-trigger[data-loading]{opacity:1;cursor:default}
.echo-jing-spinner{display:inline-block;width:14px;height:14px;box-sizing:border-box;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:echo-jing-spin .8s linear infinite}
@keyframes echo-jing-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion: reduce){.echo-jing-spinner{animation:none;opacity:.75}}
.echo-jing-bar{position:relative;z-index:30;display:flex;align-items:center;gap:8px;box-sizing:border-box;width:fit-content;max-width:min(100%,var(--dsh-composer-card-max-width,100%));margin:0 auto 6px;padding:5px 10px 5px 6px;border:1px solid var(--dsw-alias-border-2,rgba(127,127,127,.28));border-radius:10px;background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary,inherit);font-size:13px;line-height:20px}
.echo-jing-bar-accept{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.echo-jing-bar-accept:disabled{opacity:.55;cursor:default}
.echo-jing-bar-tag{flex:none;color:var(--dsw-alias-label-tertiary,inherit);font-size:12px}
.echo-jing-bar-text{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.echo-jing-kbd{flex:none;padding:0 5px;border:1px solid var(--dsw-alias-border-2,currentColor);border-radius:4px;color:var(--dsw-alias-label-secondary,inherit);font:inherit;font-size:11px;opacity:.8}
.echo-jing-bar-close{flex:none;width:22px;height:22px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary,inherit);font-size:16px;line-height:1;cursor:pointer}
.echo-jing-bar-close:hover{background:var(--dsw-alias-bg-hover,rgba(127,127,127,.12))}
.echo-jing-notice{position:relative;z-index:30;box-sizing:border-box;width:fit-content;max-width:min(100%,var(--dsh-composer-card-max-width,100%));margin:0 auto 6px;padding:4px 10px;border:1px solid var(--dsw-alias-border-2,rgba(127,127,127,.28));border-radius:10px;background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-secondary,inherit);font-size:12px;line-height:18px}
.echo-jing-settings{display:flex;flex-direction:column;gap:12px;font-size:13px;line-height:1.5;color:var(--dsw-alias-label-primary,inherit)}
.echo-jing-settings h2{margin:0;font-size:16px;font-weight:600}
.echo-jing-settings p{margin:0;color:var(--dsw-alias-label-secondary,inherit)}
.echo-jing-settings-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.echo-jing-settings-row-title{min-width:0}
.echo-jing-settings-row-desc{margin-top:2px;font-size:12px;color:var(--dsw-alias-label-tertiary,inherit)}
.echo-jing-switch{width:38px;height:22px;padding:2px;border:1px solid var(--dsw-alias-border-2,currentColor);border-radius:999px;background:transparent;cursor:pointer}
.echo-jing-switch>span{display:block;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-label-tertiary,currentColor);transition:transform .15s ease}
.echo-jing-switch[aria-checked="true"]{background:var(--dsw-alias-state-business-primary,currentColor);border-color:transparent}
.echo-jing-switch[aria-checked="true"]>span{transform:translateX(16px);background:var(--dsw-alias-label-primary-invert,#fff)}
.echo-jing-field{display:flex;align-items:center;justify-content:space-between;gap:12px}
.echo-jing-field input,.echo-jing-field select{width:120px;padding:4px 8px;border:1px solid var(--dsw-alias-border-2,currentColor);border-radius:6px;background:transparent;color:inherit;font:inherit}
.echo-jing-actions{display:flex;align-items:center;gap:10px}
.echo-jing-save{padding:5px 12px;border:1px solid var(--dsw-alias-state-business-primary,currentColor);border-radius:8px;background:var(--dsw-alias-state-business-primary,transparent);color:var(--dsw-alias-label-primary-invert,#fff);font:inherit;cursor:pointer}
.echo-jing-save:disabled{opacity:.5;cursor:default}
.echo-jing-status{font-size:12px;color:var(--dsw-alias-label-secondary,inherit)}
`
    const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
    const normalizePrefs = (raw) => {
      const out = { ...DEFAULTS }
      if (!isRecord(raw)) return out
      if (typeof raw.enabled === 'boolean') out.enabled = raw.enabled
      if (typeof raw.stopOnNewline === 'boolean') out.stopOnNewline = raw.stopOnNewline
      if (typeof raw.shortcut === 'string' && SHORTCUTS.has(raw.shortcut)) out.shortcut = raw.shortcut
      for (const [key, range] of Object.entries(INT_FIELDS)) {
        const value = raw[key]
        if (typeof value === 'number' && Number.isInteger(value) && value >= range[0] && value <= range[1]) out[key] = value
      }
      return out
    }
    const toForm = (prefs) => ({
      enabled: prefs.enabled === true,
      maxChars: String(prefs.maxChars),
      maxTurns: String(prefs.maxTurns),
      maxInputChars: String(prefs.maxInputChars),
      timeoutMs: String(prefs.timeoutMs),
      maxTokens: String(prefs.maxTokens),
      stopOnNewline: prefs.stopOnNewline === true,
      shortcut: prefs.shortcut,
    })
    const matchesShortcut = (event, shortcut) => {
      if (shortcut === 'off') return false
      if (shortcut === 'ctrl+c') {
        const isC = event.key === 'c' || event.key === 'C' || event.code === 'KeyC'
        return isC && event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey
      }
      return false
    }
    const focusComposer = (sessionId) => {
      try {
        const escaped = typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
          ? CSS.escape(sessionId)
          : String(sessionId).replace(/["\\]/g, '\\$&')
        const card = document.querySelector(`[data-composer-card][data-composer-session="${escaped}"]`)
        const input = card === null ? null : card.querySelector('[data-composer-input]')
        if (input instanceof HTMLElement) input.focus()
      } catch { /* best effort */ }
    }
    const useStore = (store) => React.useSyncExternalStore(store.subscribe, store.getSnapshot)
    const tr = (props, fallbackT, key) => (typeof props?.t === 'function' ? props.t(key) : fallbackT(key))

    function createStores(connection) {
      let disposed = false
      let prefsSnapshot = { loaded: false, prefs: { ...DEFAULTS }, error: null }
      const prefsListeners = new Set()
      const emitPrefs = (next) => {
        prefsSnapshot = next
        for (const listener of prefsListeners) { try { listener() } catch {} }
      }
      const prefsStore = {
        subscribe(listener) { prefsListeners.add(listener); return () => prefsListeners.delete(listener) },
        getSnapshot() { return prefsSnapshot },
        async load() {
          if (disposed) return
          try {
            const result = await connection.rpc.call(CHANNEL, 'prefs.get', {}, undefined)
            if (disposed) return
            if (result?.ok === true && isRecord(result.value?.prefs)) {
              emitPrefs({ loaded: true, prefs: normalizePrefs(result.value.prefs), error: null })
            } else {
              emitPrefs({ ...prefsSnapshot, loaded: true, error: result?.error?.code ?? 'error' })
            }
          } catch {
            if (!disposed) emitPrefs({ ...prefsSnapshot, loaded: true, error: 'error' })
          }
        },
        async patch(patch) {
          const result = await connection.rpc.call(CHANNEL, 'prefs.patch', { patch }, undefined)
          if (result?.ok !== true || !isRecord(result.value?.prefs)) {
            throw new Error(result?.error?.code ?? 'prefs-patch-failed')
          }
          const prefs = normalizePrefs(result.value.prefs)
          emitPrefs({ loaded: true, prefs, error: null })
          return prefs
        },
      }

      const entries = new Map()
      const entryFor = (sessionId) => {
        let entry = entries.get(sessionId)
        if (entry === undefined) {
          entry = {
            snapshot: { phase: 'idle', suggestion: null, notice: null },
            listeners: new Set(),
            seq: 0,
            controller: null,
          }
          entries.set(sessionId, entry)
        }
        return entry
      }
      const emitEntry = (entry, next) => {
        entry.snapshot = next
        for (const listener of entry.listeners) { try { listener() } catch {} }
      }
      const abortEntry = (entry) => {
        if (entry.controller === null) return
        try { entry.controller.abort() } catch {}
        entry.controller = null
      }
      const clear = (sessionId) => {
        const entry = entries.get(sessionId)
        if (entry === undefined) return
        entry.seq += 1
        abortEntry(entry)
        if (entry.snapshot.phase !== 'idle' || entry.snapshot.suggestion !== null || entry.snapshot.notice !== null) {
          emitEntry(entry, { phase: 'idle', suggestion: null, notice: null })
        }
      }
      const clearAll = () => { for (const sessionId of entries.keys()) clear(sessionId) }
      const suggestionStore = {
        subscribe(sessionId, listener) {
          const entry = entryFor(sessionId)
          entry.listeners.add(listener)
          return () => entry.listeners.delete(listener)
        },
        getSnapshot(sessionId) { return entryFor(sessionId).snapshot },
        async request(sessionId) {
          const currentPrefs = prefsSnapshot
          if (!currentPrefs.loaded || currentPrefs.prefs.enabled !== true) return
          const entry = entryFor(sessionId)
          abortEntry(entry)
          entry.seq += 1
          const seq = entry.seq
          const controller = new AbortController()
          entry.controller = controller
          emitEntry(entry, { phase: 'loading', suggestion: null, notice: null })
          try {
            const result = await connection.rpc.call(CHANNEL, 'suggest', { sessionId, trigger: 'manual' }, controller.signal)
            if (entry.seq !== seq || controller.signal.aborted) return
            entry.controller = null
            if (result?.ok === true && result.value?.status === 'suggestion' && typeof result.value.suggestion === 'string' && result.value.suggestion !== '') {
              emitEntry(entry, { phase: 'ready', suggestion: result.value.suggestion, notice: null })
            } else {
              const value = result?.ok === true ? result.value : null
              let notice = null
              if (result?.ok !== true || value?.status === 'none') {
                const reason = value?.reason
                if (reason === 'timeout') notice = 'timeout'
                else if (reason === 'no-context' || reason === 'unparseable' || reason === 'empty') notice = 'empty'
                else notice = 'failed'
              } else if (value?.status === 'unavailable') {
                notice = 'unavailable'
              }
              emitEntry(entry, { phase: 'idle', suggestion: null, notice })
            }
          } catch {
            if (entry.seq !== seq || controller.signal.aborted) return
            entry.controller = null
            emitEntry(entry, { phase: 'idle', suggestion: null, notice: 'failed' })
          }
        },
        dismissNotice(sessionId) {
          const entry = entries.get(sessionId)
          if (entry === undefined || entry.snapshot.notice === null) return
          emitEntry(entry, { ...entry.snapshot, notice: null })
        },
        clear,
        clearAll,
      }

      let previousEnabled = null
      prefsStore.subscribe(() => {
        const enabled = prefsSnapshot.prefs.enabled === true
        if (previousEnabled === true && !enabled) suggestionStore.clearAll()
        previousEnabled = enabled
      })

      return {
        prefsStore,
        suggestionStore,
        dispose() {
          disposed = true
          suggestionStore.clearAll()
          prefsListeners.clear()
          entries.clear()
        },
      }
    }

    return {
      inject: ['slots', 'locale', 'connection'],
      apply(ctx) {
        const stores = createStores(ctx.connection)
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, TEXT), 'echo-jing: locale')
        ctx.effect(() => {
          const style = document.createElement('style')
          style.id = 'echo-jing-style'
          style.setAttribute('data-plugin', 'echo-jing')
          style.textContent = STYLE
          document.head.appendChild(style)
          return () => style.remove()
        }, 'echo-jing: style')
        ctx.effect(() => () => stores.dispose(), 'echo-jing: stores')
        void stores.prefsStore.load()

        const usePrefsSnapshot = () => useStore(stores.prefsStore)
        const useSuggestionSnapshot = (sessionId) => {
          const subscribe = React.useCallback((listener) => stores.suggestionStore.subscribe(sessionId, listener), [sessionId])
          return React.useSyncExternalStore(subscribe, () => stores.suggestionStore.getSnapshot(sessionId))
        }

        const EchoTriggerSlot = (props) => {
          const sessionId = props.sessionId
          const draft = props.useInput(state => state.draft)
          const phase = props.useInput(state => state.phase)
          const attachmentCount = props.useInput(state => state.attachmentIds.length)
          const queueCount = props.useInput(state => (Array.isArray(state.queue) ? state.queue.length : 0))
          const running = props.useSession(state => state.running)
          const subagent = props.useSession(state => state.subagent)
          const blank = props.useSession(state => state.blank)
          const removed = props.useSession(state => state.removed)
          const prefsSnap = usePrefsSnapshot()
          const state = useSuggestionSnapshot(sessionId)
          const cardRef = React.useRef(null)
          const isMainSession = subagent === null || subagent === undefined
          const emptyComposer = draft === '' && phase === 'plain' && attachmentCount === 0 && queueCount === 0
          const enabled = prefsSnap.loaded && prefsSnap.error === null && prefsSnap.prefs.enabled === true
          const shortcut = prefsSnap.prefs.shortcut
          const canRequest = enabled && !running && !blank && isMainSession && emptyComposer
          const canAccept = emptyComposer && !running && isMainSession

          React.useEffect(() => {
            const active = state.phase !== 'idle' || state.suggestion !== null || state.notice !== null
            if (active && (!emptyComposer || running || !isMainSession)) stores.suggestionStore.clear(sessionId)
          }, [state.phase, state.suggestion, state.notice, emptyComposer, running, isMainSession, sessionId])

          React.useEffect(() => () => stores.suggestionStore.clear(sessionId), [sessionId])

          React.useEffect(() => {
            if (!enabled || shortcut === 'off') return undefined
            const onKeyDown = (event) => {
              if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.repeat) return
              if (!matchesShortcut(event, shortcut)) return
              const card = cardRef.current === null ? null : cardRef.current.closest('[data-composer-card]')
              const active = document.activeElement
              const editor = active instanceof Element ? active.closest('[data-composer-input]') : null
              if (card === null || editor === null || !card.contains(editor)) return
              if (!canRequest || state.phase === 'loading') return
              event.preventDefault()
              void stores.suggestionStore.request(sessionId)
            }
            document.addEventListener('keydown', onKeyDown)
            return () => document.removeEventListener('keydown', onKeyDown)
          }, [enabled, shortcut, canRequest, state.phase, sessionId])

          React.useEffect(() => {
            if (state.suggestion === null) return undefined
            const onKeyDown = (event) => {
              if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return
              if (event.ctrlKey || event.metaKey || event.altKey) return
              if (event.key !== 'Tab' && event.key !== 'Escape') return
              const accordion = cardRef.current === null ? null : cardRef.current.closest('[data-composer-card]')
              const active = document.activeElement
              const editor = active instanceof Element ? active.closest('[data-composer-input]') : null
              if (accordion === null || editor === null || !accordion.contains(editor)) return
              if (event.key === 'Tab') {
                if (event.shiftKey || !canAccept) return
                event.preventDefault()
                props.inputActions.setDraft(state.suggestion)
                stores.suggestionStore.clear(sessionId)
                focusComposer(sessionId)
              } else {
                event.preventDefault()
                stores.suggestionStore.clear(sessionId)
              }
            }
            document.addEventListener('keydown', onKeyDown)
            return () => document.removeEventListener('keydown', onKeyDown)
          }, [state.suggestion, canAccept, sessionId, props.inputActions])

          if (!enabled || !isMainSession || removed) return null
          const loading = state.phase === 'loading'
          return h('button', {
            ref: cardRef,
            type: 'button',
            className: 'echo-jing-trigger',
            'data-echo-jing-trigger': '',
            'data-loading': loading ? '' : undefined,
            'aria-label': tr(props, t, loading ? 'generating' : 'trigger'),
            title: tr(props, t, loading ? 'generating' : 'trigger'),
            disabled: !canRequest || loading,
            onClick: () => {
              if (!canRequest || loading) return
              focusComposer(sessionId)
              void stores.suggestionStore.request(sessionId)
            },
          }, loading
            ? h('span', { className: 'echo-jing-spinner', 'aria-hidden': 'true' })
            : h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' },
                h('path', {
                  d: 'M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8L12 3.5Z',
                  stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round',
                }),
                h('path', { d: 'M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z', fill: 'currentColor', opacity: 0.7 })))
        }

        const EchoBarSlot = (props) => {
          const sessionId = props.sessionId
          const draft = props.useInput(state => state.draft)
          const phase = props.useInput(state => state.phase)
          const attachmentCount = props.useInput(state => state.attachmentIds.length)
          const queueCount = props.useInput(state => (Array.isArray(state.queue) ? state.queue.length : 0))
          const running = props.useSession(state => state.running)
          const subagent = props.useSession(state => state.subagent)
          const state = useSuggestionSnapshot(sessionId)
          const isMainSession = subagent === null || subagent === undefined
          const emptyComposer = draft === '' && phase === 'plain' && attachmentCount === 0 && queueCount === 0
          const canAccept = emptyComposer && !running && isMainSession
          React.useEffect(() => {
            const active = state.phase !== 'idle' || state.suggestion !== null || state.notice !== null
            if (active && (!emptyComposer || running || !isMainSession)) stores.suggestionStore.clear(sessionId)
          }, [state.phase, state.suggestion, state.notice, emptyComposer, running, isMainSession, sessionId])
          React.useEffect(() => {
            if (state.notice === null) return undefined
            const timer = setTimeout(() => stores.suggestionStore.dismissNotice(sessionId), 4000)
            return () => clearTimeout(timer)
          }, [state.notice, sessionId])
          if (state.notice !== null && isMainSession) {
            const key = state.notice === 'timeout' ? 'noticeTimeout'
              : state.notice === 'empty' ? 'noticeEmpty'
                : state.notice === 'unavailable' ? 'noticeUnavailable'
                  : 'noticeFailed'
            return h('div', { className: 'echo-jing-notice', 'data-echo-jing-notice': '', role: 'status', 'aria-live': 'polite' }, tr(props, t, key))
          }
          if (state.suggestion === null || !isMainSession) return null
          const accept = () => {
            if (!canAccept) return
            props.inputActions.setDraft(state.suggestion)
            stores.suggestionStore.clear(sessionId)
            focusComposer(sessionId)
          }
          const onBarKeyDown = (event) => {
            if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.keyCode === 229) return
            event.preventDefault()
            stores.suggestionStore.clear(sessionId)
          }
          return h('div', { className: 'echo-jing-bar', 'data-echo-jing-bar': '', role: 'group', 'aria-label': tr(props, t, 'suggestionTag'), onKeyDown: onBarKeyDown },
            h('button', {
              type: 'button',
              className: 'echo-jing-bar-close',
              'aria-label': tr(props, t, 'dismiss'),
              title: tr(props, t, 'dismiss'),
              onClick: () => stores.suggestionStore.clear(sessionId),
            }, '×'),
            h('button', {
              type: 'button',
              className: 'echo-jing-bar-accept',
              title: state.suggestion,
              disabled: !canAccept,
              onClick: accept,
            },
              h('span', { className: 'echo-jing-bar-tag' }, tr(props, t, 'suggestionTag')),
              h('span', { className: 'echo-jing-bar-text' }, state.suggestion),
              h('kbd', { className: 'echo-jing-kbd' }, 'Tab')))
        }

        const EchoSettingsSection = (props) => {
          const prefsSnap = usePrefsSnapshot()
          const [form, setForm] = React.useState(null)
          const [busy, setBusy] = React.useState(false)
          const [status, setStatus] = React.useState('')
          React.useEffect(() => {
            if (prefsSnap.loaded && prefsSnap.error === null) setForm(toForm(prefsSnap.prefs))
          }, [prefsSnap])
          if (!prefsSnap.loaded) {
            return h('div', { className: 'echo-jing-settings', 'data-echo-jing-settings': '' },
              h('h2', null, tr(props, t, 'title')),
              h('p', null, tr(props, t, 'loading')))
          }
          if (prefsSnap.error !== null) {
            return h('div', { className: 'echo-jing-settings', 'data-echo-jing-settings': '' },
              h('h2', null, tr(props, t, 'title')),
              h('p', { className: 'echo-jing-status', role: 'status' }, tr(props, t, 'loadFailed')),
              h('button', {
                type: 'button',
                className: 'echo-jing-save',
                onClick: () => { void stores.prefsStore.load() },
              }, tr(props, t, 'retry')))
          }
          const value = form ?? toForm(prefsSnap.prefs)
          const setField = (key, next) => setForm({ ...value, [key]: next })
          const save = async () => {
            if (busy) return
            const patch = { enabled: value.enabled === true, stopOnNewline: value.stopOnNewline === true, shortcut: value.shortcut }
            for (const [key, range] of Object.entries(INT_FIELDS)) {
              const number = Number(value[key])
              if (!Number.isInteger(number) || number < range[0] || number > range[1]) {
                setStatus(tr(props, t, 'invalid'))
                return
              }
              patch[key] = number
            }
            setBusy(true)
            setStatus('')
            try {
              const saved = await stores.prefsStore.patch(patch)
              setForm(toForm(saved))
              setStatus(tr(props, t, 'saved'))
            } catch {
              setStatus(tr(props, t, 'saveFailed'))
            } finally {
              setBusy(false)
            }
          }
          const fields = ['maxChars', 'maxTurns', 'maxInputChars', 'timeoutMs', 'maxTokens']
          return h('div', { className: 'echo-jing-settings', 'data-echo-jing-settings': '' },
            h('h2', null, tr(props, t, 'title')),
            h('div', { className: 'echo-jing-settings-row' },
              h('div', { className: 'echo-jing-settings-row-title' },
                h('div', null, tr(props, t, 'enabled')),
                h('div', { className: 'echo-jing-settings-row-desc' }, tr(props, t, 'enabledHint'))),
              h('button', {
                type: 'button',
                className: 'echo-jing-switch',
                role: 'switch',
                'aria-checked': value.enabled === true ? 'true' : 'false',
                'aria-label': tr(props, t, 'enabled'),
                onClick: () => setField('enabled', value.enabled !== true),
              }, h('span', null))),
            fields.map((key) => h('label', { key, className: 'echo-jing-field' },
              h('span', null, tr(props, t, key)),
              h('input', {
                type: 'number',
                value: value[key],
                onChange: (event) => setField(key, event.target.value),
              }))),
            h('label', { className: 'echo-jing-field' },
              h('span', null, tr(props, t, 'shortcut')),
              h('select', {
                value: value.shortcut,
                onChange: (event) => setField('shortcut', event.target.value),
              }, SHORTCUT_OPTIONS.map(([id, label]) => h('option', { key: id, value: id }, tr(props, t, label))))),
            h('div', { className: 'echo-jing-settings-row' },
              h('div', { className: 'echo-jing-settings-row-title' },
                h('div', null, tr(props, t, 'stopOnNewline')),
                h('div', { className: 'echo-jing-settings-row-desc' }, 'stop: ["\\n"]')),
              h('button', {
                type: 'button',
                className: 'echo-jing-switch',
                role: 'switch',
                'aria-checked': value.stopOnNewline === true ? 'true' : 'false',
                'aria-label': tr(props, t, 'stopOnNewline'),
                onClick: () => setField('stopOnNewline', value.stopOnNewline !== true),
              }, h('span', null))),
            h('p', null, tr(props, t, 'costNote')),
            h('p', null, tr(props, t, 'modelNote')),
            h('div', { className: 'echo-jing-actions' },
              h('button', { type: 'button', className: 'echo-jing-save', disabled: busy, onClick: () => { void save() } },
                tr(props, t, busy ? 'saving' : 'save')),
              status === '' ? null : h('span', { className: 'echo-jing-status' }, status)))
        }

        const EchoSettingsIcon = ({ size = 16 }) => h('svg', {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          'aria-hidden': 'true',
          className: 'echo-jing-settings-icon',
        },
          h('path', { d: 'M4 12h3l2-5 3 10 2-6h6', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }))

        ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: 'echo-jing-trigger',
          order: 20,
          locale: NS,
        }, EchoTriggerSlot))
        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'echo-jing-bar',
          order: 20,
          locale: NS,
        }, EchoBarSlot))
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'echo-jing',
          order: 36,
          label: () => t('nav'),
          locale: NS,
        }, EchoSettingsSection))
        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: 'echo-jing',
          order: 36,
          label: () => t('nav'),
          locale: NS,
        }, EchoSettingsIcon))
      },
    }
  },
})
