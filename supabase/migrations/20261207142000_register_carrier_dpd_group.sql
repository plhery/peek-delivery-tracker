-- Registers DPD (dpd-group), the DPD group's own name for a parcel its guest service holds that no DPD
-- unit claims, which the scraper filed under DPD Belgium before. It asks for DPD Belgium's optional
-- delivery postcode, in the same international form, so a parcel refiled from dpd-be keeps its postcode.
-- The constraint and the functions are extended in place, the new id before 'intl-post' whatever
-- carrier a migration last added, and beside DPD Belgium in every delivery-postcode branch.
-- Database gate: carriers added dpd-group
-- Database gate: inputs added dpd-group: postcode, validator internationalPostcode, optional, pattern ^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \-][A-Za-z0-9]+)*$
do $migration$
declare
  ids constant text[] := array['dpd-group'];
  list_end constant text := ',(\s+)''intl-post'', ''unknown''';
  constraint_end constant text := ', ''intl-post''::text';
  extended text := ',\1';
  constraint_extended text := ', ';
  signature text;
  definition text;
  expression text;
  carrier text;
begin
  foreach carrier in array ids loop
    extended := extended || quote_literal(carrier) || ',\1';
    constraint_extended := constraint_extended || quote_literal(carrier) || '::text, ';
  end loop;
  extended := extended || '''intl-post'', ''unknown''';
  constraint_extended := constraint_extended || '''intl-post''::text';

  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    if (select count(*) from regexp_matches(definition, list_end, 'g')) <> 1 then
      raise exception 'Carrier list changed in %', signature;
    end if;
    foreach carrier in array ids loop
      if position(quote_literal(carrier) in definition) <> 0 then
        raise exception 'Carrier % already in %', carrier, signature;
      end if;
    end loop;
    execute regexp_replace(definition, list_end, extended);
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_carrier_check';
  if expression is null or (select count(*) from regexp_matches(expression, constraint_end, 'g')) <> 1 then
    raise exception 'Carrier constraint changed';
  end if;
  foreach carrier in array ids loop
    if position(quote_literal(carrier) || '::text' in expression) <> 0 then
      raise exception 'Carrier % already in the constraint', carrier;
    end if;
  end loop;
  execute 'alter table public.packages drop constraint packages_carrier_check, add constraint packages_carrier_check check ('
    || replace(expression, constraint_end, constraint_extended)
    || ') not valid';
end;
$migration$;

do $migration$
declare
  signature text;
  definition text;
  branch_end constant text := '''dpd-nl'', ''dpd-be'')';
  expression text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    -- Two generic input branches and the delivery-postcode branch end with DPD Belgium.
    if (length(definition) - length(replace(definition, branch_end, ''))) / length(branch_end) <> 3 then
      raise exception 'Delivery-postcode branches changed in %', signature;
    end if;
    execute replace(definition, branch_end, '''dpd-nl'', ''dpd-be'', ''dpd-group'')');
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_dpd_postcode_check';
  if expression is null or position('dpd-be' in expression) = 0 or position('dpd-group' in expression) <> 0 then
    raise exception 'Delivery-postcode constraint changed';
  end if;
  execute 'alter table public.packages drop constraint packages_dpd_postcode_check, '
    || 'add constraint packages_dpd_postcode_check check ((' || expression || ') or ('
    || 'carrier = ''dpd-group'' and char_length(dpd_postcode) between 3 and 12 '
    || 'and dpd_postcode ~ ''[0-9]'' and dpd_postcode ~ ''^[A-Z0-9]+([ -][A-Z0-9]+)*$'')) not valid';
end;
$migration$;

alter table public.packages validate constraint packages_dpd_postcode_check;
notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261207142000_register_carrier_dpd_group') on conflict do nothing;
