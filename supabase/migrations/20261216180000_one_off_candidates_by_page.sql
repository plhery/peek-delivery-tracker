-- A scheduled run reads the one-off parcels it follows and the unfiled ones in pages of the API's row limit, by id
-- (everyCandidate, supabase.ts). The API filters and orders what a function answers, so each page ran the function
-- whole: thousands of parcels with all their columns, sorted, then cut to the page, some 300 ms a page. Both functions
-- now take the page, `p_after` the last id of the one before and `p_limit` its length, and answer only it, by id; the
-- server sorts the parcels it reads. Without them they answer every parcel, as before.

drop function public.followed_one_off_packages(timestamptz);

create function public.followed_one_off_packages(p_opened_since timestamptz, p_after uuid default null, p_limit integer default null)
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

revoke all on function public.followed_one_off_packages(timestamptz, uuid, integer) from public, anon, authenticated;
grant execute on function public.followed_one_off_packages(timestamptz, uuid, integer) to service_role;

drop function public.unfiled_one_off_packages(timestamptz, text[]);

create function public.unfiled_one_off_packages(p_added_since timestamptz, p_carriers text[], p_after uuid default null, p_limit integer default null)
returns setof public.packages
language sql
stable
set search_path = ''
as $$
  select package.*
  from public.packages as package
  where package.one_off
    and package.user_id is null
    and package.archived_at is null
    and package.carrier = any(p_carriers)
    and (package.current_stage not in ('delivered', 'returned')
      or (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' = 'true'))
    and package.created_at >= p_added_since
    and (p_after is null or package.id > p_after)
  order by package.id
  limit p_limit;
$$;

revoke all on function public.unfiled_one_off_packages(timestamptz, text[], uuid, integer) from public, anon, authenticated;
grant execute on function public.unfiled_one_off_packages(timestamptz, text[], uuid, integer) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261216180000_one_off_candidates_by_page') on conflict do nothing;
