-- Let a JD Logistics parcel keep the last four digits of a phone, which JD's tracker asks before it shows a waybill of
-- mainland China. JD's international waybills (JDW) need none, and the server refuses digits for them. The phone digits
-- constraint builds on 20261222130000_trackyourparcel_link_and_j_and_t_egypt_digits, the last that defined it.
-- Database gate: inputs added jd-logistics: phoneDigits, validator phoneLastFour, optional, for numbers matching ^JD(?:\d{13}|[A-VX-Z]\d{12}|[A-Z]{2}\d{11})$, pattern ^[0-9]{4}$
-- Database gate: canonicalInputs added jd-logistics phone: 1234

alter table public.packages
  drop constraint if exists packages_phone_digits_check,
  add constraint packages_phone_digits_check check (
    phone_digits is null or (
      phone_digits ~ '^[0-9]{4}$'
      and carrier in ('j-and-t-mx', 'j-and-t-cn', 'swiftx', 'idexpress', 'buffalo-ex', 'ghn', 'j-and-t-eg', 'jd-logistics')
    )
  );

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261222203000_jd_logistics_phone_digits') on conflict do nothing;
