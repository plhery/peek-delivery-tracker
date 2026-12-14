-- A link's alert stays on through a delivery only a provider reported, which the parcel's carrier did not show
-- (`unconfirmed_delivery_until` in `carrier_data`, three days, 20261021080000), as through a followed return
-- (20261203190000): the server checks the parcel daily meanwhile, and its alert tells a delivery the carrier disputes.
-- A guest can turn one on then too, and the maintenance pass spares it until the date has passed. The alert queue says
-- which delivery is unconfirmed (`unconfirmed_delivery`), so the server keeps that alert after telling the delivery.
--
-- An alert keeps the time zone its browser or phone sent (`timezone`), which its notifications are worded in: an
-- estimate's day, a delivery window, a delivery's time. One without, as the apps and browsers before it, is worded on
-- Zurich's clock. Adding or asking again for an alert replaces the zone with the one sent, or none.
-- Otherwise as 20261203190000.

alter table public.parcel_link_alerts add column timezone text
  constraint parcel_link_alerts_timezone_check check (timezone is null or char_length(timezone) between 1 and 64);

-- Whether a parcel's delivery is one only a provider reported, still checked; false without a readable date.
create or replace function private.unconfirmed_delivery(p_stage text, p_carrier_data jsonb)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(p_stage = 'delivered' and case
    when pg_input_is_valid(p_carrier_data ->> 'unconfirmed_delivery_until', 'timestamptz')
      then (p_carrier_data ->> 'unconfirmed_delivery_until')::timestamptz > now()
  end, false);
$$;

revoke all on function private.unconfirmed_delivery(text, jsonb) from public, anon, authenticated;

-- Whether a parcel's journey is over for its link alerts: delivered or returned, but for a return held on the schedule,
-- a return still followed and a delivery still unconfirmed.
create or replace function private.link_alerts_over(p_stage text, p_carrier_data jsonb)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(p_stage in ('delivered', 'returned')
    and not (p_stage = 'returned' and p_carrier_data ->> 'return_held' is not distinct from 'true')
    and not private.return_followed(p_stage, p_carrier_data)
    and not private.unconfirmed_delivery(p_stage, p_carrier_data), false);
$$;

revoke all on function private.link_alerts_over(text, jsonb) from public, anon, authenticated;

drop function public.add_parcel_link_alert(text, text, text, text, text, text, text);

create function public.add_parcel_link_alert(
  p_link_id text,
  p_owner_key_hash text,
  p_endpoint text,
  p_p256dh text,
  p_auth text,
  p_locale text,
  p_preset text,
  p_timezone text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  link public.parcel_links;
  is_owner boolean;
begin
  -- One alert at a time per link, so the count below holds.
  select * into link from public.parcel_links where id = p_link_id for update;
  if not found or public.parcel_link_forget_at(link) <= now() then return null; end if;
  is_owner := coalesce(link.owner_key_hash = p_owner_key_hash, false);
  if not link.shared and not is_owner then return 'stopped'; end if;
  if exists (
    select 1 from public.packages as package
    where package.id = link.package_id and private.link_alerts_over(package.current_stage, package.carrier_data)
  ) then
    return 'finished';
  end if;

  update public.parcel_link_alerts
  set p256dh = p_p256dh, auth = p_auth, locale = p_locale, preset = p_preset, timezone = p_timezone,
    owner = owner or is_owner, failures = 0
  where link_id = link.id and endpoint = p_endpoint;
  if found then return 'updated'; end if;

  if (
    select count(*) from public.parcel_link_alerts where link_id = link.id and owner = is_owner
  ) >= 10 then
    return 'full';
  end if;
  insert into public.parcel_link_alerts (link_id, endpoint, p256dh, auth, locale, preset, timezone, owner)
  values (link.id, p_endpoint, p_p256dh, p_auth, p_locale, p_preset, p_timezone, is_owner);
  return 'added';
end;
$$;

revoke all on function public.add_parcel_link_alert(text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.add_parcel_link_alert(text, text, text, text, text, text, text, text) to service_role;

drop function public.add_parcel_link_app_alert(text, text, text, text, text, text, text, text, text, text);

create function public.add_parcel_link_app_alert(
  p_link_id text,
  p_owner_key_hash text,
  p_token text,
  p_environment text,
  p_locale text,
  p_preset text,
  p_transport text default 'apns',
  p_endpoint text default null,
  p_p256dh text default null,
  p_auth text default null,
  p_timezone text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  link public.parcel_links;
  is_owner boolean;
  fcm boolean := p_transport = 'fcm';
  app boolean := p_transport in ('unifiedpush', 'inbox');
begin
  if p_transport is null or p_transport not in ('apns', 'fcm', 'unifiedpush', 'inbox') then
    raise exception 'Unknown notification transport %', p_transport using errcode = '22023';
  end if;
  if num_nonnulls(p_endpoint, p_p256dh, p_auth) <> (case when p_transport = 'unifiedpush' then 3 else 0 end) then
    raise exception 'An endpoint and its keys go with the unifiedpush transport alone' using errcode = '22023';
  end if;
  -- One alert at a time per link, so the count below holds.
  select * into link from public.parcel_links where id = p_link_id for update;
  if not found or public.parcel_link_forget_at(link) <= now() then return null; end if;
  is_owner := coalesce(link.owner_key_hash = p_owner_key_hash, false);
  if not link.shared and not is_owner then return 'stopped'; end if;
  if exists (
    select 1 from public.packages as package
    where package.id = link.package_id and private.link_alerts_over(package.current_stage, package.carrier_data)
  ) then
    return 'finished';
  end if;

  if app then
    update public.parcel_link_alerts
    set app_transport = p_transport, app_endpoint = p_endpoint, app_p256dh = p_p256dh, app_auth = p_auth,
      locale = p_locale, preset = p_preset, timezone = p_timezone, owner = owner or is_owner, failures = 0
    where link_id = link.id and app_token = p_token;
  elsif fcm then
    update public.parcel_link_alerts
    set locale = p_locale, preset = p_preset, timezone = p_timezone, owner = owner or is_owner, failures = 0
    where link_id = link.id and fcm_token = p_token;
  else
    update public.parcel_link_alerts
    set apns_environment = p_environment, locale = p_locale, preset = p_preset, timezone = p_timezone,
      owner = owner or is_owner, failures = 0
    where link_id = link.id and apns_token = p_token;
  end if;
  if found then return 'updated'; end if;

  if (
    select count(*) from public.parcel_link_alerts where link_id = link.id and owner = is_owner
  ) >= 10 then
    return 'full';
  end if;
  insert into public.parcel_link_alerts (
    link_id, apns_token, apns_environment, fcm_token, app_transport, app_token, app_endpoint, app_p256dh, app_auth,
    locale, preset, timezone, owner
  )
  values (
    link.id,
    case when fcm or app then null else p_token end,
    case when fcm or app then null else p_environment end,
    case when fcm then p_token end,
    case when app then p_transport end,
    case when app then p_token end,
    p_endpoint, p_p256dh, p_auth,
    p_locale, p_preset, p_timezone, is_owner
  );
  return 'added';
end;
$$;

revoke all on function public.add_parcel_link_app_alert(text, text, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.add_parcel_link_app_alert(text, text, text, text, text, text, text, text, text, text, text) to service_role;

create or replace function public.forget_expired_parcel_links()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  expired record;
  links integer := 0;
  packages integer := 0;
  stopped integer := 0;
  alerts integer := 0;
begin
  for expired in
    select link.id, link.package_id, package.tracking_number
    from public.parcel_links as link
    join public.packages as package on package.id = link.package_id
    where link.created_by is null
      -- No forget date is earlier than 30 days after the lookup, and an
      -- undelivered parcel's is 90 days after its link was last opened.
      and link.created_at <= now() - interval '30 days'
      and (
        package.current_stage in ('delivered', 'returned')
        or link.last_opened_at <= now() - interval '90 days'
      )
      and public.parcel_link_forget_at(link) <= now()
    order by package.tracking_number, link.id
    limit 500
  loop
    perform private.lock_one_off_number(expired.tracking_number);
    delete from public.parcel_links as link
    where link.id = expired.id
      and link.created_by is null
      and public.parcel_link_forget_at(link) <= now();
    if found then
      links := links + 1;
      if private.forget_orphaned_one_off(expired.package_id) then
        packages := packages + 1;
      end if;
    end if;
  end loop;

  delete from public.parcel_links as link
  where link.created_by is not null
    and not link.shared
    and public.parcel_link_forget_at(link) <= now();
  get diagnostics stopped = row_count;

  -- An alert ends with the journey, once a held return's hold, a return's
  -- follow-up or an unconfirmed delivery's is over. One with a scan still to
  -- announce waits for the server to send it.
  delete from public.parcel_link_alerts as alert
  using public.parcel_links as link, public.packages as package
  where link.id = alert.link_id
    and package.id = link.package_id
    and private.link_alerts_over(package.current_stage, package.carrier_data)
    and not exists (
      select 1 from public.pending_parcel_link_alerts as pending where pending.alert_id = alert.id
    );
  get diagnostics alerts = row_count;

  return jsonb_build_object('links', links, 'packages', packages, 'stopped', stopped, 'alerts', alerts);
end;
$$;

-- The queue is read by the service role, which runs no private function: the test is written out, as for
-- `return_followed` (20261203163000).
do $$
declare
  definition text;
begin
  perform set_config('search_path', '', true);
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'pending_parcel_link_alerts' and column_name = 'unconfirmed_delivery'
  ) then return; end if;
  definition := regexp_replace(pg_get_viewdef('public.pending_parcel_link_alerts'::regclass, true), ';\s*$', '');
  execute format($view$
    create or replace view public.pending_parcel_link_alerts with (security_invoker = true) as
    select pending.*, coalesce(unconfirmed_package.current_stage = 'delivered'
      and pg_input_is_valid(unconfirmed_package.carrier_data ->> 'unconfirmed_delivery_until', 'timestamptz')
      and (unconfirmed_package.carrier_data ->> 'unconfirmed_delivery_until')::timestamptz > now(), false) as unconfirmed_delivery,
      zoned_alert.timezone
    from (%s) as pending
    left join public.packages as unconfirmed_package on unconfirmed_package.id = pending.package_id
    left join public.parcel_link_alerts as zoned_alert on zoned_alert.id = pending.alert_id
  $view$, definition);
  revoke all on public.pending_parcel_link_alerts from public, anon, authenticated;
  grant select on public.pending_parcel_link_alerts to service_role;
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261214220000_link_alert_deliveries_and_timezones') on conflict do nothing;
