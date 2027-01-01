-- The tracking API for shops (docs/SHOP_API.md). A shop's parcel is a row of public.packages with no account
-- (api_customer_id says whose it is), checked by the API's own lane alone, and a row of public.api_parcels that holds
-- what the shop gave and the last answer it reads. The reader's lists, claims and counts never take those packages.
--
-- Before its server. The way back: PEEK_SHOP_API unset in the server, then delete the customers and drop these tables.

create table public.api_customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  callback_url text check (callback_url ~ '^https://' and char_length(callback_url) <= 2048),
  callback_secret text check (callback_secret ~ '^whsec_[A-Za-z0-9+/]{32,}={0,2}$'),
  -- The secret it replaced signs beside it until then, so a shop changes its own side without missing a call.
  callback_previous_secret text,
  callback_previous_until timestamptz,
  callback_answered_at timestamptz,
  callback_failing_since timestamptz,
  callback_warned_at timestamptz,
  -- The share of its pack that was left when its last warning was due (20 or 5), and the one still to be sent.
  low_warned smallint check (low_warned in (20, 5)),
  low_warning_due smallint check (low_warning_due in (20, 5)),
  created_at timestamptz not null default now(),
  check ((callback_url is null) or (callback_secret is not null))
);
comment on table public.api_customers is 'An account that uses the tracking API for shops (docs/SHOP_API.md).';

create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.api_customers (id) on delete cascade,
  mode text not null check (mode in ('live', 'test')),
  key_hash text not null unique check (key_hash ~ '^[0-9a-f]{64}$'),
  hint text not null check (char_length(hint) = 4),
  -- A test key follows test numbers alone: its page shows it whole again. A live key is shown once and never kept.
  plain text check (plain is null or mode = 'test'),
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);
create index api_keys_customer_idx on public.api_keys (customer_id, created_at);
comment on table public.api_keys is 'The keys of a shop, as SHA-256 hashes: two live ones and a test one work at a time.';

create table public.api_credit_packs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.api_customers (id) on delete cascade,
  source text not null check (source in ('free', 'grant', 'purchase')),
  credits integer not null check (credits > 0),
  remaining integer not null check (remaining between 0 and credits),
  price_cents integer check (price_cents >= 0),
  currency text check (currency in ('eur', 'usd')),
  -- The payment service's own id of the payment: the same payment never gives two packs.
  payment_ref text unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  refunded_at timestamptz,
  check (source <> 'purchase' or (price_cents is not null and currency is not null and payment_ref is not null))
);
create index api_credit_packs_customer_idx on public.api_credit_packs (customer_id, expires_at);
create unique index api_credit_packs_one_free_idx on public.api_credit_packs (customer_id) where source = 'free';
comment on table public.api_credit_packs is 'Parcels a shop may follow: a pack is used from the one that expires first.';

alter table public.packages add column api_customer_id uuid references public.api_customers (id) on delete cascade;
comment on column public.packages.api_customer_id is
  'The shop that follows the parcel through the API. It has no reader, and only the API''s lane checks it.';
create index packages_api_customer_idx on public.packages (api_customer_id) where api_customer_id is not null;
alter table public.packages drop constraint packages_owner_required_check;
alter table public.packages add constraint packages_owner_required_check
  check (user_id is not null or one_off or api_customer_id is not null) not valid;
alter table public.packages add constraint packages_api_customer_alone_check
  check (api_customer_id is null or (user_id is null and not one_off)) not valid;

create table public.api_parcels (
  id text primary key check (id ~ '^pcl_[0-9A-Za-z]{22}$'),
  customer_id uuid not null references public.api_customers (id) on delete cascade,
  package_id uuid unique references public.packages (id) on delete set null,
  tracking_number text not null check (char_length(tracking_number) between 1 and 80),
  -- The number without what people type around it: one customer follows it once.
  number_key text not null,
  -- What the shop gave, kept apart from the package: a carrier that does not want a postcode is not told one.
  carrier text,
  reference text check (char_length(reference) <= 200),
  label text check (char_length(label) <= 120),
  postcode text check (char_length(postcode) <= 12),
  phone_last4 text check (phone_last4 ~ '^[0-9]{4}$'),
  country text check (country ~ '^[A-Z]{2}$'),
  shipped_at timestamptz,
  -- Changed by the shop since the last check, which starts by taking them.
  input_changed boolean not null default false,
  input_changes integer not null default 0,
  pack_id uuid references public.api_credit_packs (id) on delete set null,
  credit text not null check (credit in ('held', 'spent', 'returned', 'none')),
  -- The answer as the shop reads it, without the fields above (src/server/shopApi/parcel.ts).
  state jsonb not null default '{}'::jsonb check (jsonb_typeof(state) = 'object'),
  status text generated always as (coalesce(state ->> 'status', 'pending')) stored,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_checked_at timestamptz,
  last_answer_at timestamptz,
  first_in_line boolean not null default false,
  next_check_at timestamptz,
  checking_until timestamptz,
  ended text check (ended in ('delivered', 'returned', 'not_found', 'silent')),
  ended_at timestamptz,
  test text check (test in ('journey', 'pickup', 'postcode', 'nothing')),
  check ((ended is null) = (ended_at is null)),
  check (test is null or (package_id is null and credit = 'none'))
);
create unique index api_parcels_number_idx on public.api_parcels (customer_id, number_key) where test is null;
create index api_parcels_tracking_number_idx on public.api_parcels (customer_id, tracking_number) where test is null;
create index api_parcels_due_idx on public.api_parcels (first_in_line desc, next_check_at) where next_check_at is not null;
create index api_parcels_updated_idx on public.api_parcels (customer_id, updated_at, id);
create index api_parcels_reference_idx on public.api_parcels (customer_id, reference) where reference is not null;
create index api_parcels_pack_idx on public.api_parcels (pack_id) where pack_id is not null;
create index api_parcels_ended_idx on public.api_parcels (ended_at) where ended_at is not null;
comment on table public.api_parcels is 'A parcel a shop follows: what the shop gave, and the answer it reads.';

create table public.api_callbacks (
  id text primary key check (id ~ '^msg_[0-9A-Za-z]{22}$'),
  customer_id uuid not null references public.api_customers (id) on delete cascade,
  parcel_id text not null references public.api_parcels (id) on delete cascade,
  type text not null check (type in ('parcel.updated', 'parcel.needs_input', 'parcel.ended')),
  payload jsonb not null,
  state text not null default 'waiting' check (state in ('waiting', 'sending', 'answered', 'failed')),
  attempts integer not null default 0,
  created_at timestamptz not null default clock_timestamp(),
  next_attempt_at timestamptz,
  sending_until timestamptz,
  tried_at timestamptz,
  last_status integer,
  last_error text check (char_length(last_error) <= 200),
  last_ms integer
);
create index api_callbacks_due_idx on public.api_callbacks (next_attempt_at) where state in ('waiting', 'sending');
create index api_callbacks_parcel_idx on public.api_callbacks (parcel_id, created_at);
create index api_callbacks_customer_idx on public.api_callbacks (customer_id, created_at desc);
comment on table public.api_callbacks is 'The calls made to a shop''s server, kept seven days: each holds the parcel as it was.';

create table public.api_usage_days (
  day date not null,
  customer_id uuid not null references public.api_customers (id) on delete cascade,
  registered integer not null default 0,
  tests integer not null default 0,
  refused integer not null default 0,
  returned integer not null default 0,
  deleted integer not null default 0,
  checks integer not null default 0,
  answers integer not null default 0,
  callbacks integer not null default 0,
  callbacks_failed integer not null default 0,
  primary key (customer_id, day)
);
comment on table public.api_usage_days is 'What a shop used in a UTC day: its limits and the dashboard count from it.';

-- A carrier that answers only so many questions leaves the readers' share untouched.
create table public.api_carrier_checks (
  day date not null,
  carrier text not null,
  checks integer not null default 0,
  last_at timestamptz,
  primary key (day, carrier)
);
comment on table public.api_carrier_checks is 'The API''s checks a day of the carriers it asks only so often.';

do $$
declare
  made text;
begin
  foreach made in array array['api_customers', 'api_keys', 'api_credit_packs', 'api_parcels', 'api_callbacks', 'api_usage_days',
    'api_carrier_checks'] loop
    execute format('alter table public.%I enable row level security', made);
    execute format('revoke all on public.%I from public, anon, authenticated', made);
    execute format('grant all on public.%I to service_role', made);
  end loop;
end;
$$;

-- A parcel's package goes with it, whoever deletes it.
create function private.forget_api_package()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.packages where id = old.package_id and api_customer_id = old.customer_id;
  return null;
end;
$$;
revoke all on function private.forget_api_package() from public, anon, authenticated;
create trigger api_parcels_forget_package after delete on public.api_parcels
  for each row when (old.package_id is not null) execute function private.forget_api_package();

-- Adds what a customer used today. Names are the counters' own columns.
create function public.count_api_usage(p_customer_id uuid, p_counts jsonb)
returns void
language sql
set search_path = ''
as $$
  insert into public.api_usage_days as kept
    (day, customer_id, registered, tests, refused, returned, deleted, checks, answers, callbacks, callbacks_failed)
  select (now() at time zone 'UTC')::date, p_customer_id,
    coalesce((p_counts ->> 'registered')::integer, 0), coalesce((p_counts ->> 'tests')::integer, 0),
    coalesce((p_counts ->> 'refused')::integer, 0), coalesce((p_counts ->> 'returned')::integer, 0),
    coalesce((p_counts ->> 'deleted')::integer, 0), coalesce((p_counts ->> 'checks')::integer, 0),
    coalesce((p_counts ->> 'answers')::integer, 0), coalesce((p_counts ->> 'callbacks')::integer, 0),
    coalesce((p_counts ->> 'callbacks_failed')::integer, 0)
  on conflict (customer_id, day) do update set
    registered = kept.registered + excluded.registered, tests = kept.tests + excluded.tests,
    refused = kept.refused + excluded.refused, returned = kept.returned + excluded.returned,
    deleted = kept.deleted + excluded.deleted, checks = kept.checks + excluded.checks,
    answers = kept.answers + excluded.answers, callbacks = kept.callbacks + excluded.callbacks,
    callbacks_failed = kept.callbacks_failed + excluded.callbacks_failed;
$$;

-- Makes the account a customer, with its 50 free parcels. Asked again, it answers the customer there is.
create function public.open_api_customer(p_user_id uuid)
returns public.api_customers
language plpgsql
set search_path = ''
as $$
declare
  customer public.api_customers;
begin
  insert into public.api_customers (user_id) values (p_user_id) on conflict (user_id) do nothing returning * into customer;
  if customer.id is null then
    select * into customer from public.api_customers where user_id = p_user_id;
    return customer;
  end if;
  insert into public.api_credit_packs (customer_id, source, credits, remaining, expires_at)
  values (customer.id, 'free', 50, 50, now() + interval '12 months');
  return customer;
end;
$$;

-- Opens the API to the account of an address, run by hand while the API is open to invited shops alone.
create function private.invite_api_customer(p_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  account uuid;
begin
  select id into account from auth.users
  where lower(email) = lower(btrim(p_email)) and not coalesce(is_anonymous, false);
  if account is null then
    raise exception 'No account has this address: the shop signs in to Peek once first' using errcode = 'P0002';
  end if;
  return (public.open_api_customer(account)).id;
end;
$$;
revoke all on function private.invite_api_customer(text) from public, anon, authenticated;

-- Adds a pack, good for twelve months. The same payment told twice gives its pack once.
create function public.grant_api_pack(p_customer_id uuid, p_credits integer, p_source text default 'grant',
  p_price_cents integer default null, p_currency text default null, p_payment_ref text default null)
returns public.api_credit_packs
language plpgsql
set search_path = ''
as $$
declare
  pack public.api_credit_packs;
begin
  perform 1 from public.api_customers where id = p_customer_id for no key update;
  if not found then raise exception 'API_CUSTOMER_NOT_FOUND' using errcode = 'P0002'; end if;
  insert into public.api_credit_packs (customer_id, source, credits, remaining, price_cents, currency, payment_ref, expires_at)
  values (p_customer_id, p_source, p_credits, p_credits, p_price_cents, p_currency, p_payment_ref, now() + interval '12 months')
  on conflict (payment_ref) do nothing
  returning * into pack;
  if pack.id is null then
    select * into pack from public.api_credit_packs where payment_ref = p_payment_ref;
    return pack;
  end if;
  update public.api_customers set low_warned = null, low_warning_due = null where id = p_customer_id;
  return pack;
end;
$$;

create function public.api_credits_left(p_customer_id uuid)
returns integer
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(remaining), 0)::integer from public.api_credit_packs
  where customer_id = p_customer_id and refunded_at is null and expires_at > now();
$$;

-- A new key. Two live keys work at a time, so a shop changes its key without stopping: a third is refused (null).
-- A new test key replaces the one before.
create function public.add_api_key(p_customer_id uuid, p_mode text, p_hash text, p_hint text, p_plain text default null)
returns public.api_keys
language plpgsql
set search_path = ''
as $$
declare
  made public.api_keys;
begin
  perform 1 from public.api_customers where id = p_customer_id for no key update;
  if not found then raise exception 'API_CUSTOMER_NOT_FOUND' using errcode = 'P0002'; end if;
  if p_mode = 'test' then
    update public.api_keys set revoked_at = now(), plain = null
    where customer_id = p_customer_id and mode = 'test' and revoked_at is null;
  elsif (select count(*) from public.api_keys where customer_id = p_customer_id and mode = 'live' and revoked_at is null) >= 2 then
    return null;
  end if;
  insert into public.api_keys (customer_id, mode, key_hash, hint, plain)
  values (p_customer_id, p_mode, p_hash, p_hint, p_plain) returning * into made;
  return made;
end;
$$;

-- Takes a shop's parcels, each on its own: one that cannot be taken says why and the others go on. An item holds only
-- what the shop gave, so a field left out keeps what the parcel has. `package` is the row its checks read.
-- A parcel's credit is held here, spent at the carrier's first answer and given back when no answer ever comes
-- (record_api_check). The same number sent again is the same parcel, unless it ended without arriving.
create function public.register_api_parcels(p_customer_id uuid, p_items jsonb, p_customer_limit integer, p_total_limit integer)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  item jsonb;
  kept public.api_parcels;
  made public.api_parcels;
  outcome text;
  outcomes jsonb := '[]'::jsonb;
  used integer;
  total integer;
  tests integer;
  waiting integer;
  pack uuid;
  package uuid;
  details boolean;
  inputs boolean;
  counted_new integer := 0;
  counted_tests integer := 0;
  counted_refused integer := 0;
  left_now integer;
  newest integer;
  level smallint;
  keys constant text[] := array(select value ->> 'number_key' from jsonb_array_elements(p_items));
  numbers constant text[] := array(select value ->> 'number' from jsonb_array_elements(p_items));
begin
  perform 1 from public.api_customers where id = p_customer_id for no key update;
  if not found then raise exception 'API_CUSTOMER_NOT_FOUND' using errcode = 'P0002'; end if;
  select coalesce(sum(usage.registered) filter (where usage.customer_id = p_customer_id), 0), coalesce(sum(usage.registered), 0),
    coalesce(sum(usage.tests) filter (where usage.customer_id = p_customer_id and usage.day = (now() at time zone 'UTC')::date), 0)
  into used, total, tests
  from public.api_usage_days as usage where usage.day > (now() at time zone 'UTC')::date - 30;
  select count(*) into waiting from public.api_parcels
  where customer_id = p_customer_id and test is null and last_checked_at is null and next_check_at is not null;
  -- Parcels are held before packs, as the end of a check holds them, so that neither waits for the other.
  perform 1 from public.api_parcels
  where customer_id = p_customer_id and test is null and (number_key = any(keys) or tracking_number = any(numbers))
  order by id for update;

  for item in select value from jsonb_array_elements(p_items) loop
    kept := null;
    made := null;
    outcome := null;

    if item ? 'parcel_id' then
      select * into kept from public.api_parcels where customer_id = p_customer_id and id = item ->> 'parcel_id' and test is null for update;
    elsif item ->> 'test' is null then
      -- As it was sent, or as its carrier writes it: DPD's "MPS…" code and its 14 digits are one parcel.
      select * into kept from public.api_parcels
      where customer_id = p_customer_id and test is null
        and (number_key = item ->> 'number_key' or tracking_number = item ->> 'number')
      order by number_key = item ->> 'number_key' desc limit 1 for update;
    elsif item ->> 'test' = 'postcode' and item ? 'postcode' then
      -- The test parcel that asks for a postcode is given it as a real one is: its number sent again.
      select * into kept from public.api_parcels
      where customer_id = p_customer_id and test = 'postcode' and postcode is null and ended is null
      order by created_at desc limit 1 for update;
    end if;

    if item ? 'parcel_id' and kept.id is null then
      outcome := 'gone';
    elsif kept.id is not null and coalesce(kept.ended, '') not in ('not_found', 'silent') then
      details := (item ? 'reference' and item ->> 'reference' is distinct from kept.reference)
        or (item ? 'label' and item ->> 'label' is distinct from kept.label)
        or (item ? 'shipped_at' and (item ->> 'shipped_at')::timestamptz is distinct from kept.shipped_at);
      inputs := (item ? 'postcode' and item ->> 'postcode' is distinct from kept.postcode)
        or (item ? 'phone_last4' and item ->> 'phone_last4' is distinct from kept.phone_last4)
        or (item ? 'country' and item ->> 'country' is distinct from kept.country)
        or (item ? 'carrier' and item ->> 'carrier' is distinct from kept.carrier);
      if inputs and kept.input_changes >= 10 then
        outcome := 'input_limit';
        made := kept;
        counted_refused := counted_refused + 1;
      elsif details or inputs then
        update public.api_parcels as parcel set
          reference = case when item ? 'reference' then item ->> 'reference' else parcel.reference end,
          label = case when item ? 'label' then item ->> 'label' else parcel.label end,
          shipped_at = case when item ? 'shipped_at' then (item ->> 'shipped_at')::timestamptz else parcel.shipped_at end,
          postcode = case when item ? 'postcode' then item ->> 'postcode' else parcel.postcode end,
          phone_last4 = case when item ? 'phone_last4' then item ->> 'phone_last4' else parcel.phone_last4 end,
          country = case when item ? 'country' then item ->> 'country' else parcel.country end,
          carrier = case when item ? 'carrier' then item ->> 'carrier' else parcel.carrier end,
          -- What it waited for may be here now. When the carrier still wants it, the next check says so, and the shop is told again.
          state = case when inputs and parcel.ended is null then parcel.state || '{"needs": []}'::jsonb else parcel.state end,
          input_changed = parcel.input_changed or inputs,
          input_changes = parcel.input_changes + case when inputs then 1 else 0 end,
          first_in_line = parcel.first_in_line or (inputs and parcel.ended is null),
          next_check_at = case when inputs and parcel.ended is null then now() else parcel.next_check_at end,
          version = parcel.version + 1, updated_at = now()
        where parcel.id = kept.id returning * into made;
        outcome := 'updated';
      else
        made := kept;
        outcome := 'existing';
      end if;

    elsif item ->> 'test' is not null then
      if tests >= 200 then
        outcome := 'test_limit';
        counted_refused := counted_refused + 1;
      else
        insert into public.api_parcels (id, customer_id, tracking_number, number_key, reference, label, postcode, phone_last4,
          country, shipped_at, credit, first_in_line, next_check_at, test, state)
        values (item ->> 'id', p_customer_id, item ->> 'number', item ->> 'number_key', item ->> 'reference', item ->> 'label',
          item ->> 'postcode', item ->> 'phone_last4', item ->> 'country', (item ->> 'shipped_at')::timestamptz, 'none', true, now(),
          item ->> 'test', coalesce(item -> 'state', '{}'::jsonb))
        returning * into made;
        outcome := 'created';
        tests := tests + 1;
        counted_tests := counted_tests + 1;
      end if;

    elsif used >= p_customer_limit or total >= p_total_limit then
      outcome := 'month_limit';
      counted_refused := counted_refused + 1;

    else
      -- Undone together when the package is refused: the credit goes back with it.
      begin
        update public.api_credit_packs set remaining = remaining - 1
        where id = (select open.id from public.api_credit_packs as open
          where open.customer_id = p_customer_id and open.remaining > 0 and open.refunded_at is null and open.expires_at > now()
          order by open.expires_at, open.created_at limit 1)
        returning id into pack;
        if pack is null then
          outcome := 'no_credit';
          counted_refused := counted_refused + 1;
        else
          -- One that ended without arriving starts afresh under its id with the details it had, and its version goes on.
          if kept.id is not null then
            delete from public.api_parcels where id = kept.id;
          end if;
          insert into public.packages (user_id, one_off, api_customer_id, tracking_number, label, carrier, carrier_named_by,
            tracking_url, dpd_postcode, phone_digits, carrier_data, unrecognized_number)
          values (null, false, p_customer_id, item #>> '{package,tracking_number}', '', item #>> '{package,carrier}',
            item #>> '{package,carrier_named_by}', item #>> '{package,tracking_url}', item #>> '{package,dpd_postcode}',
            item #>> '{package,phone_digits}', coalesce(item #> '{package,carrier_data}', '{}'::jsonb),
            item #>> '{package,unrecognized_number}')
          returning id into package;
          insert into public.api_parcels (id, customer_id, package_id, tracking_number, number_key, carrier, reference, label,
            postcode, phone_last4, country, shipped_at, input_changed, pack_id, credit, version, first_in_line, next_check_at, state)
          values (coalesce(kept.id, item ->> 'id'), p_customer_id, package, item #>> '{package,tracking_number}', item ->> 'number_key',
            case when item ? 'carrier' then item ->> 'carrier' else kept.carrier end,
            case when item ? 'reference' then item ->> 'reference' else kept.reference end,
            case when item ? 'label' then item ->> 'label' else kept.label end,
            case when item ? 'postcode' then item ->> 'postcode' else kept.postcode end,
            case when item ? 'phone_last4' then item ->> 'phone_last4' else kept.phone_last4 end,
            case when item ? 'country' then item ->> 'country' else kept.country end,
            case when item ? 'shipped_at' then (item ->> 'shipped_at')::timestamptz else kept.shipped_at end, true, pack, 'held', coalesce(kept.version, 0) + 1,
            waiting < 20, now() + make_interval(secs => least(greatest(waiting - 20, 0) * 3, 14400)),
            coalesce(item -> 'state', '{}'::jsonb))
          returning * into made;
          outcome := 'created';
          used := used + 1;
          total := total + 1;
          waiting := waiting + 1;
          counted_new := counted_new + 1;
        end if;
      exception when check_violation then
        made := null;
        outcome := 'invalid';
        counted_refused := counted_refused + 1;
      end;
    end if;

    outcomes := outcomes || jsonb_build_array(jsonb_build_object('outcome', outcome,
      'parcel', case when made.id is not null then to_jsonb(made) end));
  end loop;

  perform public.count_api_usage(p_customer_id,
    jsonb_build_object('registered', counted_new, 'tests', counted_tests, 'refused', counted_refused));

  left_now := public.api_credits_left(p_customer_id);
  if counted_new > 0 then
    select credits into newest from public.api_credit_packs
    where customer_id = p_customer_id and refunded_at is null and expires_at > now() order by created_at desc, id limit 1;
    level := case when left_now <= newest * 0.05 then 5 when left_now <= newest * 0.2 then 20 end;
    update public.api_customers set low_warned = level, low_warning_due = level
    where id = p_customer_id and level is not null and (low_warned is null or level < low_warned);
  end if;
  return jsonb_build_object('results', outcomes, 'left', left_now);
end;
$$;

-- The next parcel due, and holds it for its check, but for those of the carriers left for now (`p_skip`, with 'unknown' for
-- a parcel whose carrier is not known yet): they stay due. Test parcels go apart: they ask no carrier.
create function public.claim_api_check(p_test boolean, p_seconds integer, p_skip text[] default '{}')
returns setof public.api_parcels
language sql
set search_path = ''
as $$
  with due as (
    select parcel.id from public.api_parcels as parcel
    where parcel.next_check_at <= now() and (parcel.checking_until is null or parcel.checking_until < now())
      and (parcel.test is not null) = p_test and coalesce(parcel.state ->> 'carrier', 'unknown') <> all (p_skip)
    order by parcel.first_in_line desc, parcel.next_check_at
    limit 1
    for update skip locked
  )
  update public.api_parcels as parcel set checking_until = now() + make_interval(secs => p_seconds)
  from due where parcel.id = due.id
  returning parcel.*;
$$;

-- Ends a check. `p_state` is the new answer, null when nothing changed. Answers null when the shop changed the parcel
-- meanwhile (another version): the check is then told again on what it is now.
create function public.record_api_check(p_id text, p_version integer, p_at timestamptz, p_asked boolean, p_answered boolean,
  p_next_check_at timestamptz, p_state jsonb default null, p_ended text default null, p_callbacks jsonb default '[]'::jsonb)
returns public.api_parcels
language plpgsql
set search_path = ''
as $$
declare
  parcel public.api_parcels;
  refunded uuid;
begin
  select * into parcel from public.api_parcels where id = p_id for update;
  if not found or parcel.version <> p_version then return null; end if;

  update public.api_parcels as kept set
    state = coalesce(p_state, kept.state),
    version = kept.version + case when p_state is null and p_ended is null then 0 else 1 end,
    updated_at = case when p_state is null and p_ended is null then kept.updated_at else p_at end,
    last_checked_at = case when p_asked then p_at else kept.last_checked_at end,
    last_answer_at = case when p_answered then p_at else kept.last_answer_at end,
    credit = case when kept.credit = 'held' and p_answered then 'spent'
      when kept.credit = 'held' and p_ended = 'not_found' then 'returned' else kept.credit end,
    input_changed = kept.input_changed and not p_asked,
    first_in_line = false,
    next_check_at = case when p_ended is null then p_next_check_at end,
    checking_until = null,
    ended = p_ended,
    ended_at = case when p_ended is not null then p_at end
  where kept.id = p_id returning * into parcel;

  if parcel.credit = 'returned' and parcel.pack_id is not null then
    update public.api_credit_packs set remaining = remaining + 1
    where id = parcel.pack_id and remaining < credits returning id into refunded;
    update public.api_parcels set pack_id = null where id = p_id returning * into parcel;
  end if;

  insert into public.api_callbacks (id, customer_id, parcel_id, type, payload, next_attempt_at)
  select call ->> 'id', parcel.customer_id, parcel.id, call ->> 'type', call -> 'payload', now()
  from jsonb_array_elements(p_callbacks) as call
  join public.api_customers as customer on customer.id = parcel.customer_id and customer.callback_url is not null;

  perform public.count_api_usage(parcel.customer_id, jsonb_build_object(
    'checks', case when p_asked and parcel.test is null then 1 else 0 end,
    'answers', case when p_answered and parcel.test is null then 1 else 0 end,
    'returned', case when refunded is not null then 1 else 0 end));
  return parcel;
end;
$$;

-- When a carrier the API asks only so often may be asked: null for now, which counts the check, else the time to come back.
create function public.take_api_carrier_check(p_carrier text, p_limit integer default null, p_apart_seconds integer default 0)
returns timestamptz
language plpgsql
set search_path = ''
as $$
declare
  today constant date := (clock_timestamp() at time zone 'UTC')::date;
  asked public.api_carrier_checks;
  free timestamptz;
begin
  insert into public.api_carrier_checks (day, carrier) values (today, p_carrier) on conflict do nothing;
  select * into asked from public.api_carrier_checks where day = today and carrier = p_carrier for update;
  free := asked.last_at + make_interval(secs => p_apart_seconds);
  if asked.checks >= p_limit then return (today + 1)::timestamp at time zone 'UTC'; end if;
  if free > clock_timestamp() then return free; end if;
  update public.api_carrier_checks set checks = checks + 1, last_at = clock_timestamp() where day = today and carrier = p_carrier;
  return null;
end;
$$;

-- Stops following a parcel and deletes all Peek holds of it. A credit still held goes back to its pack.
create function public.delete_api_parcel(p_customer_id uuid, p_id text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  parcel public.api_parcels;
begin
  -- The shop before its parcels, as when it sends some.
  perform 1 from public.api_customers where id = p_customer_id for no key update;
  delete from public.api_parcels where id = p_id and customer_id = p_customer_id returning * into parcel;
  if not found then return false; end if;
  if parcel.credit = 'held' then
    update public.api_credit_packs set remaining = remaining + 1 where id = parcel.pack_id and remaining < credits;
  end if;
  perform public.count_api_usage(p_customer_id, jsonb_build_object('deleted', case when parcel.test is null then 1 else 0 end,
    'returned', case when parcel.credit = 'held' then 1 else 0 end));
  return true;
end;
$$;

-- Where a shop's calls go. A first address takes the secret given; another keeps the secret there is.
create function public.set_api_callback(p_customer_id uuid, p_url text, p_secret text)
returns public.api_customers
language plpgsql
set search_path = ''
as $$
declare
  customer public.api_customers;
begin
  update public.api_customers set callback_url = p_url, callback_secret = coalesce(callback_secret, p_secret),
    callback_failing_since = null, callback_warned_at = null, callback_answered_at = null
  where id = p_customer_id returning * into customer;
  if p_url is null then
    update public.api_callbacks set state = 'failed', next_attempt_at = null, sending_until = null
    where customer_id = p_customer_id and state in ('waiting', 'sending');
  else
    update public.api_callbacks set next_attempt_at = now() where customer_id = p_customer_id and state = 'waiting';
  end if;
  return customer;
end;
$$;

-- A new secret. The one before signs beside it for a day.
create function public.replace_api_callback_secret(p_customer_id uuid, p_secret text)
returns public.api_customers
language sql
set search_path = ''
as $$
  update public.api_customers set callback_previous_secret = callback_secret,
    callback_previous_until = now() + interval '1 day', callback_secret = p_secret
  where id = p_customer_id returning *;
$$;

-- The next call to make, with where it goes and what signs it. A parcel's calls go out in the order they were made, and
-- three at most at a time to one shop, or one while its server answers none: a slow server holds back no other.
create function public.claim_api_callback(p_seconds integer)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  call public.api_callbacks;
  customer public.api_customers;
begin
  select waiting.* into call
  from public.api_callbacks as waiting
  join public.api_customers as owner on owner.id = waiting.customer_id and owner.callback_url is not null
  where waiting.next_attempt_at <= now()
    and (waiting.state = 'waiting' or (waiting.state = 'sending' and waiting.sending_until < now()))
    and not exists (select 1 from public.api_callbacks as earlier
      where earlier.parcel_id = waiting.parcel_id and earlier.state in ('waiting', 'sending')
        and (earlier.created_at, earlier.id) < (waiting.created_at, waiting.id))
    and (select count(*) from public.api_callbacks as busy
      where busy.customer_id = waiting.customer_id and busy.state = 'sending' and busy.sending_until >= now())
      < case when owner.callback_failing_since is null then 3 else 1 end
  order by waiting.next_attempt_at
  limit 1
  for update of waiting skip locked;
  if not found then return null; end if;
  update public.api_callbacks set state = 'sending', sending_until = now() + make_interval(secs => p_seconds),
    attempts = attempts + 1 where id = call.id returning * into call;
  select * into customer from public.api_customers where id = call.customer_id;
  return jsonb_build_object('callback', to_jsonb(call), 'url', customer.callback_url, 'secret', customer.callback_secret,
    'previous_secret', case when customer.callback_previous_until > now() then customer.callback_previous_secret end);
end;
$$;

-- Ends a call. One that got no answer waits for `p_next_attempt_at`, or is given up when that is null. The first answer
-- after a silence brings the calls that waited forward.
create function public.record_api_callback(p_id text, p_answered boolean, p_status integer, p_error text, p_ms integer,
  p_next_attempt_at timestamptz)
returns void
language plpgsql
set search_path = ''
as $$
declare
  call public.api_callbacks;
  was_failing timestamptz;
begin
  -- The shop before its calls, as when it changes its address or sends some again.
  select callback_failing_since into was_failing from public.api_customers
  where id = (select customer_id from public.api_callbacks where id = p_id) for no key update;
  update public.api_callbacks set
    state = case when p_answered then 'answered' when p_next_attempt_at is null then 'failed' else 'waiting' end,
    next_attempt_at = case when not p_answered then p_next_attempt_at end,
    sending_until = null, tried_at = now(), last_status = p_status, last_error = left(p_error, 200), last_ms = p_ms
  where id = p_id and state = 'sending' returning * into call;
  if not found then return; end if;
  if p_answered then
    update public.api_customers set callback_answered_at = now(), callback_failing_since = null, callback_warned_at = null
    where id = call.customer_id;
    if was_failing is not null then
      update public.api_callbacks set next_attempt_at = now()
      where customer_id = call.customer_id and state = 'waiting' and next_attempt_at > now();
    end if;
  else
    update public.api_customers set callback_failing_since = coalesce(callback_failing_since, now()) where id = call.customer_id;
  end if;
  perform public.count_api_usage(call.customer_id, jsonb_build_object('callbacks', 1, 'callbacks_failed',
    case when p_answered then 0 else 1 end));
end;
$$;

-- Sends calls again: one, a parcel's last one, or all that failed or wait.
create function public.replay_api_callbacks(p_customer_id uuid, p_id text default null, p_parcel_id text default null)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  again integer;
begin
  perform 1 from public.api_customers where id = p_customer_id for no key update;
  with chosen as (
    select call.id from public.api_callbacks as call
    where call.customer_id = p_customer_id and call.state <> 'sending'
      and case when p_id is not null then call.id = p_id
        when p_parcel_id is not null then call.id = (select last.id from public.api_callbacks as last
          where last.parcel_id = p_parcel_id and last.customer_id = p_customer_id order by last.created_at desc, last.id desc limit 1)
        else call.state in ('failed', 'waiting') end
  )
  update public.api_callbacks as call set state = 'waiting', attempts = 0, next_attempt_at = now(), sending_until = null
  from chosen where call.id = chosen.id;
  get diagnostics again = row_count;
  return again;
end;
$$;

-- What a shop's first page says: its parcels on the way, those the carrier wants something for, and its calls of today.
create function public.api_shop_counts(p_customer_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'following', count(*) filter (where ended is null),
    'needs', count(*) filter (where ended is null and jsonb_array_length(coalesce(state -> 'needs', '[]'::jsonb)) > 0),
    'ended', count(*) filter (where ended is not null)
  ) || (select jsonb_build_object('waiting', count(*) filter (where call.attempts > 0), 'next_try_at', min(call.next_attempt_at)
      filter (where call.attempts > 0), 'oldest_waiting', min(call.created_at) filter (where call.attempts > 0))
    from public.api_callbacks as call where call.customer_id = p_customer_id and call.state in ('waiting', 'sending'))
  || (select jsonb_build_object('calls', coalesce(sum(usage.callbacks), 0), 'calls_failed', coalesce(sum(usage.callbacks_failed), 0))
    from public.api_usage_days as usage where usage.customer_id = p_customer_id and usage.day = (now() at time zone 'UTC')::date)
  from public.api_parcels where customer_id = p_customer_id and test is null;
$$;

-- The shops to write to: a server silent for a day, or a pack almost used. Each is told once.
create function public.claim_api_warnings()
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  silent jsonb;
  low jsonb;
begin
  with told as (
    update public.api_customers set callback_warned_at = now()
    where callback_failing_since < now() - interval '1 day' and callback_warned_at is null and callback_url is not null
    returning id, user_id, callback_url, callback_failing_since
  )
  select coalesce(jsonb_agg(to_jsonb(told)), '[]'::jsonb) into silent from told;
  with due as (
    select id, low_warning_due from public.api_customers where low_warning_due is not null for update skip locked
  ), told as (
    update public.api_customers as customer set low_warning_due = null from due where customer.id = due.id
    returning customer.id, customer.user_id, due.low_warning_due as level
  )
  select coalesce(jsonb_agg(to_jsonb(told) || jsonb_build_object('left', public.api_credits_left(told.id))), '[]'::jsonb)
  into low from told;
  return jsonb_build_object('silent', silent, 'low', low);
end;
$$;

-- What is no longer needed: a parcel 30 days after its end, a test parcel after a day, a call after seven days.
create function public.purge_api_data()
returns integer
language plpgsql
set search_path = ''
as $$
declare
  gone integer;
begin
  delete from public.api_parcels where id in (select id from public.api_parcels
    where ended_at < now() - interval '30 days' or (test is not null and created_at < now() - interval '1 day')
    order by id for update skip locked);
  get diagnostics gone = row_count;
  delete from public.api_callbacks where created_at < now() - interval '7 days' and state in ('answered', 'failed');
  delete from public.api_carrier_checks where day < (now() at time zone 'UTC')::date - 40;
  delete from public.api_usage_days where day < (now() at time zone 'UTC')::date - 800;
  return gone;
end;
$$;

do $$
declare
  signature text;
begin
  foreach signature in array array['count_api_usage(uuid,jsonb)', 'open_api_customer(uuid)', 'grant_api_pack(uuid,integer,text,integer,text,text)',
    'api_credits_left(uuid)', 'add_api_key(uuid,text,text,text,text)', 'register_api_parcels(uuid,jsonb,integer,integer)',
    'claim_api_check(boolean,integer,text[])',
    'record_api_check(text,integer,timestamptz,boolean,boolean,timestamptz,jsonb,text,jsonb)',
    'take_api_carrier_check(text,integer,integer)', 'delete_api_parcel(uuid,text)', 'set_api_callback(uuid,text,text)',
    'replace_api_callback_secret(uuid,text)', 'claim_api_callback(integer)',
    'record_api_callback(text,boolean,integer,text,integer,timestamptz)', 'replay_api_callbacks(uuid,text,text)', 'api_shop_counts(uuid)',
    'claim_api_warnings()', 'purge_api_data()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', signature);
    execute format('grant execute on function public.%s to service_role', signature);
  end loop;
end;
$$;

-- The dashboards' measures and the gaps' list count what readers follow. Two functions are changed where they read packages:
-- Postgres keeps their text as it was written.
do $migration$
declare
  part record;
  definition text;
  changed text;
begin
  for part in select * from (values
    ('metrics.record_carrier_quality(date)',
      'where package.created_at >= starts - interval ''3 days'' and package.created_at < ends - interval ''3 days''',
      'where package.created_at >= starts - interval ''3 days'' and package.created_at < ends - interval ''3 days''
      and package.api_customer_id is null'),
    ('metrics.record_goals(date)', 'where package.created_at < bounds.ends
      and (package.archived_at is null', 'where package.created_at < bounds.ends and package.api_customer_id is null
      and (package.archived_at is null'),
    ('metrics.record_goals(date)', 'and attempt.outcome in (''updated'', ''unchanged'', ''waiting'', ''error'', ''abandoned'')
  ), parcel as (', 'and attempt.outcome in (''updated'', ''unchanged'', ''waiting'', ''error'', ''abandoned'')
      and attempt.package_id not in (select package.id from public.packages as package where package.api_customer_id is not null)
  ), parcel as (')
  ) as parts (name, before, after) loop
    definition := pg_get_functiondef(part.name::regprocedure);
    changed := replace(definition, part.before, part.after);
    if changed = definition then raise exception '% has changed: leave the API''s parcels out of it by hand', part.name; end if;
    execute changed;
  end loop;
end;
$migration$;

-- Built on 20261206235000_carrier_named_by.
create or replace view metrics.carrier_named_days as
select (package.created_at at time zone 'UTC')::date as day,
  package.carrier_named_by as named_by,
  count(*)::integer as parcels
from public.packages as package
where package.carrier_named_by is not null and package.api_customer_id is null
group by 1, 2;

-- Built on 20261208150000_unrecognized_numbers.
create or replace view metrics.unrecognized_number_weeks as
select date_trunc('week', package.created_at at time zone 'UTC')::date as week,
  package.unrecognized_number as filed,
  count(*)::integer as parcels,
  count(*) filter (where package.created_at <= now() - interval '7 days')::integer as week_old,
  count(*) filter (where package.created_at <= now() - interval '7 days' and exists (
    select 1 from public.tracking_events as event
    where event.package_id = package.id and event.provider_event_id not like 'app:%'
      and event.created_at < package.created_at + interval '7 days'))::integer as scanned_in_7_days
from public.packages as package
where package.unrecognized_number is not null and package.api_customer_id is null
group by 1, 2;

-- Built on 20261222213000_pickup_reminders.
create or replace view metrics.last_days_to_collect as
with parcel as (
  select package.id, package.current_stage, package.marked_delivered_at,
    (package.carrier_data ->> 'collect_by')::date as last_day,
    coalesce(preference.timezone, 'Europe/Zurich') as timezone
  from public.packages as package
  left join public.notification_preferences as preference on preference.user_id = package.user_id
  where package.api_customer_id is null and package.carrier_data ? 'collect_by' and pg_input_is_valid(package.carrier_data ->> 'collect_by', 'date')
), ended as (
  select parcel.*, case when parcel.current_stage = 'delivered' or parcel.marked_delivered_at is not null then coalesce(
    (select min(event.occurred_at) from public.tracking_events event where event.package_id = parcel.id and event.stage = 'delivered'),
    parcel.marked_delivered_at
  ) at time zone parcel.timezone end as collected_at
  from parcel
), told as (
  select ended.last_day,
    case
      when exists (select 1 from public.pickup_reminders r where r.package_id = ended.id and r.sent_at is not null) then 'notification'
      when exists (select 1 from public.delivery_emails e where e.package_id = ended.id and e.stage = 'last_day' and e.status = 'sent') then 'email'
      when exists (select 1 from public.pickup_reminders r where r.package_id = ended.id and r.channel = 'email') then 'email_unsent'
      else 'none'
    end as reminder,
    case
      when ended.collected_at < ended.last_day - 1 + time '10:00' then 'before'
      when ended.collected_at < ended.last_day + 1 then 'in_time'
      when ended.collected_at is not null then 'late'
      when ended.current_stage = 'returned' then 'returned'
      else 'waiting'
    end as outcome
  from ended
)
select last_day, reminder, outcome, count(*)::integer as parcels
from told group by last_day, reminder, outcome;

-- Built on 20261226063000_faster_tracking_gaps.
create or replace view private.tracking_gaps as
with recursive source(carrier) as (
  -- Every carrier that ever answered, a step in the index each rather than a read of the month's checks.
  (select attempt.source_carrier from public.tracking_sync_attempts as attempt
    where attempt.outcome in ('updated', 'unchanged') and attempt.source_carrier not in ('unknown', 'intl-post')
    order by attempt.source_carrier limit 1)
  union all
  select (select attempt.source_carrier from public.tracking_sync_attempts as attempt
    where attempt.outcome in ('updated', 'unchanged') and attempt.source_carrier not in ('unknown', 'intl-post')
      and attempt.source_carrier > source.carrier
    order by attempt.source_carrier limit 1)
  from source where source.carrier is not null
), direct as (
  -- Carriers whose own adapter answered a check in the last 30 days.
  select source.carrier
  from source
  cross join lateral (
    select attempt.started_at from public.tracking_sync_attempts as attempt
    where attempt.outcome in ('updated', 'unchanged') and attempt.source_carrier not in ('unknown', 'intl-post')
      and attempt.source_carrier = source.carrier
    order by attempt.started_at desc limit 1
  ) as newest
  where newest.started_at >= now() - interval '30 days'
), parcel as (
  -- The summary names the carrier that answered or, from a provider's answer, the one the
  -- provider names; routing keeps a provider's naming unless that carrier's adapter refuses
  -- the number. An unfiled parcel's support case keeps what today's detection names.
  select package.id as package_id, package.tracking_number, package.carrier, package.created_at,
    package.last_synced_at, package.current_stage is distinct from 'pending' as has_scan,
    package.sync_status = 'error' as failing,
    -- One no adapter has answered for in 30 days, as one only universal providers track, leaves the
    -- parcel to the carrier a provider names as delivering it (delivery_carrier) when that one's
    -- adapter answers: the sync asks it (ROUTING.md).
    case when filed.carrier not in ('unknown', 'intl-post') and filed.carrier not in (select carrier from direct)
           and nullif(package.carrier_data->>'delivery_carrier', '') in (select carrier from direct)
         then package.carrier_data->>'delivery_carrier' else filed.carrier end as could_take,
    nullif(package.carrier_data->>'delivery_carrier', '') as last_mile,
    coalesce(nullif(package.carrier_data->'routing'->'input_needed'->>'carrier', ''),
      nullif(package.carrier_data->'routing'->'input_suggested'->>'carrier', '')) as input_of,
    package.carrier_data->'delivery_probe' as probe,
    nullif(package.carrier_data->>'discovered_carrier', '') as named,
    package.carrier_data->>'tracking_provider' as provider,
    package.carrier_data->>'carrier_answered' = 'true' as answered,
    package.carrier_data->>'carrier_label_alone' = 'true' as label_alone,
    package.carrier_data->'routing' as routing,
    answer.served_by as last_answer_by, answer.started_at as last_answer_at,
    -- The carrier whose answer the sync refused at the latest check one answered, for lacking
    -- the parcel's progress.
    case when latest.error_type = 'ProgressDisappeared' then latest.source_carrier end as refused,
    -- How each carrier's lookup ended at the parcel's latest check, and that check.
    newest.lookups as newest_lookups, newest.id as newest_attempt,
    -- A release's check is no follow-up: nobody asked for it.
    package.user_id is not null or exists (
      select 1 from public.tracking_sync_attempts as attempt
      where attempt.package_id = package.id and attempt.started_at > now() - interval '24 hours'
        and attempt.trigger <> 'release'
    ) as followed
  from public.packages as package
  left join lateral (
    select support.detection_carrier as carrier
    from public.tracking_support_cases as support
    where support.tracking_number = package.tracking_number and package.carrier in ('unknown', 'intl-post')
      and support.detection_confidence = 'high' and support.detection_carrier not in ('unknown', 'intl-post')
    order by support.last_seen desc
    limit 1
  ) as detected on true
  cross join lateral (
    -- For a parcel filed under no carrier, else the carrier whose input Peek asks its reader for.
    select coalesce(nullif(package.carrier_data->>'discovered_carrier', ''),
      nullif(package.carrier_data->'routing'->>'discovered_carrier', ''), detected.carrier,
      case when package.carrier in ('unknown', 'intl-post') then coalesce(
        nullif(package.carrier_data->'routing'->'input_needed'->>'carrier', ''),
        nullif(package.carrier_data->'routing'->'input_suggested'->>'carrier', '')) end,
      package.carrier) as carrier
  ) as filed
  left join lateral (
    select case when attempt.source_carrier = 'unknown' then 'provider'
                when attempt.source_carrier = attempt.configured_carrier then 'adapter'
                else 'other_adapter' end as served_by,
      attempt.started_at
    from public.tracking_sync_attempts as attempt
    where attempt.package_id = package.id and attempt.outcome in ('updated', 'unchanged')
    order by attempt.started_at desc
    limit 1
  ) as answer on true
  left join lateral (
    select attempt.source_carrier, attempt.error_type
    from public.tracking_sync_attempts as attempt
    where attempt.package_id = package.id
      and (attempt.outcome in ('updated', 'unchanged') or attempt.error_type = 'ProgressDisappeared')
    order by attempt.started_at desc
    limit 1
  ) as latest on true
  left join lateral (
    select attempt.id, attempt.lookups
    from public.tracking_sync_attempts as attempt
    where attempt.package_id = package.id
    order by attempt.started_at desc
    limit 1
  ) as newest on true
  where package.archived_at is null and package.api_customer_id is null and coalesce(package.current_stage, '') not in ('delivered', 'returned')
    and (package.carrier_data->>'tracking_provider' is not null or package.sync_status = 'error'
      or answer.served_by = 'provider' or answer.started_at < now() - interval '24 hours')
), classified as (
  select parcel.*, read.why
  from parcel
  -- Worked out once a parcel (offset 0), not again for each use of it below.
  cross join lateral (
    select case when parcel.could_take in ('unknown', 'intl-post') then 'no carrier known'
         -- Whatever its last check stored, failures included, is as old as that check.
         when parcel.last_synced_at < now() - interval '24 hours' then 'not checked for 24 h'
         -- A provider filled in the carrier's partial answer: the parcel is served as meant.
         when parcel.answered and parcel.routing->'partial_history'->>'provider' = parcel.provider
           then 'carrier answers, history kept'
         -- The carrier's rows show its label alone while the provider's progress serves the parcel:
         -- it scans only its own leg, the provider follows the legs before (ROUTING.md). Its check
         -- says so (carrier_label_alone) when the provider's history keeps no row of the label.
         when parcel.answered and parcel.label_alone then 'carrier shows its label alone'
         when parcel.answered and exists (
           select 1 from public.tracking_events as event
           where event.package_id = parcel.package_id and split_part(event.provider_event_id, ':', 1) = parcel.could_take
         ) and not exists (
           select 1 from public.tracking_events as event
           where event.package_id = parcel.package_id and split_part(event.provider_event_id, ':', 1) = parcel.could_take
             and event.stage is distinct from 'registered'
         ) then 'carrier shows its label alone'
         when parcel.answered then 'carrier answered in part'
         -- Peek asks the reader for the input the carrier needs (a delivery postcode).
         when parcel.could_take = parcel.input_of then 'reader asked for input'
         when parcel.routing->'failures'->parcel.could_take->>'user_error' = 'carrier:invalid_input'
           then 'adapter refuses the number'
         -- Routing forgets, unasked, a carrier the provider names whose adapter refuses the number.
         when parcel.could_take = parcel.named and parcel.could_take is distinct from parcel.routing->>'discovered_carrier'
           then 'adapter refuses the number'
         -- Its last answer was set aside (routing.set_aside): its newest scan older than the
         -- parcel's, without movement, on local clocks only, without any date, or behind a
         -- provider's delivered or returned stage. An older one whose newest scan the parcel
         -- already shows adds nothing: the carrier only knows an earlier leg.
         when parcel.routing->'set_aside'->parcel.could_take is not null then
           case parcel.routing->'set_aside'->parcel.could_take->>'reason'
             when 'no_movement' then 'answer shows no movement'
             when 'local_clock' then 'answer on local clocks'
             when 'undated' then 'answer without dates'
             when 'behind_final' then 'answer behind delivered or returned'
             else case when exists (
               select 1 from public.tracking_events as event
               where event.package_id = parcel.package_id
                 and event.occurred_at >= date_trunc('minute', (parcel.routing->'set_aside'->parcel.could_take->>'newest')::timestamptz) - interval '1 minute'
                 and event.occurred_at < date_trunc('minute', (parcel.routing->'set_aside'->parcel.could_take->>'newest')::timestamptz) + interval '2 minutes'
             ) then 'answer shows an earlier leg' else 'answer older than parcel' end end
         -- The carrier has no such parcel while the provider shows only the sender's advance notice
         -- (registered rows): the carrier has nothing to show until it receives the parcel.
         when parcel.routing->'failures'->parcel.could_take->>'kind' in ('not_found', 'no_history')
           and parcel.provider is not null and not exists (
             select 1 from public.tracking_events as event
             where event.package_id = parcel.package_id and coalesce(event.stage, '') not in ('pending', 'registered')
           ) then 'provider shows the notice alone'
         -- A failure whose carrier asked for an input the reader holds (JD Logistics' phone digits, its reason in the
         -- check's fetch step) is a reader input, whatever kind routing filed the failure under.
         when parcel.routing->'failures'->parcel.could_take is not null
           then 'adapter ' || case when parcel.could_take = parcel.carrier and (
               select step.details->>'direct_reason' from public.tracking_sync_attempts as attempt
               join public.tracking_sync_steps as step on step.attempt_id = attempt.id and step.step = 'fetch' and step.details ? 'direct_reason'
               where attempt.package_id = parcel.package_id and attempt.started_at >= now() - interval '7 days'
               order by attempt.started_at desc limit 1
             ) like '%\_required' then 'input_required' else coalesce(parcel.routing->'failures'->parcel.could_take->>'kind', 'failed') end
         -- The delivery carrier a provider names was asked (delivery_probe) and has not scanned the
         -- parcel yet: the parcel follows it once it does.
         when parcel.could_take = parcel.last_mile and parcel.probe->>'carrier' = parcel.last_mile
           then 'delivery carrier yet to scan'
         -- Asked, it answered without the progress the parcel shows, and the sync refused the answer.
         when parcel.could_take = parcel.refused then 'answer lacks the parcel''s progress'
         when parcel.could_take not in (select carrier from direct) then 'no direct answer in 30 days'
         when parcel.routing->>'confirmed_carrier' = parcel.could_take then 'carrier answers, history kept'
         when parcel.provider is null and parcel.last_answer_by is distinct from 'provider' then 'checks failing'
         -- Our own pacing refused its read at the latest check before any request, and the providers answered
         -- meanwhile. The parcel's next check asks it again.
         when parcel.newest_lookups->>parcel.could_take = 'paced' then 'carrier paced'
         -- Asked at the latest check, it failed or had no such parcel, and routing keeps no failure of it: how its
         -- lookup ended, by the last step the check's trail gives it (`imile direct:ok>direct:rate_limited`), else by
         -- the lookup's outcome. Only a carrier that check did not ask was not asked.
         when coalesce(parcel.newest_lookups->>parcel.could_take, 'success') <> 'success' then 'adapter ' || coalesce((
             select nullif(substring(substring(step.details->>'lookup_trail'
               from '(?:^|; )' || regexp_replace(parcel.could_take, '([^a-z0-9-])', '\\\1', 'g') || ' ([^;]+)') from '([^:>]+)$'), 'ok')
             from public.tracking_sync_steps as step
             where step.attempt_id = parcel.newest_attempt and step.step = 'fetch' and step.details ? 'lookup_trail'
             order by step.sequence desc
             limit 1
           ), case parcel.newest_lookups->>parcel.could_take when 'error' then 'failed' else parcel.newest_lookups->>parcel.could_take end)
         else 'carrier not asked' end as why
    offset 0
  ) as read
)
select classified.package_id, classified.tracking_number, classified.carrier, classified.could_take,
  classified.provider, classified.created_at, classified.has_scan, classified.failing, classified.followed,
  classified.last_answer_by, classified.last_answer_at, classified.why,
  case when classified.why = 'no carrier known' then 'no carrier known'
       when classified.why in ('adapter refuses the number', 'adapter not_found', 'adapter no_history',
         'adapter input_required', 'adapter invalid_input') then 'adapter refuses'
       when classified.why = 'carrier answered in part' then 'half-answers'
       when classified.why in ('adapter verification', 'adapter challenge') then 'verification or captcha'
       when classified.why in ('adapter transport', 'adapter rate_limited') then 'transport'
       when classified.why = 'no direct answer in 30 days' then 'no direct answer'
       when classified.why = 'carrier answers, history kept' then 'provider history fuller'
       when classified.why = 'not checked for 24 h' then 'not checked'
       when classified.why = 'carrier not asked' then 'carrier not asked'
       when classified.why = 'answer older than parcel' then 'answer set aside as older'
       when classified.why = 'answer shows an earlier leg' then 'carrier knows an earlier leg'
       when classified.why = 'carrier shows its label alone' then 'carrier knows its label alone'
       when classified.why = 'delivery carrier yet to scan' then 'delivery carrier yet to scan'
       when classified.why = 'provider shows the notice alone' then 'carrier yet to scan'
       when classified.why = 'answer shows no movement' then 'answer without movement'
       when classified.why = 'answer on local clocks' then 'answer on local clocks'
       when classified.why = 'answer without dates' then 'answer without dates'
       when classified.why = 'answer behind delivered or returned' then 'answer behind a final stage'
       when classified.why = 'reader asked for input' then 'reader asked for input'
       when classified.why = 'answer lacks the parcel''s progress' then 'answer refused'
       when classified.why = 'carrier paced' then 'carrier paced'
       else 'adapter fails' end as reason,
  case when classified.why = 'no carrier known' then 'carriers'
       when classified.why in ('carrier answers, history kept', 'answer shows an earlier leg', 'carrier shows its label alone',
         'delivery carrier yet to scan', 'provider shows the notice alone', 'reader asked for input', 'carrier paced') then 'none'
       when classified.why = 'not checked for 24 h' then 'dormant'
       when classified.why in ('carrier not asked', 'answer older than parcel', 'answer lacks the parcel''s progress')
         then 'delivery-tracker'
       when classified.why in ('adapter verification', 'adapter challenge') then 'captcha'
       else 'adapters' end as lane,
  -- What the goals count against direct share and errors: a parcel whose latest answer
  -- came from a provider, or a followed one that has gone 24 h without one or shows an error.
  (classified.has_scan and classified.last_answer_by = 'provider') or (classified.followed and (classified.failing
    or (classified.has_scan and classified.last_answer_at < now() - interval '24 hours'))) as gap
from classified;

-- For the dashboard: what the API did each day, and what waits now. No row names a shop.
create view metrics.shop_api_days as
select usage.day, count(*) filter (where usage.registered > 0)::integer as shops, sum(usage.registered)::integer as registered,
  sum(usage.tests)::integer as tests, sum(usage.refused)::integer as refused, sum(usage.returned)::integer as returned,
  sum(usage.checks)::integer as checks, sum(usage.answers)::integer as answers, sum(usage.callbacks)::integer as callbacks,
  sum(usage.callbacks_failed)::integer as callbacks_failed
from public.api_usage_days as usage
group by usage.day;
create view metrics.shop_api_now as
select
  (select count(*) from public.api_customers)::integer as shops,
  (select count(distinct customer_id) from public.api_credit_packs where source = 'purchase' and refunded_at is null)::integer as paying,
  (select count(*) from public.api_parcels where test is null and ended is null)::integer as followed,
  (select count(*) from public.api_parcels where test is null and next_check_at < now() - interval '15 minutes')::integer as late,
  (select count(*) from public.api_callbacks where state in ('waiting', 'sending'))::integer as callbacks_waiting,
  (select count(*) from public.api_customers where callback_failing_since is not null)::integer as silent_servers;
grant select on metrics.shop_api_days, metrics.shop_api_now to metrics_reader;

insert into public.applied_migrations (name) values ('20270102093100_shop_api') on conflict do nothing;
notify pgrst, 'reload schema';
