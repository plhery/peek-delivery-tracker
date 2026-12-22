\set ON_ERROR_STOP on
begin;

-- Only the server reads and writes what readers said.
do $$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if has_table_privilege(role_name, 'public.parcel_feedback', 'SELECT')
        or has_table_privilege(role_name, 'public.parcel_feedback', 'INSERT')
        or has_function_privilege(role_name, 'public.record_parcel_feedback(jsonb)', 'EXECUTE')
        or has_function_privilege(role_name, 'public.forget_old_parcel_feedback()', 'EXECUTE') then
      raise exception 'Parcel feedback must be reserved to the server (%)', role_name;
    end if;
  end loop;
  if not has_function_privilege('service_role', 'public.record_parcel_feedback(jsonb)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.forget_old_parcel_feedback()', 'EXECUTE')
      or not has_table_privilege('service_role', 'public.parcel_feedback', 'SELECT') then
    raise exception 'The server must be able to keep and read parcel feedback';
  end if;
  if not (select relrowsecurity from pg_class where oid = 'public.parcel_feedback'::regclass) then
    raise exception 'Parcel feedback must be behind row level security';
  end if;
  -- An answer names its parcel by number alone: nothing ties it to an account, a link or a device.
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'parcel_feedback'
      and column_name in ('user_id', 'package_id', 'link_id', 'installation_id', 'ip', 'owner_key_hash')
  ) or exists (
    select 1 from pg_constraint where conrelid = 'public.parcel_feedback'::regclass and contype = 'f'
  ) then
    raise exception 'Parcel feedback must not point at who gave it';
  end if;
end;
$$;

create function pg_temp.answer(p_id uuid, p_number text, p_answer text, p_more jsonb default '{}')
returns text
language sql
as $$
  select public.record_parcel_feedback(jsonb_build_object(
    'id', p_id, 'tracking_number', p_number, 'carrier', 'dpd', 'answer', p_answer,
    'asked', 'page', 'via', 'link', 'app', 'web', 'locale', 'en',
    'server_version', 'test', 'shown', '{"event_count": 2}'::jsonb
  ) || p_more);
$$;

do $$
declare
  first_id constant uuid := 'f4000000-0000-4000-8000-000000000001';
  kept public.parcel_feedback;
  outcome text;
begin
  -- A reason, then a note under the same id: one row, its words replaced.
  if pg_temp.answer(first_id, 'FEEDBACKTEST0001', 'wrong', '{"reasons": ["status"]}') <> 'stored' then
    raise exception 'A first answer must be stored';
  end if;
  if pg_temp.answer(first_id, 'FEEDBACKTEST0001', 'wrong', '{"reasons": ["status", "steps"], "note": "Arrived on Monday"}') <> 'replaced' then
    raise exception 'The same id within the hour must replace the words';
  end if;
  select * into kept from public.parcel_feedback where id = first_id;
  if kept.reasons <> array['status', 'steps'] or kept.note <> 'Arrived on Monday' or kept.carrier <> 'dpd'
      or kept.shown <> '{"event_count": 2}'::jsonb or kept.reviewed_at is not null then
    raise exception 'A replaced answer must keep its parcel and take the new words: %', to_jsonb(kept);
  end if;
  if (select count(*) from public.parcel_feedback where tracking_number = 'FEEDBACKTEST0001') <> 1 then
    raise exception 'Replacing an answer must not add a row';
  end if;

  -- Closed meanwhile, it stays closed when the same words come again, and opens again with new ones.
  update public.parcel_feedback set reviewed_at = now(), review_note = 'Routed to adapters by the watcher (test)', outcome = 'late'
  where id = first_id;
  perform pg_temp.answer(first_id, 'FEEDBACKTEST0001', 'wrong', '{"reasons": ["status", "steps"], "note": "Arrived on Monday"}');
  if (select f.reviewed_at is null or f.outcome is distinct from 'late' from public.parcel_feedback as f where f.id = first_id) then
    raise exception 'The same words must leave a closed answer closed';
  end if;
  perform pg_temp.answer(first_id, 'FEEDBACKTEST0001', 'wrong', '{"reasons": ["status", "steps"], "note": "Arrived on Tuesday"}');
  if (select f.reviewed_at is not null or f.outcome is not null or f.review_note is null from public.parcel_feedback as f where f.id = first_id) then
    raise exception 'New words must open a closed answer again and keep its review note';
  end if;
  perform pg_temp.answer(first_id, 'FEEDBACKTEST0001', 'wrong', '{"reasons": ["status", "steps"], "note": "Arrived on Monday"}');

  -- An id cannot be moved to another parcel or another answer, nor reused after an hour.
  if pg_temp.answer(first_id, 'FEEDBACKTEST0002', 'wrong', '{"reasons": ["status"]}') <> 'closed'
      or pg_temp.answer(first_id, 'FEEDBACKTEST0001', 'right') <> 'closed' then
    raise exception 'An id must stay with its parcel and its answer';
  end if;
  update public.parcel_feedback set created_at = now() - interval '61 minutes' where id = first_id;
  if pg_temp.answer(first_id, 'FEEDBACKTEST0001', 'wrong', '{"note": "Later"}') <> 'closed' then
    raise exception 'An answer must close an hour after it was given';
  end if;
  if (select note from public.parcel_feedback where id = first_id) <> 'Arrived on Monday' then
    raise exception 'A closed answer must keep its words';
  end if;

  -- Each answer carries only its own words.
  if pg_temp.answer('f4000000-0000-4000-8000-000000000002', 'FEEDBACKTEST0003', 'found_elsewhere', '{"carrier_name": "Example Post"}') <> 'stored'
      or pg_temp.answer('f4000000-0000-4000-8000-000000000003', 'FEEDBACKTEST0003', 'right') <> 'stored' then
    raise exception 'A named carrier and a plain yes must be stored';
  end if;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000004', 'FEEDBACKTEST0003', 'wrong');
    raise exception 'A wrong answer without a word must be refused';
  exception when check_violation then null;
  end;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000004', 'FEEDBACKTEST0003', 'right', '{"note": "Words"}');
    raise exception 'A right answer with words must be refused';
  exception when check_violation then null;
  end;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000004', 'FEEDBACKTEST0003', 'wrong', '{"reasons": ["weather"]}');
    raise exception 'An unknown reason must be refused';
  exception when check_violation then null;
  end;
  begin
    perform public.record_parcel_feedback('{"answer": "right"}');
    raise exception 'An answer without an id must be refused';
  exception when invalid_parameter_value then null;
  end;

  -- A parcel takes twenty answers a day, whoever holds its link.
  for step in 1..20 loop
    outcome := pg_temp.answer(('f4000000-0000-4000-8000-0000000001' || lpad(step::text, 2, '0'))::uuid, 'FEEDBACKTEST0004', 'right');
    if outcome <> 'stored' then raise exception 'Answer % must be stored, got %', step, outcome; end if;
  end loop;
  if pg_temp.answer('f4000000-0000-4000-8000-000000000199', 'FEEDBACKTEST0004', 'right') <> 'full' then
    raise exception 'The twenty-first answer of a day must be refused';
  end if;
  -- One already given can still take its note.
  if pg_temp.answer('f4000000-0000-4000-8000-000000000120', 'FEEDBACKTEST0004', 'right') <> 'replaced' then
    raise exception 'A full day must not close the answers it holds';
  end if;
  update public.parcel_feedback set created_at = now() - interval '25 hours' where tracking_number = 'FEEDBACKTEST0004';
  if pg_temp.answer('f4000000-0000-4000-8000-000000000199', 'FEEDBACKTEST0004', 'right') <> 'stored' then
    raise exception 'A new day must take answers again';
  end if;

  -- Ninety days after it was given, an answer is deleted, reviewed or not.
  update public.parcel_feedback set created_at = now() - interval '91 days', reviewed_at = now()
  where id = first_id;
  update public.parcel_feedback set created_at = now() - interval '89 days'
  where id = 'f4000000-0000-4000-8000-000000000002';
  if public.forget_old_parcel_feedback() <> 1 then
    raise exception 'Only the answers past ninety days must be deleted';
  end if;
  if exists (select 1 from public.parcel_feedback where id = first_id)
      or not exists (select 1 from public.parcel_feedback where id = 'f4000000-0000-4000-8000-000000000002') then
    raise exception 'The wrong answers were deleted';
  end if;

  -- A parcel that hasn't come is its own answer, kept with what the page said of it, and a note may follow.
  if pg_temp.answer('f4000000-0000-4000-8000-000000000401', 'FEEDBACKTEST0006', 'not_received', '{"page_said": "delivered"}') <> 'stored'
      or pg_temp.answer('f4000000-0000-4000-8000-000000000401', 'FEEDBACKTEST0006', 'not_received', '{"note": "Asked the neighbours"}') <> 'replaced' then
    raise exception 'An answer that the parcel has not come must be stored, and take a note';
  end if;
  select * into kept from public.parcel_feedback where id = 'f4000000-0000-4000-8000-000000000401';
  if kept.page_said <> 'delivered' or kept.note <> 'Asked the neighbours' or kept.reasons <> '{}' then
    raise exception 'A note must keep what the page said: %', to_jsonb(kept);
  end if;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000402', 'FEEDBACKTEST0006', 'not_received');
    raise exception 'An answer that the parcel has not come must say what the page said';
  exception when check_violation then null;
  end;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000402', 'FEEDBACKTEST0006', 'not_received', '{"page_said": "lost"}');
    raise exception 'An unknown page must be refused';
  exception when check_violation then null;
  end;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000402', 'FEEDBACKTEST0006', 'not_received',
      '{"page_said": "in_transit", "reasons": ["status"]}');
    raise exception 'An answer that the parcel has not come takes no reason';
  exception when check_violation then null;
  end;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000402', 'FEEDBACKTEST0006', 'wrong',
      '{"page_said": "delivered", "reasons": ["status"]}');
    raise exception 'Only an answer that the parcel has not come says what the page said';
  exception when check_violation then null;
  end;

  -- The web, the iPhone app and the Android app answer; no other app.
  if pg_temp.answer('f4000000-0000-4000-8000-000000000301', 'FEEDBACKTEST0005', 'right', '{"app": "android"}') <> 'stored'
      or (select app from public.parcel_feedback where id = 'f4000000-0000-4000-8000-000000000301') <> 'android' then
    raise exception 'An answer from the Android app must be kept under its name';
  end if;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000302', 'FEEDBACKTEST0005', 'right', '{"app": "watch"}');
    raise exception 'An answer from an unknown app must be refused';
  exception when check_violation then null;
  end;

  -- An app's answer keeps its build; anything but a short build name is refused.
  if pg_temp.answer('f4000000-0000-4000-8000-000000000303', 'FEEDBACKTEST0005', 'right',
        '{"app": "ios", "app_build": "4521"}') <> 'stored'
      or (select app_build from public.parcel_feedback where id = 'f4000000-0000-4000-8000-000000000303') <> '4521' then
    raise exception 'An answer from an app must keep its build';
  end if;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000304', 'FEEDBACKTEST0005', 'right',
      '{"app": "ios", "app_build": "4521 (beta)"}');
    raise exception 'A build that is not a build name must be refused';
  exception when check_violation then null;
  end;
end;
$$;

-- An assistant's report of what the carrier's own site shows otherwise is kept as a wrong answer from a chat, and
-- counts in neither the goals' answers nor the readers' weeks: it only ever says what is off.
do $$
declare
  this_week constant date := date_trunc('week', now() at time zone 'UTC')::date;
  today constant date := (now() at time zone 'UTC')::date;
  was metrics.reader_answer_weeks;
  now_counted metrics.reader_answer_weeks;
  goals_before integer;
  outcome text;
begin
  select * into was from metrics.reader_answer_weeks as counted where counted.week = this_week;
  perform metrics.record_goals(today);
  select feedback_7d into goals_before from metrics.goals_daily where day = today;
  outcome := pg_temp.answer('f4000000-0000-4000-8000-000000000601', 'FEEDBACKTEST0008', 'wrong',
    '{"app": "assistant", "asked": "chat", "via": "account", "reasons": ["time_place"], "note": "The carrier site names another pickup point"}');
  if outcome <> 'stored'
      or (select (app, asked) from public.parcel_feedback where id = 'f4000000-0000-4000-8000-000000000601')
        is distinct from ('assistant'::text, 'chat'::text) then
    raise exception 'An assistant''s report must be kept as a report from a chat';
  end if;
  update public.parcel_feedback set outcome = 'ours', reviewed_at = now(), review_note = 'Pickup point fixed'
  where id = 'f4000000-0000-4000-8000-000000000601';
  select * into now_counted from metrics.reader_answer_weeks as counted where counted.week = this_week;
  if (coalesce(now_counted.judged, 0), coalesce(now_counted.not_good, 0), coalesce(now_counted.ours, 0))
      is distinct from (coalesce(was.judged, 0), coalesce(was.not_good, 0), coalesce(was.ours, 0)) then
    raise exception 'An assistant''s report must count in no readers'' week';
  end if;
  perform metrics.record_goals(today);
  if (select feedback_7d from metrics.goals_daily where day = today) is distinct from goals_before then
    raise exception 'An assistant''s report must count in no goal';
  end if;
  begin
    perform pg_temp.answer('f4000000-0000-4000-8000-000000000602', 'FEEDBACKTEST0008', 'wrong',
      '{"asked": "email", "reasons": ["status"]}');
    raise exception 'An answer asked anywhere else must be refused';
  exception when check_violation then null;
  end;
end;
$$;

-- An answer asked before the page caught up with a check on its way judged an old state: no week counts it.
do $$
declare
  this_week constant date := date_trunc('week', now() at time zone 'UTC')::date;
  was metrics.reader_answer_weeks;
  now_counted metrics.reader_answer_weeks;
begin
  select * into was from metrics.reader_answer_weeks as counted where counted.week = this_week;
  perform pg_temp.answer('f4000000-0000-4000-8000-000000000501', 'FEEDBACKTEST0007', 'wrong', '{"reasons": ["arrived"]}');
  update public.parcel_feedback set outcome = 'stale', reviewed_at = now(), review_note = 'Asked before the check landed'
  where id = 'f4000000-0000-4000-8000-000000000501';
  select * into now_counted from metrics.reader_answer_weeks as counted where counted.week = this_week;
  if (coalesce(now_counted.judged, 0), coalesce(now_counted.not_good, 0), coalesce(now_counted.labelled, 0))
      is distinct from (coalesce(was.judged, 0), coalesce(was.not_good, 0), coalesce(was.labelled, 0)) then
    raise exception 'An answer asked before the page caught up must count in no week';
  end if;
  update public.parcel_feedback set outcome = 'ours' where id = 'f4000000-0000-4000-8000-000000000501';
  select * into now_counted from metrics.reader_answer_weeks as counted where counted.week = this_week;
  if (now_counted.judged, now_counted.not_good, now_counted.ours)
      is distinct from (coalesce(was.judged, 0) + 1, coalesce(was.not_good, 0) + 1, coalesce(was.ours, 0) + 1) then
    raise exception 'A wrong answer that was Peek''s must count as judged, not good and ours';
  end if;
  begin
    update public.parcel_feedback set outcome = 'maybe' where id = 'f4000000-0000-4000-8000-000000000501';
    raise exception 'An unknown outcome must be refused';
  exception when check_violation then null;
  end;
end;
$$;

rollback;
