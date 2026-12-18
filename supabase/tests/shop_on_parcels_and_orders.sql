\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000081', 'shop-order-test@example.test');
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000081';
  kept public.parcel_orders;
  parcel public.packages;
begin
  -- An order keeps its shop, the day it was ordered and where it stands, with when that changed.
  kept := public.keep_account_order(owner, ' Phone case ', null, ' Temu ', date '2026-12-12', 'preparing');
  if kept.label <> 'Phone case' or kept.shop_name <> 'Temu' or kept.ordered_on <> date '2026-12-12'
      or kept.stage <> 'preparing' or kept.stage_at is null then
    raise exception 'The order did not keep its shop, day and stage';
  end if;
  begin
    perform public.keep_account_order(owner, 'Lamp', null, null, null, 'lost');
    raise exception 'An order took a stage that is none';
  exception when check_violation then null;
  end;

  -- Without them it is kept as before, with nothing said of its stage.
  kept := public.keep_account_order(owner, 'Shoes');
  if kept.shop_name is not null or kept.stage is not null or kept.stage_at is not null then
    raise exception 'An order said more than it was given';
  end if;

  -- Its number makes a parcel from its shop.
  kept := public.keep_account_order(owner, 'Desk lamp', null, 'Amazon', null, 'shipped');
  parcel := public.add_account_order_number(owner, kept.id, 'XD000000000081', '', 'xdp', null, 'AB1 2CD');
  if parcel.shop_name is distinct from 'Amazon' or parcel.label <> 'Desk lamp' then
    raise exception 'The parcel did not take its order''s shop';
  end if;
end;
$$;
reset role;

-- An order kept under the shop's number for it is answered when the same number is kept again, written otherwise, from
-- the same shop or one not named: it takes the note, day and stage it lacked, and keeps its title. Another shop's same
-- number, or another number, is another order.
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000082', 'shop-number-test@example.test');
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000082';
  first public.parcel_orders;
  again public.parcel_orders;
  other public.parcel_orders;
begin
  first := public.keep_account_order(owner, 'Comics and games', null, 'Amazon', null, 'ordered', false, ' 402-0000000-0000082 ');
  if first.shop_order <> '402-0000000-0000082' then raise exception 'The order did not keep its shop''s number'; end if;
  again := public.keep_account_order(owner, 'Tapis de yoga', 'Locker pickup', null, date '2026-12-18', 'preparing', false,
    '4020000000 0000082');
  if again.id <> first.id or again.label <> 'Comics and games' or again.note <> 'Locker pickup'
      or again.ordered_on <> date '2026-12-18' or again.stage <> 'ordered' or again.shop_name <> 'Amazon' then
    raise exception 'The same number made another order, or the order did not take what it lacked';
  end if;
  if (select count(*) from public.parcel_orders where user_id = owner) <> 1 then
    raise exception 'The same number was kept twice';
  end if;
  other := public.keep_account_order(owner, 'Shoes', null, 'Zalando', null, null, false, '402-0000000-0000082');
  if other.id = first.id then raise exception 'Another shop''s number answered the order'; end if;
  other := public.keep_account_order(owner, 'Lamp', null, 'Amazon', null, null, false, '402-0000000-0000083');
  if other.id = first.id then raise exception 'Another number answered the order'; end if;
  begin
    perform public.keep_account_order(owner, 'Mug', null, null, null, null, false, 'ABC');
    raise exception 'An order kept a number without a digit';
  exception when check_violation then null;
  end;
end;
$$;
reset role;

-- Only the server keeps orders.
do $$
begin
  if has_function_privilege('authenticated', 'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)', 'EXECUTE')
      or has_function_privilege('anon', 'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)', 'EXECUTE') then
    raise exception 'Orders can be kept outside the server';
  end if;
end;
$$;
rollback;
