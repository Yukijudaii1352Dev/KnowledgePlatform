# 📚 KnowledgePlatform

个人知识体系平台 —— 将手工整理的知识文档转化为交互式可视化网页。

## 🌐 在线访问

部署在 GitHub Pages 上，访问地址：

> **https://你的用户名.github.io/KnowledgePlatform/**

## 📂 已有知识模块

| 领域 | 专题 | 包含内容 |
|------|------|---------|
| 🤖 大语言模型 (LLM) | RLVR 算法 | 12 种 RL 算法的时间线、演化图谱、详解、对比 |
| 🦾 具身智能 | VLA 模型 | 11 种 VLA 模型的时间线、演化图谱、详解、对比 |

## 🚀 部署指南

### 前置要求

1. **GitHub 账号**
2. **Personal Access Token**：在 [GitHub Settings → Tokens](https://github.com/settings/tokens) 创建，需勾选 `repo` 和 `workflow` 权限

### 首次部署

```bash
bash deploy.sh --init <你的GitHub用户名> <仓库名> <Token>
```

例如：
```bash
bash deploy.sh --init zhangsan KnowledgePlatform ghp_xxxxxxxxxxxxxxxxxxxx
```

脚本会自动完成：
- ✅ 在 GitHub 上创建公开仓库
- ✅ 初始化 Git 并推送代码
- ✅ 配置 GitHub Pages（通过 GitHub Actions 自动部署）

约 1-2 分钟后即可通过 `https://<用户名>.github.io/KnowledgePlatform/` 访问。

### 后续更新

每次修改页面后，运行：

```bash
bash deploy.sh "更新说明"
```

或者不写说明，自动生成带时间戳的提交信息：

```bash
bash deploy.sh
```

## 🏗️ 项目结构

```
KnowledgePlatform/
├── index.html                  # 首页
├── deploy.sh                   # 一键部署脚本
├── assets/
│   ├── css/common.css          # 共享设计系统
│   └── images/                 # 图片资源
├── pages/
│   ├── llm/                    # LLM 相关页面
│   │   ├── index.html          #   LLM 索引页
│   │   ├── rlvr.html           #   RLVR 算法详解
│   │   ├── rlvr-data.js        #   RLVR 数据层
│   │   └── rlvr-logic.js       #   RLVR 逻辑层
│   └── embodied/               # 具身智能相关页面
│       ├── index.html           #   具身智能索引页
│       ├── vla.html            #   VLA 模型详解
│       ├── vla-data.js         #   VLA 数据层
│       └── vla-logic.js        #   VLA 逻辑层
├── content/                    # 原始知识文档 (不部署)
│   ├── LLM/RL/                 #   RLVR 知识文档
│   └── EmbodiedAI/VLA/         #   VLA 知识文档
└── .github/workflows/
    └── deploy.yml              # GitHub Actions 自动部署
```

## 📝 如何添加新知识模块

1. 将知识文档放入 `content/<领域>/<专题>/`
2. 在 `pages/<领域>/` 下创建对应的 HTML、数据、逻辑三件套
3. 更新对应的索引页和首页链接
4. 运行 `bash deploy.sh "新增 XXX 模块"` 发布

## ⚙️ 技术栈

- 纯静态 HTML/CSS/JS，零构建依赖
- [KaTeX](https://katex.org/) 数学公式渲染
- SVG 算法演化图谱
- GitHub Pages + GitHub Actions 自动部署
