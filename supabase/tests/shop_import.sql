\set ON_ERROR_STOP on
-- Import from shops: a reading for a parcel the phone added from a shop's site (20261212010000_shop_import.sql).
begin;
insert into auth.users (id, email) values
  ('19000000-0000-0000-0000-000000000081', 'shop-import-test@example.test'),
  ('19000000-0000-0000-0000-000000000082', 'shop-import-other@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000081', true);
set local role authenticated;
-- Synthetic numbers: an Amazon delivery only the phone follows, and an Amazon share link the server follows.
create temporary table shop_parcels on commit drop as
select (test_support.add_parcel('TBA730194826553', 'Phone fixture', 'amazon-logistics')).id as phone,
  (test_support.add_parcel('7A1C2E3F4B5D46978A9B0C1D2E3F4A5B', 'Link fixture', 'amazon-order',
    'https://www.amazon.fr/progress-tracker/package/share/?unauthenticated=1&vt=SHARED_PACKAGE_TRACKING&shareToken=7a1c2e3f-4b5d-4697-8a9b-0c1d2e3f4a5b')).id as link; -- gitleaks:allow: made-up share token, used only in this test
reset role;
do $$
declare
  phone uuid := (select shop_parcels.phone from shop_parcels);
  link uuid := (select shop_parcels.link from shop_parcels);
  owner constant uuid := '19000000-0000-0000-0000-000000000081';
  other constant uuid := '19000000-0000-0000-0000-000000000082';
  scan constant jsonb := '[{"provider_event_id": "shop:amazon:0f1e2d3c", "stage": "in_transit", "description": "Package arrived at a carrier facility",
    "location": null, "occurred_at": "2026-12-11T08:00:00Z", "raw_data": {"source": "shop", "site": "amazon.fr"}}]';
  parcel public.packages;
  rows integer;
begin
  update public.packages set added_by = 'shop', shop_site = 'amazon.fr' where id in (phone, link);

  -- Not the account's, or not from that site: nothing is written.
  if public.apply_shop_reading(other, phone, 'amazon.fr', now(), '{}', scan, null) then
    raise exception 'Another account wrote a reading';
  end if;
  if public.apply_shop_reading(owner, phone, 'amazon.de', now(), '{}', scan, null) then
    raise exception 'A reading from another site was written';
  end if;

  -- A parcel only the phone follows: its rows and its summary.
  if not public.apply_shop_reading(owner, phone, 'amazon.fr', '2026-12-11T09:00:00Z',
      '{"current_stage": "in_transit", "last_status_text": "Package arrived at a carrier facility", "expected_delivery": "2026-12-13"}', scan, null) then
    raise exception 'The reading was not written';
  end if;
  -- The same update read again, now with its place: still one row, with the place.
  perform public.apply_shop_reading(owner, phone, 'amazon.fr', '2026-12-11T10:00:00Z', '{}',
    jsonb_set(scan, '{0,location}', '"LYON"'), null);
  select count(*) into rows from public.tracking_events where package_id = phone and provider_event_id like 'shop:%';
  if rows <> 1 then raise exception 'The same update made % rows', rows; end if;
  if (select location from public.tracking_events where package_id = phone and provider_event_id = 'shop:amazon:0f1e2d3c') <> 'LYON' then
    raise exception 'The update''s place was not kept';
  end if;
  select * into parcel from public.packages where id = phone;
  if parcel.current_stage <> 'in_transit' or parcel.expected_delivery <> '2026-12-13'
      or parcel.shop_read_at <> '2026-12-11T10:00:00Z' or parcel.shop_updates is not null then
    raise exception 'The phone''s parcel was not summed up from its reading';
  end if;

  -- Only the phone's rows: a row of another source is not written.
  perform public.apply_shop_reading(owner, phone, 'amazon.fr', now(), '{}',
    jsonb_set(scan, '{0,provider_event_id}', '"amazon-order:forged"'), null);
  if exists (select from public.tracking_events where package_id = phone and provider_event_id = 'amazon-order:forged') then
    raise exception 'A reading wrote a row of another source';
  end if;
  begin
    perform public.apply_shop_reading(owner, phone, 'amazon.fr', now(), '{"carrier": "dhl"}', '[]', null);
    raise exception 'A reading changed the carrier';
  exception when sqlstate '22023' then null;
  end;

  -- A parcel the server follows from a link: the updates are kept beside its rows.
  perform public.apply_shop_reading(owner, link, 'amazon.fr', now(), '{}', '[]',
    '[{"id": "shop:amazon:1a2b", "at": "2026-12-11T09:58:00+01:00", "occurred_at": "2026-12-11T08:58:00.000Z", "stage": "out_for_delivery", "text": "Out for delivery", "place": "LYON"}]');
  if jsonb_array_length((select shop_updates from public.packages where id = link)) <> 1
      or exists (select from public.tracking_events where package_id = link and provider_event_id like 'shop:%') then
    raise exception 'A link''s parcel did not keep the phone''s updates apart';
  end if;

  -- Signed out: the site's parcels are paused, once; the next reading clears it.
  if public.pause_shop_site(owner, 'amazon.fr', 'signed_out') <> 2 then raise exception 'The site''s parcels were not paused'; end if;
  if public.pause_shop_site(owner, 'amazon.fr', 'signed_out') <> 0 then raise exception 'A pause was counted twice'; end if;
  if public.pause_shop_site(other, 'amazon.fr', 'signed_out') <> 0 then raise exception 'Another account paused the parcels'; end if;
  perform public.apply_shop_reading(owner, phone, 'amazon.fr', now(), '{}', '[]', null);
  if (select shop_paused from public.packages where id = phone) is not null then raise exception 'A reading left the parcel paused'; end if;

  -- Going back to its shop: kept apart from the parcel's rows, stage and last reading, until it is called off.
  update public.packages set current_stage = 'delivered' where id = link;
  select * into parcel from public.packages where id = link;
  if not public.apply_shop_reading(owner, link, 'amazon.fr', now(), '{"shop_return": {"started_at": "2026-12-20T09:00:00.000Z", "text": "Return started"}}', '[]', null) then
    raise exception 'The return was not written';
  end if;
  if (select shop_return->>'text' from public.packages where id = link) is distinct from 'Return started'
      or exists (select from public.packages where id = link and (current_stage <> 'delivered'
        or shop_updates is distinct from parcel.shop_updates or shop_read_at is distinct from parcel.shop_read_at)) then
    raise exception 'A return was not kept apart from the parcel';
  end if;
  perform public.apply_shop_reading(owner, link, 'amazon.fr', now(), '{}', '[]', '[]');
  if (select shop_return from public.packages where id = link) is null then raise exception 'A reading forgot the return'; end if;
  perform public.apply_shop_reading(owner, link, 'amazon.fr', now(), '{"shop_return": null}', '[]', null);
  if (select shop_return from public.packages where id = link) is not null then raise exception 'A return called off was kept'; end if;
  begin
    perform public.apply_shop_reading(owner, link, 'amazon.fr', now(), '{"shop_return": "started"}', '[]', null);
    raise exception 'A malformed return was kept';
  exception when check_violation then null;
  end;

  begin
    update public.packages set added_by = 'robot' where id = phone;
    raise exception 'An unknown added_by was kept';
  exception when check_violation then null;
  end;
end;
$$;
rollback;
