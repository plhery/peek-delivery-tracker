\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000071', 'order-test@example.test');
insert into auth.users (id, email, is_anonymous) values ('19000000-0000-0000-0000-000000000072', null, true);
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000073', 'order-limit-test@example.test');
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000071';
  kept public.parcel_orders;
  parcel public.packages;
begin
  -- An order holds a title and a note, and no parcel.
  kept := public.create_account_order(owner, '  Shoes  ', ' Size 42 ');
  if kept.label <> 'Shoes' or kept.note <> 'Size 42' or exists (select from public.packages where user_id = owner) then
    raise exception 'The order was not kept as it was given';
  end if;
  begin
    perform public.create_account_order(owner, '   ');
    raise exception 'An order without a title was kept';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.create_account_order('19000000-0000-0000-0000-000000000072', 'Guest order');
    raise exception 'A guest account kept an order';
  exception when sqlstate '42501' then null;
  end;

  -- A number another of the account's parcels has is refused, and the order stays as it was.
  perform public.create_account_package(owner, 'XD000000000021', 'Held', 'xdp', null, 'AB1 2CD');
  begin
    perform public.add_account_order_number(owner, kept.id, 'XD000000000021', '', 'xdp', null, 'AB1 2CD');
    raise exception 'An order took a number the account already follows';
  exception when unique_violation then null;
  end;
  if not exists (select from public.parcel_orders where id = kept.id and note = 'Size 42') then
    raise exception 'A refused number lost the order';
  end if;

  -- Its number makes it a parcel, with its title and note; the order goes.
  parcel := public.add_account_order_number(owner, kept.id, 'XD000000000022', '', 'xdp', null, 'AB1 2CD');
  if parcel.label <> 'Shoes' or parcel.tracking_number <> 'XD000000000022' or parcel.user_id <> owner then
    raise exception 'The parcel did not keep the order''s title';
  end if;
  if not exists (select from public.package_notes where package_id = parcel.id and body = 'Size 42') then
    raise exception 'The parcel lost the order''s note';
  end if;
  if exists (select from public.parcel_orders where id = kept.id) then
    raise exception 'The order outlived its parcel';
  end if;
  if not exists (select from public.tracking_events where package_id = parcel.id and provider_event_id like 'app:%') then
    raise exception 'The parcel did not start as a new parcel does';
  end if;

  -- A title given with the number names the parcel.
  kept := public.create_account_order(owner, 'Lamp');
  parcel := public.add_account_order_number(owner, kept.id, 'XD000000000023', 'Desk lamp', 'xdp', null, 'AB1 2CD');
  if parcel.label <> 'Desk lamp' then raise exception 'The title given with the number was not kept'; end if;

  -- Another account's order, or one already gone, is not found.
  begin
    perform public.add_account_order_number('19000000-0000-0000-0000-000000000073', kept.id, 'XD000000000024', '', 'xdp', null, 'AB1 2CD');
    raise exception 'An order was found for another account';
  exception when no_data_found then null;
  end;
end;
$$;
reset role;

-- Orders count against the parcels' limit (50 open): an account with 49 open parcels keeps one order, then neither
-- another order nor another parcel; the order's number then takes its place.
insert into public.packages (user_id, tracking_number, carrier)
select '19000000-0000-0000-0000-000000000073', 'XF' || lpad(n::text, 12, '0'), 'xdp' from generate_series(1, 49) as n;
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000073';
  kept public.parcel_orders;
begin
  kept := public.create_account_order(owner, 'Last one');
  begin
    perform public.create_account_order(owner, 'One too many');
    raise exception 'An order went past the parcel limit';
  exception when sqlstate 'P0001' then null;
  end;
  begin
    perform public.create_account_package(owner, 'XD000000000025', '', 'xdp', null, 'AB1 2CD');
    raise exception 'A parcel went past the parcel limit its orders reach';
  exception when sqlstate 'P0001' then null;
  end;
  perform public.add_account_order_number(owner, kept.id, 'XD000000000025', '', 'xdp', null, 'AB1 2CD');
  if (select count(*) from public.packages where user_id = owner and archived_at is null) <> 50 then
    raise exception 'The order''s number did not take its place in the limit';
  end if;
end;
$$;
reset role;

-- Only the server reads orders and keeps them.
do $$
begin
  if has_table_privilege('anon', 'public.parcel_orders', 'SELECT')
      or has_table_privilege('authenticated', 'public.parcel_orders', 'SELECT')
      or has_function_privilege('authenticated', 'public.create_account_order(uuid,text,text)', 'EXECUTE')
      or has_function_privilege('anon', 'public.create_account_order(uuid,text,text)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.add_account_order_number(uuid,uuid,text,text,text,text,text,text)', 'EXECUTE')
      or has_function_privilege('anon', 'public.add_account_order_number(uuid,uuid,text,text,text,text,text,text)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.add_account_order_number(uuid,uuid,text,text,text,text,text,text)', 'EXECUTE') then
    raise exception 'Orders can be read or kept outside the server';
  end if;
end;
$$;
rollback;
