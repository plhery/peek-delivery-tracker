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

-- Only the server keeps orders.
do $$
begin
  if has_function_privilege('authenticated', 'public.keep_account_order(uuid,text,text,text,date,text,boolean)', 'EXECUTE')
      or has_function_privilege('anon', 'public.keep_account_order(uuid,text,text,text,date,text,boolean)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.keep_account_order(uuid,text,text,text,date,text,boolean)', 'EXECUTE') then
    raise exception 'Orders can be kept outside the server';
  end if;
end;
$$;
rollback;
