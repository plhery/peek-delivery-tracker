\set ON_ERROR_STOP on
begin;
truncate public.tracking_health_samples, public.tracking_health_incidents;

insert into auth.users (id, email, is_anonymous) values ('f4000000-0000-4000-8000-000000000001', 'refusal@example.com', false);

do $$
begin
  if has_function_privilege('anon', 'public.carrier_refusals()', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.carrier_refusals()', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.carrier_refusals()', 'EXECUTE') then
    raise exception 'Listing the carriers that refuse must be reserved to the server';
  end if;
end;
$$;

-- One lookup of a carrier for a parcel, hours ago: an answer, or a failure in the given category on the given step, with the site's status.
create function pg_temp.lookup(p_carrier text, p_number text, p_hours numeric, p_healthy boolean,
  p_category text default 'challenge', p_reason text default null, p_step text default 'direct', p_status int default null)
returns void language plpgsql as $$
declare parcel uuid; attempt uuid := gen_random_uuid(); filed text := case when p_carrier = lower(p_carrier) then p_carrier else 'unknown' end;
begin
  select id into parcel from public.packages where tracking_number = p_number;
  if parcel is null then
    insert into public.packages (user_id, tracking_number, carrier, current_stage)
    values ('f4000000-0000-4000-8000-000000000001', p_number, filed, 'in_transit') returning id into parcel;
  end if;
  insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, started_at)
  values (attempt, parcel, 'scheduled', filed, now() - make_interval(secs => p_hours * 3600));
  insert into public.tracking_health_samples (attempt_id, kind, subject, healthy, details, observed_at)
  values (attempt, 'provider', p_carrier, p_healthy,
    case when p_healthy then jsonb_build_object('category', 'ok', 'step', p_step)
      else jsonb_strip_nulls(jsonb_build_object('category', p_category, 'reason', p_reason, 'step', p_step, 'http_status', p_status)) end,
    now() - make_interval(secs => p_hours * 3600));
end;
$$;

create function pg_temp.refusing() returns text language sql as $$
  select coalesce(string_agg(carrier, ',' order by carrier), '') from public.carrier_refusals();
$$;

-- Refusing: two parcels' checks, the first over three hours ago, since the carrier last answered.
select pg_temp.lookup('speedy', 'TESTSP00001', 9, true);
select pg_temp.lookup('speedy', 'TESTSP00001', 4, false);
select pg_temp.lookup('speedy', 'TESTSP00002', 1, false, 'rate_limited');
-- Checks Peek held back itself say nothing of it.
select pg_temp.lookup('speedy', 'TESTSP00002', 0.8, false, 'budget');
select pg_temp.lookup('speedy', 'TESTSP00002', 0.7, false, 'rate_limit_wait');
select pg_temp.lookup('speedy', 'TESTSP00002', 0.6, false, 'transport', 'no_session_ready');
-- One parcel's three checks, refused in as many ways: by its status, and by a browser that met the site's own check.
select pg_temp.lookup('loggi', 'TESTLO00001', 5, false, 'upstream', null, 'direct', 403);
select pg_temp.lookup('loggi', 'TESTLO00001', 3, false, 'upstream', null, 'trawl', 503);
select pg_temp.lookup('loggi', 'TESTLO00001', 1, false);
-- Not yet: two hours, or one parcel's two checks.
select pg_temp.lookup('swiftx', 'TESTSW00001', 2, false);
select pg_temp.lookup('swiftx', 'TESTSW00002', 1, false);
select pg_temp.lookup('swiftx', 'TESTSW00003', 0.5, false);
select pg_temp.lookup('valmo', 'TESTVA00001', 9, false);
select pg_temp.lookup('valmo', 'TESTVA00001', 5, false);
-- More than refusals: a site not found, or a page Peek could not read.
select pg_temp.lookup('nacex', 'TESTNX00001', 5, false);
select pg_temp.lookup('nacex', 'TESTNX00002', 4, false);
select pg_temp.lookup('nacex', 'TESTNX00003', 3, false, 'transport');
select pg_temp.lookup('brt', 'TESTBR00001', 5, false);
select pg_temp.lookup('brt', 'TESTBR00002', 4, false, 'upstream', null, 'direct', 503);
-- The carrier answered since, a not-found included.
select pg_temp.lookup('seur', 'TESTSE00001', 6, false);
select pg_temp.lookup('seur', 'TESTSE00002', 5, false);
select pg_temp.lookup('seur', 'TESTSE00003', 4, true);
update public.tracking_health_samples set details = jsonb_build_object('category', 'not_found', 'step', 'direct')
  where subject = 'seur' and healthy;
-- A service that answers for several carriers is none.
select pg_temp.lookup('17TRACK', 'TEST1700001', 5, false);
select pg_temp.lookup('17TRACK', 'TEST1700002', 4, false);

do $$
declare since timestamptz;
begin
  if pg_temp.refusing() <> 'loggi,speedy' then
    raise exception 'Carriers refusing: expected loggi,speedy, got %', pg_temp.refusing();
  end if;
  select r.since into since from public.carrier_refusals() r where r.carrier = 'speedy';
  if since not between now() - interval '4 hours 1 minute' and now() - interval '3 hours 59 minutes' then
    raise exception 'A refusal dates from the first after the last answer, not %', since;
  end if;
end;
$$;

-- The first answer ends it.
select pg_temp.lookup('speedy', 'TESTSP00002', 0.1, true);
do $$
begin
  if pg_temp.refusing() <> 'loggi' then raise exception 'An answer ends the refusals, got %', pg_temp.refusing(); end if;
end;
$$;

rollback;
