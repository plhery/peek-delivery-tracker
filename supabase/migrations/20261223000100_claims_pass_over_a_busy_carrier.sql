-- Checks of one carrier take turns, and so do those of one provider. A worker that claimed a reader's check of a carrier
-- another check was asking stood waiting for it, so a slow carrier asked for by several readers held up every worker:
-- everyone else's checks waited behind it, and no scheduled run could start. Both claims now leave such a job queued,
-- in its place, and take the next.
--
-- Undo: create or replace function private.sync_jobs_passed_over(p_worker_id text) returns uuid[] language sql as
--   $$ select '{}'::uuid[] $$;
-- Every job can then be claimed as before. Nothing is stored that would have to be put back.

-- The readers' jobs a claim leaves queued: those whose carrier or provider another worker of the claiming one's process
-- has a check of under way, as private.accounts_under_way reads it, which goes first and makes claims take turns.
-- None is passed over for ever: one that has waited 2 minutes keeps its place in line, and no later job that shares its
-- carrier, provider or account is claimed before it. A carrier read through another's adapter, or a provider the parcel
-- doesn't name yet, isn't seen here: the worker then waits for it, as checkKeys (trackingSync.ts) has every check do.
create function private.sync_jobs_passed_over(p_worker_id text)
returns uuid[]
language plpgsql
set search_path = ''
as $$
declare
  read_at constant timestamptz := clock_timestamp();
begin
  return array(
    with job as materialized (
      select j.id, j.user_id, j.run_after, j.state = 'running' and j.lease_until >= read_at as under_way,
        array_remove(array[
          'carrier:' || p.carrier,
          'carrier:' || nullif(p.carrier_data ->> 'active_tracking_carrier', ''),
          'provider:' || coalesce(nullif(p.carrier_data -> 'routing' ->> 'preferred_provider', ''),
            nullif(p.carrier_data ->> 'tracking_provider', ''))
        ], null) as needs
      from public.sync_jobs j join public.packages p on p.id = j.package_id
      where j.kind = 'package' and (
        (j.state = 'running' and j.lease_until >= read_at and j.locked_by <> p_worker_id
          and split_part(j.locked_by, ':', 1) = split_part(p_worker_id, ':', 1)
          and split_part(j.locked_by, ':', 2) = split_part(p_worker_id, ':', 2))
        or (j.reason in ('added', 'opened', 'refresh') and ((j.state = 'queued' and j.run_after <= read_at)
          or (j.state = 'running' and j.lease_until < read_at and j.attempts < 3)))
      )
    )
    select waiting.id from job waiting where not waiting.under_way and exists (
      select from job other where case when other.under_way then other.needs && waiting.needs
        else other.run_after <= read_at - interval '2 minutes'
          and (other.run_after, other.id) < (waiting.run_after, waiting.id)
          and (other.needs && waiting.needs or other.user_id = waiting.user_id) end
    )
  );
end;
$$;
revoke all on function private.sync_jobs_passed_over(text) from public, anon, authenticated;

do $migration$
declare
  claim regprocedure;
  definition text;
  declared constant text := '  busy uuid[];
';
  accounts constant text := '  busy := private.accounts_under_way(p_worker_id);
';
  passes constant text := '
      and (user_id is null or user_id <> all (busy))';
  anchor text;
begin
  foreach claim in array array['public.claim_sync_job(text,integer)', 'public.claim_reader_sync_job(text,integer)']::regprocedure[] loop
    definition := pg_get_functiondef(claim);
    foreach anchor in array array[declared, accounts, passes] loop
      if (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 then
        raise exception '% is not the function this migration changes', claim;
      end if;
    end loop;
    definition := replace(definition, declared, declared || '  passed_over uuid[];
');
    definition := replace(definition, accounts, accounts || '  passed_over := private.sync_jobs_passed_over(p_worker_id);
');
    execute replace(definition, passes, passes || '
      and id <> all (passed_over)');
  end loop;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223000100_claims_pass_over_a_busy_carrier') on conflict do nothing;
