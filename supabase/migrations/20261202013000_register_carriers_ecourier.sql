-- Registers 64 North American couriers tracked on their own accounts of e-Courier's classic
-- tracker, the platform ProMed Delivery's tracker runs on.
-- The constraint and the functions are extended in place, the new ids before 'intl-post' whatever
-- carrier a migration last added.
-- Database gate: carriers added 1-800-courier, 5th-dimension-logistix, a1-sameday, allied-couriers-and-logistics, am-plus-services, ampm-courier, apollo-messenger-service, angelsxpress, a-t-delivery, atlas-express-courier, a-truck-express, bee-line-delivery-service, big-tex-delivery-service, blue-marble-global-services, bright-delivery-service, bullet-courier, capitol-express-and-warehousing, cardinal-messenger, chicago-messenger-service, courier-now, couriernet, crosstown-courier-service, direct-couriers-inc, direct-rush, distribution-solution, dedicated-logistic-solutions, dmc-logistics, derochers-trucking-and-courier-services, expert-delivery-services, eastern-medical-courier, erc-delivery-service, eveready-express, ews-logistics, expak-logistics, expedient-logistics, expressit-delivery, first-delivery-and-logistics, ftl-express, fusion-logistics, granite-state-shuttle-service, hotline-delivery-systems, interstate-express-messenger-service, indy-stealth-logistics, mercury-service, mms-courier, nale-logistics-and-expedite, next-day-express, on-time-messenger-service, penn-star-transport, power-house-courier, prestige-delivery-service, prestige-expeditors, primetime-delivery-and-warehouse, priority-dispatch, gold-cross-courier, reliable-delivery, river-city-rush, route-messengers-of-pennsylvania, rush-247-courier, supreme-systems, transporters-logistics, velox-express, waltco, washington-express
do $migration$
declare
  ids constant text[] := array[
    '1-800-courier', '5th-dimension-logistix', 'a1-sameday', 'allied-couriers-and-logistics',
    'am-plus-services', 'ampm-courier', 'apollo-messenger-service', 'angelsxpress', 'a-t-delivery',
    'atlas-express-courier', 'a-truck-express', 'bee-line-delivery-service', 'big-tex-delivery-service',
    'blue-marble-global-services', 'bright-delivery-service', 'bullet-courier',
    'capitol-express-and-warehousing', 'cardinal-messenger', 'chicago-messenger-service', 'courier-now',
    'couriernet', 'crosstown-courier-service', 'direct-couriers-inc', 'direct-rush', 'distribution-solution',
    'dedicated-logistic-solutions', 'dmc-logistics', 'derochers-trucking-and-courier-services',
    'expert-delivery-services', 'eastern-medical-courier', 'erc-delivery-service', 'eveready-express',
    'ews-logistics', 'expak-logistics', 'expedient-logistics', 'expressit-delivery',
    'first-delivery-and-logistics', 'ftl-express', 'fusion-logistics', 'granite-state-shuttle-service',
    'hotline-delivery-systems', 'interstate-express-messenger-service', 'indy-stealth-logistics',
    'mercury-service', 'mms-courier', 'nale-logistics-and-expedite', 'next-day-express',
    'on-time-messenger-service', 'penn-star-transport', 'power-house-courier', 'prestige-delivery-service',
    'prestige-expeditors', 'primetime-delivery-and-warehouse', 'priority-dispatch', 'gold-cross-courier',
    'reliable-delivery', 'river-city-rush', 'route-messengers-of-pennsylvania', 'rush-247-courier',
    'supreme-systems', 'transporters-logistics', 'velox-express', 'waltco', 'washington-express'
  ];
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

insert into public.applied_migrations (name) values ('20261202013000_register_carriers_ecourier') on conflict do nothing;
