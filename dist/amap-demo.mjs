import { examples, places, recommend } from './amap-demo-data.mjs'

const find = id => document.getElementById(id)
const form = find('request')
const input = find('query')
const submit = find('submit')
const status = find('status')
const list = find('results-list')
const map = find('map')
const pins = find('pins')
const details = find('map-details')
const mapView = find('map-view')
const listView = find('list-view')
const endpoint = new URL('api/amap/recommend', location.href)
const modelAvailable = location.hostname.endsWith('.github.io') ? Promise.resolve(false) :
  fetch(endpoint, { signal: AbortSignal.timeout(2500) })
    .then(async response => response.ok && (await response.json()).available === true)
    .catch(() => false)
let shown = places
let selected = null

function make(tag, content, className) {
  const element = document.createElement(tag)
  if (content) element.textContent = content
  if (className) element.className = className
  return element
}

function card(place, showAction) {
  const element = make(showAction ? 'li' : 'article', '', 'place-card')
  const image = make('img')
  image.src = 'assets/' + place.photo
  image.alt = ''
  image.loading = 'lazy'
  const copy = make('div')
  const fit = place.fit?.length ? '匹配 ' + place.fit.join('、') : place.tags.join(' · ')
  copy.append(make('h3', place.name), make('p', `${place.type} · ${place.distance} 公里 · 人均 ¥${place.price}`), make('p', fit))
  if (showAction) {
    const button = make('button', '在地图上看', 'place-map')
    button.type = 'button'
    button.addEventListener('click', () => {
      select(place)
      switchView(true)
      pins.querySelector('[aria-pressed="true"]')?.focus()
    })
    copy.append(button)
  }
  element.append(image, copy)
  return element
}

function select(place) {
  selected = place
  for (const pin of pins.querySelectorAll('button')) {
    pin.setAttribute('aria-pressed', String(pin.dataset.place === place.id))
  }
  details.replaceChildren(card(place, false))
}

function switchView(showMap) {
  map.hidden = !showMap
  list.hidden = showMap
  mapView.setAttribute('aria-pressed', String(showMap))
  listView.setAttribute('aria-pressed', String(!showMap))
  if (showMap && !selected && shown.length) select(shown[0])
  if (showMap && selected) {
    const pin = pins.querySelector('[aria-pressed="true"]')
    const frame = pins.parentElement
    if (pin) frame.scrollTop = Math.max(0, pin.offsetTop - frame.clientHeight / 2)
  }
}

function render(results) {
  shown = results
  selected = null
  list.replaceChildren(...results.map(place => card(place, true)))
  for (const old of pins.querySelectorAll('button')) old.remove()
  details.replaceChildren()
  if (!results.length) {
    list.append(make('li', '当前样例里没有符合条件的店。可以换个菜系，或放宽预算和距离再试。', 'empty'))
  }
  for (const [index, place] of results.entries()) {
    const pin = make('button', String(index + 1), 'pin')
    pin.type = 'button'
    pin.dataset.place = place.id
    pin.style.left = place.pin[0] + '%'
    pin.style.top = place.pin[1] + '%'
    pin.setAttribute('aria-label', place.name)
    pin.setAttribute('aria-pressed', 'false')
    pin.addEventListener('click', () => select(place))
    pins.append(pin)
  }
  mapView.disabled = !results.length
  switchView(false)
}

for (const example of examples) {
  const button = make('button', example)
  button.type = 'button'
  button.addEventListener('click', () => { input.value = example; input.focus() })
  find('examples').append(button)
}
find('start').addEventListener('click', event => {
  form.hidden = false
  event.currentTarget.setAttribute('aria-expanded', 'true')
  input.focus()
})
mapView.addEventListener('click', () => switchView(true))
listView.addEventListener('click', () => switchView(false))
form.addEventListener('submit', async event => {
  event.preventDefault()
  const query = input.value.trim()
  if (!query || submit.disabled) return
  submit.disabled = true
  status.textContent = '正在匹配附近商家…'
  let result = null
  if (await modelAvailable) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(9000),
      })
      if (response.ok) result = await response.json()
    } catch {
      // Keep the public demo usable during model or network outages.
    }
  }
  result ??= recommend(query)
  const { budget, radius, tags } = result.criteria
  const conditions = [budget === null ? '' : `人均 ≤ ¥${budget}`, radius === null ? '' : `≤ ${radius} 公里`, ...tags].filter(Boolean)
  find('results-title').textContent = '找店结果'
  status.textContent = [result.modelUsed ? '模型解析' : '规则匹配', ...conditions, `${result.results.length} 家样例商家`].join(' · ')
  render(result.results)
  submit.disabled = false
})
render(places)
