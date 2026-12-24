\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000064', 'planzer-test@example.test');
select set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000064', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
  -- Made-up numbers and token.
  message text := 'https://tracking.app.planzer.ch/delivery/info?deliveryNumber=61000001&t=a000synthetic-token-0';
  shared text := 'https://trackandtrace.planzergroup.com/shared/sendungen/9999012345678?accessKey=abcdefghijklmnopqrstuvwxyzABCDEF';
  number text;
  refused text;
begin
  -- A parcel number, the shipment itself and a reference with its shipment.
  foreach number in array array['9100000000000000000001', '61000001', '123450061000001'] loop
    parcel := test_support.add_parcel(number, 'Message link', 'planzer', message);
    if parcel.tracking_url <> message then raise exception 'The Planzer link was not saved for %', number; end if;
  end loop;
  perform public.change_owned_package_carrier(parcel.id, 'planzer', replace(message, 'a000synthetic-token-0', 'synthetic%2Ftoken%2B%3D'));
  foreach refused in array array[
    replace(message, 'https:', 'http:'), replace(message, 'planzer.ch', 'planzer.ch.example.test'), replace(message, '61000001', '61000002'),
    message || '&system=1', message || '#top', replace(message, 'a000synthetic-token-0', ''), replace(message, '/delivery/info', '/shipment')
  ] loop
    begin
      perform public.change_owned_package_carrier(parcel.id, 'planzer', refused);
      raise exception 'A link the scraper does not keep was accepted: %', refused;
    exception when sqlstate '22023' then null;
    end;
  end loop;
  begin
    perform public.change_owned_package_carrier(parcel.id, 'speedaf', message);
    raise exception 'Another carrier took a Planzer link';
  exception when sqlstate '22023' then null;
  end;
  if (test_support.add_parcel('9999012345678', 'Shared', 'planzer', shared)).tracking_url <> shared then
    raise exception 'The shared link was not saved';
  end if;
  if (test_support.add_parcel('61000003', 'Number alone', 'planzer')).tracking_url is not null then
    raise exception 'Planzer invented a link';
  end if;
end;
$$;
reset role;
do $$
begin
  insert into public.packages (user_id, tracking_number, label, carrier, tracking_url)
  values ('19000000-0000-0000-0000-000000000064', '61000004', 'Other parcel', 'planzer', 'https://tracking.app.planzer.ch/delivery/info?deliveryNumber=61000001&t=a000synthetic-token-0');
  raise exception 'The table took another parcel''s Planzer link';
exception when check_violation then null;
end;
$$;
rollback;
