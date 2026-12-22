-- Checks of one account take turns. A worker that claimed a job of an account whose other job was under way stood
-- waiting for it, so an account that queued a dozen checks at once held up every worker: other readers' checks waited
-- behind it, and no scheduled run could start. Both claims now leave such a job queued, in its place, and take the next.
--
-- Undo: create or replace function private.accounts_under_way(p_worker_id text) returns uuid[] language sql as
--   $$ select '{}'::uuid[] $$;
-- Every job can then be claimed as before. Nothing is stored that would have to be put back.

-- The accounts whose job another worker of the claiming one's process has under way. Checks wait for each other inside
-- one process alone, so a job a stopped process left behind holds nothing back, nor does one whose lease has ended. A
-- worker claims only once its job is over: one that is still its own is a claim whose answer it never got. A lookup's
-- job has no account. Claims take turns until they commit: workers woken together would not see each other's.
create function private.accounts_under_way(p_worker_id text)
returns uuid[]
language plpgsql
set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('sync-job-claims', 0));
  return array(
    select user_id from public.sync_jobs
    where state = 'running' and lease_until >= clock_timestamp() and user_id is not null and locked_by <> p_worker_id
      -- A worker is named <host>:<process>:<its own id> (SyncJobWorker).
      and split_part(locked_by, ':', 1) = split_part(p_worker_id, ':', 1)
      and split_part(locked_by, ':', 2) = split_part(p_worker_id, ':', 2)
  );
end;
$$;
revoke all on function private.accounts_under_way(text) from public, anon, authenticated;

do $migration$
declare
  claim regprocedure;
  definition text;
  declared constant text := '  claim_time timestamptz := clock_timestamp();
';
  candidate constant text := '  with candidate as (
';
  ordered constant text := '
    order by priority desc, run_after, requested_at for update skip locked limit 1';
  anchor text;
begin
  foreach claim in array array['public.claim_sync_job(text,integer)', 'public.claim_reader_sync_job(text,integer)']::regprocedure[] loop
    definition := pg_get_functiondef(claim);
    foreach anchor in array array[declared, candidate, ordered] loop
      if (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 then
        raise exception '% is not the function this migration changes', claim;
      end if;
    end loop;
    definition := replace(definition, declared, declared || '  busy uuid[];
');
    definition := replace(definition, candidate, '  busy := private.accounts_under_way(p_worker_id);
' || candidate);
    execute replace(definition, ordered, '
      and (user_id is null or user_id <> all (busy))' || ordered);
  end loop;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261222103000_claims_pass_over_a_busy_account') on conflict do nothing;
