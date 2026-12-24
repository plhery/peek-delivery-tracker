-- Carriers and providers known to be down, until a day: Grafana's "Peek checks failing across carriers" counts them apart.
-- Five carriers whose sites had been down or refusing for days kept the alert firing for hours, when it could show no new
-- outage. metrics.health leaves them out of its failed checks and failing carriers, and counts those still failing as
-- known_down_failing; metrics.failing_carriers names both. A source forgotten here counts again after its day, 60 days
-- at most after it was last confirmed. The other columns are as 20261216173000_health_last_check_from_last_hour left them.

create table metrics.known_down (
  source text primary key check (length(source) between 1 and 100),
  until date not null,
  why text not null check (length(why) between 1 and 200),
  confirmed_on date not null default current_date,
  check (until between confirmed_on and confirmed_on + 60)
);
revoke all on metrics.known_down from public, anon, authenticated;
grant select on metrics.known_down to metrics_reader;

comment on table metrics.known_down is
  'Carriers and providers known to be down, by the subject of their health incidents, left out of the alert on failing checks through `until` (UTC).';

create view metrics.failing_carriers as
select incident.subject as source, max(sample.observed_at) as last_failure, known.until as known_until, known.why
from public.tracking_health_incidents as incident
join public.tracking_health_samples as sample on sample.kind = incident.kind and sample.subject = incident.subject
left join metrics.known_down as known on known.source = incident.subject and known.until >= current_date
where incident.active and incident.kind <> 'direct'
  and not sample.healthy and sample.observed_at > now() - interval '3 hours'
  and not exists (
    select 1 from public.tracking_health_samples as refresh
    where refresh.attempt_id = sample.attempt_id and refresh.kind = 'refresh' and refresh.healthy)
group by incident.subject, known.until, known.why;
revoke all on metrics.failing_carriers from public, anon, authenticated;
grant select on metrics.failing_carriers to metrics_reader;

comment on view metrics.failing_carriers is
  'The carriers and providers whose open lookup or refresh incident failed in the last 3 hours without another answer to the check (metrics.health''s failing_incident_carriers), and those known to be down (known_down_failing), with their day and reason.';

create or replace view metrics.health as
select
  (select count(*) from public.tracking_sync_attempts as attempt
    where attempt.started_at > now() - interval '3 hours'
      and attempt.outcome not in ('running', 'superseded', 'skipped')) as checks_3h,
  (select count(*) from public.tracking_sync_attempts as attempt
    where attempt.started_at > now() - interval '3 hours' and attempt.outcome = 'error'
      and not exists (select from metrics.known_down as known
        where known.source = attempt.configured_carrier and known.until >= current_date)) as failed_checks_3h,
  (select count(distinct attempt.configured_carrier) from public.tracking_sync_attempts as attempt
    where attempt.started_at > now() - interval '3 hours' and attempt.outcome = 'error'
      and not exists (select from metrics.known_down as known
        where known.source = attempt.configured_carrier and known.until >= current_date)) as failed_carriers_3h,
  coalesce(extract(epoch from now() - coalesce(
    (select max(attempt.completed_at) from public.tracking_sync_attempts as attempt
      where attempt.started_at > now() - interval '1 hour' and attempt.completed_at is not null),
    (select max(attempt.completed_at) from public.tracking_sync_attempts as attempt
      where attempt.started_at > now() - interval '1 day' and attempt.completed_at is not null))), 86400)::integer
    as seconds_since_check,
  (select coalesce(max(extract(epoch from job.completed_at - job.started_at)), 0)::integer
    from public.sync_jobs as job
    where job.kind = 'scheduled' and job.state in ('succeeded', 'failed')
      and job.completed_at > now() - interval '2 hours') as longest_scheduled_sync_2h,
  (select count(*) from public.tracking_health_incidents as incident where incident.active)
    as open_health_incidents,
  (select count(*) from public.tracking_health_incidents as incident
    where incident.active and exists (
      select 1 from public.tracking_health_samples as sample
      where sample.kind = incident.kind and sample.subject = incident.subject
        and not sample.healthy and sample.observed_at > now() - interval '3 hours'))
    as failing_health_incidents,
  (select count(*) from metrics.failing_carriers as failing where failing.known_until is null)
    as failing_incident_carriers,
  (select count(distinct attempt.package_id) from public.tracking_sync_attempts as attempt
    where attempt.started_at > now() - interval '1 hour'
      and 'future_event_timestamp' = any(attempt.anomaly_codes)
      and not exists (
        select 1 from public.tracking_sync_attempts as earlier
        where earlier.package_id = attempt.package_id
          and earlier.started_at <= now() - interval '1 hour'
          and 'future_event_timestamp' = any(earlier.anomaly_codes))) as future_scan_parcels_1h,
  (select count(*) from (
    select sample.subject from public.tracking_health_samples as sample
    join public.tracking_sync_attempts as attempt on attempt.id = sample.attempt_id
    where sample.kind = 'provider' and sample.observed_at > now() - interval '3 hours'
    group by sample.subject
    having count(distinct attempt.package_id) >= 20 and count(*) filter (where sample.details ->> 'category' = 'ok') = 0) as silent)
    as silent_sources_3h,
  (select count(*) from metrics.failing_carriers as failing where failing.known_until is not null) as known_down_failing;

notify pgrst, 'reload schema';
insert into public.applied_migrations (name) values ('20261224074500_known_down_carriers') on conflict do nothing;
