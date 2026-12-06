\set ON_ERROR_STOP on
begin;

-- How a parcel came in: one of the known ways, with the assistant's kind for an assistant's and for no other. Grafana
-- reads the weekly and daily counts, never the parcels.
do $$
declare
  typed public.packages;
  asked public.packages;
  unsaid public.packages;
  this_week date := date_trunc('week', now() at time zone 'UTC')::date;
  counted jsonb;
begin
  if not has_table_privilege('metrics_reader', 'metrics.parcels_added_weeks', 'SELECT')
      or not has_table_privilege('metrics_reader', 'metrics.parcels_added_days', 'SELECT')
      or has_table_privilege('metrics_reader', 'public.packages', 'SELECT') then
    raise exception 'Grafana reads the parcels themselves, or not their weekly and daily counts';
  end if;

  insert into public.packages (user_id, tracking_number, carrier)
  values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000031', 'swiss-post') returning * into typed;
  insert into public.packages (user_id, tracking_number, carrier)
  values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000032', 'swiss-post') returning * into asked;
  insert into public.packages (user_id, tracking_number, carrier)
  values ('10000000-0000-0000-0000-000000000001', 'EXAMPLE0000000033', 'swiss-post') returning * into unsaid;
  if typed.added_by is not null or typed.added_by_assistant is not null then
    raise exception 'A new parcel said how it came in before the server did';
  end if;
  update public.packages set added_by = 'hand' where id = typed.id;
  update public.packages set added_by = 'assistant', added_by_assistant = 'claude' where id = asked.id;

  begin
    update public.packages set added_by = 'robot' where id = unsaid.id;
    raise exception 'An unknown way in was kept';
  exception when check_violation then null;
  end;
  begin
    update public.packages set added_by_assistant = 'claude' where id = typed.id;
    raise exception 'A typed parcel named an assistant';
  exception when check_violation then null;
  end;
  begin
    update public.packages set added_by = 'assistant' where id = unsaid.id;
    raise exception 'An assistant''s parcel named no assistant';
  exception when check_violation then null;
  end;
  begin
    update public.packages set added_by_assistant = 'Claude AI' where id = asked.id;
    raise exception 'An assistant''s kind took any text';
  exception when check_violation then null;
  end;
  begin
    insert into public.shop_waits (user_id, platform, link, added_by)
    values ('10000000-0000-0000-0000-000000000001', 'parcellab', 'https://shop.example.test/track', 'assistant');
    raise exception 'A wait an assistant kept named no assistant';
  exception when check_violation then null;
  end;
  insert into public.shop_waits (user_id, platform, link, added_by, added_by_assistant)
  values ('10000000-0000-0000-0000-000000000001', 'parcellab', 'https://shop.example.test/track', 'assistant', 'chatgpt');

  -- The week counts from the first parcel that says how it came in; one the server said nothing of is unknown.
  select jsonb_object_agg(added.added_by || coalesce('/' || added.assistant, ''), added.parcels) into counted
  from metrics.parcels_added_weeks as added where added.week = this_week;
  if counted is distinct from '{"hand": 1, "assistant/claude": 1, "unknown": 1}'::jsonb then
    raise exception 'The week counted %', counted;
  end if;
  select jsonb_object_agg(added.added_by || coalesce('/' || added.assistant, ''), added.parcels) into counted
  from metrics.parcels_added_days as added where added.day = (now() at time zone 'UTC')::date;
  if counted is distinct from '{"hand": 1, "assistant/claude": 1, "unknown": 1}'::jsonb then
    raise exception 'The day counted %', counted;
  end if;
end;
$$;

-- The token names where its grant's sign-in returned to, for the server to tell which assistant calls.
do $$
declare
  grant_id uuid;
begin
  insert into private.assistant_grants (user_id, kind, client_id, name, redirect_host, scopes)
  values ('10000000-0000-0000-0000-000000000001', 'oauth', 'peek_c_cccccccccccccccccccccc', 'Example assistant', 'claude.ai',
    array['parcels:read'])
  returning id into grant_id;
  insert into private.assistant_tokens (hash, grant_id, kind, scopes, expires_at)
  values (repeat('c', 64), grant_id, 'access', array['parcels:read'], now() + interval '1 hour');
  if public.assistant_token(repeat('c', 64))->>'redirect_host' is distinct from 'claude.ai' then
    raise exception 'The token did not say where its sign-in returned to: %', public.assistant_token(repeat('c', 64));
  end if;
end;
$$;

rollback;
