-- Let a parcel of Evri, J&T Express Germany or DHL eCommerce Netherlands keep its delivery postcode, with which these
-- carriers name the shop or locker where it waits. Constraints and functions are extended in place, on
-- 20261222190500_trunkrs_postcode, the last that defined them. Applied before the scraper release that asks for it.
-- Database gate: inputs added evri-uk: postcode, validator internationalPostcode, optional, pattern ^(?:[Gg][Ii][Rr]|[A-PR-UWYZa-pr-uwyz](?:[0-9][0-9A-HJKPSTUWa-hjkpstuw]?|[A-HK-Ya-hk-y][0-9][0-9ABEHMNPRVWXYabehmnprvwxy]?)) ?[0-9][ABD-HJLNP-UW-Zabd-hjlnp-uw-z]{2}$
-- Database gate: inputs added dhl-ecommerce-nl: postcode, validator internationalPostcode, optional, pattern ^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \-][A-Za-z0-9]+)*$
-- Database gate: inputs added j-and-t-de: postcode, validator germanyPostcode, optional, pattern ^[0-9]{5}$

do $migration$
declare
  signature text;
  definition text;
  carrier_name text;
  german text;
  -- The carriers whose postcode has the international form, where it is normalized and where it is checked.
  international constant text := '''dpd-nl'', ''dpd-be'', ''dpd-group'')';
  -- Every carrier that takes a postcode at all.
  takers constant text := '''maersk-ecommerce'', ''trunkrs'')';
  carrier text;
  expression text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    -- create_owned_package names the carrier p_carrier; change_owned_package_carrier names it normalized_carrier.
    carrier_name := case when signature like 'public.create_owned_package(%' then 'p_carrier' else 'normalized_carrier' end;
    german := format('(%s in (''dpd-de'', ''rhenus-de'')', carrier_name);
    definition := pg_get_functiondef(signature::regprocedure);
    if (length(definition) - length(replace(definition, international, ''))) / length(international) <> 2
        or (length(definition) - length(replace(definition, takers, ''))) / length(takers) <> 1
        or (length(definition) - length(replace(definition, german, ''))) / length(german) <> 1 then
      raise exception 'Delivery postcode checks changed in %', signature;
    end if;
    definition := replace(definition, international, left(international, -1) || ', ''evri-uk'', ''dhl-ecommerce-nl'')');
    definition := replace(definition, german, left(german, -1) || ', ''j-and-t-de'')');
    execute replace(definition, takers, left(takers, -1) || ', ''evri-uk'', ''dhl-ecommerce-nl'', ''j-and-t-de'')');
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_dpd_postcode_check';
  if expression is null then
    raise exception 'Constraint packages_dpd_postcode_check is missing';
  end if;
  foreach carrier in array array['evri-uk', 'dhl-ecommerce-nl', 'j-and-t-de'] loop
    if position(quote_literal(carrier) in expression) <> 0 then
      raise exception '% already in packages_dpd_postcode_check', carrier;
    end if;
  end loop;
  execute format('alter table public.packages drop constraint packages_dpd_postcode_check, add constraint packages_dpd_postcode_check check ((%s) or (%s)) not valid',
    expression, $condition$
      (carrier in ('evri-uk', 'dhl-ecommerce-nl')
        and char_length(dpd_postcode) between 3 and 12
        and dpd_postcode ~ '[0-9]'
        and dpd_postcode ~ '^[A-Z0-9]+([ -][A-Z0-9]+)*$')
      or (carrier = 'j-and-t-de' and dpd_postcode ~ '^[0-9]{5}$')$condition$);
end;
$migration$;

alter table public.packages validate constraint packages_dpd_postcode_check;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261224190000_pickup_point_postcodes') on conflict do nothing;
