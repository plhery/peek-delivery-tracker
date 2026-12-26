-- Let a DHL parcel of any number keep its delivery postcode: with it, DHL's page names the branch or Packstation where
-- the parcel waits. Only a twelve-digit number could keep one, which DHL needs to tell apart parcels that share it.
-- The two functions and the constraint are changed in place. Applied before the scraper release that asks for it.
-- Database gate: inputs added dhl: postcode once the parcel waits, validator internationalPostcode, optional, pattern ^[0-9]{5}$
-- Database gate: inputs removed dhl: postcode, validator internationalPostcode, optional, for numbers matching ^[0-9]{12}$, pattern ^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \-][A-Za-z0-9]+)*$

do $migration$
declare
  signature text;
  definition text;
  twelve_digits text;
  refused text;
  expression text;
  branch constant text := $branch$(carrier = 'dhl'::text) AND (tracking_number ~ '^[0-9]{12}$'::text) AND $branch$;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    -- create_owned_package names the carrier and the number p_carrier and normalized_tracking, change_owned_package_carrier
    -- normalized_carrier and tracking_number.
    twelve_digits := case when signature like 'public.create_owned_package(%' then $names$ or (p_carrier = 'dhl' and normalized_tracking ~ '^[0-9]{12}$')$names$
      else $names$ or (normalized_carrier = 'dhl' and tracking_number ~ '^[0-9]{12}$')$names$ end;
    refused := replace(left(twelve_digits, -1), '~', '!~') || ' and normalized_postcode is not null)';
    definition := pg_get_functiondef(signature::regprocedure);
    if (length(definition) - length(replace(definition, twelve_digits, ''))) / length(twelve_digits) <> 2
        or (length(definition) - length(replace(definition, refused, ''))) / length(refused) <> 1 then
      raise exception 'DHL postcode checks changed in %', signature;
    end if;
    execute replace(replace(definition, refused, ''), twelve_digits, regexp_replace(twelve_digits, '^ or \((\S+ = ''dhl'').*$', ' or \1'));
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_dpd_postcode_check';
  if expression is null or (length(expression) - length(replace(expression, branch, ''))) / length(branch) <> 1 then
    raise exception 'DHL postcode check changed in packages_dpd_postcode_check';
  end if;
  execute format('alter table public.packages drop constraint packages_dpd_postcode_check, add constraint packages_dpd_postcode_check check (%s) not valid',
    replace(expression, branch, $branch$(carrier = 'dhl'::text) AND $branch$));
end;
$migration$;

alter table public.packages validate constraint packages_dpd_postcode_check;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261226160700_dhl_pickup_postcode') on conflict do nothing;
