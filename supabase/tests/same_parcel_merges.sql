\set ON_ERROR_STOP on
-- One parcel under two numbers: the carrier's one-box answer merges two of an account's parcels into the first added,
-- which keeps the other's scans once each with their receipts, its notes, files and links, and its number; Undo puts
-- the other back as it was and keeps the two apart. Several boxes, two boxes of one shipment and other accounts never
-- merge. Matching scans are only suggested, never on a partial overlap: the owner merges or keeps both.
begin;

insert into auth.users (id, email, is_anonymous) values
  ('5a000000-0000-4000-8000-000000000001', 'same-parcel-owner@example.test', false),
  ('5a000000-0000-4000-8000-000000000002', 'same-parcel-other@example.test', false);

do $$
begin
  -- Every table that holds a parcel's rows is one the merge moves or keeps for Undo, but Peek AI's estimates, which stay
  -- with no parcel when it goes, a lookup's early answer, which no account's parcel has, and a shop's parcel sent
  -- through the API, which has no account either.
  if (select array_agg(distinct conrelid::regclass::text order by conrelid::regclass::text)
      from pg_constraint where confrelid = 'public.packages'::regclass and contype = 'f')
    <> array['api_parcels', 'assistant_added_push_deliveries', 'delivery_emails', 'email_added_push_deliveries', 'handoff_rechecks',
      'package_early_answers', 'package_email_notes', 'package_files', 'package_notes', 'package_twin_numbers', 'parcel_links', 'peek_ai_call_cases',
      'peek_ai_estimates', 'pickup_reminders', 'private.hand_stage_changes', 'private.package_merges', 'private.parcels_kept_apart', 'sync_jobs',
      'tracking_events', 'tracking_routing_signals', 'tracking_sync_attempts'] then
    raise exception 'A table holds parcel rows the same-parcel merge does not know: %', (
      select array_agg(distinct conrelid::regclass::text order by conrelid::regclass::text)
      from pg_constraint where confrelid = 'public.packages'::regclass and contype = 'f');
  end if;
  if has_function_privilege('authenticated', 'public.merge_same_parcels(uuid,jsonb)', 'EXECUTE')
      or has_function_privilege('anon', 'public.undo_parcel_merge(uuid)', 'EXECUTE')
      or has_function_privilege('anon', 'public.merge_suggested_parcel(uuid)', 'EXECUTE')
      or has_function_privilege('authenticated', 'private.merge_same_parcel(uuid,uuid,text,jsonb)', 'EXECUTE')
      or has_function_privilege('authenticated', 'private.undo_same_parcel_merge(uuid)', 'EXECUTE')
      or has_table_privilege('authenticated', 'private.package_merges', 'SELECT') then
    raise exception 'A client may merge on its own or read the merges';
  end if;
end;
$$;

-- A Planzer box and the shipment's composite number, one box listed by both answers: the box was added first.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, carrier_data) values
  ('5a000000-0000-4000-8000-000000000011', '5a000000-0000-4000-8000-000000000001', '1000000000000000000011', 'planzer', '',
    now() - interval '2 days', '{"shipment_number":"7300000001","piece_numbers":["1000000000000000000011"]}'),
  ('5a000000-0000-4000-8000-000000000012', '5a000000-0000-4000-8000-000000000001', '427307300000001', 'planzer', 'Chair',
    now() - interval '1 day', '{"shipment_number":"7300000001","piece_numbers":["1000000000000000000011"]}'),
  -- The same facts on another account: never merged across accounts.
  ('5a000000-0000-4000-8000-000000000021', '5a000000-0000-4000-8000-000000000002', '427307300000001', 'planzer', '',
    now() - interval '1 day', '{"shipment_number":"7300000001","piece_numbers":["1000000000000000000011"]}'),
  -- A shipment of two boxes and one of its boxes, added on its own: never merged.
  ('5a000000-0000-4000-8000-000000000031', '5a000000-0000-4000-8000-000000000001', '427307300000002', 'planzer', '',
    now() - interval '3 days', '{"shipment_number":"7300000002","piece_numbers":["1000000000000000000031","1000000000000000000032"]}'),
  ('5a000000-0000-4000-8000-000000000032', '5a000000-0000-4000-8000-000000000001', '1000000000000000000031', 'planzer', '',
    now() - interval '3 days', '{}'),
  -- Two boxes of one shipment, each answer listing only its own: never merged.
  ('5a000000-0000-4000-8000-000000000041', '5a000000-0000-4000-8000-000000000001', '1000000000000000000041', 'planzer', '',
    now() - interval '4 days', '{"shipment_number":"7300000004","piece_numbers":["1000000000000000000041"]}'),
  ('5a000000-0000-4000-8000-000000000042', '5a000000-0000-4000-8000-000000000001', '1000000000000000000042', 'planzer', '',
    now() - interval '4 days', '{"shipment_number":"7300000004","piece_numbers":["1000000000000000000042"]}');

-- Both answers show the same three scans; the composite's answer has one more of its own.
insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at)
select parcel, 'planzer:' || step, 'in_transit', 'Scan ' || step, timestamptz '2026-11-20 08:00Z' + step * interval '1 hour'
from unnest(array['5a000000-0000-4000-8000-000000000011', '5a000000-0000-4000-8000-000000000012']::uuid[]) parcel,
  generate_series(1, 3) step;
insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at) values
  ('5a000000-0000-4000-8000-000000000012', 'planzer:4', 'out_for_delivery', 'Scan 4', '2026-11-20 12:00Z');
insert into public.push_subscriptions (id, user_id, endpoint, p256dh, auth) values
  ('5a000000-0000-4000-8000-0000000000a1', '5a000000-0000-4000-8000-000000000001', 'https://fcm.googleapis.com/fcm/send/same-parcel', 'k', 'a');
insert into public.push_deliveries (subscription_id, event_id, sent_at)
select '5a000000-0000-4000-8000-0000000000a1', id, now()
from public.tracking_events where package_id = '5a000000-0000-4000-8000-000000000012' and provider_event_id = 'planzer:3';
insert into public.package_notes (package_id, user_id, body) values
  ('5a000000-0000-4000-8000-000000000011', '5a000000-0000-4000-8000-000000000001', 'Box note'),
  ('5a000000-0000-4000-8000-000000000012', '5a000000-0000-4000-8000-000000000001', 'Composite note');
insert into public.package_files (id, package_id, user_id, name, content_type, size) values
  ('5a000000-0000-4000-8000-0000000000f1', '5a000000-0000-4000-8000-000000000012', '5a000000-0000-4000-8000-000000000001',
    'receipt.pdf', 'application/pdf', 100);
insert into public.package_twin_numbers (package_id, user_id, earlier, later) values
  ('5a000000-0000-4000-8000-000000000012', '5a000000-0000-4000-8000-000000000001', 'EARLIER0001', 'LATER00001');
insert into private.parcels_kept_apart (first_id, second_id) values
  ('5a000000-0000-4000-8000-000000000012', '5a000000-0000-4000-8000-000000000031');

do $$
declare
  kept public.packages;
begin
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 1 then
    raise exception 'The box and its shipment did not merge alone';
  end if;
  if exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000012') then
    raise exception 'The later parcel is still there';
  end if;
  if not exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000021') then
    raise exception 'Another account''s parcel merged';
  end if;
  if exists (select 1 from public.packages where id in ('5a000000-0000-4000-8000-000000000031',
      '5a000000-0000-4000-8000-000000000032', '5a000000-0000-4000-8000-000000000041', '5a000000-0000-4000-8000-000000000042')
      and carrier_data ? 'merged_package_id') then
    raise exception 'Several boxes merged';
  end if;
  select * into kept from public.packages where id = '5a000000-0000-4000-8000-000000000011';
  if kept.carrier_data ->> 'merged_package_id' <> '5a000000-0000-4000-8000-000000000012'
      or kept.carrier_data ->> 'merged_tracking_number' <> '427307300000001'
      or kept.carrier_data ->> 'merged_label' <> 'Chair' or kept.carrier_data ->> 'merged_reason' <> 'carrier'
      or kept.carrier_data ->> 'merged_at' is null or kept.label <> 'Chair' then
    raise exception 'The kept parcel does not serve the other''s number and name: %', kept.carrier_data;
  end if;
  if (select count(*) from public.tracking_events where package_id = kept.id and provider_event_id like 'planzer:%') <> 4 then
    raise exception 'The scans are not there once each';
  end if;
  if not exists (select 1 from public.push_deliveries receipt join public.tracking_events e on e.id = receipt.event_id
      where e.package_id = kept.id and e.provider_event_id = 'planzer:3') then
    raise exception 'A scan already announced would be announced again';
  end if;
  if (select body from public.package_notes where package_id = kept.id) <> E'Box note\n\nComposite note' then
    raise exception 'The notes did not join';
  end if;
  if (select package_id from public.package_files where id = '5a000000-0000-4000-8000-0000000000f1') <> kept.id then
    raise exception 'The file did not follow';
  end if;
  if not exists (select 1 from public.package_twin_numbers where package_id = kept.id and earlier = 'EARLIER0001') then
    raise exception 'The twin numbers did not follow';
  end if;
  -- An email naming the other number finds the kept parcel, rather than add it again.
  if (select package_id from public.account_tracking_numbers('5a000000-0000-4000-8000-000000000001', array['427307300000001']))
      is distinct from kept.id then
    raise exception 'The merged number names no parcel';
  end if;
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 0 then
    raise exception 'A merged parcel merged again';
  end if;
end;
$$;

-- Undo: the owner alone, and the parcel comes back as it was.
set local role authenticated;
select set_config('request.jwt.claim.sub', '5a000000-0000-4000-8000-000000000002', true);
do $$
begin
  if public.undo_parcel_merge('5a000000-0000-4000-8000-000000000011') is not null
      or public.dismiss_parcel_merge('5a000000-0000-4000-8000-000000000011') then
    raise exception 'Another account undid or dismissed the merge';
  end if;
end;
$$;
select set_config('request.jwt.claim.sub', '5a000000-0000-4000-8000-000000000001', true);
do $$
begin
  if not public.dismiss_parcel_merge('5a000000-0000-4000-8000-000000000011') then
    raise exception 'The owner could not close the merged line';
  end if;
  if public.undo_parcel_merge('5a000000-0000-4000-8000-000000000011') <> '5a000000-0000-4000-8000-000000000012' then
    raise exception 'The owner could not undo the merge';
  end if;
end;
$$;
reset role;
do $$
declare
  kept public.packages;
  back public.packages;
begin
  select * into kept from public.packages where id = '5a000000-0000-4000-8000-000000000011';
  select * into back from public.packages where id = '5a000000-0000-4000-8000-000000000012';
  if back.id is null or back.label <> 'Chair' or back.created_at <> now() - interval '1 day' then
    raise exception 'The parcel did not come back as it was';
  end if;
  if kept.label <> '' or kept.carrier_data ?| array['merged_package_id', 'merged_dismissed_at'] then
    raise exception 'The kept parcel still holds the merge: % %', kept.label, kept.carrier_data;
  end if;
  if (select count(*) from public.tracking_events where package_id = back.id and provider_event_id like 'planzer:%') <> 4
      or (select count(*) from public.tracking_events where package_id = back.id and provider_event_id = 'app:pending') <> 1
      or (select count(*) from public.tracking_events where package_id = kept.id and provider_event_id like 'planzer:%') <> 3 then
    raise exception 'The scans did not go back';
  end if;
  if not exists (select 1 from public.push_deliveries receipt join public.tracking_events e on e.id = receipt.event_id
      where e.package_id = back.id and e.provider_event_id = 'planzer:3') then
    raise exception 'The receipt did not come back';
  end if;
  if (select body from public.package_notes where package_id = kept.id) <> 'Box note'
      or (select body from public.package_notes where package_id = back.id) <> 'Composite note' then
    raise exception 'The notes did not go back';
  end if;
  if (select package_id from public.package_files where id = '5a000000-0000-4000-8000-0000000000f1') <> back.id
      or not exists (select 1 from public.package_twin_numbers where package_id = back.id)
      or exists (select 1 from public.package_twin_numbers where package_id = kept.id) then
    raise exception 'The file or the twin numbers did not come back';
  end if;
  if not private.parcels_are_kept_apart(back.id, '5a000000-0000-4000-8000-000000000031') then
    raise exception 'A pair the owner kept apart did not come back';
  end if;
  -- Closing the line fenced any check that read the parcel before.
  if kept.sync_revision < 1 then
    raise exception 'Closing the merged line did not fence a running check';
  end if;
  if exists (select 1 from private.package_merges where kept_id = kept.id)
      or not private.parcels_are_kept_apart(kept.id, back.id) then
    raise exception 'The merge is still held, or the two are not kept apart';
  end if;
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 0 then
    raise exception 'Two parcels kept apart merged again';
  end if;
end;
$$;

-- A box number's answer lists only that box: it never vouches for the shipment under its own number. The shipment's
-- answer listing one box does, for a parcel under that box's number.
insert into public.packages (id, user_id, tracking_number, carrier, created_at, carrier_data) values
  ('5a000000-0000-4000-8000-000000000081', '5a000000-0000-4000-8000-000000000001', '1000000000000000000081', 'planzer',
    now() - interval '2 days', '{"shipment_number":"7300000008","piece_numbers":["1000000000000000000081"]}'),
  ('5a000000-0000-4000-8000-000000000082', '5a000000-0000-4000-8000-000000000001', '7300000008', 'planzer',
    now() - interval '1 day', '{}'),
  ('5a000000-0000-4000-8000-000000000091', '5a000000-0000-4000-8000-000000000001', '7300000009', 'planzer',
    now() - interval '2 days', '{"shipment_number":"7300000009","piece_numbers":["1000000000000000000091"]}'),
  ('5a000000-0000-4000-8000-000000000092', '5a000000-0000-4000-8000-000000000001', '1000000000000000000091', 'planzer',
    now() - interval '1 day', '{}');
do $$
begin
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 1 then
    raise exception 'Not one pair merged';
  end if;
  if (select carrier_data ->> 'merged_package_id' from public.packages where id = '5a000000-0000-4000-8000-000000000091')
        is distinct from '5a000000-0000-4000-8000-000000000092'
      or not exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000082') then
    raise exception 'A box''s answer merged its shipment, or the shipment''s one box did not merge';
  end if;
end;
$$;

-- Quickpac's box numbers are read through Planzer's API: a Quickpac box and the Planzer shipment listing it as its one
-- box merge once the server names the two one family, and keep the box's carrier; Undo brings the shipment back under
-- Planzer. Carriers of other adapters never merge, nor a shipment of several boxes across the two.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, carrier_data) values
  ('5a000000-0000-4000-8000-000000000101', '5a000000-0000-4000-8000-000000000001', '440000000000000101', 'quickpac', '',
    now() - interval '2 days', '{"shipment_number":"7300000101","piece_numbers":["440000000000000101"]}'),
  ('5a000000-0000-4000-8000-000000000102', '5a000000-0000-4000-8000-000000000001', '427307300000101', 'planzer', 'Desk',
    now() - interval '1 day', '{"shipment_number":"7300000101","piece_numbers":["440000000000000101"]}'),
  ('5a000000-0000-4000-8000-000000000111', '5a000000-0000-4000-8000-000000000001', '440000000000000111', 'dhl', '',
    now() - interval '2 days', '{"shipment_number":"7300000111","piece_numbers":["440000000000000111"]}'),
  ('5a000000-0000-4000-8000-000000000112', '5a000000-0000-4000-8000-000000000001', '427307300000111', 'planzer', '',
    now() - interval '1 day', '{"shipment_number":"7300000111","piece_numbers":["440000000000000111"]}'),
  ('5a000000-0000-4000-8000-000000000121', '5a000000-0000-4000-8000-000000000001', '427307300000121', 'planzer', '',
    now() - interval '2 days', '{"shipment_number":"7300000121","piece_numbers":["440000000000000121","440000000000000122"]}'),
  ('5a000000-0000-4000-8000-000000000122', '5a000000-0000-4000-8000-000000000001', '440000000000000121', 'quickpac', '',
    now() - interval '1 day', '{}');
do $$
declare
  kept public.packages;
begin
  -- A server that names no family merges under one carrier only.
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 0 then
    raise exception 'Two carriers merged with no family named';
  end if;
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001', '{"quickpac":"planzer"}') <> 1 then
    raise exception 'The Quickpac box and its Planzer shipment did not merge alone';
  end if;
  select * into kept from public.packages where id = '5a000000-0000-4000-8000-000000000101';
  if kept.carrier <> 'quickpac' or kept.carrier_data ->> 'merged_package_id' is distinct from '5a000000-0000-4000-8000-000000000102'
      or kept.carrier_data ->> 'merged_tracking_number' <> '427307300000101' or kept.label <> 'Desk'
      or exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000102') then
    raise exception 'The box did not keep the shipment: % %', kept.carrier, kept.carrier_data;
  end if;
  if exists (select 1 from public.packages where id in ('5a000000-0000-4000-8000-000000000111',
      '5a000000-0000-4000-8000-000000000112', '5a000000-0000-4000-8000-000000000121', '5a000000-0000-4000-8000-000000000122')
      and carrier_data ? 'merged_package_id')
      or (select count(*) from public.packages where id in ('5a000000-0000-4000-8000-000000000111',
      '5a000000-0000-4000-8000-000000000112', '5a000000-0000-4000-8000-000000000121', '5a000000-0000-4000-8000-000000000122')) <> 4 then
    raise exception 'Carriers of other adapters, or a shipment of several boxes, merged';
  end if;
  -- The shipment's number is the box's now: adding it again finds the box, not a second parcel.
  begin
    perform public.create_account_package('5a000000-0000-4000-8000-000000000001', '4273 0730 0000 101', '', 'planzer');
    raise exception 'A merged parcel''s number was added as a second parcel';
  exception when unique_violation then null;
  end;
  if private.undo_same_parcel_merge(kept.id) is distinct from '5a000000-0000-4000-8000-000000000102'
      or (select carrier from public.packages where id = '5a000000-0000-4000-8000-000000000102') <> 'planzer' then
    raise exception 'Undo did not bring the shipment back under Planzer';
  end if;
end;
$$;

-- The other parcel's "delivered" email joins a kept parcel told only that it was ready to collect, so it is not sent
-- again, and Undo gives each parcel its own emails back.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, carrier_data) values
  ('5a000000-0000-4000-8000-000000000131', '5a000000-0000-4000-8000-000000000001', '1000000000000000000131', 'planzer', '',
    now() - interval '2 days', '{"shipment_number":"7300000131","piece_numbers":["1000000000000000000131"]}'),
  ('5a000000-0000-4000-8000-000000000132', '5a000000-0000-4000-8000-000000000001', '427307300000131', 'planzer', '',
    now() - interval '1 day', '{"shipment_number":"7300000131","piece_numbers":["1000000000000000000131"]}');
insert into public.delivery_emails (user_id, package_id, stage, status, sent_at) values
  ('5a000000-0000-4000-8000-000000000001', '5a000000-0000-4000-8000-000000000131', 'ready_for_pickup', 'sent', now()),
  ('5a000000-0000-4000-8000-000000000001', '5a000000-0000-4000-8000-000000000132', 'ready_for_pickup', 'sent', now()),
  ('5a000000-0000-4000-8000-000000000001', '5a000000-0000-4000-8000-000000000132', 'delivered', 'sent', now());
do $$
begin
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 1 then
    raise exception 'The box and its shipment did not merge';
  end if;
  if exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000132') then
    raise exception 'The shipment is still there';
  end if;
  if (select array_agg(stage order by stage) from public.delivery_emails
      where package_id = '5a000000-0000-4000-8000-000000000131') <> array['delivered', 'ready_for_pickup'] then
    raise exception 'The other parcel''s delivered email did not join the kept one';
  end if;
  if private.undo_same_parcel_merge('5a000000-0000-4000-8000-000000000131') is distinct from '5a000000-0000-4000-8000-000000000132' then
    raise exception 'Undo failed';
  end if;
  if (select count(*) from public.delivery_emails where package_id = '5a000000-0000-4000-8000-000000000132') <> 2
      or (select count(*) from public.delivery_emails where package_id = '5a000000-0000-4000-8000-000000000131') <> 1 then
    raise exception 'Undo did not give each parcel its own emails';
  end if;
end;
$$;

-- Whoever was reminded of the last day to collect the other parcel was reminded of the joined one: a merge moves those
-- reminders, but one to a reader the kept parcel has reminded, and Undo gives them all back. A leg link moves them too.
-- One not sent yet goes along only to a parcel that waits until the same day.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, carrier_data) values
  ('5a000000-0000-4000-8000-000000000201', '5a000000-0000-4000-8000-000000000001', '1000000000000000000201', 'planzer', '',
    now() - interval '2 days', '{"shipment_number":"7300000201","piece_numbers":["1000000000000000000201"]}'),
  ('5a000000-0000-4000-8000-000000000202', '5a000000-0000-4000-8000-000000000001', '427307300000201', 'planzer', '',
    now() - interval '1 day', '{"shipment_number":"7300000201","piece_numbers":["1000000000000000000201"]}'),
  ('5a000000-0000-4000-8000-000000000203', '5a000000-0000-4000-8000-000000000001', '990000000000000203', 'swiss-post', '',
    now() - interval '1 day', '{}');
-- `one` and `two` follow the parcels' links.
insert into public.pickup_reminders (package_id, user_id, alert_id, last_day, channel, expires_at, sent_at)
select ('5a000000-0000-4000-8000-000000000' || parcel)::uuid,
  case when reader = 'owner' then '5a000000-0000-4000-8000-000000000001'::uuid end,
  case reader when 'one' then '5a000000-0000-4000-8000-0000000002a1'::uuid when 'two' then '5a000000-0000-4000-8000-0000000002a2'::uuid end,
  current_date + 1, 'push', now() + interval '6 hours', now()
from (values ('201', 'two'), ('202', 'owner'), ('202', 'one'), ('202', 'two'), ('203', 'one')) as told (parcel, reader);
create function pg_temp.reminders()
returns text
language sql
as $$
  select string_agg(coalesce(right(package_id::text, 3), 'none') || ':'
    || case when alert_id is null then 'owner' when right(alert_id::text, 1) = '1' then 'one' else 'two' end, ' '
    order by package_id nulls last, alert_id nulls first)
  from public.pickup_reminders
$$;
do $$
begin
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 1 then
    raise exception 'The box and its shipment did not merge';
  end if;
  if pg_temp.reminders() is distinct from '201:owner 201:one 201:two 203:one none:two' then
    raise exception 'The merge left the reminders at %', pg_temp.reminders();
  end if;
  if private.undo_same_parcel_merge('5a000000-0000-4000-8000-000000000201') is distinct from '5a000000-0000-4000-8000-000000000202' then
    raise exception 'Undo failed';
  end if;
  if pg_temp.reminders() is distinct from '201:two 202:owner 202:one 202:two 203:one' then
    raise exception 'Undo left the reminders at %', pg_temp.reminders();
  end if;
  perform public.link_package_tracking('5a000000-0000-4000-8000-000000000202', '5a000000-0000-4000-8000-000000000203');
  if pg_temp.reminders() is distinct from '201:two 203:owner 203:one 203:two none:one' then
    raise exception 'The leg link left the reminders at %', pg_temp.reminders();
  end if;
end;
$$;
delete from public.packages where id in ('5a000000-0000-4000-8000-000000000201', '5a000000-0000-4000-8000-000000000203');
delete from public.pickup_reminders;

-- The box waits a day longer than its shipment, whose owner's reminder is queued: it stays behind, so that the owner is
-- reminded of the box's own day.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, current_stage, carrier_data)
select ('5a000000-0000-4000-8000-000000000' || parcel)::uuid, '5a000000-0000-4000-8000-000000000001', number, carrier, '',
  now() - age, 'ready_for_pickup', data || jsonb_build_object('collect_by', (current_date + days)::text)
from (values
  ('211', '1000000000000000000211', 'planzer', interval '2 days', 2, '{"shipment_number":"7300000211","piece_numbers":["1000000000000000000211"]}'::jsonb),
  ('212', '427307300000211', 'planzer', interval '1 day', 1, '{"shipment_number":"7300000211","piece_numbers":["1000000000000000000211"]}'),
  ('213', '990000000000000213', 'swiss-post', interval '1 day', 1, '{}'),
  ('214', '990000000000000214', 'swiss-post', interval '1 day', 1, '{}')) as waits (parcel, number, carrier, age, days, data);
insert into public.pickup_reminders (package_id, user_id, alert_id, last_day, channel, expires_at, sent_at) values
  ('5a000000-0000-4000-8000-000000000212', '5a000000-0000-4000-8000-000000000001', null, current_date + 1, 'push', now() + interval '6 hours', null),
  ('5a000000-0000-4000-8000-000000000212', null, '5a000000-0000-4000-8000-0000000002a1', current_date + 1, 'push', now() + interval '6 hours', now()),
  ('5a000000-0000-4000-8000-000000000214', '5a000000-0000-4000-8000-000000000001', null, current_date + 1, 'push', now() + interval '6 hours', null);
do $$
begin
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 1 then
    raise exception 'The waiting box and its shipment did not merge';
  end if;
  if pg_temp.reminders() is distinct from '211:one 214:owner none:owner' then
    raise exception 'The merge of another last day left the reminders at %', pg_temp.reminders();
  end if;
  if not exists (select 1 from public.pickup_reminder_readers(false)
      where package_id = '5a000000-0000-4000-8000-000000000211' and user_id = '5a000000-0000-4000-8000-000000000001') then
    raise exception 'A reminder never sent keeps the owner from the joined parcel''s own';
  end if;
  if private.undo_same_parcel_merge('5a000000-0000-4000-8000-000000000211') is distinct from '5a000000-0000-4000-8000-000000000212' then
    raise exception 'Undo failed';
  end if;
  if pg_temp.reminders() is distinct from '212:owner 212:one 214:owner' then
    raise exception 'Undo of another last day left the reminders at %', pg_temp.reminders();
  end if;
  perform public.link_package_tracking('5a000000-0000-4000-8000-000000000212', '5a000000-0000-4000-8000-000000000213');
  if pg_temp.reminders() is distinct from '213:owner 213:one 214:owner' then
    raise exception 'The leg link to the same last day left the reminders at %', pg_temp.reminders();
  end if;
  perform public.link_package_tracking('5a000000-0000-4000-8000-000000000214', '5a000000-0000-4000-8000-000000000211');
  if pg_temp.reminders() is distinct from '213:owner 213:one none:owner' then
    raise exception 'The leg link to another last day left the reminders at %', pg_temp.reminders();
  end if;
end;
$$;
delete from public.packages where id in ('5a000000-0000-4000-8000-000000000211', '5a000000-0000-4000-8000-000000000213');
delete from public.pickup_reminders;

-- One queued for the same last day goes with the merge, and Undo gives it back.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, current_stage, carrier_data)
select ('5a000000-0000-4000-8000-000000000' || parcel)::uuid, '5a000000-0000-4000-8000-000000000001', number, 'planzer', '',
  now() - age, 'ready_for_pickup', jsonb_build_object('shipment_number', '7300000221',
    'piece_numbers', jsonb_build_array('1000000000000000000221'), 'collect_by', (current_date + 1)::text)
from (values ('221', '1000000000000000000221', interval '2 days'), ('222', '427307300000221', interval '1 day')) as waits (parcel, number, age);
insert into public.pickup_reminders (package_id, user_id, alert_id, last_day, channel, expires_at, sent_at) values
  ('5a000000-0000-4000-8000-000000000222', '5a000000-0000-4000-8000-000000000001', null, current_date + 1, 'push', now() + interval '6 hours', null);
do $$
begin
  if public.merge_same_parcels('5a000000-0000-4000-8000-000000000001') <> 1 then
    raise exception 'The two numbers that wait until one day did not merge';
  end if;
  if pg_temp.reminders() is distinct from '221:owner' then
    raise exception 'The merge of one last day left the reminders at %', pg_temp.reminders();
  end if;
  if private.undo_same_parcel_merge('5a000000-0000-4000-8000-000000000221') is distinct from '5a000000-0000-4000-8000-000000000222'
      or pg_temp.reminders() is distinct from '222:owner' then
    raise exception 'Undo of one last day left the reminders at %', pg_temp.reminders();
  end if;
end;
$$;
delete from public.packages where id in ('5a000000-0000-4000-8000-000000000221', '5a000000-0000-4000-8000-000000000222');
delete from public.pickup_reminders;

-- Scans alone: two parcels with the same three scans are suggested to each other; one whose four scans overlap
-- another's by three only is not; one whose three scans are all among another's five is.
insert into public.packages (id, user_id, tracking_number, carrier, created_at) values
  ('5a000000-0000-4000-8000-000000000051', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL51', 'dhl', now() - interval '3 days'),
  ('5a000000-0000-4000-8000-000000000052', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL52', 'dhl', now() - interval '2 days'),
  ('5a000000-0000-4000-8000-000000000061', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL61', 'ups', now() - interval '3 days'),
  ('5a000000-0000-4000-8000-000000000062', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL62', 'ups', now() - interval '2 days'),
  ('5a000000-0000-4000-8000-000000000071', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL71', 'hermes', now() - interval '2 days'),
  ('5a000000-0000-4000-8000-000000000072', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL72', 'hermes', now() - interval '3 days');
insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at)
select parcel, 'x:' || parcel || step, 'in_transit', 'Step ' || step,
  timestamptz '2026-11-21 08:00Z' + step * interval '1 hour' + (case when parcel::text like '%2' then interval '20 seconds' else interval '0' end)
from unnest(array['5a000000-0000-4000-8000-000000000051', '5a000000-0000-4000-8000-000000000052']::uuid[]) parcel,
  generate_series(1, 3) step;
insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at)
select parcel, 'x:' || parcel || step, 'in_transit', 'Step ' || step, timestamptz '2026-11-21 08:00Z' + step * interval '1 hour'
from (values ('5a000000-0000-4000-8000-000000000061'::uuid, array[1, 2, 3, 4]), ('5a000000-0000-4000-8000-000000000062'::uuid, array[1, 2, 3, 5]),
  ('5a000000-0000-4000-8000-000000000071'::uuid, array[1, 2, 3, 4, 5]), ('5a000000-0000-4000-8000-000000000072'::uuid, array[2, 3, 4])) as parcels(parcel, steps),
  unnest(steps) step;
do $$
begin
  perform public.merge_same_parcels('5a000000-0000-4000-8000-000000000001');
  if (select carrier_data ->> 'same_parcel_as' from public.packages where id = '5a000000-0000-4000-8000-000000000051')
      is distinct from '5a000000-0000-4000-8000-000000000052'
    or (select carrier_data ->> 'same_parcel_as' from public.packages where id = '5a000000-0000-4000-8000-000000000052')
      is distinct from '5a000000-0000-4000-8000-000000000051' then
    raise exception 'The same scans were not suggested on both';
  end if;
  if exists (select 1 from public.packages where id in ('5a000000-0000-4000-8000-000000000061',
      '5a000000-0000-4000-8000-000000000062') and carrier_data ? 'same_parcel_as') then
    raise exception 'A partial overlap was suggested';
  end if;
  if (select carrier_data ->> 'same_parcel_as' from public.packages where id = '5a000000-0000-4000-8000-000000000072')
      is distinct from '5a000000-0000-4000-8000-000000000071' then
    raise exception 'Scans all among another''s were not suggested';
  end if;
  if exists (select 1 from public.packages where id in ('5a000000-0000-4000-8000-000000000031',
      '5a000000-0000-4000-8000-000000000032', '5a000000-0000-4000-8000-000000000041', '5a000000-0000-4000-8000-000000000042',
      '5a000000-0000-4000-8000-000000000011', '5a000000-0000-4000-8000-000000000012') and carrier_data ? 'same_parcel_as') then
    raise exception 'Boxes of one shipment, or two parcels kept apart, were suggested';
  end if;
end;
$$;

set local role authenticated;
do $$
begin
  if not public.keep_parcels_apart('5a000000-0000-4000-8000-000000000051') then
    raise exception 'The owner could not keep both';
  end if;
  -- The later added holds every scan of the first and more: it keeps tracking.
  if public.merge_suggested_parcel('5a000000-0000-4000-8000-000000000071') <> '5a000000-0000-4000-8000-000000000071' then
    raise exception 'The parcel with more scans did not keep tracking';
  end if;
end;
$$;
reset role;
do $$
begin
  if exists (select 1 from public.packages where id in ('5a000000-0000-4000-8000-000000000051',
      '5a000000-0000-4000-8000-000000000052') and carrier_data ? 'same_parcel_as') then
    raise exception 'Parcels kept apart are still suggested';
  end if;
  if exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000072')
      or (select carrier_data ->> 'merged_reason' from public.packages where id = '5a000000-0000-4000-8000-000000000071') <> 'scans'
      or (select created_at from public.packages where id = '5a000000-0000-4000-8000-000000000071') <> now() - interval '3 days' then
    raise exception 'The suggested merge did not happen';
  end if;
end;
$$;

-- A leg link of a parcel holding a merge carries the merge to the linked parcel: its number and Undo stay, and Undo
-- keeps what the link brought, the delivery leg's earlier start and its muting.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, notifications_muted) values
  ('5a000000-0000-4000-8000-000000000193', '5a000000-0000-4000-8000-000000000001', '990000000000000193', 'swiss-post',
    'Desk', now() - interval '5 days', true);
set local role service_role;
do $$ begin perform public.link_package_tracking('5a000000-0000-4000-8000-000000000091', '5a000000-0000-4000-8000-000000000193'); end $$;
reset role;
do $$
declare
  linked public.packages;
begin
  select * into linked from public.packages where id = '5a000000-0000-4000-8000-000000000193';
  if exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000091')
      or linked.carrier_data ->> 'original_package_id' is distinct from '5a000000-0000-4000-8000-000000000091'
      or linked.carrier_data ->> 'merged_package_id' is distinct from '5a000000-0000-4000-8000-000000000092'
      or linked.carrier_data ->> 'merged_tracking_number' is distinct from '1000000000000000000091'
      or (select kept_id from private.package_merges where absorbed_id = '5a000000-0000-4000-8000-000000000092')
        is distinct from linked.id then
    raise exception 'The leg link did not carry the merge: %', linked.carrier_data;
  end if;
  if private.undo_same_parcel_merge(linked.id) is distinct from '5a000000-0000-4000-8000-000000000092' then
    raise exception 'The carried merge could not be undone';
  end if;
  select * into linked from public.packages where id = '5a000000-0000-4000-8000-000000000193';
  if linked.carrier_data ? 'merged_package_id' or linked.created_at <> now() - interval '5 days'
      or not linked.notifications_muted or linked.carrier_data ->> 'original_package_id' is null
      or not exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000092') then
    raise exception 'Undo after the link lost what the link brought: % %', linked.created_at, linked.notifications_muted;
  end if;
end;
$$;

-- Undo refuses while the number was added again.
insert into public.packages (user_id, tracking_number, carrier) values
  ('5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL72', 'hermes');
set local role authenticated;
do $$
begin
  perform public.undo_parcel_merge('5a000000-0000-4000-8000-000000000071');
  raise exception 'Undo put back a number added again';
exception when unique_violation then
  null;
end;
$$;
reset role;

-- When the delivery leg holds a merge of its own, the earlier leg's is undone first: its parcel comes back on its own.
delete from public.packages where user_id = '5a000000-0000-4000-8000-000000000001' and tracking_number = 'SAMEPARCEL72'
  and id <> '5a000000-0000-4000-8000-000000000072';
insert into public.packages (id, user_id, tracking_number, carrier, carrier_data) values
  ('5a000000-0000-4000-8000-000000000173', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL173', 'dhl',
    '{"merged_package_id":"5a000000-0000-4000-8000-000000000174"}');
insert into private.package_merges (kept_id, absorbed_id, user_id, reason, snapshot) values
  ('5a000000-0000-4000-8000-000000000173', '5a000000-0000-4000-8000-000000000174', '5a000000-0000-4000-8000-000000000001',
    'carrier', '{"kept":{}}');
set local role service_role;
do $$ begin perform public.link_package_tracking('5a000000-0000-4000-8000-000000000071', '5a000000-0000-4000-8000-000000000173'); end $$;
reset role;
do $$
begin
  if exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000071')
      or not exists (select 1 from public.packages where id = '5a000000-0000-4000-8000-000000000072')
      or exists (select 1 from private.package_merges where absorbed_id = '5a000000-0000-4000-8000-000000000072')
      or (select absorbed_id from private.package_merges where kept_id = '5a000000-0000-4000-8000-000000000173')
        is distinct from '5a000000-0000-4000-8000-000000000174'
      or (select carrier_data ->> 'merged_package_id' from public.packages where id = '5a000000-0000-4000-8000-000000000173')
        is distinct from '5a000000-0000-4000-8000-000000000174' then
    raise exception 'The earlier leg''s merge was not undone before the link, or the delivery leg''s changed';
  end if;
end;
$$;


-- After a leg link, Undo of the delivery leg's merge gives the other parcel its email note back and keeps the earlier
-- leg's on the linked parcel.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at) values
  ('5a000000-0000-4000-8000-000000000141', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL141', 'planzer', '', now() - interval '2 days'),
  ('5a000000-0000-4000-8000-000000000142', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL142', 'planzer', '', now() - interval '1 day'),
  ('5a000000-0000-4000-8000-000000000143', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL143', 'dhl', '', now() - interval '3 days');
insert into public.package_email_notes (package_id, user_id, note) values
  ('5a000000-0000-4000-8000-000000000142', '5a000000-0000-4000-8000-000000000001', '{"item":"Lamp"}'),
  ('5a000000-0000-4000-8000-000000000143', '5a000000-0000-4000-8000-000000000001', '{"item":"Desk"}');
do $$
begin
  if not private.merge_same_parcel('5a000000-0000-4000-8000-000000000141', '5a000000-0000-4000-8000-000000000142', 'carrier') then
    raise exception 'The two did not merge';
  end if;
  if (select note ->> 'item' from public.package_email_notes where package_id = '5a000000-0000-4000-8000-000000000141')
        is distinct from 'Lamp' then
    raise exception 'The merge did not take the other parcel''s email note';
  end if;
end;
$$;
set local role service_role;
do $$ begin perform public.link_package_tracking('5a000000-0000-4000-8000-000000000143', '5a000000-0000-4000-8000-000000000141'); end $$;
reset role;
do $$
begin
  if private.undo_same_parcel_merge('5a000000-0000-4000-8000-000000000141') is distinct from '5a000000-0000-4000-8000-000000000142' then
    raise exception 'The merge could not be undone after the link';
  end if;
  if (select note ->> 'item' from public.package_email_notes where package_id = '5a000000-0000-4000-8000-000000000142')
        is distinct from 'Lamp'
      or (select note ->> 'item' from public.package_email_notes where package_id = '5a000000-0000-4000-8000-000000000141')
        is distinct from 'Desk' then
    raise exception 'Undo after the link did not give each parcel its email note';
  end if;
end;
$$;

-- The shop's name, its number and the order's link with the stage it gave go with the parcel, unless the kept one has
-- its own; Undo gives them back, and leaves the shop the owner named since. A leg link carries them too, into the merge
-- the linked parcel holds.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, shop_name) values
  ('5a000000-0000-4000-8000-000000000181', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL181', 'planzer', '', now() - interval '4 days', null),
  ('5a000000-0000-4000-8000-000000000182', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL182', 'planzer', '', now() - interval '3 days', 'Lamp shop'),
  ('5a000000-0000-4000-8000-000000000183', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL183', 'planzer', '', now() - interval '4 days', 'Own shop'),
  ('5a000000-0000-4000-8000-000000000184', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL184', 'planzer', '', now() - interval '3 days', 'Other shop'),
  ('5a000000-0000-4000-8000-000000000185', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL185', 'dhl', '', now() - interval '5 days', 'Desk shop'),
  ('5a000000-0000-4000-8000-000000000186', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL186', 'dhl', '', now() - interval '5 days', 'Rug shop'),
  ('5a000000-0000-4000-8000-000000000187', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL187', 'planzer', '', now() - interval '1 day', null),
  ('5a000000-0000-4000-8000-000000000188', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL188', 'dhl', '', now() - interval '6 days', null),
  ('5a000000-0000-4000-8000-000000000189', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL189', 'dhl', '', now() - interval '5 days', 'Sofa shop'),
  ('5a000000-0000-4000-8000-00000000018a', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL18A', 'planzer', '', now() - interval '1 day', null);
insert into public.shop_waits (id, user_id, platform, link, expires_at, followed_at, numbers, numbers_at) values
  ('5a000000-0000-4000-8000-0000000001a2', '5a000000-0000-4000-8000-000000000001', 'shopify', 'https://example.test/orders/182', null, now(), array['SAMEPARCEL182'], now()),
  ('5a000000-0000-4000-8000-0000000001a3', '5a000000-0000-4000-8000-000000000001', 'shopify', 'https://example.test/orders/183', null, now(), array['SAMEPARCEL183'], now()),
  ('5a000000-0000-4000-8000-0000000001a4', '5a000000-0000-4000-8000-000000000001', 'shopify', 'https://example.test/orders/184', null, now(), array['SAMEPARCEL184'], now()),
  ('5a000000-0000-4000-8000-0000000001a5', '5a000000-0000-4000-8000-000000000001', 'shopify', 'https://example.test/orders/185', null, now(), array['SAMEPARCEL185'], now());
update public.packages set shop_wait_id = '5a000000-0000-4000-8000-0000000001a2', shop_stage = 'shipped', shop_stage_at = '2026-12-20T08:00:00Z',
  shop_number = 'SHOPNUMBER182' where id = '5a000000-0000-4000-8000-000000000182';
update public.packages set shop_wait_id = '5a000000-0000-4000-8000-0000000001a3' where id = '5a000000-0000-4000-8000-000000000183';
update public.packages set shop_wait_id = '5a000000-0000-4000-8000-0000000001a4', shop_stage = 'delivered', shop_stage_at = '2026-12-20T09:00:00Z'
  where id = '5a000000-0000-4000-8000-000000000184';
update public.packages set shop_wait_id = '5a000000-0000-4000-8000-0000000001a5', shop_stage = 'preparing', shop_stage_at = '2026-12-20T10:00:00Z'
  where id = '5a000000-0000-4000-8000-000000000185';
create function pg_temp.shop(p_id uuid) returns text language sql as $$
  select concat_ws('|', coalesce(shop_name, '-'), coalesce(shop_number, '-'), coalesce(right(shop_wait_id::text, 3), '-'), coalesce(shop_stage, '-'),
    coalesce(to_char(shop_stage_at at time zone 'UTC', 'HH24'), '-')) from public.packages where id = p_id
$$;
do $$
declare
  first constant uuid := '5a000000-0000-4000-8000-000000000181';
  second constant uuid := '5a000000-0000-4000-8000-000000000182';
  own constant uuid := '5a000000-0000-4000-8000-000000000183';
  other constant uuid := '5a000000-0000-4000-8000-000000000184';
begin
  if not private.merge_same_parcel(first, second, 'carrier') or not private.merge_same_parcel(own, other, 'carrier') then
    raise exception 'The parcels with shops did not merge';
  end if;
  if pg_temp.shop(first) <> 'Lamp shop|SHOPNUMBER182|1a2|shipped|08' then
    raise exception 'The merge lost the other parcel''s shop: %', pg_temp.shop(first);
  end if;
  if pg_temp.shop(own) <> 'Own shop|-|1a3|-|-' then
    raise exception 'The merge changed the kept parcel''s own shop: %', pg_temp.shop(own);
  end if;
  -- The order's link stays with the parcel it went to.
  perform public.attach_shop_link_parcels(now() + interval '2 days');
  if not exists (select 1 from public.shop_waits where id = '5a000000-0000-4000-8000-0000000001a2') then
    raise exception 'The merged parcel''s order link was forgotten';
  end if;
  perform private.undo_same_parcel_merge(first);
  if pg_temp.shop(first) <> '-|-|-|-|-' or pg_temp.shop(second) <> 'Lamp shop|SHOPNUMBER182|1a2|shipped|08' then
    raise exception 'Undo did not give the shop back: %, %', pg_temp.shop(first), pg_temp.shop(second);
  end if;
  -- The shop the owner named since stays.
  delete from private.parcels_kept_apart where first in (first_id, second_id);
  perform private.merge_same_parcel(first, second, 'carrier');
  update public.packages set shop_name = 'Named since' where id = first;
  perform private.undo_same_parcel_merge(first);
  if pg_temp.shop(first) <> 'Named since|-|-|-|-' then
    raise exception 'Undo took the shop the owner named: %', pg_temp.shop(first);
  end if;
  -- For the leg links: a merge on the delivery leg, and one on the earlier leg.
  perform private.merge_same_parcel('5a000000-0000-4000-8000-000000000188', '5a000000-0000-4000-8000-000000000189', 'carrier');
  update public.packages set shop_name = null where id = first;
  delete from private.parcels_kept_apart where first in (first_id, second_id);
  perform private.merge_same_parcel(first, second, 'carrier');
end;
$$;
set local role service_role;
do $$
begin
  perform public.link_package_tracking('5a000000-0000-4000-8000-000000000185', '5a000000-0000-4000-8000-000000000181');
  perform public.link_package_tracking('5a000000-0000-4000-8000-000000000186', '5a000000-0000-4000-8000-000000000187');
  perform public.link_package_tracking('5a000000-0000-4000-8000-000000000188', '5a000000-0000-4000-8000-00000000018a');
end;
$$;
reset role;
do $$
declare
  merged constant uuid := '5a000000-0000-4000-8000-000000000181';
  plain constant uuid := '5a000000-0000-4000-8000-000000000187';
  carried constant uuid := '5a000000-0000-4000-8000-00000000018a';
begin
  if pg_temp.shop(plain) <> 'Rug shop|-|-|-|-' then
    raise exception 'The leg link lost the earlier leg''s shop: %', pg_temp.shop(plain);
  end if;
  if pg_temp.shop(merged) <> 'Lamp shop|SHOPNUMBER182|1a2|shipped|08' then
    raise exception 'The leg link changed the delivery leg''s shop: %', pg_temp.shop(merged);
  end if;
  -- Undo gives the merged parcel's shop back, and the linked parcel keeps the earlier leg's.
  perform private.undo_same_parcel_merge(merged);
  if pg_temp.shop(merged) <> 'Desk shop|-|1a5|preparing|10' or pg_temp.shop('5a000000-0000-4000-8000-000000000182') <> 'Lamp shop|SHOPNUMBER182|1a2|shipped|08' then
    raise exception 'Undo after the link did not give each parcel its shop: %', pg_temp.shop(merged);
  end if;
  if pg_temp.shop(carried) <> 'Sofa shop|-|-|-|-' then
    raise exception 'The leg link lost the shop the earlier leg''s merge brought: %', pg_temp.shop(carried);
  end if;
  perform private.undo_same_parcel_merge(carried);
  if pg_temp.shop(carried) <> '-|-|-|-|-' or pg_temp.shop('5a000000-0000-4000-8000-000000000189') <> 'Sofa shop|-|-|-|-' then
    raise exception 'Undo after a carried merge did not give the shop back: %', pg_temp.shop(carried);
  end if;
end;
$$;

-- The merged parcel's own order link, which its kept parcel did not take, went with the day: Undo puts the parcel back
-- without it.
do $$
begin
  if exists (select 1 from public.shop_waits where id = '5a000000-0000-4000-8000-0000000001a4') then
    raise exception 'The link of the merged parcel is still there: this proves nothing';
  end if;
  if private.undo_same_parcel_merge('5a000000-0000-4000-8000-000000000183') is distinct from '5a000000-0000-4000-8000-000000000184' then
    raise exception 'A merge whose order link went could not be undone';
  end if;
  if pg_temp.shop('5a000000-0000-4000-8000-000000000184') <> 'Other shop|-|-|delivered|09'
      or pg_temp.shop('5a000000-0000-4000-8000-000000000183') <> 'Own shop|-|1a3|-|-' then
    raise exception 'Undo without the order link gave %', pg_temp.shop('5a000000-0000-4000-8000-000000000184');
  end if;
end;
$$;

-- "Mark as delivered" goes with the parcel, but not over a scan the other one brings from after the mark; Undo gives it back.
insert into public.packages (id, user_id, tracking_number, carrier, label, created_at, marked_delivered_at) values
  ('5a000000-0000-4000-8000-0000000001b1', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL1B1', 'planzer', '', now() - interval '9 days', now() - interval '2 days'),
  ('5a000000-0000-4000-8000-0000000001b2', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL1B2', 'planzer', '', now() - interval '8 days', null),
  ('5a000000-0000-4000-8000-0000000001b3', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL1B3', 'planzer', '', now() - interval '9 days', null),
  ('5a000000-0000-4000-8000-0000000001b4', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL1B4', 'planzer', '', now() - interval '8 days', now() - interval '2 days'),
  ('5a000000-0000-4000-8000-0000000001b5', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL1B5', 'dhl', '', now() - interval '9 days', null),
  ('5a000000-0000-4000-8000-0000000001b6', '5a000000-0000-4000-8000-000000000001', 'SAMEPARCEL1B6', 'planzer', '', now() - interval '8 days', now() - interval '2 days');
insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at, created_at) values
  -- Dated and stored after the mark of the parcel it joins.
  ('5a000000-0000-4000-8000-0000000001b2', 'planzer:new', 'in_transit', 'Departed', now() - interval '1 day', now() - interval '1 day'),
  ('5a000000-0000-4000-8000-0000000001b5', 'dhl:new', 'in_transit', 'Departed', now() - interval '1 day', now() - interval '1 day'),
  -- Before the other parcel's mark, or dated after it but stored before it.
  ('5a000000-0000-4000-8000-0000000001b3', 'planzer:old', 'in_transit', 'Departed', now() - interval '3 days', now() - interval '3 days'),
  ('5a000000-0000-4000-8000-0000000001b3', 'planzer:ahead', 'in_transit', 'Expected', now() + interval '1 day', now() - interval '3 days');
create function pg_temp.marked(p_id uuid) returns boolean language sql as $$ select marked_delivered_at is not null from public.packages where id = p_id $$;
do $$
begin
  if not private.merge_same_parcel('5a000000-0000-4000-8000-0000000001b1', '5a000000-0000-4000-8000-0000000001b2', 'carrier')
      or not private.merge_same_parcel('5a000000-0000-4000-8000-0000000001b3', '5a000000-0000-4000-8000-0000000001b4', 'carrier') then
    raise exception 'The marked parcels did not merge';
  end if;
  if pg_temp.marked('5a000000-0000-4000-8000-0000000001b1') then
    raise exception 'A scan the merge brought from after the mark left it';
  end if;
  if not pg_temp.marked('5a000000-0000-4000-8000-0000000001b3') then
    raise exception 'The merge lost the other parcel''s mark';
  end if;
  perform private.undo_same_parcel_merge('5a000000-0000-4000-8000-0000000001b3');
  if pg_temp.marked('5a000000-0000-4000-8000-0000000001b3') or not pg_temp.marked('5a000000-0000-4000-8000-0000000001b4') then
    raise exception 'Undo did not give the mark back';
  end if;
end;
$$;
set local role service_role;
do $$ begin perform public.link_package_tracking('5a000000-0000-4000-8000-0000000001b5', '5a000000-0000-4000-8000-0000000001b6'); end $$;
reset role;
do $$
begin
  if pg_temp.marked('5a000000-0000-4000-8000-0000000001b6') then
    raise exception 'A scan the leg link brought from after the mark left it';
  end if;
end;
$$;

-- Both parcels shared: the merge keeps the kept parcel's link and stops the other's, which Undo shares again with its
-- alerts, unless the owner has stopped sharing since, even when they shared the parcel anew.
insert into public.packages (id, user_id, tracking_number, carrier, label)
select ('5a000000-0000-4000-8000-0000000001' || parcel)::uuid, '5a000000-0000-4000-8000-000000000001',
  'SAMEPARCEL1' || upper(parcel), 'planzer', ''
from unnest(array['ca', 'cb', 'da', 'db', 'ea', 'eb']) parcel;
insert into public.parcel_links (id, package_id, created_by, created_at)
select 'mergeUndoe' || parcel, ('5a000000-0000-4000-8000-0000000001' || parcel)::uuid,
  '5a000000-0000-4000-8000-000000000001', now() - interval '1 day'
from unnest(array['ca', 'cb', 'da', 'db', 'ea', 'eb']) parcel;
insert into public.parcel_link_alerts (link_id, endpoint, p256dh, auth, locale, preset)
select 'mergeUndoe' || parcel, 'https://push.example.test/' || parcel, 'key', 'auth', 'en', 'all'
from unnest(array['cb', 'db', 'eb']) parcel;
create function pg_temp.live_links() returns text language sql as $$
  select string_agg(right(id, 2), ' ' order by id) from public.parcel_links where shared and id like 'mergeUndoe%'
$$;
do $$
begin
  if not private.merge_same_parcel('5a000000-0000-4000-8000-0000000001ca', '5a000000-0000-4000-8000-0000000001cb', 'carrier')
      or not private.merge_same_parcel('5a000000-0000-4000-8000-0000000001da', '5a000000-0000-4000-8000-0000000001db', 'carrier')
      or not private.merge_same_parcel('5a000000-0000-4000-8000-0000000001ea', '5a000000-0000-4000-8000-0000000001eb', 'carrier') then
    raise exception 'The shared parcels did not merge';
  end if;
  if pg_temp.live_links() is distinct from 'ca da ea' then
    raise exception 'The merges left % shared', pg_temp.live_links();
  end if;
end;
$$;
set local role authenticated;
do $$
begin
  if not public.stop_owned_package_share('5a000000-0000-4000-8000-0000000001da')
      or not public.stop_owned_package_share('5a000000-0000-4000-8000-0000000001ea')
      or not (public.share_owned_package('5a000000-0000-4000-8000-0000000001ea') ->> 'created')::boolean then
    raise exception 'The owner could not stop sharing, or share anew';
  end if;
end;
$$;
reset role;
-- Shared anew after the merge, which this one transaction gives the same time.
update public.parcel_links set id = 'mergeUndoeec', created_at = now() + interval '1 minute'
where package_id = '5a000000-0000-4000-8000-0000000001ea' and shared;
do $$
declare
  alerts text;
begin
  perform private.undo_same_parcel_merge('5a000000-0000-4000-8000-0000000001ca');
  perform private.undo_same_parcel_merge('5a000000-0000-4000-8000-0000000001da');
  perform private.undo_same_parcel_merge('5a000000-0000-4000-8000-0000000001ea');
  select string_agg(right(link_id, 2), ' ' order by link_id) into alerts
  from public.parcel_link_alerts where link_id like 'mergeUndoe%';
  if pg_temp.live_links() is distinct from 'ca cb ec' or alerts is distinct from 'cb' then
    raise exception 'Undo left % shared, with alerts on %', pg_temp.live_links(), alerts;
  end if;
  if exists (select 1 from public.parcel_links where id in ('mergeUndoedb', 'mergeUndoeeb')
      and package_id <> ('5a000000-0000-4000-8000-0000000001' || right(id, 2))::uuid) then
    raise exception 'A stopped link did not go back to its parcel';
  end if;
end;
$$;

rollback;
