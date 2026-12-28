-- Two of Grafana's rules said something else than what they are for.
-- "Peek source finding no parcels" rang for a carrier metrics.known_down already names, and for days for one that had
-- answered for every parcel: its tracker writes a parcel's timeline in advance, and an answer Peek sets aside for that
-- was read as none. It found its parcel. A status without a scan still counts as none, as a page that lost its scans
-- answers so for every parcel. metrics.health counts what the view names.
-- "Peek stopped checking parcels" took any check's end as a finished one, that of a check given up when its server died,
-- cut by a deploy, overtaken or that asked nobody included: with every check hanging it stayed quiet.
-- The other columns are as 20261224074500_known_down_carriers left them.

create or replace view metrics.silent_sources as
select sample.subject as source, count(distinct attempt.package_id) as parcels_3h
from public.tracking_health_samples as sample
join public.tracking_sync_attempts as attempt on attempt.id = sample.attempt_id
where sample.kind = 'provider' and sample.observed_at > now() - interval '3 hours'
  and not exists (select from metrics.known_down as known
    where known.source = sample.subject and known.until >= current_date)
group by sample.subject
having count(distinct attempt.package_id) >= 20
  and count(*) filter (where sample.details ->> 'category' = 'ok' or sample.details ->> 'reason' = 'written_ahead') = 0;

comment on view metrics.silent_sources is
  'The carriers and providers asked about 20 parcels or more in the last 3 hours that found none of them (metrics.health''s silent_sources_3h), each with those parcels. An answer whose scans were all written in advance found its parcel; those metrics.known_down names are left out until their day.';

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
      where attempt.started_at > now() - interval '1 hour'
        and attempt.outcome not in ('running', 'abandoned', 'interrupted', 'superseded', 'skipped')),
    (select max(attempt.completed_at) from public.tracking_sync_attempts as attempt
      where attempt.started_at > now() - interval '1 day'
        and attempt.outcome not in ('running', 'abandoned', 'interrupted', 'superseded', 'skipped')))), 86400)::integer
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
  (select count(*) from metrics.silent_sources) as silent_sources_3h,
  (select count(*) from metrics.failing_carriers as failing where failing.known_until is not null) as known_down_failing;

notify pgrst, 'reload schema';
insert into public.applied_migrations (name) values ('20261228040000_health_alerts_say_what_they_read') on conflict do nothing;
