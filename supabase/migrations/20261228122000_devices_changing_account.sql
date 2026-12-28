-- A phone that couldn't reach the server when its reader signed out is still on that account's notifications, until it
-- or another account registers it again. The registration then passes to the other account, whose sign-outs end the
-- alerts on that account's parcels alone: one the phone had turned on for a parcel before the first account kept it
-- would ring for whoever holds the phone now. Those alerts end as the registration passes, a browser's as a phone's.
-- Alerts on a parcel in no account, or on a link somebody shared, stay.
create function public.end_replaced_account_alerts()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  address constant text := case tg_table_name when 'push_subscriptions' then to_jsonb(old) ->> 'endpoint' else to_jsonb(old) ->> 'token' end;
begin
  delete from public.parcel_link_alerts as alert
  using public.parcel_links as link, public.packages as package
  where link.id = alert.link_id and package.id = link.package_id and package.user_id = old.user_id and alert.owner
    and case tg_table_name when 'push_subscriptions' then alert.endpoint = address
      else address in (alert.apns_token, alert.fcm_token, alert.app_token) end;
  return null;
end;
$$;

revoke all on function public.end_replaced_account_alerts() from public, anon, authenticated;

create trigger push_subscriptions_end_replaced_account_alerts
after update of user_id on public.push_subscriptions
for each row when (old.user_id is distinct from new.user_id) execute function public.end_replaced_account_alerts();

create trigger native_push_devices_end_replaced_account_alerts
after update of user_id on public.native_push_devices
for each row when (old.user_id is distinct from new.user_id) execute function public.end_replaced_account_alerts();

comment on function public.end_replaced_account_alerts() is
  'Ends a device''s own alerts on parcels its last account kept, once another account registers the device.';

insert into public.applied_migrations (name) values ('20261228122000_devices_changing_account') on conflict do nothing;
