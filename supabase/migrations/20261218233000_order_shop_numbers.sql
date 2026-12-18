-- An order without a tracking number keeps the shop's own number for it (402-1234567-1234567 at Amazon) when an app's
-- import or an assistant gives it. Keeping an order under a number the account keeps one with already, from that shop or
-- one not named, answers that order rather than a second one: an import and an assistant that both keep the same order
-- make one, which takes the note, shop, day and stage it lacks and keeps its title. Numbers compare by their letters
-- and digits, in capitals. Only the server reads the table and calls the function (src/server/parcelOrders.ts).
alter table public.parcel_orders add column shop_order text
  constraint parcel_orders_shop_order_check check (
    char_length(shop_order) between 1 and 40
    and char_length(regexp_replace(shop_order, '[^[:alnum:]]', '', 'g')) >= 4
    and shop_order ~ '[0-9]'
  );
comment on column public.parcel_orders.shop_order is 'The shop''s own number for the order, as its page or email writes it.';

-- As before, with the shop's number for the order (`p_shop_order`): an order the account keeps under it already, from
-- the same shop or one not named, is answered, archived or not, without counting against the limit.
drop function public.keep_account_order(uuid, text, text, text, date, text, boolean);
create function public.keep_account_order(
  p_user_id uuid,
  p_label text,
  p_note text default null,
  p_shop_name text default null,
  p_ordered_on date default null,
  p_stage text default null,
  p_archived boolean default false,
  p_shop_order text default null
)
returns public.parcel_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_label constant text := btrim(coalesce(p_label, ''));
  normalized_note constant text := nullif(btrim(coalesce(p_note, '')), '');
  normalized_shop constant text := nullif(btrim(coalesce(p_shop_name, '')), '');
  normalized_number constant text := nullif(btrim(coalesce(p_shop_order, '')), '');
  number_key constant text := nullif(upper(regexp_replace(coalesce(p_shop_order, ''), '[^[:alnum:]]', '', 'g')), '');
  archived constant boolean := coalesce(p_archived, false);
  active_count integer;
  total_count integer;
  created public.parcel_orders;
begin
  if p_user_id is null or exists (select from auth.users where id = p_user_id and is_anonymous) then
    raise exception 'A permanent account is required' using errcode = '42501';
  end if;
  if normalized_label = '' then
    raise exception 'An order needs a title' using errcode = '22023';
  end if;
  if char_length(normalized_label) > 80 then
    raise exception 'Parcel names can be at most 80 characters' using errcode = '22023';
  end if;
  -- The lock create_owned_package takes: an order and a parcel added at once count each other, and two keeps of one
  -- number make one order.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  if number_key is not null then
    select * into created from public.parcel_orders kept
    where kept.user_id = p_user_id
      and upper(regexp_replace(kept.shop_order, '[^[:alnum:]]', '', 'g')) = number_key
      and (kept.shop_name is null or normalized_shop is null or lower(kept.shop_name) = lower(normalized_shop))
    order by kept.created_at
    limit 1
    for update;
    if found then
      update public.parcel_orders set
        note = coalesce(note, normalized_note),
        shop_name = coalesce(shop_name, normalized_shop),
        ordered_on = coalesce(ordered_on, p_ordered_on),
        stage = coalesce(stage, p_stage),
        stage_at = case when stage is null and p_stage is not null then now() else stage_at end
      where id = created.id
      returning * into created;
      return created;
    end if;
  end if;
  select count(*) filter (where archived_at is null), count(*) into active_count, total_count
  from public.packages where user_id = p_user_id;
  if (not archived and active_count + private.account_order_count(p_user_id) >= 50)
      or total_count + private.account_order_total(p_user_id) >= 500 then
    raise exception 'Parcel limit reached' using errcode = 'P0001';
  end if;
  insert into public.parcel_orders (user_id, label, note, shop_name, ordered_on, stage, stage_at, archived_at, shop_order)
  values (p_user_id, normalized_label, normalized_note, normalized_shop, p_ordered_on, p_stage,
          case when p_stage is null then null else now() end, case when archived then now() end, normalized_number)
  returning * into created;
  return created;
end;
$$;
revoke all on function public.keep_account_order(uuid, text, text, text, date, text, boolean, text) from public, anon, authenticated;
grant execute on function public.keep_account_order(uuid, text, text, text, date, text, boolean, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261218233000_order_shop_numbers') on conflict do nothing;
