---
title: PWB (Paiwanbang) tracking: PWB…CN numbers & help
description: Track a PWB (Shenzhen Paiwanbang Technology Logistics) PWB…CN parcel from China: 14-character format, bilingual scan meanings, customs and support guide.
slug: pwb-tracking
published: 2026-11-29
updated: 2026-12-14
---

Track a **PWB** (Paiwanbang / Shenzhen Paiwanbang Technology Logistics Co., Ltd. / 深圳市派万邦科技物流有限公司) cross-border parcel by pasting its 14-character `PWB…CN` tracking number in the box above. Based in Shenzhen, Paiwanbang provides cross-border e-commerce logistics, Amazon fulfillment shipping solutions, international express, air and ocean freight, global warehousing and dedicated parcel lines working alongside international couriers and postal operators (including DHL, UPS, FedEx, TNT and international postal small packets). Peek checks PWB's tracking page directly, reads its bilingual scan updates and converts Beijing-clock timestamps into your local time zone.

## PWB tracking number: what it looks like

PWB waybills are 14 characters long: `PWB`, nine digits and `CN`. With an invented example:

:::anatomy PWB 482917360 CN
- PWB | Fixed prefix of PWB tracking numbers
- 482917360 | Nine-digit shipment serial
- CN | Fixed suffix
:::

| Number | What it is | How Peek recognises it |
| --- | --- | --- |
| `PWB482917360CN` | 14 characters: `PWB`, nine digits and `CN`. | Detected automatically as PWB ("Detected carrier"). |
| `http://www.pwbpost.com:8082/trackIndex.htm?documentCode=PWB482917360CN` | PWB tracking link (`/trackIndex.htm` with `documentCode=`). | Detected automatically as PWB; Peek extracts the tracking number. |
| `PWB48291736CN` | Only eight digits between `PWB` and `CN`. | Doesn't match PWB's 14-character format. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek.

**Where to find it.** The online merchant or cross-border seller sends the `PWB…CN` tracking number in your shipping email or order page once the parcel is dispatched. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What PWB tracking statuses mean

PWB's tracking page returns bilingual Chinese and English scan lines covering electronic order receipt, Shenzhen warehouse intake, export customs, flight loading, destination port arrival, import customs clearance, local-carrier handoff and delivery:

| PWB shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `货物电子信息已经收到` | Electronic shipment information received before warehouse intake. | "Label created" |
| `Order information has been transmitted to DPD.` | PWB has passed the order data to DPD, its last-mile partner abroad; the row moves nothing and names no DPD number. | The status stays as it was |
| `Package received and scanned at warehouse到达收货点` | First physical scan at PWB's warehouse in China. | "Received by carrier" |
| `Package departed from the warehouse`, `Customs export clearance completed`, `预计配载航班…月…日,Expected flight on …`, `预计配载航班…月…日`, `Package in transit to destination country`, `Package arrived at destination country`, `ARRIVED AT DESTINATION AIRPORT`, `目的港已提货 Delivery has been made at the destination port`, `COLLECTED FROM AIRPORT TERMINAL`, `Customs import clearance completed, awaiting pickup by local carrier`, `Package picked up by last-mile carrier`, `Arrived at Origin Hub`, `SHIPMENT RECEIVED IN DEPOT`, `In transito, La spedizione è in transito` | Dispatched from China, export-cleared, scheduled and flown to the destination country, collected from the airport terminal, cleared through import customs and moving through the local last-mile carrier's depots. | "In transit" |
| `DELIVERED` | Relayed from the last-mile partner abroad once the parcel has been delivered. | "Delivered" |

Peek reads other relayed last-mile rows (such as an out-for-delivery wording) by their text using its general status rules.

**Scan clocks.** PWB's tracking page outputs timestamps without timezone offsets; Peek reads every row on Beijing time and displays updates in your device's time zone. On peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name.

## Services, local delivery and customs

According to PWB's website (pwbpost.com) and company profile:

- **Published services:** Cross-border e-commerce logistics, Amazon cross-border shipping solutions, international express, air and ocean freight, global warehousing and dedicated lines partnered with DHL, [UPS](carrier:ups), [FedEx](carrier:fedex), [TNT](carrier:tnt) and international postal small packets.
- **Who delivers locally:** PWB handles China origin consolidation, export customs and air/sea line-haul, then hands cleared parcels to a local destination courier (for example a DPD network in Europe, indicated by `Order information has been transmitted to DPD.` and `Package picked up by last-mile carrier`). PWB's tracking page does not expose a separate last-mile partner tracking number to Peek, so Peek stays on the PWB feed; ask the seller if you need the local courier's own tracking number.
- **Customs and import charges:** Cross-border parcels clear import customs before local pickup (`Customs import clearance completed, awaiting pickup by local carrier`). Any VAT, duties or handling fees depend on the destination country's rules and the seller's shipping terms. See [customs clearance and import fees](guide:customs).

## PWB parcel stuck, not found or delayed

- **Not found on PWB.** Double-check the nine digits between `PWB` and `CN`. Until the seller's order data reaches PWB, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the number.
- **Only `货物电子信息已经收到` or `Order information has been transmitted to DPD.`** Electronic booking data exists, but PWB hasn't logged physical warehouse receipt (`Package received and scanned at warehouse到达收货点`) yet. Contact the seller if several days pass without movement.
- **Paused on `预计配载航班…` or `Package in transit to destination country`.** Waiting for airline loading, long-haul flights and destination import customs frequently pause updates for several days or longer. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **No updates after `Package picked up by last-mile carrier`, or missing/damaged parcel.** Ask the seller which local carrier is handling final delivery and request their local tracking number; for refunds, replacements or lost-parcel claims, contact the online store or marketplace where you placed the order. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting PWB

As read on pwbpost.com on 14 December 2026, PWB's corporate website serves commercial shippers, gives no customer service phone number or email address on its own domain. For delivery updates, refunds, replacements or missing-parcel claims on an online purchase, contact the store or marketplace where you bought the item.

## Tracking PWB with Peek

Peek checks PWB's tracking page directly and shows the current stage, scan history with locations, destination country and canonical tracking number. The "Open the PWB website" link opens the number on PWB's tracking page (pwbpost.com:8082/trackIndex.htm). Peek discards parcel count, weight, customer reference, sender/recipient details, postcodes, signatory, proof of delivery and payment details, and shows no expected delivery date or separate partner tracking number because PWB's tracker provides none.

While PWB doesn't list scans for your number yet, Peek shows "Waiting for PWB" and keeps checking; after two days not found, Peek shows "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Peek checks up to every 10 minutes while you have the parcel open or on its delivery day with notifications on, and up to every 2 minutes from 6 a.m. until midnight Beijing time on a day PWB's tracker relays an out-for-delivery scan from the local carrier, while PWB's own tracker answers. Midnight in Beijing is 5 p.m. in Paris or Rome (6 p.m. in summer) and 11 a.m. in New York (noon in summer). The relayed rows Peek has seen from PWB go from depot scans straight to `DELIVERED`, so that pace may never start. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Without the parcel open, or notifications on its delivery day, Peek checks hourly. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After four days without a new scan while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and on "Received by carrier" or "In transit" shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: after 24 hours without a handover scan, Peek says "The sender hasn’t handed it to PWB yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't redirect your parcel or contact PWB for you.

## Questions about PWB tracking

### What is PWB (Paiwanbang)?

PWB (**Shenzhen Paiwanbang Technology Logistics Co., Ltd.**, 深圳市派万邦科技物流有限公司) is a Shenzhen-based Chinese cross-border e-commerce logistics provider offering dedicated small-parcel lines, Amazon shipping solutions, international express, air/ocean freight and global warehousing.

### How can I recognise a PWB tracking number?

PWB tracking numbers are 14 characters long: `PWB`, nine digits and `CN` (for example `PWB482917360CN`). Peek detects this format automatically as PWB.

### What does `目的港已提货 Delivery has been made at the destination port` mean?

It does not mean delivered to your door — it means the consolidated air or sea cargo was picked up from the destination port/airport for import clearance and local courier handover ("In transit").

### Does PWB provide a separate local carrier tracking number?

No. PWB's tracking page does not publish a separate partner tracking number in the fields Peek reads. Once `Package picked up by last-mile carrier` appears, ask the seller if you need the local courier's reference number.

### How do I contact PWB about a delayed or missing parcel?

PWB serves commercial shippers, and its website gives no phone number or email address on its own domain. Contact the online store or marketplace where you placed your order to request an update, replacement or refund.

:::sources
- [PWB (Shenzhen Paiwanbang Technology Logistics): Home](http://www.pwbpost.com/) – legal name 深圳市派万邦科技物流有限公司 (粤ICP备2025447828号), core service overview, no phone number
- [PWB: Company Profile](http://www.pwbpost.com/about.html) – Amazon cross-border logistics solutions, international express, air and ocean freight, global warehousing, DHL/UPS/FedEx/TNT and postal channels, proprietary logistics management system
- [PWB: Contact Us](http://www.pwbpost.com/contact.html) – contact page, with no phone number or email address on PWB's own domain
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – PWB 14-character detection rule, tracking page link, bilingual and relayed last-mile status map (including `Order information has been transmitted to DPD.`, `Expected flight on …`, depot arrival and `DELIVERED`), Beijing clock, no partner tracking number exposed and discarded fields
:::
