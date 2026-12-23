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
      const route = legacyRoutes[id]
      location.replace(route.includes('#') ? route : route + location.hash)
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
    const toggle = rail.querySelector('.rail-toggle')
    if (toggle) {
      toggle.hidden = false
      toggle.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
      })
    }
    const entries = [...rail.querySelectorAll('[data-rail-section]')]
      .filter(link => link.pathname === location.pathname)
      .map(link => ({
        link,
        section: document.getElementById(link.hash.slice(1)),
      }))
    if (!entries.length) return
    let mastheadHeight = 0
    let frame = 0
    let activeLink

    rail.addEventListener('click', event => {
      const link = event.target.closest('[data-rail-section]')
      if (link && toggle) toggle.setAttribute('aria-expanded', 'false')
      if (link?.hash === location.hash && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        revealAnchor()
      }
    })

    function update() {
      frame = 0
      const readingLine = mastheadHeight + 72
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

  // Pages that belong to neither view keep the one the reader came from.
  function keepView() {
    const tabs = document.querySelector('.site-tabs')
    if (!tabs) return
    try {
      const current = tabs.querySelector('[aria-current]')
      if (current) {
        const home = document.querySelector('[data-project-grid]')
        const requested = new URLSearchParams(location.search).get('view') === 'design' ? 'design' : 'product'
        sessionStorage.setItem('portfolio-view', home ? requested : current.dataset.viewChoice)
      } else if (sessionStorage.getItem('portfolio-view') === 'design') {
        for (const link of document.querySelectorAll('.brand, .masthead nav a, .footer a')) {
          const href = link.getAttribute('href')
          if (/^index\.html(#|$)/.test(href)) link.setAttribute('href', href.replace('index.html', 'index.html?view=design'))
        }
      }
    } catch { /* Storage may be unavailable. */ }
  }

  keepView()
  setupSectionRail()
  window.addEventListener('hashchange', revealAnchor)
  revealAnchor()
})()
