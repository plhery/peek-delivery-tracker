\set ON_ERROR_STOP on
-- Import from shops for guests (20261214050000_guest_shop_import.sql): a parcel a guest's app imported from a shop is
-- its link's alone, takes the phone's readings through that link, and keeps them when the guest signs in.
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000091', 'guest-shop-import@example.test');
create temporary table guest_shop (phone_link text, phone uuid) on commit drop;
grant all on guest_shop to authenticated;

do $$
declare
  -- Owner keys stand for their hashes here. Synthetic numbers only.
  key_a constant text := repeat('a', 64);
  key_b constant text := repeat('b', 64);
  key_c constant text := repeat('c', 64);
  scan constant jsonb := '[{"provider_event_id": "shop:amazon:0f1e2d3c", "stage": "in_transit", "description": "Package arrived at a carrier facility",
    "location": null, "occurred_at": "2026-12-11T08:00:00Z", "raw_data": {"source": "shop", "site": "amazon.fr"}}]';
  phone jsonb;
  shop jsonb;
  plain jsonb;
  again jsonb;
  moved jsonb;
  parcel public.packages;
begin
  -- An Amazon delivery only the phone follows, imported from amazon.fr.
  phone := public.create_one_off_parcel('TBA730194826553', 'amazon-logistics', null, null, key_a, null, null, 'amazon.fr', 'Amazon');
  select * into parcel from public.packages where id = (phone#>>'{package,id}')::uuid;
  if phone->'created' <> 'true' or parcel.shop_site <> 'amazon.fr' or parcel.shop_name <> 'Amazon' or not parcel.one_off then
    raise exception 'The imported parcel was not filed under its site: %', phone;
  end if;
  insert into guest_shop values (phone#>>'{link,id}', parcel.id);

  -- A carrier's number imported from a shop shares no parcel with a lookup of it, either way.
  shop := public.create_one_off_parcel('3SABCD000000091', 'dhl', null, null, key_b, null, null, 'amazon.fr', 'Amazon');
  plain := public.create_one_off_parcel('3SABCD000000091', 'dhl', null, null, key_c);
  if plain->'created' <> 'true' or plain#>>'{package,id}' = shop#>>'{package,id}' then
    raise exception 'A lookup was given the parcel a guest imported';
  end if;
  again := public.create_one_off_parcel('3SABCD000000091', 'dhl', null, null, key_a, null, null, 'amazon.fr', 'Amazon');
  if again->'created' <> 'true' or again#>>'{package,id}' in (shop#>>'{package,id}', plain#>>'{package,id}') then
    raise exception 'An import shared a parcel';
  end if;
  -- Nor does a lookup's change of carrier, or its postcode, move onto one.
  moved := public.change_parcel_link_carrier(plain#>>'{link,id}', key_c, 'ups', null, null);
  moved := public.change_parcel_link_carrier(plain#>>'{link,id}', key_c, 'dhl', null, null);
  if moved->'created' <> 'true' or moved#>>'{package,id}' in (shop#>>'{package,id}', again#>>'{package,id}') then
    raise exception 'A change of carrier moved a lookup onto an imported parcel: %', moved;
  end if;
  -- The imported parcel's own change of carrier keeps it filed under its site, on a parcel of its own.
  moved := public.change_parcel_link_carrier(shop#>>'{link,id}', key_b, 'ups', null, null);
  select * into parcel from public.packages where id = (moved#>>'{package,id}')::uuid;
  if moved->'created' <> 'true' or parcel.shop_site is distinct from 'amazon.fr' or parcel.shop_name is distinct from 'Amazon' then
    raise exception 'A change of carrier lost the parcel''s site: %', moved;
  end if;
  moved := public.change_parcel_link_carrier(plain#>>'{link,id}', key_c, 'ups', null, null);
  if moved#>>'{package,id}' = parcel.id::text then
    raise exception 'A lookup joined an imported parcel by its carrier';
  end if;

  -- A reading needs the link's owner key, the parcel's site, and a parcel no other link shares.
  if public.apply_link_shop_reading(phone#>>'{link,id}', key_b, 'amazon.fr', now(), '{}', scan, null)
      or public.apply_link_shop_reading(phone#>>'{link,id}', null, 'amazon.fr', now(), '{}', scan, null)
      or public.apply_link_shop_reading(phone#>>'{link,id}', key_a, 'amazon.de', now(), '{}', scan, null)
      or public.apply_link_shop_reading(plain#>>'{link,id}', key_c, 'amazon.fr', now(), '{}', scan, null) then
    raise exception 'A reading was written without the owner''s key, on another site or on a lookup';
  end if;
  if not public.apply_link_shop_reading(phone#>>'{link,id}', key_a, 'amazon.fr', '2026-12-11T09:00:00Z',
      '{"current_stage": "in_transit", "last_status_text": "Package arrived at a carrier facility"}', scan, null) then
    raise exception 'The owner''s reading was not written';
  end if;
  select * into parcel from public.packages where id = (phone#>>'{package,id}')::uuid;
  if parcel.current_stage <> 'in_transit' or parcel.shop_read_at <> '2026-12-11T09:00:00Z'
      or not exists (select from public.tracking_events where package_id = parcel.id and provider_event_id = 'shop:amazon:0f1e2d3c') then
    raise exception 'The guest''s parcel was not summed up from its reading';
  end if;
  -- The server decides on a reading by what the link's owner is shown of the import; a viewer learns nothing of it.
  if not public.apply_link_shop_reading(phone#>>'{link,id}', key_a, 'amazon.fr', now(),
      '{"shop_return": {"started_at": "2026-12-12T09:00:00.000Z"}}', '[]', null) then
    raise exception 'The return of a guest''s parcel was not written';
  end if;
  again := public.parcel_link_view(phone#>>'{link,id}', key_a)->'package';
  if again->>'shop_site' is distinct from 'amazon.fr' or again->>'shop_read_at' is null
      or not again ?& array['shop_paused', 'shop_updates']
      or again#>>'{shop_return,started_at}' is distinct from '2026-12-12T09:00:00.000Z' then
    raise exception 'The owner is not shown the import of their parcel: %', again - 'tracking_number';
  end if;
  again := public.parcel_link_view(phone#>>'{link,id}')->'package';
  if again is null or again ?| array['shop_site', 'shop_read_at', 'shop_paused', 'shop_updates', 'shop_return'] then
    raise exception 'A viewer is shown the import of the parcel';
  end if;
  begin
    perform public.apply_link_shop_reading(phone#>>'{link,id}', key_a, 'amazon.fr', now(), '{"carrier": "dhl"}', '[]', null);
    raise exception 'A reading changed the carrier';
  exception when sqlstate '22023' then null;
  end;
  insert into public.parcel_links (package_id, owner_key_hash) values (parcel.id, repeat('d', 64));
  if public.apply_link_shop_reading(phone#>>'{link,id}', key_a, 'amazon.fr', now(), '{}', scan, null) then
    raise exception 'A reading was written on a parcel another link shares';
  end if;
  delete from public.parcel_links where package_id = parcel.id and owner_key_hash = repeat('d', 64);
end;
$$;

-- Signing in keeps the parcel as it is, with its site and readings, and the account's own import reads it on.
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000091', true);
set local role authenticated;
do $$
declare
  kept jsonb := public.claim_parcel_link((select phone_link from guest_shop), repeat('a', 64), 'Headphones');
  phone uuid := (select guest_shop.phone from guest_shop);
  parcel public.packages;
begin
  if kept->>'outcome' <> 'kept' or (kept->>'package_id')::uuid <> phone then
    raise exception 'The guest''s parcel was not kept as it is: %', kept;
  end if;
end;
$$;
reset role;
do $$
declare
  phone uuid := (select guest_shop.phone from guest_shop);
  owner constant uuid := '19000000-0000-0000-0000-000000000091';
  parcel public.packages;
begin
  select * into parcel from public.packages where id = phone;
  if parcel.user_id <> owner or parcel.one_off or parcel.shop_site <> 'amazon.fr' or parcel.shop_read_at is null
      or not exists (select from public.tracking_events where package_id = phone and provider_event_id = 'shop:amazon:0f1e2d3c') then
    raise exception 'The account did not keep the parcel''s site and readings';
  end if;
  if not public.apply_shop_reading(owner, phone, 'amazon.fr', now(), '{"current_stage": "out_for_delivery"}', '[]', null) then
    raise exception 'The account''s import did not read the kept parcel';
  end if;
  if (select current_stage from public.packages where id = phone) <> 'out_for_delivery' then
    raise exception 'The account''s reading was not written on the kept parcel';
  end if;
  if public.apply_link_shop_reading((select phone_link from guest_shop), repeat('a', 64), 'amazon.fr', now(), '{}', '[]', null) then
    raise exception 'The link''s old key still wrote a reading';
  end if;
end;
$$;
rollback;
