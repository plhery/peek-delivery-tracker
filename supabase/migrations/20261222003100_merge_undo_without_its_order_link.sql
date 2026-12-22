-- Undo of a merge puts the other parcel's row back as it was, with the shop's order link it pointed to. A followed link
-- goes a day after its last parcel, so the row then named a link that is no more, and the missing key refused Undo for
-- good, and with it a leg link that undoes the earlier leg's merge. The parcel now comes back without that link.
do $migration$
declare
  definition text := pg_get_functiondef('private.undo_same_parcel_merge(uuid)'::regprocedure);
  restored constant text := '  insert into public.packages select (absorbed).*;
';
begin
  if (length(definition) - length(replace(definition, restored, ''))) / length(restored) <> 1 then
    raise exception 'private.undo_same_parcel_merge is not the function this migration changes';
  end if;
  execute replace(definition, restored, '  if not exists (select 1 from public.shop_waits as page where page.id = absorbed.shop_wait_id) then
    absorbed.shop_wait_id := null;
  end if;
' || restored);
end $migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261222003100_merge_undo_without_its_order_link') on conflict do nothing;
