-- Notifications sent per UTC day, for the usage dashboard's "Notifications opened": by the platform they went to and
-- their kind, beside the taps the apps and the web count as `notification-open` (docs/ANALYTICS.md). Counts only: no
-- account, parcel, browser or phone.
--
-- One notification is one send to one browser or phone, which may tell several of a parcel's events at once: the rows
-- of one send share their time. A parcel's news to its account is `delivery`, to a parcel link's alerts `link`. The
-- notices that a parcel was added from an email or by an assistant, and friends' notices, keep their sends a few hours
-- or days only, and are left out. A send to a browser, phone or link alert removed since, or about a parcel deleted
-- since, goes with it, so a week reads a little lower the longer after it is read.
create view metrics.push_sends_daily as
with web as (
  select (delivery.sent_at at time zone 'UTC')::date as day, 'web'::text as platform, 'delivery'::text as kind,
    count(distinct (delivery.subscription_id, delivery.sent_at))::integer as sent
  from public.push_deliveries as delivery
  group by 1
), app as (
  select (delivery.sent_at at time zone 'UTC')::date as day,
    case when device.transport in ('fcm', 'unifiedpush', 'inbox') then 'android' else 'apple' end as platform,
    'delivery'::text as kind,
    count(distinct (delivery.device_id, delivery.sent_at))::integer as sent
  from public.native_push_deliveries as delivery
  join public.native_push_devices as device on device.id = delivery.device_id
  group by 1, 2
), link as (
  select (delivery.sent_at at time zone 'UTC')::date as day,
    case when alert.apns_token is not null then 'apple'
      when alert.fcm_token is not null or alert.app_transport in ('unifiedpush', 'inbox') then 'android'
      else 'web' end as platform,
    'link'::text as kind,
    count(distinct (delivery.alert_id, delivery.sent_at))::integer as sent
  from public.parcel_link_alert_deliveries as delivery
  join public.parcel_link_alerts as alert on alert.id = delivery.alert_id
  group by 1, 2
)
select day, platform, kind, sent from web
union all
select day, platform, kind, sent from app
union all
select day, platform, kind, sent from link;

comment on view metrics.push_sends_daily is
  'Notifications sent per UTC day, by platform (web, apple, android) and kind (delivery: an account''s parcel news; link: a parcel link''s alerts), one per send to a browser or phone (public.push_deliveries, native_push_deliveries, parcel_link_alert_deliveries).';

grant select on metrics.push_sends_daily to metrics_reader;

insert into public.applied_migrations (name) values ('20261206235500_push_sends_daily') on conflict do nothing;
