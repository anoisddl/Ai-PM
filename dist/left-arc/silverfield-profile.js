(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const stages = document.querySelectorAll('[data-profile-stage]')
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .2) continue
      if (!reduce.matches) entry.target.classList.add('is-signaling')
      reveal.unobserve(entry.target)
    }
  }, { threshold: .2 })
  for (const stage of stages) {
    let frame = 0
    let previousTop
    let angle = 0
    let velocity = 0
    let previousTime

    function updateDepth(time) {
      frame = 0
      const rect = stage.getBoundingClientRect()
      const viewport = window.innerHeight
      const travel = previousTop === undefined ? 0 : previousTop - rect.top
      previousTop = rect.top
      const hanging = stage.classList.contains('is-hanging')
      // Start reeling in while the ring is still comfortably inside the viewport.
      if (hanging && travel < 0 && rect.top > viewport * .52) {
        stage.classList.remove('is-hanging')
      } else if (!hanging && rect.bottom > 0 && (rect.top < viewport * .52 || (travel > 0 && rect.top < viewport * .68))) {
        stage.classList.add('is-hanging')
      }
      if (reduce.matches || rect.bottom < 0 || rect.top > viewport) {
        angle = velocity = 0
        stage.style.removeProperty('--profile-scroll')
        stage.style.removeProperty('--key-swing')
        return
      }

      const progress = (viewport - rect.top) / (viewport + rect.height)
      stage.style.setProperty('--profile-scroll', `${(progress - .5) * 64}px`)
      const step = Math.min(2, (time - (previousTime ?? time - 16)) / 16.67)
      previousTime = time
      velocity += Math.max(-1.1, Math.min(1.1, travel * .025)) - angle * .055 * step
      velocity *= Math.pow(.72, step)
      angle = Math.max(-5, Math.min(5, angle + velocity * step))
      if (Math.abs(angle) + Math.abs(velocity) < .04) angle = velocity = 0
      stage.style.setProperty('--key-swing', `${angle}deg`)
      if (angle || velocity) scheduleDepth()
    }

    function scheduleDepth() {
      if (!frame) frame = requestAnimationFrame(updateDepth)
    }

    window.addEventListener('scroll', scheduleDepth, { passive: true })
    window.addEventListener('resize', scheduleDepth, { passive: true })
    reduce.addEventListener('change', scheduleDepth)
    new ResizeObserver(scheduleDepth).observe(document.querySelector('main'))
    scheduleDepth()

    const keychain = stage.querySelector('[data-profile-keys]')
    const keys = [...keychain.querySelectorAll('button')]
    const panelsFor = key => key.getAttribute('aria-controls').split(/\s+/)
      .map(id => document.getElementById(id)).filter(Boolean)
    const panels = [...new Set(keys.flatMap(panelsFor))]
    const capabilityPanels = [...stage.querySelectorAll('.profile-skills article')]
    function selectKey(selected) {
      const selectedPanels = new Set(selected ? panelsFor(selected) : [])
      keys.forEach(key => {
        const active = key === selected
        key.setAttribute('aria-pressed', String(active))
        keychain.querySelector(`[data-charm="${key.dataset.key}"]`).classList.toggle('is-selected', active)
      })
      panels.forEach(panel => panel.classList.toggle('is-highlighted', selectedPanels.has(panel)))
      capabilityPanels.forEach(panel => panel.setAttribute('aria-pressed', String(selectedPanels.has(panel))))
    }
    function activateCapability(panel) {
      const key = keys.find(candidate => panelsFor(candidate).includes(panel))
      if (key) selectKey(key.getAttribute('aria-pressed') === 'true' ? null : key)
    }
    keys.forEach(key => {
      const charm = keychain.querySelector(`[data-charm="${key.dataset.key}"]`)
      function swing() {
        if (!reduce.matches) charm.classList.add('is-swinging')
      }
      function finishSwing() {
        charm.classList.remove('is-swinging')
      }
      key.addEventListener('click', () => {
        selectKey(key.getAttribute('aria-pressed') === 'true' ? null : key)
        swing()
      })
      key.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') swing()
      })
      key.addEventListener('focus', () => {
        if (key.matches(':focus-visible')) swing()
      })
      charm.addEventListener('animationend', finishSwing)
      charm.addEventListener('animationcancel', finishSwing)
    })
    capabilityPanels.forEach(panel => {
      panel.addEventListener('click', () => activateCapability(panel))
      panel.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        activateCapability(panel)
      })
    })
    selectKey(null)
    keychain.hidden = false
    reveal.observe(stage)
    stage.addEventListener('pointermove', event => {
      if (reduce.matches || event.pointerType !== 'mouse') return
      const rect = stage.getBoundingClientRect()
      stage.style.setProperty('--profile-x', `${(event.clientX - rect.left - rect.width / 2) / rect.width * 20}px`)
      stage.style.setProperty('--profile-y', `${(event.clientY - rect.top - rect.height / 2) / rect.height * 13}px`)
    }, { passive: true })
    stage.addEventListener('pointerleave', () => {
      stage.style.removeProperty('--profile-x')
      stage.style.removeProperty('--profile-y')
    })
  }
})()
