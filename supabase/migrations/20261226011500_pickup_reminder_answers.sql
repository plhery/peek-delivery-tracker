-- "Last day to collect is tomorrow" goes out on an answer that the parcel still waits. An "unchanged" answer of a universal
-- provider, which leaves the carrier's saved data as it was, passed for the carrier's own: the function looked at the
-- saved data, not at who answered the check. A provider's copy can be hours behind, and the parcel collected meanwhile.
--
-- An answer now counts by who gave it (tracking_sync_attempts.source_carrier, `unknown` for a provider's). The carrier's,
-- or that of the partner that delivers for it, counts at once. A provider's counts only when the carrier has given no
-- answer for three hours, having said before that the parcel waits: a carrier that stopped answering silences no reminder.
--
-- The function's arguments and columns stay, so it may be applied before or after the server.

create or replace function public.pickup_reminder_readers(p_email boolean)
returns table (
  package_id uuid, user_id uuid, alert_id uuid, last_day date, timezone text, joined_at timestamptz,
  ready_at timestamptz, asked_at timestamptz, answered_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  with waiting as materialized (
    select package.id, private.awaited_until(package) as last_day
    from public.packages as package
    where package.current_stage = 'ready_for_pickup' and package.carrier_data ? 'collect_by'
      and package.carrier_data ->> 'collect_by' >= to_char(now() at time zone 'UTC', 'YYYY-MM-DD')
      and package.carrier_data ->> 'collect_by' <= to_char((now() at time zone 'UTC') + interval '2 days', 'YYYY-MM-DD')
  ), reader as (
    select waiting.id, package.user_id, null::uuid as alert_id, waiting.last_day,
      case when preference.timezone_chosen then preference.timezone end as timezone,
      coalesce(package.owned_since, package.created_at) as joined_at
    from waiting
    join public.packages as package on package.id = waiting.id
    left join public.notification_preferences as preference on preference.user_id = package.user_id
    where waiting.last_day is not null and package.user_id is not null and not package.one_off
      and private.pickup_reminder_channel(package, p_email) is not null
      and not exists (
        select 1 from public.pickup_reminders as told
        where told.user_id = package.user_id and told.alert_id is null
          and (told.package_id = package.id or (told.package_id is null and told.last_day = waiting.last_day))
      )
    union all
    select waiting.id, null, alert.id, waiting.last_day, alert.timezone, alert.created_at
    from waiting
    join public.packages as package on package.id = waiting.id
    join public.parcel_links as link on link.package_id = package.id
    join public.parcel_link_alerts as alert on alert.link_id = link.id
    where waiting.last_day is not null and private.link_alert_reminds(alert, link, package)
      and not exists (
        select 1 from public.pickup_reminders as told where told.package_id = package.id and told.alert_id = alert.id
      )
  )
  select reader.id, reader.user_id, reader.alert_id, reader.last_day, reader.timezone, reader.joined_at,
    (select min(event.occurred_at) from public.tracking_events as event
      where event.package_id = reader.id and event.stage = 'ready_for_pickup'),
    asked.last_at,
    greatest(asked.carrier_waits_at, case
      when asked.provider_waits_at > coalesce(asked.carrier_answered_at, '-infinity') + interval '3 hours'
        and exists (
          select 1 from public.tracking_sync_attempts as attempt
          where attempt.package_id = reader.id and attempt.source_carrier <> 'unknown'
            and attempt.outcome in ('updated', 'unchanged') and attempt.selected_stage = 'ready_for_pickup'
        )
      then asked.provider_waits_at
    end)
  from reader
  cross join lateral (
    select max(attempt.started_at) as last_at,
      max(attempt.completed_at) filter (where attempt.source_carrier <> 'unknown' and answer.given) as carrier_answered_at,
      max(attempt.completed_at) filter (where attempt.source_carrier <> 'unknown' and answer.waits) as carrier_waits_at,
      max(attempt.completed_at) filter (where attempt.source_carrier = 'unknown' and answer.waits) as provider_waits_at
    from public.tracking_sync_attempts as attempt
    cross join lateral (
      select attempt.outcome in ('updated', 'unchanged') as given,
        attempt.outcome in ('updated', 'unchanged') and attempt.selected_stage = 'ready_for_pickup'
          and not attempt.anomaly_codes && array['fallback_without_progress', 'progress_disappeared'] as waits
    ) as answer
    where attempt.package_id = reader.id and attempt.started_at > now() - interval '1 day'
  ) as asked
  order by reader.last_day, reader.id, reader.alert_id nulls first;
$$;

insert into public.applied_migrations (name) values ('20261226011500_pickup_reminder_answers') on conflict do nothing;
