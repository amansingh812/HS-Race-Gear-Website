#!/usr/bin/env bash
# Run a command in the app folder on EC2 web-1 (as ec2-user) and print the output.
# Usage: ./scripts/run-on-server.sh "node scripts/update-race-suit-copy.mjs --dry-run"
set -euo pipefail
CMD="${1:?usage: ./scripts/run-on-server.sh \"<command>\"}"
P="${AWS_PROFILE:-hs}"; R=ap-southeast-2; I=i-02ff58a4348cd7c57
PAYLOAD=$(python3 -c 'import json,sys; print(json.dumps({"commands":["sudo -iu ec2-user bash -lc "+json.dumps("cd ~/apps/hs-race-gear && "+sys.argv[1])]}))' "$CMD")
ID=$(aws ssm send-command --profile "$P" --region "$R" --instance-ids "$I" --document-name AWS-RunShellScript \
  --timeout-seconds 600 --parameters "$PAYLOAD" --query Command.CommandId --output text)
for i in $(seq 1 60); do
  S=$(aws ssm get-command-invocation --profile "$P" --region "$R" --command-id "$ID" --instance-id "$I" --query Status --output text 2>/dev/null || echo Pending)
  case "$S" in Pending|InProgress|Delayed) sleep 3 ;; *) break ;; esac
done
aws ssm get-command-invocation --profile "$P" --region "$R" --command-id "$ID" --instance-id "$I" \
  --query '[StandardOutputContent,StandardErrorContent]' --output text
echo "Status: $S"
