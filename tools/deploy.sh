#!/usr/bin/env bash
# Builds the game and puts it on AWS Amplify Hosting, using whichever AWS account the AWS CLI is signed in to.
# The first run creates an Amplify app called "dog-grooming"; later runs update it. No other app is touched.
set -euo pipefail
cd "$(dirname "$0")/.."
region="${AWS_REGION:-us-east-1}" name=dog-grooming branch=main
amplify() { aws amplify "$@" --region "$region" --output text; }

aws sts get-caller-identity --query Account --output text >/dev/null || { echo "The AWS CLI is not signed in." >&2; exit 1; }
npm ci --no-audit --no-fund
npm run build
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
(cd dist && zip -qr "$tmp/site.zip" .)

app="$(amplify list-apps --max-results 100 --query "apps[?name=='$name'].appId | [0]")"
if [ "$app" = None ]; then app="$(amplify create-app --name "$name" --platform WEB --query app.appId)"; fi
amplify get-branch --app-id "$app" --branch-name "$branch" --query branch.branchName >/dev/null 2>&1 ||
  amplify create-branch --app-id "$app" --branch-name "$branch" --stage PRODUCTION --query branch.branchName >/dev/null

read -r job url <<<"$(amplify create-deployment --app-id "$app" --branch-name "$branch" --query '[jobId,zipUploadUrl]')"
curl -fsS -T "$tmp/site.zip" -H 'Content-Type: application/zip' "$url"
amplify start-deployment --app-id "$app" --branch-name "$branch" --job-id "$job" --query jobSummary.status >/dev/null
for _ in $(seq 60); do
  status="$(amplify get-job --app-id "$app" --branch-name "$branch" --job-id "$job" --query job.summary.status)"
  case "$status" in
    SUCCEED) echo "Live at https://$branch.$app.amplifyapp.com"; exit 0 ;;
    FAILED|CANCELLED) echo "The deployment ended as $status." >&2; exit 1 ;;
  esac
  sleep 3
done
echo "The deployment is still running after three minutes." >&2; exit 1
