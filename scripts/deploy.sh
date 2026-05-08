#!/usr/bin/env bash
#
# deploy.sh — push portfolio-site to the server, build, and (re)start under PM2.
#
# Required env vars:
#   SERVER       SSH target, e.g. user@host or an ssh_config alias like "home"
#   SERVER_PATH  Absolute path on the server, e.g. /srv/jh-photo
#
# Optional env vars:
#   SSH_OPTS     Extra ssh options (default: "")
#   RSYNC_OPTS   Extra rsync options (default: "")
#   APP_NAME     PM2 app name (default: jh-photo) — must match ecosystem.config.cjs
#
# Usage:
#   SERVER=home SERVER_PATH=/srv/jh-photo ./scripts/deploy.sh
#
# What it does:
#   1. rsyncs source to $SERVER:$SERVER_PATH (excluding node_modules/.next/.git)
#   2. ssh in, runs `npm ci`, `npm run build`
#   3. starts (first run) or restarts the PM2 app
#
# Idempotent — safe to run repeatedly.

set -euo pipefail

# --- preflight ---------------------------------------------------------------

: "${SERVER:?SERVER env var is required (e.g. user@host or ssh alias)}"
: "${SERVER_PATH:?SERVER_PATH env var is required (absolute path on server)}"

APP_NAME="${APP_NAME:-jh-photo}"
SSH_OPTS="${SSH_OPTS:-}"
RSYNC_OPTS="${RSYNC_OPTS:-}"

# Resolve project root (parent of scripts/)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_ROOT"

echo "==> Deploying to $SERVER:$SERVER_PATH"
echo "    app name: $APP_NAME"
echo "    project:  $PROJECT_ROOT"

# --- 1. rsync ----------------------------------------------------------------

echo "==> rsync"
# shellcheck disable=SC2086
rsync -az --delete \
  --exclude=".git/" \
  --exclude="node_modules/" \
  --exclude=".next/" \
  --exclude="logs/" \
  --exclude=".env*.local" \
  --exclude=".DS_Store" \
  -e "ssh $SSH_OPTS" \
  $RSYNC_OPTS \
  "$PROJECT_ROOT/" \
  "$SERVER:$SERVER_PATH/"

# --- 2 & 3. remote build + (re)start ----------------------------------------

echo "==> remote build + pm2"
# shellcheck disable=SC2087
ssh $SSH_OPTS "$SERVER" bash -se <<REMOTE
set -euo pipefail

# Source nvm — non-interactive ssh shells don't read ~/.zshrc, so node and
# pm2 won't be on PATH otherwise.
export NVM_DIR="\$HOME/.nvm"
if [ -s "\$NVM_DIR/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "\$NVM_DIR/nvm.sh"
fi

# Tilde-expand SERVER_PATH if the caller passed ~/foo. Quoted "$SERVER_PATH"
# in cd would treat the tilde literally; ${var/#~/HOME} swaps it for \$HOME.
TARGET_PATH="${SERVER_PATH/#\~/\$HOME}"
cd "\$TARGET_PATH"

mkdir -p logs

echo "    npm ci"
npm ci

echo "    npm run build"
npm run build

# Start or restart under PM2
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  echo "    pm2 restart $APP_NAME"
  pm2 restart "$APP_NAME" --update-env
else
  echo "    pm2 start ecosystem.config.cjs (first run)"
  pm2 start ecosystem.config.cjs
fi

pm2 save >/dev/null
REMOTE

echo "==> done"
