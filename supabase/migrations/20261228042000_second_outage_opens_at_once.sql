-- A carrier that went down again within six hours of a recovery opened no incident: the readers of its parcels were not
-- told its site is down (carrier_outages), and Grafana's failing carriers missed it. The six hours space out Sentry's
-- notices, and the incident waited with them. A run of failures, every lookup since the last answer or three checks in a
-- row while no other parcel's answered, now opens it at once, marked `again`: the server sends no notice for it, its
-- recovery leaves the six hours running, and an outage after them is told to Sentry then, as before. A carrier that
-- answers some of its lookups still waits, or it would open and recover all day.
-- An answer of a carrier with no incident no longer counts its day: that was most of the function's time, for nothing.
-- The rest is as 20261226030000_lone_number_incident and 20261031150000_tracking_health_own_lookup_covered left it.

-- Whether the incident was opened without a notice, so that its recovery is not taken for one.
alter table public.tracking_health_incidents add column if not exists opened_again boolean not null default false;

create or replace function public.record_tracking_health(p_attempt_id uuid, p_package_id uuid, p_samples jsonb)
returns jsonb language plpgsql set search_path = pg_catalog as $$
declare
  s jsonb; k text; subject_name text; state public.tracking_health_incidents;
  total bigint; failures bigint; consecutive boolean; streak boolean; recovered boolean; breached boolean;
  window_start timestamptz; evidence jsonb; pending_id uuid; notifications jsonb := '[]';
  rescued boolean; refreshed boolean; streaks bigint; lone text; lone_since timestamptz; saved bigint; unanswered_lately boolean;
begin
  if jsonb_typeof(p_samples) <> 'array' or jsonb_array_length(p_samples) > 40 then
    raise exception 'Invalid health samples';
  end if;
  -- This check's refresh, recorded after its direct samples in the loop below.
  select bool_or((value->>'healthy')::boolean) into refreshed
    from jsonb_array_elements(p_samples) where value->>'kind'='refresh';
  -- Samples are kept a week, to be read again; the rules below read the last 24 hours only.
  delete from public.tracking_health_samples where observed_at < now() - interval '7 days';
  -- Recovery needs three healthy samples of the same kind and subject. A tier that is
  -- no longer probed never produces them, so its incident would stay open for ever.
  -- Once its evidence has expired it closes with a notice that says no recovery was seen.
  update public.tracking_health_incidents i set lease_until=null,
    pending=jsonb_build_object('id',gen_random_uuid(),'kind',i.kind,'subject',i.subject,'state','closed',
      'attempts',0,'failures',0,'window_hours',24,'consecutive_failures',false,'evidence','{}'::jsonb)
    where i.active and i.pending is null and not exists(
      select 1 from public.tracking_health_samples s where s.kind=i.kind and s.subject=i.subject
        and s.observed_at >= now() - interval '24 hours');
  -- A direct incident whose carrier now answers without its direct step (an adapter that goes
  -- straight to its browser step) gets no direct sample to recover from. It closes once the
  -- carrier's three latest lookups, all after its last direct attempt, answered and that attempt
  -- is six hours old: a step paused for a CAPTCHA or a cooldown (DHL Express's half hour) runs
  -- again sooner.
  update public.tracking_health_incidents i set lease_until=null,
    pending=jsonb_build_object('id',gen_random_uuid(),'kind',i.kind,'subject',i.subject,'state','closed','reason','bypassed',
      'attempts',0,'failures',0,'window_hours',24,'consecutive_failures',false,'evidence','{}'::jsonb)
    where i.kind='direct' and i.active and i.pending is null and (
      select direct.at < now()-interval '6 hours' and (
        select count(*)=3 and bool_and(lookup.healthy) from (
          select p.healthy from public.tracking_health_samples p
          where p.kind='provider' and p.subject=i.subject and p.observed_at > direct.at
            and p.observed_at >= now() - interval '24 hours'
          order by p.observed_at desc,p.attempt_id limit 3
        ) lookup)
      from (select max(d.observed_at) as at from public.tracking_health_samples d where d.kind='direct' and d.subject=i.subject
        and d.observed_at >= now() - interval '24 hours') direct);
  -- Deliberate matcher abstentions remain samples, without claiming that a lookup answered.
  -- Close an old outage supported only by those abstentions; real failures keep their incident.
  update public.tracking_health_incidents i set lease_until=null,
    pending=jsonb_build_object('id',gen_random_uuid(),'kind',i.kind,'subject',i.subject,'state','closed',
      'reason','verification_abstained','attempts',0,'failures',0,'window_hours',24,
      'consecutive_failures',false,'evidence','{}'::jsonb)
    where i.kind='provider' and i.subject='jd-logistics' and (i.active or i.pending->>'state'='open')
      and (i.pending is null or i.pending->>'state'='open')
      and exists(select 1 from public.tracking_health_samples s
        where s.observed_at >= now() - interval '24 hours' and s.kind=i.kind and s.subject=i.subject and s.kind='provider' and s.subject='jd-logistics' and not s.healthy and s.details @> '{"category":"challenge","reason":"verification_unreadable","error_type":"ChallengeError","step":"trawl"}'::jsonb)
      and not exists(select 1 from public.tracking_health_samples s
        where s.observed_at >= now() - interval '24 hours' and s.kind=i.kind and s.subject=i.subject and not s.healthy and not (s.kind='provider' and s.subject='jd-logistics' and not s.healthy and s.details @> '{"category":"challenge","reason":"verification_unreadable","error_type":"ChallengeError","step":"trawl"}'::jsonb));
  -- No later sample of its subject would send it again, so every check does until it is acknowledged.
  with sent as (
    update public.tracking_health_incidents set lease_until=now()+interval '2 minutes'
      where pending->>'state'='closed' and (lease_until is null or lease_until < now())
      returning pending)
  select coalesce(jsonb_agg(pending),'[]') into notifications from sent;
  for s in select value from jsonb_array_elements(p_samples) order by value->>'kind', value->>'subject' loop
    k := s->>'kind'; subject_name := s->>'subject';
    if k not in ('refresh', 'provider', 'direct') or length(subject_name) not between 1 and 100
      or jsonb_typeof(s->'healthy') <> 'boolean' then raise exception 'Invalid health sample'; end if;
    insert into public.tracking_health_incidents(kind, subject) values(k, subject_name) on conflict do nothing;
    select * into state from public.tracking_health_incidents where kind=k and subject=subject_name for update;
    insert into public.tracking_health_samples(attempt_id,kind,subject,package_id,healthy,details)
      values(p_attempt_id,k,subject_name,case when k='refresh' then p_package_id end,
        (s->>'healthy')::boolean, coalesce(s->'details','{}')) on conflict do nothing;
    -- An answer opens nothing: only an incident that is open, or a notice still to send, has something to learn from it.
    if (s->>'healthy')::boolean and not state.active and state.pending is null then continue; end if;
    window_start := now() - case when k='refresh' then interval '1 hour' else interval '24 hours' end;
    -- Healthy not-found, missing-input, repeated thin and no-news answers count for recovery, never for the rate, as
    -- do the samples counted apart: a refusal under a quota shared with every caller, a check waiting only on rate
    -- limits, a check of a parcel nothing has answered for.
    -- Expected JD matcher abstentions count toward neither the outage rate nor recovery.
    select count(*) filter(where not (healthy and coalesce(details->>'category','') in ('not_found','summary_only','input_required','repeated_answer','no_new_scans','shared_quota','rate_limit_wait','unanswered'))),
      count(*) filter(where not healthy) into total,failures
      from public.tracking_health_samples where kind=k and subject=subject_name and observed_at >= window_start
        and not (kind='provider' and subject='jd-logistics' and not healthy and details @> '{"category":"challenge","reason":"verification_unreadable","error_type":"ChallengeError","step":"trawl"}'::jsonb);
    consecutive := false;
    if k='refresh' then
      -- Three failed scheduled checks of the SAME parcel, the last inside the window;
      -- manual refreshes never enter this table.
      -- Each copy of a number (followed in several accounts, or also without one) counts its own
      -- checks: one scheduled run gives every copy a sample of the one lookup they share. Copies of
      -- one number in a streak are one parcel.
      select count(distinct parcel),min(parcel),min(since) into streaks,lone,lone_since from (
        select min(recent.parcel) as parcel,min(recent.observed_at) as since from (
          select s.healthy,s.package_id,coalesce(p.tracking_number,s.package_id::text) as parcel,s.observed_at,
            row_number() over(partition by s.package_id order by s.observed_at desc,s.attempt_id) as n
          from public.tracking_health_samples s left join public.packages p on p.id=s.package_id
          where s.kind=k and s.subject=subject_name and s.observed_at >= now() - interval '24 hours'
        ) recent where n<=3 group by recent.package_id
          having count(*)=3 and bool_and(not healthy) and max(observed_at) >= window_start) streak_parcels;
      -- One parcel's streak while another parcel's latest check of the window answered is that
      -- parcel's own, such as a number that trips the carrier's bot defences.
      consecutive := streaks >= 2 or (streaks = 1 and not exists(select 1 from (
        select distinct on (coalesce(p.tracking_number,s.package_id::text)) s.healthy, s.details
        from public.tracking_health_samples s left join public.packages p on p.id=s.package_id
        where s.kind=k and s.subject=subject_name and s.observed_at >= window_start
        order by coalesce(p.tracking_number,s.package_id::text), s.observed_at desc, s.attempt_id
      ) latest where healthy and coalesce(details->>'category','') not in ('not_found','summary_only','input_required','repeated_answer','no_new_scans','shared_quota','rate_limit_wait','unanswered')));
      -- So it is while the newest check of any other parcel since the first of its three failures answered: at night a
      -- small carrier's other parcels are not asked every hour.
      if consecutive and streaks = 1 then
        select not s.healthy into consecutive
          from public.tracking_health_samples s left join public.packages p on p.id=s.package_id
          where s.kind=k and s.subject=subject_name and s.observed_at > lone_since
            and coalesce(p.tracking_number,s.package_id::text) is distinct from lone
            and not (s.healthy and coalesce(s.details->>'category','') in ('not_found','summary_only','input_required','repeated_answer','no_new_scans','shared_quota','rate_limit_wait','unanswered'))
          order by s.observed_at desc,s.attempt_id limit 1;
        consecutive := coalesce(consecutive, true);
      end if;
    end if;
    -- A provider that fails every lookup: each lookup since its last answer failed, at least 4 of them over 2 hours or
    -- more, for at least two parcels. This covers a provider asked too rarely for the rate (a breaker letting one probe
    -- an hour through, as with ParcelsApp's refusals) and one asked often after a day of answers (USPS's maintenance
    -- pages from 18:09Z on 19 Nov stayed under half of the day's lookups for hours). A refusal under a shared quota, a
    -- lookup waiting on rate limits and an unanswered parcel's check are neither an answer nor a failure. Copies of
    -- one number are one parcel, so one number the provider refuses opens nothing.
    if k='provider' then
      select count(*)>=4 and max(run.observed_at)-min(run.observed_at) >= interval '2 hours'
          and count(distinct coalesce(p.tracking_number, a.package_id::text, run.attempt_id::text)) >= 2
        into consecutive
        from public.tracking_health_samples run
        left join public.tracking_sync_attempts a on a.id=run.attempt_id
        left join public.packages p on p.id=a.package_id
        where run.kind=k and run.subject=subject_name and not run.healthy and run.observed_at >= now() - interval '24 hours'
          and not (run.subject='jd-logistics' and run.details @> '{"category":"challenge","reason":"verification_unreadable","error_type":"ChallengeError","step":"trawl"}'::jsonb)
          and run.observed_at > coalesce((select max(answer.observed_at) from public.tracking_health_samples answer
            where answer.kind=k and answer.subject=subject_name and answer.healthy and answer.observed_at >= now() - interval '24 hours'
              and coalesce(answer.details->>'category','') not in ('shared_quota','rate_limit_wait','unanswered')), '-infinity'::timestamptz);
      consecutive := coalesce(consecutive, false);
    end if;
    -- A direct failure whose check's refresh answered, a fallback step serving the parcel, left no
    -- parcel without an answer: it counts toward no outage. The checks that went unanswered open an
    -- incident when there are at least 10 of them and they are at least a fifth of the day's direct
    -- checks, rescued ones included. An open one closes only after two hours without one.
    saved := 0; unanswered_lately := false;
    if k='direct' then
      select count(*) filter(where answered),
        coalesce(bool_or(not answered and observed_at >= now() - interval '2 hours'), false)
        into saved, unanswered_lately
        from (select d.observed_at, case when d.attempt_id=p_attempt_id then coalesce(refreshed, false)
            else exists(select 1 from public.tracking_health_samples r
              where r.attempt_id=d.attempt_id and r.kind='refresh' and r.healthy) end as answered
          from public.tracking_health_samples d
          where d.kind=k and d.subject=subject_name and not d.healthy and d.observed_at >= window_start) direct_failures;
    end if;
    rescued := k='direct' and failures=saved;
    breached := case when k='refresh' then consecutive or (failures>=5 and failures::numeric/nullif(total,0)>0.2)
      when k='direct' then failures-saved>=10 and (failures-saved)::numeric/nullif(total,0)>=0.2
      else consecutive or (total>=10 and failures::numeric/nullif(total,0)>0.5) end;
    select count(*)=3 and bool_and(healthy) into streak from (
      select healthy from public.tracking_health_samples where kind=k and subject=subject_name
        and observed_at >= now() - interval '24 hours'
        and not (kind='provider' and subject='jd-logistics' and not healthy and details @> '{"category":"challenge","reason":"verification_unreadable","error_type":"ChallengeError","step":"trawl"}'::jsonb)
      order by observed_at desc,attempt_id limit 3
    ) recent;
    recovered := streak and not breached and not unanswered_lately;
    select details into evidence from public.tracking_health_samples
      where kind=k and subject=subject_name and not healthy and observed_at >= now() - interval '24 hours'
        and not (kind='provider' and subject='jd-logistics' and not healthy and details @> '{"category":"challenge","reason":"verification_unreadable","error_type":"ChallengeError","step":"trawl"}'::jsonb)
      order by observed_at desc,attempt_id limit 1;
    -- A direct incident whose failures of the window all came from checks that still answered, the
    -- next step of the lookup serving the parcel, closes; such failures open none.
    if k='direct' and rescued and failures > 0 and not recovered and state.active and state.pending is null then
      state.pending := jsonb_build_object('id',gen_random_uuid(),'kind',k,'subject',subject_name,'state','closed',
        'reason','rescued','attempts',total,'failures',failures,'window_hours',24,
        'consecutive_failures',false,'evidence',coalesce(evidence,'{}'));
      update public.tracking_health_incidents set pending=state.pending,lease_until=null
        where kind=k and subject=subject_name;
      state.lease_until := null;
    end if;
    -- A direct incident whose carrier's three latest lookups answered, through its browser step or a
    -- provider, closes once the failures that left a parcel without an answer are back under the
    -- threshold and none came in two hours: a direct step challenged on every check (Australia Post's)
    -- never recovers, and a rare unanswered check would keep it from closing as rescued.
    if k='direct' and state.active and state.pending is null and not recovered and not breached and not unanswered_lately and (
      select count(*)=3 and bool_and(lookup.healthy) from (
        select p.healthy from public.tracking_health_samples p
        where p.kind='provider' and p.subject=subject_name and p.observed_at >= now() - interval '24 hours'
        order by p.observed_at desc,p.attempt_id limit 3
      ) lookup) then
      state.pending := jsonb_build_object('id',gen_random_uuid(),'kind',k,'subject',subject_name,'state','closed',
        'reason','answered','attempts',total,'failures',failures-saved,'window_hours',24,
        'consecutive_failures',false,'evidence',coalesce(evidence,'{}'));
      update public.tracking_health_incidents set pending=state.pending,lease_until=null
        where kind=k and subject=subject_name;
      state.lease_until := null;
    end if;
    if state.pending is null and (
      (state.active and recovered) or
      (breached and not streak and not rescued
        and (state.last_notified_at is null or state.last_notified_at < now()-interval '6 hours' or (consecutive and not state.active
            and (k <> 'refresh' or failures = total))))
    ) then
      pending_id := gen_random_uuid();
      state.pending := jsonb_build_object('id',pending_id,'kind',k,'subject',subject_name,
        'state',case when state.active and recovered then 'recovered' else 'open' end,
        'attempts',total,'failures',failures-saved,'window_hours',case when k='refresh' then 1 else 24 end,
        'consecutive_failures',consecutive,'evidence',coalesce(evidence,'{}'))
        || case when k='direct' and not (state.active and recovered) then jsonb_build_object('rescued',rescued) else '{}' end
        -- Six hours between notices, not between outages: this one is told without a notice of its own.
        || case when not state.active and state.last_notified_at >= now()-interval '6 hours' then jsonb_build_object('again',true) else '{}' end;
      update public.tracking_health_incidents set pending=state.pending,lease_until=null
        where kind=k and subject=subject_name;
      state.lease_until := null;
    end if;
    -- A notification is retried after a failed Sentry flush or worker crash.
    if state.pending is not null and (state.lease_until is null or state.lease_until < now()) then
      notifications := notifications || jsonb_build_array(state.pending);
      update public.tracking_health_incidents set lease_until=now()+interval '2 minutes' where kind=k and subject=subject_name;
    end if;
  end loop;
  -- A provider or refresh incident that did not recover above closes once quiet: its latest sample that answered or
  -- failed answered, nothing failed for six hours, and, for a provider, its day is no longer over half failures (the
  -- rate above; a refresh's hour holds no failure by then). A run of failures needs four more since that answer, so the
  -- incident opens again only on a new outage. JD's matcher abstentions count for neither.
  with day as (
    select i.kind, i.subject,
      count(*) filter(where not (s.healthy and coalesce(s.details->>'category','') in ('not_found','summary_only','input_required','repeated_answer','no_new_scans','shared_quota','rate_limit_wait','unanswered'))) as total,
      count(*) filter(where not s.healthy) as failures,
      max(s.observed_at) filter(where not s.healthy) as failed_at,
      (array_agg(s.healthy order by s.observed_at desc, s.attempt_id)
        filter(where not (s.healthy and coalesce(s.details->>'category','') in ('shared_quota','rate_limit_wait','unanswered'))))[1] as answered
    from public.tracking_health_incidents i
    join public.tracking_health_samples s on s.kind=i.kind and s.subject=i.subject and s.observed_at >= now() - interval '24 hours'
      and not (s.kind='provider' and s.subject='jd-logistics' and not s.healthy and s.details @> '{"category":"challenge","reason":"verification_unreadable","error_type":"ChallengeError","step":"trawl"}'::jsonb)
    where i.active and i.pending is null and i.kind in ('provider','refresh')
    group by i.kind, i.subject)
  , closed as (update public.tracking_health_incidents i set lease_until=now()+interval '2 minutes',
    pending=jsonb_build_object('id',gen_random_uuid(),'kind',i.kind,'subject',i.subject,'state','closed','reason','quiet',
      'attempts',day.total,'failures',day.failures,'window_hours',24,'consecutive_failures',false,'evidence','{}'::jsonb)
    from day where i.kind=day.kind and i.subject=day.subject and day.answered
      and coalesce(day.failed_at,'-infinity') < now() - interval '6 hours'
      and not (i.kind='provider' and day.total>=10 and day.failures::numeric/day.total>0.5)
    returning i.pending)
  select notifications || coalesce(jsonb_agg(pending),'[]') into notifications from closed;
  return notifications;
end;
$$;

-- A notice sent is what the six hours run from, or the recovery it led to: neither a closing nor an incident opened again
-- sent one, nor does the recovery of that one start them anew, or a carrier down every few hours would never be told.
create or replace function public.ack_tracking_health(p_ids uuid[]) returns void language sql set search_path = pg_catalog as $$
  update public.tracking_health_incidents set active=(pending->>'state'='open'),
    last_notified_at=case when pending->>'state'='closed' or coalesce((pending->>'again')::boolean,false)
      or (pending->>'state'='recovered' and opened_again) then last_notified_at else now() end,
    opened_again=pending->>'state'='open' and coalesce((pending->>'again')::boolean,false),
    notified_rescued=case when pending->>'state'='open' then coalesce((pending->>'rescued')::boolean,false) else notified_rescued end,
    pending=null,lease_until=null where (pending->>'id')::uuid=any(p_ids);
$$;

notify pgrst, 'reload schema';
insert into public.applied_migrations (name) values ('20261228042000_second_outage_opens_at_once') on conflict do nothing;
