# Deployment

The app is one long-running Next.js container: web, API and background worker. It needs
Supabase (Auth, PostgREST, Postgres 16+) and HTTPS. The Docker image uses Debian across
its build and runtime stages, installs Chromium for tracking, and reaps browser helper
processes with Tini. Update the image and deploy it to change the browser runtime.
The official instance runs at
`https://peektracker.com`, behind Cloudflare.

## Requirements

- A Supabase stack and a tested backup/restore path.
- SMTP with an authenticated sending domain, if email sign-in or the delivery email is on.
- A host that can build the `Dockerfile` and keep the container running. Serverless
  won't work: the worker must stay alive.
- Optional: stable VAPID keys (Web Push), an APNs key with an Apple team (iPhone
  notifications and Live Activities), and a Firebase service account (Android notifications).

Never pass the service-role, VAPID private, SMTP, APNs, FCM or carrier credentials as build
arguments.

## 1. Database

Back up, then apply every `supabase/migrations/*.sql` in filename order, stopping at the
first error; the server image's `migrate` command does this for you (below). CI applies the
full history to a clean Postgres 16 and runs the RLS assertions, then applies it again with
`migrate`. To do the same locally, point `TEST_DATABASE_URL` at a disposable database and
run `scripts/test-migrations.sh`. It first refuses two migrations with the same number
(the timestamp before the first `_`), even without a database: give the newer one a later
number before it is applied. With `git config core.hooksPath .githooks`, set once per clone, a
push to `main` runs that check on the pushed commit first (`.githooks/pre-push`).

**Upgrades.** Migrations are append-only and written to be compatible with the running
version. Apply new ones **before** deploying the server that needs them. Deploy the
server before releasing iPhone builds that call new endpoints. Each migration ends by
recording its file name in `public.applied_migrations`, which the deployment checks. One
that the running version would misread, so that it must follow the server it serves, starts
with the line `-- After its server.`: the deployment lets it be missing and names it in the
run's notices, to apply once that commit is live. CI applied it before the migrations named
after it, so the run also names those: when they are missing too, check that they work
without it; when production already has them, its warning asks to check that the late one
does not undo them. `scripts/test-migrations.sh` holds functions to this: each call a server
could make before a migration must find one function that takes it afterwards, with the
same argument types and a result that keeps its type and columns. A new argument takes a
default, and a migration that drops a function, or changes one that a running server still
calls, starts with `-- After its server.`

**Locks.** A migration that alters a table, such as a carrier check on `packages`, needs the
table to itself, and every later query of that table waits behind it while it waits. Users'
parcel lists then time out after 8 seconds, and the server's calls, which have no timeout,
fill PostgREST's pool until every request answers 504. So the dry run and the apply both
start with `set local lock_timeout = '4s';` after `begin`: a migration that cannot have its
lock at once fails, and runs again a little later. A migration has no `begin;` or `commit;` of
its own: its commit would end the dry run's transaction for real, so the rollback after it would
undo nothing. `scripts/test-migrations.sh` refuses one and applies each file in one transaction,
as the dry run and the apply do. A query left running holds its locks too,
and killing the local `psql` or `ssh` does not stop it on the server, so a query run by hand
on production sets `statement_timeout`.

**From the image.** The server image carries its migrations and a `migrate` command. Nothing
runs it by itself, neither the image's start nor the deployment. Back up, then run the image
you are about to start, with `MIGRATION_DATABASE_URL` set in your shell to a direct or
session-mode connection (the command holds a session advisory lock, which a transaction-mode
pooler loses); add `--network host` to reach a database on the same host. With Peek's published
image (its tags are under Deploying from CI below), or your own build in its place:

```bash
docker run --rm -e MIGRATION_DATABASE_URL ghcr.io/plhery/delivery-tracker:<tag> migrate status
docker run --rm -e MIGRATION_DATABASE_URL ghcr.io/plhery/delivery-tracker:<tag> migrate
```

`migrate` applies the migrations `public.applied_migrations` lacks, in filename order, each in
a transaction of its own with the lock timeout above and a statement timeout of 10 minutes
(`MIGRATION_STATEMENT_TIMEOUT_SECONDS`). One that cannot have its locks is rolled back and tried
again, up to five times 10 s apart (`MIGRATION_LOCK_TRIES`, `MIGRATION_LOCK_RETRY_SECONDS`); any
other error rolls it back and stops. A second `migrate` waits up to 60 s for the first
(`MIGRATION_LOCK_WAIT_SECONDS`). It stops before the first migration that follows its server:
start the new server, and once it serves, run `migrate --after-server`. `migrate status` changes
nothing. Both exit with 0 when nothing is left, 3 when only migrations that follow their server
are, 4 (`status` only) when `migrate` has some to apply, 2 on a usage error and 1 on any failure,
including a database that records migrations the image lacks: an older image applies nothing.

Supabase grants every table, sequence and function a migration creates in `public` to
`anon`, `authenticated` and `service_role`. A migration revokes what it does not mean to
give, and [`client_access.sql`](../supabase/tests/client_access.sql) lists what a client
may call.

Relaxing a carrier input (making a postcode optional, say) follows the same order:
migration, then server, then app. Until an updated iPhone app first reaches
`/api/carriers` it uses its bundled catalog, so an older server can still reject what the
new app sends.

## 2. Auth and email

Follow [AUTHENTICATION.md](AUTHENTICATION.md). In short:

1. Set the Auth Site URL to the public origin and restrict redirect URLs.
2. Enable email OTP and point the magic-link and confirmation templates at
   `/auth-emails/magic-link.html`.
3. Configure Google (and optionally Apple). Turn off a frontend method whose provider isn't
   ready.
4. For email: SPF, DKIM, DMARC, and the limits per client network.
5. Leave session time-box and inactivity limits off, or set both to 30 days or more.

## 3. Build and run

Public Supabase values can be passed as build arguments, or omitted at build time (`docker build -t delivery-tracker .`) and supplied at runtime through `SUPABASE_PUBLIC_URL` (or runtime `NEXT_PUBLIC_SUPABASE_URL`), `SUPABASE_PUBLISHABLE_KEY` and `AUTH_*`:

```bash
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=https://supabase.example.com \
  --build-arg NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_example \
  -t delivery-tracker .
```

The build fails early unless API mode is on and, when public build values are passed, both Supabase values are present and at least one sign-in method is enabled.

`IMAGE_COMMIT` is an optional build argument too: the full commit the image is built from.
It names the Sentry release, unless the platform sets `IMAGE_COMMIT` at runtime, and
`GET /health/live` gives it as `commit`.

Next.js compresses what it sends with gzip, as it answers. The build also writes a Brotli copy
(`.br`) of every script and stylesheet into the self-contained server, at Brotli's highest level,
which is too slow to run per request. The image starts the server with
`node --import ./precompressed-static.mjs server.js`, and `npm start` does the same: the preload
([scripts/precompressed-static.mjs](../scripts/precompressed-static.mjs)) sends those copies, with
the headers Next.js gives the files, to browsers that take Brotli, and leaves every other request
to Next.js. Cloudflare passes them on as they are. A server started without it sends gzip
throughout.

At runtime, set the server Supabase values and `SUPABASE_SERVICE_ROLE_KEY`. Push is
optional:

- Web Push: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (the canonical origin
  when unset; the keys need one of the two). Push services take a `mailto:` address or an
  `https:` URL other than localhost, so a site served over HTTP or on localhost sets a `mailto:`
  subject. Browsers subscribe only over
  HTTPS, and iPhones and iPads only from the Home Screen. The same key signs the UnifiedPush messages of the Android app without
  Google's services; without it, UnifiedPush registrations are refused. That app's inbox
  needs nothing but the database, so every deployment serves it.
- APNs: `APNS_TEAM_ID`, `APNS_KEY_ID`, `APNS_PRIVATE_KEY` (the whole `.p8`) and
  `APNS_BUNDLE_ID`. The same key sends alerts, Live Activity pushes and the alerts of
  parcel links followed in the app. With it and `APP_STORE_ID`, the server asks the App
  Store once an hour which version is out, to offer the app on a link's "Notify me" once
  that version follows links.
- Firebase Cloud Messaging: `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL` and `FCM_PRIVATE_KEY`, the
  `project_id`, `client_email` and `private_key` of a service account key of the Firebase
  project the Android app is built with (a role that may send messages, such as Firebase Cloud
  Messaging API Admin). Literal `\n` line breaks in the key are accepted. It sends the Android
  app's notifications and the alerts of parcel links followed in it. Without it, Android
  phones are refused registration as iPhones are without APNs.
- Sign in with Apple: `APPLE_SIGN_IN_*` revokes Apple's tokens when an iPhone account is
  deleted ([AUTHENTICATION.md](AUTHENTICATION.md)).

`GET /api/public/instance` tells an app what the server offers: the version of the API it
speaks, the Supabase values and sign-in methods its page uses (from the runtime `SUPABASE_*` /
`AUTH_*` settings or the `NEXT_PUBLIC_*` build defaults), which apps it sends alerts to (the
APNs bundle ID, the Firebase project and the VAPID key), and whether it asks about parcels and
reminds guests of accounts (`PARCEL_FEEDBACK`, `ACCOUNT_REMINDERS`; an app takes a server that
leaves them out as off). All of it is public already.

The iPhone, iPad and Mac apps read it when someone chooses this server (Settings › Account & data
› Advanced › Server), over HTTPS only. They sign in with its Supabase and the methods its page
offers, except Sign in with Apple, which stays off in them. Google and OpenID Connect in the apps
need `peekdeliverytracker://auth-callback` in GoTrue's redirect allow list. The apps get
notifications from a server whose `APNS_BUNDLE_ID` is their own. On any other with VAPID keys,
a reader can turn on notifications through Peek's relay in that same screen; without it they
ask for none. On a device, the parcels followed without an account stay with the server they were
followed on, and crash reports go to Peek's Sentry only if the reader turns them on. An app built
for a server other than peektracker.com (`SDT_API_BASE_URL`) asks it at each launch too, and
follows its `PARCEL_FEEDBACK` and `ACCOUNT_REMINDERS` from the next launch, both off until it has
answered.

The Android app reads it the same way and signs in the same ways, through the same
`peekdeliverytracker://auth-callback`. It gets notifications from any server with VAPID keys,
through a UnifiedPush app such as ntfy or the inbox it checks about every 15 minutes; Google
Play's build uses Firebase instead on a server holding the Firebase project it is built with, and
on any other a reader can turn on notifications through Peek's relay, in Server or Delivery updates.
One built for another server follows its `PARCEL_FEEDBACK` and `ACCOUNT_REMINDERS` as the iPhone
app does.

A server with APNs or FCM also relays alerts to its own apps when they are set to another server
(`POST /api/public/relay`). The app registers its token with the VAPID key of the server it uses and
gets a Web Push endpoint here, which it gives that server as a UnifiedPush device. That server encrypts
each alert to the phone and signs it, so the relay passes on what it can't read, and it keeps no
list of devices: the endpoint holds the token, sealed with a key drawn from `APNS_PRIVATE_KEY` or
`FCM_PRIVATE_KEY`. A new key ends every endpoint made with the old one; the servers drop those devices
and the apps register again. A message too large to pass on goes as the line the phone shows when it
can't open one. The relay passes about a hundred messages a day to each phone and a few thousand an
hour from each server and each address, under a ceiling for all; an address's first 200 of the hour pass
even when the ceiling is reached. `PUSH_RELAY_REFUSED_KEYS` (VAPID public keys, comma-separated) refuses
those servers. Live Activities don't go through the relay.

The Apple apps keep the keys each server encrypts to in their App Group, and their notification
service opens each alert there. The server knows the device by a token derived from its APNs token
and those keys, never by the APNs token itself. The Android app keeps them sealed by its Keystore and
opens each alert as Firebase brings it; the server knows it by the installation token it gives a
UnifiedPush device, never by its FCM token. Turning the relay off first takes the device's alerts off
that server, or moves them to its UnifiedPush app or inbox; while the server can't be reached, the
relay stays on.

Partial VAPID, APNs, FCM or Sign in with Apple configuration is rejected at startup. The log's
`server_startup_failed` line names the setting in `reason`.
[`.env.example`](../.env.example) lists everything. Copy it to `.env`, set the Supabase values
(and `NEXT_PUBLIC_USE_API=true` when running `npm run build` outside Docker), remove the optional
services you don't use, and start the container:

```bash
docker run -d --name delivery-tracker --restart unless-stopped \
  --env-file .env -p 3000:3000 delivery-tracker
```

When public Supabase values are passed at build time, keep them aligned with the server's runtime
Supabase project.

**Links that open in the iPhone app.** `/.well-known/apple-app-site-association` lets iOS
open parcel links and invitations (`/p/…`, `/i/…`, `/invite`) in the app. It names the app
that receives the APNs pushes, or the apps in `APPLE_APP_IDS` (`<team id>.<bundle id>`,
comma-separated) when set. Without either it answers 404. Apple's servers fetch it without
credentials and don't follow redirects, so keep it reachable through any edge protection.
iPhone Safari opens the app only from a link to another site, so the web's way into the
app goes through the first of `LEGACY_HOSTS`, or the app's own scheme without one.

**Links that open in the Android app.** `/.well-known/assetlinks.json` vouches for the
Android app `ANDROID_APP_PACKAGE` names, signed with the certificates whose SHA-256
fingerprints `ANDROID_APP_CERT_SHA256` lists (comma-separated): for Peek's, the key Google
signs it with on Google Play and the upload key that signs the fdroid build in Peek's F-Droid
repository. Without both it answers 404. Which links open is the app's manifest's to say.
Google's servers fetch it like Apple's, so the same rule about edge protection applies.

**Links that open in the Windows app.** `/.well-known/windows-app-web-link` lets Windows open
parcel links and invitations (`/p/…`, `/i/…`, `/invite`) in the Microsoft Store app whose
package family name `WINDOWS_APP_PACKAGE_FAMILY_NAME` gives, as Partner Center's Product
identity shows it. The package claims the host ([docs/microsoft-store](microsoft-store/README.md));
the file says which links. Without it the file answers 404.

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

## Deploying from CI

The scraper's adoption commits to `main` from a timer on the netcup server,
`peek-adopt-dispatch.timer`: at each slot from 06:07 to 22:07 UTC, and at 00:37, 02:37 and
04:37 UTC as a backup ([SCRAPER.md](SCRAPER.md)).

The CI workflow builds the image while the tests run. To let it publish and deploy, set
in the repository:

- the public build values as variables (`NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and the `NEXT_PUBLIC_AUTH_*` settings,
  including `NEXT_PUBLIC_AUTH_OIDC_PROVIDER` and `NEXT_PUBLIC_AUTH_OIDC_NAME` when
  using [OIDC](AUTHENTICATION.md)). With
  them, a commit on `main` is published as `ghcr.io/<owner>/<repository>:<commit>`.
  `CONTAINER_IMAGE_REPOSITORY` can keep an existing `<owner>/<package>` path when the
  repository is renamed;
- `DEPLOY_ENABLED=true` and `DEPLOY_URL` (the public origin) as variables;
- `DEPLOY_SSH_TARGET` (`user@host`), `DEPLOY_SSH_KEY` and `DEPLOY_SSH_KNOWN_HOSTS` as
  secrets;
- optionally, `SENTRY_AUTH_TOKEN` as a secret and `SENTRY_PROJECT` as a variable, plus
  `SENTRY_ORG` unless the token is an organization token (*Settings → Developer Settings →
  Organization Tokens*, which carry the organization and the `org:ci` scope). After the
  site answers, the Sentry release named after the deployed commit then gets its commits
  and a `production` deploy. Without a repository integration in Sentry the commits are
  read from git. A failure there is shown but never fails the deploy.

Self-hosted instances can run Peek's published image, `ghcr.io/plhery/delivery-tracker`, instead
of building their own. It is built with peektracker.com's public Supabase values and sign-in methods
as defaults, so set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and the
`AUTH_*` methods at runtime: an image built with public values ignores `SUPABASE_PUBLIC_URL` and
`SUPABASE_PUBLISHABLE_KEY`. It can follow a slower channel than the per-commit tags. Every night the newest
`main` commit that passed CI is also tagged `nightly` and `<YYYY.MM.DD>-nightly`, and every Monday
`weekly` and `<YYYY.MM.DD>-weekly`, with a `server-<YYYY.MM.DD>-weekly` release that lists the
week's commits; a channel stays where it is while `main`'s latest CI run failed
([server-channels.yml](../.github/workflows/server-channels.yml)). Before a channel moves,
[server-upgrade.yml](../.github/workflows/server-upgrade.yml) builds the `weekly` image's database
and upgrades it with the new image's `migrate` ([test-image-upgrade.sh](../scripts/test-image-upgrade.sh));
when that fails, the channel stays too. Run it by hand with
`gh workflow run server-upgrade.yml -f from=<tag> -f to=<tag>`. Pull the channel's tag to
follow it, or pin a dated tag: Renovate updates a dated tag only to newer ones with the same suffix.
GitHub runs that schedule late or not at all, so two timers on the netcup server,
`peek-channel-dispatch-nightly.timer` and `peek-channel-dispatch-weekly.timer`, also start the workflow
at its scheduled times, 02:17 UTC every day and 02:47 UTC on Mondays. The schedule stays as a backup: a
second run for a channel that has already moved ends at once.

[Suite selection](../scripts/ci-changes.mjs) compares each target with the nearest
successful `main` ancestor of that workflow, or with the pull request base. This includes
changes from canceled and replaced runs. Without a trusted baseline, every suite runs. On
`main`, the Android workflow's last job fails the run when one of its jobs failed or was canceled
after it started. GitHub fails a run with a job no runner took itself; the last job then passes
with a warning that names it. When that was the only failure in the Android or iPhone workflow,
[runner-retry.yml](../.github/workflows/runner-retry.yml) runs its failed jobs again, up to the
run's third attempt, while it is still the workflow's newest run on `main`.
Documentation skips application tests. SQL changes run migration tests; iPhone and Android
changes run their app's tests, and the data files and widget sample the Android app copies
from the iPhone app run both; web changes run web checks, unit tests, browser journeys and the
image build. Dependencies and shared client data run web, iPhone and Android tests. Scraper
updates keep browser journeys because the package supplies browser code too.

Runs on `main` go one at a time, in CI and in the native apps' workflows; of the pushes that
arrive during a run, only the newest is tested next. So a push that only changes content
waits for the native tests in progress, then skips them, instead of restarting them. For web changes, once all selected checks have passed, CI hands the commit
to the Deploy workflow (`.github/workflows/deploy.yml`). Intentionally skipped migration
tests allow this; failures and canceled checks block it. Documentation, native-only and
SQL-only changes do not deploy the web image. A re-run on `main` that passes hands its commit
over too, even after newer pushes, and it deploys unless a newer commit has been handed over
since: web changes whose first run failed still reach production when only changes that deploy
nothing came after them. The iPhone and Android apps are tested in their own workflows and do
not hold a deploy back.

Every deploy restarts the server, and pushes often come a few minutes apart. So a handed
over commit waits while CI tests a newer one pushed before the oldest commit still waiting
was handed over ([deploy-gate.mjs](../scripts/deploy-gate.mjs)): a burst deploys once, and
pushes after it do not hold it back. If the newer one passes, this one's run stands down at
its next look and the newer one's deploy includes it; if it fails, this one deploys. A commit
pushed on its own deploys as soon as it passes, and none waits more than 30 minutes. Runs
handed over meanwhile queue instead of replacing one another, so each gets its turn.
When its turn comes, in the wait or in the Deploy job, a run stands down and says why if a
newer commit has passed since, then cancels itself, as does one started by hand where
`DEPLOY_ENABLED` is off: only a run that deployed ends as a success, and one for a commit CI
did not pass fails. GitHub files a dispatched run under `main`'s newest commit, not the one
it deploys, so each run CI hands over is named after its commit:
`gh run list --workflow deploy.yml --json displayTitle,conclusion` says which commits went out.
One started by hand is named "Deploy the newest tested commit", and its summary names the
commit it chose. Newer means later in `main`'s git history, which the gate reads
from GitHub's compare of the commit with `main`, not from when CI's runs started: GitHub
sometimes logs a push minutes late, so a commit's run can start after its child's. GitHub's
list of CI's runs sometimes leaves a run out, so the commit's own runs are read from the
repository's list too. To deploy the newest tested commit at once, run
`gh workflow run deploy.yml`. Run it too after changing the app's environment in Coolify, instead
of Coolify's Redeploy: it redeploys the live commit with the new values, and the smoke test and
the Sentry release follow.

Both the wait and the Deploy job also read the build the site serves from `/health/live`, and
stand down unless the commit is newer than it in `main`'s history, so a re-run of an old CI run
never rolls production back. A run started by hand may also put the live build out again, or
replace one that is not on `main`'s line. When the site names no build (it is down, or the build
is too old to say) or GitHub does not know it, the run decides on CI's runs alone, so a fix still
reaches a site that is down. A failing GitHub API is asked again, for up to 30 minutes in the
wait and 10 in the Deploy job, and then the run fails rather than deploy unchecked: run it again.

The deploy asks the database, with the publishable key, which of the commit's migrations
it lacks, and stops if any are missing: apply them, then re-run the Deploy job. It then
runs `deploy <commit>` over SSH on the target. The old container may still answer for a
while, so it waits until `DEPLOY_URL` serves the commit, three answers of `/health/live` in a
row ([wait-for-commit.sh](../scripts/wait-for-commit.sh)), and fails after 5 minutes saying
what it serves instead. Then it runs the smoke test on `DEPLOY_URL`. Restrict the key on the
host to a command that accepts only that request and starts the published image.

Once the site served the commit, even if the smoke test then failed, a job of its own tells
IndexNow ([indexnow.mjs](../scripts/indexnow.mjs)), which Bing and the engines using its index
read, about the pages added to the sitemap or redated since it last took them. The ref
`refs/indexnow/submitted` keeps that sitemap (`git fetch origin refs/indexnow/submitted` and
`git log -p FETCH_HEAD` show it) and moves only once IndexNow takes every page, so pages a
deploy could not send go with the next. The job alone may push; the deploy's token stays
read-only. Its key is public by design, in a file of its name at the root of `public`. A
refusal is shown but never fails the deploy. To send the pages sooner, run
`node scripts/indexnow.mjs --since=refs/indexnow/submitted https://peektracker.com`
(`--dry-run` lists them; `--all` submits every page of the sitemap and leaves the ref alone).

## Delivery email

Optional. With mail settings, an account can ask for an email when a parcel is ready to
collect and when it is delivered, sent to the address it signs in with. Without them, nothing in the app mentions email.

Set `SMTP_HOST`, `EMAIL_FROM` and `CANONICAL_ORIGIN`; [`.env.example`](../.env.example)
lists the rest. Any SMTP service works. The connection is always encrypted: TLS from the
start on port 465 or with `SMTP_SECURE=true`, STARTTLS otherwise. A partial or malformed
set stops the server at startup.

- **Sending domain**: the domain of `EMAIL_FROM` needs SPF, DKIM and DMARC.
- **Unsubscribe header**: every email carries `List-Unsubscribe` and
  `List-Unsubscribe-Post`, which give mail apps their own "Unsubscribe". The provider's
  DKIM signature must cover both headers, or mail apps ignore them. They need an HTTPS
  `CANONICAL_ORIGIN`; over HTTP they are left out.
- **Tracking**: switch the provider's open and click tracking off. The email loads nothing
  when it is read and its links go straight to the site.
- **Privacy notice**: the mail provider receives each recipient's address and the email.
  Name it in your own privacy notice.
- **Allowances**: `DELIVERY_EMAILS_PER_ACCOUNT_PER_DAY` (default 20) and
  `DELIVERY_EMAILS_PER_DAY` (default 80) cap the emails of any 24 hours. An email beyond
  one is skipped, not sent later. Keep the second under the provider's allowance, which
  sign-in codes sent through the same service share.
- **Warnings**: a day whose delivery emails and sign-in codes together pass
  `OUTGOING_EMAILS_WARNING_PER_DAY` (default 80) raises a Sentry warning. When the two go
  through different mail services, `OUTGOING_EMAILS_WARNING_COUNTS` names the kind the line
  counts, `sign_in_codes` or `delivery_emails`: the one whose service has the allowance.
  Peek's caps, the provider's refusals and sign-in codes Auth could not send raise errors
  ([OBSERVABILITY.md](OBSERVABILITY.md)). The last need `LOKI_URL`, Loki's address as the
  server reaches it, and Auth's log lines in Loki as `app="delivery-tracker-auth"`.
- **Unsubscribe links** are signed with a key derived from `SUPABASE_SERVICE_ROLE_KEY` and
  never expire. Rotating that key invalidates the links of emails already sent; the switch
  in the app still works.
- **Apple relay addresses** (`@privaterelay.appleid.com`, `@private.icloud.com`) are skipped until the sender is
  registered with Apple's email relay and `EMAIL_APPLE_RELAY=true`. Register the From domain, which Apple
  matches with the DKIM signature, and the provider's bounce domain (Resend's `send.<domain>`), which it
  matches with SPF.

## Adding parcels by email

Optional. Every account gets a forwarding address under Settings; the parcels of each
shipping email sent there are added to the account. Without the settings, nothing in the
app mentions it. [ARCHITECTURE.md](ARCHITECTURE.md) has what is kept and checked.

- **App**: `INBOUND_EMAIL_ADDRESS` is the address with `{token}` where each account's token
  goes, such as `add+{token}@in.example.com`. `INBOUND_EMAIL_SECRET` (32 characters or more,
  such as `openssl rand -base64 48`) signs what the Worker posts. With both, Settings shows
  the row and the landing says parcels can be added by email. A partial or malformed set
  stops the server at startup.
- **Allowances**: `INBOUND_EMAILS_PER_ACCOUNT_PER_DAY` (default 30) and
  `INBOUND_EMAILS_PER_HOUR` (default 200, every address together) count the emails read;
  `INBOUND_EMAILS_RECEIVED_PER_ACCOUNT_PER_DAY` (default 300) counts every email an address
  takes, ignored ones too. Parcels an email adds also count against the account's daily
  lookups, as the Add sheet's do.
- **Receiving**: Cloudflare Email Routing on the address's domain. A subdomain keeps the
  main domain's mail apart: add it under Email Routing › Settings › Subdomains, which adds
  its MX and SPF records, and turn on Subaddressing, so `add+<token>@` reaches the rule for
  `add@`. Deploy [`ops/cloudflare/inbound-email-worker.js`](../ops/cloudflare/inbound-email-worker.js)
  as a Worker with the variable `PEEK_INBOUND_URL` (`<origin>/api/inbound/email`) and the
  secret `PEEK_INBOUND_SECRET` (the app's `INBOUND_EMAIL_SECRET`), then route `add@` to it.
- **Failures**: the Worker refuses an email over 1 MiB with a permanent error. When the app
  answers any other error, such as during a deploy, the Worker throws, and Email Routing's
  activity log shows the delivery as failed.
- **Reading a kept email again**: once a fix reads parcels an email missed, `node
  scripts/reread-kept-email.mjs <kept id> | docker exec -i <app container> node --input-type=module -`
  says what the email would add now, by carrier and outcome, without its numbers. With `--apply`
  it adds them, as the email would have when it came, only for an email under 24 hours old. It
  runs inside the app's container, which signs it with `INBOUND_EMAIL_SECRET`
  ([reread-kept-email.mjs](../scripts/reread-kept-email.mjs)).

## Assistants

Every account can connect Claude, ChatGPT, Gemini or another MCP client to Peek, wherever
`CANONICAL_ORIGIN` is set. Without it, or with `ASSISTANTS=off`, nothing in the app
mentions it. [ARCHITECTURE.md](ARCHITECTURE.md) has what is kept and checked.

- **App**: `CANONICAL_ORIGIN` is the OAuth issuer; `<origin>/mcp` is the address assistants
  connect to, and the landing says so ("AI-ready", and a section that leads to
  `/assistants`). `ASSISTANTS` is `on` or `off`: `off` turns assistants off, and `on`
  without `CANONICAL_ORIGIN` or any other value stops the server at startup.
  `PERSONAL_TOKENS=on` turns on personal tokens for scripts, which Settings doesn't make.
- **Directories**: `OPENAI_APPS_CHALLENGE` holds the token OpenAI's dashboard gives to
  verify the domain; `/.well-known/openai-apps-challenge` serves it as text, and answers
  404 without it. `REVIEW_ACCOUNT_EMAIL` names the one account that may sign in with a
  password on the sign-in page `/oauth/authorize` shows, for a directory's reviewers;
  `npm run review-password -- <email>` sets that password, and `REVIEW_DEMO_ACCOUNTS` lists
  by id the accounts whose `TEST…` numbers are demo parcels
  ([AUTHENTICATION.md](AUTHENTICATION.md)).
- **Cloudflare**: assistants call `/mcp`, `/api/parcels`, `/oauth/token`,
  `/oauth/register`, `/oauth/revoke` and `/.well-known/oauth-*` from their own servers,
  as do scripts with a personal token, the server reads its own `/oauth/clients/*` through
  the public address, and OpenAI fetches `/.well-known/openai-apps-challenge`. A challenge there
  (Bot Fight Mode, a managed challenge, a WAF rule for non-browsers) breaks the connection,
  so skip them for these paths with a custom rule; keep rate limiting.
- **Connecting**: Claude's connector directory lists `https://peektracker.com/mcp` as Peek Parcel
  Tracker (claude.ai/directory/peek-parcel-tracker). Another origin, or another assistant, takes
  `<origin>/mcp` as a custom connector, such as Claude's Customize › Connectors › Add custom
  connector; Settings shows the steps for Claude, ChatGPT, Gemini and Home Assistant, and the
  public page `/assistants` (`/de/assistants` and so on) shows them to anyone, with what Peek
  shares and what to do when a connection fails. Without the setting that page is a 404. It opens
  `/oauth/authorize` to sign in and ask. `/mcp` and `GET /api/parcels` take the access
  token it gets as `Authorization: Bearer <token>`, and a personal token the same way while
  those are on. The Home Assistant integration signs in as
  `<origin>/oauth/clients/home-assistant.json`, on any origin, a development server's
  included.
- **Self-hosted**: Peek's listings in Claude's and ChatGPT's directories, and its Home
  Assistant integration by default, connect to `directoryServer` in
  [assistant-setups.json](../shared/assistant-setups.json), peektracker.com. Where `<origin>/mcp`
  is another address, Settings (the website's, and the iPhone, iPad, Mac and Android apps') and
  `/assistants` say the server is self-hosted, link this page,
  and show each such setup's `elsewhere` instead: Claude adds the address as a custom connector;
  ChatGPT can't connect, as only a Business, Enterprise or Edu workspace's admins add a custom
  MCP server, on the web; Home Assistant first gets `peek: {url: "<origin>"}` in its
  `configuration.yaml`, which the integration signs in to. Gemini and OpenClaw take the address
  anywhere.

## Import from shops

Open to every account and guest: the iPhone and Android apps read the reader's orders on a
shop's site, signed in on the phone, and add the parcels picked. It reaches readers with the
app releases that bring it. [ARCHITECTURE.md](ARCHITECTURE.md) has how.

- `SHOP_IMPORT_PAUSED` pauses shops or sites (`amazon`, `amazon.de`) at the next restart,
  without a commit: the apps stop reading them and adding from them. The rules files
  (`shared/shop-import/`) hold each site's own switch, and the shop's `samples`, whether the
  apps offer to send a page Peek couldn't read, changed by a commit.
- A malformed value stops the server at startup.

## The site's name, apps and documents

The server reads what the site says about itself from its environment at each request, so
one image serves any site. Unset, each setting is neutral: a site named "Parcel Tracker" with
no apps, no author links and none of its operator's documents, that links the code where it
comes from. Peek's own site sets each of them.

- `SITE_NAME` (default `Parcel Tracker`) is the product's name where the code writes it: the
  page titles and the manifest, link previews and their pictures, the structured data, the
  guides' titles, notifications, the assistants' OAuth texts and MCP server, which adds
  "Parcel Tracker" unless the name says it ("Peek Parcel Tracker"), the apps' Turnstile page
  and the User-Agent the server sends other services, with `CANONICAL_ORIGIN`. The
  app's words (`shared/locales`), the sign-in email (`public/auth-emails/`) and the
  maintenance page (`ops/cloudflare/`) name Peek themselves. `SITE_ALTERNATE_NAMES`
  (comma-separated) are the other names the landing's structured data gives search engines,
  before the host.
- `APP_STORE_ID` is the iPhone app on the App Store, and `APP_STORE_PROVIDER_TOKEN` the App
  Store Connect provider token its campaign links count under. Without an id, no page shows
  the Smart App Banner, an App Store link or the app's code, `/app` is the 404 page, and the
  App Store is never asked. The codes (`public/*/app-qr.svg`) lead to Peek's `/app`.
  `APP_STORE_HELD_BACK` (comma-separated) lists versions of the app no page leads an iPhone or
  an iPad to; unset, the code's own list (`src/server/siteSettings.ts`), empty for none. While
  the App Store's live version, read once an hour, is one of them, or until the first answer
  after a start, an iPhone or an iPad gets no banner, App Store link or invitation into the app,
  and `/app` sends it to the home page. Computers and Android phones keep both apps' links, and
  a later version brings everything back by itself, except on the home page a service worker
  keeps (`/`, `/move`): that copy is the one the last deploy stored, and changes with the next.
  `APP_STORE_RATING` states the app's rating out of 5 on the landing, such as `4.9`, or `off`
  for none. Unset, the server works it out from the App Store's public lookup of every
  storefront, each weighed by the ratings behind it, every twelve hours, and the landing
  states it from 4 up once the first round after a start has ended. The landing's reviews
  are of Peek's own app: a site with another `APP_STORE_ID` shows its rating without them.
- `ANDROID_APP_PACKAGE` is the Android app on Google Play; without it no page offers one.
  With Peek's own package, the site links F-Droid's listing of it too.
  `ANDROID_TEST_GROUP` is the Google Group of its closed test's testers: with it, the site
  invites Android phones to the test at `/android`; without it, the Android buttons lead to
  Google Play and `/android` shows Google Play's link. `ANDROID_FDROID_REPO` and
  `ANDROID_RELEASES_URL` add an F-Droid repository to copy and a releases page to `/android`.
- `MICROSOFT_STORE_ID` is the web app's 12-character product id in the Microsoft Store
  ([docs/microsoft-store](microsoft-store/README.md)). With it, Windows gets the Store's page in
  place of the browser's install prompt (the landing's "Windows app" and Settings' "Install Peek
  on this computer"), and the landing's apps and its foot list the Windows app on every device.
- `SOURCE_URL` (default the repository the code comes from) is where the pages, the emails
  and the Sentry alerts' runbook link the code.
- `AUTHOR_LINKS=on` names Peek's author on the landing, on X, and the other sites they make.
- `PARCEL_FEEDBACK=on` asks on a parcel's page, on the web and in the apps, whether it got the
  parcel right, and keeps the answers. Off, nothing asks and the answer routes are not found.
- `ACCOUNT_REMINDERS=on` keeps a guest's invitation to an account for five visits before it
  can be closed and brings it back a month after, on the web and in the apps. Off, it can be
  closed at once and stays closed.
- Peek AI needs a model in `peek_ai_models`, which Peek trains in private on its own data and
  doesn't publish. Without one, the web and the apps show no Peek AI switch; a model the site
  stores itself brings them back within the hour.
- `LEGAL_PAGES=on` serves the privacy notice, the terms of use, the help page and the
  accessibility page (`public/*.html`). They name Peek's operator, so only Peek's own site
  turns them on. Off, their addresses are the 404 page, the sitemap leaves them out, no page
  or email links them, and the service worker keeps no copy of the privacy notice.
- `PRIVACY_URL` is a privacy notice of the site's own, linked from sign-in, Settings, the
  landing's foot and the emails. Without it they link `/privacy.html` where `LEGAL_PAGES` is
  on, and no notice elsewhere.

## Guides and carrier pages

Off unless `GUIDE_PAGES=on`. Their texts, under `content/`, are Peek's own and not licensed with
the code ([TRADEMARKS.md](../TRADEMARKS.md)), so only Peek's own site turns them on. Off, every
address under `/guides` and `/carriers`, in every language, is the site's 404 page; the
sitemap, and so IndexNow, leaves them out; no page links them; the Amazon message names no
guide; and `/api/carriers` answers `"guidePages": false` without `carrierPages`, so the apps link none either. On, they
are canonical on `CANONICAL_ORIGIN`.

## Moving to another host

One container can answer on several hosts. To move the site, serve the new host next to
the old one, then set:

```dotenv
CANONICAL_ORIGIN=https://peek.example.com
LEGACY_HOSTS=delivery.example.com
```

`LEGACY_HOSTS` is a comma-separated list of hostnames. Unset, nothing is redirected. A
malformed value stops the server at startup.

- A page opened on a legacy host answers `308` to the same path and query on the canonical
  origin, so shared parcel links and invitations keep working.
- Everything a client fetches on its own stays where it is: `/api`, `/health`, assets, the
  service workers, the manifests, `/.well-known`, `/auth-emails` and `/og.png`. Installed
  iPhone apps and open sessions keep calling the old host with their token, which a
  redirect to another host would drop.
- `/robots.txt`, `/llms.txt` and `/sitemap.xml` answer on every host too, and name the canonical origin:
  a crawler of the old host is let in, follows the redirects, and finds the new addresses.
- A browser that already has the old host's service worker gets the app from it, without
  asking the server. A tab then continues at the same address on the canonical origin. An
  installed web app stays on the old host and keeps working there, with its session and
  its notifications.
- Sessions belong to an origin: people sign in again on the new one, and turn notifications
  on again there.

Keep both hosts in the Auth redirect allow list ([AUTHENTICATION.md](AUTHENTICATION.md))
and in the iPhone app's link hosts ([iPhone app](../ios/README.md)) for as long as the old
host answers. Point `UMAMI_APP_ORIGIN` and the smoke test at the new host.

## Shutdown and crash recovery

On SIGTERM/SIGINT the process turns unready at once and stops taking new work. Checks
in progress get 10 s to end; a scheduled run starts no other parcel. A job that
finishes in time is done. Otherwise the check is aborted and logged and recorded as
`interrupted`, and its job goes back to the queue without using up a retry; the
replacement checks what is still due. It queues its first scheduled run after 8 s, unless
one already ended in the current window, which opens at every even minute, or one was handed
over, which keeps its Sentry check-in. Either waits in the queue behind readers' checks (a link
opened, a parcel added or refreshed), which the replacement takes first: after a deploy amid
slow checks, the scheduled run starts minutes later. Next.js then drains HTTP requests. Time limits: 4 s
for an aborted check to stop, 18 s for the whole handoff, 500 ms for Sentry, 25 s
overall, inside the platform's 30 s grace period.

If a process is killed or the host dies, its job's **90 s lease** (renewed every 15 s)
expires and another worker picks it up. A job gets three crash attempts; orderly deploys
don't count. A job's writes are fenced by its lease and the database clock, so
overlapping containers never run the same job twice. Two jobs can still check one parcel
at once, such as the old container's scheduled run and the new one's check of the parcel:
the parcel's sync revision fences those, and the check that read the parcel last writes it
([ARCHITECTURE.md](ARCHITECTURE.md)).

Push notifications go out from one container at a time. A dispatch holds a **60 s lease**
(renewed every 15 s, and stopped after 30 s without a confirmed renewal); a container
that cannot take it skips that dispatch, and the scans wait for its next one. At shutdown
a send in progress is recorded before the dispatch stops, then the lease is given up; a
crashed holder's runs out.

Open browsers keep their build. Assets are content-hashed and precached. The app switches
to a new build by itself, in the background or after a few idle seconds, and never while
something is open or being typed. It comes back to the same tab, parcel and scroll
position.

While the new container takes over, the two builds answer in turn for some seconds. Each
serves the other's scripts from the volume they share (section 3), and the old build's stay
there afterwards. Where a script is missing all the same, on a server without that volume
or in a tab open longer than the volume keeps its build, the worker and the page cope. The
worker precaches every script and stylesheet, whatever its size, and keeps a page only when
it names no other file (`app/sw.ts`): a new worker handed another build's page fails to
install, and the browser tries again at its next check. A page that asks for a script its
server does not have reloads by itself, at most once a minute: for the code of a screen fetched as it
opens (`src/lib/laterCode.ts`), for a language file, and for a script the page itself
names, which React would otherwise answer with the error screen
(`src/components/ErrorScreen.tsx`). Where it may not reload again, the error screen's
button reloads the page. Umami counts these reloads and screens (`code-reload`,
`code-error-shown`, [ANALYTICS.md](ANALYTICS.md)).

`npm run test:deployment` (run in CI after the build) stops the built server during a job
that never ends, checks the handoff, restarts and finishes the job.

## Edge guard

When the server can't answer (a host reboot takes the Cloudflare Tunnel with it, or the
proxy has no app behind it), a Worker in front of `peektracker.com` and `auth.peektracker.com`
answers in its place: [`ops/cloudflare/edge/`](../ops/cloudflare/edge/worker.js). It stands
in front of the site only while its routes are on. The server's maintenance switch adds
them just before a planned host reboot and removes them after, and an outside watcher adds
them once the server stops answering and removes them once it answers again. The rest of
the time requests go straight to the server, so the Worker counts none of them. While the
routes are on, `peektracker.com/_next/*` has a route without the Worker, so static files
don't count either. A Supabase-only maintenance needs no Worker: the app is up and shows
its own maintenance strip.

- **Pages**: a carrier's page or a guide is served from the copy the Worker saved the last
  time someone read it without a session while its routes were on (the Cache API, so per
  Cloudflare data centre), under a note that it is a saved copy. Any other page gets the
  maintenance page (`maintenance.html`, one file in every language, 503 with `Retry-After`),
  which reloads by itself once the site answers.
- **API and auth**: a JSON 503 with `Retry-After` and a `maintenance` object, never a 4xx,
  so no client signs out or drops what it keeps. The app's own JSON errors pass through.
- **`/health`** passes through as it is, so outside checks still see the server down, and
  carries `X-Edge-Guard: on`, so the watcher knows the guard is on.
- **`/maintenance.json`** keeps a route of its own for good and is answered by the Worker
  alone: `{"planned", "mode", "since", "backAround"}`. Planned maintenance is a JSON value in
  the account's `MAINTENANCE` KV namespace, under `all` (the host) or `peek` (Peek's
  database); `"mode": "hard"` turns requests away before the server goes down, `/health`
  aside. The switch and its steps are in the server's runbook.

Before a planned host reboot, once the switch has put the guard in front and before the
server goes down, `node scripts/warm-edge-guard.mjs https://peektracker.com`
([warm-edge-guard.mjs](../scripts/warm-edge-guard.mjs)) asks for every carrier's page and
guide in the sitemap through it, four at a time, so it has a copy of each. Each page is one
Worker request (`--dry-run` lists them), and only the data centre the requests go through
keeps the copies. It asks for nothing unless `/health` comes back marked `X-Edge-Guard: on`,
and stops once the guard answers in the server's place.

Deploy by hand with `npx wrangler@4 deploy --config ops/cloudflare/edge/wrangler.jsonc`, not during a maintenance: a deploy keeps
only the routes in that file, so it would take the guard away. `node --test
ops/cloudflare/edge/worker.test.mjs` tests it.

## Operating

### Browser verification

Create a Cloudflare Turnstile **Managed** widget for the public hostnames, with
pre-clearance off. Set `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` and
`TURNSTILE_HOSTNAMES` (comma-separated) at runtime. All three are required
together; leave them unset to disable verification. Test keys are refused in
production. Keep the secret out of build arguments and browser configuration.

The lookup form starts verification when used, sends its first lookup or
detection once it is done, and shows a checkbox only when needed. Once the widget has failed
or timed out on a page, the next check is shown from the start, with Cloudflare's box where it
asks for one, and a phone or a tablet is offered the app beside the notice; a token that comes
after a check gave up still gives the tab its proof. A successful check grants a 15-minute proof, kept in the tab's session
storage; existing lookup budgets still apply. The proof works on the network it
was issued on and on two more, so a device moving between IPv4 and IPv6 or
Wi-Fi and mobile data keeps it; each process remembers those moves in memory.
It is signed with `TURNSTILE_SECRET_KEY`, so it outlives a restart and works on
every container that shares the key. Only parcel creation and detection that
contacts a carrier need verification. Saved parcels and shared links remain
readable during a verification outage. Keep the origin behind the trusted proxy
and avoid Cloudflare challenge pages on JSON APIs and native app traffic.
No user-agent is exempt: the iPhone and Mac apps verify with App Attest, the
Android app with key attestation, or either with the hosted Turnstile check,
like every other anonymous caller.

Native builds signed with a free Personal Team use the hosted Turnstile check
and keep its proof in memory. Apple App Attest needs paid Developer membership.
For paid builds, enable App Attest on the app identifier and set
`APP_ATTEST_APP_ID` to the App ID prefix and bundle identifier separated by a
period. Leave it unset for the free fallback. Production accepts production
attestations only. A separate development server can set
`APP_ATTEST_ALLOW_DEVELOPMENT=true`; production refuses that setting. The
verification settings say which (`appAttestDevelopment`): debug builds attest
only where development attestations count, and use Turnstile elsewhere. Test
runs never attest.

App Attest registers the installation's public key, then signs each anonymous
lookup or provider detection with a fresh challenge and the exact request body.
The server rejects replayed challenges and counters. Set `NATIVE_LOOKUPS_PER_DAY`
and `NATIVE_DETECTIONS_PER_DAY` for installation budgets; `0` disables that work.
Network and global budgets still apply. Apple outages and unsupported devices
use Turnstile. Signed-in requests use account budgets. After a failure an
installation asks again 10 minutes later, or once a 429's `Retry-After` has
passed if that is longer, and after three refused registrations in a row it
stops asking until the system or the app changes; both outlast a relaunch.

`PUBLIC_LOOKUPS_BY_INSTALL=on` gives each installation that proves itself (App
Attest, or an Android key in `enforce` mode) its own allowance, which other
visitors on its address or network no longer use up: its proven lookups and
detections count on its installation budget, then on its address's and IPv6
/48's app counters, `PUBLIC_APP_LOOKUPS_PER_DAY` (150),
`PUBLIC_APP_LOOKUPS_NETWORK_PER_DAY` (300) and `PUBLIC_APP_DETECTIONS_PER_DAY`
(600) a UTC day, and on the global ones. The app counters bound a phone that
makes key after key. Off, the default, they count on the client and network
budgets they share with everyone else. Turn it on when Sentry reports
`allowance_state:app_refused` or `network_half` and the use is ordinary
([OBSERVABILITY.md](OBSERVABILITY.md)), or to lower the shared budgets under
attack without holding back the apps.

Android attestation runs in the mode `ANDROID_ATTESTATION_MODE` sets, wherever
`TURNSTILE_SECRET_KEY` is set. `log`, the default, registers keys and counts
their verdicts while every lookup keeps the Turnstile check; `enforce` lets a
registered key's signed lookups skip it; `off` registers none. Turning
enforcement on is a decision to take with the numbers `log` gathers
([OBSERVABILITY.md](OBSERVABILITY.md)).

Key attestation needs no Google service, so both Android builds use it. The app
makes a key in the phone's secure hardware with the SHA-256 of a challenge as
its attestation challenge, and registers the key's certificate chain. The
server accepts a chain signed up to one of Google's hardware roots, its
intermediates in their validity period (a chain keyed in the factory stays
trusted after it expires, as Google says), none of it on Google's revocation
list (read hourly; past a day without a copy, registration waits for one), for
a key generated in the TEE or StrongBox, made for the app's package and one of
its signing certificates, on a phone whose boot did not fail
([androidKeyAttestation.ts](../src/server/androidKeyAttestation.ts)). A locked
bootloader with a verified system, or a self-signed one whose boot key it knows
(GrapheneOS, CalyxOS), makes the key `strong`; an unlocked bootloader or an
unverified or unknown system makes it `basic`, since that system could write
the package and signer itself. Emulators, software keys and older hardware
are refused and use Turnstile.

The Play build also sends a Play Integrity token whose request hash names the
key and the challenge, where `PLAY_INTEGRITY_CLOUD_PROJECT_NUMBER` is set
([playIntegrity.ts](../src/server/playIntegrity.ts)). The server has Google
decode it as a service account of that project with the Play Integrity API
enabled, `PLAY_INTEGRITY_CLIENT_EMAIL` and `PLAY_INTEGRITY_PRIVATE_KEY` (or
FCM's when neither is set); the project must be linked to the app in Play
Console. The app Google Play distributes on a device that meets device or
strong integrity is `strong`, with basic integrity alone `basic`. The better of
the two verdicts registers the key, so a key the hardware can't vouch for can
still register on Play Integrity's word, and Google being down leaves the
hardware's. Without the number the app sends no token.

The app
([KeystoreAttestation.kt](../android/app/src/main/kotlin/com/plhery/peekdeliverytracker/platform/KeystoreAttestation.kt))
registers its key at launch whenever the server's configuration has
`androidAttestation`, and signs only once `androidAttestAppId` says the server
enforces. It makes the key in StrongBox where the phone has one. Without a Play
Integrity token, it stops asking on a system whose attestation no server takes
(software keys, a failed boot, no key description) until the system changes, and
after three refused registrations in a row until the system or the app changes.
A failed registration leaves the Turnstile check as it was.

When enforced, each anonymous lookup is signed with the key, under the same
challenges and network and global budgets as App Attest: a `strong` key has
`NATIVE_LOOKUPS_PER_DAY` and `NATIVE_DETECTIONS_PER_DAY`, a `basic` one
`ANDROID_BASIC_LOOKUPS_PER_DAY` (5) and `ANDROID_BASIC_DETECTIONS_PER_DAY`
(20); `0` leaves it the Turnstile check. An Android key never refuses what
Turnstile lets through: in `log` mode, past its allowance, or with a refused
signature, the request's browser proof decides, and a refusal says why in
`X-Native-Assertion` (`mode`, `limited` with `Retry-After`, `refused`).
`ANDROID_ATTESTATION_SIGNERS` adds signing certificates' SHA-256 digests,
separated by commas, such as a debug key on a development server or the F-Droid
catalog's key once it signs the app.

Signed-in parcel additions, detections that contact a carrier and refreshes can
carry the same signature. `NATIVE_ATTEST_ACCOUNT_MODE` sets what the server does with them. `log`, the
default, checks a signature that is sent and counts the result; it never refuses
and spends no installation budget. `enforce` refuses a request from the iPhone
app's user-agent without a valid signature, as an anonymous lookup is refused, once
`APP_ATTEST_APP_ID` is set; Android requests are checked but never refused. Browsers are never refused, and the user-agent can be
forged, so account budgets remain the limit. `off` checks nothing. Builds that do
not sign take the refusal for an ended session and sign the user out, so enforce
only once they are gone ([OBSERVABILITY.md](OBSERVABILITY.md)).

Accounts have separate persistent daily budgets for parcel additions and
carrier detections: `ACCOUNT_LOOKUPS_PER_DAY` (default 30) and
`ACCOUNT_DETECTIONS_PER_DAY` (default 60). Accounts cost nothing to make, so every
account also shares an hourly budget for each: `ACCOUNT_LOOKUPS_PER_HOUR` (default 100)
and `ACCOUNT_DETECTIONS_PER_HOUR` (default 200). Once it is used up, every account is
refused until the next hour (UTC). `0` disables that work. Cached and local carrier
detection does not spend the detection budgets. A refusal of an account's daily budget carries
`scope: "daily"`, so the apps say it lasts until tomorrow.

See [OBSERVABILITY.md](OBSERVABILITY.md) for verification monitoring.

### Service operation

- **Sentry**: set `SENTRY_DSN`, `SENTRY_ENVIRONMENT=production`, an immutable release, and
  keep tracing at 0 unless you mean it. Pages then report their errors to the same project,
  through the server. See [OBSERVABILITY.md](OBSERVABILITY.md) for alerts, logs and audit
  queries.
- **Logs** are one-line JSON. Alert on `sync_job_failed` and `sync_job_finish_failed`, and
  on `sync_claim_failed` once it repeats for two minutes (its `failing_for_ms`). They
  contain tracking numbers, so restrict access.
- **API limits** per account: 12 sync requests per 5 min, 240 reads per minute, 60 other
  writes per minute. Before a token is checked, a client network (an IPv4 address or an
  IPv6 /64) may send 900 requests a minute and each token 300; a token that is not a JWT
  naming an account is refused without asking Auth. Sign-in codes go straight to Auth, and
  the gateway in front of it limits them per client network
  ([AUTHENTICATION.md](AUTHENTICATION.md)).
- **Limits without an account**, per client address: 6 lookups and 20 carrier detections
  per minute, 120 link reads per minute, and the daily allowances above. The limits per
  minute are kept in memory and start again with each deploy; the daily ones are in the
  database. A write is refused when a browser says a page of another site sent it.
- **Quotas** (enforced in the database): 50 active and 500 total parcels per account, each
  order kept without a number counting as an active parcel.
  Scheduled sync runs every 2 minutes around the clock and processes at most five due parcels per account
  per run, and twenty followed without an account. Treat changes to these limits as security-sensitive.
- **Queue**: `public.sync_jobs`, deduplicated. Finished jobs are kept for 30 days. Two more
  workers take readers' checks (a first check, a link opened, a refresh), one each, beside the scheduled
  run; while they run a job, its `locked_by` ends in `:readers`, and its `sync_job_completed`
  line says `lane: readers`. `SYNC_READER_LANE=off` switches it off from
  the next start: those checks then wait for the run, as before ([ROUTING.md](ROUTING.md)).
- **App notices**: a notice at the top of the parcel list in the iPhone, Mac and Android apps,
  such as "iPhone and iPad, build 7272 only: an update is on its way". Nothing shows unless
  one is set, on the maintainer's go each time. Write `notice.json` (its fields are in
  [`scripts/app-notice.mjs`](../scripts/app-notice.mjs)), run `node scripts/app-notice.mjs
  preview notice.json`, read every language and who it shows to, then pipe `set notice.json
  <code>` to production's psql: the code is the preview's, and changes with anything in the
  notice. `end <id>` ends one, `list` lists the recent ones. Each server reads them once a
  minute. The wording is one or two short sentences, in each of the apps' ten languages;
  English shows where one is missing. A notice is never changed: end it and set another,
  which readers who hid the first see again. One shows for 48 hours unless its `hours` says
  otherwise, 30 days at most. Only apps that send `X-Peek-App` get one, in the parcel list
  and in a link's parcel (`contracts/openapi.json`).
- **Backups**: back up Postgres independently and regularly test restoring Auth, parcels,
  events and push tables together.
- **Secrets**: rotate anything exposed. New VAPID keys invalidate all browser subscriptions.
  Revoke an exposed APNs key in the Apple Developer portal, or an FCM service account key in
  Google Cloud, before replacing it. A new
  service-role key invalidates the unsubscribe links of delivery emails already sent.

## Migrating from a pre-account deployment

Early private deployments stored parcels without an owner (`user_id IS NULL`). Those rows
are invisible to everyone until claimed. New deployments can skip this section. Parcels
looked up without an account have no owner either; they are marked `one_off` and stay as
they are.

Keep any edge authentication (Cloudflare Access) in place until this is done. Sign in once
as the intended owner, then, with the service role:

```sql
-- Preflight: owner id, ownerless counts, duplicate numbers
select id, email, created_at from auth.users order by created_at;
select count(*) from public.packages where user_id is null and not one_off;
select tracking_number, count(*) from public.packages
where (user_id is null and not one_off) or user_id = 'OWNER_UUID'::uuid
group by tracking_number having count(*) > 1;

-- Resolve duplicates, then claim (one way)
begin;
update public.packages set user_id = 'OWNER_UUID'::uuid where user_id is null and not one_off;
delete from public.push_subscriptions where user_id is null;  -- users opt in again
alter table public.packages validate constraint packages_owner_required_check;
alter table public.push_subscriptions validate constraint push_subscriptions_owner_required_check;
alter table public.push_subscriptions alter column user_id set not null;
commit;
```

Then check isolation with a second disposable account and try the main flows (add,
refresh, archive, push opt-in, export, sign-out, delete). Only after that, remove the edge
authentication. If something goes wrong, turn edge authentication back on. Never set
`user_id` back to null.

`packages.user_id` stays nullable: a parcel looked up without an account has no owner. The
validated constraint is what rejects any other ownerless row.
