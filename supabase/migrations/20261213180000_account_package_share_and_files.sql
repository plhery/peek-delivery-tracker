-- A connected assistant shares a parcel, stops sharing it, and adds a photo or PDF to its note, for the server, which
-- acts for the token's account. Each runs the owner's own function for the account named, with every check it makes:
-- the parcel is the account's, a link is a permanent account's, and a file keeps to its type, its size and the
-- parcel's and the account's limits.

create or replace function public.share_account_package(
  p_user_id uuid,
  p_package_id uuid,
  p_show_number boolean default null,
  p_gift boolean default null,
  p_gift_words jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  made jsonb;
begin
  if p_user_id is null then
    raise exception 'An account is required' using errcode = '42501';
  end if;
  -- auth.uid() reads this first: share_owned_package acts for the account named here.
  perform set_config('request.jwt.claim.sub', p_user_id::text, true);
  made := public.share_owned_package(p_package_id, p_show_number, p_gift, p_gift_words);
  perform set_config('request.jwt.claim.sub', '', true);
  return made;
end;
$$;
revoke all on function public.share_account_package(uuid, uuid, boolean, boolean, jsonb) from public, anon, authenticated;
grant execute on function public.share_account_package(uuid, uuid, boolean, boolean, jsonb) to service_role;

create or replace function public.stop_account_package_share(p_user_id uuid, p_package_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  stopped boolean;
begin
  if p_user_id is null then
    raise exception 'An account is required' using errcode = '42501';
  end if;
  perform set_config('request.jwt.claim.sub', p_user_id::text, true);
  stopped := public.stop_owned_package_share(p_package_id);
  perform set_config('request.jwt.claim.sub', '', true);
  return stopped;
end;
$$;
revoke all on function public.stop_account_package_share(uuid, uuid) from public, anon, authenticated;
grant execute on function public.stop_account_package_share(uuid, uuid) to service_role;

create or replace function public.add_account_package_file(
  p_user_id uuid,
  p_package_id uuid,
  p_name text,
  p_content_type text,
  p_content text,
  p_thumbnail text default null,
  p_width integer default null,
  p_height integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  added jsonb;
begin
  if p_user_id is null then
    raise exception 'An account is required' using errcode = '42501';
  end if;
  perform set_config('request.jwt.claim.sub', p_user_id::text, true);
  added := public.add_package_file(p_package_id, p_name, p_content_type, p_content, p_thumbnail, p_width, p_height);
  perform set_config('request.jwt.claim.sub', '', true);
  return added;
end;
$$;
revoke all on function public.add_account_package_file(uuid, uuid, text, text, text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.add_account_package_file(uuid, uuid, text, text, text, text, integer, integer) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261213180000_account_package_share_and_files') on conflict do nothing;
