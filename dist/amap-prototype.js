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
  const nearbyPlaces = prototype.querySelector('[data-nearby-places]')
  const nearbyFilters = prototype.querySelector('[data-nearby-filters]')
  const nearbyStores = [
    { name: '肉本家 · 炭烤肉（滨江东和时代店）', type: '韩国料理', price: 113, score: '4.6', distance: '3.0km', location: '永旺梦乐城（杭州良渚新城店）1F · 驾车7分钟', tags: ['回头客美食', '还会再来'], quote: '炸鸡蜂蜜芥末味独特，外酥内嫩，令人回味。', crop: 'bbq', pin: ['63%', '34%'] },
    { name: '袁记云饺（未来之光店）', type: '小吃', price: 30, score: '4.3', distance: '1.2km', location: '龙湖杭州紫荆天街L1 · 驾车22分钟', tags: ['量也很足', '还会回购'], quote: '紫菜鲜肉云吞皮薄馅嫩，口感非常出色。', crop: 'dumplings', pin: ['41%', '37%'] },
    { name: '喜茶（杭州良渚永旺梦乐城店）', type: '饮品', price: 21, score: '4.6', distance: '3.3km', location: '杭州城北万象城L1 · 驾车23分钟', tags: ['清新可口', '品质不错'], quote: '芋泥糯糯茶口感丰富，甜而不腻。', crop: 'tea', pin: ['56%', '49%'] },
    { name: '达美乐比萨（良渚天荟店）', type: '小吃', price: 39, score: '4.6', distance: '3.5km', location: '西田城购物中心F1 · 驾车21分钟', tags: ['粒粒饱满诱人', '土豆培根必试'], quote: '给的料巨足！', crop: 'pizza', pin: ['25%', '49%'] },
    { name: '外婆家 · 外婆送到家（杭州良渚未来城）', type: '江浙菜', location: '西田城购物中心F2 · 驾车21分钟', tags: ['杭帮菜'], photo: 'amap-shops/grandma-storefront.webp', pin: ['70%', '56%'] },
  ]
  const nearbyShopDetails = {
    1: {
      label: '推荐菜',
      gallery: [['门店招牌', 'yuanji-storefront'], ['店内柜台', 'yuanji-counter'], ['鲜饺', 'yuanji-chili-dumplings']],
      offers: [['单人鲜饺套餐', 'yuanji-topped-dumplings'], ['云吞与鲜饺组合', 'yuanji-wontons'], ['红油云饺单点', 'yuanji-chili-dumplings'], ['鲜肉云吞单点', 'yuanji-wontons']],
      items: [['鲜肉云吞', 'yuanji-wontons'], ['红油云饺', 'yuanji-chili-dumplings'], ['鲜饺', 'yuanji-topped-dumplings']],
      noteTitle: '想简单吃一餐，可以试试鲜饺和云吞',
      noteBody: '云吞皮薄，有汤也方便搭配一份鲜饺。',
      notePhoto: 'yuanji-counter',
    },
    2: {
      label: '推荐饮品',
      gallery: [['外带包装与饮品', 'heytea-takeaway'], ['葡萄茶饮', 'heytea-grape-tea'], ['抹茶饮品', 'heytea-matcha']],
      offers: [['到店饮品券', 'heytea-grape-tea'], ['双杯饮品组合', 'heytea-takeaway'], ['葡萄茶饮单杯', 'heytea-grape-tea'], ['抹茶饮品单杯', 'heytea-matcha']],
      items: [['葡萄茶饮', 'heytea-grape-tea'], ['抹茶饮品', 'heytea-matcha']],
      noteTitle: '逛完商场，顺路喝一杯',
      noteBody: '想清爽一点可以选果茶，喜欢茶味浓一点可以试抹茶。',
      notePhoto: 'heytea-takeaway',
    },
    3: {
      label: '推荐菜',
      gallery: [['门店招牌', 'dominos-storefront'], ['比萨拼桌', 'dominos-pizza'], ['芝士比萨', 'dominos-cheese-pizza']],
      offers: [['单人比萨组合', 'dominos-pizza'], ['双人分享套餐', 'dominos-sharing-set'], ['芝士比萨单点', 'dominos-cheese-pizza'], ['烤香肠小食', 'dominos-sides']],
      items: [['招牌比萨', 'dominos-pizza'], ['芝士比萨', 'dominos-cheese-pizza'], ['烤香肠', 'dominos-sides']],
      noteTitle: '多人聚餐可以点不同口味一起分',
      noteBody: '可以选一款芝士口味，再搭一款配料丰富的比萨。',
      notePhoto: 'dominos-sharing-set',
    },
    4: {
      label: '推荐菜',
      gallery: [['门店招牌', 'grandma-storefront'], ['店内座位', 'grandma-interior'], ['家常菜一桌', 'grandma-sharing-set']],
      offers: [['单人杭帮菜组合', 'grandma-seasonal-dishes'], ['双人家常菜套餐', 'grandma-banquet'], ['清炒虾仁单点', 'grandma-shrimp'], ['家常鸡肉单点', 'grandma-chicken']],
      items: [['虾仁', 'grandma-shrimp'], ['家常鸡肉', 'grandma-chicken'], ['时令蔬菜', 'grandma-seasonal-dishes']],
      noteTitle: '逛完商场，想吃一顿家常菜',
      noteBody: '可以先选主菜和时蔬，再根据人数搭配主食。',
      notePhoto: 'grandma-sharing-set',
    },
  }
  const bbqShopDetails = {
    label: '推荐菜',
    offers: ['单人自助·节假日通用券', '双人自助·节假日通用券', '滋补营养·美味参鸡汤', '手打鸭屎香柠檬茶'],
    items: ['雪花上等牛小排', '安格斯牛肋条', '仁川海鲜葱饼', '夏日西瓜绵绵冰', '菌菇蔬菜拼盘', '鲜滑蛋羹'],
    offerPrices: [139, 275, 58, 9.9],
    originalPrices: [199, 350, 68, 16],
    itemPrices: [129, 139, 49, 29, 47, 22],
    galleryRegions: [[10, 9, 139, 99], [153, 9, 140, 99], [296, 9, 53, 99]],
    offerRegions: [[10, 325, 161, 91], [181, 325, 158, 91], [16, 481, 71, 73], [16, 568, 71, 73]],
    itemRegions: [[16, 715, 47, 49], [181, 715, 47, 49], [16, 777, 47, 49], [181, 777, 47, 49], [16, 838, 47, 49], [181, 838, 47, 49]],
    noteRegions: [[10, 942, 131, 174], [147, 942, 131, 174], [286, 942, 63, 174]],
    reviewCount: '4427',
    guide: '高德扫街榜 · 炭烤肉热门榜第 1 名',
    coupon: '神券 满300立减2元',
    hours: '09:00–22:00',
    travel: '驾车10分钟 · 公交40分钟',
  }

  const shopContent = {
    dining: {
      guide: '周末约会榜 · 西式简餐',
      coupon: '到店券 · 周末西餐体验',
      offerPrices: [89, 168, 48, 39],
      itemPrices: [79, 48, 62, 32, 45, 39],
      recommendationExtras: [
        ['西式三明治', '轻食推荐', 'amap-shops/dining-sandwich.webp'],
        ['番茄炖菜', '热菜推荐', 'amap-shops/dining-tomato-stew.webp'],
        ['双人分享拼盘', '聚餐推荐', 'amap-shops/dining-shared-table.webp'],
      ],
      reviewTags: ['适合约会', '菜品适合分享', '环境有氛围'],
      review: '周末想找一家可以慢慢聊天的西餐厅。主菜和意面可以分着吃，想拍照可以早点到。',
    },
    shopping: {
      guide: '逛街寻宝榜 · 小众好物',
      coupon: '到店券 · 试穿搭配体验',
      offerPrices: [0, 29, 0, 0],
      itemPrices: [0, 0, 0, 0, 0, 0],
      recommendationExtras: [['当季上装', '服饰陈列'], ['日常搭配', '试穿参考'], ['小众配饰', '配饰陈列']],
      reviewTags: ['陈列好逛', '款式小众', '适合试穿'],
      review: '可以先绕店看一圈，再挑几件上身比较。木色陈列里还能顺手看看配饰。',
    },
    escape: {
      guide: '好友组队榜 · 密室探险',
      coupon: '预约券 · 组队体验',
      offerPrices: [128, 99, 79, 89],
      itemPrices: [79, 89, 69, 89, 99, 109],
      recommendationExtras: [['新手解谜', '入门主题'], ['好友协作', '组队主题'], ['沉浸场景', '剧情主题'], ['机关挑战', '进阶主题']],
      reviewTags: ['适合组队', '机关有趣', '新手可选'],
      review: '第一次组队可以先确认人数和惊吓程度，再选偏机关解谜或偏剧情的主题。',
    },
    arcade: {
      guide: '好友开黑榜 · 周末桌游',
      coupon: '预约券 · 周末开桌',
      offerPrices: [49, 36, 28, 39],
      itemPrices: [28, 39, 36, 42, 32, 45],
      recommendationExtras: [['轻策略桌游', '进阶推荐'], ['欢乐破冰局', '聚会推荐'], ['主题推理局', '多人推荐']],
      reviewTags: ['适合聚会', '可双人玩', '入门友好'],
      review: '第一次来适合先玩轻松的派对局。两个人的话可以提前问问有哪些合作游戏。',
    },
    1: {
      guide: '附近小吃榜 · 现包鲜饺',
      coupon: '到店券 · 鲜饺组合',
      offerPrices: [23, 36, 16, 19],
      itemPrices: [18, 16, 19, 25, 16, 18],
      recommendationExtras: [['鲜饺云吞拼盘', '组合推荐'], ['红油拌饺', '拌食推荐'], ['清汤鲜肉云吞', '汤食推荐']],
      reviewTags: ['皮薄馅多', '分量足', '适合简餐'],
      review: '云吞皮薄，喜欢香辣口味可以搭一份红油云饺。一份汤食配一份鲜饺刚好。',
    },
    2: {
      guide: '附近饮品榜 · 逛街茶饮',
      coupon: '饮品券 · 单杯或双杯组合',
      offerPrices: [15, 32, 19, 22],
      itemPrices: [19, 22, 19, 22, 32, 15],
      recommendationExtras: [['葡萄冰茶', '清爽果茶'], ['浓抹茶饮', '浓茶口味'], ['双杯茶饮', '同行分享'], ['外带饮品', '逛街推荐']],
      reviewTags: ['果茶清爽', '可选茶味', '方便外带'],
      review: '逛完商场可以带一杯走。想喝清爽口味选葡萄茶，喜欢茶感浓一点可以试抹茶。',
    },
    3: {
      guide: '附近小吃榜 · 比萨聚餐',
      coupon: '到店券 · 比萨组合',
      offerPrices: [39, 79, 35, 19],
      itemPrices: [39, 35, 19, 56, 79, 58],
      recommendationExtras: [['双拼比萨', '拼口味推荐'], ['比萨分享拼盘', '聚餐推荐'], ['比萨配小食', '组合推荐']],
      reviewTags: ['配料丰富', '适合分享', '小食可搭配'],
      review: '两三个人可以把芝士口味和配料多的口味拼在一起，再配一份香肠小食。',
    },
    4: {
      guide: '附近餐厅榜 · 家常杭帮菜',
      coupon: '到店券 · 家常菜组合',
      offerPrices: [49, 108, 42, 39],
      itemPrices: [42, 39, 26, 89, 42, 26],
      recommendationExtras: [['家常菜拼桌', '聚餐推荐'], ['清炒虾仁', '清淡口味'], ['时蔬小炒', '下饭推荐']],
      reviewTags: ['家常口味', '适合聚餐', '荤素好搭'],
      review: '两个人可以先点一道家常鸡肉和一份时蔬，喜欢清淡一点再加一盘虾仁。',
    },
  }
  const detail = prototype.querySelector('[data-map-detail]')
  const detailClose = prototype.querySelector('[data-map-detail-close]')
  const detailName = prototype.querySelector('[data-map-place-name]')
  const detailType = prototype.querySelector('[data-map-place-type]')
  const detailDistance = prototype.querySelector('[data-map-place-distance]')
  const gallery = detail.querySelector('.amap-map-detail-gallery')
  const foodPhotos = [...gallery.children]
  const favorite = prototype.querySelector('[data-map-favorite]')
  const route = prototype.querySelector('[data-map-route]')
  const fullShop = document.createElement('button')
  fullShop.type = 'button'
  fullShop.className = 'amap-map-full-shop'
  fullShop.textContent = '店铺详情'
  fullShop.hidden = true
  route.before(fullShop)
  fullShop.addEventListener('click', () => {
    const key = selectedMarker?.dataset.themeMarker
    if (key) openShop(key, fullShop)
  })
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
    dining: { title: '周末约会 · 西式简餐', name: 'Top Lounge 天空海岸', type: '西餐厅', distance: '19.5 km', cover: 'amap-story-equal-date.webp', photo: 'amap-shops/dining-room.webp', pin: ['59%', '25%'] },
    shopping: { title: '逛街寻宝 · 小众好物', name: 'Studio Doherty', type: '买手店', distance: '13.5 km', cover: 'amap-story-equal-boutique.webp', photo: 'amap-scene-shopping.webp', pin: ['53%', '24%'], note: '挑一个街区慢慢逛，留点时间给买手店和有趣的小店。' },
    escape: { title: '好友组队 · 密室探险', name: '情境密室', type: '密室逃脱', distance: '示例地点', cover: 'amap-scene-escape.webp', photo: 'amap-scene-escape-before.png', pin: ['57%', '38%'], note: '先确认人数和惊吓程度，再选适合全队的场次。' },
    arcade: { title: '周末放松 · 桌游开黑', name: '酸黄瓜俱乐部', type: '桌游店', distance: '7.4 km', cover: 'amap-story-equal-boardgame.webp', photo: 'amap-scene-arcade-before.png', pin: ['62%', '55%'] },
  }
  const shopMenus = {
    dining: {
      label: '推荐菜',
      reason: '吃饭打卡必去，约会圣地！',
      offers: ['单人西餐套餐', '双人西餐套餐', '招牌意面加购', '西式三明治加购'],
      offerPhotos: ['amap-shops/dining-western-set.webp', 'amap-shops/dining-shared-table.webp', 'amap-shops/dining-pasta.webp', 'amap-shops/dining-sandwich.webp'],
      items: ['香煎牛排', '招牌意面', '香煎羊排'],
      photos: ['amap-shops/dining-steak.webp', 'amap-shops/dining-pasta.webp', 'amap-shops/dining-lamb-chop.webp'],
      galleryCrop: 'dining-storefront',
      galleryPhotos: [{ photo: 'amap-shops/dining-room.webp', alt: '西餐用餐环境参考' }, { photo: 'amap-shops/dining-western-set.webp', alt: '牛排与意面摆盘参考' }],
      photoCaption: '部分图片为西餐场景参考',
    },
    shopping: { label: '推荐好物', reason: '主理人穿搭审美超绝，都是不容易撞衫的精致孤品！', offers: ['到店试穿体验', '到店搭配体验', '精选配饰试戴', '当季陈列导览'], items: ['精选服饰', '当季配饰', '陈列好物'], crops: ['shopping-right', 'shopping-left', 'shopping-right'], galleryCrop: 'shopping-left' },
    escape: { label: '推荐主题', reason: '机关和剧情都很有代入感，适合好友组队。', offers: ['好友组队场次', '双人解谜场次', '机关主题体验', '剧情主题体验'], items: ['机关解谜', '剧情探索'], photos: ['amap-scene-escape.webp', 'amap-scene-escape-before.png'] },
    arcade: { label: '推荐桌游', reason: '店内实景搭建非常带感，周末和朋友开黑的首选去处。', offers: ['周末好友桌游场', '双人桌游场', '入门派对局体验', '阵营推理局体验'], items: ['入门派对局', '阵营推理局', '双人合作局'], crops: ['boardgame-left', 'boardgame-right', 'boardgame-left'], galleryCrop: 'boardgame-left' },
  }
  const notes = {
    dining: [
      { title: '感觉是目前吃过最好吃的西餐！', author: 'Carrieforu', views: 932, crop: 'dining-left', body: '点了牛排、意面和沙拉，几道菜一起上桌很适合分享。喜欢拍照的话，可以早点到，桌面布置和烛光都很好看。' },
      { title: '落地杭州第一顿，很适合约朋友来', author: '米其林未认证评委', views: 384, crop: 'dining-right', body: '适合两三个人各点一道分着吃。我们先点了披萨和意面，再加一份前菜，吃完可以沿街散步。' },
      { title: '周末聚餐，几道菜一起点', author: 'Demo 笔记', photo: 'amap-shops/dining-shared-table.webp', alt: '几道西餐摆在同一张餐桌上', photoCaption: '西餐场景参考图', body: '主菜、意面和前菜各点一份，三四个人分着吃更容易尝到不同口味。' },
      { title: '点一份香煎牛排，配烤蔬菜', author: 'Demo 笔记', photo: 'amap-shops/dining-steak.webp', alt: '切片牛排与烤蔬菜', photoCaption: '西餐菜品参考图', body: '想吃得简单一点，可以选牛排作主菜，再搭配清爽的蔬菜。' },
      { title: '约一顿慢慢吃的烛光晚餐', author: 'Demo 笔记', photo: 'amap-shops/dining-candlelight.webp', alt: '烛光下的晚餐餐桌', photoCaption: '西餐场景参考图', body: '想拍下餐桌和烛光，可以在菜刚上齐时拍一张，再把时间留给聊天。' },
      { title: '周末午餐，点一份西式三明治', author: 'Demo 笔记', photo: 'amap-shops/dining-sandwich.webp', alt: '西式三明治和煎蛋', photoCaption: '西餐菜品参考图', body: '不想点整套正餐时，可以选三明治配饮品，吃完接着逛。' },
    ],
    shopping: [
      { title: '逛完还想再来的小众买手店', author: '良渚散步手记', views: 286, crop: 'shopping-left', body: '店内用木色和浅色陈列，把衣服和配饰搭成完整的穿搭。想慢慢比较的话，可以先绕一圈再回到喜欢的区域。' },
      { title: '不赶路的周末，留给衣服和有趣的小店', author: '周末逛店指南', views: 174, crop: 'shopping-right', body: '可以把这家店排进半天闲逛路线。看完服装陈列后，再沿街看看附近的独立小店。' },
    ],
    escape: [
      { title: '第一次玩密室，怎么选主题？', author: '小满的组队日记', views: 426, photo: 'amap-scene-escape.webp', body: '先问清楚惊吓程度，再看人数和时长。第一次去可以选偏解谜的主题，避免队友因接受程度不同而扫兴。' },
      { title: '朋友组队前，记得确认这三件事', author: '周末活动手记', views: 263, photo: 'amap-scene-escape-before.png', body: '确认人数、时段和能否临场加人。喜欢剧情的和喜欢机关的队友，可以提前一起选主题。' },
    ],
    arcade: [
      { title: '三五好友，周末一起开桌', author: '桌游搭子日记', views: 318, crop: 'boardgame-left', body: '第一次来可以从轻松的派对桌游开始。熟悉玩法后，再换成需要推理和配合的阵营游戏。' },
      { title: '下雨天，留两个小时给桌游', author: '城市娱乐手记', views: 197, crop: 'boardgame-right', body: '如果只有两个人，提前问店员有哪些双人游戏，再按时长挑一款。' },
    ],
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
  const nearbyMarkers = nearbyStores.map((store, index) => {
    const marker = makeElement('button', 'amap-map-marker amap-theme-marker')
    marker.type = 'button'
    marker.dataset.nearbyStore = index
    marker.dataset.placeName = store.name
    marker.dataset.placeType = store.type
    marker.style.setProperty('--marker-x', store.pin[0])
    marker.style.setProperty('--marker-y', store.pin[1])
    marker.setAttribute('aria-label', store.name + '，附近示例点位')
    marker.hidden = true
    mapMarkers.append(marker)
    return marker
  })
  const markers = [...foodMarkers, ...Object.values(sceneMarkers), ...nearbyMarkers]
  const reader = makeElement('section', 'amap-scene-reader')
  reader.hidden = true
  reader.setAttribute('role', 'dialog')
  reader.setAttribute('aria-modal', 'true')
  reader.setAttribute('aria-labelledby', 'amap-reader-title')
  phone.append(reader)
  const readerPages = []

  function makeElement(tag, className = '', text = '') {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (text) element.textContent = text
    return element
  }

  function notePhoto(note) {
    const photo = makeElement('div', 'amap-browse-note-photo')
    if (note.crop) {
      photo.dataset.noteCrop = note.crop
      photo.setAttribute('role', 'img')
      photo.setAttribute('aria-label', note.title + '配图')
    } else {
      const image = makeElement('img')
      image.src = 'assets/' + note.photo
      image.alt = note.alt || ''
      image.loading = 'lazy'
      photo.append(image)
    }
    return photo
  }

  function noteMeta(note) {
    const meta = makeElement('span', 'amap-browse-note-meta')
    const author = makeElement('span', 'amap-browse-note-author')
    const avatar = makeElement('span', 'amap-browse-note-avatar', note.author[0])
    avatar.setAttribute('aria-hidden', 'true')
    author.append(avatar, makeElement('span', '', note.author))
    meta.append(author, makeElement('span', 'amap-browse-note-views', note.views == null ? '' : note.views + ' 次浏览'))
    return meta
  }

  function openReader(label, title, content, origin, footer = null) {
    const header = makeElement('header', 'amap-scene-reader-header')
    const back = makeElement('button', '', '‹ 返回')
    back.type = 'button'
    back.addEventListener('click', goBackReader)
    header.append(back, makeElement('span', '', label))
    if (footer) header.classList.add('amap-reference-shop-header')
    const body = makeElement('div', 'amap-scene-reader-body')
    const heading = makeElement('h2', '', title)
    heading.id = 'amap-reader-title'
    if (footer) content.querySelector('.amap-shop-identity').prepend(heading)
    body.append(...(footer ? [content] : [heading, content]))
    if (footer) body.classList.add('amap-scene-reader-body--shop')
    const previous = readerPages.at(-1)
    if (previous) previous.scrollTop = previous.body.scrollTop
    readerPages.push({ header, body, origin, footer })
    reader.hidden = false
    for (const child of phone.children) if (child !== reader) child.inert = true
    renderReaderPage(readerPages.at(-1))
    back.focus({ preventScroll: true })
  }

  function renderReaderPage({ header, body, footer }) {
    reader.toggleAttribute('data-shop-reader', Boolean(footer))
    reader.replaceChildren(header, body, ...(footer ? [footer] : []))
  }

  function closeReader(restoreFocus = true) {
    const origin = readerPages[0]?.origin
    readerPages.length = 0
    reader.hidden = true
    reader.replaceChildren()
    for (const child of phone.children) {
      if (child !== reader) child.inert = child === detail && !detailOpen
    }
    if (restoreFocus && origin?.isConnected) origin.focus({ preventScroll: true })
  }

  function goBackReader() {
    if (readerPages.length <= 1) {
      closeReader()
      return
    }
    const { origin } = readerPages.pop()
    const previous = readerPages.at(-1)
    renderReaderPage(previous)
    previous.body.scrollTop = previous.scrollTop ?? 0
    origin.focus({ preventScroll: true })
  }

  reader.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault()
      goBackReader()
      return
    }
    if (event.key !== 'Tab') return
    const focusable = [...reader.querySelectorAll('button, a[href], summary')]
    const edge = event.shiftKey ? focusable[0] : focusable.at(-1)
    if (document.activeElement === edge) {
      event.preventDefault()
      const next = event.shiftKey ? focusable.at(-1) : focusable[0]
      next.focus()
    }
  })

  function openShopNote(name, shopKey, note, origin, openDetailPage) {
    const content = document.createDocumentFragment()
    const shop = makeElement('a', 'amap-note-shop')
    shop.href = '#amap-shop-detail'
    shop.append(makeElement('strong', '', name), makeElement('span', '', '查看店铺详情 ›'))
    shop.addEventListener('click', event => {
      event.preventDefault()
      const previousShop = readerPages.at(-2)?.body.querySelector('[data-shop-key]')
      if (previousShop?.dataset.shopKey === String(shopKey)) goBackReader()
      else openDetailPage(shop)
    })
    content.append(noteMeta(note), shopPhoto(note))
    if (note.photoCaption) content.append(makeElement('p', 'amap-shop-section-meta', note.photoCaption))
    content.append(makeElement('p', '', note.body), shop)
    openReader('笔记详情', note.title, content, origin)
  }

  function openNote(key, note, origin) {
    openShopNote(scenes[key].name, key, note, origin, button => openShop(key, button))
  }

  function shopPhoto(item, placeholder = '菜品或商品照片') {
    if (item.region) {
      const [x, y, width, height] = item.region
      const photo = makeElement('div', 'amap-browse-note-photo amap-bbq-photo')
      photo.style.backgroundSize = `${350 / width * 100}% ${1496 / height * 100}%`
      photo.style.backgroundPosition = `${x / (350 - width) * 100}% ${y / (1496 - height) * 100}%`
      if (item.alt || item.title) {
        photo.setAttribute('role', 'img')
        photo.setAttribute('aria-label', item.alt || item.title)
      }
      return photo
    }
    if (item.photo || item.crop) return notePhoto(item)
    return makeElement('div', 'amap-shop-photo-placeholder', placeholder)
  }

  function completeShopExample(key, items, notes) {
    const { recommendationExtras, ...example } = shopContent[key]
    const details = items.concat(recommendationExtras.map(([title, description, photo], index) => ({
      ...(photo ? { photo } : items[index % items.length]), title, description,
    })))
    const extraNotes = details.slice(items.length, items.length + Math.max(0, 3 - notes.length)).map(item => ({
      ...item,
      title: item.title + '体验参考',
      author: 'Demo 笔记',
      body: item.description + '。' + example.review,
    }))
    return { ...example, items: details, notes: notes.concat(extraNotes).slice(0, 3), sample: true }
  }

  function appendShopSections(content, data) {
    const tabs = makeElement('div', 'amap-shop-tabs')
    tabs.setAttribute('role', 'group')
    tabs.setAttribute('aria-label', '店铺详情栏目')
    const parts = []
    function makePart(title) {
      const section = makeElement('section', 'amap-shop-panel')
      section.append(makeElement('h3', '', title))
      return section
    }

    const offers = makePart('到店套餐')
    const badge = makeElement('p', 'amap-shop-coupon', data.coupon)
    offers.prepend(badge)
    const offerGrid = makeElement('div', 'amap-shop-item-grid')
    for (const [index, offer] of data.offers.entries()) {
      const card = makeElement('article', 'amap-shop-item amap-shop-deal')
      if (index >= 2) card.classList.add('amap-shop-deal--compact')
      const info = makeElement('div', 'amap-shop-deal-info')
      info.append(makeElement('strong', '', offer))
      if (index >= 2) info.append(makeElement('span', 'amap-shop-card-meta', '到店核销 · 适用说明'))
      const purchase = makeElement('div', 'amap-shop-deal-purchase')
      const price = makeElement('div', 'amap-shop-price-line')
      price.append(makeElement('span', 'amap-shop-price', '¥' + data.offerPrices[index]))
      if (data.originalPrices) price.append(makeElement('del', 'amap-shop-original-price', '¥' + data.originalPrices[index]))
      purchase.append(price)
      const rules = document.createElement('details')
      rules.className = 'amap-shop-offer-rules'
      rules.append(makeElement('summary', '', '抢购'), makeElement('p', '', '套餐与价格为作品集演示，实际内容以店铺为准。'))
      purchase.append(rules)
      info.append(purchase)
      card.append(shopPhoto(data.offerPhotos?.[index] || data.items[index % data.items.length] || {}, '套餐照片'), info)
      offerGrid.append(card)
    }
    offers.append(offerGrid)

    const recommendations = makePart(data.label)
    recommendations.append(makeElement('p', 'amap-shop-section-meta', data.sample ? '推荐示例' : '网友推荐（143）'))
    const itemGrid = makeElement('div', 'amap-shop-item-grid')
    for (const [index, item] of data.items.entries()) {
      const card = makeElement('article', 'amap-shop-item amap-shop-recommendation')
      const info = makeElement('div', 'amap-shop-recommendation-info')
      info.append(makeElement('strong', '', item.title))
      info.append(makeElement('span', 'amap-shop-card-meta', item.description || (data.sample ? '到店推荐' : '网友喜欢')))
      const price = data.itemPrices[index]
      info.append(makeElement('b', 'amap-shop-item-price', price === 0 ? '到店体验' : '¥' + price))
      card.append(shopPhoto(item), info)
      itemGrid.append(card)
    }
    recommendations.append(itemGrid)

    const feed = makePart('笔记')
    feed.append(makeElement('p', 'amap-shop-section-meta', data.name + ' · 探店内容'))
    const noteGrid = makeElement('div', 'amap-shop-review-list')
    for (const note of data.notes) {
      const card = makeElement(data.onNote ? 'button' : 'article', 'amap-shop-review')
      card.append(shopPhoto(note, '探店实拍'), makeElement('strong', '', note.title))
      if (data.onNote) {
        card.type = 'button'
        card.addEventListener('click', () => data.onNote(note, card))
      }
      if (note.author) card.append(noteMeta(note))
      else card.append(makeElement('p', '', note.body))
      noteGrid.append(card)
    }
    feed.append(noteGrid)

    const reviewTitle = data.reviewCount ? `评价（${data.reviewCount}）` : '评价'
    const reviews = makePart(reviewTitle)
    const review = makeElement('article', 'amap-shop-offer')
    review.append(makeElement('p', 'amap-shop-review-guide', '🏆 ' + data.guide))
    const rating = makeElement('div', 'amap-shop-review-score')
    for (const [value, label] of [[data.score || '—', '综合评价'], [data.localScore || '—', '本地人推荐']]) {
      const metric = makeElement('div', 'amap-shop-review-metric')
      metric.append(makeElement('strong', '', value), makeElement('span', '', label))
      rating.append(metric)
    }
    review.append(rating)
    const tags = makeElement('span', 'amap-nearby-tags')
    for (const tag of data.reviewTags) tags.append(makeElement('span', '', tag))
    review.append(tags)
    const comment = makeElement('div', 'amap-shop-comment')
    const attribution = makeElement('div', 'amap-shop-comment-meta')
    attribution.append(makeElement('span', 'amap-browse-note-avatar', data.sample ? '示' : '大'), makeElement('strong', '', data.sample ? '体验示例' : '大道至简'))
    comment.append(attribution, makeElement('p', '', data.review))
    const reviewGallery = makeElement('div', 'amap-shop-comment-photos')
    for (const photo of data.gallery) reviewGallery.append(shopPhoto(photo))
    comment.append(reviewGallery)
    reviews.append(review, comment)

    for (const [label, section] of [['优惠', offers], [data.label, recommendations], [reviewTitle, reviews]]) {
      const button = makeElement('button', '', label)
      button.type = 'button'
      parts.push({ button, section })
      tabs.append(button)
    }
    content.append(tabs, offers, recommendations, feed, reviews)
    return body => {
      const setActive = active => {
        for (const part of parts) part.button.setAttribute('aria-pressed', String(part === active))
      }
      setActive(parts[0])
      for (const part of parts) part.button.addEventListener('click', () => {
        setActive(part)
        const top = body.scrollTop + part.section.getBoundingClientRect().top - body.getBoundingClientRect().top - tabs.offsetHeight
        body.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' })
      })
      body.addEventListener('scroll', () => {
        const line = body.getBoundingClientRect().top + tabs.offsetHeight + 12
        const atEnd = body.scrollTop > 0 && body.scrollTop + body.clientHeight >= body.scrollHeight - 2
        setActive(atEnd ? parts.at(-1) : parts.reduce((active, part) => part.section.getBoundingClientRect().top <= line ? part : active, parts[0]))
      }, { passive: true })
    }
  }

  function openStructuredShop(name, origin, { gallery, identity, footer, shopKey, ...sections }) {
    const content = makeElement('div', 'amap-shop-detail')
    content.id = 'amap-shop-detail'
    content.dataset.shopKey = shopKey
    const strip = makeElement('div', 'amap-shop-photo-strip')
    strip.setAttribute('role', 'group')
    strip.setAttribute('aria-label', '店铺图集')
    for (const photo of gallery) strip.append(shopPhoto(photo))
    content.append(strip, identity)
    const connectSections = appendShopSections(content, { ...sections, name, gallery })
    openReader('搜索品类/菜品/地点', name, content, origin, footer)
    const { body } = readerPages.at(-1)
    connectSections(body)
    let swipeStart
    body.addEventListener('touchstart', event => {
      swipeStart = body.scrollTop <= 1 && event.touches.length === 1 ? event.touches[0] : null
    }, { passive: true })
    body.addEventListener('touchend', event => {
      const end = event.changedTouches[0]
      if (swipeStart && body.scrollTop <= 1 && end && end.clientY - swipeStart.clientY > 70 && Math.abs(end.clientX - swipeStart.clientX) < 45) goBackReader()
      swipeStart = null
    }, { passive: true })
  }

  function makeShopFooter(marker, onMap) {
    const footer = makeElement('div', 'amap-shop-footer')
    const save = makeElement('button', 'amap-shop-save')
    const map = makeElement('button', 'amap-shop-map-link', '在地图上看')
    save.type = map.type = 'button'
    function refreshSave() {
      const saved = savedPlaces.has(marker)
      save.textContent = saved ? '★ 已收藏' : '☆ 收藏'
      save.setAttribute('aria-pressed', String(saved))
    }
    refreshSave()
    save.addEventListener('click', () => {
      if (!savedPlaces.delete(marker)) savedPlaces.add(marker)
      refreshSave()
    })
    map.addEventListener('click', onMap)
    footer.append(save, map)
    return footer
  }

  function openShop(key, origin) {
    const item = scenes[key]
    const menu = shopMenus[key]
    const identity = makeElement('div', 'amap-shop-identity')
    appendShopIdentity(identity, { ...item, quote: menu.reason }, { ...shopContent[key], sample: true })
    if (menu.photoCaption) identity.append(makeElement('p', 'amap-shop-identity-foot', menu.photoCaption))
    const items = menu.items.map((title, index) => ({ title, photo: menu.photos?.[index], crop: menu.crops?.[index] }))
    const gallery = [
      { photo: item.photo, crop: menu.galleryCrop, title: item.name, alt: item.name + '参考图' },
      ...(menu.galleryPhotos || items.slice(0, 2)),
    ]
    const marker = sceneMarkers[key]
    const footer = makeShopFooter(marker, () => {
      const firstOrigin = readerPages[0]?.origin
      closeReader(false)
      openDetail(marker, true, firstOrigin)
    })
    openStructuredShop(item.name, origin, {
      ...completeShopExample(key, items, notes[key]),
      gallery, identity, footer,
      shopKey: key,
      label: menu.label,
      offers: menu.offers,
      offerPhotos: menu.offerPhotos?.map(photo => ({ photo })),
      onNote: (note, button) => openNote(key, note, button),
    })
  }

  function rankPhoto(item) {
    const photo = makeElement('div', 'amap-rank-photo')
    if (item.cover.startsWith('amap-story-equal-')) photo.classList.add('amap-rank-photo--crop')
    const image = makeElement('img')
    image.src = 'assets/' + item.cover
    image.alt = ''
    image.draggable = false
    photo.append(image)
    return photo
  }

  function nearbyPhoto(store) {
    const photo = makeElement('span', 'amap-nearby-photo')
    if (store.crop) photo.dataset.nearbyCrop = store.crop
    else if (store.photo) {
      const image = makeElement('img')
      image.src = 'assets/' + store.photo
      image.alt = store.photoAlt || ''
      image.loading = 'lazy'
      photo.append(image)
    } else photo.textContent = '外婆家'
    return photo
  }

  function nearbyRating(store) {
    const rating = makeElement('span', 'amap-nearby-rating')
    rating.append(makeElement('strong', '', store.score), makeElement('span', '', store.score === '4.3' ? '很好' : '超棒'))
    return rating
  }

  function openNearbyShop(index, origin) {
    const store = nearbyStores[index]
    if (!store) return
    const marker = nearbyMarkers[index]
    const identity = makeElement('div', 'amap-shop-identity')
    const footer = makeShopFooter(marker, () => {
      closeReader(false)
      show('nearby', 'peek')
      marker.focus({ preventScroll: true })
    })
    const onNote = (note, button) => openShopNote(store.name, index, note, button, link => openNearbyShop(index, link))
    if (index === 0) {
      const data = bbqShopDetails
      const noteCopy = [
        ['每次去这家店的动力', '米其林未认证评委', 384, '和朋友一起吃，几道菜分着点。'],
        ['感觉是目前吃过最好吃的西餐！', 'Carrieforu', 932, '适合约朋友一起点几样菜，慢慢吃。'],
        ['吃了好几次，还想再去', '大道至简', null, '想吃烤肉的时候，会再约朋友来。'],
      ]
      appendShopIdentity(identity, store, data)
      openStructuredShop(store.name, origin, {
        ...data, identity, footer, onNote,
        shopKey: index,
        gallery: data.galleryRegions.map((region, i) => ({ region, alt: ['门店招牌', '店内菜品', '甜品'][i] })),
        offerPhotos: data.offerRegions.map(region => ({ region })),
        items: data.items.map((title, i) => ({ title, region: data.itemRegions[i] })),
        notes: noteCopy.map(([title, author, views, body], i) => ({ title, author, views, body, region: data.noteRegions[i] })),
        score: store.score,
        localScore: '4.5',
        reviewTags: ['本地人首选', '导航直达', '环境优美', '口味地道', '服务优质', '免费停车'],
        review: '在永旺梦乐城的四楼，停车很方便，而且三小时内免费。',
      })
      return
    }

    const data = nearbyShopDetails[index]
    const asset = name => `amap-shops/${name}.webp`
    const items = data.items.map(([title, name]) => ({ title, photo: asset(name) }))
    const notes = [{ title: data.noteTitle, body: data.noteBody, photo: asset(data.notePhoto), author: 'Demo 笔记' }]
    appendShopIdentity(identity, store, { ...shopContent[index], sample: true, brandReference: true })
    openStructuredShop(store.name, origin, {
      ...completeShopExample(index, items, notes),
      gallery: data.gallery.map(([alt, name]) => ({ alt, photo: asset(name) })),
      identity, footer, onNote,
      shopKey: index,
      label: data.label,
      offers: data.offers.map(([title]) => title),
      offerPhotos: data.offers.map(([, name]) => ({ photo: asset(name) })),
      score: store.score,
    })
  }

  function appendShopIdentity(identity, store, data) {
    const meta = makeElement('div', 'amap-shop-identity-meta')
    if (store.score) meta.append(nearbyRating(store))
    if (data.hours) meta.append(makeElement('span', 'amap-shop-hours', '营业中 · ' + data.hours))
    else meta.append(makeElement('span', 'amap-shop-hours', '营业时间待确认'))
    identity.append(meta)
    identity.append(makeElement('p', 'amap-shop-meta', [store.type, store.distance, store.price && '¥' + store.price + '/人', data.travel].filter(Boolean).join(' · ')))
    identity.append(makeElement('p', 'amap-shop-location', store.location || '地址请以商家公示为准'))
    identity.append(makeElement('p', 'amap-shop-reason', '❝ ' + (store.quote || data.review)))
    identity.append(makeElement('p', 'amap-shop-identity-foot', [data.guide, data.sample && 'Demo 示例内容', data.brandReference && '品牌参考图'].filter(Boolean).join(' · ')))
  }

  function updateMarkers() {
    for (const marker of foodMarkers) marker.hidden = tab !== 'recommend' || scene !== 'dining'
    for (const marker of nearbyMarkers) marker.hidden = tab !== 'nearby' || (nearbyType !== '全部' && marker.dataset.placeType !== nearbyType)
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
    const title = document.createElement('h3')
    title.textContent = item.title
    const card = document.createElement('button')
    card.type = 'button'
    card.className = 'amap-theme-card'
    card.dataset.rankScene = key
    card.setAttribute('aria-label', '查看 ' + item.name + ' 的示例详情')
    const photo = rankPhoto(item)
    photo.append(makeElement('span', 'amap-rank-badge', 'Top.1'))
    const summary = makeElement('span', 'amap-rank-summary')
    summary.append(makeElement('strong', '', item.name), makeElement('small', '', item.type + ' · ' + item.distance))
    const reason = makeElement('span', 'amap-rank-reason')
    reason.append(makeElement('strong', '', '👍 推荐理由'), document.createTextNode(shopMenus[key].reason))
    card.append(photo, summary, reason)
    card.addEventListener('click', () => openShop(key, card))
    const feed = makeElement('div', 'amap-browse-notes-more')
    for (const note of notes[key]) {
      const noteCard = makeElement('button', 'amap-browse-note')
      noteCard.type = 'button'
      noteCard.append(notePhoto(note), makeElement('span', 'amap-note-title', note.title), noteMeta(note))
      noteCard.addEventListener('click', () => openNote(key, note, noteCard))
      feed.append(noteCard)
    }
    themePanel.replaceChildren(title, card, feed)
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
    if (readerPages.length) closeReader(false)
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
    show('recommend', 'peek')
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
    fullShop.hidden = !item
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
        if (tab === 'recommend') openDetail(sceneMarkers[scene], true, button)
        else openNearbyShop(nearbyMarkers.findIndex(marker => !marker.hidden), button)
        return
      }
      const [nextTab, nextHeight] = button.dataset.mapTarget.split('-')
      show(nextTab, nextHeight)
    })
  }

  for (const marker of markers) {
    marker.addEventListener('click', event => {
      if (marker.dataset.nearbyStore !== undefined) openNearbyShop(Number(marker.dataset.nearbyStore), marker)
      else openDetail(marker, event.detail === 0)
    })
  }
  for (const button of sceneButtons) {
    button.addEventListener('click', () => {
      setScene(button.dataset.mapScene)
      if (button.closest('.amap-map-scene-strip') && tab !== 'recommend') show('recommend', height)
    })
  }
  nearbyStores.forEach((store, index) => {
    const row = document.createElement('li')
    const button = document.createElement('button')
    button.type = 'button'
    const summary = makeElement('span', 'amap-nearby-info')
    summary.append(makeElement('strong', '', store.name), makeElement('span', 'amap-nearby-address', store.location))
    const info = makeElement('span', 'amap-nearby-meta')
    if (store.score) info.append(nearbyRating(store))
    info.append(makeElement('b', '', store.type + (store.price ? '　¥' + store.price + '/人' : '')))
    if (store.distance) info.append(makeElement('span', 'amap-nearby-distance', store.distance))
    summary.append(info)
    const tags = makeElement('span', 'amap-nearby-tags')
    for (const tag of store.tags) tags.append(makeElement('span', '', tag))
    summary.append(tags)
    if (store.quote) summary.append(makeElement('span', 'amap-nearby-quote', '“' + store.quote + '”'))
    button.append(nearbyPhoto(store), summary)
    button.addEventListener('click', () => openNearbyShop(index, button))
    row.append(button)
    row.dataset.placeType = store.type
    nearbyPlaces.append(row)
  })
  for (const type of ['全部', ...new Set(nearbyStores.map(store => store.type))]) {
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
