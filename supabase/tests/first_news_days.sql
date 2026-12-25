\set ON_ERROR_STOP on
begin;
delete from metrics.first_news_days;

insert into auth.users (id, email, is_anonymous) values ('f3300000-0000-4000-8000-000000000001', 'first-news@example.com', false);
insert into auth.sessions (id, user_id, user_agent) values
  ('f3310000-0000-4000-8000-000000000001', 'f3300000-0000-4000-8000-000000000001', 'Mozilla/5.0 (X11; Linux x86_64)'),
  ('f3310000-0000-4000-8000-000000000002', 'f3300000-0000-4000-8000-000000000001', 'PeekDeliveryTracker/120 CFNetwork/3860.100.1 Darwin/27.2.0'),
  ('f3310000-0000-4000-8000-000000000003', 'f3300000-0000-4000-8000-000000000001', 'PeekDeliveryTracker/40 okhttp/5.1.0 Android/16');

do $$
begin
  if has_function_privilege('anon', 'public.note_lookup_app(text, text)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.note_lookup_app(text, text)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.note_lookup_app(text, text)', 'EXECUTE')
      or has_function_privilege('metrics_reader', 'metrics.record_first_news(date)', 'EXECUTE')
      or not has_table_privilege('metrics_reader', 'metrics.first_news_days', 'SELECT')
      or has_table_privilege('authenticated', 'metrics.first_news_days', 'SELECT') then
    raise exception 'Grafana cannot read how soon parcels show news, or somebody else can, or a reader can say where a lookup was made';
  end if;
end;
$$;

-- The day counted: the latest whose last parcel is a day old.
create function pg_temp.day() returns date language sql stable as $$ select (now() at time zone 'UTC')::date - 2 $$;
create function pg_temp.noon() returns timestamptz language sql stable as $$
  select pg_temp.day()::timestamp at time zone 'UTC' + interval '12 hours'
$$;

-- What was stored of a parcel, and when: seconds after noon, by stage.
create function pg_temp.scans(p_parcel uuid, p_scans jsonb) returns void language sql as $$
  insert into public.tracking_events (package_id, stage, description, occurred_at, created_at, provider_event_id)
  select p_parcel, scan.key, 'On its way', pg_temp.noon() - interval '3 days',
    pg_temp.noon() + make_interval(secs => scan.value::numeric), 'dhl:' || gen_random_uuid()
  from jsonb_each_text(p_scans) as scan;
$$;

-- A lookup made at noon in an app, with what came of it.
create function pg_temp.lookup(p_number text, p_app text, p_scans jsonb, p_carrier text default 'dhl') returns text language plpgsql as $$
declare
  answer jsonb := public.create_one_off_parcel(p_number, p_carrier, null, null, md5(p_number) || md5(p_number));
begin
  if p_app is not null then perform public.note_lookup_app(answer -> 'link' ->> 'id', p_app); end if;
  update public.parcel_links set created_at = pg_temp.noon() where id = answer -> 'link' ->> 'id';
  update public.packages set created_at = pg_temp.noon() where id = (answer -> 'package' ->> 'id')::uuid;
  perform pg_temp.scans((answer -> 'package' ->> 'id')::uuid, p_scans);
  return answer -> 'link' ->> 'id';
end;
$$;

-- An account's parcel, added at noon.
create function pg_temp.kept(p_number text, p_by text, p_session integer, p_scans jsonb) returns void language plpgsql as $$
declare parcel uuid;
begin
  insert into public.packages (user_id, tracking_number, carrier, created_at, added_by, added_by_assistant, added_session)
  values ('f3300000-0000-4000-8000-000000000001', p_number, 'dhl', pg_temp.noon(), p_by, case p_by when 'assistant' then 'claude' end,
    case when p_session is not null then ('f3310000-0000-4000-8000-00000000000' || p_session)::uuid end)
  returning id into parcel;
  perform pg_temp.scans(parcel, p_scans);
end;
$$;

-- A row of the day: at once / a minute / ten / a day / not in a day / carrier down.
create function pg_temp.news(p_added text, p_app text, p_news text) returns text language sql as $$
  select coalesce((select concat_ws('/', at_once, within_minute, within_ten_minutes, within_day, not_in_day, carrier_down)
    from metrics.first_news_days where day = pg_temp.day() and added = p_added and app = p_app and news = p_news), 'none');
$$;

insert into metrics.carrier_health_days (day, carrier, samples, answered, failed, site_down, minutes_down, minutes_challenged) values
  (pg_temp.day(), 'gls-ch', 5, 0, 5, 0, 300, 420), (pg_temp.day(), 'ups', 5, 3, 2, 0, 0, 719)
on conflict (day, carrier) do update set minutes_down = excluded.minutes_down, minutes_challenged = excluded.minutes_challenged;

do $$
declare
  joined text;
  first_link text;
  next_day text;
  kept_link text;
begin
  -- On the website: at once, at a minute sharp, just over it with only an announcement until the next day, and never.
  first_link := pg_temp.lookup('FIRSTNEWS0001', 'web', '{"registered": 2, "in_transit": 3}');
  perform pg_temp.lookup('FIRSTNEWS0002', 'web', '{"in_transit": 60}');
  perform pg_temp.lookup('FIRSTNEWS0003', 'web', '{"pending": 1, "registered": 61, "in_transit": 90000}');
  perform pg_temp.lookup('FIRSTNEWS0004', 'web', '{"pending": 1}');
  -- A second lookup of a known parcel shows its news at once, in the app it was made in.
  joined := public.create_one_off_parcel('FIRSTNEWS0002', 'dhl', null, null, repeat('e', 64)) -> 'link' ->> 'id';
  perform public.note_lookup_app(joined, 'android');
  update public.parcel_links set created_at = pg_temp.noon() + interval '5 minutes' where id = joined;
  -- Its carrier down for half the day counts apart once a minute has passed, whatever came later; a minute less, or an answer in time, not.
  perform pg_temp.lookup('FIRSTNEWS0005', 'apple', '{"in_transit": 700}', 'gls-ch');
  perform pg_temp.lookup('FIRSTNEWS0006', 'apple', '{}', 'gls-ch');
  perform pg_temp.lookup('FIRSTNEWS0007', 'apple', '{"in_transit": 30}', 'gls-ch');
  perform pg_temp.lookup('FIRSTNEWS0008', 'apple', '{"in_transit": 700}', 'ups');
  -- Made before links said where, and one the day after, which is not counted with this one.
  perform pg_temp.lookup('FIRSTNEWS0009', null, '{}');
  next_day := pg_temp.lookup('FIRSTNEWS0010', 'web', '{}');
  update public.parcel_links set created_at = pg_temp.noon() + interval '12 hours' where id = next_day;

  -- Where a lookup was made is said once, and never of a link an account shared.
  perform public.note_lookup_app(joined, 'web');
  begin
    perform public.note_lookup_app(first_link, 'windows');
  exception when check_violation then null;
  end;
  if (select looked_up_on from public.parcel_links where id = joined) <> 'android' then
    raise exception 'where a lookup was made changed';
  end if;

  perform pg_temp.kept('FIRSTNEWS0011', 'hand', 1, '{"in_transit": 10}');
  perform pg_temp.kept('FIRSTNEWS0012', 'scan', 2, '{"in_transit": 400}');
  perform pg_temp.kept('FIRSTNEWS0013', 'hand', 3, '{}');
  perform pg_temp.kept('FIRSTNEWS0014', null, null, '{"in_transit": 10}');
  perform pg_temp.kept('FIRSTNEWS0015', 'assistant', null, '{"registered": 20}');
  perform pg_temp.kept('FIRSTNEWS0016', 'email', null, '{"in_transit": 20}');
  -- A link somebody shared, and an app's import from a shop: neither is counted.
  perform pg_temp.kept('FIRSTNEWS0017', 'link', null, '{"in_transit": 1}');
  perform pg_temp.kept('FIRSTNEWS0018', 'shop', 2, '{"in_transit": 1}');

  -- A lookup kept in an account since is still one lookup, made where its first link says; the account's own share is none.
  update public.packages set user_id = 'f3300000-0000-4000-8000-000000000001', one_off = false, added_by = 'lookup'
    where tracking_number = 'FIRSTNEWS0001';
  update public.parcel_links set owner_key_hash = null, created_by = 'f3300000-0000-4000-8000-000000000001' where id = first_link;

  -- One kept while another lookup follows its parcel gets copies of its scans, stored as it is kept: only the other counts.
  kept_link := pg_temp.lookup('FIRSTNEWS0019', 'web', '{"in_transit": 3}');
  joined := public.create_one_off_parcel('FIRSTNEWS0019', 'dhl', null, null, repeat('d', 64)) -> 'link' ->> 'id';
  perform public.note_lookup_app(joined, 'android');
  update public.parcel_links set created_at = pg_temp.noon() + interval '1 minute' where id = joined;
  perform set_config('request.jwt.claim.sub', 'f3300000-0000-4000-8000-000000000001', true);
  perform public.claim_parcel_link(kept_link, md5('FIRSTNEWS0019') || md5('FIRSTNEWS0019'));
  update public.packages set added_by = 'lookup'
    where tracking_number = 'FIRSTNEWS0019' and user_id = 'f3300000-0000-4000-8000-000000000001';
  if not found then
    raise exception 'a lookup followed by two was not kept as a parcel of its own';
  end if;

  -- Not while its last parcel is younger than a day.
  perform metrics.record_first_news(pg_temp.day() + 1);
  if exists (select 1 from metrics.first_news_days) then
    raise exception 'a day was counted before its parcels had a day';
  end if;
  if public.record_carrier_quality() is not null then
    raise exception 'the daily counts failed';
  end if;

  if pg_temp.news('lookup', 'web', 'status') <> '1/1/1/0/1/0' or pg_temp.news('lookup', 'web', 'scan') <> '1/1/0/0/2/0' then
    raise exception 'the website''s lookups: % and %', pg_temp.news('lookup', 'web', 'status'), pg_temp.news('lookup', 'web', 'scan');
  end if;
  if pg_temp.news('lookup', 'android', 'status') <> '2/0/0/0/0/0' then
    raise exception 'lookups of a known parcel: %', pg_temp.news('lookup', 'android', 'status');
  end if;
  if pg_temp.news('lookup', 'apple', 'status') <> '0/1/0/1/0/2' then
    raise exception 'lookups of a carrier that was down: %', pg_temp.news('lookup', 'apple', 'status');
  end if;
  if pg_temp.news('lookup', 'unknown', 'status') <> '0/0/0/0/1/0' then
    raise exception 'a lookup that says no app: %', pg_temp.news('lookup', 'unknown', 'status');
  end if;
  if concat_ws(' ', pg_temp.news('hand', 'web', 'status'), pg_temp.news('hand', 'apple', 'status'), pg_temp.news('hand', 'android', 'status'),
      pg_temp.news('hand', 'unknown', 'status')) <> '0/1/0/0/0/0 0/0/1/0/0/0 0/0/0/0/1/0 0/1/0/0/0/0' then
    raise exception 'parcels added to an account by hand: %', (select jsonb_agg(to_jsonb(row)) from metrics.first_news_days as row where added = 'hand');
  end if;
  if concat_ws(' ', pg_temp.news('assistant', 'unknown', 'status'), pg_temp.news('assistant', 'unknown', 'scan'),
      pg_temp.news('email', 'unknown', 'scan')) <> '0/1/0/0/0/0 0/0/0/0/1/0 0/1/0/0/0/0' then
    raise exception 'parcels an assistant or an email added';
  end if;
  if (select sum(parcels) from metrics.first_news_days where day = pg_temp.day() and news = 'status') <> 17 then
    raise exception 'a shared link, an import or another day was counted';
  end if;

  -- A day stands as it was first counted.
  delete from public.packages where tracking_number like 'FIRSTNEWS00%';
  perform metrics.record_first_news(pg_temp.day());
  if (select sum(parcels) from metrics.first_news_days where day = pg_temp.day() and news = 'status') <> 17 then
    raise exception 'a day already counted was counted again';
  end if;
end;
$$;
rollback;
