-- What a reader's answer turned out to be, picked by whoever closes it (ops/review/close-feedback.sql):
-- ours (Peek showed it wrong and fixed it, or has it to fix), carrier (the carrier's own tracking said so),
-- late (the parcel was simply late), reader (the reader's mistake) or unclear (can't tell). Answers closed
-- before stay without one.
--
-- metrics.reader_answer_weeks: for Grafana, each UTC week (from Monday) and by parcel, as the weekly review
-- counts them: the parcels whose answer judged the page (right, wrong or found elsewhere), those with one
-- that was not good (wrong or found elsewhere), those of these with an outcome, and those whose outcome was
-- ours. A parcel is its tracking number; nothing else of an answer leaves the table.

alter table public.parcel_feedback
  add column outcome text check (outcome in ('ours', 'carrier', 'late', 'reader', 'unclear'));

comment on column public.parcel_feedback.outcome is
  'What the answer turned out to be, set on closing it: ours (Peek''s to fix), carrier (the carrier''s doing), late (the parcel was simply late), reader (the reader''s mistake) or unclear.';

create view metrics.reader_answer_weeks as
with parcels as (
  select date_trunc('week', answer.created_at at time zone 'UTC')::date as week,
    bool_or(answer.answer in ('right', 'wrong', 'found_elsewhere')) as judged,
    bool_or(answer.answer in ('wrong', 'found_elsewhere')) as not_good,
    bool_or(answer.answer in ('wrong', 'found_elsewhere') and answer.outcome is not null) as labelled,
    bool_or(answer.answer in ('wrong', 'found_elsewhere') and answer.outcome = 'ours') as ours
  from public.parcel_feedback as answer
  group by 1, answer.tracking_number
)
select week,
  count(*) filter (where judged) as judged,
  count(*) filter (where not_good) as not_good,
  count(*) filter (where labelled) as labelled,
  count(*) filter (where ours) as ours
from parcels
group by week;

comment on view metrics.reader_answer_weeks is
  'Parcels readers answered about each UTC week: judged (right, wrong or found elsewhere), not good (wrong or found elsewhere), not good with an outcome recorded, and not good with Peek at fault (outcome ours).';

grant select on metrics.reader_answer_weeks to metrics_reader;

insert into public.applied_migrations (name) values ('20261205160000_parcel_feedback_outcome') on conflict do nothing;
notify pgrst, 'reload schema';
