---
title: Meso-global tracking: ZJKJ numbers, statuses & help
description: Track a Meso-global (Shenzhen Zhongji Cross-Border) ZJKJ parcel from China: 14-character format, English and Chinese scans, DDP routes and partner hand-offs.
slug: meso-global-tracking
published: 2026-11-29
updated: 2026-12-15
---

Track a **Meso-global** (Shenzhen Zhongji Cross-Border Supply Chain Co., Ltd. / 深圳市中际跨境供应链有限公司) parcel by pasting its 14-character `ZJKJ` tracking number or a mesoglobal.cc tracking link in the box above. Meso-global operates cross-border e-commerce small-parcel lines to over 100 countries across Europe, North America, Australia and the Middle East alongside duty-paid (DDP) US UPS and FedEx express lanes, air freight and FCL/LCL ocean freight. Peek queries Meso-global's tracking platform directly, translates its Chinese scans into English and follows the carrying partner's tracking number when Meso-global gives one Peek recognises.

## Meso-global tracking number: what it looks like

Meso-global waybills start with `ZJKJ` (the initials of its Chinese name `中际跨境`) followed by ten digits. With an invented example:

:::anatomy ZJKJ 4829173605
- ZJKJ | Meso-global prefix (`中际跨境`)
- 4829173605 | Ten-digit shipment serial
:::

| Number or link (invented) | What it is | How Peek recognises it |
| --- | --- | --- |
| `ZJKJ4829173605` | 14 characters: `ZJKJ` followed by ten digits. | Recognised at once as Meso-global by shape alone (without checking tracking services). |
| `www.mesoglobal.cc:8082/trackIndex.htm?documentCode=ZJKJ4829173605` | Meso-global tracking link (`/trackIndex.htm` or `/en/trackIndex.htm` on mesoglobal.cc with `documentCode=`). | Recognised at once as Meso-global; Peek extracts the tracking number. |
| `ZJKJ482917360` | Only nine digits after `ZJKJ`. | Doesn't match Meso-global's 14-character format. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek.

**Where to find it.** The online merchant or cross-border seller includes the `ZJKJ` tracking number or mesoglobal.cc link in your shipping email or order details page. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Meso-global tracking statuses mean

Meso-global's Hualei tracking feed mixes Chinese warehouse and flight scans with relayed [DHL](carrier:dhl) or destination-carrier updates. Peek translates the Chinese rows into English, removes duplicate relayed wording and maps each scan to its standard stages:

| Meso-global shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `货物电子信息已经收到` (`Shipment information received`) / `Forecast has been received` | Electronic booking data received before warehouse handover. | "Label created" |
| `货物揽收成功` (`Shipment collected`) / `到达收货点` (`Arrived at the receiving point`) | Parcel collected or physically scanned at Meso-global's receiving depot in China. | "Received by carrier" |
| `The instruction data for this shipment have been provided by the sender to DHL electronically.` | Relayed from DHL: the label data reached DHL, hours after the parcel reached Meso-global's receiving depot. | "In transit" |
| `出仓` (`Left the warehouse`), `预计…飞` (`Flight booked`), `已飞未落地` (`Flight departed, not yet landed`), `一程已落地 二程预计…飞` (`First flight landed, connecting flight booked`), `二程已飞未落地` (`Connecting flight departed, not yet landed`), `已落地 等待拆板提货` (`Landed, awaiting unloading for collection`) | Dispatched from China and moving along the international air corridor. | "In transit" |
| `已提回 等待清关` (`Collected from the airport, awaiting customs clearance`) / `Customs broker picked it up` | Collected at the destination airport and held for import customs clearance. | "At customs" |
| `… 已交仓 留意官网更新` (`Handed over to the delivery carrier's depot; watch its website for updates`), `… 已全部交仓 留意官网更新`, `DHL已交仓 DPD未交仓`, `DHL已交仓 UPS未交仓` | Arrived at destination and handed over to the local delivery carrier's depot (such as [DHL](carrier:dhl) or [UPS](carrier:ups)). | "In transit" |
| `The international shipment has been processed in the parcel center of origin`, `…export parcel center`, `Item forwarded to destination country`, `The shipment has arrived in the destination country/destination area.`, `The shipment has arrived at the parcel center` | Relayed hub and sorting-centre scans from the onward carrier. | "In transit" |
| `The shipment has been loaded onto the delivery vehicle` / `Item is out for delivery` | Out for final delivery (Peek keeps one scan when both relayed wordings appear together). | "Out for delivery" |
| `The shipment has been successfully delivered` / `Item delivered` | Delivered at the destination address (shown once when relayed in both wordings). | "Delivered" |

**Scan clocks.** Meso-global's tracking platform outputs timestamps without timezone offsets; Peek reads platform times on Beijing time (UTC+8, no daylight saving), converts them to your device's time zone, keeps steps Meso-global writes before they happen apart from the real scans, greyed, under a line saying they aren’t real scans, and shows a relayed scan once when Meso-global lists it twice, in two wordings or with two different tracking links. On peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and the zone's name.

## Shipping services, local delivery partners and customs

According to Meso-global's website (mesoglobal.cc):

- **Published services:** Cross-border small-parcel lines covering 100+ countries across Europe, North America, Australia and the Middle East (general, battery and sensitive goods); US DDP [UPS](carrier:ups) express (2–4 days); US DDP [FedEx](carrier:fedex) IP/ICP express (2–4 days); air freight DDP and ocean freight (FCL/LCL) DDP to the US, Canada, Europe, the UK, Australia and the Middle East.
- **Who delivers locally:** After international line-haul and clearance, Meso-global hands shipments to destination couriers or postal operators (such as [DHL](carrier:dhl), [UPS](carrier:ups) or [FedEx](carrier:fedex)). Whenever Meso-global's tracking record returns an onward partner tracking number that Peek recognises, Peek follows that carrying partner automatically; if no recognised partner number appears, ask the seller which local courier delivers your parcel.
- **Customs and duties:** Many Meso-global express, air and ocean channels are marketed as duty-paid (DDP) to the door, while small-parcel import taxes depend on the destination country's rules and how the seller booked the shipment. See [customs clearance and import fees](guide:customs).

## Meso-global parcel stuck, not found or delayed

- **Not found on Meso-global.** Double-check the ten digits after `ZJKJ`. Until the seller's order data reaches Meso-global, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the number.
- **Only `Shipment information received` (`货物电子信息已经收到`).** Electronic order data exists, but Meso-global hasn't scanned the parcel at its receiving depot (`到达收货点`) yet. Ask the seller if no physical scan appears after a few days.
- **Paused on `已飞未落地` or `已交仓 留意官网更新`.** Long-haul flights, connecting legs and local-depot handover commonly pause updates for several days until the destination carrier scans the parcel into its network. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Delivered but not received, lost, damaged or returned.** Check with household members, reception or neighbours, check whether Peek shows a local carrying partner, and contact the seller or marketplace to open a refund or replacement request. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting Meso-global

As read on mesoglobal.cc on 15 December 2026, Meso-global's Chinese website serves business shippers: it gives Chinese mobile number 13715014061, a QQ chat link for business enquiries (业务咨询) and a quote-request form, but no landline or email. For delivery issues, refunds, replacements or lost-parcel claims on an online purchase, contact the store or marketplace where you placed your order.

## Tracking Meso-global with Peek

Paste a `ZJKJ` + 10-digit number (for example `ZJKJ4829173605`, invented) or a mesoglobal.cc tracking link into [Peek](/), which follows more than 5,500 carriers. Peek recognises both at once as Meso-global without checking tracking services, queries Meso-global's own tracker directly, and shows the current stage, scan history with locations, destination country, canonical tracking number and — when Meso-global provides one Peek recognises — the delivery partner and onward tracking number. Peek discards parcel count, weight, customer reference, sender/recipient details, postcodes, signatory, proof of delivery and payment details, and shows no expected delivery date because Meso-global's tracker provides none. Once Meso-global's own tracker answers, "Open the Meso-global website" under the number opens Meso-global's tracking page for that number (or the link you pasted when it is on that same host); while only a tracking service has answered, the link opens that service's site (such as "Open the 17TRACK website").

While Meso-global doesn't list scans for your number yet, Peek shows "Waiting for Meso-global" and keeps checking; after two days not found, Peek shows "Check the tracking number" ("After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."). As long as Meso-global's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open, or on its delivery day with notifications on, and hourly otherwise. On the day Meso-global says the parcel is out for delivery, those checks come up to every 2 minutes from 6 a.m. to midnight Beijing time. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. After 12 hours at "Label created" or "Received by carrier", or after two days without news, Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When notifications are off and nobody has opened Peek or its link for an hour, Peek checks every 6 hours, even out for delivery. Once another carrier takes over delivery, Peek follows that carrier's clock, pace and limits instead, and shows "Get help from …" for that carrier if it has a help page (Meso-global itself has no help page in Peek).

After four days without a new scan on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags the date — such as "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", Peek also shows "Parcels often go quiet on long flights, at customs or over a weekend." (after three weeks, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."). On "Label created", neither quiet note appears: after 24 hours, Peek says "The sender hasn’t handed it to Meso-global yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't redirect your parcel or contact Meso-global for you.

## Questions about Meso-global tracking

### What is Meso-global?

Meso-global (**Shenzhen Zhongji Cross-Border Supply Chain Co., Ltd.**, `深圳市中际跨境供应链有限公司`) is a Chinese cross-border logistics company offering small-parcel lines to 100+ countries, US UPS/FedEx DDP express lanes, air freight and ocean freight.

### What does `ZJKJ` mean at the start of my tracking number?

`ZJKJ` stands for Meso-global's Chinese corporate name (`中际跨境` / Zhongji Kuajing), followed by a 10-digit shipment serial. Peek detects `ZJKJ` + 10 digits automatically as Meso-global.

### What does `已交仓 留意官网更新` mean?

Peek translates it as `Handed over to the delivery carrier's depot; watch its website for updates` ("In transit"). Your parcel has reached the destination country and been handed over to the local courier's depot for final-mile sorting.

### Who delivers a Meso-global parcel locally?

Local delivery is handled by destination couriers or postal networks such as [DHL](carrier:dhl), [UPS](carrier:ups) or [FedEx](carrier:fedex). When Meso-global's record includes an onward tracking number Peek recognises, Peek follows that carrying partner automatically; otherwise ask the seller which courier delivers it.

### How do I contact Meso-global about a missing or delayed parcel?

Meso-global's Chinese website serves commercial shippers and gives mobile number 13715014061, a QQ chat link for business enquiries and a quote-request form, but no landline or email. Contact the online seller or marketplace where you placed your order for delivery enquiries, replacements or refunds.

:::sources
- [Meso-global (Shenzhen Zhongji Cross-Border Supply Chain): Home](http://www.mesoglobal.cc/) – legal name 深圳市中际跨境供应链有限公司 (粤ICP备2024193083号), cross-border small parcels (100+ countries), US UPS DDP (2–4 days), US FedEx IP/ICP DDP (2–4 days), air freight DDP, ocean FCL/LCL DDP, mobile number 13715014061, QQ business-enquiry link (业务咨询) and quote-request form
- [Meso-global: Tracking portal](http://www.mesoglobal.cc:8082/trackIndex.htm) – public tracking page (`trackIndex.htm` with `documentCode`, English version at `/en/trackIndex.htm`)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^ZJKJ\d{10}$` high-confidence detection rule, `trackIndex.htm?documentCode=` link rule, Hualei lookup, Chinese-to-English scan map, written-ahead forecast holding, duplicate DHL/post scan deduplication, partner tracking extraction and discarded fields
:::
