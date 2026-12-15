-- GLS Germany finds a parcel by its Track ID, eight letters and digits with at least one letter or six letters, without
-- the delivery postcode, which stays optional for it; its other numbers still need one. Only the parcel functions'
-- required-postcode branch changes: other carrier branches, the packages constraint and function privileges are kept.
-- Database gate: inputs added gls-de: postcode, validator internationalPostcode, optional, for numbers matching ^(?:(?=[A-Z0-9]{8}$)(?=.*[A-Z])[A-Z0-9]{8}|[A-Z]{6})$, pattern ^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \-][A-Za-z0-9]+)*$
-- Database gate: inputs added gls-de: postcode, validator internationalPostcode, required, for numbers matching ^(?!(?:(?=[A-Z0-9]{8}$)(?=.*[A-Z])[A-Z0-9]{8}|[A-Z]{6})$).*$, pattern ^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \-][A-Za-z0-9]+)*$
-- Database gate: inputs removed gls-de: postcode, validator internationalPostcode, required, pattern ^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \-][A-Za-z0-9]+)*$

do $migration$
declare
  required_list text := $list$ in ('gls-de', 'gls-es', 'ids-logistik', 'packs', 'transmission', 'postmedia-parcel-services') and normalized_postcode is null)$list$;
  remaining_list text := $list$ in ('gls-es', 'ids-logistik', 'packs', 'transmission', 'postmedia-parcel-services') and normalized_postcode is null)$list$;
  signature text;
  carrier_name text;
  tracking_name text;
  branch text;
  definition text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    if signature like 'public.create_owned_package(%' then
      carrier_name := 'p_carrier';
      tracking_name := 'normalized_tracking';
    else
      carrier_name := 'normalized_carrier';
      tracking_name := 'tracking_number';
    end if;
    branch := carrier_name || required_list;
    definition := pg_get_functiondef(signature::regprocedure);
    if (length(definition) - length(replace(definition, branch, ''))) / length(branch) <> 1 then
      raise exception 'Required-postcode branch changed in %', signature;
    end if;
    execute replace(definition, branch, carrier_name || remaining_list
      || E'\n      or (' || carrier_name || ' = ''gls-de'' and normalized_postcode is null and not ('
      || tracking_name || ' ~ ''^([A-Z0-9]{8}|[A-Z]{6})$'' and ' || tracking_name || ' ~ ''[A-Z]''))');
  end loop;
end;
$migration$;

notify pgrst, 'reload schema';
insert into public.applied_migrations (name) values ('20261215131500_gls_de_track_id_postcode') on conflict do nothing;
