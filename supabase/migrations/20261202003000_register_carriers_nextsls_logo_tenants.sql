-- Registers five forwarders tracked on the NextSLS platform: qifly-logistics, hongjie-logistics, qihang-cross-border, yitong-logistics, cbs-express.
-- The constraint and the functions are extended in place, the new ids before 'intl-post' whatever
-- carrier a migration last added, and private.carrier_tracking_number, as
-- 20261202002500_keep_carrier_reference_hyphens left it, keeps a client's reference on these trackers
-- with its hyphens as it does for the other NextSLS forwarders.
-- Database gate: carriers added qifly-logistics, hongjie-logistics, qihang-cross-border, yitong-logistics, cbs-express
do $migration$
declare
  ids constant text[] := array['qifly-logistics', 'hongjie-logistics', 'qihang-cross-border', 'yitong-logistics', 'cbs-express'];
  list_end constant text := ',(\s+)''intl-post'', ''unknown''';
  constraint_end constant text := ', ''intl-post''::text';
  nextsls_end constant text := '''zhongnan-tongda''(\s*)\)';
  extended text := ',\1';
  constraint_extended text := ', ';
  nextsls_extended text := '''zhongnan-tongda''';
  signature text;
  definition text;
  expression text;
  carrier text;
begin
  foreach carrier in array ids loop
    extended := extended || quote_literal(carrier) || ',\1';
    constraint_extended := constraint_extended || quote_literal(carrier) || '::text, ';
    nextsls_extended := nextsls_extended || ', ' || quote_literal(carrier);
  end loop;
  extended := extended || '''intl-post'', ''unknown''';
  constraint_extended := constraint_extended || '''intl-post''::text';
  nextsls_extended := nextsls_extended || '\1)';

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

  definition := pg_get_functiondef('private.carrier_tracking_number(text,text)'::regprocedure);
  if (select count(*) from regexp_matches(definition, nextsls_end, 'g')) <> 1 then
    raise exception 'NextSLS list changed in private.carrier_tracking_number';
  end if;
  foreach carrier in array ids loop
    if position(quote_literal(carrier) in definition) <> 0 then
      raise exception 'Carrier % already in private.carrier_tracking_number', carrier;
    end if;
  end loop;
  execute regexp_replace(definition, nextsls_end, nextsls_extended);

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

insert into public.applied_migrations (name) values ('20261202003000_register_carriers_nextsls_logo_tenants') on conflict do nothing;
