const prototype = document.querySelector('[data-map-prototype]')

if (prototype) {
  const phone = prototype.querySelector('.amap-phone')
  const sheet = prototype.querySelector('.amap-sheet')
  const handle = prototype.querySelector('[data-map-handle]')
  const peekLabel = prototype.querySelector('[data-map-peek-label]')
  const mapMarkers = prototype.querySelector('[data-map-markers]')
  const foodMarkers = [...prototype.querySelectorAll('[data-map-marker]')]
  const sceneButtons = [...prototype.querySelectorAll('[data-map-scene]')]
  const themePanel = prototype.querySelector('[data-map-theme]')
  const diningFeed = [...prototype.querySelectorAll('[data-dining-feed]')]
  const nearbyPlaces = prototype.querySelector('[data-nearby-places]')
  const nearbyFilters = prototype.querySelector('[data-nearby-filters]')
  const detail = prototype.querySelector('[data-map-detail]')
  const detailClose = prototype.querySelector('[data-map-detail-close]')
  const detailName = prototype.querySelector('[data-map-place-name]')
  const detailType = prototype.querySelector('[data-map-place-type]')
  const detailDistance = prototype.querySelector('[data-map-place-distance]')
  const gallery = detail.querySelector('.amap-map-detail-gallery')
  const foodPhotos = [...gallery.children]
  const favorite = prototype.querySelector('[data-map-favorite]')
  const route = prototype.querySelector('[data-map-route]')
  const routeStatus = document.createElement('p')
  routeStatus.className = 'amap-map-route-status'
  routeStatus.setAttribute('role', 'status')
  route.parentElement.after(routeStatus)
  const status = prototype.querySelector('[data-map-status]')
  const tabs = [...prototype.querySelectorAll('[data-map-screen]')]
  const panels = [...prototype.querySelectorAll('[data-map-view]')]
  const targets = [...prototype.querySelectorAll('[data-map-target]')]
  const snapStops = [{ name: 'full', fraction: .115 }, { name: 'half', fraction: .517 }, { name: 'peek', fraction: .8466 }]
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let tab = phone.dataset.mapTab
  let height = phone.dataset.mapHeight
  let drag
  let suppressClick = false
  let detailOpen = false
  let selectedMarker = null
  let returnView
  let scene = 'dining'
  let nearbyType = '全部'
  let settleTimer
  const savedPlaces = new Set()
  const scenes = {
    dining: { title: '周末约会 · 西式简餐', name: 'Top Lounge 天空海岸', type: '西餐厅', distance: '19.5 km', cover: 'amap-story-equal-date.webp', photo: 'amap-map-detail-food-01.png', pin: ['59%', '25%'] },
    shopping: { title: '逛街寻宝 · 小众好物', name: 'Studio Doherty', type: '买手店', distance: '13.5 km', cover: 'amap-story-equal-boutique.webp', photo: 'amap-scene-shopping.webp', pin: ['53%', '24%'], note: '挑一个街区慢慢逛，留点时间给买手店和有趣的小店。' },
    escape: { title: '好友组队 · 密室探险', name: '情境密室', type: '密室逃脱', distance: '示例地点', cover: 'amap-scene-escape.webp', photo: 'amap-scene-escape-before.png', pin: ['57%', '38%'], note: '先确认人数和惊吓程度，再选适合全队的场次。' },
    arcade: { title: '周末放松 · 电玩挑战', name: '电玩乐园', type: '电玩', distance: '示例地点', cover: 'amap-scene-arcade.webp', photo: 'amap-scene-arcade-before.png', pin: ['62%', '55%'], note: '双人对战、街机挑战和抓娃娃，适合和朋友轻松玩一晚。' },
  }
  const sceneMarkers = Object.fromEntries(Object.entries(scenes).map(([key, item]) => {
    const marker = document.createElement('button')
    marker.type = 'button'
    marker.className = 'amap-map-marker amap-theme-marker'
    marker.dataset.placeName = item.name
    marker.dataset.placeType = item.type
    marker.dataset.placeDistance = item.distance
    marker.dataset.themeMarker = key
    marker.style.setProperty('--marker-x', item.pin[0])
    marker.style.setProperty('--marker-y', item.pin[1])
    marker.setAttribute('aria-label', item.name + '，主题示例点位')
    marker.hidden = true
    mapMarkers.append(marker)
    return [key, marker]
  }))
  const markers = [...foodMarkers, ...Object.values(sceneMarkers)]

  function updateMarkers() {
    for (const marker of foodMarkers) marker.hidden = tab === 'recommend'
      ? scene !== 'dining'
      : nearbyType !== '全部' && marker.dataset.placeType !== nearbyType
    for (const [key, marker] of Object.entries(sceneMarkers)) marker.hidden = tab !== 'recommend' || key !== scene
  }

  function setScene(key) {
    const item = scenes[key]
    if (!item) return
    if (detailOpen) closeDetail()
    scene = key
    for (const button of sceneButtons) button.setAttribute('aria-pressed', String(button.dataset.mapScene === key))
    const mapButton = phone.querySelector('.amap-map-scene-strip [aria-pressed="true"]')
    if (mapButton) mapButton.parentElement.scrollLeft = mapButton.offsetLeft - mapButton.parentElement.clientWidth / 2 + mapButton.clientWidth / 2
    for (const block of diningFeed) block.hidden = key !== 'dining'
    const title = document.createElement('h3')
    title.textContent = item.title
    const card = document.createElement('button')
    card.type = 'button'
    card.className = 'amap-theme-card'
    card.setAttribute('aria-label', '查看 ' + item.name + ' 的示例详情')
    const image = document.createElement('img')
    image.src = 'assets/' + item.cover
    image.alt = ''
    image.draggable = false
    card.append(image)
    if (key === 'escape' || key === 'arcade') {
      const label = document.createElement('span')
      label.textContent = item.name + ' · ' + item.type
      card.append(label)
    }
    card.addEventListener('click', () => openDetail(sceneMarkers[key], true, card))
    themePanel.replaceChildren(title, card)
    if (item.note) {
      const note = document.createElement('p')
      note.className = 'amap-theme-note'
      note.textContent = item.note
      themePanel.append(note)
    }
    updateMarkers()
    updateStatus()
  }

  function updateFavorite() {
    const saved = selectedMarker !== null && savedPlaces.has(selectedMarker)
    favorite.setAttribute('aria-pressed', String(saved))
    favorite.textContent = saved ? '★ 已收藏' : '☆ 收藏'
  }

  function commitSettledHeight(nextHeight) {
    window.clearTimeout(settleTimer)
    settleTimer = undefined
    phone.dataset.mapSettledHeight = nextHeight
    peekLabel.setAttribute('aria-hidden', String(nextHeight !== 'peek' || detailOpen))
    handle.setAttribute('aria-label', nextHeight === 'peek'
      ? '打开探索列表'
      : '拖动切换推荐列表、地图与列表、底部地图；方向键也可切换')
  }

  function settleHeight(nextHeight, changed) {
    const wasPending = Boolean(settleTimer) || phone.dataset.mapSettledHeight !== nextHeight
    window.clearTimeout(settleTimer)
    settleTimer = undefined
    if ((!changed && !wasPending) || reducedMotion.matches) {
      if (!drag) commitSettledHeight(nextHeight)
      return
    }
    delete phone.dataset.mapSettledHeight
    peekLabel.setAttribute('aria-hidden', 'true')
    settleTimer = window.setTimeout(() => {
      if (!drag && height === nextHeight) commitSettledHeight(nextHeight)
    }, 420)
  }

  function currentLabel() {
    if (detailOpen && selectedMarker) return selectedMarker.dataset.placeName + '商家详情'
    const mode = height === 'peek' ? '底部地图' : height === 'half' ? '地图与列表' : tab === 'recommend' ? '推荐列表' : '附近列表'
    return tab === 'recommend' ? mode + ' · ' + scenes[scene].title : mode
  }

  function updateStatus() {
    status.textContent = currentLabel()
  }

  function updateControls() {
    for (const button of targets) {
      const selected = detailOpen
        ? button.dataset.mapTarget === 'detail'
        : button.dataset.mapTarget === tab + '-' + height
      button.setAttribute('aria-pressed', String(selected))
    }
  }

  function clearDetail() {
    detailOpen = false
    phone.dataset.mapDetail = 'closed'
    detail.dataset.open = 'false'
    detail.inert = true
    detail.setAttribute('aria-hidden', 'true')
    for (const marker of markers) marker.setAttribute('aria-pressed', 'false')
  }

  function show(nextTab, nextHeight, positionChanged = false) {
    if (detailOpen) clearDetail()
    const heightChanged = nextHeight !== height
    const sheetPositionChanged = heightChanged || positionChanged
    tab = nextTab
    height = nextHeight
    phone.dataset.mapTab = tab
    phone.dataset.mapHeight = height
    phone.dataset.mapDetail = 'closed'
    for (const panel of panels) {
      panel.hidden = panel.dataset.mapView !== tab
    }
    for (const button of tabs) {
      const selected = button.dataset.mapScreen === tab
      button.setAttribute('aria-selected', String(selected))
      button.tabIndex = selected ? 0 : -1
    }
    mapMarkers.hidden = height === 'full'
    updateMarkers()
    phone.style.removeProperty('--amap-peek-progress')
    delete phone.dataset.mapPeekPreview
    peekLabel.setAttribute('aria-hidden', 'true')
    updateControls()
    updateStatus()
    settleHeight(height, sheetPositionChanged)
  }

  sheet.addEventListener('transitionend', event => {
    if (event.propertyName === 'inset-block-start' && !drag) {
      window.clearTimeout(settleTimer)
      commitSettledHeight(height)
    }
  })

  function nearestHeight(top) {
    return snapStops.reduce((best, stop) => {
      const distance = Math.abs(top - phone.clientHeight * stop.fraction)
      return distance < best.distance ? { name: stop.name, distance } : best
    }, { name: 'full', distance: Infinity }).name
  }

  function updatePeekProgress(top) {
    const halfTop = phone.clientHeight * snapStops[1].fraction
    const peekTop = phone.clientHeight * snapStops[2].fraction
    const progress = Math.max(0, Math.min(1, (top - halfTop) / (peekTop - halfTop)))
    phone.style.setProperty('--amap-peek-progress', progress.toFixed(3))
    if (progress > .001) phone.dataset.mapPeekPreview = ''
    else delete phone.dataset.mapPeekPreview
  }

  function clearPeekPreview() {
    phone.style.removeProperty('--amap-peek-progress')
    delete phone.dataset.mapPeekPreview
    peekLabel.setAttribute('aria-hidden', 'true')
  }

  function openDetail(marker, moveFocus = false, origin = marker) {
    if (!marker) return
    if (!detailOpen) returnView = { tab, height, origin }
    const item = scenes[marker.dataset.themeMarker]
    if (item && marker.dataset.themeMarker !== scene) setScene(marker.dataset.themeMarker)
    show(item ? 'recommend' : 'nearby', 'peek')
    selectedMarker = marker
    detailOpen = true
    phone.dataset.mapDetail = 'open'
    peekLabel.setAttribute('aria-hidden', 'true')
    detail.dataset.open = 'true'
    detail.inert = false
    detail.setAttribute('aria-hidden', 'false')
    routeStatus.textContent = ''
    detailName.textContent = marker.dataset.placeName
    detailType.textContent = marker.dataset.placeType + (item ? ' · 主题示例' : '')
    detailDistance.textContent = marker.dataset.placeDistance
    if (item) {
      const photo = document.createElement('img')
      photo.src = 'assets/' + item.photo
      photo.alt = item.name + '场景参考图'
      gallery.replaceChildren(photo)
    } else gallery.replaceChildren(...foodPhotos)
    detail.toggleAttribute('data-theme-detail', Boolean(item))
    updateFavorite()
    for (const item of markers) item.setAttribute('aria-pressed', String(item === marker))
    updateControls()
    updateStatus()
    if (moveFocus) detailClose.focus({ preventScroll: true })
  }

  function closeDetail(restoreFocus = false) {
    if (!detailOpen) return
    const previous = returnView
    clearDetail()
    selectedMarker = null
    returnView = null
    show(previous.tab, previous.height)
    if (restoreFocus && previous.origin?.isConnected) previous.origin.focus({ preventScroll: true })
  }

  for (const [index, button] of tabs.entries()) {
    button.addEventListener('click', () => show(button.dataset.mapScreen, height))
    button.addEventListener('keydown', event => {
      const next = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: tabs.length - 1 }[event.key]
      if (next === undefined) return
      event.preventDefault()
      tabs[next].click()
      tabs[next].focus()
    })
  }

  for (const button of targets) {
    button.addEventListener('click', () => {
      if (button.dataset.mapTarget === 'detail') {
        openDetail(tab === 'recommend' ? sceneMarkers[scene] : foodMarkers.find(marker => marker.dataset.placeName === '赛郡司'), true, button)
        return
      }
      const [nextTab, nextHeight] = button.dataset.mapTarget.split('-')
      show(nextTab, nextHeight)
    })
  }

  for (const marker of markers) {
    marker.addEventListener('click', event => openDetail(marker, event.detail === 0))
  }
  for (const button of sceneButtons) {
    button.addEventListener('click', () => {
      setScene(button.dataset.mapScene)
      if (button.closest('.amap-map-scene-strip') && tab !== 'recommend') show('recommend', height)
    })
  }
  for (const marker of foodMarkers) {
    const row = document.createElement('li')
    const button = document.createElement('button')
    button.type = 'button'
    const name = document.createElement('strong')
    const description = document.createElement('span')
    name.textContent = marker.dataset.placeName
    description.textContent = marker.dataset.placeType + ' · ' + marker.dataset.placeDistance + ' ›'
    button.append(name, description)
    button.addEventListener('click', () => openDetail(marker, true, button))
    row.append(button)
    row.dataset.placeType = marker.dataset.placeType
    nearbyPlaces.append(row)
  }
  for (const type of ['全部', ...new Set(foodMarkers.map(marker => marker.dataset.placeType))]) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = type
    button.setAttribute('aria-pressed', String(type === nearbyType))
    button.addEventListener('click', () => {
      nearbyType = type
      for (const filter of nearbyFilters.children) filter.setAttribute('aria-pressed', String(filter === button))
      for (const row of nearbyPlaces.children) row.hidden = type !== '全部' && row.dataset.placeType !== type
      updateMarkers()
      status.textContent = '附近 · ' + type
    })
    nearbyFilters.append(button)
  }
  detailClose.addEventListener('click', () => closeDetail(true))
  detail.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDetail(true)
  })
  favorite.addEventListener('click', () => {
    if (!selectedMarker) return
    const saved = savedPlaces.has(selectedMarker)
    if (saved) savedPlaces.delete(selectedMarker)
    else savedPlaces.add(selectedMarker)
    updateFavorite()
    status.textContent = saved ? '已取消收藏' : '已收藏 ' + selectedMarker.dataset.placeName
  })
  route.addEventListener('click', () => {
    routeStatus.textContent = '当前为路线入口演示，未连接实际导航。'
  })

  handle.addEventListener('keydown', event => {
    const current = snapStops.findIndex(stop => stop.name === height)
    let next = current
    if (event.key === 'ArrowUp') next = Math.max(0, current - 1)
    else if (event.key === 'ArrowDown') next = Math.min(snapStops.length - 1, current + 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = snapStops.length - 1
    else return
    event.preventDefault()
    show(tab, snapStops[next].name)
  })

  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    handle.setPointerCapture(event.pointerId)
    const top = sheet.getBoundingClientRect().top - phone.getBoundingClientRect().top
    drag = { id: event.pointerId, y: event.clientY, top }
    suppressClick = false
    phone.dataset.dragging = ''
    peekLabel.setAttribute('aria-hidden', 'true')
    sheet.classList.add('is-dragging')
    sheet.style.setProperty('--amap-sheet-position', top + 'px')
    updatePeekProgress(top)
  })

  handle.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return
    const delta = event.clientY - drag.y
    const minTop = phone.clientHeight * snapStops[0].fraction
    const maxTop = phone.clientHeight * snapStops[2].fraction
    const top = Math.max(minTop, Math.min(maxTop, drag.top + delta))
    sheet.style.setProperty('--amap-sheet-position', top + 'px')
    mapMarkers.hidden = top < phone.clientHeight * .28
    updatePeekProgress(top)
  })

  function release(event) {
    if (drag?.id !== event.pointerId) return
    const delta = event.clientY - drag.y
    const finalTop = Math.max(
      phone.clientHeight * snapStops[0].fraction,
      Math.min(phone.clientHeight * snapStops[2].fraction, drag.top + delta)
    )
    const nextHeight = nearestHeight(finalTop)
    drag = undefined
    delete phone.dataset.dragging
    sheet.classList.remove('is-dragging')
    sheet.style.removeProperty('--amap-sheet-position')
    clearPeekPreview()
    suppressClick = event.type !== 'pointerup' || Math.abs(delta) >= 6
    if (event.type === 'pointerup' && Math.abs(delta) >= 14) show(tab, nextHeight, true)
    else {
      mapMarkers.hidden = height === 'full'
      settleHeight(height, Math.abs(delta) > 1)
    }
  }

  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) handle.addEventListener(event, release)
  handle.addEventListener('click', event => {
    if (suppressClick && event.detail !== 0) {
      suppressClick = false
      return
    }
    const current = snapStops.findIndex(stop => stop.name === height)
    const next = current === snapStops.length - 1 ? 0 : current + 1
    show(tab, snapStops[next].name)
    suppressClick = false
  })

  phone.dataset.mapSettledHeight = height
  setScene(scene)
  show(tab, height)
}

for (const guide of document.querySelectorAll('[data-amap-merchant-guide]')) {
  const entry = guide.querySelector('[data-guide-open]')
  const stage = guide.querySelector('[data-guide-stage]')
  const preview = guide.querySelector('[data-guide-preview]')
  const detail = guide.querySelector('[data-guide-detail]')
  const enter = guide.querySelector('[data-guide-enter]')
  const returnButton = guide.querySelector('[data-guide-return]')
  const headerBack = guide.querySelector('[data-guide-header-back]')
  const headerTabs = guide.querySelector('[data-guide-header-tabs]')
  const tabs = [...headerTabs.querySelectorAll('[data-guide-tab]')]
  const scroll = guide.querySelector('[data-guide-scroll]')
  const status = guide.querySelector('[data-guide-status]')
  const parts = [...guide.querySelectorAll('[data-guide-part]')]
  const tiles = [...guide.querySelectorAll('[data-guide-card]')]
  const jumps = [...guide.querySelectorAll('[data-guide-jump]')]
  const thumbnails = guide.querySelector('[data-guide-thumbnails]')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let active = ''
  let pointer
  let touch
  let skipTap = false
  let opened = false
  let pullProgress
  let settling = false

  function highlight(key) {
    if (active === key) return
    active = key
    const previewKey = key || (guide.closest('.amap-merchant-compare') ? parts[0]?.dataset.guidePart : '')
    for (const tile of tiles) tile.hidden = tile.dataset.guideCard !== previewKey
    const selectedTab = { identity: 'offers', notes: 'menu' }[key] ?? key
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.guideTab === selectedTab))
    for (const button of jumps) {
      const selected = button.dataset.guideJump === key
      button.setAttribute('aria-pressed', String(selected))
      if (selected) {
        status.textContent = button.textContent
        const viewport = thumbnails.getBoundingClientRect()
        const thumb = button.getBoundingClientRect()
        if (thumb.left < viewport.left) thumbnails.scrollLeft += thumb.left - viewport.left
        else if (thumb.right > viewport.right) thumbnails.scrollLeft += thumb.right - viewport.right
      }
    }
  }

  function revealSheet() {
    if (detail.hidden) {
      detail.hidden = false
      scroll.scrollTop = 0
      updateHeader()
    }
  }

  function updateHeader() {
    const distance = Math.max(1, scroll.clientWidth * .2)
    const progress = Math.min(1, Math.max(0, scroll.scrollTop) / distance)
    const tabProgress = Math.min(1, Math.max(0, (scroll.scrollTop - scroll.clientWidth * .64) / (distance * .28)))
    stage.style.setProperty('--guide-header-progress', progress)
    detail.style.setProperty('--guide-header-travel', reducedMotion.matches ? '0px' : `${-distance * .32 * (1 - progress)}px`)
    detail.style.setProperty('--guide-tabs-progress', tabProgress)
    headerTabs.inert = tabProgress < .55
    headerBack.disabled = progress < .55
  }

  function setSheetOrigin() {
    const travel = Math.max(1, entry.offsetTop - stage.clientWidth * 169 / 860)
    stage.style.setProperty('--guide-sheet-origin', `${travel}px`)
    return travel
  }

  function settleSheet(nextOpen, focus = false) {
    if (settling) return
    const start = pullProgress ?? Number(opened)
    const end = Number(nextOpen)
    const changing = opened !== nextOpen
    pullProgress = undefined
    if (detail.hidden && !nextOpen) return

    revealSheet()
    setSheetOrigin()
    settling = true
    preview.inert = opened || nextOpen
    detail.inert = !opened || !nextOpen
    stage.style.setProperty('--guide-sheet-progress', end)
    if (changing && nextOpen) highlight(parts[0].dataset.guidePart)

    function finish() {
      opened = nextOpen
      detail.hidden = !opened
      detail.inert = !opened
      preview.inert = opened
      enter.disabled = opened
      returnButton.disabled = !opened
      settling = false
      if (opened) synchronize()
      else {
        highlight('')
        status.textContent = ''
      }
      if (focus) (opened ? scroll : entry).focus({ preventScroll: true })
    }

    if (reducedMotion.matches || start === end) {
      finish()
      return
    }
    const animation = stage.animate(
      [{ '--guide-sheet-progress': start }, { '--guide-sheet-progress': end }],
      { duration: changing ? 560 : 340, easing: 'cubic-bezier(.22,.72,.26,1)' }
    )
    animation.onfinish = finish
    animation.oncancel = finish
  }

  function closeGuide() {
    if (opened && pullProgress === undefined) settleSheet(false, true)
  }

  function synchronize() {
    frame = 0
    if (!detail.hidden) updateHeader()
    if (!opened || settling) return
    const { scrollTop, scrollHeight, clientHeight } = scroll
    const readingLine = scrollTop + clientHeight * .32
    const atEnd = scrollTop > 1 && scrollTop + clientHeight >= scrollHeight - 2
    const current = atEnd
      ? parts.at(-1)
      : parts.reduce((visible, part) => scrollTop > 1 && positionInGuide(part) <= readingLine ? part : visible, parts[0])
    highlight(current.dataset.guidePart)
  }

  function positionInGuide(part) {
    return part.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop
  }

  function enterDetail() {
    if (!opened && pullProgress === undefined) settleSheet(true, true)
  }

  entry.addEventListener('click', event => {
    if (!skipTap || event.detail === 0) enterDetail()
    skipTap = false
  })
  enter.addEventListener('click', enterDetail)
  returnButton.addEventListener('click', closeGuide)
  headerBack.addEventListener('click', closeGuide)
  scroll.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    closeGuide()
  })

  function drawPull(distance, opening) {
    const fraction = Math.min(1, distance / setSheetOrigin())
    pullProgress = opening ? fraction : 1 - fraction
    revealSheet()
    stage.style.setProperty('--guide-sheet-progress', pullProgress)
  }

  function releasePull(opening, completed) {
    if (pullProgress === undefined) return
    const moved = opening ? pullProgress : 1 - pullProgress
    const shouldSwitch = completed && moved >= .25
    settleSheet(shouldSwitch ? opening : opened, shouldSwitch)
  }

  stage.addEventListener('pointerdown', event => {
    if (settling || !event.isPrimary || event.button !== 0) return
    const opening = !opened && entry.contains(event.target)
    const browsing = opened && event.pointerType !== 'touch' && scroll.contains(event.target)
    if (!opening && !browsing) return
    skipTap = false
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, top: scroll.scrollTop, opening }
  })
  stage.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return
    const y = event.clientY - pointer.y
    if (!pointer.action) {
      if (Math.abs(y) < 7) return
      if (Math.abs(event.clientX - pointer.x) > Math.abs(y) || (pointer.opening && y > 0)) {
        pointer = undefined
        return
      }
      stage.setPointerCapture(event.pointerId)
      pointer.action = pointer.opening ? 'open' : pointer.top <= 1 && y > 0 ? 'close' : 'scroll'
      stage.dataset.dragging = ''
    }
    if (pointer.action === 'scroll') {
      scroll.scrollTop = pointer.top - y
    } else {
      drawPull(Math.max(0, pointer.opening ? -y : y), pointer.opening)
    }
  })
  function releasePointer(event) {
    if (pointer?.id !== event.pointerId) return
    const { opening, action } = pointer
    pointer = undefined
    delete stage.dataset.dragging
    if (opening) skipTap = action === 'open'
    releasePull(opening, event.type === 'pointerup')
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(event, releasePointer)
  stage.addEventListener('pointerleave', () => {
    if (pointer && !pointer.action) pointer = undefined
  })
  stage.addEventListener('dragstart', event => event.preventDefault())

  scroll.addEventListener('touchstart', event => {
    touch = !settling && opened && scroll.scrollTop <= 1 && event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY, delta: 0 }
      : undefined
  }, { passive: true })
  scroll.addEventListener('touchmove', event => {
    if (!touch) return
    const point = event.touches[0]
    if (event.touches.length !== 1 || !event.cancelable || scroll.scrollTop > 1) {
      touch = undefined
      releasePull(false, false)
      return
    }
    const delta = point.clientY - touch.y
    if (!touch.delta && (delta < 0 || Math.abs(point.clientX - touch.x) > delta)) {
      touch = undefined
      return
    }
    event.preventDefault()
    touch.delta = Math.max(delta, 0)
    drawPull(touch.delta, false)
  }, { passive: false })
  for (const type of ['touchend', 'touchcancel']) {
    scroll.addEventListener(type, event => {
      touch = undefined
      releasePull(false, event.type === 'touchend')
    }, { passive: true })
  }
  scroll.addEventListener('scroll', () => {
    if (!frame) frame = window.requestAnimationFrame(synchronize)
  }, { passive: true })
  function jumpTo(key) {
    if (settling || pullProgress !== undefined) return
    if (!opened) settleSheet(true)
    const part = parts.find(item => item.dataset.guidePart === key)
    const top = part === parts[0] ? 0 : Math.max(0, positionInGuide(part) - scroll.clientHeight * .32 + 2)
    highlight(key)
    scroll.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' })
  }
  for (const button of jumps) button.addEventListener('click', () => jumpTo(button.dataset.guideJump))
  for (const tab of tabs) tab.addEventListener('click', () => jumpTo(tab.dataset.guideTab))
  if (guide.id === 'amap-merchant-demo') {
    const openFromLink = () => {
      if (location.hash === '#amap-merchant-demo') settleSheet(true)
    }
    window.addEventListener('hashchange', openFromLink)
    openFromLink()
  }
}

for (const carousel of document.querySelectorAll('[data-amap-carousel]')) {
  const track = carousel.querySelector('[data-amap-track]')
  const slides = [...track.querySelectorAll('[data-amap-slide]')]
  const steps = [...carousel.querySelectorAll('[data-amap-step]')]
  const status = carousel.querySelector('[data-amap-carousel-status]')
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let active = 0
  let scrollTimer = 0
  let suppressClickUntil = 0
  let drag

  function displacement(slide) {
    const rect = slide.getBoundingClientRect()
    const viewport = track.getBoundingClientRect()
    return rect.left + rect.width / 2 - (viewport.left + viewport.width / 2)
  }

  function nearest() {
    return slides.reduce((best, slide, index) => (
      Math.abs(displacement(slide)) < Math.abs(displacement(slides[best])) ? index : best
    ), 0)
  }

  function select(index) {
    if (index !== active) {
      active = index
      slides.forEach((slide, i) => {
        const pressed = String(i === index)
        if (slide.getAttribute('aria-pressed') !== pressed) slide.setAttribute('aria-pressed', pressed)
      })
      for (const button of steps) {
        const next = index + Number(button.dataset.amapStep)
        const disabled = String(next < 0 || next >= slides.length)
        if (button.getAttribute('aria-disabled') !== disabled) button.setAttribute('aria-disabled', disabled)
      }
    }
    const label = slides[index].getAttribute('aria-label')
    const message = `${label}，第 ${index + 1} 张，共 ${slides.length} 张`
    if (status.textContent !== message) status.textContent = message
  }

  function go(index, behavior = motion.matches ? 'instant' : 'smooth') {
    const next = Math.max(0, Math.min(slides.length - 1, index))
    track.scrollTo({ left: track.scrollLeft + displacement(slides[next]), behavior })
    select(next)
  }

  function refresh() {
    window.clearTimeout(scrollTimer)
    scrollTimer = 0
    if (track.dataset.dragging) return
    select(nearest())
  }

  function scheduleRefresh() {
    window.clearTimeout(scrollTimer)
    scrollTimer = window.setTimeout(refresh, 140)
  }
  track.addEventListener('scroll', scheduleRefresh, { passive: true })
  track.addEventListener('scrollend', refresh, { passive: true })
  track.addEventListener('keydown', event => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()
    go(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : active + step)
  })
  for (const button of steps) {
    button.addEventListener('click', () => go(active + Number(button.dataset.amapStep)))
  }
  slides.forEach((slide, index) => {
    slide.addEventListener('click', event => {
      if (event.detail > 0 && performance.now() < suppressClickUntil) return
      go(index)
    })
  })

  track.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft, moved: false }
  })
  track.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return
    const delta = event.clientX - drag.x
    if (!drag.moved && Math.abs(delta) < 6) return
    if (!drag.moved) {
      drag.moved = true
      track.setPointerCapture(event.pointerId)
      track.dataset.dragging = ''
    }
    track.scrollLeft = drag.left - delta
  })
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return
    const moved = drag.moved
    drag = undefined
    if (!moved) return
    suppressClickUntil = performance.now() + 180
    const next = nearest()
    delete track.dataset.dragging
    go(next)
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) track.addEventListener(event, endDrag)
  track.addEventListener('pointerleave', () => {
    if (drag && !drag.moved) drag = undefined
  })
  select(0)
}
