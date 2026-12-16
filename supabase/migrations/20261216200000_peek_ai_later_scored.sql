-- Peek AI's doubt on a carrier's day ("maybe later", `says = 'later'`) is right when the parcel had not arrived by the
-- end of that day, as "not today" is; any other call is right when it had. The weekly scores count it so and name
-- its two kinds: said while the parcel has only its label, and said of the next delivery day when the model finds
-- the parcel behind.
--
-- The view keeps its columns, so the panels reading it keep working, and no estimate says "later" before the server
-- that makes the call.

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
    when 'later/label' then 'Maybe later than the carrier''s day (only a label)'
    when 'later/behind' then 'Maybe later than the carrier''s day (behind)'
    when 'today_or_tomorrow/no_date' then 'Today or tomorrow (no carrier date)'
    when 'by_day/no_date' then 'By a day (no carrier date)'
    when 'this_week/no_date' then 'This week (no carrier date)'
    when 'by_end_of_next_week/no_date' then 'By the end of next week (no carrier date)'
    else says || ' (' || why || ')' end as kind,
  says, why,
  count(*) as shown,
  count(*) filter (where known) as known,
  count(*) filter (where known and came_by_end = (says not in ('not_today', 'later'))) as right,
  count(*) filter (where known and ended) as closed,
  count(*) filter (where known and ended and came_by_end = (says not in ('not_today', 'later'))) as closed_right
from scored
group by week, says, why;

comment on view metrics.peek_ai_estimate_weeks is
  'Peek AI estimates by week served and kind: shown (one for each parcel and day), known and right, and of those known the ones whose window has closed (an hour past the estimate''s end) and how many of them were right. Right: "not today" when the parcel had not arrived by the end of that day, "maybe later" when it had not arrived by the end of the carrier''s day, any other call when it had arrived by its end; known once it arrived or was checked an hour after that end. The definitions are in 20261206000000_peek_ai_estimates.sql, 20261214010000_peek_ai_estimate_closed_windows.sql and 20261216200000_peek_ai_later_scored.sql.';

insert into public.applied_migrations (name) values ('20261216200000_peek_ai_later_scored') on conflict do nothing;
