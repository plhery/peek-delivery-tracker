-- Two things about the emails sent to an account's forwarding address.
--
-- An ignored email is kept 30 days too, to be read again once Peek reads more emails: one about no parcel by its subject
-- and sender, or read for its links alone. It goes to a table of its own, so that a reader who forwards all their mail
-- never pushes the shipping emails out of the account's newest 100 (inbound_mail_kept). Its id comes from that table's
-- sequence, so an id names one email across both and kept_inbound_mail reads either.
--
-- iCloud asks for a six-digit code before a rule may forward: it emails the code to the forwarding address, whose owner
-- reads it on Peek for three days, as Gmail's code and link. A confirmation says which mail service sent it, and
-- iCloud's keeps the email's text beside the code.
--
-- Apply this before deploying the server that keeps ignored emails and records iCloud's code; the server before it
-- names the first six arguments of record_inbound_mail, which stay as they were.

create table private.inbound_mail_ignored (
  id bigint primary key default nextval('private.inbound_mail_kept_id_seq'),
  user_id uuid not null references private.inbound_mailboxes (user_id) on delete cascade,
  received_at timestamptz not null default now(),
  reason text not null check (reason in ('subject', 'sender', 'reply', 'links')),
  raw bytea not null check (octet_length(raw) between 1 and 1048576)
);
create index inbound_mail_ignored_user_id_idx on private.inbound_mail_ignored (user_id);
create index inbound_mail_ignored_received_at_idx on private.inbound_mail_ignored (received_at);
alter table private.inbound_mail_ignored enable row level security;
revoke all on private.inbound_mail_ignored from public, anon, authenticated;
comment on table private.inbound_mail_ignored is
  'Emails forwarded to an account''s address and ignored, or read for their links alone, as received (MIME), kept 30 days to improve the reading.';

-- Keeps one ignored email (base64) for the account, while its address is on, and the account's newest 100 at most.
-- Returns whether it was kept.
create function public.keep_ignored_inbound_mail(p_user_id uuid, p_raw text, p_reason text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  content bytea;
  kept boolean;
begin
  -- 1 MiB, the most the server takes, is 1,398,104 characters of base64.
  if p_user_id is null or p_raw is null or char_length(p_raw) > 1398104
      or p_reason is null or p_reason not in ('subject', 'sender', 'reply', 'links') then
    raise exception 'Invalid email' using errcode = '22023';
  end if;
  content := decode(p_raw, 'base64');
  if octet_length(content) not between 1 and 1048576 then
    raise exception 'Invalid email' using errcode = '22023';
  end if;
  insert into private.inbound_mail_ignored (user_id, reason, raw)
  select p_user_id, p_reason, content
  where exists (select 1 from private.inbound_mailboxes where user_id = p_user_id);
  kept := found;
  delete from private.inbound_mail_ignored
  where user_id = p_user_id
    and id < (select min(newest.id) from (
      select id from private.inbound_mail_ignored where user_id = p_user_id order by id desc limit 100
    ) as newest);
  return kept;
end;
$$;
revoke all on function public.keep_ignored_inbound_mail(uuid, text, text) from public, anon, authenticated;
grant execute on function public.keep_ignored_inbound_mail(uuid, text, text) to service_role;

-- The maintainer's re-read finds an ignored email by its id too.
create or replace function public.kept_inbound_mail(p_id bigint)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('user_id', kept.user_id, 'received_at', kept.received_at, 'raw', encode(kept.raw, 'base64'))
  from (
    select read.id, read.user_id, read.received_at, read.raw from private.inbound_mail_kept as read where read.id = p_id
    union all
    select ignored.id, ignored.user_id, ignored.received_at, ignored.raw from private.inbound_mail_ignored as ignored where ignored.id = p_id
  ) as kept
  limit 1;
$$;
revoke all on function public.kept_inbound_mail(bigint) from public, anon, authenticated;
grant execute on function public.kept_inbound_mail(bigint) to service_role;

-- The scheduled run's sweep: emails kept over 30 days, read or ignored. Returns how many it deleted.
create or replace function public.forget_old_inbound_mail()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  forgotten integer;
  ignored integer;
begin
  delete from private.inbound_mail_kept where received_at < now() - interval '30 days';
  get diagnostics forgotten = row_count;
  delete from private.inbound_mail_ignored where received_at < now() - interval '30 days';
  get diagnostics ignored = row_count;
  delete from private.deleted_numbers where deleted_at < now() - interval '90 days';
  return forgotten + ignored;
end;
$$;
revoke all on function public.forget_old_inbound_mail() from public, anon, authenticated;
grant execute on function public.forget_old_inbound_mail() to service_role;

alter table private.inbound_mailboxes
  add column confirmation_service text check (confirmation_service in ('gmail', 'icloud')),
  add column confirmation_text text check (char_length(confirmation_text) <= 4000),
  add constraint inbound_mailboxes_confirmation_said_check
    check ((confirmation_service is null and confirmation_text is null) or confirmation_at is not null);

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
    'confirmation_service', case when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_service end,
    'confirmation_text', case when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_text end,
    'confirmation_at', case when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_at end
  );
$$;
revoke all on function private.inbound_mailbox_json(private.inbound_mailboxes) from public, anon, authenticated;

-- One function, not two of one name: PostgREST could not tell a call that names six arguments between them.
drop function public.record_inbound_mail(uuid, text, integer, text, text, text);
create function public.record_inbound_mail(
  p_user_id uuid, p_result text, p_added integer,
  p_confirmation_code text default null, p_confirmation_link text default null,
  p_sender text default null,
  p_confirmation_service text default null, p_confirmation_text text default null
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_result is null or p_result not in ('added', 'known', 'named', 'delivered', 'none', 'limited', 'full', 'confirmation', 'ignored', 'waiting', 'deleted', 'forwarding')
      or p_added is null or p_added not between 0 and 100 then
    raise exception 'Invalid email outcome' using errcode = '22023';
  end if;
  update private.inbound_mailboxes as mailbox set
    last_mail_at = now(), last_result = p_result, last_added = p_added,
    recent = case
      when p_result = 'limited' and mailbox.recent -> 0 ->> 'result' = 'limited'
        then jsonb_set(mailbox.recent, '{0,at}', to_jsonb(now()))
      when p_result in ('ignored', 'forwarding') and mailbox.recent -> 0 ->> 'result' = p_result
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
    confirmation_service = case when p_result = 'confirmation' then p_confirmation_service
      when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_service end,
    confirmation_text = case when p_result = 'confirmation' then p_confirmation_text
      when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_text end,
    confirmation_at = case when p_result = 'confirmation' then now()
      when mailbox.confirmation_at > now() - interval '3 days' then mailbox.confirmation_at end
  where mailbox.user_id = p_user_id;
end;
$$;
revoke all on function public.record_inbound_mail(uuid, text, integer, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_inbound_mail(uuid, text, integer, text, text, text, text, text) to service_role;

-- A new address forgets the confirmation the old one received, whole.
create or replace function public.open_inbound_mailbox(p_user_id uuid, p_token text, p_renew boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved private.inbound_mailboxes;
begin
  if p_user_id is null or p_token is null or p_token !~ '^[a-z2-7]{16}$' then
    raise exception 'Invalid forwarding address' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users where id = p_user_id and not is_anonymous) then
    raise exception 'A permanent account is required' using errcode = '42501';
  end if;
  insert into private.inbound_mailboxes as mailbox (user_id, token)
  values (p_user_id, p_token)
  on conflict (user_id) do update set
    token = excluded.token,
    created_at = now(),
    last_mail_at = null,
    last_result = null,
    last_added = null,
    confirmation_code = null,
    confirmation_link = null,
    confirmation_service = null,
    confirmation_text = null,
    confirmation_at = null
  where p_renew
  returning * into saved;
  if not found then return public.inbound_mailbox(p_user_id); end if;
  return private.inbound_mailbox_json(saved);
end;
$$;
revoke all on function public.open_inbound_mailbox(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.open_inbound_mailbox(uuid, text, boolean) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261229133100_ignored_mail_kept_icloud_code') on conflict do nothing;
