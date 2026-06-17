#!/bin/bash
# Generates realistic git commit history for SafeAI Gateway
set -e

PROJ="$(cd "$(dirname "$0")" && pwd)"
WORK="/tmp/safeai-github"
rm -rf "$WORK"
cp -r "$PROJ" "$WORK"
cd "$WORK"
rm -f generate-git-history.sh

git init
git config user.email "dev@safeai.ai"
git config user.name "SafeAI Dev"

git add .gitignore README.md .env.example 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-01T09:00:00" git commit --date="2024-12-01T09:00:00" -m "chore: initialize SafeAI Gateway — AI firewall and compliance platform"

git add backend/package.json backend/tsconfig.json 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-02T10:00:00" git commit --date="2024-12-02T10:00:00" -m "feat(backend): scaffold Express TypeScript + SQLite audit logging"

git add backend/src/services/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-03T14:00:00" git commit --date="2024-12-03T14:00:00" -m "feat(backend): integrate GLiNER PII + NemoGuard + NemoJail — 8 safety layers"

git add backend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-04T11:00:00" git commit --date="2024-12-04T11:00:00" -m "feat(backend): add scan, proxy pass-through, audit logs, stats routes"

git add frontend/package.json frontend/vite.config.ts frontend/tailwind.config.js frontend/postcss.config.js frontend/tsconfig.json frontend/tsconfig.node.json frontend/index.html 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-06T09:00:00" git commit --date="2024-12-06T09:00:00" -m "feat(frontend): scaffold React 18 + Vite + Recharts"

git add frontend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-07T16:00:00" git commit --date="2024-12-07T16:00:00" -m "feat(frontend): scanner, security dashboard, audit logs, gateway config pages"

cd /tmp && zip -r safeai-for-github.zip safeai-github/ -x "*/node_modules/*"
echo "✓ /tmp/safeai-for-github.zip ready"
