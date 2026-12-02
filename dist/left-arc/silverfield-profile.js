(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const stages = document.querySelectorAll('[data-profile-stage]')
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      if (!reduce.matches) entry.target.classList.add('is-signaling')
      reveal.unobserve(entry.target)
    }
  }, { threshold: .2 })
  let scrollFrame = 0
  function updateDepth() {
    scrollFrame = 0
    for (const stage of stages) {
      if (reduce.matches) {
        stage.style.removeProperty('--profile-scroll')
        continue
      }
      const rect = stage.getBoundingClientRect()
      const viewport = window.innerHeight
      if (!rect.height || rect.bottom < 0 || rect.top > viewport) continue
      const progress = (viewport - rect.top) / (viewport + rect.height)
      stage.style.setProperty('--profile-scroll', `${(progress - .5) * 64}px`)
    }
  }

  function scheduleDepth() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateDepth)
  }

  window.addEventListener('scroll', scheduleDepth, { passive: true })
  window.addEventListener('resize', scheduleDepth, { passive: true })
  reduce.addEventListener('change', scheduleDepth)
  scheduleDepth()

  for (const stage of stages) {
    const keychain = stage.querySelector('[data-profile-keys]')
    const keys = [...keychain.querySelectorAll('button')]
    const panels = keys.map(key => document.getElementById(key.getAttribute('aria-controls')))
    function selectKey(selected) {
      keys.forEach((key, index) => {
        const active = key === selected
        key.setAttribute('aria-pressed', String(active))
        panels[index].hidden = !active
      })
    }
    keys.forEach(key => key.addEventListener('click', () => selectKey(key)))
    selectKey(keys[0])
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
