#!/usr/bin/env bash
# scripts/start.sh — manually start (or restart) jh-photo under PM2.
#
# Designed for the case where PM2 boot-persistence (systemd) is NOT enabled.
# Run this after a server reboot, or any time you need to bring the app back up.
#
# Usage on the server:
#   bash ~/jh-photo/scripts/start.sh
#
# What it does:
#   1. Sources nvm so node and pm2 are on PATH
#   2. Changes to the app directory
#   3. Ensures the logs/ directory exists
#   4. Starts the app under PM2 if it isn't running, otherwise restarts it
#   5. Saves the PM2 process list
#
# It is idempotent — safe to run multiple times.

set -euo pipefail

APP_NAME="${APP_NAME:-jh-photo}"
APP_DIR="${APP_DIR:-$HOME/jh-photo}"

# --- Source nvm so `node` and `pm2` are available in this shell.
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "$NVM_DIR/nvm.sh"
else
  echo "[start.sh] nvm not found at $NVM_DIR — install Node + PM2 first." >&2
  exit 1
fi

if ! command -v pm2 >/dev/null 2>&1; then
  echo "[start.sh] pm2 not on PATH after sourcing nvm. Install it: npm install -g pm2" >&2
  exit 1
fi

cd "$APP_DIR"
mkdir -p logs

# --- Decide: start fresh or restart existing process?
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  echo "[start.sh] $APP_NAME already in PM2 — restarting"
  pm2 restart "$APP_NAME" --update-env
else
  echo "[start.sh] $APP_NAME not in PM2 — starting from ecosystem.config.cjs"
  pm2 start ecosystem.config.cjs
fi

pm2 save

echo ""
echo "[start.sh] done. Status:"
pm2 list
