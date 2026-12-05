\set ON_ERROR_STOP on
begin;

-- Only the server counts a reading, and Grafana reads the counts without writing them.
do $$
begin
  if has_function_privilege('anon', 'public.record_carrier_page_reads(text, text, smallint[])', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.record_carrier_page_reads(text, text, smallint[])', 'EXECUTE')
      or has_function_privilege('metrics_reader', 'public.record_carrier_page_reads(text, text, smallint[])', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.record_carrier_page_reads(text, text, smallint[])', 'EXECUTE') then
    raise exception 'Carrier page readings can be counted outside the server';
  end if;
  if not has_table_privilege('metrics_reader', 'metrics.carrier_page_reads', 'SELECT')
      or has_table_privilege('metrics_reader', 'metrics.carrier_page_reads', 'INSERT')
      or has_table_privilege('anon', 'metrics.carrier_page_reads', 'SELECT')
      or has_table_privilege('authenticated', 'metrics.carrier_page_reads', 'SELECT') then
    raise exception 'Grafana cannot read the carrier page counts, or someone else can';
  end if;
end;
$$;

do $$
declare
  today constant date := (now() at time zone 'UTC')::date;
  counts jsonb;
begin
  -- A reading of the page, its lead and its second section, with a part sent twice; then a second reading.
  perform public.record_carrier_page_reads('example-post', 'fr', array[0, 1, 3, 3]::smallint[]);
  perform public.record_carrier_page_reads('example-post', 'fr', array[3]::smallint[]);
  perform public.record_carrier_page_reads('example-post', 'en', array[0]::smallint[]);

  select jsonb_object_agg(language || ':' || section, reads) into counts
    from metrics.carrier_page_reads where day = today and page = 'example-post';
  if counts <> '{"fr:0": 1, "fr:1": 1, "fr:3": 2, "en:0": 1}'::jsonb then
    raise exception 'Unexpected carrier page counts: %', counts;
  end if;

  begin
    perform public.record_carrier_page_reads('Example Post', 'fr', array[0]::smallint[]);
    raise exception 'A page that is not an id was counted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.record_carrier_page_reads('example-post', 'fr', array[31]::smallint[]);
    raise exception 'A part past the last was counted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.record_carrier_page_reads('example-post', 'fr', array[]::smallint[]);
    raise exception 'A reading of no part was counted';
  exception when invalid_parameter_value then null;
  end;
end;
$$;

rollback;
