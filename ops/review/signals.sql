-- What the review queues learnt and readers reported in the last hours, grouped by type,
-- carrier and provider, each with the lane that acts on it: carriers (number formats,
-- detection, the catalog), adapters (no adapter, a failing one, unmapped wording, an estimate
-- field it does not read), captcha (a verification page stops an adapter) or delivery-tracker
-- (the app's routing). Numbers appear only as their shape, and free text with its rare words,
-- which can name a place, a shop or a person, masked. Read-only; see docs/OBSERVABILITY.md.
--
--   psql "$DATABASE_URL" -v hours=1 [-v until=2026-01-01T09:00Z] -f ops/review/signals.sql
--
-- The window is the `hours` before `until`, a time with its zone (default now), so that a round
-- that starts late still reads its own hour. Lists of what stands now (parcels a provider tracks,
-- planned steps passed, parcels not checked, feedback not reviewed) read the parcels as they are.
\set ON_ERROR_STOP on
\set QUIET on
\if :{?hours}
\else
  \set hours 1
\endif
\if :{?until}
  \set upto '(' :'until' '::timestamptz)'
\else
  \set upto '(now())'
\endif
set session characteristics as transaction read only;
\pset null '-'
\pset footer off
\set since '(:upto - make_interval(hours => :hours))'

\echo
\echo '== Routing signals: numbers seen in the window (new: first seen in it), with up to ten of their parcels'' short ids'
\echo '   repeated_unknown_shape: three numbers or more of one shape no carrier claims, on parcels, in 14 days'
select signal, carrier, subject,
       case when signal in ('direct_support_opportunity', 'unread_delivery_estimate') then 'adapters' else 'carriers' end as lane,
       count(*) filter (where first_seen >= :since) as new, count(*) as numbers,
       array_to_string((array_agg(distinct private.tracking_number_pattern(tracking_number)))[1:3], '; ') as patterns,
       array_to_string((array_agg(distinct left(package_id::text, 8)) filter (where package_id is not null))[1:10], ' ') as parcels
from public.tracking_routing_signals
where last_seen >= :since and first_seen < :upto and reviewed_at is null
group by signal, carrier, subject
order by new desc, numbers desc, signal, carrier, subject;

\echo '== Sync anomalies: checks in the window'
-- `looping_track` is no check's own: a parcel checked in the window whose moves in transit, each
-- to a new place, come at one interval, to within 2 s, three times or more, the latest in the last
-- 3 days. No network moves a parcel on at the same interval to the second: the track is generated.
-- Intervals in whole minutes are left out, as a carrier that rounds its clock gives them, and so are the
-- positions a carrier posts on a timer (`timed_position`), such as SF Express's truck every four hours.
-- A label withdrawn while the parcel waits names the sources whose rows showed it, not the carrier asked.
with checks as (
  select package_id, configured_carrier as carrier, coalesce(case when 'scans_withdrawn' = any(a.anomaly_codes) then (
           select max(s.details ->> 'scans_withdrawn_by') from public.tracking_sync_steps as s
           where s.attempt_id = a.id and s.step = 'fetch') end, source_carrier, '-') as served_by, anomaly_codes
  from public.tracking_sync_attempts as a
  where started_at >= :since and started_at < :upto
),
scans as (
  select package_id, occurred_at, bool_and(stage = 'in_transit') as transit,
         min(lower(trim(location))) as place, count(distinct lower(trim(location))) as places
  from public.tracking_events
  where package_id in (select package_id from checks) and raw_data ->> 'timed_position' is distinct from 'true'
  group by package_id, occurred_at
),
moves as (
  select package_id, occurred_at, extract(epoch from occurred_at - lag(occurred_at) over w)::bigint as gap,
         transit and lag(transit) over w and places = 1 and lag(places) over w = 1 and place <> lag(place) over w as moved
  from scans
  window w as (partition by package_id order by occurred_at)
),
looping as (
  select package_id
  from (
    select package_id, occurred_at,
           count(*) over (partition by package_id order by gap range between 2 preceding and 2 following) as alike
    from moves
    where moved and gap between 3600 and 172800 and gap % 60 <> 0
  ) as repeated
  where alike >= 3
  group by package_id
  having max(occurred_at) >= :upto - interval '3 days'
)
select carrier, served_by, anomaly,
       -- A worker that died mid-check and a generated track are the app's; every other anomaly is a carrier's or provider's answer.
       case when anomaly in ('worker_abandoned_attempt', 'looping_track') then 'delivery-tracker' else 'adapters' end as lane,
       count(*) as checks, count(distinct package_id) as parcels
from (
  select c.carrier, c.served_by, code as anomaly, c.package_id from checks as c cross join unnest(c.anomaly_codes) as code
  union all
  select c.carrier, c.served_by, 'looping_track', c.package_id from checks as c join looping using (package_id)
) as anomalies
group by 1, 2, 3, 4
order by checks desc, carrier, anomaly;

\echo '== Future scans: parcels first flagged in the window with a scan dated over 1 h after its check'
\echo '   usually a clock read in the wrong zone; provider: the universal provider of the future scan, else the check''s source'
-- future_event_timestamp, counted above per carrier: a parcel shows once, at its first check that flags it,
-- not at the checks after that repeat the scan.
select left(a.package_id::text, 8) as parcel, a.configured_carrier as carrier,
       coalesce((select string_agg(distinct e.raw_data->>'universal_provider', ',')
                 from public.tracking_events as e
                 where e.package_id = a.package_id and e.occurred_at > a.started_at + interval '1 hour'),
                a.source_carrier, '-') as provider,
       private.tracking_number_pattern(p.tracking_number) as pattern, 'adapters' as lane,
       to_char(a.started_at, 'YYYY-MM-DD HH24:MI') as flagged
from (
  select distinct on (package_id) package_id, configured_carrier, source_carrier, started_at
  from public.tracking_sync_attempts
  where started_at >= :since and started_at < :upto and 'future_event_timestamp' = any(anomaly_codes)
  order by package_id, started_at
) as a
left join public.packages as p on p.id = a.package_id
where not exists (
  select from public.tracking_sync_attempts as earlier
  where earlier.package_id = a.package_id and earlier.started_at < :since
    and 'future_event_timestamp' = any(earlier.anomaly_codes))
order by a.started_at desc;

\echo '== Stage step-backs: a parcel''s saved stage going back in the window, by short id'
\echo '   back: to an earlier one of pending, registered and accepted, from a moving stage to one of them, or from'
\echo '   delivered or returned to any other (moves between moving stages are the carrier''s); carrier_changed: filed'
\echo '   under another carrier at the next check, as an owner''s change or a correction starts over; by_hand: set'
\echo '   between the checks outside the API (a fix script, a migration, the replay), fixes naming them (- for none);'
\echo '   over_provider: the parcel''s own carrier answered the check after a universal provider had answered the one'
\echo '   before it, and may read the same scans in an earlier stage (17TRACK''s in transit for an arrival at the origin).'
\echo '   A held return ending is left out: the check before saved the return over the carrier''s summary in transit or at'
\echo '   customs (return_held), which a delivery round, a problem or a new label ends. So is a scraper release''s'
\echo '   re-reading: a scan stored while the release before read its wording alone as the stage the parcel left (a status'
\echo '   observation), which the release the step''s check ran on reads by its map as another stage (resolution mapped).'
-- The stage a check saved is the next check's previous_stage, or the parcel's stage after its latest check. A check
-- the fence refused (superseded) saved nothing and loaded a stage that may be stale: it is no step.
-- A linked parcel holds the checks of the parcel merged into it (original_package_id), filed under its
-- original_carrier, or under no carrier while it asked that one (added automatic, its carrier found later, so before
-- any check filed under it: a later one is the other leg's, added automatic itself): each leg's checks are read apart,
-- as the two parcels saved their own stages, and the merged leg's last check has no next one. A handover in place
-- records the parcel's own carrier as its original_carrier: one leg. A parcel that took in the same parcel added twice
-- (package_merges) holds the checks of the one it absorbed, read apart as well: their last one saved the stage that
-- parcel had at the merge.
with legs as (
  select a.*, p.current_stage, p.carrier as parcel_carrier,
         p.carrier_data ? 'original_package_id'
           and (a.configured_carrier is not distinct from p.carrier_data->>'original_carrier'
             or (a.configured_carrier = 'unknown' and coalesce(a.lookups ? (p.carrier_data->>'original_carrier'), false)
               and not exists (select from public.tracking_sync_attempts as filed where filed.package_id = a.package_id
                 and filed.configured_carrier = p.carrier_data->>'original_carrier' and filed.started_at < a.started_at)))
           as merged_leg,
         absorbed.id as absorbed_id, absorbed.stage as absorbed_stage
  from public.tracking_sync_attempts as a
  join public.packages as p on p.id = a.package_id
  left join lateral (
    select m.absorbed_id as id, m.snapshot->'parcel'->>'current_stage' as stage from private.package_merges as m
    where m.kept_id = a.package_id and m.snapshot->'attempts' ? a.id::text
  ) as absorbed on true
  where a.started_at >= :since and a.previous_stage is not null and a.outcome <> 'superseded'
),
saved as (
  select a.id, a.package_id, a.merged_leg, a.absorbed_id, a.started_at, a.completed_at, lead(a.started_at) over w as next_at,
         a.source_carrier, a.configured_carrier as carrier, a.previous_stage as from_stage,
         coalesce(lead(a.previous_stage) over w,
           case when a.absorbed_id is not null then a.absorbed_stage when not a.merged_leg then a.current_stage end) as to_stage,
         coalesce(lead(a.configured_carrier) over w, a.parcel_carrier) as next_carrier
  from legs as a
  window w as (partition by a.package_id, a.merged_leg, a.absorbed_id order by a.started_at, a.id)
),
ranked as (
  select s.*, rank.from_rank, rank.to_rank
  from saved as s
  cross join lateral (
    select array_position(array['pending', 'registered', 'accepted'], s.from_stage) as from_early,
           array_position(array['pending', 'registered', 'accepted'], s.to_stage) as to_early
  ) as early
  cross join lateral (
    select coalesce(early.from_early, case when s.from_stage in ('delivered', 'returned') then 5 else 4 end) as from_rank,
           coalesce(early.to_early, case when s.to_stage in ('delivered', 'returned') then 5 else 4 end) as to_rank
  ) as rank
),
-- The stage a check saved is read from the next one, which may be after the window.
back as (
  select * from ranked where to_stage is not null and started_at < :upto
    and (to_rank < from_rank or (from_rank = 5 and to_rank = 5 and from_stage <> to_stage))
)
select carrier, from_stage, to_stage, carrier is distinct from next_carrier as carrier_changed,
       hand.fix is not null as by_hand,
       back.source_carrier = back.carrier and back.carrier <> 'unknown' and prior.source_carrier = 'unknown' as over_provider,
       'delivery-tracker' as lane, count(*) as steps, count(distinct package_id) as parcels,
       array_to_string((array_agg(distinct left(package_id::text, 8)))[1:5], ' ') as sample,
       array_to_string((array_agg(distinct hand.fix))[1:3], ', ') as fixes
from back
-- The hand fix that set the stage the next check found, after this one began.
left join lateral (
  select coalesce(h.fix, '-') as fix from private.hand_stage_changes as h
  where h.package_id = back.package_id and h.to_stage = back.to_stage
    and h.changed_at >= back.started_at and h.changed_at < coalesce(back.next_at, 'infinity')
  order by h.changed_at desc limit 1
) as hand on true
-- The check of its leg before this one that saved, in the window or not: whose answer it took, and whether it held a return.
left join lateral (
  select b.source_carrier, b.selected_stage, b.reported_stage from public.tracking_sync_attempts as b
  join public.packages as p on p.id = b.package_id
  where b.package_id = back.package_id and (b.started_at, b.id) < (back.started_at, back.id) and b.outcome <> 'superseded'
    and (p.carrier_data ? 'original_package_id'
      and (b.configured_carrier is not distinct from p.carrier_data->>'original_carrier'
        or (b.configured_carrier = 'unknown' and coalesce(b.lookups ? (p.carrier_data->>'original_carrier'), false)
          and not exists (select from public.tracking_sync_attempts as filed where filed.package_id = b.package_id
            and filed.configured_carrier = p.carrier_data->>'original_carrier' and filed.started_at < b.started_at))))
      = back.merged_leg
    and (select m.absorbed_id from private.package_merges as m
      where m.kept_id = b.package_id and m.snapshot->'attempts' ? b.id::text) is not distinct from back.absorbed_id
  order by b.started_at desc, b.id desc limit 1
) as prior on true
where not coalesce(back.from_stage = 'returned' and prior.selected_stage = 'returned'
  and prior.reported_stage in ('in_transit', 'customs'), false)
  -- A scraper release's re-reading: one of the parcel's scans, stored before the running release's map gave its
  -- wording a stage (the observation's mapping, recorded by the first check on that release that read it), was read by
  -- its wording alone as the stage the parcel left and now shows another. The mapping came by the time the step's check
  -- ended, and at most two days before it: a parcel's check after the mapping re-reads its stored scans, and a later
  -- step back from that stage is the carrier's. The wording is compared as trackingSync.ts stores it (lower case, one
  -- space); a wording kept as a place template matches no scan, and its step stays listed.
  and not exists (
    select from public.tracking_status_observations as o
    join public.tracking_events as e
      on e.package_id = back.package_id and split_part(e.provider_event_id, ':', 1) = o.carrier
      and left(btrim(regexp_replace(lower(e.description), '\s+', ' ', 'g')), 500) = o.description_normalized
    where o.chosen_stage = back.from_stage and e.stage <> back.from_stage
      and o.resolution = 'mapped' and o.reviewed_version is not null
      and e.created_at < o.reviewed_at and o.reviewed_at <= coalesce(back.completed_at, back.next_at, 'infinity')
      and o.reviewed_at > back.started_at - interval '2 days')
group by 1, 2, 3, 4, 5, 6
order by by_hand, over_provider, steps desc, carrier, from_stage, to_stage;

\echo '== Expected days dropped in the window from parcels still on their way, by short id'
\echo '   a day stays through answers without one until it passes on the carrier''s clock, the parcel is delivered,'
\echo '   held (unless the carrier named it after the hold''s scans) or waiting to be collected, or its carrier changes.'
\echo '   By the day the check that dropped it found, read on'
\echo '   the parcel''s clock as the server read it (the date the check began on, which it records; for a check before'
\echo '   that, the zone its answer declares, else the offset its newest scan states): passed, or early (still ahead:'
\echo '   the ones to read). Without either: passed or early on every clock, or edge (passed on some clocks only).'
\echo '   held: the dropping check stored a new failed-attempt or exception scan, which drops the day whenever it falls.'
\echo '   withdrawn: the dropping check''s answer withdrew the day (its carrier said it no longer holds), as it may whenever.'
\echo '   unknown: no day recorded, as before checks kept it; latest lists the early ones first. A carrier and stage whose'
\echo '   drops all passed, were held or were withdrawn is left out: those drops are the rule working.'
with dropped as (
  select p.id, p.carrier, p.current_stage, p.expected_delivery_changed_at,
         case when a.previous_expected_delivery ~ '^\d{4}-\d{2}-\d{2}' then left(a.previous_expected_delivery, 10) end as day,
         -- The drop's date on the parcel's clock, as trackingSync.ts's deliveryClock reads it: the date the dropping check
         -- began on, which it records (delivery_clock_date). For a check before that, the zone the answer declares, else
         -- the catalog's, which the database lacks: the offset of the newest scan stands in when it states one ("Z" and
         -- "-00:00" do not). The two agree once the parcel is in the country it is delivered in.
         coalesce(to_char(a.delivery_clock_date, 'YYYY-MM-DD'), to_char(case
           when z.name is not null then p.expected_delivery_changed_at at time zone z.name
           when c.stated is not null then p.expected_delivery_changed_at at time zone c.stated::interval
         end, 'YYYY-MM-DD')) as local,
         -- Else its date on the clocks furthest behind and ahead of UTC.
         to_char(p.expected_delivery_changed_at at time zone 'Etc/GMT+12', 'YYYY-MM-DD') as west,
         to_char(p.expected_delivery_changed_at at time zone 'Etc/GMT-14', 'YYYY-MM-DD') as east,
         -- A failed attempt or hold the dropping check stored drops the day, as trackingSync.ts does.
         exists (
           select from public.tracking_events as e
           where e.package_id = p.id and e.stage in ('failed_attempt', 'exception')
             and e.created_at >= a.started_at and e.created_at <= p.expected_delivery_changed_at
         ) as held,
         -- So does an answer that withdraws it, which the check's audit records (trackingSync.ts).
         exists (
           select from public.tracking_sync_steps as s
           where s.attempt_id = a.id and s.step = 'persist_package' and s.details->>'expected_delivery_withdrawn' = 'true'
         ) as withdrawn
  from public.packages as p
  cross join lateral (
    select regexp_replace(substring(p.carrier_data->>'last_update' from 'T[0-9:.]+((?:\+\d{2}:?\d{2}|-(?!00:?00$)\d{2}:?\d{2}))$'),
      '^([+-]\d{2}):?(\d{2})$', '\1:\2') as stated
  ) as c
  left join pg_timezone_names as z on z.name = p.carrier_data->>'timezone'
  -- The check that dropped it: the parcel's last one begun by then.
  left join lateral (
    select a.id, a.started_at, a.previous_expected_delivery, a.delivery_clock_date from public.tracking_sync_attempts as a
    where a.package_id = p.id and a.started_at <= p.expected_delivery_changed_at
    order by a.started_at desc limit 1
  ) as a on true
  where p.expected_delivery is null and p.expected_delivery_changed_at >= :since and p.expected_delivery_changed_at < :upto
    and p.current_stage in ('pending', 'registered', 'accepted', 'in_transit', 'customs', 'out_for_delivery')
)
select carrier, current_stage as stage, 'delivery-tracker' as lane, count(*) as parcels,
       count(*) filter (where not held and not withdrawn and day < coalesce(local, west)) as passed,
       count(*) filter (where not held and not withdrawn and day >= coalesce(local, east)) as early,
       count(*) filter (where not held and not withdrawn and local is null and day >= west and day < east) as edge,
       count(*) filter (where not held and not withdrawn and day is null) as unknown, count(*) filter (where held) as held,
       count(*) filter (where withdrawn and not held) as withdrawn,
       array_to_string((array_agg(left(id::text, 8)
         order by not held and not withdrawn and day >= coalesce(local, east) desc nulls last, expected_delivery_changed_at desc))[1:5],
         ' ') as latest
from dropped
group by 1, 2
having count(*) filter (where held or withdrawn or day < coalesce(local, west)) < count(*)
order by early desc, parcels desc, carrier, stage;

\echo '== Planned steps passed: parcels on their way whose kept plan has a step dated over a day ago, by short id'
\echo '   the server serves a planned step only while it is ahead and the apps hide one as it passes, so such a step'
\echo '   shows only if that rule broke; with_plan: parcels whose plan the server can serve; written: parcels whose'
\echo '   passed step is at a clock the carrier holds back as written ahead, which the server serves apart, greyed'
with planned as (
  select p.id, p.carrier, s.dated, s.dated is not null and exists (
           -- At a clock the carrier holds back for this number: the same wall minute, or a clock on its bare day.
           select 1 from jsonb_array_elements_text(case
             when p.carrier_data->'routing'->'written_ahead'->>'number' = p.tracking_number
               and jsonb_typeof(p.carrier_data #> array['routing', 'written_ahead', 'carriers', c.planner]) = 'array'
               then p.carrier_data #> array['routing', 'written_ahead', 'carriers', c.planner]
             else '[]'::jsonb end) as clock
           where left(replace(clock, ' ', 'T'), 16) = left(replace(s.dated, ' ', 'T'), 16)
              or (s.dated ~ '^\d{4}-\d{2}-\d{2}$' and clock like s.dated || '%')
         ) as written
  from public.packages as p
  -- The plan of the carrier tracking the parcel now, as plannedSteps.ts serves it.
  cross join lateral (
    select coalesce(case when jsonb_typeof(p.carrier_data #> array['routing', 'planned', 'carriers',
      p.carrier_data->>'active_tracking_carrier']) = 'array' then p.carrier_data->>'active_tracking_carrier' end, p.carrier) as planner
  ) as c
  cross join lateral jsonb_array_elements(case
    when jsonb_typeof(p.carrier_data #> array['routing', 'planned', 'carriers', c.planner]) = 'array'
      then p.carrier_data #> array['routing', 'planned', 'carriers', c.planner]
    else '[]'::jsonb end) as step
  cross join lateral (select trim(coalesce(step->>'time', step->>'local_time')) as dated) as s
  where p.carrier_data->'routing'->'planned'->>'number' = p.tracking_number
    and p.current_stage not in ('delivered', 'returned')
), passed as (
  -- A day before yesterday in UTC has passed in every zone.
  select *, substring(dated from '^\d{4}-\d{2}-\d{2}') < to_char(now() at time zone 'UTC' - interval '1 day', 'YYYY-MM-DD') as gone
  from planned
)
select carrier, 'delivery-tracker' as lane, count(distinct id) as with_plan,
       count(distinct id) filter (where gone and not written) as passed,
       count(distinct id) filter (where gone and written) as written,
       array_to_string((array_agg(distinct left(id::text, 8)) filter (where gone and not written))[1:5], ' ') as sample
from passed
group by 1
order by passed desc, with_plan desc, carrier;

\echo '== Unmapped wording: open and seen in the window (new: first seen in it; … masks a rare word; look the wording up by id)'
-- Wording can quote a number or name a place, a shop or a person: its digits are masked, and so
-- is each word fewer than five stored wordings share once their digits are masked, so that
-- wordings differing only by a date or a time count once.
-- A carrier's wording last seen on a server version that another replaced more than 2 days ago
-- is left out: a followed parcel is checked again within a day, so the versions since no longer
-- produce it, and the replay expires its row after 8 days unseen (src/server/reviewQueues.ts).
-- Wording a universal provider relays (carrier `unknown`) is the provider's own and expires the same way. It
-- shows as relayed by the provider its sample scan names, beside the carrier of that scan's parcel.
with templates as (
  select o.id, o.carrier, o.provider_code, o.chosen_stage, o.count, o.first_seen, o.last_seen, o.last_seen_version, o.reviewed_at,
         regexp_replace(o.description_normalized, '[0-9]+', '#', 'g') as template,
         case when o.carrier <> 'unknown' then o.carrier
           else 'relayed by ' || coalesce(e.raw_data->>'universal_provider', 'a provider') || coalesce(' (' || p.carrier || ' parcel)', '') end as shown
  from public.tracking_status_observations as o
  left join public.tracking_events as e on o.carrier = 'unknown' and e.id = o.sample_event_id
  left join public.packages as p on p.id = e.package_id
),
common as (
  select word
  from (select distinct template from templates) as t cross join regexp_split_to_table(t.template, '[^[:alpha:]]+') as word
  where word <> ''
  group by word
  having count(*) >= 5
)
select t.id, t.shown as carrier, coalesce(t.provider_code, '-') as code,
       left(regexp_replace(string_agg(case when common.word is null and token.part[1] ~ '[[:alpha:]]' then '…' else token.part[1] end,
         '' order by token.n), '…([^[:alpha:]]*…)+', '…', 'g'), 80) as wording,
       t.chosen_stage as read_as, 'adapters' as lane, t.first_seen >= :since as new, t.count as sightings
from templates as t
cross join regexp_matches(t.template, '[[:alpha:]]+|[^[:alpha:]]+', 'g') with ordinality as token(part, n)
left join common on common.word = token.part[1]
where t.reviewed_at is null and t.last_seen >= :since and t.first_seen < :upto
  and not (t.carrier <> 'unknown' and exists (
    select from public.tracking_review_runs as run
    where run.started_at > t.last_seen and run.started_at < :upto - interval '2 days'
      and run.version is distinct from t.last_seen_version))
group by t.id, t.shown, t.provider_code, t.chosen_stage, t.first_seen, t.count
order by new desc, sightings desc, carrier, wording
limit 50;

\echo '== Provider deliveries read from wording: a universal provider''s delivered row stored in the window that a'
\echo '   wording rule read, on a parcel that is not delivered, by short id. A misread (a hand-over to the carrier read as'
\echo '   the delivery) shows here. The row keeps no wording ("Delivered"), so the replay cannot re-read it: once the'
\echo '   scraper''s rule is fixed and live, the row is removed by hand'
select left(e.package_id::text, 8) as parcel, left(e.id::text, 8) as row, p.carrier, p.current_stage as stage,
       e.raw_data->>'universal_provider' as provider, e.raw_data->>'stage_source' as read_by, 'adapters' as lane,
       to_char(e.occurred_at, 'YYYY-MM-DD HH24:MI') as dated, to_char(e.created_at, 'YYYY-MM-DD HH24:MI') as stored
from public.tracking_events as e
join public.packages as p on p.id = e.package_id
where e.created_at >= :since and e.created_at < :upto and e.stage = 'delivered'
  and coalesce(e.raw_data->>'universal_provider', '') <> '' and e.raw_data->>'stage_source' like 'wording:%'
  and p.current_stage <> 'delivered'
order by e.created_at desc;

\echo '== Support cases: opened in the window, held until then or opened again in it, and still open with a reason'
\echo '   repeats: cases of the same number typed again with a character more or less, counted under the first'
\echo '   same_shape: for each of the patterns in turn, other numbers of that shape filed in the 30 days before the window'
with cases as (
  select configured_carrier as carrier, detection_carrier as detected, array_to_string(reasons, ',') as reasons,
         array_to_string(array_remove(array[
           case when reasons && array['unknown_shape', 'ambiguous_shape', 'generic_postal', 'carrier_mismatch',
             'recognition_unknown', 'recognition_choice'] then 'carriers' end,
           case when 'no_direct_adapter' = any(reasons) then 'adapters' end], null), '+') as lane,
         (select count(*) from public.tracking_support_cases r where r.duplicate_of = c.id and r.fix_status = 'open') as repeats,
         private.tracking_number_pattern(tracking_number) as pattern
  from public.tracking_support_cases c
  -- A case held for a carrier recognition asks only through a browser waits until its hold ends.
  -- One whose parcel's latest check left no reason, its carrier having confirmed the number, needs
  -- no work: the next release's replay marks it fixed (reviewQueues.ts).
  where coalesce(reopened_at, held_until, first_seen) >= :since and coalesce(reopened_at, held_until, first_seen) < :upto and fix_status = 'open'
    and cardinality(reasons) > 0
    -- One whose filed carrier tracked the number is in the next list. So is one whose check began under no carrier, as
    -- the check of a number saved when recognition could not tell its carrier in time does, once that check filed its
    -- parcel under the carrier that tracked the number: a case keeps the carrier its last check began with.
    and not (direct_verified_carrier is not distinct from configured_carrier
      or (coalesce(configured_carrier, 'unknown') in ('unknown', 'intl-post') and exists (
        select from public.packages as p where p.tracking_number = c.tracking_number and p.carrier = c.direct_verified_carrier)))
    -- A repeat counts under its first case while that is open, and stands on its own once it is closed.
    and (duplicate_of is null or not exists (
      select from public.tracking_support_cases as t where t.id = c.duplicate_of and t.fix_status = 'open'))
), shapes as (
  select carrier, detected, reasons, lane, pattern, count(*) as cases, sum(repeats) as repeats from cases group by 1, 2, 3, 4, 5
), earlier as (
  -- A shape whose earlier cases were all ignored is still listed: the count says how often it came before.
  select private.tracking_number_pattern(tracking_number) as pattern, count(*) as filed,
         count(*) filter (where fix_status = 'ignored') as ignored
  from public.tracking_support_cases
  where first_seen >= :since - interval '30 days' and first_seen < :since and duplicate_of is null
  group by 1
)
select carrier, detected, reasons, lane, sum(s.cases) as cases, sum(repeats) as repeats,
       array_to_string((array_agg(s.pattern order by s.pattern))[1:3], '; ') as patterns,
       array_to_string((array_agg(coalesce(e.filed, 0) || case when e.ignored > 0 then ' (' || e.ignored || ' ignored)' else '' end
         order by s.pattern))[1:3], '; ') as same_shape
from shapes s left join earlier e using (pattern)
group by 1, 2, 3, 4
order by cases desc, carrier;

\echo '== Shapes detection could learn: support cases as above whose filed carrier, the one the reader chose or the check'
\echo '   moved the parcel to, tracked the number with dated scans of its own. The parcel is tracked, so nothing waits on'
\echo '   these; the next release''s replay closes the ones whose shape that carrier''s rules already fit'
select direct_verified_carrier as carrier, detection_carrier as detected, array_to_string(reasons, ',') as reasons,
       'carriers' as lane, count(*) as cases,
       sum((select count(*) from public.tracking_support_cases r where r.duplicate_of = c.id and r.fix_status = 'open')) as repeats,
       array_to_string((array_agg(distinct private.tracking_number_pattern(tracking_number)))[1:3], '; ') as patterns
from public.tracking_support_cases c
where coalesce(reopened_at, held_until, first_seen) >= :since and coalesce(reopened_at, held_until, first_seen) < :upto and fix_status = 'open'
  and cardinality(reasons) > 0
  and (direct_verified_carrier = configured_carrier
    or (coalesce(configured_carrier, 'unknown') in ('unknown', 'intl-post') and exists (
      select from public.packages as p where p.tracking_number = c.tracking_number and p.carrier = c.direct_verified_carrier)))
  and (duplicate_of is null or not exists (
    select from public.tracking_support_cases as t where t.id = c.duplicate_of and t.fix_status = 'open'))
group by 1, 2, 3
order by cases desc, carrier;

\echo '== Health incidents: notified in the window, or open and failing in it'
\echo '   lookups by their final outcome and refreshes; a direct step whose browser or proxy step answers is'
\echo '   on the dashboard only. open: no failure in the window, the incident waits for three healthy checks,'
\echo '   or closes once nothing was checked for 24 h'
select i.kind, i.subject,
       case when not i.active then 'over'
            when count(s.healthy) filter (where not s.healthy) = 0 then 'open'
            else 'failing' end as state,
       'adapters' as lane, to_char(i.last_notified_at, 'YYYY-MM-DD HH24:MI') as notified,
       count(s.healthy) filter (where not s.healthy) as failures, count(s.healthy) as checks
from public.tracking_health_incidents i
left join public.tracking_health_samples s
  on s.kind = i.kind and s.subject = i.subject and s.observed_at >= :since and s.observed_at < :upto
where i.kind <> 'direct'
  and ((i.last_notified_at >= :since and i.last_notified_at < :upto) or i.active or i.pending is not null)
group by i.kind, i.subject, i.active, i.last_notified_at, i.pending is not null
-- An open incident whose checks answered in the window, or that nothing checked, is not listed again
-- until it fails, its six-hourly reminder goes out, or it recovers or closes. An outage that opened again within
-- those six hours (`opened_again`) sends no notice, so its recovery lists nothing.
having (i.last_notified_at >= :since and i.last_notified_at < :upto) or i.pending is not null or count(s.healthy) filter (where not s.healthy) > 0
order by i.active desc, i.last_notified_at desc;

\echo '== Direct steps failing behind a fallback: carriers whose direct step failed ten times or more in the window'
\echo '   while the check still answered through the browser step or a provider (rescued). No alert reads these, and'
\echo '   each costs a browser or proxy step: a direct step that nearly always fails may be worth skipping. The weekly'
\echo '   review runs this with hours=168; samples are kept a week. usual: the most common failure category'
select d.subject as carrier, 'adapters' as lane, count(*) as direct_checks,
       count(*) filter (where not d.healthy) as failed,
       count(*) filter (where not d.healthy and r.rescued) as rescued,
       mode() within group (order by d.details->>'category') filter (where not d.healthy) as usual
from public.tracking_health_samples d
cross join lateral (select exists (select from public.tracking_health_samples r
  where r.attempt_id = d.attempt_id and r.kind = 'refresh' and r.healthy) as rescued) r
where d.kind = 'direct' and d.observed_at >= :since and d.observed_at < :upto
group by d.subject
having count(*) filter (where not d.healthy and r.rescued) >= 10
order by rescued desc, carrier;

\echo '== FedEx without its own answers: hours of the window with ten FedEx checks or more and none that FedEx itself'
\echo '   answered (its browser step), so providers served them or nothing did. ended: the hour''s end; asked: checks'
\echo '   whose lookup asked FedEx; refused: those its verification or edge stopped; served: those a provider answered'
with checks as (
  select a.started_at,
         (select s.details ->> 'lookup_trail' from public.tracking_sync_steps as s
          where s.attempt_id = a.id and s.step = 'fetch' and s.details ? 'lookup_trail' limit 1) as trail
  from public.tracking_sync_attempts as a
  where a.configured_carrier = 'fedex' and a.started_at >= :since and a.started_at < :upto
), hours as (
  select least(floor(extract(epoch from :upto - started_at) / 3600)::int, :hours - 1) as back, trail,
         substring(trail from '(?:^|; )fedex ([^;]*)') as own
  from checks
)
select 'fedex' as carrier, 'adapters' as lane,
       to_char(:upto - make_interval(hours => back), 'YYYY-MM-DD HH24:MI') as ended,
       count(*) as checks, count(own) as asked,
       count(*) filter (where own ~ 'challenge') as refused,
       count(*) filter (where trail ~ '(?:^|; )(?!fedex )[^;]*:ok') as served
from hours
group by back
having count(*) >= 10 and count(*) filter (where own ~ ':ok\M') = 0
order by back;

\echo '== Carriers that got worse: by one of the measures of yesterday (UTC) against the carrier''s own 28 days before,'
\echo '   told once an episode (metrics.carrier_worse), listed for the day after. parcels: up to three of them by short id'
\echo '   touched: parcels of those counted over yesterday and the day before; past: the same over the 28 days before those'
\echo '   failed: never answered for a known parcel, with an error; unanswered: nobody else did either; lost: had given'
\echo '   scans and gives none now; no_first_scan: three days after it was added; late: a scan missing from an answer'
\echo '   over 6 h after its time; ahead: a scan dated after it was stored; no_stage: words no rule reads; twice: one step'
\echo '   stored twice; not_newest: the saved stage is not the newest scan''s, a late label aside; day_missed: delivered on a'
\echo '   later day than promised; no_day: on its way without an expected day. A parcel counts once on each day'
select worse.carrier, worse.measure, worse.lane, worse.touched || ' of ' || worse.counted as touched,
       worse.past_touched || ' of ' || worse.past_counted as past, named.parcels
from metrics.carrier_worse((:upto at time zone 'UTC')::date - 1) as worse
cross join lateral (
  select array_to_string((array_agg(distinct one.id))[1:3], ' ') as parcels
  from private.carrier_quality_parcels as kept cross join lateral unnest(kept.parcels) as one (id)
  where kept.carrier = worse.carrier and kept.measure = worse.measure
    and kept.day between (:upto at time zone 'UTC')::date - 2 and (:upto at time zone 'UTC')::date - 1
) as named
order by worse.touched desc, worse.carrier, worse.measure;

\echo '== Carriers always worst: the three with the most parcels touched by one measure in the week before Friday 17:00 UTC,'
\echo '   each parcel counted once a day, listed when the window holds that hour. A carrier as bad as ever is never in the section above. Those known to be'
\echo '   down are left out, and so are what touched nobody on its last day and what a lane judged fine: add that to `judged` below with its day and the reason'
with judged (carrier, measure, judged_on, because) as (values
  ('brt', 'ahead', date '2026-12-24', 'It lists a delivery round before the round starts'),
  ('lex-th', 'lost', date '2026-12-25', 'Its tracker gives the current step alone, so no answer has scans'),
  ('seur', 'lost', date '2026-12-25', 'Its lookup drops a shipment about 15 days after its first scan')
),
friday as (
  select date_trunc('week', (:upto at time zone 'UTC') - interval '4 days 17 hours') + interval '4 days 17 hours' as told_at
),
week as (
  select one.carrier, one.measure, sum(one.touched) as touched, sum(one.counted) as counted,
         max(one.day) filter (where one.touched > 0) as last_day
  from friday
  join metrics.carrier_measures as one on one.day between friday.told_at::date - 7 and friday.told_at::date - 1
  where friday.told_at >= :since at time zone 'UTC'
    and one.measure in ('failed', 'lost', 'ahead', 'no_stage', 'twice', 'not_newest')
    and not exists (select from judged where judged.carrier = one.carrier and judged.measure = one.measure)
    and not exists (select from metrics.known_down as known where known.source = one.carrier and known.until >= friday.told_at::date)
  group by one.carrier, one.measure
  -- What touched nobody on the last day it could is over. One check in a hundred or so fails at every carrier's site
  -- and passes at the next: failures count from 2 %. The other measures are Peek's own mistakes, at any share.
  having max(one.day) filter (where one.touched > 0) = max(one.day) filter (where one.counted > 0)
    and (one.measure <> 'failed' or sum(one.touched) >= 0.02 * sum(one.counted))
),
worst as (
  select * from (select distinct on (carrier) * from week order by carrier, touched desc, measure) as one
  order by touched desc, carrier
  limit 3
)
select string_agg(format('%s %s %s of %s (%s)', worst.carrier, worst.measure, worst.touched, worst.counted,
         array_to_string(named.parcels, ' ')), '; ' order by worst.touched desc, worst.carrier) as worst, 'adapters' as lane
from worst
left join private.carrier_quality_parcels as named
  on named.carrier = worst.carrier and named.measure = worst.measure and named.day = worst.last_day
having count(*) > 0;

\echo '== Unfinished parcels a provider tracks, by the carrier that could take them (new: added in the window)'
\echo '   carriers: no carrier known; adapters: the adapter refuses, fails or half-answers the number, answered it without'
\echo '   movement, on local clocks only, without dates or behind a provider''s delivered or returned stage, or gave no'
\echo '   direct answer in 30 days, or was asked at the latest check and ended without history (adapter and how the lookup'
\echo '   ended, e.g. adapter rate_limited); captcha: a verification or captcha page stops the adapter; dormant: not checked for 24 h'
\echo '   because nobody follows it (a lookup whose link nobody opened for 24 h and that has no alert: opening its link checks it);'
\echo '   none: the carrier answers and the provider history is kept or fills in its partial answer, the parcel'
\echo '   already shows the newest scan of its answer set aside as older (answer shows an earlier leg), Peek asks'
\echo '   the reader for the input the carrier needs (reader asked for input), the carrier has no such parcel'
\echo '   while the provider shows only the sender''s advance notice (provider shows the notice alone), or our own'
\echo '   pacing refused the carrier''s read at the latest check and its next check asks it (carrier paced);'
\echo '   delivery-tracker: its adapter answers other parcels and the latest check did not ask it (carrier not asked),'
\echo '   its answer was set aside as older than the parcel''s newest scan (answer older than parcel), or the sync'
\echo '   refused its latest answer for lacking the parcel''s progress (answer lacks the parcel''s progress)'
\echo '   could_take: the carrier that answered or a provider names, else for an unfiled parcel the one detection names,'
\echo '   else the one whose input Peek asks its reader for'
-- private.tracking_gaps classifies them, as the carrier dashboard's goals count them.
select carrier, could_take, provider, lane, why,
       count(*) filter (where created_at >= :since and created_at < :upto) as new, count(*) as parcels,
       array_to_string((array_agg(distinct private.tracking_number_pattern(tracking_number)))[1:3], '; ') as patterns
from private.tracking_gaps
where provider is not null
group by 1, 2, 3, 4, 5
order by parcels desc, could_take, provider;

\echo '== Followed parcels not checked two hours past their turn: a scheduler fault, none expected (new: added in the window)'
\echo '   why: due, the scheduled runs found the check due for two hours or more by the parcel''s own cadence, the last one'
\echo '   and one 20 minutes before it (late_parcels, the 20 longest; not those a carrier''s limits held back, nor an'
\echo '   account''s number nobody has answered, whose rechecks wait for every other parcel), and none has come since;'
\echo '   over 26 h, last checked that long ago though the slowest cadence of a followed parcel with a scan is a day, and'
\echo '   not named by those runs: the schedule lost it, or its carrier''s limits hold it back.'
\echo '   Over 26 h reads an account''s parcel, or a lookup with an alert or a link opened in 24 h; never-checked Amazon'
\echo '   parcels and routing deferrals left out, a hold until every source''s turn (quiet_until) to the parcel''s next hour after it.'
\echo '   Lookups nobody follows leave the schedule (the dormant lane above); a parcel whose check was queued in the last'
\echo '   hour, as opening a link queues one or moves up a release''s, is left out until that check has come, and so is'
\echo '   one a hand fix reopened in the last hour (the stored-scan replay taking a delivery back), which the schedule'
\echo '   takes up again. A held return (return_held) is open: the schedule keeps it, here and in the list below.'
\echo '   One whose scheduled checks Peek stopped, 30 days past a delivery its carrier wrote in advance with no real scan'
\echo '   since (card 718), is left out here and below: a refresh or an opened link still checks it. So is one its owner'
\echo '   marked as delivered (marked_delivered_at), which only a check of that parcel alone reads again.'
with runs as (
  select job.started_at, case when jsonb_typeof(job.result->'late_parcels') = 'array' then job.result->'late_parcels' else '[]'::jsonb end as late
  from public.sync_jobs as job
  where job.kind = 'scheduled' and job.state = 'succeeded' and job.started_at > now() - interval '1 hour'
), last_run as (
  select started_at, late from runs order by started_at desc limit 1
), late as (
  -- An owner back in the app as the server restarts quickens a cadence no run saw before: read as hours late until the
  -- next runs have checked those parcels. So one run's word is not enough.
  select package.id, 'due' as why
  from last_run
    cross join lateral jsonb_array_elements_text(last_run.late) as named(id)
    join public.packages as package on package.id::text = named.id
  where package.archived_at is null and package.marked_delivered_at is null
    and (package.last_synced_at is null or package.last_synced_at < last_run.started_at)
    and exists (select 1 from runs where runs.started_at <= last_run.started_at - interval '20 minutes' and runs.late ? named.id)
), unnamed as (
  select package.id, 'over 26 h' as why
  from public.packages as package
  where package.archived_at is null
    and (package.current_stage not in ('pending', 'delivered', 'returned') or package.carrier_data->>'return_held' = 'true')
    -- A parcel checked once a day is due at 24 h, and a run busy with the lookups due takes it up to an hour late.
    and package.last_synced_at < now() - interval '26 hours' and package.sync_status is distinct from 'unsupported'
    -- A parcel its owner marked as delivered leaves the schedule (activePackages, supabase.ts) until it is archived.
    and package.marked_delivered_at is null
    and not coalesce(case when pg_input_is_valid(package.carrier_data->'routing'->>'next_check_at', 'timestamptz')
      then (package.carrier_data->'routing'->>'next_check_at')::timestamptz > now() end, false)
    and not coalesce(case when pg_input_is_valid(package.carrier_data->'routing'->>'quiet_until', 'timestamptz')
      then (package.carrier_data->'routing'->>'quiet_until')::timestamptz > now() - interval '1 hour' end, false)
    and (package.user_id is not null or (package.one_off and exists (
      select 1 from public.parcel_links as link
      where link.package_id = package.id and (link.last_opened_at > now() - interval '24 hours' or exists (
        select 1 from public.parcel_link_alerts as alert where alert.link_id = link.id and (link.shared or alert.owner))))))
    -- Peek stops checking a parcel on schedule 30 days past the delivery its carrier wrote in advance while no real scan
    -- has come since (checksStopped, trackingSync.ts): its check is not due. A step written without its zone is read as
    -- stopped at the earliest that any zone makes it, and as newer than a scan until its day ends everywhere: the run,
    -- which knows the zone, names the parcel if its check is still due.
    and not coalesce((
      select max(written.earliest) <= now() - interval '30 days'
        and coalesce(case when pg_input_is_valid(package.carrier_data->'routing'->>'last_event_at', 'timestamptz')
          then (package.carrier_data->'routing'->>'last_event_at')::timestamptz < max(written.latest) end, true)
      from (
        select case when step.zoned then step.at::timestamptz else step.day::date - interval '14 hours' end as earliest,
          case when step.zoned then step.at::timestamptz else step.day::date + interval '36 hours' end as latest
        from jsonb_each(case when jsonb_typeof(package.carrier_data #> '{routing,written_ahead,carriers}') = 'object'
            then package.carrier_data #> '{routing,written_ahead,carriers}' else '{}'::jsonb end) as ahead(carrier, clocks)
          cross join lateral jsonb_array_elements(case when jsonb_typeof(package.carrier_data #> array['routing', 'planned', 'carriers', ahead.carrier]) = 'array'
            then package.carrier_data #> array['routing', 'planned', 'carriers', ahead.carrier] else '[]'::jsonb end) as listed(step)
          cross join lateral (select listed.step->>'time' as at, left(coalesce(listed.step->>'time', listed.step->>'local_time'), 10) as day,
            coalesce(listed.step->>'time' ~ '^\d{4}-\d\d-\d\d[T ].*(Z|[+-]\d\d:?\d\d)$' and pg_input_is_valid(listed.step->>'time', 'timestamptz'), false) as zoned) as step
        where package.carrier_data #>> '{routing,written_ahead,number}' = package.tracking_number
          and case when jsonb_typeof(ahead.clocks) = 'array' then jsonb_array_length(ahead.clocks) > 0 else false end
          and listed.step->>'stage' = 'delivered' and step.day ~ '^\d{4}-\d\d-\d\d$' and pg_input_is_valid(step.day, 'date')
      ) as written
    ), false)
    -- A dormant lookup's reopened link queues its check, which a scheduled run makes way for after its current check:
    -- the check is coming. So is one of a release's re-check the opening moved up, which keeps the time it was queued.
    -- One still waiting an hour after either stays listed, since the queue is stuck.
    and not exists (select 1 from public.sync_jobs as job where job.package_id = package.id and job.state in ('queued', 'running')
      and (job.requested_at > now() - interval '1 hour' or (job.reason = 'release' and job.priority > -30 and exists (
        select 1 from public.parcel_links as opened
        where opened.package_id = package.id and opened.last_opened_at > now() - interval '1 hour'))))
    -- A delivered or returned parcel leaves the schedule and keeps its last check; a hand fix that reopens it (the
    -- stored-scan replay reading a delivery as a shop arrival) puts it back with that old check: the check is coming.
    -- One still unchecked an hour after the fix stays listed.
    and not exists (select 1 from private.hand_stage_changes as hand where hand.package_id = package.id
      and hand.changed_at > package.last_synced_at and hand.changed_at > now() - interval '1 hour')
    and not exists (select 1 from late where late.id = package.id)
)
select case when package.user_id is not null then 'account' else 'lookup' end as kind, package.carrier,
       package.carrier_data->>'tracking_provider' as provider, package.sync_status,
       count(*) filter (where package.created_at >= :since and package.created_at < :upto) as new, count(*) as parcels,
       min(package.last_synced_at)::timestamp(0) as oldest_check, listed.why
from (select * from late union all select * from unnamed) as listed
  join public.packages as package on package.id = listed.id
group by package.user_id is not null, package.carrier, provider, package.sync_status, listed.why
order by parcels desc, kind, carrier;

\echo '== Lookups behind schedule: every scheduled run of the last 30 minutes found a followed lookup due for over an hour,'
\echo '   none expected. The runs can''t keep up: lookups of many carriers not checked for 8 h, below, are then the runs'''
\echo '   capacity, not those carriers. Runs: the runs since; due: the lookups due when the latest started; waited_min: how'
\echo '   long the longest-waiting of them had been due, at the latest run and at the run where it was shortest. The waits'
\echo '   leave out a lookup its carrier''s limits held back (Correios, AliExpress): scheduled_sync_held_overdue_seconds has its own.'
with runs as (
  select job.started_at, (job.result->>'lookups_due')::int as due, (job.result->>'lookup_overdue_s')::int as overdue_s
  from public.sync_jobs as job
  where job.kind = 'scheduled' and job.started_at > now() - interval '30 minutes' and job.result ? 'lookup_overdue_s'
)
select 'lookup' as kind, count(*) as runs, (array_agg(due order by started_at desc))[1] as due,
       (array_agg(overdue_s order by started_at desc))[1] / 60 as waited_min, min(overdue_s) / 60 as least_waited_min
from runs
having count(*) >= 3 and min(started_at) <= now() - interval '20 minutes' and min(overdue_s) > 3600;

\echo '== Followed lookups not checked for 8 h to 24 h: two hours past the 6 h of one nobody waits for, or one stuck at its'
\echo '   label, none expected (new: added in the window). A lookup with a scan, an alert or a link opened in 24 h; routing'
\echo '   deferrals, a delivery postcode awaited, scans over 14 days old, a check queued or moved up in the last hour and a'
\echo '   hand fix reopening the lookup in the last hour left out, and so is one its own carrier dropped a week after its'
\echo '   newest scan, which the schedule checks daily. Many at once: the runs can''t keep up (Lookups behind schedule).'
select package.carrier, package.sync_status,
       count(*) filter (where package.created_at >= :since and package.created_at < :upto) as new, count(*) as parcels,
       min(package.last_synced_at)::timestamp(0) as oldest_check
from public.packages as package
  -- The carrier the parcel is tracked under: the one a handoff moved it to (deliveringCarrier, trackingSync.ts).
  cross join lateral (select case when package.carrier_data->>'original_carrier' = package.carrier
    and coalesce(package.carrier_data->>'active_tracking_carrier', '') not in ('', package.carrier)
    then package.carrier_data->>'active_tracking_carrier' else package.carrier end as carrier) as delivering
where package.one_off and package.archived_at is null
  and (package.current_stage not in ('pending', 'delivered', 'returned') or package.carrier_data->>'return_held' = 'true')
  and package.last_synced_at < now() - interval '8 hours'
  and package.last_synced_at >= now() - interval '24 hours'
  and package.sync_status is distinct from 'unsupported'
  and package.marked_delivered_at is null
  and not coalesce(case when pg_input_is_valid(package.carrier_data->'routing'->>'next_check_at', 'timestamptz')
    then (package.carrier_data->'routing'->>'next_check_at')::timestamptz > now() end, false)
  and not coalesce(case when pg_input_is_valid(package.carrier_data->'routing'->>'quiet_until', 'timestamptz')
    then (package.carrier_data->'routing'->>'quiet_until')::timestamptz > now() - interval '1 hour' end, false)
  and package.carrier_data->'routing'->'input_needed'->>'field' is distinct from 'dpdPostcode'
  -- Its own carrier, which answered for the number, said at its last check that it holds no such parcel, a week or more
  -- after its newest scan, nothing else answering either (droppedByCarrier, trackingSync.ts): the schedule asks it daily.
  and not coalesce(package.sync_status = 'error'
    and package.carrier_data->'routing'->>'confirmed_carrier' = delivering.carrier
    and package.carrier_data #>> array['routing', 'failures', delivering.carrier, 'kind'] in ('not_found', 'no_history')
    and greatest(
      case when pg_input_is_valid(package.carrier_data->'routing'->>'last_event_at', 'timestamptz')
        then (package.carrier_data->'routing'->>'last_event_at')::timestamptz end,
      case when pg_input_is_valid(package.carrier_data->>'last_update', 'timestamptz')
        then (package.carrier_data->>'last_update')::timestamptz end) <= now() - interval '7 days', false)
  -- Peek stops checking a parcel on schedule 30 days past the delivery its carrier wrote in advance while no real scan
  -- has come since (checksStopped, trackingSync.ts): its check is not due. A step written without its zone is read as
  -- stopped at the earliest that any zone makes it, and as newer than a scan until its day ends everywhere: the run,
  -- which knows the zone, names the parcel if its check is still due.
  and not coalesce((
    select max(written.earliest) <= now() - interval '30 days'
      and coalesce(case when pg_input_is_valid(package.carrier_data->'routing'->>'last_event_at', 'timestamptz')
        then (package.carrier_data->'routing'->>'last_event_at')::timestamptz < max(written.latest) end, true)
    from (
      select case when step.zoned then step.at::timestamptz else step.day::date - interval '14 hours' end as earliest,
        case when step.zoned then step.at::timestamptz else step.day::date + interval '36 hours' end as latest
      from jsonb_each(case when jsonb_typeof(package.carrier_data #> '{routing,written_ahead,carriers}') = 'object'
          then package.carrier_data #> '{routing,written_ahead,carriers}' else '{}'::jsonb end) as ahead(carrier, clocks)
        cross join lateral jsonb_array_elements(case when jsonb_typeof(package.carrier_data #> array['routing', 'planned', 'carriers', ahead.carrier]) = 'array'
          then package.carrier_data #> array['routing', 'planned', 'carriers', ahead.carrier] else '[]'::jsonb end) as listed(step)
        cross join lateral (select listed.step->>'time' as at, left(coalesce(listed.step->>'time', listed.step->>'local_time'), 10) as day,
          coalesce(listed.step->>'time' ~ '^\d{4}-\d\d-\d\d[T ].*(Z|[+-]\d\d:?\d\d)$' and pg_input_is_valid(listed.step->>'time', 'timestamptz'), false) as zoned) as step
      where package.carrier_data #>> '{routing,written_ahead,number}' = package.tracking_number
        and case when jsonb_typeof(ahead.clocks) = 'array' then jsonb_array_length(ahead.clocks) > 0 else false end
        and listed.step->>'stage' = 'delivered' and step.day ~ '^\d{4}-\d\d-\d\d$' and pg_input_is_valid(step.day, 'date')
    ) as written
  ), false)
  and coalesce(case when pg_input_is_valid(package.carrier_data->'routing'->>'last_event_at', 'timestamptz')
    then (package.carrier_data->'routing'->>'last_event_at')::timestamptz > now() - interval '14 days' end, true)
  and exists (
    select 1 from public.parcel_links as link
    where link.package_id = package.id and (link.last_opened_at > now() - interval '24 hours' or exists (
      select 1 from public.parcel_link_alerts as alert where alert.link_id = link.id and (link.shared or alert.owner))))
  and not exists (select 1 from public.sync_jobs as job where job.package_id = package.id and job.state in ('queued', 'running')
    and (job.requested_at > now() - interval '1 hour' or (job.reason = 'release' and job.priority > -30 and exists (
      select 1 from public.parcel_links as opened
      where opened.package_id = package.id and opened.last_opened_at > now() - interval '1 hour'))))
  and not exists (select 1 from private.hand_stage_changes as hand where hand.package_id = package.id
    and hand.changed_at > package.last_synced_at and hand.changed_at > now() - interval '1 hour')
group by 1, 2
order by parcels desc, carrier;

\echo '== Reader feedback: answers other than right not reviewed yet (new: given or completed with a note in the window)'
\echo '   carriers: no carrier found, or the wrong one; adapters: the carrier''s status, steps, times or places, or a parcel'
\echo '   not received that the page said a carrier''s scan delivered; delivery-tracker: a wrong estimate (the carrier''s'
\echo '   date or Peek AI''s, in shown.peek_ai), or no reason given. A parcel not received that the page said is on its'
\echo '   way, or delivered by steps written in advance, is only counted. app assistant: a connected assistant says the'
\echo '   carrier''s own tracking website shows the parcel otherwise.'
\echo '   Each stays listed until its lane closes it with what it was:'
\echo '   ops/review/close-feedback.sql with its id, a review note and its outcome (docs/OBSERVABILITY.md)'
select format('%s right, %s wrong, %s found elsewhere, %s not received', count(*) filter (where answer = 'right'),
         count(*) filter (where answer = 'wrong'), count(*) filter (where answer = 'found_elsewhere'),
         count(*) filter (where answer = 'not_received')) as counts
from public.parcel_feedback
where created_at >= :since and created_at < :upto \gset feedback_
\echo '   answers given in the window:' :feedback_counts
-- A reader's words can quote a number or name a person or a shop: a note is only counted, a
-- carrier's name shows its first three words with digits masked, and a tracking page shows its
-- host alone.
select f.id, f.updated_at >= :since and f.updated_at < :upto as new, to_char(f.created_at, 'YYYY-MM-DD HH24:MI') as given,
       f.carrier, f.answer, f.app,
       coalesce(nullif(array_to_string(f.reasons, ','), ''), '-') as reasons,
       case when f.note is null then 'no' else 'yes' end as note,
       coalesce(left(substring(regexp_replace(f.carrier_name, '[0-9]+', '#', 'g') from '^\s*([^[:space:]]+(?:\s+[^[:space:]]+){0,2})'), 40),
         lower(substring(f.tracking_page
           from '^(?:[[:alpha:]][[:alnum:]+.-]*://)?(?:[^/?#@[:space:]]*@)?([[:alnum:]-]+(?:\.[[:alnum:]-]+)+)(?:[:/?#]|$)')),
         case when f.tracking_page is not null then '<page>' end, '-') as named,
       private.tracking_number_pattern(f.tracking_number) as pattern,
       case when f.answer = 'not_received' then 'adapters'
            when f.answer = 'found_elsewhere' or 'carrier' = any(f.reasons) or f.carrier in ('unknown', 'intl-post')
              then 'carriers'
            when f.reasons && array['arrived', 'status', 'steps', 'time_place'] then 'adapters'
            else 'delivery-tracker' end as lane
from public.parcel_feedback f
-- An answer stays listed until it is closed, so one that was never routed comes back every
-- hour. A note can follow its reason within the hour: updated_at marks it new again once it has.
where f.answer <> 'right' and f.reviewed_at is null
  -- A parcel not received is Peek's to check only when the page said a carrier's scan delivered it.
  and (f.answer <> 'not_received' or f.page_said = 'delivered')
order by new desc, f.created_at desc;
