-- Registers 69 airline cargo services and 22 container lines that tracking aggregators list and that the
-- scraper adds to its catalog with universal providers only. The constraint and the functions are extended
-- in place, the new ids before 'intl-post' whatever carrier a migration last added.
-- Database gate: carriers added aeroflot-cargo, aeromexico-cargo, air-cambodia-cargo, air-canada-cargo, air-china-cargo, air-dolomiti-cargo, air-france-klm-cargo, air-hong-kong, air-india-cargo, air-koryo-cargo, air-new-zealand-cargo, air-nostrum-cargo, air-seychelles-cargo, air-tahiti-cargo, air-tindi-cargo, akkon-lines, allied-air, apg-airlines, asl-airlines-ireland, austrian-airlines-cargo, azerbaijan-airlines-cargo, badr-airlines-cargo, bahri, batik-air-cargo, batik-air-malaysia-cargo, boliviana-de-aviacion-cargo, braathens-regional-airlines-cargo, camair-co-cargo, carpatair-cargo, cebu-pacific-cargo, china-eastern-cargo, cnc-line, cosco-shipping-air, coyne-airways, croatia-airlines-cargo, cubana-cargo, dongyoung-shipping, eastern-airlines-cargo, etihad-cargo, fesco, flyone-cargo, grimaldi-lines, gulf-air-cargo, hi-fly-cargo, interasia-lines, iran-air-cargo, iran-airtour-cargo, iran-aseman-cargo, jeju-air-cargo, jinjiang-shipping, kambara-kisen, kanway-line, km-malta-airlines-cargo, lao-airlines-cargo, lion-air-cargo, lucky-air-cargo, luxair-cargo, macs-shipping, malaysia-airlines-cargo, mariana-express-lines, minsheng-shipping, mng-airlines-cargo, nippon-cargo-airlines, nordwind-airlines-cargo, nouvelair-cargo, pan-continental-shipping, pan-ocean, pegas-fly-cargo, philippine-airlines-cargo, philippine-span-asia-carrier, poste-air-cargo, privilege-style-cargo, qantas-cargo, regional-container-lines, samudera-shipping-line, scat-airlines-cargo, shandong-airlines-cargo, singapore-airlines-cargo, sinotrans-container-lines, taag-cargo, taicang-container-lines, tassili-airlines-cargo, tote-maritime, tui-airways-cargo, tuifly-cargo, united-airlines-cargo, utair-cargo, volga-dnepr, wideroe-cargo, yto-cargo-airlines, zhonggu-shipping
do $migration$
declare
  ids constant text[] := array['aeroflot-cargo', 'aeromexico-cargo', 'air-cambodia-cargo', 'air-canada-cargo', 'air-china-cargo', 'air-dolomiti-cargo', 'air-france-klm-cargo', 'air-hong-kong', 'air-india-cargo', 'air-koryo-cargo', 'air-new-zealand-cargo', 'air-nostrum-cargo', 'air-seychelles-cargo', 'air-tahiti-cargo', 'air-tindi-cargo', 'akkon-lines', 'allied-air', 'apg-airlines', 'asl-airlines-ireland', 'austrian-airlines-cargo', 'azerbaijan-airlines-cargo', 'badr-airlines-cargo', 'bahri', 'batik-air-cargo', 'batik-air-malaysia-cargo', 'boliviana-de-aviacion-cargo', 'braathens-regional-airlines-cargo', 'camair-co-cargo', 'carpatair-cargo', 'cebu-pacific-cargo', 'china-eastern-cargo', 'cnc-line', 'cosco-shipping-air', 'coyne-airways', 'croatia-airlines-cargo', 'cubana-cargo', 'dongyoung-shipping', 'eastern-airlines-cargo', 'etihad-cargo', 'fesco', 'flyone-cargo', 'grimaldi-lines', 'gulf-air-cargo', 'hi-fly-cargo', 'interasia-lines', 'iran-air-cargo', 'iran-airtour-cargo', 'iran-aseman-cargo', 'jeju-air-cargo', 'jinjiang-shipping', 'kambara-kisen', 'kanway-line', 'km-malta-airlines-cargo', 'lao-airlines-cargo', 'lion-air-cargo', 'lucky-air-cargo', 'luxair-cargo', 'macs-shipping', 'malaysia-airlines-cargo', 'mariana-express-lines', 'minsheng-shipping', 'mng-airlines-cargo', 'nippon-cargo-airlines', 'nordwind-airlines-cargo', 'nouvelair-cargo', 'pan-continental-shipping', 'pan-ocean', 'pegas-fly-cargo', 'philippine-airlines-cargo', 'philippine-span-asia-carrier', 'poste-air-cargo', 'privilege-style-cargo', 'qantas-cargo', 'regional-container-lines', 'samudera-shipping-line', 'scat-airlines-cargo', 'shandong-airlines-cargo', 'singapore-airlines-cargo', 'sinotrans-container-lines', 'taag-cargo', 'taicang-container-lines', 'tassili-airlines-cargo', 'tote-maritime', 'tui-airways-cargo', 'tuifly-cargo', 'united-airlines-cargo', 'utair-cargo', 'volga-dnepr', 'wideroe-cargo', 'yto-cargo-airlines', 'zhonggu-shipping'];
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

insert into public.applied_migrations (name) values ('20261213120000_register_carriers_catalog_tier_f_batch2') on conflict do nothing;
