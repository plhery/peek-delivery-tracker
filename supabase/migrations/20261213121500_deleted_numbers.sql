-- A number its reader deleted for good is not added again by a forwarded email. Deleting a parcel for good
-- (delete_owned_package) keeps a hash of each number it answered to, the ones account_tracking_numbers matches, keyed
-- by the account so that one number gives another hash in each account. The email path asks account_deleted_numbers
-- before adding a number, and its log records the email as `deleted` when that is all it did. Adding by hand is
-- unaffected. A hash goes 90 days after the delete (forget_old_inbound_mail), or with the account.
--
-- Apply this before deploying the server that asks for deleted numbers and records `deleted`; the server before it
-- deletes parcels through the same function and records only the old outcomes.

create table private.deleted_numbers (
  user_id uuid not null references auth.users (id) on delete cascade,
  number_hash bytea not null check (octet_length(number_hash) = 32),
  deleted_at timestamptz not null default now(),
  primary key (user_id, number_hash)
);
create index deleted_numbers_deleted_at_idx on private.deleted_numbers (deleted_at);
alter table private.deleted_numbers enable row level security;
revoke all on private.deleted_numbers from public, anon, authenticated;
comment on table private.deleted_numbers is
  'Hashes of the numbers of parcels their owner deleted for good, keyed by the account, kept 90 days so that a forwarded email does not add them again. Never the number.';

create function private.deleted_number_hash(p_user_id uuid, p_number text)
returns bytea
language sql
immutable
set search_path = ''
as $$
  select pg_catalog.sha256(pg_catalog.convert_to(p_user_id::text || ':' || p_number, 'UTF8'));
$$;
revoke all on function private.deleted_number_hash(uuid, text) from public, anon, authenticated;

create or replace function public.delete_owned_package(p_package_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  owner constant uuid := auth.uid();
begin
  insert into private.deleted_numbers (user_id, number_hash)
  select distinct owner, private.deleted_number_hash(owner, number)
  from public.packages parcel
  cross join lateral (
    select unnest(array[
      parcel.tracking_number, parcel.carrier_data->>'original_tracking_number', parcel.carrier_data->>'merged_tracking_number',
      parcel.carrier_data->>'active_tracking_number', parcel.carrier_data->>'delivery_tracking_number'
    ]) as number
    union
    select unnest(array[twin.earlier, twin.later]) from public.package_twin_numbers twin
    where twin.package_id = parcel.id and twin.user_id = owner
  ) numbers
  where parcel.id = p_package_id and parcel.user_id = owner and numbers.number is not null and numbers.number <> ''
  on conflict (user_id, number_hash) do update set deleted_at = excluded.deleted_at;

  delete from public.packages
  where id = p_package_id
    and user_id = owner;

  return found;
end;
$$;
revoke all on function public.delete_owned_package(uuid) from public, anon;
grant execute on function public.delete_owned_package(uuid) to authenticated;
comment on function public.delete_owned_package(uuid) is
  'Permanently deletes one package and its tracking history for the signed-in owner, and remembers its numbers'' hashes for 90 days (private.deleted_numbers).';

-- The older delete of an archived parcel, which no server calls any more, remembers the numbers too.
create or replace function public.delete_owned_archived_package(p_package_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not exists (select 1 from public.packages where id = p_package_id and user_id = auth.uid() and archived_at is not null) then
    return false;
  end if;
  return public.delete_owned_package(p_package_id);
end;
$$;
revoke all on function public.delete_owned_archived_package(uuid) from public, anon;
grant execute on function public.delete_owned_archived_package(uuid) to authenticated;

-- The numbers among p_numbers that the account deleted for good in the last 90 days.
create function public.account_deleted_numbers(p_user_id uuid, p_numbers text[])
returns table (tracking_number text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct asked.number
  from unnest(p_numbers) as asked(number)
  join private.deleted_numbers deleted on deleted.user_id = p_user_id
    and deleted.number_hash = private.deleted_number_hash(p_user_id, asked.number)
  where asked.number is not null and asked.number <> ''
    and deleted.deleted_at > now() - interval '90 days';
$$;
revoke all on function public.account_deleted_numbers(uuid, text[]) from public, anon, authenticated;
grant execute on function public.account_deleted_numbers(uuid, text[]) to service_role;

create or replace function public.forget_old_inbound_mail()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  forgotten integer;
begin
  delete from private.inbound_mail_kept where received_at < now() - interval '30 days';
  get diagnostics forgotten = row_count;
  delete from private.deleted_numbers where deleted_at < now() - interval '90 days';
  return forgotten;
end;
$$;
revoke all on function public.forget_old_inbound_mail() from public, anon, authenticated;
grant execute on function public.forget_old_inbound_mail() to service_role;

alter table private.inbound_mailboxes
  drop constraint inbound_mailboxes_last_result_check,
  add constraint inbound_mailboxes_last_result_check
    check (last_result in ('added', 'known', 'named', 'delivered', 'none', 'limited', 'full', 'confirmation', 'ignored', 'waiting', 'deleted'));

create or replace function public.record_inbound_mail(
  p_user_id uuid, p_result text, p_added integer,
  p_confirmation_code text default null, p_confirmation_link text default null,
  p_sender text default null
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_result is null or p_result not in ('added', 'known', 'named', 'delivered', 'none', 'limited', 'full', 'confirmation', 'ignored', 'waiting', 'deleted')
      or p_added is null or p_added not between 0 and 100 then
    raise exception 'Invalid email outcome' using errcode = '22023';
  end if;
  update private.inbound_mailboxes as mailbox set
    last_mail_at = now(), last_result = p_result, last_added = p_added,
    recent = case
      when p_result = 'limited' and mailbox.recent -> 0 ->> 'result' = 'limited'
        then jsonb_set(mailbox.recent, '{0,at}', to_jsonb(now()))
      when p_result = 'ignored' and mailbox.recent -> 0 ->> 'result' = 'ignored'
        then jsonb_set(jsonb_set(mailbox.recent, '{0,at}', to_jsonb(now())), '{0,sender}', to_jsonb(left(coalesce(p_sender, ''), 80)))
      else (
        select coalesce(jsonb_agg(listed.entry order by listed.position), '[]'::jsonb)
        from jsonb_array_elements(
          jsonb_build_array(jsonb_build_object(
            'at', now(), 'sender', left(coalesce(p_sender, ''), 80), 'result', p_result, 'added', p_added
          )) || mailbox.recent
        ) with ordinality as listed(entry, position)
        where listed.position <= 20
      )
    end,
    confirmation_code = case when p_result = 'confirmation' then p_confirmation_code
      when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_code end,
    confirmation_link = case when p_result = 'confirmation' then p_confirmation_link
      when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_link end,
    confirmation_at = case when p_result = 'confirmation' then now()
      when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_at end
  where mailbox.user_id = p_user_id;
end;
$$;
revoke all on function public.record_inbound_mail(uuid, text, integer, text, text, text) from public, anon, authenticated;
grant execute on function public.record_inbound_mail(uuid, text, integer, text, text, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261213121500_deleted_numbers') on conflict do nothing;
