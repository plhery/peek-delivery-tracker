\set ON_ERROR_STOP on
begin;
-- Dachser's parcel with an SSCC, with or without the 00 that opens it, is filed by its number alone; any other number
-- of Dachser's needs the complete link. Made-up numbers.
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000073', 'dachser-sscc@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000073', true);
set local role authenticated;

do $$
declare
  number text;
  parcel public.packages;
begin
  foreach number in array array['00999999900000000712', '999999900000000729'] loop
    parcel := test_support.add_parcel(number, '', 'dachser');
    if parcel.carrier <> 'dachser' or parcel.tracking_url is not null then
      raise exception 'Dachser''s SSCC % was saved as %, link %', number, parcel.carrier, parcel.tracking_url;
    end if;
  end loop;

  parcel := test_support.add_parcel('00999999900000000736', '');
  perform public.change_owned_package_carrier(parcel.id, 'dachser', null, null);
  if not exists (select 1 from public.packages where id = parcel.id and carrier = 'dachser' and tracking_url is null) then
    raise exception 'A parcel with an SSCC could not be given to Dachser';
  end if;

  -- A digit fewer or more, or another prefix, is no SSCC.
  foreach number in array array['99999990000000074', '9999999000000007430', '01999999900000000743', '9010000001235'] loop
    begin
      perform test_support.add_parcel(number, '', 'dachser');
      raise exception 'Dachser''s number % was accepted without its link', number;
    exception when invalid_parameter_value then null;
    end;
    parcel := test_support.add_parcel(number, '');
    begin
      perform public.change_owned_package_carrier(parcel.id, 'dachser', null, null);
      raise exception 'A parcel numbered % was given to Dachser without its link', number;
    exception when invalid_parameter_value then null;
    end;
  end loop;
end;
$$;

reset role;
do $$
begin
  update public.packages set carrier = 'dachser' where tracking_number = '9010000001235'
    and user_id = '19000000-0000-0000-0000-000000000073';
  raise exception 'The table took Dachser''s parcel without its link';
exception when check_violation then null;
end;
$$;
rollback;
