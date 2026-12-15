---
title: Nova Global tracking: NPG & NGUS codes, customs and help
description: Track a Nova Global (Nova Poshta Global) parcel: NPG and NGUS waybill formats, scan codes, customs clearance, local partner handoffs and contacts.
slug: nova-global-tracking
published: 2026-11-23
updated: 2026-12-14
---

Nova Global (legally *LLC "Nova Poshta Global"* / *LLC NP GLOBAL*, part of the Nova Poshta group) is an international express logistics and cross-border e-commerce carrier with offices in Kyiv and New Jersey, operating across more than 160 countries and territories and connecting to 506,690 parcel pick-up points worldwide. Through its *Global E-Commerce*, *Global Forwarding* (virtual delivery addresses in 16 countries including the US, UK and Italy), *Global Sellers* and *Global Freight* divisions, it handles international parcels into and out of Ukraine, the United States, Canada, the European Union and Asia. You can track a waybill on [Nova Global's tracking page](https://nova.global/track/), or paste the number into the box above.

## Nova Global tracking numbers: NPG and NGUS formats

Look for your international waybill number in the retailer's dispatch email, your forwarding account or the Nova Post app. Nova Global waybills appear in three main shapes:

| Format (invented) | What it is |
| --- | --- |
| `NP482917364058NPG` | Standard Nova Global waybill: 2 letters (such as `NP`, `WB`, `OG` or `YW`) + 9 to 16 digits + `NPG`. |
| `ABCDF4829173640NPG` | Merchant-order waybill: 5 letters + 10 digits + `NPG`. |
| `TE4829173640582917NGUS` | Nova Global waybill for a parcel from China: `TE` + 16 digits + `NGUS`. |

In the destination country, Nova Global may hand the parcel to a local carrier, such as Nova Poshta in Ukraine, and list that carrier's own number beside the `NPG` or `NGUS` waybill. For other cross-border barcode shapes, see [tracking number formats](guide:tracking-number-formats).

## What Nova Global tracking statuses and codes mean

Nova Global's tracker uses consistent numeric status codes alongside English or Ukrainian wording, prefixed with the country where the scan occurred:

| Nova Global code & wording | What it means for you | Peek shows |
| --- | --- | --- |
| `1-0` (`Order is processed for delivery to the country of destination`) | The sender or forwarding account created the international order before hub intake. | "Label created" |
| `1-2` (`Processing an unregistered shipment`), `14` (`Accepted for delivery`) | Received and scanned into Nova Global's origin hub or warehouse. | "Received by carrier" |
| `247`, `76`, `78`, `23`–`26`, `54`, `55`, `30`, `301` | Processed for air uplift, flown between airports, moved through transit hubs (for example Warsaw or Vienna) and dispatched to the destination city terminal. | "In transit" |
| `20` (`Delivered to the customs terminal`), `400`, `402` (`Parcel require customs clearance`), `407` / `407-1` (`documents submitted`), `410` (`Accompanying documents received`) | Undergoing customs inspection or waiting for customs documentation and duty assessment. | "At customs" |
| `401` (`Customs declaration finished`), `22` (`Left the customs terminal`) | Cleared customs and released back into delivery transit. | "In transit" |
| `37` (`On courier delivery`) | Out with the destination country's local courier for doorstep delivery. | "Out for delivery" |
| `303` (`Delivered to the locker`), `38` (`At the post office`) | Waiting for you to collect from a parcel locker (*поштомат*) or Nova Poshta branch. | "Ready for pickup" |
| `553` (`Shipment lost`) | Exception recorded on the shipment; contact customer care and the seller immediately. | "Needs attention" |
| `3-1` (`Delivered`) | Collected by or delivered to the recipient. | "Delivered" |

## Cross-border delivery, forwarding and customs

On [nova.global](https://nova.global/), Nova Global outlines four divisions: *Global E-Commerce* (cross-border retail deliveries across NALA, EMEA and APAC), *Global Forwarding* (virtual shopping addresses in 16 countries forwarding parcels to your doorstep), *Global Sellers* (marketplace and social-commerce exports via Etsy, Amazon, eBay, Vinted, StockX, Depop and TikTok Shop to 160+ countries) and *Global Freight* (air, road and ocean cargo).

**Customs clearance and documents.** International shipments entering Ukraine, the European Union, the United States or Canada pass through customs (`20`, `400`, `402`). Nova Global's [privacy policy](https://nova.global/public-contract/) says it may ask you for scanned documents about the shipment, such as those confirming its value, and other documents the customs of the sender's or recipient's country require. For general customs rules (including EU import VAT, the €3 customs duty up to €150 and the €2 EU handling fee on non-EU orders), see [parcels held at customs](guide:customs). The €3 duty applies until 1 July 2028.

**Local delivery rules.** Where Nova Global hands the parcel to Nova Poshta or another local carrier, that carrier's rules set the delivery attempts, storage days and branch hours.

## Nova Global parcel stuck at customs, quiet or missing

- **Quiet gaps between transit countries:** air linehaul and cross-border road transfers (for example via Poland into Ukraine) often pause for several days between `78` (airport departure) or `25` (left transit country) and `20` (customs terminal). See [why tracking stops updating](guide:tracking-not-updating).
- **Use the handed-off partner number:** when Nova Global assigns a local delivery carrier and tracking number after customs, check that partner directly for doorstep windows or pickup-point details.
- **Lost (`553`), damaged or marked delivered without arrival:** contact the online store (or forwarding service) first to open a claim, and reach out to Nova Global support with your `NPG`/`NGUS` waybill and commercial invoice. See [delivered but not received](guide:delivered-not-received), [damaged parcel](guide:damaged-parcel), [lost parcel](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Nova Global customer service and contacts

As read on nova.global on 14 December 2026 ([Contacts](https://www.nova.global/contact/), [Parcel Tracking](https://nova.global/track/) and [Public Contract](https://nova.global/public-contract/)):

- **Email:** info@nova.global.
- **Support options on tracking page:** *Call us*, *Send e-mail* and *Chat with us* widgets on [nova.global/track/](https://nova.global/track/), plus parcel tracking and support inside the **Nova Post** mobile app.
- **Company:** LLC "Nova Poshta Global" (*LLC NP GLOBAL*, identification code 38130410, TIN 381304126502), 103 Stolychne Hwy, Kyiv, 03026, Ukraine. Nova Global also has an office in New Jersey.

> Ignore unsolicited SMS or messaging links asking for an urgent card payment to "clear" a Nova Global parcel. Confirm any legitimate customs duty notice inside the official Nova Post app or via [nova.global/track/](https://nova.global/track/) and info@nova.global. See [delivery scam texts](guide:delivery-scam-texts).

## Track a Nova Global parcel with Peek

[Peek](/) names Nova Global at once ("Detected carrier") for the three waybill shapes in the table above (`NP482917364058NPG`, `ABCDF4829173640NPG` and `TE4829173640582917NGUS`, digits invented), and also recognises pasted nova.global/track/?Tracking_ID= or novaposhtaglobal.ua/track/?Tracking_ID= links. If you ever need to choose Nova Global manually, tap "Change" while adding or "Change carrier" on the parcel screen (searching "Nova Poshta Global", "NP Global" or "Нова Пошта Глобал" finds it too).

Peek reads Nova Global's tracker directly, in English, and shows the stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Ready for pickup", "Needs attention", "Delivered"), each scan's wording with its country, the destination country and the delivery time when Nova Global gives one. Nova Global's codes, such as `402` or `553`, set the stage; Peek doesn't show them. Nova Global dates scans in Ukraine on Kyiv time and scans abroad on their place's time zone; Peek shows them in your device's time zone, and on peektracker.com and in the iPhone and Android apps the history ends with "Times are in your time zone:" and its name. The "Open the Nova Global website" link opens the waybill on nova.global/track/, or the Nova Global link you added it from; while only a tracking service has answered, the link under the number is that service's (such as "Open the 17TRACK website"). When Nova Global names the local carrier with its number and Peek recognises that carrier, Peek checks that it has the parcel: the parcel then shows "Delivery with" and the carrier's name, and lists both numbers. Peek leaves out the origin country and the parcel's other numbers. Nova Global's tracker gives no estimated delivery date, weight, service name, pickup-point address or proof-of-delivery photo.

While you have the parcel open in Peek, or on its delivery day with notifications on, Peek checks up to every 10 minutes; on the day Nova Global shows `37` (`On courier delivery`), up to every 2 minutes from 6 a.m. on the clock of the newest scan's place, while Nova Global's own tracker answers. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. When you don't have the parcel open, and it isn't its delivery day with notifications on, Peek checks hourly. After 12 hours with only "Label created" or "Received by carrier", or two days without news, it checks hourly even while the parcel is open, and every 6 hours after seven days at "Label created". When Nova Global's tracker doesn't answer and Peek follows the parcel through tracking services alone, it checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When another carrier takes over the delivery, Peek follows that carrier's pace and limits instead. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

After four days without a new scan while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags it with that scan's day, such as "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", the parcel's page also says "Parcels often go quiet on long flights, at customs or over a weekend.", with a "Get help from Nova Global" link to Nova Global's contact page (once Peek follows the delivering partner, such as Nova Poshta, the link names that partner and opens its help page), and after three weeks with no new scan it says "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note nor link: after 24 hours without a handover scan, Peek says "The sender hasn’t handed it to Nova Global yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking updates only and cannot submit customs documents or contact Nova Global on your behalf.

## Questions about Nova Global tracking

### What do `NPG` and `NGUS` mean at the end of a tracking number?

`NPG` marks a Nova Global (*Nova Poshta Global*) international waybill (such as `NP482917364058NPG` or `ABCDF4829173640NPG`, digits invented), while `TE...NGUS` (`TE4829173640582917NGUS`) marks a Nova Global waybill for a parcel from China.

### What does `Parcel require customs clearance` (`402`) mean?

Code `402` means the parcel needs customs clearance. Nova Global may ask you for scanned documents about the shipment, such as those confirming its value, when customs require them; once it is cleared, the parcel shows `401` (`Customs declaration finished`).

### Where do I pick up a Nova Global parcel in Ukraine?

When tracking shows `303` (`Delivered to the locker`) or `38` (`At the post office`), your parcel is ready for collection at your selected Nova Poshta parcel locker (*поштомат*) or branch.

### How do I contact Nova Global customer care?

Email info@nova.global, visit [nova.global/contact/](https://www.nova.global/contact/) or use the call, email and chat options on [nova.global/track/](https://nova.global/track/).

:::sources
- [Nova Global: Official Website](https://nova.global/) – 160+ countries, Kyiv and New Jersey offices, Global E-Commerce, Global Forwarding (16 virtual address countries), Global Sellers and Global Freight
- [Nova Global: Parcel Tracking](https://nova.global/track/) – public tracking portal, 506,690 pickup points and customer care channels
- [Nova Global: Contacts](https://www.nova.global/contact/) – info@nova.global, LLC NP GLOBAL (TIN 381304126502, 103 Stolychne Hwy, Kyiv) (help URL linked by Peek)
- [Nova Global: Public Contract & Privacy Policy](https://nova.global/public-contract/) – *LLC "Nova Poshta Global"* (ID 38130410), Kyiv postal address and customs/data notices
- [Universal Parcel Scraper: nova-global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/nova-global) – `NPG`/`NGUS` detection, nova.global and novaposhtaglobal.ua link rules, status codes (`1-0` to `553`), Kyiv time for scans in Ukraine and each place's zone abroad, local partner handoff extraction and help URL
:::
