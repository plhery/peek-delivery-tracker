\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000063', 'budbee-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000063', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
  -- Made-up numbers and codes.
  message text := 'https://track.budbee.com/sv/9900000000017?authCode=synthetic-link-code';
  kept text;
  refused text;
begin
  parcel := test_support.add_parcel('9900000000017', 'Message link', 'budbee', message);
  if parcel.tracking_url <> message then raise exception 'The Budbee link was not saved'; end if;
  foreach kept in array array[
    'https://tracking.budbee.com/9900000000017?auth=synthetic%2Flink%2Bcode%3D', 'https://track.budbee.com/9900000000017',
    'https://track.budbee.com/nl-NL/9900000000017/locker-to-locker-recipient?authCode=synthetic-link-code', 'https://track.budbee.com/sv/9900000000017/verify'
  ] loop
    perform public.change_owned_package_carrier(parcel.id, 'budbee', kept);
    if (select tracking_url from public.packages where id = parcel.id) <> kept then raise exception 'A Budbee link was not saved: %', kept; end if;
  end loop;
  foreach refused in array array[
    replace(message, 'https:', 'http:'), replace(message, 'track.budbee.com', 'track.budbee.com.example.test'), replace(message, 'track.', 'track-'),
    replace(message, '9900000000017', '9900000000024'), message || '&utm_source=synthetic', message || '#top', replace(message, 'synthetic-link-code', ''),
    replace(message, '/9900000000017', '/9900000000017/code'), 'https://bdb.ee/aB3dE6'
  ] loop
    begin
      perform public.change_owned_package_carrier(parcel.id, 'budbee', refused);
      raise exception 'A link the scraper does not keep was accepted: %', refused;
    exception when sqlstate '22023' then null;
    end;
  end loop;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'speedaf', message);
    raise exception 'Another carrier took a Budbee link';
  exception when sqlstate '22023' then null;
  end;
  parcel := test_support.add_parcel('AB12CD34EF56', 'Letters', 'budbee', 'https://track.budbee.com/Ab12cD34eF56');
  if parcel.tracking_url <> 'https://track.budbee.com/Ab12cD34eF56' then raise exception 'A link in its own letter case was not saved'; end if;
  if (test_support.add_parcel('9900000000031', 'Number alone', 'budbee')).tracking_url is not null then
    raise exception 'Budbee invented a link';
  end if;
end;
$$;
reset role;
do $$
begin
  insert into public.packages (user_id, tracking_number, label, carrier, tracking_url)
  values ('19000000-0000-0000-0000-000000000063', '9900000000048', 'Other parcel', 'budbee', 'https://track.budbee.com/9900000000017');
  raise exception 'The table took another parcel''s Budbee link';
exception when check_violation then null;
end;
$$;
rollback;
