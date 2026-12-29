-- An order whose number the account follows already goes: that parcel takes its place.

-- Gives the order's private note to the account's parcel, below the parcel's own, and its name (the one given with the
-- number, else its title), shop and shop's link where the parcel has none; then deletes the order. False, with nothing
-- changed, when the account has no such order or parcel, or when the two notes are together longer than a note can be:
-- the order stays rather than lose its note.
create function public.join_account_order(p_user_id uuid, p_order_id uuid, p_package_id uuid, p_label text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  kept public.parcel_orders;
  parcel public.packages;
  own_note text;
  kept_link uuid;
begin
  select * into kept from public.parcel_orders where id = p_order_id and user_id = p_user_id for update;
  if not found then return false; end if;
  select * into parcel from public.packages where id = p_package_id and user_id = p_user_id for update;
  if not found then return false; end if;

  if kept.note is not null then
    select body into own_note from public.package_notes where package_id = parcel.id for update;
    if own_note is null then
      insert into public.package_notes (package_id, user_id, body) values (parcel.id, p_user_id, kept.note);
    -- Orders shipped in one package may all say the same.
    elsif strpos(E'\n\n' || own_note || E'\n\n', E'\n\n' || kept.note || E'\n\n') = 0 then
      if char_length(own_note) + 2 + char_length(kept.note) > 1000 then return false; end if;
      update public.package_notes set body = own_note || E'\n\n' || kept.note, updated_at = now() where package_id = parcel.id;
    end if;
  end if;

  -- The shop's link the order waited on is followed, as when its number makes a new parcel (add_account_order_number). A
  -- parcel that has a link keeps its own; the order's is then read for the parcels it still names, as one just pasted.
  update public.shop_waits
    set followed_at = now(), expires_at = null, next_check_at = now() + interval '4 hours', label = kept.label,
      numbers = coalesce(numbers, array[upper(regexp_replace(parcel.tracking_number, '[^[:alnum:]]', '', 'g'))]), numbers_at = now()
    where id = (
      select waiting.id from public.shop_waits as waiting
      where waiting.order_id = kept.id and waiting.link is not null and waiting.followed_at is null
      order by waiting.created_at limit 1
    )
    returning id into kept_link;
  if parcel.shop_wait_id is not null then kept_link := null; end if;
  update public.packages
    set label = coalesce(nullif(btrim(label), ''), nullif(btrim(left(btrim(p_label), 80)), ''), kept.label),
      shop_name = coalesce(shop_name, kept.shop_name),
      shop_wait_id = coalesce(shop_wait_id, kept_link),
      shop_stage = case when kept_link is null then shop_stage else kept.stage end,
      shop_stage_at = case when kept_link is null then shop_stage_at else kept.stage_at end
    where id = parcel.id
      and (kept_link is not null or btrim(label) = '' or (shop_name is null and kept.shop_name is not null));
  delete from public.parcel_orders where id = kept.id;
  return true;
end;
$$;
revoke all on function public.join_account_order(uuid, uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.join_account_order(uuid, uuid, uuid, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261229121000_order_joins_followed_parcel') on conflict do nothing;
