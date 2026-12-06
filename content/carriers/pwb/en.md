---
title: PWB (Paiwanbang) tracking: PWB…CN numbers & help
description: Track a PWB (Shenzhen Paiwanbang Technology Logistics) PWB…CN parcel from China: 14-character format, bilingual scan meanings, customs and support guide.
slug: pwb-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track a **PWB** (Paiwanbang / Shenzhen Paiwanbang Technology Logistics Co., Ltd. / 深圳市派万邦科技物流有限公司) cross-border parcel by pasting its 14-character `PWB…CN` tracking number in the box above. Based in Shenzhen, Paiwanbang provides cross-border e-commerce logistics, Amazon fulfillment shipping solutions, international express, air and ocean freight, global warehousing and dedicated parcel lines working alongside international couriers and postal operators (including DHL, UPS, FedEx, TNT and international postal small packets). Peek queries PWB's tracking platform directly (`http://www.pwbpost.com:8082/`), reads its bilingual scan updates and converts Beijing-clock timestamps into your local time zone.

## PWB tracking number: what it looks like

PWB waybills are 14 characters long: `PWB`, nine digits and `CN`. With an invented example:

:::anatomy PWB 482917360 CN
- PWB | Fixed prefix of PWB tracking numbers
- 482917360 | Nine-digit shipment serial
- CN | Fixed suffix
:::

| Number | What it is | How Peek recognises it |
| --- | --- | --- |
| `PWB482917360CN` | 14 characters: `PWB`, nine digits and `CN`. | Detected automatically as PWB at high confidence. |
| `http://www.pwbpost.com:8082/trackIndex.htm?documentCode=PWB482917360CN` | PWB tracking link (`/trackIndex.htm` with `documentCode=`). | Detected automatically as PWB; Peek extracts the tracking number. |
| `PWB48291736CN` | Only eight digits between `PWB` and `CN`. | Doesn't match PWB's 14-character format. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek.

**Where to find it.** The online merchant or cross-border seller sends the `PWB…CN` tracking number in your shipping email or order page once the parcel is dispatched. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What PWB tracking statuses mean

PWB's Hualei tracking page returns bilingual Chinese and English scan lines covering electronic order receipt, Shenzhen warehouse intake, export customs, flight loading, destination port arrival, import customs clearance and local-carrier pickup:

| PWB shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `货物电子信息已经收到` | Electronic shipment information received before warehouse intake. | "Label created" |
| `Order information has been transmitted to DPD.` | PWB has passed the order data to DPD, its last-mile partner abroad; the row moves nothing and names no DPD number. | The status stays as it was |
| `Package received and scanned at warehouse到达收货点` | First physical scan at PWB's warehouse in China. | "Received by carrier" |
| `Package departed from the warehouse`, `Customs export clearance completed`, `预计配载航班…月…日,Expected flight on …`, `Package in transit to destination country`, `Package arrived at destination country`, `目的港已提货 Delivery has been made at the destination port`, `Customs import clearance completed, awaiting pickup by local carrier`, `Package picked up by last-mile carrier` | Dispatched from China, export-cleared, scheduled and flown to the destination country, cleared through import customs and collected by the local last-mile carrier. | "In transit" |

**Scan clocks.** PWB's Hualei platform outputs timestamps without timezone offsets; Peek reads platform times on Beijing time (`Asia/Shanghai`) and displays updates consistently in your local time zone.

## Services, local delivery and customs

According to PWB's website (`pwbpost.com`) and company profile:

- **Published services:** Cross-border e-commerce logistics, Amazon cross-border shipping solutions, international express, air and ocean freight, global warehousing and dedicated lines partnered with DHL, [UPS](carrier:ups), [FedEx](carrier:fedex), [TNT](carrier:tnt) and international postal small packets.
- **Who delivers locally:** PWB handles China origin consolidation, export customs and air/sea line-haul, then hands cleared parcels to a local destination courier (for example a DPD network in Europe, indicated by `Order information has been transmitted to DPD.` and `Package picked up by last-mile carrier`). PWB's tracking page does not expose a separate last-mile partner tracking number to Peek, so Peek stays on the PWB feed; ask the seller if you need the local courier's own tracking number.
- **Customs and import charges:** Cross-border parcels clear import customs before local pickup (`Customs import clearance completed, awaiting pickup by local carrier`). Any VAT, duties or handling fees depend on the destination country's rules and the seller's shipping terms. See [customs clearance and import fees](guide:customs).

## PWB parcel stuck, not found or delayed

- **Not found on PWB.** Double-check the nine digits between `PWB` and `CN`. Until the seller's order data reaches PWB, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the number.
- **Only `货物电子信息已经收到` or `Order information has been transmitted to DPD.`** Electronic booking data exists, but PWB hasn't logged physical warehouse receipt (`Package received and scanned at warehouse到达收货点`) yet. Contact the seller if several days pass without movement.
- **Paused on `预计配载航班…` or `Package in transit to destination country`.** Waiting for airline loading, long-haul flights and destination import customs frequently pause updates for several days or longer. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **No updates after `Package picked up by last-mile carrier`, or missing/damaged parcel.** Ask the seller which local carrier is handling final delivery and request their local tracking number; for refunds, replacements or lost-parcel claims, contact the online store or marketplace where you placed the order. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting PWB

PWB's corporate website (`pwbpost.com`) serves commercial shippers and does not publish a corporate landline or verified company-domain recipient support email. For delivery updates, refunds, replacements or missing-parcel claims on an online purchase, contact the store or marketplace where you bought the item.

## Tracking PWB with Peek

Peek queries PWB's Hualei tracking page directly (`pwbpost.com:8082`) and shows the current stage, scan history with locations, destination country and canonical tracking number. Peek discards parcel count, weight, customer reference, sender/recipient details, postcodes, signatory, proof of delivery and payment details, and shows no expected delivery date or separate partner tracking number because PWB's tracker provides none.

While PWB doesn't list scans for your number yet, Peek shows "Waiting for PWB" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while PWB's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to PWB yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't redirect your parcel or contact PWB for you.

## Questions about PWB tracking

### What is PWB (Paiwanbang)?

PWB (**Shenzhen Paiwanbang Technology Logistics Co., Ltd.**, `深圳市派万邦科技物流有限公司`) is a Shenzhen-based Chinese cross-border e-commerce logistics provider offering dedicated small-parcel lines, Amazon shipping solutions, international express, air/ocean freight and global warehousing.

### How can I recognise a PWB tracking number?

PWB tracking numbers are 14 characters long: `PWB`, nine digits and `CN` (for example `PWB482917360CN`). Peek detects this format automatically as PWB.

### What does `目的港已提货 Delivery has been made at the destination port` mean?

It does not mean delivered to your door — it means the consolidated air or sea cargo was picked up from the destination port/airport for import clearance and local courier handover ("In transit").

### Does PWB provide a separate local carrier tracking number?

No. PWB's tracking page does not publish a separate partner tracking number in the fields Peek reads. Once `Package picked up by last-mile carrier` appears, ask the seller if you need the local courier's reference number.

### How do I contact PWB about a delayed or missing parcel?

PWB serves commercial shippers and lists no corporate phone or verified recipient support email on its website. Contact the online store or marketplace where you placed your order to request an update, replacement or refund.

:::sources
- [PWB (Shenzhen Paiwanbang Technology Logistics): Home](http://www.pwbpost.com/) – legal name `深圳市派万邦科技物流有限公司` (`粤ICP备2025447828号`) and core service overview
- [PWB: Company Profile](http://www.pwbpost.com/about.html) – Amazon cross-border logistics solutions, international express, air and ocean freight, global warehousing, DHL/UPS/FedEx/TNT and postal channels, proprietary logistics management system
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^PWB\d{9}CN$` high-confidence detection rule, Hualei tracker (`pwbpost.com:8082`), bilingual status map (including `Order information has been transmitted to DPD.` and `Expected flight on …`), no partner tracking number exposed and discarded fields
:::
