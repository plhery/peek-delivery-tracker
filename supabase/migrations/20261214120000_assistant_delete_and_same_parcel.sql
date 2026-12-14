-- An assistant deletes a parcel for good, and answers whether two numbers are one parcel, for the account its token
-- names, through the owner's own functions: the server sets the account as auth.uid() reads it for the one call, as
-- remove_account_package_email_note does. Deleting keeps the numbers' hashes as the owner's delete does
-- (private.deleted_numbers).
--
-- Apply this before deploying the server that calls them; the server before it calls neither.

-- The owner's delete (delete_owned_package) for the account named: false when the parcel is not its.
create or replace function public.delete_account_package(p_user_id uuid, p_package_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  deleted boolean;
begin
  if p_user_id is null then
    raise exception 'An account is required' using errcode = '42501';
  end if;
  -- auth.uid() reads this first: delete_owned_package acts for the account named here.
  perform set_config('request.jwt.claim.sub', p_user_id::text, true);
  deleted := public.delete_owned_package(p_package_id);
  perform set_config('request.jwt.claim.sub', '', true);
  return deleted;
end;
$$;
revoke all on function public.delete_account_package(uuid, uuid) from public, anon, authenticated;
grant execute on function public.delete_account_package(uuid, uuid) to service_role;
comment on function public.delete_account_package(uuid, uuid) is
  'Permanently deletes one of the named account''s parcels as its owner''s own delete does: false when the parcel is not the account''s.';

-- The owner's answer about one parcel under two numbers, for the account named: merge answers the kept parcel's id,
-- undo the parcel put back, keep_both and dismiss 'true'; null when the parcels no longer look like one or the parcel
-- holds no merge, as the owner's functions answer.
create or replace function public.answer_account_same_parcel(p_user_id uuid, p_package_id uuid, p_answer text)
returns text
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  answered text;
begin
  if p_user_id is null then
    raise exception 'An account is required' using errcode = '42501';
  end if;
  if p_answer is null or p_answer not in ('merge', 'keep_both', 'undo', 'dismiss') then
    raise exception 'The answer is merge, keep_both, undo or dismiss' using errcode = '22023';
  end if;
  -- auth.uid() reads this first: the owner's functions act for the account named here.
  perform set_config('request.jwt.claim.sub', p_user_id::text, true);
  answered := case p_answer
    when 'merge' then public.merge_suggested_parcel(p_package_id)::text
    when 'undo' then public.undo_parcel_merge(p_package_id)::text
    when 'keep_both' then case when public.keep_parcels_apart(p_package_id) then 'true' end
    else case when public.dismiss_parcel_merge(p_package_id) then 'true' end
  end;
  perform set_config('request.jwt.claim.sub', '', true);
  return answered;
end;
$$;
revoke all on function public.answer_account_same_parcel(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.answer_account_same_parcel(uuid, uuid, text) to service_role;
comment on function public.answer_account_same_parcel(uuid, uuid, text) is
  'The named account''s answer about one parcel under two numbers (merge, keep_both, undo, dismiss), through its owner''s own functions.';

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261214120000_assistant_delete_and_same_parcel') on conflict do nothing;
