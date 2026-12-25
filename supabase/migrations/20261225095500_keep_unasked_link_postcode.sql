-- A postcode the owner of a lookup gives for a carrier that could not be asked about it (docs/ROUTING.md, Postcodes on a
-- parcel link): it is kept, and the lookup's checks ask with it, as an account's answer is filed.
--
-- A parcel only this link follows takes it in place, filed under that carrier: its scans, from the providers that served
-- it, stay. One other lookups share stays as it is, and the link moves as file_parcel_link_postcode moves it. The try the
-- claim took stays counted either way: nobody has said yet whether the postcode is right. Answers as
-- file_parcel_link_postcode.
--
-- Apply this before deploying the server that uses it: the server before it never calls it.
create function public.keep_parcel_link_postcode(
  p_link_id text,
  p_owner_key_hash text,
  p_carrier text,
  p_dpd_postcode text,
  p_postcode_country text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_postcode text := nullif(btrim(coalesce(p_dpd_postcode, '')), '');
  normalized_country text := private.given_postcode_country(p_postcode_country);
  link public.parcel_links;
  previous public.packages;
  data jsonb;
begin
  if p_owner_key_hash is null or p_carrier is null or normalized_postcode is null then
    raise exception 'Invalid postcode filing' using errcode = '22023';
  end if;
  select parcel.tracking_number into previous.tracking_number
  from public.parcel_links as stored
  join public.packages as parcel on parcel.id = stored.package_id
  where stored.id = p_link_id and stored.owner_key_hash = p_owner_key_hash;
  if not found then return null; end if;

  -- Under the number's lock, as a lookup and a forgetting take it.
  perform private.lock_one_off_number(previous.tracking_number);
  select * into link from public.parcel_links
  where id = p_link_id and owner_key_hash = p_owner_key_hash
  for update;
  if not found or public.parcel_link_forget_at(link) <= now() then return null; end if;
  if (select count(*) from public.parcel_links where package_id = link.package_id) <> 1 then
    return public.file_parcel_link_postcode(p_link_id, p_owner_key_hash, p_carrier, p_dpd_postcode, p_postcode_country, true);
  end if;
  select * into previous from public.packages where id = link.package_id for update;
  if not private.waits_for_link_postcode(previous, p_carrier) then
    return jsonb_build_object('asked', false);
  end if;

  -- What the ask, and a refusal of the postcode before, left behind goes, with the carrier's wait.
  data := (coalesce(previous.carrier_data, '{}'::jsonb) - array['postcode_country', 'dpd_postcode_verified'])
    #- '{routing,input_needed}' #- '{routing,input_suggested}' #- '{routing,postcode_refused}' #- '{routing,next_check_at}'
    #- array['routing', 'failures', p_carrier]
    || private.postcode_country_data(normalized_postcode, normalized_country);
  if previous.carrier <> p_carrier then
    -- As a carrier change files it (change_owned_package_carrier): what an earlier leg left goes.
    data := data - array['active_tracking_carrier', 'active_tracking_number', 'swiss_post_ready', 'auto_changed_from',
      'auto_changed_to', 'auto_changed_at'];
  end if;
  if data #>> '{routing,confirmed_carrier}' = p_carrier then
    data := jsonb_set(data, '{routing,confirmed_postcode}', to_jsonb(normalized_postcode));
  end if;

  update public.sync_jobs
  set state = 'failed', completed_at = now(), lease_until = null,
      locked_by = null, dedupe_key = null,
      last_error = 'Superseded because the delivery postcode changed.'
  where package_id = previous.id and state in ('queued', 'running');
  update public.packages
  set carrier = p_carrier,
      -- The same carrier keeps the lookup's link; another one takes none of its inputs (packages_forget_phone_digits).
      tracking_url = case when previous.carrier = p_carrier then previous.tracking_url end,
      dpd_postcode = normalized_postcode, carrier_data = data,
      last_synced_at = null, sync_status = 'pending', sync_error = null
  where id = previous.id;
  if previous.carrier <> p_carrier then
    -- The carrier tells the scans the parcel already has in its own words: they are not news to the link's alerts.
    update public.parcel_link_alerts set created_at = now() where link_id = link.id;
  end if;

  return public.public_parcel(link.id, p_owner_key_hash)
    || jsonb_build_object('created', false, 'previous_forgotten', false);
end;
$$;
revoke all on function public.keep_parcel_link_postcode(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.keep_parcel_link_postcode(text, text, text, text, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261225095500_keep_unasked_link_postcode') on conflict do nothing;
