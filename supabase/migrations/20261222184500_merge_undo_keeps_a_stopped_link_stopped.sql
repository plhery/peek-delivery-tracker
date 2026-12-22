-- A merge of two shared parcels stops the absorbed parcel's link, and Undo shared it again whatever the owner had done
-- since: one who had stopped sharing the parcel had a live link again, with its alerts, and was not told. It is now
-- shared again only while the link that stayed at the merge is still shared. The alerts of a link that stays stopped
-- don't come back, as when its owner stops it.
do $migration$
declare
  change record;
  definition text;
begin
  for change in
    select * from (values
      (1,
'  update public.parcel_links set shared = true, stopped_at = null
  where package_id = absorbed.id and not shared and id::text in (select jsonb_array_elements_text(saved -> ''stopped_links''));
',
'  update public.parcel_links as stopped set shared = true, stopped_at = null
  where stopped.package_id = absorbed.id and not stopped.shared
    and stopped.id::text in (select jsonb_array_elements_text(saved -> ''stopped_links''))
    and exists (
      select 1 from public.parcel_links as stayed
      where stayed.package_id = kept.id and stayed.created_by = stopped.created_by and stayed.shared
        and stayed.created_at <= merged_row.merged_at
    );
'),
      (2,
'  perform private.restore_rows(''public.parcel_link_alerts'', saved -> ''removed_alerts'');
',
'  perform private.restore_rows(''public.parcel_link_alerts'',
    (select coalesce(jsonb_agg(alert), ''[]'') from jsonb_array_elements(saved -> ''removed_alerts'') alert
      join public.parcel_links as link on link.id = alert ->> ''link_id'' and link.shared));
')
    ) as changes (step, was, becomes) order by step
  loop
    -- Each fragment is changed where it is, once: a function that has changed since is not changed blindly.
    definition := pg_get_functiondef('private.undo_same_parcel_merge(uuid)'::regprocedure);
    if (length(definition) - length(replace(definition, change.was, ''))) / length(change.was) <> 1 then
      raise exception 'private.undo_same_parcel_merge(uuid) is not the function this migration changes (step %)', change.step;
    end if;
    execute replace(definition, change.was, change.becomes);
  end loop;
end $migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261222184500_merge_undo_keeps_a_stopped_link_stopped') on conflict do nothing;
