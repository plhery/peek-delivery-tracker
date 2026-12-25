# Self-hosting

Peek is one long-running container: the web app, the API and the worker that keeps checking
carriers. Next to it, it needs a Supabase stack (Auth, PostgREST, Postgres 16 or newer) and HTTPS.
This page takes a server of your own from an empty host to running and upgrading it.
[Deployment](DEPLOYMENT.md) has the optional services and how a server shuts down and moves.

## What you need

- A Supabase stack and a tested backup/restore path (Backups, below): a hosted project, one you
  run, or the one [compose.supabase.yaml](../compose.supabase.yaml) runs beside the server (step 4).
- SMTP with an authenticated sending domain, if email sign-in or the delivery email is on.
- A host that keeps a container running. Serverless won't work: the worker must stay
  alive.
- Optional: stable VAPID keys (Web Push), an APNs key with an Apple team (iPhone
  notifications), and a Firebase service account (Android notifications).

Never pass the service-role, VAPID private, SMTP, APNs, FCM or carrier credentials as build
arguments.

## 1. The image

Peek's published image, `ghcr.io/plhery/delivery-tracker`, saves building your own. It has
peektracker.com's public Supabase values and sign-in methods as defaults, which the first block of
your settings replaces (step 4). Its channel and dated tags hold an amd64 (x86-64) and an arm64
(64-bit ARM) image; a commit's own tag is amd64, with `<commit>-arm64` and `<commit>-multiarch`
beside it ([image-arm64.yml](../.github/workflows/image-arm64.yml)). On arm64 the server and its
browser start, but no carrier read through the browser has been tested there. Besides a tag per
commit, it has two slower channels. Every night the newest `main` commit that passed CI and has
both images is also tagged `nightly` and `<YYYY.MM.DD>-nightly`, and every Monday `weekly` and
`<YYYY.MM.DD>-weekly`, with a `server-<YYYY.MM.DD>-weekly` release that starts with
what upgrading asks (new migrations, settings `.env.example` gained or lost, and any step a commit
names) and lists the week's commits; a channel stays where it is while `main`'s latest CI run failed
([server-channels.yml](../.github/workflows/server-channels.yml)). Before a channel moves,
[server-upgrade.yml](../.github/workflows/server-upgrade.yml) builds the `weekly` image's database
and upgrades it with the new image's `migrate` ([test-image-upgrade.sh](../scripts/test-image-upgrade.sh));
when that fails, the channel stays too. Pull the channel's tag to
follow it, or pin a dated tag: Renovate updates a dated tag only to newer ones with the same suffix.

**Your own build.** Public Supabase values can be passed as build arguments, or omitted at build
time (`docker build -t delivery-tracker .`) and supplied at runtime (step 4):

```bash
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=https://supabase.example.com \
  --build-arg NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_example \
  -t delivery-tracker .
```

The build fails early unless API mode is on and, when public build values are passed, both
Supabase values are present and at least one sign-in method is enabled. Keep public values passed
at build time aligned with the server's runtime Supabase project.

`IMAGE_COMMIT` is an optional build argument too: the full commit the image is built from.
It names the Sentry release, unless the platform sets `IMAGE_COMMIT` at runtime, and
`GET /health/live` gives it as `commit`.

Next.js compresses what it sends with gzip, as it answers. The build also writes a Brotli copy
(`.br`) of every script and stylesheet into the self-contained server, at Brotli's highest level,
which is too slow to run per request. The image's start ([start.sh](../scripts/start.sh)) runs
`node --import ./precompressed-static.mjs server.js`, and `npm start` does the same: the preload
([scripts/precompressed-static.mjs](../scripts/precompressed-static.mjs)) sends those copies, with
the headers Next.js gives the files, to browsers that take Brotli, and leaves every other request
to Next.js. `/api/carriers`, the same for everyone until the next release, is compressed once and
sent through it in the same way. Cloudflare passes them on as they are. A server started without it
sends gzip throughout.

## 2. The database

Back up, then apply every `supabase/migrations/*.sql` in filename order, each in its own
transaction, stopping at the first error. The image does it for you: it carries its migrations and
a `migrate` command, which runs when you type it, or at each start if you turn that on (below).
Run the image you are about to start, with `MIGRATION_DATABASE_URL` set in your shell to a direct or
session-mode connection (the command holds a session advisory lock, which a transaction-mode
pooler loses); add `--network host` to reach a database on the same host. With Peek's published
image, or your own build in its place:

```bash
docker run --rm -e MIGRATION_DATABASE_URL ghcr.io/plhery/delivery-tracker:<tag> migrate status
docker run --rm -e MIGRATION_DATABASE_URL ghcr.io/plhery/delivery-tracker:<tag> migrate
```

`migrate` applies the migrations `public.applied_migrations` lacks, in filename order, each in
a transaction of its own with a lock timeout of 4 s and a statement timeout of 10 minutes
(`MIGRATION_STATEMENT_TIMEOUT_SECONDS`). One that cannot have its locks is rolled back and tried
again, up to five times 10 s apart (`MIGRATION_LOCK_TRIES`, `MIGRATION_LOCK_RETRY_SECONDS`); any
other error rolls it back and stops. A second `migrate` waits up to 60 s for the first
(`MIGRATION_LOCK_WAIT_SECONDS`). It stops before the first migration that follows its server and
leaves all after it: start the new server, and as soon as it serves, run `migrate --after-server`,
since an upgrade over several weeks may leave some the server needs. `migrate status` changes
nothing. Both exit with 0 when nothing is left, 3 when only `migrate --after-server` has some to
apply, 4 (`status` only) when `migrate` has some to apply, 5 when the database records migrations
the image lacks (an older image applies nothing), 2 on a usage error and 1 on any other failure.

**At start.** With `MIGRATE_ON_START=true` and `MIGRATION_DATABASE_URL` in the server's settings,
the image runs `migrate` before the server listens and `migrate --after-server` once it answers, so
an upgrade is starting the new tag, after a backup all the same. A failed `migrate` stops the
container before the server starts (a restart policy tries again); a database newer than the image
is left as it is and the server starts; a failed `migrate --after-server` leaves the server serving.
The server's settings then hold the database owner's password, and containers that start together
take turns on the lock. Left unset, nothing migrates by itself.

A running server checks too: at start, and every 10 minutes while some are missing, it logs which of
its image's migrations the database lacks, and `/health` counts them (step 4).

## 3. Sign-in

Follow [AUTHENTICATION.md](AUTHENTICATION.md). In short:

1. Set the Auth Site URL to the public origin and restrict redirect URLs.
2. Enable email OTP and point the magic-link and confirmation templates at
   `/auth-emails/magic-link.html`.
3. Configure Google (and optionally Apple). Turn off a frontend method whose provider isn't
   ready.
4. For email: SPF, DKIM, DMARC, and the limits per client network.
5. Leave session time-box and inactivity limits off, or set both to 30 days or more.

## 4. Run it

[`.env.example`](../.env.example) lists everything. Copy it to `.env`, fill in its first block,
which every server needs, set the optional services you use (each is commented out, and off until
set), and start the container:

```bash
docker run -d --name peek --restart unless-stopped \
  --env-file .env -p 3000:3000 ghcr.io/plhery/delivery-tracker:weekly
```

With your own build, give its name in place of the published image's.

Or with Docker Compose: [compose.yaml](../compose.yaml) runs the image with the volume and stop
grace period below, `migrate` before the server starts and `migrate --after-server` once it is
healthy, each in a container that then exits. Add `MIGRATION_DATABASE_URL` (step 2) to `.env`,
which the server's own container gets blank, then `docker compose up -d`. To upgrade, back up,
then `docker compose pull && docker compose up -d`. `PEEK_IMAGE` names a dated tag or your own
build.

With no Supabase yet, [compose.supabase.yaml](../compose.supabase.yaml) runs one beside it: Postgres,
Auth, PostgREST and a gateway, the parts Peek uses, on the images Supabase's own self-hosting runs.
`docker run --rm ghcr.io/plhery/delivery-tracker:weekly keys --supabase` prints its secrets as `.env`
lines: its database password and signing secret, the publishable and service role keys in place of
the first block's, and `MIGRATION_DATABASE_URL`. Set `SUPABASE_PUBLIC_URL` to the gateway's public
address (port `8000` behind HTTPS), and `AUTH_EMAIL_FROM` with the SMTP settings for the sign-in
emails, then `docker compose -f compose.yaml -f compose.supabase.yaml up -d`; `docker compose run`
takes the same two files for `check`. It turns on email codes; Google, Apple and other providers need their
settings on its Auth service. Back its database up as below.
[self-hosting.yml](../.github/workflows/self-hosting.yml) starts it with each published image, runs
`check` and the smoke test, then restores a backup into a new one and checks it again.

For Web Push and the install counts, `docker run --rm ghcr.io/plhery/delivery-tracker:weekly keys`
(`npm run keys` in a checkout) prints a new VAPID key pair and a `COUNTING_KEY` as `.env` lines.
Set them once and keep them: new VAPID keys end the notification subscriptions made with the old
ones, and a new `COUNTING_KEY` counts every install as new once.

Before starting the server, and after changing `.env`, `docker run --rm --env-file .env
ghcr.io/plhery/delivery-tracker:weekly check` (`docker compose run --rm --no-deps peek check`) reads the
Supabase, address, email, assistant and push settings as the server does, then asks Supabase Auth at the
public and the server's address whether it takes the publishable key, Supabase whether it takes the
service role key, the database which of the image's migrations it lacks, and the SMTP server, when
set, whether it takes the connection and login. It changes nothing, sends no email and prints no
secret: one line per check, `ok`, `warn`, `fail` or `off`, and exit code 1 when one fails. The server
checks its other settings when it starts: one it cannot use stops it, and its log names the setting.

The first block's `SUPABASE_PUBLIC_URL`, `SUPABASE_PUBLISHABLE_KEY` and `AUTH_*` replace the public
Supabase values and sign-in methods built into an image (`NEXT_PUBLIC_*` build arguments; an image
turns on email sign-in by default), and so do runtime `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` after them.

- Expose port `3000` behind HTTPS.
- `GET /health` returns `{"ok": true}` when the database answers within 2.5 s and the
  worker has polled or renewed a job in the last 120 s. Otherwise it returns 503, with
  `{"ok": false, "starting": true}` until a server's worker first polls, in its first 120 s,
  and `{"ok": false, "draining": true}` once the server is shutting down. Those two log at
  info, any other 503 at error. While the database lacks migrations of the server's image, the answer
  adds `migrations`: how many `migrate` applies (`missing`) and how many `migrate --after-server` does
  (`afterServer`). They never fail the check; the server logs them at start and asks again every 10 minutes.
  `GET /health/live` checks the process only, and names the image's commit.
- Set `TRUST_PROXY_HEADERS=true` only if a trusted proxy overwrites `CF-Connecting-IP`,
  `X-Real-IP` and `X-Forwarded-For`. Without it, every visitor without an account shares
  one client allowance. With Cloudflare, keep IP geolocation enabled and overwrite
  `CF-IPCountry` too: new parcel lookups use it as a weak country hint for carrier recognition.
- Optional: `PUBLIC_LOOKUPS_PER_DAY` (default 15), `PUBLIC_LOOKUPS_NETWORK_PER_DAY`
  (default 50) and `PUBLIC_LOOKUPS_GLOBAL_PER_DAY` (default 900) set how many parcels can be
  looked up without an account per UTC day, per client, per IPv6 /48 and overall. `0` turns
  lookups off.
  Scrapers rotate through residential addresses, so only the overall allowances bound
  them: keep them a small multiple of real use.
- Optional: `COUNTING_KEY` keys the hash under which the server keeps each install's
  counting id ([ANALYTICS.md](ANALYTICS.md)). Without it, a key made from the service key does,
  and every install counts as new once that key changes. Setting it does so once too.
- Optional: `PUBLIC_DETECTIONS_PER_DAY` (default 30) and
  `PUBLIC_DETECTIONS_GLOBAL_PER_DAY` (default 300) set how many numbers carriers are
  asked about before a lookup, without an account, per UTC day, per client and overall.
  Past them, and with `0`, a carrier is detected from the number's shape only.
- Set the platform's stop grace period to **30 s** (Coolify: *Stop Grace Period*).
- Mount a volume at `/app/static-archive` that every container of the site shares (Coolify:
  *Persistent Storage*, a volume). Each server copies its build's static files there as it
  starts, before it listens, and answers a request for a file of another build from there
  ([scripts/static-archive.mjs](../scripts/static-archive.mjs)). The folder keeps the files of
  the last five builds and of every build replaced in the last 14 days. An empty volume takes
  the folder's owner. `STATIC_ARCHIVE_DIR` names another folder. Without a shared volume,
  each server has only its own build's files.
- Don't set `NEXT_DEPLOYMENT_ID`: it changes every asset URL on each deploy, so returning
  browsers re-download everything.

After deploying, run `scripts/smoke-url.sh https://your-hostname` from outside the origin.

## Backups

Everything a server keeps is in its database: the accounts and their sign-in in Supabase's `auth`
schema, and the parcels with their notes and files, the notifications and the counts in `public`,
`private` and `metrics`. The container keeps nothing else; its static archive holds copies of builds.

A hosted Supabase project's backups cover it. On a stack of your own, dump it every day as
[Supabase does](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore),
keep the copies off the host, and try a restore now and then. With `DATABASE_URL` set to a direct
connection as `postgres` (the Supabase CLI runs `pg_dump` in Docker):

```bash
npx supabase db dump --remote="$DATABASE_URL" -f roles.sql --role-only
npx supabase db dump --remote="$DATABASE_URL" -f schema.sql
npx supabase db dump --remote="$DATABASE_URL" -f data.sql --use-copy --data-only
```

To restore, start a new stack of the same Supabase version and load the three files before
anything else writes to it; `migrate status` with the image you run then exits with 0 or 3:

```bash
psql --single-transaction --variable ON_ERROR_STOP=1 \
  --file roles.sql --file schema.sql \
  --command 'SET session_replication_role = replica' \
  --file data.sql --dbname "$DATABASE_URL"
```

Keep `.env` with the dumps, as safe as they are. Some of its values can't change without a cost:

- `SUPABASE_SERVICE_ROLE_KEY` also signs the unsubscribe links of the emails already sent, and
  keys the install counts where `COUNTING_KEY` is unset.
- `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`: new ones end the notification subscriptions made
  with the old ones, and readers turn notifications on again.
- `COUNTING_KEY`: a new one counts every install as new once.

## Optional services

Each one is off until its settings are there, except assistants, which `ASSISTANTS=off` turns
off, and [`.env.example`](../.env.example) lists them. [Deployment](DEPLOYMENT.md) has
notifications (Web Push, APNs, Firebase) and the apps on your server, the delivery email, adding
parcels by email, assistants (MCP), the site's name, apps and documents, browser verification,
and moving to another host. Logs, Sentry and metrics are in [Observability](OBSERVABILITY.md),
usage counts in [Analytics](ANALYTICS.md).
