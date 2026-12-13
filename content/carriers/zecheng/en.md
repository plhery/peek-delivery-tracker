---
title: Zecheng International Logistics tracking: ZCGJ numbers
description: Track a Zecheng International Logistics (ZCGJ…CN) parcel from China: 16-character number format, scan meanings, global air/sea routes and support.
slug: zecheng-tracking
published: 2026-11-29
updated: 2026-12-13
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

- **16-character `ZCGJ…CN` number (`ZCGJ4829173605CN`):** Paste it into [Peek](/) and Peek queries **Zecheng International Logistics** automatically, showing "Zecheng International Logistics has this parcel." when Zecheng's tracker knows it.
- **`api.zecwl.com` link:** Pasting `https://api.zecwl.com/index/tracknumber/track?nos=...` selects **Zecheng International Logistics** immediately.
- **Other Zecheng shipment codes:** Paste any code of 8 to 40 letters and digits (containing at least one digit), click "Change" (or "Change carrier" on the parcel page) and pick **Zecheng International Logistics** (searching 择诚国际物流 or ZHECHENG also finds it).

Peek connects directly to Zecheng's tracking endpoint, displaying the current stage ("Label created", "Received by carrier", "In transit", "At customs", "Delivered"), deduplicated scans newest first converted to your time zone, and the destination country when available. "Open the Zecheng International Logistics website" opens your parcel on Zecheng's tracking page at api.zecwl.com/index/tracknumber/track.

If Zecheng doesn't know a `ZCGJ…CN` number yet, the add sheet says "not found yet · Peek keeps checking"; added all the same, the parcel shows "Probably Zecheng International Logistics" and "Waiting for Zecheng International Logistics’s first scan" while Peek keeps asking Zecheng, and after a week Peek asks you to check the number with the sender or choose another carrier. A parcel filed under Zecheng International Logistics shows "Waiting for Zecheng International Logistics" instead; after two days with no match, it displays "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." While you have the parcel open or on delivery day with notifications enabled, Peek checks Zecheng directly up to every 10 minutes; otherwise hourly. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

If a parcel stays at "Label created" for 24 hours without a carrier scan, Peek shows "The sender hasn’t handed it to Zecheng International Logistics yet." After four days without a scan, it still flags "No tracking update since …", while the handover line takes the place of the quiet notes. On "Received by carrier" or "In transit" — never on "At customs" — four days without a scan flags "No tracking update since Mon 12 Oct" and shows "Parcels often go quiet on long flights, at customs or over a weekend." After three weeks without news, it switches to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

Notifications support "Every scan", "Important steps" or "Delivery only". Peek monitors tracking only and cannot pay customs charges, amend delivery details or file a carrier claim for you.

## Questions about Zecheng International Logistics tracking

### What carrier uses `ZCGJ…CN` tracking numbers?

Sixteen-character numbers starting with `ZCGJ`, followed by 10 digits and ending in `CN` (for example `ZCGJ4829173605CN`) belong to **Zecheng International Logistics** (`深圳市择诚国际物流有限公司`), a cross-border e-commerce logistics provider based in Shenzhen, China.

### Why does Zecheng's tracker say `查询不到` (`Not Found`)?

Zecheng's tracking portal notes that results only cover parcels within the past **2 months** (up to 20 numbers per lookup). A brand-new shipment can also show `Not Found` until the seller's shipment data reaches Zecheng, or if a digit in the 16-character `ZCGJ…CN` code was mistyped.

### What does `Order information received` mean on Zecheng tracking?

It means Zecheng has received the seller's electronic shipment information, not yet the physical parcel. Peek shows "Label created" until an intake scan confirms Zecheng has received the item.

### Which countries does Zecheng International Logistics deliver to?

Zecheng's company profile reports coverage across 200+ countries and regions worldwide, with dedicated charter-flight lines to the US, UK, Canada, Germany and Australia introduced in 2023.

### How do I contact Zecheng International Logistics?

Contact the online store or marketplace seller where you purchased the item first. For direct inquiries, Zecheng's Shenzhen office lists landline phones 0755-83253009 and 0755-29846435 (+86 755 8325 3009 and +86 755 2984 6435 from abroad).

:::sources
- [Zecheng International Logistics: Home](http://www.zecwl.com/) – Shenzhen Zecheng International Logistics Co., Ltd. (founded 2021), 200+ countries/regions, Amazon/Wish/Tophatter/VOVA/Shopify services, Shenzhen warehousing, international air/sea freight, phone 0755-83253009 (read 13 December 2026)
- [Zecheng International Logistics: About Us](http://www.zecwl.com/aboutus.php) – 50+ staff, 3+ mainland China branches, 2023 US/UK/Canada/Germany/Australia charter-flight lines
- [Zecheng International Logistics: Contact Us](http://www.zecwl.com/contact.php) – Shenzhen office landlines 0755-29846435 and 0755-83253009 (read 13 December 2026)
- [Zecheng International Logistics: Air Freight](http://www.zecwl.com/course_content.php?id=3) – international air freight DDU and DDP terms
- [Zecheng International Logistics: Parcel Tracking](https://api.zecwl.com/index/tracknumber/track) – 2-month lookup window, max 20 tracking numbers per query
- [U.S. Customs and Border Protection: Internet Purchases](https://www.cbp.gov/trade/basic-import-export/internet-purchases) – US import customs and duty rules
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – temporary €3 customs duty up to €150 from 1 July 2026 until 1 July 2028 and €2 Union handling fee since 1 November 2026
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – UK courier VAT/duty bill and ~3-week hold
- [Universal Parcel Scraper: Zecheng International Logistics](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zecheng) – `^ZCGJ\d{10}CN$` detection, `api.zecwl.com/index/tracknumber/track?nos=` link rule, direct `getTrackingByNos` JSON lookup, CTTYEX/LinHan status mapping and Beijing-time clock conversion
:::
