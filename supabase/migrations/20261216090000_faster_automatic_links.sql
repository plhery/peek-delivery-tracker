-- Automatic linking asked is_later_leg of every pair of one account's parcels, and of every lookup, which has no
-- account: a second and more on each scheduled run, under the lock every account's check then waits for. A pair it can
-- link has the later leg's number among the numbers the earlier names (is_later_leg's every branch, a twin's later
-- number included), so the numbers each parcel names and answers to are read once, and is_later_leg decides only the
-- pairs that share one. The function is built on 20261024120000_generic_automatic_links, the last that defined it.

create or replace function public.auto_link_package_tracking(p_user_id uuid default null)
returns integer
language plpgsql
set search_path = pg_catalog
as $$
declare
  pair record;
  linked_count integer := 0;
begin
  -- Reconciliation is brief and serial; tracking requests remain concurrent.
  perform pg_advisory_xact_lock(846120260910);
  for pair in
    with legs as materialized (
      select p.id, p.user_id, p.carrier,
        not (p.carrier_data ? 'original_package_id')
          and (not (p.carrier_data ? 'original_carrier') or p.carrier_data->>'original_carrier' = p.carrier) as can_be_earlier,
        not (p.carrier_data ? 'original_carrier') and p.current_stage not in ('pending', 'registered') as can_be_later,
        -- The numbers a later leg answers to, and those an earlier one names as its later leg.
        array[p.tracking_number, p.carrier_data->>'canonical_tracking_number',
          p.carrier_data->>'international_tracking_number'] as numbers,
        array[p.tracking_number, p.carrier_data->>'original_canonical_tracking_number',
          p.carrier_data->>'canonical_tracking_number', p.carrier_data->>'active_tracking_number',
          p.carrier_data->>'delivery_tracking_number']
          || array(select twin.later from public.package_twin_numbers twin
            where twin.user_id = p.user_id and twin.earlier = p.tracking_number) as names
      from public.packages p
      where p.archived_at is null and p.user_id is not null
        and (p_user_id is null or p.user_id = p_user_id)
    ),
    matches as (
      select original.id as original_id, delivery.id as delivery_id,
        count(*) over (partition by original.id) as delivery_matches,
        count(*) over (partition by delivery.id) as original_matches
      from legs earlier
      join legs later on later.user_id = earlier.user_id
        and later.id <> earlier.id
        and later.carrier <> earlier.carrier
        and later.can_be_later
        and later.numbers && earlier.names
      join public.packages original on original.id = earlier.id
      join public.packages delivery on delivery.id = later.id
      where earlier.can_be_earlier
        and public.is_later_leg(original, delivery)
        -- Two parcels that each name the other leave which leg came later open.
        and not public.is_later_leg(delivery, original)
    )
    select * from matches where delivery_matches = 1 and original_matches = 1
    order by original_id, delivery_id
  loop
    -- Lock jobs before packages, matching the worker's lease-write lock order.
    perform id from public.sync_jobs where package_id in (pair.original_id, pair.delivery_id) order by id for update;
    perform id from public.packages where id in (pair.original_id, pair.delivery_id) order by id for update;
    -- A carrier edit, archive, manual link or deletion may have raced selection.
    if exists (
      select 1 from public.packages original join public.packages delivery
        on original.user_id = delivery.user_id
      where original.id = pair.original_id and delivery.id = pair.delivery_id
        and original.archived_at is null
        and (not (original.carrier_data ? 'original_package_id')
          and (not (original.carrier_data ? 'original_carrier') or original.carrier_data->>'original_carrier' = original.carrier))
        and public.is_later_leg(original, delivery) and not public.is_later_leg(delivery, original)
        and char_length(concat_ws(' / ', nullif(btrim(original.label), ''), nullif(btrim(delivery.label), ''))) <= 80
    ) then
      perform public.link_package_tracking(pair.original_id, pair.delivery_id);
      linked_count := linked_count + 1;
    end if;
  end loop;
  return linked_count;
end;
$$;
revoke all on function public.auto_link_package_tracking(uuid) from public, anon, authenticated;
grant execute on function public.auto_link_package_tracking(uuid) to service_role;

notify pgrst, 'reload schema';
insert into public.applied_migrations (name) values ('20261216090000_faster_automatic_links') on conflict do nothing;
