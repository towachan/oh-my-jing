window.__ModuleLoader__.load({
  id: 'dsh-cetacean-ui',
  factory() {
    // M1 placeholder palette: light/dark pairs are required by overrideTokens.
    const THEME_TOKENS = {
      '--dsw-alias-brand-primary': { light: '#0e7490', dark: '#67d7e8' },
      '--dsw-specific-sidebar-fill': { light: '#f2fbfd', dark: '#0e1a20' },
    }

    // A fold is rolling: the stream window holds its height and the stream slide stays off.
    let foldBusyUntil = 0
    const markFoldBusy = (ms) => {
      foldBusyUntil = Math.max(foldBusyUntil, performance.now() + ms)
    }
    const foldIsBusy = () => performance.now() < foldBusyUntil

    /**
     * Chat-area streaming animation: as streamed content grows while the reader
     * follows the tail, the conversation column is drawn a little lower and
     * glides back up instead of jumping. Behaviour follows dsh-chat-ux /
     * dsh-claude-style chat-follow (MIT, © 2026 Alm); this is a small rewrite,
     * not a copy. It never writes scroll positions, so the host keeps owning
     * the follow state.
     */
    function installChatFollow() {
      if (typeof document === 'undefined' || document.body === null) return () => {}

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const SLIDE_MS = 240
      const GLIDE = 'cubic-bezier(0.22, 0.61, 0.36, 1)'
      const MAX_LEAD = 1200
      const DENSE_GAP_MS = 40
      const CALM_GAP_MS = 100

      let column = null
      let scroller = null
      let lastHeight = 0
      let lastGrowthAt = 0
      let every = 0
      let dense = false
      let denseCount = 0
      let calmCount = 0
      let glide = null
      let scanQueued = false
      let submissionHoldUntil = 0
      const SUBMISSION_ROWS = '[data-chat-flow-kind="user"], [data-submission-echo]'
      const submissionHeld = () => performance.now() < submissionHoldUntil

      const timelineNow = () => document.timeline && document.timeline.currentTime != null
        ? Number(document.timeline.currentTime)
        : performance.now()

      const findColumn = () => {
        for (const scope of document.querySelectorAll('[data-conversation-scroll]')) {
          const flow = scope.querySelector('[data-chat-flow]')
          if (flow !== null && flow.getClientRects().length > 0) return flow
        }
        return null
      }

      const stopGlide = () => {
        if (glide === null) return
        const current = glide
        glide = null
        try { current.anim.cancel() } catch {}
      }

      const carried = () => {
        if (glide === null || column === null) return 0
        const transform = getComputedStyle(column).transform
        if (!transform || transform === 'none') return 0
        const match = /matrix\(([^)]+)\)/.exec(transform)
        if (match === null) return 0
        const ty = Number.parseFloat(match[1].split(',')[5])
        return Number.isFinite(ty) && ty > 0 ? ty : 0
      }

      const isStreaming = () => {
        if (column === null) return false
        if (column.querySelector('[data-chat-running]') !== null) return true
        const kids = column.children
        for (let i = Math.max(0, kids.length - 3); i < kids.length; i += 1) {
          if (kids[i].querySelector('[data-streaming], [data-shimmer]') !== null) return true
        }
        return false
      }

      const following = () => column !== null && column.closest('[data-chat-following-tail]') !== null

      const scrollerCanScroll = () => scroller !== null && scroller.scrollHeight - scroller.clientHeight > 1

      const startSlide = (grew) => {
        if (column === null || reduceMotion.matches || !following() || !isStreaming() || foldIsBusy() || submissionHeld() || !scrollerCanScroll()) {
          stopGlide()
          return
        }
        const from = Math.min(MAX_LEAD, carried() + grew)
        const duration = every > 0 ? Math.min(SLIDE_MS, Math.max(every, 1)) : SLIDE_MS
        stopGlide()
        const anim = column.animate(
          [{ transform: `translateY(${from}px)` }, { transform: 'translateY(0px)' }],
          { duration, easing: GLIDE },
        )
        const slide = { anim, from, duration }
        glide = slide
        anim.onfinish = () => { if (glide === slide) glide = null }
        anim.oncancel = () => { if (glide === slide) glide = null }
      }

      const onResize = () => {
        if (column === null) return
        const height = column.getBoundingClientRect().height
        const delta = height - lastHeight
        lastHeight = height
        if (delta < 0) {
          stopGlide()
          return
        }
        if (delta === 0) return
        if (foldIsBusy()) {
          stopGlide()
          return
        }
        // The reader's own message (and the rows the new turn opens with) is
        // still taking its place: leave the host's placement alone, as the
        // reference chat-follow does for 1200ms after a send.
        if (submissionHeld()) {
          stopGlide()
          lastGrowthAt = 0
          every = 0
          return
        }
        const at = timelineNow()
        const gap = lastGrowthAt === 0 ? 0 : at - lastGrowthAt
        lastGrowthAt = at
        if (gap > 0) {
          every = every === 0 ? gap : Math.min(gap, every * 0.6 + gap * 0.4)
          if (gap <= DENSE_GAP_MS) {
            denseCount += 1
            calmCount = 0
            if (denseCount >= 2) dense = true
          } else if (gap >= CALM_GAP_MS) {
            dense = false
            denseCount = 0
            calmCount = 0
          } else {
            calmCount += 1
            denseCount = 0
            if (calmCount >= 2) dense = false
          }
        }
        if (dense) {
          stopGlide()
          return
        }
        startSlide(delta)
      }

      const onScroll = () => {
        if (!following() || reduceMotion.matches) stopGlide()
      }

      const onAttribute = () => {
        if (!following()) stopGlide()
      }

      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === column) onResize()
        }
      })
      const attributeObserver = new MutationObserver(onAttribute)

      const bindScroll = () => {
        if (scroller !== null) scroller.addEventListener('scroll', onScroll, { passive: true })
      }
      const unbindScroll = () => {
        if (scroller !== null) scroller.removeEventListener('scroll', onScroll)
      }

      const attach = (next) => {
        stopGlide()
        unbindScroll()
        column = next
        scroller = column.closest('[data-conversation-scroll]')
        bindScroll()
        lastHeight = column.getBoundingClientRect().height
        lastGrowthAt = 0
        every = 0
        dense = false
        denseCount = 0
        calmCount = 0
        resizeObserver.observe(column)
      }

      const detach = () => {
        stopGlide()
        unbindScroll()
        if (column !== null) resizeObserver.unobserve(column)
        column = null
        scroller = null
      }

      const scan = () => {
        scanQueued = false
        if (column !== null && column.isConnected) {
          const nextScroller = column.closest('[data-conversation-scroll]')
          if (nextScroller === null) {
            detach()
          } else if (nextScroller !== scroller) {
            unbindScroll()
            scroller = nextScroller
            bindScroll()
            return
          } else {
            return
          }
        }
        const next = findColumn()
        if (next === column) return
        detach()
        if (next !== null) attach(next)
      }

      const queueScan = () => {
        if (scanQueued) return
        scanQueued = true
        queueMicrotask(scan)
      }

      const onReduceChange = () => {
        if (reduceMotion.matches) stopGlide()
        queueScan()
      }

      const domObserver = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type !== 'childList') continue
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue
            if (node.matches(SUBMISSION_ROWS) || node.querySelector(SUBMISSION_ROWS) !== null) {
              submissionHoldUntil = performance.now() + 1200
            }
          }
        }
        queueScan()
      })
      domObserver.observe(document.body, { childList: true, subtree: true })
      attributeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-chat-following-tail'],
        subtree: true,
      })
      reduceMotion.addEventListener('change', onReduceChange)
      scan()

      return () => {
        domObserver.disconnect()
        attributeObserver.disconnect()
        reduceMotion.removeEventListener('change', onReduceChange)
        detach()
      }
    }

    /**
     * Reasoning auto-fold (chat-fold, first cut): a thinking row opens while the
     * model is working and closes itself when the row settles. It works through
     * the host's own disclosure control, so the host keeps owning the revealed
     * state; rows the reader opens after settling are left alone. Behaviour
     * follows dsh-chat-ux / dsh-claude-style chat-fold (MIT, © 2026 Alm).
     */
    function installReasoningAutoFold() {
      if (typeof document === 'undefined' || document.body === null) return () => {}

      const THINK_ROW = '[data-variant="think"]'
      const autoOpened = new WeakSet()
      const pending = new WeakMap()
      let queued = false
      let frame = 0

      const controlOf = (row) => row.querySelector('[data-disclosure-row][role="button"], [role="button"], button')

      const clickControl = (row, want) => {
        const control = controlOf(row)
        if (control === null || typeof control.click !== 'function') return false
        pending.set(row, want)
        markFoldBusy(260)
        control.click()
        return true
      }

      const reconcile = () => {
        queued = false
        frame = 0
        for (const row of document.querySelectorAll(THINK_ROW)) {
          const running = row.getAttribute('data-state') === 'running'
          const expanded = row.hasAttribute('data-expanded')
          if (pending.has(row)) {
            if (expanded === pending.get(row)) pending.delete(row)
            else continue
          }
          if (running) {
            if (!expanded) {
              if (clickControl(row, true)) autoOpened.add(row)
            } else {
              autoOpened.add(row)
            }
          } else if (expanded && autoOpened.has(row)) {
            if (clickControl(row, false)) autoOpened.delete(row)
          }
        }
      }

      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }

      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-state', 'data-expanded'],
      })
      reconcile()

      return () => {
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
      }
    }

    /**
     * Reasoning stream window (chat-fold, second cut): while a thinking row is
     * running and expanded, its body is kept under a height cap that shows the
     * newest lines stepping up every HOLD_MS. Adapted from the behaviour of
     * dsh-chat-ux / dsh-claude-style chat-fold (MIT, © 2026 Alm).
     */
    const CHAT_STYLE = `
body[data-dsh-cetacean-ui] [data-dsh-cetacean-reason-window] {
  --dsh-cetacean-reason-fade: 28px;
  --dsh-cetacean-reason-fade-near: 12px;
  overflow: hidden;
  height: var(--dsh-cetacean-reason-window-height, auto);
  -webkit-mask-image: linear-gradient(to bottom, black calc(100% - var(--dsh-cetacean-reason-fade-near)), transparent 100%);
  mask-image: linear-gradient(to bottom, black calc(100% - var(--dsh-cetacean-reason-fade-near)), transparent 100%);
}
body[data-dsh-cetacean-ui] [data-dsh-cetacean-reason-window][data-dsh-cetacean-reason-capped] {
  -webkit-mask-image: linear-gradient(transparent 0, black var(--dsh-cetacean-reason-fade), black calc(100% - var(--dsh-cetacean-reason-fade)), transparent 100%);
  mask-image: linear-gradient(transparent 0, black var(--dsh-cetacean-reason-fade), black calc(100% - var(--dsh-cetacean-reason-fade)), transparent 100%);
}
body[data-dsh-cetacean-ui] [data-dsh-cetacean-reason-window] [data-dsh-cetacean-reason-text] {
  transform: translateY(0);
  transition: transform 500ms cubic-bezier(0.22, 0.61, 0.36, 1);
}
body[data-dsh-cetacean-ui] [data-dsh-cetacean-reason-window][data-dsh-cetacean-reason-capped] [data-dsh-cetacean-reason-text] {
  will-change: transform;
}
@media (prefers-reduced-motion: reduce) {
  body[data-dsh-cetacean-ui] [data-dsh-cetacean-reason-window] {
    height: auto !important;
    -webkit-mask-image: none;
    mask-image: none;
  }
  body[data-dsh-cetacean-ui] [data-dsh-cetacean-reason-window] [data-dsh-cetacean-reason-text] {
    transform: none !important;
    transition: none;
  }
}
`

    function installReasoningStream() {
      if (typeof document === 'undefined' || document.body === null) return () => {}

      const THINK_ROW = '[data-variant="think"]'
      const TEXT = '[data-markdown-variant]'
      const WINDOW = 'data-dsh-cetacean-reason-window'
      const TEXT_ATTR = 'data-dsh-cetacean-reason-text'
      const CAPPED = 'data-dsh-cetacean-reason-capped'
      const HEIGHT_PROP = '--dsh-cetacean-reason-window-height'
      const STEP_LINES = 2
      const CAP_PX = 280
      const HOLD_MS = 840
      const STEP_MS = 500

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const windows = new Map()
      let queued = false
      let frame = 0

      const textOf = (row) => {
        const text = row.querySelector(TEXT)
        return text !== null && text.offsetHeight > 0 ? text : null
      }

      const windowOf = (row, text) => {
        let node = text.parentElement
        while (node !== null && node !== row) {
          if (getComputedStyle(node).display !== 'contents') return node
          node = node.parentElement
        }
        return null
      }

      const lineHeightOf = (text) => {
        const value = Number.parseFloat(getComputedStyle(text).lineHeight)
        return Number.isFinite(value) && value > 0 ? value : 20
      }

      const clearWindow = (row) => {
        const state = windows.get(row)
        if (state === undefined) return
        clearTimeout(state.timer)
        windows.delete(row)
        state.window.removeAttribute(WINDOW)
        state.window.removeAttribute(CAPPED)
        state.window.style.removeProperty(HEIGHT_PROP)
        state.text.removeAttribute(TEXT_ATTR)
        state.text.style.removeProperty('transform')
        state.text.style.removeProperty('transition-duration')
      }

      const measureOf = (state) => {
        if (state.lineHeight <= 0) state.lineHeight = lineHeightOf(state.text)
        const stepPx = Math.max(1, Math.round(state.lineHeight * STEP_LINES))
        const textHeight = state.text.offsetHeight
        const height = Math.min(textHeight, CAP_PX)
        return { height, capped: height >= CAP_PX, reachable: Math.max(0, textHeight - height), stepPx }
      }

      const writeHeight = (state, measure) => {
        const value = measure.capped ? `${Math.max(0, measure.height)}px` : ''
        if (state.window.style.getPropertyValue(HEIGHT_PROP) !== value) {
          if (value === '') state.window.style.removeProperty(HEIGHT_PROP)
          else state.window.style.setProperty(HEIGHT_PROP, value)
        }
        if (measure.capped !== state.window.hasAttribute(CAPPED)) {
          state.window.toggleAttribute(CAPPED, measure.capped)
        }
      }

      const writeOffset = (state, offset) => {
        if (offset === state.offset) return
        state.offset = offset
        if (offset === 0) state.text.style.removeProperty('transform')
        else state.text.style.transform = `translateY(${-offset}px)`
      }

      /** Update the window height; when advance is true also catch the text up whole steps toward the newest line. */
      const settle = (state, advance) => {
        const measure = measureOf(state)
        writeHeight(state, measure)
        if (!measure.capped) {
          writeOffset(state, 0)
          return
        }
        let target = state.offset
        if (advance) {
          const steps = Math.max(1, Math.floor((measure.reachable - state.offset) / measure.stepPx))
          target = Math.min(state.offset + steps * measure.stepPx, measure.reachable)
        } else {
          target = Math.min(state.offset, measure.reachable)
        }
        const distance = target - state.offset
        if (distance > 0) {
          const pace = Math.round(distance * STEP_MS / Math.max(1, measure.stepPx))
          state.text.style.transitionDuration = `${Math.min(HOLD_MS, Math.max(STEP_MS, pace))}ms`
        }
        writeOffset(state, target)
      }

      const scheduleTick = (row, state) => {
        if (state.timer !== 0 || windows.get(row) !== state || document.hidden) return
        state.timer = setTimeout(() => {
          state.timer = 0
          if (windows.get(row) !== state) return
          const expanded = row.hasAttribute('data-expanded')
          const active = row.getAttribute('data-state') === 'running'
            && expanded
            && !reduceMotion.matches
          if (!active) {
            if (state.active) {
              state.active = false
              state.holdUntil = performance.now() + 600
            }
            // Hold the window until the auto-fold's collapse lands (busy) or the grace runs out.
            if (row.isConnected && expanded && (foldIsBusy() || performance.now() < state.holdUntil)) {
              scheduleTick(row, state)
            } else {
              clearWindow(row)
            }
            return
          }
          state.active = true
          state.holdUntil = 0
          settle(state, true)
          scheduleTick(row, state)
        }, HOLD_MS)
      }

      const reconcile = () => {
        queued = false
        frame = 0
        for (const row of document.querySelectorAll(THINK_ROW)) {
          const expanded = row.hasAttribute('data-expanded')
          const active = row.getAttribute('data-state') === 'running'
            && expanded
            && !reduceMotion.matches
          if (!active) {
            const state = windows.get(row)
            if (state === undefined) continue
            if (state.active) {
              state.active = false
              state.holdUntil = performance.now() + 600
            }
            // A fold is rolling (or about to): keep the capped window until the fold lands.
            const holding = expanded && (foldIsBusy() || performance.now() < state.holdUntil)
            if (!holding) {
              clearWindow(row)
              continue
            }
            settle(state, false)
            scheduleTick(row, state)
            continue
          }
          const existing = windows.get(row)
          if (existing !== undefined) {
            existing.active = true
            existing.holdUntil = 0
          }
          const text = textOf(row)
          if (text === null) {
            clearWindow(row)
            continue
          }
          const win = windowOf(row, text)
          if (win === null) {
            clearWindow(row)
            continue
          }
          let state = windows.get(row)
          if (state !== undefined && (state.text !== text || state.window !== win)) {
            clearWindow(row)
            state = undefined
          }
          if (state === undefined) {
            state = { window: win, text, timer: 0, offset: 0, lineHeight: 0, active: true, holdUntil: 0 }
            windows.set(row, state)
            win.setAttribute(WINDOW, '')
            text.setAttribute(TEXT_ATTR, '')
            settle(state, true)
            scheduleTick(row, state)
          } else {
            settle(state, false)
          }
        }
        for (const [row] of [...windows]) {
          if (!row.isConnected) clearWindow(row)
        }
      }

      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }

      const onVisibility = () => {
        for (const [row, state] of windows) {
          if (document.hidden) {
            if (state.timer !== 0) {
              clearTimeout(state.timer)
              state.timer = 0
            }
          } else {
            scheduleTick(row, state)
          }
        }
      }

      const onReduceChange = () => {
        if (reduceMotion.matches) {
          for (const row of [...windows.keys()]) clearWindow(row)
        }
        queue()
      }

      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-state', 'data-expanded'],
      })
      document.addEventListener('visibilitychange', onVisibility)
      reduceMotion.addEventListener('change', onReduceChange)
      reconcile()

      return () => {
        observer.disconnect()
        document.removeEventListener('visibilitychange', onVisibility)
        reduceMotion.removeEventListener('change', onReduceChange)
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const row of [...windows.keys()]) clearWindow(row)
      }
    }

    /**
     * Fold height glide for thinking rows: opening rolls the body down from 0;
     * closing is intercepted on the host control, rolled up, then replayed so
     * React still performs the real unmount. A cut-down take on the fold glide
     * in dsh-chat-ux / dsh-claude-style chat-fold (MIT, © 2026 Alm).
     */
    function installFoldGlide() {
      if (typeof document === 'undefined' || document.body === null) return () => {}

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const GLIDE_MS = 180
      const GLIDE_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)'
      const closing = new WeakSet()
      let replaying = false

      const bodyOf = (row) => {
        const header = row.querySelector('[data-disclosure-header]')
        if (header === null) return null
        const next = header.nextElementSibling
        return next instanceof HTMLElement ? next : null
      }

      const rollOpen = (row) => {
        if (!row.isConnected || !row.hasAttribute('data-expanded') || reduceMotion.matches) return
        const body = bodyOf(row)
        if (body === null) return
        const height = body.getBoundingClientRect().height
        if (height <= 0) return
        markFoldBusy(GLIDE_MS + 60)
        body.animate(
          [{ height: '0px', overflow: 'hidden' }, { height: `${height}px`, overflow: 'hidden' }],
          { duration: GLIDE_MS, easing: GLIDE_EASE },
        )
      }

      const onClick = (event) => {
        if (replaying || reduceMotion.matches) return
        const target = event.target
        if (!(target instanceof Element)) return
        const control = target.closest('[data-disclosure-row][role="button"]')
        if (control === null) return
        const row = control.closest('[data-variant="think"]')
        if (row === null || !row.hasAttribute('data-expanded') || closing.has(row)) return
        const body = bodyOf(row)
        if (body === null) return
        const height = body.getBoundingClientRect().height
        if (height <= 0) return
        event.preventDefault()
        event.stopPropagation()
        closing.add(row)
        markFoldBusy(GLIDE_MS + 60)
        const anim = body.animate(
          [{ height: `${height}px`, overflow: 'hidden' }, { height: '0px', overflow: 'hidden' }],
          { duration: GLIDE_MS, easing: GLIDE_EASE },
        )
        let replayed = false
        const replay = () => {
          if (replayed) return
          replayed = true
          closing.delete(row)
          // The host may fold the finished turn's process group mid-glide and
          // take the body (cancelling the animation): replay the click at once
          // so the row's own state still lands, through a live control if the
          // original one was replaced.
          if (!row.isConnected || !row.hasAttribute('data-expanded')) return
          const live = control.isConnected ? control : row.querySelector('[data-disclosure-row][role="button"], [role="button"], button')
          if (live === null) return
          replaying = true
          try { live.click() } finally { replaying = false }
        }
        anim.onfinish = replay
        anim.oncancel = replay
      }

      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type !== 'attributes' || record.attributeName !== 'data-expanded') continue
          const row = record.target
          if (!(row instanceof Element) || !row.matches('[data-variant="think"]')) continue
          if (row.hasAttribute('data-expanded')) {
            markFoldBusy(GLIDE_MS + 120)
            rollOpen(row)
          }
        }
      })
      observer.observe(document.body, {
        subtree: true,
        attributes: true,
        attributeFilter: ['data-expanded'],
      })
      document.addEventListener('click', onClick, true)

      return () => {
        observer.disconnect()
        document.removeEventListener('click', onClick, true)
      }
    }

    return {
      inject: ['theme'],
      apply(ctx) {
        ctx.effect(() => ctx.theme.overrideTokens('dsh-cetacean-ui', THEME_TOKENS))
        ctx.effect(() => {
          const style = document.createElement('style')
          style.id = 'dsh-cetacean-ui-style'
          style.setAttribute('data-plugin', 'dsh-cetacean-ui')
          style.textContent = CHAT_STYLE
          document.head.appendChild(style)
          document.body.setAttribute('data-dsh-cetacean-ui', '')
          return () => {
            style.remove()
            document.body.removeAttribute('data-dsh-cetacean-ui')
          }
        })
        ctx.effect(() => installChatFollow())
        ctx.effect(() => installReasoningAutoFold())
        ctx.effect(() => installReasoningStream())
        ctx.effect(() => installFoldGlide())
      },
    }
  },
})
