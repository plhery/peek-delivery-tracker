-- The audit's purge read the whole attempt table, every few minutes, to find the attempts completed 90 days ago:
-- completed_at has no index. An attempt completes after it starts, so those are among the ones started 90 days ago,
-- which tracking_sync_attempts_started_idx finds.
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

  return query select abandoned_count, purged_count;
end;
$$;
revoke all on function public.maintain_tracking_sync_audit()
  from public, anon, authenticated;
grant execute on function public.maintain_tracking_sync_audit() to service_role;

insert into public.applied_migrations (name) values ('20261216130000_sync_audit_purge_by_start') on conflict do nothing;
