-- Registers Hengyuan Jiayun Supply Chain (hengyuan-jiayun), Rheymah (rheymah), Zhongyun Tongda Cross-border
-- Logistics (zhongyun-tongda), Jifei Logistics (jifei-logistics), Gaohangda (gaohangda), Tongda Supply Chain
-- (tongda-supply-chain), Huicheng International Logistics (huicheng) and Meijie Supply Chain (meijie). The
-- constraint and the functions are extended in place, after
-- 20261130081100_register_carriers_bolai_junya_meisheng_airmia_kuashisu_sanmuzi_weijie_xingyao_lianchang last
-- extended them.
-- Database gate: carriers added hengyuan-jiayun, rheymah, zhongyun-tongda, jifei-logistics, gaohangda, tongda-supply-chain, huicheng, meijie
do $migration$
declare
  ids constant text[] := array['hengyuan-jiayun', 'rheymah', 'zhongyun-tongda', 'jifei-logistics', 'gaohangda', 'tongda-supply-chain', 'huicheng', 'meijie'];
  list_end constant text := '''xingyao-lianchang'',(\s+)''intl-post'', ''unknown''';
  constraint_end constant text := '''xingyao-lianchang''::text, ''intl-post''::text';
  extended text := '''xingyao-lianchang'',\1';
  constraint_extended text := '''xingyao-lianchang''::text, ';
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

insert into public.applied_migrations (name) values ('20261130081200_register_carriers_hengyuan_jiayun_rheymah_zhongyun_tongda_jifei_logistics_gaohangda_tongda_supply_chain_huicheng_meijie') on conflict do nothing;
