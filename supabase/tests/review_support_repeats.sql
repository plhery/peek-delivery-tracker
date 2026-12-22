-- Support cases for the hourly review's "Support cases" and "Shapes detection could learn" sections
-- (ops/review/signals.sql, read by scripts/test-migrations.sh), in the 24 hours before 09:00 UTC on 1 January 2026.
\set ON_ERROR_STOP on
begin;
do $$
declare
  unknown jsonb := '{"configured_carrier":"unknown","reasons":["unknown_shape"]}';
  unsettled jsonb := '{"outcome":"updated","source_carrier":"unknown","support_gap_reason":"ambiguous_shape"}';
begin
  -- The start of a number, then the whole number: the second case repeats the first, which saving the whole
  -- number closes. The repeat is then a case of its own.
  perform public.record_tracking_support_observation('REVIEWREP12345', unknown, '{}', '2025-12-31T10:00:00Z', 'detection:review-1');
  perform public.record_tracking_support_observation('REVIEWREP123456', unknown, '{}', '2025-12-31T10:02:00Z', 'detection:review-2');
  update public.tracking_support_cases set fix_status = 'ignored' where tracking_number = 'REVIEWREP12345';
  -- Both still open: the repeat counts under the first case.
  perform public.record_tracking_support_observation('REVIEWOPEN12345', unknown, '{}', '2025-12-31T11:00:00Z', 'detection:review-3');
  perform public.record_tracking_support_observation('REVIEWOPEN123456', unknown, '{}', '2025-12-31T11:03:00Z', 'detection:review-4');
  assert (select count(*) from public.tracking_support_cases where tracking_number like 'REVIEW%' and duplicate_of is not null) = 2,
    'setup: two repeats';
  -- Recognition could not tell the carrier; the reader chose Paack, whose check tracked the number with dated scans:
  -- the case moves to the shapes detection could learn.
  perform public.record_tracking_support_observation('REVIEWPAACK1234',
    '{"configured_carrier":"unknown","reasons":["recognition_unknown"]}', '{}', '2025-12-31T12:00:00Z', 'detection:review-5');
  perform public.record_tracking_support_observation('REVIEWPAACK1234', '{"configured_carrier":"paack","reasons":[]}',
    '{"outcome":"unchanged","support_direct_progress":true,"source_carrier":"paack","support_lookup_number":"REVIEWPAACK1234"}',
    '2025-12-31T12:01:00Z', 'attempt:review-6');
  assert (select direct_verified_carrier = 'paack' and reasons = array['recognition_unknown']
    from public.tracking_support_cases where tracking_number = 'REVIEWPAACK1234'), 'setup: Paack tracked it';
  -- Recognition ran out of time on two numbers, and the check of the parcel saved with each, which began under no
  -- carrier, tracked it with Yunda. The first's check filed its parcel under Yunda: a shape to learn too. The second's
  -- parcel is still filed under no carrier: a support case.
  insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000063', 'review-support@example.test');
  insert into public.packages (id, user_id, tracking_number, carrier, current_stage, sync_status)
  values ('19000000-0000-0000-0000-000000006301', '19000000-0000-0000-0000-000000000063', 'REVIEWTIMEOUT01', 'yunda',
      'in_transit', 'ok'),
    ('19000000-0000-0000-0000-000000006302', '19000000-0000-0000-0000-000000000063', 'REVIEWSTILL0002', 'unknown',
      'in_transit', 'ok');
  perform public.record_tracking_support_observation(number,
    '{"configured_carrier":"unknown","reasons":["recognition_unknown"]}', '{}', '2025-12-31T13:00:00Z', 'detection:' || number)
  from unnest(array['REVIEWTIMEOUT01', 'REVIEWSTILL0002']) as number;
  perform public.record_tracking_support_observation(number, '{"configured_carrier":"unknown","reasons":[]}',
    jsonb_build_object('outcome', 'updated', 'support_direct_progress', true, 'source_carrier', 'yunda',
      'support_lookup_number', number), '2025-12-31T13:00:05Z', 'attempt:' || number)
  from unnest(array['REVIEWTIMEOUT01', 'REVIEWSTILL0002']) as number;
  assert (select count(*) from public.tracking_support_cases where tracking_number in ('REVIEWTIMEOUT01', 'REVIEWSTILL0002')
    and configured_carrier = 'unknown' and direct_verified_carrier = 'yunda') = 2, 'setup: Yunda tracked both';
  -- A case fixed days ago that a check of the window opened again.
  perform public.record_tracking_support_observation('REVIEWAGAIN1234', '{"configured_carrier":"gls-germany","reasons":[]}',
    unsettled, '2025-12-20T10:00:00Z', 'attempt:review-7');
  update public.tracking_support_cases set fix_status = 'fixed', fixed_at = '2025-12-21T10:00:00Z' where tracking_number = 'REVIEWAGAIN1234';
  perform public.record_tracking_support_observation('REVIEWAGAIN1234', '{"configured_carrier":"gls-germany","reasons":[]}',
    unsettled, '2025-12-31T14:00:00Z', 'attempt:review-8');
end;
$$;
commit;
