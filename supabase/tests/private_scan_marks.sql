\set ON_ERROR_STOP on
begin;

-- The marks of a scan whose words or place only the parcel's owner reads: the server alone sets them, a row written again
-- keeps them, and a link's page is given them. Nothing else of the scan or of its parcel changes. Synthetic parcel.
insert into auth.users (id, email)
values ('a1000000-0000-0000-0000-000000000001', 'marks@example.invalid');
insert into public.packages (id, user_id, tracking_number, carrier, current_stage)
values ('a1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'MARKS1', 'dhl', 'out_for_delivery'),
  ('a1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001', 'MARKS2', 'dhl', 'out_for_delivery');
insert into public.tracking_events (package_id, stage, description, location, occurred_at, provider_event_id, raw_data)
values
  ('a1000000-0000-0000-0000-000000000002', 'out_for_delivery', 'On its way with Ben Sample', 'Example Town', now() - interval '3 hours', 'dhl:round', '{"time": "x"}'),
  ('a1000000-0000-0000-0000-000000000002', 'in_transit', 'Sorted', '12 Example Street', now() - interval '4 hours', 'dhl:door', '{"time": "y"}'),
  ('a1000000-0000-0000-0000-000000000002', 'in_transit', 'Sorted', 'Example Hub', now() - interval '5 hours', 'dhl:hub', '{"time": "z"}'),
  ('a1000000-0000-0000-0000-000000000003', 'out_for_delivery', 'On its way with Ben Sample', 'Example Town', now() - interval '3 hours', 'dhl:round', '{"time": "x"}');

do $$
declare
  parcel constant uuid := 'a1000000-0000-0000-0000-000000000002';
  other constant uuid := 'a1000000-0000-0000-0000-000000000003';
  before_parcel jsonb;
  before_scan jsonb;
  link_id text;
begin
  if has_function_privilege('anon', 'public.mark_private_scans(uuid,text[],text[])', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.mark_private_scans(uuid,text[],text[])', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.mark_private_scans(uuid,text[],text[])', 'EXECUTE') then
    raise exception 'Marking a scan must stay reserved to the server';
  end if;

  select to_jsonb(package) into before_parcel from public.packages as package where id = parcel;
  select to_jsonb(event) - 'raw_data' into before_scan from public.tracking_events as event
  where package_id = parcel and provider_event_id = 'dhl:round';
  set local role service_role;
  if public.mark_private_scans(parcel, array['dhl:round'], array['dhl:door', 'dhl:round', 'dhl:none']) <> 2 then
    raise exception 'Not the two stored scans were marked';
  end if;
  reset role;
  if (select jsonb_object_agg(provider_event_id, raw_data) from public.tracking_events
      where package_id = parcel and provider_event_id like 'dhl:%') is distinct from
      '{"dhl:round": {"time": "x", "private_words": true, "private_place": true}, "dhl:door": {"time": "y", "private_place": true}, "dhl:hub": {"time": "z"}}'::jsonb then
    raise exception 'The marks are not the ones asked for';
  end if;
  if exists (select 1 from public.tracking_events where package_id = other and raw_data ?| array['private_words', 'private_place']) then
    raise exception 'Another parcel''s scan was marked';
  end if;
  if (select to_jsonb(package) from public.packages as package where id = parcel) is distinct from before_parcel
      or (select to_jsonb(event) - 'raw_data' from public.tracking_events as event where package_id = parcel and provider_event_id = 'dhl:round')
        is distinct from before_scan then
    raise exception 'Marking a scan changed something else of it or of its parcel';
  end if;

  -- A check stores the scan again, whole, as its new answer has it.
  insert into public.tracking_events (package_id, stage, description, location, occurred_at, provider_event_id, raw_data)
  values (parcel, 'out_for_delivery', 'On its way with Ben Sample', 'Example Town', now() - interval '3 hours', 'dhl:round', '{"time": "again"}')
  on conflict (package_id, provider_event_id) do update set raw_data = excluded.raw_data, description = excluded.description;
  if (select raw_data from public.tracking_events where package_id = parcel and provider_event_id = 'dhl:round')
      is distinct from '{"time": "again", "private_words": true, "private_place": true}'::jsonb then
    raise exception 'A scan written again lost its marks';
  end if;
  update public.tracking_events set raw_data = '{}' where package_id = parcel and provider_event_id in ('dhl:door', 'dhl:hub');
  if (select jsonb_object_agg(provider_event_id, raw_data) from public.tracking_events
      where package_id = parcel and provider_event_id in ('dhl:door', 'dhl:hub')) is distinct from
      '{"dhl:door": {"private_place": true}, "dhl:hub": {}}'::jsonb then
    raise exception 'A repair took a mark away, or gave one';
  end if;
  -- Only a mark set to false goes.
  update public.tracking_events set raw_data = raw_data || '{"private_place": false}' where package_id = parcel and provider_event_id = 'dhl:round';
  if (select raw_data from public.tracking_events where package_id = parcel and provider_event_id = 'dhl:round')
      is distinct from '{"time": "again", "private_words": true, "private_place": false}'::jsonb then
    raise exception 'A mark could not be taken back';
  end if;

  link_id := public.create_one_off_parcel('MARKS3', 'dhl', null, null, repeat('c', 64))#>>'{link,id}';
  insert into public.tracking_events (package_id, stage, description, occurred_at, provider_event_id, raw_data)
  select package_id, 'in_transit', scan, now() - interval '1 hour', 'dhl:' || scan, marks
  from public.parcel_links cross join (values ('marked', '{"private_words": true}'::jsonb), ('plain', '{}'::jsonb)) as given (scan, marks)
  where id = link_id;
  if (select jsonb_object_agg(event->>'description', jsonb_build_array(event->'private_words', event->'private_place'))
      from jsonb_array_elements(public.parcel_link_view(link_id)#>'{package,tracking_events}') as event
      where event->>'provider_event_id' like 'dhl:%') is distinct from
      '{"marked": [true, null], "plain": [null, null]}'::jsonb then
    raise exception 'A link''s page is not given its scans'' marks';
  end if;
end;
$$;

-- Two parcels that join, as the same parcel or as its two legs: the copy of a scan that stays takes the marks of the one
-- that goes, and a scan only the other parcel had keeps its own.
insert into public.packages (id, user_id, tracking_number, carrier, current_stage, created_at)
select ('a1000000-0000-0000-0000-00000000000' || at)::uuid, 'a1000000-0000-0000-0000-000000000001', number, carrier, 'out_for_delivery', now() - since
from (values ('a', 'MARKSKEPT1', 'dhl', interval '3 days'), ('b', 'MARKSGONE1', 'dhl', interval '2 days'),
  ('c', 'MARKSLEG01', 'la-poste', interval '3 days'), ('d', 'MARKSLEG02', 'dhl', interval '2 days')) as given (at, number, carrier, since);
insert into public.tracking_events (package_id, stage, description, location, occurred_at, provider_event_id, raw_data)
select ('a1000000-0000-0000-0000-00000000000' || at)::uuid, 'out_for_delivery', 'On its way with Ben Sample', 'Example Town',
  date_trunc('minute', now()) - interval '1 day', 'dhl:' || scan, marks::jsonb
from (values ('a', 'both', '{"time": "kept"}'), ('b', 'both', '{"time": "gone", "private_words": true}'),
  ('b', 'one', '{"time": "gone", "private_place": true}'),
  ('c', 'both', '{"time": "gone", "private_words": true, "private_place": true}'), ('d', 'both', '{"time": "kept"}'),
  ('c', 'one', '{"time": "gone", "private_words": true}'), ('d', 'plain', '{"time": "kept"}')) as given (at, scan, marks);

do $$
declare
  joined record;
begin
  if not private.merge_same_parcel('a1000000-0000-0000-0000-00000000000a', 'a1000000-0000-0000-0000-00000000000b', 'carrier', null) then
    raise exception 'The two parcels did not merge';
  end if;
  perform public.link_package_tracking('a1000000-0000-0000-0000-00000000000c', 'a1000000-0000-0000-0000-00000000000d');
  for joined in
    select * from (values
      ('a', '{"dhl:both": {"time": "kept", "private_words": true}, "dhl:one": {"time": "gone", "private_place": true}}'::jsonb),
      ('d', '{"dhl:both": {"time": "kept", "private_words": true, "private_place": true}, "dhl:one": {"time": "gone", "private_words": true},
        "dhl:plain": {"time": "kept"}}'::jsonb)) as expected (at, scans)
  loop
    if (select jsonb_object_agg(provider_event_id, raw_data) from public.tracking_events
        where package_id = ('a1000000-0000-0000-0000-00000000000' || joined.at)::uuid and provider_event_id like 'dhl:%')
        is distinct from joined.scans then
      raise exception 'Parcel % lost a mark, or was given one, by joining another', joined.at;
    end if;
  end loop;
end;
$$;

rollback;
