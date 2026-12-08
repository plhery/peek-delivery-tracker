-- Closes a reader's answer once it is routed or handled: sets reviewed_at, the review note and,
-- once known, its outcome: ours (Peek showed it wrong: fixed or to fix), carrier (the carrier's
-- own tracking said so), late (the parcel was simply late), reader (the reader's mistake),
-- unclear (can't tell) or stale (asked before the page caught up with a check on its way, so it
-- judged an old state and counts in no share). The note says what was off and what became of it in other words than the
-- reader's, since their note can hold personal details.
--
-- An answer closed before, without an outcome or with another one, takes the outcome given and
-- the note after its own. Prints the id, the note and the outcome, or nothing when the answer is
-- unknown, or closed before and the outcome is the same or none is given. See docs/OBSERVABILITY.md.
--
--   psql "$DATABASE_URL" -v id=<answer id> -v note='Routed to the adapters lane: ...' [-v outcome=ours] -f ops/review/close-feedback.sql
\set ON_ERROR_STOP on
\set QUIET on
\if :{?id}
\else
  \warn 'close-feedback.sql needs -v id=<answer id>'
  \quit
\endif
\if :{?note}
\else
  \warn 'close-feedback.sql needs -v note=<review note>'
  \quit
\endif
\if :{?outcome}
\else
  \set outcome ''
\endif

update public.parcel_feedback
set reviewed_at = coalesce(reviewed_at, now()),
  review_note = case when reviewed_at is null or review_note is null then :'note'
    else left(review_note || ' ' || :'note', 2000) end,
  outcome = coalesce(nullif(:'outcome', ''), outcome)
where id = :'id'
  and (reviewed_at is null or outcome is distinct from coalesce(nullif(:'outcome', ''), outcome))
returning id, review_note, outcome;
