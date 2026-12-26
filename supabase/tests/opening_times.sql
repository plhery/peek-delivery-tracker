\set ON_ERROR_STOP on
begin;

-- Only the server counts an opening, and Grafana reads the counts without writing them.
do $$
declare
  counter constant text := 'public.record_opening_times(text, text, text, smallint, smallint, smallint)';
begin
  if has_function_privilege('anon', counter, 'EXECUTE') or has_function_privilege('authenticated', counter, 'EXECUTE')
      or has_function_privilege('metrics_reader', counter, 'EXECUTE') or not has_function_privilege('service_role', counter, 'EXECUTE') then
    raise exception 'Openings can be counted outside the server';
  end if;
  if not has_table_privilege('metrics_reader', 'metrics.opening_times', 'SELECT')
      or has_table_privilege('metrics_reader', 'metrics.opening_times', 'INSERT')
      or has_table_privilege('anon', 'metrics.opening_times', 'SELECT')
      or has_table_privilege('authenticated', 'metrics.opening_times', 'SELECT') then
    raise exception 'Grafana cannot read the openings, or someone else can';
  end if;
end;
$$;

do $$
declare
  counts jsonb;
  refused constant text[] := array[
    $q$select public.record_opening_times('settings', 'phone', 'first', 1::smallint, 2::smallint, 3::smallint)$q$,
    $q$select public.record_opening_times('parcel', 'watch', 'first', 1::smallint, 2::smallint, 3::smallint)$q$,
    $q$select public.record_opening_times('parcel', 'phone', 'third', 1::smallint, 2::smallint, 3::smallint)$q$,
    $q$select public.record_opening_times('parcel', 'phone', 'first', 9::smallint, 2::smallint, 3::smallint)$q$,
    $q$select public.record_opening_times('parcel', 'phone', 'first', 1::smallint, 10::smallint, 3::smallint)$q$,
    $q$select public.record_opening_times('parcel', 'phone', 'first', 1::smallint, 2::smallint, null)$q$
  ];
  attempt text;
begin
  -- Two openings in the same ranges but one, which its reader left before its buttons worked; and another page's.
  perform public.record_opening_times('parcel', 'phone', 'first', 1::smallint, 2::smallint, 5::smallint);
  perform public.record_opening_times('parcel', 'phone', 'first', 1::smallint, 2::smallint, 9::smallint);
  perform public.record_opening_times('list', 'computer', 'again', 0::smallint, 0::smallint, 0::smallint);

  select jsonb_object_agg(page || ':' || moment || ':' || range, openings) into counts
    from metrics.opening_times where day = (now() at time zone 'UTC')::date;
  if counts <> '{"parcel:answered:1": 2, "parcel:shown:2": 2, "parcel:works:5": 1, "parcel:works:9": 1,
      "list:answered:0": 1, "list:shown:0": 1, "list:works:0": 1}'::jsonb then
    raise exception 'Unexpected openings: %', counts;
  end if;

  foreach attempt in array refused loop
    begin
      execute attempt;
      raise exception 'Counted: %', attempt;
    exception when invalid_parameter_value then null;
    end;
  end loop;
end;
$$;

rollback;
