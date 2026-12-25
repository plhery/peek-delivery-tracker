-- Most of the scans counted as without a stage had been read. An adapter that keeps the stage of the scan before one it
-- reads (Chronopost's parcel dropped at the relay after its round, iMile's missed round told a second time, JRT's label
-- repeated after the parcel moved) gives that stage with `stage_source` none; a scan whose words no rule reads has no
-- stage of its adapter at all. metrics.record_carrier_quality took both for the second. The rest of the function is as in
-- 20261225043700_carrier_quality_providers_late.sql.
--
-- The days stored are counted again for this one measure, never upwards, so that a carrier is still compared with its own
-- past. Runs before or after its server.

create or replace function metrics.record_carrier_quality(p_day date)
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
      event.raw_data ->> 'universal_provider' as provider,
      -- A universal provider's scans are its own, whatever carrier it names in them.
      coalesce(event.raw_data ->> 'universal_provider', split_part(event.provider_event_id, ':', 1)) as carrier,
      lower(regexp_replace(btrim(event.description), '\s+', ' ', 'g')) as words,
      btrim(coalesce(event.location, '')) as place,
      coalesce(event.raw_data ->> 'stage_source' = 'none', false) as unread,
      -- A notice the carrier's map leaves in the stage before it is read: "Recipient informed by email". So is a scan its
      -- adapter gave a stage itself, without a source: a missed round told again, a label repeated after the parcel moved.
      event.raw_data ?| array['kept_stage', 'stage'] as notice,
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
      -- a whole history at once. The rows of every universal provider start alike: each is told by its name. The check
      -- that brought the scan ended after storing it, however long its lookups took.
      case when scan.timed and exists (
        select 1 from public.tracking_events as earlier
        where earlier.package_id = scan.package_id and earlier.created_at < scan.created_at - interval '10 minutes'
          and starts_with(earlier.provider_event_id, scan.source || ':')
          and earlier.raw_data ->> 'universal_provider' is not distinct from scan.provider
      ) then (
        select max(sync.started_at) from public.tracking_sync_attempts as sync
        where sync.package_id = scan.package_id
          and sync.completed_at < scan.created_at and sync.started_at > scan.created_at - interval '1 day'
          and sync.outcome in ('updated', 'unchanged') and sync.lookups ->> scan.carrier = 'success'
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

comment on column metrics.carrier_quality_days.no_stage is
  'Of scanned: a scan whose words no rule read, a notice its carrier''s map leaves without a stage and a scan its adapter keeps in an earlier one aside.';

create temporary table unread_scans as
select (event.created_at at time zone 'UTC')::date as day,
  coalesce(event.raw_data ->> 'universal_provider', split_part(event.provider_event_id, ':', 1)) as carrier,
  count(distinct event.package_id)::integer as touched,
  (array_agg(distinct left(event.package_id::text, 8)))[1:3] as parcels
from public.tracking_events as event
where event.raw_data ->> 'stage_source' = 'none' and not event.raw_data ?| array['kept_stage', 'stage']
  and event.provider_event_id not like 'app:%'
group by 1, 2;

update metrics.carrier_quality_days as kept
set no_stage = coalesce((select unread.touched from unread_scans as unread where unread.day = kept.day and unread.carrier = kept.carrier), 0)
where kept.no_stage > coalesce((select unread.touched from unread_scans as unread where unread.day = kept.day and unread.carrier = kept.carrier), 0);

delete from private.carrier_quality_parcels as named
where named.measure = 'no_stage' and not exists (
  select 1 from metrics.carrier_quality_days as kept where kept.day = named.day and kept.carrier = named.carrier and kept.no_stage > 0);
update private.carrier_quality_parcels as named set parcels = unread.parcels
from unread_scans as unread
where named.measure = 'no_stage' and unread.day = named.day and unread.carrier = named.carrier;

drop table unread_scans;

insert into public.applied_migrations (name) values ('20261225071500_carrier_quality_kept_stages') on conflict do nothing;
