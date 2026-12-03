#!/usr/bin/env bash
# Server-side deploy script. Lives on EC2 at /home/ec2-user/deploy-hs.sh (copy kept here for reference).
# pull -> (npm ci if deps changed) -> build -> restart. Stops before restart if the build fails.
set -euo pipefail
APP=/home/ec2-user/apps/hs-race-gear
LOG=/home/ec2-user/deploy-hs.log
exec > >(tee -a "$LOG") 2>&1
echo "=== Deploy started $(date -u) ==="
cd "$APP"
PREV=$(git rev-parse HEAD)
git pull --ff-only origin main
NEW=$(git rev-parse HEAD)
echo "Code: $PREV -> $NEW"
if git diff --name-only "$PREV" "$NEW" | grep -qE '^package(-lock)?\.json$'; then
  echo "Dependencies changed: npm ci"
  npm ci
fi
npm run build
pm2 restart hs-race-gear --update-env
pm2 save
echo "=== Deploy finished $(date -u): $(git log -1 --oneline) ==="
