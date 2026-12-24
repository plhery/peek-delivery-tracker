-- A wording its carrier's map reads, or leaves unmapped on purpose, needs no row: the scraper answers for it. As its
-- words can name a person or a number, the audit's clean-up deletes the row 90 days after a check last recorded it, as
-- routing signals go. A wording closed by hand has no version and stays: the decision stands nowhere else.

-- As before, plus the mapped and ignored wordings.
create or replace function public.maintain_tracking_sync_audit()
returns table (abandoned integer, purged integer)
language plpgsql
security definer
set search_path = ''
as $$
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

  delete from public.tracking_status_observations
  where (resolution = 'expired' and reviewed_at < now() - interval '14 days')
    or (resolution in ('mapped', 'ignored') and reviewed_version is not null
      and last_seen < now() - interval '90 days');

  return query select abandoned_count, purged_count;
end;
$$;
revoke all on function public.maintain_tracking_sync_audit()
  from public, anon, authenticated;
grant execute on function public.maintain_tracking_sync_audit() to service_role;

insert into public.applied_migrations (name) values ('20261224224000_delete_unseen_closed_wordings') on conflict do nothing;
