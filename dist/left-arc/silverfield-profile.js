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
  for (const stage of stages) {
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
