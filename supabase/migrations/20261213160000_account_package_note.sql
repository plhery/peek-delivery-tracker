-- A connected assistant writes the private note on a parcel for the server, which acts for the token's account. It
-- runs the owner's own function for the account named, with every check it makes: the parcel is the account's, and
-- the note at most 1,000 characters; a blank note deletes it.

create or replace function public.set_account_package_note(
  p_user_id uuid,
  p_package_id uuid,
  p_body text
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  changed boolean;
begin
  if p_user_id is null then
    raise exception 'An account is required' using errcode = '42501';
  end if;
  -- auth.uid() reads this first: set_package_note acts for the account named here.
  perform set_config('request.jwt.claim.sub', p_user_id::text, true);
  changed := public.set_package_note(p_package_id, p_body);
  perform set_config('request.jwt.claim.sub', '', true);
  return changed;
end;
$$;
revoke all on function public.set_account_package_note(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.set_account_package_note(uuid, uuid, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261213160000_account_package_note') on conflict do nothing;
