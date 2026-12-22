(() => {
  const stage = document.querySelector('.field-hero')
  let canvas = document.querySelector('[data-field-canvas]')
  const header = document.querySelector('.masthead')
  new ResizeObserver(() => {
    document.body.style.setProperty('--fixed-header-height', `${header.getBoundingClientRect().height}px`)
  }).observe(header)
  const rail = stage.querySelector('.field-rail')
  const leftArc = document.documentElement.classList.contains('left-arc')
  if (leftArc) rail.setAttribute('aria-label', '沿圆弧滑动选择项目')
  const parentLayout = stage.closest('.site-content')
  const cards = [...rail.querySelectorAll('[data-field-card]')]
  const faces = cards.map(card => card.querySelector('.field-card-back'))
  const summaryTitle = stage.querySelector('[data-field-summary-title]')
  const summaryCategory = stage.querySelector('[data-field-summary-category]')
  const summaryCopy = stage.querySelector('[data-field-summary-copy]')
  const projectLink = stage.querySelector('[data-left-arc-project-link]')
  const readSummaries = () => faces.map(face => ({
    title: face.querySelector('.field-project-name').textContent,
    category: face.querySelector('.eyebrow').textContent,
    copy: face.querySelector('.field-description').content.textContent,
    href: face.querySelector('.field-case-link').getAttribute('href'),
  }))
  let summaries = readSummaries()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  let flipped = -1
  let active = -1
  let scrollFrame = 0
  let travelFrame = 0
  let destination = null
  let drag = null
  let flippedByClick = false
  let suppressClick = false
  let initialized = false
  let settleTimer = 0
  let centers = []
  let railWidth = 0
  let railCrossWidth = 0
  let arcRadius = 0
  let spacing = 1
  let span = 1

  function select(index) {
    if (index === active) return
    active = index
    const summary = summaries[index]
    summaryTitle.textContent = summary.title
    summaryCategory.textContent = summary.category
    summaryCopy.textContent = summary.copy
    if (leftArc) projectLink.setAttribute('href', summary.href)
  }

  stage.addEventListener('silverfield:refresh', () => {
    summaries = readSummaries()
    const current = active
    active = -1
    if (current >= 0) select(current)
  })

  const triggers = cards.map(card => card.querySelector('.field-card-trigger'))
  const closeButtons = cards.map(card => card.querySelector('.field-card-close'))

  function flip(index) {
    flipped = index
    cards.forEach((card, position) => {
      const showBack = position === flipped
      card.classList.toggle('is-flipped', showBack)
      triggers[position].inert = showBack
      faces[position].inert = !showBack
    })
  }

  cards.forEach((card, index) => {
    triggers[index].addEventListener('click', () => {
      if (suppressClick) return
      if (leftArc) {
        openArcProject(index)
        return
      }
      if (index !== active) {
        moveTo(index)
        return
      }
      flippedByClick = true
      flip(index)
      closeButtons[index].focus({ preventScroll: true })
    })
    closeButtons[index].addEventListener('click', () => {
      flippedByClick = true
      flip(-1)
      triggers[index].focus({ preventScroll: true })
    })
    card.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reduce.matches || event.buttons) return
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--tilt-x', `${(0.5 - (event.clientY - rect.top) / rect.height) * 8}deg`)
      card.style.setProperty('--tilt-y', `${((event.clientX - rect.left) / rect.width - 0.5) * 10}deg`)
    })
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x')
      card.style.removeProperty('--tilt-y')
    })
  })
  flip(-1)

  let vertical = false
  const position = () => vertical ? rail.scrollTop : rail.scrollLeft
  const setPosition = value => { if (vertical) rail.scrollTop = value; else rail.scrollLeft = value }
  const coordinate = event => vertical ? event.clientY : event.clientX

  function cardCenter(card) {
    return vertical ? card.offsetTop + card.offsetHeight / 2 : card.offsetLeft + card.offsetWidth / 2
  }

  function measureRail() {
    vertical = leftArc && parentLayout.clientWidth > 720
    railCrossWidth = rail.clientWidth
    railWidth = vertical ? rail.clientHeight : railCrossWidth
    centers = cards.map(cardCenter)
    spacing = centers[1] - centers[0] || 1
    // The visible track spans less than half a circle. Solve for its radius
    // using the intended inset from center to the top and bottom edges.
    const halfHeight = railWidth / 2
    const depth = Math.min(railCrossWidth * .17, halfHeight * .3)
    arcRadius = depth > 0 ? (halfHeight * halfHeight + depth * depth) / (2 * depth) : 1
    span = Math.max(spacing * 2.9, railWidth * .87) * Math.sin(.64)
  }

  const maxSlope = Math.sin(.64)
  let closest = Infinity
  function updateRail() {
    scrollFrame = 0
    const mid = position() + railWidth / 2
    closest = Infinity
    let index = 0
    if (leftArc) {
      for (let i = 0; i < centers.length; i++) {
        const distance = Math.abs(centers[i] - mid)
        if (distance < closest) {
          closest = distance
          index = i
        }
      }
      closest /= spacing
    }
    for (let position = 0; position < cards.length; position++) {
      const x = centers[position] - mid
      const abs = Math.abs(x / spacing)
      const distance = x / span
      const curve = Math.sqrt(1 + distance * distance)
      const drop = span * maxSlope * (curve - 1)
      const angle = Math.atan(maxSlope * distance / curve)
      const scale = 1 - .16 * (1 - Math.exp(-abs * abs * .41))
      if (vertical) {
        const y = Math.max(-arcRadius * .85, Math.min(arcRadius * .85, x))
        const theta = Math.asin(y / arcRadius)
        const inset = railCrossWidth * .25 - arcRadius * (1 - Math.cos(theta))
        cards[position].style.transform = `translate3d(${inset}px,0,0) rotateZ(${theta}rad)`
      } else {
        cards[position].style.transform = `translate3d(0,${drop}px,0) rotateZ(${angle}rad) scale(${leftArc ? 1 : scale})`
      }
      if (!leftArc && abs < closest) {
        closest = abs
        index = position
      }
    }
    if (active !== index) {
      cards[active]?.classList.remove('is-current')
      cards[index].classList.add('is-current')
      flippedByClick = false
      select(index)
    }
  }

  function scheduleRail() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateRail)
  }

  function openArcProject(index) {
    stage.dispatchEvent(new CustomEvent('silverfield:open-project', { detail: index }))
  }

  function showSettledCard() {
    if (drag || travelFrame) return
    if (leftArc) return
    if (flippedByClick || !initialized || closest >= .18 || faces[flipped]?.contains(document.activeElement)) return
    if (flipped !== active) flip(active)
  }

  function onRailMotion() {
    clearTimeout(settleTimer)
    settleTimer = setTimeout(showSettledCard, 130)
    scheduleRail()
  }

  function stopTravel() {
    cancelAnimationFrame(travelFrame)
    travelFrame = 0
    destination = null
    rail.classList.remove('is-sliding')
  }

  function moveTo(index) {
    if (index < 0 || index >= cards.length) return
    stopTravel()
    initialized = true
    const start = position()
    const distance = centers[index] - railWidth / 2 - start
    onRailMotion()
    if (reduce.matches || Math.abs(distance) < 1) {
      setPosition(start + distance)
      scheduleRail()
      return
    }
    destination = index
    rail.classList.add('is-sliding')
    const startTime = performance.now()
    const duration = Math.min(1350, 810 + Math.abs(distance) * .47)
    function slide(now) {
      const progress = Math.min(1, (now - startTime) / duration)
      const eased = progress ** 3 * (10 + progress * (6 * progress - 15))
      setPosition(start + distance * eased)
      scheduleRail()
      if (progress < 1) travelFrame = requestAnimationFrame(slide)
      else {
        stopTravel()
        onRailMotion()
      }
    }
    travelFrame = requestAnimationFrame(slide)
  }

  rail.addEventListener('scroll', onRailMotion, { passive: true })
  rail.addEventListener('wheel', () => {
    initialized = true
    if (travelFrame) stopTravel()
  }, { passive: true })
  rail.addEventListener('keydown', event => {
    const directions = vertical ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: -1, ArrowRight: 1 }
    const step = directions[event.key]
    if (!step && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()
    const current = destination ?? active
    moveTo(event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1 : current + step)
  })
  rail.addEventListener('pointerdown', event => {
    initialized = true
    stopTravel()
    suppressClick = false
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a,.field-card-close')) return
    drag = { start: coordinate(event), scroll: position(), id: event.pointerId }
  })
  rail.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || !event.buttons) return
    const delta = coordinate(event) - drag.start
    if (!suppressClick && Math.abs(delta) < 6) return
    suppressClick = true
    if (!rail.hasPointerCapture(event.pointerId)) {
      rail.setPointerCapture(event.pointerId)
      rail.classList.add('is-dragging')
      onRailMotion()
    }
    setPosition(drag.scroll - delta)
  })
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return
    drag = null
    if (!rail.classList.contains('is-dragging')) return
    updateRail()
    moveTo(active)
    rail.classList.remove('is-dragging')
  }
  window.addEventListener('pointerup', endDrag)
  rail.addEventListener('pointercancel', endDrag)
  measureRail()
  setPosition(centers[1] - railWidth / 2)
  updateRail()
  new ResizeObserver(() => {
    const last = active
    measureRail()
    if (leftArc && last >= 0) setPosition(centers[last] - railWidth / 2)
    scheduleRail()
  }).observe(rail)

  if (leftArc) stage.addEventListener('silverfield:center-project', ({ detail }) => {
    if (!cards[detail]) return
    stopTravel()
    initialized = false
    measureRail()
    setPosition(centers[detail] - railWidth / 2)
    updateRail()
  })

  const particleScript = new URL('silverfield-particles.js', document.currentScript.src)
  let worker
  if (typeof Worker === 'function' && typeof canvas.transferControlToOffscreen === 'function') {
    try { worker = new Worker(particleScript) } catch { /* Use the inline renderer. */ }
  }
  const compact = window.matchMedia('(pointer: coarse)').matches
  let renderer
  function useCanvasFallback() {
    const replacement = canvas.cloneNode()
    canvas.replaceWith(replacement)
    canvas = replacement
    renderer = window.createSilverfieldParticles(canvas, compact, true)
  }
  if (worker) {
    const surface = canvas.transferControlToOffscreen()
    worker.postMessage({ type: 'init', canvas: surface, compact }, [surface])
    worker.addEventListener('error', () => {
      worker.terminate()
      worker = null
      useCanvasFallback()
      syncParticles()
      resizeParticles()
    }, { once: true })
  } else {
    try { renderer = window.createSilverfieldParticles(canvas, compact) }
    catch { useCanvasFallback() }
  }

  function sendParticles(data) {
    if (worker) worker.postMessage(data)
    else if (data.type === 'resize') renderer?.resize(data.width, data.height, data.dpr)
    else if (data.type === 'state') renderer?.state(data)
    else if (data.type === 'pointer') renderer?.pointer(data)
  }

  function syncParticles() {
    sendParticles({ type: 'state', paused: reduce.matches, visible: !document.hidden })
  }

  function resizeParticles() {
    sendParticles({ type: 'resize', width: canvas.clientWidth, height: canvas.clientHeight, dpr: Math.min(window.devicePixelRatio || 1, 1.75) })
  }

  reduce.addEventListener('change', syncParticles)
  document.addEventListener('visibilitychange', syncParticles)
  let pointerFrame = 0
  let pointer
  function trackPointer(event) {
    pointer = { type: 'pointer', x: event.clientX, y: event.clientY, active: true }
    if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0
      sendParticles(pointer)
    })
  }
  function clearPointer() {
    cancelAnimationFrame(pointerFrame)
    pointerFrame = 0
    sendParticles({ type: 'pointer', active: false })
  }

  window.addEventListener('pointermove', trackPointer, { passive: true })
  window.addEventListener('pointerdown', trackPointer, { passive: true })
  window.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') clearPointer() })
  window.addEventListener('pointercancel', clearPointer)
  window.addEventListener('blur', clearPointer)
  document.documentElement.addEventListener('pointerleave', clearPointer)
  window.addEventListener('resize', resizeParticles)
  syncParticles()
  resizeParticles()
})()
