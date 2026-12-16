\set ON_ERROR_STOP on
begin;

-- Only the server and the metrics view read Peek AI's estimates: they are production parcels.
do $$
begin
  if has_table_privilege('anon', 'public.peek_ai_estimates', 'SELECT')
      or has_table_privilege('authenticated', 'public.peek_ai_estimates', 'SELECT')
      or has_table_privilege('metrics_reader', 'public.peek_ai_estimates', 'SELECT')
      or has_function_privilege('authenticated', 'public.note_peek_ai_estimates(jsonb)', 'EXECUTE')
      or has_function_privilege('anon', 'public.settle_peek_ai_estimates(integer)', 'EXECUTE') then
    raise exception 'other database roles can read Peek AI''s estimates';
  end if;
  if not has_function_privilege('service_role', 'public.note_peek_ai_estimates(jsonb)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.settle_peek_ai_estimates(integer)', 'EXECUTE')
      or not has_table_privilege('metrics_reader', 'metrics.peek_ai_estimate_weeks', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.peek_ai_likely_weeks', 'SELECT') then
    raise exception 'the server or Grafana cannot reach Peek AI''s estimates';
  end if;
end;
$$;

-- Each estimate is kept once for its parcel and day; a parcel deleted before the batch is skipped. The parcel's
-- arrival comes later, and the weekly views score each kind and the day found likeliest.
do $$
declare
  came public.packages;
  late public.packages;
  quiet public.packages;
  tried public.packages;
  waiting public.packages;
  gone uuid := gen_random_uuid();
  monday date := date_trunc('week', current_date - 14)::date;
  noted integer;
  row_ record;
begin
  insert into public.packages(user_id, tracking_number, carrier, last_synced_at) values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000021', 'swiss-post', now()) returning * into came;
  insert into public.packages(user_id, tracking_number, carrier, last_synced_at) values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000022', 'swiss-post', now()) returning * into late;
  insert into public.packages(user_id, tracking_number, carrier, last_synced_at) values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000023', 'swiss-post', now()) returning * into quiet;
  insert into public.packages(user_id, tracking_number, carrier, last_synced_at) values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000024', 'swiss-post', now()) returning * into tried;
  insert into public.packages(user_id, tracking_number, carrier, last_synced_at) values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000025', 'swiss-post', monday + 1) returning * into waiting;

  noted := public.note_peek_ai_estimates(jsonb_build_array(
    -- by_day: came on time, then the same estimate served again that day.
    jsonb_build_object('package_id', came.id, 'shown_on', monday, 'utc_offset', 60, 'says', 'by_day', 'why', 'no_date',
      'day', monday + 2, 'ends_at', (monday + 3)::timestamp at time zone 'Europe/Zurich', 'sure', 0.851, 'carrier', 'swiss-post',
      'model_version', 'test', 'basis', jsonb_build_object('features', jsonb_build_object('stage', 'in_transit'),
        'likely_day', (monday + 2)::text, 'likely_sure', 0.45)),
    jsonb_build_object('package_id', came.id, 'shown_on', monday, 'utc_offset', 60, 'says', 'by_day', 'why', 'no_date',
      'day', monday + 2, 'ends_at', (monday + 3)::timestamp at time zone 'Europe/Zurich', 'sure', 0.85, 'carrier', 'swiss-post',
      'model_version', 'test'),
    -- by_day: came the day after, a day past the one found likeliest.
    jsonb_build_object('package_id', late.id, 'shown_on', monday, 'utc_offset', 60, 'says', 'by_day', 'why', 'no_date',
      'day', monday + 2, 'ends_at', (monday + 3)::timestamp at time zone 'Europe/Zurich', 'sure', 0.85, 'carrier', 'swiss-post',
      'model_version', 'test', 'carrier_expected', null, 'basis', jsonb_build_object('likely_day', (monday + 2)::text)),
    -- not_today: right, it came the next day.
    jsonb_build_object('package_id', quiet.id, 'shown_on', monday, 'utc_offset', 60, 'says', 'not_today', 'why', 'no_out_for_delivery',
      'carrier_day', monday, 'ends_at', (monday + 1)::timestamp at time zone 'Europe/Zurich', 'sure', 0.84, 'carrier', 'swiss-post',
      'carrier_expected', monday::text, 'model_version', 'test'),
    -- not_today: wrong, a delivery was tried that afternoon (one tried the week before, then back at the depot, isn't it).
    jsonb_build_object('package_id', tried.id, 'shown_on', monday, 'utc_offset', 60, 'first_shown_at', monday + interval '14 hours',
      'says', 'not_today', 'why', 'no_out_for_delivery', 'carrier_day', monday, 'ends_at', (monday + 1)::timestamp at time zone 'Europe/Zurich',
      'sure', 0.84, 'carrier', 'swiss-post', 'model_version', 'test'),
    -- this_week: no arrival, checked only before its end, so unknown.
    jsonb_build_object('package_id', waiting.id, 'shown_on', monday, 'utc_offset', 60, 'says', 'this_week', 'why', 'no_date',
      'day', monday + 6, 'ends_at', (monday + 7)::timestamp at time zone 'Europe/Zurich', 'sure', 0.91, 'carrier', 'swiss-post', 'model_version', 'test',
      'basis', jsonb_build_object('likely_day', (monday + 3)::text, 'likely_sure', 0.25)),
    jsonb_build_object('package_id', gone, 'shown_on', monday, 'utc_offset', 60, 'says', 'by_day', 'why', 'no_date',
      'ends_at', now(), 'sure', 0.85, 'carrier', 'swiss-post', 'model_version', 'test')));
  if noted <> 5 or (select count(*) from public.peek_ai_estimates) <> 5 then
    raise exception 'Peek AI kept % estimates, not each once for a parcel still there', noted;
  end if;
  if (select sure from public.peek_ai_estimates where package_id = came.id) <> 0.85
      or (select coalesce(basis->'features'->>'stage', '') from public.peek_ai_estimates where package_id = came.id) <> 'in_transit' then
    raise exception 'Peek AI did not keep the first estimate as served';
  end if;
  if public.note_peek_ai_estimates(jsonb_build_array(jsonb_build_object('package_id', came.id, 'shown_on', monday, 'utc_offset', 60,
      'says', 'by_day', 'why', 'no_date', 'ends_at', (monday + 3)::timestamp at time zone 'Europe/Zurich', 'sure', 0.85,
      'carrier', 'swiss-post', 'model_version', 'test'))) <> 0 then
    raise exception 'Peek AI kept an estimate twice';
  end if;

  insert into public.tracking_events(package_id, provider_event_id, stage, description, occurred_at) values
    (came.id, 'swiss-post:came', 'delivered', 'Delivered', (monday + 2)::timestamp at time zone 'Europe/Zurich' + interval '10 hours'),
    (late.id, 'swiss-post:late', 'delivered', 'Delivered', (monday + 3)::timestamp at time zone 'Europe/Zurich' + interval '10 hours'),
    (quiet.id, 'swiss-post:quiet', 'delivered', 'Delivered', (monday + 1)::timestamp at time zone 'Europe/Zurich' + interval '9 hours'),
    (tried.id, 'swiss-post:old-try', 'failed_attempt', 'Tried', monday - 5),
    (tried.id, 'swiss-post:depot', 'in_transit', 'At the depot', monday - 4),
    (tried.id, 'swiss-post:tried', 'failed_attempt', 'Tried', monday + interval '15 hours');
  if public.settle_peek_ai_estimates() <> 5 then
    raise exception 'Peek AI did not settle each estimate waiting';
  end if;
  if (select arrived_stage from public.peek_ai_estimates where package_id = tried.id) <> 'failed_attempt'
      or (select arrived_at from public.peek_ai_estimates where package_id = tried.id) <> monday + interval '15 hours'
      or (select checked_at from public.peek_ai_estimates where package_id = waiting.id) <> monday + 1 then
    raise exception 'Peek AI settled the wrong arrival or check';
  end if;
  -- Nothing new: nothing changes.
  if public.settle_peek_ai_estimates() <> 0 then
    raise exception 'Peek AI settled estimates again with nothing new';
  end if;

  for row_ in select kind, shown, known, "right" from metrics.peek_ai_estimate_weeks where week = monday loop
    if (row_.kind, row_.shown, row_.known, row_."right") not in (
        ('By a day (no carrier date)', 2::bigint, 2::bigint, 1::bigint),
        ('Not today (carrier said today)', 2::bigint, 2::bigint, 1::bigint),
        ('This week (no carrier date)', 1::bigint, 0::bigint, 0::bigint)) then
      raise exception 'Peek AI''s week scored %', row_;
    end if;
  end loop;
  if (select count(*) from metrics.peek_ai_estimate_weeks where week = monday) <> 3 then
    raise exception 'Peek AI''s week has the wrong kinds';
  end if;
  -- Those weeks' windows have all closed; one still open this week is known, its parcel came already, but not closed.
  if (select (closed, closed_right) from metrics.peek_ai_estimate_weeks where week = monday and says = 'by_day') <> (2::bigint, 1::bigint)
      or (select (closed, closed_right) from metrics.peek_ai_estimate_weeks where week = monday and says = 'this_week') <> (0::bigint, 0::bigint) then
    raise exception 'Peek AI''s closed windows scored wrong';
  end if;
  insert into public.peek_ai_estimates (package_id, shown_on, utc_offset, says, why, ends_at, sure, carrier, model_version, arrived_at, arrived_stage)
    values (late.id, current_date, 60, 'this_week', 'no_date', now() + interval '3 days', 0.9, 'swiss-post', 'test', now() - interval '1 hour', 'delivered');
  if (select (known, "right", closed, closed_right) from metrics.peek_ai_estimate_weeks
      where week = date_trunc('week', current_date)::date and says = 'this_week') <> (1::bigint, 1::bigint, 0::bigint, 0::bigint) then
    raise exception 'Peek AI counted an open window as closed';
  end if;
  -- The likeliest day: the day itself, the day after it (near), and one still to come. Estimates that named none stay out.
  if (select (shown, known, "right", near) from metrics.peek_ai_likely_weeks where week = monday and says = 'by_day') <> (2::bigint, 2::bigint, 1::bigint, 2::bigint)
      or (select (kind, shown, known, "right", near) from metrics.peek_ai_likely_weeks where week = monday and says = 'this_week') <> ('This week'::text, 1::bigint, 0::bigint, 0::bigint, 0::bigint)
      or (select count(*) from metrics.peek_ai_likely_weeks where week = monday) <> 2 then
    raise exception 'Peek AI''s likeliest days scored wrong';
  end if;

  -- Checked an hour after its end with no arrival: known and wrong. A deleted parcel's estimate keeps its score.
  update public.packages set last_synced_at = monday + 8 where id = waiting.id;
  perform public.settle_peek_ai_estimates();
  delete from public.packages where id = came.id;
  if (select (shown, known, "right") from metrics.peek_ai_estimate_weeks where week = monday and says = 'this_week') <> (1::bigint, 1::bigint, 0::bigint)
      or (select (shown, known, "right") from metrics.peek_ai_estimate_weeks where week = monday and says = 'by_day') <> (2::bigint, 2::bigint, 1::bigint) then
    raise exception 'Peek AI did not score an estimate checked after its end, or forgot a deleted parcel''s';
  end if;
  if (select (shown, known, "right", near) from metrics.peek_ai_likely_weeks where week = monday and says = 'this_week') <> (1::bigint, 1::bigint, 0::bigint, 0::bigint)
      or (select (shown, known, "right", near) from metrics.peek_ai_likely_weeks where week = monday and says = 'by_day') <> (2::bigint, 2::bigint, 1::bigint, 2::bigint) then
    raise exception 'Peek AI did not score a likeliest day checked after its end, or forgot a deleted parcel''s';
  end if;
end;
$$;

-- A doubt on the carrier's day is right when the parcel came after that day, wrong when it came by its end.
do $$
declare
  slipped public.packages;
  held public.packages;
  monday date := date_trunc('week', current_date - 28)::date;
begin
  insert into public.packages(user_id, tracking_number, carrier, last_synced_at) values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000027', 'swiss-post', now()) returning * into slipped;
  insert into public.packages(user_id, tracking_number, carrier, last_synced_at) values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000028', 'swiss-post', now()) returning * into held;
  perform public.note_peek_ai_estimates(jsonb_build_array(
    jsonb_build_object('package_id', slipped.id, 'shown_on', monday, 'utc_offset', 60, 'says', 'later', 'why', 'label',
      'carrier_day', monday + 1, 'ends_at', (monday + 2)::timestamp at time zone 'Europe/Zurich', 'sure', 0.6, 'carrier', 'swiss-post',
      'carrier_expected', (monday + 1)::text, 'model_version', 'test'),
    jsonb_build_object('package_id', held.id, 'shown_on', monday, 'utc_offset', 60, 'says', 'later', 'why', 'label',
      'carrier_day', monday + 1, 'ends_at', (monday + 2)::timestamp at time zone 'Europe/Zurich', 'sure', 0.6, 'carrier', 'swiss-post',
      'carrier_expected', (monday + 1)::text, 'model_version', 'test')));
  insert into public.tracking_events(package_id, provider_event_id, stage, description, occurred_at) values
    (slipped.id, 'swiss-post:slipped', 'delivered', 'Delivered', (monday + 3)::timestamp at time zone 'Europe/Zurich' + interval '10 hours'),
    (held.id, 'swiss-post:held', 'delivered', 'Delivered', (monday + 1)::timestamp at time zone 'Europe/Zurich' + interval '10 hours');
  perform public.settle_peek_ai_estimates();
  if (select (kind, shown, known, "right", closed, closed_right) from metrics.peek_ai_estimate_weeks where week = monday and says = 'later')
      is distinct from ('Maybe later than the carrier''s day (only a label)'::text, 2::bigint, 2::bigint, 1::bigint, 2::bigint, 1::bigint) then
    raise exception 'Peek AI''s doubt on a carrier''s day scored wrong';
  end if;
end;
$$;

-- A reader may say the estimate was wrong.
do $$
begin
  if public.record_parcel_feedback(jsonb_build_object('id', gen_random_uuid(), 'tracking_number', 'EXAMPLE0000000026',
      'carrier', 'swiss-post', 'answer', 'wrong', 'reasons', '["estimate"]'::jsonb, 'asked', 'page', 'via', 'link', 'app', 'web',
      'locale', 'en', 'server_version', 'test', 'shown', '{}'::jsonb)) <> 'stored' then
    raise exception 'a wrong estimate was not taken as a reason';
  end if;
end;
$$;

rollback;
