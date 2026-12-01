-- Registers eighty-five forwarders tracked on their own ollogistic.com trackers: bohang-international, kuayunbang, yuze-international, hongsheng-supply-chain, sanhe-yuntong, fengxing-freight, jintaida-group, 615-scm, anjieyun, anyida, anzhijie, baijiade, baihang-international, changda-cross-border, changyi-logistics, dongang-international, dongfei-international, donghao-shenzhen, dixin-international, duxiu-kaixin, daoyi-international, fasite-supply-chain, oumeijia, feifan-cross-border, feixiang-henan, feiyue-global, fuyuantong, shihua-freight, liangu-supply-chain, haohang-yuntong, hongbang-cross-border, haichengda, huafeng-xintai, hhm-express, honza-logistics, huipaida, hengtong-supply-chain, huanxing-suda, hengyi-international, jiegao-yuntong, jinhai-freight, jiahe-freight, jinhong-shipping, jinshida, jieshunrong, jingzhou-huiyuan, kuaikeli, kuaixin-jieyun, leanda, longmo-supply-chain, litian-freight, lulong-international, lingqihang, longxinda, pengchengda, pengyi-cross-border, qide-supply-chain, sulianda, rongjiada, chaoda-shanghai, santong-yida, haohai-freight, hengshengtong, linchengda, longyun-sutong, tianhao-freight, tongwangda, wanshang-supply-chain, xuanlongxiang, yuean-international, yichen-freight, yimai-supply-chain, yingsutong, youxianda, zhaochi-supply-chain, zhonghang-jieyun, donghao-zhejiang, zhongnanxing, zhongxianlian, zhongyida, ruida-zhengzhou, chenyu-freight, youdao-supply-chain, fulinmen-logistics, shina-international.
-- The constraint and the functions are extended in place, the new ids before 'intl-post' whatever
-- carrier a migration last added.
-- Database gate: carriers added bohang-international, kuayunbang, yuze-international, hongsheng-supply-chain, sanhe-yuntong, fengxing-freight, jintaida-group, 615-scm, anjieyun, anyida, anzhijie, baijiade, baihang-international, changda-cross-border, changyi-logistics, dongang-international, dongfei-international, donghao-shenzhen, dixin-international, duxiu-kaixin, daoyi-international, fasite-supply-chain, oumeijia, feifan-cross-border, feixiang-henan, feiyue-global, fuyuantong, shihua-freight, liangu-supply-chain, haohang-yuntong, hongbang-cross-border, haichengda, huafeng-xintai, hhm-express, honza-logistics, huipaida, hengtong-supply-chain, huanxing-suda, hengyi-international, jiegao-yuntong, jinhai-freight, jiahe-freight, jinhong-shipping, jinshida, jieshunrong, jingzhou-huiyuan, kuaikeli, kuaixin-jieyun, leanda, longmo-supply-chain, litian-freight, lulong-international, lingqihang, longxinda, pengchengda, pengyi-cross-border, qide-supply-chain, sulianda, rongjiada, chaoda-shanghai, santong-yida, haohai-freight, hengshengtong, linchengda, longyun-sutong, tianhao-freight, tongwangda, wanshang-supply-chain, xuanlongxiang, yuean-international, yichen-freight, yimai-supply-chain, yingsutong, youxianda, zhaochi-supply-chain, zhonghang-jieyun, donghao-zhejiang, zhongnanxing, zhongxianlian, zhongyida, ruida-zhengzhou, chenyu-freight, youdao-supply-chain, fulinmen-logistics, shina-international
do $migration$
declare
  ids constant text[] := array['bohang-international', 'kuayunbang', 'yuze-international', 'hongsheng-supply-chain', 'sanhe-yuntong', 'fengxing-freight', 'jintaida-group', '615-scm', 'anjieyun', 'anyida', 'anzhijie', 'baijiade', 'baihang-international', 'changda-cross-border', 'changyi-logistics', 'dongang-international', 'dongfei-international', 'donghao-shenzhen', 'dixin-international', 'duxiu-kaixin', 'daoyi-international', 'fasite-supply-chain', 'oumeijia', 'feifan-cross-border', 'feixiang-henan', 'feiyue-global', 'fuyuantong', 'shihua-freight', 'liangu-supply-chain', 'haohang-yuntong', 'hongbang-cross-border', 'haichengda', 'huafeng-xintai', 'hhm-express', 'honza-logistics', 'huipaida', 'hengtong-supply-chain', 'huanxing-suda', 'hengyi-international', 'jiegao-yuntong', 'jinhai-freight', 'jiahe-freight', 'jinhong-shipping', 'jinshida', 'jieshunrong', 'jingzhou-huiyuan', 'kuaikeli', 'kuaixin-jieyun', 'leanda', 'longmo-supply-chain', 'litian-freight', 'lulong-international', 'lingqihang', 'longxinda', 'pengchengda', 'pengyi-cross-border', 'qide-supply-chain', 'sulianda', 'rongjiada', 'chaoda-shanghai', 'santong-yida', 'haohai-freight', 'hengshengtong', 'linchengda', 'longyun-sutong', 'tianhao-freight', 'tongwangda', 'wanshang-supply-chain', 'xuanlongxiang', 'yuean-international', 'yichen-freight', 'yimai-supply-chain', 'yingsutong', 'youxianda', 'zhaochi-supply-chain', 'zhonghang-jieyun', 'donghao-zhejiang', 'zhongnanxing', 'zhongxianlian', 'zhongyida', 'ruida-zhengzhou', 'chenyu-freight', 'youdao-supply-chain', 'fulinmen-logistics', 'shina-international'];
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

insert into public.applied_migrations (name) values ('20261202010500_register_carriers_ollogistic_tenants') on conflict do nothing;
