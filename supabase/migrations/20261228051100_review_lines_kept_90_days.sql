-- Each check of a number on the review list leaves a line, which keeps that check from counting twice, and so does each
-- detection. The line stayed as long as anyone followed the number, a table that only grew. It now goes after 90 days,
-- as checks do; the case keeps its count.
create index tracking_support_observations_observed_idx on public.tracking_support_observations (observed_at);

-- As before, plus those lines.
create or replace function public.maintain_tracking_sync_audit()
returns table (abandoned integer, purged integer)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  abandoned_count integer;
  purged_count integer;
begin
  update public.tracking_sync_attempts
  set
    outcome = 'abandoned',
    current_step = 'complete',
    completed_at = now(),
    duration_ms = greatest(0, least(
      2147483647,
      floor(extract(epoch from (now() - started_at)) * 1000)
    ))::integer,
    error_type = 'WorkerAbandonedAttempt',
    anomaly_codes = array_append(anomaly_codes, 'worker_abandoned_attempt')
  where outcome = 'running'
    and started_at < now() - interval '30 minutes';
  get diagnostics abandoned_count = row_count;

  delete from public.tracking_sync_attempts
  where outcome <> 'running'
    and started_at < now() - interval '90 days'
    and completed_at < now() - interval '90 days';
  get diagnostics purged_count = row_count;

  delete from public.tracking_support_observations
  where observed_at < now() - interval '90 days';

  delete from public.tracking_status_observations
  where (resolution = 'expired' and reviewed_at < now() - interval '14 days')
    or (resolution in ('mapped', 'ignored') and reviewed_version is not null
      and last_seen < now() - interval '90 days');

  return query select abandoned_count, purged_count;
end;
$function$;

insert into public.applied_migrations (name) values ('20261228051100_review_lines_kept_90_days') on conflict do nothing;
