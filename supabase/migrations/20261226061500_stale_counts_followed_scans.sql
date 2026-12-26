-- The share of stale parcels rose from 2 % to 7 % in a week without a parcel more going unanswered. metrics.record_goals
-- counted as stale three kinds of parcels nobody left without an answer:
-- - those whose only scans were steps their carrier writes in advance, which Peek has since held back: they show no scan
--   and wait for their carrier, but counted as having one, as an older check had stored a stage;
-- - those Peek stops checking 30 days after a delivery written in advance, while no real scan comes;
-- - those their reader marked as delivered, which are off the schedule.
-- The first now count nowhere, as any parcel without a scan; the others are not followed, unless a check was asked for
-- in the last 24 hours.
--
-- Built on the last definition: 20261225080700_usage_metrics_hourly (metrics.record_goals).

create or replace function metrics.record_goals(p_day date)
returns void
language sql
security definer
set search_path = ''
as $$
  with bounds as (
    select p_day::timestamp at time zone 'UTC' as starts,
      least((p_day + 1)::timestamp at time zone 'UTC', now()) as ends
  ), checks as (
    select
      count(*) as checks,
      count(*) filter (where attempt.outcome in ('error', 'abandoned')) as failed,
      count(*) filter (where attempt.outcome in ('updated', 'unchanged')) as answered,
      count(*) filter (where attempt.outcome in ('updated', 'unchanged') and attempt.source_carrier is not null
        and attempt.source_carrier <> 'unknown') as direct,
      count(*) filter (where cardinality(attempt.anomaly_codes) > 0) as anomalous,
      count(*) filter (where attempt.outcome = 'updated' and attempt.selected_stage <> 'pending'
        and (attempt.previous_stage is null or attempt.previous_stage = 'pending')) as first_scans,
      count(*) filter (where attempt.outcome = 'updated' and attempt.selected_stage <> 'pending'
        and (attempt.previous_stage is null or attempt.previous_stage = 'pending')
        and attempt.source_carrier = 'unknown') as first_scans_by_provider
    from public.tracking_sync_attempts as attempt, bounds
    where attempt.started_at >= bounds.starts and attempt.started_at < bounds.ends
      and attempt.outcome in ('updated', 'unchanged', 'waiting', 'error', 'abandoned')
  ), parcel as (
    select package.id,
      (package.user_id is not null and coalesce(package.owned_since, package.created_at) < bounds.ends
          -- The schedule leaves alone a parcel its reader marked delivered, and one whose carrier wrote its delivery
          -- in advance for a day over 30 days before, without a scan since (writtenDeliveryChecksStop, plannedSteps.ts).
          and coalesce(package.marked_delivered_at >= bounds.ends, true)
          and (written.delivered_on is null
            or written.delivered_on >= to_char((bounds.ends - interval '30 days') at time zone 'UTC', 'YYYY-MM-DD')
            or written.delivered_on <= coalesce(left(package.carrier_data->'routing'->>'last_event_at', 10), '')))
        or exists (select 1 from public.tracking_sync_attempts as attempt
          where attempt.package_id = package.id and attempt.trigger <> 'release'
            and attempt.started_at >= bounds.ends - interval '24 hours' and attempt.started_at < bounds.ends)
        as followed,
      answer.served_by, answer.provider, answer.started_at as answered_at, bounds.ends
    from public.packages as package
    cross join bounds
    left join lateral (
      select case when attempt.source_carrier = 'unknown' then 'provider'
                  when attempt.source_carrier = attempt.configured_carrier then 'adapter'
                  else 'other_adapter' end as served_by,
        -- Read for the parcels a provider served alone: only their counts name one.
        case when attempt.source_carrier = 'unknown' then (select step.details->>'support_provider'
          from public.tracking_sync_steps as step
          where step.attempt_id = attempt.id and step.step = 'complete' limit 1) end as provider,
        attempt.started_at
      from public.tracking_sync_attempts as attempt
      where attempt.package_id = package.id and attempt.outcome in ('updated', 'unchanged')
        and attempt.started_at < bounds.ends
      order by attempt.started_at desc
      limit 1
    ) as answer on true
    left join lateral (
      -- The stage the parcel stood at after its newest check: a check that brought nothing, or failed, left it as it was.
      select case when attempt.outcome in ('updated', 'unchanged', 'waiting')
        then coalesce(attempt.selected_stage, attempt.previous_stage) else attempt.previous_stage end as stage
      from public.tracking_sync_attempts as attempt
      where attempt.package_id = package.id and attempt.outcome in ('updated', 'unchanged', 'waiting', 'error')
        and attempt.started_at < bounds.ends
      order by attempt.started_at desc
      limit 1
    ) as latest on true
    left join lateral (
      select max(left(coalesce(step->>'time', step->>'local_time'), 10)) as delivered_on
      from jsonb_path_query(package.carrier_data, 'lax $.routing.planned.carriers.*[*] ? (@.stage == "delivered")') as step
      where package.carrier_data->'routing' ? 'written_ahead'
    ) as written on true
    where package.created_at < bounds.ends
      and (package.archived_at is null or package.archived_at >= bounds.ends)
      -- Delivered or returned by then: when a check, or else a stored scan, first said so. Of the day still
      -- running every one is, and none of its checks is read.
      and (package.current_stage not in ('delivered', 'returned') or bounds.ends < now() and case
        when exists (select 1 from public.tracking_sync_attempts as attempt
          where attempt.package_id = package.id and attempt.selected_stage = package.current_stage
            and attempt.outcome in ('updated', 'unchanged'))
        -- A check said so by then unless none before the day's end did: the newest before then is found at once,
        -- where the first took reading the parcel's checks from its first.
        then not exists (select 1 from public.tracking_sync_attempts as attempt
          where attempt.package_id = package.id and attempt.selected_stage = package.current_stage
            and attempt.outcome in ('updated', 'unchanged') and attempt.started_at < bounds.ends)
        else coalesce(
          (select min(event.created_at) from public.tracking_events as event
            where event.package_id = package.id and event.stage = package.current_stage),
          package.last_synced_at, package.created_at) >= bounds.ends
      end)
      -- A parcel without a scan waits for its carrier: neither direct nor stale. Nor is one whose scans turned out to be
      -- steps written in advance, and were taken back.
      and latest.stage is distinct from 'pending'
      and exists (select 1 from public.tracking_sync_attempts as attempt
        where attempt.package_id = package.id and attempt.outcome in ('updated', 'unchanged')
          and attempt.selected_stage <> 'pending' and attempt.started_at < bounds.ends)
  ), parcels as (
    select
      count(*) as parcels,
      count(*) filter (where served_by = 'adapter') as own_adapter,
      count(*) filter (where served_by = 'other_adapter') as other_adapter,
      count(*) filter (where served_by = 'provider' and provider = 'ParcelsApp') as parcelsapp,
      count(*) filter (where served_by = 'provider' and provider = '17TRACK') as seventeentrack,
      count(*) filter (where served_by = 'provider' and provider = 'Ship24') as ship24,
      count(*) filter (where served_by = 'provider' and provider = 'Postal Ninja') as postal_ninja,
      count(*) filter (where served_by = 'provider' and provider = 'UPU') as upu,
      count(*) filter (where served_by = 'provider' and provider = 'Track123') as track123,
      count(*) filter (where served_by = 'provider' and provider = 'Track718') as track718,
      -- Every provider named above has its column; any other counts here.
      count(*) filter (where served_by = 'provider' and (provider is null or provider not in (
        'ParcelsApp', '17TRACK', 'Ship24', 'Postal Ninja', 'UPU', 'Track123', 'Track718'))) as other_provider,
      count(*) filter (where followed) as followed,
      count(*) filter (where followed and answered_at < ends - interval '24 hours') as stale
    from parcel
  ), copies as (
    -- Only now: a copy the sync later absorbs leaves no trace of having been shown.
    select count(distinct copy.package_id) as parcels
    from public.tracking_events as copy
    join public.tracking_events as scan on scan.package_id = copy.package_id and scan.id <> copy.id
      and not (scan.raw_data ? 'universal_provider') and scan.stage = copy.stage
    where copy.raw_data ? 'universal_provider' and copy.package_id in (select id from parcel)
      and (date_trunc('second', copy.occurred_at) = date_trunc('second', scan.occurred_at)
        or (lower(btrim(copy.description)) = lower(btrim(scan.description))
          and abs(extract(epoch from copy.occurred_at - scan.occurred_at)) <= 14 * 3600
          and mod(extract(epoch from copy.occurred_at - scan.occurred_at)::numeric, 900) = 0))
  ), feedback as (
    select count(*) filter (where answer.answer <> 'not_received') as answers,
      count(*) filter (where answer.answer = 'right') as right_answers,
      count(*) filter (where answer.answer = 'not_received') as not_received
    from public.parcel_feedback as answer, bounds
    where answer.created_at >= bounds.ends - interval '7 days' and answer.created_at < bounds.ends
      and answer.app <> 'assistant'
  ), scans as (
    select count(*) as scans,
      count(*) filter (where event.raw_data->>'stage_source' = 'none') as unmapped,
      count(*) filter (where event.raw_data->>'stage_source' like 'wording:%') as by_wording
    from public.tracking_events as event, bounds
    where event.created_at >= bounds.starts and event.created_at < bounds.ends and event.raw_data ? 'stage_source'
  ), wordings as (
    select count(*) as wordings
    from public.tracking_status_observations as observation, bounds
    where observation.first_seen >= bounds.starts and observation.first_seen < bounds.ends
  )
  insert into metrics.goals_daily as goals (
    day, as_of, checks, failed_checks, answered_checks, direct_checks, anomalous_checks,
    parcels, parcels_own_adapter, parcels_other_adapter, parcels_parcelsapp, parcels_17track, parcels_ship24,
    parcels_postal_ninja, parcels_upu, parcels_track123, parcels_track718, parcels_other_provider,
    followed_parcels, stale_parcels, copied_parcels,
    feedback_7d, feedback_right_7d, feedback_not_received_7d, scans, scans_unmapped, scans_by_wording, new_unmapped_wordings,
    first_scans, first_scans_by_provider
  )
  select p_day, bounds.ends, checks.checks, checks.failed, checks.answered, checks.direct, checks.anomalous,
    parcels.parcels, parcels.own_adapter, parcels.other_adapter, parcels.parcelsapp, parcels.seventeentrack,
    parcels.ship24, parcels.postal_ninja, parcels.upu, parcels.track123, parcels.track718, parcels.other_provider,
    parcels.followed, parcels.stale,
    case when bounds.ends > now() - interval '1 hour' then copies.parcels end,
    feedback.answers, feedback.right_answers, feedback.not_received, scans.scans, scans.unmapped, scans.by_wording, wordings.wordings,
    checks.first_scans, checks.first_scans_by_provider
  from bounds, checks, parcels, copies, feedback, scans, wordings
  on conflict (day) do update set
    as_of = excluded.as_of, checks = excluded.checks, failed_checks = excluded.failed_checks,
    answered_checks = excluded.answered_checks, direct_checks = excluded.direct_checks,
    anomalous_checks = excluded.anomalous_checks, parcels = excluded.parcels,
    parcels_own_adapter = excluded.parcels_own_adapter, parcels_other_adapter = excluded.parcels_other_adapter,
    parcels_parcelsapp = excluded.parcels_parcelsapp, parcels_17track = excluded.parcels_17track,
    parcels_ship24 = excluded.parcels_ship24, parcels_postal_ninja = excluded.parcels_postal_ninja,
    parcels_upu = excluded.parcels_upu, parcels_track123 = excluded.parcels_track123,
    parcels_track718 = excluded.parcels_track718, parcels_other_provider = excluded.parcels_other_provider,
    followed_parcels = excluded.followed_parcels, stale_parcels = excluded.stale_parcels,
    copied_parcels = coalesce(excluded.copied_parcels, goals.copied_parcels),
    feedback_7d = excluded.feedback_7d, feedback_right_7d = excluded.feedback_right_7d,
    feedback_not_received_7d = excluded.feedback_not_received_7d,
    scans = excluded.scans, scans_unmapped = excluded.scans_unmapped, scans_by_wording = excluded.scans_by_wording,
    new_unmapped_wordings = excluded.new_unmapped_wordings,
    first_scans = excluded.first_scans, first_scans_by_provider = excluded.first_scans_by_provider;
$$;

comment on column metrics.goals_daily.followed_parcels is
  'Of parcels, those an account follows that Peek checks on schedule (not marked delivered by their reader, nor stopped 30 days after a delivery their carrier wrote in advance), and those a check other than a scraper release''s asked for in the 24 h before as_of.';

insert into public.applied_migrations (name) values ('20261226061500_stale_counts_followed_scans') on conflict do nothing;
