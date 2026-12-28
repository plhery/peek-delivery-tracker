\set ON_ERROR_STOP on
begin;
-- Each call deletes the samples a week old: a vacuum soon after keeps the next calls from reading them again.
do $$
begin
  assert (select reloptions from pg_class where oid = 'public.tracking_health_samples'::regclass)
    @> array['autovacuum_vacuum_scale_factor=0.02'], 'Health samples wait for the default vacuum';
  -- A check's steps go after 90 days as new ones come: vacuumed and analyzed twice a day, not every five days.
  assert (select reloptions from pg_class where oid = 'public.tracking_sync_steps'::regclass)
    @> array['autovacuum_vacuum_scale_factor=0.02', 'autovacuum_vacuum_insert_scale_factor=0.02',
      'autovacuum_analyze_scale_factor=0.02'], 'Sync steps wait for the default vacuum';
end;
$$;
truncate public.tracking_health_samples, public.tracking_health_incidents;
create function pg_temp.health_sample(subject text, healthy boolean, kind text default 'provider', package_id uuid default '10000000-0000-4000-8000-000000000001', attempt_id uuid default gen_random_uuid())
returns jsonb language sql as $$
  select public.record_tracking_health(attempt_id,package_id,jsonb_build_array(jsonb_build_object(
    'kind',kind,'subject',subject,'healthy',healthy,'details',jsonb_build_object('error_type','TransportError'))));
$$;
-- One check of a carrier: its direct step and the parcel's refresh.
create function pg_temp.direct_check(subject text, direct boolean, refresh boolean)
returns jsonb language sql as $$
  select public.record_tracking_health(gen_random_uuid(),'10000000-0000-4000-8000-000000000001',jsonb_build_array(
    jsonb_build_object('kind','direct','subject',subject,'healthy',direct,'details','{}'::jsonb),
    jsonb_build_object('kind','refresh','subject',subject,'healthy',refresh,'details','{}'::jsonb)));
$$;
create function pg_temp.direct_notice(result jsonb, subject text)
returns jsonb language sql as $$
  select n from jsonb_array_elements(result) n where n->>'kind'='direct' and n->>'subject'=subject;
$$;
-- One check of a carrier with its own lookup: the direct step, the lookup over every step and the parcel's refresh.
create function pg_temp.own_check(subject text, direct boolean, lookup boolean, refresh boolean)
returns jsonb language sql as $$
  select public.record_tracking_health(gen_random_uuid(),'10000000-0000-4000-8000-000000000001',jsonb_build_array(
    jsonb_build_object('kind','direct','subject',subject,'healthy',direct,'details','{}'::jsonb),
    jsonb_build_object('kind','provider','subject',subject,'healthy',lookup,'details','{}'::jsonb),
    jsonb_build_object('kind','refresh','subject',subject,'healthy',refresh,'details','{}'::jsonb)));
$$;
create function pg_temp.notice(result jsonb, kind text, subject text)
returns jsonb language sql as $$
  select n from jsonb_array_elements(result) n where n->>'kind'=kind and n->>'subject'=subject;
$$;
-- A parcel's refresh that answered without a lookup, its number waiting for the owner's input.
create function pg_temp.input_required_refresh(subject text, package_id uuid)
returns jsonb language sql as $$
  select public.record_tracking_health(gen_random_uuid(),package_id,jsonb_build_array(jsonb_build_object(
    'kind','refresh','subject',subject,'healthy',true,'details',jsonb_build_object('category','input_required'))));
$$;
-- A parcel's refresh whose carrier repeated the answer without progress its previous check got.
create function pg_temp.repeated_refresh(subject text, package_id uuid)
returns jsonb language sql as $$
  select public.record_tracking_health(gen_random_uuid(),package_id,jsonb_build_array(jsonb_build_object(
    'kind','refresh','subject',subject,'healthy',true,'details',jsonb_build_object('category','repeated_answer'))));
$$;
-- A quiet parcel's refresh: every source answered without a scan (carrier:no_new_scans).
create function pg_temp.quiet_refresh(subject text, package_id uuid)
returns jsonb language sql as $$
  select public.record_tracking_health(gen_random_uuid(),package_id,jsonb_build_array(jsonb_build_object(
    'kind','refresh','subject',subject,'healthy',true,'details',jsonb_build_object('category','no_new_scans'))));
$$;
create function pg_temp.answered_sample(subject text)
returns jsonb language sql as $$
  select public.record_tracking_health(gen_random_uuid(),null,jsonb_build_array(jsonb_build_object(
    'kind','provider','subject',subject,'healthy',true,'details',jsonb_build_object('error_type','NotFoundError','category','not_found'))));
$$;
do $$
declare result jsonb; sample_id uuid := gen_random_uuid(); notice_id uuid;
begin
  for i in 1..9 loop
    result := pg_temp.health_sample('test-provider',false);
    assert result='[]', 'A small sample must not alert';
  end loop;
  result := pg_temp.health_sample('test-provider',false,'provider',null,sample_id);
  assert jsonb_array_length(result)=1 and result->0->>'state'='open', 'Ten failing lookups must alert';
  assert (result->0->>'failures')::int=10;
  notice_id := (result->0->>'id')::uuid;
  assert pg_temp.health_sample('test-provider',false,'provider',null,sample_id)='[]', 'A duplicate must neither count nor send twice';
  assert (select count(*) from public.tracking_health_samples where subject='test-provider')=10;
  update public.tracking_health_incidents set lease_until=now()-interval '1 second' where subject='test-provider';
  result := pg_temp.health_sample('test-provider',false,'provider',null,sample_id);
  assert (result->0->>'id')::uuid=notice_id, 'Failed delivery must retain the same pending notification';
  perform public.ack_tracking_health(array[notice_id]);
  assert pg_temp.health_sample('test-provider',false)='[]', 'An active incident must be suppressed for six hours';
  assert pg_temp.health_sample('test-provider',true)='[]';
  assert pg_temp.health_sample('test-provider',true)='[]';
  assert pg_temp.health_sample('test-provider',true)='[]', 'Three successful probes while most lookups failed must not recover';
  update public.tracking_health_incidents set last_notified_at=now()-interval '7 hours' where subject='test-provider';
  assert pg_temp.health_sample('test-provider',true)='[]', 'A breached incident whose latest probes succeed must not remind';
  -- 11 failures: the 22nd lookup brings the rate down to half.
  for i in 1..6 loop
    assert pg_temp.health_sample('test-provider',true)='[]', 'Recovery must wait until the rate is back under its threshold';
  end loop;
  result := pg_temp.health_sample('test-provider',true);
  assert result->0->>'state'='recovered' and (result->0->>'failures')::int=11 and (result->0->>'attempts')::int=22,
    'Successful probes must recover once no more than half the lookups failed';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  assert pg_temp.health_sample('test-provider',false)='[]', 'Historical errors must not cause an immediate re-open';
  update public.tracking_health_incidents set last_notified_at=now()-interval '7 hours' where subject='test-provider';
  result := pg_temp.health_sample('test-provider',false);
  assert result->0->>'state'='open';

  assert pg_temp.health_sample('test-carrier',false,'refresh')='[]';
  assert pg_temp.health_sample('test-carrier',false,'refresh')='[]';
  assert pg_temp.health_sample('test-carrier',false,'refresh','20000000-0000-4000-8000-000000000001')='[]', 'Failures on different parcels must not form a streak';
  result := pg_temp.health_sample('test-carrier',false,'refresh');
  assert result->0->>'consecutive_failures'='true', 'Same parcel failing three times must alert';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  for i in 1..3 loop result := pg_temp.input_required_refresh('test-carrier','20000000-0000-4000-8000-000000000001'); end loop;
  assert result='[]', 'Parcels waiting for input must not clear a still-failing parcel';
  -- A parcel that stopped being checked, a one-off lookup leaving the schedule, holds nothing open.
  update public.tracking_health_samples set observed_at=now()-interval '2 hours'
    where subject='test-carrier' and package_id='10000000-0000-4000-8000-000000000001';
  result := pg_temp.input_required_refresh('test-carrier','20000000-0000-4000-8000-000000000001');
  assert result->0->>'state'='recovered', 'A streak that ended before the window must let the incident recover';

  -- One parcel's streak while the carrier answers another parcel, such as a number that trips its
  -- bot defences, is that parcel's own; a second parcel's streak makes it the carrier's.
  perform pg_temp.health_sample('streak-carrier',true,'refresh','20000000-0000-4000-8000-000000000001');
  for i in 1..3 loop result := pg_temp.health_sample('streak-carrier',false,'refresh'); end loop;
  assert result='[]', 'One parcel failing while another parcel answers must not alert';
  -- Below the rate's five failures an hour, so only the streaks can alert.
  update public.tracking_health_samples set observed_at=now()-interval '2 hours' where subject='streak-carrier' and not healthy;
  for i in 1..2 loop perform pg_temp.health_sample('streak-carrier',false,'refresh','20000000-0000-4000-8000-000000000002'); end loop;
  assert pg_temp.health_sample('streak-carrier',false,'refresh')='[]', 'A streak whose parcel stays alone must not alert';
  result := pg_temp.health_sample('streak-carrier',false,'refresh','20000000-0000-4000-8000-000000000002');
  assert result->0->>'state'='open' and result->0->>'consecutive_failures'='true' and (result->0->>'failures')::int=4,
    'Two parcels failing three times in a row must alert';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  for i in 1..3 loop result := pg_temp.health_sample('streak-carrier',true,'refresh','20000000-0000-4000-8000-000000000001'); end loop;
  assert result='[]', 'Another parcel answering must not clear two still-failing parcels';
  -- Nor does it alert hours later, at night, when no other parcel was asked in the last hour but the newest check of
  -- another since the first of the three answered. It does once another parcel's newest check failed too, or when the
  -- others' last answer is older than the three.
  insert into public.tracking_health_samples(attempt_id,kind,subject,package_id,healthy,details,observed_at)
    select gen_random_uuid(),'refresh',subject,parcel::uuid,healthy,details::jsonb,now()-make_interval(mins => age)
    from (values
      ('night-answered','10000000-0000-4000-8000-000000000001',false,'{}',900),
      ('night-answered','10000000-0000-4000-8000-000000000001',false,'{}',600),
      ('night-answered','20000000-0000-4000-8000-000000000001',false,'{}',500),
      ('night-answered','20000000-0000-4000-8000-000000000001',true,'{}',150),
      ('night-answered','20000000-0000-4000-8000-000000000002',true,'{"category":"input_required"}',30),
      ('night-failed','10000000-0000-4000-8000-000000000001',false,'{}',900),
      ('night-failed','10000000-0000-4000-8000-000000000001',false,'{}',600),
      ('night-failed','20000000-0000-4000-8000-000000000001',true,'{}',500),
      ('night-failed','20000000-0000-4000-8000-000000000002',false,'{}',150),
      ('night-failed','20000000-0000-4000-8000-000000000002',true,'{"category":"input_required"}',30),
      ('night-earlier','20000000-0000-4000-8000-000000000001',true,'{}',910),
      ('night-earlier','10000000-0000-4000-8000-000000000001',false,'{}',900),
      ('night-earlier','10000000-0000-4000-8000-000000000001',false,'{}',600)
    ) as sample(subject,parcel,healthy,details,age);
  assert pg_temp.health_sample('night-answered',false,'refresh')='[]',
    'One parcel failing for hours while the newest check of another answered must not alert';
  assert pg_temp.health_sample('night-failed',false,'refresh')->0->>'consecutive_failures'='true',
    'One parcel failing for hours must alert once the newest check of another failed too';
  assert pg_temp.health_sample('night-earlier',false,'refresh')->0->>'consecutive_failures'='true',
    'An answer from before the three failures must not hold the alert back';
  -- Copies of one number, followed in an account and without one, are one parcel: their streaks are one.
  insert into auth.users(id, email) values ('30000000-0000-4000-8000-000000000009', 'health-test@example.invalid');
  insert into public.packages(id, user_id, tracking_number, carrier, one_off) values
    ('30000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000009', 'COPYTEST12345', 'unknown', false),
    ('30000000-0000-4000-8000-000000000002', null, 'COPYTEST12345', 'unknown', true);
  for i in 1..3 loop
    perform pg_temp.health_sample('copy-carrier',false,'refresh','30000000-0000-4000-8000-000000000001');
    result := pg_temp.health_sample('copy-carrier',false,'refresh','30000000-0000-4000-8000-000000000002');
  end loop;
  update public.tracking_health_samples set observed_at=now()-interval '2 hours' where subject='copy-carrier';
  perform pg_temp.health_sample('copy-carrier',true,'refresh','20000000-0000-4000-8000-000000000001');
  perform pg_temp.health_sample('copy-carrier',false,'refresh','30000000-0000-4000-8000-000000000001');
  result := pg_temp.health_sample('copy-carrier',false,'refresh','30000000-0000-4000-8000-000000000002');
  assert result='[]', 'Two copies of one number failing while another parcel answers must not alert';
  -- Copies share one lookup in a scheduled run, so each gets a sample of it: one failed run of a
  -- number with three copies, or two of a number with two, is not three failed checks in a row.
  insert into auth.users(id, email) values ('30000000-0000-4000-8000-00000000000a', 'health-copy@example.invalid');
  insert into public.packages(id, user_id, tracking_number, carrier, one_off) values
    ('30000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000009', 'COPYTEST23456', 'unknown', false),
    ('30000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-00000000000a', 'COPYTEST23456', 'unknown', false),
    ('30000000-0000-4000-8000-000000000005', null, 'COPYTEST23456', 'unknown', true);
  perform pg_temp.health_sample('copy-run-carrier',false,'refresh','30000000-0000-4000-8000-000000000003');
  perform pg_temp.health_sample('copy-run-carrier',false,'refresh','30000000-0000-4000-8000-000000000004');
  result := pg_temp.health_sample('copy-run-carrier',false,'refresh','30000000-0000-4000-8000-000000000005');
  assert result='[]' and not exists(select 1 from public.tracking_health_incidents where kind='refresh' and subject='copy-run-carrier' and pending is not null),
    'One failed run of a number with three copies must not alert';
  for i in 1..2 loop
    perform pg_temp.health_sample('copy-runs-carrier',false,'refresh','30000000-0000-4000-8000-000000000001');
    result := pg_temp.health_sample('copy-runs-carrier',false,'refresh','30000000-0000-4000-8000-000000000002');
  end loop;
  assert result='[]' and not exists(select 1 from public.tracking_health_incidents where kind='refresh' and subject='copy-runs-carrier' and pending is not null),
    'Two failed runs of a number with two copies must not alert';
  -- A third failed run is three in a row for each copy: one parcel, alone, alerts.
  perform pg_temp.health_sample('copy-runs-carrier',false,'refresh','30000000-0000-4000-8000-000000000001');
  result := pg_temp.health_sample('copy-runs-carrier',false,'refresh','30000000-0000-4000-8000-000000000002');
  assert exists(select 1 from public.tracking_health_incidents where kind='refresh' and subject='copy-runs-carrier' and pending->>'state'='open' and (pending->>'consecutive_failures')::boolean),
    'Three failed runs of a number with two copies must alert';

  -- A carrier repeating a thin answer for its only parcel recovers once three checks repeated it.
  for i in 1..3 loop result := pg_temp.health_sample('thin-carrier',false,'refresh'); end loop;
  assert result->0->>'state'='open', 'One parcel failing three times while no other answers must alert';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  for i in 1..2 loop
    assert pg_temp.repeated_refresh('thin-carrier','10000000-0000-4000-8000-000000000001')='[]', 'Two repeated answers must not recover';
  end loop;
  result := pg_temp.repeated_refresh('thin-carrier','10000000-0000-4000-8000-000000000001');
  assert result->0->>'state'='recovered', 'Three repeated answers must recover the incident';
  -- Like missing input, another parcel's repeated answer does not answer for a failing parcel's streak.
  for i in 1..3 loop result := pg_temp.health_sample('thin-streak',false,'refresh'); end loop;
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  for i in 1..3 loop result := pg_temp.repeated_refresh('thin-streak','20000000-0000-4000-8000-000000000001'); end loop;
  assert result='[]', 'Another parcel repeating a thin answer must not clear a still-failing parcel';
  -- Nor does it dilute the outage rate.
  for i in 1..30 loop perform pg_temp.repeated_refresh('thin-rate',gen_random_uuid()); end loop;
  for i in 1..5 loop result := pg_temp.health_sample('thin-rate',false,'refresh',gen_random_uuid()); end loop;
  assert result->0->>'state'='open' and (result->0->>'attempts')::int=5, 'Repeated thin answers must not dilute the outage rate';
  -- A quiet parcel's answer without news counts like them: toward recovery, never toward the rate or for another parcel.
  for i in 1..3 loop result := pg_temp.health_sample('quiet-carrier',false,'refresh'); end loop;
  assert result->0->>'state'='open', 'A quiet carrier''s only parcel failing three times must alert';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  for i in 1..3 loop result := pg_temp.quiet_refresh('quiet-carrier','20000000-0000-4000-8000-000000000001'); end loop;
  assert result='[]', 'Another parcel answering without news must not clear a still-failing parcel';
  result := pg_temp.quiet_refresh('quiet-carrier','10000000-0000-4000-8000-000000000001');
  assert result->0->>'state'='recovered', 'The failing parcel answering without news after three such answers must recover the incident';
  for i in 1..30 loop perform pg_temp.quiet_refresh('quiet-rate',gen_random_uuid()); end loop;
  for i in 1..5 loop result := pg_temp.health_sample('quiet-rate',false,'refresh',gen_random_uuid()); end loop;
  assert result->0->>'state'='open' and (result->0->>'attempts')::int=5, 'Answers without news must not dilute the outage rate';
  -- Samples counted apart (a shared quota's refusal, a wait on rate limits, a parcel nothing has answered for) open
  -- nothing, and neither dilute the rate nor answer for another parcel.
  for i in 1..30 loop
    perform public.record_tracking_health(gen_random_uuid(),gen_random_uuid(),jsonb_build_array(jsonb_build_object(
      'kind','refresh','subject','apart-rate','healthy',true,'details',jsonb_build_object('category',(array['rate_limit_wait','unanswered'])[i%2+1]))));
    perform public.record_tracking_health(gen_random_uuid(),null,jsonb_build_array(jsonb_build_object(
      'kind','provider','subject','apart-rate','healthy',true,'details',jsonb_build_object('category','shared_quota'))));
  end loop;
  for i in 1..5 loop result := pg_temp.health_sample('apart-rate',false,'refresh',gen_random_uuid()); end loop;
  assert result->0->>'state'='open' and (result->0->>'attempts')::int=5, 'Samples counted apart must not dilute the refresh rate';
  for i in 1..10 loop result := pg_temp.health_sample('apart-rate',false); end loop;
  assert result->0->>'state'='open' and (result->0->>'attempts')::int=10, 'Shared quota refusals must not dilute the lookup rate';
  perform pg_temp.health_sample('apart-streak',false,'refresh','20000000-0000-4000-8000-000000000001');
  perform public.record_tracking_health(gen_random_uuid(),'10000000-0000-4000-8000-000000000001',jsonb_build_array(jsonb_build_object(
    'kind','refresh','subject','apart-streak','healthy',true,'details',jsonb_build_object('category','rate_limit_wait'))));
  for i in 1..3 loop result := pg_temp.health_sample('apart-streak',false,'refresh','30000000-0000-4000-8000-000000000001'); end loop;
  assert result->0->>'consecutive_failures'='true', 'A parcel only waiting must not stand for an answer beside another parcel''s streak';

  for i in 1..10 loop result := pg_temp.health_sample('half-failing',i%2=0); end loop;
  assert result='[]', 'Exactly 50 percent must not alert';
  result := pg_temp.health_sample('half-failing',false);
  assert result->0->>'state'='open';

  for i in 1..5 loop result := pg_temp.health_sample('rate-carrier',false,'refresh',gen_random_uuid()); end loop;
  assert result->0->>'state'='open' and result->0->>'consecutive_failures'='false', 'Five failures across parcels must trigger the rate condition';

  -- A healthy not-found answer recovers an incident but never dilutes the outage rate.
  for i in 1..10 loop result := pg_temp.answered_sample('probe-carrier'); end loop;
  for i in 1..9 loop result := pg_temp.health_sample('probe-carrier',false); end loop;
  assert result='[]', 'Answered probes must not count toward the ten-lookup minimum';
  result := pg_temp.health_sample('probe-carrier',false);
  assert result->0->>'state'='open' and (result->0->>'attempts')::int=10, 'Ten real failures must alert despite healthy not-found answers';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  assert pg_temp.answered_sample('probe-carrier')='[]';
  assert pg_temp.answered_sample('probe-carrier')='[]';
  assert pg_temp.answered_sample('probe-carrier')='[]', 'Answered probes must not recover while every real lookup failed';
  update public.tracking_health_samples set observed_at=now()-interval '25 hours'
    where subject='probe-carrier' and not healthy;
  result := pg_temp.answered_sample('probe-carrier');
  assert result->0->>'state'='recovered', 'Answered probes must recover an incident once its failures have aged out';
  -- Samples are kept a week, but the rules read the last day: a parcel's two failures 25 hours ago
  -- and one now are no streak.
  for i in 1..2 loop perform pg_temp.health_sample('aged-carrier',false,'refresh','20000000-0000-4000-8000-000000000003'); end loop;
  update public.tracking_health_samples set observed_at=now()-interval '25 hours' where subject='aged-carrier';
  assert pg_temp.health_sample('aged-carrier',false,'refresh','20000000-0000-4000-8000-000000000003')='[]',
    'Failures older than a day must not make a streak';
  assert (select count(*) from public.tracking_health_samples where subject='aged-carrier')=3,
    'Samples older than a day must be kept for the week';
  update public.tracking_health_samples set observed_at=now()-interval '8 days'
    where subject='aged-carrier' and observed_at < now()-interval '1 day';
  perform pg_temp.health_sample('other-tier',true);
  assert (select count(*) from public.tracking_health_samples where subject='aged-carrier')=1,
    'Samples older than a week must be deleted';
  -- A tier that is no longer probed cannot recover; its incident closes when the evidence expires.
  for i in 1..10 loop result := pg_temp.health_sample('retired-tier',false,'direct'); end loop;
  assert result->0->>'state'='open';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  assert (select active from public.tracking_health_incidents where kind='direct' and subject='retired-tier');
  assert pg_temp.health_sample('other-tier',true)='[]';
  assert (select active from public.tracking_health_incidents where kind='direct' and subject='retired-tier'),
    'An incident with evidence inside the window must stay open';
  update public.tracking_health_samples set observed_at=now()-interval '25 hours' where subject='retired-tier';
  update public.tracking_health_incidents set last_notified_at=now()-interval '25 hours' where subject='retired-tier';
  result := pg_temp.health_sample('other-tier',true);
  assert jsonb_array_length(result)=1 and result->0->>'state'='closed' and result->0->>'kind'='direct'
    and result->0->>'subject'='retired-tier', 'An expired incident must send a closed notice';
  notice_id := (result->0->>'id')::uuid;
  assert pg_temp.health_sample('other-tier',true)='[]', 'A closed notice must not be sent twice within its lease';
  update public.tracking_health_incidents set lease_until=now()-interval '1 second' where subject='retired-tier';
  result := pg_temp.health_sample('other-tier',true);
  assert (result->0->>'id')::uuid=notice_id, 'A closed notice must be sent again until it is acknowledged';
  perform public.ack_tracking_health(array[notice_id]);
  assert (select not active and last_notified_at < now()-interval '24 hours'
    from public.tracking_health_incidents where kind='direct' and subject='retired-tier'),
    'An incident whose evidence expired must close, keeping its last notification time';
  -- A notice still waiting for delivery keeps its incident until it has been acknowledged.
  for i in 1..10 loop result := pg_temp.health_sample('unsent-tier',false,'direct'); end loop;
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  update public.tracking_health_samples set observed_at=now()-interval '3 hours' where subject='unsent-tier';
  update public.tracking_health_samples set observed_at=now()-interval '25 hours'
    where attempt_id=(select attempt_id from public.tracking_health_samples where subject='unsent-tier' limit 1);
  for i in 1..3 loop result := pg_temp.health_sample('unsent-tier',true,'direct'); end loop;
  assert result->0->>'state'='recovered';
  update public.tracking_health_samples set observed_at=now()-interval '25 hours' where subject='unsent-tier';
  assert pg_temp.health_sample('other-tier',true)='[]';
  assert (select active and pending is not null from public.tracking_health_incidents where kind='direct' and subject='unsent-tier'),
    'A pending recovery notice must survive the sweep';
  -- A direct step the carrier no longer runs closes once three lookups in a row answered after it.
  for i in 1..10 loop result := pg_temp.health_sample('bypassed-tier',false,'direct'); end loop;
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  update public.tracking_health_samples set observed_at=now()-interval '7 hours' where subject='bypassed-tier';
  for i in 1..3 loop
    assert pg_temp.health_sample('bypassed-tier',true)='[]', 'Fewer than three later lookups must keep a direct incident open';
  end loop;
  result := pg_temp.health_sample('bypassed-tier',true);
  assert jsonb_array_length(result)=1 and result->0->>'state'='closed' and result->0->>'reason'='bypassed'
    and result->0->>'kind'='direct', 'A bypassed direct step must send a closed notice';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  assert (select not active from public.tracking_health_incidents where kind='direct' and subject='bypassed-tier');
  -- A failed lookup among the three keeps it open.
  for i in 1..10 loop result := pg_temp.health_sample('flaky-tier',false,'direct'); end loop;
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  update public.tracking_health_samples set observed_at=now()-interval '7 hours' where subject='flaky-tier';
  perform pg_temp.health_sample('flaky-tier',true);
  perform pg_temp.health_sample('flaky-tier',false);
  perform pg_temp.health_sample('flaky-tier',true);
  assert pg_temp.health_sample('flaky-tier',true)='[]';
  assert (select active and pending is null from public.tracking_health_incidents where kind='direct' and subject='flaky-tier'),
    'A failed lookup after the direct step must keep its incident open';
  -- So does a direct step paused for less than six hours, as DHL Express's is after a CAPTCHA.
  for i in 1..10 loop result := pg_temp.health_sample('paused-tier',false,'direct'); end loop;
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  update public.tracking_health_samples set observed_at=now()-interval '40 minutes' where subject='paused-tier';
  for i in 1..4 loop
    assert pg_temp.health_sample('paused-tier',true)='[]', 'A paused direct step must keep its incident open';
  end loop;
  assert (select active and pending is null from public.tracking_health_incidents where kind='direct' and subject='paused-tier'),
    'A paused direct step must keep its incident open';
  -- A direct step that still runs and fails beside a fallback that answers stays open.
  for i in 1..13 loop
    result := public.record_tracking_health(gen_random_uuid(),null,jsonb_build_array(
      jsonb_build_object('kind','direct','subject','rescued-tier','healthy',false,'details','{}'::jsonb),
      jsonb_build_object('kind','provider','subject','rescued-tier','healthy',true,'details','{}'::jsonb)));
    if i=10 then perform public.ack_tracking_health(array[(result->0->>'id')::uuid]); end if;
  end loop;
  assert (select active and pending is null from public.tracking_health_incidents where kind='direct' and subject='rescued-tier'),
    'A direct step that still fails must keep its incident open while a fallback answers';
  -- A direct step failing only in checks whose refresh answered through another step is rescued: no incident.
  for i in 1..10 loop result := pg_temp.direct_check('rescued-direct',false,true); end loop;
  assert pg_temp.direct_notice(result,'rescued-direct') is null
    and (select not active from public.tracking_health_incidents where kind='direct' and subject='rescued-direct'),
    'A direct step every refresh survived must open no incident';
  -- An open direct incident closes once every failure of its window was rescued, and stays closed.
  for i in 1..10 loop result := pg_temp.direct_check('rescued-later',false,false); end loop;
  assert pg_temp.direct_notice(result,'rescued-later')->>'state'='open',
    'Direct failures whose checks went unanswered must open an incident';
  perform public.ack_tracking_health(array[(pg_temp.direct_notice(result,'rescued-later')->>'id')::uuid]);
  assert pg_temp.direct_notice(pg_temp.direct_check('rescued-later',false,true),'rescued-later') is null,
    'A direct incident with an unrescued failure in its window must stay open';
  update public.tracking_health_samples set observed_at=now()-interval '25 hours'
    where kind='direct' and subject='rescued-later' and attempt_id in (
      select attempt_id from public.tracking_health_samples where kind='refresh' and subject='rescued-later' and not healthy);
  result := pg_temp.direct_check('rescued-later',false,true);
  assert pg_temp.direct_notice(result,'rescued-later')->>'state'='closed'
    and pg_temp.direct_notice(result,'rescued-later')->>'reason'='rescued',
    'A direct incident whose window was all rescued must close';
  perform public.ack_tracking_health(array[(pg_temp.direct_notice(result,'rescued-later')->>'id')::uuid]);
  update public.tracking_health_incidents set last_notified_at=now()-interval '7 hours' where kind='direct' and subject='rescued-later';
  assert pg_temp.direct_notice(pg_temp.direct_check('rescued-later',false,true),'rescued-later') is null
    and (select not active from public.tracking_health_incidents where kind='direct' and subject='rescued-later'),
    'A closed rescued direct incident must not reopen while its failures are rescued';
  -- A rescued failure counts toward no outage: one unanswered check among rescued ones reopens nothing.
  assert pg_temp.direct_notice(pg_temp.direct_check('rescued-later',false,false),'rescued-later') is null
    and (select not active from public.tracking_health_incidents where kind='direct' and subject='rescued-later'),
    'One unanswered check among rescued ones must not reopen a direct incident';
  for i in 1..9 loop result := pg_temp.direct_check('rescued-later',false,false); end loop;
  assert pg_temp.direct_notice(result,'rescued-later')->>'state'='open'
    and (pg_temp.direct_notice(result,'rescued-later')->>'attempts')::int=13
    and (pg_temp.direct_notice(result,'rescued-later')->>'failures')::int=10
    and not (pg_temp.direct_notice(result,'rescued-later')->'rescued')::boolean,
    'Ten unanswered checks, a fifth of the day''s direct checks or more, must reopen it, counted among all of them';
  perform public.ack_tracking_health(array[(pg_temp.direct_notice(result,'rescued-later')->>'id')::uuid]);
  -- Nor does a day of rescued failures with one unanswered check, now or earlier in the window, open one.
  for i in 1..9 loop perform pg_temp.direct_check('unrescued-now',false,true); end loop;
  assert pg_temp.direct_notice(pg_temp.direct_check('unrescued-now',false,false),'unrescued-now') is null
    and (select not active from public.tracking_health_incidents where kind='direct' and subject='unrescued-now'),
    'A direct failure whose refresh failed among rescued ones must open no incident';
  perform pg_temp.direct_check('unrescued-earlier',false,false);
  for i in 1..9 loop result := pg_temp.direct_check('unrescued-earlier',false,true); end loop;
  assert pg_temp.direct_notice(result,'unrescued-earlier') is null
    and (select not active from public.tracking_health_incidents where kind='direct' and subject='unrescued-earlier'),
    'An earlier unanswered direct failure among rescued ones must open no incident';
  -- Ten unanswered checks open an incident only as a fifth of the day's direct checks or more, those a
  -- later step answered included.
  for i in 1..41 loop perform pg_temp.direct_check('busy-direct',false,true); end loop;
  for i in 1..10 loop result := pg_temp.direct_check('busy-direct',false,false); end loop;
  assert pg_temp.direct_notice(result,'busy-direct') is null
    and (select not active from public.tracking_health_incidents where kind='direct' and subject='busy-direct'),
    'Ten unanswered checks under a fifth of the day''s direct checks must open no incident';
  result := pg_temp.direct_check('busy-direct',false,false);
  assert pg_temp.direct_notice(result,'busy-direct')->>'state'='open'
    and (pg_temp.direct_notice(result,'busy-direct')->>'attempts')::int=52
    and (pg_temp.direct_notice(result,'busy-direct')->>'failures')::int=11,
    'Unanswered checks over a fifth of the day''s direct checks must open an incident';
  -- An open direct incident recovers only after two hours without an unanswered check.
  for i in 1..10 loop result := pg_temp.health_sample('clean-hours',false,'direct'); end loop;
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  update public.tracking_health_samples set observed_at=now()-interval '25 hours'
    where attempt_id=(select attempt_id from public.tracking_health_samples where subject='clean-hours' limit 1);
  for i in 1..4 loop
    assert pg_temp.health_sample('clean-hours',true,'direct')='[]',
      'A direct incident with an unanswered check in the last two hours must not recover';
  end loop;
  update public.tracking_health_samples set observed_at=now()-interval '3 hours' where subject='clean-hours' and not healthy
    and observed_at >= now()-interval '2 hours';
  result := pg_temp.health_sample('clean-hours',true,'direct');
  assert result->0->>'state'='recovered', 'A direct incident must recover after two clean hours';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  -- A direct step challenged on every check, whose lookups answer through the next step, closes once
  -- its unanswered checks are under the threshold, none came in two hours and its three latest lookups answered.
  for i in 1..10 loop result := pg_temp.own_check('answered-tier',false,false,false); end loop;
  assert pg_temp.notice(result,'direct','answered-tier')->>'state'='open', 'Unanswered checks must open a direct incident';
  perform public.ack_tracking_health(array(select (n->>'id')::uuid from jsonb_array_elements(result) n));
  assert pg_temp.notice(pg_temp.own_check('answered-tier',false,true,true),'direct','answered-tier') is null,
    'A direct incident must stay open while its unanswered checks still pass the threshold';
  update public.tracking_health_samples set observed_at=now()-interval '25 hours' where kind='direct' and subject='answered-tier'
    and attempt_id in (select attempt_id from public.tracking_health_samples where kind='refresh' and subject='answered-tier'
      and not healthy order by observed_at limit 5);
  perform pg_temp.own_check('answered-tier',false,false,false);
  for i in 1..3 loop
    result := pg_temp.own_check('answered-tier',false,true,true);
    if i < 3 then
      assert pg_temp.notice(result,'direct','answered-tier') is null, 'Fewer than three answered lookups must keep it open';
    end if;
  end loop;
  assert pg_temp.notice(pg_temp.own_check('answered-tier',false,true,true),'direct','answered-tier') is null,
    'A direct incident with an unanswered check in the last two hours must stay open';
  update public.tracking_health_samples set observed_at=now()-interval '3 hours' where kind='direct' and subject='answered-tier'
    and observed_at >= now()-interval '2 hours' and attempt_id in (
      select attempt_id from public.tracking_health_samples where kind='refresh' and subject='answered-tier' and not healthy);
  result := pg_temp.own_check('answered-tier',false,true,true);
  assert pg_temp.notice(result,'direct','answered-tier')->>'state'='closed'
    and pg_temp.notice(result,'direct','answered-tier')->>'reason'='answered'
    and (pg_temp.notice(result,'direct','answered-tier')->>'attempts')::int=12
    and (pg_temp.notice(result,'direct','answered-tier')->>'failures')::int=6,
    'A direct incident whose lookups answer under the threshold must close after two clean hours';
  perform public.ack_tracking_health(array[(pg_temp.notice(result,'direct','answered-tier')->>'id')::uuid]);
  assert (select not active from public.tracking_health_incidents where kind='direct' and subject='answered-tier');
  -- A tier still failing when traffic resumes opens a new incident at once.
  for i in 1..10 loop result := pg_temp.health_sample('retired-tier',false,'direct'); end loop;
  assert result->0->>'state'='open', 'A closed incident must reopen on fresh failures';
  assert not has_function_privilege('authenticated','public.record_tracking_health(uuid,uuid,jsonb)','execute');
  assert not has_table_privilege('anon','public.tracking_health_samples','select');
end;
$$;
-- A carrier's own lookup counts by its final outcome and alerts on its own; its direct step's incident
-- is the app's quiet figure.
do $$
declare result jsonb;
begin
  -- Both open in checks that got no answer at all: each has its notice, the lookup's not deferring.
  for i in 1..10 loop result := pg_temp.own_check('unanswered-carrier',false,false,false); end loop;
  assert pg_temp.notice(result,'direct','unanswered-carrier')->>'state'='open'
    and pg_temp.notice(result,'provider','unanswered-carrier')->>'state'='open'
    and not pg_temp.notice(result,'provider','unanswered-carrier') ? 'covered',
    'An own lookup failing beside a failing direct step must alert';
  perform public.ack_tracking_health(array[(pg_temp.notice(result,'direct','unanswered-carrier')->>'id')::uuid,
    (pg_temp.notice(result,'provider','unanswered-carrier')->>'id')::uuid]);
  update public.tracking_health_incidents set last_notified_at=now()-interval '7 hours' where kind='provider' and subject='unanswered-carrier';
  result := pg_temp.own_check('unanswered-carrier',false,false,true);
  assert pg_temp.notice(result,'provider','unanswered-carrier')->>'state'='open'
    and not pg_temp.notice(result,'provider','unanswered-carrier') ? 'covered',
    'An own-lookup reminder beside an open direct incident must alert';
  perform public.ack_tracking_health(array[(pg_temp.notice(result,'provider','unanswered-carrier')->>'id')::uuid]);
  -- A direct step that fails on every check while the lookup's browser step answers each one: the
  -- lookup opens nothing.
  for i in 1..12 loop result := pg_temp.own_check('firewalled-carrier',false,true,true); end loop;
  assert pg_temp.notice(result,'provider','firewalled-carrier') is null
    and (select not active from public.tracking_health_incidents where kind='provider' and subject='firewalled-carrier'),
    'An own lookup that answered past its direct step must open no incident';
  -- A universal provider has no direct step: unchanged.
  for i in 1..10 loop result := pg_temp.health_sample('universal-provider',false); end loop;
  assert result->0->>'state'='open' and not result->0 ? 'covered' and not result->0 ? 'rescued',
    'A universal provider''s notice must not change';
end;
$$;
-- Expected JD abstentions remain queryable but cannot mask or create actionable outages.
truncate public.tracking_health_samples, public.tracking_health_incidents;
create function pg_temp.jd_abstention(subject text default 'jd-logistics', kind text default 'provider')
returns jsonb language sql as $$
  select public.record_tracking_health(gen_random_uuid(),null,jsonb_build_array(jsonb_build_object(
    'kind',kind,'subject',subject,'healthy',false,'details',jsonb_build_object(
      'category','challenge','reason','verification_unreadable','error_type','ChallengeError','step','trawl'))));
$$;
do $$
declare result jsonb; notice_id uuid;
begin
  for i in 1..12 loop
    assert pg_temp.jd_abstention()='[]', 'Expected JD matcher abstentions must not open an outage';
  end loop;
  assert (select count(*) from public.tracking_health_samples where subject='jd-logistics' and not healthy)=12,
    'Abstentions must remain failed samples, never fabricated successes';
  assert (select sum(abstentions) from metrics.verification_abstentions)=12,
    'Grafana must be able to count persisted scheduled abstentions';
  assert has_table_privilege('metrics_reader','metrics.verification_abstentions','select');
  assert not has_table_privilege('metrics_reader','metrics.verification_abstentions','insert');
  assert not has_table_privilege('metrics_reader','public.tracking_health_samples','select');
  assert not has_table_privilege('anon','metrics.verification_abstentions','select');
  assert not has_table_privilege('authenticated','metrics.verification_abstentions','select');

  update public.tracking_health_incidents set active=true,
    pending=jsonb_build_object('id',gen_random_uuid(),'state','open'), lease_until=now()-interval '1 second'
    where kind='provider' and subject='jd-logistics';
  result := public.record_tracking_health(gen_random_uuid(),null,'[]');
  assert result->0->>'state'='closed' and result->0->>'reason'='verification_abstained',
    'An old abstention-only outage must close as a review signal, not recover';
  notice_id := (result->0->>'id')::uuid;
  perform public.ack_tracking_health(array[notice_id]);
  assert not (select active from public.tracking_health_incidents where kind='provider' and subject='jd-logistics');
  assert pg_temp.jd_abstention()='[]', 'An abstention-only incident must stay closed';

  -- Interleaving many abstentions must not dilute real errors or replace their evidence.
  for i in 1..9 loop
    assert pg_temp.health_sample('jd-logistics',false)='[]';
    assert pg_temp.jd_abstention()='[]';
  end loop;
  result := pg_temp.health_sample('jd-logistics',false);
  assert result->0->>'state'='open' and (result->0->>'attempts')::int=10
    and (result->0->>'failures')::int=10 and result->0->'evidence'->>'error_type'='TransportError',
    'Ten actionable failures must still alert with actionable evidence';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  for i in 1..3 loop assert pg_temp.jd_abstention()='[]'; end loop;
  assert (select active from public.tracking_health_incidents where kind='provider' and subject='jd-logistics'),
    'Abstentions cannot count as the three successful probes needed for recovery';

  for i in 1..9 loop assert pg_temp.health_sample('jd-logistics',true)='[]'; end loop;
  result := pg_temp.health_sample('jd-logistics',true);
  assert result->0->>'state'='recovered' and (result->0->>'attempts')::int=20,
    'Actual successful lookups still recover once the actionable failure rate allows it';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);

  for i in 1..9 loop assert pg_temp.jd_abstention('another-carrier')='[]'; end loop;
  result := pg_temp.jd_abstention('another-carrier');
  assert result->0->>'state'='open', 'Other carriers must not inherit this JD policy';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  for i in 1..9 loop assert pg_temp.jd_abstention('jd-logistics','direct')='[]'; end loop;
  result := pg_temp.jd_abstention('jd-logistics','direct');
  assert result->0->>'state'='open', 'A direct-step fault is not a final JD matcher abstention';
end;
$$;
-- A provider asked about once an hour that refuses every lookup opens on its run of failures, which the rate misses.
do $$
declare result jsonb;
begin
  insert into public.packages(id, user_id, tracking_number, carrier, one_off) values
    ('50000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000009', 'STREAKTEST1', 'unknown', false),
    ('50000000-0000-4000-8000-000000000002', null, 'STREAKTEST1', 'unknown', true);
  insert into public.tracking_sync_attempts(id, package_id, trigger, configured_carrier, started_at)
    select ('51000000-0000-4000-8000-00000000000' || n)::uuid,
      ('50000000-0000-4000-8000-00000000000' || (1 + n % 2))::uuid, 'scheduled', 'unknown', now()
    from generate_series(1, 4) n;
  -- A day of answers, then failures an hour apart, a quarter of an hour apart, or for copies of one number.
  insert into public.tracking_health_samples(attempt_id, kind, subject, healthy, details, observed_at)
    select gen_random_uuid(), 'provider', subject, true, '{"category":"ok"}'::jsonb, now() - interval '10 hours'
    from unnest(array['streak-hourly','streak-quarterly','streak-one-number']) subject, generate_series(1, 20);
  insert into public.tracking_health_samples(attempt_id, kind, subject, healthy, details, observed_at)
    select gen_random_uuid(), 'provider', 'streak-hourly', false, '{"error_type":"TransportError"}'::jsonb, now() - make_interval(hours => h)
    from generate_series(1, 3) h
    union all
    select gen_random_uuid(), 'provider', 'streak-quarterly', false, '{"error_type":"TransportError"}'::jsonb, now() - make_interval(mins => 15 * m)
    from generate_series(1, 3) m
    union all
    select ('51000000-0000-4000-8000-00000000000' || h)::uuid, 'provider', 'streak-one-number', false, '{"error_type":"TransportError"}'::jsonb,
      now() - make_interval(hours => h)
    from generate_series(1, 3) h;
  assert pg_temp.health_sample('streak-quarterly',false)='[]', 'Four failures inside two hours are left to the rate';
  assert pg_temp.health_sample('streak-one-number',false,'provider',null,'51000000-0000-4000-8000-000000000004')='[]',
    'Copies of one number refused for hours are that number''s, not an outage';
  result := pg_temp.health_sample('streak-hourly',false);
  assert result->0->>'state'='open' and (result->0->>'consecutive_failures')::boolean
    and (result->0->>'failures')::int=4 and (result->0->>'attempts')::int=24,
    'Four failed lookups over three hours for different parcels must open an incident under the rate';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  for i in 1..2 loop assert pg_temp.health_sample('streak-hourly',true)='[]'; end loop;
  result := pg_temp.health_sample('streak-hourly',true);
  assert result->0->>'state'='recovered', 'Three answers end the run and recover';
end;
$$;
-- A provider asked several times an hour that answered all day, then failed every lookup for over two hours, opens on
-- its run though under half of the day failed. A refusal under a shared quota neither ends the run nor counts in it;
-- an answer ends it.
do $$
declare result jsonb;
begin
  insert into public.tracking_health_samples(attempt_id, kind, subject, healthy, details, observed_at)
    select gen_random_uuid(), 'provider', subject, true, '{"category":"ok"}'::jsonb, now() - interval '5 hours' - make_interval(mins => m)
    from unnest(array['run-busy','run-answered']) subject, generate_series(1, 40) m
    union all
    select gen_random_uuid(), 'provider', subject, false, '{"category":"indeterminate","reason":"maintenance_page"}'::jsonb,
      now() - make_interval(mins => 10 * m)
    from unnest(array['run-busy','run-answered']) subject, generate_series(1, 14) m
    union all
    select gen_random_uuid(), 'provider', 'run-busy', true, '{"category":"shared_quota"}'::jsonb, now() - interval '65 minutes'
    union all
    select gen_random_uuid(), 'provider', 'run-answered', true, '{"category":"ok"}'::jsonb, now() - interval '25 minutes';
  result := pg_temp.health_sample('run-busy',false);
  assert result->0->>'state'='open' and (result->0->>'consecutive_failures')::boolean
    and (result->0->>'failures')::int=15 and (result->0->>'attempts')::int=55,
    'Every lookup failing for over two hours after a day of answers must open an incident under the rate';
  assert pg_temp.health_sample('run-answered',false)='[]', 'An answer ends the run';
end;
$$;
-- An incident whose cause was fixed closes once quiet: its latest sample answered, nothing failed for six hours and a
-- provider's day is under half failures. A provider asked a few times a day never gives three answers in a row.
do $$
declare result jsonb; quiet jsonb;
begin
  insert into public.tracking_health_incidents(kind, subject, active, last_notified_at)
    select kind, subject, true, now() - interval '9 hours'
    from (values ('provider','quiet-rare'),('provider','quiet-recent'),('provider','quiet-rate'),('provider','quiet-failing'),
      ('refresh','quiet-refresh')) incident(kind, subject);
  insert into public.tracking_health_samples(attempt_id, kind, subject, healthy, details, observed_at)
    select gen_random_uuid(), 'provider', subject, false, '{"category":"indeterminate"}'::jsonb, now() - make_interval(hours => 8 + 3 * h)
    from unnest(array['quiet-rare','quiet-recent','quiet-failing']) subject, generate_series(1, 4) h
    union all
    select gen_random_uuid(), 'provider', 'quiet-rate', false, '{"category":"indeterminate"}'::jsonb, now() - make_interval(hours => 8, mins => m)
    from generate_series(1, 12) m
    union all
    select gen_random_uuid(), 'provider', subject, true, '{"category":"not_found","reason":"portal_not_found"}'::jsonb, now() - interval '7 hours'
    from unnest(array['quiet-rare','quiet-recent','quiet-rate']) subject
    union all
    select gen_random_uuid(), 'provider', 'quiet-rate', true, '{"category":"ok"}'::jsonb, now() - interval '7 hours 1 minute'
    union all
    select gen_random_uuid(), 'provider', 'quiet-recent', false, '{"category":"indeterminate"}'::jsonb, now() - interval '5 hours'
    union all
    select gen_random_uuid(), 'provider', 'quiet-recent', true, '{"category":"ok"}'::jsonb, now() - interval '4 hours'
    union all
    select gen_random_uuid(), 'provider', 'quiet-failing', true, '{"category":"shared_quota"}'::jsonb, now() - interval '7 hours'
    union all
    select gen_random_uuid(), 'refresh', 'quiet-refresh', healthy, '{}'::jsonb, now() - make_interval(hours => h)
    from (values (false, 9), (false, 8), (true, 7)) sample(healthy, h);
  result := pg_temp.health_sample('quiet-elsewhere',true);
  assert (select count(*) from jsonb_array_elements(result) n where n->>'subject' like 'quiet-%')=2,
    'Only the quiet incidents close: a failure five hours ago, a day over half failures or a failure as the latest answer keep theirs';
  quiet := pg_temp.notice(result,'provider','quiet-rare');
  assert quiet->>'state'='closed' and quiet->>'reason'='quiet' and (quiet->>'failures')::int=4 and (quiet->>'attempts')::int=4,
    'A provider answering once after its failures, with none for six hours, closes as quiet';
  assert pg_temp.notice(result,'refresh','quiet-refresh')->>'reason'='quiet', 'So does a refresh incident';
  perform public.ack_tracking_health(array(select (n->>'id')::uuid from jsonb_array_elements(result) n));
  assert (select count(*) from public.tracking_health_incidents where subject like 'quiet-%' and active)=3;
  assert pg_temp.health_sample('quiet-rare',false)='[]', 'One failure after the answer opens nothing again';
end;
$$;
-- A provider that goes down again within six hours of its recovery opens at once, marked `again` as no notice goes out
-- for it; the six hours run on from the recovery, and an outage that outlasts them is notified. One that fails half its
-- lookups again waits for them, as does a carrier with two parcels that never answer beside others that do.
do $$
declare result jsonb;
begin
  insert into public.tracking_health_incidents(kind, subject, active, last_notified_at)
    values ('provider','again-down',false,now() - interval '3 hours'), ('provider','again-half',false,now() - interval '3 hours'),
      ('refresh','again-two',false,now() - interval '3 hours'), ('refresh','again-all',false,now() - interval '3 hours');
  insert into public.tracking_health_samples(attempt_id, kind, subject, healthy, details, observed_at)
    select gen_random_uuid(), 'provider', subject, true, '{"category":"ok"}'::jsonb, now() - interval '3 hours' - make_interval(mins => m)
    from (values ('again-down', 20), ('again-half', 3)) answered(subject, answers), generate_series(1, answers) m
    union all
    select gen_random_uuid(), 'provider', 'again-down', false, '{"error_type":"TransportError"}'::jsonb, now() - make_interval(mins => 60 * h - 30)
    from generate_series(1, 3) h
    union all
    select gen_random_uuid(), 'provider', 'again-half', m = 5, '{"category":"transport"}'::jsonb, now() - make_interval(mins => 10 * m)
    from generate_series(1, 12) m;
  insert into public.tracking_health_samples(attempt_id, kind, subject, package_id, healthy, details, observed_at)
    select gen_random_uuid(), 'refresh', subject, ('a9000000-0000-4000-8000-00000000000' || parcel)::uuid, parcel = 3, '{"category":"transport"}'::jsonb,
      now() - make_interval(mins => 50 * h - 20 - parcel)
    from (values ('again-two', 1), ('again-two', 2), ('again-two', 3), ('again-all', 1), ('again-all', 2)) checked(subject, parcel), generate_series(1, 3) h;
  result := pg_temp.health_sample('again-down',false);
  assert result->0->>'state'='open' and (result->0->>'again')::boolean, 'A second outage must open within six hours of the recovery';
  perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  assert (select active and last_notified_at = now() - interval '3 hours' from public.tracking_health_incidents where subject='again-down'),
    'The second outage is open, and its notice still counts from the recovery';
  assert pg_temp.health_sample('again-down',false)='[]', 'An open incident says nothing more within the six hours';
  update public.tracking_health_incidents set last_notified_at = now() - interval '7 hours' where subject='again-down';
  result := pg_temp.health_sample('again-down',false);
  assert result->0->>'state'='open' and result->0->'again' is null, 'A second outage that lasts is notified once the six hours are over';
  assert pg_temp.health_sample('again-half',false)='[]', 'A provider failing most lookups, with answers between, waits for the six hours';
  assert pg_temp.health_sample('again-two',false,'refresh','a9000000-0000-4000-8000-000000000001')='[]', 'Two parcels that never answer beside one that does wait for the six hours';
  result := pg_temp.health_sample('again-all',false,'refresh','a9000000-0000-4000-8000-000000000001');
  assert result->0->>'state'='open' and (result->0->>'again')::boolean, 'Two parcels that stopped answering with no other that does open at once';
end;
$$;
-- The recovery of an outage opened without a notice leaves the six hours running; that of one Sentry heard of starts them.
do $$
declare result jsonb; name text;
begin
  insert into public.tracking_health_incidents(kind, subject, active, opened_again, last_notified_at)
    values ('provider','again-back',true,true,now() - interval '5 hours'), ('provider','told-back',true,false,now() - interval '5 hours');
  insert into public.tracking_health_samples(attempt_id, kind, subject, healthy, details, observed_at)
    select gen_random_uuid(), 'provider', subject, false, '{"category":"transport"}'::jsonb, now() - interval '1 hour'
    from unnest(array['again-back', 'told-back']) subject;
  foreach name in array array['again-back', 'told-back'] loop
    for i in 1..3 loop result := pg_temp.health_sample(name,true); end loop;
    assert result->0->>'state'='recovered', 'Three answers must end the outage of ' || name;
    perform public.ack_tracking_health(array[(result->0->>'id')::uuid]);
  end loop;
  assert (select not active and not opened_again and last_notified_at = now() - interval '5 hours' from public.tracking_health_incidents where subject='again-back'),
    'An outage without a notice leaves the clock of the one before it';
  assert (select not active and last_notified_at = now() from public.tracking_health_incidents where subject='told-back'), 'A notified outage starts the six hours at its recovery';
end;
$$;
-- An answer opens nothing, even with the six hours just over and most of the day's lookups failed: the next failure does.
do $$
declare result jsonb;
begin
  insert into public.tracking_health_incidents(kind, subject, active, last_notified_at)
    values ('provider','answer-first',false,now() - interval '6 hours 1 minute');
  insert into public.tracking_health_samples(attempt_id, kind, subject, healthy, details, observed_at)
    select gen_random_uuid(), 'provider', 'answer-first', m % 4 = 0, '{"category":"transport"}'::jsonb, now() - make_interval(mins => 5 * m)
    from generate_series(1, 20) m;
  assert pg_temp.health_sample('answer-first',true)='[]', 'An answer must not open an outage';
  result := pg_temp.health_sample('answer-first',false);
  assert result->0->>'state'='open' and (result->0->>'attempts')::integer=22, 'The next failure opens it, with the answer counted';
end;
$$;
rollback;
