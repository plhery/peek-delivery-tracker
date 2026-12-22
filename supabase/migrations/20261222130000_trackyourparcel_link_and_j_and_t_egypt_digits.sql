-- Let a Maersk eCommerce parcel keep what TrackYourParcel's page opens it with: the shop's link, or the delivery
-- postcode for TrackYourParcel's own numbers. The scraper keeps the link in one of two forms, with the reference
-- (KC) and the shop's code (AN), and the signature (HASH) when the shop sends one, or with the delivery country, the
-- reference (orderref) and the postcode; the reference is the parcel's number, in its own letter case and hyphens.
-- J&T Express Egypt's parcels keep the last four digits of a phone, which their tracker asks before it shows the scans.
-- Constraints and functions are extended in place. The phone digits constraint builds on
-- 20261217190000_optional_phone_digits_and_steadfast_link, the last that defined it.
-- Database gate: inputs added j-and-t-eg: phoneDigits, validator phoneLastFour, optional, pattern ^[0-9]{4}$
-- Database gate: inputs added maersk-ecommerce: postcode, validator internationalPostcode, optional, for numbers matching ^TYP[A-Z]{3}[A-Z0-9]\d{8}$, pattern ^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \-][A-Za-z0-9]+)*$
-- Database gate: inputs added maersk-ecommerce: trackingUrl, validator trackYourParcelUrl, optional, for numbers matching ^(?!1M(?=[A-Z0-9]{0,6}[A-Z])[A-Z0-9]{7}\d{10}$|1MSPX[A-Z]{3}\d{18}$)[A-Z0-9]{4,40}$
-- Database gate: canonicalInputs added j-and-t-eg phone: 1234
-- Database gate: canonicalInputs added maersk-ecommerce link: https://www.trackyourparcel.eu/?KC=Test-0001ab&AN=TESTSHOP01
-- Database gate: canonicalInputs added maersk-ecommerce link: https://www.trackyourparcel.eu/?KC=Test-0001ab&AN=TESTSHOP01&HASH=0123456789abcdef0123456789abcdef01234567
-- Database gate: canonicalInputs added maersk-ecommerce link: https://www.trackyourparcel.eu/?country=GBR&orderref=TYPTESA00000001&postcode=ZZ99+9ZZ
-- Database gate: canonicalInputs added maersk-ecommerce postcode: ZZ99 9ZZ

alter table public.packages
  drop constraint if exists packages_phone_digits_check,
  add constraint packages_phone_digits_check check (
    phone_digits is null or (
      phone_digits ~ '^[0-9]{4}$'
      and carrier in ('j-and-t-mx', 'j-and-t-cn', 'swiftx', 'idexpress', 'buffalo-ex', 'ghn', 'j-and-t-eg')
    )
  );

do $migration$
declare
  url_anchor constant text := 'if normalized_url is not null and not (';
  link constant text := '^https://www[.]trackyourparcel[.]eu/[?](KC=[A-Za-z0-9-]{4,40}&AN=[A-Za-z0-9]{6,20}(&HASH=[A-Fa-f0-9]{40})?'
    || '|country=[A-Z]{3}&orderref=[A-Za-z0-9-]{4,40}&postcode=[A-Z0-9]+([+-][A-Z0-9]+)*)$';
  reference constant text := '[?&](?:KC|orderref)=([A-Za-z0-9-]{4,40})&';
  own_number constant text := '^TYP[A-Z]{3}[A-Z0-9][0-9]{8}$';
  signature text;
  definition text;
  carrier_name text;
  number_name text;
  asked text;
  refused text;
  others constant text := '''rhenus-de'', ''dpd-nl'', ''dpd-be'', ''dpd-group'')';
  constraint_name text;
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
    -- Canpar's branches are the model: a postcode for some of the carrier's numbers only.
    asked := format('or (%s = ''canpar'' and %s ~ ''^[CDKLSUXZ][0-9]{8,20}$''))', carrier_name, number_name);
    refused := format('or (%s = ''canpar'' and %s !~ ''^[CDKLSUXZ][0-9]{8,20}$'' and normalized_postcode is not null)', carrier_name, number_name);
    definition := pg_get_functiondef(signature::regprocedure);
    if position('trackyourparcel' in definition) <> 0 then
      raise exception 'TrackYourParcel link already in %', signature;
    end if;
    if (length(definition) - length(replace(definition, url_anchor, ''))) / length(url_anchor) <> 1 then
      raise exception 'Tracking URL check changed in %', signature;
    end if;
    if (length(definition) - length(replace(definition, asked, ''))) / length(asked) <> 2
        or (length(definition) - length(replace(definition, refused, ''))) / length(refused) <> 1
        or (length(definition) - length(replace(definition, others, ''))) / length(others) <> 1 then
      raise exception 'Delivery postcode checks changed in %', signature;
    end if;
    definition := replace(definition, asked, left(asked, -1) || format(' or (%s = ''maersk-ecommerce'' and %s ~ %L))', carrier_name, number_name, own_number));
    definition := replace(definition, refused, refused || format(E'\n      or (%s = ''maersk-ecommerce'' and %s !~ %L and normalized_postcode is not null)', carrier_name, number_name, own_number));
    definition := replace(definition, others, left(others, -1) || ', ''maersk-ecommerce'')');
    execute replace(definition, url_anchor, url_anchor || format($branch$
    (
      %1$s = 'maersk-ecommerce'
      and char_length(normalized_url) <= 4096
      and normalized_url ~ %3$L
      and upper(replace(substring(normalized_url from %4$L), '-', '')) = %2$s
    )
    or$branch$, carrier_name, number_name, link, reference));
  end loop;

  foreach constraint_name in array array['packages_tracking_url_check', 'packages_dpd_postcode_check'] loop
    select pg_get_expr(conbin, conrelid) into expression
    from pg_constraint
    where conrelid = 'public.packages'::regclass and conname = constraint_name;
    if expression is null then
      raise exception 'Constraint % is missing', constraint_name;
    end if;
    if position('maersk-ecommerce' in expression) <> 0 then
      raise exception 'Maersk eCommerce already in %', constraint_name;
    end if;
    execute format('alter table public.packages drop constraint %1$I, add constraint %1$I check ((%2$s) or (%3$s)) not valid', constraint_name, expression,
      case constraint_name
        when 'packages_tracking_url_check' then format($condition$
          carrier = 'maersk-ecommerce'
          and tracking_url is not null
          and char_length(tracking_url) <= 4096
          and tracking_url ~ %1$L
          and upper(replace(substring(tracking_url from %2$L), '-', '')) = tracking_number$condition$, link, reference)
        else format($condition$
          carrier = 'maersk-ecommerce'
          and tracking_number ~ %1$L
          and char_length(dpd_postcode) between 3 and 12
          and dpd_postcode ~ '[0-9]'
          and dpd_postcode ~ '^[A-Z0-9]+([ -][A-Z0-9]+)*$'$condition$, own_number)
      end);
  end loop;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261222130000_trackyourparcel_link_and_j_and_t_egypt_digits') on conflict do nothing;
