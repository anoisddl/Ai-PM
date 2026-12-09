(() => {
  const legacyLinks = document.getElementById('project-legacy-links')
  const legacyRoutes = legacyLinks ? JSON.parse(legacyLinks.textContent) : null

  document.querySelector('.field-hero')?.addEventListener('silverfield:open-project', event => {
    const link = event.currentTarget.querySelectorAll('.field-card-back .field-case-link')[event.detail]
    if (link) location.assign(link.href)
  })

  function revealAnchor() {
    let id
    try {
      id = decodeURIComponent(location.hash.slice(1))
    } catch {
      return
    }
    if (!id) return

    if (legacyRoutes && Object.hasOwn(legacyRoutes, id)) {
      location.replace(legacyRoutes[id] + location.hash)
      return
    }

    const target = document.getElementById(id)
    if (!target) return
    let opened = false
    if (target instanceof HTMLDetailsElement && !target.open) {
      target.open = true
      opened = true
    }
    for (let parent = target.parentElement; parent; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement && !parent.open) {
        parent.open = true
        opened = true
      }
    }
    if (opened) target.scrollIntoView({ block: 'start' })
  }

  function setupSectionRail() {
    const rail = document.querySelector('.project-evidence-nav')
    if (!rail) return
    const article = document.querySelector('.project-page > article')
    const masthead = document.querySelector('.masthead')
    const entries = [...rail.querySelectorAll('[data-rail-section]')].map(link => ({
      link,
      section: document.getElementById(link.hash.slice(1)),
    }))
    let mastheadHeight = 0
    let frame = 0
    let activeLink

    rail.addEventListener('click', event => {
      const link = event.target.closest('[data-rail-section]')
      if (link?.hash === location.hash && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        revealAnchor()
      }
    })

    function update() {
      frame = 0
      const readingLine = mastheadHeight + (rail.hasAttribute('data-detailed') ? 72 : 24)
      const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      let next = entries[0].link
      for (const { link, section } of entries) {
        if (!section?.getClientRects().length) continue
        const top = section.getBoundingClientRect().top
        if (top <= readingLine || (atPageEnd && top < window.innerHeight)) next = link
      }
      if (next === activeLink) return
      activeLink?.removeAttribute('aria-current')
      next.setAttribute('aria-current', 'location')
      activeLink = next
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function measure() {
      mastheadHeight = masthead.offsetHeight
      document.documentElement.style.setProperty('--project-masthead-height', `${mastheadHeight}px`)
      schedule()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(masthead)
    observer.observe(article)
    article.addEventListener('toggle', schedule, true)
    window.addEventListener('scroll', schedule, { passive: true })
    measure()
  }

  setupSectionRail()
  window.addEventListener('hashchange', revealAnchor)
  revealAnchor()
})()
