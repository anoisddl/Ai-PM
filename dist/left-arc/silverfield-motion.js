(() => {
  const allowed = window.matchMedia('(prefers-reduced-motion: no-preference)')
  let frame = 0
  let target = 0
  let position = 0
  let observed = 0
  let lastTime = 0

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
    if (!allowed.matches || !event.cancelable || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
        !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || usesInnerScroll(event, event.deltaY)) return
    const max = Math.max(0, document.scrollingElement.scrollHeight - window.innerHeight)
    if (!max) return
    const before = window.scrollY
    if (frame && Math.abs(before - observed) > 2) stop()
    if (!frame) target = position = observed = before
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
    target = Math.max(0, Math.min(max, target + event.deltaY * unit))
    event.preventDefault()
    if (!frame) frame = requestAnimationFrame(paint)
  }, { passive: false })

  for (const event of ['pointerdown', 'touchstart', 'keydown', 'hashchange', 'popstate']) {
    window.addEventListener(event, stop, { passive: true })
  }
  allowed.addEventListener('change', stop)
})()
