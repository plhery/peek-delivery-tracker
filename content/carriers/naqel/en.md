---
title: Naqel Express tracking: waybills, statuses and contact
description: Track a Naqel Express parcel in Saudi Arabia and the Gulf: 8- and 9-digit waybills, status meanings, Parcelat lockers (48 h), complaints and phone numbers.
slug: naqel-express-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a Naqel Express parcel across Saudi Arabia and the Gulf by pasting its 8- or 9-digit waybill number (or a `naqelexpress.com` tracking link) into the box above. Founded as Hala Express in 1993, formed as a joint venture with Saudi Post in 2005 and fully acquired by Saudi Post (SPL) in 2022, Naqel Express handles 20 million shipments annually across 16 countries with 4,900 delivery points in Saudi Arabia and 24/7 in-house customs clearance. You can check a shipment on [naqelexpress.com/en/sa/tracking/](https://www.naqelexpress.com/en/sa/tracking/) or follow it in Peek with automatic updates.

## Naqel Express tracking number: what it looks like

Naqel Express tracks shipments by an 8- or 9-digit waybill number, or a 13- or 14-digit piece label (the waybill followed by a 5-digit piece counter). With invented digits:

| Input | What it is |
| --- | --- |
| `482917360` | 9-digit waybill number (Naqel also uses 8-digit waybills such as `48291736`). Because bare 8- and 9-digit numbers also fit other carriers, Peek does not lock them to Naqel automatically — tap "Change" and choose Naqel Express, or paste a full tracking link. |
| `48291736000001` | 14-digit piece label (9-digit waybill plus 5-digit piece counter; 13 digits for an 8-digit waybill). When queried under Naqel Express, Peek links it back to the underlying waybill automatically. |
| `https://www.naqelexpress.com/en/Track/TrackShipment/482917360` | Full Naqel Express tracking link: Peek selects Naqel Express immediately and extracts the waybill number. |

Spaces and dashes don't matter when you paste the number into Peek.

**Where to find it.** Naqel sends your tracking number by SMS once it receives the shipment, and the merchant also includes it in your dispatch email or order page. If Naqel's tracker displays `Sorry Tracking information is not available`, Naqel has no record for that waybill yet — Naqel's FAQ notes this can mean it has not received the parcel from the shipper yet or the number is incorrect, so verify the digits with the shipper or check again later. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Naqel Express tracking statuses explained

Naqel Express publishes English scan descriptions (and Arabic on its Arabic portal). Peek reads Naqel's English tracking page and maps each wording to a standard stage:

| Naqel Express shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Waybill created. Shipment has not been received from the retailer` | Electronic waybill created; Naqel does not have the physical parcel yet. | "Label created" |
| `Picked up by Naqel` / `Shipment Picked Up by Naqel` / `Picked Up` | Collected from the retailer or shipper by Naqel. | "Received by carrier" |
| `Arrived at Naqel Facility` / `Departed to …` / `Load to Trip : …` | Moving between Naqel hubs and line-haul trips. | "In transit" |
| `Arrived at Naqel Clearance Facility` | Reached Naqel's customs clearance facility for import processing. | "At customs" |
| `Customs Clearance Completed` | Released by customs to continue domestic transport. | "In transit" |
| `Arrived at : Delivery Facility` / `Prepared for delivery` | Reached the local delivery station and sorted for a courier's round. | "In transit" |
| `Out For Delivery with Courier` | Loaded onto the local delivery courier's vehicle today. | "Out for delivery" |
| `Loaded to Parcel Locker` | Placed inside your chosen **Parcelat** locker and ready for collection with your SMS OTP. | "Ready for pickup" |
| `Delivery attempted – Consignee not answered` | Courier could not reach you; Naqel returns the parcel to its depot to reschedule. | "Delivery attempted" |
| `Shipment Returned to Warehouse` | Returned to the local delivery warehouse after a missed attempt — still awaiting redelivery, not a return to sender. | "In transit" |
| `On Hold : …` | Shipment placed on hold (for example a technical hold). | "Needs attention" |
| `Delivered` / `Shipment Delivered` | Delivered to your doorstep or collected from a Parcelat locker. | "Delivered" |

**Non-movement system records.** `Parcel Locker Request Created` (choosing locker delivery) and `Re-Weight` (a weight check shortly after waybill creation) appear in the scan history without changing the parcel's stage.

**Times.** Naqel displays local wall-clock times without a time zone across the Gulf and origin hubs.

## Delivery, Parcelat lockers, COD and customs

According to Naqel Express's [About Us](https://www.naqelexpress.com/en/sa/About/AboutUs), [E-commerce Services](https://www.naqelexpress.com/en/sa/services/Ecommerce) and [FAQ](https://www.naqelexpress.com/en/FAQ/) pages:

- **Transit times & coverage:** Domestic e-commerce deliveries in Saudi Arabia and the UAE take **1–3 days** (with 2-hour delivery available in Riyadh, Jeddah and Dammam), while cross-border Middle East e-commerce deliveries take **3–7 days**. Naqel operates owned airport facilities in Riyadh, Jeddah and Dammam, 4,900 delivery points in Saudi Arabia and services across 16 countries including Saudi Arabia, UAE, Bahrain, Kuwait, Oman, Qatar, Jordan, Egypt, Lebanon, UK, US, Germany, India, Russia and China (Hong Kong).
- **Sharing your GPS location & rescheduling:** Once Naqel receives your order, it sends an SMS with your expected delivery date and a link to confirm your GPS delivery location. If you miss delivery, the parcel goes back to the Naqel facility and can be rescheduled via Naqel's customer support channels.
- **Parcelat self-service lockers:** Naqel's SMS includes a link to pick a nearby **Parcelat** locker. Once loaded, you receive an OTP by SMS (if you didn't receive the OTP, call `920020505` or email `care@naqel.com.sa`). Lockers hold parcels for **up to 48 hours** before returning them to Naqel Express, and do **not** accept payment at the machine.
- **Payment options:** Cash, payment gateway (Mada card only) or courier POS (Mada card only).
- **Customs clearance:** Naqel is an Authorized Economic Operator (AEO) for Saudi Customs and runs 24/7 in-house customs clearance at air, sea and land ports in Saudi Arabia as well as Dubai Airport and Jebel Ali free zones. See [parcels held at customs](guide:customs).

## Naqel Express parcel delayed, damaged or missing

- **No tracking data (`Sorry Tracking information is not available`).** Naqel has no record for that waybill yet. According to Naqel's FAQ, this can mean Naqel has not yet received the package from the shipper or the tracking number is incorrect — verify the number with the shipper or check again later, and contact Naqel customer support if it persists.
- **Delayed shipment.** Contact Naqel customer support to investigate and confirm an updated delivery date. See [why tracking stops updating](guide:tracking-not-updating).
- **Damaged or lost contents, or returns.** Naqel's FAQ directs recipients to contact the **retailer or shipper** first for damaged or lost items and to initiate returns (once the shipper submits a return, Naqel sends an SMS to confirm courier pickup location or select a drop-off branch). See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).
- **Complaints:** You can lodge a complaint via Naqel's complaints page, chatbot, social media or call centre; Naqel's FAQ states complaints are resolved within a **maximum of 7 days**, with an SMS notice once closed.

## Naqel Express contact number and customer service

As read on 28 November 2026, Naqel Express's [Reach Us](https://www.naqelexpress.com/en/sa/Complaints/reach-us/), [Contact Us](https://www.naqelexpress.com/en/sa/contactus/) and [FAQ](https://www.naqelexpress.com/en/FAQ/) pages list:

- **Saudi Arabia:** Toll-free `8002464444`; unified / international `(+966) 920020505`.
- **Other country lines:** UAE `(+971) 43131800`; Bahrain `800 20800`; Jordan `(+962) 62229119` / `80064444`; Egypt `(+20) 0225878197`; Iraq `(+964) 662103127`.
- **WhatsApp Business & email:** WhatsApp `+966118296500`; email `care@naqel.com.sa`.
- **Social media:** X (`@NAQELCARE`, `@NAQELHelp`, `@NAQELExpr`), Instagram DM (`@NAQELexpr`), Facebook Messenger (`@NAQELExpr`).
- **Support hours:** Call centre 08:00–18:00 (Saturday–Thursday); social media 08:00–21:00 (daily).
- **Head Office:** Exit 17 Suly Area, P.O. Box 99931, Riyadh 11625, Kingdom of Saudi Arabia (Short Address `REQA7924`).
- **Web portals:** [naqelexpress.com/en/sa/Complaints/reach-us/](https://www.naqelexpress.com/en/sa/Complaints/reach-us/) and [naqelexpress.com/en/sa/tracking/](https://www.naqelexpress.com/en/sa/tracking/).

## Track a Naqel Express parcel with Peek

- **A Naqel tracking link:** Paste a `naqelexpress.com/en/Track/TrackShipment/<number>` (or `/ar/` / `/Track/TrackShipment/`) link into [Peek](/). Peek selects Naqel Express straight away and extracts the waybill number.
- **An 8-, 9-, 13- or 14-digit number alone:** Paste your number (for example `482917360`, invented). Because bare 8-, 9- and 14-digit numbers match other carriers, Peek shows "Checking tracking services…" rather than assigning Naqel automatically — tap "Change" (or "Change carrier" on the parcel screen) and choose Naqel Express.

Peek reads Naqel Express's English tracking page directly and shows the stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Ready for pickup", "Delivery attempted", "Delivered", "Needs attention"), up to 100 scan events with places (omitting `SYSTEM` placeholders), the expected delivery day (`EXPECTED DELIVERY:`) while the parcel is open, and the canonical waybill when you tracked by piece label. Peek strips phone numbers from scan text and leaves out destination city, pickup date, payment method and piece count. Tap "Open the Naqel Express website" to open your shipment on `naqelexpress.com`, or "Get help from Naqel Express" to open Naqel's customer support page.

While Naqel has no record for your waybill yet, Peek shows "Waiting for Naqel Express" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (while Naqel's own tracker answers, every 2 minutes when out for delivery today from 06:00 on the carrier's clock), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When only tracking services answer, it checks hourly, every 3 hours once a day passes without a new scan, and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Naqel Express yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot send your GPS location, resend Parcelat OTPs or file complaints for you.

## Questions about Naqel Express tracking

### What is Naqel Express?

Naqel Express is a Saudi Arabian express courier and logistics company fully owned by Saudi Post (SPL) since 2022. It handles 20 million shipments a year across 16 countries with 4,900 delivery points in Saudi Arabia and 24/7 in-house customs clearance.

### How long does a Naqel Express Parcelat locker hold my parcel?

According to Naqel Express's FAQ, parcels remain in a Parcelat locker for **up to 48 hours**. After 48 hours, the parcel is returned to Naqel Express. If you did not receive your SMS OTP, call `920020505` or email `care@naqel.com.sa`.

### Does `Shipment Returned to Warehouse` mean my parcel is going back to the seller?

No. On Naqel's tracker, `Shipment Returned to Warehouse` means the courier brought the parcel back to the local delivery warehouse after a missed delivery attempt so delivery can be rescheduled — Peek keeps the parcel on "In transit".

### How long does Naqel Express delivery take?

Naqel lists **1–3 days** for domestic e-commerce delivery in Saudi Arabia and the UAE (plus 2-hour delivery within Riyadh, Jeddah and Dammam) and **3–7 days** for cross-border e-commerce shipments into the Middle East.

### How do I contact Naqel Express customer service?

In Saudi Arabia call `8002464444` (toll-free) or `(+966) 920020505` (unified/international), message WhatsApp `+966118296500`, or email `care@naqel.com.sa` (call centre open Sat–Thu 08:00–18:00; social media daily 08:00–21:00). For damaged or lost online orders, contact the retailer first.

:::sources
- [Naqel Express: Home](https://www.naqelexpress.com/en/sa/) – 20M annual shipments, 16 countries, 5,000+ staff, 4,000+ vehicles, SPL acquisition, Saudi Customs AEO, support hours
- [Naqel Express: About Us](https://www.naqelexpress.com/en/sa/About/AboutUs) – founded as Hala Express (1993), JV with Saudi Post (2005), full SPL acquisition (2022), 4,900 KSA delivery points, Riyadh/Jeddah/Dammam airport facilities
- [Naqel Express: E-commerce Services](https://www.naqelexpress.com/en/sa/services/Ecommerce) – 1–3 day KSA/UAE domestic delivery, 2-hour Riyadh/Jeddah/Dammam delivery, 3–7 day cross-border Middle East delivery, 24/7 customs clearance
- [Naqel Express: FAQ](https://www.naqelexpress.com/en/FAQ/) – GPS location SMS, Parcelat lockers (48 h retention, OTP resend, no machine payment), COD/Mada payment, 7-day complaint resolution, returns and damaged/lost policy, WhatsApp `+966118296500`
- [Naqel Express: Reach Us & Contact Us](https://www.naqelexpress.com/en/sa/Complaints/reach-us/) – country phone numbers, `care@naqel.com.sa`, Riyadh head office address (`REQA7924`)
- [Naqel Express: Tracking](https://www.naqelexpress.com/en/sa/tracking/) – `Sorry Tracking information is not available`, summary fields
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 8/9-digit waybill and 13/14-digit piece-label validation, `/Track/TrackShipment/` link rule, English scan wordings, non-movement notices (`Parcel Locker Request Created`, `Re-Weight`), `EXPECTED DELIVERY:`, phone redaction and local clocks
:::
