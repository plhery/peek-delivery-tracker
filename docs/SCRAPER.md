# Scraper package

The app uses an exact release of [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper)
as an in-process npm dependency. The scraper owns carrier data, detection, adapters,
provider ordering, input validation, status classification, handoff suggestions and places.
The app owns accounts, polling, routing state, leases, persistence, notifications and clients.
See [architecture](ARCHITECTURE.md), [routing](ROUTING.md) and [observability](OBSERVABILITY.md).

## Public imports

- `universal-parcel-scraper`: browser-safe catalog, detection and result helpers.
- `universal-parcel-scraper/app`: browser-safe helpers shaped for this app, such as its
  parcel view, the clocks its sync uses, carrier scan-identity policies and what a carrier's
  status map says about observed wording. The scraper changes them with the app, outside
  its semver contract.
- `universal-parcel-scraper/pages`: each carrier's search and help pages. The browser's
  catalog leaves them out, so the browser reads them only through `carrierPages`.
- `universal-parcel-scraper/node`: registry, tracking, transport and telemetry interfaces.
- `universal-parcel-scraper/places`: server-side place resolution.
- `universal-parcel-scraper/data/*`: published data used by generators.

ESLint refuses any other path into the package.

The app supplies its browser service and telemetry recorder through `AdapterEnvironment`
([`adapterRegistry.ts`](../src/server/adapterRegistry.ts)). `CarrierTrackingAdapter`
delegates to `trackCarrier`; the app's router chooses providers and saves their outcomes.
Commercial universal providers are explicitly enabled by the app.

DPD Germany and DPD Switzerland read through a session that takes tens of seconds to open.
A production server with `CANONICAL_ORIGIN` calls `warmDpdSession` with the same
environment at start ([`instrumentation-node.ts`](../instrumentation-node.ts)), so the
scraper keeps a session open in the background instead of the first DPD lookup after a
deploy waiting for it. The scraper keeps the session for each fetcher, so the process makes
its proxy fetcher once ([`adapterRegistry.ts`](../src/server/adapterRegistry.ts)) and
every lookup reads DPD through that session. The production servers CI starts have no
canonical origin, so they send DPD nothing.

The server also gives it a store in `dpd_app_sessions`
([`dpdSessions.ts`](../src/server/dpdSessions.ts)), service-role only. A deploy takes up
the newest saved session, whatever its age: the scraper keeps a session until DPD
refuses it. It checks the current session once an hour, so that a refusal opens the next
one before a lookup meets it, and each session it stopped using until DPD refuses it twice
in a row, which tells how long DPD really accepts a session
([how to read it](OBSERVABILITY.md#dpd-app-sessions)). A token is an anonymous session of
DPD's public app and names no account, parcel or person. Without the table, or when the
database fails, the scraper opens a session as it did before.

The adapters' pauses and pacing outlive a deploy the same way: the server hands
`keepAdapterHolds` a store in `scraper_holds` ([`adapterHolds.ts`](../src/server/adapterHolds.ts)),
service-role only. The scraper saves each hold as it starts (a direct step's rest after a
check only a browser passes, as MailAmericas' browser check imposes; USPS's outage pause;
Correios's read window; iMile's day without asking Cainiao about a number; Veho's rest of a
browser it refused an attestation; DHL Express's pause of an API key the API refused or rate-limited,
kept under a hash of the key) and takes up those still running at start; each start
deletes the ones that ended. An iMile hold's key is a tracking number, so the table stays out
of logs. Without it, the holds live in the process as before.

The scraper calls a carrier's postcode input `postcode`. The app's API, database and
clients call it `dpdPostcode`, so the app renames it wherever the scraper hands it over:
the requirements and checked inputs ([`lib/carriers.ts`](../src/lib/carriers.ts),
[`server/carriers.ts`](../src/server/carriers.ts)), the input a recognised carrier still
needs ([`trackingRouting.ts`](../src/server/trackingRouting.ts)) and the contract generator.

A national carrier's postcode requirement states its own example. One that takes any
country's postcode leaves it out, and the forms show the reader's country
([`postcodeExample.ts`](../src/lib/postcodeExample.ts), `CarrierCatalog.postcodeExample`
on iPhone): the device's time zone, then its language region on the web or its region
setting on iPhone, the carrier's own country otherwise. The examples live in
[`shared/postcode-examples.json`](../shared/postcode-examples.json).

A delivery postcode can be from another country than the carrier's own, such as a PostNL
parcel delivered in Belgium. Most carriers read the postcode alone, whatever its country.
Where the requirement says `readsCountry`, the lookup reads the country too, and a field
that can take more than one country names it beside the postcode: any country when the
validator is `internationalPostcode`, the carrier's catalog countries otherwise. It starts on the
country stored with the parcel's postcode, then the parcel's destination, the reader's
country and the carrier's own. A postcode given for an earlier parcel brings the country it
was given from ([`postcodeMemory.ts`](../src/lib/postcodeMemory.ts)): such a field takes
only one whose country it knows, and starts on that country when it fills it or the reader
uses it. An account's delivery postcode saved in Settings, with its country, comes first, for a
carrier that serves that country or whose field takes any country's (`namedPostcodeGoesTo`;
the server gives it the same way). A browser or phone keeps the carrier's home with a postcode given to a carrier
whose lookup reads the country; one it kept without any, from before, has no known
country. An account parcel's postcode stored without a country is from its carrier's home
where that carrier's lookup reads the country. Otherwise one kept without a country is
from its carrier's home where that carrier reads the postcode alone and none of its
requirements says `internationalPostcode`; one given to a field that took any country's
postcode and read it alone has no known country (`givenPostcodeCountry`). For another country than the
carrier's first, the field takes any country's shape and shows that country's example
([`postcodeCountry.ts`](../src/lib/postcodeCountry.ts), `CarrierCatalog.postcodeRequirement`
on iPhone). Only such a country is sent: `dpdPostcodeCountry` in the API
(`postcodeCountry` for a link's postcode), kept with the postcode it came with in
`carrier_data.postcode_country`, and given to the scraper as the lookup input's
`postcodeCountry` wherever that postcode goes
([`server/postcodeCountry.ts`](../src/server/postcodeCountry.ts)). A changed postcode
goes without it, as does a postcode for a carrier that reads it alone.

The scraper validates its own catalog. The app contract generator projects the catalog
onto the client API, excluding what only retrieval uses: refresh pacing, clocks, whether a
lookup can open a browser and the page the scraper's canary probes. The scraper's stage vocabulary must agree with the
contract. Brand palettes, decals and truck geometry live in `src/brand`;
`scripts/generate-brand.mjs` feeds both web and native resources.

## Tests

Parser, detection and live-provider tests belong to the scraper. App tests replay synthetic
`CarrierResult` fixtures to exercise routing, event identities and persistence, and use
the public registry to check dispatch and the host recorder.
Fallback input and persistence scenarios supply provider plans explicitly so they can
exercise each provider independently of coverage ordering.

To try a scraper change on the app before its release, install the scraper's packed tarball
with `npm install --no-save <tarball>` and run the app's tests. Outside CI,
[the pin check](../src/server/scraperDependency.test.ts) then skips and names both
versions; CI installs the pin with `npm ci` and keeps it strict.

## Updating the dependency

`.github/workflows/adopt-scraper.yml` moves the app to a scraper release. Once in each
2-hour slot, starting 7 past every even hour from 06:07 to 22:07 UTC, it takes the newer of
npm's `latest` and `next`, so one deploy carries every release published since the slot
before. The last slot lasts until 06:07. A systemd timer on the netcup production server
starts the workflow at each of the 9 slots (`workflow_dispatch`), and in the night's slot at
00:37, 02:37 and 04:37 as a backup (its `backup` input), which adopts only as a scheduled run
would. GitHub starts scheduled
runs hours late or drops them, so its schedule, every half hour, and a CI run that ends on
main only back the timer up. The first run in a slot that pushes a release is its slot's
adoption; later runs look at the workflow's runs, find that one and stop at once, their summary
naming the release it took and the next slot. A run that
finds nothing newer leaves the slot to the next run, so a release published in the meantime
does not wait for the next slot. Each run records the release it tries as an artifact
(`release-<version>`): when that release fails, such as the app's tests with it, the slot's
later runs that would take it stop at once too, saying when it is tried again, and a newer
release still adopts. In the
night's slot, which lasts eight hours, the first run from two hours after the failure tries
it again, so a fix that lands at night does not wait for 06:07. The timer
sets the workflow's `slot` input. A run without it, by hand, always adopts but never counts
as its slot's adoption, so a release published after it still adopts in the same slot. An
urgent release is adopted by hand:

```bash
gh workflow run adopt-scraper.yml                    # the newer of npm's latest and next
gh workflow run adopt-scraper.yml -f version=1.2.3   # one exact release
```

It never downgrades. npm lists a release before it serves its tarball, so the run waits up
to half an hour until the tarball answers, and tries the install again for a few minutes
while it still answers 404. Before installing it, it checks npm's build provenance: a
release not built by the scraper's `release.yml` on its `main` branch, such as one published
by hand with a stolen npm token, stops the adoption. It then pins the release, checks the database gate and optional
peers, regenerates the contract, the iPhone resources, the carrier pages' links (which carry
each carrier's brand colour), the landing's own few carriers and those a parcel's page starts with (`npm run guides`), and runs the app's typecheck and unit
tests and the Android core's tests with them: the Android core builds with the same catalog,
and a carrier it cannot read would leave the Android app. A second job, which runs nothing
of the release, pushes the result to `main` as one commit. CI validates that final commit
before deployment ([deployment](DEPLOYMENT.md)); adoption leaves the browser journeys, the
production build and the iPhone app to it. A commit that reached `main` in the meantime is
kept when it leaves the adoption's files alone. One that changed them, such as a carrier page
that regenerates `src/generated/carriers.ts`, is never merged. Once the tests pass, the run
regenerates the adoption's files on `main` as it is then, with the release it installed, so
only a commit in the minute before the push collides, or one that changes `package.json` or
the lockfile, which needs another install. The run then starts a new one on `main` as it is
now, for the release it was asked for or, when none was named, the newest, which counts as its
slot's adoption as this one would have, and ends without pushing or failing. The fourth such
run in a row fails, and its summary gives the command that starts it again. When `main` already pins the release or a newer one,
such as after a second run for the same release, the run ends without pushing or failing.

When the app fails its typecheck or unit tests, or the Android core its tests, with a
release, nothing is pushed and `main` keeps deploying the release it has; every later
release fails the same way until the app is fixed. When the release changed an answer on
purpose, such as the carrier a number is detected as, either make the app's tests accept
both answers on `main` and start the adoption again, or adopt the release by hand: one
commit with `npm install --save-exact universal-parcel-scraper@<version>`,
`npm run contract:generate`, `npm run ios:resources`, `npm run guides` and the fixes, with Android's for a
catalog field it does not read yet (`./gradlew :core:test` in `android/`).

`playwright-core`, `sharp` and `onnxruntime-web` are the scraper's optional peers. npm does
not check them here, so [a test](../src/server/scraperDependency.test.ts) does. When a
release asks for other versions than the app pins, the run fails and names them: move
those pins and the scraper in one commit by hand, with `npm run contract:generate`,
`npm run ios:resources`, `npm run guides` and the app's validation. A new `playwright-core` also moves
`@playwright/test` and the browser journeys' Playwright image in `.github/workflows/ci.yml`.

`SCRAPER_ADOPTION_TOKEN` is a fine-grained token with read and write access to this
repository's contents. It is required to push the commit and start CI. Without it, adoption
stops without pushing: the workflow's own token would suppress the validation workflows.

The scraper's release workflow also publishes versioned HTTP and TRAWL images. TRAWL is
optional and has its own AGPL licence and matching source archives. Browser-service
configuration is documented in the scraper repository.

### Database gate

The database keeps its own copy of parts of the catalog, and a migration is applied
before the server that needs it. So the workflow stops, before pushing anything, when a
release changes one of these:

- the carrier ids;
- the inputs a carrier asks for (postcode, tracking URL): for which carrier, required or
  optional, and their shape;
- a tracking number that is more than letters and digits;
- the number shape that marks a Quickpac parcel;
- the stages;
- the names of the universal providers;
- a new form the scraper keeps of a link, postcode or phone digits: `INPUT_FIXTURES` in
  `scripts/adopt-scraper.mjs` holds made-up inputs of each form the database checks, and a
  form a release no longer gives stops nothing.

A migration that makes one of these changes declares it, one line per change, in the form
the run's summary gives:

```sql
-- Database gate: carriers added example-post
-- Database gate: inputs added example-post: postcode, validator internationalPostcode, optional
```

A line may list several carrier ids, providers or stages, separated by commas, and one closed
with a full stop still counts, as does an input's line that ends in `optional.` or `required.`;
a pattern is read as written. A change passes once a migration that declares it is in production's ledger of applied
migrations, which the gate reads with the publishable key, as the deployment does. For one
change, the latest migration that names it decides. So a migration applied before the
release lets the scheduled run adopt it. A line can be added to a migration after it is
applied: it is a comment.

A new carrier's id goes before `'intl-post'` in `create_owned_package`, `change_owned_package_carrier` and the short list
of `packages_carrier_check`, as the latest `register_carrier` migration does. The carriers that list does not name are in
`private.is_known_carrier`: Postgres reads the whole text of a check at every write of its table, and a function's once a
connection.

The run's summary lists each change with the constraints and functions that enforce it and
the migration that made it. The first run a release stops fails, which notifies; later runs
stop at the same release and link to that first run, found by the gate step's name, which
carries the release. Once the release has waited 4 hours, the first run of each slot fails
again, and in the night's 8-hour slot the first run two hours after the last failure (the
schedule runs through the night for it), until the migration is in. Write the migration with the lines the summary gives and apply it
to production: the next run adopts the release. To adopt it at once, continue with the
release the run named:

```bash
gh workflow run adopt-scraper.yml -f version=1.2.3 -f database_ready=true
```

`database_ready` vouches for one release, so it is refused without a version.

Besides those fixtures, the gate compares catalog data. Rules written as scraper code, such
as a link form no fixture holds and the Mondial Relay barcode checksum, are outside it: a
carrier that gains a link form gets a fixture of it. So is the rule for a number with no digit:
the scraper's `validTrackingNumber` takes six to ten letters that a detection rule claims
and the database six or more, so a wider rule there needs a migration first. A changed
stage also needs the `Stage` enum in `contracts/openapi.json` edited by hand.

A checksum a detection rule names must also exist in `ios/PeekDeliveryTracker/CarrierCatalog.swift`
and in `android/core/src/main/kotlin/com/plhery/peekdeliverytracker/core/CarrierCatalogChecksums.kt`.
The iPhone and Android apps keep a rule whose checksum they do not know only as a low-confidence
candidate that is never preferred, so their replay of the scraper's detection answers fails after
the adoption. Add the checksum to both before the release that names it. The Swift file also
holds the iPhone's copy of how a number is normalized, of the numbers a carrier keeps with their hyphens
(`carrierTrackingNumber`, also in Android's `CarrierCatalog.kt` and the database's
`private.carrier_tracking_number`), of the shape a number may have, of the
order recognition asks carriers in and of the labels that introduce one in a message; change them
with the scraper's. Both apps' tests also replay the scraper's checksum vectors, so a Swift or Kotlin
checksum that answers differently from the scraper's fails, and they replay its answers for
hyphenated numbers, typing slips and DPD shipment ids under every carrier (`CarrierNumbers.json`), so a carrier that
keeps other hyphens than the scraper's, a slip repaired differently or a shipment id read differently fails. Both read the NextSLS forwarders from that file (`nextSls`), so they
follow the scraper's list at each adoption; the migration that registers a NextSLS forwarder adds it
to the database's list.

Both apps' readers also replay what the scraper's parser makes of the inputs its own tests hand it:
`npm run ios:resources` answers `shared/parse-inputs.json`, and the inputs the generator adds
because those tests lack them (broken escapes, the 200 links a paste reads, carrier names
followed by a country, numbers with long dashes or full-width digits), with the installed release into `ParseGolden.json`, and the apps must read each input the same way,
except those `shared/parse-gaps.json` lists by group. A release that reads an input
differently fails the adoption until both apps follow it or the input is listed there. `npm run
parse:golden -- <scraper worktree>` records the inputs again from that checkout's tests.

### Stored scans after a release

A check rewrites the scans its source returns, but not a closed parcel's, nor scans a source no
longer returns, and a wall clock dated again gets a new identity, so it is stored beside the old
row rather than over it. Once every app container runs an adopted release (a check on the release
before writes its reading back over a replayed row), a dry run replays production's stored scans through
the release, asking no provider ([storedReplay.ts](../src/server/storedReplay.ts)), each answer's
rows together, a carrier's own or one universal provider's, as the sync read them. A carrier's scan
that took over a universal provider's copy keeps the copy's identity, and replays with its carrier's
rows. A deduced zone's wall clocks are dated again, except on a clock of the carrier's, which an
adapter can state itself, unless the release moved the carrier's home clock it stands on, or where the new zone dates the scan over an hour after its row was stored
(a sync refuses that zone at its read), and a scan's stage is read again from its source's status map and the
wording rules, a notice stored as the sync stores it, marked one even where its stage stays. A wording Postal Ninja relays for the carrier it
names (`reporting_carrier`) is read with that carrier's map first, when the map reads relayed wordings
whole (PostNL's), as the adapter reads it. A scan whose stage changes takes what the release says of a return
on it (`return_state`) from its wording and code; one only its adapter's code tells apart takes it at the parcel's next check. A wording rule scoped to the carrier behind a universal
provider's copy, the one the row names or else the parcel's own, outranks the wording rules but no
map, as the provider's reading does. A scan its adapter gave the stage of the scan
before it, with no source of its own (Chronopost's RB), keeps it. The scan before is the one its source listed
before it (`tie_order`) among scans of one instant; where the stored rows cannot tell, such a scan or notice keeps
its stage. A universal provider's notice takes the stage of the parcel's newest scan before it, the carrier's
included, as the provider's copies of the carrier's scans are not stored. A registration dated over a minute after the
answer's first movement (a partner's label) is in transit, as the scraper reads each answer; one the sync
stored, or whose source answered, since Peek ran a release that reads it so keeps that answer's reading by
design, as the carrier may no longer list the movement before it and the next check would undo the change; one
stored in transit stays so where a map reads its wording as a label. A universal provider's row to the
minute that the release leaves out as a copy of its row to the second (`withoutMinuteCopies`: an
answer that listed one scan twice in a minute) is deleted, and the row to the second takes its
place when it has none, with the identity the sync gives it with that place. A row at a clock the
parcel's checks hold back as written ahead (`routing.written_ahead`), the carrier's own or a universal provider's
copy, is deleted too: it was stored before a release held it, or before the carrier was asked. An archived parcel
that ended keeps its rows.

```bash
node scripts/replay-stored-scans.mjs --query > export.sql   # run read-only on the database, one parcel a line
node scripts/replay-stored-scans.mjs --from <previous version> --sql replay.sql < export.txt
```

`--from` replays the rows with the release the app had before too and keeps the rows it reads as
they are stored or otherwise than this release: the ones this release changes. Copies to the
minute go whatever the earlier release reads: once a release leaves them out, no check stores them.
So do rows written ahead, which a parcel's checks find and not the replay: after a release that starts to hold a
carrier's rows, they go as its parcels are checked, with the replays that follow.
`--sql` needs it:
the replay reads each row alone, so a row a check wrote from the parcel's other rows, such as a
USPS return leg or a scan its adapter holds at pending where it moves nothing (AliExpress's import
clearance start filed before the flight leaves, which its map reads as customs), reads otherwise
than stored with every release, and only `--from` leaves it out.
`--from-app <commit>` reads with that release the app's code at a commit too: a change of Peek's
own reading, such as a gap note it now reads as a notice, then shows as a release's changes do,
with `--from` naming the release the app already serves.
The report names
rows by their ids' first eight characters and shows no number, place or wording. `replay.sql`
updates those rows, each guarded on its stored values, in one transaction left open to roll back
or commit; a row restaged must still hold the wording and raw data its stage was read from, so a sync that wrote
it again since stops the transaction. Before moving a parcel, it locks the parcel and its scans and checks them against the export (each
scan's id, stage and time): if a scan was added, removed, restaged or redated since, it stops, and a fresh
export and replay take its place. A row a fixed bug wrote is changed as any named-row fix is: a backup first, then a
rolled-back run before the commit. The transaction takes its own backup: before any change it
prints every row it changes and each parcel it moves (id and saved stage) as they stand, one
JSON line each and nothing else, so the output of the run that commits is kept as the backup.

An open parcel whose rows showed progress, none of them once the changes apply, steps back with
them: to the label when a row shows one, else to pending, guarded on its saved stage. Until then
the carrier's answers, read by the new release, show no progress, and each check keeps the saved
stage with a `stages_reread` signal ([ROUTING.md](ROUTING.md)). A delivered or returned parcel that is not
archived, whose every row that showed the delivery or return the changes read in another stage, takes the
stage the newest of those rows reads then: the sync keeps a delivery or return no row shows. When a row written
ahead showed it, the parcel takes the stage of its newest scan left. A parcel neither delivered
nor returned whose saved stage is its current scan's, as the apps read it, takes the stage its current scan reads
once the changes apply (a row they re-date at its new time), as the carrier's next answer would (a return an earlier release read as a problem), except an
acceptance while another row still shows the parcel moving: a parcel no longer checked would otherwise keep the old stage over its newest scan.
It keeps what the sync keeps with that stage: a return the newer scans only carry back stays on the schedule
(`return_held`), and a delivery only a universal provider's row shows is checked daily for a while
(`unconfirmed_delivery_until`). So the replay runs after each
adoption, and its rows and parcels are applied the same way: backup, rolled-back run, commit with
the counts checked.

`--json <file>` writes the report's counts as one JSON object, with the parcels it moves by short id and
`holds`, the reasons a person must look before it applies (`replayHolds` in
[storedReplay.ts](../src/server/storedReplay.ts)): a parcel stepped back, more than 5 parcels moved, a
parcel moved, or an open parcel's row restaged, to out for delivery, delivered, a failed attempt, ready for
pickup, returned or a problem, an open parcel's scan re-dated, or more than 250 rows changed. A replay
with no holds can be applied by a timer with no one looking. The replay reads each stored row again
but does not run the adapter's whole answer, so rows a new release leaves out without naming their clocks as
written ahead stay stored until a hand fix removes them. Nor does it read again a clock the adapter chose
itself, which is stored with its offset alone (CTT's, by site): a release that moves one shows no clock change.
A parcel still checked moves at its next check, where the scan takes over its row (`rezonedScans` in
[eventIdentity.ts](../src/server/eventIdentity.ts)) unless its new time is past when the row was stored, or it
moved more than three hours, off its wall clock, and no other scan moved by as much; a closed one keeps the old time until a hand fix moves it.
