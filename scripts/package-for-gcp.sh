#!/usr/bin/env bash
# ==============================================================================
# Bash Packaging Script for Google Cloud VM Deployment
# Creates a clean tar.gz and zip archive for deployment
# ==============================================================================

set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )/.." >/dev/null 2>&1 && pwd )"
cd "$DIR"

OUTPUT_TAR="psu-eteeapms-gcp-deploy.tar.gz"
OUTPUT_ZIP="psu-eteeapms-gcp-deploy.zip"

echo "Creating clean deployment package for Google Cloud VM..."

# Exclude large and development artifacts
tar --exclude='node_modules' \
    --exclude='.next' \
    --exclude='.git' \
    --exclude='scratch' \
    --exclude='.system_generated' \
    --exclude='.env' \
    --exclude='.env.local' \
    --exclude='*.zip' \
    --exclude='*.tar.gz' \
    -czvf "$OUTPUT_TAR" .

echo "Created tarball: $OUTPUT_TAR ($(du -h "$OUTPUT_TAR" | cut -f1))"

if command -v zip &> /dev/null; then
  zip -r "$OUTPUT_ZIP" . -x "node_modules/*" ".next/*" ".git/*" "scratch/*" ".env" ".env.local" "*.tar.gz" "*.zip"
  echo "Created zip: $OUTPUT_ZIP ($(du -h "$OUTPUT_ZIP" | cut -f1))"
fi

echo "Deployment package ready for Google Cloud VM!"
