-- Two parcels that are legs of one journey join into the delivery leg's, which kept its own stage whatever the earlier
-- leg had read. A parcel DPD Poland had delivered joined the one Speedy still had out for delivery, and Speedy refused
-- every check: it stayed "Out for delivery" for good. An earlier leg delivered or returned by a scan newer than all of
-- the delivery leg's now gives the joined parcel its stage, status line and time, as an answered check does with the
-- earlier carrier's end (`earlierLead` in trackingSync.ts): only once the delivery carrier has moved the parcel past its
-- acceptance, since a first carrier also "delivers" to the next. A later scan of the delivery carrier moves it on.
do $migration$
declare
  change record;
  definition text;
begin
  for change in
    select * from (values
      (1, 'public.link_package_tracking(uuid,uuid)',
'  dropped_note jsonb;
begin',
'  dropped_note jsonb;
  ends boolean := false;
  summary constant text[] := array[''status'', ''current_stage'', ''current_stage_source'', ''last_status_text'', ''provider_code'',
    ''last_update'', ''last_update_local'', ''timezone'', ''delivered_at'', ''delivery_followed_until''];
begin'),
      (2, 'public.link_package_tracking(uuid,uuid)',
'  -- Keep the delivery carrier''s copy of an event if both trackers supplied it, with
',
'  -- The earlier leg read the parcel''s end, by a scan newer than all of the delivery leg''s: the joined parcel says so.
  ends := original.current_stage in (''delivered'', ''returned'')
    and delivery.current_stage not in (''pending'', ''registered'', ''accepted'', ''delivered'', ''returned'')
    and coalesce((select max(scan.occurred_at) from public.tracking_events as scan
        where scan.package_id = p_original_id and scan.stage = original.current_stage
          and public.is_scan_row(coalesce(scan.provider_event_id, ''''), scan.raw_data))
      > (select max(scan.occurred_at) from public.tracking_events as scan
        where scan.package_id = p_delivery_id and public.is_scan_row(coalesce(scan.provider_event_id, ''''), scan.raw_data)), false);

  -- Keep the delivery carrier''s copy of an event if both trackers supplied it, with
'),
      (3, 'public.link_package_tracking(uuid,uuid)',
'    label = combined_label,
',
'    label = combined_label,
    current_stage = case when ends then original.current_stage else delivery.current_stage end,
    last_status_text = case when ends then original.last_status_text else delivery.last_status_text end,
'),
      (4, 'public.link_package_tracking(uuid,uuid)',
'    carrier_data = coalesce(delivery.carrier_data, ''{}''::jsonb) || carried ||',
'    carrier_data = case when ends then (coalesce(delivery.carrier_data, ''{}''::jsonb) - summary)
        || (select coalesce(jsonb_object_agg(entry.key, entry.value), ''{}''::jsonb)
          from jsonb_each(original.carrier_data) as entry where entry.key = any (summary))
      else coalesce(delivery.carrier_data, ''{}''::jsonb) end || carried ||')
    ) as changes (step, target, was, becomes) order by step
  loop
    -- Each fragment is changed where it is, once: a function that has changed since is not changed blindly.
    definition := pg_get_functiondef(change.target::regprocedure);
    if (length(definition) - length(replace(definition, change.was, ''))) / length(change.was) <> 1 then
      raise exception '% is not the function this migration changes (step %)', change.target, change.step;
    end if;
    execute replace(definition, change.was, change.becomes);
  end loop;
end $migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223110000_joined_legs_keep_the_delivery') on conflict do nothing;
