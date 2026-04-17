// ================ VLA ALGORITHM DATA ================

const ALGOS = [
  {
    id: 'rt1', num: 1, name: 'RT-1', fullName: 'Robotics Transformer 1',
    year: '2022.12', org: 'Google DeepMind', parent: '—',
    paperUrl: 'https://arxiv.org/abs/2212.06817',
    graphCategory: 'autoregressive',
    route: '自回归',
    motivation: '首次验证 Transformer 序列建模在机器人控制中的有效性',
    summary: 'RT-1 是 VLA 范式的奠基性工作，用 35M 参数的 Transformer 架构将历史图像和语言指令映射为离散动作 Token，在 130k+ 真实机器人演示上验证了"感知-决策"端到端学习的可行性。',
    keyPoints: [
      '35M 参数，EfficientNet-B3 编码视觉，FiLM 层融合语言',
      'TokenLearner 将视觉特征压缩至 8 个 Token',
      '输出 256-bin 离散动作，覆盖 7 维连续动作空间',
      '控制频率约 3Hz，在 130k+ 真实演示上训练',
      '首次证明 Transformer 可有效处理机器人控制任务'
    ],
    detail: `<h4>架构设计</h4>
<p>RT-1 采用三阶段架构：</p>
<ol>
<li><strong>视觉编码</strong>：EfficientNet-B3 处理 6 帧历史图像（300×300）</li>
<li><strong>语言融合</strong>：Universal Sentence Encoder 编码指令，通过 FiLM 层调制视觉特征</li>
<li><strong>动作生成</strong>：TokenLearner 压缩至 8 个 Token，Transformer 解码输出离散动作</li>
</ol>

<h4>动作离散化公式</h4>
<p>对于每个动作维度 \\(a_i \\in [a_{\\min}, a_{\\max}]\\)：</p>
<div class="formula-box">
$$\\text{token}_i = \\text{digitize}\\left( \\frac{a_i - a_{\\min}}{a_{\\max} - a_{\\min}},\\; \\text{bins}=256 \\right)$$
</div>

<h4>训练目标</h4>
<p>标准交叉熵损失：</p>
<div class="formula-box">
$$\\mathcal{L}_{CE} = -\\sum_{i=1}^{T} \\log P(\\text{token}_i \\mid \\text{token}_{\\lt i},\\, O_t,\\, l)$$
</div>
<p>其中 \\(O_t\\) 为当前视觉观测序列，\\(l\\) 为语言指令。</p>

<h4>训练流程</h4>
<ol>
<li>收集 130k+ 真实机器人演示数据</li>
<li>从头训练 Transformer 架构</li>
<li>推理时自回归解码动作 Token 序列，反离散化为连续动作</li>
</ol>`,
    advantage: '端到端序列建模',
    actionType: '256-bin 离散 Token',
    controlHz: '3Hz',
    openSource: '否',
    extraMechanism: 'TokenLearner + FiLM',
    quiz: {
      q: 'RT-1 中 TokenLearner 模块的作用是什么？',
      options: [
        'A. 将语言指令编码为 Token',
        'B. 将视觉特征压缩至少量 Token 以降低计算开销',
        'C. 将连续动作离散化为 Token',
        'D. 对 Transformer 输出进行后处理'
      ],
      answer: 1,
      explain: 'TokenLearner 通过空间注意力将 EfficientNet 输出的视觉特征图压缩至 8 个 Token，大幅降低了后续 Transformer 的计算负担，同时保留了任务关键的视觉信息。'
    },
    compareWith: {
      params: '35M',
      action_repr: '256-bin 离散 Token',
      vision_encoder: 'EfficientNet-B3',
      language_model: 'Universal Sentence Encoder',
      control_freq: '3Hz',
      core_innovation: '首个 Transformer 机器人控制模型',
      known_issues: '参数量小，泛化能力有限'
    }
  },
  {
    id: 'rt2', num: 2, name: 'RT-2', fullName: 'Robotics Transformer 2 (确立 VLA 范式)',
    year: '2023.07', org: 'Google DeepMind', parent: 'RT-1',
    paperUrl: 'https://arxiv.org/abs/2307.15818',
    graphCategory: 'autoregressive',
    route: '自回归',
    motivation: '将大规模 VLM 引入机器人控制，使机器人继承常识推理能力',
    summary: 'RT-2 正式确立了 VLA 范式，用 55B 参数的 PaLI-X 作为骨干，将动作编码为文本 Token（如 "128 241 53"），使机器人继承互联网级别的视觉语言知识和常识推理能力。',
    keyPoints: [
      '55B 参数，直接微调 PaLI-X 大模型',
      '将 7 维连续动作编码为文本 Token 字符串',
      '继承 VLM 的常识推理能力（如识别名人、理解空间关系）',
      '正式确立 VLA（Vision-Language-Action）范式',
      '闭源，推理延迟较高（1-3Hz）'
    ],
    detail: `<h4>核心创新：动作 Token 化</h4>
<p>RT-2 的关键洞察是将机器人动作视为一种特殊的"语言"：</p>
<ul>
<li>7 维连续动作空间 → 离散化为 256 个 bin</li>
<li>每个 bin 对应 VLM 词表中的数字字符（"1" 至 "256"）</li>
<li>动作序列以自然语言形式输出，如 "128 241 53 200 114 90 1"</li>
</ul>

<h4>动作离散化</h4>
<div class="formula-box">
$$\\text{token}_i = \\text{digitize}\\left( \\frac{a_i - a_{\\min}}{a_{\\max} - a_{\\min}},\\; \\text{bins}=256 \\right)$$
</div>

<h4>训练目标</h4>
<p>模型在原始语言数据和动作数据上混合训练，使用标准交叉熵损失：</p>
<div class="formula-box">
$$\\mathcal{L}_{CE} = -\\sum_{i=1}^{T} \\log P(\\text{token}_i \\mid \\text{token}_{\\lt i},\\, O_t,\\, l)$$
</div>

<h4>语义泛化能力</h4>
<p>由于继承了 PaLI-X 的知识，RT-2 能理解复杂指令：</p>
<ul>
<li>"把果汁移到斯蒂芬·库里旁边" — 需要名人识别</li>
<li>"拿起看起来已经灭绝的动物" — 需要常识推理</li>
<li>"把红色物体放到与它颜色匹配的碗里" — 需要属性推理</li>
</ul>`,
    advantage: '继承 VLM 常识推理',
    actionType: '256-bin 文本 Token',
    controlHz: '1-3Hz',
    openSource: '否',
    extraMechanism: 'PaLI-X 骨干 + 动作 Token 化',
    quiz: {
      q: 'RT-2 相比 RT-1 的核心突破是什么？',
      options: [
        'A. 使用更多训练数据',
        'B. 将预训练 VLM（55B）直接作为骨干，使机器人继承常识推理能力',
        'C. 提高了控制频率',
        'D. 采用连续动作输出'
      ],
      answer: 1,
      explain: 'RT-2 的核心突破是将 PaLI-X（55B）直接作为骨干网络微调，通过动作 Token 化将机器人控制整合到 VLM 的文本输出中。这使机器人继承了 VLM 在互联网数据上学到的世界知识和常识推理能力。'
    },
    compareWith: {
      params: '55B',
      action_repr: '256-bin 文本 Token',
      vision_encoder: 'PaLI-X 内置 ViT',
      language_model: 'PaLM-E',
      control_freq: '1-3Hz',
      core_innovation: '确立 VLA 范式，VLM 骨干 + 动作 Token',
      known_issues: '闭源，推理延迟高，离散化损失精度'
    }
  },
  {
    id: 'act', num: 3, name: 'ACT', fullName: 'Action Chunking with Transformers',
    year: '2023.03', org: 'Stanford', parent: '—',
    paperUrl: 'https://tonyzhaozh.github.io/aloha',
    graphCategory: 'diffusion',
    route: 'CVAE',
    motivation: '通过动作分块解决行为克隆中的累积误差问题',
    summary: 'ACT 是模仿学习领域的关键突破，通过一次预测未来 k 步动作（动作分块）而非逐步预测，配合 CVAE 架构和时序集成机制，有效解决累积误差，在 ALOHA 双臂系统上实现 50Hz 高精度操作。',
    keyPoints: [
      '动作分块：一次预测未来 k 步动作（通常 k=100）',
      'CVAE 架构：编码器学习动作"意图"隐变量 \\(z\\)，解码器据此生成动作',
      '时序集成：对重叠预测进行指数加权平均，消除执行抖动',
      '控制频率可达 50Hz，适合精细操作任务',
      '典型应用：ALOHA 双臂协作、灵巧物体操作'
    ],
    detail: `<h4>CVAE 架构设计</h4>
<p>ACT 采用条件变分自编码器（Conditional VAE）处理动作的多模态性：</p>
<ol>
<li><strong>编码器</strong> \\(q(z|s, a)\\)：训练时接收当前状态 \\(s\\) 和目标动作序列 \\(a\\)，输出隐变量 \\(z\\) 的后验分布</li>
<li><strong>解码器</strong> \\(p(a|s, z)\\)：基于状态 \\(s\\) 和采样的隐变量 \\(z\\) 生成动作块</li>
<li><strong>视觉编码</strong>：ResNet-18 提取图像特征</li>
<li><strong>Transformer</strong>：6 层解码器生成 \\(k\\) 步动作序列</li>
</ol>

<h4>损失函数</h4>
<div class="formula-box">
$$\\mathcal{L}_{ACT} = \\|a - \\hat{a}\\|_2 + \\beta \\cdot D_{KL}\\bigl(q(z|s, a) \\,\\|\\, p(z)\\bigr)$$
</div>
<p>其中第一项为动作重建 L2 损失，第二项为 KL 散度正则化，\\(p(z) = \\mathcal{N}(0, I)\\)，\\(\\beta \\in [0.01, 0.1]\\)。</p>

<h4>时序集成机制</h4>
<p>维护动作队列，对来自不同时间步的重叠预测加权平均：</p>
<div class="formula-box">
$$a_t^{\\text{final}} = \\frac{\\sum_{i} w_i \\cdot a_t^{(i)}}{\\sum_{i} w_i}, \\quad w_i = \\exp(-\\lambda \\cdot \\Delta t_i)$$
</div>
<p>其中 \\(\\Delta t_i\\) 为预测时刻与当前时刻的时间差，\\(\\lambda\\) 控制衰减速度。</p>

<h4>训练与推理对比</h4>
<ul>
<li><strong>训练</strong>：编码器接收 \\((s, a)\\)，从后验采样 \\(z\\)，解码器重建 \\(a\\)</li>
<li><strong>推理</strong>：不使用编码器，从先验 \\(\\mathcal{N}(0,I)\\) 采样 \\(z\\)，解码器生成 \\(a\\)</li>
</ul>`,
    advantage: 'CVAE 隐变量编码动作意图',
    actionType: '连续分块（k=100 步）',
    controlHz: '50Hz',
    openSource: '是',
    extraMechanism: '动作分块 + 时序集成',
    quiz: {
      q: 'ACT 为什么使用"动作分块"而非逐步预测？',
      options: [
        'A. 减少模型参数量',
        'B. 一次预测 k 步减少累积误差，配合时序集成平滑执行抖动',
        'C. 加快训练收敛速度',
        'D. 降低 GPU 内存占用'
      ],
      answer: 1,
      explain: '逐步预测时，每一步的小误差会累积导致轨迹偏离。动作分块一次性预测 k 步动作，减少了对单步精度的依赖，配合时序集成使多个重叠预测相互校正，进一步消除执行抖动。'
    },
    compareWith: {
      params: '~80M',
      action_repr: '连续分块（k=100）',
      vision_encoder: 'ResNet-18',
      language_model: '无（状态输入）',
      control_freq: '50Hz',
      core_innovation: '动作分块 + CVAE + 时序集成',
      known_issues: '对训练数据质量要求高'
    }
  },
  {
    id: 'diffpolicy', num: 4, name: 'Diffusion Policy', fullName: '扩散策略 (Diffusion Policy)',
    year: '2023.06', org: 'Columbia / Toyota / MIT', parent: '—',
    paperUrl: 'https://arxiv.org/abs/2303.04137',
    graphCategory: 'diffusion',
    route: '扩散',
    motivation: '将扩散模型引入机器人动作生成，解决多峰分布问题',
    summary: 'Diffusion Policy 将扩散模型引入机器人动作生成，通过学习动作分布的梯度场来天然处理复杂的多峰分布，支持 U-Net 和 DiT 两种架构，成为后续 VLA 模型动作头的标准选择。',
    keyPoints: [
      '核心思想：将动作生成建模为条件去噪过程',
      '两种架构：U-Net（FiLM 条件注入）或 DiT（Cross-Attention）',
      '天然处理多模态动作分布（如左/右抓取）',
      '训练 100-1000 步，推理通过 DDIM 缩减至 10-50 步',
      '生成平滑连续轨迹，延迟约 100-500ms'
    ],
    detail: `<h4>扩散过程数学原理</h4>
<p><strong>前向加噪过程</strong>：</p>
<div class="formula-box">
$$A^k = \\sqrt{\\bar{\\alpha}_k}\\, A^0 + \\sqrt{1 - \\bar{\\alpha}_k}\\, \\epsilon, \\quad \\epsilon \\sim \\mathcal{N}(0, I)$$
</div>
<p>其中 \\(\\bar{\\alpha}_k = \\prod_{i=1}^{k} \\alpha_i\\) 是累积噪声调度参数。</p>

<h4>训练目标（简化形式）</h4>
<div class="formula-box">
$$\\mathcal{L}_{\\text{simple}} = \\mathbb{E}_{k, A^0, \\epsilon} \\left[ \\| \\epsilon - \\epsilon_\\theta(\\sqrt{\\bar{\\alpha}_k}\\, A^0 + \\sqrt{1 - \\bar{\\alpha}_k}\\, \\epsilon,\\, k,\\, O_t) \\|^2 \\right]$$
</div>
<p>其中 \\(k \\sim \\text{Uniform}(1, K)\\)，\\(\\epsilon_\\theta\\) 为噪声预测网络，\\(O_t\\) 为条件观测。</p>

<h4>DDIM 加速采样</h4>
<div class="formula-box">
$$A^{k-1} = \\sqrt{\\bar{\\alpha}_{k-1}} \\left( \\frac{A^k - \\sqrt{1-\\bar{\\alpha}_k}\\, \\epsilon_\\theta}{\\sqrt{\\bar{\\alpha}_k}} \\right) + \\sqrt{1-\\bar{\\alpha}_{k-1}}\\, \\epsilon_\\theta$$
</div>
<p>可将 1000 步训练缩减至 10-50 步推理。</p>

<h4>两种架构对比</h4>
<ul>
<li><strong>U-Net</strong>：通过 FiLM 层调制归一化参数，空间结构保持好，适合图像引导</li>
<li><strong>DiT</strong>：通过 Cross-Attention 融合条件，长程依赖建模强，适合语言引导</li>
</ul>`,
    advantage: '学习动作分布梯度场',
    actionType: '连续扩散生成',
    controlHz: '10-20Hz',
    openSource: '是',
    extraMechanism: 'U-Net/DiT + DDIM 加速',
    quiz: {
      q: 'Diffusion Policy 相比直接回归的核心优势是什么？',
      options: [
        'A. 参数量更少',
        'B. 推理速度更快',
        'C. 能够建模多模态动作分布（如不同抓取策略）',
        'D. 不需要训练数据'
      ],
      answer: 2,
      explain: '直接回归方法通常假设动作分布为单峰（如高斯），面对"从左侧或右侧抓取"这类多模态场景会预测均值（导致失败）。Diffusion Policy 学习完整的动作分布，能采样出任一有效模态。'
    },
    compareWith: {
      params: '~300M',
      action_repr: '连续扩散生成',
      vision_encoder: 'ResNet / ViT',
      language_model: '外部编码器',
      control_freq: '10-20Hz',
      core_innovation: '扩散模型建模动作分布',
      known_issues: '推理需多步去噪，延迟 100-500ms'
    }
  },
  {
    id: 'octo', num: 5, name: 'Octo', fullName: '开源通用机器人策略 (Octo)',
    year: '2024.05', org: 'UC Berkeley', parent: 'Diffusion Policy',
    paperUrl: 'https://github.com/octo-models/octo',
    graphCategory: 'diffusion',
    route: '扩散',
    motivation: '构建首个真正意义上的开源通用机器人策略基础模型',
    summary: 'Octo 是首个开源通用机器人策略，采用 ViT 骨干搭配扩散动作头，通过 Readout Token 机制灵活处理多模态输入，提供 27M/93M 两种规格，适合快速微调适配多种任务。',
    keyPoints: [
      '参数规模：27M (Small) / 93M (Base)',
      'ViT 骨干 + 可学习 Readout Token + 扩散动作头',
      '支持多相机视图、语言指令、图像目标',
      '训练数据：Open X-Embodiment 子集，约 800k 轨迹',
      '定位：轻量级通用策略，适合快速微调'
    ],
    detail: `<h4>架构设计</h4>
<ol>
<li><strong>视觉编码</strong>：ViT 处理多相机输入</li>
<li><strong>Readout Token</strong>：通过 Cross-Attention 从 ViT 特征中动态提取任务相关信息</li>
<li><strong>条件融合</strong>：语言指令通过 T5 编码，与视觉 Token 拼接</li>
<li><strong>动作生成</strong>：扩散头（Diffusion Head）生成连续动作序列</li>
</ol>

<h4>Readout Token 机制</h4>
<p>不同于直接使用 CLS Token，Octo 引入专用的 Readout Token：</p>
<ul>
<li>通过 Cross-Attention 从 ViT 特征中动态提取任务相关信息</li>
<li>支持灵活的多模态条件组合（语言/图像目标）</li>
<li>不同 Readout Token 可关注不同模态信息</li>
</ul>

<h4>两种规模对比</h4>
<ul>
<li><strong>Octo-Small</strong>（27M）：ViT-S/16，适合边缘部署和快速实验</li>
<li><strong>Octo-Base</strong>（93M）：ViT-B/16，标准研究基准</li>
</ul>`,
    advantage: 'Readout Token 动态特征提取',
    actionType: '连续扩散生成',
    controlHz: '10Hz',
    openSource: '是',
    extraMechanism: 'ViT + Readout Token + T5',
    quiz: {
      q: 'Octo 相比 OpenVLA 的主要设计取舍是什么？',
      options: [
        'A. 牺牲语义理解能力，换取更快的推理速度和更低的部署成本',
        'B. 牺牲参数规模，换取更强的语义理解',
        'C. 牺牲开源程度，换取更好的性能',
        'D. 牺牲多模态支持，换取更简单的架构'
      ],
      answer: 0,
      explain: 'Octo（93M）比 OpenVLA（7B）小约 75 倍，采用扩散头而非 LLM 自回归。这种设计牺牲了大语言模型的深度语义推理能力，但获得了更快的推理速度和更低的部署成本。'
    },
    compareWith: {
      params: '93M (Base)',
      action_repr: '连续扩散生成',
      vision_encoder: 'ViT-B/16',
      language_model: 'T5',
      control_freq: '10Hz',
      core_innovation: 'Readout Token + 轻量扩散头',
      known_issues: '参数小，语义推理能力有限'
    }
  },
  {
    id: 'openvla', num: 6, name: 'OpenVLA', fullName: '开源视觉-语言-动作模型 (OpenVLA)',
    year: '2024.06', org: 'Stanford / UC Berkeley', parent: 'RT-2',
    paperUrl: 'https://arxiv.org/abs/2406.09246',
    graphCategory: 'autoregressive',
    route: '自回归',
    motivation: '构建最流行的开源 VLA 模型，使 VLA 研究可及',
    summary: 'OpenVLA 是目前最流行的开源 VLA 模型，基于 Llama 2 7B 骨干，融合 DINOv2（空间）+ SigLIP（语义）双视觉编码器，支持 LoRA 高效微调（仅 1.4% 参数），在多项任务中超越闭源 RT-2-X。',
    keyPoints: [
      '7B 参数，Llama 2 骨干',
      'DINOv2（空间几何）+ SigLIP（语义）双视觉编码器融合',
      '256-bin 离散动作 Token',
      'LoRA 微调仅需 ~100M 参数（1.4%），1×A100 即可',
      '在多项基准上超越闭源 RT-2-X'
    ],
    detail: `<h4>三阶段架构</h4>
<ol>
<li><strong>双视觉编码</strong>：DINOv2（空间几何特征）+ SigLIP（语义特征）</li>
<li><strong>MLP 投影</strong>：将视觉 Token 映射至 LLM 嵌入空间</li>
<li><strong>自回归解码</strong>：[视觉Token] + [语言指令Token] → Llama 2 7B → 256-bin 动作Token</li>
</ol>

<h4>为什么用双视觉编码器？</h4>
<ul>
<li><strong>DINOv2</strong>：自监督学习，擅长空间几何特征（物体边界、深度关系）— "在哪里"</li>
<li><strong>SigLIP</strong>：对比学习，擅长语义特征（物体类别、属性）— "是什么"</li>
<li>双编码器融合使模型兼具空间定位精度和语义理解能力</li>
</ul>

<h4>LoRA 微调</h4>
<div class="formula-box">
$$W' = W + \\Delta W = W + BA$$
</div>
<p>其中 \\(B \\in \\mathbb{R}^{d \\times r}\\)，\\(A \\in \\mathbb{R}^{r \\times k}\\)，\\(r=32\\) 为低秩维度。</p>
<ul>
<li><strong>全量微调</strong>：7B (100%)，8×A100，24-48h</li>
<li><strong>LoRA 微调</strong>：~100M (1.4%)，1×A100，4-8h</li>
</ul>`,
    advantage: '继承 LLM 语义推理 + 双视觉编码',
    actionType: '256-bin 离散 Token',
    controlHz: '10Hz',
    openSource: '是',
    extraMechanism: 'DINOv2 + SigLIP + LoRA',
    quiz: {
      q: 'OpenVLA 为什么融合 DINOv2 和 SigLIP 两个视觉编码器？',
      options: [
        'A. 单纯增加参数量',
        'B. DINOv2 擅长空间几何、SigLIP 擅长语义，两者互补覆盖"在哪里"和"是什么"',
        'C. 降低推理延迟',
        'D. 减少训练数据需求'
      ],
      answer: 1,
      explain: 'DINOv2 通过自监督学习擅长提取空间几何特征（如物体边界、深度关系），SigLIP 通过对比学习擅长提取语义特征（如物体类别、属性）。机器人操作需要同时理解"在哪里"和"是什么"，双编码器融合兼具两者优势。'
    },
    compareWith: {
      params: '7B',
      action_repr: '256-bin 离散 Token',
      vision_encoder: 'DINOv2 + SigLIP',
      language_model: 'Llama 2 7B',
      control_freq: '10Hz',
      core_innovation: '开源 VLA + 双视觉编码 + LoRA',
      known_issues: '离散化损失动作精度'
    }
  },
  {
    id: 'pi0', num: 7, name: 'π0', fullName: '流匹配 VLA (Physical Intelligence π0)',
    year: '2024.10', org: 'Physical Intelligence', parent: '—',
    paperUrl: 'https://arxiv.org/abs/2410.24164',
    graphCategory: 'flow',
    route: '流匹配',
    motivation: '首次将流匹配引入 VLA，实现 50Hz 高频控制',
    summary: 'π0 首次将流匹配（Flow Matching）引入 VLA 领域，通过 VLM 专家与 Action Expert 的分离设计，仅需 1-10 步 Euler 积分即可生成高质量动作，实现 50Hz 高频控制，在折叠衣物等灵巧任务中表现卓越。',
    keyPoints: [
      '3.3B 参数，PaliGemma 骨干 + 独立 Action Expert（300M）',
      '流匹配：学习从噪声到动作的确定性向量场（ODE），路径为直线',
      '推理仅需 1-10 步 Euler 积分，延迟 20-100ms',
      '控制频率 50Hz，支持精细触觉反馈任务',
      '典型任务：折叠衣物、整理桌面、灵巧装配'
    ],
    detail: `<h4>双模块架构</h4>
<ol>
<li><strong>VLM 专家</strong>（PaliGemma 3B）：视觉-语言理解，可冻结</li>
<li><strong>Block-wise Causal Attention</strong>：语义特征交互</li>
<li><strong>Action Expert</strong>（300M）：专用动作模块，流匹配生成连续动作</li>
</ol>

<h4>流匹配核心公式</h4>
<p>训练目标 — 学习速度场 \\(v_\\theta\\)：</p>
<div class="formula-box">
$$\\mathcal{L}_{FM}(\\theta) = \\mathbb{E}_{\\tau, \\epsilon, A_t} \\left[ \\| v_\\theta(A_t^\\tau, \\tau, O_t) - (A_t - \\epsilon) \\|^2 \\right]$$
</div>
<p>其中 \\(\\tau \\in [0, 1]\\) 为时间步，\\(A_t^\\tau = (1-\\tau)\\epsilon + \\tau A_t\\) 为线性插值路径，\\(\\epsilon \\sim \\mathcal{N}(0, I)\\)。</p>

<h4>推理过程 — ODE 积分（Euler 方法）</h4>
<div class="formula-box">
$$A_t^{\\tau+\\delta} = A_t^\\tau + \\delta \\cdot v_\\theta(A_t^\\tau, \\tau, O_t)$$
</div>
<p>通常仅需 10 步即可获得高质量动作输出。</p>

<h4>流匹配 vs 扩散 的核心差异</h4>
<ul>
<li><strong>路径</strong>：流匹配走直线（ODE），扩散走曲线（SDE→ODE 近似）</li>
<li><strong>效率</strong>：直线路径更短，ODE 比 SDE 求解更快</li>
<li><strong>采样</strong>：1-10 步 Euler 积分 vs 10-50 步去噪</li>
</ul>`,
    advantage: 'VLM 专家 + 流匹配 Action Expert',
    actionType: '流匹配连续',
    controlHz: '50Hz',
    openSource: '是',
    extraMechanism: 'PaliGemma + Block-wise Attention',
    quiz: {
      q: '流匹配相比扩散模型的核心区别是什么？为什么 π0 能实现 50Hz？',
      options: [
        'A. 流匹配参数更少',
        'B. 流匹配学习直线路径（ODE），1-10 步即可完成采样，延迟仅 20ms',
        'C. 流匹配不需要训练',
        'D. 流匹配使用更大的 batch size'
      ],
      answer: 1,
      explain: '扩散模型学习曲线路径（SDE），流匹配学习直线路径（ODE）。直线路径更短，ODE 求解更快，单步 Euler 积分计算量远小于扩散去噪步骤。10 步 × 2ms/步 ≈ 20ms 延迟，满足 50Hz 控制需求。'
    },
    compareWith: {
      params: '3.3B',
      action_repr: '流匹配连续',
      vision_encoder: 'PaliGemma 内置',
      language_model: 'PaliGemma 3B',
      control_freq: '50Hz',
      core_innovation: '首个流匹配 VLA + VLM/Action 分离',
      known_issues: '流匹配框架较新，调参经验较少'
    }
  },
  {
    id: 'rdt1b', num: 8, name: 'RDT-1B', fullName: '扩散 Transformer 双臂策略 (RDT-1B)',
    year: '2024.10', org: 'THU / Shanghai AI Lab', parent: 'Diffusion Policy',
    paperUrl: 'https://arxiv.org/abs/2410.07864',
    graphCategory: 'diffusion',
    route: '扩散',
    motivation: '为双臂操作设计大规模扩散 Transformer，引入物理可解释动作空间',
    summary: 'RDT-1B 是专为双臂操作设计的 1.2B 参数扩散 Transformer，引入物理可解释的统一动作空间和交替条件注入机制，使不同模态在不同层深度融合，避免简单拼接导致的特征干扰。',
    keyPoints: [
      '1.2B 参数的 Diffusion Transformer (DiT)',
      '统一动作空间：物理可解释的 14 维双臂动作表示',
      '交替条件注入：视觉/语言/本体感觉在不同层交替融合',
      '控制频率 6Hz（动作块预测，16 步）',
      '扩散步数：训练 1000 步 → DDIM 推理 50 步'
    ],
    detail: `<h4>统一动作空间</h4>
<p>RDT-1B 定义了物理可解释的统一动作表示：</p>
<ul>
<li>维度 1-3：末端执行器位置 (xyz)</li>
<li>维度 4-6：末端执行器姿态（欧拉角/四元数）</li>
<li>维度 7：夹爪开合 [0, 1]</li>
<li>维度 8-14：（双臂）另一臂动作，同上结构</li>
</ul>

<h4>交替条件注入</h4>
<p>不同于简单拼接多模态 Token，RDT-1B 在 Transformer 的不同层交替注入条件：</p>
<ul>
<li>Layer 1: 注入视觉条件 → Self-Attention</li>
<li>Layer 2: 注入语言条件 → Self-Attention</li>
<li>Layer 3: 注入本体感觉 → Self-Attention</li>
<li>Layer 4: 注入视觉条件 → Self-Attention</li>
<li>...（交替重复）</li>
</ul>
<p>这种设计避免了不同模态特征的相互干扰。</p>

<h4>训练配置</h4>
<ul>
<li>扩散步数：1000 步（训练）→ 50 步（DDIM 推理）</li>
<li>动作块长度：16 步</li>
<li>语言编码：T5-XXL</li>
</ul>`,
    advantage: '物理可解释统一动作空间',
    actionType: '连续扩散（DiT）',
    controlHz: '6Hz',
    openSource: '是',
    extraMechanism: '交替条件注入 + T5-XXL',
    quiz: {
      q: 'RDT-1B 为什么采用"交替条件注入"而非简单拼接？',
      options: [
        'A. 减少参数量',
        'B. 加快推理速度',
        'C. 避免不同模态特征的相互干扰，实现均衡融合',
        'D. 支持更多输入模态'
      ],
      answer: 2,
      explain: '简单拼接多模态 Token 时，不同模态可能在 Self-Attention 中相互干扰（如视觉压制语言）。交替注入使每个模态在专用层中独立处理，再通过跨层传递逐步融合，实现更均衡的多模态理解。'
    },
    compareWith: {
      params: '1.2B',
      action_repr: '连续扩散（DiT）',
      vision_encoder: 'ViT',
      language_model: 'T5-XXL',
      control_freq: '6Hz',
      core_innovation: '统一动作空间 + 交替条件注入',
      known_issues: '需要多卡训练，推理延迟中等'
    }
  },
  {
    id: 'grootn1', num: 9, name: 'GR00T N1', fullName: 'NVIDIA 人形机器人基础模型',
    year: '2025.03', org: 'NVIDIA', parent: 'Diffusion Policy',
    paperUrl: 'https://arxiv.org/abs/2503.14734',
    graphCategory: 'diffusion',
    route: '扩散（双系统）',
    motivation: '借鉴认知科学双系统理论，实现规划与执行的解耦',
    summary: 'GR00T N1 采用认知科学启发的双系统架构：System 2（VLM 慢思考）负责语义理解和任务分解（1-5Hz），System 1（DiT 快反应）负责实时轨迹生成（30Hz），通过异步通信实现规划与执行解耦。',
    keyPoints: [
      '约 2B 参数，双系统架构设计',
      'System 2：Cosmos-Reason VLM，语义推理 @ 1-5Hz',
      'System 1：Diffusion Transformer，实时控制 @ 30Hz',
      '异步消息队列通信，System 2 更新不阻塞 System 1',
      '目标平台：人形机器人（Figure、1X 等）'
    ],
    detail: `<h4>双系统架构</h4>
<ul>
<li><strong>System 2（慢思考）</strong>：
  <ul>
  <li>Cosmos-Reason VLM</li>
  <li>理解复杂指令 → 长程任务规划 → 输出子目标序列</li>
  <li>运行频率：1-5Hz</li>
  </ul>
</li>
<li><strong>System 1（快反应）</strong>：
  <ul>
  <li>Diffusion Transformer (DiT)</li>
  <li>接收子目标条件 → 生成底层动作 → 处理实时反馈</li>
  <li>运行频率：30Hz</li>
  </ul>
</li>
</ul>

<h4>异步通信协议</h4>
<p>两系统通过异步消息队列通信，System 2 更新子目标时不阻塞 System 1 执行。</p>
<ul>
<li>System 2 输出：子目标序列（语义级）</li>
<li>System 1 输出：关节角度/力矩（物理级）</li>
</ul>

<h4>System 1 条件注入</h4>
<p>DiT 动作头采用与 RDT-1B 类似的交替条件注入，融合：</p>
<ul>
<li>视觉观测（多相机）</li>
<li>语言子目标（来自 System 2）</li>
<li>本体感觉（关节角度、力矩）</li>
</ul>`,
    advantage: '双系统认知架构',
    actionType: '扩散连续（DiT）',
    controlHz: '30Hz (System 1)',
    openSource: '是',
    extraMechanism: 'VLM + DiT 异步双系统',
    quiz: {
      q: 'GR00T N1 为什么采用双系统架构而非单一端到端模型？',
      options: [
        'A. 减少参数量',
        'B. 语义理解（慢）和物理控制（快）时间尺度不同，需要频率匹配',
        'C. 增加模型复杂度以提升性能',
        'D. 降低数据需求'
      ],
      answer: 1,
      explain: '复杂任务需要同时进行高层推理（"先拿杯子再倒水"）和低层控制（关节轨迹），单一模型难以兼顾。语义理解需要深度推理（慢，1-5Hz），物理控制需要实时响应（快，30Hz），双系统通过异步通信匹配不同频率需求。'
    },
    compareWith: {
      params: '~2B',
      action_repr: '扩散连续（DiT）',
      vision_encoder: 'Cosmos-Reason VLM',
      language_model: 'VLM 内置',
      control_freq: '30Hz',
      core_innovation: '认知双系统：VLM 规划 + DiT 执行',
      known_issues: '双模型协调复杂'
    }
  },
  {
    id: 'spatialvla', num: 10, name: 'SpatialVLA', fullName: '空间增强 VLA (SpatialVLA)',
    year: '2025.01', org: 'THU / Shanghai AI Lab', parent: 'OpenVLA',
    paperUrl: 'https://github.com/SpatialVLA/SpatialVLA',
    graphCategory: 'autoregressive',
    route: '自回归',
    motivation: '通过 Ego3D 位置编码注入空间上下文，增强 3D 操作精度',
    summary: 'SpatialVLA 通过 Ego3D 位置编码将 3D 空间信息显式注入 VLA 模型，利用深度图和相机参数构建自我中心空间表示，在复杂 3D 环境中显著提升操作精度，同时保持与 VLM Transformer 架构的兼容性。',
    keyPoints: [
      '约 3B 参数，PaliGemma2 骨干',
      'Ego3D 位置编码：显式建模相机-物体-机器人空间关系',
      '融合 RGB + 深度图 + 相机内外参 → 3D-aware 视觉 Token',
      '自我中心空间表示，天然适合操作任务',
      '控制频率约 15Hz'
    ],
    detail: `<h4>Ego3D 位置编码</h4>
<p>传统 VLA 将图像作为扁平 Token 序列输入，丢失了 3D 空间信息。SpatialVLA 引入自我中心 3D 位置编码：</p>
<div class="formula-box">
$$PE_{3D}(x, y, z) = [\\sin(\\omega_x x),\\, \\cos(\\omega_x x),\\, \\sin(\\omega_y y),\\, \\cos(\\omega_y y),\\, \\sin(\\omega_z z),\\, \\cos(\\omega_z z)]$$
</div>
<p>其中 \\((x, y, z)\\) 为相对于机器人基座的 3D 坐标。</p>

<h4>空间上下文注入流程</h4>
<ol>
<li>RGB 图像 → 2D 视觉特征</li>
<li>深度图像 → 3D 点云</li>
<li>相机内外参 → Ego3D 编码</li>
<li>融合生成 3D-aware 视觉 Token</li>
<li>输入 PaliGemma2 骨干进行自回归解码</li>
</ol>

<h4>与传统方法对比</h4>
<ul>
<li><strong>传统 VLA</strong>：2D 隐式空间感知，不使用深度，计算开销低</li>
<li><strong>3D-VLA</strong>：3D 体素化空间感知，计算开销高</li>
<li><strong>SpatialVLA</strong>：Ego3D 编码轻量融合，计算开销中等</li>
</ul>
<p>Ego3D 编码方式与 Transformer 位置编码机制一致，可无缝集成，无需 3D 卷积或点云网络。</p>`,
    advantage: 'Ego3D 空间感知增强',
    actionType: '自回归（连续/离散）',
    controlHz: '15Hz',
    openSource: '是',
    extraMechanism: 'Ego3D PE + PaliGemma2',
    quiz: {
      q: 'SpatialVLA 的 Ego3D 编码相比直接使用深度图的优势是什么？',
      options: [
        'A. 不需要深度信息',
        'B. 自我中心表示天然适合操作，轻量编码方式与 Transformer 兼容',
        'C. 精度更高',
        'D. 推理速度更快'
      ],
      answer: 1,
      explain: 'Ego3D 编码将空间坐标转换为相对于机器人基座的表示（自我中心），天然适合操作任务。它仅通过位置编码注入空间信息，无需 3D 卷积或点云网络，与 Transformer 架构无缝集成。'
    },
    compareWith: {
      params: '~3B',
      action_repr: '自回归',
      vision_encoder: 'PaliGemma2 + Ego3D',
      language_model: 'PaliGemma2 内置',
      control_freq: '15Hz',
      core_innovation: 'Ego3D 位置编码增强空间感知',
      known_issues: '需要深度传感器'
    }
  },
  {
    id: 'hybridvla', num: 11, name: 'HybridVLA', fullName: '混合范式 VLA (HybridVLA)',
    year: '2025.03', org: 'ByteDance / PKU', parent: 'OpenVLA / Diffusion Policy',
    paperUrl: 'https://arxiv.org/abs/2503.10631',
    graphCategory: 'hybrid',
    route: '混合',
    motivation: '在单一 LLM 中统一自回归推理与扩散动作生成',
    summary: 'HybridVLA 创新性地通过 &lt;BOD&gt;/&lt;EOD&gt; 标记在单一 Llama 2 模型中桥接自回归推理与扩散动作生成，实现语义理解用自回归、动作生成用扩散的范式融合，兼具语义理解力与动作平滑性。',
    keyPoints: [
      '7B 参数，Llama 2 骨干',
      '核心创新：\\(\\langle \\text{BOD} \\rangle\\) / \\(\\langle \\text{EOD} \\rangle\\) 标记桥接自回归与扩散',
      '语义推理用自回归，动作生成用扩散',
      '门控融合：\\(a_{\\text{final}} = g \\cdot a_{\\text{discrete}} + (1-g) \\cdot a_{\\text{diffusion}}\\)',
      '控制频率约 9Hz，兼具语义与动作优势'
    ],
    detail: `<h4>桥接机制</h4>
<p>在自回归序列中嵌入特殊标记实现范式切换：</p>
<ol>
<li>输入：[图像Token] [语言指令]</li>
<li>自回归生成：语义 Token → \\(\\langle \\text{BOD} \\rangle\\)</li>
<li>切换至扩散模式：扩散头生成连续动作序列</li>
<li>扩散完成：\\(\\langle \\text{EOD} \\rangle\\)</li>
<li>继续自回归（如需要）</li>
</ol>

<h4>门控融合机制</h4>
<p>通过可学习的门控融合离散 Token 预测与连续扩散输出：</p>
<div class="formula-box">
$$a_{\\text{final}} = g \\cdot a_{\\text{discrete}} + (1-g) \\cdot a_{\\text{diffusion}}$$
</div>
<p>其中门控系数 \\(g = \\sigma(W_g \\cdot h_{\\langle \\text{BOD} \\rangle})\\)，基于 \\(\\langle \\text{BOD} \\rangle\\) 位置的隐状态学习。</p>

<h4>训练流程</h4>
<ol>
<li>冻结 Llama 2 骨干，仅训练扩散头和桥接标记嵌入</li>
<li>两阶段损失：自回归交叉熵 + 扩散去噪 MSE</li>
<li>动态损失权重平衡两种范式</li>
</ol>

<h4>范式融合的意义</h4>
<ul>
<li>自回归擅长语义理解和推理 → 理解复杂指令</li>
<li>扩散擅长连续动作生成 → 平滑精确的物理操作</li>
<li>\\(\\langle \\text{BOD} \\rangle\\) / \\(\\langle \\text{EOD} \\rangle\\) 实现同一前向传递中利用两种范式的优势</li>
</ul>`,
    advantage: '自回归 + 扩散范式融合',
    actionType: '混合（离散+连续）',
    controlHz: '9Hz',
    openSource: '是',
    extraMechanism: 'BOD/EOD 桥接 + 门控融合',
    quiz: {
      q: 'HybridVLA 使用 &lt;BOD&gt;/&lt;EOD&gt; 标记的目的是？',
      options: [
        'A. 增加模型参数量',
        'B. 在同一序列中无缝切换自回归与扩散两种生成模式',
        'C. 提高推理速度',
        'D. 支持多语言输入'
      ],
      answer: 1,
      explain: '&lt;BOD&gt;/&lt;EOD&gt; 是特殊标记，允许模型在自回归生成语义 Token 后，通过 &lt;BOD&gt; 信号切换至扩散模式生成连续动作，再通过 &lt;EOD&gt; 返回自回归模式。这实现了在单一前向传递中同时利用两种范式的优势。'
    },
    compareWith: {
      params: '7B',
      action_repr: '混合（离散+连续）',
      vision_encoder: 'CLIP / DINOv2',
      language_model: 'Llama 2 7B',
      control_freq: '9Hz',
      core_innovation: 'BOD/EOD 桥接自回归与扩散',
      known_issues: '架构复杂，两种损失需平衡'
    }
  }
];

// ================ PAIRWISE COMPARISON DATA ================
const PAIR_COMPARISONS = {
  'rt2-openvla': {
    title: 'RT-2 vs OpenVLA（闭源 vs 开源自回归）',
    dims: [
      ['参数规模', '55B', '7B'],
      ['开源情况', '❌ 闭源', '✅ 完全开源'],
      ['视觉编码', 'PaLI-X 内置', 'DINOv2 + SigLIP 双编码器'],
      ['语言骨干', 'PaLM-E', 'Llama 2'],
      ['微调方式', '全参数（需大量资源）', 'LoRA（1×A100 即可）']
    ],
    analysis: 'RT-2 追求极致语义泛化（55B），OpenVLA 强调可及性（7B + LoRA）。OpenVLA 在多项基准上达到或超越 RT-2-X，证明了开源模型的竞争力。'
  },
  'diffpolicy-act': {
    title: 'Diffusion Policy vs ACT（扩散 vs CVAE）',
    dims: [
      ['生成机制', '迭代去噪', '一次性解码'],
      ['推理步数', '10-50 步', '1 步'],
      ['多模态处理', '天然支持', '通过 CVAE 隐变量'],
      ['控制频率', '10-20Hz', '50Hz'],
      ['训练稳定性', '需调噪声调度', '相对稳定']
    ],
    analysis: 'Diffusion Policy 从生成模型角度建模动作分布，天然适合多峰分布；ACT 从序列预测角度处理，通过动作分块减少累积误差。前者表达能力更强但延迟更高，后者更快但对数据质量要求更高。'
  },
  'pi0-diffpolicy': {
    title: 'π0 vs Diffusion Policy（流匹配 vs 扩散）',
    dims: [
      ['生成范式', '流匹配（ODE）', '扩散（SDE→ODE 近似）'],
      ['采样路径', '直线', '曲线'],
      ['推理步数', '1-10 步', '10-50 步'],
      ['控制频率', '50Hz', '10-20Hz'],
      ['VLM 集成', '专用 Action Expert', '通用条件注入']
    ],
    analysis: '流匹配学习确定性向量场，从噪声到动作走"最短路径"；扩散模型学习随机去噪过程，路径更曲折。π0 适合高频控制灵巧任务，Diffusion Policy 适合对延迟不敏感的标准操作。'
  },
  'openvla-pi0': {
    title: 'OpenVLA vs π0（自回归 vs 流匹配）',
    dims: [
      ['技术路线', '自回归 Token', '流匹配连续'],
      ['参数规模', '7B', '3.3B'],
      ['语义理解', '强（继承 LLM）', '中（Action Expert 独立）'],
      ['动作精度', '受离散化限制', '高（连续输出）'],
      ['控制频率', '10Hz', '50Hz']
    ],
    analysis: 'OpenVLA 最大化利用 LLM 语言理解能力，适合语义复杂但精度要求适中的任务；π0 将语义与动作分离各自优化，适合需要精细连续控制的灵巧任务。'
  },
  'grootn1-hybridvla': {
    title: 'GR00T N1 vs HybridVLA（双系统 vs 混合范式）',
    dims: [
      ['融合方式', '模块级分离（两个模型）', '序列级融合（单一模型）'],
      ['通信方式', '异步消息队列', 'BOD/EOD 标记'],
      ['控制频率', '30Hz (System 1)', '9Hz'],
      ['部署复杂度', '较高（双模型协调）', '较低（单一前向传递）'],
      ['目标平台', '人形机器人', '通用操作']
    ],
    analysis: 'GR00T N1 借鉴认知科学双系统理论，物理分离规划与执行，适合人形机器人全身控制；HybridVLA 追求架构统一，在单一模型内实现范式融合，适合简洁部署。'
  },
  'octo-rdt1b': {
    title: 'Octo vs RDT-1B（轻量 vs 重量扩散）',
    dims: [
      ['参数规模', '93M', '1.2B'],
      ['目标场景', '通用单臂操作', '双臂精密协作'],
      ['条件注入', 'Cross-Attention', '交替条件注入'],
      ['微调成本', '低（单卡可训）', '中（需多卡）'],
      ['动作空间', '通用', '物理可解释统一空间']
    ],
    analysis: 'Octo 追求轻量化和通用性，适合资源受限场景和快速实验；RDT-1B 追求双臂操作极致性能，引入专用设计。前者部署成本低但性能天花板有限，后者性能强但需更多计算资源。'
  }
};
