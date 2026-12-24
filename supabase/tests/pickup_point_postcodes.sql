\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000252', 'pickup-point-postcodes-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000252', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
begin
  -- Evri, DHL eCommerce Netherlands and J&T Express Germany keep a supplied delivery postcode with the parcel.
  parcel := test_support.add_parcel('H00TEST000000001', 'Evri fixture', 'evri-uk', null, ' zz99  9zz ');
  if parcel.carrier <> 'evri-uk' or parcel.dpd_postcode <> 'ZZ99 9ZZ' then
    raise exception 'Evri lost its postcode on creation';
  end if;
  parcel := test_support.add_parcel('3SZZZZ000000001', 'DHL eCommerce NL fixture', 'dhl-ecommerce-nl', null, '1000zz');
  if parcel.carrier <> 'dhl-ecommerce-nl' or parcel.dpd_postcode <> '1000ZZ' then
    raise exception 'DHL eCommerce NL lost its postcode on creation';
  end if;
  parcel := test_support.add_parcel('JTTEST000000001', 'J&T Germany fixture', 'j-and-t-de', null, ' 10115 ');
  if parcel.carrier <> 'j-and-t-de' or parcel.dpd_postcode <> '10115' then
    raise exception 'J&T Germany lost its postcode on creation';
  end if;
  -- The postcode is optional, and can be given later.
  parcel := test_support.add_parcel('H00TEST000000002', 'Without a postcode', 'evri-uk');
  if parcel.dpd_postcode is not null then raise exception 'Evri invented a postcode'; end if;
  perform public.change_owned_package_carrier(parcel.id, 'evri-uk', null, 'zz1 1zz');
  if (select dpd_postcode from public.packages where id = parcel.id) <> 'ZZ1 1ZZ' then
    raise exception 'Evri postcode was not saved on a carrier change';
  end if;
  perform public.change_owned_package_carrier(parcel.id, 'j-and-t-de', null, '10115');
  if (select dpd_postcode from public.packages where id = parcel.id) <> '10115' then
    raise exception 'J&T Germany postcode was not saved on a carrier change';
  end if;
  perform public.change_owned_package_carrier(parcel.id, 'dhl-ecommerce-nl', null, '1000 zz');
  if (select dpd_postcode from public.packages where id = parcel.id) <> '1000 ZZ' then
    raise exception 'DHL eCommerce NL postcode was not saved on a carrier change';
  end if;
  begin
    perform test_support.add_parcel('H00TEST000000003', 'Malformed postcode', 'evri-uk', null, 'ZZ99/9ZZ');
    raise exception 'A malformed Evri postcode was accepted';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform test_support.add_parcel('3SZZZZ000000002', 'No digits in postcode', 'dhl-ecommerce-nl', null, 'ABCDE');
    raise exception 'A DHL eCommerce NL postcode with no digit was accepted';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform test_support.add_parcel('JTTEST000000002', 'Four digits', 'j-and-t-de', null, '1011');
    raise exception 'A J&T Germany postcode of four digits was accepted';
  exception when sqlstate '22023' then null;
  end;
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
    update public.packages set dpd_postcode = '1011' where tracking_number = 'JTTEST000000001';
    raise exception 'The table constraint accepted four digits for J&T Germany';
  exception when check_violation then null;
  end;
  begin
    update public.packages set dpd_postcode = 'ZZ99/9ZZ' where tracking_number = 'H00TEST000000001';
    raise exception 'The table constraint accepted malformed input';
  exception when check_violation then null;
  end;
end;
$$;
rollback;
