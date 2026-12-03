-- A guest can turn a link's alert on, in the browser or in the app, while its return is followed
-- (`return_followed_until` in `carrier_data`, three days after the return was first read,
-- 20261203163000): the server still checks the parcel hourly and keeps the alerts already on.
-- Otherwise as 20261113051000 and 20261115234000. The maintenance pass deletes the alerts of a
-- return without that date again: 20261203163000's test of it was null, not false, for one.

-- Whether a parcel is a return still followed; false without a readable date.
create or replace function private.return_followed(p_stage text, p_carrier_data jsonb)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(p_stage = 'returned' and case
    when pg_input_is_valid(p_carrier_data ->> 'return_followed_until', 'timestamptz')
      then (p_carrier_data ->> 'return_followed_until')::timestamptz > now()
  end, false);
$$;

revoke all on function private.return_followed(text, jsonb) from public, anon, authenticated;

create or replace function public.add_parcel_link_alert(p_link_id text, p_owner_key_hash text, p_endpoint text, p_p256dh text, p_auth text, p_locale text, p_preset text)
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
    where package.id = link.package_id and package.current_stage in ('delivered', 'returned')
      and not (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' is not distinct from 'true')
      and not private.return_followed(package.current_stage, package.carrier_data)
  ) then
    return 'finished';
  end if;

  update public.parcel_link_alerts
  set p256dh = p_p256dh, auth = p_auth, locale = p_locale, preset = p_preset,
    owner = owner or is_owner, failures = 0
  where link_id = link.id and endpoint = p_endpoint;
  if found then return 'updated'; end if;

  if (
    select count(*) from public.parcel_link_alerts where link_id = link.id and owner = is_owner
  ) >= 10 then
    return 'full';
  end if;
  insert into public.parcel_link_alerts (link_id, endpoint, p256dh, auth, locale, preset, owner)
  values (link.id, p_endpoint, p_p256dh, p_auth, p_locale, p_preset, is_owner);
  return 'added';
end;
$$;

create or replace function public.add_parcel_link_app_alert(
  p_link_id text,
  p_owner_key_hash text,
  p_token text,
  p_environment text,
  p_locale text,
  p_preset text,
  p_transport text default 'apns',
  p_endpoint text default null,
  p_p256dh text default null,
  p_auth text default null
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
    where package.id = link.package_id and package.current_stage in ('delivered', 'returned')
      and not (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' is not distinct from 'true')
      and not private.return_followed(package.current_stage, package.carrier_data)
  ) then
    return 'finished';
  end if;

  if app then
    update public.parcel_link_alerts
    set app_transport = p_transport, app_endpoint = p_endpoint, app_p256dh = p_p256dh, app_auth = p_auth,
      locale = p_locale, preset = p_preset, owner = owner or is_owner, failures = 0
    where link_id = link.id and app_token = p_token;
  elsif fcm then
    update public.parcel_link_alerts
    set locale = p_locale, preset = p_preset, owner = owner or is_owner, failures = 0
    where link_id = link.id and fcm_token = p_token;
  else
    update public.parcel_link_alerts
    set apns_environment = p_environment, locale = p_locale, preset = p_preset,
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
    locale, preset, owner
  )
  values (
    link.id,
    case when fcm or app then null else p_token end,
    case when fcm or app then null else p_environment end,
    case when fcm then p_token end,
    case when app then p_transport end,
    case when app then p_token end,
    p_endpoint, p_p256dh, p_auth,
    p_locale, p_preset, is_owner
  );
  return 'added';
end;
$$;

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

  -- An alert ends with the journey, once a held return's hold or a return's
  -- follow-up is over. One with a scan still to announce waits for the server
  -- to send it.
  delete from public.parcel_link_alerts as alert
  using public.parcel_links as link, public.packages as package
  where link.id = alert.link_id
    and package.id = link.package_id
    and package.current_stage in ('delivered', 'returned')
    and not (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' is not distinct from 'true')
    and not private.return_followed(package.current_stage, package.carrier_data)
    and not exists (
      select 1 from public.pending_parcel_link_alerts as pending where pending.alert_id = alert.id
    );
  get diagnostics alerts = row_count;

  return jsonb_build_object('links', links, 'packages', packages, 'stopped', stopped, 'alerts', alerts);
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261203190000_followed_return_alerts') on conflict do nothing;
