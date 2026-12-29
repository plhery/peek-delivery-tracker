\set ON_ERROR_STOP on
-- An assistant whose refresh got no answer refreshes again with the token it still holds: for ten minutes, while nothing
-- given since has been used. Everything else ends as before.
begin;
insert into auth.users (id, email) values ('29000000-0000-4000-8000-000000000001', 'refresh-lost@example.test');
create function pg_temp.token(name text) returns text language sql as $$ select encode(sha256(name::bytea), 'hex') $$;
-- A connection whose tokens are <tag>a1 and <tag>r1.
create function pg_temp.connect(tag text, client text default 'peek_c_aaaaaaaaaaaaaaaaaaaaaa', signed boolean default false) returns uuid language plpgsql as $$
begin
  perform public.open_assistant_code('29000000-0000-4000-8000-000000000001', client, 'Example assistant', 'assistant.example.test', true,
    array['parcels:read', 'parcels:write'], pg_temp.token(tag || 'code'), 'https://assistant.example.test/callback', repeat('c', 43), signed);
  return (public.redeem_assistant_code(pg_temp.token(tag || 'code'), client, 'https://assistant.example.test/callback', repeat('c', 43),
    pg_temp.token(tag || 'a1'), now() + interval '1 hour', pg_temp.token(tag || 'r1'), now() + interval '60 days', signed)->>'grant_id')::uuid;
end $$;
-- Refreshes with <presented>; a success gives <tag>a<n> and <tag>r<n>.
create function pg_temp.refresh(tag text, presented text, n text, client text default 'peek_c_aaaaaaaaaaaaaaaaaaaaaa',
  asked text[] default null) returns jsonb language sql as $$
  select public.refresh_assistant_tokens(pg_temp.token(tag || presented), client, pg_temp.token(tag || 'a' || n), now() + interval '1 hour',
    pg_temp.token(tag || 'r' || n), now() + interval '60 days', asked)
$$;
-- Time passes for a connection: all that was done with its tokens is that much older.
create function pg_temp.passes(connection uuid, ago interval) returns void language sql as $$
  update private.assistant_tokens set created_at = created_at - ago, replaced_at = replaced_at - ago, used_at = used_at - ago,
    expires_at = expires_at - ago
  where grant_id = connection
$$;
create function pg_temp.stands(grant_id uuid) returns boolean language sql as $$
  select exists (select from private.assistant_grants where id = grant_id)
$$;

do $$
declare
  connection uuid;
  held text;
begin
  -- The answer never came: the same token gets new ones, and those nobody received stop.
  connection := pg_temp.connect('lost');
  perform pg_temp.refresh('lost', 'r1', '2');
  if pg_temp.refresh('lost', 'r1', '3')->>'rotated' is distinct from 'true' then raise exception 'A refresh sent again got nothing'; end if;
  if public.assistant_token(pg_temp.token('losta2')) is not null then raise exception 'An access token taken back still works'; end if;
  -- Lost again, and again some minutes later.
  perform pg_temp.passes(connection, interval '9 minutes');
  if pg_temp.refresh('lost', 'r1', '4') is null or not pg_temp.stands(connection) then raise exception 'A second lost answer ended the connection'; end if;
  if public.assistant_token(pg_temp.token('losta4')) is null then raise exception 'The tokens that arrived do not work'; end if;
  if pg_temp.refresh('lost', 'r4', '5') is null or public.assistant_token(pg_temp.token('losta5')) is null then
    raise exception 'The connection does not go on after a lost answer';
  end if;

  -- Past ten minutes it is a copy, though nothing given since was used.
  connection := pg_temp.connect('late');
  perform pg_temp.refresh('late', 'r1', '2');
  perform pg_temp.passes(connection, interval '11 minutes');
  if pg_temp.refresh('late', 'r1', '3') is not null or pg_temp.stands(connection) then raise exception 'A token replaced long ago was taken'; end if;
  -- The ten minutes run from the first refresh, however often it is sent again.
  connection := pg_temp.connect('again');
  perform pg_temp.refresh('again', 'r1', '2');
  perform pg_temp.passes(connection, interval '9 minutes');
  if pg_temp.refresh('again', 'r1', '3') is null then raise exception 'A refresh sent again after nine minutes got nothing'; end if;
  perform pg_temp.passes(connection, interval '2 minutes');
  if pg_temp.refresh('again', 'r1', '4') is not null or pg_temp.stands(connection) then raise exception 'Each refresh gave ten more minutes'; end if;

  -- The new access token was used: the old refresh token is refused, and ends the connection after two minutes.
  connection := pg_temp.connect('used');
  perform pg_temp.refresh('used', 'r1', '2');
  perform public.assistant_token(pg_temp.token('useda2'));
  if pg_temp.refresh('used', 'r1', '3') is not null or not pg_temp.stands(connection)
      or public.assistant_token(pg_temp.token('useda2')) is null then
    raise exception 'A replaced token was taken after its successor was used, or ended the connection at once';
  end if;
  perform pg_temp.passes(connection, interval '3 minutes');
  if pg_temp.refresh('used', 'r1', '3') is not null or pg_temp.stands(connection) then raise exception 'A copied token left the connection standing'; end if;

  -- The new access token was used, then given back: it stays used.
  connection := pg_temp.connect('back');
  perform pg_temp.refresh('back', 'r1', '2');
  perform public.assistant_token(pg_temp.token('backa2'));
  perform public.revoke_assistant_token(pg_temp.token('backa2'), null);
  if public.assistant_token(pg_temp.token('backa2')) is not null then raise exception 'A token given back still works'; end if;
  if pg_temp.refresh('back', 'r1', '3') is not null or not pg_temp.stands(connection) then
    raise exception 'Giving a token back brought a replaced one back';
  end if;
  if pg_temp.refresh('back', 'r2', '3') is null then raise exception 'Giving an access token back ended the connection'; end if;

  -- Given back without having been used: it counts as used too.
  connection := pg_temp.connect('unused');
  perform pg_temp.refresh('unused', 'r1', '2');
  perform public.revoke_assistant_token(pg_temp.token('unuseda2'), null);
  if pg_temp.refresh('unused', 'r1', '3') is not null or pg_temp.refresh('unused', 'r2', '3') is null then
    raise exception 'Giving an unused token back brought a replaced one back, or ended the connection';
  end if;

  -- The new refresh token was used, the new access token never: the same.
  connection := pg_temp.connect('onward');
  perform pg_temp.refresh('onward', 'r1', '2');
  perform pg_temp.refresh('onward', 'r2', '3');
  perform pg_temp.passes(connection, interval '3 minutes');
  if pg_temp.refresh('onward', 'r1', '4') is not null or pg_temp.stands(connection) then
    raise exception 'A token was taken after its successor refreshed';
  end if;

  -- A thief with the old token wins the ten minutes; the assistant's own next refresh ends the connection for both, at once.
  connection := pg_temp.connect('thief');
  perform pg_temp.refresh('thief', 'r1', '2');
  if pg_temp.refresh('thief', 'r1', 'stolen') is null then raise exception 'The rule changed: say who may refresh again'; end if;
  perform public.assistant_token(pg_temp.token('thiefastolen'));
  if public.assistant_token(pg_temp.token('thiefa2')) is not null then raise exception 'Two holders of one connection both kept access'; end if;
  if not pg_temp.stands(connection) then raise exception 'An access token taken back ended the connection'; end if;
  if pg_temp.refresh('thief', 'r2', '3') is not null or pg_temp.stands(connection)
      or public.assistant_token(pg_temp.token('thiefastolen')) is not null then
    raise exception 'The thief kept the connection after the assistant came back';
  end if;

  -- The same when the assistant comes back days later, with the token it was given or, its answer lost, with the old one.
  foreach held in array array['r1', 'r2'] loop
    connection := pg_temp.connect('idle' || held);
    perform pg_temp.refresh('idle' || held, 'r1', '2');
    perform pg_temp.refresh('idle' || held, 'r1', 'stolen');
    perform public.assistant_token(pg_temp.token('idle' || held || 'astolen'));
    perform pg_temp.passes(connection, interval '3 days');
    if pg_temp.refresh('idle' || held, 'rstolen', '4') is null then raise exception 'The rule changed: say how long a connection goes on'; end if;
    if pg_temp.refresh('idle' || held, held, '5') is not null or pg_temp.stands(connection) then
      raise exception 'The thief kept the connection after the assistant came back days later';
    end if;
  end loop;

  -- Two refreshes one after the other, whose first answer is the one the assistant keeps: that token goes on while the other's is unused.
  connection := pg_temp.connect('twice');
  if pg_temp.refresh('twice', 'r1', '2') is null or pg_temp.refresh('twice', 'r1', '3') is null then
    raise exception 'One of two refreshes got nothing';
  end if;
  if pg_temp.refresh('twice', 'r2', '4') is null or public.assistant_token(pg_temp.token('twicea3')) is not null
      or public.assistant_token(pg_temp.token('twicea4')) is null then
    raise exception 'The answer an assistant kept led nowhere';
  end if;
  if pg_temp.refresh('twice', 'r1', '5') is not null or not pg_temp.stands(connection) then
    raise exception 'The first token was taken, or ended the connection at once, when it had gone on';
  end if;

  -- A request that is refused anyway takes nothing back.
  connection := pg_temp.connect('wrong');
  perform pg_temp.refresh('wrong', 'r1', '2');
  if pg_temp.refresh('wrong', 'r1', '3', 'peek_c_cccccccccccccccccccccc') is not null
      or pg_temp.refresh('wrong', 'r1', '3', asked => array['parcels:edit'])->>'error' is distinct from 'invalid_scope'
      or public.assistant_token(pg_temp.token('wronga2')) is null then
    raise exception 'A refused request took the new tokens back';
  end if;
  connection := pg_temp.connect('signed', 'https://agent.example.test/agent.json', true);
  perform public.refresh_assistant_tokens(pg_temp.token('signedr1'), 'https://agent.example.test/agent.json', pg_temp.token('signeda2'),
    now() + interval '1 hour', pg_temp.token('signedr2'), now() + interval '60 days', p_signature_checked => true);
  perform pg_temp.passes(connection, interval '3 minutes');
  if pg_temp.refresh('signed', 'r1', '3', 'https://agent.example.test/agent.json')->>'error' is distinct from 'invalid_client'
      or not pg_temp.stands(connection) or public.assistant_token(pg_temp.token('signeda2')) is null then
    raise exception 'An unsigned request took a signing client''s tokens back, or ended its connection';
  end if;

  -- Fewer scopes asked again: the access token gets those, the refresh token keeps the grant's.
  connection := pg_temp.connect('narrow');
  perform pg_temp.refresh('narrow', 'r1', '2');
  if pg_temp.refresh('narrow', 'r1', '3', asked => array['parcels:read'])->'scopes' is distinct from '["parcels:read"]'::jsonb then
    raise exception 'A narrower refresh sent again was given other scopes';
  end if;
  if (select scopes from private.assistant_tokens where hash = pg_temp.token('narrowr3')) is distinct from array['parcels:read', 'parcels:write'] then
    raise exception 'A narrower refresh sent again changed the refresh token''s scopes';
  end if;
end $$;
rollback;
