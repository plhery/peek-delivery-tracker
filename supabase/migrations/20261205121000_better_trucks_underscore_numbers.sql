-- Database gate: numberShapes added better-trucks: ^BTP[A_][0-9A-Z]{11}$
--
-- Better Trucks numbers its parcels BTP, an A or an underscore, and eleven capitals and digits. The add,
-- the one-off lookup, the support cases and the packages constraint take one underscore between letters
-- and digits since 20261116044500_one_underscore_in_tracking_numbers, and carrier_tracking_number keeps
-- it, so they already take these numbers. This checks that they still do and changes nothing.

do $migration$
declare
  shape text := '^[A-Z0-9]+(_[A-Z0-9]+)?$';
begin
  if position('(_[A-Z0-9]+)?' in pg_get_constraintdef(
      (select oid from pg_constraint where conname = 'packages_tracking_number_format_check'))) = 0
    or position('(_[A-Z0-9]+)?' in pg_get_constraintdef(
      (select oid from pg_constraint where conname = 'tracking_support_cases_number_check'))) = 0 then
    raise exception 'a tracking number constraint no longer takes one underscore';
  end if;
  if position(shape in pg_get_functiondef('public.create_owned_package(text,text,text,text,text)'::regprocedure)) = 0
      or position(shape in pg_get_functiondef('public.create_one_off_parcel(text,text,text,text,text,text,text)'::regprocedure)) = 0 then
    raise exception 'create_owned_package or create_one_off_parcel no longer takes one underscore';
  end if;
  if private.carrier_tracking_number('btp_0a1b2c3d4e5', 'better-trucks') <> 'BTP_0A1B2C3D4E5' then
    raise exception 'carrier_tracking_number no longer keeps a Better Trucks number''s underscore';
  end if;
end;
$migration$;

insert into public.applied_migrations (name) values ('20261205121000_better_trucks_underscore_numbers') on conflict do nothing;
