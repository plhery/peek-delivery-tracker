\set ON_ERROR_STOP on
begin;
-- A hand fix's hold keeps scheduled runs from being claimed, and only them, for a bounded time.
delete from public.sync_jobs;
insert into public.packages (id, user_id, tracking_number, carrier)
values ('97100000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'HOLDTEST5821', 'ups');
insert into public.sync_jobs (id, kind, dedupe_key, priority)
values ('97100000-0000-0000-0000-000000000002', 'scheduled', 'hold-test-scheduled', 20);
insert into public.sync_jobs (id, user_id, package_id, kind, dedupe_key, priority)
values ('97100000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001',
  '97100000-0000-0000-0000-000000000001', 'package', 'hold-test-package', 10);

do $$
declare
  scheduled_id uuid := '97100000-0000-0000-0000-000000000002';
  package_id uuid := '97100000-0000-0000-0000-000000000003';
  claimed public.sync_jobs;
begin
  if has_function_privilege('anon', 'private.hold_scheduled_runs(text)', 'execute')
      or has_function_privilege('authenticated', 'private.hold_scheduled_runs(text)', 'execute')
      or has_function_privilege('service_role', 'private.hold_scheduled_runs(text)', 'execute')
      or has_function_privilege('authenticated', 'private.release_scheduled_runs(text)', 'execute')
      or has_table_privilege('authenticated', 'private.scheduled_run_holds', 'select') then
    raise exception 'scheduled-run holds are exposed to users';
  end if;
  begin
    perform private.hold_scheduled_runs(' ');
    raise exception 'a hold without a name was accepted';
  exception when sqlstate '22023' then null;
  end;

  -- No run is under way: the hold is on, and the claim passes over the scheduled run for the other job.
  if not private.hold_scheduled_runs('hold-test-fix') then raise exception 'the hold did not say the way is clear'; end if;
  select * into claimed from public.claim_sync_job('hold-test-worker', 300);
  if claimed.id is distinct from package_id then raise exception 'the claim did not pass over the held scheduled run'; end if;
  select * into claimed from public.claim_sync_job('hold-test-worker', 300);
  if claimed.id is not null then raise exception 'a held scheduled run was claimed'; end if;
  if (select state from public.sync_jobs where id = scheduled_id) <> 'queued' then
    raise exception 'the held scheduled run left the queue';
  end if;

  -- A renewed hold lasts 60 seconds from the call.
  if (select held_until from private.scheduled_run_holds where name = 'hold-test-fix')
      > clock_timestamp() + interval '60 seconds' then
    raise exception 'a hold lasts longer than 60 seconds';
  end if;

  -- Released, the scheduled run is claimed at once, and a new hold then waits for it.
  perform private.release_scheduled_runs('hold-test-fix');
  select * into claimed from public.claim_sync_job('hold-test-worker', 300);
  if claimed.id is distinct from scheduled_id then raise exception 'the released scheduled run was not claimed'; end if;
  if private.hold_scheduled_runs('hold-test-fix') then raise exception 'the hold said the way is clear during a run'; end if;

  -- A scheduled run whose worker stopped is not taken over during a hold either.
  update public.sync_jobs set lease_until = clock_timestamp() - interval '1 minute' where id = scheduled_id;
  select * into claimed from public.claim_sync_job('hold-test-worker', 300);
  if claimed.id is not null then raise exception 'a stopped scheduled run was taken over during a hold'; end if;

  -- A hold ends 5 minutes after it began however often it is renewed, and is not renewed once it has lapsed.
  update private.scheduled_run_holds set first_held_at = clock_timestamp() - interval '4 minutes 30 seconds'
  where name = 'hold-test-fix';
  perform private.hold_scheduled_runs('hold-test-fix');
  if (select held_until from private.scheduled_run_holds where name = 'hold-test-fix')
      > clock_timestamp() + interval '31 seconds' then
    raise exception 'a hold outlasted its 5 minutes';
  end if;
  update private.scheduled_run_holds set held_until = clock_timestamp() - interval '1 second' where name = 'hold-test-fix';
  if private.hold_scheduled_runs('hold-test-fix') then raise exception 'a lapsed hold said the way is clear'; end if;
  if (select held_until from private.scheduled_run_holds where name = 'hold-test-fix') > clock_timestamp() then
    raise exception 'a lapsed hold was renewed';
  end if;
  select * into claimed from public.claim_sync_job('hold-test-worker', 300);
  if claimed.id is distinct from scheduled_id then raise exception 'a lapsed hold still kept the scheduled run back'; end if;

  -- Ten minutes after it lapsed, the name can hold again.
  update private.scheduled_run_holds set held_until = clock_timestamp() - interval '11 minutes' where name = 'hold-test-fix';
  update public.sync_jobs set state = 'succeeded', completed_at = clock_timestamp(), lease_until = null, locked_by = null,
    dedupe_key = null where id = scheduled_id;
  if not private.hold_scheduled_runs('hold-test-fix') then raise exception 'a hold could not begin again'; end if;
end;
$$;
rollback;
