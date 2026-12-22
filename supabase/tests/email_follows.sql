\set ON_ERROR_STOP on
begin;

-- Only the server counts a follow, and Grafana reads the counts without writing them.
do $$
begin
  if has_function_privilege('anon', 'public.record_email_follow(boolean)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.record_email_follow(boolean)', 'EXECUTE')
      or has_function_privilege('metrics_reader', 'public.record_email_follow(boolean)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.record_email_follow(boolean)', 'EXECUTE') then
    raise exception 'Email link follows can be counted outside the server';
  end if;
  if not has_table_privilege('metrics_reader', 'metrics.email_follows', 'SELECT')
      or has_table_privilege('metrics_reader', 'metrics.email_follows', 'INSERT')
      or has_table_privilege('anon', 'metrics.email_follows', 'SELECT')
      or has_table_privilege('authenticated', 'metrics.email_follows', 'SELECT') then
    raise exception 'Grafana cannot read the email follow counts, or someone else can';
  end if;
end;
$$;

do $$
declare
  today constant date := (now() at time zone 'UTC')::date;
  before integer;
  after integer;
begin
  select coalesce((select follows from metrics.email_follows where day = today), 0) into before;
  perform public.record_email_follow();
  perform public.record_email_follow(true);
  select follows into after from metrics.email_follows where day = today;
  if after is distinct from before + 2 then
    raise exception 'Two follows counted as % more', after - before;
  end if;
  if (select count(*) from information_schema.columns where table_schema = 'metrics' and table_name = 'email_follows') <> 3 then
    raise exception 'metrics.email_follows keeps more than the day and its counts';
  end if;
end;
$$;

rollback;
