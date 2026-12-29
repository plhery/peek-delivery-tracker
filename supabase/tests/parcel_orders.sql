\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000071', 'order-test@example.test');
insert into auth.users (id, email, is_anonymous) values ('19000000-0000-0000-0000-000000000072', null, true);
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000073', 'order-limit-test@example.test');
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000074', 'order-archive-test@example.test');
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000075', 'order-other-test@example.test');
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000071';
  kept public.parcel_orders;
  parcel public.packages;
begin
  -- An order holds a title and a note, and no parcel.
  kept := public.keep_account_order(owner, '  Shoes  ', ' Size 42 ');
  if kept.label <> 'Shoes' or kept.note <> 'Size 42' or exists (select from public.packages where user_id = owner) then
    raise exception 'The order was not kept as it was given';
  end if;
  begin
    perform public.keep_account_order(owner, '   ');
    raise exception 'An order without a title was kept';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.keep_account_order('19000000-0000-0000-0000-000000000072', 'Guest order');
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
  kept := public.keep_account_order(owner, 'Lamp');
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

-- An order whose number the account follows already joins that parcel: its note goes below the parcel's own, the parcel
-- keeps its name and shop, and takes the order's where it has none.
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000071';
  other constant uuid := '19000000-0000-0000-0000-000000000075';
  kept public.parcel_orders;
  parcel public.packages;
  foreign_parcel public.packages;
  wait_id uuid;
  later_id uuid;
begin
  parcel := public.create_account_package(owner, 'XD000000000031', '', 'xdp', null, 'AB1 2CD');
  foreign_parcel := public.create_account_package(other, 'XD000000000031', '', 'xdp', null, 'AB1 2CD');

  -- Another account's parcel or order is not joined, and changes nothing.
  kept := public.keep_account_order(owner, 'Mug', 'Blue', 'Example shop');
  if public.join_account_order(owner, kept.id, foreign_parcel.id) or public.join_account_order(other, kept.id, foreign_parcel.id)
      or exists (select from public.package_notes where package_id in (parcel.id, foreign_parcel.id))
      or not exists (select from public.parcel_orders where id = kept.id) then
    raise exception 'An order joined across accounts';
  end if;

  -- A parcel without a name, note or shop takes the order's.
  if not public.join_account_order(owner, kept.id, parcel.id) then raise exception 'The order did not join its parcel'; end if;
  if exists (select from public.parcel_orders where id = kept.id) then raise exception 'The order did not make room for its parcel'; end if;
  select * into parcel from public.packages where id = parcel.id;
  if parcel.label is distinct from 'Mug' or parcel.shop_name is distinct from 'Example shop'
      or (select body from public.package_notes where package_id = parcel.id) is distinct from 'Blue' then
    raise exception 'The parcel did not take what the order said';
  end if;
  if public.join_account_order(owner, kept.id, parcel.id) then raise exception 'An order that is gone joined again'; end if;

  -- The next one of the same package adds its note below, and changes neither name nor shop; a note said already isn't repeated.
  kept := public.keep_account_order(owner, 'Plate', 'Green', 'Another shop');
  if not public.join_account_order(owner, kept.id, parcel.id, 'Saucer') then raise exception 'The second order did not join'; end if;
  kept := public.keep_account_order(owner, 'Bowl', 'Blue');
  if not public.join_account_order(owner, kept.id, parcel.id) then raise exception 'The third order did not join'; end if;
  kept := public.keep_account_order(owner, 'Spoon');
  if not public.join_account_order(owner, kept.id, parcel.id) then raise exception 'An order without a note did not join'; end if;
  select * into parcel from public.packages where id = parcel.id;
  if parcel.label is distinct from 'Mug' or parcel.shop_name is distinct from 'Example shop'
      or (select body from public.package_notes where package_id = parcel.id) is distinct from E'Blue\n\nGreen' then
    raise exception 'An order changed what the parcel had: % %', parcel.label, (select body from public.package_notes where package_id = parcel.id);
  end if;

  -- Two notes too long for one: nothing is cut, and the order stays.
  kept := public.keep_account_order(owner, 'Kettle', repeat('k', 990));
  if public.join_account_order(owner, kept.id, parcel.id) then raise exception 'A note that does not fit joined'; end if;
  if (select body from public.package_notes where package_id = parcel.id) is distinct from E'Blue\n\nGreen'
      or not exists (select from public.parcel_orders where id = kept.id and char_length(note) = 990) then
    raise exception 'A note was cut or lost';
  end if;

  -- The shop's link the order waited on follows the parcel, with the stage the shop gave.
  kept := public.keep_account_order(owner, 'Fork', null, null, null, 'shipped');
  insert into public.shop_waits (user_id, platform, link, label, next_check_at, order_id)
    values (owner, 'aftership', 'https://example.aftership.com/orders/1', 'Fork', now(), kept.id) returning id into wait_id;
  if not public.join_account_order(owner, kept.id, parcel.id) then raise exception 'An order with a link did not join'; end if;
  select * into parcel from public.packages where id = parcel.id;
  if parcel.label is distinct from 'Mug' or parcel.shop_wait_id is distinct from wait_id or parcel.shop_stage is distinct from 'shipped'
      or not exists (select from public.shop_waits where id = wait_id and followed_at is not null and order_id is null) then
    raise exception 'The shop''s link did not follow the parcel';
  end if;
  -- A second order's link stays too, still read for its later parcels, and the parcel keeps the first.
  kept := public.keep_account_order(owner, 'Knife', null, null, null, 'preparing');
  insert into public.shop_waits (user_id, platform, link, label, next_check_at, order_id)
    values (owner, 'aftership', 'https://example.aftership.com/orders/2', 'Knife', now(), kept.id) returning id into later_id;
  if not public.join_account_order(owner, kept.id, parcel.id) then raise exception 'An order with a second link did not join'; end if;
  perform public.attach_shop_link_parcels();
  select * into parcel from public.packages where id = parcel.id;
  if parcel.shop_wait_id is distinct from wait_id or parcel.shop_stage is distinct from 'shipped' then
    raise exception 'A second order''s link took the place of the parcel''s own';
  end if;
  if not exists (select from public.shop_waits where id = later_id and followed_at is not null and order_id is null
      and next_check_at is not null and numbers = array['XD000000000031']) then
    raise exception 'A second order''s link was forgotten';
  end if;

  -- The name given with the number is the parcel's when it had none; its title goes for it. In the archive as in the list.
  parcel := public.create_account_package(owner, 'XD000000000048', '', 'xdp', null, 'AB1 2CD');
  update public.packages set archived_at = now() where id = parcel.id;
  kept := public.keep_account_order(owner, 'Shoes', repeat('n', 498));
  perform public.set_account_order_archived(owner, kept.id, true);
  if not public.join_account_order(owner, kept.id, parcel.id, ' Red shoes ') then raise exception 'An archived order did not join'; end if;
  select * into parcel from public.packages where id = parcel.id;
  if parcel.label is distinct from 'Red shoes' or parcel.archived_at is null then raise exception 'The name given with the number was lost'; end if;

  -- A note may be 1,000 characters long, with the empty line between the two.
  kept := public.keep_account_order(owner, 'Laces', repeat('l', 501));
  if public.join_account_order(owner, kept.id, parcel.id) then raise exception 'A note of 1,001 characters joined'; end if;
  kept := public.keep_account_order(owner, 'Laces', repeat('m', 500));
  if not public.join_account_order(owner, kept.id, parcel.id) then raise exception 'A note of 1,000 characters did not join'; end if;
  if (select char_length(body) from public.package_notes where package_id = parcel.id) is distinct from 1000 then
    raise exception 'The two notes are not one of 1,000 characters';
  end if;
end;
$$;
reset role;

-- Orders count against the parcels' limit (100 open): an account with 99 open parcels keeps one order, then neither
-- another order nor another parcel; the order's number then takes its place.
insert into public.packages (user_id, tracking_number, carrier)
select '19000000-0000-0000-0000-000000000073', 'XF' || lpad(n::text, 12, '0'), 'xdp' from generate_series(1, 99) as n;
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000073';
  kept public.parcel_orders;
begin
  kept := public.keep_account_order(owner, 'Last one');
  begin
    perform public.keep_account_order(owner, 'One too many');
    raise exception 'An order went past the parcel limit';
  exception when sqlstate 'P0001' then null;
  end;
  begin
    perform public.create_account_package(owner, 'XD000000000025', '', 'xdp', null, 'AB1 2CD');
    raise exception 'A parcel went past the parcel limit its orders reach';
  exception when sqlstate 'P0001' then null;
  end;
  perform public.add_account_order_number(owner, kept.id, 'XD000000000025', '', 'xdp', null, 'AB1 2CD');
  if (select count(*) from public.packages where user_id = owner and archived_at is null) <> 100 then
    raise exception 'The order''s number did not take its place in the limit';
  end if;
end;
$$;
reset role;

-- An archived order leaves the 100 open parcels and stays in the 500 in all: an account with 99 open parcels archives
-- its order and keeps another; the first can't come back until a place is free, and an archived one is kept at 100.
insert into public.packages (user_id, tracking_number, carrier)
select '19000000-0000-0000-0000-000000000074', 'XG' || lpad(n::text, 12, '0'), 'xdp' from generate_series(1, 99) as n;
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000074';
  first public.parcel_orders;
  second public.parcel_orders;
  kept public.parcel_orders;
  archived_on timestamptz;
begin
  first := public.keep_account_order(p_user_id => owner, p_label => 'First', p_note => null, p_shop_name => null,
    p_ordered_on => null, p_stage => null);
  if first.archived_at is not null then raise exception 'A new order was kept archived'; end if;
  first := public.set_account_order_archived(owner, first.id, true);
  archived_on := first.archived_at;
  if archived_on is null then raise exception 'The order was not archived'; end if;
  if (public.set_account_order_archived(owner, first.id, true)).archived_at <> archived_on then
    raise exception 'Archiving an archived order moved its date';
  end if;
  if (public.set_account_order_archived('19000000-0000-0000-0000-000000000073', first.id, false)).id is not null
      or (select archived_at from public.parcel_orders where id = first.id) is null then
    raise exception 'Another account restored the order';
  end if;

  second := public.keep_account_order(owner, 'Second');
  begin
    perform public.set_account_order_archived(owner, first.id, false);
    raise exception 'An order came back past the parcel limit';
  exception when sqlstate 'P0001' then null;
  end;
  kept := public.keep_account_order(owner, 'Kept archived', p_archived => true);
  if kept.archived_at is null then raise exception 'The order was not kept archived'; end if;

  perform public.set_account_order_archived(owner, second.id, true);
  first := public.set_account_order_archived(owner, first.id, false);
  if first.archived_at is not null then raise exception 'The order was not restored'; end if;
end;
$$;
reset role;

-- With 497 parcels and 3 orders, one of them archived, the account holds its 500: no order, archived or not.
insert into public.packages (user_id, tracking_number, carrier, archived_at)
select '19000000-0000-0000-0000-000000000074', 'XH' || lpad(n::text, 12, '0'), 'xdp', now() from generate_series(1, 398) as n;
set local role service_role;
do $$
begin
  perform public.keep_account_order('19000000-0000-0000-0000-000000000074', 'Past the total', p_archived => true);
  raise exception 'An archived order went past the 500 in all';
exception when sqlstate 'P0001' then null;
end;
$$;
reset role;

-- Only the server reads orders and keeps them.
do $$
begin
  if has_table_privilege('anon', 'public.parcel_orders', 'SELECT')
      or has_table_privilege('authenticated', 'public.parcel_orders', 'SELECT')
      or has_function_privilege('anon', 'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.add_account_order_number(uuid,uuid,text,text,text,text,text,text)', 'EXECUTE')
      or has_function_privilege('anon', 'public.add_account_order_number(uuid,uuid,text,text,text,text,text,text)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.add_account_order_number(uuid,uuid,text,text,text,text,text,text)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.set_account_order_archived(uuid,uuid,boolean)', 'EXECUTE')
      or has_function_privilege('anon', 'public.set_account_order_archived(uuid,uuid,boolean)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.set_account_order_archived(uuid,uuid,boolean)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)', 'EXECUTE') then
    raise exception 'Orders can be read or kept outside the server';
  end if;
end;
$$;
rollback;
