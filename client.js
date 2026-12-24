window.__ModuleLoader__.load({
  id: 'dsh-cetacean-ui',
  factory() {
    // M1 placeholder palette: light/dark pairs are required by overrideTokens.
    const THEME_TOKENS = {
      '--dsw-alias-brand-primary': { light: '#0e7490', dark: '#67d7e8' },
      '--dsw-specific-sidebar-fill': { light: '#f2fbfd', dark: '#0e1a20' },
    }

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

      const startSlide = (grew) => {
        if (column === null || reduceMotion.matches || !following() || !isStreaming()) {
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

      const domObserver = new MutationObserver(queueScan)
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

    return {
      inject: ['theme'],
      apply(ctx) {
        ctx.effect(() => ctx.theme.overrideTokens('dsh-cetacean-ui', THEME_TOKENS))
        ctx.effect(() => installChatFollow())
        ctx.effect(() => installReasoningAutoFold())
      },
    }
  },
})
