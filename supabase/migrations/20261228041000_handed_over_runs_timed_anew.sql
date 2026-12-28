-- A scheduled run a deploy hands to the next server kept its first start, so metrics.health timed both servers' work, and
-- the wait between them, as one run: Grafana's "Peek scheduled sync slow", for a check that takes minutes, rang after
-- deploys. The run starts anew with the server that takes it. A parcel's own check keeps its start, which its reader sees.
create or replace function public.release_sync_job(p_job_id uuid, p_worker_id text)
returns boolean language plpgsql set search_path = pg_catalog set lock_timeout = '2s' as $$
begin
  update public.sync_jobs set state = 'queued', locked_by = null, lease_until = null,
    run_after = clock_timestamp(), attempts = greatest(0, attempts - 1),
    started_at = case when kind = 'scheduled' then null else started_at end
  where id = p_job_id and state = 'running' and locked_by = p_worker_id and lease_until > clock_timestamp();
  if not found then return false; end if;
  update public.tracking_sync_attempts set outcome = 'interrupted', current_step = 'complete',
    completed_at = clock_timestamp(), error_type = 'WorkerShutdown',
    duration_ms = least(2147483647, greatest(0, extract(epoch from (clock_timestamp() - started_at)) * 1000))::integer
  where job_id = p_job_id and outcome = 'running';
  return true;
end;
$$;

notify pgrst, 'reload schema';
insert into public.applied_migrations (name) values ('20261228041000_handed_over_runs_timed_anew') on conflict do nothing;
