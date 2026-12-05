-- Every Peek AI estimate the server serves (peekAi.ts), so how often each kind turns out right can be counted: one row
-- for each parcel, day and estimate, kept the first time it is served that day. It holds what Peek AI said (says, why,
-- the day or hour it named and when the call stops holding, `ends_at`), how sure it was, the carrier's own date then
-- (`carrier_expected`, as the parcel stored it), what the call stood on (`basis`), and, added hourly by
-- `settle_peek_ai_estimates`, the parcel's arrival and Peek's latest check. A deleted parcel's rows stay, with no
-- parcel, so past weeks keep their counts. Learned from production parcels: only the server and the metrics view read it.
--
-- A reader may also say an estimate was wrong (`estimate`, a reason of a `wrong` answer).
--
-- Apply this before deploying the server that uses it. The server before it keeps working: it does not use the table,
-- and never sends the new reason.

create table public.peek_ai_estimates (
  id bigint generated always as identity primary key,
  package_id uuid references public.packages (id) on delete set null,
  -- The parcel's day when it was first served, on the parcel's clock, and that clock's offset then, in minutes.
  shown_on date not null,
  utc_offset smallint not null check (utc_offset between -900 and 900),
  first_shown_at timestamptz not null default now(),
  says text not null,
  why text not null,
  day date,
  hour text check (hour ~ '^[0-2][0-9]:[0-5][0-9]$'),
  carrier_day date,
  ends_at timestamptz not null,
  sure numeric(3, 2) not null check (sure between 0 and 1),
  carrier text not null,
  carrier_expected text,
  carrier_expected_from text,
  model_version text not null,
  basis jsonb not null default '{}',
  arrived_at timestamptz,
  arrived_stage text check (arrived_stage in ('delivered', 'ready_for_pickup', 'failed_attempt')),
  checked_at timestamptz
);
create unique index peek_ai_estimates_once on public.peek_ai_estimates (package_id, shown_on, says, why, ends_at);
create index peek_ai_estimates_waiting on public.peek_ai_estimates (shown_on) where arrived_at is null and package_id is not null;
create index peek_ai_estimates_week on public.peek_ai_estimates (shown_on, says, why);

comment on table public.peek_ai_estimates is
  'Each Peek AI estimate served, once for each parcel, day and estimate, with the parcel''s arrival added later: metrics.peek_ai_estimate_weeks scores them.';

alter table public.peek_ai_estimates enable row level security;
revoke all on table public.peek_ai_estimates from public, anon, authenticated;
revoke all on sequence public.peek_ai_estimates_id_seq from public, anon, authenticated;
grant all on table public.peek_ai_estimates to service_role;

-- Stores the estimates the server served, keeping the first of each for the parcel's day; a parcel deleted since is
-- skipped. Returns how many were new.
create function public.note_peek_ai_estimates(p_estimates jsonb)
returns integer language sql volatile set search_path = '' as $$
  with given as (
    select *
    from pg_catalog.jsonb_to_recordset(p_estimates) as given(package_id uuid, shown_on date, utc_offset smallint,
      first_shown_at timestamptz, says text, why text, day date, hour text, carrier_day date, ends_at timestamptz,
      sure numeric, carrier text, carrier_expected text, carrier_expected_from text, model_version text, basis jsonb)
  ), noted as (
    insert into public.peek_ai_estimates (package_id, shown_on, utc_offset, first_shown_at, says, why, day, hour,
      carrier_day, ends_at, sure, carrier, carrier_expected, carrier_expected_from, model_version, basis)
    select given.package_id, given.shown_on, given.utc_offset, coalesce(given.first_shown_at, pg_catalog.now()), given.says,
      given.why, given.day, given.hour, given.carrier_day, given.ends_at, pg_catalog.round(given.sure, 2), given.carrier,
      left(given.carrier_expected, 80), left(given.carrier_expected_from, 80), given.model_version,
      coalesce(given.basis, '{}')
    from given
    where exists (select 1 from public.packages as parcel where parcel.id = given.package_id)
    on conflict (package_id, shown_on, says, why, ends_at) do nothing
    returning 1
  )
  select count(*)::integer from noted;
$$;
revoke all on function public.note_peek_ai_estimates(jsonb) from public, anon, authenticated;
grant execute on function public.note_peek_ai_estimates(jsonb) to service_role;

-- Adds to the estimates of the last `p_days` days still waiting for it the parcel's arrival: its first scan delivered,
-- at a pickup point or of a delivery attempt, unless a scan of the parcel on its way followed that one before the
-- estimate was first served (a delivery tried, then back at the depot, as `peek_ai_call_record` reads it). Until then,
-- and until the latest check comes an hour after the estimate's end, it keeps the parcel's latest check. Returns how
-- many changed.
create function public.settle_peek_ai_estimates(p_days integer default 60)
returns integer language sql volatile set search_path = '' as $$
  with found as (
    select estimate.id, parcel.last_synced_at, arrival.occurred_at, arrival.stage
    from public.peek_ai_estimates as estimate
    join public.packages as parcel on parcel.id = estimate.package_id
    left join lateral (
      select event.occurred_at, event.stage
      from public.tracking_events as event
      where event.package_id = estimate.package_id
        and event.stage in ('delivered', 'ready_for_pickup', 'failed_attempt')
        and not exists (
          select 1 from public.tracking_events as later
          where later.package_id = event.package_id
            and later.stage in ('accepted', 'in_transit', 'customs', 'out_for_delivery', 'exception')
            and later.occurred_at > event.occurred_at
            and later.occurred_at <= estimate.first_shown_at
        )
      order by event.occurred_at
      limit 1
    ) as arrival on true
    where estimate.arrived_at is null and estimate.package_id is not null
      and estimate.shown_on >= current_date - p_days
  ), settled as (
    update public.peek_ai_estimates as estimate
    set arrived_at = found.occurred_at, arrived_stage = found.stage, checked_at = found.last_synced_at
    from found
    where estimate.id = found.id
      and (found.occurred_at is not null
        or (found.last_synced_at is distinct from estimate.checked_at
          and (estimate.checked_at is null or estimate.checked_at < estimate.ends_at + interval '1 hour')))
    returning 1
  )
  select count(*)::integer from settled;
$$;
revoke all on function public.settle_peek_ai_estimates(integer) from public, anon, authenticated;
grant execute on function public.settle_peek_ai_estimates(integer) to service_role;

-- How often each kind of Peek AI estimate was right, by the week (from Monday) of the parcel's day it was served.
--
-- What "right" means, here and nowhere else:
-- - An estimate counts once for each parcel and day it was served with it.
-- - The parcel arrived: its first scan delivered, at a pickup point or of a delivery attempt (`arrived_at`, see
--   `settle_peek_ai_estimates`).
-- - An estimate is known once the parcel arrived, or once Peek checked it at least an hour after the estimate's end
--   (`ends_at`) with no arrival yet.
-- - Each call ends at a moment (`ends_at`, on the parcel's clock): "not today" at the end of that day; "by <hour>" at
--   that hour; "today or tomorrow", "by <day>", "this week" and "by the end of next week" at the end of the day they
--   name; "maybe sooner" at the start of the carrier's day.
-- - "Not today" is right when the parcel had not arrived by its end; every other call is right when it had.
-- - The share right is right / known. Recent weeks fill in as their parcels arrive.
create view metrics.peek_ai_estimate_weeks as
with scored as (
  select date_trunc('week', estimate.shown_on::timestamp)::date as week, estimate.says, estimate.why,
    estimate.arrived_at is not null or estimate.checked_at >= estimate.ends_at + interval '1 hour' as known,
    coalesce(estimate.arrived_at < estimate.ends_at, false) as came_by_end
  from public.peek_ai_estimates as estimate
)
select week,
  case says || '/' || why
    when 'not_today/no_out_for_delivery' then 'Not today (carrier said today)'
    when 'not_today/late_out' then 'Not today (still out late)'
    when 'by_time/out_for_delivery' then 'By the usual hour (out for delivery)'
    when 'today_or_tomorrow/missed_date' then 'Today or tomorrow (carrier''s day passed)'
    when 'by_day/missed_date' then 'By a day (carrier''s day passed)'
    when 'sooner/ahead' then 'Maybe sooner than the carrier''s day'
    when 'today_or_tomorrow/no_date' then 'Today or tomorrow (no carrier date)'
    when 'by_day/no_date' then 'By a day (no carrier date)'
    when 'this_week/no_date' then 'This week (no carrier date)'
    when 'by_end_of_next_week/no_date' then 'By the end of next week (no carrier date)'
    else says || ' (' || why || ')' end as kind,
  says, why,
  count(*) as shown,
  count(*) filter (where known) as known,
  count(*) filter (where known and came_by_end = (says <> 'not_today')) as right
from scored
group by week, says, why;

comment on view metrics.peek_ai_estimate_weeks is
  'Peek AI estimates by week served and kind: shown (one for each parcel and day), known and right. Right: "not today" when the parcel had not arrived by the end of that day, any other call when it had arrived by its end; known once it arrived or was checked an hour after that end. The definition is in 20261206000000_peek_ai_estimates.sql.';

grant select on metrics.peek_ai_estimate_weeks to metrics_reader;

-- A reader may say the estimate was wrong.
alter table public.parcel_feedback
  drop constraint parcel_feedback_reasons_check,
  add constraint parcel_feedback_reasons_check check (
    cardinality(reasons) <= 7
    and reasons <@ array['arrived', 'status', 'steps', 'time_place', 'carrier', 'other', 'estimate']
  );

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261206000000_peek_ai_estimates') on conflict do nothing;
