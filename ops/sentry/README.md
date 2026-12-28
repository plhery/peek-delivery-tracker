# Tracking incidents

Carrier and provider outages open a single Sentry issue; their recovery is a review signal,
logged and counted but not sent to Sentry. Postgres (`record_tracking_health`) decides when, from scheduled refreshes only. Manual
refreshes, unsupported carriers and superseded work don't count. Samples are kept for 7 days,
the rules read the last 24 hours, and a sample holds only provider ids, outcome categories, HTTP statuses and opaque ids. A sample's
`http_status` is one a provider answered with; a carrier error the adapter raised on its
own, such as not-found, has none. A failed refresh's sample also names the check's anomaly
codes (`progress_disappeared` when an answer lost the saved progress without an error) and
routing's failure kind for each provider and carrier (`provider_failures`), which become a
refresh incident's evidence, with the error of the last tier that failed. A direct step its
lookup answered past, through a retry or browser step, is still counted against its own
transport but is never a refresh's evidence. A lookup counts by its final outcome: one a retry
of it answered counts once, as answered.

Individual attempts, retries and fallbacks go to logs, metrics and Prometheus instead. A
failure that recovers never opens an issue. See [OBSERVABILITY.md](../../docs/OBSERVABILITY.md).

| Incident | Opens when | Recovers when |
| --- | --- | --- |
| Shipment refresh | The 3 latest scheduled checks of two parcels failed, the last within the hour, or of one parcel, unless another parcel's latest check that hour, or the newest check of any other since the first of the three, answered; or ≥ 5 failures and > 20 % of checks in one hour | The 3 latest checks succeed and no threshold is still breached |
| Provider lookup | > 50 % of ≥ 10 lookups failed in 24 h; or every lookup since its last answer failed, ≥ 4 of them over 2 h or more, for two parcels or more | The 3 latest lookups succeed and no more than half of the 24 h's failed |
| Direct transport (no issue) | ≥ 10 direct probes in 24 h failed in checks that went unanswered, and they are ≥ 20 % of the day's direct probes | The 3 latest direct probes succeed, the unanswered ones are under the threshold and none came in 2 h |

While a threshold is still breached and the 3 latest samples are healthy, an incident
waits: no recovery and no reminder. It recovers once enough later checks succeed or its
failures age out of the window; a new failure meanwhile reminds as usual.

Notices of one incident are six hours apart, a recovery included. A run of failures within six
hours of a recovery, every lookup since the last answer or three checks in a row while no other
parcel's answered, opens the incident again at once, so the readers of its parcels are told and
Grafana counts it. Its recovery leaves the six hours running, and Sentry hears of the outage
there is once they are over.

An incident whose latest failure is the tracking proxy refusing its account, a 402 (out of
credit or traffic) or a 407 (its credentials no longer accepted), joins one issue for every
carrier: "Tracking proxy refusing tunnels", each carrier's incident an event of it tagged
`provider` and `proxy_status`. One proxy outage fails every carrier it routes at once, so it
is one issue rather than one per carrier. A gateway error (502–504) is the proxy's exit
failing to reach one carrier, and stays that carrier's own issue.

A direct transport incident opens no issue: it is logged at info and counted
(`tracking_health_incident_total{kind="direct"}`, the carrier dashboard's Health incidents
panel). A direct step failing while the lookup's browser or proxy step answers left no parcel
unanswered, as Mail Americas' direct step meets a firewall on every check. The carrier's own
provider lookup incident, which counts each lookup by its final outcome, is the alert.

## Counting rules

- One sample per provider per scheduled refresh, so retries don't inflate the rate.
- A parcel handed over to a delivery carrier counts its refreshes under that carrier, and
  reads that carrier's answer for the verdict: its outage is not the earlier carrier's, whose
  own lookups record their samples as usual. Another carrier's answer taken without a handoff
  (Cainiao's leg before GoFo) leaves the refresh with the filed carrier.
- A direct failure rescued by the browser counts as a failed *direct* sample and a
  successful *provider* sample. A carrier with only a direct step records the provider
  sample alone, so one outage opens one incident.
- Missing input, genuine not-found and a provider's answer that it has no history for the
  number yet are healthy. They count toward recovery, never toward an outage, so a parcel
  added before its first scan can't open a provider incident. So is a carrier's tracking
  that does not know the item yet (Ukrposhta, myDSV, Ecoscooting), inconclusive with the
  reason `status_api_not_found` or `portal_not_found`: routing files it as `no_history`,
  and the hand-off probes of mail bound for Ukraine can't open an incident either. So is
  Track718 still fetching the carrier's history or turning lookups away while busy, filed as
  not-found with the reason `lookup_pending` or `provider_busy`: a run of them opens no incident.
  So is Ordertracker left while it reads the carriers (`still_reading`), as a check someone
  waits for leaves it.
- A confirmation asks a carrier whether it holds a parcel that is not its own yet: a
  delivery partner before the handover, or a carrier that detection or a provider names
  and that has not confirmed the number. Its other inconclusive answers, such as an item
  listed without scans, record no sample: the carrier may not hold the parcel yet. An HTTP
  5xx or 429 behind them, or a browser capture that failed, still counts, as do transport,
  schema and rate-limit errors.
- A direct step that places the parcel with the group's unit in another country (DPD
  Germany's `other_country`, for a parcel DPD France now holds) records no sample: the
  lookup's next step asks that unit, and the provider sample counts its answer.
- A number the parcel's own carrier refuses as one it does not issue is the owner's to
  correct. The check stays an error or `waiting` for the parcel, and its refresh sample is
  healthy, filed as missing input, whether or not routing made the check. So is a number
  that names several parcels (inconclusive with the reason `several_parcels`, such as an
  Australia Post consignment of several articles): the owner has to give one parcel's number.
  So is a placeholder number, such as 123456789, that every source refuses (`placeholder_number`).
- A carrier whose own lookup answers with fewer of the parcel's stored scans, each stored one
  in its stored stage and none newer than the stored progress, has answered: the check keeps
  the stored progress, and the parcel's first such answer is a `scans_withdrawn` review signal.
  So has one listing every stored scan of its own that a scraper release now reads in an earlier
  stage: each such check keeps the stored progress with a `stages_reread` review signal.
- A carrier whose own lookup answers normally but repeats the answer without the parcel's
  progress that the parcel's previous scheduled check got, with the same stage and rows (a
  carrier that withdrew scans it had shown), has answered. From the second such check in a
  row, the refresh sample is healthy, filed as `repeated_answer`: it counts toward recovery,
  never toward an outage. The first still fails, so a scraper that drops scans across many
  parcels still opens an incident, and every check keeps its `progress_disappeared` anomaly.
  A thin answer's sample keeps an opaque id of it (`thin_answer`) for the next check to compare.
- A parcel whose sources all answered without a scan (`carrier:no_new_scans`, a quiet parcel) has no news,
  not an outage: its refresh sample is healthy, filed as `no_new_scans`, and counts toward recovery, never
  toward an outage. The parcel still shows that no new scan came.
- One parcel's failed streak while the carrier answers its other parcels is that parcel's
  own, such as a number that trips the carrier's bot defences: it neither opens a refresh
  incident nor holds one open. Each copy of a number (followed in several accounts, or also
  without one) counts its own checks, since a scheduled run gives every copy a sample of the one
  lookup they share; copies of one number in a streak are one parcel. Missing input, not-found, repeated and no-news answers,
  and the samples counted apart (below), don't count as answering. A carrier whose other parcels fail too, or that has no other parcel, opens at the
  first streak.
- A step skipped during a cooldown is not a success. A check that contacted nobody because
  everything was cooling down records nothing.
- A carrier whose adapter declines its verification on purpose rather than guess at it (JD's
  browser service leaving a puzzle it cannot read unanswered, `verification_unreadable`) failed
  no refresh: while every other source of the check answered, the check records its lookups'
  samples but no refresh sample, as do the checks its cooldown defers. JD's final browser lookup
  with `ChallengeError`, category `challenge` and reason `verification_unreadable` remains a
  failed sample for review, counted in `metrics.verification_abstentions` and the carrier
  dashboard. It counts toward neither an outage nor recovery. An old incident supported only
  by these samples closes as `verification_abstained`, without claiming that tracking recovered.
  Refused verification, transport, capture and parsing failures still count toward incidents.
  The carrier dashboard's gap still files the parcels under verification or captcha.
- A parcel whose own carrier says not-found stays `waiting` even if every fallback fails.
  The fallbacks can't know a parcel the carrier hasn't announced.
- If a tier stops being probed (no parcels left), its incident closes once its last sample
  ages out, with a `closed` notice instead of a recovery: none was observed. A new outage
  of that tier notifies at once.
- A provider or refresh incident with too few checks for three answers in a row closes with the reason `quiet`
  once its latest sample answered, nothing failed for six hours and a provider's day is no longer over half failures.
- A direct incident whose carrier stopped running its direct step (an adapter that goes
  straight to its browser step) closes once the carrier's three latest lookups, all after
  its last direct attempt, answered and that attempt is six hours old: a `closed` notice
  with the reason `bypassed`. A direct step paused for less, as DHL Express's is for half
  an hour after a CAPTCHA, keeps its incident until it recovers.
- A direct failure from a check whose refresh still answered, through the carrier's browser
  step or a provider, left no parcel without a fresh answer (Correos Brazil's and Australia
  Post's direct steps meet a challenge, their browser steps answer). It counts as one of the
  day's direct probes but not as unanswered, so 10 unanswered checks among 1,000 rescued ones
  open nothing. An open direct incident closes once every failure of its 24-hour window was
  rescued: a `closed` notice with the reason `rescued`. It also closes, with the reason
  `answered`, once the carrier's three latest lookups answered and its unanswered checks are
  under the threshold: a direct step challenged on every check never recovers, and one
  unanswered check a day would keep it from closing as rescued. It recovers or closes as
  answered only after 2 hours without an unanswered check, so a carrier near the threshold
  does not close and reopen with each check.
- A scheduled check that waits for the retry of the parcel's carrier, which failed in passing,
  and asks no provider in its place ([docs/ROUTING.md](../../docs/ROUTING.md)) refreshed
  nothing yet: it records the carrier's failed lookup but no refresh sample. A check that then
  asks the providers records its refresh as usual.
- Three samples are counted apart, each healthy under its own category: they open nothing, count toward
  recovery and never toward the failure rate, and don't count as answering beside another parcel's streak.
  - `shared_quota`: a lookup refused under a quota the carrier's API shares with every caller (Spring GDS's 429 under
    PostNL's API, 20 calls a minute for everyone) says how busy that API is, not whether the carrier works. Its
    direct step records no sample.
  - `rate_limit_wait`: a scheduled check routing holds back only for rate limits, the carrier's own or a partner's
    (AliExpress's or Spring GDS's for a parcel relayed between them), refreshed nothing yet. Every failing source
    is rate limited or has no history, and none of the check's lookups failed otherwise. So is a scheduled check that
    left the parcel's carrier resting from a spell of its refusals and that the providers did not answer in its place.
  - `unanswered`: a failed check of a parcel nothing has answered for since it was added, no answer and no scan
    saved, whose carrier was not asked or answered without confirming it (a number Evri UK never confirms as one of
    its domestic parcels), says nothing of the carrier. A carrier that fails otherwise, as when it is down, still
    fails the refresh, and its lookups record their samples as usual.

## Delivery

Postgres serializes transitions. A repeated incident notifies at most once per 6 hours;
recovery at once. An opening or reminder is acknowledged once the SDK has flushed its event,
so it is delivered at least once (2-minute lease), and duplicates group under the same
fingerprint. A recovery or a closing is acknowledged at once.

Events carry `component:tracking-health`, `incident_kind`, `incident_state` and `provider`
tags, plus a `tracking_health` context with counts, impact, evidence and next steps.
Opening and reminders share one issue per incident kind and provider. Every notification,
recoveries and closings included, is also a `tracking_health_incident` log line and counts in
`tracking_health_incident_total`, and the hourly review
([ops/review/signals.sql](../review/signals.sql)) lists it. Resolve the outage's issue once
its recovery shows there; the next outage of the same kind and provider then shows as a
regression.

**Alert rule:** match `component:tracking-health` at all levels. Don't add a frequency
threshold, because Postgres already applied one. Keep infrastructure alerts in separate
rules.

If the health functions are missing, the audit reports an evaluation failure; saving
shipments is never affected.

[`scraper-health-dashboard.json`](scraper-health-dashboard.json) is an importable Sentry
dashboard for step latency, errors and recovery.
