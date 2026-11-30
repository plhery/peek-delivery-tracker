-- Registers Asiana Cargo (asiana-cargo), AirZeta (airzeta), Atlas Air Cargo (atlas-air-cargo), Polar Air
-- Cargo (polar-air-cargo), Air Algérie Cargo (air-algerie-cargo), Air Astana Cargo (air-astana-cargo) and
-- TAROM Cargo (tarom-cargo). The constraint and the functions are extended in place, after
-- 20261130050000_register_carriers_hualihang_aiya_knl_hx_express last extended them.
-- Database gate: carriers added asiana-cargo, airzeta, atlas-air-cargo, polar-air-cargo, air-algerie-cargo, air-astana-cargo, tarom-cargo
do $migration$
declare
  ids constant text[] := array['asiana-cargo', 'airzeta', 'atlas-air-cargo', 'polar-air-cargo', 'air-algerie-cargo', 'air-astana-cargo', 'tarom-cargo'];
  list_end constant text := '''hx-express'',(\s+)''intl-post'', ''unknown''';
  constraint_end constant text := '''hx-express''::text, ''intl-post''::text';
  extended text := '''hx-express'',\1';
  constraint_extended text := '''hx-express''::text, ';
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

insert into public.applied_migrations (name) values ('20261130051500_register_carriers_airline_cargo') on conflict do nothing;
