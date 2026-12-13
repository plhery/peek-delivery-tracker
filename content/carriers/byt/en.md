---
title: BYT (BYT56) tracking: 17-char BYT numbers & hand-offs
description: Track a BYT (BYT56 / Shanghai Baiyoutong Logistics) cross-border parcel from China: 17-character BYT format, scan meanings, hand-offs and contact.
slug: byt-tracking
published: 2026-11-29
updated: 2026-12-13
---

Track a **BYT** (BYT56 / 佰邮通 / operated on [byt56.com.cn](https://www.byt56.com.cn/) by Shanghai Baiyoutong Logistics Co., Ltd. / 上海佰邮通物流有限公司, whose About page also refers to Yuteng International / 彧腾国际) cross-border parcel by pasting its 17-character `BYT` tracking number — or a tms.byt56.com.cn tracking link — in the box above. Operating cross-border e-commerce logistics out of Shanghai and Yiwu, BYT offers dedicated lines to the United States, South America and Australia, international express, international small parcels (including Singapore Post small parcels), postal parcels, global warehousing and reverse logistics. Peek queries BYT's HTTPS tracking platform (tms.byt56.com.cn) directly, cleans duplicate Chinese or repeated wording copies and follows the carrying partner's tracking number when BYT gives one Peek recognises.

## BYT tracking number: what it looks like

BYT waybills are 17 characters long: `BYT` followed by fourteen digits. Peek also recognises pasted tms.byt56.com.cn tracking links carrying a `documentCode` parameter. With invented examples:

:::anatomy BYT 48291736051482
- BYT | BYT prefix (`BYT56`)
- 48291736051482 | Fourteen-digit shipment serial
:::

| Number or link | What it is | How Peek recognises it |
| --- | --- | --- |
| `BYT48291736051482` | 17 characters: `BYT` followed by fourteen digits. | Detected automatically as BYT at high confidence. |
| `https://tms.byt56.com.cn/trackIndex.htm?documentCode=BYT48291736051482` | BYT tracking link (`tms.byt56.com.cn/trackIndex.htm?documentCode=…`). | Detected automatically as BYT; Peek extracts the tracking number. |
| `BYT4829173605148` | Only thirteen digits after `BYT`. | Doesn't match BYT's 17-character format. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek.

**Where to find it.** The online merchant or cross-border seller sends the `BYT` tracking number in your shipping email or order page once the parcel is booked. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What BYT tracking statuses mean

BYT's tracking feed outputs English status lines (plus relayed [USPS](carrier:usps), [GOFO](carrier:gofo) and [China Post](carrier:china-post) scans on some routes) covering warehouse intake, export centre sorting, airline departure, destination customs and last-mile delivery. Peek strips duplicated `(中文:…)` or repeated parenthesised copies and placeholder `the carrier` locations, and maps every scan to its standard stages:

| BYT shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `Parcel Data Received` / `Shipment information received` | Electronic booking data received before warehouse intake. | "Label created" |
| `Package received & scanned at warehouse` | First physical scan at BYT's Chinese warehouse. | "Received by carrier" |
| `Package departed from the warehouse`, `The shipment is in transit to the next hub`, `Arrived at export center`, `Exports Center Sorting and Packing`, `Packaged Leaving Scan`, `Departed from export center`, `Customs export clearance completed`, `Package handed over to airline`, `Package in transit to destination country`, `The flight has landed` | Processed through BYT's export centre, cleared Chinese export customs and flown to the destination country. | "In transit" |
| `The warehouse changed the last-mile vendor due to the weight difference, the new tracking number is …` | Warehouse reassigned the last-mile carrier and issued a new partner tracking number. | "In transit" |
| `Destination country customs clearance begins` / `Import clearance start` / `Customs clearance in progress` | Undergoing destination import customs clearance. | "At customs" |
| `Clearance agency picked`, `Customs released`, `Package picked up by last-mile carrier` | Released from destination customs and collected by the local delivery courier. | "In transit" |
| `Out for Delivery` / `The driver is out for delivery` / `Arrange delivery in the United States` | Out with the local last-mile courier for final delivery. | "Out for delivery" |
| `Available for Pickup` / `Arriving at overseas self pickup point` | Held at a post office or pickup point for collection. | "Ready for pickup" |
| `Delivered …` | Delivered by the local last-mile courier. | "Delivered" |

**Scan clocks.** BYT's scans carry no time-zone offset, and Peek reads them on Beijing time, the scans from the destination country included. On US routes, some relayed scans (USPS's) name a US state with its offset: when the offset fits that state, Peek reads them, and BYT's own rows written at the same time, on that US clock. Peek shows every scan time on your own clock.

## Services, vendor hand-offs and customs

According to [byt56.com.cn](https://www.byt56.com.cn/) and its [About page](https://www.byt56.com.cn/about.html):

- **Published services:** Dedicated cross-border lines to the United States, South America and Australia, international express, international small parcels (including Singapore Post small parcels), postal parcels, global warehousing and reverse logistics for cross-border e-commerce.
- **Last-mile carrier hand-offs:** BYT handles China origin collection, export sorting and air freight, then hands cleared parcels to a local destination carrier (such as [GOFO](carrier:gofo) or [USPS](carrier:usps) on US routes). Occasionally the warehouse reassigns the last-mile courier due to weight differences and prints the new number directly in the scan text (`the new tracking number is …`), or prints a standalone [GOFO](carrier:gofo) waybill row. Whenever BYT's transfer field or scan note gives a carrying partner's tracking number that Peek recognises, Peek follows that partner automatically; if no recognised partner number appears, ask the seller which local courier delivers the parcel.
- **Customs and duties:** Cross-border parcels undergo import clearance on arrival (`Destination country customs clearance begins`). Whether duties or VAT are prepaid or collected from the recipient depends on destination rules and the seller's shipping terms. See [customs clearance and import fees](guide:customs).

## BYT parcel stuck, not found or delayed

- **Not found on BYT.** Double-check all fourteen digits after `BYT`. Until the seller's order data reaches BYT, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the number.
- **Only `Parcel Data Received` or `Shipment information received`.** Electronic booking data exists, but BYT hasn't recorded `Package received & scanned at warehouse` yet. Ask the seller if several days pass without a warehouse scan.
- **Paused after `Package handed over to airline` or `Destination country customs clearance begins`.** Intercontinental flights and import customs clearance commonly go several days without a new scan. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Delivered but not received, lost, damaged or returned.** Check with household members, reception or neighbours, check whether Peek shows a reassigned last-mile carrier, and contact the online seller or marketplace to request a refund or replacement. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting BYT

As read on [byt56.com.cn](https://www.byt56.com.cn/) and its [Contact page](https://www.byt56.com.cn/contact.html) on 13 December 2026:

- **Online orders:** For refunds, replacements, missing parcels or carrier claims, contact the online store or marketplace where you placed your order first.
- **Warehouse business contacts:** BYT's [Contact page](https://www.byt56.com.cn/contact.html) lists its Shanghai (Jiuting Town, Songjiang District) and Yiwu (Niansanli, Yiwu, Zhejiang) warehouses with Chinese-language hotline, QQ and WeChat contacts for shipping clients, rather than an English consumer support channel.

## Tracking BYT with Peek

Peek queries BYT's HTTPS tracking service directly (tms.byt56.com.cn) and displays the current stage, cleaned scan history with locations, destination country, canonical tracking number and — when BYT's transfer field or hand-off scan gives one Peek recognises — the delivery partner and onward tracking number. Peek discards parcel count, weight, customer reference, sender/recipient details, postcodes, signatory, proof of delivery and payment details, and shows no expected delivery date because BYT's tracker provides none. Use "Open the BYT website" on the parcel page to open your parcel directly on tms.byt56.com.cn.

While BYT doesn't list scans for your number yet, Peek shows "Waiting for BYT" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on — and, in those cases, every 2 minutes on the day it goes out for delivery while BYT's own tracker answers, from 6 a.m. until midnight on the newest scan's clock: the US time zone a relayed US scan gives, otherwise Beijing time (midnight in Beijing is 11 a.m. in New York in winter). Once Peek follows GOFO or USPS under their own number, that carrier's pace applies instead: at most every 30 minutes, and hourly after a failed check. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Otherwise Peek checks hourly. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" (parcels in "At customs" don't get that flag). On "Received by carrier" or "In transit", the parcel's page also says "Parcels often go quiet on long flights, at customs or over a weekend.", and after more than three weeks without updates it says "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." On "Label created", neither quiet note appears: after 24 hours with no handover scan, Peek says "The sender hasn’t handed it to BYT yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't redirect your parcel or contact BYT for you.

## Questions about BYT tracking

### What is BYT (BYT56)?

BYT (BYT56 / 佰邮通, operating on [byt56.com.cn](https://www.byt56.com.cn/) under Shanghai Baiyoutong Logistics Co., Ltd. / 上海佰邮通物流有限公司) is a Shanghai-based Chinese cross-border logistics company offering dedicated international lines, international express, small parcels, global warehousing and reverse logistics.

### How can I recognise a BYT tracking number?

BYT tracking numbers are 17 characters long: `BYT` followed by fourteen digits (for example `BYT48291736051482`). Peek detects this format — and tms.byt56.com.cn tracking links — automatically as BYT.

### What does `the warehouse changed the last-mile vendor due to the weight difference` mean?

After weighing the parcel, BYT's warehouse switched it to a different local delivery carrier and assigned a new onward tracking number. Whenever that new tracking number matches a carrier Peek recognises (such as [GOFO](carrier:gofo)), Peek follows the new carrying partner automatically.

### Why did tracking stop after `Package picked up by last-mile carrier`?

Once the local destination courier collects the parcel after customs clearance, further updates happen on that local courier's network. Check whether Peek shows a carrying partner on your parcel card, or ask the seller for the local carrier's number.

### How do I contact BYT?

For online shopping orders, contact the merchant or marketplace where you bought the item for delivery updates, refunds or replacements. BYT lists Chinese-language business warehouse contacts for Shanghai and Yiwu on [byt56.com.cn/contact.html](https://www.byt56.com.cn/contact.html).

:::sources
- [BYT (byt56.com.cn): Home](https://www.byt56.com.cn/) – operator 上海佰邮通物流有限公司 (`沪ICP备2023017751号`), US/South America/Australia dedicated lines, international express, international small parcels (including Singapore Post small parcels) and postal parcels
- [BYT (byt56.com.cn): About Us](https://www.byt56.com.cn/about.html) – cross-border e-commerce global logistics, global warehousing, reverse logistics solutions and reference to 彧腾国际
- [BYT (byt56.com.cn): Contact](https://www.byt56.com.cn/contact.html) – Shanghai (Songjiang District) and Yiwu warehouse listings and Chinese-language business contact channels
- [BYT tracking page](https://tms.byt56.com.cn/trackIndex.htm) – HTTPS tracking page (轨迹查询) on tms.byt56.com.cn
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^BYT\d{14}$` high-confidence detection rule, `tms.byt56.com.cn/trackIndex.htm?documentCode=` link rule, duplicate `(中文:…)` / repeated copy and `the carrier` cleaning, US-leg offset vs Beijing clock handling, `"the new tracking number is …"` and GOFO hand-off extraction, status map and discarded fields
:::
