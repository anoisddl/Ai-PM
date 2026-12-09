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

  window.addEventListener('hashchange', revealAnchor)
  revealAnchor()
})()
