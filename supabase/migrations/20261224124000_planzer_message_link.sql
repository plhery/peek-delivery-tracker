-- Let a Planzer parcel keep the link in Planzer's own message, whose token shows the shop the parcel waits at or the
-- recipient's address. The scraper keeps the page with the shipment's number and the token alone. The shipment is the
-- parcel's number, the second half of a reference and shipment written as one number, or, beside a parcel number (91…),
-- a number of its own, which Planzer's reply ties to the parcel. A shared shipment keeps the link it always had.
-- Constraints and functions are extended in place.
-- Database gate: inputs added planzer: trackingUrl, validator planzerDeliveryUrl, optional, for numbers matching ^(?!99990\d{8}$)\d{4,22}$
-- Database gate: canonicalInputs added planzer link: https://tracking.app.planzer.ch/delivery/info?deliveryNumber=61000001&t=a000synthetic-token-0
-- Database gate: canonicalInputs added planzer link: https://tracking.app.planzer.ch/delivery/info?deliveryNumber=61000002&t=synthetic%2Ftoken%2B%3D

do $migration$
declare
  url_anchor constant text := 'if normalized_url is not null and not (';
  link constant text := '^https://tracking[.]app[.]planzer[.]ch/delivery/info[?]deliveryNumber=[0-9]{4,22}&t=([A-Za-z0-9._*-]|%[0-9A-F]{2})+$';
  shipment constant text := '[?]deliveryNumber=([0-9]+)&';
  belongs constant text := $sql$
      and (
        substring(%1$s from %4$L) = %2$s
        or (%2$s ~ '^[0-9]{5}0[0-9]{9}$' and substring(%1$s from %4$L) = ltrim(substr(%2$s, 6), '0'))
        or (%2$s ~ '^91[0-9]{18,20}$' and substring(%1$s from %4$L) ~ '^[0-9]{6,10}$')
      )$sql$;
  signature text;
  definition text;
  carrier_name text;
  number_name text;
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
    if position('app[.]planzer[.]ch' in definition) <> 0 then
      raise exception 'Planzer message link already in %', signature;
    end if;
    if (length(definition) - length(replace(definition, url_anchor, ''))) / length(url_anchor) <> 1 then
      raise exception 'Tracking URL check changed in %', signature;
    end if;
    execute replace(definition, url_anchor, url_anchor || format($branch$
    (
      %2$s = 'planzer'
      and char_length(normalized_url) <= 4096
      and normalized_url ~ %1$L$branch$, link, carrier_name)
      || format(belongs, 'normalized_url', number_name, null, shipment) || $branch$
    )
    or$branch$);
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null then
    raise exception 'Constraint packages_tracking_url_check is missing';
  end if;
  if position('app[.]planzer[.]ch' in expression) <> 0 then
    raise exception 'Planzer message link already in packages_tracking_url_check';
  end if;
  execute format('alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check ((%1$s) or (%2$s)) not valid',
    expression, format($condition$
      carrier = 'planzer'
      and tracking_url is not null
      and char_length(tracking_url) <= 4096
      and tracking_url ~ %1$L$condition$, link) || format(belongs, 'tracking_url', 'tracking_number', null, shipment));
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261224124000_planzer_message_link') on conflict do nothing;
