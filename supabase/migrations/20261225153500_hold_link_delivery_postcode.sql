-- The check of a guest's parcel handed to PostNL asks there with the delivery postcode their device keeps, while theirs is
-- the parcel's only link, and no other lookup joins a parcel asked so (private.one_off_kept_apart). The parcel said so only
-- once PostNL's answer was stored: another lookup of the number made while PostNL was being asked joined it, and read what
-- the first one's postcode had opened. The check now marks the parcel before it asks.
--
-- Apply this before deploying the server that calls it. The server before it keeps working.
-- The way back, with a server that no longer calls it: drop function public.hold_link_delivery_postcode(uuid, uuid).

-- Keeps a one-off parcel to its only link, whose device's postcode its carrier is about to be asked with. False when it isn't
-- that link's alone, the link keeps no postcode any more, or the parcel's tracking changed since it was read.
create function public.hold_link_delivery_postcode(p_package_id uuid, p_tracking_generation uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  parcel public.packages;
begin
  select * into parcel from public.packages where id = p_package_id;
  if not found or not parcel.one_off or parcel.user_id is not null then return false; end if;
  -- As every lookup of the number that could join the parcel does.
  perform private.lock_one_off_number(parcel.tracking_number);
  select * into parcel from public.packages where id = p_package_id for update;
  if not found or not parcel.one_off or parcel.user_id is not null or parcel.tracking_generation is distinct from p_tracking_generation then
    return false;
  end if;
  if (select count(*) from public.parcel_links where package_id = parcel.id) <> 1
      or not exists (select 1 from public.parcel_links where package_id = parcel.id and delivery_postcode is not null) then
    return false;
  end if;
  if not private.one_off_kept_apart(parcel.carrier_data) then
    update public.packages
    set carrier_data = coalesce(carrier_data, '{}') || jsonb_build_object('handoff_postcode',
      case when jsonb_typeof(carrier_data->'handoff_postcode') = 'object' then carrier_data->'handoff_postcode' else '{}'::jsonb end || '{"device": true}')
    where id = parcel.id;
  end if;
  return true;
end;
$$;
revoke all on function public.hold_link_delivery_postcode(uuid, uuid) from public, anon, authenticated;
grant execute on function public.hold_link_delivery_postcode(uuid, uuid) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261225153500_hold_link_delivery_postcode') on conflict do nothing;
