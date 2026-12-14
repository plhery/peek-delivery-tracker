-- The universal providers' naming calls, by the number's age. A check of a parcel filed under no carrier asks the
-- providers to name it; Prometheus counts those lookups as `tracking`, beside the Add preflight's `recognition`, so no
-- panel showed how many there were, nor how old the numbers they asked about. metrics.naming_calls_daily keeps, per
-- UTC day and age of the parcel at the call (its first day, days 1–3, 3–7, older), the lookups those checks sent, how
-- many parcels they were for and how many found a history. record_provider_requests fills it beside
-- provider_requests_daily, from the same lookups; the last two weeks are counted here.
--
-- Nothing here names a parcel, an account or a number. The server needs no change.

create table metrics.naming_calls_daily (
  day date not null,
  age text not null check (age in ('first_day', 'days_1_3', 'days_3_7', 'older')),
  calls integer not null check (calls >= 0),
  parcels integer not null check (parcels >= 0),
  with_history integer not null check (with_history >= 0),
  primary key (day, age)
);

comment on table metrics.naming_calls_daily is
  'Lookups that checks of parcels filed under no carrier sent to the universal providers per UTC day, by the parcel''s age at the check: first_day (under a day), days_1_3, days_3_7, older (a week and more). The Add preflight''s naming lookups are not a check''s and count only in carrier_lookup_total (purpose recognition).';
comment on column metrics.naming_calls_daily.parcels is 'Parcels those lookups were for.';
comment on column metrics.naming_calls_daily.with_history is 'Lookups that found a history for the number.';

grant select on metrics.naming_calls_daily to metrics_reader;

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
    where exists (select 1 from public.tracking_sync_attempts as attempt
      where attempt.configured_carrier = filed.carrier and attempt.source_carrier = filed.carrier
        and attempt.outcome in ('updated', 'unchanged')
        and attempt.started_at >= bounds.ends - interval '30 days' and attempt.started_at < bounds.ends)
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

select metrics.record_provider_requests(recorded.day)
from (select distinct day from metrics.provider_requests_daily where day >= current_date - 14) as recorded
order by recorded.day;

insert into public.applied_migrations (name) values ('20261214020000_naming_calls_by_age') on conflict do nothing;
