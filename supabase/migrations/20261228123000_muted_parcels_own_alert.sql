-- A parcel followed without an account keeps that browser's or phone's own alert once an account has it. Its
-- notifications turned off there quiet that alert too, the reminder of the last day to collect among them, as the
-- account's own. Someone the parcel was shared with is still reminded.
create or replace function private.link_alert_reminds(p_alert public.parcel_link_alerts, p_link public.parcel_links, p_package public.packages)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_alert.preset in ('all', 'important')
    and (p_alert.owner or (p_link.shared and not p_link.gift))
    and not (p_alert.owner and p_package.notifications_muted)
    and not exists (
      select 1 from public.packages as own_package
      where own_package.tracking_number = p_package.tracking_number and own_package.user_id is not null
        and (own_package.carrier = p_package.carrier or p_package.carrier = 'unknown')
        and (p_package.dpd_postcode is null
          or lower(replace(own_package.dpd_postcode, ' ', '')) = lower(replace(p_package.dpd_postcode, ' ', '')))
        and (p_package.phone_digits is null or own_package.phone_digits = p_package.phone_digits)
        and own_package.user_id in (
          select own.user_id from public.push_subscriptions own
          where own.endpoint = p_alert.endpoint and own.disabled_at is null
          union all
          select own.user_id from public.native_push_devices own
          where own.disabled_at is null
            and ((own.transport = 'apns' and own.token = p_alert.apns_token)
              or (own.transport = 'fcm' and own.token = p_alert.fcm_token)
              or (own.transport in ('unifiedpush', 'inbox') and own.token = p_alert.app_token))
        )
    );
$$;

insert into public.applied_migrations (name) values ('20261228123000_muted_parcels_own_alert') on conflict do nothing;
