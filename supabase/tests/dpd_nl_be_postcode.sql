\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000246', 'dpd-nl-be-postcode-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000246', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
begin
  -- DPD Netherlands and DPD Belgium keep a supplied delivery postcode with the parcel.
  parcel := test_support.add_parcel('05222333444666', 'DPD NL fixture', 'dpd-nl', null, ' 1012  ab ');
  if parcel.carrier <> 'dpd-nl' or parcel.dpd_postcode <> '1012 AB' then
    raise exception 'DPD NL lost its postcode on creation';
  end if;
  parcel := test_support.add_parcel('05222333444777', 'DPD BE fixture', 'dpd-be', null, '1000');
  if parcel.carrier <> 'dpd-be' or parcel.dpd_postcode <> '1000' then
    raise exception 'DPD BE lost its postcode on creation';
  end if;
  -- The postcode is optional.
  parcel := test_support.add_parcel('05222333444888', 'Without a postcode', 'dpd-be');
  if parcel.dpd_postcode is not null then raise exception 'DPD BE invented a postcode'; end if;
  perform public.change_owned_package_carrier(parcel.id, 'dpd-nl', null, '3011 ad');
  if (select dpd_postcode from public.packages where id = parcel.id) <> '3011 AD' then
    raise exception 'DPD NL postcode was not saved on a carrier change';
  end if;
  begin
    perform test_support.add_parcel('05222333444999', 'Malformed postcode', 'dpd-nl', null, '10/12');
    raise exception 'A malformed DPD NL postcode was accepted';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform test_support.add_parcel('05222333444999', 'No digits in postcode', 'dpd-be', null, 'ABCDE');
    raise exception 'A DPD BE postcode with no digit was accepted';
  exception when sqlstate '22023' then null;
  end;
  perform public.change_owned_package_carrier(parcel.id, 'dsv');
  if (select dpd_postcode from public.packages where id = parcel.id) is not null then
    raise exception 'The DPD NL postcode followed the parcel to DSV';
  end if;
end;
$$;
reset role;
do $$
begin
  begin
    update public.packages set dpd_postcode = '10/12' where tracking_number = '05222333444666';
    raise exception 'The table constraint accepted malformed input';
  exception when check_violation then null;
  end;
end;
$$;
rollback;
