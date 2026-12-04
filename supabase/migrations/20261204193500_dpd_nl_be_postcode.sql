-- Accept DPD Netherlands' and DPD Belgium's optional delivery postcode, in the same international form as DPD
-- Switzerland's, wherever a parcel is created or changed. Existing carrier branches and function privileges are preserved.
-- Database gate: inputs added dpd-nl: postcode, validator internationalPostcode, optional
-- Database gate: inputs added dpd-be: postcode, validator internationalPostcode, optional

do $migration$
declare
  signature text;
  definition text;
  generic_list text := $list$'dpd', 'gls-de', 'gls-es', 'mondial-relay', 'xdp', 'gebrueder-weiss', 'asendia', 'gls-pl', 'relaytech', 'dx', 'arrow-xl', 'gls-at', 'gls-nl', 'ids-logistik', 'packs', 'transmission', 'postmedia-parcel-services', 'the-delivery-group')$list$;
  postcode_carriers text := $list$'dpd', 'dpd-de', 'gls-ch', 'gls-de', 'gls-es', 'mondial-relay', 'heppner', 'paack', 'colis-prive', 'xdp', 'gebrueder-weiss', 'asendia', 'gls-pl', 'relaytech', 'dx', 'arrow-xl', 'gls-at', 'gls-nl', 'ids-logistik', 'packs', 'transmission', 'postmedia-parcel-services', 'dhl', 'spring-gds', 'a-tu-hora-express', 'canpar', 'the-delivery-group', 'rhenus-de')$list$;
  expression text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    if (length(definition) - length(replace(definition, generic_list, ''))) / length(generic_list) <> 2
        or (length(definition) - length(replace(definition, postcode_carriers, ''))) / length(postcode_carriers) <> 1 then
      raise exception 'Delivery-postcode branches changed in %', signature;
    end if;
    execute replace(replace(definition,
      generic_list, rtrim(generic_list, ')') || ', ''dpd-nl'', ''dpd-be'')'),
      postcode_carriers, rtrim(postcode_carriers, ')') || ', ''dpd-nl'', ''dpd-be'')');
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_dpd_postcode_check';
  if expression is null or position('dpd-nl' in expression) <> 0 or position('dpd-be' in expression) <> 0 then
    raise exception 'Delivery-postcode constraint changed';
  end if;
  execute 'alter table public.packages drop constraint packages_dpd_postcode_check, '
    || 'add constraint packages_dpd_postcode_check check ((' || expression || ') or ('
    || 'carrier in (''dpd-nl'', ''dpd-be'') and char_length(dpd_postcode) between 3 and 12 '
    || 'and dpd_postcode ~ ''[0-9]'' and dpd_postcode ~ ''^[A-Z0-9]+([ -][A-Z0-9]+)*$'')) not valid';
end;
$migration$;

alter table public.packages validate constraint packages_dpd_postcode_check;
notify pgrst, 'reload schema';
insert into public.applied_migrations (name) values ('20261204193500_dpd_nl_be_postcode') on conflict do nothing;
