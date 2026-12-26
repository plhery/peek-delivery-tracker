---
title: Zecheng International Logistics tracking: ZCGJ numbers
description: Track a Zecheng International Logistics (ZCGJ…CN) parcel from China: 16-character number format, scan meanings, global air/sea routes and support.
slug: zecheng-tracking
published: 2026-11-29
updated: 2026-12-25
---

Track a **Zecheng International Logistics** (**择诚国际物流**, `Shenzhen Zecheng International Logistics Co., Ltd.`) parcel by pasting its 16-character `ZCGJ…CN` tracking number — or an `api.zecwl.com/index/tracknumber/track` link — in the box above. Founded in 2021 in Shenzhen, Guangdong, China, Zecheng International Logistics is a cross-border e-commerce logistics provider serving 200+ countries and regions with global direct parcel lines, dedicated air charter routes to the US, UK, Canada, Germany and Australia, Shenzhen warehousing, and international air and ocean freight. You can check shipments from the past 2 months directly on [api.zecwl.com/index/tracknumber/track](https://api.zecwl.com/index/tracknumber/track) or let [Peek](/) follow Zecheng automatically.

## Zecheng International Logistics tracking number: format and where to find it

Zecheng tracking numbers are 16 characters long: `ZCGJ`, followed by 10 digits, ending in `CN`. Peek doesn't file a number under Zecheng by its shape alone: it asks Zecheng whether it knows it. Zecheng's tracking API also accepts other 8-to-40-character alphanumeric references (containing at least one digit) when you choose Zecheng manually. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `ZCGJ4829173605CN` | `ZCGJ` + 10 digits + `CN` (16 characters): Zecheng International Logistics tracking number. Peek checks it with **Zecheng International Logistics** automatically. |
| `https://api.zecwl.com/index/tracknumber/track?nos=ZCGJ4829173605CN` | Zecheng tracking link (`api.zecwl.com/index/tracknumber/track?nos=...`): Peek selects **Zecheng International Logistics** immediately. |
| `ZCGJ482917360CN` | Only 9 digits (15 characters): invalid length — check your dispatch email for a missing digit. |

Spaces and hyphens are ignored when you paste a number.

**Where to find it.** Look in your online store's dispatch email or marketplace order page — Zecheng's company profile lists logistics services for cross-border sellers on **Amazon**, **Wish**, **Tophatter**, **VOVA** and **Shopify**. Note that Zecheng's public tracking portal only returns records from the past **2 months** (up to 20 numbers per search). If you only have an order reference, see [how to find your tracking number](guide:find-tracking-number), [tracking number formats](guide:tracking-number-formats) and [tracking parcels from China](guide:tracking-from-china).

## What Zecheng tracking statuses mean

Zecheng's tracker uses the same `getTrackingByNos` system as other Chinese cross-border lines, returning English milestone lines without numeric codes and a short summary status (`运输途中` / `In Transit`, or `查询不到` / `Not Found` when unknown). Peek queries the JSON endpoint directly and maps each milestone as follows:

| Zecheng wording | What it means | Peek shows |
| --- | --- | --- |
| `Order information received` | Electronic shipment data reached Zecheng; the parcel has not yet arrived physically. | "Label created" |
| `Arrive at the cross border receiving point` / `Arrive at the receiving point` | Physically received at Zecheng's receiving point in China. | "Received by carrier" |
| `Goods leave the operation center` | Dispatched from the domestic operations centre. | "In transit" |
| `Arrival at domestic internationality airport` / `Departure from the airport of origin domestic` | Checked in at the departure airport in China and departed on the international flight. | "In transit" |
| `Arrive at the destination international airport` | Arrived at the international airport in the destination country. | "In transit" |
| `Import customs clearance` | Undergoing import customs clearance in the destination country. | "At customs" |
| `Leave the … processing center` / `Accepted at logistics carrier regional destination facility` | Cleared onward into the local destination processing and final-mile carrier network. | "In transit" |
| `Arrive at the last mile sorting and distribution center` / `Leaving the sorting center` | Moving through the local last-mile sorting hubs. | "In transit" |
| `Delivered` | Delivered to the recipient. | "Delivered" |

Only `Order information received` has been seen on Zecheng's own tracker so far; the other wordings are those the same system writes on CTTYEX's lines, and Peek reads them the same way when they appear.

**Clocks and fields.** Zecheng's tracker outputs every scan timestamp in Beijing time, including destination-country scans, so Peek converts each time to your device's time zone and adds "Times are in your time zone:" at the bottom of the timeline. Peek also maps Zecheng's Chinese destination-country name to a standard country code and removes HTML markup from scan lines; Zecheng's portal does not provide an estimated delivery date or parcel weight.

## Zecheng International Logistics routes, services and customs

According to Zecheng International Logistics's company pages (zecwl.com):

- **Global direct parcel lines & air charter routes:** Founded in 2021 and now with 50+ staff and 3+ branches in mainland China, Zecheng reports coverage across **200+ countries and regions** and launched dedicated charter-flight lines to the **United States, United Kingdom, Canada, Germany and Australia** in 2023.
- **Warehousing, air freight and sea freight:** Provides Shenzhen domestic warehousing and fulfillment, international air freight (**DDU** and **DDP**), and international sea freight; its homepage lists DHL, FedEx, UPS and TNT among its partner companies.
- **Destination customs and import rules:** International orders shipped from China may incur destination VAT, GST or customs duties depending on the route and whether the seller shipped DDP or DDU. In the **US**, CBP notes that imported online purchases may require customs entry and duty payment depending on value and origin. In the **EU**, the European Commission notes that from 1 July 2026 until 1 July 2028 consignments up to €150 from outside the EU carry a temporary €3 customs duty per kind of product, and since 1 November 2026 a €2 Union handling fee also applies. In the **UK**, GOV.UK says the delivery courier bills any VAT, duty or fee and typically holds the parcel for about 3 weeks if unpaid. See [parcels held at customs](guide:customs).

## When a Zecheng parcel is stuck, missing or over 2 months old

- **`查询不到` / `Not Found`:** Either the merchant only just printed the label, a digit is missing from the 16-character `ZCGJ…CN` code, or the shipment is older than **2 months** (Zecheng's tracker explicitly limits results to the past 2 months and 20 numbers per lookup).
- **Quiet after airport departure or during customs:** Long-haul flights and destination import customs (`Import customs clearance`) routinely pause tracking for several days. See [tracking that isn't updating](guide:tracking-not-updating).
- **Missing, damaged or returned parcel:** Contact the online store or marketplace seller first, as the seller holds the transport contract with Zecheng. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## How to contact Zecheng International Logistics

As read on Zecheng's company website (zecwl.com) and tracking portal on 13 December 2026:

- **Company phone lines (Shenzhen, China):** 0755-83253009 and 0755-29846435 (from outside China, +86 755 8325 3009 or +86 755 2984 6435).
- **Online parcel tracker:** [api.zecwl.com/index/tracknumber/track](https://api.zecwl.com/index/tracknumber/track) (past 2 months; up to 20 numbers per query).
- **Location:** Shenzhen, Guangdong, China (深圳市择诚国际物流有限公司).

## Tracking Zecheng International Logistics parcels with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Zecheng International Logistics.

:::sources
- [Zecheng International Logistics: Home](http://www.zecwl.com/) – Shenzhen Zecheng International Logistics Co., Ltd. (founded 2021), 200+ countries/regions, Amazon/Wish/Tophatter/VOVA/Shopify services, Shenzhen warehousing, international air/sea freight, phone 0755-83253009 (read 13 December 2026)
- [Zecheng International Logistics: About Us](http://www.zecwl.com/aboutus.php) – 50+ staff, 3+ mainland China branches, 2023 US/UK/Canada/Germany/Australia charter-flight lines
- [Zecheng International Logistics: Contact Us](http://www.zecwl.com/contact.php) – Shenzhen office landlines 0755-29846435 and 0755-83253009 (read 13 December 2026)
- [Zecheng International Logistics: Air Freight](http://www.zecwl.com/course_content.php?id=3) – international air freight DDU and DDP terms
- [Zecheng International Logistics: Parcel Tracking](https://api.zecwl.com/index/tracknumber/track) – 2-month lookup window, max 20 tracking numbers per query
- [U.S. Customs and Border Protection: Internet Purchases](https://www.cbp.gov/trade/basic-import-export/internet-purchases) – US import customs and duty rules
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – temporary €3 customs duty up to €150 from 1 July 2026 until 1 July 2028 and €2 Union handling fee since 1 November 2026
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – UK courier VAT/duty bill and ~3-week hold
- [Universal Parcel Scraper: Zecheng International Logistics](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zecheng) – `^ZCGJ\d{10}CN$` detection, `api.zecwl.com/index/tracknumber/track?nos=` link rule, direct `getTrackingByNos` JSON lookup, CTTYEX status mapping and Beijing-time clock conversion
:::
