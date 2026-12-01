-- Registers forty-seven forwarders tracked on the NextSLS platform: 1j1log, anyangda, baijing-logistics, baishun, baisiyu, changfu-freight, fanou-lianyun, feitu, ges-dongfang-huanqiu, haohui-logistics, haoyun-guangzhou, heiliu, hexing-international, hongchen-lianyun, huanqiudi, jiede-scm, jimi-cross-border, jingchenen, jiyuan-scm, kunyuan, letong-cross-border, meijia-cross-border, onewhale, ouchi-scm, ougu, ouke-cross-border, qianhai-gongxiang, saijing, shandianmao, shengda-cross-border, shunsu, tenghui, xiangtai, xinghuo-scm, xinguofeng, xuanfeng, yingtai-cross-border, yinuoda, yiwu-jieda, yongshengda, youlaiyouwang, yuanteng-yuntong, yuntuo, yunyi-scm, zhixuan-yuncang, zhiye-scm, zhongnan-tongda.
-- The constraint and the functions are extended in place, after
-- 20261202001000_register_carriers_gaodeng_jienuo last extended them.
-- Database gate: carriers added 1j1log, anyangda, baijing-logistics, baishun, baisiyu, changfu-freight, fanou-lianyun, feitu, ges-dongfang-huanqiu, haohui-logistics, haoyun-guangzhou, heiliu, hexing-international, hongchen-lianyun, huanqiudi, jiede-scm, jimi-cross-border, jingchenen, jiyuan-scm, kunyuan, letong-cross-border, meijia-cross-border, onewhale, ouchi-scm, ougu, ouke-cross-border, qianhai-gongxiang, saijing, shandianmao, shengda-cross-border, shunsu, tenghui, xiangtai, xinghuo-scm, xinguofeng, xuanfeng, yingtai-cross-border, yinuoda, yiwu-jieda, yongshengda, youlaiyouwang, yuanteng-yuntong, yuntuo, yunyi-scm, zhixuan-yuncang, zhiye-scm, zhongnan-tongda
do $migration$
declare
  ids constant text[] := array['1j1log', 'anyangda', 'baijing-logistics', 'baishun', 'baisiyu', 'changfu-freight', 'fanou-lianyun', 'feitu', 'ges-dongfang-huanqiu', 'haohui-logistics', 'haoyun-guangzhou', 'heiliu', 'hexing-international', 'hongchen-lianyun', 'huanqiudi', 'jiede-scm', 'jimi-cross-border', 'jingchenen', 'jiyuan-scm', 'kunyuan', 'letong-cross-border', 'meijia-cross-border', 'onewhale', 'ouchi-scm', 'ougu', 'ouke-cross-border', 'qianhai-gongxiang', 'saijing', 'shandianmao', 'shengda-cross-border', 'shunsu', 'tenghui', 'xiangtai', 'xinghuo-scm', 'xinguofeng', 'xuanfeng', 'yingtai-cross-border', 'yinuoda', 'yiwu-jieda', 'yongshengda', 'youlaiyouwang', 'yuanteng-yuntong', 'yuntuo', 'yunyi-scm', 'zhixuan-yuncang', 'zhiye-scm', 'zhongnan-tongda'];
  list_end constant text := '''gaodeng-jienuo'',(\s+)''intl-post'', ''unknown''';
  constraint_end constant text := '''gaodeng-jienuo''::text, ''intl-post''::text';
  extended text := '''gaodeng-jienuo'',\1';
  constraint_extended text := '''gaodeng-jienuo''::text, ';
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

insert into public.applied_migrations (name) values ('20261202002000_register_carriers_nextsls_tenants') on conflict do nothing;
