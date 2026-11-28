-- What a forwarded email says about its parcel that the parcel's page doesn't: the items, a pickup or locker code, a
-- return's days or code, and the shop's order number beside them, read by the server's rules
-- (src/server/inboundEmail/emailNote.ts) when the email names exactly one parcel the account follows. It is kept apart
-- from the owner's note: the owner reads it under its own token, removes it, or turns it off for the account's
-- address. A removed one keeps no text and stays removed, so a later email doesn't bring it back. It goes with the
-- parcel or the account, and two legs keep one. Nothing here reaches a link: parcel_link_view lists its columns.

alter table private.inbound_mailboxes add column email_notes boolean not null default true;

create or replace function private.inbound_mailbox_json(mailbox private.inbound_mailboxes)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'token', mailbox.token,
    'created_at', mailbox.created_at,
    'used_today', coalesce((
      select counted.used from private.inbound_mail_days counted
      where counted.user_id = mailbox.user_id and counted.day = (now() at time zone 'UTC')::date
    ), 0),
    'last_mail_at', mailbox.last_mail_at,
    'last_result', mailbox.last_result,
    'last_added', mailbox.last_added,
    'recent', mailbox.recent,
    'notify_added', mailbox.notify_added,
    'email_notes', mailbox.email_notes,
    'confirmation_code', case when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_code end,
    'confirmation_link', case when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_link end,
    'confirmation_at', case when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_at end
  );
$$;
revoke all on function private.inbound_mailbox_json(private.inbound_mailboxes) from public, anon, authenticated;

-- Switches the notes from emails on or off. Answers the mailbox, or NULL for an account without an address.
create function public.set_inbound_mailbox_email_notes(p_user_id uuid, p_on boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved private.inbound_mailboxes;
begin
  if p_on is null then
    raise exception 'Invalid choice' using errcode = '22023';
  end if;
  update private.inbound_mailboxes set email_notes = p_on where user_id = p_user_id returning * into saved;
  if not found then
    return null;
  end if;
  return private.inbound_mailbox_json(saved);
end;
$$;
revoke all on function public.set_inbound_mailbox_email_notes(uuid, boolean) from public, anon, authenticated;
grant execute on function public.set_inbound_mailbox_email_notes(uuid, boolean) to service_role;

create table public.package_email_notes (
  package_id uuid primary key references public.packages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  note jsonb not null check (jsonb_typeof(note) = 'object' and octet_length(note::text) <= 4000),
  removed boolean not null default false,
  updated_at timestamptz not null default now()
);
create index package_email_notes_user_id_idx on public.package_email_notes (user_id);
alter table public.package_email_notes enable row level security;
create policy "select own email notes" on public.package_email_notes
  for select to authenticated
  using (user_id = auth.uid() and not removed);
revoke all on public.package_email_notes from public, anon, authenticated;
grant select on public.package_email_notes to authenticated;
grant all on public.package_email_notes to service_role;
comment on table public.package_email_notes is
  'What a forwarded email says about its parcel (items, a pickup code, a return), read by rules; removed ones keep no text.';

-- The server writes what an email said, merged with what the parcel had. False when the parcel isn't the account's,
-- the account turned notes from emails off, or the owner removed the parcel's.
create function public.set_package_email_note(p_user_id uuid, p_package_id uuid, p_note jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_note is null or jsonb_typeof(p_note) <> 'object' or octet_length(p_note::text) > 4000 then
    raise exception 'Invalid email note' using errcode = '22023';
  end if;
  if not exists (select 1 from public.packages where id = p_package_id and user_id = p_user_id)
      or not coalesce((select mailbox.email_notes from private.inbound_mailboxes mailbox where mailbox.user_id = p_user_id), false) then
    return false;
  end if;
  insert into public.package_email_notes as stored (package_id, user_id, note)
  values (p_package_id, p_user_id, p_note)
  on conflict (package_id) do update set note = excluded.note, updated_at = now()
  where not stored.removed;
  return found;
end;
$$;
revoke all on function public.set_package_email_note(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.set_package_email_note(uuid, uuid, jsonb) to service_role;

-- The owner removes what the emails said on its parcel: the text goes, and later emails add none. False when the
-- parcel is not the caller's.
create function public.remove_package_email_note(p_package_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null then
    raise exception 'A sign-in is required' using errcode = '42501';
  end if;
  if not exists (select 1 from public.packages where id = p_package_id and user_id = actor_id) then
    return false;
  end if;
  insert into public.package_email_notes as stored (package_id, user_id, note, removed)
  values (p_package_id, actor_id, '{}'::jsonb, true)
  on conflict (package_id) do update set note = '{}'::jsonb, removed = true, updated_at = now();
  return true;
end;
$$;
revoke all on function public.remove_package_email_note(uuid) from public, anon;
grant execute on function public.remove_package_email_note(uuid) to authenticated;

-- Linking a parcel's two legs keeps what the emails said on either.
create or replace function public.link_package_tracking(p_original_id uuid, p_delivery_id uuid)
returns uuid
language plpgsql
set search_path = pg_catalog
as $$
declare
  original public.packages;
  delivery public.packages;
  combined_label text;
begin
  if p_original_id = p_delivery_id then
    raise exception 'Choose two different parcels' using errcode = '22023';
  end if;
  perform id from public.sync_jobs where package_id in (p_original_id, p_delivery_id) order by id for update;
  perform id from public.packages where id in (p_original_id, p_delivery_id) order by id for update;
  select * into original from public.packages where id = p_original_id;
  select * into delivery from public.packages where id = p_delivery_id;
  if original.id is null and delivery.carrier_data->>'original_package_id' = p_original_id::text then
    return p_delivery_id; -- Safe retry after a completed link.
  end if;
  if original.id is null or delivery.id is null then
    raise exception 'Parcel not found' using errcode = '22023';
  end if;
  if original.user_id is distinct from delivery.user_id or original.user_id is null then
    raise exception 'Parcels must belong to the same account' using errcode = '22023';
  end if;
  if original.carrier_data ? 'original_package_id'
    or (original.carrier_data ? 'original_carrier' and original.carrier_data->>'original_carrier' <> original.carrier)
    or delivery.carrier_data ? 'original_carrier' then
    raise exception 'Parcel already has linked tracking' using errcode = '22023';
  end if;
  combined_label := concat_ws(' / ', nullif(btrim(original.label), ''), nullif(btrim(delivery.label), ''));
  if char_length(combined_label) > 80 then
    raise exception 'Combined parcel name exceeds 80 characters' using errcode = '22023';
  end if;

  -- Keep the delivery carrier's copy of an event if both trackers supplied it, with
  -- the receipts of either copy, so no channel announces the scan a second time.
  insert into public.push_deliveries (subscription_id, event_id, sent_at)
  select receipt.subscription_id, later.id, receipt.sent_at
  from public.tracking_events earlier
  join public.tracking_events later on later.package_id = p_delivery_id
    and later.provider_event_id = earlier.provider_event_id
  join public.push_deliveries receipt on receipt.event_id = earlier.id
  where earlier.package_id = p_original_id
  on conflict (subscription_id, event_id) do nothing;
  insert into public.native_push_deliveries (device_id, event_id, sent_at)
  select receipt.device_id, later.id, receipt.sent_at
  from public.tracking_events earlier
  join public.tracking_events later on later.package_id = p_delivery_id
    and later.provider_event_id = earlier.provider_event_id
  join public.native_push_deliveries receipt on receipt.event_id = earlier.id
  where earlier.package_id = p_original_id
  on conflict (device_id, event_id) do nothing;
  insert into public.parcel_link_alert_deliveries (alert_id, event_id, sent_at)
  select receipt.alert_id, later.id, receipt.sent_at
  from public.tracking_events earlier
  join public.tracking_events later on later.package_id = p_delivery_id
    and later.provider_event_id = earlier.provider_event_id
  join public.parcel_link_alert_deliveries receipt on receipt.event_id = earlier.id
  where earlier.package_id = p_original_id
  on conflict (alert_id, event_id) do nothing;
  delete from public.tracking_events earlier
  using public.tracking_events later
  where earlier.package_id = p_original_id and later.package_id = p_delivery_id
    and earlier.provider_event_id = later.provider_event_id;
  update public.tracking_events set package_id = p_delivery_id where package_id = p_original_id;

  update public.packages set
    label = combined_label,
    created_at = least(original.created_at, delivery.created_at),
    notifications_muted = original.notifications_muted or delivery.notifications_muted,
    email_muted = original.email_muted or delivery.email_muted,
    tracking_generation = gen_random_uuid(),
    carrier_data = coalesce(delivery.carrier_data, '{}'::jsonb) || jsonb_strip_nulls(jsonb_build_object(
      'original_package_id', original.id,
      'original_carrier', original.carrier,
      'original_tracking_number', original.tracking_number,
      'original_tracking_url', original.tracking_url,
      'active_tracking_carrier', delivery.carrier,
      'active_tracking_number', delivery.tracking_number,
      'sender_name', coalesce(original.carrier_data->>'sender_name', delivery.carrier_data->>'sender_name')
    ))
  where id = p_delivery_id;
  update public.sync_jobs set package_id = p_delivery_id where package_id = p_original_id;
  update public.tracking_sync_attempts set package_id = p_delivery_id where package_id = p_original_id;
  update public.delivery_emails set package_id = p_delivery_id
  where package_id = p_original_id
    and not exists (select 1 from public.delivery_emails where package_id = p_delivery_id);
  delete from public.parcel_link_alerts as alert
  using public.parcel_links as stopping
  where alert.link_id = stopping.id
    and stopping.package_id = p_original_id and stopping.created_by is not null and stopping.shared
    and exists (
      select 1 from public.parcel_links as kept
      where kept.package_id = p_delivery_id and kept.created_by = stopping.created_by and kept.shared
    );
  update public.parcel_links as stopping set shared = false, stopped_at = now()
  where stopping.package_id = p_original_id and stopping.created_by is not null and stopping.shared
    and exists (
      select 1 from public.parcel_links as kept
      where kept.package_id = p_delivery_id and kept.created_by = stopping.created_by and kept.shared
    );
  update public.parcel_links set package_id = p_delivery_id where package_id = p_original_id;
  -- The owner's notes join, the original's first, and the files go with the parcel.
  insert into public.package_notes as kept (package_id, user_id, body)
  select p_delivery_id, note.user_id, note.body
  from public.package_notes as note
  where note.package_id = p_original_id
  on conflict (package_id) do update
    set body = case when kept.body = excluded.body then kept.body
      else regexp_replace(left(excluded.body || E'\n\n' || kept.body, 1000), '[[:space:]]+$', '') end,
      updated_at = now();
  update public.package_files set package_id = p_delivery_id where package_id = p_original_id;
  -- What the emails said goes along when the delivery leg has none of its own, or the owner removed neither.
  update public.package_email_notes set package_id = p_delivery_id
  where package_id = p_original_id
    and not exists (select 1 from public.package_email_notes as kept where kept.package_id = p_delivery_id);
  delete from public.packages where id = p_original_id;
  return p_delivery_id;
end;
$$;

revoke all on function public.link_package_tracking(uuid, uuid) from public, anon, authenticated;
grant execute on function public.link_package_tracking(uuid, uuid) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261128190000_email_notes') on conflict do nothing;
