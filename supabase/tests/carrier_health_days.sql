\set ON_ERROR_STOP on
begin;
truncate public.tracking_health_samples, public.tracking_health_incidents;
delete from metrics.carrier_health_days;

insert into auth.users (id, email, is_anonymous) values ('f3100000-0000-4000-8000-000000000001', 'health-days@example.com', false);

do $$
begin
  if has_function_privilege('anon', 'metrics.record_carrier_health(date)', 'EXECUTE')
      or has_function_privilege('authenticated', 'metrics.record_carrier_health(date)', 'EXECUTE')
      or not has_table_privilege('metrics_reader', 'metrics.carrier_health_days', 'SELECT')
      or has_table_privilege('metrics_reader', 'public.tracking_health_samples', 'SELECT') then
    raise exception 'Grafana reads the samples themselves, or not their days; or a reader can rewrite a day';
  end if;
end;
$$;

-- Yesterday (UTC) at the given hour; a negative hour is the day before.
create function pg_temp.at(p_hours numeric) returns timestamptz language sql stable as $$
  select ((now() at time zone 'UTC')::date - 1)::timestamp at time zone 'UTC' + make_interval(secs => p_hours * 3600);
$$;

-- One lookup of a carrier for a parcel at a time: an answer, or a failure in the given category on the given step.
create function pg_temp.lookup(p_carrier text, p_number text, p_at timestamptz, p_healthy boolean,
  p_category text default 'transport', p_reason text default null, p_step text default 'direct')
returns void language plpgsql as $$
declare parcel uuid; attempt uuid := gen_random_uuid();
begin
  select id into parcel from public.packages where tracking_number = p_number;
  if parcel is null then
    insert into public.packages (user_id, tracking_number, carrier, current_stage)
    values ('f3100000-0000-4000-8000-000000000001', p_number, p_carrier, 'in_transit') returning id into parcel;
  end if;
  insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, started_at)
  values (attempt, parcel, 'scheduled', p_carrier, p_at);
  insert into public.tracking_health_samples (attempt_id, kind, subject, healthy, details, observed_at)
  values (attempt, 'provider', p_carrier, p_healthy,
    case when p_healthy then jsonb_build_object('category', 'ok', 'step', p_step)
      else jsonb_build_object('category', p_category, 'reason', p_reason, 'step', p_step) end,
    p_at);
end;
$$;

-- A carrier's minutes challenged on a day, or null without a row.
create function pg_temp.challenged(p_carrier text, p_day date default (now() at time zone 'UTC')::date - 1) returns integer
language sql as $$
  select minutes_challenged from metrics.carrier_health_days where carrier = p_carrier and day = p_day;
$$;

-- The day's row of a carrier: samples/answered/failed/site_down/minutes_down.
create function pg_temp.day(p_carrier text, p_day date default (now() at time zone 'UTC')::date - 1) returns text
language sql as $$
  select coalesce((select concat_ws('/', samples, answered, failed, site_down, minutes_down)
    from metrics.carrier_health_days where carrier = p_carrier and day = p_day), 'none');
$$;

-- Down from 02:00 to its answer at 05:00: two parcels' lookups found no site.
select pg_temp.lookup('colis-prive', 'TESTHD00001', pg_temp.at(-4), true);
select pg_temp.lookup('colis-prive', 'TESTHD00001', pg_temp.at(2), false);
select pg_temp.lookup('colis-prive', 'TESTHD00002', pg_temp.at(3), false, 'transport', 'lookup_unavailable');
select pg_temp.lookup('colis-prive', 'TESTHD00002', pg_temp.at(5), true);
-- Down from 23:00 the day before until its answer at 01:00: an hour on each day.
select pg_temp.lookup('nacex', 'TESTHD00003', pg_temp.at(-1), false);
select pg_temp.lookup('nacex', 'TESTHD00004', pg_temp.at(-0.5), false);
select pg_temp.lookup('nacex', 'TESTHD00004', pg_temp.at(1), true);
-- Down the whole day without a lookup in it: it answered at midnight after it.
select pg_temp.lookup('seur', 'TESTHD00005', pg_temp.at(-4), false, 'maintenance');
select pg_temp.lookup('seur', 'TESTHD00006', pg_temp.at(-3), false, 'upstream');
update public.tracking_health_samples set details = details || '{"http_status": 503}'
  where subject = 'seur' and details->>'category' = 'upstream';
select pg_temp.lookup('seur', 'TESTHD00006', pg_temp.at(24), true);
-- Failures, not outages: a bot check on two parcels; a site down beside a refusal; one parcel's two failures within
-- the hour.
select pg_temp.lookup('brt', 'TESTHD00007', pg_temp.at(10), false, 'challenge');
select pg_temp.lookup('brt', 'TESTHD00008', pg_temp.at(11), false, 'challenge');
select pg_temp.lookup('usps', 'TESTHD00009', pg_temp.at(10), false, 'indeterminate', 'maintenance_page');
select pg_temp.lookup('usps', 'TESTHD00010', pg_temp.at(11), false, 'challenge', 'api_denied');
select pg_temp.lookup('dpd-fr', 'TESTHD00011', pg_temp.at(10), false);
select pg_temp.lookup('dpd-fr', 'TESTHD00011', pg_temp.at(10.5), false);
-- Nobody asked it again after two days ago's failures: the outage ends at its last one.
select pg_temp.lookup('poste-italiane', 'TESTHD00012', pg_temp.at(-24 + 10), false);
select pg_temp.lookup('poste-italiane', 'TESTHD00013', pg_temp.at(-24 + 11), false);
-- Still down, still asked: it runs on to now.
select pg_temp.lookup('gls-fr', 'TESTHD00014', now() - interval '3 hours', false);
select pg_temp.lookup('gls-fr', 'TESTHD00015', now() - interval '2 hours', false);
-- Refusing, not down: a challenge on the trawl, then the carrier's own rate limit in the browser for another parcel,
-- from 02:00 to its answer at 06:00.
select pg_temp.lookup('skypostal', 'TESTHD00016', pg_temp.at(-4), true);
select pg_temp.lookup('skypostal', 'TESTHD00016', pg_temp.at(2), false, 'challenge', null, 'trawl');
select pg_temp.lookup('skypostal', 'TESTHD00017', pg_temp.at(3), false, 'rate_limited', null, 'browser');
select pg_temp.lookup('skypostal', 'TESTHD00017', pg_temp.at(6), true, 'ok', null, 'trawl');
-- A universal provider is no carrier.
insert into public.tracking_health_samples (attempt_id, kind, subject, healthy, details, observed_at)
values (gen_random_uuid(), 'provider', '17TRACK', false, '{"category": "transport"}', pg_temp.at(12));

select metrics.record_carrier_health((now() at time zone 'UTC')::date - day) from generate_series(0, 2) as day;

do $$
declare
  today date := (now() at time zone 'UTC')::date;
  starts timestamptz := today::timestamp at time zone 'UTC';
  -- gls-fr's lookups of 3 and 2 hours ago that fell today, and its minutes down today.
  asked integer := (now() - interval '3 hours' >= starts)::integer + (now() - interval '2 hours' >= starts)::integer;
  running integer := round(extract(epoch from now() - greatest(now() - interval '3 hours', starts)) / 60);
begin
  if pg_temp.day('colis-prive') <> '3/1/2/2/180' then
    raise exception 'colis-prive was down from its first failure to its answer: %', pg_temp.day('colis-prive');
  end if;
  if pg_temp.day('nacex') <> '1/1/0/0/60' or pg_temp.day('nacex', today - 2) <> '2/0/2/2/60' then
    raise exception 'nacex''s outage counts on each of its days: % and %', pg_temp.day('nacex'), pg_temp.day('nacex', today - 2);
  end if;
  if pg_temp.day('seur') <> '0/0/0/0/1440' then
    raise exception 'seur was down the whole day without a lookup: %', pg_temp.day('seur');
  end if;
  if pg_temp.day('brt') <> '2/0/2/0/0' or pg_temp.day('usps') <> '2/0/2/1/0' or pg_temp.day('dpd-fr') <> '2/0/2/2/0' then
    raise exception 'Failures that are no outage: brt %, usps %, dpd-fr %', pg_temp.day('brt'), pg_temp.day('usps'), pg_temp.day('dpd-fr');
  end if;
  if pg_temp.day('skypostal') <> '3/1/2/0/0' or pg_temp.challenged('skypostal') <> 240 then
    raise exception 'skypostal refused from its first challenge to its answer, up: % and % minutes challenged',
      pg_temp.day('skypostal'), pg_temp.challenged('skypostal');
  end if;
  -- brt's two challenges were never answered: the run lasts while it is asked, or ends at the last one a day on.
  if pg_temp.challenged('brt') <> (case when pg_temp.at(11) >= now() - interval '1 day' then 840 else 60 end) then
    raise exception 'brt refused from 10:00 on: % minutes challenged', pg_temp.challenged('brt');
  end if;
  if pg_temp.challenged('usps') <> 0 or pg_temp.challenged('colis-prive') <> 0 or pg_temp.challenged('seur') <> 0 then
    raise exception 'One refusal, or a site down, is no run of refusals: usps %, colis-prive %, seur %',
      pg_temp.challenged('usps'), pg_temp.challenged('colis-prive'), pg_temp.challenged('seur');
  end if;
  if pg_temp.day('poste-italiane', today - 2) <> '2/0/2/2/60' or pg_temp.day('poste-italiane') <> 'none' then
    raise exception 'An outage nobody asked about since ends at its last failure: % then %',
      pg_temp.day('poste-italiane', today - 2), pg_temp.day('poste-italiane');
  end if;
  if pg_temp.day('gls-fr', today) <> concat_ws('/', asked, 0, asked, asked, running) then
    raise exception 'An outage still asked runs on to now: %', pg_temp.day('gls-fr', today);
  end if;
  if exists (select 1 from metrics.carrier_health_days where carrier <> lower(carrier)) then
    raise exception 'A universal provider was counted as a carrier';
  end if;
  if (select failed_share from metrics.carrier_health_days where carrier = 'colis-prive' and day = today - 1) <> 0.6667 then
    raise exception 'colis-prive failed two lookups in three';
  end if;
end;
$$;

-- A day the samples no longer hold whole is left as it was.
insert into metrics.carrier_health_days (day, carrier, samples, answered, failed, site_down, minutes_down)
values ((now() at time zone 'UTC')::date - 8, 'colis-prive', 10, 10, 0, 0, 0);
select metrics.record_carrier_health((now() at time zone 'UTC')::date - 8);
do $$
begin
  if pg_temp.day('colis-prive', (now() at time zone 'UTC')::date - 8) <> '10/10/0/0/0' then
    raise exception 'A day older than the samples was rewritten';
  end if;
end;
$$;

-- The usage rollup keeps yesterday's and today's.
delete from metrics.carrier_health_days where day >= (now() at time zone 'UTC')::date - 1;
delete from metrics.goals_daily where day >= (now() at time zone 'UTC')::date - 1;
select public.record_usage_metrics();
do $$
begin
  if pg_temp.day('colis-prive') <> '3/1/2/2/180' or pg_temp.day('gls-fr', (now() at time zone 'UTC')::date) = 'none' then
    raise exception 'record_usage_metrics did not keep the carriers'' days';
  end if;
end;
$$;

rollback;
