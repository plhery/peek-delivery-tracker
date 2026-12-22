-- A scan from after "Mark as delivered" takes the mark away when it is stored (drop_overtaken_delivered_marks). A merge
-- and a leg link move the other parcel's scans instead, which that never saw: a marked parcel kept its mark over a newer
-- scan and was checked no more, and the other parcel's mark was lost. The later of the two marks now goes with the
-- parcel while no scan is dated and stored after it, and Undo gives the other parcel's back to it.
create function private.standing_delivered_mark(p_package_id uuid, p_mark timestamptz)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select p_mark where not exists (
    select 1 from public.tracking_events as scan
    where scan.package_id = p_package_id and scan.occurred_at > p_mark and scan.created_at > p_mark
      and public.is_scan_row(coalesce(scan.provider_event_id, ''), scan.raw_data)
  )
$$;
revoke all on function private.standing_delivered_mark(uuid, timestamptz) from public, anon, authenticated;
comment on function private.standing_delivered_mark(uuid, timestamptz) is
  'The owner''s delivered mark, or null once a scan of the parcel is dated and stored after it.';

do $migration$
declare
  change record;
  definition text;
begin
  for change in
    select * from (values
      (1, 'private.merge_same_parcel(uuid,uuid,text,jsonb)',
'    shop_name = coalesce(kept.shop_name, absorbed.shop_name),
',
'    marked_delivered_at = private.standing_delivered_mark(kept.id, greatest(kept.marked_delivered_at, absorbed.marked_delivered_at)),
    shop_name = coalesce(kept.shop_name, absorbed.shop_name),
'),
      (2, 'private.merge_same_parcel(uuid,uuid,text,jsonb)',
'      ''shop_name'', kept.shop_name, ',
'      ''marked_delivered_at'', kept.marked_delivered_at, ''shop_name'', kept.shop_name, '),
      (3, 'private.undo_same_parcel_merge(uuid)',
'    shop_name = case when saved -> ''kept'' ? ''shop_name''',
'    marked_delivered_at = case when saved -> ''kept'' ? ''marked_delivered_at'' and marked_delivered_at = absorbed.marked_delivered_at
      then private.standing_delivered_mark(kept.id, (saved #>> ''{kept,marked_delivered_at}'')::timestamptz) else marked_delivered_at end,
    shop_name = case when saved -> ''kept'' ? ''shop_name'''),
      (4, 'public.link_package_tracking(uuid,uuid)',
'    shop_name = coalesce(delivery.shop_name, original.shop_name),
',
'    marked_delivered_at = private.standing_delivered_mark(p_delivery_id, greatest(original.marked_delivered_at, delivery.marked_delivered_at)),
    shop_name = coalesce(delivery.shop_name, original.shop_name),
'),
      (5, 'public.link_package_tracking(uuid,uuid)',
'      || case when snapshot -> ''kept'' ? ''shop_name'' then',
'      || case when snapshot -> ''kept'' ? ''marked_delivered_at'' then jsonb_build_object(''marked_delivered_at'',
        greatest((snapshot #>> ''{kept,marked_delivered_at}'')::timestamptz, other.marked_delivered_at)) else ''{}''::jsonb end
      || case when snapshot -> ''kept'' ? ''shop_name'' then')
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

insert into public.applied_migrations (name) values ('20261222003200_merges_keep_the_delivered_mark') on conflict do nothing;
