-- A phone or browser another account registers no longer hears of the parcels its last account kept.
\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email, is_anonymous) values
 ('d9000000-0000-4000-8000-000000000001', 'first-account@example.test', false),
 ('d9000000-0000-4000-8000-000000000002', 'next-account@example.test', false);
create temporary table held (device text, kind text, link text);
grant all on held to service_role;

create function pg_temp.follow(device text, link text, owner_key text) returns text language sql as $$
  select case device
    when 'browser' then public.add_parcel_link_alert(link, owner_key, 'https://fcm.googleapis.com/fcm/send/changing-account',
      repeat('A', 87), repeat('B', 22), 'en', 'all')
    when 'apns' then public.add_parcel_link_app_alert(link, owner_key, repeat('9d', 32), 'production', 'en', 'all')
    when 'fcm' then public.add_parcel_link_app_alert(link, owner_key, repeat('9:D_', 20), 'production', 'en', 'all', 'fcm')
    else public.add_parcel_link_app_alert(link, owner_key, repeat('9', 43), 'production', 'en', 'all', 'inbox') end;
$$;
create function pg_temp.register(device text, account uuid) returns void language plpgsql as $$
begin
  if device = 'browser' then
    insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
    values (account, 'https://fcm.googleapis.com/fcm/send/changing-account', repeat('A', 87), repeat('B', 22))
    on conflict (endpoint) do update set user_id = excluded.user_id;
  else
    insert into public.native_push_devices (user_id, token, environment, transport)
    values (account, case device when 'apns' then repeat('9d', 32) when 'fcm' then repeat('9:D_', 20) else repeat('9', 43) end, 'production', device)
    on conflict (environment, token) do update set user_id = excluded.user_id;
  end if;
end;
$$;
create function pg_temp.ringing(wanted text) returns text language sql as $$
  select string_agg(held.kind, ',' order by held.kind) from held join public.parcel_link_alerts as alert on alert.link_id = held.link
  where held.device = wanted;
$$;

do $$
declare
  first_account constant uuid := 'd9000000-0000-4000-8000-000000000001';
  next_account constant uuid := 'd9000000-0000-4000-8000-000000000002';
  wanted text;
  parcel text;
  owner_key text;
  link text;
begin
  foreach wanted in array array['browser', 'apns', 'fcm', 'inbox'] loop
    foreach parcel in array array['followed', 'kept', 'shared'] loop
      owner_key := md5(wanted || parcel) || md5(parcel || wanted);
      link := public.create_one_off_parcel('CHANGES' || upper(wanted || parcel), 'unknown', null, null, owner_key)#>>'{link,id}';
      if parcel <> 'shared' and pg_temp.follow(wanted, link, owner_key) <> 'added' then raise exception 'No alert on %', parcel; end if;
      if parcel <> 'followed' then
        perform set_config('request.jwt.claim.sub', first_account::text, true);
        if public.claim_parcel_link(link, owner_key, parcel)->>'outcome' <> 'kept' then raise exception 'Could not keep %', parcel; end if;
      end if;
      if parcel = 'shared' then
        update public.parcel_links set shared = true where id = link;
        if pg_temp.follow(wanted, link, null) <> 'added' then raise exception 'No alert on a shared parcel'; end if;
      end if;
      insert into held values (wanted, parcel, link);
    end loop;

    -- As the server does.
    set local role service_role;
    perform pg_temp.register(wanted, first_account);
    perform pg_temp.register(wanted, first_account);
    if pg_temp.ringing(wanted) is distinct from 'followed,kept,shared' then
      raise exception '% registered again by its account lost alerts: %', wanted, pg_temp.ringing(wanted);
    end if;
    perform pg_temp.register(wanted, next_account);
    if pg_temp.ringing(wanted) is distinct from 'followed,shared' then
      raise exception '% registered by another account has the alerts: %', wanted, pg_temp.ringing(wanted);
    end if;
    reset role;
  end loop;
end;
$$;
rollback;
