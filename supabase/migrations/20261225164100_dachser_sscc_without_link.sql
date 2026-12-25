-- Dachser answers for the SSCC on a label by the number alone, so a Dachser parcel with one is filed without a link:
-- eighteen digits, or twenty behind the 00 that opens them. Its other numbers still need the complete link.
-- Whoever keeps a shared parcel gets no link of its owner's: a copy with an SSCC stays with Dachser, any other is
-- still filed without a carrier.
-- The constraint and the functions are extended in place.
-- Database gate: inputs removed dachser: trackingUrl, validator dachserCapabilityUrl, required
-- Database gate: inputs added dachser: trackingUrl, validator dachserCapabilityUrl, required, for numbers matching ^(?!(?:00)?\d{18}$).*$

do $migration$
declare
  sscc constant text := '^(00)?[0-9]{18}$';
  signature text;
  definition text;
  carrier_name text;
  number_name text;
  before text;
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
    before := format('if %s = ''dachser'' and normalized_url is null then', carrier_name);
    if (length(definition) - length(replace(definition, before, ''))) / length(before) <> 1 then
      raise exception 'Dachser''s link check changed in %', signature;
    end if;
    execute replace(definition, before,
      format('if %s = ''dachser'' and normalized_url is null and %s !~ %L then', carrier_name, number_name, sscc));
  end loop;

  signature := 'public.claim_parcel_link(text,text,text,text,boolean,boolean)';
  definition := pg_get_functiondef(signature::regprocedure);
  before := '    -- Dachser and Temu orders cannot be filed without their private link.
    case when not key_holder and source.carrier in (''dachser'', ''temu-order'') then ''unknown'' else source.carrier end,
';
  if (length(definition) - length(replace(definition, before, ''))) / length(before) <> 1 then
    raise exception 'The copy of a shared parcel changed in %', signature;
  end if;
  execute replace(definition, before, format(
    '    -- Temu orders cannot be filed without their private link, nor Dachser''s parcels but by their SSCC.
    case when not key_holder
      and (source.carrier = ''temu-order'' or (source.carrier = ''dachser'' and source.tracking_number !~ %L))
      then ''unknown'' else source.carrier end,
', sscc));

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null then
    raise exception 'Constraint packages_tracking_url_check is missing';
  end if;
  if position(sscc in expression) <> 0 then
    raise exception 'Dachser''s SSCC already in packages_tracking_url_check';
  end if;
  execute format('alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check ((%s) or (carrier = ''dachser'' and tracking_url is null and tracking_number ~ %L)) not valid',
    expression, sscc);
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261225164100_dachser_sscc_without_link') on conflict do nothing;
