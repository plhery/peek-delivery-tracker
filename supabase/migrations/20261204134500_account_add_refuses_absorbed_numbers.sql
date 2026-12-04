-- A leg link or a same-parcel merge deletes one parcel and the parcel that stays keeps its number
-- (original_tracking_number, merged_tracking_number). Adding that number again by hand made a second parcel for the
-- same item, beside the first, while an email or pasted text that names it finds the parcel that holds it
-- (account_tracking_numbers). The server's add now refuses it as it refuses a number the account holds: a
-- unique_violation, which the server answers with the parcel that holds the number. A number a parcel's carrier names
-- for the next leg is still added, so the later leg can link.
create or replace function public.create_account_package(
  p_user_id uuid,
  p_tracking_number text,
  p_label text,
  p_carrier text,
  p_tracking_url text default null,
  p_dpd_postcode text default null
)
returns public.packages
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  created public.packages;
  -- As create_owned_package normalizes it.
  normalized_tracking constant text := upper(regexp_replace(coalesce(p_tracking_number, ''), '[[:space:].-]', '', 'g'));
begin
  if p_user_id is null then
    raise exception 'A permanent account is required' using errcode = '42501';
  end if;
  if exists (
    select from public.packages held
    where held.user_id = p_user_id
      and normalized_tracking in (held.carrier_data ->> 'original_tracking_number', held.carrier_data ->> 'merged_tracking_number')
  ) then
    raise exception 'This tracking number is already in the delivery box' using errcode = 'unique_violation';
  end if;
  -- auth.uid() reads this first: create_owned_package acts for the account named here.
  perform set_config('request.jwt.claim.sub', p_user_id::text, true);
  created := public.create_owned_package(p_tracking_number, p_label, p_carrier, p_tracking_url, p_dpd_postcode);
  perform set_config('request.jwt.claim.sub', '', true);
  return created;
end;
$$;
revoke all on function public.create_account_package(uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_account_package(uuid, text, text, text, text, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261204134500_account_add_refuses_absorbed_numbers') on conflict do nothing;
