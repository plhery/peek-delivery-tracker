---
title: SFC Service tracking: SFC numbers, statuses and contact
description: Track an SFC Service (SendFromChina) parcel from China: SFC number formats, English status meanings, last-mile courier handoff, customs and Shenzhen contact.
slug: sfc-service-tracking
published: 2026-11-28
updated: 2026-11-29
---

Track an SFC Service (SendFromChina / 三态速递) parcel by pasting its `SFC` tracking number into the box above. Operating from Shenzhen since 2007 under SFC Holdings Co., Ltd. (ChiNext: `301558`), SFC Service ships cross-border e-commerce parcels, crowdfunding rewards and dropshipping orders from China to more than 220 countries and regions via over 100 self-built channels. You can check a shipment on [sendfromchina.com/track](https://www.sendfromchina.com/track) (up to 100 numbers at once) or paste it into Peek to follow the China export leg and, when SFC names a destination partner and tracking number Peek recognises, the local courier too.

## SFC Service tracking number: what it looks like

SFC Service issues two main `SFC`-prefixed formats, plus numeric partner numbers on some channels. With invented characters:

| Number | What it is |
| --- | --- |
| `SFC4AA4829173605142` | `SFC`, one digit, two letters and 13–14 digits (19–20 characters total): SFC Service's standard waybill format. Peek detects SFC Service straight away. |
| `SFCEU4829173605YQ` | `SFC`, two letters, ten digits and `YQ` (17 characters total): SFC Service cross-border / AliExpress format. Peek detects SFC Service straight away. |
| `SFC4AA4829173605` | Only ten digits after `SFC4AA`: too short for an SFC tracking number. Check the seller's email for missing digits. |
| 10–30 digit partner number | Some shipments carry a pure numeric partner number; select SFC Service manually in Peek if your order specifies SFC. |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** The merchant or marketplace (such as AliExpress, Shopify, Amazon, eBay, Walmart, SHEIN, Allegro or a Kickstarter/crowdfunding campaign) sends the `SFC` number once it has passed the shipment details to SFC. If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## SFC Service tracking statuses explained

SFC Service returns English scan descriptions covering Shenzhen warehouse receipt, Chinese export clearance, international line-haul, destination import customs and local courier delivery. Peek maps each line to a standard stage:

| SFC Service shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Shipment information sent to SFC` | Order data transmitted electronically; SFC has not physically scanned the parcel yet. | "Label created" |
| `SFC driver pick-up` / `Arrived at SFC warehouse` | Collected by SFC or checked in at SFC's China fulfilment warehouse. | "Received by carrier" |
| `Departured from SFC warehouse` | Left SFC's warehouse for export processing (SFC writes `Departured`). | "In transit" |
| `Last mile courier=>[courier]. Tracking No.: [number]` | Local destination courier and tracking number assigned; when Peek recognises the partner and its number matches the order record, Peek follows the final leg too. | "In transit" |
| `Shipment started the customs clearance process at origin` | Export customs clearance in China — not a destination customs hold. | "In transit" |
| `In transit to the international airport to abroad` / `Cargo have been handed over to line-haul` / `Arrive at international airport` / `Flight departure from international airport to abroad` | Moving to the departure airport and flying overseas. | "In transit" |
| `Arrived at Destination Airport` / `Collected from airport terminal` | Landed in your country and collected for import processing. | "In transit" |
| `Start import customs clearance` | Undergoing customs inspection or assessment in the destination country. | "At customs" |
| `Released by customs` | Cleared import customs and released for domestic transport. | "In transit" |
| `Shipment ready for onward transportation to local delivery hub` / `Shipment handed over to local ground transport for delivery hub transfer` / `Transfered to local courier` | Handed to local ground transport or the destination courier (SFC writes `Transfered`). | "In transit" |
| `Local courier warehouse, received and ready for processing` / `Arrived at RDC centre` / `In transit` / `Processing at facility` | Sorting and moving inside the local courier network. | "In transit" |
| `Item out for delivery` | Loaded for final delivery to your address today. | "Out for delivery" |
| `Delivered` | Delivered by the local courier. | "Delivered" |

When SFC's summary status flags `Pick Up` (code 5), `Returned` (code 4) or `Delivered` (code 3), Peek maps the parcel to "Ready for pickup", "Returned to sender" or "Delivered". Non-scan flight estimate lines (`Estimated Time of International Flight Departure` and `Estimated Time of International Flight Arrival`) are filtered out so only real scans remain, and `Delivery notice` lines are shown without changing the stage.

**Times.** Scans use local wall-clock time at each scanning hub — China time until departure and local destination time once handled overseas.

## Shipping lines, last-mile handoff and customs

According to SFC Service's [English homepage](https://www.sendfromchina.com/), [About](https://www.sendfromchina.com/about), [Help](https://www.sendfromchina.com/help), [Contact Us](https://www.sendfromchina.com/contact-us) and [Chinese homepage](https://www.sfcservice.com/):

- **Global coverage since 2007:** SFC operates 71,649.88 m² of warehouse space with capacity above 500,000 daily parcels, more than 100 self-built channels and dedicated lines to over 30 countries across North America, Latin America, Europe, Asia, Australia/New Zealand, the Middle East and South Africa, reaching 220+ countries and regions overall.
- **Marketplace & fulfilment channels:** Recognised or recommended logistics partner for platforms including Amazon, Shopify, Walmart, AliExpress, eBay, Allegro and Kaufland.de, with platform sections for SHEIN, Fnac, Cdiscount and Mercado Libre sellers, plus China warehousing (30 days free storage listed on the English contact page), dropshipping, crowdfunding/board-game fulfilment and express services via [DHL Express](carrier:dhl-express) and [UPS](carrier:ups).
- **Last-mile handoff:** SFC does not deliver directly to doors outside China; it hands parcels to local postal and courier partners. When SFC posts `Last mile courier=>[courier]. Tracking No.: [number]` with a partner and matching number Peek recognises, Peek follows that final leg too.
- **Customs and import charges:** Depending on the merchant's shipping channel and destination country, import VAT, customs duties or handling fees may be collected at checkout or on arrival. See [parcels held at customs](guide:customs) and [tracking a parcel from China](guide:tracking-from-china).

## SFC Service parcel stuck, delayed or missing

- **Stuck on `Shipment information sent to SFC`.** The label has been created, but the parcel has not reached SFC's Shenzhen warehouse yet. Ask the seller if no `Arrived at SFC warehouse` scan appears within several days.
- **No updates after `Flight departure from international airport to abroad` or `Released by customs`.** Multi-day quiet gaps are normal during international air consolidation, import customs and transfer to the local courier. See [why tracking stops updating](guide:tracking-not-updating).
- **Marked `Delivered` but not received, damaged or returned.** Check the last-mile courier's delivery details, safe places and neighbours first, then contact the merchant or crowdfunding creator — commercial claims are filed by the shipper. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## SFC Service contact number and customer service

As read on 28 November 2026, SFC Service's [English contact page](https://www.sendfromchina.com/contact-us) and [Chinese homepage](https://www.sfcservice.com/) list:

- **Phone (Shenzhen, China):** `+86 (755) 2639-3003` (ext. `810` / `802` listed on the English contact page; `0755-2639 3003` ext. `2` on the Chinese homepage).
- **Email:** `sales.sfc@sfcservice.com` (sales) and `market@sfcservice.com` (marketing).
- **Online contact & tracking enquiry form:** [sendfromchina.com/contact-us](https://www.sendfromchina.com/contact-us).
- **Official trackers:** [sendfromchina.com/track](https://www.sendfromchina.com/track) (English, batch up to 100 numbers) and [sfcservice.com](https://www.sfcservice.com/) (Chinese).
- **Headquarters:** 38th–39th Floor, Shenzhen Bay Venture Capital Building, No. 25, Haitian 2nd Road, Binhai Community, Yuehai Street, Nanshan District, Shenzhen, China.

If you are a retail buyer waiting on an online order, contact the seller first — SFC's customer account belongs to the shipper.

## Track an SFC Service parcel with Peek

- **An `SFC` tracking number:** Paste your number (for example `SFC4AA4829173605142` or `SFCEU4829173605YQ`, both invented) into [Peek](/). Peek shows "Detected carrier" for SFC Service right away and checks SFC directly.
- **A numeric partner number:** Paste it all the same — Peek checks likely services ("Checking tracking services…"), or tap "Change" (or "Change carrier") and choose SFC Service manually.

Peek queries SFC Service directly and shows the stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Ready for pickup", "Delivered", "Returned to sender"), up to 100 English scan lines, destination country and last-mile handoff ("Delivery with …" or "Announced to …, not received yet") when SFC publishes `Last mile courier=>…` with a recognised partner and matching tracking number. Peek filters out estimated-flight placeholder rows, strips embedded phone numbers and bracketed driver/recipient contact details from relayed scans, deduplicates repeated `Delivery notice` lines and shows no expected delivery date because SFC provides none. Tap "Get help from SFC Service" to open SFC's contact page, or check [sendfromchina.com/track](https://www.sendfromchina.com/track) directly.

While SFC has no scans for your number yet, Peek shows "Waiting for SFC Service" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while SFC Service's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to SFC Service yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot redirect your parcel or handle claims with SFC.

## Questions about SFC Service tracking

### What is SFC Service (SendFromChina)?

SFC Service (SendFromChina / 三态速递) is a Shenzhen-based cross-border e-commerce logistics and fulfilment provider operating since 2007 under SFC Holdings Co., Ltd. (`301558`), shipping from China to over 220 countries and regions.

### Who delivers an SFC Service parcel in my country?

SFC handles warehousing, Chinese export and air line-haul, then hands the parcel to a local postal operator or courier in your country. When SFC prints `Last mile courier=>[courier]. Tracking No.: [number]` with a partner and matching number Peek recognises, Peek follows that destination courier too.

### What does `Shipment started the customs clearance process at origin` mean?

It means export customs clearance in China before the international flight — not a destination customs hold. Import customs in your country appears later as `Start import customs clearance` and `Released by customs`.

### Why did Peek not show the estimated flight departure or arrival dates from SFC's page?

SFC sometimes inserts estimated international flight departure and arrival rows alongside real scans. Peek filters out those non-scan estimates so the timeline shows actual parcel events only.

### How do I contact SFC Service?

Use the contact form at [sendfromchina.com/contact-us](https://www.sendfromchina.com/contact-us), email `sales.sfc@sfcservice.com`, or call `+86 (755) 2639-3003`. For online purchases or crowdfunding pledges, contact the seller or project creator first.

:::sources
- [SFC Service: Home (EN)](https://www.sendfromchina.com/) – SFC Holdings Co., Ltd. (`301558`), 220+ countries and regions, e-commerce, dropshipping and crowdfunding/board-game fulfilment
- [SFC Service: About (EN)](https://www.sendfromchina.com/about) – operating since 2007, SFC Holdings Co., Ltd. (`301558`), Shenzhen HQ address
- [SFC Service: Track](https://www.sendfromchina.com/track) – online tracker supporting up to 100 tracking numbers at once
- [SFC Service: Help](https://www.sendfromchina.com/help) – user guide entry
- [SFC Service: Contact Us (EN)](https://www.sendfromchina.com/contact-us) – 30 days free storage offer, phone `+86 (755) 2639-3003` (ext. 810/802), Shenzhen HQ address and online enquiry form
- [三态速递：首页 (ZH)](https://www.sfcservice.com/) – 深圳三态现代物流有限公司（三态股份 `301558`）、71,649.88 ㎡ 仓储、日处理超 50 万件、100+ 自建渠道、30+ 国家专线、主流平台合作、DHL/UPS 国际快递、`0755-2639 3003 转分机2`、`sales.sfc@sfcservice.com`、`market@sfcservice.com`
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^SFC\d[A-Z]{2}\d{13,14}$` and `^SFC[A-Z]{2}\d{10}YQ$` detection rules, 10–30 digit manual input, English scan wordings, summary codes (`Pick Up`, `Returned`, `Delivered`), `Last mile courier=>` handoff extraction, flight-estimate filtering, contact stripping and local clocks
:::
