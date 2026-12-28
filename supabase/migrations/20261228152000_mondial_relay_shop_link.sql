-- Accept Mondial Relay's tracking link that names the shop. Its tracker finds an 8-digit shipment with the shop's
-- brand and no postcode, so the scraper keeps such a link in one form,
-- https://www.mondialrelay.fr/suivi-de-colis/?codeMarque=<brand>&numeroExpedition=<number>, and asks for no postcode
-- beside it. Without either, an 8-digit shipment still needs its postcode.
-- The functions and the tracking URL constraint are extended in place.

do $migration$
declare
  link_anchor constant text := 'if normalized_url is not null and not (';
  shipment constant text := '^[0-9]{8}$';
  link_start constant text := '^https://www[.]mondialrelay[.]fr/suivi-de-colis/[?]codeMarque=[A-Za-z0-9]{2}&numeroExpedition=';
  signature text;
  definition text;
  carrier_name text;
  number_name text;
  postcode_anchor text;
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
    definition := pg_get_functiondef(signature::regprocedure);
    if position('mondialrelay[.]fr' in definition) <> 0 then
      raise exception 'Mondial Relay''s link already in %', signature;
    end if;
    if (length(definition) - length(replace(definition, link_anchor, ''))) / length(link_anchor) <> 1 then
      raise exception 'Tracking URL check changed in %', signature;
    end if;
    postcode_anchor := format('%s = ''mondial-relay'' and normalized_postcode is null and (', carrier_name);
    if (length(definition) - length(replace(definition, postcode_anchor, ''))) / length(postcode_anchor) <> 1 then
      raise exception 'Mondial Relay''s postcode check changed in %', signature;
    end if;
    definition := replace(definition, link_anchor, link_anchor || format($branch$
    (
      %1$s = 'mondial-relay'
      and %2$s ~ %3$L
      and normalized_url ~ (%4$L || %2$s || '$')
    )
    or$branch$, carrier_name, number_name, shipment, link_start));
    execute replace(definition, postcode_anchor,
      format('%s = ''mondial-relay'' and normalized_postcode is null and normalized_url is null and (', carrier_name));
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null then
    raise exception 'Constraint packages_tracking_url_check is missing';
  end if;
  if position('mondialrelay[.]fr' in expression) <> 0 then
    raise exception 'Mondial Relay''s link already in packages_tracking_url_check';
  end if;
  execute format('alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check ((%s) or (carrier = ''mondial-relay'' and tracking_url is not null and tracking_number ~ %L and tracking_url ~ (%L || tracking_number || ''$''))) not valid',
    expression, shipment, link_start);
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261228152000_mondial_relay_shop_link') on conflict do nothing;
