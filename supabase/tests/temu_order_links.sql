\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000061', 'temu-order-links-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000061', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
  -- Made-up share codes.
  shared text := 'https://share.temu.com/AbCdEfGhIjK';
  renewed text := 'https://share.temu.com/ZyXwVuTsRqP';
  refused text;
begin
  parcel := test_support.add_parcel('TESTTEMU00000001', 'Temu order fixture', 'temu-order', shared);
  if parcel.tracking_url <> shared then raise exception 'The Temu link was not saved'; end if;
  -- Each press of Temu's button makes another link: the parcel takes a newer one and keeps its number.
  perform public.change_owned_package_carrier(parcel.id, 'temu-order', renewed);
  if (select tracking_url from public.packages where id = parcel.id) <> renewed then raise exception 'The newer link was not saved'; end if;
  -- A parcel followed by its number alone takes the link later.
  parcel := test_support.add_parcel('TESTTEMU00000002', 'Followed by number', 'speedaf');
  perform public.change_owned_package_carrier(parcel.id, 'temu-order', shared);
  if not exists (select 1 from public.packages where id = parcel.id and carrier = 'temu-order'
      and tracking_url = shared and tracking_number = 'TESTTEMU00000002') then
    raise exception 'The parcel did not take the Temu link';
  end if;
  foreach refused in array array[
    'http://share.temu.com/AbCdEfGhIjK', 'https://share.temu.com/', 'https://share.temu.com/AbC',
    'https://share.temu.com/AbCdEfGhIjK?from=synthetic', 'https://share.temu.com.example.test/AbCdEfGhIjK',
    'https://www.temu.com/AbCdEfGhIjK'
  ] loop
    begin
      perform public.change_owned_package_carrier(parcel.id, 'temu-order', refused);
      raise exception 'A link the scraper does not keep was accepted: %', refused;
    exception when sqlstate '22023' then null;
    end;
  end loop;
  begin
    perform test_support.add_parcel('TESTTEMU00000003', 'Without a link', 'temu-order');
    raise exception 'A Temu order was saved without its link';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'temu-order');
    raise exception 'A Temu order lost its link';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'speedaf', shared);
    raise exception 'Another carrier took a Temu link';
  exception when sqlstate '22023' then null;
  end;
  perform public.change_owned_package_carrier(parcel.id, 'speedaf');
  if (select tracking_url from public.packages where id = parcel.id) is not null then
    raise exception 'The Temu link followed the parcel to another carrier';
  end if;
end;
$$;
reset role;
-- The table refuses what the functions refuse.
do $$
begin
  update public.packages set tracking_url = null where tracking_number = 'TESTTEMU00000001';
  raise exception 'The table accepted a Temu order without its link';
exception when check_violation then null;
end;
$$;
do $$
begin
  update public.packages set tracking_url = 'https://www.temu.com/AbCdEfGhIjK' where tracking_number = 'TESTTEMU00000001';
  raise exception 'The table accepted a link off Temu''s share address';
exception when check_violation then null;
end;
$$;
rollback;
