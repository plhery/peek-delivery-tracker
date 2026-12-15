\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000247', 'gls-de-track-id-postcode-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000247', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
  numbered public.packages;
begin
  -- GLS Germany's Track IDs, eight letters and digits with a letter or six letters, need no delivery postcode.
  parcel := test_support.add_parcel('ZQ7K2M9X', 'Track ID', 'gls-de');
  if parcel.carrier <> 'gls-de' or parcel.dpd_postcode is not null then
    raise exception 'GLS Germany refused a Track ID without a postcode';
  end if;
  perform test_support.add_parcel('ZZQKMX', 'Lettered Track ID', 'gls-de');
  -- One is still kept when given.
  perform test_support.add_parcel('ZQ7K2M9Y', 'Track ID with a postcode', 'gls-de', null, '01067');
  if (select dpd_postcode from public.packages where tracking_number = 'ZQ7K2M9Y') <> '01067' then
    raise exception 'GLS Germany lost a Track ID''s postcode';
  end if;
  -- Its other numbers, eight digits among them, still need one.
  begin
    perform test_support.add_parcel('12345678904', 'Parcel number', 'gls-de');
    raise exception 'GLS Germany accepted a parcel number without a postcode' using errcode = 'P0002';
  exception when invalid_parameter_value then null; end;
  begin
    perform test_support.add_parcel('12345678', 'Eight digits', 'gls-de');
    raise exception 'GLS Germany accepted eight digits without a postcode' using errcode = 'P0002';
  exception when invalid_parameter_value then null; end;
  -- A carrier change follows the same rule.
  numbered := test_support.add_parcel('12345678905', 'Parcel number', 'dhl-ecommerce');
  begin
    perform public.change_owned_package_carrier(numbered.id, 'gls-de', null, null);
    raise exception 'A change to GLS Germany accepted a parcel number without a postcode' using errcode = 'P0002';
  exception when invalid_parameter_value then null; end;
  perform public.change_owned_package_carrier(parcel.id, 'dhl-ecommerce', null, null);
  perform public.change_owned_package_carrier(parcel.id, 'gls-de', null, null);
  if (select carrier from public.packages where id = parcel.id) <> 'gls-de' then
    raise exception 'A change to GLS Germany refused a Track ID without a postcode';
  end if;
  -- The other carriers of the branch still need one.
  begin
    perform test_support.add_parcel('ZQ7K2M9Z', 'GLS Spain', 'gls-es');
    raise exception 'GLS Spain accepted a number without a postcode' using errcode = 'P0002';
  exception when invalid_parameter_value then null; end;
end;
$$;
rollback;
