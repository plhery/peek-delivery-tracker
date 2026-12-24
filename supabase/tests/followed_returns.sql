\set ON_ERROR_STOP on
begin;
set local role service_role;
do $$
declare
  key constant text := repeat('b', 64);
  recent_link text := public.create_one_off_parcel('FOLLOWEDRETURN01', 'unknown', null, null, key) -> 'link' ->> 'id';
  past_link text := public.create_one_off_parcel('FOLLOWEDRETURN02', 'unknown', null, null, key) -> 'link' ->> 'id';
  broken_link text := public.create_one_off_parcel('FOLLOWEDRETURN03', 'unknown', null, null, key) -> 'link' ->> 'id';
  plain_link text := public.create_one_off_parcel('FOLLOWEDRETURN04', 'unknown', null, null, key) -> 'link' ->> 'id';
  recent uuid;
  past uuid;
  broken uuid;
  plain uuid;
begin
  select id into recent from public.packages where tracking_number = 'FOLLOWEDRETURN01';
  select id into past from public.packages where tracking_number = 'FOLLOWEDRETURN02';
  select id into broken from public.packages where tracking_number = 'FOLLOWEDRETURN03';
  select id into plain from public.packages where tracking_number = 'FOLLOWEDRETURN04';
  -- Opened an hour ago: the stage alone decides whether a scheduled sync follows them.
  update public.parcel_links set last_opened_at = now() - interval '1 hour' where id in (recent_link, past_link, broken_link, plain_link);
  -- Alerts turned on while the parcels were on their way.
  if public.add_parcel_link_alert(recent_link, key, 'https://push.example.test/recent', 'p256dh', 'auth', 'en', 'all') <> 'added'
     or public.add_parcel_link_alert(past_link, key, 'https://push.example.test/past', 'p256dh', 'auth', 'en', 'all') <> 'added'
     or public.add_parcel_link_alert(plain_link, key, 'https://push.example.test/plain', 'p256dh', 'auth', 'en', 'all') <> 'added' then
    raise exception 'An alert on a parcel on its way was refused';
  end if;
  update public.packages set current_stage = 'returned',
    carrier_data = jsonb_build_object('return_followed_until', to_jsonb(now() + interval '2 days'))
  where id = recent;
  update public.packages set current_stage = 'returned',
    carrier_data = jsonb_build_object('return_followed_until', to_jsonb(now() - interval '1 hour'))
  where id = past;
  update public.packages set current_stage = 'returned', carrier_data = '{"return_followed_until": "soon"}' where id = broken;
  -- Returned before returns were followed: no date at all.
  update public.packages set current_stage = 'returned', carrier_data = '{}' where id = plain;

  if not exists (select from public.followed_one_off_packages(now() - interval '1 day') where id = recent) then
    raise exception 'A return read lately is no longer followed';
  end if;
  if exists (select from public.followed_one_off_packages(now() - interval '1 day') where id in (past, broken)) then
    raise exception 'A return past its follow-up, or with an unreadable date, is still followed';
  end if;
  -- A guest can still turn an alert on, in a browser or the app, while the return is followed; not once it is over.
  if public.add_parcel_link_alert(recent_link, key, 'https://push.example.test/recent-late', 'p256dh', 'auth', 'en', 'all') <> 'added'
     or public.add_parcel_link_app_alert(recent_link, key, repeat('recent-token:', 4), 'production', 'en', 'all', 'fcm') <> 'added' then
    raise exception 'A followed return refused a new alert';
  end if;
  if public.add_parcel_link_alert(past_link, key, 'https://push.example.test/past-late', 'p256dh', 'auth', 'en', 'all') <> 'finished'
     or public.add_parcel_link_app_alert(past_link, key, repeat('past-token:', 4), 'production', 'en', 'all', 'fcm') <> 'finished'
     or public.add_parcel_link_alert(broken_link, key, 'https://push.example.test/broken-late', 'p256dh', 'auth', 'en', 'all') <> 'finished'
     or public.add_parcel_link_alert(plain_link, key, 'https://push.example.test/plain-late', 'p256dh', 'auth', 'en', 'all') <> 'finished'
     or public.add_parcel_link_app_alert(plain_link, key, repeat('plain-token:', 4), 'production', 'en', 'all', 'fcm') <> 'finished' then
    raise exception 'A return past its follow-up took a new alert';
  end if;
  -- The alert queue says which return is followed: the server keeps that alert after telling the return.
  insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, created_at) values
    (recent, 'returned', 'Scan', now() - interval '1 hour', 'unknown:recent:return', now() + interval '1 minute'),
    (past, 'returned', 'Scan', now() - interval '1 hour', 'unknown:past:return', now() + interval '1 minute');
  if not exists (select 1 from public.pending_parcel_link_alerts where link_id = recent_link and return_followed)
     or not exists (select 1 from public.pending_parcel_link_alerts where link_id = past_link and not return_followed) then
    raise exception 'The alert queue does not say which return is followed';
  end if;
  -- The sweep keeps the alerts of the return still followed; those of the other go.
  delete from public.tracking_events where provider_event_id in ('unknown:recent:return', 'unknown:past:return');
  perform public.forget_expired_parcel_links();
  if not exists (select 1 from public.parcel_link_alerts where link_id = recent_link)
     or exists (select 1 from public.parcel_link_alerts where link_id in (past_link, plain_link)) then
    raise exception 'The sweep does not keep the alerts of the followed return alone';
  end if;

  -- The follow-up is for returns only: a delivered parcel with the key left over stays finished.
  update public.packages set current_stage = 'delivered' where id = recent;
  if exists (select from public.followed_one_off_packages(now() - interval '1 day') where id = recent) then
    raise exception 'A delivered parcel is followed through a return follow-up';
  end if;
  -- A delivery its carrier gave no time is followed for the three hours its scan is asked again, like an account's.
  update public.packages set carrier_data = jsonb_build_object('delivery_untimed_at', to_jsonb(now() - interval '1 hour'))
  where id = recent;
  if not exists (select from public.followed_one_off_packages(now() - interval '1 day') where id = recent) then
    raise exception 'A delivery without its time is not asked again';
  end if;
  update public.packages set carrier_data = jsonb_build_object('delivery_untimed_at', to_jsonb(now() - interval '4 hours'))
  where id = recent;
  update public.packages set current_stage = 'delivered', carrier_data = '{"delivery_untimed_at": "soon"}' where id = plain;
  if exists (select from public.followed_one_off_packages(now() - interval '1 day') where id in (recent, plain)) then
    raise exception 'A delivery without its time is asked again for longer than three hours, or on an unreadable date';
  end if;
end;
$$;
rollback;
