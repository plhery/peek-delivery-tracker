\set ON_ERROR_STOP on
begin;
delete from metrics.carrier_quality_days;
delete from private.carrier_quality_parcels;

insert into auth.users (id, email, is_anonymous) values ('f3200000-0000-4000-8000-000000000001', 'quality-days@example.com', false);

do $$
begin
  if has_function_privilege('anon', 'public.record_carrier_quality()', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.record_carrier_quality()', 'EXECUTE')
      or has_function_privilege('metrics_reader', 'metrics.record_carrier_quality(date)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.record_carrier_quality()', 'EXECUTE')
      or not has_table_privilege('metrics_reader', 'metrics.carrier_measures', 'SELECT')
      or not has_function_privilege('metrics_reader', 'metrics.carrier_worse(date)', 'EXECUTE')
      or has_schema_privilege('metrics_reader', 'private', 'USAGE') then
    raise exception 'Grafana reads the parcels behind the counts, or not the counts; or a reader can record a day';
  end if;
end;
$$;

-- Yesterday (UTC) at the given hour; a negative hour is the day before.
create function pg_temp.at(p_hours numeric) returns timestamptz language sql stable as $$
  select ((now() at time zone 'UTC')::date - 1)::timestamp at time zone 'UTC' + make_interval(secs => p_hours * 3600);
$$;
create function pg_temp.on_day(p_days integer) returns text language sql stable as $$
  select to_char((now() at time zone 'UTC')::date - 1 + p_days, 'YYYY-MM-DD');
$$;

-- A parcel by its number, added 20 days before unless said.
create function pg_temp.parcel(p_number text, p_carrier text, p_added timestamptz default pg_temp.at(-480)) returns uuid
language plpgsql as $$
declare parcel uuid;
begin
  select id into parcel from public.packages where tracking_number = p_number;
  if parcel is null then
    insert into public.packages (user_id, tracking_number, carrier, current_stage, created_at)
    values ('f3200000-0000-4000-8000-000000000001', p_number, p_carrier, 'in_transit', p_added) returning id into parcel;
  end if;
  return parcel;
end;
$$;

-- A check at the given hour: what each lookup ended in, the stage before it, the one its answer reads and the one it saves.
create function pg_temp.check_of(p_number text, p_carrier text, p_hour numeric, p_lookups jsonb, p_outcome text default 'updated',
  p_before text default 'in_transit', p_after text default 'in_transit', p_expected text default null, p_scans integer default 1,
  p_saved text default null)
returns void language sql as $$
  insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, source_carrier, outcome, started_at, completed_at,
    lookups, previous_stage, selected_stage, previous_expected_delivery, events_normalized)
  values (pg_temp.parcel(p_number, p_carrier), 'scheduled', p_carrier, p_carrier, p_outcome, pg_temp.at(p_hour), pg_temp.at(p_hour) + interval '10 seconds',
    p_lookups, p_before, p_after, p_expected, p_scans);
  update public.packages set current_stage = coalesce(p_saved, p_after) where tracking_number = p_number;
$$;

-- A scan stored at one hour and dated at another, as the source gives it.
create function pg_temp.scan(p_number text, p_carrier text, p_stored numeric, p_dated numeric, p_stage text default 'in_transit',
  p_words text default 'On its way', p_place text default 'Testville', p_raw jsonb default '{}', p_source text default null)
returns void language sql as $$
  insert into public.tracking_events (package_id, stage, description, location, occurred_at, created_at, provider_event_id, raw_data)
  values (pg_temp.parcel(p_number, p_carrier), p_stage, p_words, p_place, pg_temp.at(p_dated), pg_temp.at(p_stored),
    coalesce(p_source, p_carrier) || ':' || gen_random_uuid(),
    jsonb_build_object('stage_source', 'carrier_map', 'local_time', to_char(pg_temp.at(p_dated) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS')) || p_raw);
$$;

-- A carrier's measure yesterday, as touched/counted.
create function pg_temp.measure(p_carrier text, p_measure text) returns text language sql as $$
  select coalesce((select touched || '/' || counted from metrics.carrier_measures
    where carrier = p_carrier and measure = p_measure and day = (now() at time zone 'UTC')::date - 1), 'none');
$$;
create function pg_temp.expect(p_carrier text, p_measure text, p_expected text, p_why text) returns void language plpgsql as $$
begin
  if pg_temp.measure(p_carrier, p_measure) <> p_expected then
    raise exception '% %: % instead of %. %', p_carrier, p_measure, pg_temp.measure(p_carrier, p_measure), p_expected, p_why;
  end if;
end;
$$;

-- nacex: refused all day; refused while a provider answered; answered at the second check; not seen moving yet; refused,
-- then left out of a check a provider answered.
select pg_temp.check_of('TESTQD0001', 'nacex', 1, '{"nacex": "error"}', 'error');
select pg_temp.check_of('TESTQD0002', 'nacex', 1, '{"nacex": "error", "ParcelsApp": "success"}');
select pg_temp.check_of('TESTQD0003', 'nacex', 1, '{"nacex": "error"}', 'error');
select pg_temp.check_of('TESTQD0003', 'nacex', 5, '{"nacex": "success"}');
select pg_temp.check_of('TESTQD0004', 'nacex', 1, '{"nacex": "error"}', 'error', 'registered');
select pg_temp.check_of('TESTQD0005', 'nacex', 1, '{"nacex": "error"}', 'error');
select pg_temp.check_of('TESTQD0005', 'nacex', 3, '{"nacex": "paced", "ParcelsApp": "success"}');
-- seur: gave scans and no longer knows the parcel; never knew it; gave scans and answers without one.
select pg_temp.scan('TESTQD0011', 'seur', -30, -31);
select pg_temp.check_of('TESTQD0011', 'seur', 1, '{"seur": "not_found"}', 'waiting');
select pg_temp.check_of('TESTQD0012', 'seur', 1, '{"seur": "not_found"}', 'waiting');
select pg_temp.scan('TESTQD0013', 'seur', -30, -31);
select pg_temp.check_of('TESTQD0013', 'seur', 1, '{"seur": "success"}', 'unchanged', p_scans => 0);
-- ups, added three days before: no scan; Peek's own step alone; a scan. One added later isn't counted yet.
select pg_temp.parcel('TESTQD0021', 'ups', pg_temp.at(-70));
select pg_temp.parcel('TESTQD0022', 'ups', pg_temp.at(-70));
select pg_temp.scan('TESTQD0022', 'ups', -60, -60, p_source => 'app');
select pg_temp.parcel('TESTQD0023', 'ups', pg_temp.at(-70));
select pg_temp.scan('TESTQD0023', 'ups', -60, -60);
select pg_temp.parcel('TESTQD0024', 'ups', pg_temp.at(-40));
-- jrt, scans stored at 10:00 after an answer at 09:30: dated 03:00; dated 08:00; without a clock; with its whole history.
select pg_temp.scan(number, 'jrt', -30, -31) from unnest(array['TESTQD0031', 'TESTQD0032', 'TESTQD0033']) as number;
select pg_temp.check_of(number, 'jrt', 9.5, '{"jrt": "success"}', 'unchanged')
from unnest(array['TESTQD0031', 'TESTQD0032', 'TESTQD0033', 'TESTQD0034']) as number;
select pg_temp.scan('TESTQD0031', 'jrt', 10, 3);
select pg_temp.scan('TESTQD0032', 'jrt', 10, 8);
select pg_temp.scan('TESTQD0033', 'jrt', 10, 0);
select pg_temp.scan('TESTQD0034', 'jrt', 10, 3);
-- Providers, whose rows all start with "unknown" and name them, asked at 09:30: 17TRACK's scans dated 03:00 and 08:00; the first ones Ship24 gives.
select pg_temp.scan(number, 'gls-ch', -30, -31, p_raw => '{"universal_provider": "17TRACK"}', p_source => 'unknown')
from unnest(array['TESTQD0035', 'TESTQD0036', 'TESTQD0037']) as number;
select pg_temp.check_of(number, 'gls-ch', 9.5, '{"gls-ch": "error", "17TRACK": "success", "Ship24": "success"}', 'unchanged')
from unnest(array['TESTQD0035', 'TESTQD0036', 'TESTQD0037']) as number;
select pg_temp.scan('TESTQD0035', 'gls-ch', 10, 3, p_raw => '{"universal_provider": "17TRACK"}', p_source => 'unknown');
select pg_temp.scan('TESTQD0036', 'gls-ch', 10, 8, p_raw => '{"universal_provider": "17TRACK"}', p_source => 'unknown');
select pg_temp.scan('TESTQD0037', 'gls-ch', 10, 3, p_raw => '{"universal_provider": "Ship24"}', p_source => 'unknown');
-- tipsa: a scan stored by a check that began three minutes before.
select pg_temp.scan('TESTQD0038', 'tipsa', -30, -31);
select pg_temp.check_of('TESTQD0038', 'tipsa', 9.95, '{"tipsa": "success"}');
update public.tracking_sync_attempts set completed_at = pg_temp.at(10) + interval '1 second' where package_id = pg_temp.parcel('TESTQD0038', 'tipsa');
select pg_temp.scan('TESTQD0038', 'tipsa', 10, 3);
-- usps: a scan dated two hours after it was stored; one five minutes after; one its carrier re-dated two hours later since.
select pg_temp.scan('TESTQD0041', 'usps', 10, 12);
select pg_temp.scan('TESTQD0042', 'usps', 10, 10 + 5 / 60.0);
select pg_temp.scan('TESTQD0043', 'usps', 10, 12, p_raw => jsonb_build_object('retimed_from', pg_temp.at(9)));
-- dhl: words without a stage; a notice its map leaves without one, and a scan its adapter keeps in an earlier stage; the same step stored twice, then once without its place; a move without a place; one with.
select pg_temp.scan('TESTQD0051', 'dhl', 10, 9, p_raw => '{"stage_source": "none"}');
select pg_temp.scan('TESTQD0055', 'dhl', 10, 9, p_raw => '{"stage_source": "none", "kept_stage": true}');
select pg_temp.scan('TESTQD0055', 'dhl', 10, 8, 'failed_attempt', p_raw => '{"stage_source": "none", "stage": "failed_attempt"}');
select pg_temp.scan('TESTQD0052', 'dhl', 10, 9);
select pg_temp.scan('TESTQD0052', 'dhl', 11, 9, p_words => ' On its  WAY', p_place => null);
select pg_temp.scan('TESTQD0053', 'dhl', 10, 9, p_place => null);
select pg_temp.scan('TESTQD0054', 'dhl', 10, 9);
select pg_temp.scan('TESTQD0054', 'dhl', 11, 9, p_words => 'Sorted');
-- A provider's scan of a dhl parcel is the provider's; a parcel without a carrier is nobody's.
select pg_temp.scan('TESTQD0054', 'dhl', 12, 11, p_raw => '{"universal_provider": "ParcelsApp"}', p_source => 'ParcelsApp');
select pg_temp.scan('TESTQD0056', 'unknown', 12, 11);
-- dpd-de: saved as registered under a newer scan; two scans of the same minute; delivered; marked as delivered; a label
-- after the scan that moved it, read by the check but not saved, then saved; accepted, then a label.
select pg_temp.scan(number, 'dpd-de', 9, 8) from unnest(array['TESTQD0061', 'TESTQD0062', 'TESTQD0063', 'TESTQD0064']) as number;
select pg_temp.scan('TESTQD0062', 'dpd-de', 9, 8, 'customs', 'In customs');
select pg_temp.check_of('TESTQD0061', 'dpd-de', 10, '{"dpd-de": "success"}', p_after => 'registered');
select pg_temp.check_of('TESTQD0062', 'dpd-de', 10, '{"dpd-de": "success"}', p_after => 'customs');
select pg_temp.check_of('TESTQD0063', 'dpd-de', 10, '{"dpd-de": "success"}', p_after => 'delivered');
select pg_temp.check_of('TESTQD0064', 'dpd-de', 10, '{"dpd-de": "success"}', p_after => 'registered');
update public.packages set marked_delivered_at = now() where tracking_number = 'TESTQD0064';
select pg_temp.scan(number, 'dpd-de', 9, 7) from unnest(array['TESTQD0065', 'TESTQD0066']) as number;
select pg_temp.scan('TESTQD0067', 'dpd-de', 9, 7, 'accepted', 'Handed in');
select pg_temp.scan(number, 'dpd-de', 9, 8, 'registered', 'Label printed') from unnest(array['TESTQD0065', 'TESTQD0066', 'TESTQD0067']) as number;
select pg_temp.check_of('TESTQD0065', 'dpd-de', 10, '{"dpd-de": "success"}', p_after => 'registered', p_saved => 'in_transit');
select pg_temp.check_of('TESTQD0066', 'dpd-de', 10, '{"dpd-de": "success"}', p_after => 'registered');
select pg_temp.check_of('TESTQD0067', 'dpd-de', 10, '{"dpd-de": "success"}', p_after => 'accepted');
-- On its way when its day ended, as the next check found it, and out for delivery since.
select pg_temp.scan('TESTQD0068', 'dpd-de', 9, 8);
select pg_temp.check_of('TESTQD0068', 'dpd-de', 10, '{"dpd-de": "success"}');
select pg_temp.check_of('TESTQD0068', 'dpd-de', 24, '{"dpd-de": "success"}', p_after => 'out_for_delivery');
-- fedex, delivered: two days before the promised one; the day after it; on the day; without one; a week ago, asked again only now.
select pg_temp.scan(number, 'fedex', 10, 9, 'delivered', 'Delivered') from unnest(array['TESTQD0071', 'TESTQD0072', 'TESTQD0073', 'TESTQD0075']) as number;
select pg_temp.scan('TESTQD0074', 'fedex', 10, -160, 'delivered', 'Delivered');
select pg_temp.check_of('TESTQD0071', 'fedex', 10, '{"fedex": "success"}', p_after => 'delivered', p_expected => pg_temp.on_day(2));
select pg_temp.check_of('TESTQD0075', 'fedex', 10, '{"fedex": "success"}', p_after => 'delivered', p_expected => pg_temp.on_day(-1));
select pg_temp.check_of('TESTQD0072', 'fedex', 10, '{"fedex": "success"}', p_after => 'delivered', p_expected => pg_temp.on_day(0));
select pg_temp.check_of('TESTQD0073', 'fedex', 10, '{"fedex": "success"}', p_after => 'delivered');
select pg_temp.check_of('TESTQD0074', 'fedex', 10, '{"fedex": "success"}', p_after => 'delivered', p_expected => pg_temp.on_day(-9));

-- Three days before, a source whose name no row takes: that day fails alone.
select pg_temp.scan('TESTQD0081', 'gls-de', -62, -63, p_source => repeat('x', 101));
do $$
declare missed text := public.record_carrier_quality();
begin
  if missed is distinct from format('%s (23514)', (now() at time zone 'UTC')::date - 4) then
    raise exception 'The day that could not be counted is told as %', missed;
  end if;
end;
$$;

select pg_temp.expect('nacex', 'failed', '3/4', 'Refused all day, a provider''s answer or not; an answer later in the day is one; a parcel not seen moving is not counted');
select pg_temp.expect('nacex', 'unanswered', '1/4', 'A provider that answered, in that check or a later one, leaves nobody waiting');
select pg_temp.expect('seur', 'lost', '2/3', 'Lost with a not found or without a scan, but only what it had given');
select pg_temp.expect('seur', 'failed', '0/3', 'A not found is no failure');
select pg_temp.expect('seur', 'unanswered', '2/3', 'A not found from everyone answers nobody');
select pg_temp.expect('ups', 'no_first_scan', '2/3', 'Peek''s own step is no scan, and a parcel has three days');
select pg_temp.expect('jrt', 'late', '1/2', 'Late is over 6 hours before an answer without it; a day without a clock and a first history tell nothing');
select pg_temp.expect('17TRACK', 'late', '1/2', 'A provider''s answer is found by its name');
select pg_temp.expect('Ship24', 'late', 'none', 'Another provider''s scans are no history of this one');
select pg_temp.expect('tipsa', 'late', 'none', 'The check that brings a scan is no answer without it, however long it took');
select pg_temp.expect('usps', 'ahead', '1/3', 'Ten minutes are allowed, and a scan re-dated since was not ahead when it was stored');
select pg_temp.expect('dhl', 'no_stage', '1/5', 'Words without a stage, a notice and a stage kept by the adapter aside');
select pg_temp.expect('dhl', 'twice', '1/5', 'The same words at the same minute, a missing place aside');
select pg_temp.expect('dhl', 'no_place', '1/3', 'A place on one of the day''s scans is enough, and a scan without a stage is no move');
select pg_temp.expect('ParcelsApp', 'ahead', '0/1', 'A provider''s scans are its own');
select pg_temp.expect('dpd-de', 'not_newest', '2/8', 'Not one of two scans of a minute, nor a delivery, nor a parcel its owner marked, nor the status before a label, nor the one of a later day');
select pg_temp.expect('fedex', 'day_missed', '1/3', 'Without a promise nothing is missed, an old delivery is no news, and an early one is not late');
select pg_temp.expect('jrt', 'no_day', '4/4', 'On its way without an expected day');
select pg_temp.expect('fedex', 'no_day', '1/5', 'With one');
select pg_temp.expect('unknown', 'ahead', 'none', 'No carrier is no carrier''s');

do $$
declare
  today constant date := (now() at time zone 'UTC')::date;
begin
  if (select parcels from private.carrier_quality_parcels where day = today - 1 and carrier = 'usps' and measure = 'ahead')
      is distinct from array[left(pg_temp.parcel('TESTQD0041', 'usps')::text, 8)] then
    raise exception 'The parcel behind usps''s count is not named';
  end if;
  if (select day_early from metrics.carrier_quality_days where day = today - 1 and carrier = 'fedex') is distinct from 1 then
    raise exception 'The early delivery is not kept beside';
  end if;
  if exists (select 1 from metrics.carrier_quality_days where day >= today) then
    raise exception 'A day was counted before its end';
  end if;
end;
$$;

-- A stored day is final, whatever happens to its rows later.
delete from public.tracking_events where package_id = pg_temp.parcel('TESTQD0041', 'usps');
select public.record_carrier_quality();
select metrics.record_carrier_quality((now() at time zone 'UTC')::date);
select pg_temp.expect('usps', 'ahead', '1/3', 'A stored day was counted again');

-- The rule, on a made-up autumn: `p_past` of ten parcels touched a day for four weeks, then `p_now` of ten for two days.
delete from metrics.carrier_quality_days;
create function pg_temp.month(p_carrier text, p_measure text, p_past integer, p_now integer, p_last date default '2025-10-30', p_counted integer default 10)
returns void language plpgsql as $$
declare counted text := case p_measure when 'failed' then 'known' when 'late' then 'followed' when 'not_newest' then 'saved' when 'no_place' then 'moved'
  when 'no_first_scan' then 'added' end;
begin
  insert into metrics.carrier_quality_days (day, carrier, known, failed, unanswered, lost, added, no_first_scan, followed, late,
    scanned, ahead, no_stage, twice, moved, no_place, saved, not_newest, promised, day_missed, day_early, on_way, no_day)
  select day, p_carrier, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
  from generate_series(p_last - 30, p_last, interval '1 day') as day;
  execute format('update metrics.carrier_quality_days set %I = $1, %I = case when day > $2 - 2 then $3 else $4 end where carrier = $5', counted, p_measure)
  using p_counted, p_last, p_now, p_past, p_carrier;
end;
$$;
create function pg_temp.worse(p_day date) returns text language sql as $$
  select coalesce(string_agg(concat_ws(' ', carrier, measure, touched || '/' || counted, past_touched || '/' || past_counted, lane), ', '
    order by carrier), 'none') from metrics.carrier_worse(p_day);
$$;

create function pg_temp.expect_worse(p_day date, p_expected text, p_why text) returns void language plpgsql as $$
begin
  if pg_temp.worse(p_day) <> p_expected then
    raise exception 'Worse on %: % instead of %. %', p_day, pg_temp.worse(p_day), p_expected, p_why;
  end if;
end;
$$;

select pg_temp.month('worse', 'failed', 0, 5);
select pg_temp.month('wrong-status', 'not_newest', 0, 5);
select pg_temp.month('always-bad', 'failed', 8, 10);
select pg_temp.month('a-little-worse', 'failed', 2, 3);
select pg_temp.month('small', 'failed', 0, 5, p_counted => 5);
delete from metrics.carrier_quality_days where carrier = 'small' and day < '2025-10-26';
select pg_temp.month('placeless', 'no_place', 0, 9);
select pg_temp.month('down', 'failed', 0, 9);
insert into metrics.known_down (source, until, why, confirmed_on) values ('down', '2025-11-05', 'Its site is closed', '2025-10-29');
select pg_temp.expect_worse('2025-10-29', 'worse failed 5/20 0/280 adapters, wrong-status not_newest 5/20 0/280 delivery-tracker',
  'Against its own past alone, with 20 parcels in it, and without the places and the carriers known to be down');
select pg_temp.expect_worse('2025-10-30', 'none', 'A carrier that got worse is told once');
insert into metrics.carrier_quality_days
select (jsonb_populate_record(kept, jsonb_build_object('day', '2025-11-06'))).* from metrics.carrier_quality_days as kept
where kept.carrier = 'worse' and kept.day = '2025-10-30';
select pg_temp.expect_worse('2025-11-06', 'none', 'Nor again within the week');

-- When every carrier's scans come late, that is no carrier's own; one alone is told.
delete from metrics.carrier_quality_days;
select pg_temp.month('late-' || n, 'late', 1, 5, '2025-10-30') from generate_series(1, 9) as n;
select pg_temp.month('late-alone', 'late', 1, 9, '2025-10-30');
select pg_temp.expect_worse('2025-10-29', 'none', 'All late together');
update metrics.carrier_quality_days set late = 1 where carrier like 'late-_';
select pg_temp.expect_worse('2025-10-29', 'late-alone late 10/20 28/280 adapters', 'One late alone');

-- Around Christmas a failure is still told, and lateness is not; after it, those days are no part of the past.
delete from metrics.carrier_quality_days;
select pg_temp.month('fails', 'failed', 0, 9, '2025-12-28');
select pg_temp.month('christmas', 'late', 0, 9, '2025-12-28');
select pg_temp.expect_worse('2025-12-27', 'fails failed 9/20 0/280 adapters', 'Late at Christmas');
delete from metrics.carrier_quality_days;
select pg_temp.month('january', 'late', 0, 9, '2026-01-05');
update metrics.carrier_quality_days set late = 9 where day between '2025-12-24' and '2026-01-03';
select pg_temp.expect_worse('2026-01-04', 'january late 9/10 0/180 adapters', 'Christmas counted in the past');
delete from metrics.carrier_quality_days;
select pg_temp.month('unscanned', 'no_first_scan', 0, 9, '2026-01-06');
select pg_temp.expect_worse('2026-01-06', 'none', 'A parcel added at Christmas');

rollback;
