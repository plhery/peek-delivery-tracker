\set ON_ERROR_STOP on
begin;

-- How a parcel added with an unrecognised ID of letters alone was filed: set by the server, counted by week for
-- Grafana, which never reads the parcels, with the parcels that had a scan within 7 days.
do $$
declare
  automatic public.packages;
  picked public.packages;
  scanned public.packages;
  quiet public.packages;
  other public.packages;
  this_week date := date_trunc('week', now() at time zone 'UTC')::date;
  older date := date_trunc('week', (now() - interval '9 days') at time zone 'UTC')::date;
  counted jsonb;
begin
  if not has_table_privilege('metrics_reader', 'metrics.unrecognized_number_weeks', 'SELECT')
      or has_table_privilege('metrics_reader', 'public.packages', 'SELECT') then
    raise exception 'Grafana reads the parcels themselves, or not how unrecognised IDs were filed';
  end if;
  if has_column_privilege('authenticated', 'public.packages', 'unrecognized_number', 'UPDATE')
      or has_column_privilege('anon', 'public.packages', 'unrecognized_number', 'UPDATE') then
    raise exception 'A reader can say how an unrecognised ID was filed';
  end if;

  insert into public.packages (user_id, tracking_number, carrier)
  values ('10000000-0000-0000-0000-000000000001', 'QVRMTZLPKW', 'unknown') returning * into automatic;
  insert into public.packages (user_id, tracking_number, carrier)
  values ('10000000-0000-0000-0000-000000000001', 'HXWQPZRMTN', 'dhl') returning * into picked;
  insert into public.packages (user_id, tracking_number, carrier, created_at)
  values ('10000000-0000-0000-0000-000000000001', 'JKWZQRVTPL', 'unknown', now() - interval '9 days') returning * into scanned;
  insert into public.packages (user_id, tracking_number, carrier, created_at)
  values ('10000000-0000-0000-0000-000000000001', 'MZQWPRTKVL', 'unknown', now() - interval '9 days') returning * into quiet;
  insert into public.packages (user_id, tracking_number, carrier, created_at)
  values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000044', 'unknown', now() - interval '9 days') returning * into other;
  if automatic.unrecognized_number is not null then
    raise exception 'A new parcel said how its unrecognised ID was filed before the server did';
  end if;
  update public.packages set unrecognized_number = 'automatic' where id in (automatic.id, scanned.id, quiet.id);
  update public.packages set unrecognized_number = 'picked' where id = picked.id;
  begin
    update public.packages set unrecognized_number = 'guess' where id = other.id;
    raise exception 'An unknown filing was kept';
  exception when check_violation then null;
  end;

  -- A carrier's scan within 7 days counts; Peek's own row (each parcel gets one as it is added) and a parcel with a
  -- digit in its number don't.
  update public.tracking_events set created_at = now() - interval '8 days'
  where package_id = quiet.id and provider_event_id like 'app:%';
  if not found then
    raise exception 'The quiet parcel had no row of Peek''s own';
  end if;
  insert into public.tracking_events (package_id, provider_event_id, stage, occurred_at, created_at)
  values (scanned.id, 'example-scan-1', 'in_transit', now() - interval '8 days', now() - interval '8 days'),
    (other.id, 'example-scan-2', 'in_transit', now() - interval '8 days', now() - interval '8 days');

  select jsonb_object_agg(weeks.week::text || ' ' || weeks.filed,
      jsonb_build_array(weeks.parcels, weeks.week_old, weeks.scanned_in_7_days)) into counted
  from metrics.unrecognized_number_weeks as weeks where weeks.week in (this_week, older);
  if this_week = older then
    if counted is distinct from jsonb_build_object(this_week::text || ' automatic', jsonb_build_array(3, 2, 1),
        this_week::text || ' picked', jsonb_build_array(1, 0, 0)) then
      raise exception 'The weeks counted %', counted;
    end if;
  elsif counted is distinct from jsonb_build_object(this_week::text || ' automatic', jsonb_build_array(1, 0, 0),
      this_week::text || ' picked', jsonb_build_array(1, 0, 0), older::text || ' automatic', jsonb_build_array(2, 2, 1)) then
    raise exception 'The weeks counted %', counted;
  end if;
end;
$$;

rollback;
