\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000091', 'kept-link-test@example.test');
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000092', 'kept-link-other@example.test');
set local role service_role;
do $$
declare
  owner constant uuid := '19000000-0000-0000-0000-000000000091';
  other constant uuid := '19000000-0000-0000-0000-000000000092';
  kept public.parcel_orders;
  parcel public.packages;
  wait public.shop_waits;
  attached integer;
begin
  -- An order a link stands for gives its number's parcel the link and the stage the shop gave the order.
  kept := public.keep_account_order(owner, 'Shoes', null, 'H&M', null, 'preparing');
  insert into public.shop_waits (user_id, platform, shop, link, label, order_id, expires_at)
    values (owner, 'parcellab', 'hm', 'https://example.test/orders/1', 'Shoes', kept.id, null) returning * into wait;
  parcel := public.add_account_order_number(owner, kept.id, 'XD000000000091', '', 'xdp', null, 'AB1 2CD');
  if parcel.shop_wait_id is distinct from wait.id or parcel.shop_stage is distinct from 'preparing' or parcel.shop_stage_at is null then
    raise exception 'The parcel did not take its order''s link and stage';
  end if;
  select * into wait from public.shop_waits where id = wait.id;
  if wait.followed_at is null or wait.order_id is not null or wait.next_check_at is null or wait.expires_at is not null then
    raise exception 'The order''s link was not followed once its parcel came';
  end if;

  -- An order deleted takes its link along; one whose link follows parcels already leaves it to them.
  kept := public.keep_account_order(owner, 'Lamp');
  insert into public.shop_waits (user_id, platform, link, order_id, expires_at)
    values (owner, 'shopify', 'https://example.test/orders/2', kept.id, null) returning * into wait;
  delete from public.parcel_orders where id = kept.id;
  if exists (select from public.shop_waits where id = wait.id) then
    raise exception 'A deleted order left its link behind';
  end if;
  kept := public.keep_account_order(owner, 'Rug');
  insert into public.shop_waits (user_id, platform, link, order_id, expires_at, followed_at)
    values (owner, 'shopify', 'https://example.test/orders/3', kept.id, null, now()) returning * into wait;
  delete from public.parcel_orders where id = kept.id;
  if not exists (select from public.shop_waits where id = wait.id and order_id is null) then
    raise exception 'An order deleted for its parcels took their link';
  end if;

  -- A parcel added under a number a link named within the day points to it, written otherwise; another account's does not.
  insert into public.shop_waits (user_id, platform, link, expires_at, followed_at, numbers, numbers_at)
    values (owner, 'shipup', 'https://example.test/orders/4', null, now(), array['XD000000000093'], now()) returning * into wait;
  parcel := public.create_account_package(owner, 'xd 0000-0000-0093', 'Pasted', 'xdp', null, 'AB1 2CD');
  perform public.create_account_package(other, 'XD000000000093', 'Theirs', 'xdp', null, 'AB1 2CD');
  attached := public.attach_shop_link_parcels();
  if attached <> 1 or not exists (select from public.packages where id = parcel.id and shop_wait_id = wait.id) then
    raise exception 'A pasted parcel did not point to the link that named it';
  end if;
  if exists (select from public.packages where user_id = other and shop_wait_id is not null) then
    raise exception 'Another account''s parcel pointed to the link';
  end if;
  begin
    insert into public.shop_waits (user_id, platform, link, expires_at, followed_at, numbers, numbers_at)
      values (owner, 'shipup', 'https://example.test/orders/5', null, now(), array[]::text[], now());
    raise exception 'A link kept an empty list of numbers';
  exception when check_violation then null;
  end;

  -- The link stays with its parcels for as long as one is kept, and goes a day after the last of them.
  attached := public.attach_shop_link_parcels(now() + interval '2 days');
  if not exists (select from public.shop_waits where id = wait.id) then
    raise exception 'A link went while its parcel was kept';
  end if;
  delete from public.packages where id = parcel.id;
  attached := public.attach_shop_link_parcels();
  if not exists (select from public.shop_waits where id = wait.id) then
    raise exception 'A link went within the day it named its parcels';
  end if;
  attached := public.attach_shop_link_parcels(now() + interval '2 days');
  if exists (select from public.shop_waits where id = wait.id) then
    raise exception 'A link outlived its parcels';
  end if;

  -- A shop's stage is one of the order stages.
  begin
    update public.packages set shop_stage = 'lost' where user_id = owner;
    raise exception 'A parcel took a shop stage that is none';
  exception when check_violation then null;
  end;
end;
$$;
reset role;

-- Clients never call the server's functions for kept links.
do $$
begin
  if has_function_privilege('authenticated', 'public.attach_shop_link_parcels(timestamptz)', 'execute')
      or has_function_privilege('anon', 'public.attach_shop_link_parcels(timestamptz)', 'execute')
      or has_function_privilege('authenticated', 'public.forget_order_shop_waits()', 'execute') then
    raise exception 'A client may call a kept link''s function';
  end if;
end;
$$;
rollback;
