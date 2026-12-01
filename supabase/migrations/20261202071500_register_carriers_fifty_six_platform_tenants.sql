-- Registers 56 Chinese forwarders tracked on their own Hualei, GInfo, Kingtrans and rtb56 tenants.
-- The constraint and the functions are extended in place, the new ids before 'intl-post' whatever
-- carrier a migration last added.
-- Database gate: carriers added aoxing-international, arbat-logistics, baishida-tong, bison-logistics, cangyang-international, changanda-international, chaoma-international, chenghang-international, chuanhe-international, dingshang-technology, fengda-international, flying-leopards-express, global-speed-link, gonggong-supply-chain, haitaoke, hsdex, huaxi-express, huayoutong, huiganwu-supply-chain, jasing-express, jiasu-supply-chain, jiatu-international, jinchi-supply-chain, jiudingtong, juding-international, kuaixun-supply-chain, langteng-supply-chain, leiyu-international, longmao-international, lousheng-international, mingyang-xingju, ouyaxing, owi56, pinsheng-international, prospera-fortis, qianyi-logistics, qimeng-international, safida, shennanxing, shoplazza-logistics, silk56, sinolinx, tengshun-supply-chain, tuojie-supply-chain, wanguoda, xiangxiangda, xintianyun, yichengtong, yisu-supply-chain, youhui-supply-chain, youxin-supply-chain, yuanhong-supply-chain, yuhong-international, yulida-international, yunhuotong, yunsu-supply-chain
do $migration$
declare
  ids constant text[] := array['aoxing-international', 'arbat-logistics', 'baishida-tong', 'bison-logistics', 'cangyang-international', 'changanda-international', 'chaoma-international', 'chenghang-international', 'chuanhe-international', 'dingshang-technology', 'fengda-international', 'flying-leopards-express', 'global-speed-link', 'gonggong-supply-chain', 'haitaoke', 'hsdex', 'huaxi-express', 'huayoutong', 'huiganwu-supply-chain', 'jasing-express', 'jiasu-supply-chain', 'jiatu-international', 'jinchi-supply-chain', 'jiudingtong', 'juding-international', 'kuaixun-supply-chain', 'langteng-supply-chain', 'leiyu-international', 'longmao-international', 'lousheng-international', 'mingyang-xingju', 'ouyaxing', 'owi56', 'pinsheng-international', 'prospera-fortis', 'qianyi-logistics', 'qimeng-international', 'safida', 'shennanxing', 'shoplazza-logistics', 'silk56', 'sinolinx', 'tengshun-supply-chain', 'tuojie-supply-chain', 'wanguoda', 'xiangxiangda', 'xintianyun', 'yichengtong', 'yisu-supply-chain', 'youhui-supply-chain', 'youxin-supply-chain', 'yuanhong-supply-chain', 'yuhong-international', 'yulida-international', 'yunhuotong', 'yunsu-supply-chain'];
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

insert into public.applied_migrations (name) values ('20261202071500_register_carriers_fifty_six_platform_tenants') on conflict do nothing;
