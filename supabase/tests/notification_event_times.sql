\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email)
values ('97000000-0000-0000-0000-000000000001', 'notification-times@example.invalid');
set local role service_role;
insert into public.packages (id, user_id, tracking_number, carrier, current_stage)
values ('97000000-0000-0000-0000-000000000002',
  '97000000-0000-0000-0000-000000000001', '1Z999AA10123456784', 'ups', 'out_for_delivery');

insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, subscribed_at)
values ('97000000-0000-0000-0000-000000000001',
  'https://fcm.googleapis.com/fcm/send/notification-times', 'test-key', 'test-auth', '2000-01-01');
insert into public.native_push_devices (user_id, token, environment, subscribed_at)
values ('97000000-0000-0000-0000-000000000001', repeat('97', 32), 'development', '2000-01-01');

insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, raw_data)
select '97000000-0000-0000-0000-000000000002', 'out_for_delivery', source.name,
  '2026-09-07T12:32:00Z', source.name, source.raw_data
from (values
  ('timed', '{"time":"2026-09-07T12:32:00Z"}'::jsonb),
  ('local-time', '{"time":"07.09.2026 14:32"}'::jsonb),
  ('date-only', '{"time":"2026-09-07"}'::jsonb),
  ('observed', '{"time":"2026-09-07T12:32:00Z","observed_without_provider_timestamp":true}'::jsonb),
  ('missing-time', '{}'::jsonb)
) as source(name, raw_data);

do $$
declare
  queue text;
  total integer;
  precise integer;
  mismatches integer;
begin
  foreach queue in array array['pending_push_notifications', 'pending_native_push_notifications'] loop
    execute format('select count(*), count(*) filter (where event_has_time),
      count(*) filter (where event_has_time is distinct from (description in (''timed'', ''local-time''))) from public.%I
      where package_id = %L', queue, '97000000-0000-0000-0000-000000000002')
      into total, precise, mismatches;
    if total <> 5 or precise <> 2 or mismatches <> 0 then
      raise exception '% lost event precision: % total, % precise', queue, total, precise;
    end if;
    if has_table_privilege('authenticated', 'public.' || queue, 'SELECT')
        or has_table_privilege('anon', 'public.' || queue, 'SELECT') then
      raise exception '% exposes private notification data', queue;
    end if;
  end loop;
end;
$$;

-- Each queue carries the scan's time as its source wrote it, and whether the account chose a time zone:
-- a delivery is told on the scan's clock when it did not.
do $$
declare
  queue text;
  written integer;
begin
  foreach queue in array array['pending_push_notifications', 'pending_native_push_notifications'] loop
    execute format('select count(*) from public.%I as pending
      where package_id = %L and timezone_chosen is false and event_time is not distinct from
        (select raw_data ->> ''time'' from public.tracking_events where id = pending.event_id)',
      queue, '97000000-0000-0000-0000-000000000002') into written;
    if written <> 5 then
      raise exception '% lost the scan''s clock or the account''s choice: % of 5', queue, written;
    end if;
  end loop;
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'pending_parcel_link_alerts' and column_name = 'event_time'
  ) then
    raise exception 'Link alerts lost the scan''s clock';
  end if;
end;
$$;
insert into public.notification_preferences (user_id, timezone)
values ('97000000-0000-0000-0000-000000000001', 'America/Los_Angeles');
do $$
begin
  if (select count(*) from public.pending_push_notifications
      where package_id = '97000000-0000-0000-0000-000000000002' and timezone_chosen
        and timezone = 'America/Los_Angeles') <> 5
     or (select count(*) from public.pending_native_push_notifications
      where package_id = '97000000-0000-0000-0000-000000000002' and timezone_chosen) <> 5 then
    raise exception 'The queues missed the time zone the account chose';
  end if;
end;
$$;
delete from public.notification_preferences where user_id = '97000000-0000-0000-0000-000000000001';

-- A save without a zone (the apps' clock and units) chooses none, and a later one keeps the zone a save sent.
reset role;
select set_config('request.jwt.claim.sub', '97000000-0000-0000-0000-000000000001', true);
do $$
declare
  chosen integer;
begin
  perform public.patch_owned_notification_preferences(false, p_clock => '12');
  select count(*) filter (where timezone_chosen) into chosen from (
    select timezone_chosen from public.pending_push_notifications where package_id = '97000000-0000-0000-0000-000000000002'
    union all select timezone_chosen from public.pending_native_push_notifications where package_id = '97000000-0000-0000-0000-000000000002'
  ) as queued;
  if chosen <> 0 or (select timezone_chosen from public.notification_preferences where user_id = auth.uid()) then
    raise exception 'A save without a time zone chose Zurich''s';
  end if;
  perform public.patch_owned_notification_preferences(false, p_timezone => 'America/New_York');
  perform public.patch_owned_notification_preferences(false, p_distance => 'mi');
  if (select count(*) from public.pending_native_push_notifications
      where package_id = '97000000-0000-0000-0000-000000000002' and timezone_chosen) <> 5 then
    raise exception 'A save without a time zone undid the one chosen';
  end if;
end;
$$;
delete from public.notification_preferences where user_id = '97000000-0000-0000-0000-000000000001';
set local role service_role;

-- Updating the device language must not drop queued events or restart its cursor.
update public.push_subscriptions set locale = 'fr'
where user_id = '97000000-0000-0000-0000-000000000001';
do $$
begin
  if (select count(*) from public.pending_push_notifications
      where package_id = '97000000-0000-0000-0000-000000000002' and locale = 'fr') <> 5 then
    raise exception 'Browser queue lost localized events';
  end if;
  if (select subscribed_at from public.push_subscriptions
      where user_id = '97000000-0000-0000-0000-000000000001') <> '2000-01-01'::timestamptz then
    raise exception 'Locale update restarted the subscription cursor';
  end if;
  begin
    update public.push_subscriptions set locale = 'nl'
    where user_id = '97000000-0000-0000-0000-000000000001';
    raise exception 'Invalid locale was accepted';
  exception when check_violation then null;
  end;
end;
$$;

-- Both queues read the scans stored in the last two days: one still waiting after that is past announcing.
insert into public.tracking_events (package_id, stage, description, occurred_at, created_at, provider_event_id, raw_data)
values ('97000000-0000-0000-0000-000000000002', 'out_for_delivery', 'stored-long-ago', '2026-09-07T12:32:00Z',
  now() - interval '3 days', 'stored-long-ago', '{"time":"2026-09-07"}');
do $$
declare
  queue text;
  long_ago integer;
  today integer;
begin
  foreach queue in array array['pending_push_notifications', 'pending_native_push_notifications'] loop
    execute format('select count(*) filter (where description = ''stored-long-ago''),
      count(*) filter (where description <> ''stored-long-ago'') from public.%I where package_id = %L',
      queue, '97000000-0000-0000-0000-000000000002') into long_ago, today;
    if long_ago <> 0 then raise exception '% lists a scan stored three days ago', queue; end if;
    if today <> 5 then raise exception '% lost the scans stored today: % of 5', queue, today; end if;
  end loop;
end;
$$;

-- A browser registered again while its notifications are on keeps the scans that wait for it, as a phone does. One
-- that was off, or that another account registers, starts from now.
reset role;
insert into auth.users (id, email)
values ('97000000-0000-0000-0000-000000000003', 'notification-times-2@example.invalid');
set local role service_role;
create function pg_temp.register(account uuid) returns timestamptz language sql as $$
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, subscribed_at, disabled_at, last_error)
  values (account, 'https://fcm.googleapis.com/fcm/send/notification-times', 'new-key', 'new-auth', now(), null, null)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
    subscribed_at = excluded.subscribed_at, disabled_at = excluded.disabled_at, last_error = excluded.last_error
  returning subscribed_at;
$$;
do $$
begin
  update public.push_subscriptions set last_error = 'Push delivery failed'
  where user_id = '97000000-0000-0000-0000-000000000001';
  if pg_temp.register('97000000-0000-0000-0000-000000000001') <> '2000-01-01'::timestamptz then
    raise exception 'A browser registered again started from now';
  end if;
  if (select count(*) from public.pending_push_notifications where package_id = '97000000-0000-0000-0000-000000000002') <> 5
      or not exists (select 1 from public.push_subscriptions where user_id = '97000000-0000-0000-0000-000000000001' and p256dh = 'new-key') then
    raise exception 'A browser registered again lost the scans that waited for it';
  end if;
  update public.push_subscriptions set disabled_at = now() where user_id = '97000000-0000-0000-0000-000000000001';
  if pg_temp.register('97000000-0000-0000-0000-000000000001') <> now() then
    raise exception 'A browser turned on again is told of the scans from while it was off';
  end if;
  update public.push_subscriptions set subscribed_at = '2000-01-01'
  where user_id = '97000000-0000-0000-0000-000000000001';
  if pg_temp.register('97000000-0000-0000-0000-000000000003') <> now() then
    raise exception 'A browser another account registered kept the first one''s date';
  end if;
end;
$$;

rollback;
select 'notification event time assertions passed' as result;
