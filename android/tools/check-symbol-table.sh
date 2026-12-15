#!/bin/sh
# Checks that android/tools/material-symbols.tsv has a row for every SF Symbol name ios/ writes where it makes an image
# (`systemName:` or `systemImage:`), as PeekSymbolTest does in the Android app's tests, without a Mac or Gradle. Run it
# before pushing a change to ios/: sh android/tools/check-symbol-table.sh. The iPhone workflow runs it too.
set -eu
cd "$(dirname "$0")/../.."
table=android/tools/material-symbols.tsv

names=$(find ios -name '*.swift' -not -path '*Tests*' -exec grep -ohE '(systemName|systemImage):[^)]*' {} + |
  grep -oE '"[a-z0-9][a-z0-9.]*"' | tr -d '"' | sort -u)
if [ "$(printf '%s\n' "$names" | wc -l)" -lt 50 ]; then
  echo "Found too few SF Symbol names in ios/ to trust this check." >&2
  exit 1
fi
missing=$(printf '%s\n' "$names" | awk -F '\t' 'NR == FNR { if ($0 !~ /^#/) listed[$1] = 1; next } !($0 in listed)' "$table" -)
[ -z "$missing" ] && exit 0

echo "${GITHUB_ACTIONS:+::error::}Android's symbol table lacks SF Symbols ios/ draws: $(echo $missing)" >&2
cat >&2 <<'EOF'
Add each symbol to the Android table: a row in android/tools/material-symbols.tsv (its header says what each column
holds), then, on a Mac from the repository root, run
  swift android/tools/MaterialSymbols.swift <a new empty folder>
and from android/ record the symbol sheets again with
  ./gradlew :app:testPlayDebugUnitTest --tests '*PeekSymbolTest*' -Proborazzi.test.record=true
EOF
exit 1
