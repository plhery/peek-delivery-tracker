-- A one-off parcel a check reads as returned stays followed until `return_followed_until` in its carrier data, three
-- days after that check (trackingSync.ts): a return read in error, or one its carrier calls off, would otherwise end the
-- checks of a parcel someone has an alert on until a fix restages it. Account parcels follow the same rule through
-- their own query. Its link alerts stay on as long: the maintenance pass spares them, and the server keeps one after
-- telling the return (`return_followed` on the alerts to send, push.ts).
create or replace function public.followed_one_off_packages(p_opened_since timestamptz)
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
  order by package.last_synced_at asc nulls first, package.created_at asc;
$$;

create or replace function public.forget_expired_parcel_links()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  expired record;
  links integer := 0;
  packages integer := 0;
  stopped integer := 0;
  alerts integer := 0;
begin
  for expired in
    select link.id, link.package_id, package.tracking_number
    from public.parcel_links as link
    join public.packages as package on package.id = link.package_id
    where link.created_by is null
      -- No forget date is earlier than 30 days after the lookup, and an
      -- undelivered parcel's is 90 days after its link was last opened.
      and link.created_at <= now() - interval '30 days'
      and (
        package.current_stage in ('delivered', 'returned')
        or link.last_opened_at <= now() - interval '90 days'
      )
      and public.parcel_link_forget_at(link) <= now()
    order by package.tracking_number, link.id
    limit 500
  loop
    perform private.lock_one_off_number(expired.tracking_number);
    delete from public.parcel_links as link
    where link.id = expired.id
      and link.created_by is null
      and public.parcel_link_forget_at(link) <= now();
    if found then
      links := links + 1;
      if private.forget_orphaned_one_off(expired.package_id) then
        packages := packages + 1;
      end if;
    end if;
  end loop;

  delete from public.parcel_links as link
  where link.created_by is not null
    and not link.shared
    and public.parcel_link_forget_at(link) <= now();
  get diagnostics stopped = row_count;

  -- An alert ends with the journey, once a held return's hold or a return's
  -- follow-up is over. One with a scan still to announce waits for the server
  -- to send it.
  delete from public.parcel_link_alerts as alert
  using public.parcel_links as link, public.packages as package
  where link.id = alert.link_id
    and package.id = link.package_id
    and package.current_stage in ('delivered', 'returned')
    and not (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' is not distinct from 'true')
    and not (package.current_stage = 'returned'
      and pg_input_is_valid(package.carrier_data ->> 'return_followed_until', 'timestamptz')
      and (package.carrier_data ->> 'return_followed_until')::timestamptz > now())
    and not exists (
      select 1 from public.pending_parcel_link_alerts as pending where pending.alert_id = alert.id
    );
  get diagnostics alerts = row_count;

  return jsonb_build_object('links', links, 'packages', packages, 'stopped', stopped, 'alerts', alerts);
end;
$$;

do $$
declare
  definition text;
begin
  perform set_config('search_path', '', true);
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'pending_parcel_link_alerts' and column_name = 'return_followed'
  ) then return; end if;
  definition := regexp_replace(pg_get_viewdef('public.pending_parcel_link_alerts'::regclass, true), ';\s*$', '');
  execute format($view$
    create or replace view public.pending_parcel_link_alerts with (security_invoker = true) as
    select pending.*, coalesce(followed_package.current_stage = 'returned'
      and pg_input_is_valid(followed_package.carrier_data ->> 'return_followed_until', 'timestamptz')
      and (followed_package.carrier_data ->> 'return_followed_until')::timestamptz > now(), false) as return_followed
    from (%s) as pending
    left join public.packages as followed_package on followed_package.id = pending.package_id
  $view$, definition);
  revoke all on public.pending_parcel_link_alerts from public, anon, authenticated;
  grant select on public.pending_parcel_link_alerts to service_role;
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261203163000_followed_returns_one_off') on conflict do nothing;
