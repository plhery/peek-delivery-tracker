-- Accept trans-o-flex's tracking link as optional parcel input. The scraper keeps it in one form,
-- https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=<number>, followed by the tracker's
-- type and, when the shipper's link carried them, the delivery postcode in zip and the house number in
-- streetno, which the tracker needs to show the shipment. The number in ref is the parcel's own.
-- The scraper also asks for the postcode and house number as separate inputs. The apps ask neither yet:
-- a carrier that needs an input they don't take keeps only its link (src/lib/carriers.ts), so the
-- database takes only the link until the apps ask for the house number.
-- The functions are extended in place, after 20261208124500_pickup_mtaani_link last extended their
-- tracking URL check, and the tracking URL constraint after that migration last defined it.
-- Database gate: inputs added trans-o-flex: postcode, validator swissOrFrancePostcode, optional, for numbers matching ^(?:\d{10}|\d{17}|(?!\d{17}49)\d{24})$, pattern ^[0-9]{4,5}$
-- Database gate: inputs added trans-o-flex: houseNumber, validator houseNumber, optional, for numbers matching ^(?:\d{10}|\d{17}|\d{24})$, pattern ^[0-9]{1,5}(?: ?[A-Za-z]{1,2})?(?: ?[-/] ?[0-9]{1,5}(?: ?[A-Za-z]{1,2})?)?$
-- Database gate: inputs added trans-o-flex: trackingUrl, validator transOFlexCapabilityUrl, optional, for numbers matching ^(?:\d{10}|\d{17}|\d{24})$

do $migration$
declare
  anchor constant text := 'if normalized_url is not null and not (';
  link constant text := '^https://www[.]trans-o-flex[.]com/sendungsverfolgung/tracking[?]ref=([0-9]{10}|[0-9]{17}|[0-9]{24})'
    || '(&type=(barcode|ref))?(&zip=[0-9]{4,5})?'
    || '(&streetno=[0-9]{1,5}([+]?[A-Za-z]{1,2})?([+]?(-|%2F)[+]?[0-9]{1,5}([+]?[A-Za-z]{1,2})?)?)?$';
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
    definition := pg_get_functiondef(signature::regprocedure);
    if (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 then
      raise exception 'Tracking URL check changed in %', signature;
    end if;
    if position('trans-o-flex[.]com' in definition) <> 0 then
      raise exception 'trans-o-flex link already in %', signature;
    end if;
    -- create_owned_package names the carrier p_carrier and the number normalized_tracking;
    -- change_owned_package_carrier names them normalized_carrier and tracking_number.
    if signature like 'public.create_owned_package(%' then
      carrier_name := 'p_carrier';
      number_name := 'normalized_tracking';
    else
      carrier_name := 'normalized_carrier';
      number_name := 'tracking_number';
    end if;
    execute replace(definition, anchor, anchor || format($branches$
    (
      %1$s = 'trans-o-flex'
      and char_length(normalized_url) <= 4096
      and normalized_url ~ %3$L
      and substring(normalized_url from '[?]ref=([0-9]+)') = %2$s
    )
    or$branches$, carrier_name, number_name, link));
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null then
    raise exception 'Tracking URL constraint missing';
  end if;
  if position('trans-o-flex' in expression) <> 0 then
    raise exception 'trans-o-flex link already in the tracking URL constraint';
  end if;
  execute 'alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check (('
    || expression
    || format($constraint$)
      or (
        carrier = 'trans-o-flex'
        and tracking_url is not null
        and char_length(tracking_url) <= 4096
        and tracking_url ~ %1$L
        and substring(tracking_url from '[?]ref=([0-9]+)') = tracking_number
      )) not valid$constraint$, link);
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261209231500_trans_o_flex_link') on conflict do nothing;
