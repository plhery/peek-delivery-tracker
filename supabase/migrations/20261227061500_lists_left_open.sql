-- A list left open on a screen overnight is no reader waiting for the next scan: the schedule needs to know since when
-- an account's apps have been reading its parcels without a break. `watched_since` starts again when they were away for
-- 20 minutes (an open page reads every 10) and when the account refreshes, and `waiting_package_ids` says which
-- parcels are on screen only in a list open since before `p_left_open_since`.
--
-- Apply this before deploying the server that passes `p_left_open_since`. The server before it keeps working: it passes
-- two arguments and reads the columns it names.

alter table public.account_activity add column watched_since timestamptz not null default now();

comment on column public.account_activity.watched_since is
  'Since when the account''s apps have read its parcels without a break of 20 minutes or a refresh by hand.';

-- As before, and keeps `watched_since`.
create or replace function public.record_account_opened()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  account constant uuid := auth.uid();
  opened_before timestamptz;
begin
  if account is null then
    return;
  end if;
  insert into public.account_activity (user_id) values (account) on conflict (user_id) do nothing;
  if not found then
    select last_opened_at into opened_before from public.account_activity where user_id = account for update;
    if opened_before >= now() - interval '5 minutes' then
      return;
    end if;
    update public.account_activity set last_opened_at = now(),
      watched_since = case
        when opened_before < now() - interval '20 minutes' or exists (
          select 1 from public.sync_jobs as job
          where job.user_id = account and job.reason = 'refresh' and job.requested_at >= opened_before
        ) then now()
        else watched_since
      end
    where user_id = account;
  end if;

  insert into metrics.active_accounts as active (period, starts, accounts)
  select period.name, date_trunc(period.name, now() at time zone 'UTC')::date, 1
  from (values ('day'), ('week'), ('month')) as period (name)
  where opened_before is null
    or opened_before < date_trunc(period.name, now() at time zone 'UTC') at time zone 'UTC'
  on conflict (period, starts) do update set accounts = active.accounts + 1;
end;
$$;

-- As before, with `left_open`. A new argument makes a new function, so the old one goes first.
drop function public.waiting_package_ids(timestamptz, timestamptz);
create function public.waiting_package_ids(
  p_opened_since timestamptz,
  p_on_screen_since timestamptz,
  p_left_open_since timestamptz default null
)
returns table (id uuid, on_screen boolean, alerted boolean, left_open boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select package.id, waiting.link_on_screen or waiting.list_on_screen, waiting.alerted,
    not waiting.link_on_screen and waiting.list_left_open
  from public.packages as package
  cross join lateral (
    select
      -- One of the parcel's links, or its account's apps.
      exists (
        select 1 from public.parcel_links as link
        where link.package_id = package.id and link.last_opened_at > p_on_screen_since
      ) as link_on_screen,
      package.user_id is not null
        and package.user_id in (
          select activity.user_id from public.account_activity as activity
          where activity.last_opened_at > p_on_screen_since
        ) as list_on_screen,
      package.user_id is not null
        and package.user_id in (
          select activity.user_id from public.account_activity as activity
          where activity.last_opened_at > p_on_screen_since and activity.watched_since < p_left_open_since
        ) as list_left_open,
      exists (
        select 1 from public.parcel_links as link
        where link.package_id = package.id and link.last_opened_at > p_opened_since
      ) or (
        package.user_id is not null
        and package.user_id in (
          select activity.user_id from public.account_activity as activity
          where activity.last_opened_at > p_opened_since
        )
      ) as opened,
      -- A link's alert: the owner's, or anyone's while the link is shared.
      exists (
        select 1 from public.parcel_links as link
        where link.package_id = package.id
          and (
            link.id in (select alert.link_id from public.parcel_link_alerts as alert where alert.owner)
            or (link.shared and link.id in (select alert.link_id from public.parcel_link_alerts as alert))
          )
      )
      -- The account's notifications, which a parcel can be muted for.
      or (
        not package.notifications_muted
        and (
          exists (
            select 1 from public.push_subscriptions as subscription
            where subscription.user_id = package.user_id and subscription.disabled_at is null
          )
          or exists (
            select 1 from public.native_push_devices as device
            where device.user_id = package.user_id and device.disabled_at is null
          )
        )
      )
      -- The email on delivery, which a parcel can be left out of.
      or (
        not package.email_muted
        and exists (
          select 1 from public.notification_preferences as preference
          where preference.user_id = package.user_id and preference.email_on_delivery
        )
      ) as alerted
  ) as waiting
  where package.archived_at is null
    and (
      package.current_stage not in ('delivered', 'returned')
      or package.last_status_text = 'TO_BE_DELIVERED'
      or (package.current_stage = 'returned' and package.carrier_data ->> 'return_held' = 'true')
    )
    and (waiting.opened or waiting.alerted);
$$;

revoke all on function public.waiting_package_ids(timestamptz, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.waiting_package_ids(timestamptz, timestamptz, timestamptz) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261227061500_lists_left_open') on conflict do nothing;
