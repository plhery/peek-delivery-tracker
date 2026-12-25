\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-0000000002a7', 'jp-home-postcode-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-0000000002a7', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
begin
  -- JP HOME keeps a supplied delivery postcode with the order.
  parcel := test_support.add_parcel('TESTJPHOME0000001', 'JP HOME fixture', 'jp-home', null, ' 75001 ');
  if parcel.carrier <> 'jp-home' or parcel.dpd_postcode is distinct from '75001' then
    raise exception 'JP HOME lost its postcode on creation';
  end if;
  -- The postcode is optional, and can be given later.
  parcel := test_support.add_parcel('TESTJPHOME0000002', 'Without a postcode', 'jp-home');
  if parcel.dpd_postcode is not null then raise exception 'JP HOME invented a postcode'; end if;
  perform public.change_owned_package_carrier(parcel.id, 'jp-home', null, '1012 ab');
  if (select dpd_postcode from public.packages where id = parcel.id) is distinct from '1012 AB' then
    raise exception 'JP HOME postcode was not saved on a carrier change';
  end if;
  begin
    perform test_support.add_parcel('TESTJPHOME0000003', 'Malformed postcode', 'jp-home', null, '75/001');
    raise exception 'A malformed JP HOME postcode was accepted';
  exception when sqlstate '22023' then null;
  end;
  -- Evri keeps the postcode it took before, and a carrier that takes none drops it.
  perform public.change_owned_package_carrier(parcel.id, 'evri-uk', null, 'zz1 1zz');
  if (select dpd_postcode from public.packages where id = parcel.id) is distinct from 'ZZ1 1ZZ' then
    raise exception 'Evri lost its postcode';
  end if;
  perform public.change_owned_package_carrier(parcel.id, 'dsv');
  if (select dpd_postcode from public.packages where id = parcel.id) is not null then
    raise exception 'The postcode followed the parcel to DSV';
  end if;
end;
$$;
reset role;
do $$
begin
  begin
    update public.packages set dpd_postcode = '75/001' where tracking_number = 'TESTJPHOME0000001';
    raise exception 'The table constraint accepted malformed input';
  exception when check_violation then null;
  end;
end;
$$;
rollback;
