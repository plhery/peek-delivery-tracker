-- Postcodes for guests (docs/ROUTING.md, Postcodes on a parcel link).
--
-- A lookup's owner may give its own carrier the delivery postcode it lacks, another for one that carrier refused or
-- could not check (DPD's), and the one a tracking service asks for (routing.provider_input_needed), as they give one
-- another carrier asks for: from the link, with its owner key (claim_parcel_link_postcode, file_parcel_link_postcode).
-- The claim says when a tracking service asked, as the server then asks no carrier before filing: the services are asked
-- with it, and each such postcode spends one of the link's tries. A lookup filed again under its own carrier keeps its
-- link and phone digits.
--
-- A guest's device keeps a delivery postcode in its Settings, as an account does, and sends it with the requests it
-- makes with a link's owner key; the link keeps it (parcel_links.delivery_postcode), and no answer shows it. While the
-- lookup is its parcel's only one, a check that finds the parcel's carrier shows more with a postcode, or asks for one,
-- gives the parcel that postcode (give_link_delivery_postcode), and the check of a parcel handed to PostNL asks there with it.
--
-- No other lookup joins a parcel asked with what only its link's owner gave: a tracking service's postcode, or the
-- device's at the carrier it was handed to (private.one_off_kept_apart).
--
-- Apply this before deploying the server that uses it. The server before it keeps working: it calls the functions with
-- the arguments they had, and reads none of the new ones.

-- Whether a one-off parcel was asked with what only its link's owner gave, so that no other lookup joins it: the
-- postcode a tracking service asked for (`universal_input`), or the delivery postcode their device keeps, at the carrier
-- the parcel was handed to (`handoff_postcode.device`).
create function private.one_off_kept_apart(p_carrier_data jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(p_carrier_data ? 'universal_input' or p_carrier_data #>> '{handoff_postcode,device}' = 'true', false);
$$;
revoke all on function private.one_off_kept_apart(jsonb) from public, anon, authenticated;

create or replace function private.waits_for_link_postcode(p_package public.packages, p_carrier text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    p_package.one_off
      and p_package.user_id is null
      and p_package.current_stage not in ('delivered', 'returned')
      and (
        (p_package.carrier <> p_carrier or nullif(btrim(coalesce(p_package.dpd_postcode, '')), '') is null)
          and p_package.carrier_data #>> '{routing,input_needed,carrier}' = p_carrier
          and p_package.carrier_data #>> '{routing,input_needed,field}' = 'dpdPostcode'
        or p_package.carrier = 'unknown'
          and p_package.carrier_data #> '{routing,input_needed}' is null
          and p_package.carrier_data #>> '{routing,input_suggested,carrier}' = p_carrier
          and p_package.carrier_data #>> '{routing,input_suggested,field}' = 'dpdPostcode'
        -- Its own carrier: the one a tracking service asks for, or the postcode the lookup lacks, or another for one the
        -- carrier refused or could not check. The server gives its own carrier one only where that carrier takes it.
        or p_package.carrier = p_carrier
          and (
            p_package.carrier_data #>> '{routing,provider_input_needed,field}' = 'dpdPostcode'
            or p_carrier <> 'unknown' and (
              nullif(btrim(coalesce(p_package.dpd_postcode, '')), '') is null
              or p_package.carrier_data #>> '{routing,postcode_refused,carrier}' = p_carrier
              or p_package.carrier_data ->> 'dpd_postcode_verified' = 'false'
            )
          )
      ),
    false
  );
$$;

revoke all on function private.waits_for_link_postcode(public.packages, text) from public, anon, authenticated;

-- As before, and the claim says whether a tracking service asked for the postcode (`provider_asked`), and which one.
create or replace function public.claim_parcel_link_postcode(
  p_link_id text,
  p_owner_key_hash text,
  p_carrier text,
  p_limit integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  link public.parcel_links;
  package public.packages;
  used integer;
  oldest timestamptz;
  attempt_id uuid;
begin
  if p_owner_key_hash is null or p_carrier is null or p_limit is null or p_limit < 1 then
    raise exception 'Invalid postcode claim' using errcode = '22023';
  end if;
  -- One claim at a time per link, so the count below holds.
  select * into link from public.parcel_links
  where id = p_link_id and owner_key_hash = p_owner_key_hash
  for update;
  if not found or public.parcel_link_forget_at(link) <= now() then return null; end if;
  select * into package from public.packages where id = link.package_id;
  if not private.waits_for_link_postcode(package, p_carrier) then
    return jsonb_build_object('asked', false);
  end if;

  delete from public.parcel_link_postcode_attempts
  where link_id = link.id and attempted_at <= now() - interval '1 day';
  select count(*), min(attempted_at) into used, oldest
  from public.parcel_link_postcode_attempts
  where link_id = link.id;
  if used >= p_limit then
    return jsonb_build_object('asked', true, 'retry_at', oldest + interval '1 day');
  end if;

  insert into public.parcel_link_postcode_attempts (link_id)
  values (link.id)
  returning id into attempt_id;
  return jsonb_build_object('asked', true, 'attempt', attempt_id, 'tracking_number', package.tracking_number)
    || case when package.carrier = p_carrier and package.carrier_data #>> '{routing,provider_input_needed,field}' = 'dpdPostcode'
      then jsonb_build_object('provider_asked', true, 'provider', package.carrier_data #>> '{routing,provider_input_needed,provider}')
      else jsonb_build_object('provider_asked', false) end;
end;
$$;

-- As before, with two changes: a lookup filed again under its own carrier keeps its link and phone digits, and
-- `p_counted` keeps the link's tries, the one just taken included, for a postcode no carrier was asked about first.
drop function public.file_parcel_link_postcode(text, text, text, text, text);
create function public.file_parcel_link_postcode(
  p_link_id text,
  p_owner_key_hash text,
  p_carrier text,
  p_dpd_postcode text,
  p_postcode_country text default null,
  p_counted boolean default false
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
  kept_url text;
  kept_digits text;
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
  -- The same carrier keeps the lookup's other inputs; another one takes none of them.
  if previous.carrier = p_carrier then
    kept_url := previous.tracking_url;
    kept_digits := previous.phone_digits;
  end if;

  select package.id into target_id
  from public.packages as package
  where package.one_off
    and package.user_id is null
    and package.tracking_number = previous.tracking_number
    and (package.carrier = p_carrier or package.carrier_data->>'auto_changed_from' = p_carrier)
    and package.tracking_url is not distinct from kept_url
    and package.dpd_postcode = normalized_postcode
    and private.postcode_country(package.carrier_data, package.dpd_postcode) is not distinct from normalized_country
    and package.phone_digits is not distinct from kept_digits
    -- A parcel imported from a shop is its own link's alone, and stays filed under its site.
    and case when previous.shop_site is null then package.shop_site is null else package.id = previous.id end
    -- One asked with what a link's owner alone gave is that link's alone.
    and (package.id = previous.id or not private.one_off_kept_apart(package.carrier_data))
  -- The parcel the link already has, when it is one of them.
  order by package.id = previous.id desc, package.created_at desc
  limit 1;

  if target_id is null then
    insert into public.packages (user_id, one_off, tracking_number, label, carrier, tracking_url, dpd_postcode, phone_digits,
      carrier_data, shop_site, shop_name)
    values (null, true, previous.tracking_number, '', p_carrier, kept_url, normalized_postcode, kept_digits,
      private.postcode_country_data(normalized_postcode, normalized_country), previous.shop_site, previous.shop_name)
    returning id into target_id;
    created := true;
  end if;

  if target_id <> previous.id then
    update public.parcel_links set package_id = target_id where id = link.id;
    -- The scans the parcel already has are not news to the link's alerts.
    update public.parcel_link_alerts set created_at = now() where link_id = link.id;
  end if;
  if not p_counted then
    delete from public.parcel_link_postcode_attempts where link_id = link.id;
  end if;
  orphaned := private.forget_orphaned_one_off(previous.id);

  return public.public_parcel(link.id, p_owner_key_hash)
    || jsonb_build_object('created', created, 'previous_forgotten', orphaned);
end;
$$;
revoke all on function public.file_parcel_link_postcode(text, text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.file_parcel_link_postcode(text, text, text, text, text, boolean) to service_role;

-- A tracking service's ask for the postcode (routing.provider_input_needed), answered from the link with its owner key
-- for a carrier that takes no postcode: the services are asked with it for the number they look up (`universal_input`),
-- as with an account's answer (set_owned_package_provider_postcode). A parcel only this link follows takes it in place;
-- one other lookups share stays as it is, and the link moves to a parcel of its own. No other lookup joins a parcel
-- holding one (create_one_off_parcel, change_parcel_link_carrier, file_parcel_link_postcode). The try the claim took
-- stays counted. Answers as file_parcel_link_postcode.
create function public.give_parcel_link_provider_postcode(
  p_link_id text,
  p_owner_key_hash text,
  p_postcode text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized text := upper(regexp_replace(btrim(coalesce(p_postcode, '')), '[[:space:]]+', ' ', 'g'));
  link public.parcel_links;
  previous public.packages;
  data jsonb;
  provider_failures jsonb;
  lookup_number text;
  target_id uuid;
  created boolean := false;
begin
  if p_owner_key_hash is null or char_length(normalized) not between 3 and 12 or normalized !~ '[0-9]'
      or normalized !~ '^[A-Z0-9]+([ -][A-Z0-9]+)*$' then
    raise exception 'Invalid delivery postcode' using errcode = '22023';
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
  select * into previous from public.packages where id = link.package_id for update;
  if not private.waits_for_link_postcode(previous, previous.carrier)
      or coalesce(previous.carrier_data #>> '{routing,provider_input_needed,field}', '') <> 'dpdPostcode' then
    return jsonb_build_object('asked', false);
  end if;

  data := coalesce(previous.carrier_data, '{}'::jsonb);
  lookup_number := previous.tracking_number;
  -- After a handoff the delivery leg's number is the one looked up, as trackingRouting.ts reads it.
  if coalesce(data->>'original_carrier', '') <> '' and coalesce(data->>'active_tracking_carrier', '') <> ''
      and jsonb_typeof(data->'active_tracking_number') = 'string' then
    lookup_number := data->>'active_tracking_number';
  end if;

  if (select count(*) from public.parcel_links where package_id = previous.id) = 1 then
    select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into provider_failures
    from jsonb_each(case when jsonb_typeof(data#>'{routing,failures}') = 'object'
      then data#>'{routing,failures}' else '{}'::jsonb end)
    where key not in ('ParcelsApp', '17TRACK', 'Ship24', 'Postal Ninja', 'Track718', 'Track123', 'UPU')
      or value->>'kind' is distinct from 'input_required';
    if data#>'{routing,failures}' is not null then
      data := jsonb_set(data, '{routing,failures}', provider_failures);
    end if;
    update public.sync_jobs
    set state = 'failed', completed_at = now(), lease_until = null,
        locked_by = null, dedupe_key = null,
        last_error = 'Superseded because provider input changed.'
    where package_id = previous.id and state in ('queued', 'running');
    update public.packages
    set carrier_data = jsonb_set((data #- '{routing,provider_input_needed}' #- '{routing,next_check_at}'),
          '{universal_input}', jsonb_build_object('number', lookup_number, 'postcode', normalized)),
        sync_status = 'pending', sync_error = null,
        tracking_generation = gen_random_uuid()
    where id = previous.id;
    target_id := previous.id;
  else
    -- A parcel of its own, as the lookup made it, which its first check routes anew.
    insert into public.packages (user_id, one_off, tracking_number, label, carrier, tracking_url, dpd_postcode, phone_digits,
      carrier_data, shop_site, shop_name)
    values (null, true, previous.tracking_number, '', previous.carrier, previous.tracking_url, previous.dpd_postcode,
      previous.phone_digits,
      private.postcode_country_data(previous.dpd_postcode, private.postcode_country(previous.carrier_data, previous.dpd_postcode))
        || jsonb_build_object('universal_input', jsonb_build_object('number', previous.tracking_number, 'postcode', normalized)),
      previous.shop_site, previous.shop_name)
    returning id into target_id;
    created := true;
    update public.parcel_links set package_id = target_id where id = link.id;
    -- The scans the parcel already has are not news to the link's alerts.
    update public.parcel_link_alerts set created_at = now() where link_id = link.id;
  end if;

  return public.public_parcel(link.id, p_owner_key_hash)
    || jsonb_build_object('created', created, 'previous_forgotten', false);
end;
$$;
revoke all on function public.give_parcel_link_provider_postcode(text, text, text) from public, anon, authenticated;
grant execute on function public.give_parcel_link_provider_postcode(text, text, text) to service_role;

-- Lookups, and a change of a lookup's carrier, as before, except that no other lookup joins a parcel asked with what a
-- link's owner alone gave.
create or replace function public.create_one_off_parcel(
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
      -- One asked with what a link's owner alone gave is that link's alone.
      and not private.one_off_kept_apart(package.carrier_data)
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
    -- One asked with what a link's owner alone gave is that link's alone.
    and (package.id = previous.id or not private.one_off_kept_apart(package.carrier_data))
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

-- The delivery postcode the owner's device keeps in its Settings, sent with each request made with the owner key.
alter table public.parcel_links
  add column delivery_postcode text,
  add column delivery_postcode_country text,
  add constraint parcel_links_delivery_postcode_check check (
    (delivery_postcode is null and delivery_postcode_country is null)
    or (
      char_length(delivery_postcode) between 3 and 12
      and delivery_postcode ~ '^[A-Z0-9]+([ -][A-Z0-9]+)*$'
      and delivery_postcode ~ '[0-9]'
      and delivery_postcode_country ~ '^[A-Z]{2}$'
    )
  );
comment on column public.parcel_links.delivery_postcode is
  'The delivery postcode the owner''s device keeps in its Settings, given to the lookup''s parcel while it is the parcel''s only link. Never shown.';
comment on column public.parcel_links.delivery_postcode_country is
  'The ISO 3166-1 country of delivery_postcode.';

-- Keeps the delivery postcode the owner's device sent, or clears it with two nulls, for the holder of the owner key.
-- True when it changed.
create function public.set_parcel_link_delivery_postcode(
  p_link_id text,
  p_owner_key_hash text,
  p_postcode text,
  p_country text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_owner_key_hash is null or (p_postcode is null) <> (p_country is null) then
    raise exception 'Invalid delivery postcode' using errcode = '22023';
  end if;
  update public.parcel_links
  set delivery_postcode = p_postcode, delivery_postcode_country = p_country
  where id = p_link_id and owner_key_hash = p_owner_key_hash
    and (delivery_postcode, delivery_postcode_country) is distinct from (p_postcode, p_country);
  return found;
end;
$$;
revoke all on function public.set_parcel_link_delivery_postcode(text, text, text, text) from public, anon, authenticated;
grant execute on function public.set_parcel_link_delivery_postcode(text, text, text, text) to service_role;

-- Gives a lookup's parcel the delivery postcode its owner's device keeps, filed under p_carrier with p_carrier_data
-- (src/server/accountPostcode.ts), while the lookup is the parcel's only one and holds that postcode, unless its tracking
-- changed or it got a postcode since the check read it. Under the number's lock, as a lookup joins a parcel under it.
create function public.give_link_delivery_postcode(
  p_package_id uuid,
  p_tracking_generation uuid,
  p_carrier text,
  p_postcode text,
  p_carrier_data jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  parcel public.packages;
begin
  if p_carrier is null or nullif(btrim(coalesce(p_postcode, '')), '') is null or jsonb_typeof(p_carrier_data) <> 'object' then
    raise exception 'Invalid delivery postcode' using errcode = '22023';
  end if;
  select * into parcel from public.packages where id = p_package_id;
  if not found or not parcel.one_off or parcel.user_id is not null then return false; end if;
  perform private.lock_one_off_number(parcel.tracking_number);
  select * into parcel from public.packages where id = p_package_id for update;
  if not found or not parcel.one_off or parcel.user_id is not null or parcel.tracking_generation is distinct from p_tracking_generation
      or parcel.dpd_postcode is not null then
    return false;
  end if;
  if (select count(*) from public.parcel_links where package_id = parcel.id) <> 1
      or not exists (select 1 from public.parcel_links where package_id = parcel.id and delivery_postcode is not null) then
    return false;
  end if;
  update public.packages
  set carrier = p_carrier, dpd_postcode = p_postcode, carrier_data = p_carrier_data,
    last_synced_at = null, sync_status = 'pending', sync_error = null
  where id = parcel.id;
  return true;
end;
$$;
revoke all on function public.give_link_delivery_postcode(uuid, uuid, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.give_link_delivery_postcode(uuid, uuid, text, text, jsonb) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261214231000_guest_postcodes') on conflict do nothing;
