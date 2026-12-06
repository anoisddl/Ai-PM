(() => {
  const chapters = {
  "ai-pm-solution": [
    [
      "扇面选牌",
      "先选牌，再按牌位揭晓",
      "问题可以跳过。抽到的牌先落到对应牌位，全部落位后再进入解读。",
      "pick.jpg"
    ],
    [
      "分层解读",
      "固定牌义与 AI 解读分开",
      "固定牌义可以直接回看。AI 按牌位逐段输出，失败时保留牌面供用户重试。",
      "result.jpg"
    ],
    [
      "关系记录",
      "按关系回看记事与问牌",
      "先选一段关系，再查看该关系的经历与历史问题。已确认的背景可用于后续追问。",
      "orae-relation-list.webp"
    ]
  ],
  "amap-ai-pm-solution": [
    [
      "情境推荐",
      "用情境卡启动找店",
      "没有明确目标时，从聚餐、约会等情境开始浏览，再通过内容卡里的地点信息进入找店。",
      "amap-scene-dining.webp"
    ],
    [
      "附近定位",
      "让地图和候选列表互相定位",
      "列表保留距离与评分，选中结果时用地图标记确认它的位置。",
      "amap-nearby-results-list.webp"
    ],
    [
      "半屏详情",
      "查看商家时保留地图位置",
      "用半屏承接商家详情，用户看完后仍可回到原来的地图位置和候选列表。",
      "amap-detail-screen.webp"
    ]
  ],
  "arivo-ai-pm-solution": [
    [
      "任务生成",
      "将生成组织成可回看的任务",
      "把目标、素材和镜头条件收进 Brief。生成输出按镜头组织，便于逐条确认。",
      "arivo-task.webp"
    ],
    [
      "失败恢复",
      "重试时沿用原请求参数",
      "任务详情展示失败原因和运行记录，用户可以保留原参数重试。",
      "arivo-task.webp"
    ],
    [
      "版本审片",
      "意见关联版本与时间点",
      "在人工审片阶段用版本和时间点定位反馈，减少跨版本交接时的歧义。",
      "arivo-review.webp"
    ]
  ],
  "boardgame-solution": [
    [
      "共用大厅",
      "房间与座位跨游戏复用",
      "房间、座位、重连与机器人调度由大厅共享，各游戏独立定义开局选项和牌桌。",
      "boardgame-lobby.webp"
    ],
    [
      "阿瓦隆发言",
      "由房主选择发言方式",
      "线下手动计时由房主控场。线上逐位发言可按任务和提案归档，方便回看。",
      "avalon-details/progress.webp"
    ],
    [
      "琉璃工坊",
      "每回合只执行一种动作",
      "取料、描样与烧制三选一。烧制降低以后同色造价，形成即时得分与长期积累的取舍。",
      "boardgame-glassworks-board.webp"
    ]
  ]
}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const stories = []
  let frame = 0

  function make(tag, name, text) {
    const node = document.createElement(tag)
    if (name) node.className = name
    if (text) node.textContent = text
    return node
  }

  for (const [id, steps] of Object.entries(chapters)) {
    const section = document.getElementById(id)
    const title = section?.querySelector(':scope > h4')
    if (!title) continue
    const original = [...section.childNodes].filter(node => node !== title)
    const track = make('div', 'solution-story')
    const stage = make('div', 'solution-stage')
    const header = make('div', 'solution-stage-head')
    const count = make('span', 'solution-stage-count')
    const panels = make('div', 'solution-steps')
    const controls = make('div', 'solution-step-controls')
    controls.setAttribute('role', 'group')
    controls.setAttribute('aria-label', '方案设计板块')
    const details = make('details', 'solution-details')
    details.append(make('summary', null, '查看完整设计说明'), ...original)
    track.style.setProperty('--story-count', steps.length)
    header.append(title, count)
    stage.append(header, panels, controls)
    track.append(stage)
    section.append(track, details)

    const story = { track, stage, count, panels: [], buttons: [], index: -1 }
    for (const [index, [label, decision, copy, image]] of steps.entries()) {
      const panel = make('div', 'solution-step')
      panel.id = id + '-step-' + (index + 1)
      panel.hidden = true
      const words = make('div')
      words.append(make('h5', null, decision), make('p', null, copy))
      const preview = make('a', 'solution-step-visual')
      preview.href = 'assets/' + image
      preview.dataset.imagePreview = ''
      const art = make('img')
      art.alt = label + ' · 方案原型'
      art.loading = 'lazy'
      art.decoding = 'async'
      art.src = preview.href
      preview.append(art)
      panel.append(words, preview)
      panels.append(panel)

      const button = make('button', null, label)
      button.type = 'button'
      button.setAttribute('aria-controls', panel.id)
      controls.append(button)
      button.addEventListener('click', () => {
        const { distance, walk } = position(story)
        window.scrollTo({
          top: window.scrollY - walk + distance * (index + .15) / steps.length,
          behavior: reduce.matches ? 'instant' : 'smooth'
        })
      })
      story.panels.push(panel)
      story.buttons.push(button)
    }
    stories.push(story)
    show(story, 0)
  }

  function position({ track, stage }) {
    const rect = track.getBoundingClientRect()
    const top = parseFloat(getComputedStyle(stage).top) || 0
    return { distance: Math.max(1, rect.height - stage.offsetHeight), walk: top - rect.top }
  }

  function show(story, index) {
    if (story.index === index) return
    if (story.panels[story.index]?.contains(document.activeElement)) {
      story.buttons[index].focus({ preventScroll: true })
    }
    story.index = index
    story.panels.forEach((panel, i) => { panel.hidden = i !== index })
    story.buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
    })
    story.count.textContent = (index + 1) + ' / ' + story.panels.length
  }

  function update() {
    frame = 0
    const next = stories.filter(story => story.track.offsetHeight > 0).map(story => {
      const { distance, walk } = position(story)
      const index = Math.floor(walk * story.panels.length / distance)
      return [story, Math.min(story.panels.length - 1, Math.max(0, index))]
    })
    for (const [story, index] of next) show(story, index)
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  function openDetails(hash) {
    try {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      const details = target?.closest('.solution-details')
      if (details) details.open = true
    } catch {
      // A malformed hash cannot identify a design detail.
    }
  }

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  window.addEventListener('hashchange', () => { openDetails(location.hash); schedule() })
  document.addEventListener('click', event => {
    const href = event.target.closest('a[href^="#"]')?.hash
    if (href) openDetails(href)
    schedule()
  }, { capture: true })
  openDetails(location.hash)
  schedule()
})()
