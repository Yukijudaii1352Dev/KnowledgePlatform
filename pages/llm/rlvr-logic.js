// ================ GRAPH DATA ================
const GRAPH_NODES = [
  { id: 'ppo',    x: 150, y: 80,   cat: 'foundation' },
  { id: 'dpo',    x: 60,  y: 220,  cat: 'foundation' },
  { id: 'grpo',   x: 330, y: 220,  cat: 'core' },
  { id: 'dapo',   x: 160, y: 340,  cat: 'core' },
  { id: 'drgrpo', x: 350, y: 340,  cat: 'core' },
  { id: 'gpg',    x: 530, y: 340,  cat: 'core' },
  { id: 'gmpo',   x: 540, y: 200,  cat: 'specialized' },
  { id: 'cispo',  x: 690, y: 120,  cat: 'specialized' },
  { id: 'gfpo',   x: 160, y: 450,  cat: 'specialized' },
  { id: 'gspo',   x: 440, y: 450,  cat: 'arch' },
  { id: 'sapo',   x: 620, y: 450,  cat: 'arch' },
  { id: 'gdpo',   x: 330, y: 450,  cat: 'specialized' },
];
const GRAPH_EDGES = [
  { from: 'ppo', to: 'dpo',    label: '简化流程' },
  { from: 'ppo', to: 'grpo',   label: '移除Value Model' },
  { from: 'ppo', to: 'cispo',  label: 'CLIP问题' },
  { from: 'grpo', to: 'dapo',   label: '解决不稳定' },
  { from: 'grpo', to: 'drgrpo', label: '修正偏差' },
  { from: 'grpo', to: 'gpg',    label: '梯度校正' },
  { from: 'grpo', to: 'gmpo',   label: '几何平均' },
  { from: 'grpo', to: 'cispo',  label: 'CLIP问题' },
  { from: 'grpo', to: 'gfpo',   label: '拒绝采样' },
  { from: 'grpo', to: 'gspo',   label: '粒度对齐' },
  { from: 'grpo', to: 'gdpo',   label: '多奖励分辨率' },
  { from: 'drgrpo', to: 'gpg',  label: '争议std' },
  { from: 'drgrpo', to: 'gmpo', label: '长度争议' },
  { from: 'gpg', to: 'gmpo',    label: '长度争议' },
  { from: 'gspo', to: 'sapo',   label: '软截断' },
];

const CAT_COLORS = {
  foundation: '#22a06b',
  core: '#5b63d3',
  specialized: '#e8820c',
  arch: '#0891b2'
};

// ================ GRAPH RENDERING (Pure SVG) ================
function renderGraph() {
  const container = document.getElementById('graph-container');
  const svg = document.getElementById('graph-svg');
  const W = container.clientWidth;
  const H = container.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

  // Scale nodes to container
  const maxX = Math.max(...GRAPH_NODES.map(n => n.x)) + 100;
  const maxY = Math.max(...GRAPH_NODES.map(n => n.y)) + 60;
  const scaleX = (W - 80) / maxX;
  const scaleY = (H - 60) / maxY;
  const nodes = GRAPH_NODES.map(n => ({
    ...n, 
    sx: n.x * scaleX + 40, 
    sy: n.y * scaleY + 30,
    algo: ALGOS.find(a => a.id === n.id)
  }));

  // Defs: arrowhead
  let html = `<defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#9098b3" opacity="0.7"/>
    </marker>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#000" flood-opacity="0.08"/>
    </filter>
  </defs>`;

  // Render edges with curves
  GRAPH_EDGES.forEach(e => {
    const from = nodes.find(n => n.id === e.from);
    const to = nodes.find(n => n.id === e.to);
    if (!from || !to) return;
    const mx = (from.sx + to.sx) / 2;
    const my = (from.sy + to.sy) / 2;
    // Slight curve
    const dx = to.sx - from.sx;
    const dy = to.sy - from.sy;
    const cx = mx - dy * 0.1;
    const cy = my + dx * 0.1;
    html += `<path class="graph-link" d="M${from.sx},${from.sy} Q${cx},${cy} ${to.sx},${to.sy}"/>`;
    // Edge label
    const lx = (from.sx + cx + to.sx) / 3;
    const ly = (from.sy + cy + to.sy) / 3 - 6;
    html += `<text class="graph-link-label" x="${lx}" y="${ly}" text-anchor="middle">${e.label}</text>`;
  });

  // Render nodes
  nodes.forEach(n => {
    const color = CAT_COLORS[n.cat];
    const r = n.cat === 'foundation' ? 26 : 22;
    html += `<g class="graph-node" onclick="showAlgo('${n.id}')" transform="translate(${n.sx},${n.sy})">
      <circle r="${r}" fill="white" stroke="${color}" filter="url(#shadow)"/>
      <circle r="${r - 4}" fill="${color}" opacity="0.1"/>
      <text text-anchor="middle" dy="-2" font-size="13">${n.algo ? n.algo.name : n.id}</text>
      <text class="node-sub" text-anchor="middle" dy="12">${n.algo ? n.algo.year : ''}</text>
    </g>`;
  });

  svg.innerHTML = html;
}

// ================ TIMELINE RENDERING ================
function renderTimeline() {
  const container = document.getElementById('timeline-container');
  container.innerHTML = ALGOS.map(a => {
    const isMilestone = a.id === 'ppo' || a.id === 'grpo';
    const paperLink = a.paperUrl
      ? `<a class="tl-paper-link" href="${a.paperUrl}" target="_blank" rel="noopener">📄 论文</a>`
      : '';
    const orgBadge = a.org
      ? `<span class="tl-org-badge">${a.org}</span>`
      : '';
    const parentText = a.parent !== '—'
      ? `<span class="tl-inherit">← 改进自 ${a.parent}</span>`
      : `<span class="tl-inherit">🏛️ 奠基算法</span>`;
    return `<div class="tl-item">
      <div class="tl-dot ${isMilestone ? 'milestone' : ''}"></div>
      <div class="tl-date">${a.year} ${orgBadge}</div>
      <div class="tl-card" onclick="showAlgo('${a.id}')">
        <h3>${a.name} — ${a.fullName.split('(')[0].trim()} ${a.fullName.includes('(') ? '<span style="font-weight:400;color:var(--text-muted);font-size:0.88em">(' + a.fullName.split('(')[1] : ''}</h3>
        <p class="tl-summary">${a.summary}</p>
        ${parentText}
        ${paperLink}
      </div>
    </div>`;
  }).join('');
}

// ================ PROJECT URLs (external) ================
// 为核心算法补充官方项目/代码主页链接（若有）
const PROJECT_URLS = {
  'ppo':    'https://openai.com/index/openai-baselines-ppo/',
  'dpo':    'https://github.com/eric-mitchell/direct-preference-optimization',
  'grpo':   'https://github.com/deepseek-ai/DeepSeek-Math',
  'dapo':   'https://dapo-sia.github.io/',
  'drgrpo': 'https://github.com/sail-sg/understand-r1-zero',
  'gpg':    'https://github.com/AMAP-ML/GPG',
  'gmpo':   'https://github.com/callsys/GMPO',
  'cispo':  'https://github.com/MiniMax-AI/MiniMax-M1',
  'gfpo':   '',
  'gspo':   'https://qwenlm.github.io/blog/gspo/',
  'sapo':   '',
  'gdpo':   ''
};

// ================ ROUTE FILTER STATE ================
let currentRouteFilter = 'all';

// RLVR 四大路线（与 CAT_COLORS 一致）
const ROUTE_FILTERS = [
  { key: 'all',         label: '全部',     cat: null },
  { key: 'foundation',  label: '奠基算法', cat: 'foundation' },
  { key: 'core',        label: '核心改进', cat: 'core' },
  { key: 'specialized', label: '特化优化', cat: 'specialized' },
  { key: 'arch',        label: '架构专用', cat: 'arch' }
];

// 将 graphCategory 映射为中文路线名（用于 meta-row 徽章）
const ROUTE_LABEL_MAP = {
  foundation:  '奠基算法',
  core:        '核心改进',
  specialized: '特化优化',
  arch:        '架构专用'
};

// ================ ALGORITHM DETAIL RENDERING ================
function renderAlgos() {
  const container = document.getElementById('algo-list');

  // ---- Filter bar ----
  const counts = {};
  ROUTE_FILTERS.forEach(f => {
    counts[f.key] = f.key === 'all'
      ? ALGOS.length
      : ALGOS.filter(a => a.graphCategory === f.cat).length;
  });

  const filterBar = `
    <div class="route-filter-bar" id="route-filter-bar">
      <span class="route-filter-label">🔎 按路线筛选：</span>
      <div class="route-filter-chips">
        ${ROUTE_FILTERS.filter(f => counts[f.key] > 0 || f.key === 'all').map(f => `
          <button class="route-chip ${f.cat ? 'route-chip-' + f.cat : ''} ${currentRouteFilter === f.key ? 'active' : ''}"
                  data-filter="${f.key}"
                  onclick="filterByRoute('${f.key}')">
            ${f.label}<span class="route-chip-count">${counts[f.key]}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  // ---- Algorithm blocks ----
  const blocks = ALGOS.map(a => {
    const gc = a.graphCategory || 'foundation';
    const routeLabel = ROUTE_LABEL_MAP[gc] || gc;
    const paperUrl = a.paperUrl;
    const projectUrl = PROJECT_URLS[a.id];
    const metaRow = `
      <div class="algo-meta-row">
        <span class="algo-route-badge route-${gc}">${routeLabel}</span>
        ${a.org ? `<span class="algo-org-badge">🏛️ ${a.org}</span>` : ''}
        ${a.year ? `<span class="algo-year-badge">📅 ${a.year}</span>` : ''}
        ${paperUrl ? `<a class="algo-link-badge algo-link-paper" href="${paperUrl}" target="_blank" rel="noopener" onclick="event.stopPropagation()">📄 论文</a>` : ''}
        ${projectUrl ? `<a class="algo-link-badge algo-link-project" href="${projectUrl}" target="_blank" rel="noopener" onclick="event.stopPropagation()">🔗 项目主页</a>` : ''}
      </div>
    `;

    return `
    <div class="algo-block" id="algo-${a.id}" data-route="${gc}">
      <div class="algo-header" onclick="toggleAlgo(this)">
        <div class="algo-header-left">
          <div class="algo-num">${a.num}</div>
          <div class="algo-header-text">
            <h3>${a.name}</h3>
            <div class="algo-subtitle">${a.fullName}</div>
            ${metaRow}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
          <div class="mode-toggle" data-algo="${a.id}">
            <button class="mode-btn active" data-mode="key" onclick="event.stopPropagation();switchMode('${a.id}','key')">核心要点</button>
            <button class="mode-btn" data-mode="detail" onclick="event.stopPropagation();switchMode('${a.id}','detail')">深入细节</button>
          </div>
          <span class="algo-expand-icon">▼</span>
        </div>
      </div>
      <div class="algo-body" data-algo="${a.id}">
        <div class="algo-mode-key">
          <div class="key-point"><strong>动机：</strong>${a.motivation}</div>
          <p>${a.summary}</p>
          <h4>核心要点</h4>
          <ul>${a.keyPoints.map(p => '<li>' + p + '</li>').join('')}</ul>
        </div>
        <div class="algo-mode-detail" style="display:none">
          ${a.detail}
          ${renderQuiz(a)}
        </div>
      </div>
    </div>
    `;
  }).join('');

  container.innerHTML = filterBar
    + '<div id="algo-empty-hint" class="algo-empty-hint" style="display:none">当前筛选下没有匹配的算法</div>'
    + blocks;
}

function filterByRoute(key) {
  currentRouteFilter = key;
  document.querySelectorAll('.route-chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.filter === key);
  });
  const targetCat = ROUTE_FILTERS.find(f => f.key === key).cat;
  let visibleCount = 0;
  document.querySelectorAll('.algo-block').forEach(block => {
    const show = (key === 'all') || (block.dataset.route === targetCat);
    block.style.display = show ? '' : 'none';
    if (show) visibleCount++;
  });
  const emptyHint = document.getElementById('algo-empty-hint');
  if (emptyHint) emptyHint.style.display = visibleCount === 0 ? '' : 'none';
}

function renderQuiz(a) {
  if (!a.quiz) return '';
  return `
    <div class="quiz-box" id="quiz-${a.id}">
      <h5>🧪 练习题</h5>
      <p>${a.quiz.q}</p>
      <div class="quiz-options">
        ${a.quiz.options.map((opt, i) => `
          <div class="quiz-opt" onclick="checkQuiz('${a.id}', ${i}, ${a.quiz.answer})">${opt}</div>
        `).join('')}
      </div>
      <div class="quiz-explain" id="quiz-explain-${a.id}">${a.quiz.explain}</div>
    </div>
  `;
}

// ================ COMPARISON RENDERING ================
function renderCompare() {
  const tbody = document.getElementById('compare-tbody');
  tbody.innerHTML = ALGOS.map(a => `
    <tr>
      <td class="algo-name-cell">${a.name}</td>
      <td>${a.motivation}</td>
      <td>${a.advantage}</td>
      <td>${a.importanceSampling}</td>
      <td>${a.lengthHandling}</td>
      <td>${a.extraMechanism}</td>
    </tr>
  `).join('');
}

function renderPairSelectors() {
  const selA = document.getElementById('pair-a');
  const selB = document.getElementById('pair-b');
  ALGOS.forEach((a, i) => {
    selA.innerHTML += `<option value="${i}">${a.name} - ${a.fullName.split('(')[0].trim()}</option>`;
    selB.innerHTML += `<option value="${i}" ${i===1?'selected':''}>${a.name} - ${a.fullName.split('(')[0].trim()}</option>`;
  });
}

// ================ INTERACTIONS ================
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    // Re-render graph when switching to graph tab (needs visible container for dimensions)
    if (btn.dataset.tab === 'graph') {
      setTimeout(() => renderGraph(), 50);
    }
    // Re-render math for newly visible content
    reRenderMath();
  });
});

function showAlgo(id) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelector('[data-tab="algorithms"]').classList.add('active');
  document.getElementById('tab-algorithms').classList.add('active');
  // Reset route filter so the target algo is visible
  if (typeof currentRouteFilter !== 'undefined' && currentRouteFilter !== 'all') filterByRoute('all');
  setTimeout(() => {
    const el = document.getElementById('algo-' + id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const header = el.querySelector('.algo-header');
      if (!header.classList.contains('expanded')) header.click();
    }
    reRenderMath();
  }, 100);
}

function toggleAlgo(header) {
  const body = header.nextElementSibling;
  header.classList.toggle('expanded');
  body.classList.toggle('show');
  if (body.classList.contains('show')) {
    reRenderMath();
  }
}

function switchMode(id, mode) {
  const toggle = document.querySelector(`.mode-toggle[data-algo="${id}"]`);
  toggle.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  toggle.querySelector(`[data-mode="${mode}"]`).classList.add('active');
  const body = document.querySelector(`.algo-body[data-algo="${id}"]`);
  if (mode === 'key') {
    body.querySelector('.algo-mode-key').style.display = '';
    body.querySelector('.algo-mode-detail').style.display = 'none';
  } else {
    body.querySelector('.algo-mode-key').style.display = 'none';
    body.querySelector('.algo-mode-detail').style.display = '';
  }
  reRenderMath();
}

function checkQuiz(algoId, selected, correct) {
  const quiz = document.getElementById('quiz-' + algoId);
  const opts = quiz.querySelectorAll('.quiz-opt');
  opts.forEach((o, i) => {
    o.style.pointerEvents = 'none';
    if (i === correct) o.classList.add('correct');
    else if (i === selected && i !== correct) o.classList.add('wrong');
  });
  document.getElementById('quiz-explain-' + algoId).classList.add('show');
  reRenderMath();
}

function doPairCompare() {
  const idxA = parseInt(document.getElementById('pair-a').value);
  const idxB = parseInt(document.getElementById('pair-b').value);
  if (idxA === idxB) { alert('请选择两个不同的算法'); return; }
  const a = ALGOS[idxA], b = ALGOS[idxB];
  const cw = a.compareWith, cwb = b.compareWith;
  const dims = [
    ['优势估计方法', 'advantage_method'],
    ['裁剪/截断策略', 'clip_strategy'],
    ['所需模型数', 'models_needed'],
    ['核心创新', 'core_innovation'],
    ['已知问题/局限', 'known_issues']
  ];
  const result = document.getElementById('pair-result');
  result.innerHTML = `
    <div class="pair-card">
      <h4>${a.name}</h4>
      ${dims.map(([label, key]) => `
        <div class="pair-item">
          <div class="pair-label">${label}</div>
          <div class="pair-val">${cw[key]}</div>
        </div>
      `).join('')}
    </div>
    <div class="pair-card">
      <h4>${b.name}</h4>
      ${dims.map(([label, key]) => `
        <div class="pair-item">
          <div class="pair-label">${label}</div>
          <div class="pair-val">${cwb[key]}</div>
        </div>
      `).join('')}
    </div>
    <div class="pair-diff">
      <h4>💡 核心差异分析</h4>
      <p><strong>${a.name}</strong> 的核心创新是「${cw.core_innovation}」，而 <strong>${b.name}</strong> 侧重于「${cwb.core_innovation}」。</p>
      <p style="margin-top:8px">在裁剪策略上，${a.name} 使用 ${cw.clip_strategy}，${b.name} 使用 ${cwb.clip_strategy}。${a.name} 的已知局限是 "${cw.known_issues}"，而 ${b.name} 是 "${cwb.known_issues}"。</p>
    </div>
  `;
  reRenderMath();
}

// ================ KATEX AUTO-RENDER ================
function reRenderMath() {
  if (typeof renderMathInElement !== 'undefined') {
    renderMathInElement(document.body, {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '\\(', right: '\\)', display: false},
        {left: '\\[', right: '\\]', display: true}
      ],
      throwOnError: false,
      trust: true
    });
  }
}

// ================ INIT ================
renderTimeline();
renderAlgos();
renderCompare();
renderPairSelectors();
renderGraph();

// KaTeX render on load
document.addEventListener('DOMContentLoaded', reRenderMath);
window.addEventListener('load', () => {
  reRenderMath();
  // Re-render graph on resize
  window.addEventListener('resize', () => { renderGraph(); });
});
