-- A carrier wording no check has shown for 8 days expires. The review never lists it again, and its words can name a
-- person, so the audit's clean-up deletes it 14 days later: two weekly reviews can still look it up by hand. Seen again
-- after that, it is recorded as new.
create index if not exists tracking_status_observations_expired_idx
  on public.tracking_status_observations (reviewed_at) where resolution = 'expired';

-- As before, plus the expired wordings.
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
  where resolution = 'expired'
    and reviewed_at < now() - interval '14 days';

  return query select abandoned_count, purged_count;
end;
$$;
revoke all on function public.maintain_tracking_sync_audit()
  from public, anon, authenticated;
grant execute on function public.maintain_tracking_sync_audit() to service_role;

insert into public.applied_migrations (name) values ('20261224193000_delete_expired_wordings') on conflict do nothing;
