-- The app push queue had grown six selects deep, each adding a column by joining the scan, the device or the parcel
-- again by its id. Postgres planned all of them on each read (about 37 ms), and the dispatch's transport filter sat
-- on the outermost device join, where it could not reach the devices: a read for the 55 inbox phones built the rows
-- of all 900 phones. The queue is now one select that reads each table once, with the same columns and rows.
create or replace view public.pending_native_push_notifications with (security_invoker = true) as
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
  live_delivery.event_id is not null as live_activity_delivered,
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
left join public.live_activity_devices as live_device on live_device.user_id = device.user_id
  and live_device.installation_id = device.installation_id and live_device.disabled_at is null
left join public.live_activity_event_deliveries as live_delivery on live_delivery.device_id = live_device.id
  and live_delivery.event_id = event.id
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
notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261216140000_native_push_queue_in_one_select') on conflict do nothing;
