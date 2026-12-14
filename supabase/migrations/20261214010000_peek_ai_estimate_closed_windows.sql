-- Peek AI's weekly scores also count the estimates whose window has closed, and how many of those were right
-- (`closed`, `closed_right`): closed once an hour has passed since the estimate's end and its outcome is known. Among
-- those merely known, a week reads high while its windows are still open: a call whose parcel came early is known at
-- once, one whose parcel is late only after its end. Among closed windows it doesn't; the carrier dashboard draws that.
--
-- The view only gains columns at its end: the panel before it keeps working.

create or replace view metrics.peek_ai_estimate_weeks as
with scored as (
  select date_trunc('week', estimate.shown_on::timestamp)::date as week, estimate.says, estimate.why,
    estimate.arrived_at is not null or estimate.checked_at >= estimate.ends_at + interval '1 hour' as known,
    coalesce(estimate.arrived_at < estimate.ends_at, false) as came_by_end,
    estimate.ends_at + interval '1 hour' <= now() as ended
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
  count(*) filter (where known and came_by_end = (says <> 'not_today')) as right,
  count(*) filter (where known and ended) as closed,
  count(*) filter (where known and ended and came_by_end = (says <> 'not_today')) as closed_right
from scored
group by week, says, why;

comment on view metrics.peek_ai_estimate_weeks is
  'Peek AI estimates by week served and kind: shown (one for each parcel and day), known and right, and of those known the ones whose window has closed (an hour past the estimate''s end) and how many of them were right. Right: "not today" when the parcel had not arrived by the end of that day, any other call when it had arrived by its end; known once it arrived or was checked an hour after that end. The definitions are in 20261206000000_peek_ai_estimates.sql and 20261214010000_peek_ai_estimate_closed_windows.sql.';

insert into public.applied_migrations (name) values ('20261214010000_peek_ai_estimate_closed_windows') on conflict do nothing;
