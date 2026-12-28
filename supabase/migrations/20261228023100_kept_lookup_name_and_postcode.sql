-- A lookup kept in an account that follows its number already gives that parcel its name when it has none, and no kept
-- lookup's link holds the delivery postcode of the device that made it: that device's key no longer reaches it.
-- A friend removed since can't read the other's nickname any more by opening the invitation they used.
-- The two functions are changed in place.
do $migration$
declare
  change record;
  definition text;
begin
  for change in
    select * from (values
      (
        'public.claim_parcel_link(text,text,text,text,boolean,boolean)', 2,
        $old$created_by = actor_id, owner_key_hash = null$old$,
        $new$created_by = actor_id, owner_key_hash = null, delivery_postcode = null, delivery_postcode_country = null$new$
      ),
      (
        'public.claim_parcel_link(text,text,text,text,boolean,boolean)', 1,
        $old$      delete from public.parcel_links where id = link.id;
$old$,
        $new$      delete from public.parcel_links where id = link.id;
      -- The name given on the device, as two parcels made one keep the name either has (private.merge_same_parcel).
      update public.packages set label = normalized_label
      where id = owned_id and btrim(label) = '' and normalized_label <> '';
$new$
      ),
      (
        'public.friends_action(text,text,boolean,boolean,text,uuid,boolean)', 2,
        $old$      select f.nickname into target_name from private.friend_invitation_receipts r
$old$,
        $new$      -- The sender's nickname is for their friends: one removed since the invitation was used has no name to read.
      select case when exists (
          select 1 from public.friend_connections
          where user_low = least(actor, r.sender_id) and user_high = greatest(actor, r.sender_id)
        ) then f.nickname end into target_name from private.friend_invitation_receipts r
$new$
      ),
      (
        'public.friends_action(text,text,boolean,boolean,text,uuid,boolean)', 2,
        $old$        if p_action = 'preview_invite' then
          return jsonb_build_object('previewNickname', target_name, 'invitationState', 'already_accepted');
$old$,
        $new$        if p_action = 'preview_invite' then
          if target_name is null then raise exception 'Invitation unavailable' using errcode = 'P0002'; end if;
          return jsonb_build_object('previewNickname', target_name, 'invitationState', 'already_accepted');
$new$
      )
    ) as changes(signature, times, old_text, new_text)
  loop
    definition := pg_get_functiondef(change.signature::regprocedure);
    if (length(definition) - length(replace(definition, change.old_text, ''))) / length(change.old_text) <> change.times then
      raise exception '% changed since this was written', change.signature;
    end if;
    execute replace(definition, change.old_text, change.new_text);
  end loop;
end;
$migration$;

update public.parcel_links set delivery_postcode = null, delivery_postcode_country = null
where created_by is not null and delivery_postcode is not null;

insert into public.applied_migrations (name) values ('20261228023100_kept_lookup_name_and_postcode') on conflict do nothing;
