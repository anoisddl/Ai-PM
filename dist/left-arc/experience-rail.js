(() => {
  const rail = document.querySelector('[data-experience-carousel]')
  if (!rail) return
  const cards = [...rail.querySelectorAll('[data-experience-card]')]
  const progress = document.querySelector('[data-experience-progress]')
  if (!cards.length) return

  let activeIndex = 0
  let wheelLocked = false
  let wheelAccumulator = 0
  let wheelDirection = 0
  let wheelTimer = 0
  let pointerStart = null

  function setActive(index, direction = 0) {
    activeIndex = Math.max(0, Math.min(cards.length - 1, index))
    cards.forEach((card, cardIndex) => {
      const offset = cardIndex - activeIndex
      const isActive = offset === 0
      const isPrev = offset === -1 && direction <= 0
      const isNext = offset === 1 && direction >= 0
      const isFarPrev = offset === -2 && direction <= 0
      const isFarNext = offset === 2 && direction >= 0
      const isOutLeft = direction > 0 ? offset < 0 : offset < -2
      const isOutRight = direction < 0 ? offset > 0 : offset > 2
      card.classList.toggle('is-active', isActive)
      card.classList.toggle('is-prev', isPrev)
      card.classList.toggle('is-next', isNext)
      card.classList.toggle('is-far-prev', isFarPrev)
      card.classList.toggle('is-far-next', isFarNext)
      card.classList.toggle('is-out-left', isOutLeft)
      card.classList.toggle('is-out-right', isOutRight)
      card.inert = !isActive
      if (isActive) {
        card.setAttribute('aria-hidden', 'false')
        card.setAttribute('aria-current', 'true')
      } else {
        card.setAttribute('aria-hidden', 'true')
        card.removeAttribute('aria-current')
      }
    })
    if (progress) progress.innerHTML = `${String(activeIndex + 1).padStart(2, '0')} <span>/ ${String(cards.length).padStart(2, '0')}</span>`
  }

  function move(step) {
    const next = Math.max(0, Math.min(cards.length - 1, activeIndex + step))
    if (next !== activeIndex) setActive(next, Math.sign(step))
  }

  rail.addEventListener('wheel', event => {
    if (!event.cancelable || event.ctrlKey) return
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientHeight : 1
    const vertical = event.deltaY * unit
    const horizontal = event.deltaX * unit
    const dominant = Math.abs(vertical) >= Math.abs(horizontal) ? vertical : horizontal
    if (Math.abs(dominant) < 1) return

    const direction = Math.sign(dominant)
    const targetIndex = activeIndex + direction
    if (targetIndex < 0 || targetIndex >= cards.length) {
      wheelAccumulator = 0
      wheelDirection = 0
      return
    }

    event.preventDefault()
    if (wheelLocked) {
      clearTimeout(wheelTimer)
      wheelTimer = setTimeout(() => {
        wheelLocked = false
        wheelAccumulator = 0
        wheelDirection = 0
      }, 360)
      return
    }
    if (direction !== wheelDirection) wheelAccumulator = 0
    wheelDirection = direction
    wheelAccumulator += dominant
    if (Math.abs(wheelAccumulator) < 44) {
      clearTimeout(wheelTimer)
      wheelTimer = setTimeout(() => {
        wheelAccumulator = 0
        wheelDirection = 0
      }, 360)
      return
    }
    move(Math.sign(wheelAccumulator))
    wheelAccumulator = 0
    wheelLocked = true
    clearTimeout(wheelTimer)
    wheelTimer = setTimeout(() => {
      wheelLocked = false
      wheelDirection = 0
    }, 360)
  }, { passive: false })

  rail.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target.closest('a, button')) return
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY }
    rail.setPointerCapture(event.pointerId)
  })
  rail.addEventListener('pointerup', event => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return
    const dx = event.clientX - pointerStart.x
    const dy = event.clientY - pointerStart.y
    pointerStart = null
    if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.18) return
    move(dx < 0 ? 1 : -1)
  })
  rail.addEventListener('pointercancel', () => { pointerStart = null })

  rail.addEventListener('keydown', event => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 :
      event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    move(step)
  })

  setActive(0)
})()
