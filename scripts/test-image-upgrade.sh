#!/usr/bin/env bash
# Upgrades a database from one server image to another as a self-hosted instance does (docs/SELF-HOSTING.md): builds the
# old image's database, then runs the new image's `migrate`, `migrate --after-server` and `migrate status`.
#
#   TEST_DATABASE_URL=postgresql://… scripts/test-image-upgrade.sh <old image> <new image>
#
# TEST_DATABASE_URL names an empty, disposable database that containers reach on the host's network.
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "usage: scripts/test-image-upgrade.sh <old image> <new image>" >&2
  exit 2
fi
old=$1
new=$2
repo_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
if [[ -z "${TEST_DATABASE_URL:-}" ]]; then
  echo "TEST_DATABASE_URL is required" >&2
  exit 2
fi
export MIGRATION_DATABASE_URL=$TEST_DATABASE_URL

if [[ "$(psql "$TEST_DATABASE_URL" -X -At -v ON_ERROR_STOP=1 -c "select to_regclass('public.applied_migrations') is not null")" != f ]]; then
  echo "The database already records migrations: give the test an empty one" >&2
  exit 2
fi

workdir=$(mktemp -d)
trap 'rm -rf "$workdir"' EXIT

docker pull --quiet "$old"
docker pull --quiet "$new"

# `migrate <image> <arguments>` runs that image's migrate command on the database.
migrate() {
  local image=$1
  shift
  docker run --rm --network host -e MIGRATION_DATABASE_URL "$image" migrate "$@"
}

psql "$TEST_DATABASE_URL" -X -q -v ON_ERROR_STOP=1 -f "$repo_root/supabase/tests/bootstrap.sql"

echo "Building the database of $old"
if docker run --rm --entrypoint /bin/sh "$old" -c 'test -x /usr/local/bin/migrate'; then
  migrate "$old" --after-server > "$workdir/old.log" || { tail -n 20 "$workdir/old.log"; exit 1; }
  tail -n 1 "$workdir/old.log"
else
  # An image from before the command: the new image's applies the migrations of the old image's commit.
  commit=$(docker image inspect --format '{{range .Config.Env}}{{println .}}{{end}}' "$old" | sed -n 's/^IMAGE_COMMIT=//p')
  if [[ -z "$commit" ]]; then
    commit=$(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$old")
  fi
  if ! [[ "$commit" =~ ^[0-9a-f]{40}$ ]] || ! git -C "$repo_root" cat-file -e "$commit^{commit}" 2> /dev/null; then
    echo "$old names no commit this clone has (IMAGE_COMMIT '$commit'): fetch the whole history" >&2
    exit 1
  fi
  echo "$old has no migrate command: applying the migrations of its commit $commit with $new's"
  mkdir "$workdir/old"
  git -C "$repo_root" archive "$commit" supabase/migrations | tar -x -C "$workdir/old"
  # The image runs as its own user.
  chmod -R a+rX "$workdir"
  docker run --rm --network host -e MIGRATION_DATABASE_URL -v "$workdir/old/supabase/migrations:/old-migrations:ro" \
    "$new" migrate --after-server --migrations-dir /old-migrations > "$workdir/old.log" || { tail -n 20 "$workdir/old.log"; exit 1; }
  tail -n 1 "$workdir/old.log"
fi

echo "Upgrading it with $new"
status=0
migrate "$new" status || status=$?
if (( status != 0 && status != 3 && status != 4 )); then
  echo "migrate status failed before the upgrade (exit $status)" >&2
  exit 1
fi
applied=0
migrate "$new" || applied=$?
if (( applied != 0 && applied != 3 )); then
  echo "migrate failed (exit $applied)" >&2
  exit 1
fi
migrate "$new" --after-server
migrate "$new" status
echo "$old upgrades to $new."
