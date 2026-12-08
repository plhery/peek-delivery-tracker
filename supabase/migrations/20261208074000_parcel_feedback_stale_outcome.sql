-- An answer takes the outcome stale when its reader was asked before the page caught up with a check on its way: a
-- link opened weeks after its last check showed the parcel as it stood then, and the reader judged that. It judged no
-- reading of the carrier's, so metrics.reader_answer_weeks leaves it out, as it does every answer of a parcel whose
-- answers in the week all have that outcome.

alter table public.parcel_feedback drop constraint parcel_feedback_outcome_check;
alter table public.parcel_feedback add constraint parcel_feedback_outcome_check
  check (outcome in ('ours', 'carrier', 'late', 'reader', 'unclear', 'stale'));

comment on column public.parcel_feedback.outcome is
  'What the answer turned out to be, set on closing it: ours (Peek''s to fix), carrier (the carrier''s doing), late (the parcel was simply late), reader (the reader''s mistake), unclear, or stale (asked before the page caught up with a check on its way, so it judged an old state; counted nowhere).';

create or replace view metrics.reader_answer_weeks as
with parcels as (
  select date_trunc('week', answer.created_at at time zone 'UTC')::date as week,
    bool_or(answer.answer in ('right', 'wrong', 'found_elsewhere')) as judged,
    bool_or(answer.answer in ('wrong', 'found_elsewhere')) as not_good,
    bool_or(answer.answer in ('wrong', 'found_elsewhere') and answer.outcome is not null) as labelled,
    bool_or(answer.answer in ('wrong', 'found_elsewhere') and answer.outcome = 'ours') as ours
  from public.parcel_feedback as answer
  where answer.outcome is distinct from 'stale'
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
  'Parcels readers answered about each UTC week: judged (right, wrong or found elsewhere), not good (wrong or found elsewhere), not good with an outcome recorded, and not good with Peek at fault (outcome ours). An answer given before the page caught up (outcome stale) counts nowhere.';

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261208074000_parcel_feedback_stale_outcome') on conflict do nothing;
