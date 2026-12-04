---
title: PostLogistics (Swiss Post Cargo) tracking & help
description: Track a PostLogistics / Swiss Post Cargo shipment in Switzerland and Europe: 8-3 dashed numbers, status codes, Innight, Day, installation service and contacts.
slug: postlogistics-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a **PostLogistics** — now operating as **Swiss Post Cargo** (`Swiss Post Cargo CH AG`, part of [Swiss Post](carrier:swiss-post)) — consignment in Switzerland, Liechtenstein and Europe by pasting its 11-digit consignment number (`XXXXXXXX-XXX` or compact 11 digits) or `tracking.postlogistics.ch` link into the box above. Based in Dintikon, Switzerland, Swiss Post Cargo handles B2B small consignments (*Stückgut*), **Swiss-Express "Innight"** overnight courier deliveries, **Swiss-Express "Day"** next-day freight and B2C home **installation service** (*Aufstellservice*) for furniture and large appliances. You can check a shipment on [apv.swisspost-cargo.com/public/trackandtrace/](https://apv.swisspost-cargo.com/public/trackandtrace/) or follow it in Peek with direct automatic updates.

## PostLogistics / Swiss Post Cargo tracking number: what it looks like

Swiss Post Cargo's Track & Trace (`Smart APV Tool`) covers small consignments, Swiss-Express items and installation-service deliveries using 11-digit barcode or customer reference numbers (commonly printed as eight digits, a hyphen and three digits). With invented digits:

| Input | What it is |
| --- | --- |
| `48291736-051` | Eight digits, a hyphen and three digits (11 digits total): PostLogistics / Swiss Post Cargo's standard dashed reference format. Peek detects PostLogistics straight away. |
| `48291736051` | Compact 11-digit number without the hyphen: because plain 11-digit codes overlap with European parcel carriers, Peek probes PostLogistics (trying both compact and dashed spellings) alongside matching carriers, or tap "Change" and pick PostLogistics under "Fits this number". |
| `https://tracking.postlogistics.ch/public/trackandtrace/48291736-051` | Legacy `tracking.postlogistics.ch` link: Peek selects PostLogistics straight away and extracts the consignment number automatically. |
| `48291736-05` | Only 10 digits: too short for an 11-digit PostLogistics consignment number. Check your shipping confirmation or transport document for a missing digit. |

**Private letters & regular Swiss Post parcels.** As Swiss Post Cargo's FAQ states, regular private Swiss Post letters and parcels cannot be tracked in Swiss Post Cargo's portal (when you enter a regular Swiss Post barcode, Peek detects that it belongs to [Swiss Post](carrier:swiss-post) and routes it there automatically).

**Where to find it.** Look on your shipping confirmation, transport document or Swiss Post Cargo customer portal. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## PostLogistics tracking statuses explained

Peek queries Swiss Post Cargo's public API (`eosapi.swisspost-cargo.com`) in English and maps each three-letter status code to a standard stage:

| PostLogistics shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Data entry POST` (`NTF`) | Electronic consignment data received by Swiss Post Cargo; goods not physically scanned at the warehouse yet. | "Label created" |
| `Received warehouse POST` (`RFS`) | Consignment physically received at a Swiss Post Cargo logistics hub. | "Received by carrier" |
| `Loaded for Delivery` (`SCA`) | Loaded onto a delivery vehicle for today's route. | "Out for delivery" |
| `DELIVERED SCANNED` (`POD`) / `SIGNATURE` (`SIG`) / `DEL` / `DLV` | Delivered and signed for or scanned on handover (Peek never stores raw signature images or delivery photos). | "Delivered" |

**Photo markers (`IMG`) & timestamps.** Swiss Post Cargo logs `IMAGE` (`IMG`) entries when a driver takes a photo alongside a scan; Peek drops duplicate `IMG` rows that share the exact timestamp of a movement scan so your timeline stays clean. Timestamps carry explicit Swiss time-zone offsets (`Europe/Zurich`), and Peek also reads the planned/estimated delivery date (`DriveAndArrive`, date only) and, once delivered, the delivery time.

## Delivery services: Swiss-Express, small consignments and installation service

According to Swiss Post Cargo's [homepage](https://www.swisspost-cargo.com/ch-en), [FAQs](https://www.swisspost-cargo.com/ch-en/help-and-contact/faq), [Swiss-Express "Innight"](https://www.swisspost-cargo.com/ch-en/transport/swiss-express-innight), [Swiss-Express "Day"](https://www.swisspost-cargo.com/ch-en/transport/swiss-express-day), [Installation Service](https://www.swisspost-cargo.com/ch-en/transport/installation-service) and [Small Consignments](https://www.swisspost-cargo.com/ch-de/transport/stueckgut) pages:

- **Swiss-Express "Innight" (by 7 a.m.):** Collected Monday–Friday in Switzerland, Liechtenstein, Germany, Austria, Belgium, France, Italy, Luxembourg and the Netherlands (with integrated import/export customs clearance) and delivered contactlessly overnight Tuesday–Saturday **before 7 a.m.** to an agreed drop point (managing ~8,000 anonymised keys/badges; max length 300 cm, girth 400 cm, 250 kg per unit / 400 kg per consignment).
- **Swiss-Express "Day" (next working day):** Evening collection Monday–Friday in Switzerland, Liechtenstein and other European countries, delivered against signature the next working day **by 5 p.m.** across Switzerland and Liechtenstein (or **by 12 noon** in the Swiss plateau on request; max 62.5 kg per unit, 300 cm length, 400 cm girth; supports ADR up to 1,000 points).
- **Home Installation Service (*Aufstellservice*):** Delivers furniture, white goods (fridges, washing machines) and large electronics **Monday–Saturday** across Switzerland and Liechtenstein directly to the room of use (living room, bedroom, basement) with ~30 minutes' advance notice from the driver, plus optional unpacking, assembly, operational check and packaging/old-appliance disposal.
- **Small Consignments (*Stückgut*) & customs:** Groupage road/rail transport across Switzerland, Germany, France, Italy, Benelux, Spain, Portugal and Sweden (ISO 9001 / ISO 14001), with integrated Swiss/EU customs clearance — see [parcels held at customs](guide:customs).

## PostLogistics delivery delayed, changing dates or missing

- **Genuine `CHPostCargo` SMS.** Swiss Post Cargo's FAQ confirms that SMS messages from **`CHPostCargo`** asking to confirm a delivery time slot are genuine.
- **Changing your delivery date.** Contact the relevant Swiss Post Cargo service team or use the online contact form as early as possible to check rescheduling options.
- **Not updating or delivered but not received.** Allow time after data entry (`NTF`) for warehouse check-in (`RFS`). If marked delivered, check the delivery information and the specified drop-off point first (private customers: also ask your household or neighbours), then contact the relevant Swiss Post Cargo customer service as a business customer, or Swiss Post customer service as a private customer. See [why tracking stops updating](guide:tracking-not-updating), [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel) and [lost parcels](guide:lost-parcel).

## PostLogistics / Swiss Post Cargo contact numbers

Swiss Post Cargo **does not have one central hotline**. As read on 28 November 2026, its [Help and Contact](https://www.swisspost-cargo.com/ch-en/help-and-contact) page lists dedicated service desks (all Monday–Friday except private Swiss Post):

- **Installation Service (*Aufstellservice*):** `+41 (0) 58 386 74 74` (09:00–12:00 / 14:00–17:00), `aufstellservice@post.ch`.
- **Swiss-Express "Innight":** `swissexpress.innight@post.ch` (08:00–12:00 / 13:00–18:00).
- **Swiss-Express "Day":** `swissexpress.tag@post.ch` (07:00–12:00 / 13:00–18:00).
- **Customs Clearance:** `+41 (0) 58 341 31 41` (06:00–20:00), `zoll.plin@post.ch`.
- **Small Consignments (*Stückgut*, business only):** `Kundenmanagement.cargo@post.ch` (07:00–12:00 / 13:00–17:00).
- **Returns Management:** `returnservices@post.ch` (09:00–12:00 / 14:00–17:00).
- **International Freight Forwarding:** Pratteln `+41 (0) 61 467 15 03` (`sales.pratteln@swisspost-cargo.com`); Intermodal Chiasso `+41 (0) 91 683 67 87` (`info.chiasso@swisspost-cargo.com`), 08:00–12:00 / 13:00–17:00.
- **Private letters & parcels (Swiss Post):** `+41 848 888 888` (Mon–Fri 07:30–18:00, Sat 08:00–12:00).
- **Portal & address:** [apv.swisspost-cargo.com/public/trackandtrace/](https://apv.swisspost-cargo.com/public/trackandtrace/) and [swisspost-cargo.com/ch-en/help-and-contact](https://www.swisspost-cargo.com/ch-en/help-and-contact) (Swiss Post Cargo CH AG, Lagerstrasse 12, CH-5606 Dintikon).

## Track a PostLogistics shipment with Peek

- **A dashed `XXXXXXXX-XXX` number or legacy link:** Paste your number (for example `48291736-051`, invented) or `tracking.postlogistics.ch/public/trackandtrace/…` link into [Peek](/). Peek shows "Detected carrier" for PostLogistics straight away and queries Swiss Post Cargo directly.
- **A compact 11-digit number (`48291736051`, invented):** Paste it into Peek. Peek shows "Checking tracking services…" and probes PostLogistics (trying both compact and dashed spellings) alongside matching carriers, confirming "PostLogistics has this parcel." once found — or tap "Change" and pick PostLogistics under "Fits this number" (or "Change carrier" later).

Peek queries Swiss Post Cargo directly and displays the stage ("Label created", "Received by carrier", "In transit", "Out for delivery", "Delivered"), full scan history with Swiss cities and explicit timestamps, planned/estimated delivery date and, once delivered, the delivery time, while dropping duplicate `IMG` photo markers and never storing signature images. Tap "Open the PostLogistics website" to open your consignment on `apv.swisspost-cargo.com`, or "Get help from PostLogistics" to open Swiss Post Cargo's help and contact page.

While Swiss Post Cargo has no scans for your number yet, Peek shows "Waiting for PostLogistics" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the consignment open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while Swiss Post Cargo's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the consignment's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a consignment on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to PostLogistics yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot reschedule delivery slots or arrange installation options.

## Questions about PostLogistics tracking

### Is PostLogistics the same as Swiss Post Cargo?

Yes — **PostLogistics** now operates under the name **Swiss Post Cargo** (`Swiss Post Cargo CH AG`, part of Swiss Post). Its online tracker moved from `postlogistics.ch` to [apv.swisspost-cargo.com/public/trackandtrace/](https://apv.swisspost-cargo.com/public/trackandtrace/).

### Which shipments can I track on PostLogistics / Swiss Post Cargo?

Swiss Post Cargo's Track & Trace covers **installation service** (*Aufstellservice*), **small consignments** (*Stückgut*) and **Swiss-Express** (*Innight* and *Day*) deliveries. Regular private letters and parcels are tracked through [Swiss Post](carrier:swiss-post).

### Is an SMS from `CHPostCargo` about a delivery time slot genuine?

Yes — Swiss Post Cargo's FAQ confirms that SMS messages sent by **`CHPostCargo`** come from Swiss Post Cargo when a delivery time slot needs to be confirmed.

### Does Swiss Post Cargo deliver furniture and appliances on Saturdays?

Yes — Swiss Post Cargo's **Installation Service** (*Aufstellservice*) delivers Monday to Saturday across Switzerland and Liechtenstein directly to your room of choice, with driver notification around 30 minutes before arrival.

### How do I contact PostLogistics / Swiss Post Cargo?

Swiss Post Cargo has no single central hotline; contact the relevant desk at [swisspost-cargo.com/ch-en/help-and-contact](https://www.swisspost-cargo.com/ch-en/help-and-contact) — for example Installation Service on `+41 (0) 58 386 74 74` (`aufstellservice@post.ch`), Customs on `+41 (0) 58 341 31 41`, or Swiss Post private customer service on `+41 848 888 888`.

:::sources
- [Swiss Post Cargo: Home & Track & Trace (EN / DE)](https://www.swisspost-cargo.com/ch-en) – Swiss Post Cargo Holding Ltd / Swiss Post Cargo CH AG (Lagerstrasse 12, CH-5606 Dintikon), `apv.swisspost-cargo.com/public/trackandtrace/`
- [Swiss Post Cargo: FAQs (EN / DE)](https://www.swisspost-cargo.com/ch-en/help-and-contact/faq) – Track & Trace scope (installation service, small consignments, express), no central hotline, genuine `CHPostCargo` SMS, rescheduling, delivered-but-missing steps for business and private customers, private letters/parcels handled by Swiss Post
- [Swiss Post Cargo: Swiss-Express "Innight", "Day", Installation Service & Small Consignments](https://www.swisspost-cargo.com/ch-en/transport/installation-service) – formerly PostLogistics, Innight by 7 a.m. Tue–Sat (250/400 kg, ~8,000 keys), Day by 5 p.m. / 12 noon (62.5 kg, ADR 1,000 pts), Installation Mon–Sat with 30-min notice
- [Swiss Post Cargo: Help and Contact (EN / DE)](https://www.swisspost-cargo.com/ch-en/help-and-contact) – dedicated phone numbers, opening hours and emails for Installation, Innight, Day, Customs, Returns, Small Consignments, Pratteln/Chiasso forwarding and Swiss Post `+41 848 888 888`
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^\d{8}-\d{3}$` high-confidence & `^\d{11}$` compact detection rules, `tracking.postlogistics.ch/public/trackandtrace/` link rule, `eosapi.swisspost-cargo.com` direct adapter, `Type 3` Swiss Post handoff, `NTF`/`RFS`/`SCA`/`DEL`/`DLV`/`POD`/`SIG`/`IMG` code handling and `DriveAndArrive` ETA
:::
