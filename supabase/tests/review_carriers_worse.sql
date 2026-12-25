-- The month before Friday 2 January 2026: a carrier that answered every parcel until its last day, one that never did,
-- one that failed until the day before and one that nobody asked on the last day, one whose scans dated ahead were
-- judged fine, one that fails for 3 parcels in 200 as any site does, and one of whose 200 one loses a scan
-- (ops/review/signals.sql).
insert into metrics.carrier_quality_days (day, carrier, known, failed, unanswered, lost, added, no_first_scan, followed, late,
  scanned, ahead, no_stage, twice, moved, no_place, saved, not_newest, promised, day_missed, day_early, on_way, no_day)
select day, made.carrier, made.known,
  case made.carrier when 'review-bad' then 9 when 'review-worse' then case when day = '2026-01-01' then 5 else 0 end
    when 'review-over' then case when day = '2026-01-01' then 0 else 8 end when 'review-rare' then 2 when 'review-usual' then 3 else 0 end,
  0, case made.carrier when 'review-lost' then 1 else 0 end, 0, 0, 0, 0, made.scanned, made.scanned, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
from generate_series(date '2025-12-03', date '2026-01-01', interval '1 day') as day
cross join (values ('review-worse', 10, 0), ('review-bad', 10, 0), ('review-over', 10, 0), ('review-rare', 10, 0),
  ('review-usual', 200, 0), ('review-lost', 200, 0), ('brt', 0, 10)) as made (carrier, known, scanned)
where made.carrier <> 'review-rare' or day < '2026-01-01';
insert into private.carrier_quality_parcels (day, carrier, measure, parcels) values
  ('2026-01-01', 'review-worse', 'failed', array['59000001', '59000002']),
  ('2026-01-01', 'review-bad', 'failed', array['59000003']),
  ('2026-01-01', 'review-usual', 'failed', array['59000005']),
  ('2026-01-01', 'review-lost', 'lost', array['59000006']),
  ('2025-12-31', 'review-rare', 'failed', array['59000004']);
