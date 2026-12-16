-- Grafana's "no check finished" alert reads metrics.health.seconds_since_check every minute, which took the newest
-- finish of the day's checks, about seventy thousand of them: some 200 ms a read. A check lasts minutes at most, so the
-- newest finish is one of the checks started in the last hour, a few thousand: about 5 ms. The day's are still read when
-- none of those has finished. The other columns are as 20261118190400_distinct_silent_parcels left them.
create or replace view metrics.health as
select
  (select count(*) from public.tracking_sync_attempts as attempt
    where attempt.started_at > now() - interval '3 hours'
      and attempt.outcome not in ('running', 'superseded', 'skipped')) as checks_3h,
  (select count(*) from public.tracking_sync_attempts as attempt
    where attempt.started_at > now() - interval '3 hours' and attempt.outcome = 'error') as failed_checks_3h,
  (select count(distinct attempt.configured_carrier) from public.tracking_sync_attempts as attempt
    where attempt.started_at > now() - interval '3 hours' and attempt.outcome = 'error') as failed_carriers_3h,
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
  (select count(distinct incident.subject) from public.tracking_health_incidents as incident
    where incident.active and incident.kind <> 'direct' and exists (
      select 1 from public.tracking_health_samples as sample
      where sample.kind = incident.kind and sample.subject = incident.subject
        and not sample.healthy and sample.observed_at > now() - interval '3 hours'
        and not exists (
          select 1 from public.tracking_health_samples as refresh
          where refresh.attempt_id = sample.attempt_id and refresh.kind = 'refresh' and refresh.healthy)))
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
    as silent_sources_3h;

insert into public.applied_migrations (name) values ('20261216173000_health_last_check_from_last_hour') on conflict do nothing;
