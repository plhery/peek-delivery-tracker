---
title: GFS Express tracking: CGD/CGG numbers, statuses and support
description: Track a GFS Express parcel in Saudi Arabia, the UAE, Kuwait and the GCC by CGD or CGG number or track.gfsxpress.com link: statuses, customs and support.
slug: gfs-express-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track a **GFS Express** (also written **GFS Xpress**) parcel by pasting its 14-character `CGD` or `CGG` tracking number — or a `track.gfsxpress.com` tracking link — in the box above. Operated by **GFS Express Ltd.**, GFS Express is a Middle East e-commerce logistics and last-mile delivery carrier serving Saudi Arabia, the UAE, Kuwait, Qatar, Jordan, Oman, Bahrain and additional routes including Azerbaijan, Georgia and South Africa. You can look up a shipment on [track.gfsxpress.com](https://track.gfsxpress.com/) or let [Peek](/) check GFS Express automatically.

## GFS Express tracking number: format and where to find it

GFS Express tracking numbers recognised automatically by Peek start with `CGD` or `CGG` followed by 11 digits (14 characters total) — used on cross-border e-commerce shipments bound for Saudi Arabia, the UAE and Kuwait. GFS Express's own tracking gateway also accepts other 6-to-40-character alphanumeric waybill codes when you choose GFS Express manually. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `CGD48291736051` | `CGD` + 11 digits (14 characters): recognised automatically as **GFS Express** with high confidence. |
| `CGG48291736051` | `CGG` + 11 digits (14 characters): recognised automatically as **GFS Express** with high confidence (such as UAE-bound shipments). |
| `https://track.gfsxpress.com/#/track-order?trackingStr=CGD48291736051` | GFS Express tracking link (`track.gfsxpress.com`): Peek extracts the number and selects **GFS Express** straight away. |

Spaces and hyphens are ignored when you paste a number.

**Where to find it.** Check your online store or marketplace shipping confirmation, or the WhatsApp, SMS or email tracking notice sent by GFS Express. If you only see a store order number, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What GFS Express tracking statuses mean

GFS Express's tracking API returns concise English scan lines with exact timestamps. Peek reads GFS Express's gateway directly and maps each wording as follows:

| GFS Express wording | What it means | Peek shows |
| --- | --- | --- |
| `Data Registed` | The order data has been transmitted to GFS Express before the parcel arrives (spelled `Data Registed` in GFS's feed). | "Label created" |
| `Parcel picked up from destination airport` | GFS Express collected the parcel at the destination airport ahead of customs clearance. | "In transit" |
| `Under Customs Clearance` | Destination import customs clearance is underway. | "At customs" |
| `Customs Clearance Completed` / `Customs Clearance Finished` | Destination customs clearance is complete. | "In transit" |
| `Customs Clearance Delivery` / `Parcel picked up from customs` | Customs has released the parcel and GFS Express has collected it for inbound sorting. | "In transit" |
| `Parcel received and inbound` / `Parcel sent` | Checked into GFS Express's local warehouse and dispatched toward the delivery area. | "In transit" |
| `Arrived at distribution center` / `Departed from distribution center` | Moving through GFS Express's local distribution hubs. | "In transit" |
| `Out for delivery` | With a GFS Express courier for final delivery. | "Out for delivery" |
| `Delivered` | Delivered to the recipient. | "Delivered" |

**Clocks and fields.** GFS Express supplies exact Unix timestamps for every scan, so Peek converts every scan to your own time zone and adds "Times are in your time zone:" at the bottom of the history. Peek also reads the destination country code when GFS Express supplies one; GFS Express's tracker does not return an estimated delivery date or parcel weight.

## GFS Express delivery services, customs and Saudi postal rights

According to GFS Express's official [website](https://www.gfsxpress.com/) and its published [Customer Rights notice](https://s3.gfscdn.com/g_dmc/774a4e84-b0b5-4bdd-981d-9dae85f30763.pdf):

- **Delivery speed and notifications:** GFS Express advertises global delivery in **2 to 7 working days**, tracking updates sent across **WhatsApp, SMS and email**, and **cash on delivery (COD)** collection for online merchants alongside fulfillment, air freight, sea freight, customs clearance and UAE-to-GCC road transport.
- **Destination customs clearance:** Cross-border parcels undergo import clearance in the destination country (`Under Customs Clearance` through `Parcel picked up from customs`). Make sure your national address, mobile phone number and any ID or customs details requested by the merchant are accurate so clearance is not delayed. See [parcels held at customs](guide:customs).
- **Customer rights in Saudi Arabia (Transport General Authority notice):** The bilingual Arabic/English Customer Rights document linked on `gfsxpress.com` states that recipients have the right to transparent tracking, delivery to the national address, address correction or amendment, and preservation of the parcel from loss or damage. Complaints must be filed within **30 days** of receiving the postal item; the carrier must process a complaint within **5–7 working days**, and if it is not resolved within that window, you may escalate the complaint to Saudi Arabia's **Transport General Authority (TGA)**.

## When a GFS Express parcel is stuck, missing or delayed

- **No scans yet (`Data Registed` or empty event list):** GFS Express often receives electronic order data before the parcel lands at the destination airport, and its gateway echoes a number with an empty track list when it has no scan history for it yet. Double-check the number against your dispatch email and allow time for the flight leg and airport handover. See [tracking that isn't updating](guide:tracking-not-updating).
- **Stuck on `Under Customs Clearance`:** Wait for `Customs Clearance Completed` and `Parcel picked up from customs`, and watch for GFS Express's WhatsApp, SMS or email updates.
- **Missing, damaged or returned delivery:** Contact both the online store/marketplace and the local GFS Express customer-service hotline below. In Saudi Arabia, file any formal postal complaint within 30 days and note the 5–7 working day carrier response deadline before escalating to the TGA. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## How to contact GFS Express

As read on [www.gfsxpress.com](https://www.gfsxpress.com/) on 29 November 2026 (regional customer-service lines, local time):

- **Saudi Arabia:** `+966 8001240177` (Monday–Sunday, 09:00–18:00)
- **Kuwait:** `+965 22207259` (Monday–Sunday, 09:00–18:00)
- **Qatar:** `+974 44463606` (Monday–Sunday, 09:00–18:00)
- **Jordan:** `+962 62229324` (Monday–Sunday, 09:00–18:00)
- **Oman:** `+968 22711502` (Monday–Sunday, 10:00–19:00)
- **Bahrain:** `+973 16616688` (Monday–Sunday, 08:00–21:00)
- **Azerbaijan:** `*8818` (Monday–Friday, 10:00–19:00; Saturday, 10:00–17:00)
- **Georgia:** `+995 322110666` (Monday–Sunday, 09:00–18:00)
- **South Africa:** `+27 872232303` (Monday–Sunday, 08:00–16:30)
- **Online tracker:** [track.gfsxpress.com](https://track.gfsxpress.com/)

## Tracking GFS Express parcels with Peek

- **`CGD` or `CGG` number (`CGD48291736051` / `CGG48291736051`):** Paste it into [Peek](/) and it selects **GFS Express** automatically (high confidence).
- **`track.gfsxpress.com` link:** Pasting `https://track.gfsxpress.com/#/track-order?trackingStr=...` also selects **GFS Express** immediately.
- **Other GFS Express numbers:** Paste any 6-to-40-character alphanumeric GFS waybill, click "Change" (or "Change carrier" on the parcel page) and pick **GFS Express** (searching `GFS Xpress` also finds it).

Peek queries GFS Express's tracking gateway directly (`gw.gfsxpress.com`), displaying the current stage ("Label created", "In transit", "At customs", "Out for delivery", "Delivered"), up to 100 scans newest first in your own time zone, and the destination country when returned. Use "Open the GFS Express website" on the parcel page to view the parcel on `track.gfsxpress.com`.

If GFS Express has not yet posted scans for the number, Peek shows "Waiting for GFS Express" and keeps checking; after two days with no record, it displays "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." While you have the parcel open or on delivery day with notifications enabled, Peek checks GFS Express directly up to every 10 minutes (every 2 minutes from 6 a.m. Riyadh time once it is out for delivery). Otherwise, and after two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), it checks hourly (every 6 hours after 7 quiet days in "Label created"). Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After four days without a scan in "Label created", "Received by carrier" or "In transit", Peek shows "No tracking update since Mon 12 Oct" and "Parcels often go quiet on long flights, at customs or over a weekend.", and after three weeks without news it shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to GFS Express yet."

Notifications support "Every scan", "Important steps" or "Delivery only". Peek monitors tracking updates only and cannot amend your address, schedule a delivery slot or file a TGA complaint for you.

## Questions about GFS Express tracking

### What does `Data Registed` mean on GFS Express tracking?

It is GFS Express's initial pre-advice scan (spelled `Data Registed` in GFS's system), meaning the seller transmitted the shipment details electronically before the parcel reached GFS Express's destination airport facility. Peek displays this stage as "Label created".

### How long does GFS Express delivery take?

GFS Express advertises 2 to 7 working days for global e-commerce delivery on its official website, though cross-border shipments can take longer when flights or destination customs clearance add extra days.

### How do I contact GFS Express in Saudi Arabia or Kuwait?

GFS Express lists `+966 8001240177` for Saudi Arabia and `+965 22207259` for Kuwait, both operating Monday to Sunday from 09:00 to 18:00 local time. Additional regional numbers for Qatar, Jordan, Oman, Bahrain, Azerbaijan, Georgia and South Africa are listed on `gfsxpress.com`.

### How do I escalate an unresolved GFS Express complaint in Saudi Arabia?

According to the Customer Rights document published on `gfsxpress.com`, submit your complaint to GFS Express within 30 days of receiving the shipment. GFS Express must process it within 5–7 working days; if it remains unresolved after that period, you can escalate it to Saudi Arabia's Transport General Authority (TGA).

### Why does GFS Express tracking show no scans yet?

When GFS Express's gateway does not hold scans for a number yet, it echoes the tracking number back with an empty event list (which Peek treats as waiting for the carrier). Double-check the 14-character `CGD` or `CGG` number against your merchant's confirmation or ask the seller if the parcel has been handed over.

:::sources
- [GFS Express: Official Website](https://www.gfsxpress.com/) – GFS Express Ltd., 2–7 working days global delivery, WhatsApp/SMS/email tracking, COD, GCC road/air/sea freight and regional customer support phone lines and hours
- [GFS Express: Customer Rights (TGA Notice PDF)](https://s3.gfscdn.com/g_dmc/774a4e84-b0b5-4bdd-981d-9dae85f30763.pdf) – Saudi Transport General Authority recipient rights, national address delivery, 30-day complaint window and 5–7 working day carrier resolution before TGA escalation
- [GFS Express: Privacy Policy](https://www.gfsxpress.com/#/privacy) – GFS Express Ltd. support directory and legal footer
- [Universal Parcel Scraper: GFS Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gfs-express) – `^CGD\d{11}$` and `^CGG\d{11}$` high-confidence detection, `track.gfsxpress.com` link rule, direct JSON gateway adapter, exact status wording table and UTC timestamp parsing
:::
