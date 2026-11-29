#!/usr/bin/env bash
# Sends an archive's dSYMs to Sentry, so the app's crash reports name its functions
# (docs/OBSERVABILITY.md). Run it for each archive that goes to the App Store, iPhone or Mac:
#
#   scripts/upload-app-symbols.sh PATH.xcarchive
#
# The token and project come from ~/.config/sentry/peek-app-symbols.env (or the file
# SENTRY_SYMBOLS_ENV names) when it exists, else from the environment:
#
#   SENTRY_PROJECT=…
#   SENTRY_AUTH_TOKEN='…'   # an organization token; SENTRY_ORG may then be left out
set -euo pipefail

archive=${1:?Usage: scripts/upload-app-symbols.sh PATH.xcarchive}
settings=${SENTRY_SYMBOLS_ENV:-$HOME/.config/sentry/peek-app-symbols.env}
if [ -r "$settings" ]; then
  set -a
  # shellcheck disable=SC1090
  . "$settings"
  set +a
fi
: "${SENTRY_AUTH_TOKEN:?Put a Sentry token that can upload debug files in $settings or SENTRY_AUTH_TOKEN}"
: "${SENTRY_PROJECT:?Put the Sentry project the app reports to in $settings or SENTRY_PROJECT}"
[ -d "$archive/dSYMs" ] || { echo "No dSYMs in $archive" >&2; exit 1; }
if [ -z "${SENTRY_ORG:-}" ]; then unset SENTRY_ORG; fi

npx --yes @sentry/cli@3.8.0 debug-files upload --type dsym --wait "$archive/dSYMs"
