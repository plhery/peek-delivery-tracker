-- A parcel its owner marked as delivered when the carrier never said so.
--
-- packages.marked_delivered_at is when the owner marked it. The apps then show the parcel as delivered, the
-- schedule no longer checks it (src/server/supabase.ts reads open parcels without one), and it is put away with
-- the delivered ones. The mark is not a scan: tracking_events keep only what carriers said, and a parcel whose
-- scans say delivered or returned is served without it. A guest's mark stays on the device that made it.
--
-- Apply this before deploying the server that reads marked_delivered_at. The server before it keeps working on
-- this schema: it names the columns it reads.

alter table public.packages add column marked_delivered_at timestamptz;
comment on column public.packages.marked_delivered_at is
  'When the owner marked the parcel as delivered, which its carrier never said. Null otherwise. Not a scan.';
grant select (marked_delivered_at) on public.packages to authenticated;

create function public.set_owned_package_delivered(
  p_package_id uuid,
  p_delivered boolean
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  actor_id uuid := auth.uid();
  changed boolean;
begin
  if actor_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;
  if p_delivered is null then
    raise exception 'Invalid delivered mark' using errcode = '22023';
  end if;
  -- Marking again keeps the first moment.
  update public.packages
  set marked_delivered_at = case when p_delivered then coalesce(marked_delivered_at, now()) end
  where id = p_package_id and user_id = actor_id
  returning true into changed;
  return coalesce(changed, false);
end;
$$;

revoke all on function public.set_owned_package_delivered(uuid, boolean) from public, anon;
grant execute on function public.set_owned_package_delivered(uuid, boolean) to authenticated;

comment on function public.set_owned_package_delivered(uuid, boolean) is
  'Marks one of the current account''s parcels as delivered, or takes the mark back.';

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261215180000_marked_delivered') on conflict do nothing;
