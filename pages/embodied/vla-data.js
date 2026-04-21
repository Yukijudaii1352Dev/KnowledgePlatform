// ================ VLA ALGORITHM DATA ================
// Updated: 2026-04-20 based on VLA_report_0420.md
// 12 core algorithms + 16 timeline-only entries = 28 total models

const ALGOS = [
  {
    id: 'rt1', num: 1, name: 'RT-1', fullName: 'Robotics Transformer 1',
    year: '2022.12', org: 'Google', parent: '—',
    paperUrl: 'https://arxiv.org/abs/2212.06817',
    graphCategory: 'autoregressive',
    route: '自回归',
    motivation: '首次验证大规模 Transformer 架构在真实机器人控制中的有效性，探索数据规模与任务泛化的关系',
    summary: 'RT-1 是 VLA 范式的奠基性工作，在 130K+ 真实机器人轨迹上训练 ~50M 参数的 Transformer，通过 FiLM 层融合语言指令与视觉特征，TokenLearner 压缩视觉 Token，实现 97% seen 任务成功率和 76% unseen 任务泛化。',
    keyPoints: [
      '~50M 参数，EfficientNet-B3 编码视觉，FiLM 层融合语言指令',
      'TokenLearner 将每帧 9×9×512 特征图压缩至 8 个 Token（序列长度降低 10 倍）',
      '11 维动作空间离散化为 256 bins，自回归生成动作 Token',
      '控制频率约 3-5Hz，在 130K+ 真实演示上训练，700+ 任务',
      '首次证明数据规模定律在机器人领域成立'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>传统机器人控制依赖人工设计的状态机和任务特定策略，每个新任务需从头设计，缺乏大规模数据集和泛化能力。NLP/CV 领域的成功表明，大规模数据+高容量 Transformer 能带来涌现式泛化。</p>
<h4>动机与目标</h4>
<p>验证"开放式任务无关训练+高容量架构"在机器人领域的可行性。系统性研究数据规模、模型规模与数据多样性对任务泛化的影响，探索机器人学习的 Scaling Law。</p>
<h4>基本方法</h4>
<p>将机器人控制建模为序列到序列的生成问题。给定连续 6 帧 RGB 图像和语言指令，自回归生成离散动作 Token。核心设计：EfficientNet-B3 编码视觉 → FiLM 层融合语言 → TokenLearner 压缩 Token → Decoder-only Transformer 输出 11 维离散动作。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>TokenLearner</strong>：通过学习的注意力权重将 81 个 Token 压缩为 8 个，实现 2.4 倍推理加速</li>
<li><strong>FiLM 调制层</strong>：语言嵌入生成仿射参数 \\(\\gamma, \\beta\\) 调制视觉特征，实现语义信息的早期注入</li>
<li><strong>动作离散化</strong>：11 维连续动作离散为 256 bins，转化为分类问题</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首次在 130K 真实轨迹、700+ 任务上训练 Transformer，seen 任务 97% 成功率，unseen 泛化 76%</li>
<li>系统验证数据规模与泛化正相关，开启 Robotics Foundation Model 方向</li>
<li>开源代码，为 RT-2、OpenVLA 奠定基础</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/rt1_architecture.png" alt="RT-1 Architecture" loading="lazy"><p class="img-caption">▲ RT-1 架构概览：EfficientNet-B3 视觉编码 → FiLM 语言融合 → TokenLearner 压缩 → Transformer 解码</p></div>
<h4>架构设计</h4>
<p>RT-1 采用三阶段架构：</p>
<ol>
<li><strong>视觉编码</strong>：EfficientNet-B3 处理 6 帧历史图像（300×300）</li>
<li><strong>语言融合</strong>：Universal Sentence Encoder 编码指令，通过 FiLM 层调制视觉特征</li>
<li><strong>动作生成</strong>：TokenLearner 压缩至 8 个 Token/帧，共 48 Token，8 层 Transformer 解码</li>
</ol>

<h4>FiLM 调制公式</h4>
<div class="formula-box">
$$\\text{FiLM}(F_v, e_L) = \\gamma(e_L) \\odot F_v + \\beta(e_L)$$
</div>
<p>其中 \\(F_v\\) 为视觉特征，\\(e_L\\) 为语言嵌入，\\(\\gamma, \\beta\\) 为学习的仿射参数。</p>

<h4>自回归动作生成</h4>
<div class="formula-box">
$$P(A|O,L) = \\prod_{t=1}^{T} P(a_t | a_{\\lt t}, O, L)$$
</div>

<h4>动作离散化（256 bins per dimension）</h4>
<div class="formula-box">
$$\\text{bin}(a^{(d)}) = \\lfloor \\frac{a^{(d)} - a_{\\min}}{a_{\\max} - a_{\\min}} \\times 255 \\rfloor$$
</div>

<h4>网络配置</h4>
<table class="compare-table" style="max-width:500px">
<thead><tr><th>组件</th><th>配置</th><th>参数量</th></tr></thead>
<tbody>
<tr><td>视觉编码器</td><td>EfficientNet-B3</td><td>12M</td></tr>
<tr><td>TokenLearner</td><td>8 tokens/frame</td><td>0.5M</td></tr>
<tr><td>Transformer</td><td>8层，dim=512</td><td>35M</td></tr>
<tr><td>总计</td><td>-</td><td>~50M</td></tr>
</tbody></table>

<h4>训练策略</h4>
<p>Adam 优化器，学习率 1e-4，Batch size 4096，训练步数 400K。130K+ 真实机器人轨迹。</p>`,
    advantage: '端到端序列建模',
    actionType: '256-bin 离散 Token',
    controlHz: '3-5Hz',
    openSource: '部分',
    extraMechanism: 'TokenLearner + FiLM',
    quiz: {
      q: 'RT-1 使用 TokenLearner 将每帧视觉特征压缩为 8 个 Token，这一设计相比直接使用 81 个 patch token（9×9）有什么优势？',
      options: [
        'A. 降低模型参数量',
        'B. 计算效率提升 ~100 倍（序列长度降低 10 倍，自注意力 O(n²)），且信息聚焦于任务相关区域',
        'C. 支持更多相机视角输入',
        'D. 提高动作离散化精度'
      ],
      answer: 1,
      explain: 'TokenLearner 将序列长度从 81×6=486 缩减至 8×6=48，Transformer 自注意力复杂度为 O(n²)，序列缩短约 10 倍意味着计算量降低约 100 倍。同时，TokenLearner 通过学习的注意力权重自适应选择任务相关区域，滤除无关背景。'
    },
    compareWith: {
      params: '~50M',
      action_repr: '256-bin 离散 Token',
      vision_encoder: 'EfficientNet-B3',
      language_model: 'Universal Sentence Encoder',
      control_freq: '3-5Hz',
      core_innovation: '首个大规模 Robotics Transformer，验证数据规模定律',
      known_issues: '参数量小，语义泛化有限'
    }
  },
  {
    id: 'rt2', num: 2, name: 'RT-2', fullName: 'Vision-Language-Action Models（确立 VLA 范式）',
    year: '2023.07', org: 'Google DeepMind', parent: 'RT-1',
    paperUrl: 'https://arxiv.org/abs/2307.15818',
    graphCategory: 'autoregressive',
    route: '自回归',
    motivation: '将 Web 规模视觉语言模型的常识推理能力迁移至机器人控制，实现开放词汇的语义泛化',
    summary: 'RT-2 正式确立 VLA 范式，基于 55B 参数的 PaLI-X 进行协同微调（50% Web + 50% 机器人数据），将动作编码为文本 Token（如 "128 241 53"），使机器人继承互联网级别的世界知识，涌现出名人识别、属性推理等能力。',
    keyPoints: [
      '55B 参数，PaLI-X / PaLM-E 骨干，首次提出 VLA 概念',
      '将 7 维动作编码为文本 Token 字符串，与语言输出统一',
      '协同微调（co-fine-tuning）：每 batch 混合 50% Web + 50% 机器人数据',
      '符号涌现：自动获得名人识别、属性推理、空间关系理解等能力',
      '未见物体泛化率 62%（RT-1 仅 32%），但闭源且推理延迟高（1-3Hz）'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>RT-1 的语义理解受限于机器人数据规模（130K），无法理解"把比苹果更大的物体放进篮子"等需要常识推理的指令。</p>
<h4>动机与目标</h4>
<p>核心问题：<strong>能否将 Web 规模 VLM 的常识推理能力迁移至机器人控制？</strong> 利用 VLM 在数十亿图文对上预训练获得的世界知识，保持原有能力不退化，同时新增动作生成能力。</p>
<h4>基本方法</h4>
<p>提出"Action-as-Text"——将 7 维动作离散化为 256 bin 后转换为数字字符串（如"128 241 53"），作为 VLM 的输出 Target。采用协同微调（Co-fine-tuning）：每 batch 混合 50% Web 数据 + 50% 机器人数据，防止灾难性遗忘。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>Action-as-Text 表示</strong>：动作编码为文本 Token，无需修改 VLM 架构</li>
<li><strong>协同微调</strong>：50/50 数据混合平衡新旧能力</li>
<li><strong>VLM Backbone</strong>：PaLI-X（55B）和 PaLM-E（12B）两种变体</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首次提出 VLA 概念，未见物体泛化率从 RT-1 的 32% 提升至 62%</li>
<li>观察到"符号涌现"——名人识别、数学推理、因果推断等能力自动获得</li>
<li>引入 Chain-of-Thought 推理，使机器人能分解复杂任务</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/rt2_overview.png" alt="RT-2 Overview" loading="lazy"><p class="img-caption">▲ RT-2 架构概览：VLM 骨干（PaLI-X / PaLM-E）+ 动作 Token 化统一输出</p></div>
<h4>核心创新：动作 Token 化</h4>
<p>RT-2 的关键洞察——将机器人动作视为特殊的"语言"：</p>
<ul>
<li>7 维连续动作 → 离散化为 256 个 bin → 映射为 VLM 词表中的数字</li>
<li>动作序列以自然语言形式输出，如 <code>"128 241 53 200 114 90 1"</code></li>
</ul>

<h4>联合训练目标</h4>
<div class="formula-box">
$$\\mathcal{L} = \\lambda_{web} \\mathcal{L}_{VLM}(D_{web}) + \\lambda_{robot} \\mathcal{L}_{VLA}(D_{robot})$$
</div>

<h4>动作预测损失</h4>
<div class="formula-box">
$$\\mathcal{L}_{VLA} = -\\sum_{t=1}^{7} \\log P(a_t | a_{\\lt t}, I, L; \\theta)$$
</div>

<h4>语义涌现案例</h4>
<ul>
<li>"把果汁移到斯蒂芬·库里旁边" — 需要名人识别</li>
<li>"拿起看起来已经灭绝的动物" — 需要常识推理</li>
<li>"把红色物体放到与它颜色匹配的碗里" — 需要属性推理</li>
</ul>

<h4>训练策略</h4>
<p>协同微调每 batch 50% Web + 50% 机器人数据，学习率 1e-5，训练 100K 步。两种变体：RT-2-PaLI-X (55B) 和 RT-2-PaLM-E (12B)。</p>`,
    advantage: '继承 VLM 常识推理',
    actionType: '256-bin 文本 Token',
    controlHz: '1-3Hz',
    openSource: '否',
    extraMechanism: 'PaLI-X 骨干 + 协同微调',
    quiz: {
      q: 'RT-2 采用协同微调策略，在每个 batch 中混合 50% Web 数据和 50% 机器人数据。如果完全使用机器人数据微调，会导致什么问题？',
      options: [
        'A. 训练速度变慢',
        'B. 灾难性遗忘——模型丧失预训练的 Web 规模知识（物体识别、常识推理等）',
        'C. 模型参数量增加',
        'D. 需要更多 GPU'
      ],
      answer: 1,
      explain: '完全使用机器人数据微调会导致灾难性遗忘（Catastrophic Forgetting），模型在适应动作生成的过程中逐渐丧失 VLM 预训练的知识。协同微调通过持续在 Web 数据上保持梯度更新，确保"不忘记"原有语义能力。'
    },
    compareWith: {
      params: '55B',
      action_repr: '256-bin 文本 Token',
      vision_encoder: 'PaLI-X 内置 ViT',
      language_model: 'PaLM-E',
      control_freq: '1-3Hz',
      core_innovation: '确立 VLA 范式，Web 知识迁移至机器人控制',
      known_issues: '闭源，推理延迟高，离散化损失精度'
    }
  },
  {
    id: 'diffpolicy', num: 3, name: 'Diffusion Policy', fullName: '扩散策略（开创扩散路线）',
    year: '2023.03', org: 'Columbia / Toyota / MIT', parent: '—',
    paperUrl: 'https://arxiv.org/abs/2303.04137',
    graphCategory: 'diffusion',
    route: '扩散',
    motivation: '将扩散模型引入机器人动作生成，解决传统模仿学习难以处理的多峰动作分布问题',
    summary: 'Diffusion Policy 开创性地将扩散模型引入机器人策略学习，通过条件去噪过程从高斯噪声中迭代恢复目标动作轨迹，天然支持多模态分布建模。在 12 个任务上平均超越 SOTA 46.9%，引用超 2700 次，成为后续 VLA 动作头的标准选择。',
    keyPoints: [
      '核心：将动作生成建模为条件去噪过程（DDPM）',
      'Action Chunk：一次性预测未来 \\(T_a\\) 步动作（通常 16 步）',
      'Receding Horizon：执行前 \\(T_p\\) 步后重新规划',
      '两种架构：U-Net（FiLM 条件）或 DiT（Cross-Attention）',
      '训练 100-1000 步，DDIM 加速推理至 10-50 步，延迟 100-500ms'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>传统模仿学习将策略建模为确定性映射或简单高斯分布，无法处理多峰性——同一状态可能存在多种合理动作（如左/右绕行）。单峰分布会"平均"为无效的中间动作。</p>
<h4>动机与目标</h4>
<p>将扩散模型强大的分布建模能力引入机器人策略学习，使策略能表示任意复杂的动作分布，天然处理多模态问题。</p>
<h4>基本方法</h4>
<p>将动作生成建模为条件去噪过程：从纯高斯噪声开始，迭代去噪恢复目标动作轨迹。引入两个关键设计：<strong>Action Chunking</strong>——一次预测未来 \\(T_a\\) 步动作轨迹；<strong>Receding Horizon</strong>——执行前 \\(T_p\\) 步后重新规划。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>噪声预测网络 \\(\\epsilon_\\theta\\)</strong>：U-Net（低维状态）或 Transformer（视觉输入）两种架构</li>
<li><strong>DDIM 加速</strong>：将采样从 100 步减少到 10 步，延迟降至 ~50ms</li>
<li><strong>Action Chunking</strong>：长轨迹规划减少短视性，块内动作联合生成保证时序连贯</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首次将 DDPM 应用于机器人策略，12 任务平均超越 SOTA 46.9%</li>
<li>Push-T 任务从 IBC 的 25% 提升至 93%</li>
<li>Action Chunking + Receding Horizon 范式被 ACT、Octo、π0 广泛采用</li>
<li>引用超 2700+，成为机器人学习最高引用论文之一</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/diffusion_policy_overview.png" alt="Diffusion Policy Overview" loading="lazy"><p class="img-caption">▲ Diffusion Policy 概览：条件去噪过程从高斯噪声迭代恢复目标动作轨迹</p></div>
<h4>前向扩散过程</h4>
<div class="formula-box">
$$q(A^k | A^0) = \\mathcal{N}(A^k;\\; \\sqrt{\\bar{\\alpha}_k}\\, A^0,\\; (1-\\bar{\\alpha}_k)I)$$
</div>
<p>即 \\(A^k = \\sqrt{\\bar{\\alpha}_k}\\, A^0 + \\sqrt{1-\\bar{\\alpha}_k}\\, \\epsilon\\)，其中 \\(\\bar{\\alpha}_k = \\prod_{i=1}^{k} \\alpha_i\\) 为累积噪声调度。</p>

<h4>训练目标（噪声预测）</h4>
<div class="formula-box">
$$\\mathcal{L}_{MSE} = \\mathbb{E}_{A^0, \\epsilon, k}\\left[\\|\\epsilon - \\epsilon_\\theta(A^k, s, k)\\|^2\\right]$$
</div>

<h4>DDPM 采样公式</h4>
<div class="formula-box">
$$A^{k-1} = \\frac{1}{\\sqrt{\\alpha_k}}\\left(A^k - \\frac{\\beta_k}{\\sqrt{1-\\bar{\\alpha}_k}}\\epsilon_\\theta(A^k, s, k)\\right) + \\sigma_k z$$
</div>

<h4>DDIM 加速采样</h4>
<div class="formula-box">
$$A^{k-1} = \\sqrt{\\bar{\\alpha}_{k-1}} \\left( \\frac{A^k - \\sqrt{1-\\bar{\\alpha}_k}\\, \\epsilon_\\theta}{\\sqrt{\\bar{\\alpha}_k}} \\right) + \\sqrt{1-\\bar{\\alpha}_{k-1}}\\, \\epsilon_\\theta$$
</div>
<p>可将 1000 步训练缩减至 10-50 步推理。</p>

<h4>关键超参数</h4>
<p>扩散步数 \\(K=100\\)（训练），\\(K=10\\)（DDIM 推理）；动作块长度 \\(T_a=16\\)，执行长度 \\(T_p=8\\)。</p>`,
    advantage: '天然建模多模态动作分布',
    actionType: '连续扩散生成',
    controlHz: '10-30Hz',
    openSource: '是',
    extraMechanism: 'U-Net/DiT + DDIM 加速',
    quiz: {
      q: 'Diffusion Policy 使用 DDIM 加速将推理步数从 100 步减少到 10 步。若使用原始 DDPM 采样，在 50Hz 控制频率下，每步去噪的时间预算是多少？',
      options: [
        'A. 2ms',
        'B. 0.2ms',
        'C. 20ms',
        'D. 200ms'
      ],
      answer: 1,
      explain: '50Hz 意味着每个动作需在 20ms 内完成。DDPM 100 步 → 每步 20ms/100 = 0.2ms，极为苛刻。DDIM 10 步 → 每步 2ms，在现代 GPU 上可行。这就是 DDIM 加速的实际意义。'
    },
    compareWith: {
      params: '~50M',
      action_repr: '连续扩散生成',
      vision_encoder: 'ResNet-18 / ViT',
      language_model: '外部编码器',
      control_freq: '10-30Hz',
      core_innovation: '开创扩散策略路线，引用 2700+',
      known_issues: '推理需多步去噪，延迟 100-500ms'
    }
  },
  {
    id: 'act', num: 4, name: 'ACT', fullName: 'Action Chunking with Transformers',
    year: '2023.04', org: 'Stanford / Berkeley', parent: '—',
    paperUrl: 'https://arxiv.org/abs/2304.13705',
    graphCategory: 'diffusion',
    route: 'CVAE',
    motivation: '通过动作分块和 CVAE 解决行为克隆的累积误差和多模态性问题，在极少数据下实现高精度双臂操作',
    summary: 'ACT 开创性地提出动作分块机制——一次预测未来 k=100 步动作（4 秒@25Hz），配合 CVAE 架构学习动作"意图"隐变量 z 和 Temporal Ensembling 平滑执行，仅需 50 个高质量演示即可在 ALOHA 双臂系统上达 80-90% 成功率。',
    keyPoints: [
      '动作分块：一次预测未来 k=100 步（4 秒@25Hz），减少累积误差',
      'CVAE 架构：编码器 \\(q(z|s,a)\\) 学习动作意图，解码器 \\(p(a|s,z)\\) 生成动作',
      'Temporal Ensembling：指数加权平均消除执行抖动',
      '数据效率极高：50 个演示即可达 80-90% 成功率',
      '控制频率 50Hz，典型应用：ALOHA 双臂穿线（96%）、转移立方体（92%）'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>双臂精细操作（穿线、插销）要求极高的数据效率（~50 演示）、动作平滑性（对抖动敏感）和长程规划（非马尔可夫性）。单步预测存在复合误差问题。</p>
<h4>动机与目标</h4>
<p>设计能从极少量演示学习复杂双臂操作的高效算法：通过 Action Chunking 一次预测长序列减少复合误差，CVAE 学习动作"风格"变量，Temporal Ensembling 平滑执行。</p>
<h4>基本方法</h4>
<p>CVAE 策略：编码器将观测和动作序列压缩为隐变量 \\(z\\)（动作"风格"），解码器根据 \\(z\\) 和观测重建动作序列。训练时从后验采样 \\(z\\)，推理时设 \\(z=0\\)。Action Chunking 一次预测 k=100 步（4 秒@25Hz）。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>CVAE 编码器</strong>：4 层 Transformer，输出 32 维隐变量 \\(z\\) 的后验分布</li>
<li><strong>CVAE 解码器</strong>：6 层 Transformer，Cross-Attention 融合视觉信息</li>
<li><strong>Temporal Ensembling</strong>：对重叠预测指数加权平均，消除块边界不连续</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>50 个演示即达 80-90% 成功率，穿线任务 96% 成功率</li>
<li>设计低成本双臂遥操作平台 ALOHA（~20K 美元）</li>
<li>Action Chunking 思想被 Diffusion Policy、π0 广泛采用</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/act_architecture.png" alt="ACT Architecture" loading="lazy"><p class="img-caption">▲ ACT 架构：CVAE 编码器学习动作意图隐变量 z，解码器生成 k 步动作序列</p></div>
<h4>CVAE 损失函数</h4>
<div class="formula-box">
$$\\mathcal{L}_{ACT} = \\underbrace{\\|a_{1:k} - \\hat{a}_{1:k}\\|^2}_{\\text{重构损失}} + \\beta \\cdot \\underbrace{D_{KL}(q_\\phi(z|a,o) \\| p(z))}_{\\text{KL 正则化}}$$
</div>
<p>其中 \\(p(z) = \\mathcal{N}(0, I)\\)，\\(\\beta \\in [0.01, 0.1]\\) 平衡重构与正则化。</p>

<h4>Temporal Ensembling</h4>
<div class="formula-box">
$$a_t^{exec} = \\frac{\\sum_{i} w_i \\cdot \\hat{a}_t^{(i)}}{\\sum_i w_i}, \\quad w_i = \\exp(-\\lambda \\cdot \\text{age}_i)$$
</div>
<p>对来自不同时间步的重叠预测加权平均，\\(\\lambda\\) 控制衰减速度。</p>

<h4>训练与推理对比</h4>
<ul>
<li><strong>训练</strong>：编码器接收 \\((s,a)\\) → 采样 \\(z \\sim q(z|s,a)\\) → 解码器重建 \\(a\\)</li>
<li><strong>推理</strong>：不使用编码器 → 采样 \\(z \\sim \\mathcal{N}(0,I)\\) → 解码器生成 \\(a\\)</li>
</ul>

<h4>网络配置</h4>
<table class="compare-table" style="max-width:500px">
<thead><tr><th>组件</th><th>配置</th></tr></thead>
<tbody>
<tr><td>视觉编码器</td><td>ResNet-18</td></tr>
<tr><td>CVAE 编码器</td><td>4 层 Transformer</td></tr>
<tr><td>CVAE 解码器</td><td>6 层 Transformer</td></tr>
<tr><td>潜在维度</td><td>d_z = 32</td></tr>
<tr><td>动作块长度</td><td>k = 100（4 秒@25Hz）</td></tr>
</tbody></table>`,
    advantage: 'CVAE + 动作分块',
    actionType: '连续分块（k=100）',
    controlHz: '50Hz',
    openSource: '是',
    extraMechanism: '动作分块 + 时序集成',
    quiz: {
      q: 'ACT 中 CVAE 的 KL 散度正则化系数 β 如果设置过大，会导致什么问题？',
      options: [
        'A. 训练速度变慢',
        'B. 后验坍塌——z 不再携带动作信息，解码器退化为仅依赖观测的条件模型',
        'C. 模型参数量增加',
        'D. 动作维度不匹配'
      ],
      answer: 1,
      explain: 'β 过大会迫使编码器输出与先验完全相同的分布（q ≈ p），此时 z 不携带任何动作信息，解码器只能依赖观测 o，丧失了捕获多模态风格的能力，即后验坍塌（Posterior Collapse）。'
    },
    compareWith: {
      params: '~30M',
      action_repr: '连续分块（k=100）',
      vision_encoder: 'ResNet-18',
      language_model: '无（状态输入）',
      control_freq: '50Hz',
      core_innovation: '动作分块 + CVAE + 时序集成',
      known_issues: '对数据质量要求高'
    }
  },
  {
    id: 'openvla', num: 5, name: 'OpenVLA', fullName: '开源视觉-语言-动作模型',
    year: '2024.06', org: 'Stanford / UC Berkeley', parent: 'RT-2',
    paperUrl: 'https://arxiv.org/abs/2406.09246',
    graphCategory: 'autoregressive',
    route: '自回归',
    motivation: '构建开源、高效的 VLA 基座模型，使 7B 参数超越 55B 的 RT-2-X',
    summary: 'OpenVLA 是当前最流行的开源 VLA 标杆，基于 Llama-2 7B 骨干，融合 DINOv2（空间）+ SigLIP（语义）双视觉编码器，在 OXE 970K 轨迹上训练，性能超越闭源 RT-2-X 达 16.5%。支持 LoRA 高效微调（仅 1.4% 参数），引用 680+。',
    keyPoints: [
      '7.6B 参数，Llama-2 7B 骨干，首个主流开源 VLA',
      'DINOv2（空间几何）+ SigLIP（语义理解）双视觉编码器互补融合',
      '在 OXE 数据集 970K 轨迹上预训练',
      'LoRA 微调仅需 ~100M 参数（1.4%），1×A100 即可，4-8h',
      '零样本成功率 64%，LoRA 微调后 86%，超越 RT-2-X 16.5%'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>RT-2 展示了 VLA 的强大潜力，但闭源（55B 参数和训练数据均未开源）且参数冗余，限制了技术的广泛应用。</p>
<h4>动机与目标</h4>
<p>核心问题：<strong>能否用 1/7 的参数超越 RT-2？</strong> 构建首个完全开源的 VLA 基座模型，基于开源 VLM（Llama-2）实现 7B 参数 VLA，支持 LoRA 高效微调。</p>
<h4>基本方法</h4>
<p>基于 Prismatic-7B VLM，引入<strong>双流视觉编码器</strong>——SigLIP 负责语义理解，DINOv2 负责空间细节。特征通过 MLP 投影后拼接输入 Llama-2。动作继承 RT-2 的 Action-as-Text 方案。在 OXE 970K 轨迹上训练。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>双流视觉编码器</strong>：SigLIP（语义，"是什么"）+ DINOv2（空间，"在哪里"），互补覆盖</li>
<li><strong>LoRA 高效微调</strong>：仅训练 ~1% 参数（rank=32），1×A100 10-15h 完成适配</li>
<li><strong>统一动作空间</strong>：7 维（6 维末端位姿 + 1 维夹爪），通过归一化跨机器人迁移</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首个完全开源 7B VLA，超越 55B RT-2-X 16.5%</li>
<li>零样本成功率 64%，LoRA 微调后 86%</li>
<li>证明"小参数+大数据+好架构"能超越大模型</li>
<li>成为 2024 年开源 VLA 性能标杆（引用 680+）</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/openvla_architecture.png" alt="OpenVLA Architecture" loading="lazy"><p class="img-caption">▲ OpenVLA 架构：DINOv2 + SigLIP 双视觉编码器 → MLP 投影 → Llama-2 7B 自回归解码</p></div>
<h4>三阶段架构</h4>
<ol>
<li><strong>双视觉编码</strong>：DINOv2（空间几何特征："在哪里"）+ SigLIP（语义特征："是什么"）</li>
<li><strong>MLP 投影</strong>：将视觉 Token 映射至 LLM 嵌入空间</li>
<li><strong>自回归解码</strong>：[视觉Token] + [语言指令Token] → Llama-2 7B → 256-bin 动作Token</li>
</ol>

<h4>自回归动作生成</h4>
<div class="formula-box">
$$P(A|I, L) = \\prod_{t=1}^{7} P(a_t | a_{\\lt t}, I, L; \\theta)$$
</div>

<h4>LoRA 低秩分解</h4>
<div class="formula-box">
$$W' = W + \\Delta W = W + BA, \\quad B \\in \\mathbb{R}^{d \\times r}, A \\in \\mathbb{R}^{r \\times k}$$
</div>
<p>其中 \\(r=32\\) 为低秩维度。全量微调 7B (100%): 8×A100, 24-48h；LoRA: ~100M (1.4%): 1×A100, 4-8h。</p>

<h4>为什么用双视觉编码器？</h4>
<ul>
<li><strong>DINOv2</strong>：自监督学习，擅长空间几何特征（物体边界、深度关系）— "在哪里"</li>
<li><strong>SigLIP</strong>：对比学习，擅长语义特征（物体类别、属性）— "是什么"</li>
<li>机器人操作同时需要"在哪里"和"是什么"，双编码器互补融合</li>
</ul>`,
    advantage: '继承 LLM 语义推理 + 双视觉编码',
    actionType: '256-bin 离散 Token',
    controlHz: '5-10Hz',
    openSource: '是',
    extraMechanism: 'DINOv2 + SigLIP + LoRA',
    quiz: {
      q: 'OpenVLA 融合 DINOv2 和 SigLIP 两个视觉编码器的设计动机是什么？',
      options: [
        'A. 单纯增加参数量',
        'B. DINOv2 擅长空间几何、SigLIP 擅长语义，两者互补覆盖"在哪里"和"是什么"',
        'C. 降低推理延迟',
        'D. 减少训练数据需求'
      ],
      answer: 1,
      explain: 'DINOv2 通过自监督学习擅长提取空间几何特征（物体边界、深度），SigLIP 通过对比学习擅长提取语义特征（物体类别、属性）。机器人操作同时需要空间精度和语义理解，双编码器融合兼具两者。'
    },
    compareWith: {
      params: '7.6B',
      action_repr: '256-bin 离散 Token',
      vision_encoder: 'DINOv2 + SigLIP',
      language_model: 'Llama-2 7B',
      control_freq: '5-10Hz',
      core_innovation: '开源 VLA 标杆 + 双视觉编码 + LoRA',
      known_issues: '离散化损失动作精度'
    }
  },
  {
    id: 'octo', num: 6, name: 'Octo', fullName: '开源通用机器人策略',
    year: '2024.05', org: 'UC Berkeley', parent: 'Diffusion Policy',
    paperUrl: 'https://arxiv.org/abs/2405.12213',
    graphCategory: 'diffusion',
    route: '扩散',
    motivation: '构建轻量级开源通用策略，支持多种机器人平台即插即用微调',
    summary: 'Octo 是首个开源通用机器人策略基础模型，93M 参数的 Transformer 骨干搭配轻量扩散头，通过 Readout Token 机制灵活处理多模态输入，在 800K 轨迹上预训练，微调仅需 <1h 和 <100 个演示。',
    keyPoints: [
      '参数规模：27M (Small) / 93M (Base)，轻量级通用策略',
      'Readout Token 机制：仅 attend 历史观测，保持因果性，动态提取任务相关特征',
      'Transformer 单次前向传播 + 轻量扩散头生成动作块',
      '800K 轨迹预训练，微调仅需 <1h 和 <100 个演示',
      '在 WidowX、Franka、Allegro Hand 等 9 种机器人上验证'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>大多数机器人学习模型存在"平台锁定"——针对特定硬件训练的模型难以迁移。2024 年前的开源策略要么参数量过小，要么仅支持特定输入模态。</p>
<h4>动机与目标</h4>
<p>构建轻量级（100M 以下）、开源、通用的机器人策略，支持多种平台即插即用微调。微调仅需 <1h 和 <100 个演示。</p>
<h4>基本方法</h4>
<p>Transformer 骨干 + 轻量扩散头。核心创新是 <strong>Readout Token</strong>——在输入序列中插入特殊"读出"Token，仅 attend 到历史观测（保持因果性），输出嵌入作为扩散头条件。设计强调模块化：视觉/语言编码器、Transformer、动作头可独立替换。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>Readout Token</strong>：保持因果性的特征聚合，支持灵活的下游适配</li>
<li><strong>轻量扩散头</strong>：仅 3 层 MLP（13M），重型特征提取由 Transformer 完成</li>
<li><strong>灵活输入适配</strong>：支持任意数量相机、可选语言/目标图像</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首个轻量级（93M）开源通用策略，9 种机器人平台验证</li>
<li>微调 <1h、<100 演示即可达专用模型性能</li>
<li>Readout Token 为多模态 Transformer 下游适配提供通用方案</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/octo_architecture.png" alt="Octo Architecture" loading="lazy"><p class="img-caption">▲ Octo 架构：Transformer + Readout Token + 轻量扩散头</p></div>
<h4>架构设计</h4>
<ol>
<li><strong>视觉编码</strong>：ViT 处理多相机输入</li>
<li><strong>Readout Token</strong>：通过 Cross-Attention 从 ViT 特征中动态提取任务相关信息</li>
<li><strong>条件融合</strong>：语言指令通过 T5 编码，与视觉 Token 拼接</li>
<li><strong>动作生成</strong>：扩散头（Diffusion Head）生成连续动作序列</li>
</ol>

<h4>Readout Token 机制</h4>
<ul>
<li>仅 attend 到历史观测，不被其他 Token attend（保持因果性）</li>
<li>输出嵌入 \\(h_{readout}\\) 送入轻量扩散头</li>
</ul>

<h4>扩散头训练损失</h4>
<div class="formula-box">
$$\\mathcal{L} = \\mathbb{E}_{k, \\epsilon}\\left[\\|\\epsilon - \\epsilon_\\theta(A^k, h_{readout}, k)\\|^2\\right]$$
</div>

<h4>网络配置</h4>
<table class="compare-table" style="max-width:500px">
<thead><tr><th>组件</th><th>配置</th><th>参数量</th></tr></thead>
<tbody>
<tr><td>视觉编码器</td><td>CNN Patch Encoder</td><td>15M</td></tr>
<tr><td>Transformer</td><td>12 层，dim=768</td><td>65M</td></tr>
<tr><td>扩散头</td><td>3 层 MLP</td><td>13M</td></tr>
<tr><td>总计</td><td>-</td><td>93M</td></tr>
</tbody></table>`,
    advantage: 'Readout Token 动态特征提取',
    actionType: '连续扩散生成',
    controlHz: '10-20Hz',
    openSource: '是',
    extraMechanism: 'ViT + Readout Token + T5',
    quiz: {
      q: 'Octo 的 Readout Token 为什么需要保持"仅 attend 到历史观测，不被其他 Token attend"的因果性？',
      options: [
        'A. 减少计算量',
        'B. 避免信息泄露——防止未来信息影响 Readout Token 的表征',
        'C. 支持多语言输入',
        'D. 提高动作精度'
      ],
      answer: 1,
      explain: '如果 Readout Token 被未来时间步 attend，其表征将包含未来信息，导致训练（teacher forcing）与推理（自回归）不一致。单向 attention 确保聚合的是"到目前为止的全部历史信息"，符合决策因果逻辑。'
    },
    compareWith: {
      params: '93M (Base)',
      action_repr: '连续扩散生成',
      vision_encoder: 'ViT-B/16',
      language_model: 'T5',
      control_freq: '10-20Hz',
      core_innovation: 'Readout Token + 轻量扩散头',
      known_issues: '参数小，语义推理有限'
    }
  },
  {
    id: 'rdt1b', num: 7, name: 'RDT-1B', fullName: '扩散 Transformer 双臂策略',
    year: '2024.10', org: '清华大学 / 上海 AI Lab', parent: 'Diffusion Policy',
    paperUrl: 'https://arxiv.org/abs/2410.07864',
    graphCategory: 'diffusion',
    route: '扩散',
    motivation: '构建首个 10 亿参数级扩散基座模型，探索扩散策略的 Scaling Law，专为双臂操作优化',
    summary: 'RDT-1B 是 1.2B 参数的 Diffusion Transformer（DiT），引入物理可解释的统一动作空间和交替条件注入机制，使不同模态在不同层深度融合。在双臂折叠衣物任务上成功率 93%，超越 Octo 31 个百分点。',
    keyPoints: [
      '1.2B 参数 DiT 架构，首个十亿级扩散基座模型',
      '统一物理意义动作空间：14 维双臂表示（末端位姿 + 夹爪 ×2）',
      '交替条件注入：视觉/语言/本体感觉在不同层交替融合，避免特征干扰',
      '46 个数据集、多种机器人形态上预训练',
      '训练 1000 步 → DDIM 推理 50 步，控制频率 6Hz'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>2024 年前扩散策略模型参数普遍 <100M，难以利用大规模预训练的 Scaling 效应。双臂操作对策略要求更高：14+ 维动作空间，复杂协调模式。</p>
<h4>动机与目标</h4>
<p>构建首个 <strong>10 亿参数级扩散基座模型</strong>，探索扩散策略的 Scaling Law。设计统一物理意义动作空间实现跨机器人预训练。</p>
<h4>基本方法</h4>
<p>采用 Diffusion Transformer（DiT）——扩散模型 + Transformer 结合。核心创新是<strong>统一物理意义动作空间</strong>：不同机器人的控制指令映射到语义一致的表示（末端位移+旋转+夹爪），使模型学习跨形态的通用运动模式。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>DiT 骨干</strong>：24 层 Transformer，AdaLN 注入时间步，Cross-Attention 融合条件</li>
<li><strong>统一动作空间</strong>：128 维向量，物理可解释（末端位姿+夹爪+基座+预留）</li>
<li><strong>交替条件注入</strong>：视觉/语言/本体感觉在不同层交替融合，避免模态干扰</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首个 1.2B 参数扩散基座，46 个数据集预训练</li>
<li>双臂折叠衣物 93% 成功率，超越 Octo 31 个百分点</li>
<li>验证扩散策略的 Scaling Law：更大模型+更多数据=更好性能</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/rdt1b_architecture.png" alt="RDT-1B Architecture" loading="lazy"><p class="img-caption">▲ RDT-1B 架构：1.2B DiT + 统一物理动作空间 + 交替条件注入</p></div>
<h4>DiT 去噪过程</h4>
<div class="formula-box">
$$A^{k-1} = \\text{DiT}(A^k, k, c), \\quad c = [h_{vision}, h_{language}, h_{state}]$$
</div>

<h4>统一动作空间编码</h4>
<div class="formula-box">
$$a_{unified} = T_{robot}(a_{raw}), \\quad T_{robot} \\in \\{\\text{末端位姿}, \\text{关节角}, \\text{夹爪}\\}$$
</div>
<ul>
<li>维度 1-3：末端位置 (xyz)</li>
<li>维度 4-6：末端姿态（欧拉角）</li>
<li>维度 7：夹爪开合 [0, 1]</li>
<li>维度 8-14：另一臂，同上</li>
</ul>

<h4>交替条件注入</h4>
<ul>
<li>Layer 1: 注入视觉 → Self-Attention</li>
<li>Layer 2: 注入语言 → Self-Attention</li>
<li>Layer 3: 注入本体感觉 → Self-Attention</li>
<li>...（交替重复，避免模态间干扰）</li>
</ul>

<h4>网络配置</h4>
<table class="compare-table" style="max-width:500px">
<thead><tr><th>组件</th><th>配置</th><th>参数量</th></tr></thead>
<tbody>
<tr><td>视觉编码器</td><td>SigLIP-So400M</td><td>400M</td></tr>
<tr><td>DiT 骨干</td><td>24 层，dim=1536</td><td>1.2B</td></tr>
<tr><td>总计</td><td>-</td><td>~1.6B</td></tr>
</tbody></table>`,
    advantage: '物理可解释统一动作空间',
    actionType: '连续扩散（DiT）',
    controlHz: '6Hz',
    openSource: '是',
    extraMechanism: '交替条件注入 + T5-XXL',
    quiz: {
      q: 'RDT-1B 的"统一物理意义动作空间"如何帮助跨机器人泛化？',
      options: [
        'A. 增加模型参数量',
        'B. 将不同机器人的控制指令映射到语义一致的物理空间（如末端位移+旋转+夹爪），学习通用运动模式',
        'C. 减少训练数据需求',
        'D. 提高推理速度'
      ],
      answer: 1,
      explain: '不同机器人原始动作空间差异大（关节角 vs 末端位姿，不同维度和范围）。统一到物理可解释表示（末端位移+旋转+夹爪）后，模型能学到跨形态的通用运动模式，而非特定机器人的控制信号。'
    },
    compareWith: {
      params: '1.2B',
      action_repr: '连续扩散（DiT）',
      vision_encoder: 'SigLIP-So400M',
      language_model: 'T5-XXL',
      control_freq: '6Hz',
      core_innovation: '十亿级 DiT + 统一动作空间 + 交替注入',
      known_issues: '需多卡训练，推理延迟中等'
    }
  },
  {
    id: '3dda', num: 8, name: '3D Diffuser Actor', fullName: '3D 场景表征扩散策略',
    year: '2024.02', org: 'CMU', parent: 'Diffusion Policy',
    paperUrl: 'https://arxiv.org/abs/2402.10885',
    graphCategory: 'diffusion',
    route: '扩散',
    motivation: '将显式 3D 场景表征引入扩散策略，增强空间理解和精细操作能力',
    summary: '3D Diffuser Actor 首次将显式 3D 场景表征引入扩散策略，融合 RGB-D 构建点云，通过 3D 相对位置注意力在 Transformer 中编码空间结构，直接在 SE(3) 空间去噪预测末端位姿轨迹。在 RLBench SOTA 提升 18.1%（多视角）、13.1%（单视角），CALVIN 零样本泛化 +9%。',
    keyPoints: [
      '融合 RGB-D 构建 3D 点云表征，每点携带位置+外观特征',
      '3D Relative Position Attention：在自注意力中编码点间 3D 空间关系',
      '直接在 SE(3) 空间去噪，预测末端位姿（平移+旋转）轨迹',
      'RLBench SOTA +18.1%（多视角），+13.1%（单视角），CALVIN +9%',
      '仅需少量演示，真实 Franka 机器人完成精细操作'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>大多数 VLA 模型仅使用 2D RGB 图像作为视觉输入，缺乏显式 3D 空间推理能力。虽然 2D 特征能隐式编码一定深度信息，但在需要精确 3D 定位的任务（如将销钉插入孔中、堆叠积木）上表现欠佳。此外，2D 表征对视角变化敏感——同一场景从不同角度观察，2D 特征差异很大，但 3D 结构是不变的。</p>

<h4>动机与目标</h4>
<p>核心动机是将<strong>显式 3D 场景表征</strong>引入扩散策略，增强空间理解和精细操作能力。具体目标包括：（1）融合 RGB 和深度信息构建 3D 点云表征；（2）设计 3D 相对位置注意力，在 Transformer 中编码空间结构；（3）直接在 SE(3) 空间中去噪，预测末端位姿的 3D 轨迹。</p>

<h4>基本方法</h4>
<p>首先使用 RGB-D 图像构建场景的 3D 点云表征，每个点携带位置（xyz）和外观（RGB 特征）信息。然后将扩散策略的去噪过程改造为 3D 空间操作：噪声动作轨迹表示为 SE(3) 中的位姿序列，去噪网络预测 3D 平移和旋转的残差。核心创新是 <strong>3D Relative Position Attention</strong>——在计算自注意力时，不仅考虑 Token 的语义相似性，还考虑 3D 空间的相对位置关系。</p>

<h4>关键模块设计</h4>
<ul>
<li><strong>3D 场景表征</strong>：从 RGB-D 图像反投影到 3D 空间得到点云，通过 PointNet++ 编码，下采样至 1024 点。</li>
<li><strong>3D Denoising Transformer</strong>：在注意力计算中加入 3D 相对位置偏置 \\(R_{ij} = \\text{MLP}(p_i - p_j)\\)。</li>
<li><strong>SE(3) 动作表示</strong>：动作为末端位姿序列 \\(a = (t, R) \\in SE(3)\\)，去噪网络预测位姿残差。</li>
</ul>

<h4>核心贡献</h4>
<ul>
<li>首次将显式 3D 场景表征引入扩散策略，RLBench SOTA +18.1%（多视角）、+13.1%（单视角）</li>
<li>CALVIN 基准零样本场景泛化 +9%</li>
<li>证明 3D 表征优于 2D，尤其在需要精确深度估计的任务上</li>
<li>在真实 Franka 机器人上仅需少量演示即可完成精细操作</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/3d_diffuser_actor.png" alt="3D Diffuser Actor" loading="lazy"><p class="img-caption">▲ 3D Diffuser Actor：RGB-D → 3D 点云 → 3D Denoising Transformer → SE(3) 轨迹</p></div>
<h4>完整算法流程</h4>
<ol>
<li><strong>场景构建</strong>：获取 RGB-D 图像 → 相机参数反投影 → 3D 点云 → FPS 下采样至 1024 点</li>
<li><strong>去噪训练</strong>：采样真实动作轨迹 \\(A^0 \\in SE(3)^T\\) → 添加噪声 → 3D Transformer 预测残差 → MSE 损失</li>
<li><strong>推理</strong>：初始化纯噪声轨迹 → DDIM 10 步去噪 → 输出末端位姿序列</li>
</ol>

<h4>3D 相对位置注意力</h4>
<div class="formula-box">
$$\\text{Attn}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T + R_{3D}}{\\sqrt{d}}\\right)V$$
</div>
<p>其中 \\(R_{3D}^{(i,j)} = \\text{MLP}(p_i - p_j)\\)，\\(p_i, p_j \\in \\mathbb{R}^3\\) 为 3D 坐标。</p>

<h4>SE(3) 动作表示</h4>
<div class="formula-box">
$$a = (t, R) \\in SE(3), \\quad t \\in \\mathbb{R}^3,\\; R \\in SO(3)$$
</div>
<p>旋转使用 6D 表示（Gram-Schmidt 正交化）：\\(R = \\text{GS}([r_1, r_2])\\)。</p>

<h4>损失函数</h4>
<p>分别对平移和旋转计算损失：</p>
<div class="formula-box">
$$\\mathcal{L} = \\|t^0 - \\hat{t}^0\\|_2^2 + \\lambda_R \\arccos\\left(\\frac{\\text{tr}(R^0 (\\hat{R}^0)^T) - 1}{2}\\right)$$
</div>
<p>其中 \\(\\lambda_R = 0.1\\)。</p>

<h4>网络配置</h4>
<table class="compare-table" style="max-width:500px">
<thead><tr><th>组件</th><th>配置</th><th>参数量</th></tr></thead>
<tbody>
<tr><td>点云编码器</td><td>PointNet++ 变体</td><td>15M</td></tr>
<tr><td>3D Transformer</td><td>8 层，dim=256</td><td>40M</td></tr>
<tr><td>总计</td><td>-</td><td>~60M</td></tr>
</tbody></table>

<h4>训练策略</h4>
<p>DDIM 10 步推理，点云 1024 点，轨迹长度 10 步，学习率 1e-4，Batch 32，训练 3000 Epoch（~12h）。</p>

<h4>技术继承关系</h4>
<ul>
<li><strong>← Diffusion Policy</strong>：扩散去噪框架</li>
<li><strong>→ 3D Diffusion Policy</strong>：简化版本，使用稀疏点云</li>
</ul>`,
    advantage: '显式 3D 空间推理',
    actionType: 'SE(3) 扩散轨迹',
    controlHz: '15Hz',
    openSource: '是',
    extraMechanism: '3D Relative Attention + PointNet++',
    quiz: {
      q: '3D Diffuser Actor 在注意力计算中加入 3D 相对位置偏置的核心好处是什么？',
      options: [
        'A. 减少计算量',
        'B. 使模型理解"物体 A 在物体 B 左上方 10cm"等 3D 空间关系，提升精确操作能力',
        'C. 加快训练收敛',
        'D. 支持更多点云数量'
      ],
      answer: 1,
      explain: '标准自注意力仅考虑 Token 语义相似性（QK 点积），无法区分"上方 5cm"和"右方 5cm"。3D 相对位置偏置 R_3D = MLP(p_i - p_j) 显式编码两点间的 3D 空间关系，使模型能准确理解场景几何，在销钉插入等精确 3D 定位任务上大幅提升性能。'
    },
    compareWith: {
      params: '~60M',
      action_repr: 'SE(3) 扩散轨迹',
      vision_encoder: '3D PointNet++',
      language_model: 'CLIP Text',
      control_freq: '15Hz',
      core_innovation: '显式 3D 场景表征 + SE(3) 去噪',
      known_issues: '需要深度传感器'
    }
  },
  {
    id: 'pi0', num: 9, name: 'π0', fullName: '流匹配 VLA (Physical Intelligence)',
    year: '2024.10', org: 'Physical Intelligence', parent: '—',
    paperUrl: 'https://arxiv.org/abs/2410.24164',
    graphCategory: 'flow',
    route: '流匹配',
    motivation: '首次将流匹配引入 VLA，通过确定性 ODE 实现 50Hz 高频控制，解决扩散模型推理延迟问题',
    summary: 'π0 首次将流匹配（Flow Matching）引入 VLA 领域，通过学习从噪声到动作的确定性向量场（ODE），仅需 1-10 步 Euler 积分即可生成高质量动作。双专家架构——冻结 PaliGemma 3B + 可训练 Action Expert 300M，实现 50Hz 高频控制。引用 310+。',
    keyPoints: [
      '3.3B 参数，PaliGemma 3B（冻结）+ Action Expert 300M（可训练）',
      '流匹配：学习确定性向量场 \\(v_\\theta\\)，路径为直线（ODE），非曲线（SDE）',
      '推理仅需 1-10 步 Euler 积分，延迟 20-100ms',
      'Blockwise Causal Attention 实现两个专家间高效通信',
      '7 种机器人预训练，50Hz 控制，折叠衣物等灵巧任务超 90% 成功率'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>扩散模型（如 Diffusion Policy）的根本限制：多步迭代去噪导致推理延迟高。即使 DDIM 加速到 10 步，对 50Hz+ 灵巧操作仍难以满足实时性。</p>
<h4>动机与目标</h4>
<p>引入<strong>流匹配（Flow Matching）</strong>，用确定性 ODE 替代随机 SDE，实现比扩散更快的采样，同时保持或超越生成质量。设计双专家架构充分利用 VLM 语义能力。</p>
<h4>基本方法</h4>
<p>将动作生成建模为<strong>条件流匹配</strong>：学习向量场 \\(v_\\theta\\)，将噪声分布变换为动作分布。训练时在噪声和目标间线性插值学习向量场方向；推理时通过 Euler 积分沿向量场从噪声"流向"动作。<strong>双专家架构</strong>：冻结 PaliGemma 3B + 可训练 Action Expert 300M，Blockwise Causal Attention 通信。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>流匹配</strong>：学习直线路径（ODE），1-10 步 Euler 积分即可收敛</li>
<li><strong>双专家架构</strong>：VLM 专家（冻结）提供语义，Action Expert 专门生成动作</li>
<li><strong>Blockwise Causal Attention</strong>：Action Expert attend 到 VLM 的 KV，反向不影响</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首次将流匹配引入 VLA，50Hz 高频控制，推理延迟仅为 Diffusion Policy 的 1/10</li>
<li>7 种机器人预训练，折叠衣物等灵巧任务超 90% 成功率</li>
<li>推动了 SmolVLA、ABot 等后续流匹配 VLA 研究</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/pi0_architecture.png" alt="π0 Architecture" loading="lazy"><p class="img-caption">▲ π0 架构：PaliGemma VLM 专家（冻结）+ Action Expert（可训练）双专家流匹配</p></div>
<h4>流匹配核心公式</h4>
<p>训练目标——学习速度场 \\(v_\\theta\\)：</p>
<div class="formula-box">
$$\\mathcal{L}_{FM}(\\theta) = \\mathbb{E}_{\\tau, \\epsilon, A}\\left[\\|v_\\theta(A_\\tau, \\tau, O, L) - (A - \\epsilon)\\|^2\\right]$$
</div>
<p>其中 \\(\\tau \\in [0,1]\\) 为时间步，\\(A_\\tau = (1-\\tau)\\epsilon + \\tau A\\) 为线性插值路径。</p>

<h4>推理——ODE 积分（Euler 方法）</h4>
<div class="formula-box">
$$A^{\\tau+\\delta} = A^\\tau + \\delta \\cdot v_\\theta(A^\\tau, \\tau, O, L)$$
</div>
<p>通常 10 步即可获得高质量输出。</p>

<h4>流匹配 vs 扩散</h4>
<ul>
<li><strong>路径</strong>：流匹配走直线（ODE），扩散走曲线（SDE→ODE 近似）</li>
<li><strong>效率</strong>：直线更短，ODE 求解更快</li>
<li><strong>采样</strong>：1-10 步 vs 10-50 步</li>
</ul>

<h4>双专家架构</h4>
<ul>
<li><strong>Expert 1（VLM）</strong>：PaliGemma 3B（冻结），处理图像和语言 Token，提供语义理解</li>
<li><strong>Expert 2（Action）</strong>：Gemma 300M（可训练），处理机器人状态和噪声动作 Token，输出向量场</li>
<li>通过 Blockwise Causal Attention 高效通信</li>
</ul>`,
    advantage: 'VLM + 流匹配 Action Expert',
    actionType: '流匹配连续',
    controlHz: '50Hz+',
    openSource: '是',
    extraMechanism: 'PaliGemma + Block-wise Attention',
    quiz: {
      q: '从数学角度解释，为什么流匹配比扩散模型采样更快？',
      options: [
        'A. 流匹配参数更少',
        'B. 流匹配学习直线路径（确定性 ODE），采样路径更短且无随机扰动，1-10 步即可收敛',
        'C. 流匹配不需要训练',
        'D. 流匹配使用更大的 batch size'
      ],
      answer: 1,
      explain: '扩散模型使用随机 SDE，路径曲折，需 50-100 步稳定。流匹配学习确定性向量场，线性路径 A_τ = (1-τ)ε + τA 是最短插值路径，Euler 积分仅需 10 步收敛。10 步 × 2ms ≈ 20ms 延迟，满足 50Hz。'
    },
    compareWith: {
      params: '3.3B',
      action_repr: '流匹配连续',
      vision_encoder: 'PaliGemma 内置',
      language_model: 'PaliGemma 3B',
      control_freq: '50Hz+',
      core_innovation: '首个流匹配 VLA + VLM/Action 双专家分离',
      known_issues: '框架较新，调参经验较少'
    }
  },
  {
    id: 'pi0fast', num: 10, name: 'π0-FAST', fullName: '频域动作压缩 VLA',
    year: '2025.01', org: 'Physical Intelligence', parent: 'π0',
    paperUrl: 'https://arxiv.org/abs/2501.09747',
    graphCategory: 'flow',
    route: '流匹配/自回归',
    motivation: '通过 DCT 频域压缩将动作序列长度压缩 10 倍，训练效率提升 5 倍',
    summary: 'π0-FAST 引入 FAST（Frequency-space Action Sequence Tokenization），利用 DCT 将动作从时域转为频域，低频分量集中大部分能量，通过量化和 BPE 编码实现高压缩率。训练速度提升 5 倍，推理质量与 π0 持平。',
    keyPoints: [
      'FAST 方法：DCT 频域转换 + 量化 + BPE 编码',
      '动作序列长度压缩 10 倍以上',
      '兼容自回归预测，训练速度提升 5 倍',
      '与 π0 流匹配框架无缝集成',
      '在相同计算预算下，训练效率远超原始 π0'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>自回归 VLA 逐 Token 生成动作序列，50 步 ×7 维 = 350 个 Token，计算开销巨大。高频数据（100Hz 灵巧手）的 Token 序列更长，且 Token 间高度相关。</p>
<h4>动机与目标</h4>
<p>引入<strong>频域压缩</strong>，利用动作序列低频分量集中能量的特性实现 10 倍以上 Token 压缩。训练速度提升 5 倍，兼容自回归预测。</p>
<h4>基本方法</h4>
<p>FAST（Frequency-space Action Sequence Tokenization）：DCT 将时域动作转为频域 → 保留低频系数 → 量化 → BPE 编码。与 π0 流匹配架构结合，VLM 生成压缩频域 Token，解码为时域动作。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>DCT 变换</strong>：动作 80%+ 能量集中在前 10% 系数，高压缩潜力</li>
<li><strong>量化+BPE</strong>：DCT 系数 → 256 级量化 → BPE 学习常见系数组合</li>
<li><strong>FAST+ 通用 Tokenizer</strong>：在 1M 真实轨迹上训练，跨机器人即插即用</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>FAST 频域压缩实现 10 倍以上压缩率</li>
<li>训练速度提升 5 倍，支持扩展到 10K 小时数据</li>
<li>发布 FAST+ 通用 tokenizer</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/pi0fast_architecture.png" alt="π0-FAST Architecture" loading="lazy"><p class="img-caption">▲ π0-FAST 架构：DCT 频域转换 → 量化 → BPE 编码 → 自回归/流匹配生成</p></div>
<h4>离散余弦变换（DCT）</h4>
<div class="formula-box">
$$X_k = \\sum_{n=0}^{N-1} x_n \\cos\\left[\\frac{\\pi}{N}\\left(n + \\frac{1}{2}\\right)k\\right], \\quad k = 0, 1, ..., N-1$$
</div>

<h4>频域压缩</h4>
<p>保留前 \\(K\\) 个低频系数（\\(K \\ll N\\)），高频置零：</p>
<div class="formula-box">
$$\\hat{x}_n = \\text{IDCT}([X_0, X_1, ..., X_{K-1}, 0, ..., 0])$$
</div>

<h4>完整流程</h4>
<ol>
<li><strong>DCT 变换</strong>：时域动作序列 → 频域系数</li>
<li><strong>截断</strong>：保留低频，丢弃高频</li>
<li><strong>量化</strong>：将频域系数离散化</li>
<li><strong>BPE 编码</strong>：进一步压缩 Token 数量</li>
<li><strong>自回归预测</strong>：压缩后的 Token 序列可用于自回归生成</li>
</ol>`,
    advantage: '频域压缩 + 自回归兼容',
    actionType: '频域压缩 Token',
    controlHz: '50Hz+',
    openSource: '是',
    extraMechanism: 'DCT + BPE + π0 框架',
    quiz: {
      q: 'π0-FAST 使用 DCT 进行频域压缩的核心假设是什么？',
      options: [
        'A. 动作序列是随机的',
        'B. 动作轨迹的能量集中在低频分量——动作变化平滑，高频细节可丢弃',
        'C. 所有频率分量等重要',
        'D. 需要更多数据训练'
      ],
      answer: 1,
      explain: '机器人动作轨迹通常是平滑连续的（关节不会突变），其能量主要集中在低频分量。DCT 保留低频、丢弃高频的做法正是利用了这一物理特性，在几乎不损失动作质量的前提下大幅压缩序列长度。'
    },
    compareWith: {
      params: '3.3B',
      action_repr: '频域压缩 Token',
      vision_encoder: 'PaliGemma 内置',
      language_model: 'PaliGemma 3B',
      control_freq: '50Hz+',
      core_innovation: 'DCT 频域动作压缩，训练加速 5 倍',
      known_issues: '压缩可能损失极高频动作细节'
    }
  },
  {
    id: 'smolvla', num: 11, name: 'SmolVLA', fullName: '轻量级 CPU 可部署 VLA',
    year: '2025.06', org: 'Hugging Face', parent: 'π0',
    paperUrl: 'https://arxiv.org/abs/2506.01844',
    graphCategory: 'flow',
    route: '流匹配',
    motivation: '构建能在 CPU 上运行的轻量级 VLA，民主化 VLA 部署',
    summary: 'SmolVLA 仅 450M 参数，通过层跳跃（仅使用视觉编码器第 6/12/18/24 层，计算量减 60%）和视觉 Token 压缩（256→64 个 Token）实现极致轻量化，支持 CPU 部署和异步推理（提升 30% 响应），以 1/15 的参数量达到 OpenVLA 90% 性能。',
    keyPoints: [
      '仅 450M 参数，支持 CPU 部署',
      '层跳跃：SigLIP 仅使用第 6/12/18/24 层，计算量减少 ~60%',
      'Perceiver Resampler：256 个视觉 Token 压缩至 64 个',
      '异步推理：预测与执行并行，提升 30% 响应速度',
      '集成于 Hugging Face LeRobot 库'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>现有 VLA 计算门槛过高：OpenVLA 需 A100，Octo 需 RTX 3090。训练成本高昂（64×A100 训练 15 天），普通研究者难以参与。</p>
<h4>动机与目标</h4>
<p>构建能在 <strong>CPU 上运行</strong>的轻量 VLA，500M 以下参数，以 1/15 参数达到 OpenVLA 90% 性能。</p>
<h4>基本方法</h4>
<p>基于 SmolVLM-2 轻量 VLM + 流匹配动作生成。核心优化：<strong>层跳跃</strong>（仅用 SigLIP 第 6/12/18/24 层，计算减 60%），<strong>Perceiver Resampler</strong>（256→64 Token），<strong>异步推理</strong>（预测与执行并行，+30% 响应）。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>层跳跃</strong>：每隔 6 层取一层输出，跳过中间层节省计算</li>
<li><strong>Perceiver Resampler</strong>：64 个可学习 Query Token 通过 Cross-Attention 压缩视觉信息</li>
<li><strong>异步推理</strong>：执行当前动作块时并行预测下一块</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首个 CPU 可运行 VLA，450M 参数在 MacBook M2 上可用</li>
<li>视觉编码计算减少 60%+，以 1/17 参数达 OpenVLA ~90% 性能</li>
<li>集成于 Hugging Face LeRobot 库，民主化 VLA 部署</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/smolvla_architecture.png" alt="SmolVLA Architecture" loading="lazy"><p class="img-caption">▲ SmolVLA 架构：层跳跃 SigLIP + Perceiver Resampler + 轻量 Flow Matching Transformer</p></div>
<h4>轻量化技术</h4>
<ul>
<li><strong>层跳跃</strong>：SigLIP 通常 24 层，SmolVLA 仅使用第 6、12、18、24 层输出 → 计算量减 ~60%</li>
<li><strong>Token 压缩</strong>：Perceiver Resampler 将 256 个视觉 Token 压缩为 64 个</li>
<li><strong>异步推理</strong>：预测与执行并行，减少等待时间</li>
</ul>

<h4>网络配置</h4>
<table class="compare-table" style="max-width:500px">
<thead><tr><th>组件</th><th>配置</th><th>参数量</th></tr></thead>
<tbody>
<tr><td>视觉编码器</td><td>SigLIP（Layer-Skipped）</td><td>150M</td></tr>
<tr><td>Token 压缩</td><td>Perceiver Resampler</td><td>50M</td></tr>
<tr><td>Flow Matching Transformer</td><td>8 层</td><td>250M</td></tr>
<tr><td>总计</td><td>-</td><td>450M</td></tr>
</tbody></table>

<h4>性能与成本权衡</h4>
<ul>
<li>OpenVLA (7.6B): 基准性能，需高端 GPU</li>
<li>SmolVLA (450M): 90% 性能，CPU 可运行</li>
<li>参数压缩比：~17 倍</li>
</ul>`,
    advantage: '极致轻量化 + CPU 部署',
    actionType: '流匹配连续',
    controlHz: '30-50Hz',
    openSource: '是',
    extraMechanism: '层跳跃 + Perceiver Resampler',
    quiz: {
      q: 'SmolVLA 以 1/17 的参数量达到 OpenVLA 90% 性能，其核心轻量化手段是什么？',
      options: [
        'A. 使用更小的 LLM',
        'B. 层跳跃（60% 计算量减少）+ Perceiver Resampler Token 压缩（256→64）',
        'C. 只使用单一视觉编码器',
        'D. 降低动作离散化精度'
      ],
      answer: 1,
      explain: 'SmolVLA 两大轻量化手段：(1) 层跳跃仅使用 SigLIP 第 6/12/18/24 层，减少约 60% 视觉编码计算；(2) Perceiver Resampler 将 256 个视觉 Token 压缩为 64 个，减少后续 Transformer 处理的序列长度。'
    },
    compareWith: {
      params: '450M',
      action_repr: '流匹配连续',
      vision_encoder: 'SigLIP（层跳跃）',
      language_model: '轻量 LM',
      control_freq: '30-50Hz',
      core_innovation: 'CPU 可部署 VLA，17 倍参数压缩',
      known_issues: '性能相比大模型有约 10% 差距'
    }
  },
  {
    id: 'grootn1', num: 12, name: 'GR00T N1', fullName: 'NVIDIA 人形机器人基础模型',
    year: '2025.03', org: 'NVIDIA', parent: 'Diffusion Policy',
    paperUrl: 'https://arxiv.org/abs/2503.14734',
    graphCategory: 'dual',
    route: '双系统',
    motivation: '借鉴认知科学双系统理论，解耦语义推理与高频物理控制',
    summary: 'GR00T N1 采用认知科学启发的双系统架构：System 2（Cosmos-Reason VLM）负责语义理解和任务分解（1-10Hz），System 1（DiT）负责实时轨迹生成（200Hz），通过潜在表征异步通信解耦规划与执行，面向人形机器人全身控制。',
    keyPoints: [
      '约 2B 参数，双系统架构设计',
      'System 2：Cosmos-Reason VLM，语义推理 @ 1-10Hz',
      'System 1：Diffusion Transformer，实时控制 @ 200Hz',
      '异步消息队列通信，System 2 更新不阻塞 System 1',
      '在 Fourier GR-1 人形机器人上完成部署验证'
    ],
    coreDesign: `<h4>背景与问题</h4>
<p>人形机器人控制远比桌面机械臂复杂，需同时处理高层语义推理和高频关节力矩控制。面临"频率悖论"：大模型语义强但推理慢（<10Hz），小模型反应快（>200Hz）但缺乏常识。</p>
<h4>动机与目标</h4>
<p>借鉴认知科学<strong>双系统理论</strong>：System 2 负责慢速逻辑推理，System 1 负责快速动作反应。构建既能理解复杂指令又能 200Hz 实时稳定控制的人形机器人基座模型。</p>
<h4>基本方法</h4>
<p><strong>双系统异步架构</strong>：System 2（NVIDIA Eagle VLM）@ 10Hz 负责语义推理和任务分解，System 1（DiT）@ 200Hz 负责实时轨迹生成。通过潜在表征空间异步通信，支持端到端联合训练。</p>
<h4>关键模块设计</h4>
<ul>
<li><strong>System 2</strong>：NVIDIA Eagle VLM ~2B 参数，输出任务阶段描述和潜在目标向量 \\(z\\)</li>
<li><strong>System 1</strong>：DiT ~200M 参数，接收 \\(z\\) 和本体状态生成关节力矩</li>
<li><strong>对比学习对齐</strong>：确保 System 2 输出的 \\(z\\) 能被 System 1 理解</li>
</ul>
<h4>核心贡献</h4>
<ul>
<li>首个人形机器人开放基座模型，打破闭源壁垒</li>
<li>成功解决大模型推理延迟与实时控制频率的矛盾</li>
<li>融合真实轨迹、人类视频和 Isaac Sim 仿真数据训练</li>
<li>在 Fourier GR-1 等多种人形机器人上完成零样本迁移</li>
</ul>`,
    detail: `<div class="algo-arch-img"><img src="images/groot_n1_architecture.png" alt="GR00T N1 Architecture" loading="lazy"><p class="img-caption">▲ GR00T N1 双系统架构：System 2（VLM 慢思考 1-10Hz）+ System 1（DiT 快反应 200Hz）</p></div>
<h4>双系统架构</h4>
<ul>
<li><strong>System 2（慢思考）</strong>：Cosmos-Reason VLM，1-10Hz
  <ul>
  <li>场景理解 → 任务分解 → 输出子目标序列 + 潜在目标表征</li>
  </ul>
</li>
<li><strong>System 1（快反应）</strong>：Diffusion Transformer，200Hz
  <ul>
  <li>接收当前状态 + 目标表征 → 生成关节力矩 → 实时平衡控制</li>
  </ul>
</li>
</ul>

<h4>异步通信协议</h4>
<p>System 2 输出子目标（语义级），System 1 输出力矩（物理级），通过异步消息队列通信互不阻塞。</p>

<h4>System 1 条件注入</h4>
<p>DiT 动作头采用交替条件注入（类似 RDT-1B），融合：视觉观测（多相机）、语言子目标（来自 System 2）、本体感觉（关节角度/力矩）。</p>

<h4>为什么需要双系统？</h4>
<ul>
<li>语义理解需深度推理（慢，1-10Hz 已足够，子任务持续数秒）</li>
<li>物理控制需快速响应（快，200Hz+ 是人形稳定控制基本要求）</li>
<li>单一模型无法同时满足两种时间尺度</li>
</ul>`,
    advantage: '双系统认知架构',
    actionType: '扩散连续（DiT）',
    controlHz: '200Hz (S1)',
    openSource: '部分',
    extraMechanism: 'VLM + DiT 异步双系统',
    quiz: {
      q: 'GR00T N1 为什么 System 2 运行于低频（1-10Hz）而 System 1 运行于高频（200Hz）？',
      options: [
        'A. System 2 参数量更大所以更慢',
        'B. 语义推理变化慢（子任务持续数秒），物理控制需快速响应（平衡、碰撞避免），两者时间尺度不同',
        'C. 降低通信开销',
        'D. 减少 GPU 占用'
      ],
      answer: 1,
      explain: 'System 2 负责任务分解（"先收餐盘→再擦桌子"），决策变化慢，10Hz 已足够。System 1 负责关节力矩输出，需快速响应环境变化（物体滑动、外力干扰）和维持平衡，200Hz 是人形稳定控制的基本要求。'
    },
    compareWith: {
      params: '~2B',
      action_repr: '扩散连续（DiT）',
      vision_encoder: 'Cosmos-Reason VLM',
      language_model: 'VLM 内置',
      control_freq: '200Hz (S1)',
      core_innovation: '认知双系统：VLM 规划 + DiT 执行',
      known_issues: '双模型协调复杂'
    }
  }
];


// ================ TIMELINE-ONLY ENTRIES ================
// Models shown only in timeline, not in detailed algorithm section
const TIMELINE_EXTRAS = [
  { id: 'rtx',        name: 'RT-X',              year: '2023.10', org: 'Open X-Embodiment', route: '自回归',     parent: 'RT-2',             summary: '22 种机器人跨形态训练，建立 1.1M 轨迹的 OXE 数据集标准', paperUrl: 'https://arxiv.org/abs/2310.08864', graphCategory: 'autoregressive' },
  { id: 'roboflamingo', name: 'RoboFlamingo',     year: '2023.11', org: 'ByteDance/清华',    route: '自回归',     parent: 'RT-2',             summary: '基于 OpenFlamingo，CALVIN Benchmark SOTA', paperUrl: 'https://arxiv.org/abs/2311.01378', graphCategory: 'autoregressive' },
  { id: 'gr1',        name: 'GR-1',              year: '2023.12', org: 'ByteDance',         route: '视频预训练', parent: '—',                summary: 'GPT 式视频生成预训练，Ego4D 预训练后 CALVIN 94.9%', paperUrl: 'https://arxiv.org/abs/2312.13139', graphCategory: 'video' },
  { id: '3ddp',       name: '3D Diffusion Policy', year: '2024.03', org: '上海交大',          route: '扩散',       parent: 'Diffusion Policy', summary: '点云稀疏编码，72 任务仅需 10 个 Demo', paperUrl: 'https://arxiv.org/abs/2403.05610', graphCategory: 'diffusion' },
  { id: 'llarva',     name: 'LLARVA',             year: '2024.06', org: 'Berkeley',          route: '自回归',     parent: 'OpenVLA',          summary: '视觉轨迹中间表征，8.5M 图像预训练', paperUrl: 'https://arxiv.org/abs/2406.11815', graphCategory: 'autoregressive' },
  { id: 'tinyvla',    name: 'TinyVLA',            year: '2024.09', org: 'Midea/华东师大',    route: '自回归',     parent: 'OpenVLA',          summary: '轻量高速 VLA，消除大规模预训练依赖', paperUrl: 'https://arxiv.org/abs/2409.12514', graphCategory: 'autoregressive' },
  { id: 'gr2',        name: 'GR-2',              year: '2024.10', org: 'ByteDance',         route: '视频预训练', parent: 'GR-1',             summary: '38M 视频预训练，100+ 任务 97.7% 成功率', paperUrl: 'https://arxiv.org/abs/2410.06158', graphCategory: 'video' },
  { id: 'dexvla',     name: 'DexVLA',             year: '2025.02', org: 'Midea/华东师大',    route: '扩散',       parent: 'RDT-1B',           summary: '1B 参数扩散专家，跨形态灵巧手操作', paperUrl: 'https://arxiv.org/abs/2502.02766', graphCategory: 'diffusion' },
  { id: 'helix',      name: 'Helix',              year: '2025.02', org: 'Figure AI',         route: '双系统',     parent: '—',                summary: '首个全身 VLA，System 1 运行于 200Hz 实时控制', paperUrl: 'https://figure.ai/news/helix', graphCategory: 'dual' },
  { id: 'gemini',     name: 'Gemini Robotics',    year: '2025.03', org: 'Google DeepMind',   route: '双系统',     parent: 'GR00T N1',         summary: '基于 Gemini 2.0，50-100 个 Demo 快速适配新任务', paperUrl: 'https://arxiv.org/abs/2503.20020', graphCategory: 'dual' },
  { id: 'pi05',       name: 'π0.5',              year: '2025.04', org: 'Physical Intelligence', route: '流匹配', parent: 'π0',               summary: '开放世界泛化，家庭环境零样本部署', paperUrl: 'https://arxiv.org/abs/2504.16054', graphCategory: 'flow' },
  { id: 'univla_od',  name: 'UniVLA (ODL)',        year: '2025.05', org: 'OpenDriveLab',      route: '自回归',     parent: 'OpenVLA',          summary: '任务中心潜在动作，1/20 计算量超越 OpenVLA', paperUrl: 'https://arxiv.org/abs/2505.01870', graphCategory: 'autoregressive' },
  { id: 'univla_baai', name: 'UniVLA (BAAI)',      year: '2025.06', org: 'BAAI/CASIA',        route: '自回归',     parent: 'OpenVLA',          summary: '原生多模态统一 Token，LIBERO 95.5%', paperUrl: 'https://arxiv.org/abs/2506.07936', graphCategory: 'autoregressive' },
  { id: 'hybridvla',  name: 'HybridVLA',         year: '2025.03', org: 'ByteDance/PKU',       route: '混合',       parent: 'OpenVLA / Diffusion Policy', summary: '在单一 Llama 2 内通过 BOD/EOD 标记桥接自回归与扩散，门控融合两种范式', paperUrl: 'https://arxiv.org/abs/2503.10631', graphCategory: 'hybrid' },
  { id: 'lingbot',    name: 'LingBot-VLA',        year: '2026.01', org: '字节/清华',         route: '自回归',     parent: 'OpenVLA',          summary: '20K 小时数据，100 任务跨平台验证', paperUrl: 'https://arxiv.org/abs/2601.15032', graphCategory: 'autoregressive' },
  { id: 'abotm0',     name: 'ABot-M0',            year: '2026.02', org: 'Alibaba',           route: '流匹配',     parent: 'π0.5',             summary: '动作流形学习 (AML)，6M 轨迹预训练', paperUrl: 'https://huggingface.co/papers/2602.11236', graphCategory: 'flow' },
  { id: 'gen1',       name: 'GEN-1',              year: '2026.04', org: 'Generalist AI',     route: '混合',       parent: 'HybridVLA',        summary: '99% 任务成功率，1 小时数据微调新任务', paperUrl: 'https://generalistai.com/blog/apr-02-2026-GEN-1', graphCategory: 'hybrid' },
];


// ================ PAIRWISE COMPARISON DATA ================
const PAIR_COMPARISONS = {
  'rt2-openvla': {
    title: 'RT-2 vs OpenVLA（闭源 vs 开源自回归）',
    dims: [
      ['参数规模', '55B', '7.6B'],
      ['开源情况', '❌ 闭源', '✅ 完全开源'],
      ['视觉编码', 'PaLI-X 内置 ViT', 'DINOv2 + SigLIP 双编码器'],
      ['语言骨干', 'PaLM-E', 'Llama-2 7B'],
      ['微调方式', '全参数（大量资源）', 'LoRA（1.4%，1×A100 即可）'],
      ['训练数据', 'Google 内部数据', 'Open X-Embodiment (970K)']
    ],
    analysis: 'RT-2 追求极致语义泛化（55B VLM），但闭源不可复现。OpenVLA 以 1/7 参数量和开源数据超越 RT-2-X 16.5%，证明了开源+高效微调路线的竞争力，成为学术界和工业界的标杆。'
  },
  'diffpolicy-pi0': {
    title: 'Diffusion Policy vs π0（扩散 vs 流匹配）',
    dims: [
      ['生成范式', '随机 SDE（DDPM/DDIM）', '确定性 ODE（流匹配）'],
      ['采样路径', '曲线（需纠偏）', '直线（最短路径）'],
      ['推理步数', '10-50 步', '1-10 步'],
      ['控制频率', '10-30Hz', '50Hz+'],
      ['VLM 集成', '通用条件注入', '专用 Action Expert 分离'],
      ['引用量', '2700+', '310+']
    ],
    analysis: 'Diffusion Policy 使用随机扩散（SDE），生态成熟（引用 2700+），但多步去噪延迟高。π0 使用确定性流匹配（ODE），直线路径更短，1-10 步采样满足 50Hz 高频控制。前者适合对延迟不敏感的任务，后者适合灵巧操作和动态场景。'
  },
  'diffpolicy-act': {
    title: 'Diffusion Policy vs ACT（扩散 vs CVAE）',
    dims: [
      ['生成机制', '迭代去噪（10-50 步）', '一次性解码'],
      ['多模态处理', '天然支持（扩散过程）', '通过 CVAE 隐变量 z'],
      ['控制频率', '10-30Hz', '50Hz'],
      ['数据效率', '中等（100+ 演示）', '极高（50 个演示）'],
      ['训练稳定性', '需调噪声调度', '相对稳定（需调 β）']
    ],
    analysis: 'ACT 从序列预测角度处理，动作分块减少累积误差，50 个演示即可达高成功率，适合数据稀缺的精细双臂操作。Diffusion Policy 从生成模型角度建模，表达力更强但数据需求更多且延迟更高，适合任务多样的通用场景。'
  },
  'openvla-smolvla': {
    title: 'OpenVLA vs SmolVLA（大模型 vs 轻量化）',
    dims: [
      ['参数规模', '7.6B', '450M（1/17）'],
      ['部署平台', '高端 GPU', 'CPU 可行'],
      ['视觉 Token 数', '256', '64（压缩 4 倍）'],
      ['性能', '基准（100%）', '~90%'],
      ['训练成本', '64×A100，2 周', '单 GPU，数天'],
      ['推理速度', '较慢', '快（+ 异步 30%↑）']
    ],
    analysis: 'OpenVLA 追求性能最优，需高端硬件。SmolVLA 通过层跳跃+Token 压缩实现 17 倍参数压缩，保持 90% 性能，民主化 VLA 部署到消费级设备。前者适合研究机构，后者适合边缘设备和教育场景。'
  },
  'grootn1-hybridvla': {
    title: 'GR00T N1 vs HybridVLA（双系统 vs 混合范式）',
    dims: [
      ['融合方式', '模块级分离（两个模型）', '序列级融合（单一模型）'],
      ['通信机制', '异步消息队列', 'BOD/EOD 标记切换'],
      ['控制频率', '200Hz (System 1)', '9Hz'],
      ['部署复杂度', '较高（双模型协调）', '较低（单一前向传递）'],
      ['目标平台', '人形机器人', '通用操作机器人']
    ],
    analysis: 'GR00T N1 物理分离规划与执行，200Hz 满足人形稳定控制需求，但双模型协调复杂。HybridVLA 在单一模型内通过 BOD/EOD 标记实现范式融合，部署更简洁，适合通用操作。两者代表了范式统一的两个方向——模块级 vs 序列级。'
  },
  'octo-rdt1b': {
    title: 'Octo vs RDT-1B（轻量 vs 重量级扩散）',
    dims: [
      ['参数规模', '93M', '1.2B'],
      ['目标场景', '通用单臂操作', '双臂精密协作'],
      ['条件注入', 'Cross-Attention', '交替条件注入'],
      ['微调成本', '低（单卡，<1h）', '中（多卡，数小时）'],
      ['动作空间', '通用', '物理可解释统一空间'],
      ['预训练数据', '800K 轨迹', '46 个数据集']
    ],
    analysis: 'Octo 追求轻量化和快速微调，93M 参数单卡可训，适合快速原型验证和资源受限部署。RDT-1B 通过 1.2B DiT 和统一动作空间实现更强跨形态泛化，尤其擅长双臂协作。前者部署成本低但性能天花板有限，后者性能强但需更多算力。'
  }
};
