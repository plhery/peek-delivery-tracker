\set ON_ERROR_STOP on
-- Both claims leave a reader's job queued while another worker of the same process has a check of its carrier or provider
-- under way, and none waits for ever.
begin;
delete from public.sync_jobs;
insert into auth.users (id) values ('10000000-0000-0000-0000-0000000000b2') on conflict do nothing;

-- Queues a check of a new parcel: a lookup's, or with `p_user` an account's.
create function pg_temp.queue(p_number text, p_carrier text, p_seconds_ago integer, p_data jsonb default '{}', p_user uuid default null,
  p_reason text default 'opened') returns void language plpgsql as $$
declare parcel uuid;
begin
  if p_user is null then
    perform public.create_one_off_parcel(p_number, p_carrier, null, null, repeat('d', 64));
    update public.packages set carrier_data = carrier_data || p_data where tracking_number = p_number returning id into strict parcel;
  else
    insert into public.packages (user_id, tracking_number, carrier, carrier_data) values (p_user, p_number, p_carrier, p_data) returning id into parcel;
  end if;
  insert into public.sync_jobs (user_id, package_id, kind, reason, priority, dedupe_key, requested_at, run_after)
  values (p_user, parcel, 'package', p_reason, case when p_user is null then -5 else 10 end, 'package:' || parcel,
    now() - make_interval(secs => p_seconds_ago), now() - make_interval(secs => p_seconds_ago));
end;
$$;
-- Claims for a worker of the readers' lane, or for the main one, and stops unless it is given that parcel's job, 'run' or 'none'.
create function pg_temp.claims(p_worker text, p_expected text, p_case text) returns void
language plpgsql as $$
declare
  job public.sync_jobs;
  given text;
begin
  if p_worker like '%:readers' then select * into job from public.claim_reader_sync_job(p_worker, 90);
  else select * into job from public.claim_sync_job(p_worker, 90); end if;
  given := case when job.id is null then 'none' else coalesce((select tracking_number from public.packages where id = job.package_id), 'run') end;
  if given is distinct from p_expected then raise exception '%: % was claimed, not %', p_case, given, p_expected; end if;
end;
$$;
create function pg_temp.finish(p_worker text) returns void language sql as $$
  select public.finish_sync_job(id, p_worker, '{}') from public.sync_jobs where locked_by = p_worker and state = 'running';
$$;
create function pg_temp.reset() returns void language sql as $$
  delete from public.sync_jobs;
  delete from public.packages where tracking_number like 'LINE%';
$$;

do $$
declare
  a constant text := 'host:7:a:readers';
  b constant text := 'host:7:b:readers';
  main constant text := 'host:7:m';
  owner constant uuid := '10000000-0000-0000-0000-000000000001';
  other_owner constant uuid := '10000000-0000-0000-0000-0000000000b2';
  claimed_after integer;
begin
  if has_function_privilege('authenticated', 'private.sync_jobs_passed_over(text)', 'execute') then
    raise exception 'users can call the claims'' own function';
  end if;

  -- Three readers ask for one slow carrier, and a fourth for another.
  perform pg_temp.queue('LINE0001', 'ups', 40), pg_temp.queue('LINE0002', 'ups', 30), pg_temp.queue('LINE0003', 'ups', 20),
    pg_temp.queue('LINE0004', 'dhl', 10);
  perform pg_temp.claims(a, 'LINE0001', 'the first check');
  perform pg_temp.claims(b, 'LINE0004', 'the readers'' lane beside a busy carrier');
  perform pg_temp.claims(main, 'none', 'the main worker beside a busy carrier');
  insert into public.sync_jobs (kind, dedupe_key, priority) values ('scheduled', 'scheduled', -10);
  perform pg_temp.claims(main, 'run', 'the main worker with a run due');
  -- The carrier's next check starts as the one under way ends, in the order they were asked for.
  perform pg_temp.finish(a);
  perform pg_temp.claims(a, 'LINE0002', 'the carrier''s next check');
  perform pg_temp.finish(b);
  perform pg_temp.claims(b, 'none', 'beside the carrier''s next check');
  perform pg_temp.finish(a);
  perform pg_temp.claims(b, 'LINE0003', 'the carrier''s last check, by the other worker');

  -- The provider that tracks a parcel, and the carrier it was handed to, are waited for alike.
  perform pg_temp.reset();
  perform pg_temp.queue('LINE0001', 'ups', 50, '{"routing": {"preferred_provider": "Ship24"}, "active_tracking_carrier": "usps"}');
  perform pg_temp.queue('LINE0002', 'dhl', 40, '{"tracking_provider": "Ship24"}');
  perform pg_temp.queue('LINE0003', 'usps', 30);
  perform pg_temp.queue('LINE0004', 'tnt', 20, '{"routing": {"preferred_provider": "17TRACK"}, "tracking_provider": "Ship24"}');
  perform pg_temp.claims(a, 'LINE0001', 'a parcel handed over and read through a provider');
  perform pg_temp.claims(b, 'LINE0004', 'a parcel another provider is asked about');

  -- A check that isn't a reader's is claimed as before, as the scheduled run stops for it, and holds its carrier as any does.
  perform pg_temp.reset();
  perform pg_temp.queue('LINE0001', 'ups', 40);
  perform pg_temp.queue('LINE0002', 'ups', 30, p_user => owner, p_reason => 'changed');
  perform pg_temp.claims(a, 'LINE0001', 'a reader''s check');
  perform pg_temp.claims(main, 'LINE0002', 'a carrier change beside a busy carrier');
  perform pg_temp.finish(a);
  perform pg_temp.queue('LINE0003', 'ups', 20);
  perform pg_temp.claims(a, 'none', 'a reader''s check beside the carrier change');

  -- A parcel that needs two carriers, one of them busy at any time: later checks go before it for 2 minutes, then none
  -- that shares a carrier with it does, an account's neither. Others still do.
  perform pg_temp.reset();
  perform pg_temp.queue('LINE0001', 'ups', 115, '{"active_tracking_carrier": "dhl"}');
  perform pg_temp.queue('LINE0002', 'ups', 119), pg_temp.queue('LINE0003', 'dhl', 118);
  perform pg_temp.claims(a, 'LINE0002', 'its carrier''s earlier check');
  perform pg_temp.claims(b, 'LINE0003', 'its other carrier''s earlier check');
  perform pg_temp.finish(a);
  perform pg_temp.queue('LINE0004', 'ups', 1);
  perform pg_temp.claims(a, 'LINE0004', 'a later check, before 2 minutes');
  update public.sync_jobs set run_after = run_after - interval '10 seconds' where state = 'queued';
  perform pg_temp.finish(a);
  perform pg_temp.queue('LINE0005', 'ups', 1), pg_temp.queue('LINE0006', 'dhl', 1, p_user => owner),
    pg_temp.queue('LINE0007', 'tnt', 1);
  perform pg_temp.claims(a, 'LINE0007', 'a check of a free carrier, once it has waited 2 minutes');
  perform pg_temp.claims(main, 'none', 'later checks of its carriers, once it has waited 2 minutes');
  perform pg_temp.finish(b);
  perform pg_temp.claims(b, 'LINE0001', 'the parcel that needs both');

  -- However many later checks of both its carriers come, it is claimed once the two under way have ended.
  perform pg_temp.reset();
  perform pg_temp.queue('LINE0001', 'ups', 100, '{"active_tracking_carrier": "dhl"}');
  perform pg_temp.queue('LINE1000', 'ups', 101), pg_temp.queue('LINE2000', 'dhl', 101);
  perform pg_temp.claims(a, 'LINE1000', 'the first carrier''s check'), pg_temp.claims(b, 'LINE2000', 'the second carrier''s check');
  for turn in 1..20 loop
    update public.sync_jobs set run_after = run_after - interval '10 seconds' where state = 'queued';
    perform pg_temp.queue('LINE' || 1000 + turn, 'ups', 0), pg_temp.queue('LINE' || 2000 + turn, 'dhl', 0);
    perform pg_temp.finish(case when turn % 2 = 0 then a else b end);
    perform * from public.claim_reader_sync_job(case when turn % 2 = 0 then a else b end, 90);
    if exists (select from public.sync_jobs j join public.packages p on p.id = j.package_id
        where p.tracking_number = 'LINE0001' and j.state = 'running') then
      claimed_after := turn;
      exit;
    end if;
  end loop;
  -- Its 2 minutes are over in the second turn: the two checks under way end in it and the next.
  if claimed_after is distinct from 3 then raise exception 'a check of two carriers was claimed after % turns', claimed_after; end if;

  -- Nor does an account's: its later checks wait for one that waited 2 minutes for a carrier.
  perform pg_temp.reset();
  perform pg_temp.queue('LINE0001', 'ups', 200);
  perform pg_temp.queue('LINE0002', 'ups', 190, p_user => owner);
  perform pg_temp.queue('LINE0003', 'dhl', 10, p_user => owner);
  perform pg_temp.queue('LINE0004', 'tnt', 5, p_user => other_owner);
  update public.sync_jobs set state = 'running', locked_by = a, lease_until = clock_timestamp() + interval '90 seconds', attempts = 1
    where package_id = (select id from public.packages where tracking_number = 'LINE0001');
  perform pg_temp.claims(b, 'LINE0004', 'another account beside one whose check waits for its carrier');

  -- What holds nothing back: a job of a process that stopped, of a lease that ended, or whose claim's answer never came.
  perform pg_temp.reset();
  perform pg_temp.queue('LINE0001', 'ups', 40), pg_temp.queue('LINE0002', 'ups', 30), pg_temp.queue('LINE0003', 'ups', 20);
  perform pg_temp.claims(a, 'LINE0001', 'a check whose worker dies');
  perform pg_temp.claims('host:8:a:readers', 'LINE0002', 'its carrier in the next process');
  update public.sync_jobs set lease_until = clock_timestamp() - interval '1 second' where state = 'running';
  perform pg_temp.claims(b, 'LINE0001', 'the check whose lease ended');
  perform pg_temp.claims(b, 'LINE0002', 'the same worker''s next claim');
  -- One whose worker stopped three times isn't claimed again, and keeps no place in line.
  update public.sync_jobs set lease_until = clock_timestamp() - interval '1 second', attempts = 3, run_after = now() - interval '1 hour'
    where state = 'running';
  perform pg_temp.claims(a, 'LINE0003', 'behind a job that failed for good');
end;
$$;
rollback;
