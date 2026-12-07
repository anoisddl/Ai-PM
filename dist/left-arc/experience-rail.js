(() => {
  const rail = document.querySelector('[data-experience-carousel]')
  if (!rail) return
  const cards = [...rail.querySelectorAll('[data-experience-card]')]
  const progress = document.querySelector('[data-experience-progress]')
  if (!cards.length) return

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let activeIndex = 0
  let scrollFrame = 0
  let wheelLocked = false
  let wheelAccumulator = 0
  let wheelDirection = 0
  let wheelTimer = 0

  function setActive(index) {
    activeIndex = Math.max(0, Math.min(cards.length - 1, index))
    cards.forEach((card, cardIndex) => {
      card.classList.toggle('is-active', cardIndex === activeIndex)
      card.classList.toggle('is-before', cardIndex === activeIndex - 1)
      card.classList.toggle('is-after', cardIndex === activeIndex + 1)
      if (cardIndex === activeIndex) card.setAttribute('aria-current', 'true')
      else card.removeAttribute('aria-current')
    })
    if (progress) progress.innerHTML = `${String(activeIndex + 1).padStart(2, '0')} <span>/ ${String(cards.length).padStart(2, '0')}</span>`
  }

  function centerCard(index) {
    const nextIndex = Math.max(0, Math.min(cards.length - 1, index))
    setActive(nextIndex)
    const railRect = rail.getBoundingClientRect()
    const cardRect = cards[nextIndex].getBoundingClientRect()
    const left = rail.scrollLeft + cardRect.left - railRect.left - (rail.clientWidth - cardRect.width) / 2
    rail.scrollTo({ left, behavior: reduceMotion.matches ? 'auto' : 'smooth' })
  }

  function nearestCard() {
    const center = rail.getBoundingClientRect().left + rail.clientWidth / 2
    let nearest = 0
    let shortest = Infinity
    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect()
      const distance = Math.abs(rect.left + rect.width / 2 - center)
      if (distance < shortest) {
        shortest = distance
        nearest = index
      }
    })
    return nearest
  }

  rail.addEventListener('wheel', event => {
    if (!event.cancelable || event.ctrlKey || !event.deltaY) return
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientHeight : 1
    const vertical = event.deltaY * unit
    const horizontal = event.deltaX * unit
    if (Math.abs(vertical) <= Math.abs(horizontal)) return

    event.preventDefault()
    const direction = Math.sign(vertical)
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
    wheelAccumulator += vertical
    if (Math.abs(wheelAccumulator) < 48) {
      clearTimeout(wheelTimer)
      wheelTimer = setTimeout(() => {
        wheelAccumulator = 0
        wheelDirection = 0
      }, 360)
      return
    }
    const step = Math.sign(wheelAccumulator)
    wheelAccumulator = 0
    wheelLocked = true
    centerCard(activeIndex + step)
    clearTimeout(wheelTimer)
    wheelTimer = setTimeout(() => {
      wheelLocked = false
      wheelDirection = 0
    }, 360)
  }, { passive: false })

  rail.addEventListener('scroll', () => {
    if (scrollFrame) return
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      setActive(nearestCard())
    })
  }, { passive: true })

  rail.addEventListener('keydown', event => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 :
      event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    centerCard(activeIndex + step)
  })

  setActive(0)
  requestAnimationFrame(() => centerCard(0))
})()
