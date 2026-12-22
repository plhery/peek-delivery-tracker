-- A merge or a leg link kept the parcel's name, notes and files, but not where it was bought: the shop's name, the
-- carrier's number read on the shop's page, and the shop's order link with the stage it gave were deleted with the
-- parcel that joined the other, and the link itself a day later, once no parcel pointed to it. They now go with the
-- parcel, unless the one that stays has its own; the link and its stage go together. Undo of a merge gives them back to
-- the parcel they came from, and leaves a shop the owner named since. A merge from before this kept none: its Undo
-- changes no shop.
do $migration$
declare
  change record;
  definition text;
begin
  for change in
    select * from (values
      (1, 'private.merge_same_parcel(uuid,uuid,text,jsonb)',
'    email_muted = kept.email_muted or absorbed.email_muted,
',
'    email_muted = kept.email_muted or absorbed.email_muted,
    shop_name = coalesce(kept.shop_name, absorbed.shop_name),
    shop_number = coalesce(kept.shop_number, absorbed.shop_number),
    (shop_wait_id, shop_stage, shop_stage_at) = (
      select page.shop_wait_id, page.shop_stage, page.shop_stage_at from public.packages as page
      where page.id = case when kept.shop_wait_id is null and absorbed.shop_wait_id is not null then absorbed.id else kept.id end),
'),
      (2, 'private.merge_same_parcel(uuid,uuid,text,jsonb)',
'''notifications_muted'', kept.notifications_muted, ''email_muted'', kept.email_muted)',
'''notifications_muted'', kept.notifications_muted, ''email_muted'', kept.email_muted,
      ''shop_name'', kept.shop_name, ''shop_number'', kept.shop_number, ''shop_wait_id'', kept.shop_wait_id,
      ''shop_stage'', kept.shop_stage, ''shop_stage_at'', kept.shop_stage_at)'),
      (3, 'private.undo_same_parcel_merge(uuid)',
'      then (saved #>> ''{kept,email_muted}'')::boolean else email_muted end,
',
'      then (saved #>> ''{kept,email_muted}'')::boolean else email_muted end,
    shop_name = case when saved -> ''kept'' ? ''shop_name'' and shop_name = absorbed.shop_name
      then saved #>> ''{kept,shop_name}'' else shop_name end,
    shop_number = case when saved -> ''kept'' ? ''shop_number'' and shop_number = absorbed.shop_number
      then saved #>> ''{kept,shop_number}'' else shop_number end,
'),
      (4, 'private.undo_same_parcel_merge(uuid)',
'  insert into private.parcels_kept_apart (first_id, second_id)
',
'  -- The order link that came with the other parcel goes back with it, and the kept parcel has the one it had.
  if saved -> ''kept'' ? ''shop_wait_id'' and kept.shop_wait_id = absorbed.shop_wait_id
      and saved #>> ''{kept,shop_wait_id}'' is distinct from absorbed.shop_wait_id::text then
    update public.packages set
      shop_wait_id = (select page.id from public.shop_waits as page where page.id = (saved #>> ''{kept,shop_wait_id}'')::uuid),
      shop_stage = saved #>> ''{kept,shop_stage}'',
      shop_stage_at = (saved #>> ''{kept,shop_stage_at}'')::timestamptz
    where id = kept.id;
  end if;
  insert into private.parcels_kept_apart (first_id, second_id)
'),
      (5, 'public.link_package_tracking(uuid,uuid)',
'    email_muted = original.email_muted or delivery.email_muted,
',
'    email_muted = original.email_muted or delivery.email_muted,
    shop_name = coalesce(delivery.shop_name, original.shop_name),
    shop_number = coalesce(delivery.shop_number, original.shop_number),
    (shop_wait_id, shop_stage, shop_stage_at) = (
      select page.shop_wait_id, page.shop_stage, page.shop_stage_at from public.packages as page
      where page.id = case when delivery.shop_wait_id is null and original.shop_wait_id is not null then original.id else delivery.id end),
'),
      (6, 'public.link_package_tracking(uuid,uuid)',
'      ''email_muted'', coalesce((snapshot #>> ''{kept,email_muted}'')::boolean, false) or other.email_muted))
',
'      ''email_muted'', coalesce((snapshot #>> ''{kept,email_muted}'')::boolean, false) or other.email_muted)
      || case when snapshot -> ''kept'' ? ''shop_name'' then jsonb_build_object(
        ''shop_name'', coalesce(snapshot #>> ''{kept,shop_name}'', other.shop_name),
        ''shop_number'', coalesce(snapshot #>> ''{kept,shop_number}'', other.shop_number)) else ''{}''::jsonb end
      || case when snapshot -> ''kept'' ? ''shop_wait_id'' and snapshot #>> ''{kept,shop_wait_id}'' is null and other.shop_wait_id is not null
        then jsonb_build_object(''shop_wait_id'', other.shop_wait_id, ''shop_stage'', other.shop_stage, ''shop_stage_at'', other.shop_stage_at)
        else ''{}''::jsonb end)
')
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

insert into public.applied_migrations (name) values ('20261222003000_merges_keep_the_shop') on conflict do nothing;
