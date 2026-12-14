-- metrics.carrier_health_days counted a carrier whose site refused every lookup as up: a challenge or the carrier's own
-- rate limit is no site down, so SkyPostal's challenged days showed no minute lost. minutes_challenged counts them apart,
-- as minutes_down counts an outage: the minutes inside a run of refusals since the carrier last answered, through any
-- step, for two parcels, or three lookups over an hour, to the next answer. The days the health samples still hold
-- (the last week) are counted again.
--
-- Nothing here names a parcel, an account or a number. The server needs no change.

alter table metrics.carrier_health_days
  add column minutes_challenged integer not null default 0 check (minutes_challenged between 0 and 1440);

comment on column metrics.carrier_health_days.minutes_challenged is
  'Minutes of the day inside a run of refusals: every lookup the carrier refused since it last answered was a challenge or its own rate limit, through any step, for two parcels, or three lookups over an hour. A run lasts to the next answer, as an outage in minutes_down does, and is counted apart from it.';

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
    -- As public.carrier_outages reads a lookup, for every carrier and every sample still kept: an answer after the
    -- day ends an outage within it.
    select sample.subject as carrier, sample.observed_at, sample.attempt_id,
      coalesce(package.tracking_number, attempt.package_id::text, sample.attempt_id::text) as parcel,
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
    left join public.tracking_sync_attempts as attempt on attempt.id = sample.attempt_id
    left join public.packages as package on package.id = attempt.package_id
    -- A universal provider's subject has a capital letter; a carrier's has none.
    where sample.kind = 'provider' and sample.subject = lower(sample.subject)
  ), told as (
    -- The lookups that tell of the site, each numbered by the answers up to it: the failures between two answers
    -- share a number.
    select lookup.*, count(*) filter (where lookup.answered) over (
      partition by lookup.carrier order by lookup.observed_at, lookup.attempt_id rows between unbounded preceding and current row) as answers
    from lookup
    where lookup.answered or lookup.failed_on_site
  ), outage as (
    select failure.carrier, min(failure.observed_at) as starts,
      coalesce(min(answer.observed_at),
        case when max(failure.observed_at) >= now() - interval '1 day' then now() else max(failure.observed_at) end) as ends
    from told as failure
    left join told as answer on answer.carrier = failure.carrier and answer.answered and answer.answers = failure.answers + 1
    where not failure.answered
    group by failure.carrier, failure.answers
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
  ), told_refused as (
    -- The same for refusals: the lookups the carrier answered or refused, the refusals between two answers sharing a
    -- number.
    select lookup.*, count(*) filter (where lookup.answered) over (
      partition by lookup.carrier order by lookup.observed_at, lookup.attempt_id rows between unbounded preceding and current row) as answers
    from lookup
    where lookup.answered or lookup.refused
  ), refusal as (
    select refused.carrier, min(refused.observed_at) as starts,
      coalesce(min(answer.observed_at),
        case when max(refused.observed_at) >= now() - interval '1 day' then now() else max(refused.observed_at) end) as ends
    from told_refused as refused
    left join told_refused as answer on answer.carrier = refused.carrier and answer.answered and answer.answers = refused.answers + 1
    where not refused.answered
    group by refused.carrier, refused.answers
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

select metrics.record_carrier_health((now() at time zone 'UTC')::date - recorded.days)
from generate_series(6, 0, -1) as recorded(days);

insert into public.applied_migrations (name) values ('20261214030000_carrier_health_challenged') on conflict do nothing;
