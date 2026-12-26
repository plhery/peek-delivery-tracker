\set ON_ERROR_STOP on
begin;

-- Grafana reads the goals' counts, never the parcels the gaps are made of.
do $$
begin
  if not has_table_privilege('metrics_reader', 'metrics.goals_daily', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.carrier_gaps', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.releases', 'SELECT') then
    raise exception 'Grafana cannot read the goals';
  end if;
  if has_table_privilege('metrics_reader', 'private.tracking_gaps', 'SELECT')
      or has_table_privilege('metrics_reader', 'metrics.goals_daily', 'INSERT')
      or has_function_privilege('metrics_reader', 'metrics.record_goals(date)', 'EXECUTE')
      or has_table_privilege('anon', 'private.tracking_gaps', 'SELECT')
      or has_table_privilege('authenticated', 'private.tracking_gaps', 'SELECT')
      or has_table_privilege('service_role', 'metrics.goals_daily', 'SELECT') then
    raise exception 'The goals are reachable beyond Grafana''s counts';
  end if;
end;
$$;

create temp table goals_before on commit drop as
select * from metrics.goals_daily where false;
do $$
begin
  perform metrics.record_goals((now() at time zone 'UTC')::date);
  insert into goals_before select * from metrics.goals_daily where day = (now() at time zone 'UTC')::date;
end;
$$;

insert into auth.users (id, email) values ('f4000000-0000-4000-8000-000000000001', 'goals@example.com');

-- direct: an account's parcel its carrier answered half an hour ago.
-- provider: a lookup ParcelsApp answered, no carrier known.
-- stale: an account's parcel its carrier last answered 30 h ago; captcha since.
-- waiting: no scan yet. finished: delivered. dormant: a lookup nobody followed for days.
-- set aside, not asked: lookups ParcelsApp answers, filed under a carrier whose answer was set
-- aside as older than the parcel, without movement, on local clocks or behind a delivered or
-- returned stage, and under one that was not asked; none part of the gap.
-- released: a lookup nobody followed for days, its carrier last answering 30 h ago, that only
-- a scraper release's check, failing, asked since: not followed, so not part of the gap.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-00000000000a', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0001', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '30 minutes', '{}'),
  ('f4000000-0000-4000-8000-00000000000b', null, true, 'GOALS0002', 'unknown',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '3 minutes', '{"tracking_provider": "ParcelsApp"}'),
  ('f4000000-0000-4000-8000-00000000000c', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0003', 'la-poste',
    'in_transit', 'error', now() - interval '3 days', now() - interval '4 minutes',
    '{"routing": {"failures": {"la-poste": {"kind": "verification", "count": 3, "user_error": "carrier:challenge"}}}}'),
  ('f4000000-0000-4000-8000-00000000000d', null, true, 'GOALS0004', 'unknown',
    'pending', 'waiting', now() - interval '3 days', now() - interval '5 minutes', '{}'),
  ('f4000000-0000-4000-8000-00000000000e', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0005', 'la-poste',
    'delivered', 'ok', now() - interval '3 days', now() - interval '2 days', '{}'),
  ('f4000000-0000-4000-8000-00000000000f', null, true, 'GOALS0006', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '3 days', '{}'),
  ('f4000000-0000-4000-8000-000000000010', null, true, 'GOALS0007', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"set_aside": {"la-poste": {"checked_at": "2026-10-08T11:00:00Z",
      "newest": "2026-10-07T23:01:00Z", "watermark": "2026-10-08T05:46:00Z", "count": 1}}}}'),
  ('f4000000-0000-4000-8000-000000000011', null, true, 'GOALS0008', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes', '{"tracking_provider": "ParcelsApp"}'),
  ('f4000000-0000-4000-8000-000000000012', null, true, 'GOALS0009', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"set_aside": {"la-poste": {"reason": "no_movement",
      "checked_at": "2026-10-08T11:00:00Z", "count": 2}}}}'),
  ('f4000000-0000-4000-8000-000000000013', null, true, 'GOALS0010', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"set_aside": {"la-poste": {"reason": "local_clock",
      "checked_at": "2026-10-08T11:00:00Z", "count": 1}}}}'),
  ('f4000000-0000-4000-8000-000000000015', null, true, 'GOALS0012', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"set_aside": {"la-poste": {"reason": "behind_final",
      "checked_at": "2026-10-08T11:00:00Z", "count": 1}}}}'),
  ('f4000000-0000-4000-8000-000000000016', null, true, 'GOALS0013', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"set_aside": {"la-poste": {"reason": "undated",
      "checked_at": "2026-10-08T11:00:00Z", "count": 1}}}}'),
  ('f4000000-0000-4000-8000-000000000014', null, true, 'GOALS0011', 'la-poste',
    'in_transit', 'error', now() - interval '3 days', now() - interval '7 minutes', '{}');

insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, source_carrier, outcome, selected_stage, anomaly_codes, started_at, completed_at)
values
  ('f4000000-0000-4000-8000-0000000000a1', 'f4000000-0000-4000-8000-00000000000a', 'scheduled', 'la-poste', 'la-poste',
    'updated', 'in_transit', '{provider_clock_offset}', now() - interval '2 minutes', now() - interval '2 minutes'),
  ('f4000000-0000-4000-8000-0000000000b1', 'f4000000-0000-4000-8000-00000000000b', 'scheduled', 'unknown', 'unknown',
    'unchanged', 'in_transit', '{}', now() - interval '3 minutes', now() - interval '3 minutes'),
  ('f4000000-0000-4000-8000-0000000000c1', 'f4000000-0000-4000-8000-00000000000c', 'scheduled', 'la-poste', 'la-poste',
    'updated', 'in_transit', '{}', now() - interval '30 hours', now() - interval '30 hours'),
  ('f4000000-0000-4000-8000-0000000000c2', 'f4000000-0000-4000-8000-00000000000c', 'scheduled', 'la-poste', null,
    'error', null, '{}', now() - interval '4 minutes', now() - interval '4 minutes'),
  ('f4000000-0000-4000-8000-0000000000d1', 'f4000000-0000-4000-8000-00000000000d', 'scheduled', 'unknown', null,
    'waiting', 'pending', '{}', now() - interval '5 minutes', now() - interval '5 minutes'),
  ('f4000000-0000-4000-8000-0000000000e1', 'f4000000-0000-4000-8000-00000000000e', 'scheduled', 'la-poste', 'la-poste',
    'updated', 'delivered', '{}', now() - interval '2 days', now() - interval '2 days'),
  ('f4000000-0000-4000-8000-0000000000f1', 'f4000000-0000-4000-8000-00000000000f', 'scheduled', 'la-poste', 'la-poste',
    'updated', 'in_transit', '{}', now() - interval '3 days', now() - interval '3 days'),
  ('f4000000-0000-4000-8000-000000000141', 'f4000000-0000-4000-8000-000000000014', 'scheduled', 'la-poste', 'la-poste',
    'updated', 'in_transit', '{}', now() - interval '30 hours', now() - interval '30 hours'),
  ('f4000000-0000-4000-8000-000000000142', 'f4000000-0000-4000-8000-000000000014', 'release', 'la-poste', null,
    'error', null, '{}', now() - interval '7 minutes', now() - interval '7 minutes');
insert into public.tracking_sync_steps (attempt_id, sequence, step, status, details)
values ('f4000000-0000-4000-8000-0000000000b1', 6, 'complete', 'succeeded', '{"support_provider": "ParcelsApp"}');

-- A universal copy of the direct parcel's scan at the same second, and one readers judged.
insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, raw_data, created_at)
values
  ('f4000000-0000-4000-8000-00000000000a', 'in_transit', 'Colis en transit', now() - interval '1 hour', 'goals-scan',
    '{"stage_source": "carrier_map"}', now() - interval '2 minutes'),
  ('f4000000-0000-4000-8000-00000000000a', 'in_transit', 'In transit', now() - interval '1 hour', 'goals-copy',
    '{"stage_source": "none", "universal_provider": "17TRACK"}', now() - interval '3 minutes');
insert into public.parcel_feedback (id, tracking_number, carrier, answer, reasons, asked, via, app, locale, shown, created_at)
values
  ('f4000000-0000-4000-8000-0000000000aa', 'GOALS0001', 'la-poste', 'right', '{}', 'page', 'account', 'web', 'fr', '{}',
    now() - interval '1 day'),
  ('f4000000-0000-4000-8000-0000000000ab', 'GOALS0002', 'unknown', 'wrong', '{status}', 'page', 'link', 'web', 'fr', '{}',
    now() - interval '1 day');
insert into public.parcel_feedback (id, tracking_number, carrier, answer, page_said, asked, via, app, locale, shown, created_at)
values ('f4000000-0000-4000-8000-0000000000ac', 'GOALS0003', 'gzyl', 'not_received', 'written_ahead', 'page', 'link', 'web', 'en',
  '{}', now() - interval '1 day');

-- Each goal counts the parcels it is about: answered directly, by a provider, gone stale,
-- shown with a copy; the waiting, delivered and dormant parcels count nowhere, and the
-- released one only among the parcels answered directly.
do $$
declare
  before goals_before;
  after metrics.goals_daily;
begin
  select * into strict before from goals_before;
  perform metrics.record_goals((now() at time zone 'UTC')::date);
  select * into strict after from metrics.goals_daily where day = (now() at time zone 'UTC')::date;

  if after.parcels - before.parcels <> 5
      or after.parcels_own_adapter - before.parcels_own_adapter <> 4
      or after.parcels_parcelsapp - before.parcels_parcelsapp <> 1
      or after.parcels_other_provider <> before.parcels_other_provider then
    raise exception 'Parcels were not counted by who answered them last: % then %', before, after;
  end if;
  if after.followed_parcels - before.followed_parcels <> 3 or after.stale_parcels - before.stale_parcels <> 1 then
    raise exception 'Only the followed parcel without an answer for 30 h is stale: % then %', before, after;
  end if;
  if after.copied_parcels - before.copied_parcels <> 1 then
    raise exception 'The universal copy shown beside its carrier''s scan was missed: % then %', before, after;
  end if;
  -- A parcel that hasn't come is counted on its own, outside the answers whose share is right.
  if after.feedback_7d - before.feedback_7d <> 2 or after.feedback_right_7d - before.feedback_right_7d <> 1
      or after.feedback_not_received_7d - before.feedback_not_received_7d <> 1 then
    raise exception 'Readers'' answers were miscounted: % then %', before, after;
  end if;
  -- Late enough in the day that the scans and checks of the last minutes are today's.
  if (now() at time zone 'UTC')::time >= time '00:10' and (
      after.scans - before.scans <> 2 or after.scans_unmapped - before.scans_unmapped <> 1) then
    raise exception 'Scans no map read were miscounted: % then %', before, after;
  end if;
  if (now() at time zone 'UTC')::time >= time '00:10' and (
      after.checks - before.checks <> 5 or after.failed_checks - before.failed_checks <> 2
      or after.answered_checks - before.answered_checks <> 2 or after.direct_checks - before.direct_checks <> 1
      or after.anomalous_checks - before.anomalous_checks <> 1) then
    raise exception 'Today''s checks were miscounted: % then %', before, after;
  end if;
end;
$$;

-- The gap is the provider's parcel, filed under no carrier, and the parcel stuck on a
-- captcha: the direct, waiting, dormant and released ones are not part of it.
do $$
begin
  if (select array_agg(row(could_take, reason, lane)::text order by could_take)
      from private.tracking_gaps where gap and tracking_number like 'GOALS%')
      is distinct from array[row('la-poste', 'verification or captcha', 'captcha')::text,
        row('unknown', 'no carrier known', 'carriers')::text] then
    raise exception 'The gap''s parcels were misread: %', (select array_agg(row(tracking_number, could_take, reason, lane, gap)::text)
      from private.tracking_gaps where tracking_number like 'GOALS%');
  end if;
  if not exists (select 1 from metrics.carrier_gaps where carrier = 'la-poste' and reason = 'verification or captcha'
      and lane = 'captcha' and parcels >= 1)
      or exists (select 1 from metrics.carrier_gaps where cumulative_percent > 100)
      or (select max(cumulative_percent) from metrics.carrier_gaps) <> 100 then
    raise exception 'The carriers'' share of the gap was miscounted';
  end if;
end;
$$;

-- The review tells a carrier whose answer was set aside as older than the parcel, without
-- movement, on local clocks, without dates or behind a delivered or returned stage, from one
-- not asked.
do $$
begin
  if (select array_agg(row(tracking_number, why, reason, lane, gap is true)::text order by tracking_number)
      from private.tracking_gaps where tracking_number in ('GOALS0007', 'GOALS0008', 'GOALS0009', 'GOALS0010', 'GOALS0012', 'GOALS0013'))
      is distinct from array[
        row('GOALS0007', 'answer older than parcel', 'answer set aside as older', 'delivery-tracker', false)::text,
        row('GOALS0008', 'carrier not asked', 'carrier not asked', 'delivery-tracker', false)::text,
        row('GOALS0009', 'answer shows no movement', 'answer without movement', 'adapters', false)::text,
        row('GOALS0010', 'answer on local clocks', 'answer on local clocks', 'adapters', false)::text,
        row('GOALS0012', 'answer behind delivered or returned', 'answer behind a final stage', 'adapters', false)::text,
        row('GOALS0013', 'answer without dates', 'answer without dates', 'adapters', false)::text] then
    raise exception 'A set-aside answer was not told from a carrier not asked: %', (select array_agg(row(tracking_number, why, reason, lane, gap)::text)
      from private.tracking_gaps where tracking_number in ('GOALS0007', 'GOALS0008', 'GOALS0009', 'GOALS0010', 'GOALS0012', 'GOALS0013'));
  end if;
end;
$$;

-- A release's check is no follow-up: the lookup it asked stays unfollowed.
do $$
begin
  if (select followed from private.tracking_gaps where tracking_number = 'GOALS0011') is distinct from false then
    raise exception 'A release''s check made a lookup nobody follows look followed';
  end if;
end;
$$;

-- A pass records today's goals at most every hour.
do $$
declare
  first_as_of timestamptz;
begin
  update metrics.goals_daily set as_of = now() - interval '61 minutes' where day = (now() at time zone 'UTC')::date;
  perform public.record_usage_metrics();
  first_as_of := (select as_of from metrics.goals_daily where day = (now() at time zone 'UTC')::date);
  if first_as_of <> now() then
    raise exception 'Goals recorded 61 minutes ago were not recorded again';
  end if;
  update metrics.goals_daily set checks = 999999, as_of = now() - interval '59 minutes' where day = (now() at time zone 'UTC')::date;
  perform public.record_usage_metrics();
  if (select checks from metrics.goals_daily where day = (now() at time zone 'UTC')::date) <> 999999 then
    raise exception 'Goals recorded 59 minutes ago were recorded again';
  end if;
  if (select as_of from metrics.goals_daily where day = (now() at time zone 'UTC')::date - 1)
      <> (now() at time zone 'UTC')::date::timestamp at time zone 'UTC' then
    raise exception 'Yesterday''s goals were not counted as of its end';
  end if;
end;
$$;

-- A parcel delivered today was unfinished as of yesterday's end, and is not today.
do $$
declare
  today constant date := (now() at time zone 'UTC')::date;
  before integer[];
  counted integer[];
begin
  perform metrics.record_goals(today - 1);
  perform metrics.record_goals(today);
  before := (select array_agg(parcels order by day) from metrics.goals_daily where day between today - 1 and today);
  insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
  values ('f4000000-0000-4000-8000-00000000001d', null, true, 'GOALS0020', 'la-poste', 'delivered', 'ok',
    now() - interval '3 days', now(), '{}');
  insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, source_carrier, outcome, selected_stage, started_at, completed_at)
  values
    ('f4000000-0000-4000-8000-0000000001d1', 'f4000000-0000-4000-8000-00000000001d', 'scheduled', 'la-poste', 'la-poste',
      'updated', 'in_transit', now() - interval '2 days', now() - interval '2 days'),
    ('f4000000-0000-4000-8000-0000000001d2', 'f4000000-0000-4000-8000-00000000001d', 'scheduled', 'la-poste', 'la-poste',
      'updated', 'delivered', greatest(today::timestamp at time zone 'UTC', now() - interval '1 minute'), now());
  perform metrics.record_goals(today - 1);
  perform metrics.record_goals(today);
  counted := (select array_agg(parcels order by day) from metrics.goals_daily where day between today - 1 and today);
  if counted is distinct from array[before[1] + 1, before[2]] then
    raise exception 'A parcel delivered today was counted % after %', counted, before;
  end if;
  delete from public.packages where id = 'f4000000-0000-4000-8000-00000000001d';
  perform metrics.record_goals(today - 1);
  perform metrics.record_goals(today);
end;
$$;

-- A scraper release is marked where it changes; a server restarted on it is not.
insert into public.tracking_review_runs (version, started_at, lease_until) values
  ('universal-parcel-scraper@9.1.0 app@aaaaaaaaaaaa', now() - interval '3 hours', now()),
  ('universal-parcel-scraper@9.1.0 app@bbbbbbbbbbbb', now() - interval '2 hours', now()),
  ('universal-parcel-scraper@9.2.0 app@cccccccccccc', now() - interval '1 hour', now());
do $$
begin
  if (select array_agg(row(scraper, app, scraper_changed)::text order by time) from metrics.releases
      where time >= now() - interval '2 hours')
      is distinct from array[row('9.1.0', 'bbbbbbbbbbbb', false)::text, row('9.2.0', 'cccccccccccc', true)::text] then
    raise exception 'Releases were misread: %', (select array_agg(row(scraper, app, scraper_changed)::text) from metrics.releases);
  end if;
end;
$$;

-- filled: a carrier's partial answer 17TRACK filled in, checked minutes ago, and one nobody
-- checked for 2 days; half: a partial answer no provider filled. kept: a lookup whose carrier
-- answers, ParcelsApp's history kept, nobody checked for 2 days. leg: a carrier's answer set
-- aside as older whose newest scan the parcel already shows. stale: its carrier's adapter failed
-- in transport at its last check, 2 days ago.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-000000000017', null, true, 'GOALS0014', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "17TRACK", "carrier_answered": true, "routing": {"partial_history": {"provider": "17TRACK",
      "checked_at": "2026-10-08T11:00:00Z", "fingerprint": "goals"}}}'),
  ('f4000000-0000-4000-8000-000000000018', null, true, 'GOALS0015', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '2 days',
    '{"tracking_provider": "17TRACK", "carrier_answered": true, "routing": {"partial_history": {"provider": "17TRACK",
      "checked_at": "2026-10-08T11:00:00Z", "fingerprint": "goals"}}}'),
  ('f4000000-0000-4000-8000-000000000019', null, true, 'GOALS0016', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "17TRACK", "carrier_answered": true}'),
  ('f4000000-0000-4000-8000-00000000001a', null, true, 'GOALS0017', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '2 days',
    '{"tracking_provider": "ParcelsApp", "routing": {"confirmed_carrier": "la-poste"}}'),
  ('f4000000-0000-4000-8000-00000000001b', null, true, 'GOALS0018', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"set_aside": {"la-poste": {"reason": "older", "checked_at": "2026-10-08T11:00:00Z",
      "newest": "2026-10-07T23:02:20Z", "watermark": "2026-10-08T05:46:00Z", "count": 1}}}}'),
  ('f4000000-0000-4000-8000-00000000001c', null, true, 'GOALS0019', 'la-poste',
    'in_transit', 'error', now() - interval '3 days', now() - interval '2 days',
    '{"tracking_provider": "ParcelsApp", "routing": {"failures": {"la-poste": {"kind": "transport", "count": 1}}}}');
insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, raw_data)
values
  ('f4000000-0000-4000-8000-00000000001b', 'registered', 'Label created', '2026-10-07T23:01:00Z', 'goals-label', '{}'),
  ('f4000000-0000-4000-8000-00000000001b', 'in_transit', 'In transit', '2026-10-08T05:46:00Z', 'goals-transit', '{}');

-- A partial answer a provider filled is the carrier answering, with the provider's history
-- kept; a parcel nobody checked for 24 h is dormant first, before the failure its last check
-- stored; an older answer the parcel already shows, its newest scan there to within a minute
-- (a provider's copy sits a minute off), only knows an earlier leg, which routing cannot change.
do $$
begin
  if (select array_agg(row(tracking_number, why, reason, lane)::text order by tracking_number)
      from private.tracking_gaps where tracking_number between 'GOALS0014' and 'GOALS0019')
      is distinct from array[
        row('GOALS0014', 'carrier answers, history kept', 'provider history fuller', 'none')::text,
        row('GOALS0015', 'not checked for 24 h', 'not checked', 'dormant')::text,
        row('GOALS0016', 'carrier answered in part', 'half-answers', 'adapters')::text,
        row('GOALS0017', 'not checked for 24 h', 'not checked', 'dormant')::text,
        row('GOALS0018', 'answer shows an earlier leg', 'carrier knows an earlier leg', 'none')::text,
        row('GOALS0019', 'not checked for 24 h', 'not checked', 'dormant')::text] then
    raise exception 'A filled, dormant or earlier-leg parcel was misread: %', (select array_agg(row(tracking_number, why, reason, lane)::text)
      from private.tracking_gaps where tracking_number between 'GOALS0014' and 'GOALS0019');
  end if;
end;
$$;

-- named: a Z-Leading parcel, which only universal providers track, whose provider names La Poste as
-- delivering it; asked: the same, La Poste asked without a scan yet; alone: one naming none.
-- label: La Poste answered with its label alone beside 17TRACK's progress.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-00000000001d', null, true, 'GOALS0020', 'z-leading',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "delivery_carrier": "la-poste"}'),
  ('f4000000-0000-4000-8000-00000000001e', null, true, 'GOALS0021', 'z-leading',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "delivery_carrier": "la-poste", "delivery_probe": {"carrier": "la-poste", "misses": 1}}'),
  ('f4000000-0000-4000-8000-00000000001f', null, true, 'GOALS0022', 'z-leading',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp"}'),
  ('f4000000-0000-4000-8000-000000000020', null, true, 'GOALS0023', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "17TRACK", "carrier_answered": true}');
insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, raw_data)
values
  ('f4000000-0000-4000-8000-000000000020', 'registered', 'Label created', '2026-10-09T08:00:00Z', 'la-poste:goals-label', '{}'),
  ('f4000000-0000-4000-8000-000000000020', 'in_transit', 'Departed', '2026-10-08T05:46:00Z', 'unknown:goals-departed', '{}');

-- A parcel a provider follows to a carrier whose adapter answers is that carrier's to take, not a
-- carrier without an answer in 30 days; a carrier's label beside a provider's earlier leg is no half-answer.
do $$
begin
  if (select array_agg(row(tracking_number, could_take, why, reason, lane)::text order by tracking_number)
      from private.tracking_gaps where tracking_number between 'GOALS0020' and 'GOALS0023')
      is distinct from array[
        row('GOALS0020', 'la-poste', 'carrier not asked', 'carrier not asked', 'delivery-tracker')::text,
        row('GOALS0021', 'la-poste', 'delivery carrier yet to scan', 'delivery carrier yet to scan', 'none')::text,
        row('GOALS0022', 'z-leading', 'no direct answer in 30 days', 'no direct answer', 'adapters')::text,
        row('GOALS0023', 'la-poste', 'carrier shows its label alone', 'carrier knows its label alone', 'none')::text] then
    raise exception 'A named delivery carrier or a label alone was misread: %', (select array_agg(row(tracking_number, could_take, why, reason, lane)::text)
      from private.tracking_gaps where tracking_number between 'GOALS0020' and 'GOALS0023');
  end if;
end;
$$;

-- refused: a parcel filed under no carrier whose provider named La Poste, which answered at the
-- latest check without the parcel's progress, so the sync refused it. needed: a parcel filed under no
-- carrier whose reader Peek asks for DHL's postcode; suggested: one offered Mondial Relay's;
-- filed: a Spring GDS parcel whose reader is asked for its postcode.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-000000000021', null, true, 'GOALS0024', 'unknown',
    'in_transit', 'error', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"discovered_carrier": "la-poste"}}'),
  ('f4000000-0000-4000-8000-000000000022', null, true, 'GOALS0025', 'unknown',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"input_needed": {"carrier": "dhl", "field": "dpdPostcode"}}}'),
  ('f4000000-0000-4000-8000-000000000023', null, true, 'GOALS0026', 'unknown',
    'registered', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"input_suggested": {"carrier": "mondial-relay", "field": "dpdPostcode"}}}'),
  ('f4000000-0000-4000-8000-000000000024', null, true, 'GOALS0027', 'spring-gds',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"input_needed": {"carrier": "spring-gds", "field": "dpdPostcode"},
      "failures": {"spring-gds": {"kind": "input_required", "count": 1}}}}');
insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, source_carrier, outcome, error_type, selected_stage, anomaly_codes, started_at, completed_at)
values
  ('f4000000-0000-4000-8000-000000000211', 'f4000000-0000-4000-8000-000000000021', 'scheduled', 'unknown', 'unknown',
    'updated', null, 'in_transit', '{}', now() - interval '2 days', now() - interval '2 days'),
  ('f4000000-0000-4000-8000-000000000212', 'f4000000-0000-4000-8000-000000000021', 'scheduled', 'unknown', 'la-poste',
    'error', 'ProgressDisappeared', 'registered', '{progress_disappeared}', now() - interval '6 minutes', now() - interval '6 minutes');

-- A carrier whose answer the sync refused was asked; a parcel whose reader Peek asks for a carrier's
-- input is that carrier's to take, and waits on the reader.
do $$
begin
  if (select array_agg(row(tracking_number, could_take, why, reason, lane)::text order by tracking_number)
      from private.tracking_gaps where tracking_number between 'GOALS0024' and 'GOALS0027')
      is distinct from array[
        row('GOALS0024', 'la-poste', 'answer lacks the parcel''s progress', 'answer refused', 'delivery-tracker')::text,
        row('GOALS0025', 'dhl', 'reader asked for input', 'reader asked for input', 'none')::text,
        row('GOALS0026', 'mondial-relay', 'reader asked for input', 'reader asked for input', 'none')::text,
        row('GOALS0027', 'spring-gds', 'reader asked for input', 'reader asked for input', 'none')::text] then
    raise exception 'A refused answer or a reader asked for input was misread: %', (select array_agg(row(tracking_number, could_take, why, reason, lane)::text)
      from private.tracking_gaps where tracking_number between 'GOALS0024' and 'GOALS0027');
  end if;
end;
$$;

-- flagged: La Poste answered with its label alone beside 17TRACK's progress, whose history keeps no
-- row of it (carrier_label_alone); partial: La Poste answered in part, no row of it kept either.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-0000000000f8', null, true, 'GOALS0028', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "17TRACK", "carrier_answered": true, "carrier_label_alone": true}'),
  ('f4000000-0000-4000-8000-0000000000f9', null, true, 'GOALS0029', 'la-poste',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "17TRACK", "carrier_answered": true}');
insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, raw_data)
values
  ('f4000000-0000-4000-8000-0000000000f8', 'in_transit', 'Departed', '2026-10-08T05:46:00Z', 'unknown:goals-flagged-departed', '{}'),
  ('f4000000-0000-4000-8000-0000000000f9', 'in_transit', 'Departed', '2026-10-08T05:46:00Z', 'unknown:goals-partial-departed', '{}');

-- A label alone the provider's history keeps no row of is still no half-answer.
do $$
begin
  if (select array_agg(row(tracking_number, why, reason, lane)::text order by tracking_number)
      from private.tracking_gaps where tracking_number in ('GOALS0028', 'GOALS0029'))
      is distinct from array[
        row('GOALS0028', 'carrier shows its label alone', 'carrier knows its label alone', 'none')::text,
        row('GOALS0029', 'carrier answered in part', 'half-answers', 'adapters')::text] then
    raise exception 'A flagged label alone was misread: %', (select array_agg(row(tracking_number, why, reason, lane)::text)
      from private.tracking_gaps where tracking_number in ('GOALS0028', 'GOALS0029'));
  end if;
end;
$$;

-- notice: Poste Italiane has no such parcel and Postal Ninja shows only the sender's advance notice;
-- moved: the same, but Postal Ninja shows the parcel in transit.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-0000000000fa', null, true, 'GOALS0030', 'poste-italiane',
    'registered', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "Postal Ninja", "routing": {"failures": {"poste-italiane": {"kind": "not_found", "count": 2}}}}'),
  ('f4000000-0000-4000-8000-0000000000fb', null, true, 'GOALS0031', 'poste-italiane',
    'in_transit', 'ok', now() - interval '3 days', now() - interval '6 minutes',
    '{"tracking_provider": "Postal Ninja", "routing": {"failures": {"poste-italiane": {"kind": "not_found", "count": 2}}}}');
insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, raw_data)
values
  ('f4000000-0000-4000-8000-0000000000fa', 'registered', 'Order information received', '2026-10-07T10:00:00Z', 'unknown:goals-notice', '{}'),
  ('f4000000-0000-4000-8000-0000000000fb', 'registered', 'Order information received', '2026-10-07T10:00:00Z', 'unknown:goals-moved-notice', '{}'),
  ('f4000000-0000-4000-8000-0000000000fb', 'in_transit', 'Departed', '2026-10-08T05:46:00Z', 'unknown:goals-moved-departed', '{}');

-- A carrier with no such parcel yet, beside a provider showing the sender's notice alone, refuses nothing.
do $$
begin
  if (select array_agg(row(tracking_number, why, reason, lane)::text order by tracking_number)
      from private.tracking_gaps where tracking_number in ('GOALS0030', 'GOALS0031'))
      is distinct from array[
        row('GOALS0030', 'provider shows the notice alone', 'carrier yet to scan', 'none')::text,
        row('GOALS0031', 'adapter not_found', 'adapter refuses', 'adapters')::text] then
    raise exception 'A carrier yet to scan the parcel was misread: %', (select array_agg(row(tracking_number, why, reason, lane)::text)
      from private.tracking_gaps where tracking_number in ('GOALS0030', 'GOALS0031'));
  end if;
end;
$$;

-- paced: our own pacing refused La Poste's read at the latest check (its lookup ended `paced`) and ParcelsApp
-- answered; failed: La Poste failed in transport instead; earlier: La Poste's read was refused a check before, and
-- the latest check did not ask it.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-0000000000fc', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0032', 'la-poste',
    'in_transit', 'ok', now() - interval '1 hour', now() - interval '6 minutes', '{"tracking_provider": "ParcelsApp"}'),
  ('f4000000-0000-4000-8000-0000000000fd', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0033', 'la-poste',
    'in_transit', 'ok', now() - interval '1 hour', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"failures": {"la-poste": {"kind": "transport", "count": 1}}}}'),
  ('f4000000-0000-4000-8000-0000000000fe', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0034', 'la-poste',
    'in_transit', 'ok', now() - interval '1 hour', now() - interval '6 minutes', '{"tracking_provider": "ParcelsApp"}');
insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, source_carrier, outcome, lookups, started_at, completed_at)
values
  ('f4000000-0000-4000-8000-0000000000c3', 'f4000000-0000-4000-8000-0000000000fc', 'added', 'la-poste', 'unknown',
    'updated', '{"la-poste": "paced", "ParcelsApp": "success"}', now() - interval '6 minutes', now() - interval '6 minutes'),
  ('f4000000-0000-4000-8000-0000000000c4', 'f4000000-0000-4000-8000-0000000000fd', 'added', 'la-poste', 'unknown',
    'updated', '{"la-poste": "error", "ParcelsApp": "success"}', now() - interval '6 minutes', now() - interval '6 minutes'),
  ('f4000000-0000-4000-8000-0000000000c5', 'f4000000-0000-4000-8000-0000000000fe', 'added', 'la-poste', 'unknown',
    'updated', '{"la-poste": "paced", "ParcelsApp": "success"}', now() - interval '40 minutes', now() - interval '40 minutes'),
  ('f4000000-0000-4000-8000-0000000000c6', 'f4000000-0000-4000-8000-0000000000fe', 'scheduled', 'la-poste', 'unknown',
    'unchanged', '{"ParcelsApp": "success"}', now() - interval '6 minutes', now() - interval '6 minutes');

-- A carrier our own pacing refused at the latest check was asked: the providers stand in until its next check.
do $$
begin
  if (select array_agg(row(tracking_number, why, reason, lane)::text order by tracking_number)
      from private.tracking_gaps where tracking_number in ('GOALS0032', 'GOALS0033', 'GOALS0034'))
      is distinct from array[
        row('GOALS0032', 'carrier paced', 'carrier paced', 'none')::text,
        row('GOALS0033', 'adapter transport', 'transport', 'adapters')::text,
        row('GOALS0034', 'carrier not asked', 'carrier not asked', 'delivery-tracker')::text] then
    raise exception 'A carrier our pacing refused was misread: %', (select array_agg(row(tracking_number, why, reason, lane)::text)
      from private.tracking_gaps where tracking_number in ('GOALS0032', 'GOALS0033', 'GOALS0034'));
  end if;
end;
$$;

-- asked: La Poste was asked at the latest check and rate-limited it, and routing keeps no failure of it, as when a
-- provider's answer served that check (iMile at a parcel's first check); missing: La Poste was asked and had no such
-- parcel, with no trail to read.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-0000000000ff', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0035', 'la-poste',
    'in_transit', 'ok', now() - interval '1 hour', now() - interval '6 minutes', '{"tracking_provider": "ParcelsApp"}'),
  ('f4000000-0000-4000-8000-000000000100', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0036', 'la-poste',
    'in_transit', 'ok', now() - interval '1 hour', now() - interval '6 minutes', '{"tracking_provider": "ParcelsApp"}');
insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, source_carrier, outcome, lookups, started_at, completed_at)
values
  ('f4000000-0000-4000-8000-0000000000c7', 'f4000000-0000-4000-8000-0000000000ff', 'added', 'la-poste', 'unknown',
    'updated', '{"la-poste": "error", "ParcelsApp": "success"}', now() - interval '6 minutes', now() - interval '6 minutes'),
  ('f4000000-0000-4000-8000-0000000000c8', 'f4000000-0000-4000-8000-000000000100', 'added', 'la-poste', 'unknown',
    'updated', '{"la-poste": "not_found", "ParcelsApp": "success"}', now() - interval '6 minutes', now() - interval '6 minutes');
insert into public.tracking_sync_steps (attempt_id, sequence, step, status, details)
values ('f4000000-0000-4000-8000-0000000000c7', 3, 'fetch', 'succeeded',
  '{"lookup_trail": "la-poste direct:ok>direct:rate_limited; ParcelsApp api:ok"}');

-- A carrier the latest check asked is not "not asked": its lookup says how it ended.
do $$
begin
  if (select array_agg(row(tracking_number, why, reason, lane)::text order by tracking_number)
      from private.tracking_gaps where tracking_number in ('GOALS0035', 'GOALS0036'))
      is distinct from array[
        row('GOALS0035', 'adapter rate_limited', 'transport', 'adapters')::text,
        row('GOALS0036', 'adapter not_found', 'adapter refuses', 'adapters')::text] then
    raise exception 'A carrier the latest check asked was misread: %', (select array_agg(row(tracking_number, why, reason, lane)::text)
      from private.tracking_gaps where tracking_number in ('GOALS0035', 'GOALS0036'));
  end if;
end;
$$;

-- phone: routing filed La Poste's failure under transport, but its read asked for the reader's phone digits.
insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at, last_synced_at, carrier_data)
values
  ('f4000000-0000-4000-8000-000000000101', 'f4000000-0000-4000-8000-000000000001', false, 'GOALS0037', 'la-poste',
    'in_transit', 'ok', now() - interval '1 hour', now() - interval '6 minutes',
    '{"tracking_provider": "ParcelsApp", "routing": {"failures": {"la-poste": {"kind": "transport", "count": 1}}}}');
insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, source_carrier, outcome, lookups, started_at, completed_at)
values
  ('f4000000-0000-4000-8000-0000000000c9', 'f4000000-0000-4000-8000-000000000101', 'added', 'la-poste', 'unknown',
    'updated', '{"la-poste": "error", "ParcelsApp": "success"}', now() - interval '6 minutes', now() - interval '6 minutes');
insert into public.tracking_sync_steps (attempt_id, sequence, step, status, details)
values ('f4000000-0000-4000-8000-0000000000c9', 3, 'fetch', 'succeeded', '{"direct_reason": "phone_required"}');

-- An input the carrier asks of the reader is a refusal, whatever kind routing filed it under.
do $$
begin
  if (select row(why, reason, lane)::text from private.tracking_gaps where tracking_number = 'GOALS0037')
      is distinct from row('adapter input_required', 'adapter refuses', 'adapters')::text then
    raise exception 'A carrier asking for the reader''s phone was misread: %',
      (select row(why, reason, lane)::text from private.tracking_gaps where tracking_number = 'GOALS0037');
  end if;
end;
$$;

-- A parcel is stale when its schedule goes 24 h without an answer: each account's parcel below, last answered 30 h ago,
-- adds (parcels, followed, stale). Beside each one Peek leaves alone on purpose stands the same parcel it should answer.
do $$
declare
  today constant date := (now() at time zone 'UTC')::date;
  item record;
  before metrics.goals_daily;
  after metrics.goals_daily;
begin
  for item in
    select * from (values
      (1, 'its carrier had only written steps in advance, taken back since: it has no scan',
        'pending', null::interval, null::jsonb, 'waiting', 'pending', 'scheduled', array[0, 0, 0]),
      (2, 'the same silent carrier, but its scans stand',
        'in_transit', null, null, 'waiting', 'in_transit', 'scheduled', array[1, 1, 1]),
      (3, 'a failed check that stored nothing leaves its scans standing',
        'in_transit', null, null, 'error', 'in_transit', 'scheduled', array[1, 1, 1]),
      (4, 'its reader marked it delivered',
        'in_transit', interval '2 days', null, null, null, null, array[1, 0, 0]),
      (5, 'marked delivered, but its reader asked again today and the carrier failed',
        'in_transit', interval '2 days', null, 'error', 'in_transit', 'opened', array[1, 1, 1]),
      (6, 'its delivery was written in advance for 40 days ago, without a scan since: Peek stopped checking it',
        'in_transit', null, '{"planned": 40, "scan": 45}', null, null, null, array[1, 0, 0]),
      (7, 'written for 20 days ago: still on its schedule',
        'in_transit', null, '{"planned": 20, "scan": 45}', null, null, null, array[1, 1, 1]),
      (8, 'written for 40 days ago, but a real scan came since',
        'in_transit', null, '{"planned": 40, "scan": 35}', null, null, null, array[1, 1, 1])
    ) as listed(n, told, stage, marked, days, outcome, previous, trigger, adds)
  loop
    perform metrics.record_goals(today);
    select * into before from metrics.goals_daily where day = today;
    insert into public.packages (id, user_id, one_off, tracking_number, carrier, current_stage, sync_status, created_at,
      last_synced_at, marked_delivered_at, carrier_data)
    values (('f4000000-0000-4000-8000-00000000020' || item.n)::uuid, 'f4000000-0000-4000-8000-000000000001', false,
      'GOALS004' || item.n, 'xinghe-freight', item.stage, 'ok', now() - interval '60 days', now() - interval '30 hours',
      now() - item.marked,
      case when item.days is null then '{}'::jsonb else jsonb_build_object('routing', jsonb_build_object(
        'last_event_at', now() - make_interval(days => (item.days->>'scan')::int),
        'written_ahead', jsonb_build_object('number', 'GOALS004' || item.n),
        'planned', jsonb_build_object('carriers', jsonb_build_object('xinghe-freight', jsonb_build_array(
          jsonb_build_object('description', 'In transit', 'stage', 'in_transit', 'time', now() - interval '50 days'),
          jsonb_build_object('description', 'Delivered', 'stage', 'delivered',
            'time', now() - make_interval(days => (item.days->>'planned')::int))))))) end);
    -- The insert dates it from now.
    update public.packages set owned_since = now() - interval '60 days'
      where id = ('f4000000-0000-4000-8000-00000000020' || item.n)::uuid;
    insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, source_carrier, outcome,
      selected_stage, started_at, completed_at)
    values (('f4000000-0000-4000-8000-00000000020' || item.n)::uuid, 'scheduled', 'xinghe-freight', 'xinghe-freight',
      'updated', 'in_transit', now() - interval '30 hours', now() - interval '30 hours');
    if item.outcome is not null then
      insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, outcome, previous_stage,
        started_at, completed_at)
      values (('f4000000-0000-4000-8000-00000000020' || item.n)::uuid, item.trigger, 'xinghe-freight', item.outcome,
        item.previous, now() - interval '9 minutes', now() - interval '9 minutes');
    end if;
    perform metrics.record_goals(today);
    select * into after from metrics.goals_daily where day = today;
    if array[after.parcels - before.parcels, after.followed_parcels - before.followed_parcels,
        after.stale_parcels - before.stale_parcels] is distinct from item.adds then
      raise exception 'Miscounted among (parcels, followed, stale), %: % in place of %', item.told,
        array[after.parcels - before.parcels, after.followed_parcels - before.followed_parcels,
          after.stale_parcels - before.stale_parcels], item.adds;
    end if;
  end loop;
end;
$$;

-- Grafana's role reads the counts, not the parcels behind them.
set local role metrics_reader;
select day, parcels, stale_parcels from metrics.goals_daily order by day desc limit 1;
select rank, carrier, reason, lane, parcels, cumulative_percent from metrics.carrier_gaps order by rank limit 1;
select time, scraper, scraper_changed from metrics.releases order by time desc limit 1;
do $$
begin
  perform 1 from private.tracking_gaps;
  raise exception 'Grafana''s role read the parcels of the gap';
exception when insufficient_privilege then null;
end;
$$;
reset role;

rollback;
