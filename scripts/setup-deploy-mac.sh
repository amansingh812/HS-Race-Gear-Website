#!/usr/bin/env bash
# One-time setup so ./scripts/deploy.sh works from this Mac.
# Run:  ./scripts/setup-deploy-mac.sh
set -euo pipefail
echo "== 1/4 AWS CLI =="
if ! command -v aws >/dev/null 2>&1; then
  if ! command -v brew >/dev/null 2>&1; then
    echo "Homebrew is not installed. Install it from https://brew.sh then run this script again."; exit 1
  fi
  brew install awscli
fi
aws --version

echo
echo "== 2/4 Access key =="
if aws sts get-caller-identity --profile hs >/dev/null 2>&1; then
  echo "Profile 'hs' already works, skipping."
else
  cat <<'TXT'
Create the key now (keep this terminal open):
  AWS console -> IAM -> Users -> github-deployer -> Security credentials
  -> Create access key -> "Command Line Interface (CLI)" -> Create
Then paste the two keys below. Region: ap-southeast-2   Output: json
TXT
  aws configure --profile hs
fi

echo
echo "== 3/4 Check identity =="
aws sts get-caller-identity --profile hs --query Arn --output text

echo
echo "== 4/4 Check server reachable via Systems Manager =="
ID=$(aws ssm send-command --profile hs --region ap-southeast-2 --instance-ids i-02ff58a4348cd7c57 \
  --document-name AWS-RunShellScript --parameters 'commands=["sudo -iu ec2-user bash -c \"cd ~/apps/hs-race-gear && git log -1 --oneline && pm2 ls | grep hs-race\""]' \
  --query Command.CommandId --output text)
sleep 6
aws ssm get-command-invocation --profile hs --region ap-southeast-2 --command-id "$ID" \
  --instance-id i-02ff58a4348cd7c57 --query '[Status,StandardOutputContent]' --output text
echo
echo "Setup done. To deploy:  git push origin main && ./scripts/deploy.sh"
