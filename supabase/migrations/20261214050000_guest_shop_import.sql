-- Import from shops for guests (docs/ARCHITECTURE.md, Import from shops), off until SHOP_IMPORT_GUESTS opens it. A guest's
-- app adds a parcel it imported from a shop as a lookup does (create_one_off_parcel with p_shop_site and p_shop_name), and
-- then posts what it reads on the shop's Track page against the parcel's link, with its owner key
-- (apply_link_shop_reading), stored as an account's reading is (apply_shop_reading, 20261212010000_shop_import).
--
-- So that a reading is its owner's alone, a parcel imported from a shop is never shared: a lookup, a carrier change or a
-- postcode filed never finds one for another link, and a shop's parcel moved by its own link's change of carrier or
-- postcode stays filed under its site. Signing in keeps such a parcel as it is (claim_parcel_link hands a parcel only
-- its link holds to the account), with its site and readings, so the account's own import goes on reading it.
--
-- Apply this before deploying the server that uses it. The server before it keeps working: its calls send none of the
-- new arguments, which default to none, and apply_shop_reading answers as before.

drop function public.create_one_off_parcel(text, text, text, text, text, text, text);
create function public.create_one_off_parcel(
  p_tracking_number text,
  p_carrier text,
  p_tracking_url text,
  p_dpd_postcode text,
  p_owner_key_hash text,
  p_phone_digits text default null,
  p_postcode_country text default null,
  p_shop_site text default null,
  p_shop_name text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_tracking text := upper(regexp_replace(coalesce(p_tracking_number, ''), '[[:space:].-]', '', 'g'));
  normalized_url text := nullif(btrim(coalesce(p_tracking_url, '')), '');
  normalized_postcode text := nullif(btrim(coalesce(p_dpd_postcode, '')), '');
  normalized_digits text := nullif(btrim(coalesce(p_phone_digits, '')), '');
  normalized_country text;
  target_id uuid;
  link_id text;
  created boolean := false;
begin
  if char_length(normalized_tracking) not between 4 and 40
      or (normalized_tracking !~ '^[A-Z0-9]+(_[A-Z0-9]+)?$' and normalized_tracking !~ '^\d{4}/\d{8}$')
      or (normalized_tracking !~ '[0-9]' and normalized_tracking !~ '^[A-Z]{6,}$')
      or p_carrier is null
      or p_owner_key_hash is null then
    raise exception 'Invalid one-off parcel' using errcode = '22023';
  end if;
  normalized_tracking := private.carrier_tracking_number(p_tracking_number, p_carrier);
  normalized_country := case when normalized_postcode is not null then private.given_postcode_country(p_postcode_country) end;

  perform private.lock_one_off_number(normalized_tracking);
  -- A parcel imported from a shop is always a new one; no other lookup is given one.
  if p_shop_site is null then
    select package.id into target_id
    from public.packages as package
    where package.one_off
      and package.user_id is null
      and package.tracking_number = normalized_tracking
      and (package.carrier = p_carrier or package.carrier_data->>'auto_changed_from' = p_carrier)
      and package.tracking_url is not distinct from normalized_url
      and package.dpd_postcode is not distinct from normalized_postcode
      and private.postcode_country(package.carrier_data, package.dpd_postcode) is not distinct from normalized_country
      and package.phone_digits is not distinct from normalized_digits
      and package.shop_site is null
    order by package.created_at desc
    limit 1;
  end if;

  if target_id is null then
    insert into public.packages (user_id, one_off, tracking_number, label, carrier, tracking_url, dpd_postcode, phone_digits, carrier_data,
      shop_site, shop_name)
    values (null, true, normalized_tracking, '', p_carrier, normalized_url, normalized_postcode, normalized_digits,
      private.postcode_country_data(normalized_postcode, normalized_country), p_shop_site, p_shop_name)
    returning id into target_id;
    created := true;
  end if;

  insert into public.parcel_links (package_id, owner_key_hash)
  values (target_id, p_owner_key_hash)
  returning id into link_id;

  return public.public_parcel(link_id, p_owner_key_hash) || jsonb_build_object('created', created);
end;
$$;
revoke all on function public.create_one_off_parcel(text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_one_off_parcel(text, text, text, text, text, text, text, text, text) to service_role;

create or replace function public.change_parcel_link_carrier(
  p_link_id text,
  p_owner_key_hash text,
  p_carrier text,
  p_tracking_url text,
  p_dpd_postcode text,
  p_phone_digits text default null,
  p_postcode_country text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_url text := nullif(btrim(coalesce(p_tracking_url, '')), '');
  normalized_postcode text := nullif(btrim(coalesce(p_dpd_postcode, '')), '');
  normalized_digits text := nullif(btrim(coalesce(p_phone_digits, '')), '');
  normalized_country text;
  link public.parcel_links;
  previous public.packages;
  target_id uuid;
  created boolean := false;
  orphaned boolean := false;
begin
  if p_owner_key_hash is null or p_carrier is null then
    raise exception 'Invalid carrier change' using errcode = '22023';
  end if;
  normalized_country := case when normalized_postcode is not null then private.given_postcode_country(p_postcode_country) end;
  select parcel.tracking_number into previous.tracking_number
  from public.parcel_links as stored
  join public.packages as parcel on parcel.id = stored.package_id
  where stored.id = p_link_id and stored.owner_key_hash = p_owner_key_hash;
  if not found then return null; end if;

  -- Under the number's lock, as a lookup and a forgetting take it.
  perform private.lock_one_off_number(previous.tracking_number);
  select * into link from public.parcel_links
  where id = p_link_id and owner_key_hash = p_owner_key_hash
  for update;
  if not found or public.parcel_link_forget_at(link) <= now() then return null; end if;
  select * into previous from public.packages where id = link.package_id;
  if not previous.one_off or previous.user_id is not null then return null; end if;

  select package.id into target_id
  from public.packages as package
  where package.one_off
    and package.user_id is null
    and package.tracking_number = previous.tracking_number
    and (package.carrier = p_carrier or package.carrier_data->>'auto_changed_from' = p_carrier)
    and package.tracking_url is not distinct from normalized_url
    and package.dpd_postcode is not distinct from normalized_postcode
    and private.postcode_country(package.carrier_data, package.dpd_postcode) is not distinct from normalized_country
    and package.phone_digits is not distinct from normalized_digits
    -- A parcel imported from a shop is its own link's alone, and stays filed under its site.
    and case when previous.shop_site is null then package.shop_site is null else package.id = previous.id end
  -- The parcel the link already has, when it is one of them.
  order by package.id = previous.id desc, package.created_at desc
  limit 1;

  if target_id is null then
    insert into public.packages (user_id, one_off, tracking_number, label, carrier, tracking_url, dpd_postcode, phone_digits, carrier_data,
      shop_site, shop_name)
    values (null, true, previous.tracking_number, '', p_carrier, normalized_url, normalized_postcode, normalized_digits,
      private.postcode_country_data(normalized_postcode, normalized_country), previous.shop_site, previous.shop_name)
    returning id into target_id;
    created := true;
  end if;

  if target_id <> previous.id then
    update public.parcel_links set package_id = target_id where id = link.id;
    -- The scans the parcel already has are not news to the link's alerts.
    update public.parcel_link_alerts set created_at = now() where link_id = link.id;
    delete from public.parcel_link_postcode_attempts where link_id = link.id;
    orphaned := private.forget_orphaned_one_off(previous.id);
  end if;

  return public.public_parcel(link.id, p_owner_key_hash)
    || jsonb_build_object('created', created, 'changed', target_id <> previous.id, 'previous_forgotten', orphaned);
end;
$$;

create or replace function public.file_parcel_link_postcode(
  p_link_id text,
  p_owner_key_hash text,
  p_carrier text,
  p_dpd_postcode text,
  p_postcode_country text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_postcode text := nullif(btrim(coalesce(p_dpd_postcode, '')), '');
  normalized_country text := private.given_postcode_country(p_postcode_country);
  link public.parcel_links;
  previous public.packages;
  target_id uuid;
  created boolean := false;
  orphaned boolean;
begin
  if p_owner_key_hash is null or p_carrier is null or normalized_postcode is null then
    raise exception 'Invalid postcode filing' using errcode = '22023';
  end if;
  select parcel.tracking_number into previous.tracking_number
  from public.parcel_links as stored
  join public.packages as parcel on parcel.id = stored.package_id
  where stored.id = p_link_id and stored.owner_key_hash = p_owner_key_hash;
  if not found then return null; end if;

  -- Under the number's lock, as a lookup and a forgetting take it.
  perform private.lock_one_off_number(previous.tracking_number);
  select * into link from public.parcel_links
  where id = p_link_id and owner_key_hash = p_owner_key_hash
  for update;
  if not found or public.parcel_link_forget_at(link) <= now() then return null; end if;
  select * into previous from public.packages where id = link.package_id;
  if not private.waits_for_link_postcode(previous, p_carrier) then
    return jsonb_build_object('asked', false);
  end if;

  select package.id into target_id
  from public.packages as package
  where package.one_off
    and package.user_id is null
    and package.tracking_number = previous.tracking_number
    and (package.carrier = p_carrier or package.carrier_data->>'auto_changed_from' = p_carrier)
    and package.tracking_url is null
    and package.dpd_postcode = normalized_postcode
    and private.postcode_country(package.carrier_data, package.dpd_postcode) is not distinct from normalized_country
    -- A parcel imported from a shop is its own link's alone, and stays filed under its site.
    and case when previous.shop_site is null then package.shop_site is null else package.id = previous.id end
  order by package.created_at desc
  limit 1;

  if target_id is null then
    insert into public.packages (user_id, one_off, tracking_number, label, carrier, tracking_url, dpd_postcode, carrier_data,
      shop_site, shop_name)
    values (null, true, previous.tracking_number, '', p_carrier, null, normalized_postcode,
      private.postcode_country_data(normalized_postcode, normalized_country), previous.shop_site, previous.shop_name)
    returning id into target_id;
    created := true;
  end if;

  update public.parcel_links set package_id = target_id where id = link.id;
  -- The scans the parcel already has are not news to the link's alerts.
  update public.parcel_link_alerts set created_at = now() where link_id = link.id;
  delete from public.parcel_link_postcode_attempts where link_id = link.id;
  orphaned := private.forget_orphaned_one_off(previous.id);

  return public.public_parcel(link.id, p_owner_key_hash)
    || jsonb_build_object('created', created, 'previous_forgotten', orphaned);
end;
$$;

-- Writes a reading on a parcel imported from a shop, which the caller has found and locked: p_events (rows as
-- tracking_events stores them, the phone's own alone) for a parcel only the phone follows, p_values its
-- current_stage, last_status_text and expected_delivery, and p_updates kept in shop_updates.
create function private.write_shop_reading(
  p_package_id uuid,
  p_read_at timestamptz,
  p_values jsonb,
  p_events jsonb,
  p_updates jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(p_values) is distinct from 'object'
      or jsonb_typeof(p_events) is distinct from 'array'
      or (p_updates is not null and jsonb_typeof(p_updates) is distinct from 'array')
      or (p_values - array['current_stage', 'last_status_text', 'expected_delivery']) <> '{}'::jsonb then
    raise exception 'Invalid shop reading' using errcode = '22023';
  end if;

  insert into public.tracking_events (package_id, provider_event_id, stage, description, location, occurred_at, raw_data)
  select p_package_id, event.provider_event_id, event.stage, event.description, event.location, event.occurred_at,
    coalesce(event.raw_data, '{}'::jsonb)
  from jsonb_to_recordset(p_events) as event(
    provider_event_id text, stage text, description text, location text, occurred_at timestamptz, raw_data jsonb
  )
  where event.provider_event_id like 'shop:%'
  on conflict (package_id, provider_event_id) do update set
    stage = excluded.stage,
    description = excluded.description,
    location = excluded.location,
    occurred_at = excluded.occurred_at,
    raw_data = excluded.raw_data
  where (tracking_events.stage, tracking_events.description, tracking_events.location, tracking_events.occurred_at)
    is distinct from (excluded.stage, excluded.description, excluded.location, excluded.occurred_at);

  update public.packages set
    current_stage = case when p_values ? 'current_stage' then p_values->>'current_stage' else current_stage end,
    last_status_text = case when p_values ? 'last_status_text' then p_values->>'last_status_text' else last_status_text end,
    expected_delivery = case when p_values ? 'expected_delivery' then p_values->>'expected_delivery' else expected_delivery end,
    shop_read_at = greatest(p_read_at, coalesce(shop_read_at, p_read_at)),
    shop_paused = null,
    shop_updates = p_updates
  where id = p_package_id;
end;
$$;
revoke all on function private.write_shop_reading(uuid, timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- An account's reading, as before, written by the function a guest's shares.
create or replace function public.apply_shop_reading(
  p_user_id uuid,
  p_package_id uuid,
  p_site text,
  p_read_at timestamptz,
  p_values jsonb,
  p_events jsonb,
  p_updates jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform from public.packages
  where id = p_package_id and user_id = p_user_id and shop_site = p_site
  for update;
  if not found then return false; end if;
  perform private.write_shop_reading(p_package_id, p_read_at, p_values, p_events, p_updates);
  return true;
end;
$$;

-- A guest's reading, through its parcel's link and for the holder of its owner key: written as an account's is, on a
-- parcel of that link alone imported from the site. Returns false for an unknown or forgotten link, a wrong key, or any
-- other parcel.
create function public.apply_link_shop_reading(
  p_link_id text,
  p_owner_key_hash text,
  p_site text,
  p_read_at timestamptz,
  p_values jsonb,
  p_events jsonb,
  p_updates jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  link public.parcel_links;
begin
  if p_owner_key_hash is null then return false; end if;
  -- Held until the reading is written: a claim of the link waits for it.
  select * into link from public.parcel_links
  where id = p_link_id and owner_key_hash = p_owner_key_hash
  for share;
  if not found or public.parcel_link_forget_at(link) <= now() then return false; end if;
  perform from public.packages
  where id = link.package_id and one_off and user_id is null and shop_site = p_site
  for update;
  if not found or exists (
    select from public.parcel_links as other where other.package_id = link.package_id and other.id <> link.id
  ) then
    return false;
  end if;
  perform private.write_shop_reading(link.package_id, p_read_at, p_values, p_events, p_updates);
  return true;
end;
$$;
revoke all on function public.apply_link_shop_reading(text, text, text, timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.apply_link_shop_reading(text, text, text, timestamptz, jsonb, jsonb, jsonb) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261214050000_guest_shop_import') on conflict do nothing;
