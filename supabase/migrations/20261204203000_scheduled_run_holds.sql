-- A hand fix on production writes while no scheduled run is under way, but while lookups are due each run is queued
-- again as it ends, so no gap comes. A hand fix now holds the runs back: private.hold_scheduled_runs(<its name>), called
-- every few seconds on its own (not in the fix's transaction), keeps a scheduled run from being claimed until 60 seconds
-- after its last call, 5 minutes after its first at most, and answers whether the hold is on and no scheduled run is
-- under way; private.release_scheduled_runs(<its name>) ends the hold at once. Other jobs are claimed as before.
create table private.scheduled_run_holds (
  name text primary key check (char_length(name) between 1 and 200),
  first_held_at timestamptz not null,
  held_until timestamptz not null
);
revoke all on private.scheduled_run_holds from public, anon, authenticated;

create or replace function private.hold_scheduled_runs(p_name text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  held_at timestamptz := clock_timestamp();
begin
  if nullif(btrim(p_name), '') is null or char_length(p_name) > 200 then
    raise exception 'A hold is named after its hand fix' using errcode = '22023';
  end if;
  -- A hold that lapsed is kept for 10 minutes, so a hand fix that never releases its own cannot renew it for ever.
  delete from private.scheduled_run_holds where held_until < held_at - interval '10 minutes';
  insert into private.scheduled_run_holds as hold (name, first_held_at, held_until)
  values (p_name, held_at, held_at + interval '60 seconds')
  on conflict (name) do update set held_until = case when hold.held_until > held_at
    then least(held_at + interval '60 seconds', hold.first_held_at + interval '5 minutes') else hold.held_until end;
  -- A run claimed before the hold was written is seen here: a claim reads the holds under a lock this write waits for.
  return exists (select 1 from private.scheduled_run_holds where name = p_name and held_until > held_at)
    and not exists (select 1 from public.sync_jobs where kind = 'scheduled' and state = 'running' and lease_until > held_at);
end;
$$;
revoke all on function private.hold_scheduled_runs(text) from public, anon, authenticated;

create or replace function private.release_scheduled_runs(p_name text)
returns void
language sql
set search_path = ''
as $$
  delete from private.scheduled_run_holds where name = p_name;
$$;
revoke all on function private.release_scheduled_runs(text) from public, anon, authenticated;

do $migration$
declare
  definition text := pg_get_functiondef('public.claim_sync_job(text,integer)'::regprocedure);
  declared constant text := '  claim_time timestamptz := clock_timestamp();
';
  candidate constant text := '  with candidate as (
    select id from public.sync_jobs where (state = ''queued'' and run_after <= claim_time)
      or (state = ''running'' and lease_until < claim_time and attempts < 3)
    order by';
begin
  if (length(definition) - length(replace(definition, declared, ''))) / length(declared) <> 1
      or (length(definition) - length(replace(definition, candidate, ''))) / length(candidate) <> 1 then
    raise exception 'public.claim_sync_job is not the function this migration changes';
  end if;
  definition := replace(definition, declared, declared || '  held boolean;
');
  execute replace(definition, candidate, '  -- A hand fix''s hold keeps scheduled runs back (private.hold_scheduled_runs). A hold being written counts as one:
  -- the claim never waits for it.
  begin
    lock table private.scheduled_run_holds in share mode nowait;
    held := exists (select 1 from private.scheduled_run_holds where held_until > claim_time);
  exception when lock_not_available then
    held := true;
  end;
  with candidate as (
    select id from public.sync_jobs where ((state = ''queued'' and run_after <= claim_time)
      or (state = ''running'' and lease_until < claim_time and attempts < 3))
      and not (held and kind = ''scheduled'')
    order by');
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261204203000_scheduled_run_holds') on conflict do nothing;
