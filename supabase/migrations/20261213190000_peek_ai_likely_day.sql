-- How often the day Peek AI finds likeliest was the day the parcel came: of the estimates served with one
-- (`basis.likely_day`, peekAi.ts), by the week (from Monday) of the parcel's day it was served and the call it was
-- added to. A view alone: the server reads nothing of it, and the estimates it stored before name no likeliest day.
--
-- What "right" means, here and nowhere else:
-- - An estimate counts once for each parcel and day it was served with it, with the likeliest day first named that day.
-- - Days are on the parcel's clock, as the estimate kept its offset (`utc_offset`).
-- - The parcel arrived: its first scan delivered, at a pickup point or of a delivery attempt (`arrived_at`, see
--   `settle_peek_ai_estimates`).
-- - It is known once the parcel arrived, or once Peek checked it at least an hour after the likeliest day's end with
--   no arrival yet.
-- - It is right when the parcel arrived on the likeliest day, and near when on that day, the one before or the one after.
create view metrics.peek_ai_likely_weeks as
with named as (
  select date_trunc('week', estimate.shown_on::timestamp)::date as week, estimate.says, estimate.checked_at,
    (estimate.basis ->> 'likely_day')::date as likely_day,
    ((estimate.arrived_at at time zone 'UTC') + make_interval(mins => estimate.utc_offset))::date as arrived_on,
    -- The end of the likeliest day on the parcel's clock.
    (((estimate.basis ->> 'likely_day')::date + 1)::timestamp - make_interval(mins => estimate.utc_offset)) at time zone 'UTC' as day_end
  from public.peek_ai_estimates as estimate
  where estimate.basis ->> 'likely_day' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
)
select week, says,
  case says
    when 'today_or_tomorrow' then 'Today or tomorrow'
    when 'by_day' then 'By a day'
    when 'this_week' then 'This week'
    when 'by_end_of_next_week' then 'By the end of next week'
    when 'sooner' then 'Maybe sooner than the carrier''s day'
    else says end as kind,
  count(*) as shown,
  count(*) filter (where arrived_on is not null or checked_at >= day_end + interval '1 hour') as known,
  count(*) filter (where arrived_on = likely_day) as right,
  count(*) filter (where arrived_on between likely_day - 1 and likely_day + 1) as near
from named
group by week, says;

comment on view metrics.peek_ai_likely_weeks is
  'The day Peek AI finds likeliest, by week served and the call it was added to: shown (one for each parcel and day), known, right (the parcel arrived on that day, on its own clock) and near (on that day, the one before or the one after). Known once the parcel arrived or was checked an hour after that day''s end. The definition is in 20261213190000_peek_ai_likely_day.sql.';

grant select on metrics.peek_ai_likely_weeks to metrics_reader;

insert into public.applied_migrations (name) values ('20261213190000_peek_ai_likely_day') on conflict do nothing;
