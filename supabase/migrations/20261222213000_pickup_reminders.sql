-- "Last day to collect is tomorrow": one reminder per parcel waiting at a pickup point whose carrier named its last day
-- to collect (carrier_data.collect_by), at 10:00 the day before in its reader's time zone. The server decides when
-- (src/server/pickupReminders.ts); these tables hold what was decided, so that no server sends one twice.
--
-- A reader is the parcel's account, or the browser or phone that follows one of the parcel's links. An account that
-- gets the parcel's pickup as a notification is reminded by one; else, when the emails about its parcels are on, by an
-- email (delivery_emails, stage last_day); else not at all. Both follow the choices made for the pickup's own
-- notification and email. A reminder is sent only while the parcel still waits with that last day.
--
-- Apply this before deploying the server that calls pickup_reminder_readers. The server before it calls none of the new
-- functions, and calls record_email_follow without an argument, which counts as before. 20261222213100 then validates
-- the two checks added here without reading their tables.

create index packages_collect_by_idx on public.packages ((carrier_data ->> 'collect_by'))
  where current_stage = 'ready_for_pickup' and carrier_data ? 'collect_by';

create table public.pickup_reminders (
  id uuid primary key default gen_random_uuid(),
  package_id uuid references public.packages (id) on delete set null,
  user_id uuid references auth.users (id) on delete cascade,
  alert_id uuid,
  last_day date not null,
  channel text not null constraint pickup_reminders_channel_check check (channel in ('push', 'email')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  sent_at timestamptz,
  constraint pickup_reminders_reader_check check (alert_id is null or channel = 'push')
);
create unique index pickup_reminders_reader_key on public.pickup_reminders
  (package_id, coalesce(alert_id, '00000000-0000-0000-0000-000000000000'::uuid));
create index pickup_reminders_user_idx on public.pickup_reminders (user_id, last_day) where user_id is not null;
create index pickup_reminders_email_idx on public.pickup_reminders (expires_at) where channel = 'email';
alter table public.pickup_reminders enable row level security;
revoke all on public.pickup_reminders from public, anon, authenticated;
grant select, insert, update, delete on public.pickup_reminders to service_role;
comment on table public.pickup_reminders is
  'One row per parcel and reader reminded of the last day to collect it: never reminded again, whatever its last day becomes. Service role only.';
comment on column public.pickup_reminders.alert_id is
  'The parcel link alert reminded, kept after the alert ends; null for the parcel''s account.';
comment on column public.pickup_reminders.expires_at is 'When the last day begins: a reminder not sent by then is not sent, nor kept for a phone that is off.';
comment on column public.pickup_reminders.sent_at is
  'When its first notification went out. An email''s is on its delivery_emails row.';

create table public.pickup_reminder_push_deliveries (
  id uuid primary key default gen_random_uuid(),
  reminder_id uuid not null references public.pickup_reminders (id) on delete cascade,
  subscription_id uuid references public.push_subscriptions (id) on delete cascade,
  device_id uuid references public.native_push_devices (id) on delete cascade,
  alert_id uuid references public.parcel_link_alerts (id) on delete cascade,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  next_attempt_at timestamptz not null default now(),
  locked_until timestamptz,
  lease_token uuid,
  attempts integer not null default 0,
  check (num_nonnulls(subscription_id, device_id, alert_id) = 1),
  unique (reminder_id, subscription_id),
  unique (reminder_id, device_id),
  unique (reminder_id, alert_id)
);
create index pickup_reminder_push_pending_idx on public.pickup_reminder_push_deliveries (next_attempt_at) where sent_at is null;
create index pickup_reminder_push_subscription_idx on public.pickup_reminder_push_deliveries (subscription_id) where subscription_id is not null;
create index pickup_reminder_push_device_idx on public.pickup_reminder_push_deliveries (device_id) where device_id is not null;
create index pickup_reminder_push_alert_idx on public.pickup_reminder_push_deliveries (alert_id) where alert_id is not null;
alter table public.pickup_reminder_push_deliveries enable row level security;
revoke all on public.pickup_reminder_push_deliveries from public, anon, authenticated;
grant select, insert, update, delete on public.pickup_reminder_push_deliveries to service_role;
comment on table public.pickup_reminder_push_deliveries is
  'A pickup reminder''s notifications: one per browser or phone of the account, or the one of a parcel link alert.';

-- The day a parcel waits until, while it still waits: null for one collected, sent back, archived, marked as delivered,
-- or whose carrier names no last day.
create function private.awaited_until(p_package public.packages)
returns date
language sql
stable
set search_path = ''
as $$
  select case
    when p_package.current_stage = 'ready_for_pickup' and p_package.archived_at is null and p_package.marked_delivered_at is null
      and pg_input_is_valid(p_package.carrier_data ->> 'collect_by', 'date')
    then (p_package.carrier_data ->> 'collect_by')::date
  end;
$$;
revoke all on function private.awaited_until(public.packages) from public, anon, authenticated;

-- How a parcel's account is reminded: `push` when it gets the parcel's pickup as a notification, else `email` when the
-- emails about the parcel are on and this server sends email, else null.
create function private.pickup_reminder_channel(p_package public.packages, p_email boolean)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when not p_package.notifications_muted
      and (preference.user_id is null or 'ready_for_pickup' = any(preference.enabled_stages))
      and (exists (select 1 from public.push_subscriptions s where s.user_id = p_package.user_id and s.disabled_at is null)
        or exists (select 1 from public.native_push_devices d where d.user_id = p_package.user_id and d.disabled_at is null))
    then 'push'
    when p_email and preference.email_on_delivery and not p_package.email_muted then 'email'
  end
  from (select 1) as one
  left join public.notification_preferences as preference on preference.user_id = p_package.user_id;
$$;
revoke all on function private.pickup_reminder_channel(public.packages, boolean) from public, anon, authenticated;

-- Whether a parcel link's alert reminds: its preset covers the pickup, its link is still open to it, it is not on a
-- gift, whose last day the page keeps to itself, and its browser or phone is not one an account gets the same parcel's
-- notifications on (pending_parcel_link_alerts).
create function private.link_alert_reminds(p_alert public.parcel_link_alerts, p_link public.parcel_links, p_package public.packages)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_alert.preset in ('all', 'important')
    and (p_alert.owner or (p_link.shared and not p_link.gift))
    and not exists (
      select 1 from public.packages as own_package
      where own_package.tracking_number = p_package.tracking_number and own_package.user_id is not null
        and (own_package.carrier = p_package.carrier or p_package.carrier = 'unknown')
        and (p_package.dpd_postcode is null
          or lower(replace(own_package.dpd_postcode, ' ', '')) = lower(replace(p_package.dpd_postcode, ' ', '')))
        and (p_package.phone_digits is null or own_package.phone_digits = p_package.phone_digits)
        and own_package.user_id in (
          select own.user_id from public.push_subscriptions own
          where own.endpoint = p_alert.endpoint and own.disabled_at is null
          union all
          select own.user_id from public.native_push_devices own
          where own.disabled_at is null
            and ((own.transport = 'apns' and own.token = p_alert.apns_token)
              or (own.transport = 'fcm' and own.token = p_alert.fcm_token)
              or (own.transport in ('unifiedpush', 'inbox') and own.token = p_alert.app_token))
        )
    );
$$;
revoke all on function private.link_alert_reminds(public.parcel_link_alerts, public.parcel_links, public.packages)
  from public, anon, authenticated;

-- The readers to remind around now, not reminded yet, whose parcel waits until today or one of the next two days (UTC):
-- the day before is today somewhere. Each with the time zone it chose, when it began to follow the parcel, when the
-- parcel reached its pickup point, and when the parcel's carrier was last asked and last answered that it waits there,
-- itself and not through a provider. An account whose reminded parcel was merged into another or deleted is not
-- reminded of the same day again.
create function public.pickup_reminder_readers(p_email boolean)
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
    (select max(attempt.started_at) from public.tracking_sync_attempts as attempt
      where attempt.package_id = reader.id and attempt.started_at > now() - interval '1 day'),
    case when not package.carrier_data ? 'tracking_provider' then (
      select max(attempt.completed_at) from public.tracking_sync_attempts as attempt
      where attempt.package_id = reader.id and attempt.started_at > now() - interval '1 day'
        and attempt.outcome in ('updated', 'unchanged') and attempt.selected_stage = 'ready_for_pickup'
        and not attempt.anomaly_codes && array['fallback_without_progress', 'progress_disappeared']
    ) end
  from reader
  join public.packages as package on package.id = reader.id
  order by reader.last_day, reader.id, reader.alert_id nulls first;
$$;
revoke all on function public.pickup_reminder_readers(boolean) from public, anon, authenticated;
grant execute on function public.pickup_reminder_readers(boolean) to service_role;

-- Reminds one reader of a parcel's last day, unless it was reminded, the parcel stopped waiting until that day or the
-- reader takes no reminder any more: queues its notifications, or its email. Answers the channel, or null.
create function public.queue_pickup_reminder(
  p_package_id uuid, p_alert_id uuid, p_last_day date, p_expires_at timestamptz, p_email boolean
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  package public.packages;
  link public.parcel_links;
  alert public.parcel_link_alerts;
  channel text;
  reminder uuid;
begin
  if p_package_id is null or p_last_day is null or p_expires_at is null or p_expires_at > now() + interval '1 day' then
    raise exception 'Invalid pickup reminder' using errcode = '22023';
  end if;
  select * into package from public.packages where id = p_package_id for update;
  if not found or p_expires_at <= now() or private.awaited_until(package) is distinct from p_last_day then
    return null;
  end if;
  if p_alert_id is null then
    if package.user_id is null or package.one_off then return null; end if;
    channel := private.pickup_reminder_channel(package, p_email);
  else
    select * into alert from public.parcel_link_alerts where id = p_alert_id;
    if not found then return null; end if;
    select * into link from public.parcel_links where id = alert.link_id and package_id = package.id;
    if not found then return null; end if;
    channel := case when private.link_alert_reminds(alert, link, package) then 'push' end;
  end if;
  if channel is null then return null; end if;

  insert into public.pickup_reminders (package_id, user_id, alert_id, last_day, channel, expires_at)
  values (package.id, case when p_alert_id is null then package.user_id end, p_alert_id, p_last_day, channel, p_expires_at)
  on conflict do nothing
  returning id into reminder;
  if reminder is null then return null; end if;

  if p_alert_id is not null then
    insert into public.pickup_reminder_push_deliveries (reminder_id, alert_id) values (reminder, p_alert_id);
  elsif channel = 'push' then
    insert into public.pickup_reminder_push_deliveries (reminder_id, subscription_id)
      select reminder, s.id from public.push_subscriptions s where s.user_id = package.user_id and s.disabled_at is null;
    insert into public.pickup_reminder_push_deliveries (reminder_id, device_id)
      select reminder, d.id from public.native_push_devices d where d.user_id = package.user_id and d.disabled_at is null;
  end if;
  return channel;
end;
$$;
revoke all on function public.queue_pickup_reminder(uuid, uuid, date, timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.queue_pickup_reminder(uuid, uuid, date, timestamptz, boolean) to service_role;

-- The reminders' notifications due now, leased for five minutes, each to a browser or a phone of a transport this server
-- sends: after an account's quiet hours, while the parcel still waits until that day and the reader still takes the
-- pickup's notifications. One whose reminder expired, or that failed eight times (three for a link's alert, as anyone
-- with the link can add one), is dropped. A link's alert carries no name, and no place unless it is the owner's own.
create function public.claim_pickup_reminder_push(
  p_web boolean, p_native boolean, p_limit integer default 20, p_fcm boolean default false,
  p_unifiedpush boolean default false, p_inbox boolean default false
)
returns setof jsonb
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  delivery record;
  lease uuid;
begin
  delete from public.pickup_reminder_push_deliveries d using public.pickup_reminders r
    where r.id = d.reminder_id and d.sent_at is null
      and (r.expires_at <= now() or d.attempts >= case when d.alert_id is null then 8 else 3 end)
      and (d.locked_until is null or d.locked_until < now());
  for delivery in
    select d.id, d.subscription_id, d.device_id, d.alert_id, a.link_id, r.package_id, r.expires_at, p.carrier,
      case when a.id is null then p.label end as label,
      case when a.id is null or a.owner then p.carrier_data ->> 'pickup_point' end as pickup_point,
      case when a.id is null or a.owner then (
        select event.location from public.tracking_events event
        where event.package_id = p.id and event.stage = 'ready_for_pickup'
        order by event.occurred_at desc limit 1
      ) end as location,
      coalesce(s.locale, n.locale, a.locale, 'en') as locale,
      coalesce(s.endpoint, n.endpoint, a.endpoint, a.app_endpoint) as endpoint,
      coalesce(s.p256dh, n.p256dh, a.p256dh, a.app_p256dh) as p256dh,
      coalesce(s.auth, n.auth, a.auth, a.app_auth) as auth,
      coalesce(n.token, a.apns_token, a.fcm_token, a.app_token) as token,
      coalesce(n.environment, a.apns_environment, 'production') as environment,
      coalesce(n.transport, case when a.apns_token is not null then 'apns' when a.fcm_token is not null then 'fcm' else a.app_transport end) as transport
    from public.pickup_reminder_push_deliveries d
    join public.pickup_reminders r on r.id = d.reminder_id
    join public.packages p on p.id = r.package_id
    left join public.push_subscriptions s on s.id = d.subscription_id and s.user_id = r.user_id and s.disabled_at is null
    left join public.native_push_devices n on n.id = d.device_id and n.user_id = r.user_id and n.disabled_at is null
    left join public.parcel_link_alerts a on a.id = d.alert_id
    left join public.parcel_links l on l.id = a.link_id
    left join public.notification_preferences pref on pref.user_id = r.user_id
    where d.sent_at is null and d.next_attempt_at <= now()
      and (d.locked_until is null or d.locked_until < now())
      and private.awaited_until(p) = r.last_day
      and case when d.alert_id is null then p.user_id = r.user_id and private.pickup_reminder_channel(p, false) = 'push'
        else l.package_id = p.id and private.link_alert_reminds(a, l, p) end
      and case coalesce(n.transport, case when a.apns_token is not null then 'apns' when a.fcm_token is not null then 'fcm' else a.app_transport end)
        when 'apns' then p_native
        when 'fcm' then coalesce(p_fcm, false)
        when 'unifiedpush' then coalesce(p_unifiedpush, false)
        when 'inbox' then coalesce(p_inbox, false)
        else p_web and coalesce(s.endpoint, a.endpoint) is not null end
      and (pref.quiet_hours_start is null or pref.quiet_hours_end is null or case
        when pref.quiet_hours_start < pref.quiet_hours_end then
          (now() at time zone pref.timezone)::time < pref.quiet_hours_start
          or (now() at time zone pref.timezone)::time >= pref.quiet_hours_end
        else (now() at time zone pref.timezone)::time < pref.quiet_hours_start
          and (now() at time zone pref.timezone)::time >= pref.quiet_hours_end end)
    order by d.created_at, d.id
    limit greatest(1, least(p_limit, 50))
    for update of d skip locked
  loop
    lease := gen_random_uuid();
    update public.pickup_reminder_push_deliveries
      set lease_token = lease, locked_until = now() + interval '5 minutes', attempts = attempts + 1
      where id = delivery.id;
    return next to_jsonb(delivery) || jsonb_build_object('lease_token', lease);
  end loop;
end;
$$;
revoke all on function public.claim_pickup_reminder_push(boolean, boolean, integer, boolean, boolean, boolean)
  from public, anon, authenticated;
grant execute on function public.claim_pickup_reminder_push(boolean, boolean, integer, boolean, boolean, boolean)
  to service_role;

create function public.finish_pickup_reminder_push(p_id uuid, p_lease uuid, p_success boolean)
returns void
language sql
security definer
set search_path = pg_catalog
as $$
  with finished as (
    update public.pickup_reminder_push_deliveries set
      sent_at = case when p_success then now() else null end,
      next_attempt_at = now() + make_interval(secs => least(3600, 30 * power(2, least(attempts, 7)))::integer),
      locked_until = null, lease_token = null
      where id = p_id and lease_token = p_lease and sent_at is null
      returning reminder_id
  )
  update public.pickup_reminders as reminder set sent_at = now()
    from finished where p_success and reminder.id = finished.reminder_id and reminder.sent_at is null;
$$;
revoke all on function public.finish_pickup_reminder_push(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.finish_pickup_reminder_push(uuid, uuid, boolean) to service_role;

-- The reminder by email: a third email about a parcel, told of no scan.
alter table public.delivery_emails
  drop constraint delivery_emails_stage_check,
  add constraint delivery_emails_stage_check check (stage in ('delivered', 'ready_for_pickup', 'last_day'));

-- Claims the next reminder to email, as claim_delivery_emails does a scan's email and with the same allowances: in the
-- same turn, sent or recorded as skipped, and tried again after a failure, up to three times. Only within two hours of
-- the carrier's answer that queued it, and until it expires: later the parcel may have been collected.
create function public.claim_last_day_email(p_per_account integer, p_per_day integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  due record;
  account_used bigint;
  service_used bigint;
  skipped text;
  written uuid;
begin
  if p_per_account is null or p_per_account < 0 or p_per_day is null or p_per_day < 0 then
    raise exception 'Invalid delivery email allowance' using errcode = '22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('delivery-emails', 0));

  select reminder.package_id, reminder.user_id, preference.timezone, preference.clock, preference.distance, previous.id as previous_id
  into due
  from public.pickup_reminders as reminder
  join public.packages as package on package.id = reminder.package_id and package.user_id = reminder.user_id
  join public.notification_preferences as preference on preference.user_id = reminder.user_id
  left join public.delivery_emails as previous on previous.package_id = reminder.package_id and previous.stage = 'last_day'
  where reminder.channel = 'email' and reminder.expires_at > now() and reminder.created_at > now() - interval '2 hours'
    and preference.email_on_delivery and not package.email_muted
    and private.awaited_until(package) = reminder.last_day
    and (previous.id is null or (
      previous.status = 'failed' and previous.attempts < 3
      and previous.claimed_at <= now() - case when previous.attempts < 2 then interval '15 minutes' else interval '1 hour' end
    ))
  order by reminder.created_at, reminder.id
  limit 1;
  if not found then
    return jsonb_build_object('send', '[]'::jsonb, 'account_cap', 0, 'service_cap', 0);
  end if;

  select count(*) filter (where email.user_id = due.user_id), count(*) into account_used, service_used
  from public.delivery_emails as email
  where email.status in ('claimed', 'sent') and coalesce(email.sent_at, email.claimed_at) > now() - interval '24 hours';
  skipped := case when account_used >= p_per_account then 'account_cap' when service_used >= p_per_day then 'service_cap' end;

  if due.previous_id is null then
    insert into public.delivery_emails (user_id, package_id, stage, status, reason, attempts)
    values (due.user_id, due.package_id, 'last_day', case when skipped is null then 'claimed' else 'skipped' end, skipped,
      case when skipped is null then 1 else 0 end)
    returning id into written;
  else
    update public.delivery_emails
    set status = case when skipped is null then 'claimed' else 'skipped' end, reason = skipped,
      attempts = attempts + case when skipped is null then 1 else 0 end, claimed_at = now()
    where id = due.previous_id
    returning id into written;
  end if;
  return jsonb_build_object(
    'send', case when skipped is null then jsonb_build_array(jsonb_build_object(
      'id', written, 'package_id', due.package_id, 'user_id', due.user_id, 'event_id', null, 'stage', 'last_day',
      'timezone', due.timezone, 'clock', due.clock, 'distance', due.distance, 'delivered_time', 'none'
    )) else '[]'::jsonb end,
    'account_cap', case when skipped = 'account_cap' then 1 else 0 end,
    'service_cap', case when skipped = 'service_cap' then 1 else 0 end
  );
end;
$$;
revoke all on function public.claim_last_day_email(integer, integer) from public, anon, authenticated;
grant execute on function public.claim_last_day_email(integer, integer) to service_role;

comment on table public.delivery_emails is
  'One row per parcel and stage claimed for an email: sent, failed, or passed over with a reason. A parcel with a row for a stage is never emailed that stage again. Service role only.';
comment on column public.delivery_emails.event_id is 'The scan the email tells; null for the reminder of the last day to collect.';

-- The check a reminder asks for: whether the parcel still waits. New rows are checked at once; 20261222213100 validates
-- the rows before, whose values are all still allowed.
alter table public.sync_jobs
  drop constraint sync_jobs_reason_check,
  add constraint sync_jobs_reason_check check (
    reason is null or (kind = 'package' and reason in ('added', 'refresh', 'opened', 'changed', 'release', 'reminder'))
  ) not valid;
alter table public.tracking_sync_attempts
  drop constraint tracking_sync_attempts_trigger_check,
  add constraint tracking_sync_attempts_trigger_check check (
    trigger in ('package', 'scheduled', 'release', 'added', 'refresh', 'opened', 'changed', 'reminder')
  ) not valid;

-- A link followed from the reminder's email counts among the day's follows and on its own.
alter table metrics.email_follows
  add column last_day_follows integer not null default 0,
  add constraint email_follows_last_day_check check (last_day_follows between 0 and follows);
comment on column metrics.email_follows.last_day_follows is
  'Of these follows, those of the reminder of a parcel''s last day to collect.';
drop function public.record_email_follow();
create function public.record_email_follow(p_last_day boolean default false)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into metrics.email_follows as counted (day, follows, last_day_follows)
  values ((now() at time zone 'UTC')::date, 1, case when p_last_day then 1 else 0 end)
  on conflict (day) do update set follows = counted.follows + 1,
    last_day_follows = counted.last_day_follows + excluded.last_day_follows;
$$;
revoke all on function public.record_email_follow(boolean) from public, anon, authenticated;
grant execute on function public.record_email_follow(boolean) to service_role;

-- For the usage dashboard: the parcels whose carrier named a last day to collect, by that day, by how someone was
-- reminded of it (`notification`, `email`, `email_unsent` for an email due and not sent, `none`) and by how the wait
-- ended: collected before the reminder was due, 10:00 the day before (`before`), from then to that day (`in_time`),
-- after it (`late`), sent back (`returned`), or still there (`waiting`). Times are on the account's clock, or Zurich's.
create view metrics.last_days_to_collect as
with parcel as (
  select package.id, package.current_stage, package.marked_delivered_at,
    (package.carrier_data ->> 'collect_by')::date as last_day,
    coalesce(preference.timezone, 'Europe/Zurich') as timezone
  from public.packages as package
  left join public.notification_preferences as preference on preference.user_id = package.user_id
  where package.carrier_data ? 'collect_by' and pg_input_is_valid(package.carrier_data ->> 'collect_by', 'date')
), ended as (
  select parcel.*, case when parcel.current_stage = 'delivered' or parcel.marked_delivered_at is not null then coalesce(
    (select min(event.occurred_at) from public.tracking_events event where event.package_id = parcel.id and event.stage = 'delivered'),
    parcel.marked_delivered_at
  ) at time zone parcel.timezone end as collected_at
  from parcel
), told as (
  select ended.last_day,
    case
      when exists (select 1 from public.pickup_reminders r where r.package_id = ended.id and r.sent_at is not null) then 'notification'
      when exists (select 1 from public.delivery_emails e where e.package_id = ended.id and e.stage = 'last_day' and e.status = 'sent') then 'email'
      when exists (select 1 from public.pickup_reminders r where r.package_id = ended.id and r.channel = 'email') then 'email_unsent'
      else 'none'
    end as reminder,
    case
      when ended.collected_at < ended.last_day - 1 + time '10:00' then 'before'
      when ended.collected_at < ended.last_day + 1 then 'in_time'
      when ended.collected_at is not null then 'late'
      when ended.current_stage = 'returned' then 'returned'
      else 'waiting'
    end as outcome
  from ended
)
select last_day, reminder, outcome, count(*)::integer as parcels
from told group by last_day, reminder, outcome;
comment on view metrics.last_days_to_collect is
  'Parcels whose carrier named a last day to collect, by that day, the reminder sent and how the wait ended. Counts only.';
revoke all on metrics.last_days_to_collect from public, anon, authenticated;
grant select on metrics.last_days_to_collect to metrics_reader;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261222213000_pickup_reminders') on conflict do nothing;
