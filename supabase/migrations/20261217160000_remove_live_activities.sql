-- After its server.
-- Peek no longer sends Live Activities. Their devices, tokens, receipts and revocations go, with the queue that read
-- them and the triggers that guarded them; the iPhone push queue loses the column that told a banner a Live Activity
-- had already shown its scan; a Live Activity device no longer makes an account wait for its parcels; and a same-parcel
-- merge or a leg link no longer moves Live Activity rows. A merge recorded before this still names the tokens' table:
-- Undo leaves that entry out. An app from before withdraws its registrations through a route that now only answers.
do $migration$
declare
  link_definition text := pg_get_functiondef('public.link_package_tracking(uuid,uuid)'::regprocedure);
  merge_definition text := pg_get_functiondef('private.merge_same_parcel(uuid,uuid,text,jsonb)'::regprocedure);
  undo_definition text := pg_get_functiondef('private.undo_same_parcel_merge(uuid)'::regprocedure);
  unwatched_definition text := pg_get_functiondef('public.unwatched_package_ids(timestamp with time zone)'::regprocedure);
  paged_definition text := pg_get_functiondef('public.unwatched_package_ids(timestamp with time zone,uuid,integer)'::regprocedure);
  waiting_definition text := pg_get_functiondef('public.waiting_package_ids(timestamp with time zone,timestamp with time zone)'::regprocedure);
  link_move constant text := '  -- A Live Activity on the earlier leg goes on with the linked parcel, with the scans it already showed, unless that
  -- device follows the delivery leg already; the numbers an email named with the earlier leg''s stay the account''s.
  update public.live_activity_update_tokens as token set package_id = p_delivery_id
  where token.package_id = p_original_id
    and not exists (select 1 from public.live_activity_update_tokens as own
      where own.package_id = p_delivery_id and own.device_id = token.device_id);
  update public.live_activity_event_deliveries set package_id = p_delivery_id where package_id = p_original_id;
';
  merge_declare constant text := '  moved_tokens jsonb;
';
  merge_attached constant text := 'array[''public.live_activity_update_tokens'', ''private.hand_stage_changes'',';
  merge_tokens constant text := '  -- A Live Activity on the other parcel goes on with the kept one, unless that device follows it already, and the
  -- numbers an email named with the other parcel''s stay the account''s.
  with moved as (
    update public.live_activity_update_tokens as token set package_id = kept.id
    where token.package_id = absorbed.id
      and not exists (select 1 from public.live_activity_update_tokens as own where own.package_id = kept.id and own.device_id = token.device_id)
    returning token.id
  )
  select coalesce(jsonb_agg(id), ''[]'') into moved_tokens from moved;
';
  merge_receipts constant text := ' where r.event_id = gone.id),
      ''live'', (select coalesce(jsonb_agg(to_jsonb(r)), ''[]'') from public.live_activity_event_deliveries r where r.event_id = gone.id))), ''[]'')';
  merge_events constant text := '  update public.live_activity_event_deliveries set package_id = kept.id where package_id = absorbed.id;
';
  merge_snapshot constant text := '    ''tokens'', moved_tokens,
';
  undo_events constant text := '  update public.live_activity_event_deliveries set package_id = absorbed.id
  where package_id = kept.id and event_id::text in (select jsonb_array_elements_text(saved -> ''events''));
';
  undo_receipts constant text := '  perform private.restore_rows(''public.live_activity_event_deliveries'',
    (select coalesce(jsonb_agg(receipt), ''[]'') from jsonb_array_elements(saved -> ''dropped_events'') gone,
      jsonb_array_elements(gone -> ''live'') receipt));
';
  undo_tokens constant text := '  update public.live_activity_update_tokens set package_id = absorbed.id
  where package_id = kept.id and id::text in (select jsonb_array_elements_text(coalesce(saved -> ''tokens'', ''[]'')));
';
  undo_attached constant text := '  for attached in select key, value from jsonb_each(saved -> ''attached'') loop
    perform private.restore_rows(attached.key::regclass, case when attached.key = ''public.live_activity_update_tokens''
      then (select coalesce(jsonb_agg(token), ''[]'') from jsonb_array_elements(attached.value) as token
        where not coalesce(saved -> ''tokens'', ''[]'') ? (token ->> ''id''))
      else attached.value end);
  end loop;';
  unwatched_device constant text := '    and not exists (
      select 1 from public.live_activity_devices as device
      where device.user_id = package.user_id and device.disabled_at is null
    )
';
  waiting_device constant text := '      or exists (
        select 1 from public.live_activity_devices as device
        where device.user_id = package.user_id and device.disabled_at is null
      )
';
begin
  -- Each fragment is changed where it is, once: a function that has changed since is not changed blindly.
  if (length(link_definition) - length(replace(link_definition, link_move, ''))) / length(link_move) <> 1 then
    raise exception 'public.link_package_tracking is not the function this migration changes';
  end if;
  if (length(merge_definition) - length(replace(merge_definition, merge_declare, ''))) / length(merge_declare) <> 1
      or (length(merge_definition) - length(replace(merge_definition, merge_attached, ''))) / length(merge_attached) <> 1
      or (length(merge_definition) - length(replace(merge_definition, merge_tokens, ''))) / length(merge_tokens) <> 1
      or (length(merge_definition) - length(replace(merge_definition, merge_receipts, ''))) / length(merge_receipts) <> 1
      or (length(merge_definition) - length(replace(merge_definition, merge_events, ''))) / length(merge_events) <> 1
      or (length(merge_definition) - length(replace(merge_definition, merge_snapshot, ''))) / length(merge_snapshot) <> 1 then
    raise exception 'private.merge_same_parcel is not the function this migration changes';
  end if;
  if (length(undo_definition) - length(replace(undo_definition, undo_events, ''))) / length(undo_events) <> 1
      or (length(undo_definition) - length(replace(undo_definition, undo_receipts, ''))) / length(undo_receipts) <> 1
      or (length(undo_definition) - length(replace(undo_definition, undo_tokens, ''))) / length(undo_tokens) <> 1
      or (length(undo_definition) - length(replace(undo_definition, undo_attached, ''))) / length(undo_attached) <> 1 then
    raise exception 'private.undo_same_parcel_merge is not the function this migration changes';
  end if;
  if (length(unwatched_definition) - length(replace(unwatched_definition, unwatched_device, ''))) / length(unwatched_device) <> 1
      or (length(paged_definition) - length(replace(paged_definition, unwatched_device, ''))) / length(unwatched_device) <> 1 then
    raise exception 'public.unwatched_package_ids is not the function this migration changes';
  end if;
  if (length(waiting_definition) - length(replace(waiting_definition, waiting_device, ''))) / length(waiting_device) <> 1 then
    raise exception 'public.waiting_package_ids is not the function this migration changes';
  end if;

  execute replace(link_definition, link_move, '  -- The numbers an email named with the earlier leg''s stay the account''s.
');
  merge_definition := replace(merge_definition, merge_declare, '');
  merge_definition := replace(merge_definition, merge_attached, 'array[''private.hand_stage_changes'',');
  merge_definition := replace(merge_definition, merge_tokens, '  -- The numbers an email named with the other parcel''s stay the account''s.
');
  merge_definition := replace(merge_definition, merge_receipts, ' where r.event_id = gone.id))), ''[]'')');
  merge_definition := replace(merge_definition, merge_events, '');
  execute replace(merge_definition, merge_snapshot, '');
  undo_definition := replace(undo_definition, undo_events, '');
  undo_definition := replace(undo_definition, undo_receipts, '');
  undo_definition := replace(undo_definition, undo_tokens, '');
  execute replace(undo_definition, undo_attached, '  -- A merge from before Live Activities were removed still names their tokens'' table, which is gone.
  for attached in select key, value from jsonb_each(saved -> ''attached'') where key <> ''public.live_activity_update_tokens'' loop
    perform private.restore_rows(attached.key::regclass, attached.value);
  end loop;');
  execute replace(unwatched_definition, unwatched_device, '');
  execute replace(paged_definition, unwatched_device, '');
  execute replace(waiting_definition, waiting_device, '');
end $migration$;

-- A view's column cannot be dropped in place.
drop view public.pending_native_push_notifications;
create view public.pending_native_push_notifications with (security_invoker = true) as
select
  device.id as device_id,
  device.token,
  device.environment,
  device.locale,
  event.id as event_id,
  event.package_id,
  package.label,
  event.stage,
  event.description,
  event.location,
  event.occurred_at,
  event.created_at as event_created_at,
  package.expected_delivery,
  package.expected_delivery is not null and package.expected_delivery_changed_at is not null
    and package.expected_delivery_changed_at >= event.created_at as expected_delivery_changed,
  coalesce(preference.timezone, 'Europe/Zurich') as timezone,
  device.installation_id,
  (event.raw_data -> 'observed_without_provider_timestamp') is distinct from 'true'::jsonb
    and coalesce((event.raw_data ->> 'time') ~ '[T ][0-9]{2}:[0-9]{2}', false) as event_has_time,
  event.raw_data -> 'tie_order' as tie_order,
  event.raw_data ->> 'time' as event_time,
  exists (
    select 1 from public.packages as owned
    join public.notification_preferences as chosen on chosen.user_id = owned.user_id
    where owned.id = event.package_id and chosen.timezone_chosen
  ) as timezone_chosen,
  device.transport,
  -- Read for the listed rows only: carried through the joins, the parcels' data slowed each read by a third.
  (select listed.carrier_data ->> 'expected_delivery_from' from public.packages as listed where listed.id = event.package_id)
    as expected_delivery_from,
  device.endpoint,
  device.p256dh,
  device.auth
from public.native_push_devices as device
join public.packages as package on package.user_id = device.user_id
join public.tracking_events as event on event.package_id = package.id and event.created_at > device.subscribed_at
  and event.provider_event_id is distinct from 'app:registered' and event.provider_event_id is distinct from 'app:pending'
  and event.stage <> 'pending'
left join public.notification_preferences as preference on preference.user_id = device.user_id
left join public.native_push_deliveries as delivery on delivery.device_id = device.id and delivery.event_id = event.id
where device.disabled_at is null
  and event.created_at > now() - interval '2 days'
  and package.notifications_muted is false
  and event.stage = any(coalesce(preference.enabled_stages, array['registered', 'accepted', 'in_transit', 'customs',
    'out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered', 'returned', 'exception']))
  and (preference.quiet_hours_start is null or preference.quiet_hours_end is null or case
    when preference.quiet_hours_start < preference.quiet_hours_end then
      (now() at time zone preference.timezone)::time < preference.quiet_hours_start
      or (now() at time zone preference.timezone)::time >= preference.quiet_hours_end
    else
      (now() at time zone preference.timezone)::time < preference.quiet_hours_start
      and (now() at time zone preference.timezone)::time >= preference.quiet_hours_end
    end)
  and delivery.event_id is null;
revoke all on public.pending_native_push_notifications from public, anon, authenticated;
grant select on public.pending_native_push_notifications to service_role;

drop view public.pending_live_activity_events;
-- Their triggers go with them.
drop table public.live_activity_event_deliveries;
drop table public.live_activity_update_tokens;
drop table public.live_activity_devices;
drop table public.live_activity_revocations;
drop function public.revoke_live_activity_device(uuid, text);
drop function public.guard_live_activity_registration();
drop function public.clear_live_activity_state_on_rebind();
drop function public.enforce_live_activity_delivery_owner();
drop function public.enforce_live_activity_token_owner();
drop function public.preserve_live_activity_start_epoch();
drop function public.preserve_live_activity_subscription_epoch();
notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261217160000_remove_live_activities') on conflict do nothing;
