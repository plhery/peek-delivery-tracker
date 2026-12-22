-- A parcel its owner marked as delivered: only its owner marks it, and what its carrier says after the mark wins.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email, is_anonymous) values
  ('73000000-0000-4000-8000-000000000001', 'mark-alex@example.com', false),
  ('73000000-0000-4000-8000-000000000002', 'mark-sam@example.com', false);
insert into public.packages (id, user_id, tracking_number, carrier) values
  ('73000000-0000-4000-8000-000000000011', '73000000-0000-4000-8000-000000000001', 'MARKTEST0001', 'ups');

do $$
begin
  if has_function_privilege('anon', 'public.set_owned_package_delivered(uuid, boolean)', 'EXECUTE')
      or not has_function_privilege('authenticated', 'public.set_owned_package_delivered(uuid, boolean)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.drop_overtaken_delivered_marks()', 'EXECUTE')
      or not has_column_privilege('authenticated', 'public.packages', 'marked_delivered_at', 'SELECT')
      or has_column_privilege('authenticated', 'public.packages', 'marked_delivered_at', 'UPDATE') then
    raise exception 'The delivered mark has the wrong grants';
  end if;
end;
$$;

-- Only the owner marks the parcel, and marking again keeps the first moment.
set local role authenticated;
do $$
declare
  parcel constant uuid := '73000000-0000-4000-8000-000000000011';
  first timestamptz;
begin
  perform set_config('request.jwt.claim.sub', '73000000-0000-4000-8000-000000000002', true);
  if public.set_owned_package_delivered(parcel, true) then raise exception 'Another account marked the parcel'; end if;
  perform set_config('request.jwt.claim.sub', '73000000-0000-4000-8000-000000000001', true);
  if not public.set_owned_package_delivered(parcel, true) then raise exception 'The owner could not mark the parcel'; end if;
  select marked_delivered_at into first from public.packages where id = parcel;
  if first is null then raise exception 'The mark was not stored'; end if;
  perform public.set_owned_package_delivered(parcel, true);
  if (select marked_delivered_at from public.packages where id = parcel) is distinct from first then
    raise exception 'Marking again moved the mark';
  end if;
  perform public.set_owned_package_delivered(parcel, false);
  if (select marked_delivered_at from public.packages where id = parcel) is not null then
    raise exception 'The mark was not taken back';
  end if;
end;
$$;
reset role;

-- Rows older than the mark and Peek's own rows leave it; a newer scan, or a delivered or returned row, takes it away.
do $$
declare
  parcel constant uuid := '73000000-0000-4000-8000-000000000011';
  marked constant timestamptz := '2026-12-10T12:00:00Z';
  generation uuid;
begin
  select tracking_generation into generation from public.packages where id = parcel;
  update public.packages set marked_delivered_at = marked where id = parcel;
  perform public.apply_tracking_sync(parcel, generation, jsonb_build_object('sync_status', 'ok', 'last_synced_at', now()),
    '[{"provider_event_id":"ups:1","stage":"in_transit","description":"Departed","occurred_at":"2026-12-09T08:00:00Z"}]');
  insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id)
    values (parcel, 'in_transit', 'Tracking added', '2026-12-11T08:00:00Z', 'app:added');
  if (select marked_delivered_at from public.packages where id = parcel) is distinct from marked then
    raise exception 'An older scan or Peek''s own row took the mark away';
  end if;

  perform public.apply_tracking_sync(parcel, generation, jsonb_build_object('sync_status', 'ok', 'last_synced_at', now()),
    '[{"provider_event_id":"ups:2","stage":"out_for_delivery","description":"Out for delivery","occurred_at":"2026-12-11T08:00:00Z"}]');
  if (select marked_delivered_at from public.packages where id = parcel) is not null then
    raise exception 'A scan newer than the mark left it';
  end if;

  update public.packages set marked_delivered_at = '2026-12-12T12:00:00Z' where id = parcel;
  perform public.apply_tracking_sync(parcel, generation, jsonb_build_object('sync_status', 'ok', 'last_synced_at', now()),
    '[{"provider_event_id":"ups:3","stage":"delivered","description":"Delivered","occurred_at":"2026-12-11T16:00:00Z"}]');
  if (select marked_delivered_at from public.packages where id = parcel) is not null then
    raise exception 'A delivered scan older than the mark left it';
  end if;
end;
$$;

-- A friend's card counts the mark as an arrival at its moment, and a carrier's delivery at its scan's.
do $$
declare
  owner constant uuid := '73000000-0000-4000-8000-000000000001';
  parcel constant uuid := '73000000-0000-4000-8000-000000000011';
  arrived jsonb;
begin
  insert into public.friend_profiles (user_id, nickname, share_stats, share_arrival) values (owner, 'Alex', true, true);
  delete from public.tracking_events where package_id = parcel;
  insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id)
    values (parcel, 'in_transit', 'Departed', now() - interval '60 days', 'ups:4');
  update public.packages set current_stage = 'in_transit', marked_delivered_at = null where id = parcel;
  if private.friend_card(owner)->'arrivedThisWeek' is distinct from 'false' then raise exception 'A parcel on its way arrived'; end if;
  update public.packages set marked_delivered_at = now() where id = parcel;
  if private.friend_card(owner)->'arrivedThisWeek' is distinct from 'true' then raise exception 'A marked parcel did not arrive'; end if;
  update public.packages set marked_delivered_at = now() - interval '30 days' where id = parcel;
  if private.friend_card(owner)->'arrivedThisWeek' is distinct from 'false' then raise exception 'A mark of last month arrived this week'; end if;
  update public.packages set current_stage = 'returned', marked_delivered_at = now() where id = parcel;
  if private.friend_card(owner)->'arrivedThisWeek' is distinct from 'false' then raise exception 'A returned parcel arrived'; end if;
  -- Its carrier logs one more scan of the round after the delivery: the parcel stays delivered.
  insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id)
    values (parcel, 'delivered', 'Delivered', now() - interval '1 second', 'ups:5'), (parcel, 'out_for_delivery', 'Round closed', now(), 'ups:6');
  update public.packages set current_stage = 'delivered', marked_delivered_at = null where id = parcel;
  arrived := private.friend_card(owner)->'arrivedThisWeek';
  -- The second before now is last week's in the first second of a Monday, UTC.
  if arrived is distinct from to_jsonb(now() - interval '1 second' >= date_trunc('week', now() at time zone 'UTC') at time zone 'UTC') then
    raise exception 'A delivered parcel with a later scan did not arrive';
  end if;
end;
$$;

rollback;
