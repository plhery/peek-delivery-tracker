-- A client that signs its token requests (private_key_jwt), as personal agents do, keeps its codes and refresh tokens
-- to itself: a grant notes whether its client signs, and gives nothing to a request the server has not checked the
-- signature of. Such a request spends nothing, so the server can ask again once it has. Every older grant is of a
-- client that signs nothing.
alter table private.assistant_grants add column signed_client boolean not null default false;

drop function public.open_assistant_code(uuid, text, text, text, boolean, text[], text, text, text);
create function public.open_assistant_code(
  p_user_id uuid,
  p_client_id text,
  p_name text,
  p_redirect_host text,
  p_rotate boolean,
  p_scopes text[],
  p_hash text,
  p_redirect_uri text,
  p_challenge text,
  p_signed_client boolean default false
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  granted uuid;
begin
  perform 1 from auth.users where id = p_user_id for update;
  delete from private.assistant_codes stale where stale.expires_at < now() - interval '1 day';
  perform private.drop_ended_assistant_grants(p_user_id);
  if (select count(*) from private.assistant_grants owned where owned.user_id = p_user_id) >= 50 then
    raise exception 'Too many connections' using errcode = 'P0001';
  end if;
  insert into private.assistant_grants (user_id, kind, client_id, name, redirect_host, scopes, rotate_refresh, signed_client)
  values (p_user_id, 'oauth', p_client_id, p_name, p_redirect_host, p_scopes, p_rotate, p_signed_client)
  returning id into granted;
  insert into private.assistant_codes (hash, grant_id, redirect_uri, challenge, scopes, expires_at)
  values (p_hash, granted, p_redirect_uri, p_challenge, p_scopes, now() + interval '10 minutes');
end;
$$;
revoke all on function public.open_assistant_code(uuid, text, text, text, boolean, text[], text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.open_assistant_code(uuid, text, text, text, boolean, text[], text, text, text, boolean) to service_role;

drop function public.redeem_assistant_code(text, text, text, text, text, timestamptz, text, timestamptz);
create function public.redeem_assistant_code(
  p_hash text,
  p_client_id text,
  p_redirect_uri text,
  p_challenge text,
  p_access text,
  p_access_expires timestamptz,
  p_refresh text,
  p_refresh_expires timestamptz,
  p_signature_checked boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  code private.assistant_codes;
  granted private.assistant_grants;
begin
  select * into code from private.assistant_codes pending where pending.hash = p_hash for update;
  if not found then return null; end if;
  select * into granted from private.assistant_grants owned where owned.id = code.grant_id;
  if code.expires_at < now()
    or granted.client_id is distinct from p_client_id
    or code.redirect_uri is distinct from p_redirect_uri
    or code.challenge is distinct from p_challenge then
    return null;
  end if;
  if granted.signed_client and not p_signature_checked then
    return jsonb_build_object('error', 'invalid_client');
  end if;
  if code.used_at is not null then
    delete from private.assistant_grants copied where copied.id = code.grant_id;
    return null;
  end if;
  update private.assistant_codes pending set used_at = now() where pending.hash = p_hash;
  insert into private.assistant_tokens (hash, grant_id, kind, scopes, expires_at) values
    (p_access, granted.id, 'access', code.scopes, p_access_expires),
    (p_refresh, granted.id, 'refresh', code.scopes, p_refresh_expires);
  update private.assistant_grants owned set last_used_at = now() where owned.id = granted.id;
  return jsonb_build_object('user_id', granted.user_id, 'grant_id', granted.id, 'scopes', to_jsonb(code.scopes));
end;
$$;
revoke all on function public.redeem_assistant_code(text, text, text, text, text, timestamptz, text, timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.redeem_assistant_code(text, text, text, text, text, timestamptz, text, timestamptz, boolean) to service_role;

drop function public.refresh_assistant_tokens(text, text, text, timestamptz, text, timestamptz, text[]);
create function public.refresh_assistant_tokens(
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
begin
  select * into presented from private.assistant_tokens held
  where held.hash = p_refresh and held.kind = 'refresh'
  for update;
  if not found then return null; end if;
  select * into granted from private.assistant_grants owned where owned.id = presented.grant_id;
  if granted.client_id is distinct from p_client_id then return null; end if;
  if granted.signed_client and not p_signature_checked then
    return jsonb_build_object('error', 'invalid_client');
  end if;
  if presented.replaced_at is not null then
    if presented.replaced_at < now() - interval '2 minutes' then
      delete from private.assistant_grants copied where copied.id = granted.id;
    end if;
    return null;
  end if;
  if presented.expires_at < now() then return null; end if;
  if p_scopes is not null and (cardinality(p_scopes) = 0 or not (p_scopes <@ presented.scopes)) then
    return jsonb_build_object('error', 'invalid_scope');
  end if;
  delete from private.assistant_tokens stale where stale.grant_id = granted.id and stale.expires_at < now();
  insert into private.assistant_tokens (hash, grant_id, kind, scopes, expires_at)
  values (p_access, granted.id, 'access', coalesce(p_scopes, presented.scopes), p_access_expires);
  if granted.rotate_refresh then
    update private.assistant_tokens held
    set replaced_at = now(), expires_at = least(held.expires_at, now() + interval '1 day')
    where held.hash = p_refresh;
    insert into private.assistant_tokens (hash, grant_id, kind, scopes, expires_at)
    values (p_new_refresh, granted.id, 'refresh', presented.scopes, p_refresh_expires);
  else
    update private.assistant_tokens held set expires_at = p_refresh_expires where held.hash = p_refresh;
  end if;
  update private.assistant_grants owned set last_used_at = now() where owned.id = granted.id;
  return jsonb_build_object('user_id', granted.user_id, 'grant_id', granted.id, 'scopes', to_jsonb(coalesce(p_scopes, presented.scopes)),
    'rotated', granted.rotate_refresh);
end;
$$;
revoke all on function public.refresh_assistant_tokens(text, text, text, timestamptz, text, timestamptz, text[], boolean) from public, anon, authenticated;
grant execute on function public.refresh_assistant_tokens(text, text, text, timestamptz, text, timestamptz, text[], boolean) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261226160000_assistant_clients_that_sign') on conflict do nothing;
