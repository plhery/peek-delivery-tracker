\set ON_ERROR_STOP on
-- Both claims leave a job queued while another worker of the same process has one of its account's under way.
begin;
delete from public.sync_jobs;
insert into auth.users (id) values ('10000000-0000-0000-0000-0000000000b2') on conflict do nothing;
insert into public.packages (id, user_id, tracking_number, carrier) values
  ('97100000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'BUSYTEST0001', 'ups'),
  ('97100000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'BUSYTEST0002', 'dhl'),
  ('97100000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'BUSYTEST0003', 'fedex'),
  ('97100000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-0000000000b2', 'BUSYTEST0004', 'tnt');

create function pg_temp.queue(p_number text, p_minutes_ago integer, p_reason text default 'added') returns void
language sql as $$
  insert into public.sync_jobs (user_id, package_id, kind, reason, priority, dedupe_key, requested_at, run_after)
  select user_id, id, 'package', p_reason, 10, 'package:' || id, now() - make_interval(mins => p_minutes_ago),
    now() - make_interval(mins => p_minutes_ago)
  from public.packages where tracking_number = p_number;
$$;
-- The number whose job a worker is given, or 'run' or 'none'.
create function pg_temp.claimed(p_worker text, p_lane text default 'readers') returns text
language plpgsql as $$
declare job public.sync_jobs;
begin
  if p_lane = 'readers' then select * into job from public.claim_reader_sync_job(p_worker, 90);
  else select * into job from public.claim_sync_job(p_worker, 90); end if;
  if job.id is null then return 'none'; end if;
  return coalesce((select tracking_number from public.packages where id = job.package_id), 'run');
end;
$$;
create function pg_temp.expect(p_claimed text, p_expected text, p_case text) returns void
language plpgsql as $$
begin
  if p_claimed is distinct from p_expected then raise exception '%: % was claimed, not %', p_case, p_claimed, p_expected; end if;
end;
$$;
create function pg_temp.finish(p_worker text) returns void language sql as $$
  select public.finish_sync_job(id, p_worker, '{}') from public.sync_jobs where locked_by = p_worker and state = 'running';
$$;

do $$
declare
  lookup jsonb;
  number text;
  carrier text;
begin
  if has_function_privilege('authenticated', 'private.accounts_under_way(text)', 'execute') then
    raise exception 'users can call the claims'' own function';
  end if;

  -- An account's three checks, then another reader's.
  perform pg_temp.queue('BUSYTEST0001', 9), pg_temp.queue('BUSYTEST0002', 8), pg_temp.queue('BUSYTEST0003', 7),
    pg_temp.queue('BUSYTEST0004', 6);
  perform pg_temp.expect(pg_temp.claimed('host:7:a:readers'), 'BUSYTEST0001', 'the first check');
  perform pg_temp.expect(pg_temp.claimed('host:7:b:readers'), 'BUSYTEST0004', 'the readers'' lane beside a busy account');
  -- The main worker starts the scheduled run instead of standing behind the account.
  perform pg_temp.expect(pg_temp.claimed('host:7:m', 'all'), 'none', 'the main worker beside a busy account');
  insert into public.sync_jobs (kind, dedupe_key, priority) values ('scheduled', 'scheduled', -10);
  perform pg_temp.expect(pg_temp.claimed('host:7:m', 'all'), 'run', 'the main worker with a run due');

  -- The account's next check starts as soon as the one under way ends, before the checks other readers queued after it.
  for number in select 'BUSYTEST000' || n from generate_series(2, 3) n loop
    perform pg_temp.finish('host:7:b:readers');
    perform pg_temp.queue('BUSYTEST0004', 1);
    perform pg_temp.finish('host:7:a:readers');
    perform pg_temp.expect(pg_temp.claimed('host:7:a:readers'), number, 'the account''s next check');
    perform pg_temp.expect(pg_temp.claimed('host:7:b:readers'), 'BUSYTEST0004', 'the other reader''s check after it');
  end loop;

  -- A worker that died: its lease holds nothing back once it ended, nor in another process at all.
  delete from public.sync_jobs;
  perform pg_temp.queue('BUSYTEST0001', 9), pg_temp.queue('BUSYTEST0002', 8), pg_temp.queue('BUSYTEST0003', 7);
  perform pg_temp.expect(pg_temp.claimed('host:7:a:readers'), 'BUSYTEST0001', 'a check whose worker dies');
  perform pg_temp.expect(pg_temp.claimed('host:7:b:readers'), 'none', 'its account while the worker lives');
  perform pg_temp.expect(pg_temp.claimed('host:8:a:readers'), 'BUSYTEST0002', 'its account in the next process');
  update public.sync_jobs set lease_until = clock_timestamp() - interval '1 second' where state = 'running';
  perform pg_temp.expect(pg_temp.claimed('host:7:b:readers'), 'BUSYTEST0001', 'the check whose lease ended');
  perform pg_temp.finish('host:7:b:readers');
  update public.sync_jobs set attempts = 3 where locked_by = 'host:8:a:readers';
  perform pg_temp.expect(pg_temp.claimed('host:8:b', 'all'), 'BUSYTEST0003', 'beside a job that failed for good');

  -- A claim whose answer never reached its worker doesn't keep that worker from the account's next check.
  delete from public.sync_jobs;
  perform pg_temp.queue('BUSYTEST0001', 9), pg_temp.queue('BUSYTEST0002', 8);
  perform pg_temp.expect(pg_temp.claimed('host:7:a:readers'), 'BUSYTEST0001', 'a claim whose answer is lost');
  perform pg_temp.expect(pg_temp.claimed('host:7:a:readers'), 'BUSYTEST0002', 'the same worker''s next claim');

  -- Lookups have no account: one under way leaves the others free, beside a busy account too.
  delete from public.sync_jobs;
  for number, carrier in select 'BUSYLOOKUP000' || n, (array['dhl', 'fedex', 'tnt'])[n] from generate_series(1, 3) n loop
    lookup := public.create_one_off_parcel(number, carrier, null, null, repeat('d', 64));
    perform pg_temp.queue(number, 5);
  end loop;
  perform pg_temp.queue('BUSYTEST0001', 9);
  perform pg_temp.expect(pg_temp.claimed('host:7:m', 'all'), 'BUSYTEST0001', 'an account''s check');
  if pg_temp.claimed('host:7:a:readers') not like 'BUSYLOOKUP%' or pg_temp.claimed('host:7:b:readers') not like 'BUSYLOOKUP%'
      or pg_temp.claimed('host:7:c', 'all') not like 'BUSYLOOKUP%' then
    raise exception 'a lookup waited for another';
  end if;
end;
$$;
rollback;
