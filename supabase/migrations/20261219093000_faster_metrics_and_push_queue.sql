-- Four reads took over a third of the database's time on 18 December.
--
-- public.provider_coverage, once an hour on each server, read every check of its fourteen days, about 750,000, to keep
-- the one in eighteen that asked a provider; metrics.record_provider_requests read each day's the same way. An index on
-- the checks that asked one (a provider's name has a capital letter, as every name tracking_provider_health accepts
-- has) finds those alone. Statistics on that test tell the planner how few they are: without them it expects a third
-- of the checks to pass, and with the days a parameter it reads the whole table instead. Written `is true`, in the
-- index and in both reads, the test is sized from those statistics. The coverage reads these checks before their
-- parcels. Production built the index concurrently before this migration.
--
-- metrics.record_goals read the closing step of each counted parcel's last answer, to name the provider that served it;
-- only the parcels a provider served are counted by provider, so the others' steps are no longer read.
--
-- metrics.record_carrier_health numbered every one of a week's lookups by the answers before it, about 400,000 rows
-- sorted twice and spilled to disk, to group the few thousand failures and refusals between the same two answers.
-- Each failure or refusal now finds the answer before it and the one after through the samples' index: the same runs,
-- ended at the same answers. It reads a week's failures and the day's lookups.
--
-- public.pending_native_push_notifications is read with its transport and limit as parameters. A connection whose first
-- reads were mostly the iPhones' kept the generic plan, which walks every scan of the two days by when it was stored,
-- counting on the limit to stop it early: about 40,000 reads a call whatever the transport, where the planned reads take
-- 500 to 35,000. The time the view gives is now an expression no index orders.
--
-- Built on the last definitions: 20261120203000_provider_hourly_limit, 20261216093000_faster_provider_request_counts,
-- 20261216103000_goals_delivered_by_then, 20261216100000_carrier_health_parcels_read_for_failures and
-- 20261217160000_remove_live_activities.

create index if not exists tracking_sync_attempts_provider_checks_idx on public.tracking_sync_attempts (started_at)
  where jsonb_path_exists(lookups, '$.keyvalue() ? (@.key like_regex "[A-Z]")') is true;

create statistics if not exists public.tracking_sync_attempts_provider_checks
  on (jsonb_path_exists(lookups, '$.keyvalue() ? (@.key like_regex "[A-Z]")')) from public.tracking_sync_attempts;

analyze public.tracking_sync_attempts;

create or replace function public.provider_coverage(p_days integer)
returns jsonb language sql stable set search_path = pg_catalog as $$
  with provider_checks as materialized (
    -- The checks that asked a provider, read first through their own index: a provider's name has a capital letter.
    select attempt.id, attempt.configured_carrier, attempt.package_id, attempt.lookups
    from public.tracking_sync_attempts as attempt
    where attempt.started_at >= now() - make_interval(days => p_days)
      and attempt.configured_carrier <> 'unknown'
      and jsonb_path_exists(attempt.lookups, '$.keyvalue() ? (@.key like_regex "[A-Z]")') is true
  ), asked as (
    -- A lookup's source is a carrier or a provider; every provider asked has its row in tracking_provider_health.
    select attempt.id, attempt.configured_carrier as carrier, attempt.package_id, lookup.key as provider,
      lookup.value = 'success' as history,
      lookup.value in ('no_history', 'not_found', 'invalid_input') as empty
    from provider_checks as attempt
    join public.packages as parcel on parcel.id = attempt.package_id
    cross join lateral jsonb_each_text(attempt.lookups) as lookup
    join public.tracking_provider_health as health on health.provider = lookup.key
    where coalesce(parcel.carrier_data ->> 'active_tracking_number', parcel.tracking_number) = parcel.tracking_number
  ), judged as (
    select asked.carrier, asked.package_id, asked.provider, asked.history,
      -- UPU's sparse postal feed is asked last and holds parcels no aggregator can: its history makes no miss.
      asked.empty and bool_or(asked.history and asked.provider <> 'UPU') over (partition by asked.id) as missed
    from asked
  ), parcels as (
    select judged.carrier, judged.provider, judged.package_id,
      bool_or(judged.history) as history, bool_or(judged.missed) as missed
    from judged
    group by judged.carrier, judged.provider, judged.package_id
  ), counted as (
    select parcels.carrier, parcels.provider, count(*) filter (where parcels.history) as history,
      count(*) filter (where parcels.missed and not parcels.history) as missed
    from parcels
    where parcels.history or parcels.missed
    group by parcels.carrier, parcels.provider
  ), carriers as (
    select counted.carrier,
      jsonb_object_agg(counted.provider, jsonb_build_object('history', counted.history, 'missed', counted.missed)) as providers
    from counted
    group by counted.carrier
  )
  -- One value, `{carrier: {provider: {history, missed}}}`: the API's row limit cannot cut it short.
  select coalesce(jsonb_object_agg(carriers.carrier, carriers.providers), '{}'::jsonb) from carriers;
$$;

create or replace function metrics.record_provider_requests(p_day date)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from metrics.provider_requests_daily where day = p_day;

  with bounds as (
    select p_day::timestamp at time zone 'UTC' as starts,
      least((p_day + 1)::timestamp at time zone 'UTC', now()) as ends
  ), asked as (
    select attempt.configured_carrier as carrier, attempt.previous_stage,
      coalesce(attempt.lookups ->> handed.carrier, attempt.lookups ->> attempt.configured_carrier) as own,
      attempt.outcome = 'updated' and attempt.source_carrier = 'unknown'
        and lookup.key = (select step.details ->> 'support_provider' from public.tracking_sync_steps as step
          where step.attempt_id = attempt.id and step.step = 'complete' order by step.sequence desc limit 1) as news,
      lookup.key as provider, lookup.value as result
    from public.tracking_sync_attempts as attempt
    cross join bounds
    -- A parcel handed over stays filed under its earlier carrier while its checks ask the delivery carrier.
    left join lateral (select package.carrier_data ->> 'active_tracking_carrier' as carrier
      from public.packages as package
      where package.id = attempt.package_id
        and package.carrier_data ->> 'original_carrier' = attempt.configured_carrier) as handed on true
    cross join lateral jsonb_each_text(attempt.lookups) as lookup
    where attempt.started_at >= bounds.starts and attempt.started_at < bounds.ends
      -- Through the index of the checks that asked a provider: a provider's name has a capital letter.
      and jsonb_path_exists(attempt.lookups, '$.keyvalue() ? (@.key like_regex "[A-Z]")') is true
      -- A lookup our own pacing refused sent nothing.
      and lookup.key <> lower(lookup.key) and lookup.value <> 'paced'
  ), direct as (
    -- Of the carriers those checks were filed under, the ones whose own adapter answered a
    -- check in the 30 days before.
    select filed.carrier
    from (select distinct carrier from asked where carrier not in ('unknown', 'intl-post')) as filed
    cross join bounds
    -- One answered check is enough, found through the carrier's index.
    cross join lateral (select 1 from public.tracking_sync_attempts as attempt
      where attempt.configured_carrier = filed.carrier and attempt.source_carrier = filed.carrier
        and attempt.outcome in ('updated', 'unchanged')
        and attempt.started_at >= bounds.ends - interval '30 days' and attempt.started_at < bounds.ends
      limit 1) as answered
  )
  insert into metrics.provider_requests_daily (
    day, provider, purpose, requests, with_history, without_history, failed, with_news)
  select p_day, request.provider, request.purpose, count(*),
    count(*) filter (where request.result = 'success'),
    count(*) filter (where request.result not in ('success', 'error')),
    count(*) filter (where request.result = 'error'),
    count(*) filter (where request.result = 'success' and request.news)
  from (
    select asked.provider, asked.result, asked.news,
      case
        when asked.previous_stage is null or asked.previous_stage = 'pending' then 'unseen'
        when asked.own = 'success' and asked.previous_stage = 'registered' then 'label_only'
        when asked.own = 'success' then 'beside_carrier'
        when asked.own = 'error' then 'adapter_failed'
        when asked.own is not null or asked.carrier in (select carrier from direct) then 'adapter_no_answer'
        else 'no_adapter'
      end as purpose
    from asked
  ) as request
  group by request.provider, request.purpose;

  delete from metrics.naming_calls_daily where day = p_day;

  with bounds as (
    select p_day::timestamp at time zone 'UTC' as starts,
      least((p_day + 1)::timestamp at time zone 'UTC', now()) as ends
  ), named as (
    select attempt.package_id, lookup.value as result,
      case
        when attempt.started_at - package.created_at < interval '1 day' then 'first_day'
        when attempt.started_at - package.created_at < interval '3 days' then 'days_1_3'
        when attempt.started_at - package.created_at < interval '7 days' then 'days_3_7'
        else 'older'
      end as age
    from public.tracking_sync_attempts as attempt
    cross join bounds
    join public.packages as package on package.id = attempt.package_id
    cross join lateral jsonb_each_text(attempt.lookups) as lookup
    where attempt.started_at >= bounds.starts and attempt.started_at < bounds.ends
      and attempt.configured_carrier = 'unknown'
      -- A universal provider's name has a capital letter; a lookup our own pacing refused sent nothing.
      and lookup.key <> lower(lookup.key) and lookup.value <> 'paced'
  )
  insert into metrics.naming_calls_daily (day, age, calls, parcels, with_history)
  select p_day, named.age, count(*), count(distinct named.package_id), count(*) filter (where named.result = 'success')
  from named
  group by named.age;
$$;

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
      (package.user_id is not null and coalesce(package.owned_since, package.created_at) < bounds.ends)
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
    where package.created_at < bounds.ends
      and (package.archived_at is null or package.archived_at >= bounds.ends)
      -- Delivered or returned by then: when a check, or else a stored scan, first said so.
      and (package.current_stage not in ('delivered', 'returned') or case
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
      -- A parcel without a scan yet waits for its carrier: neither direct nor stale.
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

create or replace function metrics.record_carrier_health(p_day date)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- The samples last a week: a day older than that would be rewritten from what is left of it.
  if p_day::timestamp at time zone 'UTC' < now() - interval '7 days' then
    return;
  end if;

  delete from metrics.carrier_health_days where day = p_day;

  with bounds as (
    select p_day::timestamp at time zone 'UTC' as starts,
      least((p_day + 1)::timestamp at time zone 'UTC', now()) as ends
  ), lookup as (
    -- As public.carrier_outages reads a lookup, for every carrier: the day's samples, and every failure still kept,
    -- since one before the day can start an outage within it.
    select sample.subject as carrier, sample.observed_at, sample.attempt_id,
      not sample.healthy as failed,
      sample.healthy and coalesce(sample.details ->> 'category', '') not in ('shared_quota', 'rate_limit_wait', 'unanswered') as answered,
      coalesce(not sample.healthy and (sample.details ->> 'step' in ('direct', 'retry', 'browser')
        or sample.details ->> 'reason' in ('maintenance_page', 'carrier_unavailable')), false) as failed_on_site,
      coalesce((sample.details ->> 'category' = 'transport' and coalesce(sample.details ->> 'reason', '') in ('', 'lookup_unavailable'))
        or sample.details ->> 'category' = 'maintenance'
        or (sample.details ->> 'category' = 'indeterminate' and sample.details ->> 'reason' in ('maintenance_page', 'carrier_unavailable'))
        or (jsonb_typeof(sample.details -> 'http_status') = 'number' and (sample.details ->> 'http_status')::numeric >= 500), false) as site_down,
      -- The carrier's site refused the lookup, through whichever step: a challenge, or its own rate limit.
      not sample.healthy and coalesce(sample.details ->> 'category', '') in ('challenge', 'rate_limited') as refused
    from public.tracking_health_samples as sample
    cross join bounds
    -- A universal provider's subject has a capital letter; a carrier's has none.
    where sample.kind = 'provider' and sample.subject = lower(sample.subject)
      and (not sample.healthy or (sample.observed_at >= bounds.starts and sample.observed_at < bounds.ends))
  ), told as (
    -- Each failure or refusal with the answer before it, which the run it belongs to shares, and the answer after it,
    -- which ends that run: in the order of (observed_at, attempt_id), a carrier's samples having one per check.
    select lookup.*,
      -- The parcel it was for: two of them make an outage.
      coalesce((select coalesce(package.tracking_number, attempt.package_id::text)
        from public.tracking_sync_attempts as attempt
        left join public.packages as package on package.id = attempt.package_id
        where attempt.id = lookup.attempt_id), lookup.attempt_id::text) as parcel,
      before.observed_at as run_after_at, before.attempt_id as run_after,
      (select answer.observed_at from public.tracking_health_samples as answer
        where answer.kind = 'provider' and answer.subject = lookup.carrier
          and (answer.observed_at, answer.attempt_id) > (lookup.observed_at, lookup.attempt_id)
          and answer.healthy and coalesce(answer.details ->> 'category', '') not in ('shared_quota', 'rate_limit_wait', 'unanswered')
        order by answer.observed_at, answer.attempt_id
        limit 1) as answered_at
    from lookup
    left join lateral (select answer.observed_at, answer.attempt_id from public.tracking_health_samples as answer
        where answer.kind = 'provider' and answer.subject = lookup.carrier
          and (answer.observed_at, answer.attempt_id) < (lookup.observed_at, lookup.attempt_id)
          and answer.healthy and coalesce(answer.details ->> 'category', '') not in ('shared_quota', 'rate_limit_wait', 'unanswered')
        order by answer.observed_at desc, answer.attempt_id desc
        limit 1) as before on true
    where lookup.failed_on_site or lookup.refused
  ), outage as (
    select failure.carrier, min(failure.observed_at) as starts,
      coalesce(min(failure.answered_at),
        case when max(failure.observed_at) >= now() - interval '1 day' then now() else max(failure.observed_at) end) as ends
    from told as failure
    where failure.failed_on_site
    group by failure.carrier, failure.run_after_at, failure.run_after
    having bool_and(failure.site_down)
      and (count(distinct failure.parcel) >= 2
        or (count(distinct failure.attempt_id) >= 3 and max(failure.observed_at) - min(failure.observed_at) >= interval '1 hour'))
  ), down as (
    select outage.carrier,
      sum(extract(epoch from least(outage.ends, bounds.ends) - greatest(outage.starts, bounds.starts)) / 60) as minutes
    from outage
    cross join bounds
    where outage.ends > bounds.starts and outage.starts < bounds.ends
    group by outage.carrier
  ), refusal as (
    select refused.carrier, min(refused.observed_at) as starts,
      coalesce(min(refused.answered_at),
        case when max(refused.observed_at) >= now() - interval '1 day' then now() else max(refused.observed_at) end) as ends
    from told as refused
    where refused.refused
    group by refused.carrier, refused.run_after_at, refused.run_after
    having count(distinct refused.parcel) >= 2
      or (count(distinct refused.attempt_id) >= 3 and max(refused.observed_at) - min(refused.observed_at) >= interval '1 hour')
  ), challenged as (
    select refusal.carrier,
      sum(extract(epoch from least(refusal.ends, bounds.ends) - greatest(refusal.starts, bounds.starts)) / 60) as minutes
    from refusal
    cross join bounds
    where refusal.ends > bounds.starts and refusal.starts < bounds.ends
    group by refusal.carrier
  ), day as (
    select lookup.carrier, count(*) as samples,
      count(*) filter (where lookup.answered) as answered,
      count(*) filter (where lookup.failed) as failed,
      count(*) filter (where lookup.failed_on_site and lookup.site_down) as site_down
    from lookup
    cross join bounds
    where lookup.observed_at >= bounds.starts and lookup.observed_at < bounds.ends
    group by lookup.carrier
  )
  insert into metrics.carrier_health_days (day, carrier, samples, answered, failed, site_down, minutes_down, minutes_challenged)
  select p_day, coalesce(day.carrier, down.carrier, challenged.carrier), coalesce(day.samples, 0), coalesce(day.answered, 0),
    coalesce(day.failed, 0), coalesce(day.site_down, 0), least(round(coalesce(down.minutes, 0)), 1440)::integer,
    least(round(coalesce(challenged.minutes, 0)), 1440)::integer
  from day
  full join down on down.carrier = day.carrier
  full join challenged on challenged.carrier = coalesce(day.carrier, down.carrier);
end;
$$;

create or replace view public.pending_native_push_notifications with (security_invoker = true) as
select
  device.id as device_id,
  device.token,
  device.environment,
  device.locale,
  event.id as event_id,
  event.package_id,
  package.label,
  event.stage,
  event.description,
  event.location,
  event.occurred_at,
  -- The same time, through an expression no index orders: the queue's read, `transport` and its limit sent as
  -- parameters, cannot then be planned to walk the two days' scans in that order until the limit stops it.
  event.created_at + interval '0 seconds' as event_created_at,
  package.expected_delivery,
  package.expected_delivery is not null and package.expected_delivery_changed_at is not null
    and package.expected_delivery_changed_at >= event.created_at as expected_delivery_changed,
  coalesce(preference.timezone, 'Europe/Zurich') as timezone,
  device.installation_id,
  (event.raw_data -> 'observed_without_provider_timestamp') is distinct from 'true'::jsonb
    and coalesce((event.raw_data ->> 'time') ~ '[T ][0-9]{2}:[0-9]{2}', false) as event_has_time,
  event.raw_data -> 'tie_order' as tie_order,
  event.raw_data ->> 'time' as event_time,
  exists (
    select 1 from public.packages as owned
    join public.notification_preferences as chosen on chosen.user_id = owned.user_id
    where owned.id = event.package_id and chosen.timezone_chosen
  ) as timezone_chosen,
  device.transport,
  -- Read for the listed rows only: carried through the joins, the parcels' data slowed each read by a third.
  (select listed.carrier_data ->> 'expected_delivery_from' from public.packages as listed where listed.id = event.package_id)
    as expected_delivery_from,
  device.endpoint,
  device.p256dh,
  device.auth
from public.native_push_devices as device
join public.packages as package on package.user_id = device.user_id
join public.tracking_events as event on event.package_id = package.id and event.created_at > device.subscribed_at
  and event.provider_event_id is distinct from 'app:registered' and event.provider_event_id is distinct from 'app:pending'
  and event.stage <> 'pending'
left join public.notification_preferences as preference on preference.user_id = device.user_id
left join public.native_push_deliveries as delivery on delivery.device_id = device.id and delivery.event_id = event.id
where device.disabled_at is null
  and event.created_at > now() - interval '2 days'
  and package.notifications_muted is false
  and event.stage = any(coalesce(preference.enabled_stages, array['registered', 'accepted', 'in_transit', 'customs',
    'out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered', 'returned', 'exception']))
  and (preference.quiet_hours_start is null or preference.quiet_hours_end is null or case
    when preference.quiet_hours_start < preference.quiet_hours_end then
      (now() at time zone preference.timezone)::time < preference.quiet_hours_start
      or (now() at time zone preference.timezone)::time >= preference.quiet_hours_end
    else
      (now() at time zone preference.timezone)::time < preference.quiet_hours_start
      and (now() at time zone preference.timezone)::time >= preference.quiet_hours_end
    end)
  and delivery.event_id is null;
revoke all on public.pending_native_push_notifications from public, anon, authenticated;
grant select on public.pending_native_push_notifications to service_role;

insert into public.applied_migrations (name) values ('20261219093000_faster_metrics_and_push_queue') on conflict do nothing;
