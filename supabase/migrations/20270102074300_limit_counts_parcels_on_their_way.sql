-- An account's limit counts what Peek keeps checking: up to 100 parcels on their way at once. A parcel that was
-- delivered, returned, archived or marked as delivered takes no place, nor does an order without a number, which is
-- never checked. The 500 in all, orders and archived ones included, stay.
create function private.parcels_on_their_way(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.packages
  where user_id = p_user_id and archived_at is null and marked_delivered_at is null
    and current_stage not in ('delivered', 'returned');
$$;
revoke all on function private.parcels_on_their_way(uuid) from public, anon, authenticated;
comment on function private.parcels_on_their_way(uuid) is
  'The account''s parcels on their way, as its limit of 100 counts them.';

-- These functions are changed in place, so what other migrations gave them stays.
do $migration$
declare
  change record;
  definition text;
begin
  for change in
    select * from (values
      (1, 'public.create_owned_package(text,text,text,text,text)',
'    count(*) filter (where archived_at is null),
',
'    private.parcels_on_their_way(actor_id),
'),
      (2, 'public.claim_parcel_link(text,text,text,text,boolean,boolean)',
'  select count(*) filter (where archived_at is null), count(*)
',
'  select private.parcels_on_their_way(actor_id), count(*)
'),
      -- A viewer's copy starts as a new lookup, whatever stage the parcel shared with it is at.
      (3, 'public.claim_parcel_link(text,text,text,text,boolean,boolean)',
'  if active_count >= 100 or total_count >= 500 then
',
'  if (active_count >= 100 and not coalesce(p_archived, false)
        and not (own_lookup and source.current_stage in (''delivered'', ''returned'')))
      or total_count >= 500 then
'),
      (4, 'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)',
'  select count(*) filter (where archived_at is null), count(*) into active_count, total_count
  from public.packages where user_id = p_user_id;
  if (not archived and active_count + private.account_order_count(p_user_id) >= 100)
      or total_count + private.account_order_total(p_user_id) >= 500 then
',
'  select count(*) into total_count from public.packages where user_id = p_user_id;
  if total_count + private.account_order_total(p_user_id) >= 500 then
'),
      (5, 'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)',
'  active_count integer;
', ''),
      -- create_owned_package counts the parcels on their way.
      (6, 'public.create_account_package(uuid,text,text,text,text,text)',
'    select count(*) filter (where archived_at is null), count(*) into active_count, total_count
    from public.packages where user_id = p_user_id;
    open_orders := private.account_order_count(p_user_id);
    if active_count + open_orders >= 100 or total_count + orders >= 500 then
',
'    select count(*) into total_count from public.packages where user_id = p_user_id;
    if total_count + orders >= 500 then
'),
      (7, 'public.create_account_package(uuid,text,text,text,text,text)',
'  active_count integer;
', ''),
      (8, 'public.create_account_package(uuid,text,text,text,text,text)',
'  open_orders integer;
', '')
    ) as changes (step, signature, before, after) order by step
  loop
    definition := pg_get_functiondef(change.signature::regprocedure);
    if (length(definition) - length(replace(definition, change.before, ''))) <> length(change.before) then
      raise exception 'Parcel limit changed in % (step %)', change.signature, change.step;
    end if;
    execute replace(definition, change.before, change.after);
  end loop;
end;
$migration$;

create or replace function public.set_account_order_archived(p_user_id uuid, p_order_id uuid, p_archived boolean)
returns public.parcel_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  kept public.parcel_orders;
begin
  select * into kept from public.parcel_orders where id = p_order_id and user_id = p_user_id for update;
  if not found then
    return null;
  end if;
  if p_archived and kept.archived_at is null then
    update public.parcel_orders set archived_at = now() where id = kept.id returning * into kept;
  elsif not p_archived and kept.archived_at is not null then
    update public.parcel_orders set archived_at = null where id = kept.id returning * into kept;
  end if;
  return kept;
end;
$$;

create or replace function public.set_owned_package_archived(p_package_id uuid, p_archived boolean)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  actor_id uuid := auth.uid();
  current_archived_at timestamptz;
  arrived boolean;
begin
  if actor_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;
  if p_archived is null then
    raise exception 'Archive state is required' using errcode = '22023';
  end if;

  -- The lock of create_owned_package: calls at the same time can't pass the limit together.
  perform pg_advisory_xact_lock(hashtextextended(actor_id::text, 0));

  select archived_at, marked_delivered_at is not null or current_stage in ('delivered', 'returned')
  into current_archived_at, arrived
  from public.packages
  where id = p_package_id and user_id = actor_id;

  if not found then
    return false;
  end if;

  if p_archived then
    update public.packages
    set archived_at = now()
    where id = p_package_id and user_id = actor_id;
    return true;
  end if;

  -- One already on the list keeps its place, and one that has arrived takes none.
  if current_archived_at is null then
    return true;
  end if;
  if not arrived and private.parcels_on_their_way(actor_id) >= 100 then
    raise exception 'Parcel limit reached' using errcode = 'P0001';
  end if;

  update public.packages
  set archived_at = null
  where id = p_package_id and user_id = actor_id;
  return true;
end;
$$;

drop function private.account_order_count(uuid);

insert into public.applied_migrations (name) values ('20270102074300_limit_counts_parcels_on_their_way') on conflict do nothing;
