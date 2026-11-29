#!/usr/bin/env bash
# Sends an archive's dSYMs to Sentry, so the app's crash reports name its functions
# (docs/OBSERVABILITY.md). Run it for each archive that goes to the App Store, iPhone or Mac:
#
#   SENTRY_AUTH_TOKEN=… SENTRY_ORG=… SENTRY_PROJECT=… scripts/upload-app-symbols.sh PATH.xcarchive
#
# SENTRY_ORG may be left out with an organization token.
set -euo pipefail

archive=${1:?Usage: scripts/upload-app-symbols.sh PATH.xcarchive}
: "${SENTRY_AUTH_TOKEN:?Set SENTRY_AUTH_TOKEN to a Sentry token that can upload debug files}"
: "${SENTRY_PROJECT:?Set SENTRY_PROJECT to the Sentry project the app reports to}"
[ -d "$archive/dSYMs" ] || { echo "No dSYMs in $archive" >&2; exit 1; }
if [ -z "${SENTRY_ORG:-}" ]; then unset SENTRY_ORG; fi

npx --yes @sentry/cli@3.8.0 debug-files upload --type dsym --wait "$archive/dSYMs"
