\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000063', 'trunkrs-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000063', true);
set local role authenticated;
do $$
declare
  -- A made-up number and postcodes.
  parcel public.packages := test_support.add_parcel('400000001', 'By postcode', 'trunkrs', null, ' 1000  zz ');
begin
  if parcel.dpd_postcode <> '1000 ZZ' then raise exception 'The Trunkrs postcode was not saved'; end if;
  perform public.change_owned_package_carrier(parcel.id, 'trunkrs', null, '1000');
  if (select dpd_postcode from public.packages where id = parcel.id) <> '1000' then raise exception 'A Belgian postcode was not saved'; end if;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'trunkrs', null, '1000/ZZ');
    raise exception 'A malformed postcode was accepted';
  exception when sqlstate '22023' then null;
  end;
  perform public.change_owned_package_carrier(parcel.id, 'trunkrs', null, null);
  if (select dpd_postcode from public.packages where id = parcel.id) is not null then raise exception 'The Trunkrs postcode was not cleared'; end if;
  if (test_support.add_parcel('400000002', 'Without', 'trunkrs')).dpd_postcode is not null then raise exception 'Trunkrs invented a postcode'; end if;
  parcel := test_support.add_parcel('SAMPLEORDER1', 'Order reference', 'trunkrs');
  begin
    perform public.change_owned_package_carrier(parcel.id, 'trunkrs', null, '1000 ZZ');
    raise exception 'Trunkrs took a postcode for a number that is not its own';
  exception when sqlstate '22023' then null;
  end;
end;
$$;
reset role;
do $$
begin
  insert into public.packages (user_id, tracking_number, label, carrier, dpd_postcode)
  values ('19000000-0000-0000-0000-000000000063', '4000000003', 'Other number', 'trunkrs', '1000 ZZ');
  raise exception 'The table took a Trunkrs postcode for a number that is not its own';
exception when check_violation then null;
end;
$$;
rollback;
