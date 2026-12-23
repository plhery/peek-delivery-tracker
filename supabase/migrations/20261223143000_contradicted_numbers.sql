-- A code an email added in doubt, whose parcel its carrier's first answer showed to be another shipment, is not added in
-- doubt again: delete_contradicted_parcel keeps its numbers' hashes for that account as deleting a parcel for good does
-- (private.deleted_numbers), marked `contradicted`. The email path asks account_contradicted_numbers before it adds a
-- doubtful code. account_deleted_numbers leaves them out: an email that gives the code for certain, as in its carrier's
-- own link, adds it, and so does its reader by hand. A hash goes after the same 90 days. The reader's own delete counts
-- over a contradiction.
--
-- Apply this before deploying the server that asks for contradicted numbers; the server before it is unaffected.

alter table private.deleted_numbers add column contradicted boolean not null default false;
comment on column private.deleted_numbers.contradicted is
  'Its parcel was one an email added from a doubtful code, and Peek deleted it when its carrier''s first answer showed another shipment (delete_contradicted_parcel).';

-- Keeps the hash of each number a parcel about to be deleted answers to, the ones account_tracking_numbers matches.
create function private.remember_deleted_parcel(p_parcel public.packages, p_contradicted boolean)
returns void
language sql
set search_path = ''
as $$
  insert into private.deleted_numbers as remembered (user_id, number_hash, contradicted)
  select distinct p_parcel.user_id, private.deleted_number_hash(p_parcel.user_id, numbers.number), p_contradicted
  from (
    select unnest(array[
      p_parcel.tracking_number, p_parcel.carrier_data->>'original_tracking_number', p_parcel.carrier_data->>'merged_tracking_number',
      p_parcel.carrier_data->>'active_tracking_number', p_parcel.carrier_data->>'delivery_tracking_number'
    ]) as number
    union
    select unnest(array[twin.earlier, twin.later]) from public.package_twin_numbers twin
    where twin.package_id = p_parcel.id and twin.user_id = p_parcel.user_id
  ) numbers
  where numbers.number is not null and numbers.number <> ''
  on conflict (user_id, number_hash) do update
    set deleted_at = excluded.deleted_at, contradicted = remembered.contradicted and excluded.contradicted;
$$;
revoke all on function private.remember_deleted_parcel(public.packages, boolean) from public, anon, authenticated;

create or replace function public.delete_owned_package(p_package_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  owner constant uuid := auth.uid();
begin
  perform private.remember_deleted_parcel(parcel, false)
  from public.packages parcel where parcel.id = p_package_id and parcel.user_id = owner;

  delete from public.packages
  where id = p_package_id
    and user_id = owner;

  return found;
end;
$$;

-- Deletes a parcel to verify whose carrier's first answer contradicts its email, unless its owner kept it or its
-- carrier, number or inputs changed since the check read it, and remembers its numbers. False when it did not.
create or replace function public.delete_contradicted_parcel(p_package_id uuid, p_tracking_generation uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  contradicted public.packages;
begin
  select * into contradicted from public.packages parcel
  where parcel.id = p_package_id and parcel.tracking_generation = p_tracking_generation
    and parcel.verify_until is not null
    and not private.parcel_kept_by_owner(parcel)
  for update;
  if not found then
    return false;
  end if;
  perform private.remember_deleted_parcel(contradicted, true);
  delete from public.packages where id = contradicted.id;
  return found;
end;
$$;

-- The numbers among p_numbers that the account deleted for good in the last 90 days.
create or replace function public.account_deleted_numbers(p_user_id uuid, p_numbers text[])
returns table (tracking_number text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct asked.number
  from unnest(p_numbers) as asked(number)
  join private.deleted_numbers deleted on deleted.user_id = p_user_id
    and deleted.number_hash = private.deleted_number_hash(p_user_id, asked.number)
  where asked.number is not null and asked.number <> ''
    and not deleted.contradicted
    and deleted.deleted_at > now() - interval '90 days';
$$;

-- The numbers among p_numbers whose parcel the account's email added in doubt and a carrier's answer contradicted in
-- the last 90 days.
create function public.account_contradicted_numbers(p_user_id uuid, p_numbers text[])
returns table (tracking_number text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct asked.number
  from unnest(p_numbers) as asked(number)
  join private.deleted_numbers deleted on deleted.user_id = p_user_id
    and deleted.number_hash = private.deleted_number_hash(p_user_id, asked.number)
  where asked.number is not null and asked.number <> ''
    and deleted.contradicted
    and deleted.deleted_at > now() - interval '90 days';
$$;
revoke all on function public.account_contradicted_numbers(uuid, text[]) from public, anon, authenticated;
grant execute on function public.account_contradicted_numbers(uuid, text[]) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223143000_contradicted_numbers') on conflict do nothing;
