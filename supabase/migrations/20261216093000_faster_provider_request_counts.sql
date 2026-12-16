-- metrics.record_provider_requests asks, for each carrier its checks were filed under, whether the carrier's own
-- adapter answered one in the 30 days before. The planner answered that with a semi join that read those 30 days'
-- answered checks once per carrier, seconds of every usage count; one check per carrier, found through the carrier's
-- index, says the same. The function is built on 20261214020000_naming_calls_by_age, the last that defined it.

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

insert into public.applied_migrations (name) values ('20261216093000_faster_provider_request_counts') on conflict do nothing;
