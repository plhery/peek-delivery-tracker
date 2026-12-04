-- Undo of a same-parcel merge after a leg link. When the delivery leg holds the merge and took the other parcel's email
-- note, the link kept that note and dropped the earlier leg's, and Undo then gave the note back to the other parcel: the
-- linked parcel was left with none. The link now keeps the earlier leg's note in the merge, and Undo puts it on the
-- linked parcel. A Live Activity token that went on with the kept parcel comes back with Undo only while it still
-- exists: Undo no longer re-inserts one the server deleted when its Live Activity ended.
do $migration$
declare
  link_definition text := pg_get_functiondef('public.link_package_tracking(uuid,uuid)'::regprocedure);
  undo_definition text := pg_get_functiondef('private.undo_same_parcel_merge(uuid)'::regprocedure);
  link_declare constant text := '  notes_stay boolean;
';
  link_notes constant text := '  notes_stay := exists (select 1 from public.package_email_notes as kept where kept.package_id = p_delivery_id);
';
  link_snapshot constant text := '    || case when carries and notes_stay then jsonb_build_object(''email_note_moved'', false) else ''{}''::jsonb end
  where kept_id = p_delivery_id;';
  undo_note constant text := '  if (saved ->> ''email_note_moved'')::boolean then
    update public.package_email_notes set package_id = absorbed.id where package_id = kept.id;
  end if;
';
  undo_attached constant text := '  for attached in select key, value from jsonb_each(saved -> ''attached'') loop
    perform private.restore_rows(attached.key::regclass, attached.value);
  end loop;';
begin
  if (length(link_definition) - length(replace(link_definition, link_declare, ''))) / length(link_declare) <> 1
      or (length(link_definition) - length(replace(link_definition, link_notes, ''))) / length(link_notes) <> 1
      or (length(link_definition) - length(replace(link_definition, link_snapshot, ''))) / length(link_snapshot) <> 1 then
    raise exception 'public.link_package_tracking is not the function this migration changes';
  end if;
  if (length(undo_definition) - length(replace(undo_definition, undo_note, ''))) / length(undo_note) <> 1
      or (length(undo_definition) - length(replace(undo_definition, undo_attached, ''))) / length(undo_attached) <> 1 then
    raise exception 'private.undo_same_parcel_merge is not the function this migration changes';
  end if;

  link_definition := replace(link_definition, link_declare, link_declare || '  dropped_note jsonb;
');
  link_definition := replace(link_definition, link_notes, link_notes || '  dropped_note := (select to_jsonb(dropped) from public.package_email_notes as dropped where dropped.package_id = p_original_id);
');
  -- The delivery leg's own merge took the other parcel's note: Undo gives that note back, and the earlier leg's, which
  -- the link drops, waits in the merge for the linked parcel.
  link_definition := replace(link_definition, link_snapshot, '    || case when carries and notes_stay then jsonb_build_object(''email_note_moved'', false)
      when not carries and dropped_note is not null and coalesce((snapshot ->> ''email_note_moved'')::boolean, false)
        then jsonb_build_object(''kept_email_note'', dropped_note)
      else ''{}''::jsonb end
  where kept_id = p_delivery_id;');
  execute link_definition;

  undo_definition := replace(undo_definition, undo_note, undo_note || '  -- The earlier leg''s note a leg link kept in the merge, now that the kept parcel''s went back.
  perform private.restore_rows(''public.package_email_notes'', case when jsonb_typeof(saved -> ''kept_email_note'') = ''object''
    then jsonb_build_array((saved -> ''kept_email_note'') || jsonb_build_object(''package_id'', kept.id)) end);
');
  -- A token that went on with the kept parcel came back above while it still exists; one the server deleted since, when
  -- its Live Activity ended, stays deleted.
  undo_definition := replace(undo_definition, undo_attached, '  for attached in select key, value from jsonb_each(saved -> ''attached'') loop
    perform private.restore_rows(attached.key::regclass, case when attached.key = ''public.live_activity_update_tokens''
      then (select coalesce(jsonb_agg(token), ''[]'') from jsonb_array_elements(attached.value) as token
        where not coalesce(saved -> ''tokens'', ''[]'') ? (token ->> ''id''))
      else attached.value end);
  end loop;');
  execute undo_definition;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261204191500_merge_undo_keeps_email_notes_and_ended_activities') on conflict do nothing;
