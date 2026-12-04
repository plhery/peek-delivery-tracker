---
title: BYT (BYT56) tracking: 17-char BYT numbers & hand-offs
description: Track a BYT (BYT56 / Shanghai Yuteng International Logistics) cross-border parcel from China: 17-character BYT format, scan meanings, hand-offs and contact.
slug: byt-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track a **BYT** (BYT56 / 佰邮通 / operated on [byt56.com.cn](https://www.byt56.com.cn/) by Shanghai Yuteng International Logistics Co., Ltd. / 上海彧腾国际物流有限公司) cross-border parcel by pasting its 17-character `BYT` tracking number in the box above. Operating a 24-hour logistics network out of Shanghai, BYT offers international EMS express transshipping via mainland China, Hong Kong, Macau and Malaysia, direct-connected international postal small parcels, and overseas warehousing and fulfillment. Peek queries BYT's HTTPS tracking platform (`tms.byt56.com.cn`) directly, cleans duplicate Chinese wording copies and follows the carrying partner's tracking number when BYT gives one Peek recognises.

## BYT tracking number: what it looks like

BYT waybills are 17 characters long: `BYT` followed by fourteen digits. With an invented example:

:::anatomy BYT 48291736051482
- BYT | BYT prefix (`BYT56`)
- 48291736051482 | Fourteen-digit shipment serial
:::

| Number | What it is | How Peek recognises it |
| --- | --- | --- |
| `BYT48291736051482` | 17 characters: `BYT` followed by fourteen digits. | Detected automatically as BYT at high confidence. |
| `BYT4829173605148` | Only thirteen digits after `BYT`. | Doesn't match BYT's 17-character format. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek.

**Where to find it.** The online merchant or cross-border seller sends the `BYT` tracking number in your shipping email or order page once the parcel is booked. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What BYT tracking statuses mean

BYT's tracking feed outputs English status lines covering warehouse intake, export centre sorting, airline departure, destination customs and last-mile handover. Peek strips duplicated `(中文:…)` copies and placeholder `the carrier` locations, and maps every scan to its standard stages:

| BYT shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `Parcel Data Received` / `Shipment information received` | Electronic booking data received before warehouse intake. | "Label created" |
| `Package received & scanned at warehouse` | First physical scan at BYT's Chinese warehouse. | "Received by carrier" |
| `Package departed from the warehouse`, `The shipment is in transit to the next hub`, `Arrived at export center`, `Exports Center Sorting and Packing`, `Packaged Leaving Scan`, `Departed from export center`, `Customs export clearance completed`, `Package handed over to airline`, `Package in transit to destination country`, `The flight has landed` | Processed through BYT's export centre, cleared Chinese export customs and flown to the destination country. | "In transit" |
| `The warehouse changed the last-mile vendor due to the weight difference, the new tracking number is …` | Warehouse reassigned the last-mile carrier and issued a new partner tracking number. | "In transit" |
| `Destination country customs clearance begins` | Undergoing destination import customs clearance. | "At customs" |
| `Clearance agency picked`, `Package picked up by last-mile carrier` | Released from destination customs and collected by the local delivery courier. | "In transit" |

**Scan clocks.** BYT's Hualei platform outputs timestamps without timezone offsets; Peek reads platform times on Beijing time (`Asia/Shanghai`) and displays updates consistently in your local time zone.

## Services, vendor hand-offs and customs

According to [byt56.com.cn](https://www.byt56.com.cn/):

- **Published services:** International EMS express (transshipping via mainland China, Hong Kong, Macau and Malaysia), international small parcels with direct foreign-postal connections, and overseas warehousing, distribution and e-commerce fulfillment on a 24-hour operating system.
- **Last-mile carrier hand-offs:** BYT handles China origin collection, export sorting and air freight, then hands cleared parcels to a local destination carrier (such as [GOFO](carrier:gofo) on US routes). Occasionally the warehouse reassigns the last-mile courier due to weight differences and prints the new number directly in the scan text (`the new tracking number is …`). Whenever BYT's transfer field or scan note gives a carrying partner's tracking number that Peek recognises, Peek follows that partner automatically; if no recognised partner number appears, ask the seller which local courier delivers the parcel.
- **Customs and duties:** Cross-border parcels undergo import clearance on arrival (`Destination country customs clearance begins`). Whether duties or VAT are prepaid or collected from the recipient depends on destination rules and the seller's shipping terms. See [customs clearance and import fees](guide:customs).

## BYT parcel stuck, not found or delayed

- **Not found on BYT.** Double-check all fourteen digits after `BYT`. Until the seller's order data reaches BYT, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the number.
- **Only `Parcel Data Received` or `Shipment information received`.** Electronic booking data exists, but BYT hasn't recorded `Package received & scanned at warehouse` yet. Ask the seller if several days pass without a warehouse scan.
- **Paused after `Package handed over to airline` or `Destination country customs clearance begins`.** Intercontinental flights and import customs clearance commonly go several days without a new scan. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Delivered but not received, lost, damaged or returned.** Check with household members, reception or neighbours, check whether Peek shows a reassigned last-mile carrier, and contact the online seller or marketplace to request a refund or replacement. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting BYT

Contact published on [byt56.com.cn](https://www.byt56.com.cn/):

- **Shanghai hotline:** `021-67766171` (from abroad `+86 21-67766171`; Chinese-language B2B office line).
- **Online orders:** For refunds, replacements, missing parcels or carrier claims, contact the online store or marketplace where you placed your order first.

## Tracking BYT with Peek

Peek queries BYT's HTTPS tracking backend directly (`tms.byt56.com.cn`) and displays the current stage, cleaned scan history with locations, destination country, canonical tracking number and — when BYT's transfer field or vendor-change scan gives one Peek recognises — the delivery partner and onward tracking number. Peek discards parcel count, weight, customer reference, sender/recipient details, postcodes, signatory, proof of delivery and payment details, and shows no expected delivery date because BYT's tracker provides none.

While BYT doesn't list scans for your number yet, Peek shows "Waiting for BYT" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on, and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to BYT yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't redirect your parcel or contact BYT for you.

## Questions about BYT tracking

### What is BYT (BYT56)?

BYT (`BYT56` / `佰邮通`, operating on [byt56.com.cn](https://www.byt56.com.cn/) under Shanghai Yuteng International Logistics Co., Ltd. / `上海彧腾国际物流有限公司`) is a Shanghai-based Chinese cross-border logistics company offering international EMS express, small parcels and overseas warehousing.

### How can I recognise a BYT tracking number?

BYT tracking numbers are 17 characters long: `BYT` followed by fourteen digits (for example `BYT48291736051482`). Peek detects this format automatically as BYT.

### What does `the warehouse changed the last-mile vendor due to the weight difference` mean?

After weighing the parcel, BYT's warehouse switched it to a different local delivery carrier and assigned a new onward tracking number. Whenever that new tracking number matches a carrier Peek recognises (such as [GOFO](carrier:gofo)), Peek follows the new carrying partner automatically.

### Why did tracking stop after `Package picked up by last-mile carrier`?

Once the local destination courier collects the parcel after customs clearance, further updates happen on that local courier's network. Check whether Peek shows a carrying partner on your parcel card, or ask the seller for the local carrier's number.

### How do I contact BYT?

BYT publishes Shanghai landline `021-67766171` on [byt56.com.cn](https://www.byt56.com.cn/). For online shopping orders, contact the merchant or marketplace where you bought the item for delivery updates, refunds or replacements.

:::sources
- [BYT (byt56.com.cn): Home](https://www.byt56.com.cn/) – corporate operator `上海彧腾国际物流有限公司` (`沪ICP备16027929号-1`, `沪公网安备31011702889596号`), landline `021-67766171`, international EMS express, international small parcels, overseas warehousing and 24-hour operations
- [BYT TMS Portal](https://tms.byt56.com.cn/) – HTTPS Hualei tracking backend
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^BYT\d{14}$` high-confidence detection rule, HTTPS Hualei tracker (`tms.byt56.com.cn`), duplicate `(中文:…)` and `the carrier` cleaning, `"the new tracking number is …"` and GOFO hand-off extraction, status map and discarded fields
:::
