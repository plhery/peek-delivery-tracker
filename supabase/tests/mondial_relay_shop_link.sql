\set ON_ERROR_STOP on
begin;
-- Mondial Relay's link that names the shop stands for the postcode of an 8-digit shipment, in the one form the scraper
-- keeps. Made-up numbers and brands.
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000074', 'mondial-relay-link@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000074', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
  link text := 'https://www.mondialrelay.fr/suivi-de-colis/?codeMarque=ZZ&numeroExpedition=90000017';
  refused text;
begin
  parcel := test_support.add_parcel('90000017', 'Shop link', 'mondial-relay', link);
  if parcel.carrier <> 'mondial-relay' or parcel.tracking_url <> link or parcel.dpd_postcode is not null then
    raise exception 'Mondial Relay''s link was not saved: %, %, %', parcel.carrier, parcel.tracking_url, parcel.dpd_postcode;
  end if;
  perform public.change_owned_package_carrier(parcel.id, 'mondial-relay', null, '75001');
  if not exists (select 1 from public.packages where id = parcel.id and tracking_url is null and dpd_postcode = '75001') then
    raise exception 'The postcode did not take the link''s place';
  end if;
  foreach refused in array array[replace(link, 'ZZ', 'z9'), link] loop
    perform public.change_owned_package_carrier(parcel.id, 'mondial-relay', refused);
    if (select tracking_url from public.packages where id = parcel.id) <> refused then
      raise exception 'A Mondial Relay link was not saved: %', refused;
    end if;
  end loop;
  perform public.change_owned_package_carrier(parcel.id, 'mondial-relay', link, '75001');
  if not exists (select 1 from public.packages where id = parcel.id and tracking_url = link and dpd_postcode = '75001') then
    raise exception 'The link and the postcode were not saved together';
  end if;

  foreach refused in array array[
    replace(link, 'https:', 'http:'), replace(link, 'mondialrelay.fr', 'mondialrelay.fr.example.test'),
    replace(link, 'www.', 'www-'), replace(link, '90000017', '90000024'), replace(link, 'ZZ', ''), replace(link, 'ZZ', 'ZZTEST'),
    replace(link, 'codeMarque=ZZ&', ''), link || '&codePostal=75001', link || '#top'
  ] loop
    begin
      perform public.change_owned_package_carrier(parcel.id, 'mondial-relay', refused);
      raise exception 'A link the scraper does not keep was accepted: %', refused;
    exception when sqlstate '22023' then null;
    end;
    begin
      perform test_support.add_parcel('90000017', 'Refused', 'mondial-relay', refused);
      raise exception 'A parcel was added with a link the scraper does not keep: %', refused;
    exception when sqlstate '22023' then null;
    end;
  end loop;

  -- A longer number needs no link, and has none.
  begin
    perform test_support.add_parcel('9000001712', 'Ten digits', 'mondial-relay', replace(link, '90000017', '9000001712'));
    raise exception 'A longer number took a link';
  exception when sqlstate '22023' then null;
  end;
  -- Neither a link nor a postcode: refused as before.
  begin
    perform test_support.add_parcel('90000024', 'Nothing given', 'mondial-relay');
    raise exception 'An 8-digit shipment was added without its postcode';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'mondial-relay');
    raise exception 'An 8-digit shipment was kept without its postcode';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'colis-prive', link);
    raise exception 'Another carrier took a Mondial Relay link';
  exception when sqlstate '22023' then null;
  end;
end;
$$;
reset role;
do $$
begin
  insert into public.packages (user_id, tracking_number, label, carrier, tracking_url)
  values ('19000000-0000-0000-0000-000000000074', '90000024', 'Other parcel', 'mondial-relay',
    'https://www.mondialrelay.fr/suivi-de-colis/?codeMarque=ZZ&numeroExpedition=90000017');
  raise exception 'The table took another parcel''s Mondial Relay link';
exception when check_violation then null;
end;
$$;
rollback;
