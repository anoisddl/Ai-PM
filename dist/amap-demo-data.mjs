export const places = [
  { id: 'lanjoll', name: 'LANJOLL 潮粤', type: '潮汕菜', distance: 3.4, price: 96, tags: ['中餐', '聚餐'], pin: [35.6, 18.7], photo: 'amap-map-detail-food-04.png' },
  { id: '404error', name: '404error', type: '创意料理', distance: 2.1, price: 78, tags: ['简餐', '约会', '拍照'], pin: [14, 28.3], photo: 'amap-map-detail-food-03.png' },
  { id: 'saijunsi', name: '赛郡司', type: '西餐', distance: 2.9, price: 108, tags: ['西餐', '约会', '拍照'], pin: [36.8, 44.4], photo: 'amap-map-detail-food-01.png' },
  { id: 'qiaochunqin', name: '乔春勤', type: '烧烤', distance: 4.2, price: 75, tags: ['烧烤', '聚餐'], pin: [28.6, 61.8], photo: 'amap-map-detail-food-02.png' },
  { id: 'gege', name: 'Gege bule', type: '西餐', distance: 3.8, price: 168, tags: ['西餐', '约会', '拍照'], pin: [75.1, 41.8], photo: 'amap-map-detail-food-01.png' },
]

const foodTags = ['西餐', '中餐', '烧烤', '简餐', '火锅', '日料', '咖啡']
export const tags = [...foodTags, '约会', '聚餐', '拍照']
export const examples = ['3 公里以内，人均 120 元的西餐', '适合朋友聚餐，人均 100 元以内', '找一家约会拍照好看的店']

export function readQuery(query) {
  const budget = query.match(/(?:人均|预算)\s*[¥￥]?\s*(\d+(?:\.\d+)?)(?![\d.])(?!\s*(?:公里|km|米))/i)
    ?? query.match(/(\d+(?:\.\d+)?)\s*元\s*(?:以内|以下|之内|内|左右|封顶)/)
  const distance = query.match(/(?:不到|不超过|最多|半径)?\s*(\d+(?:\.\d+)?)\s*(公里|km|千米|米)(?:\s*(?:以内|以下|之内|内|左右))?/i)
  const aliases = {
    西餐: /西餐|牛排|西式/, 中餐: /中餐|潮汕|粤菜/, 烧烤: /烧烤|撸串/,
    简餐: /简餐|轻食/, 火锅: /火锅/, 日料: /日料|寿司/, 咖啡: /咖啡/,
    约会: /约会|二人|两个人/, 聚餐: /聚餐|聚会|朋友|多人/, 拍照: /拍照|出片|好看/,
  }
  return {
    budget: budget ? Number(budget[1]) : null,
    radius: distance ? Number(distance[1]) / (distance[2] === '米' ? 1000 : 1) : null,
    tags: tags.filter(tag => aliases[tag].test(query)),
    nearest: /最近|近一点|离我近|越近/.test(query),
  }
}

export function recommend(query, extracted, modelUsed = false) {
  const local = readQuery(query)
  const number = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
  const criteria = {
    budget: local.budget ?? number(extracted?.budget),
    radius: local.radius ?? number(extracted?.radius),
    tags: local.tags.length ? local.tags : tags.filter(tag => Array.isArray(extracted?.tags) && extracted.tags.includes(tag)),
    nearest: local.nearest || extracted?.nearest === true,
  }
  const { budget, radius, nearest } = criteria
  const cuisines = criteria.tags.filter(tag => foodTags.includes(tag))
  const matches = places.filter(place => (budget === null || place.price <= budget) &&
    (radius === null || place.distance <= radius) &&
    (!cuisines.length || cuisines.some(tag => place.tags.includes(tag))))
    .map(place => ({ ...place, fit: criteria.tags.filter(tag => place.tags.includes(tag)) }))
  const ranked = matches.filter(place => !criteria.tags.length || place.fit.length)
    .sort((a, b) => nearest ? a.distance - b.distance : b.fit.length - a.fit.length || a.distance - b.distance)
  return { criteria, modelUsed, results: ranked.slice(0, 3) }
}
