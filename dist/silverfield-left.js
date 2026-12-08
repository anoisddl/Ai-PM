(() => {
  if (!document.documentElement.classList.contains('left-arc')) return
  const ids = ['orae', 'amap', 'arivo', 'boardgame']
  const nodes = ids.map(id => document.getElementById(id))
  const about = document.getElementById('about')
  const stage = document.querySelector('.field-hero')
  const reader = stage.querySelector('[data-left-arc-reader]')
  const content = reader.querySelector('[data-left-arc-content]')
  let current = null
  const positions = new Map(nodes.map(node => [node, document.createComment(node.id + ' inline position')]))
  for (const [node, marker] of positions) node.before(marker)

  function restoreCurrent() {
    if (!current) return
    positions.get(current).after(current)
    current.hidden = ids.includes(current.id)
  }
  const intro = stage.querySelector('.field-intro')
  const headerTitle = document.querySelector('[data-left-arc-header-title]')
  const homeSlot = document.createComment('homepage title position')
  intro.before(homeSlot)
  const titleLayers = [intro.querySelector('.eyebrow'), intro.querySelector('#title')]
  let titleAnimations = []
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  let transition

  function moveTitle(toHeader) {
    for (const animation of titleAnimations) animation.cancel()
    titleAnimations = []
    const before = titleLayers.map(layer => layer.getBoundingClientRect())
    document.documentElement.classList.toggle('is-reading', toHeader)
    if (toHeader) headerTitle.append(intro)
    else homeSlot.after(intro)
    if (reduce.matches) return
    titleAnimations = titleLayers.flatMap((layer, index) => {
      const first = before[index]
      const last = layer.getBoundingClientRect()
      if (!first.width || !last.width) return []
      return [layer.animate([
        { transform: `translate(${first.left - last.left}px,${first.top - last.top}px) scale(${first.width / last.width})`, transformOrigin: '0 0' },
        { transform: 'none', transformOrigin: '0 0' },
      ], { duration: 580, easing: 'cubic-bezier(.25,.65,.27,1)' })]
    })
  }

  function show(node, anchor = node.id) {
    const changed = current !== node
    const opening = current === null
    if (changed) {
      restoreCurrent()
      current = node
      if (opening) moveTitle(true)
      reader.hidden = false
      content.append(node)
      node.hidden = false
      const index = ids.indexOf(node.id)
      if (index >= 0) stage.dispatchEvent(new CustomEvent('silverfield:center-project', { detail: index }))
      transition?.cancel()
      if (!reduce.matches) {
        transition = content.animate(
          [{ opacity: 0, transform: 'translateY(15px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 520, easing: 'cubic-bezier(.22,.7,.28,1)' }
        )
      }
    }
    if (changed || anchor !== node.id) {
      requestAnimationFrame(() => {
        if (current !== node) return
        const target = anchor === node.id ? stage : document.getElementById(anchor)
        if (!target) return
        const event = new CustomEvent('silverfield:story-anchor', { bubbles: true, cancelable: true })
        if (target.dispatchEvent(event)) {
          target.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'instant' : 'smooth' })
        }
      })
    }
  }

  function close() {
    if (!current) return
    restoreCurrent()
    current = null
    transition?.cancel()
    moveTitle(false)
    reader.hidden = true
    stage.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  function readHash() {
    let hash
    try { hash = decodeURIComponent(location.hash.slice(1)) } catch { return }
    if (!hash || hash === 'top' || hash === 'main') {
      close()
      return
    }
    const target = document.getElementById(hash)
    const node = target && nodes.find(item => item === target || item.contains(target))
    if (node) show(node, hash)
    else if (target && about.contains(target) && current) {
      close()
      target.scrollIntoView({ block: 'start' })
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    for (const id of ids) document.getElementById(id).hidden = true
    const showcase = document.getElementById('demos')
    showcase.append(document.getElementById('delivery'), document.getElementById('notes'))
    stage.addEventListener('silverfield:open-project', ({ detail }) => {
      const id = ids[detail]
      if (!id || current?.id === id) return
      if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
      show(document.getElementById(id))
    })
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest('a[href^="#"]')
      if (!link || link.target || link.hasAttribute('download')) return
      let anchor
      try { anchor = decodeURIComponent(link.hash.slice(1)) } catch { return }
      const target = document.getElementById(anchor)
      const node = target && nodes.find(item => item === target || item.contains(target))
      if (!node && target && about.contains(target) && current) close()
      if (!node) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      show(node, anchor)
    })
    window.addEventListener('hashchange', readHash)
    readHash()
  })
})()
