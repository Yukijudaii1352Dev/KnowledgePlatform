// ================ GRAPH DATA ================
// 28 models across 5 technology routes

const GRAPH_NODES = [
  // Autoregressive route (top row)
  { id: 'rt1',        x: 60,   y: 40,   cat: 'autoregressive' },
  { id: 'rt2',        x: 200,  y: 40,   cat: 'autoregressive' },
  { id: 'rtx',        x: 320,  y: 40,   cat: 'autoregressive' },
  { id: 'openvla',    x: 460,  y: 40,   cat: 'autoregressive' },
  { id: 'univla_od',  x: 610,  y: 40,   cat: 'autoregressive' },

  // Diffusion route (second row)
  { id: 'act',        x: 60,   y: 160,  cat: 'diffusion' },
  { id: 'diffpolicy', x: 200,  y: 160,  cat: 'diffusion' },
  { id: 'octo',       x: 350,  y: 160,  cat: 'diffusion' },
  { id: 'rdt1b',      x: 500,  y: 160,  cat: 'diffusion' },
  { id: '3dda',       x: 350,  y: 240,  cat: 'diffusion' },

  // Video pretraining route (side)
  { id: 'gr1',        x: 60,   y: 300,  cat: 'video' },
  { id: 'gr2',        x: 200,  y: 300,  cat: 'video' },

  // Flow matching route (third row)
  { id: 'pi0',        x: 200,  y: 380,  cat: 'flow' },
  { id: 'pi0fast',    x: 350,  y: 380,  cat: 'flow' },
  { id: 'pi05',       x: 350,  y: 440,  cat: 'flow' },
  { id: 'smolvla',    x: 500,  y: 380,  cat: 'flow' },
  { id: 'abotm0',     x: 500,  y: 440,  cat: 'flow' },

  // Dual-system route (right side)
  { id: 'helix',      x: 610,  y: 160,  cat: 'dual' },
  { id: 'grootn1',    x: 610,  y: 240,  cat: 'dual' },
  { id: 'gemini',     x: 720,  y: 240,  cat: 'dual' },

  // Hybrid
  { id: 'hybridvla',  x: 610,  y: 380,  cat: 'hybrid' },
  { id: 'gen1',       x: 720,  y: 380,  cat: 'hybrid' },
];

const GRAPH_EDGES = [
  // Autoregressive chain
  { from: 'rt1',        to: 'rt2',        label: 'VLM 骨干' },
  { from: 'rt2',        to: 'rtx',        label: '跨形态' },
  { from: 'rtx',        to: 'openvla',    label: '开源化' },
  { from: 'openvla',    to: 'univla_od',  label: '潜在动作' },

  // Diffusion chain
  { from: 'act',        to: 'diffpolicy', label: '分块思想' },
  { from: 'diffpolicy', to: 'octo',       label: '通用策略' },
  { from: 'diffpolicy', to: 'rdt1b',      label: 'DiT 扩展' },
  { from: 'diffpolicy', to: '3dda',       label: '3D 增强' },
  { from: 'rdt1b',      to: 'helix',      label: '全身控制' },

  // Video pretraining
  { from: 'gr1',        to: 'gr2',        label: '规模扩展' },

  // Flow matching chain
  { from: 'pi0',        to: 'pi0fast',    label: 'DCT 压缩' },
  { from: 'pi0',        to: 'pi05',       label: '开放世界' },
  { from: 'pi0',        to: 'smolvla',    label: '轻量化' },
  { from: 'pi05',       to: 'abotm0',     label: '流形学习' },

  // Dual-system
  { from: 'diffpolicy', to: 'grootn1',    label: 'System 1' },
  { from: 'grootn1',    to: 'gemini',     label: 'Gemini 升级' },

  // Hybrid (cross-route)
  { from: 'openvla',    to: 'hybridvla',  label: '自回归部分' },
  { from: 'diffpolicy', to: 'hybridvla',  label: '扩散部分' },
  { from: 'hybridvla',  to: 'gen1',       label: '商业化' },
];

const CAT_COLORS = {
  autoregressive: '#5b63d3',
  diffusion: '#22a06b',
  flow: '#e8820c',
  video: '#a855f7',
  dual: '#ef4444',
  hybrid: '#0891b2'
};
const CAT_LABELS = {
  autoregressive: '自回归路线',
  diffusion: '扩散策略路线',
  flow: '流匹配路线',
  video: '视频预训练路线',
  dual: '双系统架构',
  hybrid: '混合范式'
};

// ================ HELPER: find algo/timeline entry by id ================
function findModel(id) {
  return ALGOS.find(a => a.id === id) || TIMELINE_EXTRAS.find(e => e.id === id);
}

// ================ GRAPH RENDERING ================
function renderGraph() {
  const container = document.getElementById('graph-container');
  const svg = document.getElementById('graph-svg');
  const W = container.clientWidth;
  const H = container.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

  const maxX = Math.max(...GRAPH_NODES.map(n => n.x)) + 80;
  const maxY = Math.max(...GRAPH_NODES.map(n => n.y)) + 60;
  const scaleX = (W - 80) / maxX;
  const scaleY = (H - 60) / maxY;
  const nodes = GRAPH_NODES.map(n => ({
    ...n,
    sx: n.x * scaleX + 40,
    sy: n.y * scaleY + 30,
    model: findModel(n.id)
  }));

  let html = `<defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#9098b3" opacity="0.7"/>
    </marker>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#000" flood-opacity="0.08"/>
    </filter>
  </defs>`;

  // Draw edges
  GRAPH_EDGES.forEach(e => {
    const from = nodes.find(n => n.id === e.from);
    const to = nodes.find(n => n.id === e.to);
    if (!from || !to) return;
    const mx = (from.sx + to.sx) / 2;
    const my = (from.sy + to.sy) / 2;
    const dx = to.sx - from.sx;
    const dy = to.sy - from.sy;
    const cx = mx - dy * 0.08;
    const cy = my + dx * 0.08;
    html += `<path class="graph-link" d="M${from.sx},${from.sy} Q${cx},${cy} ${to.sx},${to.sy}"/>`;
    const lx = (from.sx + cx + to.sx) / 3;
    const ly = (from.sy + cy + to.sy) / 3 - 6;
    html += `<text class="graph-link-label" x="${lx}" y="${ly}" text-anchor="middle">${e.label}</text>`;
  });

  // Draw nodes
  nodes.forEach(n => {
    const color = CAT_COLORS[n.cat];
    const r = 24;
    const isCore = !!ALGOS.find(a => a.id === n.id);
    const clickAction = isCore ? `showAlgo('${n.id}')` : '';
    const cursor = isCore ? 'pointer' : 'default';
    html += `<g class="graph-node" ${isCore ? `onclick="${clickAction}"` : ''} style="cursor:${cursor}" transform="translate(${n.sx},${n.sy})">
      <circle r="${r}" fill="white" stroke="${color}" filter="url(#shadow)" stroke-width="${isCore ? 2.5 : 1.5}"/>
      <circle r="${r - 4}" fill="${color}" opacity="${isCore ? 0.15 : 0.07}"/>
      <text text-anchor="middle" dy="-2" font-size="${isCore ? 11 : 10}" font-weight="${isCore ? 700 : 500}">${n.model ? n.model.name : n.id}</text>
      <text class="node-sub" text-anchor="middle" dy="12">${n.model ? n.model.year : ''}</text>
    </g>`;
  });

  svg.innerHTML = html;
}

// ================ TIMELINE RENDERING ================
function renderTimeline() {
  const container = document.getElementById('timeline-container');
  // Combine core algos and timeline extras, sort by year
  const allModels = [
    ...ALGOS.map(a => ({ ...a, isCore: true })),
    ...TIMELINE_EXTRAS.map(e => ({ ...e, isCore: false }))
  ].sort((a, b) => a.year.localeCompare(b.year));

  const milestones = ['rt1', 'rt2', 'diffpolicy', 'openvla', 'pi0', 'grootn1', 'hybridvla', 'gen1'];

  container.innerHTML = allModels.map(a => {
    const isMilestone = milestones.includes(a.id);
    const paperLink = a.paperUrl
      ? `<a class="tl-paper-link" href="${a.paperUrl}" target="_blank" rel="noopener">📄 论文</a>`
      : '';
    const orgBadge = a.org
      ? `<span class="tl-org-badge">${a.org}</span>`
      : '';
    const parentText = a.parent && a.parent !== '—'
      ? `<span class="tl-inherit">← 改进自 ${a.parent}</span>`
      : `<span class="tl-inherit">🏛️ 奠基模型</span>`;
    const gc = a.graphCategory || 'autoregressive';
    const routeBadge = `<span class="tl-route-badge route-${gc}">${a.route}</span>`;
    const coreTag = a.isCore ? '' : '<span class="tl-extra-badge">📋</span>';
    const clickAttr = a.isCore ? `onclick="showAlgo('${a.id}')"` : '';
    const summaryText = a.summary || a.motivation || '';
    return `<div class="tl-item">
      <div class="tl-dot ${isMilestone ? 'milestone' : ''}"></div>
      <div class="tl-date">${a.year} ${orgBadge}</div>
      <div class="tl-card" ${clickAttr}>
        <h3>${coreTag}${a.name} ${a.fullName ? '— ' + a.fullName.split('(')[0].split('（')[0].trim() : ''} ${routeBadge}</h3>
        <p class="tl-summary">${summaryText}</p>
        ${parentText}
        ${paperLink}
      </div>
    </div>`;
  }).join('');
}

// ================ PROJECT URLs (external) ================
// 为核心算法补充官方项目/代码主页链接（若有）
const PROJECT_URLS = {
  'rt1':        'https://robotics-transformer1.github.io/',
  'rt2':        'https://robotics-transformer2.github.io/',
  'diffpolicy': 'https://diffusion-policy.cs.columbia.edu/',
  'act':        'https://tonyzhaozh.github.io/aloha/',
  'openvla':    'https://openvla.github.io/',
  'octo':       'https://octo-models.github.io/',
  'rdt1b':      'https://rdt-robotics.github.io/rdt-robotics/',
  '3dda':       'https://3d-diffuser-actor.github.io/',
  'pi0':        'https://www.physicalintelligence.company/blog/pi0',
  'pi0fast':    'https://www.physicalintelligence.company/research/fast',
  'smolvla':    'https://huggingface.co/blog/smolvla',
  'grootn1':    'https://developer.nvidia.com/isaac/gr00t'
};

// ================ ROUTE FILTER STATE ================
let currentRouteFilter = 'all';

const ROUTE_FILTERS = [
  { key: 'all',            label: '全部',       cat: null,              count: null },
  { key: 'autoregressive', label: '自回归',     cat: 'autoregressive' },
  { key: 'diffusion',      label: '扩散策略',   cat: 'diffusion' },
  { key: 'flow',           label: '流匹配',     cat: 'flow' },
  { key: 'video',          label: '视频预训练', cat: 'video' },
  { key: 'dual',           label: '双系统',     cat: 'dual' },
  { key: 'hybrid',         label: '混合范式',   cat: 'hybrid' }
];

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
      <span class="route-filter-label">🔎 按技术路线筛选：</span>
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
    const gc = a.graphCategory || 'autoregressive';
    const paperUrl = a.paperUrl;
    const projectUrl = PROJECT_URLS[a.id];
    const metaRow = `
      <div class="algo-meta-row">
        <span class="algo-route-badge route-${gc}">${a.route}</span>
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
            <button class="mode-btn active" data-mode="key" onclick="event.stopPropagation();switchMode('${a.id}','key')">核心设计</button>
            <button class="mode-btn" data-mode="detail" onclick="event.stopPropagation();switchMode('${a.id}','detail')">深入细节</button>
          </div>
          <span class="algo-expand-icon">▼</span>
        </div>
      </div>
      <div class="algo-body" data-algo="${a.id}">
        <div class="algo-mode-key">
          ${a.coreDesign ? a.coreDesign : `
          <div class="key-point"><strong>动机：</strong>${a.motivation}</div>
          <p>${a.summary}</p>
          <h4>核心要点</h4>
          <ul>${a.keyPoints.map(p => '<li>' + p + '</li>').join('')}</ul>
          `}
        </div>
        <div class="algo-mode-detail" style="display:none">
          ${a.detail}
          ${renderQuiz(a)}
        </div>
      </div>
    </div>
    `;
  }).join('');

  container.innerHTML = filterBar + '<div id="algo-empty-hint" class="algo-empty-hint" style="display:none">当前筛选下没有匹配的模型</div>' + blocks;
}

function filterByRoute(key) {
  currentRouteFilter = key;
  // Update active chip
  document.querySelectorAll('.route-chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.filter === key);
  });
  // Filter algo blocks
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
      <td>${a.route}</td>
      <td>${a.compareWith.params}</td>
      <td>${a.actionType}</td>
      <td>${a.controlHz}</td>
      <td>${a.openSource}</td>
      <td>${a.extraMechanism}</td>
    </tr>
  `).join('');
}

function renderPairSelectors() {
  const selA = document.getElementById('pair-a');
  const selB = document.getElementById('pair-b');
  ALGOS.forEach((a, i) => {
    selA.innerHTML += `<option value="${a.id}">${a.name} - ${a.fullName.split('(')[0].split('（')[0].trim()}</option>`;
    selB.innerHTML += `<option value="${a.id}" ${i===1?'selected':''}>${a.name} - ${a.fullName.split('(')[0].split('（')[0].trim()}</option>`;
  });
}

// ================ INTERACTIONS ================
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'graph') {
      setTimeout(() => renderGraph(), 50);
    }
    reRenderMath();
  });
});

function showAlgo(id) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelector('[data-tab="algorithms"]').classList.add('active');
  document.getElementById('tab-algorithms').classList.add('active');
  // Reset route filter so the target algo is visible
  if (currentRouteFilter !== 'all') filterByRoute('all');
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
  if (body.classList.contains('show')) reRenderMath();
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
  const idA = document.getElementById('pair-a').value;
  const idB = document.getElementById('pair-b').value;
  if (idA === idB) { alert('请选择两个不同的模型'); return; }

  const key1 = idA + '-' + idB;
  const key2 = idB + '-' + idA;
  const predefined = PAIR_COMPARISONS[key1] || PAIR_COMPARISONS[key2];

  const a = ALGOS.find(x => x.id === idA);
  const b = ALGOS.find(x => x.id === idB);
  const result = document.getElementById('pair-result');

  if (predefined) {
    const isReversed = !!PAIR_COMPARISONS[key2] && !PAIR_COMPARISONS[key1];
    const cmp = predefined;
    result.innerHTML = `
      <div class="pair-card">
        <h4>${isReversed ? b.name : a.name}</h4>
        ${cmp.dims.map(d => `
          <div class="pair-item">
            <div class="pair-label">${d[0]}</div>
            <div class="pair-val">${isReversed ? d[2] : d[1]}</div>
          </div>
        `).join('')}
      </div>
      <div class="pair-card">
        <h4>${isReversed ? a.name : b.name}</h4>
        ${cmp.dims.map(d => `
          <div class="pair-item">
            <div class="pair-label">${d[0]}</div>
            <div class="pair-val">${isReversed ? d[1] : d[2]}</div>
          </div>
        `).join('')}
      </div>
      <div class="pair-diff">
        <h4>💡 核心差异分析</h4>
        <p>${cmp.analysis}</p>
      </div>
    `;
  } else {
    const cwa = a.compareWith, cwb = b.compareWith;
    const dims = [
      ['参数规模', 'params'],
      ['动作表示', 'action_repr'],
      ['视觉编码', 'vision_encoder'],
      ['语言模型', 'language_model'],
      ['控制频率', 'control_freq'],
      ['核心创新', 'core_innovation'],
      ['已知问题', 'known_issues']
    ];
    result.innerHTML = `
      <div class="pair-card">
        <h4>${a.name}</h4>
        ${dims.map(([label, key]) => `
          <div class="pair-item">
            <div class="pair-label">${label}</div>
            <div class="pair-val">${cwa[key]}</div>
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
        <p><strong>${a.name}</strong> 的核心创新是「${cwa.core_innovation}」，而 <strong>${b.name}</strong> 侧重于「${cwb.core_innovation}」。</p>
        <p style="margin-top:8px">${a.name} 控制频率为 ${cwa.control_freq}，${b.name} 为 ${cwb.control_freq}。${a.name} 的已知局限是"${cwa.known_issues}"，${b.name} 是"${cwb.known_issues}"。</p>
      </div>
    `;
  }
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

document.addEventListener('DOMContentLoaded', reRenderMath);
window.addEventListener('load', () => {
  reRenderMath();
  window.addEventListener('resize', () => { renderGraph(); });
});
