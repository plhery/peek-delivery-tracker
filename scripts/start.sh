#!/bin/sh
# The image's start (docs/SELF-HOSTING.md). With MIGRATE_ON_START=true it runs the image's `migrate` before the server
# listens, and `migrate --after-server` once the server answers; unset or false, it only starts the server. Peek's own
# deployment leaves it unset: nothing there migrates by itself.
set -eu

case "${MIGRATE_ON_START:-false}" in
  true) ;;
  false | '') exec node --import ./precompressed-static.mjs server.js ;;
  *)
    echo "MIGRATE_ON_START must be true or false" >&2
    exit 2
    ;;
esac

status=0
migrate || status=$?
case $status in
  0) ;;
  3)
    # The migrations that follow their server, once it answers. A process of its own, which tini reaps: the server
    # starts at once, and when they fail it keeps serving, and its own check counts them in /health.
    (
      (
        tries=0
        until curl -fsS -o /dev/null --max-time 5 "http://127.0.0.1:${PORT:-3000}/health/live" 2> /dev/null; do
          tries=$((tries + 1))
          if [ "$tries" -ge 150 ]; then
            echo "MIGRATE_ON_START: the server did not answer in 5 minutes; run migrate --after-server once it does" >&2
            exit 1
          fi
          sleep 2
        done
        migrate --after-server || echo "MIGRATE_ON_START: migrate --after-server failed (exit $?); the server keeps serving" >&2
      ) &
    )
    ;;
  5) echo "MIGRATE_ON_START: the database is newer than this image, which applies nothing; the server starts" >&2 ;;
  *)
    echo "MIGRATE_ON_START: migrate failed (exit $status), so the server does not start" >&2
    exit "$status"
    ;;
esac

exec node --import ./precompressed-static.mjs server.js
