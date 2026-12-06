(() => {
  const ids = ['ai-pm-solution', 'amap-ai-pm-solution', 'arivo-ai-pm-solution', 'boardgame-solution']
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const stories = []
  let frame = 0

  function make(tag, name, text) {
    const item = document.createElement(tag)
    if (name) item.className = name
    if (text) item.textContent = text
    return item
  }

  function groupsFor(section, title) {
    const nodes = [...section.children].filter(node => node !== title)
    const modules = section.querySelector(':scope > :is(.orae-solutions, .amap-design-modules)')
    if (modules) {
      const at = nodes.indexOf(modules)
      const groups = [...modules.children].map(node => [node])
      groups[0].unshift(...nodes.slice(0, at))
      groups.at(-1).push(...nodes.slice(at + 1))
      modules.remove()
      return groups
    }
    if (section.id === 'arivo-ai-pm-solution') {
      return [nodes.slice(0, 2), nodes.slice(2, 3), nodes.slice(3)].filter(group => group.length)
    }
    return nodes.map(node => [node])
  }

  const resize = new ResizeObserver(entries => {
    const changed = new Set(entries.map(({ target }) => target.closest('.solution-story')))
    for (const story of stories) {
      if (changed.has(story.track)) measure(story)
    }
    schedule()
  })

  for (const id of ids) {
    const section = document.getElementById(id)
    const title = section?.querySelector(':scope > h4')
    if (!title) continue
    const groups = groupsFor(section, title)
    if (!groups.length) continue
    const track = make('div', 'solution-story')
    const stage = make('div', 'solution-stage')
    stage.tabIndex = -1
    stage.setAttribute('aria-labelledby', title.id)
    const header = make('div', 'solution-stage-head')
    const count = make('span', 'solution-stage-count')
    const viewport = make('div', 'solution-steps')
    header.append(title, count)
    stage.append(header, viewport)
    track.append(stage)
    section.append(track)

    const story = { section, track, stage, count, viewport, panels: [], index: -1, length: 0 }
    for (const group of groups) {
      const panel = make('div', 'solution-step')
      const content = make('div', 'solution-step-content')
      content.append(...group)
      panel.append(content)
      panel.inert = true
      panel.setAttribute('aria-hidden', 'true')
      viewport.append(panel)
      story.panels.push({ panel, content, start: 0, span: 1, overflow: 0, offset: 0 })
      resize.observe(content)
    }
    stories.push(story)
    resize.observe(viewport)
    measure(story)
    show(story, 0, 0)
    viewport.addEventListener('focusin', event => {
      if (event.target instanceof HTMLElement) revealTarget(event.target, false)
    })
  }

  function measure(story) {
    const room = story.viewport.clientHeight
    if (!room) return
    const rest = Math.max(156, Math.min(420, innerHeight * .39))
    let length = 0
    for (const step of story.panels) {
      step.start = length
      step.overflow = Math.max(0, step.content.scrollHeight - room)
      step.span = step.overflow + rest
      length += step.span
    }
    story.length = length
    const height = (story.stage.offsetHeight + length) + 'px'
    if (story.track.style.minHeight !== height) story.track.style.minHeight = height
  }

  function distance(story) {
    const top = parseFloat(getComputedStyle(story.stage).top) || 0
    return top - story.track.getBoundingClientRect().top
  }

  function show(story, index, traveled) {
    if (story.index !== index) {
      const previous = story.panels[story.index]?.panel
      if (previous?.contains(document.activeElement)) story.stage.focus({ preventScroll: true })
      if (previous) {
        previous.classList.remove('is-active')
        previous.inert = true
        previous.setAttribute('aria-hidden', 'true')
      }
      const { panel } = story.panels[index]
      panel.classList.add('is-active')
      panel.inert = false
      panel.removeAttribute('aria-hidden')
      story.index = index
      story.count.textContent = (index + 1) + ' / ' + story.panels.length
    }
    const step = story.panels[index]
    const rest = step.span - step.overflow
    const offset = Math.round(Math.max(0, Math.min(step.overflow, traveled - step.start - rest * .35)))
    if (step.offset === offset) return
    step.offset = offset
    step.content.style.setProperty('--solution-offset', -offset + 'px')
  }

  function update() {
    frame = 0
    const positions = stories.filter(story => story.track.offsetHeight).map(story => {
      const traveled = distance(story)
      const next = story.panels.findIndex(step => traveled < step.start + step.span)
      return { story, traveled, index: next < 0 ? story.panels.length - 1 : next }
    })
    for (const { story, traveled, index } of positions) show(story, index, traveled)
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  function revealTarget(target, alwaysScroll) {
    for (const story of stories) {
      const index = story.panels.findIndex(step => step.panel.contains(target))
      if (index < 0 || !story.track.offsetHeight) continue
      measure(story)
      const step = story.panels[index]
      const bounds = target.getBoundingClientRect()
      const viewport = story.viewport.getBoundingClientRect()
      if (!alwaysScroll && story.index === index && bounds.top >= viewport.top && bounds.bottom <= viewport.bottom) return true
      const position = bounds.top - step.content.getBoundingClientRect().top
      const offset = Math.max(0, Math.min(step.overflow, position - 10))
      const next = step.start + (step.span - step.overflow) * .35 + offset
      window.scrollTo({
        top: window.scrollY - distance(story) + next,
        behavior: !alwaysScroll || reduce.matches ? 'instant' : 'smooth'
      })
      schedule()
      return true
    }
    return false
  }

  document.addEventListener('silverfield:story-anchor', event => {
    if (revealTarget(event.target, true)) event.preventDefault()
  })
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  document.addEventListener('click', schedule)
  schedule()
})()
