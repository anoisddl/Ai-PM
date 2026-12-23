(() => {
  const tasks = [
    { id: 'AR-0428', title: '海盐气泡水 · 镜头 02', preset: '产品质感片', status: 'failed', time: '14:08', owner: '林澄', progress: 25, prompt: '近景拍摄透明瓶身与气泡上升，冷色轮廓光，留出右侧字幕空间。', error: '参考素材读取超时', note: '「海盐气泡水」参考素材已保留，重新提交会沿用当前提示词和镜头参数。' },
    { id: 'AR-0425', title: '晨光护肤品 · 主片', preset: '品牌短片', status: 'review', time: '13:42', owner: '许言', progress: 100, prompt: '柔和侧光扫过雾面瓶身，背景由冷灰过渡至晨光银蓝。' },
    { id: 'AR-0421', title: '城市夜航 · 片头变体', preset: '品牌片头变体', status: 'running', time: '13:18', owner: '林澄', progress: 58, prompt: '城市灯光在雨后玻璃上形成低饱和反射，保持标题安全区。' },
    { id: 'AR-0418', title: '雾面香氛 · 细节镜头', preset: '产品质感片', status: 'queued', time: '12:54', owner: '彤彤', progress: 0, prompt: '从瓶盖到玻璃肩线缓慢推近，以银蓝反射勾勒轮廓。' },
    { id: 'AR-0414', title: '系列片尾 · 字幕安全区', preset: '版式适配', status: 'done', time: '11:37', owner: '许言', progress: 100, prompt: '保持片尾字幕在竖屏和横屏安全区内。' },
  ];

  const stateLabels = { failed: '需处理', queued: '排队中', running: '执行中', review: '待审', done: '已完成' };
  const taskList = document.querySelector('[data-task-list]');
  const taskDetail = document.querySelector('[data-task-detail]');
  const toast = document.querySelector('[data-toast]');
  let nextTaskNumber = Math.max(...tasks.map(task => Number(task.id.slice(-4)))) + 1;
  let selectedTaskId = 'AR-0428';
  let taskFilter = 'all';
  let searchTerm = '';
  let activePane = 'tasks';
  let toastTimer;
  const timers = new Map();
  let currentVersion = 'v04';
  let activeTime = '00:12';
  let reviewComments = {
    v04: [
      { time: '00:12', text: '瓶身高光过亮，压低一点，保留标签文字对比。', author: '林澄' },
      { time: '00:18', text: '结尾留白再多半秒，字幕不压到产品。', author: '许言' },
    ],
    v03: [
      { time: '00:08', text: '转场略快，建议多留半秒。', author: '彤彤' },
      { time: '00:19', text: '片尾字幕安全区需调整。', author: '林澄' },
    ],
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function updateSummary() {
    document.querySelector('[data-kpi-queue]').textContent = tasks.filter(task => ['queued', 'running'].includes(task.status)).length;
    document.querySelector('[data-kpi-review]').textContent = tasks.filter(task => task.status === 'review').length;
    document.querySelector('[data-kpi-failed]').textContent = tasks.filter(task => task.status === 'failed').length;
    document.querySelector('[data-kpi-done]').textContent = 5 + tasks.filter(task => task.status === 'done').length;
  }

  function taskMatchesFilter(task) {
    if (taskFilter === 'active' && !['queued', 'running'].includes(task.status)) return false;
    if (taskFilter === 'needs' && !['failed', 'review'].includes(task.status)) return false;
    return `${task.id} ${task.title} ${task.preset}`.toLowerCase().includes(searchTerm);
  }

  function renderTaskList() {
    const visibleTasks = tasks.filter(taskMatchesFilter);
    document.querySelector('[data-task-count]').textContent = `${visibleTasks.length} 个${taskFilter === 'all' ? '任务' : '匹配项'}`;
    taskList.innerHTML = visibleTasks.length ? visibleTasks.map(task => `
      <button type="button" class="task-item${task.id === selectedTaskId ? ' is-selected' : ''}" data-select-task="${escapeHtml(task.id)}" aria-pressed="${task.id === selectedTaskId}">
        <span><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(task.preset)} · ${escapeHtml(task.owner)}</small></span>
        <span class="task-id">${escapeHtml(task.id)}</span>
        <span class="task-item-foot"><span class="status-tag ${task.status}">${stateLabels[task.status]}</span><span class="updated-time">${escapeHtml(task.time)}</span></span>
      </button>`).join('') : '<p class="empty-list">没有符合条件的预设任务。</p>';
    taskList.querySelectorAll('[data-select-task]').forEach(button => button.addEventListener('click', () => selectTask(button.dataset.selectTask)));
    renderTaskDetail();
  }

  function progressMarkup(task) {
    const stageIndex = task.status === 'failed' ? 1 : task.status === 'queued' ? 1 : task.status === 'running' ? 2 : task.status === 'review' || task.status === 'done' ? 3 : 0;
    const labels = ['任务提交', '素材准备', '任务执行', task.status === 'review' ? '版本审片' : '交付'];
    return `<div class="task-progress" aria-label="任务流程">${labels.map((label, index) => `<div class="progress-step${index < stageIndex ? ' is-done' : ''}${index === stageIndex ? ' is-current' : ''}"><span class="progress-dot"></span><span>${label}</span></div>`).join('')}</div>`;
  }

  function renderTaskDetail() {
    const task = tasks.find(item => item.id === selectedTaskId) || tasks[0];
    selectedTaskId = task.id;
    const failed = task.status === 'failed';
    const progressing = ['queued', 'running'].includes(task.status);
    const frameLabel = task.status === 'done' ? '预设演示帧 · 固定素材' : 'FIXED PREVIEW FRAME';
    taskDetail.innerHTML = `
      <div class="detail-heading"><div><h3 id="selected-task-title">${escapeHtml(task.title)}</h3><span class="task-id-large">${escapeHtml(task.id)} · ${escapeHtml(task.preset)}</span></div><span class="status-tag ${task.status}">${stateLabels[task.status]}</span></div>
      <div class="detail-meta"><span>创建人 ${escapeHtml(task.owner)}</span><i class="meta-separator"></i><span>今天 ${escapeHtml(task.time)}</span><i class="meta-separator"></i><span>${task.status === 'review' ? '等待版本确认' : `任务进度 ${task.progress}%`}</span></div>
      ${progressMarkup(task)}
      <div class="preview-card" aria-label="固定预设画面"><span class="frame-label">${frameLabel}</span><div class="preview-copy"><strong>${task.status === 'done' ? '演示流程已走完' : '镜头预览占位'}</strong><small>${task.status === 'done' ? '没有调用模型，使用预设状态与画面' : '任务状态演示 · 不生成真实内容'}</small></div></div>
      ${failed ? `<div class="failure-callout"><span aria-hidden="true">!</span><div><strong>${escapeHtml(task.error)}</strong><small>发生在「素材准备」阶段 · 已保留任务输入</small></div></div>` : ''}
      ${progressing ? '<div class="preset-callout"><span aria-hidden="true">↻</span><p><strong>预设流程运行中</strong> · 页面只演示状态变化，不提交真实生成请求。</p></div>' : ''}
      ${task.status === 'done' ? '<div class="preset-callout"><span aria-hidden="true">✓</span><p><strong>演示任务完成</strong> · 画面是固定样例，不代表生成结果。</p></div>' : ''}
      <div class="detail-copy-block"><div class="detail-section-heading"><h4>提示词与交接信息</h4><span>只读 · 预设输入</span></div><p class="prompt-preview">${escapeHtml(task.prompt)}</p></div>
      <div class="detail-footer"><p>重试会创建新任务，保留此失败记录。</p><div class="task-actions"><button class="secondary-button" type="button" data-open-reviews>查看审片</button><button class="primary-button" type="button" data-retry-task="${escapeHtml(task.id)}" ${progressing || task.status === 'review' ? 'disabled' : ''}>${failed ? '按原参数重试' : task.status === 'done' ? '再走一次演示' : progressing ? '处理中' : '重新运行预设流程'}</button></div></div>
    `;
    taskDetail.querySelector('[data-retry-task]').addEventListener('click', () => retryTask(task.id));
    taskDetail.querySelector('[data-open-reviews]').addEventListener('click', () => setPane('reviews'));
    document.querySelector('[data-copy-id]').onclick = async () => {
      try { await navigator.clipboard.writeText(task.id); showToast(`已复制任务编号 ${task.id}`); }
      catch { showToast(`任务编号：${task.id}`); }
    };
    updateSummary();
  }

  function selectTask(id) {
    selectedTaskId = id;
    renderTaskList();
  }

  function makeTaskId() {
    const id = `AR-${String(nextTaskNumber).padStart(4, '0')}`;
    nextTaskNumber += 1;
    return id;
  }

  function simulateTask(task) {
    window.clearTimeout(timers.get(task.id));
    timers.set(task.id, window.setTimeout(() => {
      task.status = 'running';
      task.progress = 38;
      renderTaskList();
      timers.set(task.id, window.setTimeout(() => {
        task.progress = 74;
        renderTaskList();
        timers.set(task.id, window.setTimeout(() => {
          task.status = 'done';
          task.progress = 100;
          renderTaskList();
          showToast('演示流程完成。使用的是预设画面，没有调用生成模型。');
        }, 1000));
      }, 900));
    }, 750));
  }

  function retryTask(id) {
    const source = tasks.find(item => item.id === id);
    if (!source) return;
    const task = { ...source, id: makeTaskId(), status: 'queued', time: '刚刚', progress: 0, retriedFrom: source.id };
    tasks.unshift(task);
    selectedTaskId = task.id;
    taskFilter = 'all';
    searchTerm = '';
    document.querySelector('[data-task-search]').value = '';
    document.querySelectorAll('[data-filter]').forEach(button => {
      const active = button.dataset.filter === 'all';
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderTaskList();
    showToast(`已从 ${source.id} 创建新任务。原失败记录保留。`);
    simulateTask(task);
  }

  function setPane(name) {
    activePane = name;
    document.querySelectorAll('[data-pane]').forEach(section => { section.hidden = section.dataset.pane !== name; });
    document.querySelectorAll('[data-nav]').forEach(button => {
      const active = button.dataset.nav === name;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    document.querySelector('[data-breadcrumb]').textContent = name === 'reviews' ? '版本审片' : '任务中心';
    if (name === 'reviews') renderComments();
  }

  function renderComments() {
    const comments = reviewComments[currentVersion] || [];
    const list = document.querySelector('[data-comment-list]');
    document.querySelector('[data-comment-count]').textContent = `${comments.length} 条意见`;
    list.innerHTML = comments.length ? comments.map(comment => `<article class="comment-card${comment.time === activeTime ? ' is-current' : ''}"><span class="comment-time">${escapeHtml(comment.time)}</span><p>${escapeHtml(comment.text)}</p><small>${escapeHtml(comment.author)}</small></article>`).join('') : '<p class="empty-list">此版本暂无审片意见。</p>';
    document.querySelector('[data-comment-time]').textContent = activeTime;
    document.querySelector('[data-current-time]').textContent = activeTime;
    document.querySelectorAll('[data-time]').forEach(marker => marker.classList.toggle('is-active', marker.dataset.time === activeTime));
  }

  document.querySelectorAll('[data-nav]').forEach(button => button.addEventListener('click', () => setPane(button.dataset.nav)));
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    taskFilter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-selected', active);
      item.setAttribute('aria-pressed', String(active));
    });
    renderTaskList();
  }));
  document.querySelector('[data-task-search]').addEventListener('input', event => {
    searchTerm = event.target.value.trim().toLowerCase();
    renderTaskList();
  });
  document.querySelector('[data-refresh]').addEventListener('click', () => {
    taskFilter = 'all';
    searchTerm = '';
    document.querySelector('[data-task-search]').value = '';
    document.querySelectorAll('[data-filter]').forEach(button => {
      const active = button.dataset.filter === 'all';
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderTaskList();
    showToast('已恢复预设任务列表。');
  });

  const dialog = document.querySelector('[data-task-dialog]');
  document.querySelector('[data-new-task]').addEventListener('click', () => dialog.showModal());
  document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => dialog.close()));
  document.querySelector('[data-new-task-form]').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get('taskName')).trim();
    if (!title) return;
    const id = makeTaskId();
    const task = { id, title, preset: String(formData.get('preset')), status: 'queued', time: '刚刚', owner: '彤彤', progress: 0, prompt: '使用所选预设工作流。此任务仅在本地演示状态变化。' };
    tasks.unshift(task);
    selectedTaskId = id;
    taskFilter = 'all';
    searchTerm = '';
    document.querySelector('[data-task-search]').value = '';
    document.querySelectorAll('[data-filter]').forEach(button => {
      const active = button.dataset.filter === 'all';
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderTaskList();
    dialog.close();
    setPane('tasks');
    showToast(`${title} 已加入预设任务队列。`);
    simulateTask(task);
    form.reset();
    form.elements.taskName.value = '新品主视觉 · 镜头 01';
  });

  document.querySelectorAll('[data-review-item]').forEach(button => button.addEventListener('click', () => {
    currentVersion = button.dataset.reviewItem;
    document.querySelector('[data-version-select]').value = currentVersion;
    document.querySelectorAll('[data-review-item]').forEach(item => item.classList.toggle('is-selected', item === button));
    document.querySelector('[data-review-verdict]').className = 'review-verdict';
    document.querySelector('[data-review-verdict]').innerHTML = '<i></i>等待审片结论';
    renderComments();
  }));
  document.querySelector('[data-version-select]').addEventListener('change', event => {
    currentVersion = event.target.value;
    document.querySelectorAll('[data-review-item]').forEach(item => item.classList.toggle('is-selected', item.dataset.reviewItem === currentVersion));
    renderComments();
  });
  document.querySelectorAll('[data-time]').forEach(button => button.addEventListener('click', () => {
    activeTime = button.dataset.time;
    renderComments();
  }));
  document.querySelector('[data-add-comment]').addEventListener('click', () => document.querySelector('#comment-input').focus());
  document.querySelector('[data-comment-form]').addEventListener('submit', event => {
    event.preventDefault();
    const input = document.querySelector('#comment-input');
    const text = input.value.trim();
    if (!text) return;
    reviewComments[currentVersion].push({ time: activeTime, text, author: '彤彤' });
    input.value = '';
    renderComments();
    showToast(`已添加到 ${currentVersion.toUpperCase()} · ${activeTime}`);
  });
  document.querySelectorAll('[data-verdict]').forEach(button => button.addEventListener('click', () => {
    const approved = button.dataset.verdict === 'approved';
    const verdict = document.querySelector('[data-review-verdict]');
    verdict.className = `review-verdict ${approved ? 'is-approved' : 'is-changes'}`;
    verdict.innerHTML = `<i></i>${approved ? '审核通过' : '已标记需要修改'} · ${currentVersion.toUpperCase()}`;
    showToast(`${currentVersion.toUpperCase()} 审片结论已保存到本次演示。`);
  }));

  renderTaskList();
  renderComments();
})();
