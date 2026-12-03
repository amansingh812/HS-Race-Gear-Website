#!/usr/bin/env bash
# Deploy HS Race Gear from your Mac:  ./scripts/deploy.sh
# Runs /home/ec2-user/deploy-hs.sh on EC2 web-1 through AWS Systems Manager (no SSH needed).
# One-time setup: brew install awscli && aws configure --profile hs   (keys of IAM user github-deployer)
set -euo pipefail
PROFILE="${AWS_PROFILE:-hs}"
REGION="ap-southeast-2"
INSTANCE="i-02ff58a4348cd7c57"

cd "$(git rev-parse --show-toplevel)"
git fetch -q origin main
if [ -n "$(git log origin/main..HEAD --oneline)" ]; then
  echo "You have commits that are not on GitHub yet:"; git log origin/main..HEAD --oneline
  echo "Push first:  git push origin main"; exit 1
fi
echo "Deploying $(git log -1 --oneline origin/main) to web-1 ..."

ID=$(aws ssm send-command --profile "$PROFILE" --region "$REGION" \
  --instance-ids "$INSTANCE" --document-name AWS-RunShellScript \
  --comment "deploy from $(whoami)@$(hostname -s)" --timeout-seconds 900 \
  --parameters 'commands=["sudo -iu ec2-user /home/ec2-user/deploy-hs.sh"]' \
  --query Command.CommandId --output text)
echo "Command $ID started. Building on the server (usually 1-3 minutes)..."

STATUS=Pending
for i in $(seq 1 90); do
  STATUS=$(aws ssm get-command-invocation --profile "$PROFILE" --region "$REGION" \
    --command-id "$ID" --instance-id "$INSTANCE" --query Status --output text 2>/dev/null || echo Pending)
  case "$STATUS" in Pending|InProgress|Delayed) printf '.'; sleep 10 ;; *) break ;; esac
done
echo
aws ssm get-command-invocation --profile "$PROFILE" --region "$REGION" \
  --command-id "$ID" --instance-id "$INSTANCE" --query StandardOutputContent --output text | tail -25
if [ "$STATUS" != "Success" ]; then
  echo "---- errors ----"
  aws ssm get-command-invocation --profile "$PROFILE" --region "$REGION" \
    --command-id "$ID" --instance-id "$INSTANCE" --query StandardErrorContent --output text | tail -25
  echo "DEPLOY FAILED ($STATUS). The live site still runs the previous build."; exit 1
fi
sleep 5
for u in / /custom-race-suit/order; do
  printf 'https://www.hsracegear.com%s -> ' "$u"; curl -s -o /dev/null -w '%{http_code}\n' "https://www.hsracegear.com$u"
done
echo "Deploy finished."
