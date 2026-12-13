-- "Dot on updated parcels" (#72) is off until switched on: every account starts without the dot, those that had it
-- included, and one that switches it on keeps it. The save function is copied from 20261121150000_show_peek_ai.sql,
-- with false in place of true for an account's first save that leaves the choice out; replaced in place, it keeps its
-- grants. metrics.display_choices counts the accounts that switched it back on, for the usage dashboard.
--
-- The server before this one reads a missing preferences row as the dot on, so it shows the dot to the accounts that
-- never saved preferences until the next server is live.

alter table public.notification_preferences alter column mark_new_updates set default false;
update public.notification_preferences set mark_new_updates = false where mark_new_updates;
comment on column public.notification_preferences.mark_new_updates is
  'Whether the list marks a parcel with scans new since the account last opened it. Off until switched on.';

create or replace function public.set_owned_notification_preferences(
  p_enabled_stages text[],
  p_quiet_hours_start time default null,
  p_quiet_hours_end time default null,
  p_timezone text default 'Europe/Zurich',
  p_email_on_delivery boolean default null,
  p_mark_new_updates boolean default null,
  p_clock text default null,
  p_distance text default null,
  p_show_peek_ai boolean default null
)
returns public.notification_preferences
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  actor_id uuid := auth.uid();
  saved public.notification_preferences;
begin
  if actor_id is null or exists (
    select 1 from auth.users where id = actor_id and is_anonymous
  ) then
    raise exception 'A permanent account is required' using errcode = '42501';
  end if;
  if p_enabled_stages is null
      or cardinality(p_enabled_stages) not between 1 and 10
      or not p_enabled_stages <@ array[
        'registered', 'accepted', 'in_transit', 'customs', 'exception',
        'out_for_delivery', 'failed_attempt', 'ready_for_pickup', 'delivered',
        'returned'
      ]::text[]
      or cardinality(p_enabled_stages) <> cardinality(array(
        select distinct stage from unnest(p_enabled_stages) as stage
      )) then
    raise exception 'Invalid notification stages' using errcode = '22023';
  end if;
  if (p_quiet_hours_start is null) <> (p_quiet_hours_end is null)
      or p_quiet_hours_start = p_quiet_hours_end then
    raise exception 'Invalid quiet hours' using errcode = '22023';
  end if;
  if p_timezone is null
      or char_length(p_timezone) not between 1 and 64
      or not exists (
        select 1 from pg_catalog.pg_timezone_names where name = p_timezone
      ) then
    raise exception 'Invalid timezone' using errcode = '22023';
  end if;
  if p_clock not in ('24', '12') or p_distance not in ('km', 'mi') then
    raise exception 'Invalid clock or distance unit' using errcode = '22023';
  end if;

  insert into public.notification_preferences as stored (
    user_id,
    enabled_stages,
    quiet_hours_start,
    quiet_hours_end,
    timezone,
    email_on_delivery,
    email_enabled_at,
    mark_new_updates,
    clock,
    distance,
    show_peek_ai,
    updated_at
  ) values (
    actor_id,
    p_enabled_stages,
    p_quiet_hours_start,
    p_quiet_hours_end,
    p_timezone,
    p_email_on_delivery,
    case when p_email_on_delivery then now() end,
    coalesce(p_mark_new_updates, false),
    p_clock,
    p_distance,
    coalesce(p_show_peek_ai, true),
    now()
  )
  on conflict (user_id) do update set
    enabled_stages = excluded.enabled_stages,
    quiet_hours_start = excluded.quiet_hours_start,
    quiet_hours_end = excluded.quiet_hours_end,
    timezone = excluded.timezone,
    email_on_delivery = coalesce(excluded.email_on_delivery, stored.email_on_delivery),
    -- Switching the email on starts it from now: nothing stored before is announced.
    email_enabled_at = case
      when excluded.email_on_delivery and stored.email_on_delivery is not true then now()
      else stored.email_enabled_at
    end,
    mark_new_updates = coalesce(p_mark_new_updates, stored.mark_new_updates),
    clock = coalesce(p_clock, stored.clock),
    distance = coalesce(p_distance, stored.distance),
    show_peek_ai = coalesce(p_show_peek_ai, stored.show_peek_ai),
    updated_at = excluded.updated_at
  returning * into saved;

  return saved;
end;
$$;
-- Accounts with a display choice away from where it starts, for the "Preferences chosen" panel.
create view metrics.display_choices as
select count(*) filter (where mark_new_updates)::integer as new_update_dot_on,
  count(*) filter (where not show_peek_ai)::integer as peek_ai_off
from public.notification_preferences;
comment on view metrics.display_choices is
  'Accounts with "Dot on updated parcels" switched on, and with Peek AI switched off.';
grant select on metrics.display_choices to metrics_reader;

insert into public.applied_migrations (name) values ('20261213150000_new_update_dot_off') on conflict do nothing;
