-- Registers sixteen forwarders tracked on Kingtrans, NextSLS and T6: Jiahao International (jiahao),
-- Octopus Cross-Border Logistics (octopus-logistics), GORTO Logistics (gorto), ECG Express
-- (ecg-express), ECGO Logistics (ecgo), EMA Logistics (ema-logistics), Fanglian International
-- Logistics (fanglian), Hongxing Yuntong (hongxing-express), E-FUN Logistics (e-fun-logistics),
-- LANJING Logistics (lanjing), HOSTO Logistics (hosto), Saiya Supply Chain (saiyascm), PPEX (ppex),
-- XXZ365 (xxz365), Wanmeng Supply Chain (wanmeng) and Chuangzhan International (chuangzhan). The
-- constraint and the functions are extended in place, after
-- 20261130023000_register_carriers_brunei_post last extended them.
-- Database gate: carriers added jiahao, octopus-logistics, gorto, ecg-express, ecgo, ema-logistics, fanglian, hongxing-express, e-fun-logistics, lanjing, hosto, saiyascm, ppex, xxz365, wanmeng, chuangzhan
do $migration$
declare
  ids constant text[] := array['jiahao', 'octopus-logistics', 'gorto', 'ecg-express', 'ecgo', 'ema-logistics', 'fanglian', 'hongxing-express', 'e-fun-logistics', 'lanjing', 'hosto', 'saiyascm', 'ppex', 'xxz365', 'wanmeng', 'chuangzhan'];
  list_end constant text := '''brunei-post'',(\s+)''intl-post'', ''unknown''';
  constraint_end constant text := '''brunei-post''::text, ''intl-post''::text';
  extended text := '''brunei-post'',\1';
  constraint_extended text := '''brunei-post''::text, ';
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

insert into public.applied_migrations (name) values ('20261130031500_register_carriers_chinese_forwarder_tenants') on conflict do nothing;
