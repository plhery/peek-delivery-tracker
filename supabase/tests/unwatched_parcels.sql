\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email, is_anonymous) values
  ('f2000000-0000-4000-8000-000000000001', 'quiet@example.com', false),
  ('f2000000-0000-4000-8000-000000000002', 'browser@example.com', false),
  ('f2000000-0000-4000-8000-000000000003', 'phone@example.com', false),
  ('f2000000-0000-4000-8000-000000000005', 'email@example.com', false),
  ('f2000000-0000-4000-8000-000000000006', 'reader@example.com', false);

-- Only the server asks which parcels nobody is waiting for, and only an account records its own read.
do $$
begin
  if has_function_privilege('anon', 'public.unwatched_package_ids(timestamptz)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.unwatched_package_ids(timestamptz)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.unwatched_package_ids(timestamptz)', 'EXECUTE') then
    raise exception 'Listing the unwatched parcels must be reserved to the server';
  end if;
  if has_function_privilege('anon', 'public.waiting_package_ids(timestamptz, timestamptz, timestamptz)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.waiting_package_ids(timestamptz, timestamptz, timestamptz)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.waiting_package_ids(timestamptz, timestamptz, timestamptz)', 'EXECUTE')
      or has_function_privilege('anon', 'public.waiting_packages(timestamptz, timestamptz, timestamptz)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.waiting_packages(timestamptz, timestamptz, timestamptz)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.waiting_packages(timestamptz, timestamptz, timestamptz)', 'EXECUTE') then
    raise exception 'Listing the parcels someone waits for must be reserved to the server';
  end if;
  if has_function_privilege('anon', 'public.record_account_opened()', 'EXECUTE')
      or has_function_privilege('service_role', 'public.record_account_opened()', 'EXECUTE')
      or not has_function_privilege('authenticated', 'public.record_account_opened()', 'EXECUTE') then
    raise exception 'Recording a read must be reserved to signed-in accounts';
  end if;
  if has_table_privilege('anon', 'public.account_activity', 'SELECT')
      or has_table_privilege('authenticated', 'public.account_activity', 'SELECT')
      or has_table_privilege('authenticated', 'public.account_activity', 'INSERT')
      or has_table_privilege('authenticated', 'public.account_activity', 'UPDATE')
      or has_table_privilege('authenticated', 'public.account_activity', 'DELETE')
      or not has_table_privilege('service_role', 'public.account_activity', 'SELECT')
      or not (select relrowsecurity from pg_class where oid = 'public.account_activity'::regclass)
      or exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'account_activity') then
    raise exception 'When an account opened its apps is readable outside the server';
  end if;
end;
$$;

create function pg_temp.parcel(p_user uuid, p_number text, p_stage text default 'in_transit')
returns uuid
language sql
as $$
  insert into public.packages (user_id, tracking_number, carrier, current_stage)
  values (p_user, p_number, 'unknown', p_stage)
  returning id;
$$;

-- The parcels of this test a scheduled sync would check hourly, opened meaning within the last hour.
create function pg_temp.unwatched()
returns text[]
language sql
as $$
  select coalesce(array_agg(package.tracking_number order by package.tracking_number), '{}')
  from public.unwatched_package_ids(now() - interval '1 hour', null, 1000) as quiet
  join public.packages as package on package.id = quiet.id
  where package.tracking_number like 'UNWATCHED%';
$$;

-- The parcels of this test someone waits for, and why: on screen meaning within the last 15 minutes, an alert on, or
-- neither, only opened within the hour. Left open means on screen only in a list read for over 3 hours.
create function pg_temp.waiting()
returns text[]
language sql
as $$
  select coalesce(array_agg(package.tracking_number
      || case when waiting.on_screen then ' on screen' else '' end
      || case when waiting.alerted then ' alerted' else '' end
      || case when waiting.left_open then ' left open' else '' end
    order by package.tracking_number), '{}')
  from public.waiting_package_ids(now() - interval '1 hour', now() - interval '15 minutes', now() - interval '3 hours') as waiting
  join public.packages as package on package.id = waiting.id
  where package.tracking_number like 'UNWATCHED%';
$$;

-- The same parcels as the server reads them, each with the one reason it goes by.
create function pg_temp.reasons()
returns text[]
language sql
as $$
  select coalesce(array_agg(package.tracking_number || ' ' || waiting.reason order by package.tracking_number), '{}')
  from jsonb_each_text(public.waiting_packages(now() - interval '1 hour', now() - interval '15 minutes', now() - interval '3 hours'))
    as waiting(id, reason)
  join public.packages as package on package.id = waiting.id::uuid
  where package.tracking_number like 'UNWATCHED%';
$$;

-- Each open parcel of this test is in one list or the other.
create function pg_temp.check_lists()
returns void
language plpgsql
as $$
declare
  open_parcels text[];
  listed text[];
begin
  select coalesce(array_agg(tracking_number order by tracking_number), '{}') into open_parcels
  from public.packages
  where tracking_number like 'UNWATCHED%' and archived_at is null
    and (current_stage not in ('delivered', 'returned') or last_status_text = 'TO_BE_DELIVERED'
      or (current_stage = 'returned' and carrier_data ->> 'return_held' = 'true'));
  select coalesce(array_agg(number order by number), '{}') into listed
  from (
    select unnest(pg_temp.unwatched()) as number
    union all
    select split_part(unnest(pg_temp.waiting()), ' ', 1)
  ) as lists;
  if listed <> open_parcels then
    raise exception 'The open parcels % are listed as % (unwatched %, waiting %)', open_parcels, listed,
      pg_temp.unwatched(), pg_temp.waiting();
  end if;
end;
$$;

-- An account: what it switched on, the parcels it muted, and when its apps were last open.
do $$
declare
  quiet constant uuid := 'f2000000-0000-4000-8000-000000000001';
  browser constant uuid := 'f2000000-0000-4000-8000-000000000002';
  phone constant uuid := 'f2000000-0000-4000-8000-000000000003';
  email constant uuid := 'f2000000-0000-4000-8000-000000000005';
  reader constant uuid := 'f2000000-0000-4000-8000-000000000006';
begin
  perform pg_temp.parcel(quiet, 'UNWATCHED01');
  -- A finished or archived parcel is not checked at all; one still to be delivered is.
  perform pg_temp.parcel(quiet, 'UNWATCHED02', 'delivered');
  perform pg_temp.parcel(quiet, 'UNWATCHED03');
  update public.packages set archived_at = now() where tracking_number = 'UNWATCHED03';
  perform pg_temp.parcel(quiet, 'UNWATCHED04', 'delivered');
  update public.packages set last_status_text = 'TO_BE_DELIVERED' where tracking_number = 'UNWATCHED04';
  -- So is a return the carrier's later scans only carry back; any other return is not.
  perform pg_temp.parcel(quiet, 'UNWATCHED05', 'returned');
  update public.packages set carrier_data = '{"return_held": true}' where tracking_number = 'UNWATCHED05';
  perform pg_temp.parcel(quiet, 'UNWATCHED06', 'returned');

  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values (browser, 'https://fcm.googleapis.com/fcm/send/unwatched', 'k', 'a');
  perform pg_temp.parcel(browser, 'UNWATCHED10');
  perform pg_temp.parcel(browser, 'UNWATCHED11');
  update public.packages set notifications_muted = true where tracking_number = 'UNWATCHED11';

  insert into public.native_push_devices (user_id, token, environment) values (phone, repeat('ab', 32), 'production');
  perform pg_temp.parcel(phone, 'UNWATCHED20');
  perform pg_temp.parcel(phone, 'UNWATCHED21');
  update public.packages set notifications_muted = true where tracking_number = 'UNWATCHED21';

  insert into public.notification_preferences (user_id, email_on_delivery, email_enabled_at) values (email, true, now());
  perform pg_temp.parcel(email, 'UNWATCHED40');
  perform pg_temp.parcel(email, 'UNWATCHED41');
  update public.packages set email_muted = true where tracking_number = 'UNWATCHED41';

  perform pg_temp.parcel(reader, 'UNWATCHED50');
  perform set_config('request.jwt.claim.sub', reader::text, true);
  perform public.record_account_opened();

  if pg_temp.unwatched() <> array['UNWATCHED01', 'UNWATCHED04', 'UNWATCHED05', 'UNWATCHED11', 'UNWATCHED21', 'UNWATCHED41'] then
    raise exception 'Nobody would be waiting for %', pg_temp.unwatched();
  end if;
  if pg_temp.waiting() <> array['UNWATCHED10 alerted', 'UNWATCHED20 alerted', 'UNWATCHED40 alerted',
      'UNWATCHED50 on screen'] then
    raise exception 'Someone would be waiting for %', pg_temp.waiting();
  end if;
  if pg_temp.reasons() <> array['UNWATCHED10 alert', 'UNWATCHED20 alert', 'UNWATCHED40 alert', 'UNWATCHED50 on_screen'] then
    raise exception 'The server would read %', pg_temp.reasons();
  end if;
  perform pg_temp.check_lists();

  -- A subscription or a phone that was switched off reaches nobody, nor does an email that was declined.
  update public.push_subscriptions set disabled_at = now() where user_id = browser;
  update public.native_push_devices set disabled_at = now() where user_id = phone;
  update public.notification_preferences set email_on_delivery = false where user_id = email;
  if pg_temp.unwatched() <> array['UNWATCHED01', 'UNWATCHED04', 'UNWATCHED05', 'UNWATCHED10', 'UNWATCHED11', 'UNWATCHED20',
      'UNWATCHED21', 'UNWATCHED40', 'UNWATCHED41'] then
    raise exception 'With everything switched off, nobody would be waiting for %', pg_temp.unwatched();
  end if;
  perform pg_temp.check_lists();

  -- A read counts for an hour, and is recorded at most every five minutes.
  update public.account_activity set last_opened_at = now() - interval '61 minutes' where user_id = reader;
  if not 'UNWATCHED50' = any(pg_temp.unwatched()) then
    raise exception 'An account that left an hour ago keeps the full schedule';
  end if;
  -- On screen for 15 minutes, then only opened.
  update public.account_activity set last_opened_at = now() - interval '14 minutes' where user_id = reader;
  if not 'UNWATCHED50 on screen' = any(pg_temp.waiting()) then
    raise exception 'An account that read its parcels 14 minutes ago is not on screen: %', pg_temp.waiting();
  end if;
  update public.account_activity set last_opened_at = now() - interval '16 minutes' where user_id = reader;
  if not 'UNWATCHED50' = any(pg_temp.waiting()) then
    raise exception 'An account that read its parcels 16 minutes ago is not just waiting: %', pg_temp.waiting();
  end if;
  if not 'UNWATCHED50 opened' = any(pg_temp.reasons()) then
    raise exception 'The server reads an account that read its parcels 16 minutes ago as %', pg_temp.reasons();
  end if;
  perform pg_temp.check_lists();
  update public.account_activity set last_opened_at = now() - interval '4 minutes' where user_id = reader;
  perform public.record_account_opened();
  if (select last_opened_at from public.account_activity where user_id = reader) <> now() - interval '4 minutes' then
    raise exception 'A read was recorded again within five minutes';
  end if;
  update public.account_activity set last_opened_at = now() - interval '6 minutes' where user_id = reader;
  perform public.record_account_opened();
  if (select last_opened_at from public.account_activity where user_id = reader) <> now()
      or 'UNWATCHED50' = any(pg_temp.unwatched()) then
    raise exception 'A read after five minutes was not recorded';
  end if;
  -- Reading on without a break, the list is left open after three hours; a server that does not ask is not told.
  update public.account_activity set last_opened_at = now() - interval '19 minutes', watched_since = now() - interval '4 hours' where user_id = reader;
  perform public.record_account_opened();
  if not 'UNWATCHED50 on screen left open' = any(pg_temp.waiting()) then
    raise exception 'A list read for four hours is not left open: %', pg_temp.waiting();
  end if;
  if not 'UNWATCHED50 left_open' = any(pg_temp.reasons()) then
    raise exception 'The server reads a list read for four hours as %', pg_temp.reasons();
  end if;
  if (select count(*) from public.waiting_package_ids(now() - interval '1 hour', now() - interval '15 minutes') as waiting
      where waiting.on_screen and not waiting.left_open) <> 1 then
    raise exception 'A server that passes no left-open time reads a list left open';
  end if;
  -- One of the parcel's own links opened is a reader of that parcel.
  insert into public.parcel_links (package_id, created_by) select id, reader from public.packages where tracking_number = 'UNWATCHED50';
  if not 'UNWATCHED50 on screen' = any(pg_temp.waiting()) then
    raise exception 'A parcel whose link was just opened counts as left open: %', pg_temp.waiting();
  end if;
  delete from public.parcel_links where created_by = reader;
  -- A break of 20 minutes starts again, as does a refresh by hand; another check of the account's does not.
  update public.account_activity set last_opened_at = now() - interval '21 minutes', watched_since = now() - interval '4 hours' where user_id = reader;
  perform public.record_account_opened();
  if not 'UNWATCHED50 on screen' = any(pg_temp.waiting()) then
    raise exception 'A list opened again after a break is still left open: %', pg_temp.waiting();
  end if;
  insert into public.sync_jobs (kind, dedupe_key, user_id, package_id, reason, requested_at)
  select 'package', 'package:' || id, reader, id, 'opened', now() - interval '3 minutes' from public.packages where tracking_number = 'UNWATCHED50';
  update public.account_activity set last_opened_at = now() - interval '6 minutes', watched_since = now() - interval '4 hours' where user_id = reader;
  perform public.record_account_opened();
  if not 'UNWATCHED50 on screen left open' = any(pg_temp.waiting()) then
    raise exception 'A check an opening asked for counts as a refresh by hand: %', pg_temp.waiting();
  end if;
  update public.sync_jobs set reason = 'refresh' where user_id = reader;
  update public.account_activity set last_opened_at = now() - interval '6 minutes', watched_since = now() - interval '4 hours' where user_id = reader;
  perform public.record_account_opened();
  if not 'UNWATCHED50 on screen' = any(pg_temp.waiting()) then
    raise exception 'A list refreshed by hand is still left open: %', pg_temp.waiting();
  end if;
  perform set_config('request.jwt.claim.sub', '', true);
  perform public.record_account_opened();
  if (select count(*) from public.account_activity) <> 1 then
    raise exception 'A read without an account was recorded';
  end if;

  delete from auth.users where id = reader;
  if exists (select 1 from public.account_activity) then
    raise exception 'Deleting an account kept when it last opened its apps';
  end if;
end;
$$;

-- A link: opened lately, or with an alert that still reaches its browser.
do $$
declare
  quiet constant uuid := 'f2000000-0000-4000-8000-000000000001';
  lookup_link text;
  shared_link text;
  followed text[];
begin
  lookup_link := public.create_one_off_parcel('UNWATCHED60', 'unknown', null, null, repeat('a', 64))#>>'{link,id}';
  if 'UNWATCHED60' = any(pg_temp.unwatched()) then
    raise exception 'A lookup that was just made is checked hourly';
  end if;
  if not 'UNWATCHED60 on screen' = any(pg_temp.waiting()) then
    raise exception 'A lookup that was just made is not on screen: %', pg_temp.waiting();
  end if;
  -- After an hour it is checked hourly, whatever account opened its apps since, and it stays on the schedule for 24 hours.
  update public.parcel_links set last_opened_at = now() - interval '2 hours' where id = lookup_link;
  insert into public.account_activity (user_id, last_opened_at) values (quiet, now());
  select array_agg(tracking_number) into followed from public.followed_one_off_packages(now() - interval '24 hours');
  if not 'UNWATCHED60' = any(pg_temp.unwatched()) or followed is distinct from array['UNWATCHED60'] then
    raise exception 'A lookup opened two hours ago is not checked hourly: followed %', followed;
  end if;
  delete from public.account_activity where user_id = quiet;
  perform public.add_parcel_link_alert(lookup_link, null, 'https://fcm.googleapis.com/fcm/send/unwatched-viewer', 'k', 'a', 'en', 'all');
  if 'UNWATCHED60' = any(pg_temp.unwatched()) then
    raise exception 'A lookup with an alert on is checked hourly';
  end if;
  if not 'UNWATCHED60 alerted' = any(pg_temp.waiting()) then
    raise exception 'A lookup with an alert on is not alerted: %', pg_temp.waiting();
  end if;
  update public.parcel_links set shared = false, stopped_at = now() where id = lookup_link;
  if not 'UNWATCHED60' = any(pg_temp.unwatched()) then
    raise exception 'A stopped link''s viewer keeps its parcel on the full schedule';
  end if;
  -- Its owner's alert still counts, and keeps it followed once the link has not been opened for a day.
  update public.parcel_links set last_opened_at = now() - interval '2 days' where id = lookup_link;
  if exists (select 1 from public.followed_one_off_packages(now() - interval '24 hours') where tracking_number = 'UNWATCHED60') then
    raise exception 'A stopped link''s viewer keeps its lookup followed';
  end if;
  insert into public.parcel_link_alerts (link_id, apns_token, apns_environment, locale, preset, owner)
  values (lookup_link, repeat('ef', 32), 'production', 'en', 'all', true);
  select array_agg(tracking_number) into followed from public.followed_one_off_packages(now() - interval '24 hours');
  if 'UNWATCHED60' = any(pg_temp.unwatched()) or followed is distinct from array['UNWATCHED60'] then
    raise exception 'A stopped link''s owner alert leaves its parcel off the full schedule: followed %', followed;
  end if;
  delete from public.parcel_link_alerts where link_id = lookup_link and owner;

  -- A quiet account's shared parcel keeps the full schedule while its link is opened; its other parcels do not.
  insert into public.parcel_links (package_id, created_by, last_opened_at)
  select id, quiet, now() - interval '2 hours' from public.packages where tracking_number = 'UNWATCHED01'
  returning id into shared_link;
  if not 'UNWATCHED01' = any(pg_temp.unwatched()) then
    raise exception 'A shared parcel nobody opened keeps the full schedule';
  end if;
  update public.parcel_links set last_opened_at = now() - interval '10 minutes' where id = shared_link;
  if 'UNWATCHED01' = any(pg_temp.unwatched()) or not 'UNWATCHED04' = any(pg_temp.unwatched()) then
    raise exception 'Opening a shared link did not put that parcel, and only it, on the full schedule';
  end if;
  if not 'UNWATCHED01 on screen' = any(pg_temp.waiting()) then
    raise exception 'A shared link opened 10 minutes ago is not on screen: %', pg_temp.waiting();
  end if;
  update public.parcel_links set last_opened_at = now() - interval '20 minutes' where id = shared_link;
  if not 'UNWATCHED01' = any(pg_temp.waiting()) then
    raise exception 'A shared link opened 20 minutes ago is not just waiting: %', pg_temp.waiting();
  end if;
  perform pg_temp.check_lists();
end;
$$;

do $$
declare
  expected uuid[];
  first_page uuid[];
  second_page uuid[];
  cutoff constant timestamptz := now() - interval '1 hour';
begin
  select array_agg(id order by id) into expected from public.unwatched_package_ids(cutoff);
  select array_agg(id order by id) into first_page from public.unwatched_package_ids(cutoff, null, 2);
  select array_agg(id order by id) into second_page from public.unwatched_package_ids(cutoff, first_page[2], 2);
  if cardinality(expected) < 4 or first_page is distinct from expected[1:2] or second_page is distinct from expected[3:4] then
    raise exception 'Unwatched pages must follow the cursor in parcel ID order';
  end if;
end;
$$;
rollback;
