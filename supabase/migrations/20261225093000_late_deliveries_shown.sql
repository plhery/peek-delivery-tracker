-- A lookup without an account is forgotten 30 days after its delivery, and its link reads as gone from then on. One whose
-- carrier Peek only found when its reader opened the link, after those 30 days, was gone the moment the delivery was
-- stored: the reader never saw it. Its link now stays an hour from when the delivery was stored. Every other forget date
-- is as it was. Runs before or after its server.

create or replace function public.parcel_link_forget_at(p_link public.parcel_links)
returns timestamp with time zone
language sql
stable security definer
set search_path = ''
as $$
  select case
    when p_link.created_by is not null then p_link.stopped_at + interval '30 days'
    when package.current_stage in ('delivered', 'returned')
      and not (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' is not distinct from 'true') then greatest((
      select greatest(max(event.occurred_at) + interval '30 days', max(event.created_at) + interval '1 hour')
      from public.tracking_events as event
      where event.package_id = package.id
        and event.stage = package.current_stage
        and event.occurred_at <= now()
    ), p_link.created_at + interval '30 days')
    else greatest((
      select max(event.occurred_at)
      from public.tracking_events as event
      where event.package_id = package.id
        and event.occurred_at <= now()
    ), p_link.last_opened_at, p_link.created_at) + interval '90 days'
  end
  from public.packages as package
  where package.id = p_link.package_id;
$$;

insert into public.applied_migrations (name) values ('20261225093000_late_deliveries_shown') on conflict do nothing;
