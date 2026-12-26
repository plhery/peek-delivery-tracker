-- Lists the reader answers other than `right` closed without an outcome, as routing one to a lane once did;
-- close-feedback.sql now asks for one (ours, carrier, late, reader, unclear or stale). One line a lane: the lane an
-- answer went to, as its note names it ("Routed to <lane> by the watcher"), or `by hand`; how many, the oldest and newest
-- closing day, and the short ids of the twenty oldest, for the lane to close each with close-feedback.sql and its
-- outcome. It prints no note, number or reader's words.
--
--   psql "$DATABASE_URL" [-v days=30] -f ops/review/missing-outcomes.sql
\set ON_ERROR_STOP on
\set QUIET on
\if :{?days}
\else
  \set days 36500
\endif

with closed as (
  select id, reviewed_at,
    coalesce(substring(review_note from '^Routed to (.+?) by the watcher \('), 'by hand') as lane
  from public.parcel_feedback
  where reviewed_at is not null
    and outcome is null
    and answer <> 'right'
    and reviewed_at > now() - make_interval(days => :'days'::int)
)
select lane,
  count(*) as answers,
  to_char(min(reviewed_at), 'YYYY-MM-DD') as oldest,
  to_char(max(reviewed_at), 'YYYY-MM-DD') as newest,
  array_to_string((array_agg(left(id::text, 8) order by reviewed_at))[1:20], ' ') as oldest_ids
from closed
group by lane
order by count(*) desc, lane;
