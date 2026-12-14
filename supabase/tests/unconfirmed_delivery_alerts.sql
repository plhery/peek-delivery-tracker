\set ON_ERROR_STOP on
begin;
-- The new signatures replace the old ones, and stay the server's.
do $$
declare
  role_name text;
  service_function text;
begin
  if to_regprocedure('public.add_parcel_link_alert(text,text,text,text,text,text,text)') is not null
      or to_regprocedure('public.add_parcel_link_app_alert(text,text,text,text,text,text,text,text,text,text)') is not null then
    raise exception 'An earlier signature was left beside the new one';
  end if;
  foreach role_name in array array['anon', 'authenticated'] loop
    foreach service_function in array array[
      'public.add_parcel_link_alert(text,text,text,text,text,text,text,text)',
      'public.add_parcel_link_app_alert(text,text,text,text,text,text,text,text,text,text,text)'
    ] loop
      if has_function_privilege(role_name, service_function, 'EXECUTE') then
        raise exception '% may execute %', role_name, service_function;
      end if;
    end loop;
  end loop;
end;
$$;

set local role service_role;
do $$
declare
  key constant text := repeat('c', 64);
  unconfirmed_link text := public.create_one_off_parcel('UNCONFIRMEDDELIV01', 'unknown', null, null, key) -> 'link' ->> 'id';
  lapsed_link text := public.create_one_off_parcel('UNCONFIRMEDDELIV02', 'unknown', null, null, key) -> 'link' ->> 'id';
  plain_link text := public.create_one_off_parcel('UNCONFIRMEDDELIV03', 'unknown', null, null, key) -> 'link' ->> 'id';
  unconfirmed uuid;
  lapsed uuid;
  plain uuid;
begin
  select id into unconfirmed from public.packages where tracking_number = 'UNCONFIRMEDDELIV01';
  select id into lapsed from public.packages where tracking_number = 'UNCONFIRMEDDELIV02';
  select id into plain from public.packages where tracking_number = 'UNCONFIRMEDDELIV03';

  -- Alerts turned on while the parcels were on their way, one with the time zone its browser sent.
  if public.add_parcel_link_alert(unconfirmed_link, key, 'https://push.example.test/unconfirmed', 'p256dh', 'auth', 'en', 'all', 'America/New_York') <> 'added'
     or public.add_parcel_link_alert(lapsed_link, key, 'https://push.example.test/lapsed', 'p256dh', 'auth', 'en', 'all') <> 'added'
     or public.add_parcel_link_alert(plain_link, key, 'https://push.example.test/plain', 'p256dh', 'auth', 'en', 'all') <> 'added'
     or public.add_parcel_link_app_alert(unconfirmed_link, key, repeat('zoned-token:', 4), 'production', 'en', 'all', 'fcm',
       p_timezone => 'Asia/Tokyo') <> 'added' then
    raise exception 'An alert on a parcel on its way was refused';
  end if;
  if (select timezone from public.parcel_link_alerts where endpoint = 'https://push.example.test/unconfirmed') <> 'America/New_York'
     or (select timezone from public.parcel_link_alerts where fcm_token = repeat('zoned-token:', 4)) <> 'Asia/Tokyo'
     or (select timezone from public.parcel_link_alerts where endpoint = 'https://push.example.test/lapsed') is not null then
    raise exception 'An alert does not keep the time zone it was sent, or keeps one it was not';
  end if;
  -- Asking again replaces the zone with the one sent, or none.
  perform public.add_parcel_link_alert(plain_link, key, 'https://push.example.test/plain', 'p256dh', 'auth', 'en', 'all', 'Europe/Lisbon');
  perform public.add_parcel_link_app_alert(unconfirmed_link, key, repeat('zoned-token:', 4), 'production', 'en', 'all', 'fcm');
  if (select timezone from public.parcel_link_alerts where endpoint = 'https://push.example.test/plain') <> 'Europe/Lisbon'
     or (select timezone from public.parcel_link_alerts where fcm_token = repeat('zoned-token:', 4)) is not null then
    raise exception 'Asking again for an alert does not replace its time zone';
  end if;
  begin
    perform public.add_parcel_link_alert(plain_link, key, 'https://push.example.test/plain', 'p256dh', 'auth', 'en', 'all', repeat('x', 65));
    raise exception 'A time zone of 65 characters was stored';
  exception when check_violation then null;
  end;

  -- Delivered as only a provider said, still checked; delivered so, but no longer checked; delivered.
  update public.packages set current_stage = 'delivered',
    carrier_data = jsonb_build_object('unconfirmed_delivery_until', to_jsonb(now() + interval '2 days'))
  where id = unconfirmed;
  update public.packages set current_stage = 'delivered',
    carrier_data = jsonb_build_object('unconfirmed_delivery_until', to_jsonb(now() - interval '1 hour'))
  where id = lapsed;
  update public.packages set current_stage = 'delivered', carrier_data = '{"unconfirmed_delivery_until": "soon"}' where id = plain;

  -- A guest can still turn an alert on, in a browser or the app, while the delivery is unconfirmed; not once it is over.
  if public.add_parcel_link_alert(unconfirmed_link, key, 'https://push.example.test/unconfirmed-late', 'p256dh', 'auth', 'en', 'all') <> 'added'
     or public.add_parcel_link_app_alert(unconfirmed_link, key, repeat('late-token:', 4), 'production', 'en', 'all', 'fcm') <> 'added' then
    raise exception 'An unconfirmed delivery refused a new alert';
  end if;
  if public.add_parcel_link_alert(lapsed_link, key, 'https://push.example.test/lapsed-late', 'p256dh', 'auth', 'en', 'all') <> 'finished'
     or public.add_parcel_link_app_alert(lapsed_link, key, repeat('lapsed-token:', 4), 'production', 'en', 'all', 'fcm') <> 'finished'
     or public.add_parcel_link_alert(plain_link, key, 'https://push.example.test/plain-late', 'p256dh', 'auth', 'en', 'all') <> 'finished' then
    raise exception 'A delivery no longer checked took a new alert';
  end if;

  -- The alert queue says which delivery is unconfirmed, and the zone each alert keeps.
  insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, created_at) values
    (unconfirmed, 'delivered', 'Scan', now() - interval '1 hour', 'unknown:unconfirmed:delivery', now() + interval '1 minute'),
    (lapsed, 'delivered', 'Scan', now() - interval '1 hour', 'unknown:lapsed:delivery', now() + interval '1 minute'),
    (plain, 'delivered', 'Scan', now() - interval '1 hour', 'unknown:plain:delivery', now() + interval '1 minute');
  if not exists (select 1 from public.pending_parcel_link_alerts
      where link_id = unconfirmed_link and unconfirmed_delivery and timezone = 'America/New_York')
     or not exists (select 1 from public.pending_parcel_link_alerts where link_id = lapsed_link and not unconfirmed_delivery and timezone is null)
     or not exists (select 1 from public.pending_parcel_link_alerts where link_id = plain_link and not unconfirmed_delivery and timezone = 'Europe/Lisbon') then
    raise exception 'The alert queue does not say which delivery is unconfirmed, or which zone an alert keeps';
  end if;

  -- The sweep keeps the alerts of the delivery still unconfirmed; those of the others go.
  delete from public.tracking_events where provider_event_id like 'unknown:%:delivery';
  perform public.forget_expired_parcel_links();
  if (select count(*) from public.parcel_link_alerts where link_id = unconfirmed_link) <> 4
     or exists (select 1 from public.parcel_link_alerts where link_id in (lapsed_link, plain_link)) then
    raise exception 'The sweep does not keep the alerts of the unconfirmed delivery alone';
  end if;
  -- Once the date has passed, they go too.
  update public.packages set carrier_data = jsonb_build_object('unconfirmed_delivery_until', to_jsonb(now() - interval '1 minute'))
  where id = unconfirmed;
  perform public.forget_expired_parcel_links();
  if exists (select 1 from public.parcel_link_alerts where link_id = unconfirmed_link) then
    raise exception 'The sweep keeps the alerts of a delivery no longer checked';
  end if;
end;
$$;
rollback;
