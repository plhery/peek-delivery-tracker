\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('10000000-0000-0000-0000-000000000002', 'link-test@example.test') on conflict (id) do nothing;
set local role service_role;
insert into public.packages (id, user_id, tracking_number, label, carrier, current_stage, sync_status, carrier_data)
values
 ('81000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'LINKORIGINAL1', 'Perfume', 'gls-de', 'in_transit', 'ok', '{"sender_name":"Example sender"}'),
 ('81000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'LINKDELIVERY1', 'Surprise', 'swiss-post', 'out_for_delivery', 'ok', '{}'),
 ('81000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'LINKOTHERUSER1', 'Private parcel', 'swiss-post', 'in_transit', 'ok', '{}');
update public.packages set expected_delivery = '2026-09-10' where tracking_number = 'LINKDELIVERY1';
insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at) values
 ('81000000-0000-0000-0000-000000000001', 'gls-de:early', 'accepted', 'GLS accepted', '2026-09-08T10:00:00Z'),
 ('81000000-0000-0000-0000-000000000001', 'shared-event', 'in_transit', 'Earlier copy', '2026-09-09T10:00:00Z'),
 ('81000000-0000-0000-0000-000000000002', 'shared-event', 'in_transit', 'Delivery copy', '2026-09-09T10:00:00Z'),
 ('81000000-0000-0000-0000-000000000002', 'swiss-post:latest', 'out_for_delivery', 'On vehicle', '2026-09-10T07:00:00Z');

do $$
declare
  linked public.packages;
  old_generation uuid;
begin
  if has_function_privilege('authenticated', 'public.link_package_tracking(uuid,uuid)', 'execute') then
    raise exception 'Linking must be service-only';
  end if;
  begin
    perform public.link_package_tracking('81000000-0000-0000-0000-000000000001', '81000000-0000-0000-0000-000000000003');
    raise exception 'Cross-account link was accepted';
  exception when invalid_parameter_value then null;
  end;
  select tracking_generation into old_generation from public.packages where tracking_number = 'LINKDELIVERY1';
  perform public.link_package_tracking('81000000-0000-0000-0000-000000000001', '81000000-0000-0000-0000-000000000002');
  select * into linked from public.packages where tracking_number = 'LINKDELIVERY1';
  if linked.label <> 'Perfume / Surprise' or linked.carrier <> 'swiss-post'
     or linked.current_stage <> 'out_for_delivery' or linked.expected_delivery <> '2026-09-10'
     or linked.carrier_data->>'original_carrier' <> 'gls-de'
     or linked.carrier_data->>'original_tracking_number' <> 'LINKORIGINAL1'
     or linked.carrier_data->>'sender_name' <> 'Example sender'
     or linked.tracking_generation = old_generation then
    raise exception 'Linked parcel lost identity, name, progress, ETA or generation fencing';
  end if;
  if exists (select 1 from public.packages where tracking_number = 'LINKORIGINAL1') then
    raise exception 'Duplicate parcel remains';
  end if;
  if (select count(*) from public.tracking_events where package_id = linked.id and provider_event_id <> 'app:pending') <> 3 then
    raise exception 'History was lost or duplicated';
  end if;
  if not exists (select 1 from public.tracking_events where package_id = linked.id and description = 'Delivery copy') then
    raise exception 'Delivery event must win when both trackers supplied it';
  end if;
  if public.apply_tracking_sync(linked.id, old_generation, '{"carrier_data":{}}') then
    raise exception 'Stale worker overwrote linked metadata';
  end if;
  perform public.link_package_tracking('81000000-0000-0000-0000-000000000001', linked.id);
  if (select label from public.packages where id = linked.id) <> 'Perfume / Surprise' then
    raise exception 'Retry must not concatenate names again';
  end if;
end;
$$;

-- The earlier leg's delivery stands on the joined parcel when it is newer than every scan of a delivery leg already on
-- its way. A delivery leg only accepted, or with a newer scan, keeps its own stage: the first carrier delivered to it.
do $$
declare
  legs record;
  linked public.packages;
begin
  for legs in
    select * from (values
      (1, 'out_for_delivery', '2026-09-12T08:00:00Z'::timestamptz, true),
      (2, 'accepted', '2026-09-12T08:00:00Z'::timestamptz, false),
      (3, 'in_transit', '2026-09-12T06:00:00Z'::timestamptz, false),
      (4, 'out_for_delivery', null::timestamptz, false)
    ) as pairs (pair, delivery_stage, delivered_at, ends) order by pair
  loop
    insert into public.packages (id, user_id, tracking_number, carrier, current_stage, sync_status, last_status_text, expected_delivery, carrier_data)
    values
     (('82000000-0000-0000-0000-00000000000' || legs.pair)::uuid, '10000000-0000-0000-0000-000000000001', 'ENDORIGINAL' || legs.pair, 'dpd-pl',
      'delivered', 'ok', 'Parcel delivered', null, '{"status":"delivered","current_stage":"delivered","last_update":"2026-09-12T10:00:00+02:00","delivered_at":"2026-09-12T10:00:00+02:00","provider_code":"190101"}'),
     (('83000000-0000-0000-0000-00000000000' || legs.pair)::uuid, '10000000-0000-0000-0000-000000000001', 'ENDDELIVERY' || legs.pair, 'speedy',
      legs.delivery_stage, 'error', 'With the courier', '2026-09-12', jsonb_build_object('status', 'transit', 'current_stage', legs.delivery_stage,
        'last_update', '2026-09-12T09:00:00+02:00', 'timezone', 'Europe/Sofia', 'routing', jsonb_build_object('last_event_at', '2026-09-12T07:00:00Z')));
    insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at, raw_data) values
     (('83000000-0000-0000-0000-00000000000' || legs.pair)::uuid, 'speedy:out', legs.delivery_stage, 'With the courier', '2026-09-12T07:00:00Z', '{}'),
     (('82000000-0000-0000-0000-00000000000' || legs.pair)::uuid, 'dpd-pl:end', 'delivered', 'Parcel delivered', coalesce(legs.delivered_at, '2026-09-12T08:00:00Z'),
      -- A delivery no carrier dated stands at the time of its check, which says nothing of when it was.
      case when legs.delivered_at is null then '{"observed_without_provider_timestamp":true}'::jsonb else '{}'::jsonb end);
    perform public.link_package_tracking(('82000000-0000-0000-0000-00000000000' || legs.pair)::uuid, ('83000000-0000-0000-0000-00000000000' || legs.pair)::uuid);
    select * into linked from public.packages where id = ('83000000-0000-0000-0000-00000000000' || legs.pair)::uuid;
    if linked.carrier <> 'speedy' or linked.expected_delivery <> '2026-09-12' or linked.carrier_data->>'original_carrier' <> 'dpd-pl'
       or linked.carrier_data #>> '{routing,last_event_at}' <> '2026-09-12T07:00:00Z' then
      raise exception 'Pair % lost the delivery leg''s own fields', legs.pair;
    end if;
    if legs.ends and (linked.current_stage <> 'delivered' or linked.last_status_text <> 'Parcel delivered'
         or linked.carrier_data->>'status' <> 'delivered' or linked.carrier_data->>'current_stage' <> 'delivered'
         or linked.carrier_data->>'last_update' <> '2026-09-12T10:00:00+02:00' or linked.carrier_data->>'provider_code' <> '190101'
         or linked.carrier_data->>'delivered_at' is null or linked.carrier_data ? 'timezone') then
      raise exception 'Pair % does not say what the earlier leg read last', legs.pair;
    end if;
    if not legs.ends and (linked.current_stage <> legs.delivery_stage or linked.last_status_text <> 'With the courier'
         or linked.carrier_data->>'status' <> 'transit' or linked.carrier_data ? 'delivered_at') then
      raise exception 'Pair % lost the delivery leg''s stage', legs.pair;
    end if;
  end loop;
end;
$$;
rollback;
