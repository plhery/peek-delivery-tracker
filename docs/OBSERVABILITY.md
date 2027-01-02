# Observability

`lookup_verification` records the outcome and server verification duration,
without tokens, IP addresses or parcel inputs. A token not verified says why in
`reason`: Siteverify's first error code (`timeout-or-duplicate`, `invalid-input-response`…,
`other` for none it documents), a `hostname` or `action` that does not match, or, when
the service is unavailable, `unanswered`, its HTTP status (`status-500`) or `unreadable`. Compare rejections and service
failures with completed public lookups and the API's `403`/`429` rates when
tuning protection. Client lookup failures remain in the existing parcel-lookup
analytics event; `public_lookup` logs how each lookup ended on the server.
Configuration belongs in [DEPLOYMENT.md](DEPLOYMENT.md).
`lookup_proof` logs each refused proof with its `reason`: `missing` (none sent,
as an app's first try before it verifies; the web waits for its check), `malformed`,
`bad_signature` (another hostname, a changed `TURNSTILE_SECRET_KEY`, or
tampering), `expired` or `too_many_networks`. It logs `moved` when a proof first
works on another network. Each line has the request `kind`, the address family
the proof was issued on and used from (`issued_family`, `used_family`: `v4`,
`v6` or `none`) and its `age_s`; a move or `too_many_networks` adds the
`networks` the proof works on. It never has an address or the proof. A `reason` of
`second_try` is Muse's lookup made again from elsewhere, and `lookup_verification`'s outcome `automated` a
browser given no proof, whose `reason` is the rule ([DEPLOYMENT.md](DEPLOYMENT.md)). Both lines name the kind of browser
in fixed words: the `system` of its user-agent and the `hinted_system` of its client hints, which differ
when it pretends, and its `brand` (`chrome`, `edge`, `chromium` with no product named, `other`, `none`).
`native_verification` logs each App Attest or Android attestation check with
its `kind` (`attestation`, or the `lookup` or `detection` an assertion signed),
its `platform` (`apple` or `android`, the key's or, before a key is read, the
user-agent's; `unknown` for neither), its `outcome` (`verified`,
`rejected`, `limited` by the device's daily allowance, or `ignored`: an Android
key's signature while `ANDROID_ATTESTATION_MODE` only logs) and, for a rejection, a
`reason`: `malformed`, `unconfigured`, `challenge_expired`, `challenge_mismatch`
(issued for another network, hostname, key or purpose), `replayed` (a used
challenge, or a counter another request moved past), `unknown_key`, a failed step
of Apple's validation (`chain`, `certificate_time`, `nonce`, `key_id`, `app_id`,
`counter`, `aaguid`, `environment` for a development key, `signature`), the signed
launch `category` or `bundle_version`, a failed step of Android's (`chain`,
`root` for an emulator's or software attestation, `certificate_time`, `revoked`,
`revocation_unavailable`, `security_level`, `nonce`, `boot_state` for a failed
boot, `origin` for an imported key, `key`, `app_id`, `signer`), a failed step of
Play Integrity's (`unavailable` when Google did not answer, `request_package`,
`request_hash`, `token_time`, `app_recognition` for a build Google Play did not
distribute or a token used before, `device_integrity`), or `unknown`. An Android
key's line has its verdict, `strong` or `basic`, as its `reason` when it is
verified, limited or ignored, and the `mode`. Its registration's line also has
what each check gave: `key` (the key attestation's verdict or failure, with
`basic` saying why: `unlocked` bootloader or unverified `boot_state`), `play`
(the Play Integrity token's verdict or failure, `absent` or `unconfigured`),
`licensing` and `testing` from Google, and the `evidence` the key registered on. Signed-in parcel additions,
detections that contact a carrier and refreshes log `account_lookup`,
`account_detection` or `account_refresh` with the `mode` that answered (`log` or
`enforce`): `verified`, `invalid` with the same reasons (`unavailable` when the
database could not check), or `missing` for a request from the app's user-agent
that was not signed, `unsigned` when the app says it verifies but could not sign
and `legacy` from builds that never sign. Browsers sign nothing and are not
counted. `native_verification_total` counts the same. Neither has a key identifier, challenge, assertion, address or
parcel input. `lookup_proof_total` counts what let each anonymous lookup or
detection through, and who sent it, from its headers only. Verification, anonymous lookup and detection endpoints omit the incoming request
from error reports because their headers can carry verification credentials.

Each carrier refresh leaves a trace in three places:

1. **Logs**: one-line JSON describing the control flow, naming the parcel by its number, its
   id or its check.
2. **Postgres audit**: private rows with every step and the evidence behind each status
   decision.
3. **Sentry**: groups the failures someone has to fix: crashes, outages and failing
   adapters. An opaque `attempt_id` links each event back to Postgres.

What a check learnt that the catalog, detection or the adapters could act on is no error:
routing signals, sync anomalies, unmapped wording, support cases and health recoveries stay
in Postgres and Prometheus, for the hourly review in [Review signals](#review-signals).

Metrics (Sentry and Prometheus) cover latency and fallback use. Sentry alerts on each new
error; [Grafana alerts](#grafana-alerts) on what no single error shows.

Failed `tracking_scrape` steps and totals keep an upstream HTTP refusal's status,
content type, body-read outcome, recognized signals and a body-text excerpt when
the transport supplied one. The excerpt omits markup and access values and is limited
to 500 characters.
The transport's read limit still applies; a truncated or unreadable body remains
labelled as such. Logging makes no additional request.

**Privacy.** Logs and Sentry reports carry what a failure needs to be understood, personal
data included. A line about a parcel holds its `tracking_number`, the number's shape
(`number_pattern`, such as `MY + 10 digits + US`) to group by, its `package_id` and its
check's `attempt_id`; errors and upstream requests and replies keep their wording, postcodes
and the phone digits a parcel keeps for J&T included. Sentry reports also keep the failing
request's body, query and client address, and the signed-in account's id (see "What Sentry
reports keep" below). Access values never go: a key, token, password, session, cookie or
signature reads `[Filtered]` (`src/lib/credentials.ts`), and so do a house number (`houseNumber`, or
`streetno` in trans-o-flex's links and lookups) and the postcode beside it. Both survive parcel
deletion until retention expires. Restrict access and retention, and keep them out of anything public.

Parcel link ids and owner keys are the exception, because holding one is enough to read
or forget a parcel. Request logs name those routes without the id
(`/api/public/parcels/:link`, `/api/public/parcels/:link/alerts`), and error reports for
them and for `/api/packages/claim` leave the incoming request out. A reverse proxy in front
of the app still sees the address. The push endpoint and keys of a link's alert are never
logged, and a failed send to one is logged and counted but not reported as an error:
anyone holding a link can add an endpoint.

The delivery email is another: its lines name a parcel by its id and say how the email
ended, never the address, the subject or the parcel's name. A mail server's refusal quotes
the recipient, so only its kind and SMTP status are logged and reported. The token of an
unsubscribe link is the right to switch an account's email: `/api/email/unsubscribe` is
logged without its query, and its error reports leave the request out.

Opt-in browser route trials emit `browser_network_attempt_total` and
`browser_network_attempt_duration_seconds`, split by carrier, initial/retry, route and
outcome. The counter separates dated history from a successful empty result and records
partial-history flag and verified IP family; a residential proxy selection alone leaves family unknown. Compare
retry arms within the same window, including their denominators and failures. The existing
FedEx counters remain available. Proxy credentials and addresses never enter these series.
The counter also names the carrier's failure reason and, while an adapter compares a worker
whose Chrome has a window with one without (Royal Mail with
`ROYAL_MAIL_BROWSER_HEADED_WS_ENDPOINT`), the window of the worker the lookup drew; the
`tracking_scrape` line carries it as `browser_window`. The carrier dashboard's "Royal Mail
headed browser trial" row compares the edge's refusals by window.

## Postgres audit

All tables and views here are service-role only.

- `tracking_sync_attempts`: one row per check. It holds its `trigger`: `added` for a parcel
  added or a lookup, `refresh`, `opened` for a link read or the account's apps opened (the scheduled check an opening
  brought forward, [ROUTING.md](ROUTING.md)), `changed` for a carrier or input
  changed, `reminder` for a carrier asked again before the reminder of a last day to collect,
  `scheduled`, `release` for a scraper release's re-check, and `package` for a check
  someone asked for before checks named their reason. It also holds
  the configured and actual carrier, job and package, previous and selected stage, the expected day the parcel had when
  the check began (`previous_expected_delivery`) with the date it began on, on the clock that day is read on
  (`delivery_clock_date`), provider status, event counts, outcome,
  error class, anomaly codes and a bounded private `status_text`. A check that stored a
  scan for the first time, moved the parcel's stage or restaged a stored scan into news
  (see `scans_reannounced`) ends `updated`; one whose carrier answered with the progress
  already saved ends `unchanged`. `events_new` counts the scans
  a check stored for the first time: a stored scan rewritten in place, as when its location
  fills in, is not new. It is null for checks recorded before the column existed.
  `lookups` names each carrier or provider the check's lookups asked, with how the lookup
  ended (`success`, `not_found`, `error` and the like, a success kept over a later failure),
  so a `refused` or `waiting` check still shows whom it asked. One our own pacing refused
  before any request (`self_paced`) is `paced`, not `error`. A carrier that answers with an
  empty result, as FedEx's "could not locate the shipment", is `no_history`, not `success`, and so is an
  answer the check did not take (below). A lookup another copy of the
  number ran in the same run is not this check's. It is `{}` when the check asked nobody,
  and null for checks recorded before the column existed.
- `tracking_sync_steps`: `selected`, `fetch`, `normalize`, `persist_events`,
  `persist_package`, `complete`, each with status and duration. `selected` has
  `earlier_parcel_rows` when the check deleted the stored rows of a reused number's earlier
  parcel first ([ROUTING.md](ROUTING.md)), and `persist_package` when the carrier's answer showed the number given again. A `fetch` that no source answered has `early_recheck` when it brought the
  parcel's next check forward: a first missed check, or a new parcel's carrier refusing or failing its first ask,
  or a provider resting then
  ([ROUTING.md](ROUTING.md)). `persist_events` has
  `events_persisted`, the rows written, `events_new`, and `copies_absorbed`, the universal
  copies of the carrier's scans it deleted. `persist_package` has `selected_stage` and
  `saved_stage`, the stage the parcel keeps, and `stage_held` when the two differ:
  `answer_set_aside` when the check kept the saved summary (an older or unproven answer, or a
  delivery or return the answer does not dispute), `earlier_stage` when the answer reads as an
  earlier stage than the saved one or the stored scans show, `newer_scan` when a scan newer than
  the answer's summary shows another stage. When the check restaged stored
  scans into a delivery or pickup readiness to announce, it has `scans_reannounced`, the
  scans whose receipts it dropped, and `reannouncement_failed` when that failed (also
  reported to Sentry as `reopen_announcements`). A not-yet-announced number
  is a successful `fetch` with disposition `unannounced`, and the attempt ends as
  `waiting`. Real failures end as `error`. A check that failed on what only the owner can
  correct, a number its carrier does not issue, one for several parcels, a placeholder, or an
  input it lacks or refuses, such as the phone digits JD Logistics asks for, ends `refused`: the carrier answered, so its error counts
  (`error_percent`, `metrics.health`, `carrier_refresh_total`) leave it out. A check that asked
  no carrier and no provider, each still waiting out a failure or an input, ends `skipped`
  whatever the parcel shows, its `fetch` step `skipped` too, so it logs no error: no refresh
  count, health sample or check total reads it, and the 24-hour health counts it apart
  (`skipped`). A successful
  `fetch` names the source that served the parcel (`source_carrier`, `unknown` for a universal provider, which
  `tracking_provider` then names) and has `carrier_answered`
  when the carrier answered too, on local clocks, in part or with the label alone, and `expected_delivery_given`
  when the answer named the day the parcel is expected, so a source's dropped estimates can be counted. When another source served a
  parcel filed under a carrier, `direct_outcome` says how that carrier's own lookup went in the
  check: `ok`, the category of its failure (such as `transport`, `schema` or `not_found`), or
  `not_asked` when the check ran none, as while it waits out an earlier failure, reuses an
  answer of the run or has no adapter. A failed one has `direct_reason` too: the carrier's
  reason code, or else its error's wording, which tells
  apart repeated fallbacks of one kind (`CTT Express returned no tracking scans` from an
  unavailable endpoint). A `fetch` that reused answers another copy of
  its number got earlier in the same scheduled run counts them in `shared_answers`, as it
  does the failure of a carrier whose own browser already failed in the run. A `fetch` whose
  lookups ran a step has `lookup_trail`, the path they took: each carrier or provider asked, in
  order, with its steps and how each ended, such as `poste-italiane direct:challenge>browser:ok;
  17track api:ok` for a challenged lookup the browser answered, at most 24 steps. The step of an
  answer recorded as one without history (below) ends `no_history`, not `ok` (`summary_only` for a status alone). A carrier
  recognition asked whose lookup recorded no step of its own (DHL Express's recognition calls
  its mobile lookup directly) shows by its answer: `recognize:` and `known`, `unknown`,
  `failed` or `no_history`. It holds ids and outcome kinds, never a number.

Completed rows are kept for 90 days. A check cut off at shutdown ends `interrupted`, with
its `tracking_sync_completed` line; one whose worker died is marked `abandoned` when its
job is claimed again. Attempts still running after 30 min are marked `abandoned` and
reported. Deleting a package or account deletes its audit.

A check whose parcel is deleted or whose carrier changes while it runs ends as
`superseded`: nothing is saved and no error is reported, whether its next write or the
worker's lease renewal notices first. A deleted parcel takes the check's job and audit rows
with it, and a carrier change ends the job, so the worker drops the job instead of
finishing it. A check of a parcel linked as a delivery's earlier leg while it runs ends the
same way: the link moves its job to the delivery. A check that another check of the parcel overtook, by claiming or writing it
after this one read it, also ends `superseded`, with `error_type` `NewerParcelWrite`: only
the scans new to the parcel are stored, and the next dispatch announces them
([ARCHITECTURE.md](ARCHITECTURE.md)).

`delivery_emails` records what was emailed: one row per parcel and stage claimed for a
delivery email, with the account, the scan it told and its `stage` (`delivered`,
`ready_for_pickup`, or `last_day` for the reminder, which tells no scan), `status` (`claimed`, `sent`, `failed`, `skipped`), a `reason` code,
the attempts and the times. It holds no address and none of the email. A row outlives its
parcel and goes with its account. The delivery email also reads the attempts above: a
scan without a clock time is news only when an
earlier attempt, since the parcel joined the account, ended `updated` or `unchanged` on
another stage.

**Anomaly codes:**

| Code | Meaning |
| --- | --- |
| `invalid_event_timestamp` | A provider timestamp couldn't be parsed |
| `future_event_timestamp` | An event is over 1 h in the future, usually a local clock read in the wrong zone |
| `observed_without_timestamp` | A synthetic observation was needed to change stage, except for AliExpress's announcement (`registered`), which Cainiao never dates, and an answer that is the carrier's status without scans by design (`summary_only`) |
| `terminal_stage_regression` | A check of a delivered or returned parcel read another stage (`exception`, a return after the delivery, the delivery's carrier taking the parcel on its way again over an hour after it or logging a scan on the way within that hour, and the carrier's own delivery abroad after a return at the origin excepted). It is flagged whether the parcel keeps its stage, as it usually does, or takes the answer's: when the answer disputes a provider's delivery, reads the delivery's or return's own scans again in another stage, or tells its delivery a hand-over that another source has followed past ([ROUTING.md](ROUTING.md)) |
| `delivered_status_conflict` | The provider says delivered but the chosen stage doesn't |
| `early_stage_regression` | A scan only announcing or accepting the parcel came after a later stage, which was kept. Only the check that brings the scan flags it, not later checks that repeat it or answers that only lack the later scans. A delivery partner starting its leg after the handover, or the parcel's own carrier after another carrier's scans (a universal provider's rows of no named carrier count as another's), is no step back unless its own scans had passed that stage before its newest announcement or acceptance ([ROUTING.md](ROUTING.md)) |
| `expected_day_wrong_year` | The answer expects the parcel over half a year ahead: the carrier wrote the day without its year and the adapter read it into the next one. The day is stored in the year nearest to the check (`src/server/expectedYear.ts`); the adapter is what to fix |
| `provider_clock_offset` | One scan reached the parcel on two clocks a zone apart: a provider read it in the wrong zone, or a scraper fix moved the provider's clock and its rows followed. Also a provider's copy stored whole hours after the carrier's scan, unless the carrier has a scan in the copy's own minute or the provider copied the carrier's scan in that scan's minute, or dated past the check that returned it. A scan dated by its day alone has no clock and shows no offset, nor does a copy that puts right a zone the scraper deduced for a carrier's wall clock, whichever of the two came first, nor USPS's "Shipping Label Created", a mailer's label the scraper reads on UTC by design, or a provider's "Shipping Label Created, USPS Awaiting Item" copy of it. Each stored scan shows it once, at the check that first meets it, not at the checks after that repeat the copy ([ROUTING.md](ROUTING.md)) |
| `return_arrival_told` | A carrier the scraper lists as never telling when the sender has a parcel (`neverTellsArrival`) told so in a new scan. The parcel reads "Returned to sender"; the carrier comes off that list |
| `progress_disappeared` | The carrier's own adapter or the provider its saved summary came from answers without progress; for a carrier without an adapter, exhausted providers return only thin answers and the routing failure threshold is reached. The saved state is kept and the check ends as an error, with `error_type` `ProgressDisappeared`. The carrier's own answer listing fewer of its own stored scans, each stored one in its stored stage and none newer than its stored progress, is not: the saved state is kept and the check answered (`scans_withdrawn`). Nor is its answer behind progress that only other sources' rows show, which carries no anomaly, or one that lists every stored scan of its own but reads some in an earlier stage (`stages_reread`). Nor is its answer, or a delivery partner's, that shows only a label dated after the scan that moved the parcel and leaves that scan out: the label is stored in transit, and reads as a label only while the leg before it is missing (iMile's order without Cainiao's leg). Nor is its answer the sync reads past the label, such as one whose scan no rule reads yet is stored in transit, even with a label update after that scan, unless it reads a stored scan of its own in an earlier stage, leaves out others of its own and brings nothing newer than the stored progress. |
| `scans_withdrawn` | A source's first answer without scans it had for the parcel: its own carrier listing fewer of its own stored scans (see `progress_disappeared`), which answers; a delivery partner falling behind scans of its own and no longer listing them, which the parcel's stage outlasts (the row of a stage its summary showed is Peek's own, and counts as none; an answer that reads the parcel delivered, returned or in a problem withdraws only a scan later than all it lists, as some carriers replace their latest scan with the next one); or every source answering without history for a parcel that only showed its label, which waits, once a source whose row showed the label was among them, signalled under that source (the review signals name it as `served_by`). Each source signals it once per parcel; later such answers carry no anomaly |
| `stages_reread` | The parcel's own carrier lists every stored scan of its own and nothing newer than the stored progress, but the installed scraper reads some of them in an earlier stage, so the answer shows no progress. The saved state is kept and the check answered. Each such check signals it until the release's replay of the stored scans steps the rows and the parcel back ([SCRAPER.md](SCRAPER.md)) |
| `fallback_without_progress` | A different fallback provider answers without progress for a carrier with its own adapter, or a thin answer for a carrier without one stays below the routing failure threshold. The saved state is kept and the check ends as waiting. |
| `worker_abandoned_attempt` | The check was still running after 30 min, usually because its worker died, and was marked `abandoned` by the audit maintenance |

A universal answer with progress resets the consecutive-check count, even when it has
no new scan. Thin answers keep the previous provider preference and event watermark.

Anomalies are review signals: each is kept on its attempt, logged as
`tracking_sync_anomaly` and counted in `tracking_sync_anomaly_total`, and none opens a
Sentry issue. A check that ends as an error still counts towards its carrier's refresh
incident, except a carrier's own answer repeating the thin answer of the parcel's previous
check ([ops/sentry](../ops/sentry/README.md)).

## Tracking support backlog

`tracking_support_cases` keeps one private case per normalized tracking number when
recognition is unknown, ambiguous or generic postal, the carrier has no direct adapter,
or its number points elsewhere. The audit captures recognition before fetching, so a
successful fallback still leaves the gap visible. Known-carrier outages stay in health
monitoring. A number is not marked as pointing elsewhere when detection offers its
carrier under another id (Amazon Shipping as Amazon Logistics), or when the parcel's
carrier, or the carrier it handed the parcel to, tracked that number directly. Nor is a
shape several carriers issue ambiguous once the parcel's carrier, one of them, confirmed
the number directly, or said it holds the parcel and shows it only with an input the parcel
lacks or not with the postcode it has (`parcel_found`, `postcode_mismatch`): the owner's
input is wrong, not the shape. Nor is it once that carrier lists the number without a scan
yet (`listed`), such as a label its sender registered. While detection offers only other carriers, the shape stays
ambiguous even once the parcel's carrier tracked the number: detection has that shape to
learn. Nor is an S10 number generic postal once the carrier the parcel
is filed under confirmed it, whether the post its suffix names or a courier that carries such
numbers. A check settles both at its end, from the carrier it filed the parcel
under and the one that confirmed the number, so a first check that its carrier answers
opens no case. It settles a number pointing elsewhere there too (`support_carrier_mismatch`):
a destination post filed for an S10 item that its own post confirms opens none. When the
lookup of a carrier that could have settled it failed, rate limited or down (for an S10
number the filed carrier; for a shape several carriers issue the filed carrier if the shape
fits it, else any carrier the shape fits; for a number pointing elsewhere the filed carrier
or any carrier the shape fits), the gap is undecided (`support_gap_undecided`): the check
opens no case for it, and a case already open keeps it.

Each check computes the shape and carrier reasons afresh and replaces them on its case.
The ambiguous shape, the generic postal number and a number pointing elsewhere are replaced
only at the check's end, so a check cut short (superseded, abandoned, interrupted) leaves
them on the case. Recognition reasons from the Add sheet, gap
evidence, and sightings older than the case's latest still add to them, so a reason that no
longer applies leaves with the next check.

Cases and their `tracking_support_observations`, one line a check or detection kept 90 days,
are service-role only. Cases survive parcel deletion and audit pruning. A case goes 10 days after no parcel, an
account's or a lookup's, follows its number any more (its parcel or account was deleted, or
the number was checked without being saved) and after its last check; a parcel following the
number again stops the clock (`unfollowed_at`). Repeating an audit write does not count the
same check twice. Cases retain sightings, fallback counts, detection candidates, the last
outcome and direct verification evidence: progress the carrier itself dated, with a calendar
day alone for one that keeps no clock (Česká pošta), up to today on its clock.

Six digits filed under no carrier are a pickup code, the one that opens a parcel locker or
collects a parcel at a pickup point, not a tracking number: neither their checks nor their
detection opens a case, and the apps ask for the parcel's tracking number instead. Under a
carrier picked by hand, six digits are that carrier's number and count like any other.
Nor does a Spanish DNI or NIE no carrier's rule claims, a person's id rather than a
tracking number ([ROUTING.md](ROUTING.md)). Nor does a shop's order number that no carrier answered
for, filed under no carrier or under the shop itself (AliExpress), or an order reference no shop is
named for (`unansweredOrderNumber`): its parcel says where the tracking number is. Filed under another
carrier, or recognized by one, it counts like any other.
Nor do four or five digits filed under no carrier that no carrier answered for or recognized
(`unansweredShortNumber`): too short a number for detection to learn its shape. Peek takes no shorter one.

Unresolved detection requests also retain their normalized number in this backlog,
including cached answers and choices between carriers, before any parcel is saved.
Invalid, refused and cancelled checks do not create observations, and neither does the
start of a longer number the same person saved, which is most likely that number typed
again: the server looks for one among the account's parcels, and the front door and the
iPhone without an account flag one their device follows (`prefixOfSaved`). When the
account check fails, the case opens. The other way round, saving a number closes the open
cases on its start that only detection saw within the hour before: a case has no owner,
so the hour stands in for the same person. A number typed again with a character more or
less, its case opening within ten minutes of the first's, points at that case
(`duplicate_of`), and the review counts the two once, the repeat on its own once the first
case is closed; ten minutes stand in for the same
person again, unless accounts saved both numbers and no account saved both. Numbers of
one length a digit apart are left apart, as a batch of labels numbers its parcels so. A failed backlog write does not change the
detection answer. `carrier_detection_support` logs the number and
the carriers asked, unanswered or offered as choices.

Recognition asks some carriers, FedEx among them, only through a browser, and skips them
once a universal provider already tracks the number. A case an unrecognized number opens
while such a carrier went unasked or could not answer is held for an hour (`held_until`),
so the parcel's first checks can ask it. If a carrier recognition does not ask over plain
HTTP tracks the number directly within that hour, leaving no shape or carrier gap, the case
is marked `ignored` with a note. Otherwise it is reviewed once the hour is over.

Review open cases. One whose parcel's latest check left no reason, its carrier having
confirmed the number, needs no work: the next version's replay (below) marks it `fixed`.

```sql
select id, tracking_number, reasons, detection_candidates, seen_count, fallback_count,
       last_outcome, last_provider, first_seen, last_seen, fix_status, fix_reference
from public.tracking_support_cases as c
where fix_status = 'open' and (held_until is null or held_until <= now()) and cardinality(reasons) > 0
  and (duplicate_of is null or not exists (
    select from public.tracking_support_cases as t where t.id = c.duplicate_of and t.fix_status = 'open'))
order by last_seen desc;
```

Each server version replays the backlog once, a minute after it starts. It reruns
detection and the adapter check for every open case, 100 at a time, without asking
any carrier but counting the one that last tracked the number directly, and marks `fixed`
each case it finds no gap for, or that its parcel's latest check left without a reason:
`fix_reference` names the
version (the scraper release the app pins, plus the app commit in an image) and `notes`
says why. A case whose configured carrier changed meanwhile stays open. A case that only
waits for its parcel's carrier to confirm the number, because the shape fits several
carriers and that carrier is one of them, is marked `ignored` once every saved parcel with
that number is delivered or returned: finished parcels are not checked again, so nothing
is left to confirm it. So is a case whose saved parcels are all one-off lookups that left
the schedule before any carrier or provider answered for the number
([`unseenLookup.ts`](../src/server/unseenLookup.ts)), or whose parcels are all gone and
whose last check got no answer (`waiting`): no check is left to update it. So is a case
filed under no carrier or under its parcels' carrier, once every saved parcel with the
number is filed under one carrier the shape fits that tracked it, such as FedEx, which
recognition asks only through a browser: a one-off lookup may get no later check to clear
the reasons, and a parcel its carrier only announced has had no check with dated progress
to verify the case. So is a case on a reference, filed under its parcels' carrier or none, that
the carrier tracked and resolves to a barcode of its own (`canonical_tracking_number`)
the carrier's shape fits, such as a Hermes Germany order number: every check keeps the
reference's reasons. So is a case whose parcels are all filed under the carrier that tracked
the number when the shape alone keeps a reason: an S10 number detection leaves to
international post. So is a case on a pickup code filed under no carrier or on a shop's order
number, which was never a tracking number, and one on four or five digits filed under none.
A case only the Add sheet's recognition saw stays open, since detection could still learn its
shape. A case is marked `ignored` only while it holds what the replay read of it: a check that
changed it since leaves it open for the next replay.
`tracking_review_runs` keeps one row per version, so restarts and other servers do not
replay it again; another server takes over a replay left unfinished for ten minutes.

A fix the replay cannot see is marked by hand: set `fix_status = 'fixed'`, `fixed_at`
to its deployment time and `fix_reference` to the commit or release. Either way, a later
successful direct check with accepted, timestamped progress for that same number promotes
it to `verified`. Provider answers, thin results, preserved older summaries and a
different handoff number cannot verify a fix. A `fixed` case opens again when a later check
of its parcel leaves its shape unknown or ambiguous with no carrier's lookup failing: once
(`reopened_at`), since a carrier that answers one check in two would otherwise open and
close it with each version. The hourly review lists it in the window it opened again. Use
`ignored` with a note for a case that needs no change; future sightings still accumulate.

## Reader feedback

A parcel's page asks its reader whether it is right, or who carries a parcel no carrier
was found for. A link's page on the web asks once its first answer has come and the check
that opening the link queued has landed, or after two minutes, so no reader judges how the
parcel stood when it was last checked weeks ago. The iPhone and Android apps' link sheets wait
for that check too, until it lands or their quick reads for it end after about a minute. `parcel_feedback` keeps one row per answer, service-role only: the
tracking number, the carrier, the answer (`right`, `wrong` with its reasons and note,
`found_elsewhere` with a carrier name or tracking page, or `not_received` with what the
page said of the parcel in `page_said` and maybe a note), where it was asked, the app's
build as its user-agent names it (`app_build`, none from the web), and `shown`, what the
service held about the parcel at that moment (stage, the carrier's status line, last check, when its carrier last answered, newest scans
as its timeline shows them, each marked `under` when the timeline shows it as a line under another row, the carrier the page says writes the timeline in advance, and
the newest steps it wrote that the page shows greyed).
A row names no account, link or device. A note may follow its reason within the hour and
replaces the row's words, which opens an answer closed before them again; a tracking number
takes twenty answers a day. Rows are deleted 90 days after they were given, by the scheduled
sync's maintenance pass.

Review what readers reported:

```sql
select id, created_at, tracking_number, carrier, answer, reasons, note, carrier_name,
       tracking_page, asked, via, app, shown
from public.parcel_feedback
where answer <> 'right' and reviewed_at is null
order by created_at desc;
```

The hourly review ([ops/review/signals.sql](../ops/review/signals.sql)) lists every answer
other than right that is still open, with the number's shape and a lane, `new` when it was
given or completed with a note in the window, and counts the window's answers by kind. A
`not_received` answer is listed, for the adapters lane, only when the page said a carrier's
scan delivered the parcel (`page_said = 'delivered'`), which could be Peek's misreading;
one on a parcel on its way or delivered by steps written in advance is only counted. An
open answer comes back every hour until it is closed: the lane it is routed to closes it once
it knows what it was, with what became of it as its review note. A reader's note can hold
personal details, so a review note says what was off in other words. An answer other than
`right` closes with an outcome: `ours` (Peek showed it wrong: fixed or to fix), `carrier` (the
carrier's own tracking said so), `late` (the parcel was simply late), `reader` (the reader's
mistake), `unclear`, or `stale` (asked before the page caught up with a check on its way, so it
judged how the parcel stood weeks ago). A close without one fails and changes nothing. The same
command sets another outcome on an answer closed before, appending the note:

```sh
psql "$DATABASE_URL" -v id=ID -v note='WHAT WAS OFF AND WHAT BECAME OF IT' -v outcome=ours -f ops/review/close-feedback.sql
```

`ops/review/missing-outcomes.sql` lists the answers other than `right` that were closed without
an outcome before one was asked for, one line a lane, with the short ids of the oldest.

`metrics.reader_answer_weeks` counts, each UTC week and by parcel, those whose answers judged
the page (right, wrong or found elsewhere), those with one that was not good (wrong or found
elsewhere), those of these with an outcome and those whose outcome is `ours`, leaving out
answers whose outcome is `stale`; the carrier dashboard draws the shares weekly. Answers closed
before outcomes were kept have none.

Each Peek AI estimate served is kept once a day for each parcel and call (`peek_ai_estimates`),
with what it stood on, how sure it was, the carrier's date then and, later, the parcel's
arrival. `metrics.peek_ai_estimate_weeks` counts each week and kind those shown, known and
right, as [the migration that adds it](../supabase/migrations/20261206000000_peek_ai_estimates.sql)
defines them, and of those known the ones whose window has closed, an hour past the estimate's end
([migration](../supabase/migrations/20261214010000_peek_ai_estimate_closed_windows.sql)); the carrier
dashboard draws the share right among closed windows, as a call whose parcel comes early is known
before one whose parcel is late. A doubt on the carrier's day ("maybe after that day") is right when the parcel
had not arrived by the end of that day
([migration](../supabase/migrations/20261216200000_peek_ai_later_scored.sql)). `peek_ai_served_total` counts more than the rows: it skips a repeat
only until a deploy restarts the server. `metrics.peek_ai_likely_weeks` counts
the same for the day an estimate found likeliest (`basis.likely_day`): right when the parcel arrived
on that day, near when a day off at most, as
[its migration](../supabase/migrations/20261213190000_peek_ai_likely_day.sql) defines them, drawn
beside it; the usage dashboard counts how often that day is shown and Peek AI's sheet opened after it, and
the same for the "?" a doubt puts after the carrier's date. On the web, a reader may answer
that the estimate was wrong (`estimate`): the answer keeps Peek AI's call in `shown.peek_ai`.

## Shop pages the reader didn't understand

Import from shops' reports of reads that failed or didn't understand the page carry the page's
census ([ARCHITECTURE.md](ARCHITECTURE.md)): counts and shapes, never its words. `shop_page_census`
keeps one row a day for each site, platform, build, outcome, page, path shape, fingerprint and
rules version, with the newest census and the number of reads; `shop_page_samples` keeps the
masked pages readers chose to send. Both are service-role only, name no account, device or
address, and are deleted by the scheduled sync's maintenance pass, census rows after 90 days and
samples after 30. A selector the rules use that finds nothing on a page is the first place to
look:

```sql
select day, site, platform, app_build, outcome, page, path, fingerprint, rules_version, reads,
       (select string_agg(s->>'rule' || ' ' || (s->>'selector'), ', ')
          from jsonb_array_elements(census->'selectors') s where (s->>'count')::int = 0) as empty
from public.shop_page_census
where day > current_date - 7
order by reads desc;
```

A sample's layout opens in a browser, and the reader's tests can read it as they read the
fixtures: it is the page as the reader saw it, with the same elements, attributes and link
shapes. Save the newest open one's layout and picture:

```sh
psql "$DATABASE_URL" -Atc "select layout from public.shop_page_samples where reviewed_at is null order by created_at desc limit 1" > sample.html
psql "$DATABASE_URL" -Atc "select encode(screenshot, 'base64') from public.shop_page_samples where reviewed_at is null order by created_at desc limit 1" | base64 -d > sample.jpg
```

Then mark it with `reviewed_at` and a `review_note` saying what it showed.

## DPD app sessions

DPD Germany and DPD Switzerland read through a session of DPD's app service, which takes
tens of seconds to open. `dpd_app_sessions` keeps them across deploys, service-role only:
the `token`, `opened_at`, `checked_at` (the last time an hourly check found DPD accepting
it) and `refused_at` (when DPD began refusing it, once the next check repeated the
refusal). The server keeps a session until DPD refuses it, then opens the next. It checks
the current session, and each one it no longer uses for a week after it opened.

How long DPD accepted each session, and how long the ones it still accepts have lasted:

```sql
select opened_at, refused_at - opened_at as accepted_for,
       checked_at - opened_at as last_accepted_after
from public.dpd_app_sessions
order by opened_at desc
limit 30;
```

The newest row is the current session: its `last_accepted_after` is how long DPD has
accepted it so far. `refused` openings in `dpd_app_session` tell when DPD stopped
accepting one.
Each process also logs the session it takes up at start and how each opening ended
(`dpd_app_session` in [Logs](#logs)); `dpd_app_session_total` counts them.

## Unmapped wording

`tracking_status_observations` collects carrier wording whose stage didn't come from a
carrier status map, so it can be mapped instead of guessed forever. Scans a universal
provider relays are filed under the carrier `unknown`, which has no carrier map: the
scraper's universal map, which reads them as the providers do, stands in for one. Such a
scan is collected only when that map leaves its wording unread, or reads it as another
stage than the scan's, short of a hand-over it reads as accepted that the sync filed in
transit. A wording rule scoped to the carrier behind the scan reads it first, as the
provider's reading does: the carrier the scan names, else the one the answer is about while
it names no other (BUFFALO's "Dispatching", relayed by a provider). A universal provider's copy of a direct carrier's scan is that carrier's wording
instead, filed under it and read by its map: a copy the sync matched to a row the carrier
holds, with that row's code and stage, when it keeps the row's words or the map knows the
copy's (other words it reads as another stage stay the provider's: Postal Ninja's
relay of Royal Mail's customs sentence beside USPS's row in transit), and an unmatched copy whose words the map of a carrier of the parcel stages as the
provider did. A row no provider names, a carrier's scan that took a copy over, is held by the
parcel's carrier whose map knows its code and wording, else by the one tracking it. A copy the carrier's map reads as accepted, filed in transit as the carrier's row
is (USPS's acceptance at a distribution centre the parcel reached), counts as mapped too. A
third carrier's scan a provider relays stays under `unknown`.
A registration the carrier tells again word for word after the parcel moved, which the scraper
serves on the parcel's stage with no source of its own, counts as mapped when the map reads its
wording as registered.
So does a carrier's scan the scraper serves with no source of its own as the scan before told
again, such as iMile's attempt end after the failed attempt it ends, when the carrier's map gives
its wording the stage it was served with.
So does a carrier's scan its map stages past the announcement that the scraper holds at pending
with no source of its own where it moves nothing, such as AliExpress's import clearance start filed before the flight
leaves: no map change would read it otherwise.
There is one row per carrier, provider code and normalized
description. A code longer than the row's 100 characters keys the row whole and is stored as
its start and a short hash of the whole code, so codes that start alike keep their own rows.
Wording that names a shop, a postcode or an order is kept as one template instead
(`PLACE_WORDINGS` in `src/server/trackingSync.ts`, such as `received at <store> local express
<postcode>` and `order(s) <order> updated to status 'received'`): every place or order shares its row,
which the review closes once, and none is stored.
The maps still read the wording itself. `count` and `last_seen` grow on repeat sightings. It holds no tracking number
or account reference. Each refresh records at most 32 observations, and a failed write
never fails the refresh. `last_seen_version` names the server version of the latest
sighting.

Each refresh also sends the keys of the wording its maps did resolve, the universal map
included, with its version. An open row with one of those keys closes as `mapped`, with
`reviewed_version` and `review_note`. If a server that names its version sees that wording
unmapped again, the row reopens: the map covers it only sometimes.

The scraper's carrier maps also declare the wording they leave unmapped on purpose, each
with a note, and `statusMapAnswer` from `universal-parcel-scraper/app` says, for one
carrier, code and wording, whether the map stages it, leaves it unmapped on purpose, or
does not know it. A refresh closes the rows it records that a map leaves unmapped on
purpose as `ignored`, with the map's note and its version.

Each server version also asks the scraper it runs about the 1,000 most recently seen open
rows, once, a minute after it starts, with the support case replay above. A row the map
stages closes as `mapped`, its note naming the stage, and the stage it was last seen with
when that differs: the stored scans of finished parcels may then need a repair, unless the
scraper held the scan at pending on purpose, as above. A row the
map leaves unmapped on purpose closes as `ignored` with the map's note. Both record the
version. The replay reads a shortened code as one no map lists; a check that maps the whole
code closes its row. A row that version itself saw unmapped stays open, since its map covers
it only sometimes. Wording no map knows stays open until reviewed by hand, or until it expires.

Every check of a parcel records its wording again, and a followed parcel is checked at least
weekly. A carrier's wording that no check has shown for 8 days is on no followed parcel,
typically because a scraper release composes that carrier's wording otherwise. The replay
closes its row as `expired`, and a later sighting reopens it. As its words can name a person, the sync audit's
clean-up deletes it 14 days later, and a sighting after that records it as new. Wording a universal
provider relays (carrier `unknown`) expires the same way, though a provider is asked less often. A row
that closed as `mapped` or `ignored` with a version is deleted 90 days after its last sighting, as the scraper answers
for its wording. One closed by hand has no version and stays.

The review lists the open wording seen in its window. Until a row expires, the review leaves out
a carrier's wording last seen on a server version that another replaced more than 2 days ago
(`tracking_review_runs` dates each version): a followed parcel is usually checked again within a
day, so the versions since no longer produce it.

Wording a carrier map leaves unmapped on purpose without the scraper declaring it belongs
in `tracking_status_intentionally_unmapped`. Adding or editing a row there closes the open
observations it covers as `ignored`, with its note, and later sightings close as they are
recorded. A row without a provider code covers only wording that came without one; a row
without a description covers every wording of its code:

```sql
insert into public.tracking_status_intentionally_unmapped (carrier, provider_code, note)
values ('CARRIER_ID', 'CODE', 'Why the carrier map leaves it unmapped.');
```

Classifier corrections also need guarded migrations for stored events. Completed parcels
no longer refresh, so parser fixes alone leave their histories unchanged. Repairs preserve
raw evidence, event identities, timestamps and notification receipts, and recompute the
current stage only when the newest milestone changes.

Each event records its stage source in `tracking_events.raw_data.stage_source`:
`carrier_map` (explicit carrier vocabulary or provider-code mapping), `wording:<rule>`
(classifier rule that matched), or `none` (no rule read it: the stage the carrier gave the scan, else in transit,
or `pending` where a scan in no stage of its own steps back from an earlier scan, see [ARCHITECTURE.md](ARCHITECTURE.md)). The sync preserves the scraper's
source, including on unresolved `pending` scans and observed milestones. Local-clock
wording is recorded without a sample timeline event when its instant is unresolved. It
never creates a timestamped scan just to populate the review queue. Every row also names
the check that last saw it (`sample_attempt_id`, a `tracking_sync_attempts` row, cleared when
the attempt is purged): it gives the parcel and the provider that answered when no stored
scan carries the wording.

Review, most frequent first:

```sql
select carrier, count(*) as wordings, sum(count) as sightings, max(last_seen) as last_seen
from public.tracking_status_observations
where reviewed_at is null
group by carrier
order by sightings desc, wordings desc;

select provider_code, description_normalized, chosen_stage, stage_source,
       count, first_seen, last_seen, last_seen_version, sample_event_id, sample_attempt_id
from public.tracking_status_observations
where reviewed_at is null and carrier = 'CARRIER_ID'
order by count desc, last_seen desc;
```

For each row, in the scraper: map the code or wording in the carrier's `status.ts`, or
declare it in that carrier's `statusMap` when it is left unmapped on purpose, add a fixture
and run the carrier's tests. Once the app runs that release, its replay closes the row. A
row no carrier map answers for, such as one a generic classifier rule now covers, is
marked by hand:

```sql
update public.tracking_status_observations
set reviewed_at = now(), resolution = 'mapped',  -- or 'wording_rule', 'ignored'
    review_note = 'WHY'
where observation_key = 'OBSERVATION_KEY';
```

A reviewed wording that keeps appearing keeps counting up, which shows whether the mapping
took effect.

## Review signals

The routing signals marked in [ROUTING.md](ROUTING.md) are saved in
`tracking_routing_signals` once their check completes: one row per signal, parcel carrier,
subject and number, whose `count` grows with each check that reports it again. A row
outlives its parcel and goes after 90 days unseen, or 10 days after no parcel follows its
number, as support cases do. `tracking_routing_signal_total` counts
them, and the "Review signals" row of the carrier dashboard shows them beside sync
anomalies and health incidents.

The database raises one signal itself: `repeated_unknown_shape`, once three numbers of one shape
no carrier claims (each digit run counted, each letter run as it is) have a support case giving
`unknown_shape` first seen in the last 14 days, each on a parcel. Each number gets a row, with the shape
as the review shows it as its subject, so a shape whose cases closed unseen, as a one-off lookup's
do once it leaves the schedule unanswered, still reaches the carriers' review.

[ops/review/signals.sql](../ops/review/signals.sql) is the hourly review of every queue. For
a window of hours (1 by default, 24 for the daily review) ending at `until` (now by default, so
that a round that starts late can still read its own hour) it lists routing signals (with their parcels' short ids), sync
anomalies (with `looping_track` for a parcel whose moves in transit, each to a new place, repeat one
interval to within 2 s three times or more, the positions a carrier posts on a timer (`timed_position`) aside: a generated track, which the app also flags to the parcel's readers,
leaving it off the map and its moves unannounced ([generatedTrack.ts](../src/lib/generatedTrack.ts))), the parcels first flagged in the window with a scan
dated over an hour after its check (`future_event_timestamp`, by short id, with the provider that dated it), parcels whose saved
stage went back in the window (to an earlier one of pending, registered and accepted, or from delivered or returned, read
from each check's `previous_stage`, a linked parcel's two legs apart; by short id, whether the next check filed the parcel under another carrier, and
whether a hand fix set the stage between the checks: a stage changed outside the API, by a fix script, a migration or the
stored-scan replay, is kept in `private.hand_stage_changes` with the name a script gives its fix by
`set local peek.hand_fix = '<name>'`; and whether the parcel's own carrier answered the check that stepped back after a
universal provider answered the one before it, as the carrier may read the provider's scans in an earlier stage; a
step a scraper release's re-reading explains is left out: one of the parcel's scans, stored while the release before
read its wording alone as the stage the parcel left, which the release the step's check ran on reads by its map
(the wording's status observation is `mapped` by the time that check ended, at most two days before it)),
expected days dropped in the window from parcels still on their way (by the day the dropping check's
`previous_expected_delivery` held, on the parcel's clock as the server read it: the check's `delivery_clock_date`, or
for a check before it the offset its newest scan states or else the zone its answer declares: passed or still ahead;
without any, passed or ahead on every clock, or passed on some clocks only; held when the dropping check stored a new failed-attempt or exception scan, which drops the day
whenever it falls; withdrawn when the dropping check's answer withdrew the day, which its `persist_package` step records;
a carrier and stage whose drops all passed or were held or withdrawn is left out),
parcels on their way whose kept plan has a step dated over a day ago (a step the server no longer serves), open unmapped wording seen in the window (`new` when first seen in it; a provider's
own wording as relayed by it, beside the carrier of its sample's parcel), a universal provider's delivered rows stored in the window that a
wording rule read, on parcels not delivered (a misread keeps no wording, so the replay cannot re-read it: the row is removed by hand once
the scraper's rule is fixed), new open support cases that still give a reason (with, for each shape, how many numbers of it
were filed in the 30 days before and how many of those were ignored; apart, the ones whose filed carrier
tracked the number with dated scans of its own, or whose check began under no carrier and filed the parcel under the
carrier that tracked it, as when recognition ran out of time: the parcel is tracked, and only detection has the shape to learn), health incidents notified in the
window or open and failing in it, lookups and refreshes only (an open one nothing checked, or
whose checks answered, waits unlisted until it fails, recovers or closes), carriers whose direct step failed ten times
or more while the check still answered (no alert reads these; the weekly review runs the file with `hours=168`, as
samples are kept a week), the hours with ten FedEx checks or more and none that FedEx itself answered (its browser
step refused or not asked, so providers served them or nothing did), the carriers that got worse the day before
(`metrics.carrier_worse`, by measure, with up to three parcels by short id) and, in the window that holds Friday 17:00 UTC, the three
carriers with the most parcels touched by one measure in the week, as one line: a carrier as bad as ever never got worse
(what touched nobody on the last day it was counted is over; failed checks under 2 % are any site's everyday share, which
the other measures, mistakes of Peek's own, have none of; what a lane judged fine goes into `judged` there, with its day and the reason), the unfinished parcels a provider tracks, grouped by type, carrier and
provider, with `why` they stay with it, followed parcels not checked two hours past their turn (a scheduler fault: `due`, the last
scheduled run and one 20 minutes before it named it among those two hours late by their own cadence, and no check has
come since; `over 26 h`, an account's parcel with a scan, or a lookup with an alert or a link opened in 24 h, last checked
that long ago though the slowest cadence is a day, which those runs don't name; one whose check was queued in the last
hour, as reopening a dormant lookup's link queues one or moves up a release's, waits unlisted for it, and so does a delivered one that a hand fix
reopened in the last hour with its old check, as the stored-scan replay does when it reads a delivery as a shop arrival,
until the schedule checks it; one its owner marked as delivered has left the schedule and is not listed), lookups behind schedule (every scheduled run of the last 30 minutes found a followed
lookup due for over an hour: the worker can't keep up), such lookups not checked for 8 h, two hours past the 6 h of one
nobody waits for (many carriers at once while the lookups are behind schedule: the worker's capacity, not those
carriers; one its own carrier dropped a week after its newest scan is checked daily and left out), and readers' answers that something is off. It
only reads, and shows a number as its shape (`MY + 10 digits + US`, from
`private.tracking_number_pattern`). Free text can name a place, a shop or a person, so
wording shows `…` for each word fewer than five stored wordings share and `#` for digits,
with the row's id to look it up by, and a carrier's name a reader gave shows its first
three words:

```sh
psql "$DATABASE_URL" -v hours=1 -f ops/review/signals.sql
psql "$DATABASE_URL" -v hours=1 -v until=2026-01-01T09:00Z -f ops/review/signals.sql
```

Each row names the lane that acts on it:

- **carriers**: an unknown or ambiguous number format, one that repeats, a detection rule that missed, a
  carrier missing from the catalog, a reader's answer about a parcel with no carrier or the
  wrong one;
- **adapters**: a carrier without an adapter, a failing adapter or provider (asked at the latest
  check and ended without history: `adapter` and how its lookup ended, such as `rate_limited` or
  `not_found`), an adapter that refuses a number its carrier issues or answers it only in part with no provider filling in
  the rest, without movement, on
  local clocks only, without dates or behind a provider's delivered or returned stage, a scan dated in the future, wording no map reads, a reader's answer that a carrier's status, steps,
  times or places are off, a carrier that got worse;
- **captcha**: an adapter stopped by a verification or captcha page;
- **delivery-tracker**: the app's routing, such as parcels left with a provider although
  their carrier's adapter answers other parcels and was not asked for them at the latest check (for a parcel
  filed under a carrier only providers track, the carrier a provider names as delivering it) or had its answer
  set aside as older than the parcel's newest scan without the parcel showing that answer's
  newest scan, a check whose worker died, a generated track (`looping_track`), a stage that went
  back, an expected day dropped, a planned step past its time that its carrier did not write
  ahead, saved stages that are more often not the newest scan's, or a reader's answer that gives no reason.

A parcel a provider tracks can also be **dormant**, not checked for 24 h because nobody
follows it any more, whatever its last check stored, a failure included, or need **none**: its carrier answers and the provider's fuller history
is kept, a provider filled in the carrier's partial answer (`routing.partial_history`), the
parcel already shows the newest scan of a carrier answer set aside as older, so that carrier
only knows an earlier leg, the carrier showed its label alone beside a provider's earlier leg
(its rows, or `carrier_label_alone` when the provider's history keeps no row of it), the carrier a provider names as delivering the parcel was asked and has not scanned it
yet (`delivery_probe`), the carrier has no such parcel while the provider shows only the
sender's advance notice, so the carrier has nothing to show yet (provider shows the notice alone), or
our own pacing refused the carrier's read at the latest check (its lookup `paced`) and the
parcel's next check asks it again (carrier paced).

Whatever its lane, a signal that comes from a wrong routing decision is a delivery-tracker
fix. Mark a signal reviewed so that the next run leaves it out:

```sql
update public.tracking_routing_signals
set reviewed_at = now(), review_note = 'WHY'
where signal = 'SIGNAL' and carrier = 'CARRIER_ID' and subject = 'SUBJECT' and reviewed_at is null;
```

## Carrier goals

The carrier dashboard starts with its goals: few errors a reader sees, good tracking, and
parcels answered by their carrier's own tracking rather than a universal provider
(17TRACK, Ship24, Ordertracker, Postal Ninja, UPU, Track718, Track123). `metrics.goals_daily`
counts them per UTC day; `record_usage_metrics` rewrites today's row at most once
an hour and yesterday's once more as of its end.

- **Answered directly**: of the unfinished parcels with a scan (a check answered with a stage
  other than pending), those whose latest answered check came from a carrier's adapter, theirs
  or the one it was handed to; and the same share of the day's answered checks. Each provider
  has its column, and one the scraper adds counts under `parcels_other_provider`.
- **First scans a provider found**: of the parcels whose first scan a check stored that day,
  those a provider's answer gave it. It is what new parcels would lose without the providers.
- **Failed checks**: checks that ended `error` or `abandoned`.
- **Stale parcels**: followed parcels without an answered check for 24 h. A parcel is followed
  when it belongs to an account or had a check in the last 24 h other than a scraper
  release's, which nobody asked for; the others are not checked. Nor are, unless someone asks, an
  account's parcels off the schedule: marked delivered by their reader, or 30 days past a delivery
  their carrier wrote in advance ([ROUTING.md](ROUTING.md)).
  A parcel without a scan waits for its carrier and is never stale, one whose steps written in
  advance were taken back included.
- **Readers who say it's right**: right answers among the last 7 days' answers, with their count. Answers that the parcel hasn't come are counted apart ("Not received") and left out of the share.
- **Answers not good, and Peek's to fix**: weekly, the share of parcels whose answer was
  wrong or found elsewhere, and of those closed as `ours` (see reader answers above).
- **Quality**: scans no map read or a wording rule read, new unmapped wording, checks with an
  anomaly, and parcels showing a provider's copy of a carrier's scan (counted live only).

A provider may refuse a client that asks it too much, so the providers are a fallback meant
to shrink, and the dashboard's "Universal providers" row follows what is sent to them, not only
what they answer. `metrics.provider_requests_daily` counts each provider's lookups per UTC day
from the checks' audit rows (`tracking_sync_attempts.lookups`), with how they ended (history,
none, a failure) and how many brought news, by why the check asked. A lookup brought news when a
check that changed the parcel stored its history, so one at most per check. A provider lookup our own pacing refused (`paced`) sent nothing and is not counted.
The row also draws each provider's requests in the last hour against its hourly limit, and
its refusals and the lookups its allowance turned away, hour by hour.

- `unseen`: the parcel had shown no scan, the kind a wrong number or an order number stays;
- `no_adapter`: it is filed under no carrier, or under one whose own adapter answered no
  check in the 30 days before;
- `adapter_failed`: its carrier's adapter failed in that check (for a parcel handed over, the delivery carrier's
  when the check asked it);
- `adapter_no_answer`: its carrier's adapter was resting after failures, waiting for an input
  or set aside, refused by our own pacing, or held no history;
- `label_only`: the carrier answered and the parcel had not moved past its label;
- `beside_carrier`: the carrier answered a moving parcel, and a provider was asked to complete it.

A reason with many requests and few that changed a parcel is where asking less costs least.
The Add preflight's lookups belong to no check: they count in `carrier_lookup_total` alone,
which the row's hourly panels and the "Busiest provider" tile read. A check of a parcel filed under
no carrier asks the providers to name it, and Prometheus counts those lookups as `tracking`:
`metrics.naming_calls_daily` counts them per UTC day by the parcel's age at the check (its first
day, days 1–3, 3–7, a week and more), with the parcels they were for and those that found a history.
`TRACKING_UNIVERSAL_PROVIDERS` limits or stops the providers ([ROUTING.md](ROUTING.md)).

The gap is the unfinished parcels whose latest answer came from a provider, and the followed
ones that went 24 h without an answer or show an error. `metrics.carrier_gaps` ranks it by the
carrier that could take each parcel, with the reason and the lane of the hourly review:
`private.tracking_gaps` classifies the parcels for both. Annotations mark each scraper
release, and each release of Peek alone (off by default), from `metrics.releases`.

The "Carrier outages" row follows carriers' sites over months. The health samples last a week, so
`record_usage_metrics` keeps each UTC day of them in `metrics.carrier_health_days` (rewriting today's with its goals
and yesterday's once more as of its end): each carrier's own lookups, those its site answered, those that failed and
those that found no site, and the minutes it was down. Down is what the incidents' outage is (below): every failure
at its site since it last answered found no site, for two parcels or three lookups over an hour. An outage runs from
its first failure to the next answer; one still unanswered runs on while the carrier is asked, and ends at its last
failure once nothing has asked it for a day, as its incident closes. A site that refuses, with a challenge or its
own rate limit, is up: the minutes it refused every lookup, through any step, for two parcels or three lookups over an
hour, until it answered again, count apart as minutes challenged. A state timeline shows each day's minutes down for
the 20 carriers down longest in the range, beside the carriers ranked by hours down and refusing. Universal providers
are not carriers there.

`metrics.carrier_quality_days` keeps the same twelve measures of every carrier for each UTC day, universal providers
included under their own names: whether it answered for the parcels it should know, whether its scans came late, dated
ahead, without a stage or a place, or twice, whether the saved status is the newest scan's, and whether the promised
day was there and kept. Each is a number of parcels out of the parcels it could touch, so a small carrier reads as a
big one does; the table's comments define them, and `metrics.carrier_measures` gives a row per measure. The scheduled
sync calls `record_carrier_quality` after its counts (`carrier_quality_failed` when that fails), which counts the day
that ended, once: a stored day is final, whatever happens to its rows later. A day missed is made up for within a week;
`select metrics.record_carrier_quality('<day>')` fills an older one, as far back as the checks are kept (90 days). The
same call counts how soon new parcels showed news (`metrics.first_news_days`, with the usage dashboard below). The
"Tracking quality" row shows the carriers by the measure chosen at the top of the dashboard.

`metrics.carrier_worse(day)` names the carriers that got clearly worse than their own past by a measure, for the review
below: the day and the one before against the 28 days before them, by the thresholds in its comment, once an episode.
What slows every carrier at once is taken off lateness, first scans and kept days, and from 24 December to 3 January
those and the missing expected days are neither told nor compared with. A move without a place is never told.

The week's goals and the ten carriers that hold most of the gap:

```sql
select day, round(100.0 * (parcels_own_adapter + parcels_other_adapter) / nullif(parcels, 0), 1) as direct,
       round(100.0 * direct_checks / nullif(answered_checks, 0), 1) as direct_checks,
       round(100.0 * failed_checks / nullif(checks, 0), 2) as failed,
       round(100.0 * stale_parcels / nullif(followed_parcels, 0), 1) as stale,
       round(100.0 * feedback_right_7d / nullif(feedback_7d, 0), 1) as right, feedback_7d as answers,
       feedback_not_received_7d as not_received
from metrics.goals_daily where day > current_date - 7 order by day;

select rank, carrier, reason, lane, parcels, cumulative_percent
from metrics.carrier_gaps where rank <= 10 order by rank, parcels desc;
```

What was sent to each provider over the last 7 full days, and why:

```sql
select provider, purpose, round(sum(requests) / 7.0) as requests_a_day,
       round(100.0 * sum(with_history) / sum(requests)) as history,
       round(100.0 * sum(with_news) / sum(requests), 1) as changed_the_parcel
from metrics.provider_requests_daily
where day >= current_date - 7 and day < current_date
group by provider, purpose order by requests_a_day desc;
```

The hourly review lists the gap's parcels with their number shapes.

## First-response queries

```sql
-- Carrier health, last 24 h: `updated` checks stored news, `unchanged` ones found none
select * from public.tracking_sync_health_24h
order by error_percent desc nulls last, attempts desc;

-- One Sentry event
select * from public.tracking_sync_attempts where id = 'SENTRY_ATTEMPT_ID';
select sequence, step, status, duration_ms, details, error_type, occurred_at
from public.tracking_sync_steps where attempt_id = 'SENTRY_ATTEMPT_ID' order by sequence;

-- Recent suspicious decisions
select * from public.tracking_sync_recent_anomalies order by started_at desc limit 100;

-- Repeated failures by carrier, last 7 days
select configured_carrier, error_type, count(*) as failures,
       min(started_at) as first_seen, max(started_at) as last_seen
from public.tracking_sync_attempts
where outcome in ('error', 'abandoned') and started_at >= now() - interval '7 days'
group by configured_carrier, error_type
order by failures desc, last_seen desc;

-- Delivery emails of the last day, by how they ended
select status, reason, count(*) as emails, max(claimed_at) as last_claimed
from public.delivery_emails
where claimed_at >= now() - interval '24 hours'
group by status, reason order by emails desc;

-- Stuck attempts (maintenance clears these after 30 min)
select id, job_id, package_id, configured_carrier, current_step, started_at, now() - started_at as age
from public.tracking_sync_attempts where outcome = 'running' order by started_at;
```

## Logs

Every deploy replaces the app container, and Docker deletes a container's logs with it.
Production therefore keeps them in Loki for 30 days: the Coolify service
`delivery-tracker-logs` runs Loki beside Grafana and Alloy, which follows the app's
containers. Alloy finds them by the `coolify.name` label of the Coolify application that
runs the app, so moving the app to another application means changing that label in the
service's `alloy/config.alloy`; until then Loki receives nothing. Query the logs in
Grafana through the "Loki (delivery tracker logs)" data source.
Lines carry `app`, `container`, `event` and `level` labels, for example
`{app="delivery-tracker", event="tracking_scrape"} | json | outcome = "error"`. The TRAWL
browser service's lines come as the app `delivery-tracker-trawl`, with the same labels, in
logfmt: `{app="delivery-tracker-trawl", event="tier.failure"} | logfmt`. Auth's (GoTrue's)
come as `delivery-tracker-auth`, warnings and errors only: its other lines are every request,
with the reader's network. `{app="delivery-tracker-auth"} | json | status >= 500` has the
requests it failed, such as a sign-in code it could not send. A helper that logs
JSON gets no `event` label, so filter on its text instead:
`{app="delivery-tracker-trawl"} |= "zto.verification" | json` has each ZTO verification,
with every puzzle's solver score or OCR confidence and whether Dingxiang accepted the answer.

Key JSON events:

- `database_migrations_missing`: at start, and every 10 minutes until they are applied, the server's own
  migrations the database has not recorded, as `missing` (those `migrate` applies) and `after_server` (those
  `migrate --after-server` does once the server serves), with the command to `run`: an error, or info when
  all of them follow their server. `database_migrations_complete` follows once they are all applied, and
  `database_migrations_unchecked` says why it could not tell (`reason` `database`, a warning, asked again in
  10 minutes, or `no_migrations` beside the server). `/health` gives the same counts as `migrations` and
  never fails for them ([SELF-HOSTING.md](SELF-HOSTING.md));
- `tracking_sync_started`, `tracking_sync_step`, `tracking_sync_completed` (by `attempt_id`,
  with the parcel's `package_id`).
  The completed line has the `outcome` and `events_new`, at the error level only for an
  `error` outcome; a check cut off at shutdown ends `interrupted`, with `error_type`
  `WorkerShutdown`. A failed step's line is an error, except a fetch a deferred lookup ended
  (`RoutingDeferredError`: the parcel keeps what it showed and is asked again), a warning,
  and the step a superseded check stopped at, at the info level;
- `tracking_scrape` and `tracking_routing`, which include `transport_fallback`, carry the
  `attempt_id` of the check whose lookup they belong to. Lookups outside a check, such as
  carrier recognition, have none. A `tracking_scrape` `outcome` is `success`, `error`, `paced`
  (our own pacing refused the lookup before any request: no failure), or an answer about the number: `not_found`, `no_history` (a provider has no scans for it
  yet, or a carrier's tracking does not know the item, lists it without a scan or withholds its
  scans (`tracking_withheld`): an inconclusive answer with a reason in `UNKNOWN_ITEM_REASONS`,
  `src/server/trackingFailure.ts`),
  `input_required` (also for an inconclusive answer that asks for the phone's digits,
  `phone_required`), `invalid_input` or `handed_off` (the carrier places the parcel with its
  group's unit in another country, which the next step asks: a reason in `HANDED_OFF_REASONS`).
  A carrier's empty result, as FedEx's "could not locate the shipment", which the scraper counts a
  success, is recorded as an answer without history, reason `empty_answer`, wherever its lookup is:
  `no_history` on the `total` line, in `carrier_lookup_total` and in the check's `lookups`, and
  `not_found` in health and so in `direct_outcome`. The step that fetched it stays `success`.
  An answer the router did not take is recorded the same way: one it set aside (`set_aside_` and the
  router's reason, such as `set_aside_local_clock`, `set_aside_refused_number` for a provider's parcel of a
  carrier that refuses the number, or `set_aside_elsewhere` for a carrier's parcel going to another country than the
  Add preflight's answer says, `set_aside_later_parcel` for one that began more than a month after the
  parcel was added, `set_aside_undated` for one without a dated scan at a `late` check, or `set_aside_for_reader` for an old delivery left
  to the next visit of a lookup without an account), a reused number's earlier parcel (`older_parcel`), a provider's included, or a
  recognition that knows the number only with no movement in 60 days (30 once delivered or returned) or since the parcel was added (`older_answer`). One set aside that gave the
  carrier's status alone (a `summary_only` result) is `summary_only` instead, reason `summary_only`, in health too,
  which Postgres leaves out of the outage rate as it does `not_found`. A check holds its
  successful lookups until it ends, or until the same carrier's next step or lookup, so an answer set aside and taken
  in the end stays `success`. These three do not count as a source that showed the label answering without it
  (`scans_withdrawn`).
  An `error` line says why: the carrier's `error_reason` when it gave one, `error_message`,
  and `error_cause`, the wording of up to three causes, numbers and addresses included,
  without access values.
  A `tracking_routing` line is a warning for `transport_fallback`, `provider_blocked`
  and `provider_failed`, except a provider's `no_history` answer, which is info. One with an error has its
  `error_type`, the scraper's `error_kind` (a refusal routing files under `transport` is `indeterminate` there, as in
  the health samples) and, when the carrier gave one, its `error_reason` (such as `parcel_found`
  or `postcode_mismatch`), read through the error's causes and kept only when it reads as
  a code;
- `tracking_sync_audit_write_failed`, `tracking_sync_audit_read_failed`, `tracking_sync_audit_maintenance_failed`,
  `tracking_status_observation_write_failed`;
- `tracking_sync_anomaly` (warning, by `attempt_id`): one per anomaly code of a check,
  with the previous, reported and selected stage, the provider status and the event counts.
  A `provider_clock_offset` line also has `scan_id`, the `provider_event_id` of the stored
  row whose scan came on two clocks: the row a provider's copy repeats, or the copy's own,
  and `answer`, the check's answer as JSON to replay the case with (its status and scans, and
  the earlier source's answer under `earlier`, without names or addresses);
- `tracking_health_incident`: a health incident opened, still fails six hours on (warning,
  info for a direct step's), recovered, or closed once it had no sample in 24 hours, its latest
  lookup or refresh answered with no failure for 6 hours and a day under the threshold (a provider asked
  too rarely for three answers in a row), the carrier answers without its direct step, every check its
  direct step failed in 24 hours still answered, or its lookups answer and no check went unanswered for 2 hours (info), with its
  `kind`, `subject`, `title`, `failures` and `attempts` (for a direct step's, the unanswered
  checks among all its checks of the day);
- `carrier_rest_started`: USPS refused 5 lookups in a row and scheduled checks rest it (`streak`,
  `rest_ms`), or Royal Mail answered a 429 that names a wait (`reason: rate_limited`, `rest_ms`); `carrier_rest_ended` when an
  answer ended USPS's rest ([ROUTING.md](ROUTING.md));
- `carrier_limit_rest_started`: a carrier that reads only so many lookups in a while (Correios) refused one, and
  scheduled runs leave its parcels for `rest_ms`. `reason` is `self_paced` for our own pacing, after which the runs take
  its parcels as before, and `carrier` (its 429) or `challenge` for the carrier's own, after which they take one a run
  for an hour ([ROUTING.md](ROUTING.md));
- `provider_setting_unknown` (error): at start, the names `TRACKING_UNIVERSAL_PROVIDERS` holds that spell
  no provider (`unknown`), which turn the providers they meant off, and how many providers the setting
  still allows (`providers_allowed`; 0 when it names no other). Nothing else of the setting is logged.
  Sentry gets it too, once per start (`component:provider-setting`, one issue);
- `dpd_app_session`: the scraper took up a saved session at start (`outcome` `taken_up`,
  with `age_ms`, how long ago it opened), or an opening ended, `opened` or `failed`
  (warning, with `error_kind`). `trigger` says what began it: `start`, `retry` a quarter of
  an hour after a failure, `refused` after a lookup or the hourly check found DPD refusing
  the current session, or `lookup` when a lookup found none open. `duration_ms` is how long
  the opening took, or the database read for a session taken up;
- `dpd_app_session_refused`: DPD refused a session the server no longer used, with
  `accepted_ms`, how long after it opened DPD began refusing it, and `last_accepted_ms`,
  when a check last found it accepted. `dpd_app_session_store_failed` (warning, with the
  `operation`, `load` or `save`, and `error_type`) when `dpd_app_sessions` could not be
  read or written; the scraper then carries on without it;
- `adapter_holds_taken_up`: the adapters' holds still running that the scraper took up from
  `scraper_holds` at start (`count`). `adapter_hold_store_failed` (warning, with the
  `operation`, `load`, `save` or `drop` for deleting the ended ones, and `error_type`) when
  the table could not be read or written; the adapters then keep their holds in the process;
- `review_queues_replayed`: the review queue replay of a `version`, with
  `cases_replayed`, `cases_fixed` and `cases_ignored` for the support backlog, and
  `observations_replayed`, `observations_mapped`, `observations_ignored` and
  `observations_expired` for the unmapped wording. `review_queue_replay_failed` (error, with
  `error_type`) when it could not run; it is retried every five minutes;
- `sync_claim_failed`: the sync worker could not claim a job, with its `failure_count` and
  `failing_for_ms`, how long claims have been failing. A database restart leaves a few of
  them. Alert when they repeat for two minutes (`failing_for_ms` of 120000 or more).
  `sync_claim_recovered` follows with the first claim that works again and says how long
  the streak lasted;
- `late_answer_added`: a first check 17TRACK served got what Postal Ninja, asked beside it, told later
  ([ROUTING.md](ROUTING.md)): how many `scans`, and whether the newest gave the parcel its stage (`leads`);
- `scheduled_sync_budget_reached`: a scheduled run reached its 4 minutes and left the rest
  to the run queued again at once, with how many parcels it `checked` (those under way included) and how many it `left`;
  its `sync_job_completed` line says `budget_left`;
- `scheduled_sync_gave_way`: a scheduled run started no more checks for one queued ahead of it, an
  `account`'s or a `lookup`'s (`to`), one the readers' lane does not take while it is on, and was queued again, with how many parcels it `checked`
  and how many it `left`; its `sync_job_completed` line says `gave_way`. One that checked every
  parcel it took and left lookups due beyond its share says `lookups_left`, and is queued again
  at once. A scheduled run's line also says how many out-for-delivery checks it started while a
  check queued ahead of it waited (`last_mile_first`), how many lookups past its share it checked in idle lanes
  (`spare_lookups`), how many of a scraper release's re-checks it made within its share (`release_checks`), how many parcels due it left to a carrier resting after a rate
  limit or whose reads left no room (`limit_left`), `upkeep` when it did its upkeep
  ([ROUTING.md](ROUTING.md) says when), and the followed lookups it found due (`lookups_due`) with how long, in
  seconds, the longest-waiting of them had been due (`lookup_overdue_s`; not those a carrier's limits held back, and
  absent at the first run to list them since a server's start), as its job's result keeps them for the review's lookups behind schedule.
  The result alone also names the followed parcels, accounts' and lookups', the run found two hours late or more
  (`late_parcels`, up to 20 ids, the longest waiting first), for the review's parcels past their turn;
- `sync_job_completed` (by `job_id`): the job's `SyncSummary` counts
  ([contracts/openapi.json](../contracts/openapi.json)), with what each push channel sent
  (`web`, `native` for the iPhone and Android apps, `link_alert`) beside the
  `notifications_sent` total, and `lane` `readers` when the readers' lane ran it;
- `sync_job_failed`, `sync_job_finish_failed` (by `job_id`), the first with `lane` too. Alert on these. A scheduled
  run whose worker died three times is logged as failed by the next run, with
  `error_type` `WorkerLeaseExpired`;
- `sync_job_handoff` (by `job_id`): at shutdown, whether the job went back to the queue;
- `sync_job_dropped` (by `job_id`): a package job had nothing left to finish, with the
  `reason`: `parcel_deleted` before its check, or `job_withdrawn` when a deletion or a
  carrier change took the job during it. `tracking_sync_audit_skipped` (by `attempt_id`):
  an audit write found its rows deleted with the parcel, or its job's lease gone with a
  deleted or withdrawn job. Neither is a failure;
- `http_request` (by `request_id`, matching Sentry for server errors): `method`, `status`,
  `duration_ms`, the signed-in account's `user_id`, the client's address as `client_ip`
  behind a trusted proxy, and the endpoint as `route`, the path with each id as `/:id` and a
  parcel link as `:link` (there is no `path` field). A failed request
  carries `error_class`; a 502 that wraps an upstream failure also names that failure's
  class in `error_cause`. An OAuth endpoint's refusal names its OAuth error in
  `error_code` (`invalid_grant`, `invalid_request`…). Health checks (`/health`, `/health/live`) and metric scrapes
  (`/api/metrics`) are logged only when they fail. A 5xx is logged at `error`, except
  `/health`'s 503 while the server shuts down, which is `info`;
- `public_lookup` (by `request_id`): how a lookup without an account ended, as
  `public_lookup_total` counts it, or `failed` with the `reason`, the stage it stopped at:
  `input`, `verification` (the browser proof), `allowance`, `amazon` or `saving`. A
  refusal adds its `status`; `error_class` names any failure. It has the `tracking_number`
  and the `carrier` once the request was read;
- `parcel_link_postcode` (by `request_id`): how a postcode the owner of a lookup added
  ended: `accepted`, `refused` (the carrier does not have the parcel for it, or takes none
  for a while), `kept` (the carrier could not be asked: the parcel's checks ask with it),
  `given` (to the tracking service that asked), `limited` (the link's tries for the day are
  spent), `not_asked` or `unknown` (no such link, or a wrong key). It
  has the `carrier` once the link asked for that one, the `tracking_number` and the
  `postcode` once the carrier was asked, and never the link;
- `parcel_link_carrier` (by `request_id`): how a lookup's owner changing its carrier ended:
  `changed`, `unchanged` (the parcel already had those details), `limited` (the day's
  lookups are used up), `unknown` (no such link, or a wrong key) or `failed` with the
  `reason`, the stage it stopped at, as for `public_lookup`. It has the `tracking_number`,
  the `previous_carrier` and the `carrier` once the link was read, and never the link;
- `shop_reading_refused`: a malformed reading of a shop's page for one parcel (a 400): the `platform`
  and `build` of the app that sent it, the `site`, `follow` and `who` of its counter, and as `reason` the
  field and the rule it broke, never what the phone read;
- `carrier_recognition`: the `tracking_number`, how many carriers the Add sheet's recognition asked and which
  (`asked_carriers`, ids in the order asked), whether it asked a `second_batch` because none
  of the first five knew the number, whether FedEx's read started with them (`fedex_head_start`), whether
  FedEx was asked before the next five (`fedex_early`; a head start without it was stopped by the first
  five's answer) and again with the browser confirmations because that read did not answer (`fedex_retried`),
  whether it asked the last resorts once all the others had missed the number (`last_resort`), how many
  knew the number or failed (`unanswered_carriers` names those; `unanswered_failures` gives each one's
  `carrier:why`, from its latest check: its error's kind and reason, such as `challenge:http_403`, the name of an
  error that is not a carrier's, or `timeout` when its batch's time ran out first), and what it settled on (a carrier,
  `choice` or `none`).
- `typo_candidate`: the number of a parcel just added or looked up reads as a digit typed
  twice: leaving out one digit of two identical neighbours gives a number that a
  high-confidence detection rule's check digit accepts while the number as typed passes
  none. It has that rule's `checksum` (`s10` before any other), the `carrier` it points to,
  the `origin`, `account` or `lookup`, and the `first_check`: `unanswered` when it failed or
  found nothing, `answered` when it found scans all the same, and the `tracking_number` as
  typed. Nothing
  is suggested to the reader: it counts how often a "did you mean" would apply;
- `tracking_redetections_queued`: how many parcels were queued for
  a check because a scraper release's catalog now points them to a carrier they never asked
  (`queued`, at most 50 a batch), how many of them for a delivery partner (`handoffs`) and how many
  because they have been filed under no carrier for over 30 days (`late`), how many wait for a
  later batch or their cooldown to end (`waiting`), and how many checks of carriers that space theirs out still held a
  place of the 50 (`paced`) ([ROUTING.md](ROUTING.md)). The carriers a
  `late` check asked stay in the parcel's `routing.late_asks`: one of them found it when the parcel is
  now filed under it;
- `tracking_filed_by_number`: how many parcels of no carrier, which nobody has answered for, that look filed under the
  carrier their number names by the release's rules (`filed`, at most 100 a look);
- `parcel_links_forgotten`: how many expired lookups, and parcels with them, a maintenance
  pass forgot, how many stopped links from accounts it purged and how many alerts of
  finished journeys it ended. `parcel_link_maintenance_failed` when it could not run.
- `parcel_link_alerts_failed`: how many alerts of parcel links a dispatch could not send.
- `peek_ai_model_loaded`: the Peek AI model the server put in place, by `version`, read
  `from` its `database` or, with none stored, from the `code` (`models/peek-ai.json`);
- `peek_ai_call_record`: hourly, how a Peek AI call the server proves on its own parcels
  turned out (`why`, `missed_date`): the latest `cases` it can score, of the last year and
  at most 30, those it was `right` on, and whether it is `made` (30 cases, right at least 8
  times in 10)
  ([ARCHITECTURE.md](ARCHITECTURE.md));
- `peek_ai_estimates_settled`: hourly, how many stored Peek AI estimates gained their
  parcel's arrival or a later check;
- `app_store_lookup_failed` (warning): the App Store did not say which version of the
  iPhone app is out; the server asks again ten minutes later and offers the app until then
  as it last knew.
- `app_store_rating_failed` (warning): too many of the App Store's storefronts
  (`storefronts_failed`) did not give the iPhone app's rating; the landing keeps the rating
  it had and the server asks again half an hour later.
- `app_notice_sent`: an app bug notice went to a device (src/server/appBugNotices.ts), with
  its `device_id` (the account's device, when known), its `build`, the `notice` (`bug` or
  `fixed`) and the `path` that found it: for `bug`, `a` the sweep, `b` its call, `c` a
  parcel's notification; for `fixed`, `fixed` the sweep (once), `open` its call as the app
  opens while it is still on the build (again 6 h after the last at the soonest). `app_notice_failed` (warning) when the send failed; it is not
  tried again. `app_build_record_failed`, `app_notice_switches_failed`,
  `app_notice_sweep_failed` and `app_build_retention_failed` (warnings) when the database
  did not answer.
- `push_delivery_failed`: a notification the push service did not take, by `channel` (`web`
  or `native`) and, for `native`, its `transport` (`apns`, `fcm`,
  `unifiedpush` or `inbox`), with its HTTP `status`, the `reason` APNs or FCM gave (FCM's
  error code, or Google's OAuth error when the service account was refused), or
  `payload_too_large` when a UnifiedPush distributor answered 413 and `non_public_address`
  when its endpoint resolved to an address that is not public, and the `error_type`; never
  the endpoint, keys or token. The scan stays pending and the next dispatch sends it again.
- `client_signature_refused` (warning): a token request from a client that signs, answered without a token: the
  `client`, by its metadata document's address, the `step` (`refused` for its signature, `unreadable` when its document
  or keys can't be read) and the `reason`; never the signature, code or token.
- `push_relay_sent`: a message from another server relayed to an app ([DEPLOYMENT.md](DEPLOYMENT.md)), by
  `transport` (`apns` or `fcm`) and `outcome`: `sent`, `too_large` (sent as the line alone), `expired` when APNs
  or FCM dropped the token, or `limited` and `failed` (warnings) when it didn't take the message; never the endpoint,
  token or server.
- `push_dispatch_skipped` (`reason`: `lease_held`): another server, or a dispatch still
  running here, holds the push dispatch lease ([DEPLOYMENT.md](DEPLOYMENT.md)); the scans
  wait for the next dispatch. Expected while a deploy's two containers overlap.
- `parcel_feedback`: an answer about a parcel, with its `tracking_number`, the `answer`, its `reasons`, what the
  page said of a parcel not received (`page_said`), the `carrier`, where it was `asked` (`page` or `back`, on the way back from the carrier's
  site; `chat` for an assistant's report), `via` an `account` or a `link`, the `app` (`assistant` for a connected
  assistant's `report_tracking_difference`) and the `outcome` as
  `parcel_feedback_total` counts it. The reader's words stay in the table.
  `parcel_feedback_forgotten` says how many old `answers` a maintenance pass deleted, and
  `parcel_feedback_maintenance_failed` that it could not run.
- `shop_import_census`: a shop's read that failed or didn't understand the page, with the page's census as
  the reader counted it (`page`, `host` when off the site, `path` shape, `language`, `width`, `elements`,
  `fingerprint`), the rules whose every selector found nothing (`empty_rules`), the `site`, `platform`,
  `app_build`, `rules_version` and `outcome`; `shop_import_census_failed` when the table didn't take it.
  `shop_import_read_failed`: why the page of such a read didn't load (`reason`, `status`, `code`, and the `host` the
  shop sent it to or where it was slow), for an account's read or a guest's (`who`), never whose.
  `shop_import_sample`: a masked page a reader sent, `why`, its `path` and `fingerprint`, its size and
  the `outcome` (`stored`, or `full` past the day's 200). `shop_pages_forgotten` says how many old `census`
  rows and `samples` a maintenance pass deleted, and `shop_pages_maintenance_failed` that it could not run.
- `tracking_review_forgotten`: how many support `cases` and routing `signals` of numbers no
  parcel follows a maintenance pass deleted. `tracking_review_maintenance_failed` when it
  could not run.
- `push_inbox_forgotten`: how many `notices` a maintenance pass deleted from the Android
  app's inbox after their day. `push_inbox_maintenance_failed` when it could not run.
- `public_allowance`: an overall daily allowance without an account (`kind`: `lookup` or
  `detection`) is `running_out` at 80% or `used_up`, with `used` and `limit`, and for
  `running_out` the `forecast` by the day's end at its pace so far.
  `account_allowance` says the same of the hourly allowance every account shares, at 50%.
  `public_allowance` also warns of `app_refused` (an app's lookup refused because others on
  its address or network used what they share, with `scope` and `platform`) and
  `network_half` (an IPv6 /48 at half its daily allowance, with `used`), once a day per server.
  A `running_out` whose forecast stays under the limit is an info line from each server;
  once the forecast reaches it, and for `used_up`, the state is a warning or error line and
  goes to Sentry once per day or hour, from the first server to claim it in
  `private.allowance_reports`; if the database cannot say, a server reports it.
- `delivery_email` (by `package_id`): how one delivery email ended, with its `stage`, `outcome` and
  `reason`; a refusal by the mail server adds `error_code` and `smtp_status`.
  `delivery_emails_capped` when emails were skipped for a daily allowance,
  `sign_in_sends_failed` (error, with `failed` and Auth's `errors`),
  `sign_in_sends_address_refused` (with `refused`, the sends that Auth's mailer or the mail service
  refused for the address itself) and `outgoing_emails_warning` (warning) from the outgoing email watch, `outgoing_email_watch_failed` when one of its
  looks could not be made, and
  `delivery_email_finish_failed` when an ending could not be recorded: that email stays
  claimed and is not sent again.
- `pickup_reminders_queued`: the reminders of a last day to collect queued in one look, by notification (`push`) and
  by `email`, and the parcels whose carrier is asked again first (`asked`). `pickup_reminders` keeps who was reminded,
  and `pickup_reminder_push_deliveries` each notification's sends.
- `parcel_deleted_soon` (by `package_id`): its owner deleted a parcel for good within a day of adding it, with
  `user_id`, `minutes` since the add, `carrier`, its stored `stage` and how it came in (`added_by`, `unknown` for a
  parcel added before that was kept, with `added_by_assistant` for an assistant's), both read just before the delete,
  never its number. The email checks pair it with a kept
  email that came just before the add: a parcel an email added wrongly.
  `delivery_email_card_failed` (warning, with `error_type`) when the map card could not be
  drawn: the email goes out without its picture.

The logger keeps each field that is a string (cut to 500 characters), a finite number, a
boolean or null, and drops the others. It filters no field by name, so the caller decides
what a line holds: keep new fields scalar and bounded, and leave out user, label, location,
status text, URL, token, cookie and secret data.

## Sentry

The SDK is enabled only when `SENTRY_DSN` is set. Default integrations are on and tracing is
off by default. Outgoing requests carry no `sentry-trace` or `baggage` header
(`tracePropagationTargets: []`): carriers' bot protection refuses a request with `baggage`. Reports keep original errors, their causes and custom fields; `beforeSend`
and `beforeBreadcrumb` shorten addresses and filter upstream request and reply details (below); reports keep tracking numbers.
One unhandled rejection is left out: Playwright's assertion about the worker of an extension built into the browser,
which nothing can catch and no lookup notices.
Sentry's own limits and project-side scrubbing still apply. Automatic lookups wrap each
provider failure in an `AggregateError` so every cause is visible.

- **Titles**: messages are sent without a stack trace (`attachStacktrace: false`), so an
  issue is titled by its message rather than by a minified function name.
- **Grouping**: by component, operation, carrier and error type, and an API request's
  by its method and route and the database call it failed on (`database_operation`: the
  method and path, without query or ids). A database that does
  not answer (`database_code:unreachable`) fails every write at once and is one issue;
  its events' tags name each write. `attempt_id`,
  `job_id`, `request_id`, `tracking_number`, `number_pattern`, `upstream_status`, `database_code` and
  `database_operation` are searchable tags.
- **Source maps**: the server's stay in its image. The browser's are public, beside the
  scripts; see "Browser error reports" below.
- **Crons**: a scheduled run sends an in-progress check-in to the
  `delivery-tracker-sync-daytime` monitor, which runs every 2 minutes around the clock despite
  its name, then `ok` or `error` with its duration in seconds. A run handed over at a deploy
  keeps its check-in. The first check-in also sends the monitor's settings (schedule, 20
  minutes of margin, 30 minutes of maximum runtime), which overwrite edits made in Sentry:
  change them in `SCHEDULED_SYNC_MONITOR`. Runs follow one another rather than the clock and
  send nothing between their first and last check-ins, so the margin covers a run slowed by a
  carrier and one handed over at a deploy that waits behind the readers' checks the new server
  takes first. Runs never overlap, so a stuck run holds the queue: Sentry reports it as missed
  once no check-in has come for 20 minutes past the next even minute, and as timed out after
  30. A run whose worker died three times is failed by the next claim; the next run closes
  its check-in as `error` before opening its own, so the monitor alerts. Each reclaim
  before that was reported.
- **Background work**: each run of the sync worker, the scheduler, the friendship,
  email-added and assistant-added notifications, the pickup reminders and the review queue replay has Sentry scopes
  and a trace of its own (`inBackgroundScope`). A request that wakes a worker leaves its
  transaction, headers, tags, user and trace out of the worker's reports. Their transaction and
  `background_job` tag name the work: `sync-worker`, `sync-scheduler`, `friendship-notifications`,
  `email-added-notifications`, `assistant-added-notifications`, `pickup-reminders` or `review-queues`.
- **Alerts**: notify on new issues and regressions in `production`, and keep the Cron
  alerts. Avoid "more than 0 times in 5 minutes" rules: they fire on every failed check.
- **Incidents**: carrier and provider outages open once, from thresholds computed in
  Postgres, and remind every six hours while they last. A provider's lookups open one when more
  than half of at least 10 in 24 hours failed, or when every lookup since its last answer failed,
  4 or more over 2 hours or more for two parcels or more (a breaker that lets about one probe an hour
  through, or a day of answers before the outage, keeps the rate low). A lookup counts by its final outcome,
  its browser or proxy step included. A recovery is only logged and counted, and so is a
  direct step's incident: its failures say little while the lookup's next step answers. A
  carrier's site down for every parcel is shown to its readers too ([ROUTING.md](ROUTING.md)), and an incident whose
  latest failure is the carrier's own answer that its tracking is unavailable (`carrier_unavailable`, as CTT Express's
  "Invalid token.", or `maintenance_page`) is titled as the carrier's outage, not as a failing lookup. Incidents
  whose latest failure is the tracking proxy refusing its account (402 or 407) are one issue for every carrier, as
  one proxy outage fails them all at once. See [ops/sentry](../ops/sentry/README.md).
- **Review signals**: routing signals, sync anomalies, health recoveries and direct-step
  incidents open no issue;
  see [Review signals](#review-signals).
- **Push deliveries**: a send the push service refuses, other than for a subscription that is
  gone, is retried by the next dispatch (a UnifiedPush device after its wait,
  [ARCHITECTURE.md](ARCHITECTURE.md)), so a dispatch with failed deliveries is only logged.
  While every dispatch keeps failing some, it is reported 1, 2, 3, 4, 8, 16… dispatches after
  the first. A UnifiedPush distributor's own failure (5xx, as ntfy's 507 while the phone's app
  is not connected, or 401 and 403, as an ntfy that lets nobody write to the phone) is that
  phone's: it is logged and counted, and never reported. A 403 of Peek's relay is this server's
  signature, and counts. A channel that cannot dispatch at all
  is reported at once, and so is a dispatch that could not take or keep its lease
  (`WorkerLeaseLost`).
- **Input requirements**: requests for a postcode or other tracking input stay in logs
  and breadcrumbs without opening Sentry issues. Each lookup made with a postcode the
  owner supplied for a provider logs `provider_input_lookup` with its result.
- **Database outages**: when the database does not answer (`database_code:unreachable`), or
  its gateway answers 502, 503 or 504, the sync worker's claims, the scheduler and the
  friendship and email-added notifications keep it in the logs. The sync worker reports it once its claims
  have failed for two minutes, and again each time the outage has doubled. A claim the
  database refuses is also reported at once. The scheduler and the friendship and
  email-added notifications report refusals only. Work that is running when the database goes away
  still reports its own failed writes.
- **Allowances without an account**: `component:public-allowance` warns once a day when
  an overall allowance is 80% used and the day's pace so far uses it up before midnight,
  and reports an error when it is used up: every visitor without an account is then
  refused until midnight UTC. One issue per allowance and state. The warning's `forecast`
  is the use by midnight at the day's pace so far, and `used_up_at` when it runs out;
  `impact` says the same. A day that lasts at its pace stays in the logs.
  `allowance_state:app_refused` and `network_half` are the signs to give app installs their
  own allowance (`PUBLIC_LOOKUPS_BY_INSTALL`, [DEPLOYMENT.md](DEPLOYMENT.md)): a warning
  once a day per server, one issue each. An address's allowance counts as shared only when
  the refused install proved itself, as it then had lookups of its own left. Any other app,
  every Android one while its attestation only logs, may have used them all itself: that
  refusal is only counted, in `public_lookup_total{outcome="limited_daily"}`, and there is
  nothing to do unless `public_lookups_per_client` says that many clients reach the limit.
- **Outgoing emails**: `component:outgoing-email` (src/server/email/limits.ts) has one issue
  per `email_limit`, reported at most once an hour by each server, with the counts in its
  `outgoing_email` context and never an address. Errors: `service_cap` and `account_cap` when
  delivery emails were skipped at Peek's caps, `smtp` when the mail service refused one
  (`smtp_status`, `error_code`), and `sign_in_send` when Auth could not send sign-in codes:
  every ten minutes the server reads Auth's failed sends (5xx on its email paths) from Loki
  (`LOKI_URL`), with Auth's own words in `errors`, without the addresses they quote. A send refused for
  the reader's address itself, made up or mistyped, is the sender's typo: it is logged, not reported. The
  mail service refuses it (Resend's "Invalid `to` field", as for an example.com address, its "Invalid
  recipient address", or SMTP's 5.1.1–5.1.3 and 5.1.10), or Auth's own mailer does ("invalid address").
  Where Auth checks addresses itself before it sends ([AUTHENTICATION.md](AUTHENTICATION.md)), it refuses
  most of these with a 400, which the server doesn't read: a mailbox that doesn't exist still comes here. A warning, `day_warning`, once on a UTC day
  whose delivery emails and sign-in codes together pass `OUTGOING_EMAILS_WARNING_PER_DAY`
  (default 80, under the free plan's 100 a day), or whose emails of the one kind
  `OUTGOING_EMAILS_WARNING_COUNTS` names do, as `counted` says: a server started after the
  line was passed stays quiet unless it was passed in its first look's reach.
- **Allowances for accounts**: `component:account-allowance` warns once an hour when the
  allowance every account shares is half used and the hour's pace uses it up before the
  hour is over, and reports an error when it is used up: every account is then refused
  until the next hour (UTC). Many new accounts at their daily limit in
  `private.account_tracking_usage` point to accounts made for scraping.
- **Routing decisions**: see [ROUTING.md](ROUTING.md).

### Upstream HTTP diagnostics

Rejected responses from `fetchBounded` carry `UpstreamHttpError.diagnostics`. Sentry's
`upstream_http` context keeps part of it, before fallback:

- content type, status text, server header, request/correlation IDs and `Retry-After`;
- recognized body signatures and error codes, plus the body-text excerpt the logs keep;
- the reply headers that name a protection (`cf-mitigated`, `x-amzn-waf-action`, `x-datadome`,
  `x-cache`, `via`), and the request's method, address and timeout.

Other headers, cookies and the request body are left out. Like the rest of a report, its
addresses are shortened as described below.

Body inspection stops after 8 KiB or 200 ms. `body_read` says whether the body was
complete, empty, truncated, timed out, unreadable or skipped as binary. `body_signals` are
hints, not proof: a bare 403 or `access_denied` doesn't identify an anti-bot vendor.
Request IDs and excerpts don't affect grouping.

### What Sentry reports keep

A report names its parcel by its number and the number's shape, in the `tracking_number` and
`number_pattern` tags and the operation context, and an API request's report names the
signed-in account (`user.id`). Find a parcel's reports by its number, its `attempt_id` or its
`job_id`.

- **Access values** read `[Filtered]` anywhere in a report or breadcrumb: a field, header,
  query parameter or cookie named after a key, token, secret, password, session, signature or
  cookie, at any depth and through causes and nested errors; the same names in text
  (`api_key=…`, `"token":"…"`, a hidden form field); a bearer or basic authorization; and
  Peek's own tokens.
- **A house number and the postcode beside it**, as a trans-o-flex parcel's form, link and
  lookup carry them, read `[Filtered]` in the same places.
- **Addresses** stay whole but for their user and password and their fragment, where sign-in
  tokens travel. A shared parcel's link id and an invite's id read `:id`, and the query of an
  unsubscribe or invite link is filtered, as is the code of a carrier's short link that opens its
  parcel (Budbee's `bdb.ee/<code>`).
- **The links a reader or an email brings** are followed without leaving their addresses in a
  report (`withoutRequestTrail`).
- **Error fields** keep the upstream request and reply the scraper's errors carry (`request`,
  `diagnostics`), which the scraper strips of credentials; `upstream_http` summarizes them.
- **Breadcrumbs** drop the console's copy of a log line's arguments; the line itself stays.
- **Incoming requests** keep their address, query, headers, body and the client's address
  (`dataCollection.userInfo`), less the access values. Cookies hold sessions only and stay
  out. A route whose address or body carries a capability leaves the request out.

From a report back to its parcel, follow `attempt_id` or `job_id` to Postgres.

### Browser error reports

Pages report their own errors to the same project, with the server's release and
environment, which the server writes into each page's `error-reports` meta tag. Only a
production server with `SENTRY_DSN` writes it: development, CI's servers and forks
without a DSN report nothing.

- **Loading**: `instrumentation-client.ts` listens for uncaught errors and unhandled
  rejections before the app renders, and the error screen hands over what it catches.
  Sentry's SDK is a chunk of its own that loads only once a page has an error to report;
  the first ten wait for it. Most visits never download it.
- **Quiet**: an error is reported only when its stack runs through the site's `/_next/`
  scripts and through no extension's code. Failed and aborted requests, cancelled
  navigations, scripts that did not load (the page reloads for those,
  [DEPLOYMENT.md](DEPLOYMENT.md)) and `ResizeObserver` loops are dropped
  (`IGNORED_ERRORS` in `src/lib/errorReporter.ts`), so is a repeat of the last report,
  and a page sends five reports at most. An error rendered on the server reaches the page with only
  a `digest`: the server reported it. No tracing, replay or breadcrumbs.
- **Translated pages**: a browser translating the page, or an extension, swaps the text
  React wrote for nodes of its own. From before the app renders, React's later changes
  around those nodes land as near as the page allows (`src/lib/pageTranslation.ts`)
  instead of throwing a `NotFoundError` that would bring up the error screen.
- **No `performance`**: Firefox with `dom.enable_performance` off gives `performance` as
  null, and React's scheduler would throw before the page starts. Such a browser gets a
  stand-in clock from `Date.now()` before React loads (`src/lib/performanceStandIn.ts`).
- **No `AbortSignal.any`**: Safari before 17.4, Chrome before 116 and Firefox before 124
  lack it, and every request uses it. Such a browser gets a stand-in at the same moment
  (`src/lib/abortSignalStandIn.ts`). `e2e/older-browser.spec.ts` opens the deliveries
  without what the oldest browsers the site is built for lack.
- **Pages drawn again**: when something changes a page's text before React starts, React
  reports error 418 and draws the whole page again. Cloudflare does so to an email address
  outside `email_off` comments (`src/guides/emails.tsx`), an iPhone to a phone number
  without the layout's `format-detection` tag. Sentry's inbound filter for hydration errors
  drops these reports, so no issue tells: the project's Stats page counts them as filtered.
- **Through the site**: the SDK posts to `/api/errors` (Sentry's `tunnel`), so the CSP
  names no other host and blockers leave reports alone. The route forwards a report only
  to the project of `SENTRY_DSN`, with the browser's address as the user's
  (`user.ip_address`) and without its cookies or headers. It
  takes 64 KiB at most, 10 reports per client network and 60 from all browsers every 10
  minutes, and passes Sentry's rate limits back. A crawler's report, as its user agent
  names one, is answered without going further, so crawlers leave the 60 to readers; its
  request line carries `error_code` `crawler`. `browser_errors_refused` (with Sentry's
  `upstream_status`) and `browser_errors_forward_failed` log what Sentry did not take.
- **What they keep**: the error, its causes and stack, the page's address with its query,
  the browser's user agent and referrer, and the messages' wording, numbers and email
  addresses included. Access values and fragments are filtered, and parcel link ids read
  `:id`, as on the server.
- **Source maps** are served beside the scripts (`productionBrowserSourceMaps`): the
  source is public. Sentry fetches them by the frames' addresses; the service worker
  leaves them out. A tab left open across a deploy reports scripts the new image no
  longer serves, so its frames stay minified.

To check after a deploy: a page's source has the `error-reports` meta tag, and an empty
POST to `/api/errors` answers 400 (404 where reports are off). Then, in a production
page's console:

```js
const at = `${location.origin}/_next/static/chunks/check.js`;
const error = Object.assign(new Error('Browser report check'), { stack: `Error: Browser report check\n    at ${at}:1:1` });
dispatchEvent(new ErrorEvent('error', { error, filename: at }));
```

The network panel shows `/api/errors` answering 204, and the issue appears in Sentry
with `sdk.name:sentry.javascript.browser`. An error thrown from the console itself is
not reported: its stack is not the site's. A real issue's frames should show the
original source; a source map processing error on the event means Sentry could not
fetch the scripts or their maps.

### App crash reports

The iPhone, iPad and Mac app and Google Play's Android app report their crashes to the same
project, with Sentry's Cocoa SDK (`ios/PeekDeliveryTracker/CrashReports.swift`) and its
Android SDK (`android/app/src/play/…/platform/CrashReports.kt`), and nothing else: no caught
errors, hangs or ANRs, sessions, tracing, breadcrumbs, screenshots or view hierarchies. The
SDK writes a crash down on the device and sends it the next time the app opens. A new crash
is a new issue in `production`, so the alerts above notify it. On Android only uncaught Java
and Kotlin exceptions are reported, not crashes in native code. F-Droid's build has no Sentry
and reports nothing.

- **Which builds**: only one whose settings set `SDT_CRASH_REPORTS_DSN` to the project's DSN,
  its `//` written `/$()/`: `ios/Configuration/Local.xcconfig`, or for an Android release the
  xcconfig `peek.releaseXcconfig` names. Release builds report to `production`. A Debug build
  reports to `development`, and only when launched with `-PeekCrashReports YES` on iOS or
  built with `-Ppeek.crashReports=true` on Android. Tests and the Android benchmarks never
  start the SDK.
- **What a report keeps** (`scrubbed`, covered by `CrashReportsTests` and the Android
  `CrashReportsTest`): the exceptions, threads and loaded images, with paths from the `.app`
  on and no registers; the device's model, family and architecture, and its maker on
  Android; the system's name, version and build; the app's version and build. An exception's
  message stays only when it is the runtime's own: on iOS the SDK's mach or signal code, one
  of Swift's runtime messages (`Fatal error: Index out of range`), the SDK's diagnosis of a
  bad memory access (`Stack overflow`) or UIKit's sentence on a popover that lost its place,
  without the popover's address; on Android one of ART's, Java's or Kotlin's (`Index 3 out
  of bounds for length 2`), or the component of a component that failed to start (`Unable to
  start activity ComponentInfo{…}`). A message written in the app, or any other exception's
  reason, could quote a parcel. The only tag kept is `popover`, on iPhone, iPad and Mac:
  which of the popovers `CrashReports.Popover` lists opened last, not whether it is still
  open. `sendDefaultPii` is off and the report's user is emptied, so it carries no
  installation id and Sentry keeps no IP address. Sentry would still place the report by the
  connection's address; the report's empty place (`user.geo`) stops it.
- **Symbols**: `scripts/upload-app-symbols.sh` sends an archive's dSYMs, or an Android
  release's R8 mapping (`android/app/build/outputs/mapping/playRelease`, with the
  `mapping-id` the release names), to Sentry, so frames name the app's functions. It reads
  `SENTRY_AUTH_TOKEN` and `SENTRY_PROJECT` from `~/.config/sentry/peek-app-symbols.env` (mode
  600, never committed) when that file exists, else from the environment. The token is the
  organization token "Peek app symbols upload" (scope `org:ci`, the one debug-file uploads
  need). `scripts/upload-ios-app.sh` runs it after each archive that sends crash reports; run
  it by hand for a Mac archive and for each bundle sent to Google Play.
- **Privacy answers**: Crash Data, not linked to the user, for app functionality
  ([docs/app-store](app-store/README.md)); on Google Play, Crash logs, collected and not
  shared, for app functionality and analytics ([docs/google-play](google-play/README.md)).

To check on iOS: a Debug build launched with `-PeekCrashReports YES -PeekCrashTest
stackOverflow` (or `unwrapNil`, or `popover`) crashes two seconds after launch. Launched
again with `-PeekCrashReports YES`, it sends the report, and the issue appears with
`sdk.name:sentry.cocoa` and `environment:development`. On Android: a debug build made with
`-Ppeek.crashReports=true` and opened with `adb shell am start -n
com.plhery.peekdeliverytracker/.MainActivity --es PeekCrashTest stackOverflow` (or
`nullValue`) crashes two seconds later; opened again, it sends the report, with
`sdk.name:sentry.java.android`.

## Metrics

Expected JD browser-matcher abstentions remain in the scheduled health samples and
`metrics.verification_abstentions`, hourly counts with 24-hour retention. The carrier
dashboard shows them separately; they count toward neither an outage nor recovery.
Other lookup failures still open health incidents.

An inconclusive answer from a carrier asked whether it holds a parcel not yet its own takes no
health sample: a delivery partner before the handover, a carrier detection or a provider names,
or the carrier the parcel is filed under until it has answered for the number. Its server errors,
429s and failed captures still count ([trackingHealth.ts](../src/server/trackingHealth.ts),
[trackingAudit.ts](../src/server/trackingAudit.ts)).

The host [step recorder](../src/server/stepRecorder.ts) turns each adapter step into
metrics. Steps are declared per carrier in the scraper's `carrier.json` (`direct`, `retry`,
`trawl`, `browser`…). `phase:total` is one runner invocation, not the whole refresh. Filter
by one phase when counting attempts; summing phases double-counts.

**Sentry metrics**, which work with tracing off:
- `tracking.scrape.duration` (ms) and `tracking.scrape.attempts`, tagged `carrier`,
  `phase`, `outcome`, `error_type`. `outcome` reads as on the `tracking_scrape` line, so
  `outcome:error` counts failures and leaves out answers about the number and our own pacing's refusals;
- `tracking.scrape.fallbacks`, with `from_phase` and `to_phase`;
- `tracking.provider_input`, tagged `provider` and `step`, as `provider_input_total` below;
- `tracking.checksum_rejection`, tagged `carrier` and `rule`, as
  `carrier_checksum_rejection_total` below, each in a trace of its own;
- `tracking.typo_candidate`, tagged `checksum`, `carrier`, `origin` and `first_check`, as
  `typo_candidate_total` below, each in a trace of its own.

Import [the Scraper Health dashboard](../ops/sentry/scraper-health-dashboard.json) and set
your project ID.

A step failure is recorded immediately, but the `transport_fallback` warning is sent when
the recovery step completes. An interrupted recovery may never send it. A step that falls
back from an answer (China Post's prompt for phone digits, DPD Germany placing a parcel
abroad) sends none; the fallback is still counted.

**Prometheus** metrics are served at `GET /api/metrics` when `METRICS_TOKEN` (16+ chars) is
set, sent as a bearer token. Labels never contain tracking data, link ids or client
addresses.
Every deploy restarts the counters, so a new series is served at 0 on its first scrape and
counts from the next one. `increase()` then still sees an event that happens once per
container.
A step or lookup `outcome`, and a fallback's `reason`, is `ok` or the scraper's error kind
(`not_found`, `rate_limited`, `transport`…). A provider with no history for the number yet,
or a carrier's tracking that does not know the item or withholds its scans (`tracking_withheld`),
is `no_history` rather than `indeterminate`, as routing and health monitoring count it, and a carrier's status alone that
the check set aside is `summary_only`. A step that hands the parcel to
the group's unit abroad (DPD Germany placing it in France) is `handed_off`, and one our own pacing refused before any
request (`reason` `self_paced`, Correios's few reads in ten minutes) is `paced`, so `rate_limited` is the carrier's
own refusal. The dashboard's failure panels leave these answers out.

| Series | Answers |
| --- | --- |
| `carrier_step_duration_seconds` (carrier, step, outcome) | How long each step takes |
| `carrier_step_total` (+ error_type, reason) | Which step fails, and how. `reason` is the scraper's code for why (`verification_refused`, `portal_not_found`), `none` without one |
| `carrier_lookup_total` (carrier, final_step, outcome, attempts, reason, purpose) | Which step served the result, after how many attempts, and why the last one failed. `purpose` is `recognition` for asking a carrier whether it knows a number filed under another carrier or none (the Add sheet's and a check's recognition, by HTTP or in a browser), `tracking` otherwise: a carrier's `not_found` among `tracking` lookups counts the parcels filed under it |
| `braspress_cpf_lookup_total` (outcome) | Braspress lookups, each by the CPF typed as the number: `found` (a shipment), `not_found`, `refused` (not a CPF, or one Braspress refused) or `failed`. The carrier dashboard's "Braspress by CPF" row draws it |
| `carrier_fallback_total` (from_step, to_step, reason) | How often recovery is needed |
| `carrier_recovery_total` (carrier, from_step, to_step, reason, outcome) | Whether each completed recovery step returned history or failed again |
| `carrier_status_mapping_total` (carrier, stage_source) | Share of events mapped explicitly, by wording, or not at all |
| `carrier_detection_total` (result) | Detection confidence served to clients |
| `carrier_refresh_total` (carrier, served_by, outcome) | Who served each refresh: `adapter`, `other_adapter`, `provider` or `none`, and how it ended: `updated` (a new scan or stage), `unchanged`, `waiting`, `error`, `refused` (the number or its details are the owner's to correct) or `superseded`. A `skipped` check asked nobody and is not counted |
| `tracking_routing_signal_total` (signal, carrier, subject) | Routing signals for the review: `subject` is the carrier the signal is about, `uncatalogued` for a name a provider gave |
| `tracking_provider_limited_total` (provider) | Lookups a universal provider's hourly allowance turned away (`provider_limited`, [ROUTING.md](ROUTING.md)): the check or the Add asked the next provider |
| `tracking_provider_refused_total` (provider, reason) | A universal provider refused the server: `challenge` or `rate_limited` (17TRACK), each halving its limit for six hours; `blocked`, a provider found refusing whatever it is asked. **Peek tracker refusing** |
| `tracking_provider_hourly_limit` (provider) | The hourly limit the latest lease of each provider stated, halved while it slows down after a refusal |
| `tracking_sync_anomaly_total` (carrier, anomaly) | Suspicious decisions of checks, by anomaly code |
| `tracking_health_incident_total` (kind, subject, state) | Health incidents that opened or still fail six hours on (`open`), `recovered`, or `closed` with no sample in 24 hours, quiet for 6 hours after an answer, a direct step the carrier has not run for six hours, or direct failures whose checks all answered (a direct failure whose check answered counts toward no incident) |
| `scheduled_sync_gave_way_total` (to) | Scheduled runs that stopped for an `account`'s or a `lookup`'s check queued ahead of them, with the readers' lane on only one it does not take. Routine while lookups are opened and added: the parcels a stopped run left keep their place in the next, the longest due first. Whether checks fall behind shows in `scheduled_sync_overdue_seconds` |
| `scheduled_sync_due` (kind) | Parcels the latest scheduled run found due when it started: an `account`'s, a `lookup`, or an `unfollowed` lookup filed under no carrier and followed by nobody. A kind shows no value when the run could not list it, or when no run has started for 15 minutes |
| `scheduled_sync_overdue_seconds` (kind) | How long the longest-waiting of those parcels had been due, to the minute. A lookup checked late shows here before its check. A parcel whose wait for its sources' turn a scraper release ended has been due since the server started. One the run before found not due, such as a lookup whose link was just opened or the parcels of an account whose owner came back, has been due since that run at most, until its check: the first run since a server's start that could list the kind, with none before it, shows no value. One of the first two kinds that its carrier's limits held back has the next measure |
| `scheduled_sync_held_overdue_seconds` (carrier) | How long the longest-waiting due parcel, an account's or a followed lookup, that its carrier's limits held back had been due: due while the carrier rested, gave a run one parcel or had no read left ([ROUTING.md](ROUTING.md)), until its check. It is that carrier's pace, not a run's delay. No value when none was, when the run could not list the followed lookups or was the first to since the server's start, or when no run has started for 15 minutes |
| `scheduled_checks_stopped` (kind) | Parcels the latest scheduled run listed and no longer checks: an `account`'s or a followed `lookup` whose carrier wrote its delivery in advance for a day over 30 days ago, with no real scan since ([ROUTING.md](ROUTING.md)). The usage dashboard's "Written in advance: parcels Peek stopped checking" panel draws it. A kind shows no value when the run could not list it, or when no run has started for 15 minutes |
| `sync_jobs_queued` (kind) | Checks waiting for the sync worker, read from the queue at each scrape where the worker runs: an `account`'s, a `lookup`'s, the `scheduled` run, or a scraper `release`'s re-check |
| `sync_jobs_oldest_wait_seconds` (kind) | How long the oldest of those checks has waited since it was queued |
| `carrier_checksum_rejection_total` (carrier, rule) | Parcels a carrier's own lookup first confirmed although detection had left that carrier out on a failed check digit. `rule` is the failing rule's id in the scraper's `carrier.json` |
| `typo_candidate_total` (checksum, carrier, origin, first_check) | Parcels just added whose number reads as a digit typed twice, by whether their first check found scans, as the `typo_candidate` line says |
| `public_lookup_total` (outcome) | Lookups without an account: `created`, `reused` (the number was already stored), `limited_burst`, `limited_daily` (the client's day is used up), `limited_network` (its IPv6 /48's day), `limited_global` |
| `public_detection_total` (outcome) | Detections without an account that needed a carrier's answer: `asked`, or refused first as `limited_burst`, `limited_daily` or `limited_global` |
| `native_verification_total` (kind, outcome, reason, platform) | App Attest and Android attestation checks, as the `native_verification` log line names them; `reason` is `none` when there is nothing to explain, and an Android key's verdict when it is verified, limited or ignored |
| `android_attestation_total` (key, play, mode) | Android key registrations by what the key attestation gave (`strong`, `basic` or its failure) and the Play Integrity token (`strong`, `basic`, its failure, `absent` or `unconfigured`), in `log` or `enforce` mode |
| `lookup_proof_total` (kind, proof, client) | What let a `lookup` or `detection` without an account through: `app_attest`, `key_attestation` or `play_integrity` (Android), `turnstile` (a browser proof) or `none` (no verification configured), or that it was `refused`; and who sent it: `agent` (a browser that says it is automated: Cloudflare Browser Run's headers, a Web Bot Auth signature, headless Chrome), `muse` (Chrome on Windows or Linux on the networks Meta's Muse browses from, or its second try from elsewhere), `linux_chrome` (any other Chrome on desktop Linux, which most automated visitors on cloud hosts use) or `other`. Grafana's refusals by automated browsers are the first three, the others hold the readers |
| `automated_browsers_refused_total` (rule) | Automated browsers turned away beside the browser check, by rule ([`automatedBrowsers.ts`](../src/server/automatedBrowsers.ts)): no proof for one that says so in its headers (`declared`) or to the page (`webdriver`), or for Linux Chrome with the screen only one has (`linux_screen`), and Muse's lookup made again from another network (`second_try`). The usage dashboard's "Automated browsers turned away" panel draws it. No alert |
| `personal_agent_document_total` (agent) | Reads of `/.well-known/poppy.json`, by Meta's Muse (`muse`) or anyone else (`other`). The usage dashboard's "Muse: led to the MCP server" panel draws them beside the tool calls of the accounts that connected it (`assistant_tool_calls_total{assistant="muse"}`) |
| `personal_agent_sign_ins_total` (agent, step) | Sign-ins to Peek that personal agents start (clients that sign their token requests, [ARCHITECTURE.md](ARCHITECTURE.md)), by Meta's Muse (`muse`) or another (`other`): the consent page `opened`, each time it opens, `allowed` or `declined` there, `connected` once the agent takes its tokens, `refused` for a signature Peek doesn't take, `unreadable` while the agent's document or keys can't be read. The usage dashboard's "Personal agents: signing in to Peek" panel draws them |
| `track_address_total` | Visits to `/track/<number>`, by people, assistants and robots alike, never with the number |
| `public_parcel_read_total` (outcome) | Reads of a parcel link: `ok`, `not_found` or `stopped` (its sharing was stopped) |
| `peek_ai_served_total` (says) | Parcels served with a Peek AI estimate, by what it says (`not_today`, `by_time`, `by_day`…), each counted once a day for each call however often a list left open asks for it: zero while the routes have no model |
| `country_line_served_total` (end) | Parcels served to an app or a parcel's link with an end of their journey no scan names, as a country, each counted once a day and end: `start` (China), `end` (the country the parcel goes to) or `both` ([`countryLine.ts`](../src/server/countryLine.ts)). The usage dashboard draws them |
| `pickup_point_ahead_served_total` (carrier) | Parcels served to an app or a parcel's link with the pickup point they are still on their way to, which the page names in its details (a line without a button), each counted once a day, by its carrier ([`pointAhead.ts`](../src/server/pointAhead.ts)). Not split by platform: the server counts it, so the apps already installed count too. The usage dashboard's "Parcels on their way shown with their pickup point, per day, by carrier" panel draws them |
| `delivery_town_served_total` (from) | Delivered parcels served to an app or a parcel's link with their delivery in a town its scan doesn't name, each counted once a day and origin of the town: `round`, that of the parcel's last round, missed attempt or wait at a pickup point, or `address`, that of the address its carrier gives, for its owner alone ([`deliveryTown.ts`](../src/server/deliveryTown.ts)). The usage dashboard draws them |
| `parcel_map_served_total` (map, carrier) | Parcels served to an app or a parcel's link that moved in the last week, each counted once a day, by what their map has to draw: `town`, `country` (countries alone) or `none`, which leaves the card and the page without a map ([`placesServed.ts`](../src/server/placesServed.ts)). The usage dashboard draws them with the share without a map |
| `scan_place_served_total` (place, carrier) | The scans of the last week on those parcels, each once per server process, by where the map draws them: `town`, `country`, `unread` (names a place the gazetteer doesn't find) or `none` (names none), and by the carrier whose words they are (the parcel's for a universal provider's copy). The usage dashboard draws the last two |
| `place_country_implausible_total` (carrier) | Scans served whose words name a country the parcel could not have reached and left in the time between the scans around it (a region's code after a comma read as a country, as "EXAMPLE TOWN, BO" between scans in Italy), which the passport then doesn't count (`writtenPlaces` in [`eventPlaces.ts`](../src/server/eventPlaces.ts)): each scan once per server process, by the carrier whose words they are (the parcel's for a universal provider's copy). No alert |
| `rest_deferred_checks_total` (carrier) | Scheduled checks of a parcel whose own carrier was resting after a spell of refusals (USPS, or Royal Mail after a 429 that names a wait, [`carrierRests.ts`](../src/server/carrierRests.ts)), deferred to the rest's end without asking a universal provider: each a round of provider requests not sent ([ROUTING.md](ROUTING.md)). The carrier dashboard's "Checks a carrier's rest kept from the providers, per day" panel draws it. No alert |
| `carrier_rate_limit_waits_total` (carrier, check) | Checks that left a parcel's carrier unasked for the parcel's own wait after that carrier's 429, 15 minutes or the wait the carrier named, once a check, `scheduled` or `asked` (opened, added, refreshed); each also logs `rate_limit_awaited` ([ROUTING.md](ROUTING.md)). The carrier dashboard's "Checks a carrier's 429 left it unasked, hourly" panel shows it |
| `first_check_refusals_total` (carrier, reason, outcome) | Parcels whose own carrier met their first ask with a 429 (`rate_limit`), or whose carrier, or one recognition asked, didn't answer it or showed a bot check (`no_answer`), or that a universal provider, given as the carrier, could not be asked about as it was resting (`rested`), while nothing had answered for them: `due` when the first check that asks it again, at the end of its wait or rest or ten minutes later, is set, then what the check that settled it gave: `scans`, `no_scans`, `refused` (another 429), `failed` (another failure, or a provider that still could not be asked), or `sooner` when someone asked for a check before the schedule's ([ROUTING.md](ROUTING.md)). The carrier dashboard's "New parcels whose carrier refused or failed the first check, per day" panel draws it. No alert |
| `early_answers_total` (outcome, shown) | First checks of lookups without an account that kept their carrier's answer for the page while they asked others ([ROUTING.md](ROUTING.md), "The first answer, early"), by whether a page in sight showed it (`yes`, `no`) and what the check's end made of it: `same`, `more` scans under the same status, `newer` (a later scan brought another status), `changed` (another status without one) or `lost` (nothing left of it). The usage dashboard's "How soon a new parcel shows news" row draws them. No alert |
| `early_answer_lead_seconds` | How long before the check's end a page could read that answer, for those a page showed. Drawn in the same row. No alert |
| `handover_origin_final_total` (carrier, partner, stage, outcome) | Checks of a handed-over parcel whose earlier carrier read it delivered or returned and its partner did not: `handed_back` when the partner held no row of it and the earlier carrier answers again, `kept` when it holds rows; each also logs `handover_origin_final` ([ROUTING.md](ROUTING.md)) |
| `silent_partner_asks_total` (carrier, partner, outcome) | Asks of a handed-over parcel's earlier carrier because its partner has shown no scan for 5 days ([ROUTING.md](ROUTING.md)): `delivered`, `returned` or `news` when it told such a scan, or another, later than everything the parcel held, `nothing`, or `failed`; each also logs `silent_partner_ask` |
| `parcel_claim_total` (outcome) | Links kept after sign-in: `kept`, `already`, `quota`, `unavailable` |
| `assistant_tool_calls_total` (assistant, tool, outcome) | Tool calls from connected assistants: each MCP tool, and the routes a token reaches, `GET /api/parcels` as `api_parcels`, `GET /api/orders` as `api_orders`, `POST /api/orders` as `api_keep_order` and `POST /api/orders/{id}/number` as `api_order_number`, by the kind of assistant, read from where its sign-in returned to ([family.ts](../src/server/assistants/family.ts): `claude`, `chatgpt`, `google`, `le_chat`, `muse`, `home_assistant`, `local` for an app on the user's computer, `personal` for a personal token, `other`), and `ok`, `empty` (a list or a search that found nothing), `refused` (the tool's own refusal), `invalid` (arguments its schema doesn't take), `scope` (outside the token's scopes) or `failed` (a fault of Peek's, which Sentry gets too). A request whose token or query is refused names no assistant and is not counted |
| `refresh_held_total` (via, reason) | Parcels a refresh by hand left as they were ([ROUTING.md](ROUTING.md)): from the account's apps (`account`), a lookup's owner on its link (`link`) or an assistant's `check_parcel` (`assistant`), because it was checked in the last 2 minutes (`recent`) or, after 30 checks by refreshes in 24 hours, in the last hour (`daily`). A parcel the schedule never checks is not counted. The usage dashboard's "Refreshes left as they were" panel draws it |
| `shop_import_settings_total` (platform, who) | Asks for the shops an account or a guest can import from (`GET /api/account/shop-import`, `GET /api/public/shop-import`), which the apps make as they show Import from shops. `who` on each shop counter: `account` or `guest` |
| `shop_import_parcels_added_total` (shop, site, follow, platform, who) | Parcels added from a shop's site, by who follows them: `server` (Amazon's or Temu's share link), `phone` (Amazon's own delivery without a link, read by the phone) or `carrier` |
| `shop_import_reads_total` (shop, site, outcome, platform, who) | How the phone's reads of a shop's site ended: `read`, `nothing`, `not_understood` (the rules didn't match the page), `signed_out`, `check`, `disconnected`, `failed` |
| `shop_import_read_failures_total` (shop, site, reason, platform, who) | Why the page of a read that ended `failed` or `not_understood` didn't load: `slow` (its 30 seconds were up), `http` (an error page), `network`, `off_site` (the shop sent it off its site), `crashed` or `no_page` (the web view gone or never there). A read whose page loaded and wasn't recognised counts none |
| `shop_import_readings_total` (shop, site, follow, outcome, who) | Readings for one parcel (`POST /api/packages/{id}/shop-reading`, a guest's `POST /api/public/parcels/{linkId}/shop-reading`): `stored`, `carrier` (its carrier follows it), `paused`, `malformed` (a 400; the log line `shop_reading_refused` says why) or `not_found` |
| `shop_import_returns_total` (shop, site, step, who) | Returns to a shop its orders page told of, for parcels added from it, each step once: `started`, `back` (the shop has it) or `called_off`. Their readings count in `shop_import_readings_total` too |
| `shop_import_samples_total` (shop, site, why, platform, outcome) | Masked pages readers sent (`POST /api/account/shop-import/samples`), by why: `failed`, `not_understood` or `missing` (the reader saw something missing from the pick list); `stored`, or `full` past the day's 200 |
| `parcel_order_total` (action, source) | An account's orders kept without a tracking number (`kept`), numbers given to them later (`numbered`), numbers the account followed already, whose parcel took the order (`joined`), orders a guest kept on its device brought in on signing in (`moved`, sent with `from_device`) and keeps that the shop's number for the order (`shop_order`) answered with an order the account kept already (`matched`: an import and an assistant that both kept it), by where each came from: `web` or `app` with the app's session (an app as its user-agent names it), `api` a script or an integration with a Peek token, `assistant` a tool call, `email` a forwarded email, `shop_link` a shop's link that named no parcel yet, kept as an order until it does. A guest's own keeps and numbers stay on its device and count as the analytics events `order-add` and `order-number` in guest mode; the usage dashboard's "Orders without a number" panel shows both, account and guest |
| `parcel_forgotten_total` (kind, reason) | Forgotten links and parcels (`kind`): `asked` by their owner, `expired`, or `stopped` 30 days ago |
| `parcel_share_total` (kind, change) | Sharing `started`, `changed` (what the link shows) or `stopped`, through a `lookup`'s link or an `account`'s |
| `parcel_alert_set_total` (outcome, app) | Requests to turn on an alert for a link, from a browser (`web`), the iPhone app (`ios`) or the Android app (`android`): `added`, `updated`, `full` (ten already), `finished` (journey over), `stopped`, `unavailable` |
| `parcel_alert_sent_total` (outcome, app) | Batches of new scans per alert, to a browser (`web`), the iPhone app (`ios`) or the Android app (`android`): `sent`, `skipped` (not in its preset, backfilled, known when the parcel was added, more than a day old, a generated track's move, or a browser or phone an account with the parcel already notifies), `failed`, `expired` (the push service, APNs, FCM or a UnifiedPush distributor says the subscription, token or endpoint is gone) |
| `round_alert_silenced_total` (to, app) | Alerts to an `account` or a parcel's `link` that only the delivery round their reader was told of already kept silent (`roundTold` in [`push.ts`](../src/server/push.ts)), one per browser or phone. The two counters beside this one hold them as `skipped` |
| `account_push_sent_total` (outcome, app, transport) | Batches of an account's new scans per browser (`web`), iPhone (`ios`) or Android phone (`android`) it gets notifications on, by the transport they went by (`webpush`, `apns`, `fcm`, `unifiedpush`, or `inbox`, which the Android app reads itself): `sent`, `skipped` (repeats or copies of scans it had, backfilled, known when the parcel was added, more than a day old, a generated track's move, or the parcel put away), `failed` (tried again by the next check), `expired` (the push service, APNs, FCM or a UnifiedPush distributor says the subscription, token or endpoint is gone, or a UnifiedPush distributor refused every send for half a day) |
| `parcel_alert_removed_total` (reason) | Alerts ended: `asked`, `delivered` (journey over), `expired`, `failed` (three failed sends in a row) |
| `parcel_feedback_total` (answer, via, app, outcome) | What readers say of a parcel: `right`, `wrong`, `found_elsewhere` or `not_received`, through an `account` or a `link`, from `web`, `ios`, `android` or `assistant` (a connected assistant reporting that the carrier's own website shows otherwise, always `wrong`). `stored`, `replaced` (a note followed its reason), `full` (twenty answers for the number that day) or `closed` (too late to add to) |
| `provider_input_total` (provider, step) | Whether relaying a provider's postcode request pays off: a parcel starts asking its owner for a postcode, or to check the one it holds (`asked`), is not asked because the carrier the provider names does not serve the country the number was looked up from (`not_served`), the owner gives one (`supplied`, at the next check when given in the carrier's field), then each lookup made with it, or with one given in the carrier's field that check's lookups: `history`, `still_required`, `no_history` or `failed`. Every provider receives the postcode; supported sources can submit it |
| `dpd_app_session_total` (outcome, trigger) | DPD app sessions `taken_up` at start, and openings that ended `opened` or `failed`, by what began them: `start`, `retry`, `refused` or `lookup`. `refused` counts the sessions DPD stopped accepting, and openings by `lookup` mean lookups waited for one |
| `delivery_email_total` (outcome, reason) | Delivery emails: `sent`; `failed` and tried again later (`smtp`, `content`, `account`, `parcel`, `interrupted`); `skipped` for good (`no_address`, `relay_address`, `parcel_gone`, `no_last_day`, `account_cap`, `service_cap`) |
| `delivery_email_shop_total` (stage, shop) | Delivery emails sent, `delivered`, `ready_for_pickup` or `last_day`, by how they name the parcel's shop: `line` ("From <shop>" under its name), `title` (a parcel without a name called by its shop), `in_name` (the name says it already) or `none` (no shop) |
| `inbound_email_total` (ending, reason) | Emails received at accounts' forwarding addresses, by how each ended, as its `inbound_email` line's `outcome`: `added`, `full`, `limited`, `named`, `known`, `deleted` (it named only parcels their reader had deleted for good), `waiting`, `delivered`, `none`, `ignored`, `confirmation`, `forwarding` (a mail service's notice that it now forwards) or `dropped`, and that line's `reason` (`none` without one), such as `subject`, `sender`, `reply` (to an email of Peek's own) or `links` for one ignored, `address` or `closed` for one dropped, and `gmail`, `icloud` or `icloud_unread` (Apple's email came and no code was found in it) for a confirmation |
| `inbound_email_redirect_link_total` (outcome) | Shipping emails' mailing-tool click redirects worded like tracking or like viewing the order, when the email names no parcel with a sure carrier, followed one click each at the shop's mailing tool: `followed`, or `followed_order_confirmation` in an email that confirms an order, whose links lead to the order's page |
| `inbound_email_airmee_short_link_total` (outcome) | Airmee's short links (`airm.ee/<code>`) in emails received at forwarding addresses: `read` when the scraper's `carriedLink` reads the parcel page one opens, `unread` when it reads none, as Airmee changing its links' format would make them. Never labelled or logged with the link: its last characters open the delivery without the phone number |
| `inbound_email_parcel_delivery_total` (use) | Emails received at forwarding addresses and read whose HTML holds schema.org `ParcelDelivery` data (`inboundEmail/parcelDelivery.ts`): `present` for each, `carrier` when it named the carrier of a number the email left unknown, `shop` when its seller named the parcels, the email's words and sender naming none, `order` when its order number went in the parcel's note, the words and the earlier note giving none, `expected_day` when the day it expects the parcel went in the note. A kept email read again is not counted |
| `account_postcode_given_total` (source, reason) | Parcels given their owner's postcode: the `source` is `settings` (the delivery postcode an account saved in Settings), `parcels` (one given an earlier parcel of the account) or `device` (the one a guest's device keeps, given their lookup), the `reason` `shows_more` (a carrier that shows more with it), `asked` (one that asked for it) or `pickup` (DHL, for the place where the parcel waits) |
| `shop_link_total` (platform, via, outcome) | Shop tracking-page links read: the `platform` that runs the page (`parcellab`, `shopify`, `narvar`, `aftership`, `sendcloud`, `parcelpanel`, `manhattan`, `shipup`, `karla`, `track123`, `shipstation`, `sevensenders`; `amazon` for Amazon's short link to a Share tracking page; `redirect` for a mailing tool's click that led to none), what brought it (`via`: `email`, `assistant` and the other ways a text is added; `web`, `apple` or `android` for a link pasted in that app's Add; `wait` for a wait's check, `follow` for a later read of a link kept with its parcels) and the `outcome`: `resolved`, or why it named no parcel (`not_found`, `no_tracking_yet`, `refused`, `rate_limited`, `unavailable`, `unsupported`) |
| `inbound_email_short_code_total` (row, outcome, reason) | Emails read whose one tracking or parcel label stands before a code today's reading leaves unread, a short or shapeless code, by the doubt ladder's row (`src/server/inboundEmail/shortCodes.ts`): `1` a carrier's own link carries it, `2` a carrier that gives such codes only beside its name names it on its line or in the subject, or sent the email, `3` a tracking label in a shipping email that names nothing else, `4` a shipment's label, and one such carrier named in the text, `5` nothing anchors it, `0` a veto; `outcome` `added` (given to the account as any of its numbers), `would_check` (row 4, which only counts) or `refused`; `reason` the veto or what decided the row |
| `email_doubtful_parcel_total` (event) | Parcels an email added from a doubtful code, marked to verify for a week (`src/server/toVerify.ts`): `added`; `confirmed` by the carrier's first answer with scans; `contradicted`, deleted before its scans were stored because they show another shipment (`src/server/firstAnswer.ts`); `put_away`, archived by the upkeep after a week with no scan and nothing the reader did; `reader_deleted`, deleted for good by its reader while marked |
| `inbound_email_deleted_number_total` (ending) | Numbers a rule's emails named whose parcel the account's owner had deleted for good in the last 90 days, not added again, by how the email ended (`deleted` when that was all it did); the `inbound_email` line counts them as `deleted` |
| `inbound_email_next_link_total` (outcome) | Emails whose mailing-tool click redirects were followed on after one named a parcel, as an email with two parcels links each, one more click each at the shop's mailing tool: `added` when a parcel only a later link named was added, `none` when they added none |
| `public_lookup_clients` | Clients that made a lookup yesterday (UTC) |
| `public_lookups_per_client` (stat) | Yesterday's lookups per client: `p50`, `p90`, `max` |
| `public_detection_clients` | Clients that had carriers asked about a number yesterday (UTC) |
| `public_detections_per_client` (stat) | Yesterday's such numbers per client: `p50`, `p90`, `max` |

Useful questions:

- **Is the browser fallback earning its cost?**
  `carrier_lookup_total{final_step="trawl"}` over all successful lookups.
- **Is a carrier's adapter actually serving it?**
  `carrier_refresh_total{served_by="provider",outcome=~"updated|unchanged"}` over all
  `updated` and `unchanged`. It should stay near zero for carriers with their own adapter.
  One direct failure benches the adapter for its cooldown, so small failure rates show up
  amplified. Why it did not serve is the `fetch` step's `direct_outcome`:

  ```sql
  select attempt.configured_carrier, step.details ->> 'direct_outcome' as direct_outcome,
    step.details ->> 'direct_reason' as direct_reason, count(*)
  from public.tracking_sync_attempts as attempt
  join public.tracking_sync_steps as step on step.attempt_id = attempt.id and step.step = 'fetch'
  where attempt.started_at >= now() - interval '1 day' and step.details ? 'direct_outcome'
  group by 1, 2, 3 order by 4 desc;
  ```
- **Does an in-adapter retry ever help?**
  Compare `carrier_recovery_total{outcome="ok"}` with all outcomes for the same
  carrier, transition and reason. The FedEx second-attempt panels select
  `carrier="fedex",from_step="trawl",to_step="trawl",reason="challenge"`, so they
  exclude the first browser attempt even when an optional API step precedes it.
  The numerator counts returned histories; not-found, unresolved challenges and
  timeouts stay in the denominator. No completed retries means no success-rate
  sample, rather than 0%. The counters start when this instrumentation is deployed.
  Step logs also carry `attempt`, `fallback_from` and `fallback_reason` to relate
  each outcome to its preceding failure without a parcel identifier.
- **Why do a carrier's challenges fail?**
  `sum by (step, reason) (increase(carrier_step_total{carrier="zto",outcome="challenge"}[7d]))`.
  The scraper's [architecture](https://github.com/plhery/universal-parcel-scraper/blob/main/ARCHITECTURE.md)
  lists the stages a challenge `reason` names. Each ZTO puzzle is in the browser service's
  `zto.verification` log line.
- **Would trying again help?** Compare how often a parcel's next check fails after a
  failure with how often checks fail overall. Much more often, and the failure stays with the
  parcel or the service's address: retrying sooner will not help. About as often, and it comes
  and goes: another attempt could rescue it. Samples are kept for a week; the incident rules
  read the last 24 hours:

  ```sql
  with checks as (
    select sample.subject, sample.healthy, sample.details ->> 'category' as category,
           sample.details ->> 'reason' as reason,
           avg((not sample.healthy)::int) over (partition by sample.subject) as failing_share,
           lead(sample.healthy) over (partition by sample.subject, attempt.package_id
                                      order by sample.observed_at) as next_healthy
    from public.tracking_health_samples as sample
    join public.tracking_sync_attempts as attempt on attempt.id = sample.attempt_id
    where sample.kind = 'direct'
  )
  select subject, category, reason, round(max(failing_share), 3) as failing_share,
         count(*) as failures, count(*) filter (where next_healthy) as next_answered,
         count(*) filter (where not next_healthy) as next_failed
  from checks where not healthy
  group by 1, 2, 3 order by failures desc;
  ```
- **New unmapped wording?** A rising `stage_source="none"` share. See
  [Unmapped wording](#unmapped-wording).
- **Is the daily lookup allowance right?** `public_lookups_per_client{stat="p90"}` is
  what nine clients in ten stayed at or under yesterday. Well below
  `PUBLIC_LOOKUPS_PER_DAY`, the limit only stops outliers. At the limit, ordinary use is
  being refused: refused lookups are not counted, so the value cannot go higher, and
  `public_lookup_total{outcome="limited_daily"}` rises with it. The gauges are set by the
  maintenance pass after each scheduled sync. `public_detections_per_client` and
  `PUBLIC_DETECTIONS_PER_DAY` read the same way.

- **Why do installations fall back to Turnstile?** `native_verification_total{outcome="rejected"}`
  by `platform` and `reason`.

- **Can Android lookups skip Turnstile?** In `log` mode, `android_attestation_total` says how
  many phones would register and on which verdict, and `native_verification_total{outcome="ignored"}`
  how many lookups their keys would have answered, beside `lookup_proof_total{proof="turnstile"}`.
  Few `rejected` registrations from real phones, and no abuse from `basic` keys, argue for
  `ANDROID_ATTESTATION_MODE=enforce` ([DEPLOYMENT.md](DEPLOYMENT.md)).

- **Can signed-in requests require App Attest?** `native_verification_total` for the
  `account_*` kinds. Builds that never sign count `outcome="missing",reason="legacy"`
  and would be signed out by `NATIVE_ATTEST_ACCOUNT_MODE=enforce`; once that is about
  zero, and `unsigned` and `invalid` are rare next to `verified`, enforce
  ([DEPLOYMENT.md](DEPLOYMENT.md)). `invalid` by `reason` says what to fix first.

- **Is a check digit wrong for real numbers?** A `carrier_checksum_rejection_total` rule that
  keeps counting. Review that checksum in the scraper; the series holds no number to test it with.

- **Are delivery emails going out?** `delivery_email_total{outcome="failed",reason="smtp"}`
  rising means the mail server refuses them: the log lines say how. A reason ending in
  `_cap` means a daily allowance is too small for the traffic, and those emails are lost.

[ops/grafana/carrier-scrapers.json](../ops/grafana/carrier-scrapers.json) is an importable
Grafana dashboard; choose its Prometheus data source and the usage dashboard's PostgreSQL one
at the top. It opens on the carrier goals, the universal providers, the carriers to fix and the
tracking quality, with the scrapers' state in one line of tiles; the rows below, collapsed,
hold these panels. Its "Silent carriers" table lists carriers with lookups last week but none in two
days: silence isn't success. Its "Review signals" row counts what the hourly review lists.
The "Deploys" toggle marks app restarts, where the counters start again. Its "Carrier
browsers" row shows the Chrome each of the host's browsers runs and the time since the weekly
refresh last moved them to the newest.

The dashboards in `ops/grafana` are the source. After changing one, run
`npm run grafana:dashboards` to see which dashboards and panels differ in Grafana, then
`npm run grafana:dashboards -- --apply`. It saves the live dashboards on the host and writes
each changed one over the version it read, so an edit made in Grafana meanwhile stops it;
each keeps the data sources chosen there. It needs `GRAFANA_SSH_HOST` and `GRAFANA_CONTAINER`,
as the alert sync does.

## Usage dashboard

[ops/grafana/users-and-parcels.json](../ops/grafana/users-and-parcels.json) shows the
accounts, their sign-ins by platform and way in (Apple, Google, email code), why they failed and how many then signed in another way from Umami, how many open their deliveries, the guests, and the parcels added and being tracked,
and how soon a new one shows news, by UTC day. It reads the database's `metrics` schema through a PostgreSQL data source that
connects as `metrics_reader`, and the guests' lookups by proof, kept lookups, networks,
assistants' tool calls, orders kept without a number and numbers given to them later by where each came from, and emails received at forwarding addresses from Prometheus, and the web's failed browser checks, by the message shown and whether a lookup
followed, and the website's links to a number, opened, checked and tapped, Edge's silent question about notifications and the phone numbers on carrier pages, shown and tapped, and the several numbers pasted in Add and the number shared while Add is open for an order, on each platform, and the pages of orders and shop waits, opened and used on each platform, the shop's order page offered and opened from a parcel's or an order's menu and the shop's stage said on a parcel's page, orders archived, restored and deleted, the swipe-left choice in Settings, shown and changed, and the swipes that archived or asked to delete, by guest or account, the links to a carrier's
claim page and to its support after a reader's answer, and to Peek's listing in ChatGPT's plugin directory, shown and followed on each platform, the functions an assistant called, on the phone in the Android app or in the browser in the web's pages, by function, platform and failure, and the pages the Android app's opened, the account offered under a guest's parcels in the apps, shown, tapped and followed by a sign-in, the gear on the apps' first screen, shown, pressed and followed by a shop connected, Add's other ways on that screen, shown, pressed by chip and followed by a sign-in or a shop connected, and under Add and the web's front door, the installed web app's apart, shown and pressed by chip, the landing's parts, by how
many sessions each was shown to and how many followed its link, and the chips under its field by the sessions that pressed each, followed an app's link or then signed in, notifications opened, by kind, the pages that reloaded for code a deploy replaced, the share of Android users by store, Google Play's build or F-Droid's, and the computer app: its offer shown, its install prompt and Microsoft Store link used, by place, the app icon menu's tasks, the installed web app's readers from the Microsoft Store beside the others, its first screen shown, its sample opened and a parcel looked up from it, by system, the Windows widget placed, shown and used, by guest or account, the apps' home screen widget placed, shown and used on the iPhone, iPad and Mac and on Android, the app versions readers ran in the last 7 days, the day Peek AI finds likeliest, shown and its sheet opened, Peek AI's doubt on the carrier's date, shown, its sheet opened and the page answered right or wrong, and Import from shops' Settings row (the web's, marked App: shown, opened and its apps' links followed), page, Connect, the sign-ins opened, the checks they met, the sites connected, the windows of Google, Facebook and Apple opened from a sign-in, come back, refused and followed by a connection, by shop and button, the pick lists shown and Add pressed, the parcel list's line of new packages shown and its Review tapped, then the shop's own screen, its Read now, a site's last list opened, its sites to add, Sign in again, the sites disconnected, the orders a read numbered, the parcels a read gave their shop and items, and the offers to send a page Peek couldn't read, their preview opened and the pages sent, the import offered under a number typed into Add that is a shop's own, shown and opened by shop, and the orders and parcels that name their shop, their cards shown and opened by shop, and the shop parcels whose updates stopped, shown on cards and pages and their button pressed, by reason, each by guest or account, the delivery postcode row in Settings, shown, saved and forgotten, by guest or account, a lookup's postcode asks, shown and answered by why, the Peek app offered in a link's Notify me on an iPhone, shown and followed, Edge's question about notifications behind its bell, told and answered by place, links to a number, opened, checked and tapped, and the visits to `/track/<number>`, and guests' lists and a link's page refreshed, searched, archived and restored, renamed and carrier help opened, beside an account's, and Mark as delivered in the ••• menu, the quiet note and the "It has arrived" answer, shown, used and taken back on each platform, and links to a number (`/track#<number>`), the numbers they filled in at the door or in Add and the parcels these added, and the door's row that opens one in a phone's app, shown and followed, on each platform, from Umami's events ([ANALYTICS.md](ANALYTICS.md))
(choose the three data sources at the top). That role can read nothing else, and the schema holds counts
only: no account, parcel or number. To set it up, give the role `LOGIN` and a password,
add the data source and import the dashboard. In production, the Grafana container joins
the Supabase stack's network to reach the database.

Its "Tracking API for shops" row counts the shops, their parcels, checks and calls from `metrics.shop_api_days` and
`metrics.shop_api_now` ([SHOP_API.md](SHOP_API.md)), and the sessions that opened its pages from Umami.

Automated browsers run the website's analytics and press its buttons as readers do. Every panel
from Umami therefore starts its query with a `website_event` of its own that leaves out the
sessions of `ops_metrics.mostly_scripts`, a table in Umami's database
([ops/grafana/mostly-scripts.sql](../ops/grafana/mostly-scripts.sql) makes it), and a test
refuses one that does not. In production a rule fills the table every hour from the browser, screen, language
and first page Umami keeps, the same for all the maintainer's sites; the "Website visits per day"
panel shows how many it sets apart. They are only counted apart: what is refused is
`automated_browsers_refused_total`'s.

A weekly table counts a session in each week it came, with what it did in that week. A test refuses
one that counts it once in the range shown. A daily bar from Prometheus has a step of a day
(`interval` 1d) and `offset -1d`, so that it stands on the day it counts: a test asks for both.

- `metrics.daily`: accounts, accounts made, parcels added and parcels being tracked, with
  and without an account. The maintenance pass after each scheduled sync rewrites today's
  row and yesterday's additions, and logs `usage_metrics_failed` when it cannot.
- `metrics.active_accounts`: accounts that opened their deliveries in each day, week and
  month. `record_account_opened` counts an account the first time it opens them in a period.
- `metrics.live`, `metrics.open_parcels` and `metrics.carriers`: the latest figures, counted
  when read.
- `metrics.lookup_returns`, `metrics.lookup_accounts` and `metrics.link_alert_devices`, also
  counted when read: lookups of the last 30 days opened again on a later day (by anyone holding
  the link), accounts that kept a lookup made before them, and devices with alerts on links,
  following one parcel or several. They stand in for an id on guests who don't send one.
- `metrics.advanced_switches`, counted when read: accounts with each advanced switch on, and
  when the first switched it on ([ADVANCED.md](ADVANCED.md)).
- `metrics.display_choices`, counted when read: accounts with "Dot on updated parcels", off
  until switched on, switched on, and with Peek AI switched off. Umami's `new-updates-on`
  and `-off`, and `peek-ai-on` and `-off`, count the switches flipped on each platform, guests' too.
- `metrics.delivery_postcodes`, counted when read: accounts with a delivery postcode saved in
  Settings. Umami's `delivery-postcode-shown`, `-save` and `-clear` count its row shown, saved
  and forgotten on each platform, a guest's, which their device keeps, apart by its mode.
- `metrics.installs_daily`, `metrics.active_installs` and `metrics.guest_cohorts`: apps and
  browsers counted by their counting id ([ANALYTICS.md](ANALYTICS.md)), each day by kind, over
  the last 1, 7 and 30 days by platform, and guests by the week they were first seen.
- `metrics.carrier_page_reads`: readings of carriers' pages each day by page, language and
  part read ([ANALYTICS.md](ANALYTICS.md)), shown as the share of openings that reach each part.
- `metrics.opening_times`: how long pages take to open for their readers, by day, kind of page,
  device, first visit or not, moment and range of time, counted while the privacy notice says so
  ([ANALYTICS.md](ANALYTICS.md)). The row "How long pages take to open" gives the share within 3 and
  5 seconds twice, without the readers who left before and with them as too late: the true share lies
  between the two.
- `metrics.parcels_added_weeks`: parcels added to accounts each week by how they came in
  (`packages.added_by`, [its migration](../supabase/migrations/20261206050000_parcel_added_by.sql)):
  typed or pasted in Add, scanned by an app's camera (the app sends `addedBy`), an email to
  the account's address, an assistant (with its kind, as in `assistant_tool_calls_total`), a
  link someone shared, an import from a shop, or a lookup kept at sign-in. The server sets it just after adding the
  parcel; a shop's tracking link that waits for the shop to ship passes it to the parcels it
  leads to. Counted from the first parcel that says so: older parcels say nothing.
  `metrics.parcels_added_days` counts them by UTC day: the "Emails to forwarding addresses" row sets those emails
  added beside the emails received each day by how they ended (`inbound_email_total`), and shows the emails whose
  links were followed on after one named a parcel, by whether that added another (`inbound_email_next_link_total`),
  beside the mailing-tool links followed and those order confirmations held back (`inbound_email_redirect_link_total`),
  the Airmee short links read and unread (`inbound_email_airmee_short_link_total`, unread staying at 0),
  the emails whose hidden ParcelDelivery data was there, by what it filled (`inbound_email_parcel_delivery_total`),
  with, from Umami, how often a parcel's note showed the day an email expected it (`parcel-email-note-day-shown`) on each
  platform, a line with nothing to tap,
  and the emails with a short or shapeless code by the doubt ladder's row (`inbound_email_short_code_total`), beside
  what became of the parcels such a code added each week (`email_doubtful_parcel_total`) and, from Umami, how often
  their page's line showed and was followed by an archive, a restore or a delete, on each platform; beside that, the
  numbers emails named whose parcel their reader had deleted for good, not added again (`inbound_email_deleted_number_total`),
  and under them, from Umami, how often Settings showed such an email's line ("Not added again: you deleted this parcel")
  on each platform; the line has nothing to tap, so only its showing is counted. Beside it, how often the code iCloud
  asks for before a rule forwards showed in the steps (`inbox-icloud-code-shown`) and was copied
  (`inbox-icloud-code-copy`), on each platform.
- `metrics.carrier_named_days`: parcels and lookups added each UTC day by who named the carrier
  they were added with (`packages.carrier_named_by`): Add's check of the carriers, the number's
  format, the reader by hand, or nobody (unknown). Add sends `carrierFrom` with the number; the
  server keeps it on a new parcel only, and an unknown carrier as nobody's. Parcels from emails,
  assistants and shared links say nothing. The "Who names the carrier" row shows the days and
  the share Peek named.
- `metrics.first_news_days`: parcels added each UTC day by how long they took to show any status, and a real scan: with
  or without an account, and on the website or in an app (a lookup's link says where it was made, `parcel_links.looked_up_on`;
  an account's parcel names its sign-in). Those whose carrier was down for half the day and that had nothing within a minute
  count apart (`carrier_down`). `record_carrier_quality` counts a day once, when its last parcel is a day old, and makes
  up for a day missed within a week; `select metrics.record_first_news('<day>')` fills an older one, without the parcels
  deleted since. The "How soon a new parcel shows news" row draws the share within a minute, without the
  answers a page showed before its first check ended (`early_answers_total`). No alert reads it.
- `metrics.unrecognized_number_weeks`: parcels added with an ID of letters alone that no carrier's
  rule recognizes, which Add takes all the same (`packages.unrecognized_number`: under no carrier
  or a carrier picked by hand), by week of addition, with how many of those 7 days old had a scan
  within 7 days. The "IDs Peek doesn't recognize" row shows them beside Add's note about them,
  shown and followed by an add on each platform.
- `metrics.outgoing_emails_daily`: emails sent each UTC day, delivery emails (sent, skipped at
  a daily cap, failed) and sign-in codes, each through its own mail service. "Outgoing emails
  per day" draws the delivery emails against Peek's cap and the sign-in codes against their
  service's daily quota, "Sign-in codes per month" against its monthly one; their lines are
  written in the panels, so change them with a cap or the plan.
- `metrics.email_follows`: delivery email links to a parcel followed each UTC day, as the
  website counted them ([ANALYTICS.md](ANALYTICS.md)), with those of the last day's reminder in `last_day_follows`. "Delivery emails sent and links followed
  per day" sets them beside the delivery emails sent, and "Delivery email links followed of
  sent, per week" gives the share. It is rough: opted-out readers count nothing, mail scanners
  that run pages add some, and a follow can come days after its email.
- `metrics.last_days_to_collect`: parcels whose carrier named a last day to collect, by that day, by the `reminder`
  sent (`notification`, `email`, `email_unsent` for an email due and not sent, `none`) and by how the wait ended
  (`outcome`): collected `before` the reminder was due, `in_time` from then on, or `late`, `returned`, or
  `waiting` until one of these. "Reminders of the last day, per week" sets the links followed from the reminder's email beside them.
- `metrics.push_sends_daily`: notifications sent each UTC day by platform (web, Apple, Android)
  and kind (`delivery`, a parcel's news to its account; `link`, a parcel link's alert), one per
  send to a browser or phone. The notices of a parcel added from an email or by an assistant,
  and friends', keep their sends a few hours or days only and are left out, as are the reminders of a last day to
  collect, counted above by parcel. The rows also hold the batches Peek skipped, so parcel news reads about 20 % too high. A send
  goes with its browser, phone, link alert or parcel when that is removed, and an alert goes when its parcel's journey
  ends, so link alerts read far too low. "Notifications sent per day" reads the last 14 days from `account_push_sent_total` and
  `parcel_alert_sent_total` instead, with what was skipped on its own lines. The "Notifications opened" row sets beside them the taps counted
  as `notification-open` of the same kinds, and the share opened.

Days from before the schema existed were rebuilt from the rows stored then, so they miss
the accounts and parcels deleted earlier, and their activity counts sign-ins and session
renewals instead of openings.

## Grafana alerts

[ops/grafana/alerts.json](../ops/grafana/alerts.json) holds the alert rules Grafana
evaluates every minute, in its "Peek alerts" folder. Since 2026-10-26 Grafana's default
notification policy sends alerts to `grafana-only`, a contact point that sends nothing, so
most fire in Grafana only. A rule with `"notify": "user"` in the file gets the label
`notify=user`, and only those reach the `telegram-paul` contact point, grouped by alert name.
Here those are **Peek down for 15 minutes**, **Peek static plan data** and **Peek browsers not refreshed**. Sentry already reports each error, each
carrier or provider outage, and a scheduled sync that is missed, fails or passes its
30-minute limit (its cron monitors). The rules cover what none of those show:

- **Peek unreachable**: Prometheus has not scraped `/api/metrics` for 5 minutes. A deploy
  takes less.
- **Peek down for 15 minutes**: the same scrape has failed for 15 minutes, a real outage for
  users; it reaches the user. Unlike **Peek unreachable**, it stays quiet when
  Prometheus has no `up` series for Peek at all, as while Prometheus itself is down.
- **Peek checks failing across carriers**: in the last 3 hours, 10 checks or more failed,
  5% of them or more, across 3 carriers or more; or 5 carriers or more have an open health
  incident that failed in the last 3 hours. A carrier counts once, however many of its lookup
  and refresh incidents fail; an incident whose failed checks were all still answered another
  way does not count, nor does a direct step's. One carrier failing is its own Sentry
  incident. Several at once usually mean Peek's side: the network, Chromium, the database or
  a provider many carriers share. A carrier or provider known to be down is left out of these
  counts until a day you set, 60 days away at most, and counts again after it:
  `insert into metrics.known_down (source, until, why) values ('<carrier>', '<day>', '<reason>')`;
  delete its row once it answers. The "Failing carriers" panels of "Peek — Carrier scrapers"
  show both counts, with the names, days and reasons.
- **Peek scheduled sync slow**: a scheduled sync that finished in the last 2 hours took
  over 7.5 minutes. A run starts no check after 4 minutes, so a run this long means a check
  took minutes.
- **Peek stopped checking parcels**: no check has finished for 30 minutes, at any hour,
  while Prometheus still reaches Peek. The scheduled sync can run without checking anything.
  A check given up, cut by a deploy, overtaken by another or that asked nobody finished none.
- **Peek server errors**: 5 API requests or more answered a 5xx in 15 minutes, health checks
  and metric scrapes aside. Sentry alerts only on a new or regressed issue, not on a known
  one that starts repeating.
- **Peek Apple web sign-in secret**: the client secret of Sign in with Apple on the web
  expires within 14 days, or Apple refuses it. The host's daily job that renews it 30 days
  ahead publishes `peek_apple_web_client_secret_expiry_timestamp_seconds` and
  `peek_apple_web_client_secret_accepted`, so this means renewals keep failing
  ([AUTHENTICATION.md](AUTHENTICATION.md)).
- **Peek scans dated in the future**: a check found a scan dated over an hour after it
  (`future_event_timestamp`) on a parcel no earlier check flagged, usually a carrier's clock
  read in the wrong zone. It clears an hour later; the checks that repeat the scan stay quiet.
  The review signals name the parcel and the provider that dated the scan.
- **Peek source finding no parcels**: a carrier or provider was asked about 20 parcels or
  more in the last 3 hours and found none. A "not found" or "no history" answer counts as
  healthy, so a provider that says it has no history for every number opens no incident and
  Sentry stays quiet. An answer whose scans were all written in advance found its parcel; a status
  without a scan found none. A carrier `metrics.known_down` names is left out until its day. It
  fires once for each such carrier or provider, labelled `source`, read from
  `metrics.silent_sources`.
- **Peek tracker refusing**: a universal provider refused the server 5 times or more in an
  hour (`tracking_provider_refused_total`). Each refusal already halves its limit for six
  hours; refusals that go on mean the limit is still too high for it.
- **Peek carrier estimates unread**: an adapter that reads the delivery estimate apart from
  the history (Chronopost's public page) failed that read 20 times or more in the last 6
  hours, half of its reads or more. The read is its `estimate` step in `carrier_step_total`:
  `ok` with a day, `not_found` when the carrier gives none (`no_estimate`, `estimate_passed`),
  and otherwise why it failed, such as `schema` with `estimate_unread` for a reply worded
  otherwise. The history stands without the estimate, so no check fails and Sentry stays
  quiet while parcels go without their expected day.
- **Peek proxy traffic high**: the tracking proxy routes and residential browser reads carried
  over 60 MB in the last 24 hours (`tracking_proxy_bytes_total` and
  `browser_network_bytes_total{route="residential"}`), about 1.8 GB a month. The residential
  proxy is billed by the byte and refuses every tunnel with a 402 once its plan is spent, so
  this leaves time to find the host on the dashboard's "Proxy traffic" row. Australia Post's
  browser reads through its residential proxy are in neither series; its daily share caps them.
- **Peek static plan data**: the static residential plan the host's browsers read carriers
  through has under 5 days of data left at the last day's pace, and that pace would spend it
  before the plan's cycle ends; it reaches the user. Relays on the host count each tunnel's
  bytes by host (`peek_static_relay_bytes_total`), and a job there adds them up, with an
  allowance for the provider's own overhead, into `peek_static_plan_cycle_used_bytes` beside
  the plan's cap and the cycle's end. Raise the plan, or cut the hosts the relays show. It
  also fires when the job has stopped for 30 minutes or its series are missing.
- **Peek datacenter plan data**: the datacenter plan FedEx, USPS, Correios, Australia Post,
  Temu and a few routes read through has carried 80% of its data for this billing cycle; the
  provider refuses every address once it is spent. The host's firewall counts what the
  containers exchange with the plan's addresses, and the same job publishes it as
  `peek_static_datacenter_cycle_used_bytes` beside the plan's cap and the cycle's end; the
  dashboard's "Proxy traffic" row shows it. It also fires when the series have been missing
  for 30 minutes.
- **Peek browser refresh failed**: the weekly job on the host that rebuilds the carrier
  browsers' image on the newest Chrome, checks that Chrome starts sandboxed in it and moves the
  browsers to it one at a time failed, and they stay on the previous image.
  `peek_browser_host_refresh_last_run_success` is 0, its `step` saying where the run stopped.
- **Peek browsers not refreshed**: no refresh has moved the browsers to a new image for 16
  days, two weekly runs, or its series is missing; it reaches the user.

Each threshold sits above what ordinary days reach; a future scan alerts every time, as each
is a fault to fix. The database rules read `metrics.health` through the usage dashboard's
data source: the last 3 hours' checks, failures and the carriers they failed for, the time
since a check last finished, the longest scheduled sync of the last 2 hours, the carriers of
the open health incidents that failed in the last 3 hours and left a check without an answer,
the ones known to be down apart, and the parcels first flagged with a scan in the future in
the last hour, counted when read; the rule on sources finding no parcels reads
`metrics.silent_sources`. A query that fails, as while Prometheus restarts, leaves each rule
in its last state instead of putting it in Error. A query that returns nothing alerts, except
for the server errors, future scans and sources finding no parcels, which count it as none:
the other database rules already alert when `metrics.health` is empty. **Peek down for 15
minutes** counts it as none too, leaving a missing scrape to **Peek unreachable**.

Grafana does not take rules from CI. After changing the file, run
`npm run grafana:alerts` to see what would change, then `npm run grafana:alerts -- --apply`.
It reaches Grafana over ssh and runs curl inside its container, so the admin password stays
there; it saves every alert rule and the notification policies on the host before replacing
the group. It writes each rule's labels, `notify` included, so a label added in Grafana alone
is undone by the next sync; it never changes the notification policies.
`-- --status` shows how each rule last evaluated. Set `GRAFANA_SSH_HOST`,
`GRAFANA_CONTAINER`, and the data source uids `GRAFANA_PROMETHEUS_UID`, `GRAFANA_LOKI_UID`
and `GRAFANA_METRICS_UID`.

## Incident checklist

1. Read the Sentry component, operation, carrier and error type, or the review row.
2. Put the `attempt_id` into the attempt and step queries above.
3. Find where it failed: fetch, normalize, event persistence or package persistence.
4. For classification anomalies, compare provider status, reported and selected stage,
   `status_text` and the normalized events.
5. Check nearby attempts for the same carrier: one odd shipment, or a provider change?
6. After the fix, run the carrier's tests and one controlled refresh, then check the new
   audit row and, for an outage, its `tracking_health_incident` recovery line.

When the database answers slowly or with 504s (PostgREST's `PGRST003`, pool exhausted),
look in `pg_stat_activity` for sessions waiting on a `Lock` behind one long query or migration.
`extensions.pg_stat_statements`, which only the database owner reads, holds each normalized
statement's calls and durations per role.

FedEx network retries are measured by `fedex_network_attempt_total`: selected route,
observed connection family, outcome and whether dated history was returned. With
`FEDEX_DATACENTER_TRAWL_URL` set every `attempt="retry"` is `route="datacenter"`, without it
`route="default"`; read recovery rates with their counts and
`fedex_network_attempt_duration_seconds`. The datacenter route's family stays unknown; on the
default route, unknown means no connection was observed. A datacenter retry whose worker
cannot prove that both the page and FedEx's API went through its route fails as
`datacenter_unverified`. Datacenter retries that end in
`outcome="transport"` usually mean the proxy's exit is down rather than FedEx refusing it.
First browser attempts, including those after optional API credentials fail, remain
`attempt="initial"`; with `FEDEX_FIRST_ROUTE=datacenter` as well they are `route="datacenter"`,
so our own address sends FedEx nothing. When both reads fail, a windowed Chrome on a residential address
(`FEDEX_BROWSER_WS_ENDPOINT`) reads the page last: `carrier_step_total{carrier="fedex",step="browser"}`.

`tracking_proxy_bytes_total` (host) counts what each tunnel of the tracking proxy routes
carried, both ways, on its socket to the proxy when it closes: the CONNECT exchange and the
encrypted traffic, as a proxy billed by the byte counts it. A tunnel still open when the app
stops goes uncounted.

`browser_network_bytes_total` counts encrypted proxy payload the worker proves for an
attempt's lease, page dependencies included. The worker opens a tunnel only under the
running lookup's lease and refuses every other one (`fedex_retry_proxy_unleased_tunnels_total`),
so nothing is carried between lookups and the series adds up to the worker's own
`fedex_retry_proxy_bytes_total` except for replies lost in transport. These counters are
usage estimates to reconcile with the proxy provider's statistics, not invoices.
