\set ON_ERROR_STOP on
begin;

-- Grafana reads the counts and nothing else, and only the server rewrites them.
do $$
begin
  if not has_table_privilege('metrics_reader', 'metrics.daily', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.active_accounts', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.live', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.open_parcels', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.carriers', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.health', 'SELECT') then
    raise exception 'Grafana cannot read the usage counts';
  end if;
  if has_table_privilege('metrics_reader', 'metrics.daily', 'INSERT')
      or has_table_privilege('metrics_reader', 'metrics.active_accounts', 'UPDATE')
      or has_table_privilege('metrics_reader', 'public.packages', 'SELECT')
      or has_table_privilege('metrics_reader', 'public.account_activity', 'SELECT')
      or has_table_privilege('metrics_reader', 'auth.users', 'SELECT')
      or has_table_privilege('metrics_reader', 'public.tracking_sync_attempts', 'SELECT')
      or has_function_privilege('metrics_reader', 'metrics.record_additions(date, date)', 'EXECUTE')
      or has_function_privilege('metrics_reader', 'public.record_usage_metrics()', 'EXECUTE') then
    raise exception 'Grafana can do more than read the usage counts';
  end if;
  if has_schema_privilege('anon', 'metrics', 'USAGE')
      or has_schema_privilege('authenticated', 'metrics', 'USAGE')
      or has_function_privilege('anon', 'public.record_usage_metrics()', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.record_usage_metrics()', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.record_usage_metrics()', 'EXECUTE') then
    raise exception 'The usage counts are reachable outside the server';
  end if;
end;
$$;

insert into auth.users (id, email) values ('f3000000-0000-4000-8000-000000000001', 'opener@example.com');

do $$
declare
  owner constant uuid := 'f3000000-0000-4000-8000-000000000001';
  parcel uuid;
begin
  insert into public.packages (user_id, tracking_number, carrier, label) values (owner, 'QUEUEFIXTURE', 'unknown', '') returning id into parcel;
  insert into public.sync_jobs (user_id, package_id, kind, priority, requested_at)
    select owner, parcel, 'package', -30, now() - interval '1 hour' from generate_series(1, 1000);
  insert into public.sync_jobs (user_id, package_id, kind, priority, requested_at)
    select owner, parcel, 'package', 10, now() - interval '1 minute' from generate_series(1, 10);
  if not exists (select from public.sync_queue_counts() where kind = 'account' and queued = 10 and oldest = now() - interval '1 minute') then
    raise exception 'Account backlog missing from queue counts';
  end if;
end;
$$;

create function pg_temp.active(p_period text)
returns integer
language sql
as $$
  select coalesce((select accounts from metrics.active_accounts
    where period = p_period and starts = date_trunc(p_period, now() at time zone 'UTC')::date), 0);
$$;

-- An account counts once in each day, week and month it opens its deliveries in.
do $$
declare
  opener constant uuid := 'f3000000-0000-4000-8000-000000000001';
  day_before constant integer := pg_temp.active('day');
  week_before constant integer := pg_temp.active('week');
  month_before constant integer := pg_temp.active('month');
begin
  perform set_config('request.jwt.claim.sub', opener::text, true);
  perform public.record_account_opened();
  if pg_temp.active('day') <> day_before + 1 or pg_temp.active('week') <> week_before + 1
      or pg_temp.active('month') <> month_before + 1 then
    raise exception 'A first opening was not counted';
  end if;
  perform public.record_account_opened();
  if pg_temp.active('day') <> day_before + 1 then
    raise exception 'An opening within five minutes was counted again';
  end if;

  -- Late enough in the day that six minutes ago is today.
  if (now() at time zone 'UTC')::time >= time '00:10' then
    update public.account_activity set last_opened_at = now() - interval '6 minutes' where user_id = opener;
    perform public.record_account_opened();
    if (select last_opened_at from public.account_activity where user_id = opener) <> now()
        or pg_temp.active('day') <> day_before + 1 or pg_temp.active('month') <> month_before + 1 then
      raise exception 'A second opening the same day was counted again';
    end if;
  end if;

  update public.account_activity set last_opened_at = now() - interval '40 days' where user_id = opener;
  perform public.record_account_opened();
  if pg_temp.active('day') <> day_before + 2 or pg_temp.active('week') <> week_before + 2
      or pg_temp.active('month') <> month_before + 2 then
    raise exception 'An account back after 40 days was not counted again';
  end if;

  perform set_config('request.jwt.claim.sub', '', true);
  perform public.record_account_opened();
  if pg_temp.active('day') <> day_before + 2 then
    raise exception 'An opening without an account was counted';
  end if;
end;
$$;

-- Each pass rewrites today's counts, and yesterday's additions.
do $$
declare
  today constant date := (now() at time zone 'UTC')::date;
  counted constant uuid := 'f3000000-0000-4000-8000-000000000002';
  before metrics.daily;
  after metrics.daily;
  yesterday_before integer;
begin
  perform public.record_usage_metrics();
  select * into strict before from metrics.daily where day = today;
  yesterday_before := (select parcels_added_lookup from metrics.daily where day = today - 1);

  insert into auth.users (id, email) values (counted, 'counted@example.com');
  insert into public.packages (user_id, tracking_number, carrier, current_stage, archived_at) values
    (counted, 'USAGE0001', 'unknown', 'in_transit', null),
    (counted, 'USAGE0002', 'unknown', 'delivered', null),
    (counted, 'USAGE0003', 'unknown', 'in_transit', now());
  insert into public.packages (user_id, one_off, tracking_number, carrier, created_at)
  values (null, true, 'USAGE0004', 'unknown', today::timestamp at time zone 'UTC' - interval '1 minute');
  perform public.record_usage_metrics();
  select * into strict after from metrics.daily where day = today;

  if after.accounts <> before.accounts + 1 or after.accounts_created <> before.accounts_created + 1 then
    raise exception 'The new account was not counted: % then %', before, after;
  end if;
  if after.parcels_added_account <> before.parcels_added_account + 3
      or after.parcels_open_account <> before.parcels_open_account + 1 then
    raise exception 'Only the parcel in transit is being tracked: % then %', before, after;
  end if;
  if after.parcels_added_lookup <> before.parcels_added_lookup
      or after.parcels_open_lookup <> before.parcels_open_lookup + 1
      or (select parcels_added_lookup from metrics.daily where day = today - 1) <> coalesce(yesterday_before, 0) + 1 then
    raise exception 'A lookup in the last minute of yesterday was not counted for yesterday';
  end if;
end;
$$;

-- The alert rules' view counts the last three hours' checks, failures and the carriers they
-- failed for, the time since a check finished, slow scheduled syncs, open incidents, those of
-- them that failed in the last three hours, and their carriers once each, rescued ones aside.
do $$
declare
  parcel constant uuid := 'f3000000-0000-4000-8000-000000000003';
  rescued_check constant uuid := 'f3000000-0000-4000-8000-000000000004';
  before metrics.health;
  after metrics.health;
begin
  select * into strict before from metrics.health;
  insert into public.packages (id, user_id, one_off, tracking_number, carrier)
  values (parcel, null, true, 'HEALTH0001', 'unknown');
  insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, outcome, started_at, completed_at)
  values
    (parcel, 'scheduled', 'health-a', 'error', now() - interval '61 minutes', now() - interval '60 minutes'),
    (parcel, 'scheduled', 'health-b', 'error', now() - interval '61 minutes', now() - interval '60 minutes'),
    (parcel, 'scheduled', 'health-b', 'updated', now() - interval '61 minutes', now() - interval '60 minutes'),
    (parcel, 'package', 'health-b', 'superseded', now() - interval '61 minutes', now() - interval '60 minutes'),
    -- A check that asked nobody is no check of its carrier's.
    (parcel, 'scheduled', 'health-d', 'skipped', now() - interval '61 minutes', now() - interval '60 minutes'),
    (parcel, 'package', 'health-c', 'running', now() - interval '1 minute', null),
    -- Nor did these finish a check: its server died, a deploy cut it, another took its place, it asked nobody.
    (parcel, 'scheduled', 'health-e', 'abandoned', now() - interval '9 minutes', now() - interval '1 minute'),
    (parcel, 'scheduled', 'health-e', 'interrupted', now() - interval '9 minutes', now() - interval '1 minute'),
    (parcel, 'package', 'health-e', 'superseded', now() - interval '9 minutes', now() - interval '1 minute'),
    (parcel, 'scheduled', 'health-e', 'skipped', now() - interval '9 minutes', now() - interval '1 minute'),
    (parcel, 'scheduled', 'health-c', 'error', now() - interval '4 hours', now() - interval '4 hours');
  insert into public.sync_jobs (kind, state, started_at, completed_at) values
    ('scheduled', 'succeeded', now() - interval '20 minutes', now() - interval '20 minutes' + interval '400 seconds'),
    ('scheduled', 'failed', now() - interval '3 hours', now() - interval '150 minutes'),
    ('scheduled', 'running', now() - interval '30 minutes', null);
  insert into public.tracking_health_incidents (kind, subject, active)
  values ('provider', 'health-open', true), ('provider', 'health-closed', false),
    ('provider', 'health-failed-earlier', true), ('provider', 'health-healthy-since', true),
    -- The same carrier's direct step, a direct step whose check a fallback answered, and one whose
    -- check went unanswered: the carrier's lookup tells the outage, not its direct step.
    ('direct', 'health-open', true), ('direct', 'health-rescued', true), ('direct', 'health-direct-only', true);
  insert into public.tracking_health_samples (attempt_id, kind, subject, healthy, observed_at) values
    (gen_random_uuid(), 'provider', 'health-open', false, now() - interval '2 hours'),
    (gen_random_uuid(), 'provider', 'health-closed', false, now() - interval '2 hours'),
    (gen_random_uuid(), 'provider', 'health-failed-earlier', false, now() - interval '4 hours'),
    (gen_random_uuid(), 'provider', 'health-failed-earlier', true, now() - interval '1 hour'),
    (gen_random_uuid(), 'provider', 'health-healthy-since', true, now() - interval '1 hour'),
    (gen_random_uuid(), 'direct', 'health-open', false, now() - interval '2 hours'),
    (rescued_check, 'direct', 'health-rescued', false, now() - interval '1 hour'),
    (rescued_check, 'refresh', 'health-rescued', true, now() - interval '1 hour'),
    (gen_random_uuid(), 'direct', 'health-direct-only', false, now() - interval '1 hour');
  select * into strict after from metrics.health;

  if after.checks_3h <> before.checks_3h + 5 or after.failed_checks_3h <> before.failed_checks_3h + 2
      or after.failed_carriers_3h <> before.failed_carriers_3h + 2 then
    raise exception 'The last three hours'' finished checks were miscounted: % then %', before, after;
  end if;
  if after.seconds_since_check <> least(before.seconds_since_check, 3600) then
    raise exception 'The last finished check was missed, or one that never finished taken for it: % then %', before, after;
  end if;
  if after.longest_scheduled_sync_2h < 400 or after.longest_scheduled_sync_2h >= 1800 then
    raise exception 'The longest scheduled sync of the last two hours was missed: %', after;
  end if;
  if after.open_health_incidents <> before.open_health_incidents + 6 then
    raise exception 'Open health incidents were miscounted: % then %', before, after;
  end if;
  if after.failing_health_incidents <> before.failing_health_incidents + 4 then
    raise exception 'Open incidents that failed in the last three hours were miscounted: % then %', before, after;
  end if;
  if after.failing_incident_carriers <> before.failing_incident_carriers + 1 then
    raise exception 'The carriers of failing lookup and refresh incidents were miscounted: % then %', before, after;
  end if;
end;
$$;

-- A carrier known to be down, a check's own or an incident's, counts apart until its day; one whose day has passed
-- counts again, and five others failing at once are still seen beside it.
do $$
declare
  parcel constant uuid := 'f3000000-0000-4000-8000-000000000007';
  before metrics.health;
  after metrics.health;
begin
  insert into public.packages (id, user_id, one_off, tracking_number, carrier) values (parcel, null, true, 'HEALTH0004', 'unknown');
  select * into strict before from metrics.health;
  insert into metrics.known_down (source, until, why, confirmed_on) values
    ('known-down', current_date, 'Its site is down', current_date - 3),
    ('known-before', current_date - 1, 'Its site was down', current_date - 9);
  insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, outcome, started_at, completed_at)
  select parcel, 'scheduled', carrier, 'error', now() - interval '61 minutes', now() - interval '60 minutes'
  from unnest(array['known-down', 'known-before']) as carrier;
  insert into public.tracking_health_incidents (kind, subject, active)
  select kind, subject, true from unnest(array['known-down', 'known-before', 'outage-1', 'outage-2', 'outage-3', 'outage-4', 'outage-5']) as subject,
    unnest(array['provider', 'refresh']) as kind;
  insert into public.tracking_health_samples (attempt_id, kind, subject, healthy, observed_at)
  select gen_random_uuid(), kind, subject, false, now() - interval '1 hour'
  from public.tracking_health_incidents where subject like 'known-%' or subject like 'outage-%';
  select * into strict after from metrics.health;

  if after.failed_checks_3h <> before.failed_checks_3h + 1 or after.failed_carriers_3h <> before.failed_carriers_3h + 1
      or after.checks_3h <> before.checks_3h + 2 then
    raise exception 'The failed checks of a carrier known to be down were miscounted: % then %', before, after;
  end if;
  if after.failing_incident_carriers <> before.failing_incident_carriers + 6 or after.known_down_failing <> before.known_down_failing + 1 then
    raise exception 'Failing carriers known to be down were miscounted: % then %', before, after;
  end if;
  if (select array_agg(source order by source) from metrics.failing_carriers where known_until is not null) is distinct from array['known-down']
      or (select count(*) from metrics.failing_carriers where source = 'known-before' and known_until is null and last_failure = now() - interval '1 hour') <> 1 then
    raise exception 'metrics.failing_carriers does not name the carriers metrics.health counts';
  end if;
  begin
    insert into metrics.known_down (source, until, why) values ('known-for-ever', current_date + 61, 'Its site is down');
    raise exception 'A carrier was left out of the alert for more than 60 days';
  exception when check_violation then null;
  end;
end;
$$;

-- A parcel counts once, in the hour its first check found a scan dated in the future; a parcel
-- flagged before that hour does not count again.
do $$
declare
  fresh constant uuid := 'f3000000-0000-4000-8000-000000000005';
  repeated constant uuid := 'f3000000-0000-4000-8000-000000000006';
  before metrics.health;
  after metrics.health;
begin
  select * into strict before from metrics.health;
  insert into public.packages (id, user_id, one_off, tracking_number, carrier)
  values (fresh, null, true, 'HEALTH0002', 'unknown'), (repeated, null, true, 'HEALTH0003', 'unknown');
  insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, outcome, started_at, completed_at, anomaly_codes)
  values
    (fresh, 'scheduled', 'health-d', 'updated', now() - interval '30 minutes', now() - interval '30 minutes', '{future_event_timestamp}'),
    (fresh, 'scheduled', 'health-d', 'unchanged', now() - interval '10 minutes', now() - interval '10 minutes', '{future_event_timestamp}'),
    (repeated, 'scheduled', 'health-d', 'updated', now() - interval '2 hours', now() - interval '2 hours', '{future_event_timestamp}'),
    (repeated, 'scheduled', 'health-d', 'unchanged', now() - interval '10 minutes', now() - interval '10 minutes', '{future_event_timestamp}');
  select * into strict after from metrics.health;

  if after.future_scan_parcels_1h <> before.future_scan_parcels_1h + 1 then
    raise exception 'Parcels first flagged with a future scan in the last hour were miscounted: % then %', before, after;
  end if;
end;
$$;

-- A carrier or provider asked about 20 parcels or more in the last three hours that found none of
-- them counts once, whether it said it had no history or failed; one that found one, was asked
-- less, or was asked earlier does not, nor a direct step. An answer whose scans were all written ahead
-- found its parcel, a status without a scan did not; a carrier known to be down counts from the day after its last.
do $$
declare
  before metrics.health;
  after metrics.health;
begin
  select * into strict before from metrics.health;
  insert into metrics.known_down (source, until, why, confirmed_on) values
    ('health-known-down', current_date, 'Its site is down', current_date - 3),
    ('health-known-before', current_date - 1, 'Its site was down', current_date - 9);
  -- As checks record them: a provider sample names its check attempt, and the attempt its parcel.
  -- health-repeated asks five parcels four times each, every other subject twenty parcels once.
  insert into public.packages (id, user_id, one_off, tracking_number, carrier)
  select md5('health-parcel-' || n)::uuid, null, true, 'HEALTHS' || lpad(n::text, 4, '0'), 'unknown'
  from generate_series(1, 20) n;
  insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, outcome, started_at, completed_at)
  select md5('health-attempt-' || subject || '-' || n)::uuid,
    md5('health-parcel-' || case when subject = 'health-repeated' then n % 5 + 1 else n end)::uuid,
    'scheduled', 'health-s', 'unchanged', observed_at, observed_at
  from (values
      ('health-silent', 20, now() - interval '1 hour'),
      ('health-repeated', 20, now() - interval '1 hour'),
      ('health-down', 20, now() - interval '1 hour'),
      ('health-found-one', 20, now() - interval '1 hour'),
      ('health-found-one-ok', 1, now() - interval '2 hours'),
      ('health-asked-less', 19, now() - interval '1 hour'),
      ('health-asked-earlier', 20, now() - interval '4 hours'),
      ('health-direct-silent', 20, now() - interval '1 hour'),
      ('health-written-ahead', 20, now() - interval '1 hour'),
      ('health-status-alone', 20, now() - interval '1 hour'),
      ('health-known-down', 20, now() - interval '1 hour'),
      ('health-known-before', 20, now() - interval '1 hour'))
    as attempt (subject, attempts, observed_at),
    generate_series(1, attempt.attempts) n;
  insert into public.tracking_health_samples (attempt_id, kind, subject, healthy, details, observed_at)
  select md5('health-attempt-' || subject || case when category = 'ok' then '-ok' else '' end || '-' || n)::uuid,
    kind, subject, category <> 'transport', jsonb_build_object('category', category, 'reason', reason), observed_at
  from (values
      ('provider', 'health-silent', 'not_found', null, 20, now() - interval '1 hour'),
      ('provider', 'health-repeated', 'not_found', null, 20, now() - interval '1 hour'),
      ('provider', 'health-down', 'transport', null, 20, now() - interval '1 hour'),
      ('provider', 'health-found-one', 'not_found', null, 20, now() - interval '1 hour'),
      ('provider', 'health-found-one', 'ok', null, 1, now() - interval '2 hours'),
      ('provider', 'health-asked-less', 'not_found', null, 19, now() - interval '1 hour'),
      ('provider', 'health-asked-earlier', 'not_found', null, 20, now() - interval '4 hours'),
      ('direct', 'health-direct-silent', 'not_found', null, 20, now() - interval '1 hour'),
      ('provider', 'health-written-ahead', 'not_found', 'written_ahead', 20, now() - interval '1 hour'),
      ('provider', 'health-status-alone', 'summary_only', 'summary_only', 20, now() - interval '1 hour'),
      ('provider', 'health-known-down', 'challenge', null, 20, now() - interval '1 hour'),
      ('provider', 'health-known-before', 'challenge', null, 20, now() - interval '1 hour'))
    as sample (kind, subject, category, reason, samples, observed_at),
    generate_series(1, sample.samples) n;
  select * into strict after from metrics.health;

  if after.silent_sources_3h <> before.silent_sources_3h + 4 then
    raise exception 'Carriers and providers that found nothing in the last three hours were miscounted: % then %', before, after;
  end if;
  -- Grafana's rule names each of them.
  if (select array_agg(source order by source) from metrics.silent_sources where source like 'health-%')
      is distinct from array['health-down', 'health-known-before', 'health-silent', 'health-status-alone']
     or (select count(*) from metrics.silent_sources) <> after.silent_sources_3h then
    raise exception 'metrics.silent_sources does not name the sources metrics.health counts';
  end if;
end;
$$;

-- Grafana's role reads through the views without reading the tables behind them.
set local role metrics_reader;
select accounts, active_day, parcels_open_account, link_alerts from metrics.live;
select stage, account, lookup from metrics.open_parcels;
select day, carrier, parcels from metrics.carriers where carrier = 'unknown' limit 1;
select checks_3h, failed_carriers_3h, seconds_since_check, open_health_incidents, failing_health_incidents, failing_incident_carriers, future_scan_parcels_1h, silent_sources_3h, known_down_failing from metrics.health;
select source, last_failure, known_until, why from metrics.failing_carriers;
select source, parcels_3h from metrics.silent_sources;
do $$
begin
  perform 1 from public.packages;
  raise exception 'Grafana''s role read the parcels';
exception when insufficient_privilege then null;
end;
$$;
reset role;

rollback;
