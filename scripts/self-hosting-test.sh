#!/usr/bin/env bash
# Runs a server image as docs/SELF-HOSTING.md tells a server of one's own to: compose.yaml with the Supabase of
# compose.supabase.yaml, secrets from `keys`, then `check` and the smoke test. It then backs the database up with the
# guide's three dumps, restores them into a new Supabase as the guide says, and checks again that the server serves
# what it held: `scripts/self-hosting-test.sh <image>` (self-hosting.yml). It needs Docker with Compose, psql and npx,
# and removes its containers and volumes when it ends.
set -euo pipefail

image=${1:?usage: scripts/self-hosting-test.sh <image>}
root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
project=peek-self-hosting-test

compose() {
  docker compose --project-name "$project" --project-directory "$work" \
    -f "$root/compose.yaml" -f "$root/compose.supabase.yaml" -f "$work/test.yaml" "$@"
}

finish() {
  local status=$?
  if [[ $status != 0 ]]; then compose logs --no-color --tail 150 || true; fi
  compose down --volumes --remove-orphans --timeout 5 > /dev/null 2>&1 || true
  rm -rf "$work"
  exit "$status"
}
trap finish EXIT

# The secrets a server makes with the image's own `keys`, and the addresses of a test: browsers would reach the gateway
# at a public address, and the test reads it at the one the server uses.
{
  docker run --rm "$image" keys
  docker run --rm "$image" keys --supabase
  echo "SUPABASE_URL=http://supabase-gateway:8000"
  echo "SUPABASE_PUBLIC_URL=http://supabase-gateway:8000"
  echo "CANONICAL_ORIGIN=http://localhost:3000"
  echo "PEEK_IMAGE=$image"
} 2> /dev/null > "$work/.env"
# shellcheck disable=SC1091
source "$work/.env"
# The test alone reaches the database from the host, for the dumps, and keeps the server off the carriers' sessions a
# public site opens at start; Web Push then needs a sender of its own.
cat > "$work/test.yaml" << 'YAML'
services:
  supabase-db:
    ports: ["127.0.0.1:54322:5432"]
  peek:
    environment:
      CANONICAL_ORIGIN: ""
      VAPID_SUBJECT: mailto:self-hosting-test@example.com
YAML
database="postgresql://postgres:$POSTGRES_PASSWORD@127.0.0.1:54322/postgres"
gateway=http://127.0.0.1:8000
service=(-H "apikey: $SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY")
reader=self-hosting-test@example.com

# Waits for a one-shot service's container to exit, and fails unless it exited with 0.
exited() {
  local container status
  container=$(compose ps --all --quiet "$1")
  for _ in $(seq 1 90); do
    status=$(docker inspect --format '{{.State.Status}} {{.State.ExitCode}}' "$container")
    case $status in
      'exited 0') return 0 ;;
      exited*) echo "$1 exited with ${status#exited }" >&2; return 1 ;;
    esac
    sleep 2
  done
  echo "$1 did not finish" >&2
  return 1
}

serves() {
  compose up --detach --quiet-pull
  exited migrate-after-server
  compose run --rm --no-deps peek check
  SMOKE_EXPECT_READY=true "$root/scripts/smoke-url.sh" http://127.0.0.1:3000
}

echo '== Start'
serves
curl -fsS -X POST "${service[@]}" -H 'Content-Type: application/json' \
  -d "{\"email\": \"$reader\", \"email_confirm\": true}" "$gateway/auth/v1/admin/users" > /dev/null
applied=$(psql "$database" -XAtc 'select count(*) from public.applied_migrations')

echo '== Back up'
(
  cd "$work"
  npx --yes supabase db dump --remote="$database" -f roles.sql --role-only
  npx --yes supabase db dump --remote="$database" -f schema.sql
  npx --yes supabase db dump --remote="$database" -f data.sql --use-copy --data-only
)

echo '== Restore into a new Supabase'
compose down --volumes --timeout 30
# Auth makes its own tables in the new database before the dumps fill them, as a new stack of the same version does.
compose up --detach --wait --quiet-pull supabase-auth
(
  cd "$work"
  psql --single-transaction --variable ON_ERROR_STOP=1 \
    --file roles.sql --file schema.sql \
    --command 'SET session_replication_role = replica' \
    --file data.sql --dbname "$database"
)
status=0
compose run --rm --no-deps migrate migrate status || status=$?
[[ $status == 0 || $status == 3 ]] || { echo "migrate status exited with $status" >&2; exit 1; }
serves
[[ $(psql "$database" -XAtc 'select count(*) from public.applied_migrations') == "$applied" ]]
curl -fsS "${service[@]}" "$gateway/auth/v1/admin/users" | grep -q "\"$reader\"" \
  || { echo 'The restored Supabase lost its account' >&2; exit 1; }
echo 'Self-hosting test passed'
