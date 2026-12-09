-- Registers 106 forwarders and couriers 17TRACK lists that the scraper adds to its catalog with
-- universal providers and no adapter of their own: Chinese and Taiwanese forwarders, and couriers in
-- Japan, Korea, Israel, Kazakhstan, Laos, Morocco, Mongolia, Malaysia, Saudi Arabia, Taiwan and Vietnam.
-- The constraint and the functions are extended in place, the new ids before 'intl-post' whatever
-- carrier a migration last added.
-- Database gate: carriers added banyan-logistics, baoshihang, cargo-friend, cnor, esther-shipping, faxit, gke-logistics, hha-logistics, hhx-logistics, huahaiyun, hualiangang, huanyi-tongda, huifeng-jiyun, huiyunda, imx-logis, ips-zhihui, j-and-t-la, jefiy, jf-logistics, jieshuntong, jihuotong, jinhui-express, jiuwei-international, jiyun-cross-border, jwtnl, kintetsu-ls, kokusai-express, kongfu-express, kuaiyueda, leisheng-international, liubei-logistics, luhaikong, maichuang-international, mailian-supply-chain, okawa-express, pchome-express, pinke-international, qiancheng-supply-chain, risen-international, rq-logistics, ruiqi-supply-chain, ruixin-logistics, shangtong-freight, shenshijie, shouwangzhe, shuangjia-supply-chain, siwey-express, siyunda, sl56, smb-express, snt-global, starglobal, suchen-logistics, suny-international, sutongda, sxg-express, taihuan-international, tangge-international, thjex, tianjie-express, tuozhouda, txexpress, ub-cab, usniuku, uto, wanshuntong, wanyou-international, wanyuntong, weisa-international, westlink, winsky, xiangzhixing-supply-chain, xingtong-jiyun, xingye-international, xinkunpeng, xinshida-international, xintong-international, xyd-logistics, yangbaoguo, ydm, yiding-international, yihong-technology, yinghe-international, yingmeida, yinuo-supply-chain, yiwu-nanyang, youda-international, youpin-logistics, youtai-international, youtu-express, yto-express-kz, yueto, yundi-international, yunfeng-express, yuns-express, yunteng-daotong, yunxi-international, zeji-international, zhema, zhencheng-international, zhenyun-international, zhongfei-international, zhongta-logistics, zhongtai-jiayun, zhongyida-international, zu-express
do $migration$
declare
  ids constant text[] := array['banyan-logistics', 'baoshihang', 'cargo-friend', 'cnor', 'esther-shipping', 'faxit', 'gke-logistics', 'hha-logistics', 'hhx-logistics', 'huahaiyun', 'hualiangang', 'huanyi-tongda', 'huifeng-jiyun', 'huiyunda', 'imx-logis', 'ips-zhihui', 'j-and-t-la', 'jefiy', 'jf-logistics', 'jieshuntong', 'jihuotong', 'jinhui-express', 'jiuwei-international', 'jiyun-cross-border', 'jwtnl', 'kintetsu-ls', 'kokusai-express', 'kongfu-express', 'kuaiyueda', 'leisheng-international', 'liubei-logistics', 'luhaikong', 'maichuang-international', 'mailian-supply-chain', 'okawa-express', 'pchome-express', 'pinke-international', 'qiancheng-supply-chain', 'risen-international', 'rq-logistics', 'ruiqi-supply-chain', 'ruixin-logistics', 'shangtong-freight', 'shenshijie', 'shouwangzhe', 'shuangjia-supply-chain', 'siwey-express', 'siyunda', 'sl56', 'smb-express', 'snt-global', 'starglobal', 'suchen-logistics', 'suny-international', 'sutongda', 'sxg-express', 'taihuan-international', 'tangge-international', 'thjex', 'tianjie-express', 'tuozhouda', 'txexpress', 'ub-cab', 'usniuku', 'uto', 'wanshuntong', 'wanyou-international', 'wanyuntong', 'weisa-international', 'westlink', 'winsky', 'xiangzhixing-supply-chain', 'xingtong-jiyun', 'xingye-international', 'xinkunpeng', 'xinshida-international', 'xintong-international', 'xyd-logistics', 'yangbaoguo', 'ydm', 'yiding-international', 'yihong-technology', 'yinghe-international', 'yingmeida', 'yinuo-supply-chain', 'yiwu-nanyang', 'youda-international', 'youpin-logistics', 'youtai-international', 'youtu-express', 'yto-express-kz', 'yueto', 'yundi-international', 'yunfeng-express', 'yuns-express', 'yunteng-daotong', 'yunxi-international', 'zeji-international', 'zhema', 'zhencheng-international', 'zhenyun-international', 'zhongfei-international', 'zhongta-logistics', 'zhongtai-jiayun', 'zhongyida-international', 'zu-express'];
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

insert into public.applied_migrations (name) values ('20261209232000_register_carriers_catalog_tier_e') on conflict do nothing;
