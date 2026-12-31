-- "Last day to collect is tomorrow": the readers handed to the server, the notification or the email each gets, one
-- reminder per parcel and reader, and none for a parcel that stopped waiting.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email, is_anonymous)
select ('43200000-0000-4000-8000-00000000000' || n)::uuid, 'pickup-reminder-' || n || '@example.com', false from generate_series(1, 4) n;

-- 1 has a browser and a phone, 2 has neither and takes the emails, 3 has neither and takes nothing, 4 follows a link of
-- 1's parcel and the same parcel in an account of its own.
insert into public.packages (id, user_id, tracking_number, carrier, label, current_stage, carrier_data, one_off) values
  ('43200000-0000-4000-8000-000000000011', '43200000-0000-4000-8000-000000000001', 'REMINDERTEST1', 'dhl', 'New trainers', 'ready_for_pickup',
    jsonb_build_object('collect_by', to_char((now() at time zone 'UTC') + interval '1 day', 'YYYY-MM-DD'), 'pickup_point', E'Example Kiosk\n1 Example Street'), false),
  ('43200000-0000-4000-8000-000000000012', '43200000-0000-4000-8000-000000000002', 'REMINDERTEST2', 'dhl', 'Lamp', 'ready_for_pickup',
    jsonb_build_object('collect_by', to_char((now() at time zone 'UTC') + interval '1 day', 'YYYY-MM-DD')), false),
  ('43200000-0000-4000-8000-000000000013', '43200000-0000-4000-8000-000000000003', 'REMINDERTEST3', 'dhl', '', 'ready_for_pickup',
    jsonb_build_object('collect_by', to_char((now() at time zone 'UTC') + interval '1 day', 'YYYY-MM-DD')), false),
  ('43200000-0000-4000-8000-000000000014', null, 'REMINDERTEST4', 'dhl', '', 'ready_for_pickup',
    jsonb_build_object('collect_by', to_char((now() at time zone 'UTC') + interval '1 day', 'YYYY-MM-DD'), 'pickup_point', 'Example Kiosk'), true),
  ('43200000-0000-4000-8000-000000000015', '43200000-0000-4000-8000-000000000001', 'REMINDERTEST5', 'dhl', 'Far off', 'ready_for_pickup',
    jsonb_build_object('collect_by', to_char((now() at time zone 'UTC') + interval '5 days', 'YYYY-MM-DD')), false),
  ('43200000-0000-4000-8000-000000000016', '43200000-0000-4000-8000-000000000001', 'REMINDERTEST6', 'dhl', 'No such day', 'ready_for_pickup',
    '{"collect_by": "2026-02-31"}', false),
  ('43200000-0000-4000-8000-000000000017', '43200000-0000-4000-8000-000000000004', 'REMINDERTEST4', 'dhl', '', 'in_transit', '{}', false),
  -- On its way to the point its carrier already names: nobody is reminded of it before it waits there.
  ('43200000-0000-4000-8000-000000000019', '43200000-0000-4000-8000-000000000001', 'REMINDERTEST7', 'dhl', 'On its way', 'out_for_delivery',
    jsonb_build_object('collect_by', to_char((now() at time zone 'UTC') + interval '1 day', 'YYYY-MM-DD'), 'pickup_point', E'Example Kiosk\n1 Example Street'), false);
insert into public.push_subscriptions (id, user_id, endpoint, p256dh, auth, locale) values
  ('43200000-0000-4000-8000-000000000021', '43200000-0000-4000-8000-000000000001', 'https://fcm.googleapis.com/fcm/send/reminder-1', 'public-key', 'auth-secret', 'fr'),
  ('43200000-0000-4000-8000-000000000022', '43200000-0000-4000-8000-000000000004', 'https://fcm.googleapis.com/fcm/send/reminder-4', 'public-key', 'auth-secret', 'en');
insert into public.native_push_devices (id, user_id, token, environment, transport, locale) values
  ('43200000-0000-4000-8000-000000000031', '43200000-0000-4000-8000-000000000001', repeat('c7', 32), 'production', 'apns', 'de');
insert into public.notification_preferences (user_id, timezone, timezone_chosen, email_on_delivery, email_enabled_at) values
  ('43200000-0000-4000-8000-000000000001', 'Europe/Paris', true, true, now()),
  ('43200000-0000-4000-8000-000000000002', 'Europe/Zurich', false, true, now());
insert into public.tracking_events (package_id, provider_event_id, stage, description, location, occurred_at) values
  ('43200000-0000-4000-8000-000000000011', 'reminder:1', 'ready_for_pickup', 'Ready', 'Bern', now() - interval '3 days'),
  ('43200000-0000-4000-8000-000000000011', 'reminder:2', 'ready_for_pickup', 'Ready', 'Basel', now() - interval '2 days');
insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, source_carrier, outcome, current_step, selected_stage, started_at, completed_at, anomaly_codes) values
  ('43200000-0000-4000-8000-000000000011', 'scheduled', 'dhl', 'dhl', 'unchanged', 'complete', 'ready_for_pickup', now() - interval '20 minutes', now() - interval '19 minutes', '{}'),
  ('43200000-0000-4000-8000-000000000011', 'reminder', 'dhl', 'dhl', 'waiting', 'complete', null, now() - interval '5 minutes', now() - interval '4 minutes', '{}'),
  ('43200000-0000-4000-8000-000000000012', 'scheduled', 'dhl', 'dhl', 'unchanged', 'complete', 'ready_for_pickup', now() - interval '20 minutes', now() - interval '19 minutes', '{fallback_without_progress}');

insert into public.parcel_links (id, package_id, owner_key_hash, shared, gift) values
  ('reminderhnkA', '43200000-0000-4000-8000-000000000014', repeat('a', 64), true, false);
insert into public.parcel_link_alerts (id, link_id, endpoint, p256dh, auth, locale, preset, owner, timezone) values
  ('43200000-0000-4000-8000-000000000041', 'reminderhnkA', 'https://fcm.googleapis.com/fcm/send/link-viewer', 'k', 'a', 'pl', 'important', false, 'Europe/Warsaw'),
  ('43200000-0000-4000-8000-000000000042', 'reminderhnkA', 'https://fcm.googleapis.com/fcm/send/link-owner', 'k', 'a', 'en', 'all', true, null),
  ('43200000-0000-4000-8000-000000000043', 'reminderhnkA', 'https://fcm.googleapis.com/fcm/send/link-day', 'k', 'a', 'en', 'delivery', false, null),
  ('43200000-0000-4000-8000-000000000044', 'reminderhnkA', 'https://fcm.googleapis.com/fcm/send/reminder-4', 'k', 'a', 'en', 'all', false, null);

do $$
declare
  trainers constant uuid := '43200000-0000-4000-8000-000000000011';
  lamp constant uuid := '43200000-0000-4000-8000-000000000012';
  silent constant uuid := '43200000-0000-4000-8000-000000000013';
  lookup constant uuid := '43200000-0000-4000-8000-000000000014';
  mirror constant uuid := '43200000-0000-4000-8000-000000000018';
  viewer constant uuid := '43200000-0000-4000-8000-000000000041';
  owner constant uuid := '43200000-0000-4000-8000-000000000042';
  tomorrow constant date := (now() at time zone 'UTC')::date + 1;
  later constant timestamptz := now() + interval '6 hours';
  found_readers text;
  reader record;
  claimed jsonb[];
  delivery jsonb;
  email jsonb;
  fn text;
begin
  foreach fn in array array[
    'public.pickup_reminder_readers(boolean)', 'public.queue_pickup_reminder(uuid,uuid,date,timestamptz,boolean)',
    'public.claim_pickup_reminder_push(boolean,boolean,integer,boolean,boolean,boolean)',
    'public.finish_pickup_reminder_push(uuid,uuid,boolean)', 'public.claim_last_day_email(integer,integer)',
    'public.record_email_follow(boolean)'
  ] loop
    if has_function_privilege('anon', fn, 'EXECUTE') or has_function_privilege('authenticated', fn, 'EXECUTE')
        or not has_function_privilege('service_role', fn, 'EXECUTE') then
      raise exception '% has the wrong grants', fn;
    end if;
  end loop;
  if has_table_privilege('authenticated', 'public.pickup_reminders', 'SELECT')
      or has_table_privilege('authenticated', 'public.pickup_reminder_push_deliveries', 'SELECT') then
    raise exception 'The reminders are readable outside the service';
  end if;

  -- The readers: an account by its notifications, else by its emails where the server sends them; a link's alerts whose
  -- preset covers the pickup, except on a browser whose own account has the parcel.
  select string_agg(right(r.package_id::text, 2) || coalesce(':' || right(r.alert_id::text, 2), ''), ' ' order by r.package_id, r.alert_id)
    into found_readers from public.pickup_reminder_readers(true) r where r.package_id::text like '43200000%';
  if found_readers is distinct from '11 12 14:41 14:42' then raise exception 'The wrong readers: %', found_readers; end if;
  if exists (select 1 from public.pickup_reminder_readers(false) r where r.package_id = lamp) then
    raise exception 'An account is reminded by an email this server does not send';
  end if;
  select * into reader from public.pickup_reminder_readers(true) r where r.package_id = trainers;
  if reader.last_day <> tomorrow or reader.timezone <> 'Europe/Paris' or reader.ready_at > now() - interval '2 days 12 hours'
      or reader.asked_at < now() - interval '6 minutes' or reader.answered_at not between now() - interval '20 minutes' and now() - interval '18 minutes' then
    raise exception 'A reader lacks what decides its reminder: %', reader;
  end if;
  select * into reader from public.pickup_reminder_readers(true) r where r.package_id = lamp;
  if reader.timezone is not null or reader.answered_at is not null then
    raise exception 'A zone never chosen, or an answer without the carrier''s progress, was taken: %', reader;
  end if;
  -- An answer counts by who gave it, whoever's data is saved: a universal provider's only once the carrier, which said
  -- that the parcel waits, has given none for three hours.
  insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, source_carrier, outcome, current_step, selected_stage, started_at, completed_at) values
    (trainers, 'reminder', 'dhl', 'unknown', 'unchanged', 'complete', 'ready_for_pickup', now() - interval '3 minutes', now() - interval '2 minutes');
  if (select r.answered_at from public.pickup_reminder_readers(true) r where r.package_id = trainers) > now() - interval '18 minutes' then
    raise exception 'A provider''s answer was taken for the carrier''s';
  end if;
  update public.packages set carrier_data = carrier_data || '{"tracking_provider": "Example"}' where id = trainers;
  if (select r.answered_at from public.pickup_reminder_readers(true) r where r.package_id = trainers) is distinct from now() - interval '19 minutes' then
    raise exception 'The carrier''s answer was lost to a provider''s saved data';
  end if;
  update public.packages set carrier_data = carrier_data - 'tracking_provider' where id = trainers;
  -- An answer of the carrier with another stage is an answer too.
  update public.tracking_sync_attempts set started_at = now() - interval '2 days', completed_at = now() - interval '2 days'
    where package_id = trainers and source_carrier = 'dhl' and outcome = 'unchanged';
  insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, source_carrier, outcome, current_step, selected_stage, started_at, completed_at) values
    (trainers, 'scheduled', 'dhl', 'dhl', 'updated', 'complete', 'in_transit', now() - interval '61 minutes', now() - interval '1 hour');
  if (select r.answered_at from public.pickup_reminder_readers(true) r where r.package_id = trainers) is not null then
    raise exception 'A provider''s answer counted within three hours of the carrier''s';
  end if;
  update public.tracking_sync_attempts set started_at = now() - interval '4 hours', completed_at = now() - interval '4 hours'
    where package_id = trainers and selected_stage = 'in_transit';
  if (select r.answered_at from public.pickup_reminder_readers(true) r where r.package_id = trainers) is distinct from now() - interval '2 minutes' then
    raise exception 'A carrier that stopped answering silenced the reminder';
  end if;
  update public.tracking_sync_attempts set selected_stage = 'in_transit' where package_id = trainers and source_carrier = 'dhl' and outcome = 'unchanged';
  if (select r.answered_at from public.pickup_reminder_readers(true) r where r.package_id = trainers) is not null then
    raise exception 'A provider''s answer counted for a carrier that never said that the parcel waits';
  end if;

  -- By notification, once per parcel, to each browser and phone; the email that is on as well is not sent.
  if public.queue_pickup_reminder(trainers, null, tomorrow + 1, later, true) is not null then
    raise exception 'A parcel was reminded of a day it does not wait until';
  end if;
  if public.queue_pickup_reminder(trainers, null, tomorrow, now() - interval '1 minute', true) is not null then
    raise exception 'A reminder was queued after its time';
  end if;
  if public.queue_pickup_reminder(trainers, null, tomorrow, later, true) is distinct from 'push' then
    raise exception 'An account with notifications was not reminded by one';
  end if;
  if public.queue_pickup_reminder(trainers, null, tomorrow, later, true) is not null then
    raise exception 'A parcel was reminded twice';
  end if;
  if (select count(*) from public.pickup_reminder_push_deliveries) <> 2 then raise exception 'The wrong notifications were queued'; end if;
  claimed := array(select public.claim_pickup_reminder_push(true, false));
  if cardinality(claimed) <> 1 then raise exception 'A browser server claimed the wrong notifications: %', claimed; end if;
  delivery := claimed[1];
  if delivery ->> 'label' <> 'New trainers' or delivery ->> 'locale' <> 'fr' or delivery ->> 'location' <> 'Basel'
      or delivery ->> 'pickup_point' not like 'Example Kiosk%' or delivery ->> 'alert_id' is not null
      or delivery ->> 'endpoint' <> 'https://fcm.googleapis.com/fcm/send/reminder-1' then
    raise exception 'A claim lacks what the notification says: %', delivery;
  end if;
  perform public.finish_pickup_reminder_push((delivery ->> 'id')::uuid, (delivery ->> 'lease_token')::uuid, true);
  if (select sent_at from public.pickup_reminders where package_id = trainers) is null then raise exception 'A sent reminder is not known as sent'; end if;

  -- Collected meanwhile, archived, marked as delivered, or muted: the phone's waits no longer.
  update public.packages set current_stage = 'delivered' where id = trainers;
  if exists (select public.claim_pickup_reminder_push(true, true)) then raise exception 'A collected parcel was reminded'; end if;
  update public.packages set current_stage = 'ready_for_pickup', marked_delivered_at = now() where id = trainers;
  if exists (select public.claim_pickup_reminder_push(true, true)) then raise exception 'A parcel marked as delivered was reminded'; end if;
  update public.packages set marked_delivered_at = null, notifications_muted = true where id = trainers;
  if exists (select public.claim_pickup_reminder_push(true, true)) then raise exception 'A muted parcel was reminded'; end if;
  update public.packages set notifications_muted = false where id = trainers;
  -- During quiet hours it waits; after them it goes.
  update public.notification_preferences set timezone = 'UTC', quiet_hours_start = ((now() at time zone 'UTC') - interval '1 hour')::time,
    quiet_hours_end = ((now() at time zone 'UTC') + interval '1 hour')::time where user_id = '43200000-0000-4000-8000-000000000001';
  if exists (select public.claim_pickup_reminder_push(true, true)) then raise exception 'A reminder went out during quiet hours'; end if;
  update public.notification_preferences set timezone = 'Europe/Paris', quiet_hours_start = null, quiet_hours_end = null where user_id = '43200000-0000-4000-8000-000000000001';
  claimed := array(select public.claim_pickup_reminder_push(true, true));
  if cardinality(claimed) <> 1 or claimed[1] ->> 'transport' <> 'apns' then raise exception 'The phone was not reminded: %', claimed; end if;
  perform public.finish_pickup_reminder_push((claimed[1] ->> 'id')::uuid, (claimed[1] ->> 'lease_token')::uuid, false);
  update public.pickup_reminders set expires_at = now() where package_id = trainers;
  perform public.claim_pickup_reminder_push(true, true);
  if (select count(*) from public.pickup_reminder_push_deliveries) <> 1 then raise exception 'A reminder past its time was kept'; end if;

  -- A link's alerts: without the parcel's name, and with its place for the owner's own alone.
  if public.queue_pickup_reminder(lookup, viewer, tomorrow, later, true) is distinct from 'push'
      or public.queue_pickup_reminder(lookup, owner, tomorrow, later, true) is distinct from 'push'
      or public.queue_pickup_reminder(lookup, null, tomorrow, later, true) is not null
      or public.queue_pickup_reminder(lookup, '43200000-0000-4000-8000-000000000043', tomorrow, later, true) is not null
      or public.queue_pickup_reminder(lookup, '43200000-0000-4000-8000-000000000044', tomorrow, later, true) is not null
      or public.queue_pickup_reminder(trainers, viewer, tomorrow, later, true) is not null then
    raise exception 'The wrong alerts of a link were reminded';
  end if;
  -- Its notifications turned off in the account that keeps it: its own alert is quiet, someone it was shared with isn't.
  update public.packages set notifications_muted = true where id = lookup;
  if (select array_agg(alert.id) from public.parcel_link_alerts alert join public.parcel_links link on link.id = alert.link_id
      join public.packages package on package.id = link.package_id
      where alert.link_id = 'reminderhnkA' and private.link_alert_reminds(alert, link, package)) is distinct from array[viewer] then
    raise exception 'A muted parcel''s own alert was reminded, or its viewer was not';
  end if;
  update public.packages set notifications_muted = false where id = lookup;
  update public.parcel_links set gift = true where id = 'reminderhnkA';
  claimed := array(select public.claim_pickup_reminder_push(true, true));
  if cardinality(claimed) <> 1 or claimed[1] ->> 'alert_id' <> owner::text or claimed[1] ->> 'pickup_point' <> 'Example Kiosk' then
    raise exception 'A gift was told to the wrong people: %', claimed;
  end if;
  update public.parcel_links set gift = false where id = 'reminderhnkA';
  claimed := array(select public.claim_pickup_reminder_push(true, true));
  if cardinality(claimed) <> 1 or claimed[1] ->> 'alert_id' <> viewer::text or claimed[1] ->> 'pickup_point' is not null
      or claimed[1] ->> 'location' is not null or claimed[1] ->> 'label' is not null or claimed[1] ->> 'link_id' <> 'reminderhnkA' then
    raise exception 'A link''s viewer was told more than its page tells: %', claimed;
  end if;

  -- By email, for an account without notifications: claimed once, again after a failure, within the day's allowances.
  if public.queue_pickup_reminder(lamp, null, tomorrow, later, true) is distinct from 'email' then
    raise exception 'An account with emails alone was not reminded by one';
  end if;
  if public.queue_pickup_reminder(silent, null, tomorrow, later, true) is not null then
    raise exception 'An account with neither was reminded';
  end if;
  if not exists (select 1 from metrics.last_days_to_collect where last_day = tomorrow and reminder = 'email_unsent' and outcome = 'waiting') then
    raise exception 'An email due and not sent is not counted';
  end if;
  -- One nobody sent in time is never sent.
  update public.pickup_reminders set created_at = now() - interval '2 hours' where package_id = lamp;
  if jsonb_array_length(public.claim_last_day_email(5, 100) -> 'send') <> 0 then raise exception 'A reminder was emailed hours late'; end if;
  update public.pickup_reminders set created_at = now() where package_id = lamp;
  email := public.claim_last_day_email(5, 100);
  if email #>> '{send,0,package_id}' <> lamp::text or email #>> '{send,0,stage}' <> 'last_day' or email #>> '{send,0,event_id}' is not null then
    raise exception 'The reminder was not handed out as an email: %', email;
  end if;
  if jsonb_array_length(public.claim_last_day_email(5, 100) -> 'send') <> 0 then raise exception 'An email was handed out twice'; end if;
  perform public.finish_delivery_email((email #>> '{send,0,id}')::uuid, 'failed', 'smtp');
  update public.delivery_emails set claimed_at = now() - interval '16 minutes' where package_id = lamp;
  update public.packages set current_stage = 'delivered' where id = lamp;
  if jsonb_array_length(public.claim_last_day_email(5, 100) -> 'send') <> 0 then raise exception 'A collected parcel was emailed about'; end if;
  update public.packages set current_stage = 'ready_for_pickup' where id = lamp;
  email := public.claim_last_day_email(5, 100);
  if jsonb_array_length(email -> 'send') <> 1 or (select attempts from public.delivery_emails where package_id = lamp) <> 2 then
    raise exception 'A failed email was not tried again: %', email;
  end if;
  perform public.finish_delivery_email((email #>> '{send,0,id}')::uuid, 'sent');
  if not exists (select 1 from metrics.last_days_to_collect where last_day = tomorrow and reminder = 'email')
      or exists (select 1 from metrics.last_days_to_collect where last_day = tomorrow and reminder = 'email_unsent') then
    raise exception 'An emailed reminder is not counted as one';
  end if;
  delete from public.delivery_emails where package_id = lamp;
  if (public.claim_last_day_email(0, 100) ->> 'account_cap')::integer <> 1
      or (select status || ':' || reason from public.delivery_emails where package_id = lamp) <> 'skipped:account_cap' then
    raise exception 'The account''s allowance was not kept';
  end if;

  -- Reminded and deleted, a parcel leaves another that waits until the same day to its own reminder; added again, it is
  -- not reminded of that day again.
  insert into public.packages (id, user_id, tracking_number, carrier, current_stage, carrier_data)
  values (mirror, '43200000-0000-4000-8000-000000000002', 'REMINDERTEST7', 'dhl', 'ready_for_pickup', jsonb_build_object('collect_by', tomorrow::text));
  update public.packages set owned_since = now() - interval '2 days' where id = mirror;
  delete from public.packages where id = lamp;
  if not exists (select 1 from public.pickup_reminder_readers(true) r where r.package_id = mirror) then
    raise exception 'A deleted parcel''s reminder silenced another parcel''s';
  end if;
  insert into public.packages (id, user_id, tracking_number, carrier, current_stage, carrier_data)
  values (lamp, '43200000-0000-4000-8000-000000000002', 'REMINDERTEST2', 'dhl', 'ready_for_pickup', jsonb_build_object('collect_by', tomorrow::text));
  if exists (select 1 from public.pickup_reminder_readers(true) r where r.package_id = lamp) then
    raise exception 'A parcel added again is reminded again';
  end if;

  -- The follows of a reminder count among the day's.
  perform public.record_email_follow();
  perform public.record_email_follow(true);
  if (select last_day_follows from metrics.email_follows where day = (now() at time zone 'UTC')::date) <> 1 then
    raise exception 'A reminder''s follow was not counted apart';
  end if;

  -- The dashboard's counts: when the parcel was collected, on its account's clock (Paris).
  if (select parcels from metrics.last_days_to_collect where last_day = tomorrow and reminder = 'notification') is distinct from 1
      or not exists (select 1 from metrics.last_days_to_collect where last_day = tomorrow and reminder = 'notification' and outcome = 'waiting') then
    raise exception 'A reminded parcel that still waits is not counted';
  end if;
  insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at) values (trainers, 'reminder:3', 'delivered', 'Collected', now());
  update public.packages set current_stage = 'delivered' where id = trainers;
  for reader in select * from (values
    ((tomorrow - 1 + time '09:59') at time zone 'Europe/Paris', 'before'), ((tomorrow - 1 + time '10:00') at time zone 'Europe/Paris', 'in_time'),
    ((tomorrow + time '23:59') at time zone 'Europe/Paris', 'in_time'), ((tomorrow + 1 + time '00:00') at time zone 'Europe/Paris', 'late')
  ) as collection (at, outcome) loop
    update public.tracking_events set occurred_at = reader.at where provider_event_id = 'reminder:3';
    if not exists (select 1 from metrics.last_days_to_collect where last_day = tomorrow and reminder = 'notification' and outcome = reader.outcome) then
      raise exception 'A parcel collected at % is not counted %', reader.at, reader.outcome;
    end if;
  end loop;
end;
$$;

rollback;
