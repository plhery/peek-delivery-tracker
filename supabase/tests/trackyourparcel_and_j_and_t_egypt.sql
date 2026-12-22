\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000062', 'trackyourparcel-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000062', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
  -- Made-up references, shop code, signature and postcode.
  shop text := 'https://www.trackyourparcel.eu/?KC=Test-0001ab&AN=TESTSHOP01&HASH=0123456789abcdef0123456789abcdef01234567';
  unsigned text := 'https://www.trackyourparcel.eu/?KC=Test-0001ab&AN=TESTSHOP01';
  form text := 'https://www.trackyourparcel.eu/?country=GBR&orderref=TYPTESA00000001&postcode=ZZ99+9ZZ';
  refused text;
begin
  parcel := test_support.add_parcel('TEST0001AB', 'Shop link', 'maersk-ecommerce', shop);
  if parcel.tracking_url <> shop then raise exception 'The TrackYourParcel link was not saved'; end if;
  perform public.change_owned_package_carrier(parcel.id, 'maersk-ecommerce', unsigned);
  if (select tracking_url from public.packages where id = parcel.id) <> unsigned then raise exception 'The unsigned link was not saved'; end if;
  foreach refused in array array[
    replace(unsigned, 'https:', 'http:'), replace(unsigned, 'www.trackyourparcel.eu', 'www.trackyourparcel.eu.example.test'),
    replace(unsigned, 'Test-0001ab', 'Test-0002ab'), 'https://www.trackyourparcel.eu/?KC=Test-0001ab',
    unsigned || '&utm_source=synthetic', shop || '0', form
  ] loop
    begin
      perform public.change_owned_package_carrier(parcel.id, 'maersk-ecommerce', refused);
      raise exception 'A link the scraper does not keep was accepted: %', refused;
    exception when sqlstate '22023' then null;
    end;
  end loop;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'speedaf', unsigned);
    raise exception 'Another carrier took a TrackYourParcel link';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'maersk-ecommerce', null, 'ZZ99 9ZZ');
    raise exception 'Maersk took a postcode for a number that is not TrackYourParcel''s';
  exception when sqlstate '22023' then null;
  end;

  parcel := test_support.add_parcel('TYPTESA00000001', 'By postcode', 'maersk-ecommerce', null, ' zz99  9zz ');
  if parcel.dpd_postcode <> 'ZZ99 9ZZ' then raise exception 'The TrackYourParcel postcode was not saved'; end if;
  perform public.change_owned_package_carrier(parcel.id, 'maersk-ecommerce', form);
  if (select tracking_url from public.packages where id = parcel.id) <> form then raise exception 'The form''s link was not saved'; end if;
  perform public.change_owned_package_carrier(parcel.id, 'maersk-ecommerce', null, '1234-567');
  if (select dpd_postcode from public.packages where id = parcel.id) <> '1234-567' then raise exception 'A hyphenated postcode was not saved'; end if;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'maersk-ecommerce', null, 'ZZ99/9ZZ');
    raise exception 'A malformed postcode was accepted';
  exception when sqlstate '22023' then null;
  end;
  if (test_support.add_parcel('TYPTESA00000002', 'Neither', 'maersk-ecommerce')).dpd_postcode is not null then
    raise exception 'Maersk invented a postcode';
  end if;
end;
$$;
reset role;
do $$
begin
  insert into public.packages (user_id, tracking_number, label, carrier, dpd_postcode)
  values ('19000000-0000-0000-0000-000000000062', 'TEST0003AB', 'Other number', 'maersk-ecommerce', 'ZZ99 9ZZ');
  raise exception 'The table took a Maersk postcode for a number that is not TrackYourParcel''s';
exception when check_violation then null;
end;
$$;
insert into public.packages (user_id, tracking_number, label, carrier, phone_digits)
values ('19000000-0000-0000-0000-000000000062', 'JEG000000000000', 'Phone digits', 'j-and-t-eg', '0472');
rollback;
