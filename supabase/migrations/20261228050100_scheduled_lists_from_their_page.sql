-- The lists a scheduled run reads page by page started again from the first parcel at each page, and compared each open
-- lookup with the two thousand carriers only providers track one name after the other. The page is now where the read
-- starts, and the names are looked up at once: the same rows for about a third
-- of the reading.

create or replace function public.unfiled_one_off_packages(p_added_since timestamptz, p_carriers text[], p_after uuid default null, p_limit integer default null)
returns setof public.packages
language sql
stable
set search_path = ''
as $function$
  select package.*
  from public.packages as package
  where package.one_off
    and package.user_id is null
    and package.archived_at is null
    -- "is true" keeps the names looked up in one set: without it the planner may walk them for each parcel.
    and (package.carrier in (select unnest(p_carriers))) is true
    and (package.current_stage not in ('delivered', 'returned')
      or (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' = 'true'))
    and package.created_at >= p_added_since
    and package.id > coalesce(p_after, '00000000-0000-0000-0000-000000000000')
  order by package.id
  limit p_limit;
$function$;

create or replace function public.followed_one_off_packages(p_opened_since timestamptz, p_after uuid default null, p_limit integer default null)
returns setof public.packages
language sql
stable
security definer
set search_path = ''
as $function$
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
        -- The page's start again, so that the links are read from there too.
        and link.package_id > coalesce(p_after, '00000000-0000-0000-0000-000000000000')
        and (
          link.last_opened_at > p_opened_since
          or link.id in (select alert.link_id from public.parcel_link_alerts as alert where alert.owner)
          or (link.shared and link.id in (select alert.link_id from public.parcel_link_alerts as alert))
        )
    )
    and package.id > coalesce(p_after, '00000000-0000-0000-0000-000000000000')
  order by package.id
  limit p_limit;
$function$;

-- waiting_package_ids is worked out whole at each call, and a run asked for it page by page. As one value the API's row
-- limit cannot cut it: each waited-for parcel by id, with why (SupabaseServiceClient.listWaitingPackages).
create function public.waiting_packages(p_opened_since timestamptz, p_on_screen_since timestamptz, p_left_open_since timestamptz)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $function$
  select coalesce(jsonb_object_agg(waiting.id, case
    when waiting.left_open then 'left_open'
    when waiting.on_screen then 'on_screen'
    when waiting.alerted then 'alert'
    else 'opened' end), '{}')
  from public.waiting_package_ids(p_opened_since, p_on_screen_since, p_left_open_since) as waiting;
$function$;

revoke all on function public.waiting_packages(timestamptz, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.waiting_packages(timestamptz, timestamptz, timestamptz) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261228050100_scheduled_lists_from_their_page') on conflict do nothing;
