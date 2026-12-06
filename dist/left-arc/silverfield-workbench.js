(() => {
  const stage = document.querySelector('[data-profile-stage]')
  const toggle = stage?.querySelector('[data-workbench-toggle]')
  const experience = document.getElementById('experience')
  const portrait = stage?.querySelector('.profile-portrait')
  const intro = stage?.querySelector('.profile-stage-intro')
  const keychain = stage?.querySelector('.profile-keychain')
  const facts = keychain?.querySelector('.profile-pass')
  if (!toggle || !experience || !portrait || !intro || !facts) return

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const experienceHome = document.createComment('Project experience home')
  const factsHome = document.createComment('Profile facts home')
  experience.before(experienceHome)
  facts.before(factsHome)
  const panels = [portrait, intro, facts, experience, keychain]
  let animations = []
  let expanded = false

  function setExpanded(next) {
    if (next === expanded) return
    const animate = !reduce.matches && typeof stage.animate === 'function'
    const before = animate ? panels.map(panel => panel.getBoundingClientRect()) : []
    const oldStage = animate ? stage.getBoundingClientRect() : null

    for (const motion of animations) motion.cancel()
    animations = []

    expanded = next
    stage.classList.toggle('is-workbench', expanded)
    if (expanded) stage.append(facts, experience)
    else {
      factsHome.after(facts)
      experienceHome.after(experience)
    }
    toggle.setAttribute('aria-expanded', String(expanded))
    toggle.textContent = expanded ? '收起工作台' : '展开工作台'
    if (!animate) return

    const after = panels.map(panel => panel.getBoundingClientRect())
    const newStage = stage.getBoundingClientRect()
    const easing = expanded ? 'cubic-bezier(.22,.72,.28,1)' : 'cubic-bezier(.72,0,.78,.28)'
    const timing = { duration: 620, easing }
    const height = stage.animate(
      [{ height: oldStage.height + 'px' }, { height: newStage.height + 'px' }],
      timing
    )
    animations = [height, ...panels.flatMap((panel, index) => {
      const from = before[index]
      const to = after[index]
      if (!from.width || !from.height || !to.width || !to.height) return []
      return [panel.animate([
        { translate: (from.left - to.left) + 'px ' + (from.top - to.top) + 'px',
          scale: (from.width / to.width) + ' ' + (from.height / to.height), transformOrigin: '0 0' },
        { translate: '0px 0px', scale: '1 1', transformOrigin: '0 0' }
      ], timing)]
    })]
  }

  toggle.hidden = false
  toggle.addEventListener('click', () => setExpanded(!expanded))
  stage.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || !expanded) return
    event.preventDefault()
    setExpanded(false)
    toggle.focus({ preventScroll: true })
  })
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return
    for (const motion of animations) motion.cancel()
    animations = []
  })
})()
