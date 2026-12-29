-- Followed parcels for the hourly review's "Followed parcels not checked two hours past their turn" section
-- (ops/review/signals.sql, read by scripts/test-migrations.sh), against the current time as that section reads it.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000062', 'review-reopened@example.test');

insert into public.packages (id, user_id, tracking_number, carrier, current_stage, sync_status, last_synced_at)
values
  -- Delivered a week ago, then reopened by the stored-scan replay ten minutes ago: its check is coming.
  ('19000000-0000-0000-0000-000000006201', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN01', 'speedx',
    'ready_for_pickup', 'ok', now() - interval '7 days'),
  -- Reopened two hours ago and still not checked: listed.
  ('19000000-0000-0000-0000-000000006202', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN02', 'speedx',
    'ready_for_pickup', 'ok', now() - interval '7 days'),
  -- On its way and not checked for two days, with no hand fix: listed.
  ('19000000-0000-0000-0000-000000006203', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN03', 'speedx',
    'in_transit', 'ok', now() - interval '2 days'),
  -- Its carrier wrote its delivery 40 days ago and no real scan came since: Peek stopped checking it on schedule.
  ('19000000-0000-0000-0000-000000006204', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN04', 'speedx',
    'in_transit', 'ok', now() - interval '2 days'),
  -- Its written delivery passed 40 days ago too, but a real scan came five days ago: still on the schedule, listed.
  ('19000000-0000-0000-0000-000000006205', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN05', 'speedx',
    'in_transit', 'ok', now() - interval '2 days'),
  -- Checked once a day, its check due an hour ago and still waiting for a busy run: not listed.
  ('19000000-0000-0000-0000-000000006206', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN06', 'speedx',
    'in_transit', 'ok', now() - interval '25 hours'),
  -- Its daily check three hours late: listed.
  ('19000000-0000-0000-0000-000000006207', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN07', 'speedx',
    'in_transit', 'ok', now() - interval '27 hours'),
  -- Its written delivery passed 30 days and an hour ago, five minutes after its last real scan: Peek stopped checking it.
  ('19000000-0000-0000-0000-000000006208', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN08', 'speedx',
    'in_transit', 'ok', now() - interval '2 days'),
  -- The same delivery five hours short of its 30 days: still on the schedule, listed.
  ('19000000-0000-0000-0000-000000006209', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN09', 'speedx',
    'in_transit', 'ok', now() - interval '2 days'),
  -- The last scheduled run found it late, as one did 20 minutes before, and no check has come since: listed as due.
  ('19000000-0000-0000-0000-000000006210', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN10', 'speedx',
    'in_transit', 'ok', now() - interval '3 hours'),
  -- Those runs found this one late too, and the last one checked it: not listed.
  ('19000000-0000-0000-0000-000000006211', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN11', 'speedx',
    'in_transit', 'ok', now() - interval '1 minute'),
  -- Only the runs before found this one late, and the last one didn't: not listed.
  ('19000000-0000-0000-0000-000000006212', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN12', 'speedx',
    'in_transit', 'ok', now() - interval '3 hours'),
  -- Only the last two runs found this one late, as a cadence that quickened at a restart reads: not listed.
  ('19000000-0000-0000-0000-000000006213', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN13', 'speedx',
    'in_transit', 'ok', now() - interval '3 hours'),
  -- Its delivery written without a zone passed over 30 days ago, on the day of its last real scan: Peek stopped checking it.
  ('19000000-0000-0000-0000-000000006214', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN14', 'speedx',
    'in_transit', 'ok', now() - interval '27 hours'),
  -- Steps that read as no date, or in no list, stop nothing and fail nothing: listed.
  ('19000000-0000-0000-0000-000000006215', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN15', 'speedx',
    'in_transit', 'ok', now() - interval '2 days'),
  ('19000000-0000-0000-0000-000000006216', '19000000-0000-0000-0000-000000000062', 'EXAMPLEREOPEN16', 'speedx',
    'in_transit', 'ok', now() - interval '2 days');

update public.packages set carrier_data = jsonb_build_object('routing', jsonb_build_object(
    'planned', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx', jsonb_build_array(
      jsonb_build_object('time', to_char(now() - interval '40 days', 'YYYY-MM-DD"T"10:00:00"+08:00"'), 'description', 'Delivered', 'stage', 'delivered')))),
    'written_ahead', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx',
      jsonb_build_array(to_char(now() - interval '40 days', 'YYYY-MM-DD"T"10:00:00"+08:00"')))),
    'last_event_at', case when tracking_number = 'EXAMPLEREOPEN05' then now() - interval '5 days' else now() - interval '50 days' end))
where id in ('19000000-0000-0000-0000-000000006204', '19000000-0000-0000-0000-000000006205');

update public.packages as package set carrier_data = jsonb_build_object('routing', jsonb_build_object(
    'planned', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx', jsonb_build_array(
      jsonb_build_object('time', written.at, 'description', 'Delivered', 'stage', 'delivered')))),
    'written_ahead', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx', jsonb_build_array(written.at))),
    'last_event_at', written.at - interval '5 minutes'))
from (values ('19000000-0000-0000-0000-000000006208'::uuid, now() - interval '30 days 1 hour'),
  ('19000000-0000-0000-0000-000000006209', now() - interval '29 days 19 hours')) as written(id, at)
where package.id = written.id;

update public.packages set carrier_data = jsonb_build_object('routing', jsonb_build_object(
    'planned', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx', jsonb_build_array(
      jsonb_build_object('local_time', to_char(now() - interval '30 days', 'YYYY-MM-DD"T03:00:00"'), 'description', 'Delivered', 'stage', 'delivered')))),
    'written_ahead', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx', jsonb_build_array('03:00'))),
    'last_event_at', date_trunc('day', now() - interval '30 days')))
where id = '19000000-0000-0000-0000-000000006214';
update public.packages set carrier_data = jsonb_build_object('routing', jsonb_build_object(
    'planned', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx', jsonb_build_array(
      jsonb_build_object('time', '2026-02-30T10:00:00Z', 'stage', 'delivered'), jsonb_build_object('local_time', '2026-02-30', 'stage', 'delivered')))),
    'written_ahead', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx', jsonb_build_array('10:00')))))
where id = '19000000-0000-0000-0000-000000006215';
update public.packages set carrier_data = jsonb_build_object('routing', jsonb_build_object('planned', '[]'::jsonb,
    'written_ahead', jsonb_build_object('number', tracking_number, 'carriers', '[]'::jsonb)))
where id = '19000000-0000-0000-0000-000000006216';

insert into public.sync_jobs (kind, state, started_at, completed_at, result)
values
  ('scheduled', 'succeeded', now() - interval '25 minutes', now() - interval '23 minutes',
    '{"checked": 20, "late_parcels": ["19000000-0000-0000-0000-000000006210", "19000000-0000-0000-0000-000000006211", "19000000-0000-0000-0000-000000006212"]}'),
  ('scheduled', 'succeeded', now() - interval '5 minutes', now() - interval '3 minutes',
    '{"checked": 20, "late_parcels": ["19000000-0000-0000-0000-000000006212", "19000000-0000-0000-0000-000000006213"]}'),
  ('scheduled', 'succeeded', now() - interval '2 minutes', now() - interval '30 seconds',
    '{"checked": 20, "late_parcels": ["19000000-0000-0000-0000-000000006210", "19000000-0000-0000-0000-000000006211", "19000000-0000-0000-0000-000000006213"]}');

insert into private.hand_stage_changes (package_id, changed_at, from_stage, to_stage, fix)
values
  ('19000000-0000-0000-0000-000000006201', now() - interval '10 minutes', 'delivered', 'ready_for_pickup', 'stored-scan replay'),
  ('19000000-0000-0000-0000-000000006202', now() - interval '2 hours', 'delivered', 'ready_for_pickup', 'stored-scan replay');

commit;
