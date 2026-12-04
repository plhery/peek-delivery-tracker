---
title: Intel-Valley tracking: IV numbers, statuses & contact
description: Track an Intel-Valley Supply Chain (智谷供应链) IV parcel from China to Europe or the UK: 14-character format, scan meanings, offices and support guide.
slug: intel-valley-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track an **Intel-Valley** (Intel-Valley Supply Chain Shenzhen Co., Ltd. / 智谷供应链（深圳）有限公司) cross-border parcel by pasting its 14-character `IV` tracking number in the box above. Headquartered in Shenzhen with branches in Guangzhou, Xiamen, Yiwu and Birmingham in the United Kingdom, Intel-Valley specialises in China-to-Europe cross-border e-commerce supply chains across road trucking, ocean FCL (DDU/DDP), express freight rail and air freight/FBA courier delivery. You can also check a parcel on Intel-Valley's tracking page at `http://www.qhzhigu.com/track.html`, or paste the number into Peek to read live scan updates and follow the carrying partner's tracking number when Intel-Valley gives one Peek recognises.

## Intel-Valley tracking number: what it looks like

Intel-Valley tracking numbers are 14 characters long: `IV` followed by twelve digits. With an invented example:

:::anatomy IV 482917360514
- IV | Intel-Valley prefix
- 482917360514 | Twelve-digit parcel serial
:::

| Number | What it is | How Peek recognises it |
| --- | --- | --- |
| `IV482917360514` | 14 characters: `IV` followed by twelve digits. | A weak match: Peek asks Intel-Valley automatically whether it knows the number. |
| `IV48291736051` | Only eleven digits after `IV` (13 characters). | Doesn't match Intel-Valley's 14-character pattern (and matches La Poste's low-confidence rule instead). |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek.

**Where to find it.** The online merchant or cross-border seller sends the `IV` tracking number in your shipping confirmation email or order details page once the parcel is dispatched. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Intel-Valley tracking statuses mean

Intel-Valley's tracking service returns English status lines covering Shenzhen facility processing, air departure, arrival and destination customs clearance:

| Intel-Valley shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `Shipment information received` | Electronic shipment data received before physical handover. | "Label created" |
| `Shipment arrived at facility`, `Shipment departed from facility`, `During transportation`, `The flight has departed` | Moving through Intel-Valley's facilities in China and departed on the international flight. | "In transit" |
| `The flight has arrived, and cargo pickup and customs clearance are expected today.` | Flight arrived at the destination airport and customs clearance is starting. | "At customs" |
| `Cleared customs` / `Customs clearance completed; package is now in transit.` | Destination import customs cleared and parcel moving onward for local delivery. | "In transit" |

Forecast notices naming a booked flight date (`Estimated M.D flight` / `Estimated M.D flights`) describe a future schedule rather than a completed scan, so Peek omits them from the timeline. When a parcel already has transit scans, a late electronic shipment order row won't move the parcel backwards to "Label created".

**Scan clocks.** Intel-Valley's tracking API returns local wall-clock timestamps without timezone offsets, so Peek keeps every scan on its local wall clock.

## Shipping services, local delivery partners and customs

According to Intel-Valley's website (`qhzhigu.com`):

- **China-to-Europe channels:** North-line road trucking directly to Europe (18–25 days to pickup, or 28–35 days via the dedicated third channel for pure-battery cargo); ocean container shipping (FCL) from Chinese ports to European ports with COSCO, OOCL and EMC including DDU/DDP clearance; 160 km/h express freight rail; and air freight, multimodal transport, FBA cargo and courier/truck delivery.
- **Who delivers locally:** Intel-Valley handles China origin operations, international line-haul and destination clearance, then transfers cleared parcels to local destination couriers. When Intel-Valley's tracking reply includes an onward partner tracking number (`channel_hawbcode`) that Peek recognises, Peek follows that carrying partner automatically; if no recognised partner number appears, ask the seller which local courier handles final delivery.
- **Customs and import charges:** Cross-border parcels from China clear destination import customs upon arrival (`Cleared customs`). Whether VAT or duties are prepaid (DDP) or billed to the recipient (DDU) depends on the shipping terms chosen by the seller. See [customs clearance and import fees](guide:customs).

## Intel-Valley parcel stuck, not found or delayed

- **Not found on Intel-Valley.** Double-check all twelve digits after `IV`. Until the seller's order data reaches Intel-Valley, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the tracking number.
- **Only `Shipment information received`.** Electronic booking data exists, but Intel-Valley hasn't recorded a facility arrival scan yet. Contact the seller if several days pass without updates.
- **Stuck after `The flight has departed` or during customs clearance.** Long-haul flights, road/rail corridors to Europe and import customs regularly go several days without a new scan. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Delivered but not received, lost, damaged or returned.** Check with household members, reception or neighbours, check any signatory name on Intel-Valley's tracking page and whether Peek shows a local carrying partner, then contact the seller or marketplace to arrange a refund or replacement. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting Intel-Valley

Intel-Valley's website (`qhzhigu.com`) lists these offices:

- **Shenzhen headquarters:** Room 1026/1029/1030, 10F, Block B, Zhongjia Building, No. 2 Donghuan 1st Road, Longhua Subdistrict, Longhua District, Shenzhen, China (`+86 755 2307 3327`, `+86 755 2300 8049`).
- **Xiamen branch landline:** `+86 592 563 0580` (additional China branches in Shenzhen Bao'an, Guangzhou and Yiwu).
- **UK branch address:** Unit 30 Maybrook Industrial Estate, Maybrook Road, Brownhills, WS8 7DG, Birmingham, West Midlands, United Kingdom.
- **Online orders:** For refunds, replacements or missing-item claims, contact the online store or marketplace where you placed your order first.

## Tracking Intel-Valley with Peek

Peek queries Intel-Valley's tracking service directly (`oms.qhzhigu.com`) and displays the current stage, scan history (up to 100 events) with locations, destination country and — when Intel-Valley provides one Peek recognises — the onward partner tracking number. Peek filters out future booked-flight notices, discards the merchant's order reference and proof-of-delivery links, and shows no expected delivery date, weight or service tier because Intel-Valley's tracker provides none. It doesn't show the name of whoever signed for the parcel either.

While Intel-Valley doesn't list scans for your number yet, Peek shows "Waiting for Intel-Valley" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on, and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Intel-Valley yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't redirect your parcel or contact Intel-Valley for you.

## Questions about Intel-Valley tracking

### What is Intel-Valley?

Intel-Valley (**Intel-Valley Supply Chain (Shenzhen) Co., Ltd.**, `智谷供应链（深圳）有限公司`) is a Chinese cross-border logistics company focused on China-to-Europe e-commerce shipping by road, ocean, express rail and air, with a UK branch in Birmingham.

### How can I recognise an Intel-Valley tracking number?

Intel-Valley tracking numbers are 14 characters long: `IV` followed by twelve digits (for example `IV482917360514`). Peek automatically checks Intel-Valley for any `IV` + 12-digit code.

### Who delivers an Intel-Valley parcel in Europe or the UK?

After arrival and import customs clearance, Intel-Valley transfers parcels to a local courier. Whenever Intel-Valley's tracking record returns an onward tracking number Peek recognises, Peek follows that carrying partner automatically; otherwise ask the seller which local carrier handles delivery.

### How long does Intel-Valley road shipping to Europe take?

Intel-Valley's website lists 18–25 days to pickup on its north-line road trucking channel to Europe for general e-commerce goods, and 28–35 days via its third channel for pure-battery cargo (air, rail and ocean timelines vary by service).

### How do I contact Intel-Valley?

Intel-Valley's Shenzhen headquarters lists landlines `0755-23073327` and `0755-23008049` (and `0592-5630580` in Xiamen), plus a UK branch in Birmingham. For online shopping refunds, replacements or delivery investigations, contact the merchant or marketplace where you bought the order.

:::sources
- [Intel-Valley Supply Chain (Shenzhen): Home](http://www.qhzhigu.com/) – legal name `智谷供应链（深圳）有限公司`, Europe road trucking (18–25 days general / 28–35 days pure battery), ocean FCL DDU/DDP, 160 km/h express rail, air/FBA freight, Shenzhen HQ landlines `0755-23073327` / `0755-23008049`, Xiamen `0592-5630580` and Birmingham UK branch
- [Intel-Valley: Tracking Page](http://www.qhzhigu.com/track.html) – official `智谷 -轨迹查询` tracking lookup page
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^IV\d{12}$` low-confidence HTTP recognition rule, direct JSONP lookup (`oms.qhzhigu.com`), English scan map, booked-flight filter, signatory and onward `channel_hawbcode` extraction, local wall clocks and discarded fields
:::
