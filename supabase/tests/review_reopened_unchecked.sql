-- Followed parcels for the hourly review's "Followed parcels not checked for 24 h" section (ops/review/signals.sql,
-- read by scripts/test-migrations.sh), against the current time as that section reads it.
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
    'in_transit', 'ok', now() - interval '27 hours');

update public.packages set carrier_data = jsonb_build_object('routing', jsonb_build_object(
    'planned', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx', jsonb_build_array(
      jsonb_build_object('time', to_char(now() - interval '40 days', 'YYYY-MM-DD"T"10:00:00"+08:00"'), 'description', 'Delivered', 'stage', 'delivered')))),
    'written_ahead', jsonb_build_object('number', tracking_number, 'carriers', jsonb_build_object('speedx',
      jsonb_build_array(to_char(now() - interval '40 days', 'YYYY-MM-DD"T"10:00:00"+08:00"')))),
    'last_event_at', case when tracking_number = 'EXAMPLEREOPEN05' then now() - interval '5 days' else now() - interval '50 days' end))
where id in ('19000000-0000-0000-0000-000000006204', '19000000-0000-0000-0000-000000006205');

insert into private.hand_stage_changes (package_id, changed_at, from_stage, to_stage, fix)
values
  ('19000000-0000-0000-0000-000000006201', now() - interval '10 minutes', 'delivered', 'ready_for_pickup', 'stored-scan replay'),
  ('19000000-0000-0000-0000-000000006202', now() - interval '2 hours', 'delivered', 'ready_for_pickup', 'stored-scan replay');

commit;
