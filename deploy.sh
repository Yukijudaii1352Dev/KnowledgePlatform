#!/usr/bin/env bash
#
# KnowledgePlatform 一键部署脚本
# 用法:
#   首次部署:  ./deploy.sh --init <GitHub用户名> <仓库名> <Personal Access Token>
#   后续更新:  ./deploy.sh "提交说明"
#   推送到已有remote: ./deploy.sh
#
# 示例:
#   ./deploy.sh --init myuser KnowledgePlatform ghp_xxxxxxxxxxxx
#   ./deploy.sh "新增VLA页面"
#   ./deploy.sh
#

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 颜色
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

info()  { echo -e "${GREEN}[✓]${NC} $1"; }
warn()  { echo -e "${YELLOW}[!]${NC} $1"; }
step()  { echo -e "${CYAN}[→]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; exit 1; }

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 首次初始化模式
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
if [ "$1" = "--init" ]; then
    GITHUB_USER="${2:?请提供 GitHub 用户名}"
    REPO_NAME="${3:?请提供仓库名}"
    TOKEN="${4:?请提供 Personal Access Token}"

    echo ""
    echo "══════════════════════════════════════════"
    echo "  KnowledgePlatform 首次部署"
    echo "══════════════════════════════════════════"
    echo ""

    # 1. 在 GitHub 上创建仓库（如果不存在）
    step "正在检查/创建 GitHub 仓库: ${GITHUB_USER}/${REPO_NAME} ..."
    HTTP_CODE=$(curl -s -o /tmp/gh_create_repo.json -w "%{http_code}" \
        -H "Authorization: token ${TOKEN}" \
        -H "Accept: application/vnd.github+json" \
        https://api.github.com/user/repos \
        -d "{\"name\":\"${REPO_NAME}\",\"description\":\"Knowledge Platform - 个人知识体系\",\"private\":false,\"has_pages\":true}")

    if [ "$HTTP_CODE" = "201" ]; then
        info "仓库创建成功: https://github.com/${GITHUB_USER}/${REPO_NAME}"
    elif [ "$HTTP_CODE" = "422" ]; then
        warn "仓库已存在，继续..."
    else
        cat /tmp/gh_create_repo.json
        error "创建仓库失败 (HTTP ${HTTP_CODE})，请检查 Token 权限"
    fi

    # 2. 初始化 Git
    step "初始化 Git 仓库..."
    if [ ! -d ".git" ]; then
        git init
        git branch -M main
    fi

    # 3. 配置远程仓库（使用 HTTPS + Token）
    step "配置远程仓库..."
    REMOTE_URL="https://${GITHUB_USER}:${TOKEN}@github.com/${GITHUB_USER}/${REPO_NAME}.git"
    git remote remove origin 2>/dev/null || true
    git remote add origin "$REMOTE_URL"

    # 4. 保存 Token 到本地凭据（供后续推送使用）
    # 写入 .git/config 的 remote url 中已包含 token
    info "远程仓库已配置（Token 已保存在 .git/config 中）"

    # 5. 首次提交并推送
    step "添加文件并提交..."
    git add -A
    git commit -m "🚀 Initial deploy: KnowledgePlatform"

    step "推送到 GitHub..."
    git push -u origin main --force

    # 6. 启用 GitHub Pages（使用 GitHub Actions 方式）
    step "配置 GitHub Pages 为 GitHub Actions 部署方式..."
    curl -s -o /dev/null -w "" \
        -X PUT \
        -H "Authorization: token ${TOKEN}" \
        -H "Accept: application/vnd.github+json" \
        "https://api.github.com/repos/${GITHUB_USER}/${REPO_NAME}/pages" \
        -d '{"build_type":"workflow"}' 2>/dev/null || true

    # 也尝试 POST（如果 Pages 还没启用过）
    curl -s -o /dev/null -w "" \
        -X POST \
        -H "Authorization: token ${TOKEN}" \
        -H "Accept: application/vnd.github+json" \
        "https://api.github.com/repos/${GITHUB_USER}/${REPO_NAME}/pages" \
        -d '{"build_type":"workflow","source":{"branch":"main","path":"/"}}' 2>/dev/null || true

    echo ""
    echo "══════════════════════════════════════════"
    info "🎉 部署完成！"
    echo ""
    echo "  📦 仓库地址: https://github.com/${GITHUB_USER}/${REPO_NAME}"
    echo "  🌐 网页地址: https://${GITHUB_USER}.github.io/${REPO_NAME}/"
    echo ""
    echo "  ⏳ GitHub Actions 正在构建，约 1-2 分钟后即可访问"
    echo "  📋 查看构建状态: https://github.com/${GITHUB_USER}/${REPO_NAME}/actions"
    echo ""
    echo "  后续更新只需运行:"
    echo "    ./deploy.sh \"更新说明\""
    echo "══════════════════════════════════════════"
    exit 0
fi

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 后续更新模式
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
COMMIT_MSG="${1:-📝 Update KnowledgePlatform $(date '+%Y-%m-%d %H:%M')}"

echo ""
echo "══════════════════════════════════════════"
echo "  KnowledgePlatform 更新推送"
echo "══════════════════════════════════════════"
echo ""

# 检查是否已初始化
if [ ! -d ".git" ]; then
    error "尚未初始化！请先运行: ./deploy.sh --init <GitHub用户名> <仓库名> <Token>"
fi

# 检查是否有改动
step "检查文件变更..."
git add -A

if git diff --cached --quiet; then
    warn "没有检测到任何更改，跳过推送"
    exit 0
fi

# 显示变更摘要
echo ""
echo "  变更文件:"
git diff --cached --stat | sed 's/^/    /'
echo ""

# 提交
step "提交更改: ${COMMIT_MSG}"
git commit -m "$COMMIT_MSG"

# 推送
step "推送到 GitHub..."
git push origin main

# 获取仓库信息
REMOTE_URL=$(git remote get-url origin 2>/dev/null)
# 从 URL 中提取 用户名/仓库名
REPO_PATH=$(echo "$REMOTE_URL" | sed -E 's|.*github\.com[:/]([^/]+/[^/.]+)(\.git)?$|\1|')
GITHUB_USER=$(echo "$REPO_PATH" | cut -d'/' -f1)
REPO_NAME=$(echo "$REPO_PATH" | cut -d'/' -f2)

echo ""
echo "══════════════════════════════════════════"
info "🎉 更新推送成功！"
echo ""
echo "  📦 仓库: https://github.com/${REPO_PATH}"
echo "  🌐 网页: https://${GITHUB_USER}.github.io/${REPO_NAME}/"
echo "  📋 构建状态: https://github.com/${REPO_PATH}/actions"
echo ""
echo "  ⏳ GitHub Actions 正在重新构建，约 1 分钟后生效"
echo "══════════════════════════════════════════"
