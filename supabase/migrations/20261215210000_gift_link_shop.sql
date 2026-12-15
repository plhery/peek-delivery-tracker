-- A gift's words may name the shop the parcel came from (`shop`), released with its name after delivery: the
-- link's view serves the whole of `gift_words` only to its owner and once the gift is delivered, and its early
-- words hold the note and who it is from alone (20261125200000_parcel_notes).
alter table public.parcel_links drop constraint parcel_links_gift_words_check;
alter table public.parcel_links add constraint parcel_links_gift_words_check check (
  gift_words is null or (
    jsonb_typeof(gift_words) = 'object'
    and gift_words ?& array['name', 'note', 'from']
    and gift_words - array['name', 'note', 'from', 'shop', 'early'] = '{}'::jsonb
    and jsonb_typeof(gift_words->'name') in ('string', 'null')
    and jsonb_typeof(gift_words->'note') in ('string', 'null')
    and jsonb_typeof(gift_words->'from') in ('string', 'null')
    and (not gift_words ? 'shop' or jsonb_typeof(gift_words->'shop') in ('string', 'null'))
    and (not gift_words ? 'early' or jsonb_typeof(gift_words->'early') = 'boolean')
    and coalesce(length(gift_words->>'name'), 0) <= 80
    and coalesce(length(gift_words->>'note'), 0) <= 280
    and coalesce(length(gift_words->>'from'), 0) <= 60
    and coalesce(length(gift_words->>'shop'), 0) <= 40
  )
);

insert into public.applied_migrations (name) values ('20261215210000_gift_link_shop') on conflict do nothing;
