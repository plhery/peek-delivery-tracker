-- A delivery its carrier reports without a time, as GOFO's summary does minutes before its scan, is asked again within
-- the hour for the scan that has it (`delivery_untimed_at`, `awaitsDeliveryTime` in trackingSync.ts). A scheduled run
-- reads the one-off parcels it follows through this function, which left out the delivered ones: a lookup without an
-- account kept the time of Peek's check as the delivery's. It now answers them for the three hours that wait lasts.
create or replace function public.followed_one_off_packages(p_opened_since timestamptz, p_after uuid default null, p_limit integer default null)
returns setof public.packages
language sql
stable
security definer
set search_path = ''
as $$
  select package.*
  from public.packages as package
  where package.one_off
    and package.user_id is null
    and package.archived_at is null
    and (
      package.current_stage not in ('delivered', 'returned')
      or package.last_status_text = 'TO_BE_DELIVERED'
      or (package.current_stage = 'delivered'
        and pg_input_is_valid(package.carrier_data ->> 'unconfirmed_delivery_until', 'timestamptz')
        and (package.carrier_data ->> 'unconfirmed_delivery_until')::timestamptz > now())
      or (package.current_stage = 'delivered'
        and pg_input_is_valid(package.carrier_data ->> 'delivery_untimed_at', 'timestamptz')
        and (package.carrier_data ->> 'delivery_untimed_at')::timestamptz > now() - interval '3 hours')
      or (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' = 'true')
      or (package.current_stage = 'returned'
        and pg_input_is_valid(package.carrier_data ->> 'return_followed_until', 'timestamptz')
        and (package.carrier_data ->> 'return_followed_until')::timestamptz > now())
    )
    and exists (
      select 1 from public.parcel_links as link
      where link.package_id = package.id
        and (
          link.last_opened_at > p_opened_since
          or link.id in (select alert.link_id from public.parcel_link_alerts as alert where alert.owner)
          or (link.shared and link.id in (select alert.link_id from public.parcel_link_alerts as alert))
        )
    )
    and (p_after is null or package.id > p_after)
  order by package.id
  limit p_limit;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261224150000_untimed_guest_deliveries') on conflict do nothing;
