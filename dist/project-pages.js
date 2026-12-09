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
    const wideLayout = matchMedia('(min-width: 64rem)')
    const list = document.createElement('ul')
    let mastheadHeight = 0
    let frame = 0
    let activeLink

    function addEntry(container, title, id) {
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = '#' + encodeURIComponent(id)
      link.textContent = title
      item.append(link)
      container.append(item)
      return { item, link }
    }

    const groups = [...article.querySelectorAll(':scope > .case-fold')].flatMap(fold => {
      const track = fold.querySelector(':scope > .case-track[id]')
      if (!track) return []
      const summary = fold.querySelector(':scope > summary')
      const { item, link } = addEntry(list, summary.textContent.trim(), track.id)
      const children = document.createElement('ul')
      children.className = 'project-section-children'
      children.hidden = !fold.open
      const chapters = [...track.querySelectorAll(':scope > .chapters > .case-fold, :scope > .case-page[id]')].flatMap(chapter => {
        const section = chapter.matches('.case-page') ? chapter : chapter.querySelector(':scope > .case-page[id]')
        const title = chapter.querySelector(':scope > :is(summary, h4)')
        if (!section || !title) return []
        const label = title.textContent.trim().replace(/^\d+\s*[.、·]\s*/u, '')
        return [{ chapter, link: addEntry(children, label, section.id).link }]
      })
      if (chapters.length) item.append(children)
      return [{ fold, summary, link, children, chapters }]
    })
    if (!groups.length) return

    rail.replaceChildren(list)
    rail.dataset.sectionRail = ''
    rail.addEventListener('click', event => {
      const link = event.target.closest('a')
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (link.hash === location.hash) revealAnchor()
    })

    function update() {
      frame = 0
      let next
      let lastVisibleOpenGroup
      const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      for (const { fold, summary, link, children, chapters } of groups) {
        children.hidden = !fold.open
        const bounds = fold.getBoundingClientRect()
        const readingLine = mastheadHeight + summary.offsetHeight + 18
        if (atPageEnd && fold.open && bounds.top > readingLine && bounds.top < window.innerHeight) {
          lastVisibleOpenGroup = link
        }
        if (bounds.top > readingLine) continue
        next = link
        if (!wideLayout.matches || !fold.open || bounds.bottom <= mastheadHeight) continue
        for (const entry of chapters) {
          if (entry.chapter.getBoundingClientRect().top > readingLine) break
          next = entry.link
        }
      }
      next = lastVisibleOpenGroup || next
      if (next === activeLink) return
      activeLink?.removeAttribute('aria-current')
      next?.setAttribute('aria-current', 'location')
      activeLink = next
      if (next && rail.scrollHeight > rail.clientHeight) {
        const viewport = rail.getBoundingClientRect()
        const bounds = next.getBoundingClientRect()
        if (bounds.top < viewport.top) rail.scrollTop += bounds.top - viewport.top
        if (bounds.bottom > viewport.bottom) rail.scrollTop += bounds.bottom - viewport.bottom
      }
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
    wideLayout.addEventListener('change', schedule)
    measure()
  }

  setupSectionRail()
  window.addEventListener('hashchange', revealAnchor)
  revealAnchor()
})()
