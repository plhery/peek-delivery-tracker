\set ON_ERROR_STOP on
begin;

-- Who named a parcel's carrier: one of the four answers Add gives, set by the server, counted by day for Grafana,
-- which never reads the parcels.
do $$
declare
  shaped public.packages;
  picked public.packages;
  unsaid public.packages;
  today date := (now() at time zone 'UTC')::date;
  counted jsonb;
begin
  if not has_table_privilege('metrics_reader', 'metrics.carrier_named_days', 'SELECT')
      or has_table_privilege('metrics_reader', 'public.packages', 'SELECT') then
    raise exception 'Grafana reads the parcels themselves, or not who named their carriers';
  end if;
  if has_column_privilege('authenticated', 'public.packages', 'carrier_named_by', 'UPDATE')
      or has_column_privilege('anon', 'public.packages', 'carrier_named_by', 'UPDATE') then
    raise exception 'A reader can say who named a parcel''s carrier';
  end if;

  insert into public.packages (user_id, tracking_number, carrier)
  values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000041', 'swiss-post') returning * into shaped;
  insert into public.packages (user_id, tracking_number, carrier)
  values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000042', 'dhl') returning * into picked;
  insert into public.packages (user_id, tracking_number, carrier)
  values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000043', 'unknown') returning * into unsaid;
  if shaped.carrier_named_by is not null then
    raise exception 'A new parcel said who named its carrier before the server did';
  end if;
  update public.packages set carrier_named_by = 'format' where id = shaped.id;
  update public.packages set carrier_named_by = 'reader' where id = picked.id;
  begin
    update public.packages set carrier_named_by = 'guess' where id = unsaid.id;
    raise exception 'An unknown namer was kept';
  exception when check_violation then null;
  end;

  -- A parcel Add said nothing of is not counted.
  select jsonb_object_agg(named.named_by, named.parcels) into counted
  from metrics.carrier_named_days as named where named.day = today;
  if counted is distinct from '{"format": 1, "reader": 1}'::jsonb then
    raise exception 'The day counted %', counted;
  end if;
end;
$$;

rollback;
