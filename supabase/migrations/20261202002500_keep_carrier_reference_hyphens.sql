-- Some trackers find a parcel only by the reference as its shipper wrote it, hyphens included, and
-- the characters alone do not give the reference back: an IQ Fulfillment or ZMC Express order
-- reference, letters and digits in parts joined by hyphens; a Pošta bez hranic package number, the
-- client's id, a hyphen and the shipper's reference; and a client's reference on the tracker of a
-- forwarder on the NextSLS platform. A parcel added under one of these carriers keeps such a reference
-- in capitals, without spaces; any other number is stored as before. The scraper's
-- carrierTrackingNumber() makes the same choices, from which the server sends the number, and so does
-- each app's port of it.
--
-- private.carrier_tracking_number, which create_owned_package and create_one_off_parcel call once the
-- number has passed their check, gains these cases, and like the scraper reads a number of more than
-- 64 characters as any other. Their check refuses a dash other than a hyphen, which the scraper reads
-- as the hyphen of a ZMC Express or Pošta bez hranic reference, so the server sends those with it.
-- A parcel moved to another carrier keeps its reference, so the format check takes a reference of
-- capitals, digits, underscores and hyphens whatever the carrier, as it takes a Tiui folio's and a
-- JRS Express reference's shapes.

do $migration$
declare
  definition text := pg_get_functiondef('private.carrier_tracking_number(text,text)'::regprocedure);
begin
  if position('iqfulfillment' in definition) <> 0 then
    raise exception 'carrier_tracking_number already keeps an IQ Fulfillment reference';
  end if;
  if position($tiui$p_carrier = 'tiui'$tiui$ in definition) = 0
      or position($jrs$p_carrier = 'jrs-express'$jrs$ in definition) = 0 then
    raise exception 'carrier_tracking_number changed';
  end if;
  if position('private.carrier_tracking_number' in pg_get_functiondef('public.create_owned_package(text,text,text,text,text)'::regprocedure)) = 0
      or position('private.carrier_tracking_number' in pg_get_functiondef('public.create_one_off_parcel(text,text,text,text,text,text,text)'::regprocedure)) = 0 then
    raise exception 'create_owned_package or create_one_off_parcel no longer calls carrier_tracking_number';
  end if;
end;
$migration$;

create or replace function private.carrier_tracking_number(p_tracking_number text, p_carrier text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when char_length(given.raw) > 64 then read.plain
    when p_carrier = 'tiui' and read.typed ~ '^[0-9]{1,4}-[0-9]{1,3}-[0-9]{1,6}$' then read.typed
    -- An airbill and its branch code, neither of them zeros alone.
    when p_carrier = 'jrs-express' and read.typed ~ '^[0-9]{1,10}-[0-9]{1,4}$'
      and read.typed !~ '(^|-)0+(-|$)' then read.typed
    -- Capitals and digits, one hyphen between its parts, 5 to 40 characters with a digit.
    when p_carrier in ('iqfulfillment', 'zmc-express') and parts.parted ~ '^[A-Z0-9]+(-[A-Z0-9]+)+$'
      and char_length(parts.parted) between 5 and 40 and parts.parted ~ '[0-9]' then parts.parted
    -- 3 to 5 digits, a hyphen and 3 to 15 capitals and digits, 20 characters at most.
    when p_carrier = 'posta-bez-hranic' and read.capitals ~ '^[0-9]{3,5}-[A-Z0-9]{3,15}$'
      and char_length(read.capitals) <= 20 then read.capitals
    -- 3 to 40 capitals, digits, underscores and hyphens, with a hyphen and a digit.
    when p_carrier in (
        '1j1log', 'anyangda', 'auhawk', 'baijing-logistics', 'baishun', 'baisiyu', 'changfu-freight',
        'fanou-lianyun', 'feitu', 'ges-dongfang-huanqiu', 'gorto', 'haohui-logistics', 'haoyun-guangzhou',
        'heiliu', 'hexing-international', 'hongchen-lianyun', 'hosto', 'huanqiudi', 'jialin56', 'jiede-scm',
        'jimi-cross-border', 'jingchenen', 'jiyuan-scm', 'jy-express', 'kunyuan', 'lanjing',
        'letong-cross-border', 'lianyeint', 'meijia-cross-border', 'onewhale', 'ouchi-scm', 'ougu',
        'ouke-cross-border', 'ppex', 'qianhai-gongxiang', 'saijing', 'saiyascm', 'senyu', 'shandianmao',
        'shengda-cross-border', 'shunsu', 'tenghui', 'wanmeng', 'xiangtai', 'xinghuo-scm', 'xinguofeng',
        'xuanfeng', 'xxz365', 'yingtai-cross-border', 'yinuoda', 'yiwu-jieda', 'yongshengda',
        'youlaiyouwang', 'yqs', 'yuanteng-yuntong', 'yuntuo', 'yunyi-scm', 'zhixuan-yuncang', 'zhiye-scm',
        'zhongnan-tongda'
      ) and read.capitals ~ '^[A-Z0-9_-]{3,40}$' and position('-' in read.capitals) > 0
      and read.capitals ~ '[0-9]' then read.capitals
    else read.plain
  end
  from (select coalesce(p_tracking_number, '') as raw) as given
  cross join lateral (
    select
      regexp_replace(given.raw, '[[:space:]]', '', 'g') as typed,
      upper(regexp_replace(given.raw, '[[:space:]]', '', 'g')) as capitals,
      upper(regexp_replace(given.raw, '[[:space:].-]', '', 'g')) as plain
  ) as read
  cross join lateral (
    select trim(both '-' from regexp_replace(read.capitals, '-+', '-', 'g')) as parted
  ) as parts;
$$;

revoke all on function private.carrier_tracking_number(text, text) from public, anon, authenticated;

do $migration$
declare
  expression text;
begin
  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_number_format_check';
  if expression is null
      or position('[0-9]{1,10}-[0-9]{1,4}' in expression) = 0
      or position('[A-Z0-9_-]' in expression) <> 0 then
    raise exception 'Tracking number format constraint changed';
  end if;
  execute 'alter table public.packages drop constraint packages_tracking_number_format_check, '
    || 'add constraint packages_tracking_number_format_check check (('
    || expression
    || $check$) or (tracking_number ~ '^[A-Z0-9_-]+$' and position('-' in tracking_number) > 0 and tracking_number ~ '[0-9]')) not valid$check$;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261202002500_keep_carrier_reference_hyphens') on conflict do nothing;
