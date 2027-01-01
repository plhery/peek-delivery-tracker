# Tracking text languages

App copy is fully translated ([shared/locales](../shared/locales/README.md)). Carrier scan
text is a different problem. This page covers what happens to it today and a plan for
translating the rest.

## Today

- Stage headings, app messages and the exact descriptions our adapters synthesize are
  translated through [`shared/tracking-messages.json`](../shared/tracking-messages.json).
- A common scan reads in the reader's language through a scan template. An entry of a
  carrier's `statuses.json` in the scraper names a template of its
  [`data/scan-templates.json`](https://github.com/plhery/universal-parcel-scraper/blob/main/data/scan-templates.json),
  which holds its text in every app language ([CORPUS.md](https://github.com/plhery/universal-parcel-scraper/blob/main/CORPUS.md)).
  The server names it on each served scan (`template`: the id and the language of the
  carrier's wording, from `scanTemplate()` by provider code, then wording, for the stage the scan
  is served in; `servedTemplate` in [`scanTemplates.ts`](../src/server/scanTemplates.ts)), and on each
  step the carrier planned; a relay row served in its scan's words names
  the scan's template, so the apps show the step once. A row stored under no carrier (before the
  parcel's was known, or a provider's row of a third one) is read by its words as the parcel's
  carrier's. While nobody knows that carrier, only a wording every carrier means alike has a
  template: LEX also writes "Out for Delivery" of a parcel bound for a collection point, so
  that stays as written. A reader of another language sees
  the template's text in their language, else English; a reader of the wording's language
  keeps the carrier's words. The apps bundle the texts (web imports the JSON; iOS and Android
  read them from `TrackingMessages.json`), so this needs no request per language
  (`localizedScanWording` in [`scanWording.ts`](../src/lib/scanWording.ts), `eventDescription` in
  `Core.swift` and `Core.kt`).
- Any other carrier description is shown as the carrier wrote it, in the plain words the scraper's newest version gives
  it (`scanWords`): the place named twice, status codes and the Chinese half of a Chinese and English line are left out.
  A scan stored before is served in those words too, and its row keeps its own (`plainlyWorded` in
  [`eventPlaces.ts`](../src/server/eventPlaces.ts)). The [multilingual classifier](https://github.com/plhery/universal-parcel-scraper/blob/main/core/status/language.ts)
  reads wording to pick a stage. It doesn't translate.
- Above such a description in another language than the reader's, the history names the scan's step in theirs ("In
  transit"). The server says which language the carrier's words are in (`wording_language`, from
  [`wordingLanguage.ts`](../src/server/wordingLanguage.ts)): by the script, or by the small words that only one language
  has. It says none for words it can't tell, such as a place, a code or a line in two languages, nor for a notice that
  keeps the step of the scan before it, and those stand alone.
  A step that the line above already says isn't said again, and a shared link that replaces a scan's words drops their
  language with them (`stepsAbove` in [`scanWording.ts`](../src/lib/scanWording.ts), `ParcelDetailView.swift` and
  `ParcelDetailView.kt`).
- Scan locations keep the carrier's text, except for a country it wrote out: a flag leads
  the place and the country's name in the reader's language closes it, so "Zürich, CH"
  reads "🇨🇭 Zürich, Switzerland". The server reads the words with the scraper's
  [`trackingLocation.ts`](https://github.com/plhery/universal-parcel-scraper/blob/main/places/trackingLocation.ts),
  against the country it placed the scan in and the parcel's destination and carriers' home
  countries, and serves the reading with each scan and planned step (`written_place`,
  `writtenPlaces` in [`eventPlaces.ts`](../src/server/eventPlaces.ts)): a region's code reads
  as its country and stays with its town ("BENTIVOGLIO (BO)" on a parcel to Italy is in
  Italy), and a code the scan was placed by, alone or with its country, as its town ("ORD, US" is
  Chicago). The web and both apps show that reading, and read a row without it themselves
  ([`scanPlace.ts`](../src/lib/scanPlace.ts), `TrackingLocation` in
  `PassportStatistics.swift` and `PassportStatistics.kt`). Passport and Friends stamps count
  the served `passport_country`: a final country field or a region's code, read against the
  scans around it too, never a country read from a town; else the country the server placed
  the scan in.
- A scan or planned step location written in a script other than Latin shows the town the
  server placed it in, by the name the scraper's place reader gives it, with its flag and
  country: "深圳市" reads "🇨🇳 Shenzhen, China", and one placed only in a country shows the
  country. A reader keeps the script of their own language as written (Cyrillic in Russian and
  Ukrainian, Chinese characters in Chinese), and a location placed nowhere keeps its text. A location
  that names a country alone ("FR") shows the country's name in the reader's language. The web,
  both apps and notifications do this at display time (`romanisesPlace` in
  [`scanPlace.ts`](../src/lib/scanPlace.ts), `notificationPlace` in
  [`push.ts`](../src/server/push.ts)); the stored scans keep the carrier's words.
- A carrier goes by the name it has in the reader's language where the scraper's catalog holds one (`displayNames`:
  "中通快递" for ZTO Express in Chinese), on every screen, in the link to the carrier's page, and in notifications, emails
  and link previews. The Latin name stays beside the tracking number on the parcel's page and under the name in the
  carrier picker, and search finds the carrier by either. The picker's A to Z files a Chinese name under the first letter
  of its pinyin. A name is there only once checked; every other carrier keeps its Latin name. Carrier pages, guides and
  the drawn logos stay Latin, as do the answers of the server's assistant tools, whose searches find a parcel or a
  carrier by either name; the web page's own tools and Android's App Functions give the name shown. A picture whose font
  lacks a character of a name writes the Latin one.
  A name Peek translates, such as the unknown carrier's, is in `displayNames` in every language, English included: that is
  how `latinNameBeside` in [`carrierAnswers.ts`](../src/lib/carrierAnswers.ts) tells the two apart. `/api/carriers` serves
  a carrier's own names as `localNames`, a field that apps built before them leave alone.
- Every carrier lookup sends the parcel's language (`language` in `TrackingInput`): its
  owner's app language (the account's `locale`, read through the `owner_locale` computed
  field), else the app language a lookup without an account was made in (`lookup_language`
  in its carrier data, which the web page and the iPhone app send). Swiss Post words its
  scans in English, French, German or Italian, and Poczta Polska in Polish; both answer
  any other language, or none, in English. A carrier reads the language alone, without its
  region, so Brazilian Portuguese (`pt-br`) asks for Portuguese. One language per parcel, never
  per viewer, or each check would reword the stored scans back and forth; copies of a
  number whose owners read different languages don't share the carrier's answer. UPU,
  EMS, Ship24 and 17TRACK are asked for English; La Poste for French. That
  doesn't guarantee the language of every event.
- Event identity ([`providerEventId`](../src/server/trackingSync.ts)) hashes carrier, time,
  location and description. Rewriting stored descriptions per language would duplicate
  scans, so translation has to happen at display time. A stored scan is only reworded in
  place, when another source reports the same scan, Swiss Post or Poczta Polska words it in
  the parcel's language (the same provider code, instant and place), or its source rewords it and no
  longer gives the old words (the same instant, and the same stage or the same provider code)
  ([`eventIdentity.ts`](../src/server/eventIdentity.ts), [ROUTING.md](ROUTING.md)).
- Pick tracking sources for coverage, freshness and identity, never for language. A handoff
  can bring English destination scans but never translates earlier origin scans.

## What upstreams offer

- **UPU** accepts a language in `ItemTTWithTrans/{itemID}/{langCd}`. French and Spanish
  returned native labels with identical codes, dates and places. German, Italian,
  Portuguese and Polish fell back to English. The adapter still requests `EN`.
- **17TRACK's public widget** has an interface language (`YQ_Lang`) that doesn't translate
  scans: China Post stayed Chinese, Correios Portuguese. Its separate translate toggle is
  third-party machine translation of the same scans, of mediocre quality. Don't reuse its
  client keys.
- **The official 17TRACK API** documents a `lang` parameter, but it needs an API key and
  costs extra quota. Not tested.

## Plan

1. **Keep semantics first.** Store provider, raw description, evidenced language, stable
   event codes and time provenance. Map codes before wording heuristics. Translation must
   never decide status, handoffs or freshness. 17TRACK sub-status codes are already mapped
   this way.
2. **Translate stable codes with shared templates.** Done for common scans (see Today);
   map more of each carrier's entries as their volume calls for it.
3. **Machine-translate the rest separately, with a cache.** Mark machine output as such
   and keep the original. Cache by source text, source language, target language and
   translator version. Send only the text, never the tracking number or raw payload, and
   give the integration its own timeout and quota.
4. **Fallback order: requested language → English → original.** A failed translation never
   delays a refresh or hides the original. Changing language never inserts scans, triggers
   notifications, changes status or switches source.

Done means: fallbacks work, originals stay available, web, iOS and Android match, no duplicate events
across language changes, and status and notifications are unchanged.
