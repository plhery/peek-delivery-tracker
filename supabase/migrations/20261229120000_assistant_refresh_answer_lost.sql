-- An assistant whose refresh got no answer still holds the token it sent, and the ones made for it reached nobody. For
-- ten minutes that token refreshes again, as long as nothing given since has been used.

alter table private.assistant_tokens add column used_at timestamptz;
comment on column private.assistant_tokens.used_at is
  'When an access token was first presented, or a refresh token first exchanged; null for a personal token.';
-- Whether the tokens given before now were used isn't known: they count as used, so the rule starts with the next refresh.
update private.assistant_tokens set used_at = created_at where kind in ('access', 'refresh');

create or replace function public.assistant_token(p_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  presented private.assistant_tokens;
  granted private.assistant_grants;
begin
  select * into presented from private.assistant_tokens held
  where held.hash = p_hash and held.kind in ('access', 'personal') and (held.expires_at is null or held.expires_at > now());
  if not found then return null; end if;
  select * into granted from private.assistant_grants owned where owned.id = presented.grant_id;
  if granted.last_used_at is null or granted.last_used_at < now() - interval '1 minute' then
    update private.assistant_grants owned set last_used_at = now() where owned.id = granted.id;
  end if;
  -- After the grant's row, the order a refresh locks them in. A refresh that has just taken this token back wins.
  if presented.kind = 'access' and presented.used_at is null then
    update private.assistant_tokens held set used_at = now() where held.hash = presented.hash;
    if not found then return null; end if;
  end if;
  return jsonb_build_object('user_id', granted.user_id, 'grant_id', granted.id, 'kind', presented.kind,
    'client_id', granted.client_id, 'scopes', to_jsonb(presented.scopes), 'expires_at', presented.expires_at,
    'redirect_host', granted.redirect_host);
end;
$$;

create or replace function public.refresh_assistant_tokens(
  p_refresh text,
  p_client_id text,
  p_access text,
  p_access_expires timestamptz,
  p_new_refresh text,
  p_refresh_expires timestamptz,
  p_scopes text[] default null,
  p_signature_checked boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  presented private.assistant_tokens;
  granted private.assistant_grants;
  moment timestamptz;
begin
  -- The grant's row is locked before its tokens are read: its refreshes go one after the other, whichever token each presents.
  select owned.* into granted from private.assistant_grants owned
  where owned.id = (select held.grant_id from private.assistant_tokens held where held.hash = p_refresh and held.kind = 'refresh')
  for no key update;
  if not found then return null; end if;
  if granted.client_id is distinct from p_client_id then return null; end if;
  if granted.signed_client and not p_signature_checked then
    return jsonb_build_object('error', 'invalid_client');
  end if;
  select * into presented from private.assistant_tokens held where held.hash = p_refresh and held.kind = 'refresh';
  if not found then return null; end if;
  -- Read under the lock, so each refresh's tokens are later than those of the one before.
  moment := clock_timestamp();

  if presented.replaced_at is not null then
    -- Locked before used_at is read, so that a first use under way is seen, or finds its token gone.
    perform 1 from private.assistant_tokens given
    where given.grant_id = granted.id and given.created_at >= presented.replaced_at
    for update;
    if presented.replaced_at < moment - interval '10 minutes' or exists (
      select 1 from private.assistant_tokens given
      where given.grant_id = granted.id and given.created_at >= presented.replaced_at and given.hash <> presented.hash
        and given.used_at is not null
    ) then
      -- Two holders: one used what was given last, the other still has what that took back. Which one was copied isn't known.
      if presented.used_at is null or presented.replaced_at < moment - interval '2 minutes' then
        delete from private.assistant_grants copied where copied.id = granted.id;
      end if;
      return null;
    end if;
  end if;
  if presented.expires_at < now() then return null; end if;
  if p_scopes is not null and (cardinality(p_scopes) = 0 or not (p_scopes <@ presented.scopes)) then
    return jsonb_build_object('error', 'invalid_scope');
  end if;

  if presented.replaced_at is not null then
    -- What was given and never used stops: the access token at once; the refresh token stays known as replaced, so that a
    -- copy of either one, used once the other goes on, still ends the grant. Both are kept for as long as a refresh token
    -- lasts, not for a day like the others: the assistant may come back later than that.
    delete from private.assistant_tokens given
    where given.grant_id = granted.id and given.created_at >= presented.replaced_at and given.kind = 'access';
    update private.assistant_tokens given
    set replaced_at = moment
    where given.grant_id = granted.id and given.created_at >= presented.replaced_at and given.kind = 'refresh'
      and given.replaced_at is null;
  end if;
  delete from private.assistant_tokens stale where stale.grant_id = granted.id and stale.expires_at < now();
  insert into private.assistant_tokens (hash, grant_id, kind, scopes, created_at, expires_at)
  values (p_access, granted.id, 'access', coalesce(p_scopes, presented.scopes), moment, p_access_expires);
  if granted.rotate_refresh then
    update private.assistant_tokens held
    set used_at = coalesce(held.used_at, moment), replaced_at = coalesce(held.replaced_at, moment),
      expires_at = case when held.replaced_at is null then least(held.expires_at, moment + interval '1 day') else p_refresh_expires end
    where held.hash = p_refresh;
    insert into private.assistant_tokens (hash, grant_id, kind, scopes, created_at, expires_at)
    values (p_new_refresh, granted.id, 'refresh', presented.scopes, moment, p_refresh_expires);
  else
    update private.assistant_tokens held set used_at = coalesce(held.used_at, moment), expires_at = p_refresh_expires
    where held.hash = p_refresh;
  end if;
  update private.assistant_grants owned set last_used_at = now() where owned.id = granted.id;
  return jsonb_build_object('user_id', granted.user_id, 'grant_id', granted.id, 'scopes', to_jsonb(coalesce(p_scopes, presented.scopes)),
    'rotated', granted.rotate_refresh);
end;
$$;

-- An access token given back stays known as used until it is cleared as expired, so that it brings no replaced token back.
create or replace function public.revoke_assistant_token(p_hash text, p_client_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  presented private.assistant_tokens;
begin
  select held.* into presented from private.assistant_tokens held
  join private.assistant_grants owned on owned.id = held.grant_id
  where held.hash = p_hash and held.kind in ('access', 'refresh')
    and (p_client_id is null or owned.client_id = p_client_id);
  if not found then return; end if;
  if presented.kind = 'refresh' then
    delete from private.assistant_grants owned where owned.id = presented.grant_id;
  else
    update private.assistant_tokens held
    set used_at = coalesce(held.used_at, now()), expires_at = least(held.expires_at, now())
    where held.hash = p_hash;
  end if;
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261229120000_assistant_refresh_answer_lost') on conflict do nothing;
