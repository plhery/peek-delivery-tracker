---
title: UBI Smart Parcel tracking: AU numbers, statuses and help
description: Track a UBI Smart Parcel cross-border shipment from China to Australia, Canada, the UK or US: AU number format, status meanings, local handoff and contact.
slug: ubi-smart-parcel-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a UBI Smart Parcel (利通智能包裹) shipment from China by pasting its `AU` tracking number or `ubismartparcel.com` link into the box above. Created by UBI Logistics together with global delivery partners, UBI Smart Parcel delivers cross-border e-commerce B2C parcels to 206 countries and regions — including Australia, New Zealand, Canada, the United Kingdom, the United States and Europe — with commercial customs clearance and handoff to local postal and courier networks. You can look up a parcel at [shipper.ubismartparcel.com/#/ubi](https://shipper.ubismartparcel.com/#/ubi) or track it in Peek to follow UBI's China export scans and, when UBI lists a recognised destination carrier and partner number, the local delivery leg too.

## UBI Smart Parcel tracking number: what it looks like

UBI Smart Parcel's most recognised format starts with `AU` followed by 13 digits (15 characters total), while its tracker also accepts 6- to 40-character partner tracking numbers. With invented digits:

| Number | What it is |
| --- | --- |
| `AU4829173605142` | `AU` followed by 13 digits (15 characters): UBI Smart Parcel's standard format. Peek prioritises UBI Smart Parcel and probes it automatically. |
| `AU482917360514` | Only 12 digits after `AU`: one digit short of UBI's 15-character format. Check your dispatch email for a missing digit. |
| Partner tracking number | UBI's tracker accepts 6–40 letters and digits including local partner codes from [Australia Post](carrier:australia-post), [Canada Post](carrier:canada-post) or [Aramex Australia](carrier:aramex-au). Paste a full `shipper.ubismartparcel.com/#/ubi?trackingNos=…` link or select UBI Smart Parcel manually in Peek. |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** The online merchant or Chinese fulfilment warehouse sends the `AU` number (or the linked local carrier number) once the parcel is booked with UBI. If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## UBI Smart Parcel tracking statuses explained

UBI Smart Parcel files scans under short event codes (`INF`, `RCV`, `SCN`, `CCD-EXP`, `LHL`, `ARR`, `CCD`, `BSE`, `HDD`, `INF-OFD`, `DLD`) with English uppercase wordings covering both UBI's hubs in China and relayed scans from destination carriers. Peek maps each scan to a standard stage:

| UBI Smart Parcel shows | What it means for you | Peek shows |
| --- | --- | --- |
| `SHIPPING INFORMATION RECEIVED` (`INF`) | Electronic shipping data reached UBI; UBI has not physically received the parcel yet. | "Label created" |
| `RECEIVED SHIPMENT` (`RCV`) | Parcel physically scanned in at a UBI facility in China. | "Received by carrier" |
| `PROCESSED AT ORIGIN HUB` / `ITEM DESPATCHED TO TRANSSHIPMENT HUB` (`SCN`) | Sorted at the origin hub and dispatched to the export transshipment hub. | "In transit" |
| `EXPORT CUSTOMS CLEARED` (`CCD-EXP`) | Cleared export customs in China. | "In transit" |
| `UPLIFTED FROM TRANSSHIPMENT HUB` (`LHL`) | Departed on the booked international flight (UBI posts planned flights ahead of time; Peek displays this scan once its scheduled departure time has passed). | "In transit" |
| `ARRIVED AT DESTINATION AIRPORT` (`INF`) / `COLLECTED FROM AIRPORT TERMINAL` (`ARR`) | Landed in your country and collected from the airport terminal for clearance. | "In transit" |
| `CLEARED BY CUSTOMS` (`CCD`) | Cleared destination import customs. | "In transit" |
| `ARRIVED AT FACILITY IN DESTINATION COUNTRY` (`BSE`) | Checked in at the destination processing hub. | "In transit" |
| `RECEIVED BY AUSTRALIA POST FOR TRANSPORTATION TO PROCESSING FACILITY` (`HDD`) | Handed over to the local destination carrier (such as Australia Post) for domestic transit. | "In transit" |
| `ITEM PROCESSED AT POST FACILITY` / `PROCESSED THROUGH AUSTRALIA POST FACILITY` / `TRANSFERRED` (`SCN`) | Moving through local postal or courier sorting centres. | "In transit" |
| `WITH AUSTRALIA POST FOR DELIVERY TODAY` (`INF-OFD`) | Out with your local delivery driver or postal officer today. | "Out for delivery" |
| `DELIVERED` / `DELIVERED - LEFT IN A SAFE PLACE` (`DLD`) | Delivered to your address or left in a safe place. | "Delivered" |

**Relayed partner manifests & non-movement notices.** Destination carriers such as Australia Post, Canada Post or Aramex often post electronic manifest notices (`SHIPPING INFORMATION RECEIVED BY AUSTRALIA POST`, `SHIPPING INFORMATION APPROVED BY AUSTRALIA POST`, `ELECTRONIC INFORMATION SUBMITTED BY SHIPPER`) after UBI already has the physical parcel. Peek never steps your parcel backwards to "Label created" when a later partner pre-advice arrives. Notices such as `EXPECTED DELIVERY DATE UPDATED` also appear in the timeline without changing the current stage.

**Times and places.** UBI's China-hub scans keep China time (`+08:00`), and relayed partner scans with verified local time zones keep their offset; other scans stay on local wall-clock time. Peek strips any location part containing digits (such as street numbers or postcodes) to keep address details private.

## Transit times, shipping routes and local handoff

According to UBI Smart Parcel's [About Us](https://en.ubismartparcel.com/about.html) and [Cross-Border Parcel Services](https://en.ubismartparcel.com/service.html) pages:

- **Global coverage (206 countries & regions):** UBI operates B2C cross-border parcel channels from China alongside FBU overseas warehouses (North America, Europe, Oceania), LCL ocean consolidation and UAF end-to-end air freight to 12 major countries, accepting general cargo (and battery-included items on most routes; Japan is listed as general cargo only) with commercial customs clearance.
- **Published working-day transit times from China:** **6–8 working days** to Australia and New Zealand; **5–9 working days** to Canada, the UK and Belgium; **5–8 working days** to Poland; **6–9 working days** to Germany; **7–9 working days** to Ireland; **8–10 working days** to France, Spain and Portugal; **5–10 working days** to Italy; **5–11 working days** to the Netherlands; **7–12 working days** to the United States; **6–15 working days** to Mexico; **11–27 working days** to Brazil; **7–19 working days** to Chile; **3–6 working days** to Singapore; **3–7 working days** to Malaysia; **4–8 working days** to Japan and South Korea; and **6–8 working days** to the UAE and Saudi Arabia.
- **Last-mile handoff:** Once your parcel clears customs, a domestic carrier — such as [Australia Post](carrier:australia-post), [Canada Post](carrier:canada-post) or [Aramex Australia](carrier:aramex-au) — delivers it to your address. When UBI's reply links a single destination carrier Peek recognises together with one partner tracking number, Peek reads both and tracks that local carrier automatically.
- **Customs and import charges:** Commercial clearance is arranged on UBI's cross-border channels, though destination VAT, duties or handling rules vary by country and seller terms — see [parcels held at customs](guide:customs) and [tracking a parcel from China](guide:tracking-from-china).

## UBI Smart Parcel stuck, delayed or missing

- **Stuck on `SHIPPING INFORMATION RECEIVED`.** The merchant created the shipping label, but UBI has not physically received the parcel in China yet. Ask the seller if no `RECEIVED SHIPMENT` scan appears after a few working days.
- **Quiet period after `EXPORT CUSTOMS CLEARED` or `UPLIFTED FROM TRANSSHIPMENT HUB`.** Air consolidation and import clearance frequently leave several quiet days before `ARRIVED AT DESTINATION AIRPORT` or local partner scans appear. See [why tracking stops updating](guide:tracking-not-updating).
- **Delivered (`DELIVERED - LEFT IN A SAFE PLACE`), damaged or lost.** Check safe places around your property, neighbours and the local partner carrier's tracking first; for online purchases, claims and refunds go through the seller. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## UBI Smart Parcel contact number and customer service

As read on 28 November 2026, UBI Smart Parcel's [English contact](https://en.ubismartparcel.com/contact.html) and [Chinese contact](https://www.ubismartparcel.com/contact.html) pages list:

- **China customer hotline:** `+86 400-017-6662` (`400-017-6662`).
- **Customer service email:** `ubics-dlc@gotoubi.com` (service quality feedback: `service.feedback@ubismartparcel.com`).
- **Regional office phone numbers:** Australia `+61 2 9355 3888`, Canada `+1 905 678 2257`, United States `+1 310 961 9060`, Hong Kong `+852 2743 7010`.
- **Official tracker & contact page:** [shipper.ubismartparcel.com/#/ubi](https://shipper.ubismartparcel.com/#/ubi) and [en.ubismartparcel.com/contact.html](https://en.ubismartparcel.com/contact.html).

For retail e-commerce orders, contact the seller first — UBI's shipping contract is with the merchant.

## Track a UBI Smart Parcel shipment with Peek

- **An `AU` 15-character number:** Paste your number (for example `AU4829173605142`, invented) into [Peek](/). Peek shows "Checking tracking services…" and asks UBI Smart Parcel first, confirming "UBI Smart Parcel has this parcel." once UBI responds. If UBI has no scans yet, tap "Change" and pick UBI Smart Parcel under "Fits this number" (or use "Change carrier" later).
- **A UBI tracking link:** Pasting a `shipper.ubismartparcel.com/#/ubi?trackingNos=…` link selects UBI Smart Parcel straight away.
- **A local partner tracking number:** Paste it directly — Peek can follow the destination carrier directly, or you can pick UBI Smart Parcel manually if needed.

Peek queries UBI Smart Parcel's tracking API directly and displays the stage ("Label created", "Received by carrier", "In transit", "Out for delivery", "Delivered"), up to 100 scan rows in English, the destination country and handoff details ("Delivery with …" or "Announced to …, not received yet") when UBI's reply links a single destination carrier Peek recognises and one partner tracking number. Peek holds back future booked-flight (`LHL`) scans until their departure time passes, ignores backward partner manifest steps, strips digit-bearing address segments and shows no expected delivery date because UBI's API provides none. Tap "Open the UBI Smart Parcel website" to open your parcel directly on `shipper.ubismartparcel.com`, or "Get help from UBI Smart Parcel" to open UBI's contact page.

While UBI has no scans for your number yet, Peek shows "Waiting for UBI Smart Parcel" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while UBI's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to UBI Smart Parcel yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot redirect parcels or lodge claims with UBI.

## Questions about UBI Smart Parcel tracking

### What is UBI Smart Parcel?

UBI Smart Parcel (利通智能包裹) is a cross-border e-commerce parcel network created by UBI Logistics and international delivery partners, shipping B2C orders from China to 206 countries and regions.

### Who delivers a UBI Smart Parcel order once it reaches my country?

UBI hands parcels off to domestic postal and courier operators after customs clearance — such as Australia Post or Aramex in Australia and Canada Post in Canada. When UBI publishes a single recognised partner carrier link and one partner tracking number, Peek extracts them automatically.

### How long does UBI Smart Parcel shipping take from China?

UBI's cross-border service page lists **6–8 working days** to Australia and New Zealand, **5–9 working days** to Canada and the UK, **6–9 working days** to Germany and **7–12 working days** to the United States.

### Why did an Australia Post or Canada Post `SHIPPING INFORMATION RECEIVED` scan appear mid-transit?

Destination carriers log an electronic pre-advice when UBI manifests the parcel ahead of arrival. It does not mean your parcel went backwards — Peek keeps the parcel in transit rather than reverting to "Label created".

### How do I contact UBI Smart Parcel?

Call `+86 400-017-6662` (or regional offices: Australia `+61 2 9355 3888`, Canada `+1 905 678 2257`, US `+1 310 961 9060`), or email `ubics-dlc@gotoubi.com` (`service.feedback@ubismartparcel.com` for service complaints). For retail purchases, contact the online seller first.

:::sources
- [UBI Smart Parcel: About Us (EN / ZH)](https://en.ubismartparcel.com/about.html) – UBI Logistics cross-border B2C parcel network covering 206 countries and regions, FBU overseas warehouses, LCL ocean and UAF air freight
- [UBI Smart Parcel: Cross-Border Parcel Services (EN / ZH)](https://en.ubismartparcel.com/service.html) – published working-day transit times across Americas, Oceania, Europe, Asia and Africa, general & battery-included cargo, commercial customs clearance
- [UBI Smart Parcel: Contact Us (EN / ZH)](https://en.ubismartparcel.com/contact.html) – China hotline `+86 400-017-6662`, `ubics-dlc@gotoubi.com`, `service.feedback@ubismartparcel.com`, regional office numbers (Australia, Canada, US, Hong Kong)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^AU\d{13}$` preferred recognition rule, 6–40 alphanumeric manual input, `shipper.ubismartparcel.com/#/ubi?trackingNos=` link rule, event codes and English scan wordings, future `LHL` flight gating, partner handoff extraction, address-digit filtering and clock handling
:::
