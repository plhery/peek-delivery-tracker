-- Carrier outages over months. The health samples a check leaves behind (public.tracking_health_samples) last a week,
-- so public.carrier_outages can tell who is down now but nothing can show a carrier's year. record_usage_metrics now
-- keeps each UTC day of them in metrics.carrier_health_days before they go: what each carrier's own site was asked,
-- how much failed, and how long it was down, as carrier_outages tells it. See docs/OBSERVABILITY.md.
--
-- Nothing here names a parcel, an account or a number. The server needs no change: it already calls
-- record_usage_metrics.

create table metrics.carrier_health_days (
  day date not null,
  carrier text not null check (carrier = lower(carrier) and length(carrier) between 1 and 100),
  samples integer not null check (samples >= 0),
  answered integer not null check (answered >= 0),
  failed integer not null check (failed >= 0),
  site_down integer not null check (site_down >= 0),
  failed_share numeric generated always as (round(failed::numeric / nullif(samples, 0), 4)) stored,
  minutes_down integer not null check (minutes_down between 0 and 1440),
  primary key (day, carrier)
);

comment on table metrics.carrier_health_days is
  'Each carrier''s own lookups per UTC day, from the health samples before they expire, and the minutes its site was down. Universal providers are not carriers here.';
comment on column metrics.carrier_health_days.samples is 'Lookups the checks sent to the carrier''s own adapter that day.';
comment on column metrics.carrier_health_days.answered is
  'Lookups the carrier''s site answered, a not-found included; a refusal under a quota every caller shares and a lookup waiting on rate limits are not answers.';
comment on column metrics.carrier_health_days.failed is 'Lookups that failed, for whatever reason.';
comment on column metrics.carrier_health_days.site_down is
  'Failures at the carrier''s site that found no site: no connection, a maintenance page, a server error.';
comment on column metrics.carrier_health_days.failed_share is 'failed / samples, null on a day without lookups.';
comment on column metrics.carrier_health_days.minutes_down is
  'Minutes of the day inside an outage as public.carrier_outages tells one: every failure at its site since it last answered found no site, for two parcels, or three lookups over an hour. An outage runs from its first failure to the next answer; one no answer has ended yet runs on while the carrier is still asked, and ends at its last failure once nothing has asked it for a day, as its incident closes. A day without lookups inside one counts whole. An outage that began more than a week before the day is counted from its first failure still kept.';

create function metrics.record_carrier_health(p_day date)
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
        or (jsonb_typeof(sample.details -> 'http_status') = 'number' and (sample.details ->> 'http_status')::numeric >= 500), false) as site_down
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
  insert into metrics.carrier_health_days (day, carrier, samples, answered, failed, site_down, minutes_down)
  select p_day, coalesce(day.carrier, down.carrier), coalesce(day.samples, 0), coalesce(day.answered, 0),
    coalesce(day.failed, 0), coalesce(day.site_down, 0), least(round(coalesce(down.minutes, 0)), 1440)::integer
  from day
  full join down on down.carrier = day.carrier;
end;
$$;

revoke all on function metrics.record_carrier_health(date) from public;

-- As before, with the carriers' health of yesterday once it is final and of today every 10 minutes.
create or replace function public.record_usage_metrics()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  today constant date := (now() at time zone 'UTC')::date;
begin
  perform metrics.record_additions(today - 1, today);
  update metrics.daily set
    accounts = (select count(*) from auth.users where not is_anonymous),
    parcels_open_account = (select count(*) from public.packages
      where user_id is not null and archived_at is null and current_stage not in ('delivered', 'returned')),
    parcels_open_lookup = (select count(*) from public.packages
      where one_off and archived_at is null and current_stage not in ('delivered', 'returned'))
  where day = today;

  if not exists (select 1 from metrics.goals_daily
      where day = today - 1 and as_of >= today::timestamp at time zone 'UTC') then
    perform metrics.record_provider_requests(today - 1);
    perform metrics.record_carrier_health(today - 1);
    perform metrics.record_goals(today - 1);
  end if;
  if not exists (select 1 from metrics.goals_daily where day = today and as_of > now() - interval '10 minutes') then
    perform metrics.record_provider_requests(today);
    perform metrics.record_carrier_health(today);
    perform metrics.record_goals(today);
  end if;

  delete from private.installs where last_seen < today - 90 or first_seen < (today - interval '25 months')::date;
end;
$$;

grant select on metrics.carrier_health_days to metrics_reader;

-- The days the samples still hold whole.
select metrics.record_carrier_health(day::date)
from generate_series((now() at time zone 'UTC')::date - 6, (now() at time zone 'UTC')::date, interval '1 day') as day;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261206233000_carrier_health_days') on conflict do nothing;
