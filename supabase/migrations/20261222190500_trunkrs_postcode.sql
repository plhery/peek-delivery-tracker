-- Let a Trunkrs parcel keep its delivery postcode, which Trunkrs' own tracker asks before it shows one of its nine-digit
-- numbers. Constraints and functions are extended in place, on 20261222130000_trackyourparcel_link_and_j_and_t_egypt_digits,
-- the last that defined them.
-- Database gate: inputs added trunkrs: postcode, validator internationalPostcode, optional, for numbers matching ^\d{9}$, pattern ^[1-9][0-9]{3}(?: ?[A-Za-z]{2})?$
-- Database gate: canonicalInputs added trunkrs postcode: 1000ZZ

do $migration$
declare
  signature text;
  definition text;
  carrier_name text;
  number_name text;
  asked text;
  refused text;
  others constant text := '''dpd-group'', ''maersk-ecommerce'')';
  own_number constant text := '^[0-9]{9}$';
  expression text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    -- create_owned_package names the carrier p_carrier and the number normalized_tracking;
    -- change_owned_package_carrier names them normalized_carrier and tracking_number.
    if signature like 'public.create_owned_package(%' then
      carrier_name := 'p_carrier';
      number_name := 'normalized_tracking';
    else
      carrier_name := 'normalized_carrier';
      number_name := 'tracking_number';
    end if;
    -- Maersk eCommerce's branches are the model: a postcode for some of the carrier's numbers only.
    asked := format('or (%s = ''maersk-ecommerce'' and %s ~ ''^TYP[A-Z]{3}[A-Z0-9][0-9]{8}$''))', carrier_name, number_name);
    refused := format('or (%s = ''maersk-ecommerce'' and %s !~ ''^TYP[A-Z]{3}[A-Z0-9][0-9]{8}$'' and normalized_postcode is not null)', carrier_name, number_name);
    definition := pg_get_functiondef(signature::regprocedure);
    if position(format('%s = ''trunkrs''', carrier_name) in definition) <> 0 then
      raise exception 'Trunkrs postcode already in %', signature;
    end if;
    if (length(definition) - length(replace(definition, asked, ''))) / length(asked) <> 2
        or (length(definition) - length(replace(definition, refused, ''))) / length(refused) <> 1
        or (length(definition) - length(replace(definition, others, ''))) / length(others) <> 1 then
      raise exception 'Delivery postcode checks changed in %', signature;
    end if;
    definition := replace(definition, asked, left(asked, -1) || format(' or (%s = ''trunkrs'' and %s ~ %L))', carrier_name, number_name, own_number));
    definition := replace(definition, refused, refused || format(E'\n      or (%s = ''trunkrs'' and %s !~ %L and normalized_postcode is not null)', carrier_name, number_name, own_number));
    execute replace(definition, others, left(others, -1) || ', ''trunkrs'')');
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_dpd_postcode_check';
  if expression is null then
    raise exception 'Constraint packages_dpd_postcode_check is missing';
  end if;
  if position('trunkrs' in expression) <> 0 then
    raise exception 'Trunkrs already in packages_dpd_postcode_check';
  end if;
  execute format('alter table public.packages drop constraint packages_dpd_postcode_check, add constraint packages_dpd_postcode_check check ((%s) or (%s)) not valid',
    expression, format($condition$
      carrier = 'trunkrs'
      and tracking_number ~ %L
      and char_length(dpd_postcode) between 3 and 12
      and dpd_postcode ~ '[0-9]'
      and dpd_postcode ~ '^[A-Z0-9]+([ -][A-Z0-9]+)*$'$condition$, own_number));
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261222190500_trunkrs_postcode') on conflict do nothing;
