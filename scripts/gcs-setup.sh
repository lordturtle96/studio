#!/usr/bin/env bash
set -euo pipefail
: "${GCP_PROJECT_ID:?}"
: "${AVATAR_BUCKET:?}"
REGION="${GCP_LOCATION:-eu}"
gcloud config set project "$GCP_PROJECT_ID"
if ! gsutil ls -p "$GCP_PROJECT_ID" "gs://${AVATAR_BUCKET}" >/dev/null 2>&1; then
  gsutil mb -p "$GCP_PROJECT_ID" -l "$REGION" -b on "gs://${AVATAR_BUCKET}"
fi
gsutil iam ch allUsers:objectViewer "gs://${AVATAR_BUCKET}"
cat > /tmp/cors.json <<EOF
[{"origin":["*"],"method":["GET","HEAD"],"responseHeader":["Content-Type","Cache-Control"],"maxAgeSeconds":3600}]
EOF
gsutil cors set /tmp/cors.json "gs://${AVATAR_BUCKET}"
echo "GCS bucket ready: gs://${AVATAR_BUCKET}"
