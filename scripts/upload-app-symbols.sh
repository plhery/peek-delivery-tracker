#!/usr/bin/env bash
# Sends an archive's dSYMs, or an Android release's R8 mapping, to Sentry, so the app's crash
# reports name its functions (docs/OBSERVABILITY.md). Run it for each archive that goes to the
# App Store, iPhone or Mac, and for each bundle that goes to Google Play:
#
#   scripts/upload-app-symbols.sh PATH.xcarchive
#   scripts/upload-app-symbols.sh android/app/build/outputs/mapping/playRelease
#
# The mapping's folder holds mapping.txt and mapping-id, the ID the release names.
#
# The token and project come from ~/.config/sentry/peek-app-symbols.env (or the file
# SENTRY_SYMBOLS_ENV names) when it exists, else from the environment:
#
#   SENTRY_PROJECT=…
#   SENTRY_AUTH_TOKEN='…'   # an organization token; SENTRY_ORG may then be left out
set -euo pipefail

symbols=${1:?Usage: scripts/upload-app-symbols.sh PATH.xcarchive | android/app/build/outputs/mapping/playRelease}
settings=${SENTRY_SYMBOLS_ENV:-$HOME/.config/sentry/peek-app-symbols.env}
if [ -r "$settings" ]; then
  set -a
  # shellcheck disable=SC1090
  . "$settings"
  set +a
fi
: "${SENTRY_AUTH_TOKEN:?Put a Sentry token that can upload debug files in $settings or SENTRY_AUTH_TOKEN}"
: "${SENTRY_PROJECT:?Put the Sentry project the app reports to in $settings or SENTRY_PROJECT}"
if [ -z "${SENTRY_ORG:-}" ]; then unset SENTRY_ORG; fi

if [ -f "$symbols/mapping.txt" ]; then
  [ -s "$symbols/mapping-id" ] || { echo "No mapping-id beside $symbols/mapping.txt: build the bundle again" >&2; exit 1; }
  npx --yes @sentry/cli@3.8.0 upload-proguard --require-one --uuid "$(tr -d '[:space:]' < "$symbols/mapping-id")" "$symbols/mapping.txt"
  exit
fi
[ -d "$symbols/dSYMs" ] || { echo "No dSYMs in $symbols, and no mapping.txt" >&2; exit 1; }
npx --yes @sentry/cli@3.8.0 debug-files upload --type dsym --wait "$symbols/dSYMs"
