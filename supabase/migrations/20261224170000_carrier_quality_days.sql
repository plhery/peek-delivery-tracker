-- The same twelve measures for every carrier, every day. metrics.carrier_health_days tells whether a carrier's site
-- answers; nothing told whether what it answers got worse: parcels it lost, scans that come late or carry a wrong clock,
-- wordings without a stage, expected days gone. metrics.carrier_quality_days keeps one row per carrier and UTC day, each
-- measure as parcels touched out of parcels counted, from the checks and scans already stored; metrics.carrier_worse
-- names the carriers that got clearly worse than their own past four weeks, for ops/review/signals.sql.
-- See docs/OBSERVABILITY.md.
--
-- Nothing in `metrics` names a parcel: up to three short ids behind each count go to private.carrier_quality_parcels.
-- The server calls public.record_carrier_quality after each scheduled sync, so this goes before it. A stored day is
-- final: past days are filled by hand, one at a time, with metrics.record_carrier_quality(day).

create table metrics.carrier_quality_days (
  day date not null,
  carrier text not null check (length(carrier) between 1 and 100),
  known integer not null,
  failed integer not null,
  unanswered integer not null,
  lost integer not null,
  added integer not null,
  no_first_scan integer not null,
  followed integer not null,
  late integer not null,
  scanned integer not null,
  ahead integer not null,
  no_stage integer not null,
  twice integer not null,
  moved integer not null,
  no_place integer not null,
  saved integer not null,
  not_newest integer not null,
  promised integer not null,
  day_missed integer not null,
  day_early integer not null,
  on_way integer not null,
  no_day integer not null,
  primary key (day, carrier),
  check (failed between 0 and known and unanswered between 0 and known and lost between 0 and known
    and no_first_scan between 0 and added and late between 0 and followed and ahead between 0 and scanned
    and no_stage between 0 and scanned and twice between 0 and scanned and no_place between 0 and moved
    and not_newest between 0 and saved and day_missed between 0 and promised and day_early between 0 and promised - day_missed
    and no_day between 0 and on_way)
);

comment on table metrics.carrier_quality_days is
  'Twelve measures of what each carrier''s tracking gave on a UTC day, all in parcels: known, added, followed, scanned, moved, saved, promised and on_way are counted, the other columns are the ones touched among them, day_early for information. A universal provider stands under its own name, with a capital letter. Kept 400 days.';
comment on column metrics.carrier_quality_days.known is 'Parcels already seen moving that the carrier was asked for.';
comment on column metrics.carrier_quality_days.failed is 'Of known: it never answered that day, and at least one lookup ended in an error.';
comment on column metrics.carrier_quality_days.unanswered is 'Of known: it never answered, nor did any other source.';
comment on column metrics.carrier_quality_days.lost is
  'Of known: it had given scans, and now says it does not know the parcel or answers without one.';
comment on column metrics.carrier_quality_days.added is 'Parcels added three days before, under the carrier they are filed under now.';
comment on column metrics.carrier_quality_days.no_first_scan is 'Of added: still without a scan from anyone.';
comment on column metrics.carrier_quality_days.followed is
  'Parcels with a new scan that has a clock time, from a source that had given scans and answered in the day before.';
comment on column metrics.carrier_quality_days.late is 'Of followed: a scan was missing from an answer taken over 6 hours after its time.';
comment on column metrics.carrier_quality_days.scanned is 'Parcels with a new scan.';
comment on column metrics.carrier_quality_days.ahead is 'Of scanned: a scan dated over 10 minutes after it was stored, by the time its carrier first gave it.';
comment on column metrics.carrier_quality_days.no_stage is 'Of scanned: a scan whose words gave no stage, a notice its carrier''s map leaves without one aside.';
comment on column metrics.carrier_quality_days.twice is 'Of scanned: the same words, place and minute stored twice from the same source.';
comment on column metrics.carrier_quality_days.moved is 'Parcels with a new scan in transit, in customs, out for delivery or later.';
comment on column metrics.carrier_quality_days.no_place is 'Of moved: none of those scans says where.';
comment on column metrics.carrier_quality_days.saved is 'Parcels with scans that a check of the day got an answer for.';
comment on column metrics.carrier_quality_days.not_newest is
  'Of saved: the status the day left, not delivered or returned, is not the stage of the newest scan, a label or an acceptance after the parcel moved aside.';
comment on column metrics.carrier_quality_days.promised is
  'Deliveries first read that day, at most two days old, of parcels that had an expected day.';
comment on column metrics.carrier_quality_days.day_missed is 'Of promised: delivered on a later day.';
comment on column metrics.carrier_quality_days.day_early is 'Of promised: delivered on an earlier day. No measure: a carrier that gets faster got no worse.';
comment on column metrics.carrier_quality_days.on_way is 'Parcels on their way that the carrier answered for.';
comment on column metrics.carrier_quality_days.no_day is 'Of on_way: without an expected day.';

create table private.carrier_quality_parcels (
  day date not null,
  carrier text not null,
  measure text not null,
  parcels text[] not null check (cardinality(parcels) between 1 and 3),
  primary key (day, carrier, measure)
);

comment on table private.carrier_quality_parcels is
  'Up to three parcels behind each count of metrics.carrier_quality_days, by the first 8 characters of their ids, for the review signals. Kept 60 days.';

create view metrics.carrier_measures as
select kept.day, kept.carrier, one.measure, one.touched, one.counted
from metrics.carrier_quality_days as kept
cross join lateral (values
  ('failed', kept.failed, kept.known),
  ('unanswered', kept.unanswered, kept.known),
  ('lost', kept.lost, kept.known),
  ('no_first_scan', kept.no_first_scan, kept.added),
  ('late', kept.late, kept.followed),
  ('ahead', kept.ahead, kept.scanned),
  ('no_stage', kept.no_stage, kept.scanned),
  ('no_place', kept.no_place, kept.moved),
  ('twice', kept.twice, kept.scanned),
  ('not_newest', kept.not_newest, kept.saved),
  ('day_missed', kept.day_missed, kept.promised),
  ('no_day', kept.no_day, kept.on_way)
) as one (measure, touched, counted)
where one.counted > 0;

comment on view metrics.carrier_measures is
  'metrics.carrier_quality_days with a row per measure: parcels touched out of parcels counted. Over several days a parcel counts on each.';

create function metrics.record_carrier_quality(p_day date)
returns void
language plpgsql
security definer
set search_path = ''
set plan_cache_mode = 'force_custom_plan'
as $$
declare
  starts constant timestamptz := p_day::timestamp at time zone 'UTC';
  ends constant timestamptz := (p_day + 1)::timestamp at time zone 'UTC';
begin
  -- Once its day is over, and never again: rows re-timed or deleted by hand since would change the past.
  if ends > now() or exists (select 1 from metrics.carrier_quality_days as kept where kept.day = p_day) then
    return;
  end if;

  with attempt as materialized (
    select sync.package_id, sync.configured_carrier, sync.source_carrier, sync.outcome, sync.started_at, sync.completed_at,
      coalesce(sync.previous_stage, 'pending') as stage_before, sync.selected_stage as stage_read,
      sync.previous_expected_delivery as expected, coalesce(sync.events_normalized, 0) = 0 as no_scans,
      case when jsonb_typeof(sync.lookups) = 'object' then sync.lookups end as lookups
    from public.tracking_sync_attempts as sync
    where sync.started_at >= starts and sync.started_at < ends
  ), served as (
    -- Every check of the day, those that left the carrier's own lookup out too.
    select attempt.package_id from attempt where attempt.outcome in ('updated', 'unchanged') group by attempt.package_id
  ), asked as (
    -- A parcel once for each of its own carriers asked: the one it is filed under and the one that delivers it.
    select attempt.package_id, lookup.key as carrier,
      bool_or(lookup.value = 'success') as answered,
      bool_or(lookup.value = 'error') as errored,
      bool_or(lookup.value in ('not_found', 'no_history')) as not_found,
      coalesce(bool_and(attempt.no_scans)
        filter (where lookup.value = 'success' and attempt.outcome in ('updated', 'unchanged')), false) as empty,
      bool_or(attempt.stage_before not in ('pending', 'registered')) as known,
      attempt.package_id in (select served.package_id from served) as served,
      bool_or(lookup.value = 'success' and attempt.stage_before in ('accepted', 'in_transit', 'customs', 'out_for_delivery')) as on_way,
      bool_or(lookup.value = 'success' and attempt.stage_before in ('accepted', 'in_transit', 'customs', 'out_for_delivery')
        and attempt.expected is not null) as dated
    from attempt
    left join public.packages as package on package.id = attempt.package_id
    cross join lateral jsonb_each_text(attempt.lookups) as lookup
    where lookup.value <> 'paced'
      and lookup.key in (attempt.configured_carrier, package.carrier_data ->> 'active_tracking_carrier')
    group by attempt.package_id, lookup.key
  ), scan as materialized (
    select event.id, event.package_id, event.stage, event.occurred_at, event.created_at,
      -- When it was stored it had the time its carrier first gave it, whatever the carrier re-dated it to since.
      case when pg_input_is_valid(event.raw_data ->> 'retimed_from', 'timestamptz')
        then (event.raw_data ->> 'retimed_from')::timestamptz else event.occurred_at end as given_at,
      split_part(event.provider_event_id, ':', 1) as source,
      -- A universal provider's scans are its own, whatever carrier it names in them.
      coalesce(event.raw_data ->> 'universal_provider', split_part(event.provider_event_id, ':', 1)) as carrier,
      lower(regexp_replace(btrim(event.description), '\s+', ' ', 'g')) as words,
      btrim(coalesce(event.location, '')) as place,
      coalesce(event.raw_data ->> 'stage_source' = 'none', false) as unread,
      -- A notice the carrier's map leaves in the stage before it is read: "Recipient informed by email".
      event.raw_data ? 'kept_stage' as notice,
      -- Midnight is how a day without a clock is written.
      coalesce(coalesce(event.raw_data ->> 'local_time', event.raw_data ->> 'time') ~ '[T ]\d\d:\d\d'
        and coalesce(event.raw_data ->> 'local_time', event.raw_data ->> 'time') !~ '[T ]00:00(:00)?($|[^\d:])'
        and not event.raw_data ? 'observed_without_provider_timestamp', false) as timed
    from public.tracking_events as event
    where event.created_at >= starts and event.created_at < ends and event.provider_event_id not like 'app:%'
  ), read as (
    select scan.*,
      not scan.unread and scan.stage in ('in_transit', 'customs', 'out_for_delivery', 'ready_for_pickup', 'failed_attempt', 'delivered') as moving,
      -- The source's last answer before the one that brought the scan, once it had given scans: the first answer brings
      -- a whole history at once.
      case when scan.timed and exists (
        select 1 from public.tracking_events as earlier
        where earlier.package_id = scan.package_id and earlier.created_at < scan.created_at - interval '10 minutes'
          and starts_with(earlier.provider_event_id, scan.source || ':')
      ) then (
        select max(sync.started_at) from public.tracking_sync_attempts as sync
        where sync.package_id = scan.package_id
          and sync.started_at < scan.created_at - interval '1 minute' and sync.started_at > scan.created_at - interval '1 day'
          and sync.outcome in ('updated', 'unchanged') and sync.lookups ->> scan.source = 'success'
      ) end as answered_before,
      scan.words <> '' and exists (
        select 1 from public.tracking_events as twin
        where twin.package_id = scan.package_id and starts_with(twin.provider_event_id, scan.source || ':')
          and twin.occurred_at between scan.occurred_at - interval '1 minute' and scan.occurred_at + interval '1 minute'
          and (twin.created_at, twin.id) < (scan.created_at, scan.id)
          and lower(regexp_replace(btrim(twin.description), '\s+', ' ', 'g')) = scan.words
          and (scan.place = '' or btrim(coalesce(twin.location, '')) in ('', scan.place))
      ) as twice
    from scan
  ), scanned as (
    select read.package_id, read.carrier,
      bool_or(read.answered_before is not null) as followed,
      bool_or(read.answered_before > read.given_at + interval '6 hours') as late,
      bool_or(read.given_at > read.created_at + interval '10 minutes') as ahead,
      bool_or(read.unread and not read.notice) as no_stage,
      bool_or(read.twice) as twice,
      bool_or(read.moving) as moved,
      not bool_or(read.moving and read.place <> '') as no_place
    from read
    group by read.package_id, read.carrier
  ), last_check as (
    select one.*, coalesce(later.stage, package.current_stage) as stage_saved, package.marked_delivered_at is not null as marked
    from (
      select distinct on (attempt.package_id) attempt.package_id, attempt.completed_at,
        coalesce(nullif(attempt.source_carrier, 'unknown'), attempt.configured_carrier) as carrier
      from attempt
      where attempt.outcome in ('updated', 'unchanged')
      order by attempt.package_id, attempt.started_at desc
    ) as one
    join public.packages as package on package.id = one.package_id
    -- The stage the day left saved is the one the next check found. A check's own selected_stage is what its answer
    -- read, which the parcel does not always take: a label after it moved, a provider's doubtful delivery.
    left join lateral (
      select coalesce(sync.previous_stage, 'pending') as stage from public.tracking_sync_attempts as sync
      where sync.package_id = one.package_id and sync.started_at >= ends
      order by sync.started_at
      limit 1
    ) as later on true
  ), saved as (
    select last_check.package_id, last_check.carrier,
      not last_check.marked and last_check.stage_saved not in ('delivered', 'returned')
      and not (newest.stage = 'registered' and last_check.stage_saved = 'accepted' and coalesce(moved.stage, 'exception') = 'exception')
      and not exists (
        -- Scans of the same minute have no order: any of them can be the newest.
        select 1 from public.tracking_events as event
        cross join lateral (select case when moved.stage in ('in_transit', 'customs', 'out_for_delivery', 'failed_attempt', 'ready_for_pickup')
          then moved.occurred_at else newest.occurred_at end as occurred_at) as shown
        where event.package_id = last_check.package_id and event.provider_event_id not like 'app:%' and event.created_at < ends
          and event.occurred_at between shown.occurred_at - interval '1 minute' and shown.occurred_at + interval '1 minute'
          and event.stage = last_check.stage_saved
      ) as not_newest
    from last_check
    cross join lateral (
      select event.stage, event.occurred_at from public.tracking_events as event
      where event.package_id = last_check.package_id and event.provider_event_id not like 'app:%' and event.created_at < ends
        and event.stage <> 'pending' and event.occurred_at <= last_check.completed_at + interval '10 minutes'
      order by event.occurred_at desc
      limit 1
    ) as newest
    -- A label or an acceptance after the parcel moved is a notice, as the apps read it (currentScan, src/lib/stages.ts):
    -- the status stays that of the scan before.
    left join lateral (
      select event.stage, event.occurred_at from public.tracking_events as event
      where newest.stage in ('registered', 'accepted') and event.package_id = last_check.package_id
        and event.provider_event_id not like 'app:%' and event.created_at < ends
        and event.stage not in ('pending', 'registered', 'accepted') and event.occurred_at <= newest.occurred_at
      order by event.occurred_at desc
      limit 1
    ) as moved on true
  ), delivery as (
    select distinct on (attempt.package_id) attempt.package_id, attempt.expected,
      coalesce(nullif(attempt.source_carrier, 'unknown'), attempt.configured_carrier) as carrier
    from attempt
    join last_check on last_check.package_id = attempt.package_id and last_check.stage_saved = 'delivered'
    where attempt.outcome = 'updated' and attempt.stage_read = 'delivered' and attempt.stage_before not in ('delivered', 'pending')
    order by attempt.package_id, attempt.started_at desc
  ), promised as (
    select delivery.package_id, delivery.carrier, delivered.day > left(delivery.expected, 10) as day_missed,
      delivered.day < left(delivery.expected, 10) as day_early
    from delivery
    cross join lateral (
      select left(coalesce(event.raw_data ->> 'local_time', event.raw_data ->> 'time'), 10) as day
      from public.tracking_events as event
      where event.package_id = delivery.package_id and event.stage = 'delivered' and event.provider_event_id not like 'app:%'
      order by event.occurred_at desc
      limit 1
    ) as delivered
    where left(delivery.expected, 10) ~ '^\d{4}-\d\d-\d\d$' and delivered.day ~ '^\d{4}-\d\d-\d\d$'
      -- A dormant parcel asked again tells an old delivery, whose expected day was long gone.
      and delivered.day >= to_char(p_day - 2, 'YYYY-MM-DD')
  ), mark as (
    -- A row for each parcel, carrier and measure that counts it.
    select asked.carrier, asked.package_id, one.measure, one.touched
    from asked
    cross join lateral (values
      ('failed', asked.known, not asked.answered and asked.errored),
      ('unanswered', asked.known, not asked.answered and not asked.served),
      -- An Amazon order gives its status without scans.
      ('lost', asked.known, asked.carrier <> 'amazon-order'
        and (asked.empty or (asked.not_found and not asked.answered and not asked.errored))
        and exists (select 1 from public.tracking_events as event
          where event.package_id = asked.package_id and event.created_at < starts
            and starts_with(event.provider_event_id, asked.carrier || ':'))),
      ('no_day', asked.on_way, not asked.dated)
    ) as one (measure, counts, touched)
    where one.counts
    union all
    select scanned.carrier, scanned.package_id, one.measure, one.touched
    from scanned
    cross join lateral (values
      ('late', scanned.followed, scanned.late),
      ('ahead', true, scanned.ahead),
      ('no_stage', true, scanned.no_stage),
      ('twice', true, scanned.twice),
      ('no_place', scanned.moved, scanned.no_place)
    ) as one (measure, counts, touched)
    where one.counts
    union all
    select saved.carrier, saved.package_id, 'not_newest', saved.not_newest from saved
    union all
    select promised.carrier, promised.package_id, 'day_missed', promised.day_missed from promised
    union all
    select package.carrier, package.id, 'no_first_scan', not exists (
        select 1 from public.tracking_events as event
        where event.package_id = package.id and event.provider_event_id not like 'app:%' and event.stage <> 'pending'
          and event.created_at < ends)
    from public.packages as package
    where package.created_at >= starts - interval '3 days' and package.created_at < ends - interval '3 days'
  ), measured as materialized (
    select mark.carrier, mark.measure, count(*)::integer as counted,
      (count(*) filter (where mark.touched))::integer as touched,
      (array_agg(left(mark.package_id::text, 8) order by mark.package_id) filter (where mark.touched))[1:3] as parcels
    from mark
    where mark.carrier <> 'unknown'
    group by mark.carrier, mark.measure
  ), early as (
    select promised.carrier, (count(*) filter (where promised.day_early))::integer as parcels from promised group by promised.carrier
  ), named as (
    insert into private.carrier_quality_parcels (day, carrier, measure, parcels)
    select p_day, measured.carrier, measured.measure, measured.parcels from measured where measured.touched > 0
    on conflict do nothing
  )
  insert into metrics.carrier_quality_days (day, carrier, known, failed, unanswered, lost, added, no_first_scan,
    followed, late, scanned, ahead, no_stage, twice, moved, no_place, saved, not_newest, promised, day_missed, day_early, on_way, no_day)
  select p_day, measured.carrier,
    coalesce(max(counted) filter (where measure = 'failed'), 0),
    coalesce(max(touched) filter (where measure = 'failed'), 0),
    coalesce(max(touched) filter (where measure = 'unanswered'), 0),
    coalesce(max(touched) filter (where measure = 'lost'), 0),
    coalesce(max(counted) filter (where measure = 'no_first_scan'), 0),
    coalesce(max(touched) filter (where measure = 'no_first_scan'), 0),
    coalesce(max(counted) filter (where measure = 'late'), 0),
    coalesce(max(touched) filter (where measure = 'late'), 0),
    coalesce(max(counted) filter (where measure = 'ahead'), 0),
    coalesce(max(touched) filter (where measure = 'ahead'), 0),
    coalesce(max(touched) filter (where measure = 'no_stage'), 0),
    coalesce(max(touched) filter (where measure = 'twice'), 0),
    coalesce(max(counted) filter (where measure = 'no_place'), 0),
    coalesce(max(touched) filter (where measure = 'no_place'), 0),
    coalesce(max(counted) filter (where measure = 'not_newest'), 0),
    coalesce(max(touched) filter (where measure = 'not_newest'), 0),
    coalesce(max(counted) filter (where measure = 'day_missed'), 0),
    coalesce(max(touched) filter (where measure = 'day_missed'), 0),
    coalesce((select early.parcels from early where early.carrier = measured.carrier), 0),
    coalesce(max(counted) filter (where measure = 'no_day'), 0),
    coalesce(max(touched) filter (where measure = 'no_day'), 0)
  from measured
  group by measured.carrier
  on conflict do nothing;

  delete from metrics.carrier_quality_days as kept where kept.day < p_day - 400;
  delete from private.carrier_quality_parcels as kept where kept.day < p_day - 60;
end;
$$;

comment on function metrics.record_carrier_quality(date) is
  'Counts one UTC day into metrics.carrier_quality_days, once it is over and only the first time.';

-- The scheduled sync's call: yesterday, the first time after midnight UTC, and any day of the last week still missing.
-- Returns the days it could not count, each with its error's code, for the server to report; null when it counted all.
create function public.record_carrier_quality()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  today constant date := (now() at time zone 'UTC')::date;
  missed text;
begin
  for back in 1..7 loop
    -- One day that fails keeps no other from being counted.
    begin
      perform metrics.record_carrier_quality(today - back);
    exception when others then
      missed := concat_ws(', ', missed, format('%s (%s)', today - back, sqlstate));
    end;
  end loop;
  return missed;
end;
$$;

-- The rule takes the day, so that it can be run again on past ones.
create function metrics.carrier_worse(p_day date)
returns table (carrier text, measure text, lane text, touched bigint, counted bigint, past_touched bigint, past_counted bigint)
language sql
stable
set search_path = ''
as $$
  with measured as (
    select one.day, one.carrier, one.measure, one.touched, one.counted
    from metrics.carrier_measures as one
    -- 30 days for each of the 8 days below.
    where one.day between p_day - 36 and p_day
      -- A carrier that begins to leave the place out changes nothing a reader can act on: shown in Grafana only.
      and one.measure <> 'no_place'
      -- Around Christmas everyone is late, and promises no day: those days neither fire nor count in the past. A first
      -- scan is missed three days after its parcel was added.
      and not (one.measure in ('no_first_scan', 'late', 'day_missed', 'no_day') and (to_char(one.day, 'MM-DD') >= '12-24'
        or to_char(one.day, 'MM-DD') <= case one.measure when 'no_first_scan' then '01-06' else '01-03' end))
  ), everyone as (
    select total.day, total.measure,
      sum(total.touched) over recent as k, sum(total.counted) over recent as n,
      sum(total.touched) over past as past_k, sum(total.counted) over past as past_n
    from (select one.day, one.measure, sum(one.touched) as touched, sum(one.counted) as counted
      from measured as one group by one.day, one.measure) as total
    window recent as (partition by total.measure order by total.day range between interval '1 day' preceding and current row),
      past as (partition by total.measure order by total.day range between interval '29 days' preceding and interval '2 days' preceding)
  ), own as (
    select one.day, one.carrier, one.measure,
      sum(one.touched) over recent as k, sum(one.counted) over recent as n,
      sum(one.touched) over past as past_k, sum(one.counted) over past as past_n
    from measured as one
    window recent as (partition by one.carrier, one.measure order by one.day range between interval '1 day' preceding and current row),
      past as (partition by one.carrier, one.measure order by one.day range between interval '29 days' preceding and interval '2 days' preceding)
  ), against as (
    select own.*, own.k::float8 / own.n as share,
      case when own.measure in ('no_first_scan', 'late', 'day_missed')
        -- What slows every carrier at once is no carrier's own: its past rises as the others' share did.
        then least(0.95, (own.past_k + 0.5) / (own.past_n + 1) * greatest(1,
          ((everyone.k - own.k) / greatest(1, everyone.n - own.n))
            / greatest(0.000001, (everyone.past_k - own.past_k) / greatest(1, everyone.past_n - own.past_n))))
        else (own.past_k + 0.5) / (own.past_n + 1) end::float8 as base
    from own
    join everyone on everyone.day = own.day and everyone.measure = own.measure
    where own.past_n >= 20 and own.day >= p_day - 7 and own.carrier <> 'amazon-order'
  ), holds as (
    select against.* from against
    where ((against.k >= 5 and against.n >= 8) or (against.k >= 3 and against.n >= 5 and against.past_k < 0.01 * against.past_n))
      and against.share >= 2 * against.base and against.share >= against.base + 0.1
      and against.share - against.base >= 4 * sqrt(against.base * (1 - against.base) * (1.0 / against.n + 1.0 / against.past_n))
      and not exists (select 1 from metrics.known_down as known where known.source = against.carrier and known.until >= against.day)
  )
  select holds.carrier, holds.measure, case holds.measure when 'not_newest' then 'delivery-tracker' else 'adapters' end,
    holds.k::bigint, holds.n::bigint, holds.past_k::bigint, holds.past_n::bigint
  from holds
  where holds.day = p_day and not exists (
    select 1 from holds as before
    where before.carrier = holds.carrier and before.measure = holds.measure and before.day < p_day);
$$;

comment on function metrics.carrier_worse(date) is
  'The carriers that got clearly worse on a day than their own past, by measure: that day and the one before against the 28 days before them. The share at least doubled and rose by 10 points, more than chance explains (4 standard deviations), on 5 parcels of 8 or, where it was under 1 %, 3 of 5; the past counts 20 parcels or more, a parcel counting once on each day; and none of this held in the 7 days before. Carriers known to be down (metrics.known_down) are left out.';

revoke all on metrics.carrier_quality_days, metrics.carrier_measures from public, anon, authenticated;
revoke all on private.carrier_quality_parcels from public, anon, authenticated;
alter table private.carrier_quality_parcels enable row level security;
revoke all on function metrics.record_carrier_quality(date) from public;
revoke all on function metrics.carrier_worse(date) from public;
revoke all on function public.record_carrier_quality() from public, anon, authenticated;
grant select on metrics.carrier_quality_days, metrics.carrier_measures to metrics_reader;
grant execute on function metrics.carrier_worse(date) to metrics_reader;
grant execute on function public.record_carrier_quality() to service_role;

-- The hourly review reads as Supabase's read-only role, which a plain Postgres has not.
do $$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'supabase_read_only_user') then
    grant execute on function metrics.carrier_worse(date) to supabase_read_only_user;
  end if;
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261224170000_carrier_quality_days') on conflict do nothing;
