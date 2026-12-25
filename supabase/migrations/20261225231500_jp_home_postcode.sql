-- Let a JP HOME parcel keep its delivery postcode, without which JP HOME shows no order. The constraint and the functions
-- are extended in place, on 20261224190000_pickup_point_postcodes, the last that changed these lists. Applied before the
-- scraper release that asks for it.
-- Database gate: inputs added jp-home: postcode, validator internationalPostcode, optional, pattern ^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \-][A-Za-z0-9]+)*$

do $migration$
declare
  signature text;
  definition text;
  -- The carriers whose postcode has the international form, where it is normalized and where it is checked.
  international constant text := '''dpd-group'', ''evri-uk'', ''dhl-ecommerce-nl'')';
  -- Every carrier that takes a postcode at all.
  takers constant text := '''evri-uk'', ''dhl-ecommerce-nl'', ''j-and-t-de'')';
  expression text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    if (length(definition) - length(replace(definition, international, ''))) / length(international) <> 2
        or (length(definition) - length(replace(definition, takers, ''))) / length(takers) <> 1 then
      raise exception 'Delivery postcode checks changed in %', signature;
    end if;
    definition := replace(definition, international, left(international, -1) || ', ''jp-home'')');
    execute replace(definition, takers, left(takers, -1) || ', ''jp-home'')');
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_dpd_postcode_check';
  if expression is null then
    raise exception 'Constraint packages_dpd_postcode_check is missing';
  end if;
  if position('''jp-home''' in expression) <> 0 then
    raise exception 'jp-home already in packages_dpd_postcode_check';
  end if;
  execute format('alter table public.packages drop constraint packages_dpd_postcode_check, add constraint packages_dpd_postcode_check check ((%s) or (%s)) not valid',
    expression, $condition$
      carrier = 'jp-home'
        and char_length(dpd_postcode) between 3 and 12
        and dpd_postcode ~ '[0-9]'
        and dpd_postcode ~ '^[A-Z0-9]+([ -][A-Z0-9]+)*$'$condition$);
end;
$migration$;

alter table public.packages validate constraint packages_dpd_postcode_check;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261225231500_jp_home_postcode') on conflict do nothing;
