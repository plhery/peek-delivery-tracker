---
title: YYpost tracking: YY…CN numbers, statuses & hand-offs
description: Track a YYpost (Shenzhen Yuanyou International Logistics) YY…CN parcel from China: UPU S10 format, status meanings, local delivery partners and support.
slug: yypost-tracking
published: 2026-11-29
updated: 2026-12-22
---

Track a **YYpost** (Shenzhen Yuanyou International Logistics / 深圳市远邮国际物流有限公司) parcel by pasting its 13-character `YY…CN` tracking number in the box above. YYpost ships cross-border e-commerce parcels from China across major European destinations — including the United Kingdom, France, Germany, Italy, Spain, Portugal, the Netherlands, Belgium and the Nordic countries — as well as routes to the United States and other markets, alongside postal channels such as PostNL, Swiss Post, Australia Post, Singapore Post and China Post (ePacket, EMS and ETK). You can also check a shipment on YYpost's tracking page at `http://www.yypostal.com/track.html`, or paste the number into Peek to read the live timeline and follow the carrying partner's tracking number when YYpost gives one Peek recognises.

## YYpost tracking number: what it looks like

YYpost issues 13-character UPU S10 tracking numbers starting with `YY`, followed by nine digits (including a valid S10 check digit) and ending in `CN`. With an invented example:

:::anatomy YY 48291736 7 CN
- YY | YYpost prefix (Shenzhen Yuanyou International Logistics)
- 48291736 | Eight-digit parcel serial
- 7 | UPU S10 check digit
- CN | Origin country code (China)
:::

| Number | What it is | How Peek recognises it |
| --- | --- | --- |
| `YY482917367CN` | 13 characters: `YY`, eight serial digits, S10 check digit and `CN`. | Detected automatically as YYpost at high confidence. |
| `YY482917360CN` | Wrong check digit (`0` instead of `7`). | Fails the S10 check digit and won't match YYpost automatically. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek.

**Where to find it.** The online seller or marketplace sends the `YY…CN` tracking number in your dispatch email or order page once the label is created. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What YYpost tracking statuses mean

YYpost's tracker returns English scan descriptions covering warehouse intake in Shenzhen, export clearance, air line-haul through Hong Kong, destination import clearance and relayed last-mile scans (for example from [GOFO](carrier:gofo) in the United States, [EcoScooting](carrier:ecoscooting) in Spain and Portugal, or [iMile](carrier:imile)):

| YYpost shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `create, Shipment order created` | The onward network's shipment order, recorded once the parcel has left YYpost's warehouse. | "Label created" when it's the only step |
| `Has been put into storage` | Parcel scanned into YYpost's warehouse in Shenzhen. | "Received by carrier" |
| `Has left the warehouse`, `Export customs clearance completed`, `Handover to airline`, `Flight departure`, `Flight arrival` | Dispatched from Shenzhen, cleared Chinese export customs and flown to the destination country. | "In transit" |
| `Import clearance start`, `Waiting for import clearance` | Undergoing, or waiting for, destination import customs clearance. | "At customs" |
| `Import customs clearance completed`, `Shipment been picked up by the destination partner`, `Loaded on Vehicle`, `Departed GOFO Regional Hub`, `In Transit to Next Facility`, `Arrived at GOFO Regional Destination Facility`, `Arrived at GOFO Delivery Station`, `Sorting center outbound…`, `Package departed from sorting center` | Cleared import customs and moving through the local destination partner's hubs and stations. | "In transit" |
| `Out of delivery` | Out for final delivery on the local carrier's route (for [EcoScooting](carrier:ecoscooting) hand-offs, Peek treats the first `Out of delivery` acceptance row as "In transit" and later ones as delivery rounds). | "Out for delivery" |
| `Delivery Exception, …` (for example `Incorrect/Insufficient Address`), `Delivery Failed, …` | The local courier tried to deliver and couldn't. The reason follows the comma. | "Delivery attempted" |
| `Address Corrected` | Address issue resolved and parcel returning to transit. | "In transit" |
| Delivered scan (with optional signatory name) | Delivered at the destination address. | "Delivered" |

When the parcel has other scans, a `create, Shipment order created` row from the onward carrier leaves it where it was rather than moving it back to "Label created". An iMile delivery-day-booked notice also leaves the parcel at its previous stage.

**Scan times.** YYpost writes each scan at the local time of the place where it was made, without naming the time zone. Peek works out the zone and shows every scan in yours.

## Delivery partners, customs and support

- **Who delivers locally:** YYpost handles origin collection, export consolidation and international air freight from China, then hands parcels over to a local destination carrier or postal operator (such as [GOFO](carrier:gofo) in the United States, [EcoScooting](carrier:ecoscooting), [iMile](carrier:imile) or postal lines including [PostNL](carrier:postnl) and [China Post](carrier:china-post)). When YYpost's reply includes an onward partner tracking number (`channel_hawbcode`) that Peek recognises, Peek asks that carrying partner. When YYpost passes on no number, or one in the same international postal format as the `YY…CN` number, Peek asks the post of the destination country YYpost shows, with that number or the `YY…CN` number itself: [bpost](carrier:bpost) for a parcel to Belgium, for example, but not PostNL, which Peek asks only with a PostNL number. Either way, Peek follows the parcel there once that carrier shows a scan at least as recent as YYpost's newest, keeping YYpost's scans in the history. Otherwise, ask the seller which local courier handles final delivery.
- **Delivery times:** YYpost's product pages give reference times, not guarantees: **6 to 12 days** for a registered postal parcel to the larger European countries, including the UK, and **7 to 15 days** to North and South America. Its own Europe line takes **6 to 8 working days**.
- **Wrong address:** on its Europe line YYpost offers no returns and no second delivery unless the seller has arranged it. If your address has a mistake, tell the seller straight away.
- **Customs and import charges:** Cross-border parcels shipped from China clear destination import customs (`Import clearance start` to `Import customs clearance completed`). Any VAT, duties or handling fees depend on the destination country's rules and how the seller shipped the order. In the EU, orders of €150 or less now pay customs duty too. See [customs clearance and import fees](guide:customs).
- **Contacting YYpost:** As read on 13 December 2026, YYpost's public site (yypostal.com) lists no recipient hotline or customer-service email address. For missing, delayed, damaged or misdelivered orders, contact the seller or marketplace where you bought the item — the seller is YYpost's contracting customer and can request an investigation, replacement or refund.

## YYpost parcel stuck, not found or delayed

- **Not found on YYpost.** Double-check the nine digits between `YY` and `CN` (especially the S10 check digit). Until the seller's order data reaches YYpost, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the number.
- **Stuck after `Handover to airline`, `Flight departure` or `Import clearance start`.** Long-haul flights from China and destination customs clearance commonly pause tracking for several days or longer. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Delivery exception (`Incorrect/Insufficient Address`).** Contact the seller and, if Peek shows a local carrying partner, contact that destination courier directly with the local tracking number to verify or correct your address.
- **Delivered but not received, lost, damaged or returned.** Check with household members, building reception and neighbours, review any signatory name on YYpost's tracking page, and contact the seller or marketplace to open a refund or replacement claim. Don't wait: YYpost refuses a seller's claim more than 50 days after a registered parcel entered its warehouse, or more than 60 days on its Europe line. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Tracking YYpost with Peek

Peek queries YYpost's tracking lookup directly (`szyy.rtb56.com`) and displays the current stage, scan history (up to 100 events) with locations, destination country and the onward partner tracking number when YYpost provides one Peek recognises. Peek discards the merchant's order reference and proof-of-delivery links, and shows no expected delivery date, weight or service tier because YYpost's tracker provides none. It doesn't show the name of whoever signed for the parcel either. "Open the YYpost website" opens your parcel on yypostal.com/track.html.

While YYpost doesn't list scans for your number yet, Peek shows "Waiting for YYpost" and keeps checking; after two days not found, Peek shows "Check the tracking number". While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, and every 2 minutes from 6 a.m. local time on the day it goes out for delivery, while YYpost's tracker answers. YYpost's scans carry no time zone, so Peek takes it from the scan's place or the scans around it, else, once the parcel has landed, from the destination country (New York time for the US), and uses Beijing time only when none of these is known. Otherwise it checks hourly. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". When only tracking services answer, it checks hourly, every 3 hours once a day passes without a new scan, and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

If a parcel stays at "Label created" for 24 hours without a carrier scan, Peek shows "The sender hasn’t handed it to YYpost yet." After four days without a scan, it still flags "No tracking update since …", while the handover line takes the place of the quiet notes. On "Received by carrier" or "In transit" — never on "At customs" — four days without a scan flags the last scan's date (such as "No tracking update since Mon 12 Oct") and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, it switches to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't redirect your parcel or contact YYpost for you.

## Questions about YYpost tracking

### What is YYpost?

YYpost is **Shenzhen Yuanyou International Logistics Co., Ltd.** (`深圳市远邮国际物流有限公司`), a Chinese cross-border logistics company operating international small-parcel and dedicated e-commerce shipping lines from China to Europe, the United States and other destinations.

### Why does my YYpost tracking number end with `CN`?

YYpost issues 13-character UPU S10 tracking numbers (`YY` + nine digits + `CN`) where `CN` denotes China as the country of origin and the ninth digit is a standard S10 check digit.

### Who delivers a YYpost parcel in my country?

YYpost transfers parcels after import customs clearance to a destination last-mile carrier or postal operator (such as GOFO, iMile, EcoScooting or national postal channels). When YYpost's record returns an onward tracking number Peek recognises, Peek can follow the parcel with that partner; without one, it can follow it with the destination country's post, such as bpost in Belgium. Otherwise ask the seller which local carrier delivers it.

### Why did tracking jump back to `create, Shipment order created`?

Onward destination carriers often create their local shipment record after YYpost has already processed the parcel in China. Peek ignores that late order-creation row for the parcel's stage so your tracking doesn't appear to move backwards.

### How do I contact YYpost about a missing or delayed parcel?

YYpost does not publish a verified recipient support phone or email on its public website. Contact the online store or marketplace where you placed the order — the seller has the commercial account with YYpost and handles refunds, replacements and carrier enquiries.

:::sources
- [YYpost (Shenzhen Yuanyou International Logistics): Home](http://www.yypostal.com/) – legal name `深圳市远邮国际物流有限公司`, focus destinations (UK, France, Germany, Italy, Spain, Portugal, Netherlands, Belgium, Sweden, Denmark, Norway, Finland) and postal routes (PostNL, Swiss Post, Australia Post, Singapore Post, China Post ePacket/EMS/ETK) (read 13 December 2026)
- [YYpost: 邮政挂号小包 (registered postal parcels)](http://www.yypostal.com/productandservice/registration/general) – reference times (6 to 12 days to Europe, 7 to 15 days to the Americas), claims within 50 days
- [YYpost: 专线 (own lines)](http://www.yypostal.com/productandservice/special/aucommon) – Europe line: 6 to 8 working days, no returns or second delivery, claims within 60 days
- [YYpost: Tracking Page](http://www.yypostal.com/track.html) – official `深圳远邮 -轨迹查询` tracking page
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^YY\d{9}CN$` S10 high-confidence detection rule, direct JSONP lookup (`szyy.rtb56.com`), English scan map, GOFO/iMile/EcoScooting relayed-scan handling, signatory and onward `channel_hawbcode` extraction, hand-overs to the onward partner or the destination country's post, local wall clocks and discarded fields
:::
