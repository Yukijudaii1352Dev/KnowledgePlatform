// ================ ALGORITHM DATA ================
const IMG_BASE = '../../assets/images/rl/大模型 RL 算法总结（2026.03版）  -';

const ALGOS = [
  {
    id: 'ppo', num: 1, name: 'PPO', fullName: '近端策略优化 (Proximal Policy Optimization)',
    year: '2017', org: 'OpenAI', parent: '—',
    paperUrl: 'https://arxiv.org/abs/1707.06347',
    graphCategory: 'foundation',
    motivation: '用裁剪目标函数约束策略更新幅度，RLHF 奠基算法',
    summary: 'PPO 是 RLHF 的代表算法，核心创新是用裁剪目标函数来约束策略更新幅度，以低成本实现稳定高效的训练。',
    keyPoints: [
      '涉及 4 个模型：Policy Model、Value Model、Reward Model、Reference Model',
      '4 个流程：Reward Modeling → Rollout → Evaluation → Optimization',
      '裁剪机制：通过 \\(\\text{clip}(\\text{ratio}, 1-\\varepsilon, 1+\\varepsilon)\\) 限制新旧策略概率比，防止过大更新',
      'KL 散度约束 Reference Model 和 Policy Model 分布差异不过大',
      'Value Model 用于 GAE（广义优势估计）计算优势函数'
    ],
    detail: `<h4>1. PPO 涉及的 4 个模型</h4>
<div class="img-wrap"><img src="${IMG_BASE}PPOALL.png" alt="PPO 4个模型"></div>
<ul>
<li><strong>Reference Model</strong>：参数冻结的 SFT 模型初始化，通过 KL 散度约束 Ref 模型和 Policy 模型分布的差异不过大</li>
<li><strong>Reward Model</strong>：评估 policy_model 生成的响应，在 Sequence-Level 输出标量打分</li>
<li><strong>Policy Model</strong>：目标训练的模型，负责执行动作</li>
<li><strong>Value Model</strong>：给出在每一个状态 \\(S_t\\) 下总奖励 \\(V_t\\) 的估计，一般通过增加 Value Head 实现</li>
</ul>

<h4>2. PPO 运行的 4 个流程</h4>
<ul>
<li><strong>Reward Modeling</strong>：训练 reward_model 评估 policy_model 生成的响应</li>
<li><strong>Rollout</strong>：根据输入的 prompt 生成 response，形成 prompt-response pair</li>
<li><strong>Evaluation</strong>：通过 reward 模型给出奖励分数</li>
<li><strong>Optimization</strong>：生成经验数据，优化模型</li>
</ul>

<h4>3. PPO 的目标函数</h4>
<div class="formula-box">
$$J_{PPO}(\\theta) = \\mathbb{E}\\left[\\min\\left(\\frac{\\pi_\\theta(a|s)}{\\pi_{\\theta_{\\text{old}}}(a|s)} A^{\\pi_{\\theta_{\\text{old}}}}(s,a),\\; \\text{clip}\\left(\\frac{\\pi_\\theta(a|s)}{\\pi_{\\theta_{\\text{old}}}(a|s)},\\, 1-\\epsilon,\\, 1+\\epsilon\\right) A^{\\pi_{\\theta_{\\text{old}}}}(s,a)\\right)\\right]$$
</div>
<p>其中 \\(\\frac{\\pi_\\theta(a|s)}{\\pi_{\\theta_{\\text{old}}}(a|s)}\\) 为重要性采样比率。\\(A^{\\pi_{\\theta_{\\text{old}}}}(s,a)\\) 为 GAE 优势函数。</p>

<h4>4. PPO 的 Loss 函数</h4>
<p>Actor-Critic 版本 PPO 除了最大化 PPO 目标函数外，还需约束 Value Model：</p>
<div class="formula-box">
$$L_{\\text{critic}} = \\mathbb{E}\\left[\\left(V_{\\theta_v}(s_t) - V_{\\text{target}}(s_t)\\right)^2\\right]$$
</div>`,
    advantage: 'GAE（广义优势估计），依赖 Value Model',
    importanceSampling: 'Token-Level, \\(\\text{clip}(\\text{ratio}, 1-\\varepsilon, 1+\\varepsilon)\\)',
    lengthHandling: '无特殊处理',
    extraMechanism: 'KL 散度约束 + Value Model',
    quiz: {
      q: 'PPO 中裁剪机制 \\(\\text{clip}(\\text{ratio}, 1-\\varepsilon, 1+\\varepsilon)\\) 的核心目的是什么？',
      options: [
        'A. 加速训练收敛速度',
        'B. 限制新旧策略的概率比，防止策略更新幅度过大',
        'C. 减少 GPU 内存占用',
        'D. 增加探索多样性'
      ],
      answer: 1,
      explain: '裁剪机制的核心目的是限制新旧策略的概率比在 \\([1-\\varepsilon, 1+\\varepsilon]\\) 范围内，防止单次更新时策略变化过大，从而保证训练稳定性。这是 PPO 相比于 TRPO 的关键简化。'
    },
    compareWith: {
      advantage_method: 'GAE + Value Model',
      clip_strategy: '对称裁剪 \\(\\text{clip}(\\text{ratio}, 1-\\varepsilon, 1+\\varepsilon)\\)',
      models_needed: '4 个（Policy, Value, Reward, Reference）',
      core_innovation: '裁剪目标函数约束策略更新',
      known_issues: '需要 Value Model 增加资源开销'
    }
  },
  {
    id: 'dpo', num: 2, name: 'DPO', fullName: '直接偏好优化 (Direct Preference Optimization)',
    year: '2023.05', org: 'Stanford', parent: 'PPO',
    paperUrl: 'https://arxiv.org/abs/2305.18290',
    graphCategory: 'foundation',
    motivation: '简化 PPO 的 4 模型 4 流程，直接在偏好对上优化',
    summary: 'DPO 通过分类损失直接在偏好对上优化策略，绕过了奖励建模步骤。需要 prompt + chosen + rejected 三元组数据。',
    keyPoints: [
      '绕过奖励建模（Reward-Free），直接使用偏好数据优化策略',
      '只需 2 个模型（Policy + Reference），大幅简化',
      '离线方式（Offline），利用预先收集的 pairwise 比较数据',
      '损失函数同时鼓励偏好结果 \\(y_w\\) 概率增加、非偏好结果 \\(y_l\\) 概率减小',
      '参考模型起到隐式奖励函数的作用'
    ],
    detail: `<h4>DPO 的核心思想</h4>
<p>DPO 改进了 PPO 过于复杂的问题，利用预先收集的 pairwise 比较数据（Offline），绕过奖励建模步骤。数据集由 prompt + chosen + rejected 三部分组成。</p>

<h4>DPO 损失函数</h4>
<div class="formula-box">
$$\\mathcal{L}_{\\text{DPO}}(\\pi_\\theta; \\pi_{\\text{ref}}) = -\\mathbb{E}_{(x,y_w,y_l)\\sim\\mathcal{D}}\\left[\\log\\sigma\\left(\\beta\\log\\frac{\\pi_\\theta(y_w|x)}{\\pi_{\\text{ref}}(y_w|x)} - \\beta\\log\\frac{\\pi_\\theta(y_l|x)}{\\pi_{\\text{ref}}(y_l|x)}\\right)\\right]$$
</div>

<h4>直觉分析</h4>
<ul>
<li>对于偏好结果 \\(y_w\\)：期望 \\(\\pi_\\theta(y_w|x)\\) 越大越好</li>
<li>对于非偏好结果 \\(y_l\\)：期望 \\(\\pi_\\theta(y_l|x)\\) 越小越好</li>
<li>如果 \\(\\pi_{\\text{ref}}(y_w|x)\\) 较小（参考模型没正确分类偏好响应），奖励系数更大</li>
<li>如果 \\(\\pi_{\\text{ref}}(y_l|x)\\) 较大（参考模型没正确分类非偏好响应），奖励系数更大</li>
</ul>`,
    advantage: '隐式（通过 log 概率比）',
    importanceSampling: '无（离线方式）',
    lengthHandling: '无',
    extraMechanism: 'Pairwise 偏好数据',
    quiz: {
      q: 'DPO 相比 PPO 最本质的简化是什么？',
      options: [
        'A. 使用更大的 batch size',
        'B. 绕过奖励建模，直接用偏好数据优化策略',
        'C. 增加了更多的训练 epoch',
        'D. 使用了更先进的优化器'
      ],
      answer: 1,
      explain: 'DPO 最本质的简化是绕过了奖励建模步骤（Reward-Free），直接使用 pairwise 偏好数据通过分类损失优化策略模型，将 PPO 的 4 模型 4 流程简化为 2 模型和简单的分类训练。'
    },
    compareWith: {
      advantage_method: '隐式（log 概率比差值）',
      clip_strategy: '无裁剪',
      models_needed: '2 个（Policy, Reference）',
      core_innovation: '用偏好数据直接优化，绕过 Reward Model',
      known_issues: '依赖离线数据质量，无在线探索'
    }
  },
  {
    id: 'grpo', num: 3, name: 'GRPO', fullName: '组相对策略优化 (Group Relative Policy Optimization)',
    year: '2024.02', org: 'DeepSeek', parent: 'PPO',
    paperUrl: 'https://arxiv.org/abs/2402.03300',
    graphCategory: 'core',
    motivation: '移除 Value Model，用 Group 间 reward 比较定义优势值',
    summary: 'GRPO 移除了 PPO 中的 Value Model，采用组内采样的相对奖励来定义优势函数，显著降低了推理时的内存占用和时间开销。用于 DeepSeek R1 的 Reasoning 训练。',
    keyPoints: [
      '移除 Value Model：从 4 模型减至 3 模型（Policy + Reward + Reference）',
      'Group 优势估计：对每个问题 \\(q\\) 采样一组输出 \\(\\{o_1,...,o_G\\}\\)，用组内 reward 归一化计算优势',
      '优势公式：\\(\\hat{A}_i = \\frac{r_i - \\text{mean}(\\{r_1,...,r_G\\})}{\\text{std}(\\{r_1,...,r_G\\})}\\)',
      '仍保持 PPO 形式的裁剪目标函数',
      '适用于 Solution-Level Reward 场景（如数学推理）'
    ],
    detail: `<h4>GRPO 相对 PPO 的核心改动</h4>
<div class="key-point"><strong>核心创新：</strong>移除 Value Model，用 Group 间的 reward 比较来定义优势值。</div>

<p>Solution-level 的 Reward 是非常自然的（只有在 reasoning 结束输出答案之后才能进行评价），因此训练好一个 Value Model 十分困难。</p>

<div class="img-wrap"><img src="${IMG_BASE}截屏2025-02-09 22.41.49.png" alt="GRPO vs PPO"></div>

<h4>GRPO 目标函数</h4>
<div class="formula-box">
$$\\mathcal{J}_{\\text{GRPO}}(\\theta) = \\mathbb{E}_{q \\sim P(Q),\\, \\{o_i\\}_{i=1}^G \\sim \\pi_{\\theta_{\\text{old}}}(O|q)}\\left[\\frac{1}{G}\\sum_{i=1}^{G}\\frac{1}{|o_i|}\\sum_{t=1}^{|o_i|}\\left\\{\\min\\left[\\frac{\\pi_\\theta(o_{i,t}|q,o_{i,<t})}{\\pi_{\\theta_{\\text{old}}}(o_{i,t}|q,o_{i,<t})}\\hat{A}_{i,t},\\; \\text{clip}(\\cdot,\\, 1\\!-\\!\\varepsilon,\\, 1\\!+\\!\\varepsilon)\\hat{A}_{i,t}\\right] - \\beta\\,\\mathbb{D}_{KL}[\\pi_\\theta \\| \\pi_{\\text{ref}}]\\right\\}\\right]$$
</div>

<h4>优势函数计算</h4>
<div class="formula-box">
$$\\hat{A}_i = \\frac{r_i - \\text{mean}(\\{r_1, r_2, \\cdots, r_G\\})}{\\text{std}(\\{r_1, r_2, \\cdots, r_G\\})}$$
</div>

<div class="img-wrap"><img src="${IMG_BASE}Gh5KEU-WMAAhK6F.jpg" alt="GRPO 流程图"></div>`,
    advantage: 'Group 归一化：\\(\\frac{r_i - \\text{mean}}{\\text{std}}\\)',
    importanceSampling: 'Token-Level, 对称裁剪',
    lengthHandling: '序列内平均 \\(\\div |o_i|\\)',
    extraMechanism: 'KL 散度惩罚',
    quiz: {
      q: 'GRPO 移除 Value Model 后，如何估计优势函数？',
      options: [
        'A. 使用 GAE（广义优势估计）',
        'B. 直接使用 Reward 作为优势',
        'C. 在 Group 内对 Reward 进行归一化：\\((r_i - \\text{mean}) / \\text{std}\\)',
        'D. 使用 Monte Carlo 回报估计'
      ],
      answer: 2,
      explain: 'GRPO 对每个问题采样一组（Group）输出，使用组内 Reward 的均值和标准差进行归一化来估计优势：\\(\\hat{A}_i = (r_i - \\text{mean}) / \\text{std}\\)。这种方法用 Group 间的相对比较替代了 Value Model 的绝对估计。'
    },
    compareWith: {
      advantage_method: 'Group 归一化 \\(\\frac{r_i - \\text{mean}}{\\text{std}}\\)',
      clip_strategy: '对称裁剪 \\(\\text{clip}(\\text{ratio}, 1\\!-\\!\\varepsilon, 1\\!+\\!\\varepsilon)\\)',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: '移除 Value Model，Group 优势估计',
      known_issues: '熵坍塌、梯度消失、截断样本噪声、长度偏差'
    }
  },
  {
    id: 'dapo', num: 4, name: 'DAPO', fullName: '动态采样策略优化 (Dynamic Sampling Policy Optimization)',
    year: '2025.03', org: 'ByteDance', parent: 'GRPO',
    paperUrl: 'https://arxiv.org/abs/2503.14476',
    graphCategory: 'core',
    motivation: '解决 GRPO 的熵坍塌、梯度消失、截断样本噪声三大问题',
    summary: 'DAPO 针对 GRPO 的三大问题（熵坍塌、梯度消失、截断样本噪声）提出系统性解决方案：Clip-Higher、动态采样、Token-Level 损失、过长回答奖励塑造。',
    keyPoints: [
      'Clip-Higher：不对称截断 \\(\\text{clip}(r, 1\\!-\\!\\varepsilon_{\\text{low}}, 1\\!+\\!\\varepsilon_{\\text{high}})\\)，提高概率提升幅度 → 缓解熵坍塌',
      'Dynamic Sampling：保证每次采样 reward 不全为 0 或 1 → 解决梯度消失',
      'Token-Level 损失：分母从 \\(|o_i|\\) 改为 \\(\\sum|o_i|\\)，确保每个 token 贡献均等',
      'Overlong Reward Shaping：过长样本过滤 + 软惩罚机制',
      '消融实验显示每个改进都有独立提升'
    ],
    detail: `<h4>GRPO 存在的三大问题</h4>
<ul>
<li><strong>熵坍塌 (Entropy Collapse)</strong>：策略熵在训练初期急剧下降，模型过于自信，无法生成多样化响应</li>
<li><strong>梯度消失 (Gradient-decreasing)</strong>：全对或全错采样组的优势为 0，梯度也为 0</li>
<li><strong>截断样本奖励噪声</strong>：被截断的回答拿不到奖励，惩罚本应正确的推理过程</li>
</ul>

<h4>DAPO 目标函数</h4>
<div class="formula-box">
$$\\mathcal{J}_{\\text{DAPO}}(\\theta) = \\mathbb{E}\\left[\\frac{1}{\\sum_{i=1}^G|o_i|}\\sum_{i=1}^G\\sum_{t=1}^{|o_i|}\\min\\left(r_{i,t}(\\theta)\\hat{A}_{i,t},\\; \\text{clip}\\bigl(r_{i,t}(\\theta),\\, 1\\!-\\!\\varepsilon_{\\text{low}},\\, 1\\!+\\!\\varepsilon_{\\text{high}}\\bigr)\\hat{A}_{i,t}\\right)\\right]$$
$$\\text{s.t. } 0 < |\\{o_i \\mid \\text{is\\_equivalent}(a, o_i)\\}| < G$$
</div>

<h4>Clip-Higher 策略</h4>
<p>不对称截断 \\(\\text{clip}(r_{i,t}(\\theta), 1\\!-\\!\\varepsilon_{\\text{low}}, 1\\!+\\!\\varepsilon_{\\text{high}})\\)：</p>
<ul>
<li>提高 token 概率提升幅度，允许更大探索空间</li>
<li>限制 token 概率降低幅度，稳定训练</li>
</ul>
<div class="img-wrap"><img src="${IMG_BASE}截屏2025-09-26 02.17.08.png" alt="Clip-Higher 效果"><p class="img-caption">Clip-Higher 有效缓解熵坍塌</p></div>

<h4>动态采样 (Dynamic Sampling)</h4>
<div class="formula-box">
$$0 < |\\{o_i \\mid \\text{is\\_equivalent}(a, o_i)\\}| < G$$
</div>
<p>如果采样结果全对或全错就继续采样，保证每个 Group 都具有足够的优势信息。</p>

<h4>过长回答的奖励塑造</h4>
<div class="formula-box">
$$R_{\\text{length}}(y) = \\begin{cases} 0, & |y| \\leq L_{\\max} - L_{\\text{cache}} \\\\ \\frac{(L_{\\max}-L_{\\text{cache}})-|y|}{L_{\\text{cache}}}, & L_{\\max}-L_{\\text{cache}} < |y| \\leq L_{\\max} \\\\ -1, & L_{\\max} < |y| \\end{cases}$$
</div>

<div class="img-wrap"><img src="${IMG_BASE}截屏2025-11-21 01.52.46.png" alt="DAPO 消融实验"><p class="img-caption">DAPO 消融实验：每个改进方法都有提升</p></div>`,
    advantage: 'Group 归一化（同 GRPO）+ 动态采样保证有效',
    importanceSampling: 'Token-Level, 不对称裁剪 (Clip-Higher)',
    lengthHandling: 'Token-Level 均等 \\(\\div\\sum|o_i|\\) + 过长惩罚',
    extraMechanism: '动态采样 + 过长奖励塑造',
    quiz: {
      q: 'DAPO 的 Clip-Higher 策略如何缓解熵坍塌？',
      options: [
        'A. 降低学习率',
        'B. 使用更大的 batch size',
        'C. 不对称截断：允许概率提升更多、限制概率降低，鼓励探索',
        'D. 增加正则化项'
      ],
      answer: 2,
      explain: 'Clip-Higher 使用不对称的截断范围 \\(\\text{clip}(r, 1\\!-\\!\\varepsilon_{\\text{low}}, 1\\!+\\!\\varepsilon_{\\text{high}})\\)，其中 \\(\\varepsilon_{\\text{high}} > \\varepsilon_{\\text{low}}\\)。这允许低概率 token 获得更大的概率提升（鼓励探索），同时限制概率降低的幅度（稳定训练），从而有效防止策略过度确定（熵坍塌）。'
    },
    compareWith: {
      advantage_method: 'Group 归一化 + 动态采样',
      clip_strategy: '不对称裁剪 Clip-Higher',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: 'Clip-Higher + 动态采样 + Token-Level 损失',
      known_issues: '动态采样增加计算开销'
    }
  },
  {
    id: 'drgrpo', num: 5, name: 'Dr.GRPO', fullName: '修正 GRPO 优势估计偏差',
    year: '2025.03', org: 'Sea AI Lab', parent: 'GRPO',
    paperUrl: 'https://arxiv.org/abs/2503.20783',
    graphCategory: 'core',
    motivation: '修正 GRPO 的响应长度偏差和问题难度偏差',
    summary: 'Dr.GRPO 发现并修正了 GRPO 中两个维度的偏差：响应长度偏差（\\(\\div|o_i|\\)）和问题难度偏差（\\(\\div\\text{std}\\)）。修正方法是直接移除这两个归一化项。',
    keyPoints: [
      '响应长度偏差：正确短回答获得更大梯度，错误长回答受更小惩罚',
      '问题难度偏差：标准差较低的问题（过简/过难）权重过大',
      '修正方法：不除以 \\(|o_i|\\)，不除以 \\(\\text{std}\\)',
      '修正后的优势简化为 \\(\\hat{A}_i = r_i - \\text{mean}(\\{r_1,...,r_G\\})\\)',
      '与 DAPO 同期，但直接面向 GRPO 改进'
    ],
    detail: `<h4>GRPO 的两个偏差</h4>
<ul>
<li><strong>响应长度偏差 (Response-level length bias)</strong>：
  <ul>
  <li>当优势 \\(\\hat{A}_{i,t} > 0\\)（回答正确）时，较短回答产生更大梯度更新</li>
  <li>当优势 \\(\\hat{A}_{i,t} < 0\\)（回答错误）时，较长回答因 \\(|o_i|\\) 较大而受更小惩罚</li>
  </ul>
</li>
<li><strong>问题难度偏差 (Question-level difficulty bias)</strong>：
  <ul>
  <li>标准差较低的问题（特别简单或特别困难）得到更大权重</li>
  <li>与常见的 batch 归一化不同，按问题归一化会引入难度相关偏置</li>
  </ul>
</li>
</ul>

<div class="img-wrap"><img src="${IMG_BASE}截屏2025-11-21 02.41.48.png" alt="Dr.GRPO 偏差分析"></div>

<h4>修正后的目标函数</h4>
<div class="formula-box">
$$\\frac{1}{G}\\sum_{i=1}^G\\sum_{t=1}^{|o_i|}\\left\\{\\min\\left[\\frac{\\pi_\\theta(o_{i,t}|q,o_{i,<t})}{\\pi_{\\theta_{\\text{old}}}(o_{i,t}|q,o_{i,<t})}\\hat{A}_{i,t},\\; \\text{clip}\\left(\\frac{\\pi_\\theta(o_{i,t}|q,o_{i,<t})}{\\pi_{\\theta_{\\text{old}}}(o_{i,t}|q,o_{i,<t})},\\, 1\\!-\\!\\epsilon,\\, 1\\!+\\!\\epsilon\\right)\\hat{A}_{i,t}\\right]\\right\\}$$
$$\\text{where } \\hat{A}_{i,t} = R(q,o_i) - \\text{mean}\\bigl(\\{R(q,o_1), \\ldots, R(q,o_G)\\}\\bigr)$$
</div>
<p>移除了：① 序列长度归一化 \\(\\div|o_i|\\)，② 奖励标准差归一化 \\(\\div\\text{std}\\)。</p>`,
    advantage: '\\(r_i - \\text{mean}\\) 无 std 归一化',
    importanceSampling: 'Token-Level, 对称裁剪',
    lengthHandling: '不除以 \\(|o_i|\\)（移除长度归一化）',
    extraMechanism: '—',
    quiz: {
      q: 'Dr.GRPO 发现 GRPO 的长度偏差会导致什么现象？',
      options: [
        'A. 模型倾向于生成更多 token',
        'B. 正确时偏好短回答，错误时偏好长回答',
        'C. 所有回答长度趋于一致',
        'D. 完全无法收敛'
      ],
      answer: 1,
      explain: '由于 GRPO 在序列内做了 \\(\\div|o_i|\\) 的平均，当优势为正（正确）时短回答梯度更大（偏好短回答），当优势为负（错误）时长回答惩罚更小（偏好长回答）。这就是 Dr.GRPO 要修正的响应长度偏差。'
    },
    compareWith: {
      advantage_method: '\\(r_i - \\text{mean}\\)（不除以 std）',
      clip_strategy: '对称裁剪 \\(\\text{clip}(\\text{ratio}, 1\\!-\\!\\varepsilon, 1\\!+\\!\\varepsilon)\\)',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: '移除长度和难度归一化偏差',
      known_issues: 'GPG 认为去掉 std 过于草率'
    }
  },
  {
    id: 'gpg', num: 6, name: 'GPG', fullName: 'Group Policy Gradient',
    year: '2025.04', org: 'Alibaba / AMAP', parent: 'GRPO / Dr.GRPO',
    paperUrl: 'https://arxiv.org/abs/2504.02546',
    graphCategory: 'core',
    motivation: '修正全对/全错样本带来的梯度偏差 + 纠正 Dr.GRPO 的优势缩放问题',
    summary: 'GPG 提出 AGE（Accurate Gradient Estimation）因子 \\(\\alpha = B/(B-M)\\) 纠正无效样本的梯度偏差，并认为 Dr.GRPO 去掉标准差归一化过于草率。',
    keyPoints: [
      '全对/全错样本梯度为 0，但在 batch 分母中占位，导致有效梯度被稀释',
      'AGE 因子 \\(\\alpha = B/(B-M)\\)：用有效样本数校正梯度估计',
      '同时使用 DAPO 的动态采样：当无效比例过高时重新采样',
      '认为 Dr.GRPO 去掉 std 过于草率，实验显示无明显提升',
      '直接优化原始目标函数，提升 RL 训练效率'
    ],
    detail: `<h4>梯度偏差问题</h4>
<p>给定训练 batch（批大小 \\(B\\)），前 \\(M\\) 个样本全对或全错（梯度为 0）。标准反向传播的梯度估计：</p>
<div class="formula-box">
$$g = \\frac{\\sum_{i=1}^B g_i}{B} = \\frac{\\sum_{i=M+1}^B g_i}{B}$$
</div>
<p>前 \\(M\\) 个样本虽然梯度为 0，但在分母中占位，稀释了有效梯度。</p>

<h4>AGE（Accurate Gradient Estimation）</h4>
<div class="formula-box">
$$\\hat{g} = \\frac{\\sum_{i=M+1}^B g_i}{B-M} = \\alpha \\cdot g, \\quad \\alpha = \\frac{B}{B-M}$$
</div>

<div class="img-wrap"><img src="${IMG_BASE}截屏2026-03-02 00.16.37.png" alt="GPG AGE"></div>

<div class="img-wrap"><img src="${IMG_BASE}截屏2025-11-21 02.53.19.png" alt="各算法损失函数和优势估计对比"><p class="img-caption">到 GPG 为止的 RL 算法损失函数和优势估计方法对比</p></div>`,
    advantage: '带 \\(\\alpha\\) 修正的 Group 归一化',
    importanceSampling: 'on-policy, \\(-\\log \\pi\\)',
    lengthHandling: 'Token-Level 均等 \\(\\div\\sum|o_i|\\)',
    extraMechanism: 'AGE 因子 + 动态采样',
    quiz: {
      q: 'GPG 中的 AGE 因子 \\(\\alpha = B/(B-M)\\) 解决的是什么问题？',
      options: [
        'A. 学习率衰减问题',
        'B. 全对/全错样本占位导致有效梯度被稀释',
        'C. 模型参数量过大的问题',
        'D. 数据分布偏移问题'
      ],
      answer: 1,
      explain: '在一个 batch 中，全对或全错的采样组梯度为 0，但它们在分母 \\(B\\) 中占了 \\(M\\) 个位置，使得有效梯度被 \\(B\\) 而非 \\(B-M\\) 除，导致梯度被稀释。AGE 因子 \\(\\alpha=B/(B-M)\\) 对此进行校正。'
    },
    compareWith: {
      advantage_method: '\\(\\alpha \\cdot \\frac{r_i - \\text{mean}}{F_{\\text{norm}}}\\)',
      clip_strategy: '无（直接 \\(-\\log \\pi\\)）',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: 'AGE 梯度校正因子',
      known_issues: '对 Dr.GRPO 效果存疑'
    }
  },
  {
    id: 'gmpo', num: 7, name: 'GMPO', fullName: '几何平均策略优化 (Geometric-Mean Policy Optimization)',
    year: '2025.07', org: '', parent: 'GRPO / Dr.GRPO / GPG',
    paperUrl: 'https://arxiv.org/abs/2507.20673',
    graphCategory: 'specialized',
    motivation: '用几何平均替代算术平均，修正离群奖励对策略更新的影响',
    summary: 'GMPO 观察到 GRPO 用 \\(|o_i|\\) 做算术平均对异常值（outliers）非常敏感，极端的重要性采样比率会导致策略更新不稳定。用几何平均拉平异常影响。',
    keyPoints: [
      'GRPO 算术平均对异常值敏感：极端 ratio 或优势值导致不稳定',
      '几何平均值 \\((\\prod|\\cdot|)^{1/|o_i|}\\) 对异常值更鲁棒',
      '使用 \\(\\text{sgn}(\\hat{A})\\) 符号函数保持梯度方向正确性',
      '高鲁棒性使重要性比率保持在更稳定范围',
      '调和了 Dr.GRPO 和 GPG 关于长度归一化的争议'
    ],
    detail: `<h4>算术平均 vs 几何平均</h4>
<div class="img-wrap"><img src="${IMG_BASE}截屏2026-03-02 00.58.04.png" alt="算术平均问题"></div>

<h4>GMPO 目标函数</h4>
<div class="formula-box">
$$\\mathcal{J}_{\\text{GMPO}}(\\pi_\\theta) = \\frac{1}{G}\\sum_{i=1}^G\\left\\{\\prod_{t=1}^{|o_i|}\\left|\\min\\left[\\rho_{i,t}(\\theta)\\hat{A}_i,\\; \\text{clip}\\bigl(\\rho_{i,t}(\\theta),\\, \\epsilon_{\\text{low}},\\, \\epsilon_{\\text{high}}\\bigr)\\hat{A}_i\\right]\\right|\\right\\}^{\\frac{1}{|o_i|}} \\cdot \\text{sgn}(\\hat{A}_i)$$
</div>

<div class="img-wrap"><img src="${IMG_BASE}截屏2026-03-02 01.02.45.png" alt="GMPO 稳定性"><p class="img-caption">几何平均使重要性比率保持更稳定</p></div>`,
    advantage: 'Group 归一化（同 GRPO）',
    importanceSampling: 'Token-Level, 几何平均聚合',
    lengthHandling: '几何平均隐式处理 \\(\\wedge 1/|o_i|\\)',
    extraMechanism: '\\(\\text{sgn}\\) 符号函数',
    quiz: {
      q: '为什么 GMPO 用几何平均替代算术平均？',
      options: [
        'A. 几何平均计算更快',
        'B. 几何平均对异常值（outliers）更鲁棒，避免极端 ratio 主导更新',
        'C. 几何平均可以减少 GPU 内存',
        'D. 几何平均可以增加探索性'
      ],
      answer: 1,
      explain: '算术平均对异常值非常敏感，极端的重要性采样比率会主导整个策略更新方向。几何平均通过取乘积的 \\(1/n\\) 次方，能有效拉平异常值的影响，使策略更新更稳定。'
    },
    compareWith: {
      advantage_method: 'Group 归一化',
      clip_strategy: '不对称裁剪 + 几何平均聚合',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: '几何平均替代算术平均',
      known_issues: '几何平均计算复杂度略高'
    }
  },
  {
    id: 'cispo', num: 8, name: 'CISPO', fullName: 'Clipped Importance Sampling Policy Optimization',
    year: '2025.06', org: 'MiniMax', parent: 'PPO / GRPO',
    paperUrl: 'https://arxiv.org/abs/2506.13585',
    graphCategory: 'specialized',
    motivation: '避免 PPO/GRPO 的 CLIP 丢弃重要 Token（如反思性 Token）的梯度',
    summary: 'CISPO 发现 PPO/GRPO 中被 clip 的 Token 梯度为 0，导致反思性 Token（如 "However"、"Wait"）无法贡献梯度。基于 REINFORCE 框架保留 \\(\\log \\pi\\) 项，使被裁剪 Token 仍有梯度。',
    keyPoints: [
      '反思性 Token（Wait、However、Recheck）是推理路径"分叉点"，概率低但重要',
      '在 PPO/GRPO 中，这些 Token 的大 ratio 会在第一次更新后被 clip 掉',
      'CISPO 基于 REINFORCE，保留 \\(\\log \\pi\\) 项 → 即使 ratio 被裁剪，梯度仍不为 0',
      '掩码 \\(M_{i,t}\\) 动态调整：正优势时抑制过大更新，负优势时阻止过小更新',
      '相比 GRPO 和 DAPO 训练效率上限更高'
    ],
    detail: `<h4>问题：CLIP 丢弃重要 Token 梯度</h4>
<p>反思性行为相关的 Token（如 "However"、"Recheck"、"Wait"、"Aha"）在词表中概率较低，因此产生较大的重要性采样比率 \\(r_{i,t}\\)，在第一次 on-policy 更新后就被 clipping 掉。</p>

<div class="img-wrap"><img src="${IMG_BASE}截屏2026-03-02 01.28.34.png" alt="GRPO/DAPO/CISPO 对比"><p class="img-caption">GRPO、DAPO、CISPO 的训练效率（上限）比较</p></div>

<h4>CISPO 目标函数</h4>
<div class="formula-box">
$$\\mathcal{J}_{\\text{CISPO}}(\\theta) = \\mathbb{E}\\left[\\frac{1}{\\sum_{i=1}^G|o_i|}\\sum_{i=1}^G\\sum_{t=1}^{|o_i|} \\text{sg}\\bigl(\\hat{r}_{i,t}(\\theta)\\bigr) \\, \\hat{A}_{i,t} \\, \\log\\pi_\\theta(o_{i,t}|q,o_{i,<t})\\right]$$
</div>
<p>其中 \\(\\hat{r}_{i,t}(\\theta) = \\text{clip}\\bigl(r_{i,t}(\\theta),\\, 1\\!-\\!\\epsilon_{\\text{low}}^{IS},\\, 1\\!+\\!\\epsilon_{\\text{high}}^{IS}\\bigr)\\) 为重要性采样裁剪。</p>
<p>由于存在 \\(\\log\\pi_\\theta\\) 项，即使 Token 重要性采样被裁剪，梯度仍然不为 0。</p>

<h4>掩码机制</h4>
<div class="formula-box">
$$M_{i,t} = \\begin{cases} 0, & \\hat{A}_{i,t}>0 \\text{ and } r_{i,t}(\\theta) > 1+\\epsilon_{\\text{high}} \\\\ 0, & \\hat{A}_{i,t}<0 \\text{ and } r_{i,t}(\\theta) < 1-\\epsilon_{\\text{low}} \\\\ 1, & \\text{otherwise} \\end{cases}$$
</div>`,
    advantage: 'Group 归一化',
    importanceSampling: '\\(\\text{sg}(\\text{clip}(r)) \\cdot \\log \\pi\\)（保留梯度）',
    lengthHandling: 'Token-Level 均等 \\(\\div\\sum|o_i|\\)',
    extraMechanism: '动态掩码 \\(M_{i,t}\\)',
    quiz: {
      q: 'CISPO 如何保证被 clip 的 Token 仍有梯度贡献？',
      options: [
        'A. 完全移除 clip 机制',
        'B. 使用更小的 clip 范围',
        'C. 基于 REINFORCE，保留 \\(\\log \\pi\\) 项，使梯度始终非零',
        'D. 将 clip 范围动态调整'
      ],
      answer: 2,
      explain: 'CISPO 的关键在于使用 REINFORCE 框架中的 \\(\\log \\pi\\) 项。在 PPO/GRPO 中，被 clip 的 Token ratio 对应的梯度为 0；但在 CISPO 中，即使 ratio 被 stop-gradient+clip，\\(\\log \\pi(o_{i,t})\\) 仍然参与梯度计算，因此梯度始终非零。'
    },
    compareWith: {
      advantage_method: 'Group 归一化',
      clip_strategy: '\\(\\text{sg}(\\text{clip}(r)) \\cdot \\log \\pi\\)',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: '基于 REINFORCE 保留被裁剪 Token 梯度',
      known_issues: 'REINFORCE 方差可能较高'
    }
  },
  {
    id: 'gfpo', num: 9, name: 'GFPO', fullName: '多采样少思考 (Group Filtered Policy Optimization)',
    year: '2025.08', org: 'Microsoft', parent: 'GRPO',
    paperUrl: 'https://arxiv.org/abs/2508.09726',
    graphCategory: 'specialized',
    motivation: '解决 RLVR 模型为拿正确奖励而生成冗长无效答案的问题',
    summary: 'GFPO 是一种拒绝采样（Rejection Sampling）算法：训练时多采样，筛选出"简洁正确"子集，只在该子集内使用 GRPO。72% 的 AIME25 问题中，较长回答更容易是错误的。',
    keyPoints: [
      '问题：模型为拿正确奖励生成极其冗长的 reasoning trace',
      '72% 的 AIME25 问题中较长回答更容易错误',
      '拒绝采样：按 metric 排序，选择前 \\(k\\) 个简洁样本',
      '只在掩码 \\(m\\) 下计算优势，鼓励简洁正确回答',
      '训练后模型长度从 14k 降低，同时保持准确率'
    ],
    detail: `<h4>问题背景</h4>
<ul>
<li>模型为拿"正确奖励"往往生成极其冗长的 reasoning trace</li>
<li>很多 token 是重复的、无意义的 filler</li>
<li>GRPO 训练后模型长度从 4k 暴涨到 14k 令牌</li>
<li>72% 的 AIME25 问题中，较长回答更容易是错误的</li>
</ul>

<h4>GFPO 算法流程</h4>
<ol>
<li>对每个回答 \\(o_i\\) 计算评分：\\(\\text{scores} = [\\text{metric}(o_i)]_{i=1}^{G}\\)</li>
<li>按排序方向排序，取前 \\(k\\) 个构造保留集合 \\(\\mathcal{S}\\)</li>
<li>为整组构造 0/1 掩码 \\(m\\)，属于 \\(\\mathcal{S}\\) 的为 1，否则为 0</li>
<li>只在掩码 \\(m\\) 下计算优势和梯度</li>
</ol>

<div class="formula-box">
$$\\hat{A}_{i,t}^{(m)} = \\frac{R(q,o_i) - \\text{mean}\\{R(q,o_{s_j})\\}}{\\text{std}\\{R(q,o_{s_j})\\}} \\cdot m_i$$
</div>`,
    advantage: '掩码子集内 Group 归一化',
    importanceSampling: 'Token-Level, 对称裁剪',
    lengthHandling: '拒绝采样筛选简洁回答',
    extraMechanism: '拒绝采样 + 掩码',
    quiz: {
      q: 'GFPO 的"拒绝采样"策略主要目标是？',
      options: [
        'A. 增加训练数据量',
        'B. 筛选出简洁正确的子集，避免冗长无效的推理',
        'C. 加快采样速度',
        'D. 提高模型的泛化能力'
      ],
      answer: 1,
      explain: 'GFPO 的核心思想是"多采样少思考"：通过拒绝采样按照指定 metric（如长度）筛选简洁正确的回答子集，只在该子集内进行 GRPO 训练，避免模型学习冗长无效的推理模式。'
    },
    compareWith: {
      advantage_method: '掩码子集 Group 归一化',
      clip_strategy: '对称裁剪',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: '拒绝采样筛选简洁子集',
      known_issues: '筛选阈值需要调参'
    }
  },
  {
    id: 'gspo', num: 10, name: 'GSPO', fullName: '序列级重要性采样 (Group Sequence Policy Optimization)',
    year: '2025.07', org: '', parent: 'GRPO',
    paperUrl: 'https://arxiv.org/abs/2507.18071',
    graphCategory: 'arch',
    motivation: '重要性采样和奖励粒度不对齐，在 MoE 架构中尤为严重',
    summary: 'GSPO 指出 GRPO 系列的 Token-Level 重要性采样与 Sequence-Level 奖励不对齐。在 MoE 中新旧策略激活不同专家会放大 Token 级噪声。采用 Sequence-Level 重要性采样并做长度归一化。',
    keyPoints: [
      'Token-Level 重要性采样 vs Sequence-Level Reward → 粒度不对齐',
      'MoE 架构中新旧策略激活不同 Expert，放大 Token 级噪声',
      'Sequence-Level 重要性比率：\\(s_i = \\left(\\frac{\\pi_\\theta(y_i|x)}{\\pi_{\\text{old}}(y_i|x)}\\right)^{1/|y_i|}\\)',
      '长度归一化 \\((\\wedge 1/|y_i|)\\) 减小序列长度偏差',
      '对比直接去 Sequence-Level，还对比了 Dr.GRPO'
    ],
    detail: `<h4>粒度不对齐问题</h4>
<ul>
<li>GRPO 重要性采样是 Per-Token 粒度，但 Reward 是 Sequence 粒度 → 不对齐</li>
<li>Token 级别单次采样使重要性权重产生噪声</li>
<li>在 MoE 结构中，新旧策略可能激活不同专家，进一步增大噪声</li>
</ul>

<h4>GSPO 目标函数</h4>
<div class="formula-box">
$$\\mathcal{J}_{\\text{GSPO}}(\\theta) = \\mathbb{E}\\left[\\frac{1}{G}\\sum_{i=1}^G \\min\\left(s_i(\\theta)\\hat{A}_i,\\; \\text{clip}\\bigl(s_i(\\theta),\\, 1\\!-\\!\\varepsilon,\\, 1\\!+\\!\\varepsilon\\bigr)\\hat{A}_i\\right)\\right]$$
</div>

<h4>序列级重要性比率（长度归一化）</h4>
<div class="formula-box">
$$s_i(\\theta) = \\left(\\frac{\\pi_\\theta(y_i|x)}{\\pi_{\\theta_{\\text{old}}}(y_i|x)}\\right)^{\\frac{1}{|y_i|}} = \\exp\\left(\\frac{1}{|y_i|}\\sum_{t=1}^{|y_i|}\\log\\frac{\\pi_\\theta(y_{i,t}|x,y_{i,<t})}{\\pi_{\\theta_{\\text{old}}}(y_{i,t}|x,y_{i,<t})}\\right)$$
</div>`,
    advantage: 'Group 归一化',
    importanceSampling: 'Sequence-Level（长度归一化）',
    lengthHandling: '序列级 ratio 隐式处理',
    extraMechanism: '面向 MoE 架构优化',
    quiz: {
      q: 'GSPO 为什么将重要性采样从 Token-Level 提升到 Sequence-Level？',
      options: [
        'A. Sequence-Level 计算更简单',
        'B. 对齐 Sequence-Level Reward 的粒度，减少 Token 级噪声（尤其在 MoE 中）',
        'C. 可以使用更大的 batch size',
        'D. 减少模型参数量'
      ],
      answer: 1,
      explain: 'GRPO 的重要性采样是 Token 级别的，但 Reward 是 Sequence 级别的，两者粒度不对齐。尤其在 MoE 架构中，新旧策略可能激活不同专家，Token 级采样噪声更大。GSPO 统一为 Sequence-Level 解决了这个问题。'
    },
    compareWith: {
      advantage_method: 'Group 归一化',
      clip_strategy: 'Sequence-Level ratio + 裁剪',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: '序列级重要性采样对齐奖励粒度',
      known_issues: '序列级 ratio 可能丢失 Token 细节'
    }
  },
  {
    id: 'sapo', num: 11, name: 'SAPO', fullName: '软自适应策略优化 (Soft Adaptive Policy Optimization)',
    year: '2025.11', org: 'Alibaba / Qwen', parent: 'GSPO / GRPO',
    paperUrl: 'https://arxiv.org/abs/2511.20347',
    graphCategory: 'arch',
    motivation: '硬截断可能抑制有效学习信号，稳定性与学习效率难以兼顾',
    summary: 'SAPO 用 Sigmoid 衰减函数替代硬截断，实现软置信区域。配合非对称温度设计（\\(\\tau_{\\text{neg}} > \\tau_{\\text{pos}}\\)），负优势衰减更快以抑制不稳定性。',
    keyPoints: [
      'Token 级软置信区域：Sigmoid 函数使梯度在 \\(r=1\\) 处最大，偏离时平滑衰减',
      '非对称温度：\\(\\tau_{\\text{neg}} > \\tau_{\\text{pos}}\\)，负优势 Token 梯度衰减更快',
      '防止梯度消失和更新幅度过大',
      '类似 Clip-Higher 的思想，但用连续函数替代离散截断',
      '兼顾稳定性与学习效率'
    ],
    detail: `<h4>硬截断的问题</h4>
<p>先前的 RL 方法（GSPO、GRPO）通过硬截断降低 Token-Level 重要性比率的高方差。但硬截断可能抑制有效学习信号。</p>

<div class="img-wrap"><img src="${IMG_BASE}截屏2025-12-05 01.09.37.png" alt="SAPO vs Hard Clip"><p class="img-caption">左：目标函数随 ratio 变化；右：策略梯度系数随 ratio 变化</p></div>

<h4>SAPO 目标函数</h4>
<div class="formula-box">
$$\\mathcal{J}(\\theta) = \\mathbb{E}\\left[\\frac{1}{G}\\sum_{i=1}^G\\frac{1}{|y_i|}\\sum_{t=1}^{|y_i|} f_{i,t}\\bigl(r_{i,t}(\\theta)\\bigr) \\, \\hat{A}_{i,t}\\right]$$
</div>
<div class="formula-box">
$$f_{i,t}(x) = \\sigma\\bigl(\\tau_{i,t}(x-1)\\bigr) \\cdot \\frac{4}{\\tau_{i,t}}, \\qquad \\tau_{i,t} = \\begin{cases} \\tau_{\\text{pos}}, & \\hat{A}_{i,t} > 0 \\\\ \\tau_{\\text{neg}}, & \\text{otherwise} \\end{cases}$$
</div>
<p>其中 \\(\\sigma(x) = \\frac{1}{1+e^{-x}}\\) 为 Sigmoid 函数，\\(\\tau_{\\text{neg}} > \\tau_{\\text{pos}}\\) 使负优势 Token 梯度衰减更快。</p>`,
    advantage: 'Group 归一化',
    importanceSampling: 'Sigmoid 软截断 + 非对称温度',
    lengthHandling: '序列内平均 \\(\\div|y_i|\\)',
    extraMechanism: '非对称温度 \\(\\tau_{\\text{pos}} / \\tau_{\\text{neg}}\\)',
    quiz: {
      q: 'SAPO 的非对称温度设计 (\\(\\tau_{\\text{neg}} > \\tau_{\\text{pos}}\\)) 意味着什么？',
      options: [
        'A. 正优势 Token 梯度衰减更快',
        'B. 负优势 Token 梯度衰减更快，抑制不稳定性',
        'C. 所有 Token 梯度完全相同',
        'D. 温度与梯度无关'
      ],
      answer: 1,
      explain: '\\(\\tau_{\\text{neg}} > \\tau_{\\text{pos}}\\) 意味着当优势为负时，Sigmoid 函数的"宽度"更大，梯度随 ratio 偏离 1 衰减得更快。这是因为负优势常常引入训练不稳定性，需要更严格地约束对应的策略更新幅度。'
    },
    compareWith: {
      advantage_method: 'Group 归一化',
      clip_strategy: 'Sigmoid 软截断（连续）',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: '软置信区域 + 非对称温度',
      known_issues: '温度参数需要调优'
    }
  },
  {
    id: 'gdpo', num: 12, name: 'GDPO', fullName: '优势值分辨率修正 (Group Decomposed Policy Optimization)',
    year: '2026.01', org: 'NVIDIA / HKUST', parent: 'GRPO',
    paperUrl: 'https://arxiv.org/abs/2601.05242',
    graphCategory: 'specialized',
    motivation: '多 Reward 场景下 GRPO 先加和再归一化导致优势值分辨率下降，引发奖励崩溃',
    summary: 'GDPO 发现 GRPO 直接将多个 Reward 加和后归一化会导致优势组合数减少（分辨率下降），引发奖励崩溃。提出先归一化再加和，并用 batch-wise 归一化保证稳定性。',
    keyPoints: [
      '优势值分辨率：出现的优势组合越多，分辨率越高',
      'GRPO 先加和再归一化：9 种奖励组合只对应 2 种优势组合',
      'GDPO 先归一化再加和：保留多 Reward 场景的分辨率',
      '最后需 batch-wise 归一化：防止数值尺度随奖励数量膨胀',
      '克服奖励稀疏问题，解决奖励崩溃'
    ],
    detail: `<h4>优势值分辨率问题</h4>
<p>"优势值分辨率"：出现的优势组合越多，优势值分辨率越高，能克服奖励稀疏问题。</p>

<div class="img-wrap"><img src="${IMG_BASE}截屏2026-01-13 00.37.23.png" alt="GDPO 分辨率问题"><p class="img-caption">GRPO 的 9 种奖励组合本质上只对应 2 种优势组合</p></div>

<p>例如两个 0/1 奖励、两次 rollout 采样。每次 rollout 总奖励 \\(\\text{roll} \\in \\{0,1,2\\}\\)，共 \\(3 \\times 3 = 9\\) 种组合，但 GRPO 先加和再归一化只产生 2 种优势组合。</p>

<h4>GDPO 的解决方案</h4>
<ol>
<li><strong>先 group-wise 归一化，再加和</strong>：保留多 Reward 场景的分辨率</li>
<li><strong>batch-wise 归一化</strong>：确保数值尺度不随奖励数量膨胀</li>
</ol>

<div class="img-wrap"><img src="${IMG_BASE}截屏2026-01-13 01.05.43.png" alt="GDPO 方案"><p class="img-caption">GDPO 先归一化再加和 vs GRPO 先加和再归一化</p></div>`,
    advantage: '先归一化再加和 + batch-wise 归一化',
    importanceSampling: 'Token-Level, 对称裁剪',
    lengthHandling: '同 GRPO',
    extraMechanism: '解耦多 Reward 归一化',
    quiz: {
      q: 'GDPO 将 GRPO 的"先加和再归一化"改为"先归一化再加和"的原因是？',
      options: [
        'A. 减少计算量',
        'B. 先加和再归一化会减少优势组合数（降低分辨率），导致奖励崩溃',
        'C. 先归一化再加和可以使用更多 GPU',
        'D. 先归一化可以减少内存占用'
      ],
      answer: 1,
      explain: '在多 Reward 场景下，GRPO 先将多个 Reward 加和成总分再做 group-wise 归一化，会使原本丰富的奖励组合坍缩为少数几种优势组合（分辨率下降）。GDPO 先对每种 Reward 分别做归一化再加和，保留了多奖励的分辨率，克服了奖励稀疏和崩溃问题。'
    },
    compareWith: {
      advantage_method: '先 group 归一化再加和 + batch 归一化',
      clip_strategy: '对称裁剪',
      models_needed: '3 个（Policy, Reward, Reference）',
      core_innovation: '解耦多奖励归一化顺序',
      known_issues: '需要多个独立 Reward'
    }
  }
];
