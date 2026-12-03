-- Registers forty national posts that universal providers track by their S10 numbers, from the Caribbean,
-- Africa, the Middle East and the Pacific. The constraint and the functions are extended in place, the new ids
-- before 'intl-post' whatever carrier a migration last added.
-- Database gate: carriers added saint-vincent-post, wallis-and-futuna-post, montserrat-post, falklands-post, saint-helena-post, comoros-post, la-poste-tchad, socapost, eritrea-post, somali-post, mauripost, gampost, salpost, guyana-post, surpost, bahamas-post, saint-kitts-and-nevis-post, anguilla-post, cook-islands-post, timor-leste-post, eswatini-post, la-poste-congo, ocpt-rdc, posta-uganda, la-poste-mali, niger-poste, yemen-post, solomon-post, la-poste-haiti, la-poste-benin, belize-post, sudapost, iraqi-post, malawi-post, nampost, bermuda-post, cayman-islands-post, kiribati-post, micronesia-post, palau-post
do $migration$
declare
  ids constant text[] := array['saint-vincent-post', 'wallis-and-futuna-post', 'montserrat-post', 'falklands-post', 'saint-helena-post', 'comoros-post', 'la-poste-tchad', 'socapost', 'eritrea-post', 'somali-post', 'mauripost', 'gampost', 'salpost', 'guyana-post', 'surpost', 'bahamas-post', 'saint-kitts-and-nevis-post', 'anguilla-post', 'cook-islands-post', 'timor-leste-post', 'eswatini-post', 'la-poste-congo', 'ocpt-rdc', 'posta-uganda', 'la-poste-mali', 'niger-poste', 'yemen-post', 'solomon-post', 'la-poste-haiti', 'la-poste-benin', 'belize-post', 'sudapost', 'iraqi-post', 'malawi-post', 'nampost', 'bermuda-post', 'cayman-islands-post', 'kiribati-post', 'micronesia-post', 'palau-post'];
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

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261203063000_register_carriers_forty_national_posts') on conflict do nothing;
