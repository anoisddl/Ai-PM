(() => {
  const allowed = window.matchMedia('(prefers-reduced-motion: no-preference)')
  let frame = 0
  let target = 0
  let position = 0
  let observed = 0
  let lastTime = 0
  let wheelLimits
  let lastWheel = -Infinity
  let touch
  let touchRelease = 0

  function limitsAt(origin) {
    const limit = { origin, min: -Infinity, max: Infinity }
    document.dispatchEvent(new CustomEvent('silverfield:story-scroll-limit', { detail: limit }))
    return limit
  }

  function within(position, limit) {
    return Math.max(limit.min, Math.min(limit.max, position))
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    lastTime = 0
  }

  function paint(time) {
    const actual = window.scrollY
    if (!allowed.matches || Math.abs(actual - observed) > 2) {
      stop()
      return
    }
    const elapsed = lastTime ? Math.min(40, time - lastTime) : 16
    lastTime = time
    const max = Math.max(0, document.scrollingElement.scrollHeight - window.innerHeight)
    target = Math.min(target, max)
    position += (target - position) * (1 - Math.exp(-elapsed / 72))
    const done = Math.abs(target - position) < .65
    window.scrollTo({ top: done ? target : position, behavior: 'instant' })
    observed = window.scrollY
    if (done) stop()
    else frame = requestAnimationFrame(paint)
  }

  function usesInnerScroll(event, delta) {
    for (const node of event.composedPath()) {
      if (node === document.body) break
      if (!(node instanceof Element)) continue
      if (node.closest('.field-rail, [role="dialog"], input, textarea, select, [contenteditable="true"]')) return true
      if (node.scrollHeight <= node.clientHeight + 1) continue
      const style = getComputedStyle(node)
      if (!/auto|scroll/.test(style.overflowY)) continue
      if (style.overscrollBehaviorY !== 'auto') return true
      if (delta < 0 ? node.scrollTop > 1 : node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true
    }
    return false
  }

  window.addEventListener('wheel', event => {
    if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
        !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || usesInnerScroll(event, event.deltaY)) return
    const max = Math.max(0, document.scrollingElement.scrollHeight - window.innerHeight)
    if (!max) return
    const before = window.scrollY
    const now = performance.now()
    if (!wheelLimits || now - lastWheel > 280 || (frame && Math.abs(before - observed) > 2)) {
      stop()
      wheelLimits = limitsAt(before)
    }
    lastWheel = now
    if (!frame) target = position = observed = before
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
    const requested = Math.max(0, Math.min(max, target + event.deltaY * unit))
    target = within(requested, wheelLimits)
    if (!allowed.matches) {
      if (!Number.isFinite(wheelLimits.min) && !Number.isFinite(wheelLimits.max)) return
      event.preventDefault()
      window.scrollTo({ top: target, behavior: 'instant' })
      return
    }
    event.preventDefault()
    if (!frame && Math.abs(target - before) > .5) frame = requestAnimationFrame(paint)
  }, { passive: false })

  function clearTouch() {
    touch = undefined
    clearTimeout(touchRelease)
  }

  function releaseAfterMomentum() {
    clearTimeout(touchRelease)
    touchRelease = setTimeout(clearTouch, 160)
  }

  window.addEventListener('touchstart', event => {
    clearTouch()
    const point = event.touches[0]
    if (event.touches.length !== 1 || event.target.closest('.amap-guide-phone, .field-rail, [role="dialog"]')) return
    touch = { x: point.clientX, y: point.clientY, origin: window.scrollY, held: true }
  }, { passive: true })

  window.addEventListener('touchmove', event => {
    if (!touch || touch.limit) return
    if (event.touches.length !== 1) return clearTouch()
    const point = event.touches[0]
    const delta = touch.y - point.clientY
    if (Math.abs(delta) < 8) return
    if (Math.abs(point.clientX - touch.x) > Math.abs(delta) || usesInnerScroll(event, delta)) return clearTouch()
    touch.limit = limitsAt(touch.origin)
  }, { passive: true })

  window.addEventListener('scroll', () => {
    if (!touch?.limit) return
    const actual = window.scrollY
    const bounded = within(actual, touch.limit)
    if (Math.abs(actual - bounded) > 1) window.scrollTo({ top: bounded, behavior: 'instant' })
    if (!touch.held) releaseAfterMomentum()
  }, { passive: true })

  for (const name of ['touchend', 'touchcancel']) {
    window.addEventListener(name, () => {
      if (!touch?.limit) return clearTouch()
      touch.held = false
      releaseAfterMomentum()
    }, { passive: true })
  }

  for (const name of ['pointerdown', 'touchstart', 'keydown', 'hashchange', 'popstate']) {
    window.addEventListener(name, () => {
      stop()
      wheelLimits = undefined
      if (name !== 'touchstart') clearTouch()
    }, { passive: true })
  }
  allowed.addEventListener('change', stop)
})()
