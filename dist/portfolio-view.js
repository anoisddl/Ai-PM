(() => {
  // The reader picks a product or a design reading of the same projects.
  // ?view=design makes either one shareable as a link.
  const orders = {
    product: ['orae', 'arivo', 'boardgame', 'amap'],
    design: ['amap', 'arivo', 'orae', 'boardgame'],
  }
  const stage = document.querySelector('.field-hero')
  const grid = document.querySelector('[data-project-grid]')
  const status = document.querySelector('[data-view-status]')
  const choices = [...document.querySelectorAll('[data-view-choice]')]
  const cards = new Map([...grid.children].map(card => [card.dataset.project, card]))
  const carousel = [...stage.querySelectorAll('[data-field-card]')].map(card => card.dataset.project)

  function apply(view) {
    for (const choice of choices) {
      if (choice.dataset.viewChoice === view) choice.setAttribute('aria-current', 'page')
      else choice.removeAttribute('aria-current')
    }
    for (const link of document.querySelectorAll('[data-view-link]')) {
      const project = link.closest('[data-project]').dataset.project
      link.setAttribute('href', view === 'design' ? `${project}-design.html` : `${project}.html`)
    }
    for (const copy of grid.querySelectorAll('[data-view-copy]')) copy.textContent = copy.dataset[view]
    for (const template of stage.querySelectorAll('.field-description')) template.innerHTML = template.dataset[view]
    for (const entry of grid.querySelectorAll('[data-entry]')) entry.classList.toggle('is-primary', entry.dataset.entry === view)

    orders[view].forEach((project, index) => {
      const card = cards.get(project)
      const lead = index === 0
      card.classList.toggle('is-selected', lead)
      card.querySelector('[data-project-select]').setAttribute('aria-pressed', String(lead))
      grid.append(card)
    })
    stage.dispatchEvent(new CustomEvent('silverfield:refresh'))
    stage.dispatchEvent(new CustomEvent('silverfield:center-project', { detail: carousel.indexOf(orders[view][0]) }))
  }

  for (const choice of choices) {
    choice.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const view = choice.dataset.viewChoice
      const url = new URL(location.href)
      if (view === 'design') url.searchParams.set('view', 'design')
      else url.searchParams.delete('view')
      history.replaceState(history.state, '', url)
      apply(view)
      try { sessionStorage.setItem('portfolio-view', view) } catch { /* Storage may be unavailable. */ }
      // Between the hero and the cards nothing visibly changes, so show the cards.
      const visible = [stage, grid].some(area => {
        const box = area.getBoundingClientRect()
        return box.bottom > window.innerHeight * .3 && box.top < window.innerHeight * .7
      })
      if (!visible) document.querySelector('#projects').scrollIntoView()
      status.textContent = view === 'design' ? '已切换到设计版' : '已切换到产品版'
    })
  }

  apply(new URLSearchParams(location.search).get('view') === 'design' ? 'design' : 'product')
})()
