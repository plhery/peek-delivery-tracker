---
title: GFS Express tracking: CGD numbers, statuses and support
description: Track a GFS Express parcel across Saudi Arabia, Kuwait and the GCC by CGD number or track.gfsxpress.com link: scan meanings, customs and support lines.
slug: gfs-express-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track a **GFS Express** (also written **GFS Xpress**) parcel by pasting its 14-character `CGD` tracking number — or a `track.gfsxpress.com` tracking link — in the box above. Operated by **GFS Express Ltd.**, GFS Express is a Middle East e-commerce logistics and last-mile delivery carrier serving Saudi Arabia, Kuwait, Qatar, Jordan, Oman, Bahrain and additional routes including Azerbaijan, Georgia and South Africa (distinct from unrelated UK freight company `gfsxp.com`). You can look up a shipment on [track.gfsxpress.com](https://track.gfsxpress.com/) or let [Peek](/) check GFS Express automatically.

## GFS Express tracking number: format and where to find it

GFS Express tracking numbers recognised automatically by Peek start with `CGD` followed by 11 digits (14 characters total) — commonly issued on cross-border [AliExpress](guide:aliexpress-orders) and [Cainiao](carrier:cainiao) orders bound for Saudi Arabia and Kuwait. GFS Express's own tracking gateway also accepts other 6-to-40-character alphanumeric waybill codes when you choose GFS Express manually. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `CGD48291736051` | `CGD` + 11 digits (14 characters): recognised automatically as **GFS Express** with high confidence. |
| `https://track.gfsxpress.com/#/track-order?trackingStr=CGD48291736051` | GFS Express tracking link (`track.gfsxpress.com`): Peek extracts the number and selects **GFS Express** straight away. |

Spaces and hyphens are ignored when you paste a number.

**Where to find it.** Check your order details in AliExpress or your online store's shipping confirmation, or the WhatsApp, SMS or email tracking notice sent by GFS Express. If you only see a store order number, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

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

- **No scans yet (`Data Registed` or not found):** On cross-border orders (such as AliExpress), GFS Express often receives electronic order data before the parcel lands at the destination airport. Allow a few days for the flight leg and airport handover before chasing the courier. See [tracking that isn't updating](guide:tracking-not-updating).
- **Stuck on `Under Customs Clearance`:** Wait for `Customs Clearance Completed` and `Parcel picked up from customs`, and watch WhatsApp or SMS for any address or ID verification request from GFS Express.
- **Missing, damaged or returned delivery:** Contact both the online store/marketplace and the local GFS Express customer-service hotline below. In Saudi Arabia, file any formal postal complaint within 30 days and note the 5–7 working day carrier response deadline before escalating to the TGA. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).
- **Do not confuse with UK company `gfsxp.com`:** An unrelated UK air-cargo company operating at `gfsxp.com` posts a notice confirming it does not deliver AliExpress or Saudi Arabia e-commerce parcels. Only use `gfsxpress.com` / `track.gfsxpress.com` and the phone numbers listed below.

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

- **`CGD` number (`CGD48291736051`):** Paste it into [Peek](/) and it selects **GFS Express** automatically (high confidence).
- **`track.gfsxpress.com` link:** Pasting `https://track.gfsxpress.com/#/track-order?trackingStr=...` also selects **GFS Express** immediately.
- **Other GFS Express numbers:** Paste any 6-to-40-character alphanumeric GFS waybill, click "Change" (or "Change carrier" on the parcel page) and pick **GFS Express** (searching `GFS Xpress` also finds it).

Peek queries GFS Express's tracking gateway directly (`gw.gfsxpress.com`), displaying the current stage ("Label created", "In transit", "At customs", "Out for delivery", "Delivered"), up to 100 scans newest first in your own time zone, and the destination country when returned. Use "Open the GFS Express website" on the parcel page to view the parcel on `track.gfsxpress.com`.

If GFS Express has not yet posted scans for the number, Peek shows "Waiting for GFS Express" and keeps checking; after two days with no record, it displays "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." While you have the parcel open or on delivery day with notifications enabled, Peek checks GFS Express directly up to every 10 minutes (every 2 minutes from 6 a.m. Riyadh time once it is out for delivery), or up to every 15 minutes if tracking services fill in. Otherwise it checks hourly (every 3 hours without an account when unread for an hour with notifications off, or every 6 hours after 7 quiet days in "Label created"). After four days without a scan in "Label created", "Received by carrier" or "In transit", Peek shows "No tracking update since Mon 12 Oct" and "Parcels often go quiet on long flights, at customs or over a weekend. Peek keeps asking GFS Express.", and after three weeks without news it shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller. Peek keeps asking GFS Express."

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

### Why does `gfsxp.com` say it doesn't track my AliExpress parcel?

Because `gfsxp.com` is an unrelated UK air-cargo company. Middle East e-commerce parcels with `CGD` tracking numbers belong to **GFS Express Ltd.** at `track.gfsxpress.com` and `www.gfsxpress.com`.

:::sources
- [GFS Express: Official Website](https://www.gfsxpress.com/) – GFS Express Ltd., 2–7 working days global delivery, WhatsApp/SMS/email tracking, COD, GCC road/air/sea freight and regional customer support phone lines and hours
- [GFS Express: Customer Rights (TGA Notice PDF)](https://s3.gfscdn.com/g_dmc/774a4e84-b0b5-4bdd-981d-9dae85f30763.pdf) – Saudi Transport General Authority recipient rights, national address delivery, 30-day complaint window and 5–7 working day carrier resolution before TGA escalation
- [GFS Express: Privacy Policy](https://www.gfsxpress.com/#/privacy) – GFS Express Ltd. support directory and legal footer
- [Universal Parcel Scraper: GFS Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gfs-express) – `^CGD\d{11}$` high-confidence detection (`aliexpress` origin), `track.gfsxpress.com` link rule, direct JSON gateway adapter, exact status wording table and UTC timestamp parsing
:::
