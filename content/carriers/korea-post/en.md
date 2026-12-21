---
title: Korea Post tracking: KR codes, domestic parcels & help
description: Track a Korea Post (ePOST) parcel: 13-character KR numbers, 13-digit domestic codes, EMS & Korean statuses, customs handoffs, delivery times and support.
slug: korea-post-tracking
published: 2026-11-23
updated: 2026-12-18
---

Korea Post (*우정사업본부*, online portal *ePOST* / *인터넷우체국*) is the national postal operator of South Korea under the Ministry of Science and ICT. It operates domestic parcel and registered-mail delivery across South Korea alongside international **EMS** (Express Mail Service to over 100 destinations, plus 70+ countries via EMS Premium), **K-Packet** and international registered airmail/parcels. You can check international shipments on [Korea Post's English EMS tracker](https://trace.epost.go.kr/xtts/tt/epost/ems/ems_eng.jsp), check domestic parcels on [ePOST Domestic Tracking](https://service.epost.go.kr/iservice/usr/trace/usrtrc001k01.jsp), or paste your tracking number into the box above.

## Korea Post tracking numbers: 13-character KR and domestic formats

Check your postal counter receipt, Korean online-store order screen or dispatch confirmation email. Korea Post uses two main formats depending on whether the item travels internationally or within South Korea:

| Format (invented) | What it is |
| --- | --- |
| `EM482917367KR` | International **EMS** merchandise shipment (13-character postal number ending in `KR`; documents typically start with `EE`). |
| `RR482917367KR` | International registered mail (13-character postal number: 2 letters + 9 digits with check digit + `KR`). |
| `6482917364058` | 13-digit domestic South Korean registered mail or parcel number (starting with digits `1`–`6`). Shares 13-digit all-numeric shape with [Correos de Chile](carrier:correos-chile), [Delhivery](carrier:delhivery), [Econt](carrier:econt), [Paquetexpress](carrier:paquetexpress) and others. |

On [Korea Post's EMS overview](https://ems.epost.go.kr/front.Introduction01.postal), `EE` prefixes denote EMS documents (not requiring merchandise customs inspection) while `EM` prefixes denote EMS merchandise shipments. For other international postal codes, see [tracking number formats](guide:tracking-number-formats).

## What Korea Post tracking statuses mean

International `KR` items display English UPU/EMS scan rows preserving local wall-clock times as each country's postal operator reports them, whereas 13-digit domestic items display Korean scan labels on Korea Standard Time (`Asia/Seoul`, UTC+9 year-round):

| Korea Post says (international / domestic) | What it means for you | Peek shows |
| --- | --- | --- |
| `운송장출력` *(domestic)* | Shipping waybill printed before post-office intake. | "Label created" |
| `Posting/Collection` / `접수`, `집하완료`, `인수완료` | Accepted at a Korean post office counter or collected by a Korea Post courier. | "Received by carrier" |
| `Arrival at outward office of exchange`, `Ready for dispatch`, `Handed over to a transport company`, `Received by Air carriers`, `Departure from the Airport`, `Arrival at Destination Airport`, `Delivered to Destination Post`, `Arrival at inward office of exchange`, `Departure from inward office of exchange` / `발송`, `도착` | Processed at Korea's international exchange office (such as Incheon), flown abroad, handed to the destination postal operator or moved between domestic sorting centres. | "In transit" |
| `Ready for customs clearance` | Presented to customs at the destination country (or export/import customs check). | "At customs" |
| `배달준비` *(domestic)* | Prepared for final delivery by the local Korean post office courier. | "Out for delivery" |
| `Unsuccessful delivery` | Destination delivery attempt could not be completed. | "Delivery attempted" |
| `Delivery complete` / `배달완료` | Delivered; Korea Post's tracker can name who received it. | "Delivered" |

## Korea Post EMS delivery times, customs and local handoff

According to [Korea Post's EMS Service Overview](https://ems.epost.go.kr/front.Introduction01.postal), [Shipping Conditions by Country](https://ems.epost.go.kr/front.EmsApplyGoCondition.postal) and [Expected Delivery Days & Price Calculator](https://ems.epost.go.kr/front.EmsDeliveryDelivery09.postal):

- **EMS transit times:** for documents (`EE` numbers) posted in Seoul by noon, Korea Post gives next day or 3–4 days to cities with direct flights, such as Tokyo, Hong Kong and Singapore, and 4–6 days elsewhere; its overview gives 2–3 and 3–5 days for documents posted in Seoul in the morning. Add a day for items posted after noon or outside Seoul, or addressed outside the destination's office-of-exchange city; from a mountain or island post office, add the days to reach the International Mail Logistics Center. Merchandise (`EM` numbers) also waits for the destination's customs inspection. The day of posting and public holidays don't count.
- **Customs declarations:** documents and printed matter use CN22 declarations, while merchandise and dutiable items require CN23 declarations (plus a commercial invoice and any required permits for commercial shipments). Prohibited and restricted items are detailed on [ePOST's Prohibited/Restricted Guide](https://ems.epost.go.kr/front.Introduction04.postal).
- **Destination postal handoff:** once your `KR` item reaches your country (`Delivered to Destination Post` / `Arrival at inward office of exchange`), your national postal operator (for example [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [La Poste](carrier:la-poste), [DHL](carrier:dhl), [Japan Post](carrier:japan-post) or [Australia Post](carrier:australia-post)) handles customs fee collection, doorstep attempts and post-office holding under its own local rules. Track the same `...KR` number on your local post's site too for fuller local delivery options. See [parcels held at customs](guide:customs).

## Korea Post parcel delayed, stuck in transit or missing

- **Quiet gap after `Departure from the Airport`:** international EMS and K-Packet mailbags often show no scan for several days to over a week between leaving South Korea and being scanned into the destination country's inward office of exchange (`Arrival at inward office of exchange`). See [why tracking stops updating](guide:tracking-not-updating).
- **Held at `Ready for customs clearance`:** check your destination postal operator's website with the same `...KR` number to see whether import VAT, customs duty or an unpaid handling fee is holding up release.
- **Lost, damaged or missing items:** for online orders, contact the Korean seller or marketplace first; ePOST takes a trace request (*행방조사청구*) online or in writing, and lists its compensation rules (*손해배상규정*). See [delivered but not received](guide:delivered-not-received), [damaged parcel](guide:damaged-parcel), [lost parcel](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Korea Post customer service and contacts

As read on 18 December 2026, official contacts published on [ePOST Customer Centre](https://www.epost.go.kr/bbs.RetrieveBbsMain.comm), [ePOST Main Portal](https://www.epost.go.kr/main.retrieveMainPage.comm), [EMS Service Overview](https://ems.epost.go.kr/front.Introduction01.postal) and [the English EMS tracker](https://trace.epost.go.kr/xtts/tt/epost/ems/ems_eng.jsp):

- **Korea Post Customer Centre (within South Korea):** `1588-1300` (weekdays `09:00–18:00` KST, closed Saturdays, Sundays and public holidays; caller pays).
- **From outside South Korea:** `+82-42-609-4295`, same hours.
- **Email:** `help@posa.or.kr`.
- **Online FAQ & inquiries:** [ePOST Customer Centre](https://www.epost.go.kr/bbs.RetrieveBbsMain.comm) and the *e-mail EMS Inquiry* option on [trace.epost.go.kr](https://trace.epost.go.kr/xtts/tt/epost/ems/ems_eng.jsp).
- **Address in ePOST's footer:** 1 Jeongbohwa-gil (Bitgaram-dong), Naju, 58323, South Korea.

> Ignore fake text messages claiming your Korea Post parcel cannot be delivered without paying a small fee through an unofficial link. Genuine import charges on an incoming `KR` parcel are collected by your own country's postal service or customs portal, not by random SMS links. See [delivery scam texts](guide:delivery-scam-texts).

## Track a Korea Post parcel with Peek

[Peek](/) recognises any valid 13-character postal number ending in `KR` (`EM482917367KR` or `RR482917367KR`, invented) as Korea Post straight away, except one starting `PZ`, `XR`, `XT`, `XU`, `XW` or `XY`, which it asks [Chronopost](carrier:chronopost) about. It also recognises pasted tracking links from `trace.epost.go.kr` or `service.epost.go.kr` that carry the number. For a 13-digit domestic number starting with `6` (`6482917364058`, invented), Peek asks Korea Post when you look it up from South Korea (showing "Korea Post has this parcel." when Korea Post knows it); from elsewhere, or when Peek doesn't know your country, it asks Korea Post only once other carriers with 13-digit numbers and tracking services haven't found it. For 13-digit domestic numbers starting with `1` to `5`, Peek doesn't ask Korea Post automatically on a bare number unless a tracking service names it — tap "Change" while adding or "Change carrier" on a parcel already added (searching "South Korea Post" or "ePOST" finds it too), or paste the ePOST tracking link instead. Peek asks Korea Post straight away about any of these numbers typed in the box on this page, from any country.

Peek can track only a 13-character postal number (two letters, nine digits and two letters) or a 13-digit domestic number at Korea Post; for any other number it says "Korea Post doesn’t issue numbers like this one" (or on a saved parcel, "This carrier doesn’t issue tracking numbers like this one. Check the number, or choose another carrier."). Until Korea Post lists a first scan on a parcel filed under Korea Post, Peek shows "Waiting for Korea Post" while it keeps checking. If Korea Post still doesn't know the number two days later and nothing else answers for it, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. While Korea Post's own tracker answers, "Open the Korea Post website" opens the item on `trace.epost.go.kr`.

Peek reads Korea Post's English EMS tracker for `KR` numbers and ePOST's Korean domestic tracker for 13-digit ones. It shows the stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery" on domestic parcels, "Delivery attempted", "Delivered"), the scan wording with its post office or airport, and the delivery time on domestic parcels.

Domestic scans are dated on Korean time, and international ones on their place's time zone (New York's for a scan in New York, for example); times show in your device's time zone, and the history ends with "Times are in your time zone:" and its name. The recipient's name Korea Post shows appears under "Recipient" on your own parcel page when you are signed in, never without an account or on a shared link; the name of whoever took the parcel shows only in the Korean wording of a domestic delivery scan (`수령인`), on your own parcel page. Peek shows no estimated delivery date, weight, pickup point, service name, sender's name or office phone numbers.

After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to Korea Post yet." When the newest scan is four days old and the parcel is still at "Label created", "Received by carrier" or "In transit", Peek flags it with that scan's day, such as "No tracking update since Mon 12 Oct". Past "Label created", the parcel's page also says "Parcels often go quiet on long flights, at customs or over a weekend.", with a "Get help from Korea Post" link to ePOST's Customer Centre. After three weeks with no new scan, that note reads "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

While Korea Post's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. For part of the day Korea Post shows a domestic parcel out for delivery (`배달준비`), those 10-minute checks speed up to every 2 minutes, slowing to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Through tracking services alone, it checks hourly, every 3 hours once the newest scan is a day old, and up to every 15 minutes on the day the parcel is out for delivery while you have it open or its notifications on.

After 12 hours with only "Label created" or "Received by carrier", or two days without news, Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

You can pick alert presets for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking updates only and cannot clear customs, redirect a parcel or file an EMS inquiry with Korea Post on your behalf.

## Questions about Korea Post tracking

### What do `EE...KR`, `EM...KR` and `RR...KR` mean?

They are 13-character international postal numbers sent from South Korea: `EE` is used for EMS documents, `EM` for EMS merchandise parcels, and a first letter `R` marks registered mail, as in every post's [international numbers](guide:tracking-number-formats).

### Why did my Korea Post EMS parcel stop updating after leaving the airport?

Once `Departure from the Airport` appears in South Korea, tracking stays quiet until the destination country's postal operator scans the incoming mailbag at its inward office of exchange (`Arrival at inward office of exchange`). Check the same `...KR` number on your local national post's website as well.

### Does Korea Post deliver internationally itself?

Korea Post handles collection, export sorting and air dispatch out of South Korea, then hands the parcel over (`Delivered to Destination Post`) to your destination country's national postal service for import customs and doorstep delivery.

### How do I contact Korea Post customer service?

Call `1588-1300` within South Korea (Mon–Fri `09:00–18:00` KST, closed Saturdays, Sundays and holidays), email `help@posa.or.kr`, or use [ePOST Customer Centre](https://www.epost.go.kr/bbs.RetrieveBbsMain.comm).

:::sources
- [Korea Post: English EMS Track/Confirm](https://trace.epost.go.kr/xtts/tt/epost/ems/ems_eng.jsp) – international EMS tracking portal and partner destination posts
- [Korea Post (ePOST): Domestic Tracking](https://service.epost.go.kr/iservice/usr/trace/usrtrc001k01.jsp) – 13-digit domestic parcel and registered-mail tracking
- [Korea Post (ePOST): EMS Service Overview](https://ems.epost.go.kr/front.Introduction01.postal) – `EE` vs `EM` prefixes, EMS transit timelines, CN22/CN23 customs rules, 100+ EMS / 70+ EMS Premium destinations and `1588-1300`
- [Korea Post (ePOST): Shipping Conditions by Country](https://ems.epost.go.kr/front.EmsApplyGoCondition.postal) – country-specific EMS limits and customs notes
- [Korea Post (ePOST): Expected Delivery Days & Price Calculator](https://ems.epost.go.kr/front.EmsDeliveryDelivery09.postal) – EMS, EMS Premium and parcel delivery calculator
- [Korea Post (ePOST): Prohibited & Restricted Items](https://ems.epost.go.kr/front.Introduction04.postal) – international mailing restrictions
- [Korea Post (ePOST): Customer Centre](https://www.epost.go.kr/bbs.RetrieveBbsMain.comm) – `1588-1300`, `help@posa.or.kr`, weekday `09:00–18:00` KST hours and the Naju address
- [Korea Post (ePOST): Main Portal](https://www.epost.go.kr/main.retrieveMainPage.comm) – domestic parcel, registered mail, EMS and K-Packet overview, `+82-42-609-4295` for callers abroad
- [Universal Parcel Scraper: korea-post](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/korea-post) – 13-character `KR` and 13-digit domestic detection, ePOST tracking links, English EMS and Korean domestic status maps, scan clocks and omitted fields
:::
