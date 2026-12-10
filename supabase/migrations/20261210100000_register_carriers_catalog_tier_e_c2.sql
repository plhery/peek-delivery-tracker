-- Registers 149 carriers that tracking aggregators (17TRACK, ParcelsApp, TrackingMore, Ship24, Track123, AfterShip)
-- list and that the scraper adds to its catalog with universal providers and no adapter of their own: forwarders,
-- airline cargo lines, couriers and postal operators.
-- The constraint and the functions are extended in place, the new ids before 'intl-post' whatever
-- carrier a migration last added.
-- Database gate: carriers added africa-world-airlines, air-cairo, air-peace, aosutong, asky-airlines, blazesoar, bmv, corsair-cargo, dainifei, dominica-post, edi-jp, fengchi-international, fleetan, flyegypt, flying-fish-shipping, flynas, flywin-international, french-bee, fzex, gac, gallop, gangbao, georgian-airways-cargo, gexin-international, gig-kr, gosend, greatsell, gx-airlines, haijin-international, haotu-international, hengyun-supply-chain, hong-kong-global-logistics, hongfeng-supply-chain, hongshengda, hongyue-supply-chain, hst-groep, huaren-scm, hyw-logistics, icelandair-cargo, javit, jc-logistics, jet-f, jiatong-international, jiean-international, jingle-express, jusda, justin, kaimai-international, kaiqi-supply-chain, kam-air-cargo, kiitajat, kln, kpost, kuailv-international, lantumeng, laparkan, legx, lhd-logistics, linfox, longxin-logistics, loong-air-cargo, mahang-international, mai-cargo, mandarin-airlines-cargo, mbe-de, mbe-fr, mea-cargo, med-africa-logistics, messina-line, mingrui-international, msc-air-cargo, my-freighter, namsung-shipping, netlogix, newbee, nice-express, nor-lines, norse-atlantic-airways, norwegian-cargo, okay-airways-cargo, omniehub, orcargo, pandago, parcel-nl, pegasus-cargo, poomgo, precision-air-cargo, raya-airways, rich-mom, rixon-logistics, royal-brunei-cargo, ruijie-logistics, sanmusha, sas-cargo, sherpa, shopfans, sichuan-airlines-cargo, signia-logistics, sinotrans, sinotrans-south-china, sira-logistics, sitc, solomon-airlines-cargo, somon-air-cargo, sparqle, speed-dragon, speed-logistics-global, starlux-cargo, start-today, sterne, sunclass-airlines-cargo, supernova-airlines, suyoda, tamer-logistics, tanais-express, tianjin-airlines-cargo, toplink, transligue, transportes-ambientales, trinity-airways, tunisair-cargo, tvs-supply-chain, uber, uni-air, unihom, uniserve, unitedfly, urumqi-air, vox, vpd, weaving-x, welight, west-air, western-air-express, whizzar, wuchang-international, x-eagle, xfn, xingyuan-supply-chain, yueyang-international, yunhengda, yunshangfei, zeyu-supply-chain, zhengbo, zhiwei-international, zhongou-chen, zhoubotong, zto-cloud-warehouse, zuozhan-international
do $migration$
declare
  ids constant text[] := array['africa-world-airlines', 'air-cairo', 'air-peace', 'aosutong', 'asky-airlines', 'blazesoar', 'bmv', 'corsair-cargo', 'dainifei', 'dominica-post', 'edi-jp', 'fengchi-international', 'fleetan', 'flyegypt', 'flying-fish-shipping', 'flynas', 'flywin-international', 'french-bee', 'fzex', 'gac', 'gallop', 'gangbao', 'georgian-airways-cargo', 'gexin-international', 'gig-kr', 'gosend', 'greatsell', 'gx-airlines', 'haijin-international', 'haotu-international', 'hengyun-supply-chain', 'hong-kong-global-logistics', 'hongfeng-supply-chain', 'hongshengda', 'hongyue-supply-chain', 'hst-groep', 'huaren-scm', 'hyw-logistics', 'icelandair-cargo', 'javit', 'jc-logistics', 'jet-f', 'jiatong-international', 'jiean-international', 'jingle-express', 'jusda', 'justin', 'kaimai-international', 'kaiqi-supply-chain', 'kam-air-cargo', 'kiitajat', 'kln', 'kpost', 'kuailv-international', 'lantumeng', 'laparkan', 'legx', 'lhd-logistics', 'linfox', 'longxin-logistics', 'loong-air-cargo', 'mahang-international', 'mai-cargo', 'mandarin-airlines-cargo', 'mbe-de', 'mbe-fr', 'mea-cargo', 'med-africa-logistics', 'messina-line', 'mingrui-international', 'msc-air-cargo', 'my-freighter', 'namsung-shipping', 'netlogix', 'newbee', 'nice-express', 'nor-lines', 'norse-atlantic-airways', 'norwegian-cargo', 'okay-airways-cargo', 'omniehub', 'orcargo', 'pandago', 'parcel-nl', 'pegasus-cargo', 'poomgo', 'precision-air-cargo', 'raya-airways', 'rich-mom', 'rixon-logistics', 'royal-brunei-cargo', 'ruijie-logistics', 'sanmusha', 'sas-cargo', 'sherpa', 'shopfans', 'sichuan-airlines-cargo', 'signia-logistics', 'sinotrans', 'sinotrans-south-china', 'sira-logistics', 'sitc', 'solomon-airlines-cargo', 'somon-air-cargo', 'sparqle', 'speed-dragon', 'speed-logistics-global', 'starlux-cargo', 'start-today', 'sterne', 'sunclass-airlines-cargo', 'supernova-airlines', 'suyoda', 'tamer-logistics', 'tanais-express', 'tianjin-airlines-cargo', 'toplink', 'transligue', 'transportes-ambientales', 'trinity-airways', 'tunisair-cargo', 'tvs-supply-chain', 'uber', 'uni-air', 'unihom', 'uniserve', 'unitedfly', 'urumqi-air', 'vox', 'vpd', 'weaving-x', 'welight', 'west-air', 'western-air-express', 'whizzar', 'wuchang-international', 'x-eagle', 'xfn', 'xingyuan-supply-chain', 'yueyang-international', 'yunhengda', 'yunshangfei', 'zeyu-supply-chain', 'zhengbo', 'zhiwei-international', 'zhongou-chen', 'zhoubotong', 'zto-cloud-warehouse', 'zuozhan-international'];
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

insert into public.applied_migrations (name) values ('20261210100000_register_carriers_catalog_tier_e_c2') on conflict do nothing;
