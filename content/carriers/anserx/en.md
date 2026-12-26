---
title: AnserX tracking: BTYCN...YQ codes, handoffs & contacts
description: Track an AnserX (斑头雁) cross-border parcel from China: BTYCN...YQ waybills, BTY scan codes, local partner handoffs, customs and Shenzhen customer support.
slug: anserx-tracking
published: 2026-11-23
updated: 2026-12-26
---

AnserX (*Shenzhen AnserX International Logistics Technology Co., Ltd.*, Chinese *斑头雁国际物流*), founded in 2018 and headquartered in Shenzhen, is a Chinese cross-border e-commerce logistics provider operating dedicated small-parcel lines from China to the United States, Europe (including the UK, France and Germany), Japan, Canada, Australia, Southeast Asia, Mexico, Nigeria and Saudi Arabia, alongside FBA air/sea freight (0–30 kg, max side 1.2 m) and overseas warehouses. You can track a shipment on [AnserX's OMS tracking portal](https://oms.anserx.com/tracking), or paste your waybill number into the box above.

## AnserX tracking numbers: BTYCN...YQ format

Check your online marketplace order details or dispatch confirmation email for the tracking number. AnserX waybills are 17 characters long: `BTYCN` followed by 10 digits and ending in `YQ`:

| Format (invented) | What it is |
| --- | --- |
| `BTYCN4829173640YQ` | Standard AnserX cross-border parcel waybill: `BTYCN` + 10 digits + `YQ`. |

Once your shipment arrives in the destination country and clears customs, AnserX transfers it to a local postal or courier operator (such as [USPS](carrier:usps) in the United States or a local last-mile partner in Europe or Mexico) and attaches that partner's local delivery tracking number while relaying the local scans under your `BTYCN...YQ` code. For other Chinese cross-border code prefixes, see [tracking number formats](guide:tracking-number-formats).

## What AnserX tracking statuses and codes mean

AnserX pairs `BTY_` milestone codes with English and Chinese scan descriptions across export sorting, air linehaul, customs clearance and destination delivery:

| AnserX code & wording | What it means for you | Peek shows |
| --- | --- | --- |
| `BTY_ORDER_CREATED` (`Shipment information received`) | The seller transmitted electronic order data to AnserX before the physical parcel arrived at the hub. | "Label created" |
| `BTY_WAREHOUSE_INBOUND` (`Shipment inbound in sorting center`) | Received and scanned into AnserX's sorting hub in China. | "Received by carrier" |
| `BTY_WAREHOUSE_OUTBOUND`, `BTY_LINE_HANDOVER` (`Hand over to airline` / `Departed from origin port`), `BTY_LINE_ARRIVED` (`Arrived at destination port`) | Departed China's sorting hub, handed to the airline and landed at the destination airport. | "In transit" |
| `BTY_EXCC_COMPLETED` (`Relased from export customs` / `目的地进口清关完成`) | Customs clearance completed (note: AnserX's English wording says "export" while the Chinese text states destination import clearance finished); the parcel continues into local transit. | "In transit" |
| `BTY_LASTMILE_TRANSIT` (`Delivery to local courier company` / `arrival at transportation partner facilities`) | Handed to the destination country's last-mile courier and moving toward the local delivery office. | "In transit" |
| `BTY_LASTMILE_DELIVERING` (`Parcel currently being delivered` / `Out for Delivery`) | Out with the local delivery driver today. | "Out for delivery" |
| `BTY_LASTMILE_DELIVERED` (`Parcel has been delivered` / `Delivered`) | Delivered to the recipient by the destination partner. | "Delivered" |

## How AnserX cross-border delivery works

On [anserx.com](https://www.anserx.com/) and [About AnserX](https://www.anserx.com/about.html), AnserX describes its intelligent capacity and routing platform linking domestic collection in China, export hubs, air linehaul, customs clearance and destination last-mile carriers (including dedicated small-parcel channels that support battery-containing electronics).

**Last-mile delivery and customs.** AnserX is a cross-border linehaul consolidator rather than a consumer doorstep delivery fleet outside China. Once the parcel clears destination customs (`BTY_EXCC_COMPLETED`), your country's local postal or express partner controls doorstep attempts, safe-place drop-offs, pickup-point storage and returns. Any import VAT, customs duties or handling charges follow destination customs rules unless prepaid by the seller at checkout; see [parcels held at customs](guide:customs).

## AnserX parcel stuck, quiet or not delivered

AnserX's customers are the sellers who ship with it, so contact your seller first for late shipments, wrong addresses, refunds or lost-parcel claims.

- **Quiet gaps during air linehaul or customs:** tracking often pauses for several days between `BTY_LINE_HANDOVER` (departed origin port), `BTY_LINE_ARRIVED` and `BTY_EXCC_COMPLETED` while flights land and customs processes consolidated batches. See [why tracking stops updating](guide:tracking-not-updating).
- **Check the local delivery number after handover:** once AnserX links the destination carrier's tracking number, looking that code up directly on your local courier's site often gives fuller delivery-window or pickup details.
- **Delivered, damaged or missing:** check with household members, neighbours, building reception and your local courier first, then contact the online seller promptly. See [delivered but not received](guide:delivered-not-received), [damaged parcel](guide:damaged-parcel), [lost parcel](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## AnserX customer service and contacts

As read on 18 December 2026, AnserX publishes these contacts on [AnserX Contact Us](https://www.anserx.com/contact-us.html) and [anserx.com](https://www.anserx.com/):

- **24-hour customer service hotlines (China):** `0755-2891 8474` and `0755-2868-5256` (online customer service `09:00–24:00` China time).
- **Customer service email:** `bantouyankf@anserx.com`.
- **Headquarters:** Shenzhen AnserX International Logistics Technology Co., Ltd., Room 804, Block C, Building 3, Tian'an Cloud Park, Xuegang North Road, Bantian Street, Longgang District, Shenzhen, China.

> Watch out for unsolicited SMS or WhatsApp messages asking for an online card fee to "clear customs" or "fix your address" on a parcel from China. Verify any legitimate import fee through your marketplace order page or local postal operator first. See [delivery scam texts](guide:delivery-scam-texts).

## Track an AnserX parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick AnserX.

:::sources
- [AnserX: Official Website](https://www.anserx.com/) – dedicated small-parcel lines, FBA 0–30 kg / 1.2 m limits, overseas warehouses and Shenzhen headquarters
- [AnserX: About Us](https://www.anserx.com/about.html) – founded 2018, global routes (US, Europe, Japan, Southeast Asia, Russia, Australia) and smart routing platform
- [AnserX: Contact Us](https://www.anserx.com/contact-us.html) – `bantouyankf@anserx.com`, `0755-2891 8474`, `0755-2868-5256`, online service `09:00–24:00` and Shenzhen address
- [AnserX: OMS Tracking Portal](https://oms.anserx.com/tracking) – public tracking lookup
- [Universal Parcel Scraper: anserx](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/anserx) – `BTYCN...YQ` detection, `oms.anserx.com` tracking links, `BTY_*` scan codes, Beijing time for its own scans and each place's time zone for relayed ones, local delivery number extraction and contact page link
:::
