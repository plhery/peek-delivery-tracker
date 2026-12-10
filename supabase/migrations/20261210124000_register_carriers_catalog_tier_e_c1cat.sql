-- Registers 99 carriers tracking aggregators list that the scraper adds to its catalog with universal
-- providers and no adapter of their own: Chinese forwarders, airline cargo lines, and couriers, hauliers,
-- forwarders, store networks and postal operators elsewhere.
-- The constraint and the functions are extended in place, the new ids before 'intl-post' whatever
-- carrier a migration last added.
-- Database gate: carriers added abeexp, acs-worldwide-express, aegean-air-cargo, aercaribe-cargo, afl-logistics, aflow, air-austral-cargo, air-baltic-cargo, air-burkina, air-caledonie, air-class, air-cote-divoire, air-macau-cargo, air-mauritius, air-menzies, air-moldova, air-premia-cargo, air-serbia, air-tanzania-cargo, air-vanuatu, airlink-cargo, ana-cargo, aqrum, aus-express, bahrain-post, bal-container-line, bangkok-airways-cargo, barbados-post, barsan, bird-system, blowhorn, boxfleet, brouwer-logistics, buge-logistics, bulk-group, canadian-north, capital-express, cargogate, caribbean-airlines-cargo, cayman-airways, chht, cn56, cntoin, condor-cargo, congo-airways, connected-logistics, courier-express-uk, dlx-international, east-west-courier, edaycome, ekol, el-al-cargo, els, eteen, excellence-global-logistics, finnair-cargo, gbtechnology, guangliyuan-logistics, hhy-express, hilife, hos-exp, hotsin-cargo, huahang-jiyun, ibc-airways, j-plus-global-express, jal-cargo, japo-transport, kaigen-logistics, kwai-bon, la-huo-express, mas-air, mx-56, oman-air-cargo, pafeite-logistics, pia-cargo, pickupp-my, pickupp-tw, porter-express, qingniao-supply-chain, royal-air-maroc-cargo, rsa-global, servientrega-ecuador, shenzhen-beila, sinoair, sky-airline-cargo, smartwings-cargo, south-african-airways-cargo, sprintpack, ssd-express, sunnyway-international, suyitong, taishi-freight, tuowei-tianhai, vietjet-air-cargo, vietnam-airlines-cargo, worldwide-logistics, yangcheng-international, yibai-supply-chain, yusen-logistics
do $migration$
declare
  ids constant text[] := array['abeexp', 'acs-worldwide-express', 'aegean-air-cargo', 'aercaribe-cargo', 'afl-logistics', 'aflow', 'air-austral-cargo', 'air-baltic-cargo', 'air-burkina', 'air-caledonie', 'air-class', 'air-cote-divoire', 'air-macau-cargo', 'air-mauritius', 'air-menzies', 'air-moldova', 'air-premia-cargo', 'air-serbia', 'air-tanzania-cargo', 'air-vanuatu', 'airlink-cargo', 'ana-cargo', 'aqrum', 'aus-express', 'bahrain-post', 'bal-container-line', 'bangkok-airways-cargo', 'barbados-post', 'barsan', 'bird-system', 'blowhorn', 'boxfleet', 'brouwer-logistics', 'buge-logistics', 'bulk-group', 'canadian-north', 'capital-express', 'cargogate', 'caribbean-airlines-cargo', 'cayman-airways', 'chht', 'cn56', 'cntoin', 'condor-cargo', 'congo-airways', 'connected-logistics', 'courier-express-uk', 'dlx-international', 'east-west-courier', 'edaycome', 'ekol', 'el-al-cargo', 'els', 'eteen', 'excellence-global-logistics', 'finnair-cargo', 'gbtechnology', 'guangliyuan-logistics', 'hhy-express', 'hilife', 'hos-exp', 'hotsin-cargo', 'huahang-jiyun', 'ibc-airways', 'j-plus-global-express', 'jal-cargo', 'japo-transport', 'kaigen-logistics', 'kwai-bon', 'la-huo-express', 'mas-air', 'mx-56', 'oman-air-cargo', 'pafeite-logistics', 'pia-cargo', 'pickupp-my', 'pickupp-tw', 'porter-express', 'qingniao-supply-chain', 'royal-air-maroc-cargo', 'rsa-global', 'servientrega-ecuador', 'shenzhen-beila', 'sinoair', 'sky-airline-cargo', 'smartwings-cargo', 'south-african-airways-cargo', 'sprintpack', 'ssd-express', 'sunnyway-international', 'suyitong', 'taishi-freight', 'tuowei-tianhai', 'vietjet-air-cargo', 'vietnam-airlines-cargo', 'worldwide-logistics', 'yangcheng-international', 'yibai-supply-chain', 'yusen-logistics'];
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

insert into public.applied_migrations (name) values ('20261210124000_register_carriers_catalog_tier_e_c1cat') on conflict do nothing;
