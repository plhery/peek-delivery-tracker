---
title: GFS Express tracking: CGD, CGG, CGX, GE codes & support
description: Track a GFS Express parcel in Saudi Arabia, Kuwait, the UAE and the GCC by CGD, CGG, CGX or GE number or track.gfsxpress.com link: statuses, customs and help.
slug: gfs-express-tracking
published: 2026-11-29
updated: 2026-12-25
---

Track a **GFS Express** (also written **GFS Xpress**) parcel by pasting its `CGD`, `CGG`, `CGX` or `GE` tracking number — or a track.gfsxpress.com tracking link — in the box above. Operated by **GFS Express Ltd.**, GFS Express is a Middle East e-commerce logistics and last-mile delivery carrier serving Saudi Arabia, the UAE, Kuwait, Qatar, Jordan, Oman, Bahrain and additional routes including Azerbaijan, Georgia and South Africa. You can look up a shipment on [track.gfsxpress.com](https://track.gfsxpress.com/) or let [Peek](/) check GFS Express automatically.

## GFS Express tracking number: format and where to find it

Peek recognises 14-character `CGD` and `CGG` codes (11 digits) and 11-character `CGX` codes (8 digits) as GFS Express by their shape alone. A 15-character `GE` code (13 digits), which GFS Express uses for marketplace orders in South Africa, only suggests GFS Express: Peek asks GFS Express before filing it there. GFS Express's own tracking gateway also accepts other 6-to-40-character alphanumeric waybill codes when you choose GFS Express manually. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `CGD48291736051` | `CGD` + 11 digits (14 characters): recognised automatically as **GFS Express** with high confidence. |
| `CGG48291736051` | `CGG` + 11 digits (14 characters): recognised automatically as **GFS Express** with high confidence (such as UAE-bound shipments). |
| `CGX48291736` | `CGX` + 8 digits (11 characters): recognised automatically as **GFS Express** with high confidence. |
| `GE4829173605148` | `GE` + 13 digits (15 characters): low-confidence candidate — Peek checks **GFS Express** automatically during lookup, or you can pick it under "Fits this number" via "Change". |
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
| `Delivery Failed - Wrong District` / `Delivery Failed-No answer from customer` | Courier could not complete delivery (wrong district or no answer at the address). | "Delivery attempted" |
| `Delivered` | Delivered to the recipient. | "Delivered" |

**Clocks and fields.** GFS Express supplies exact Unix timestamps for every scan, so Peek converts every scan to your own time zone and adds "Times are in your time zone:" at the bottom of the history. Peek omits GFS Express's `Estimated time of …` flight rows because GFS stamps them with the time they were written rather than the estimated flight time. Peek also reads the destination country code when GFS Express supplies one; GFS Express's tracker does not return an estimated delivery date or parcel weight.

## GFS Express delivery services, customs and Saudi postal rights

According to GFS Express's official [website](https://www.gfsxpress.com/) and its published [Customer Rights notice](https://s3.gfscdn.com/g_dmc/774a4e84-b0b5-4bdd-981d-9dae85f30763.pdf):

- **Delivery speed and notifications:** GFS Express advertises global delivery in **2 to 7 working days**, tracking updates sent across **WhatsApp, SMS and email**, and **cash on delivery (COD)** collection for online merchants alongside fulfillment, air freight, sea freight, customs clearance and UAE-to-GCC road transport.
- **Destination customs clearance:** Cross-border parcels undergo import clearance in the destination country (`Under Customs Clearance` through `Parcel picked up from customs`). Make sure your national address, mobile phone number and any ID or customs details requested by the merchant are accurate so clearance is not delayed. See [parcels held at customs](guide:customs).
- **Customer rights in Saudi Arabia (Transport General Authority notice):** The bilingual Arabic/English Customer Rights document linked on gfsxpress.com states that recipients have the right to transparent tracking, delivery to the national address, address correction or amendment, and preservation of the parcel from loss or damage. Complaints must be filed within **30 days** of receiving the postal item; the carrier must process a complaint within **5–7 working days**, and if it is not resolved within that window, you may escalate the complaint to Saudi Arabia's **Transport General Authority (TGA)**.

## When a GFS Express parcel is stuck, missing or delayed

- **No scans yet (`Data Registed` or empty event list):** GFS Express often receives electronic order data before the parcel lands at the destination airport, and its gateway echoes a number with an empty track list when it has no scan history for it yet. Double-check the number against your dispatch email and allow time for the flight leg and airport handover. See [tracking that isn't updating](guide:tracking-not-updating).
- **Stuck on `Under Customs Clearance`:** Wait for `Customs Clearance Completed` and `Parcel picked up from customs`, and watch for GFS Express's WhatsApp, SMS or email updates.
- **Missing, damaged or returned delivery:** Contact both the online store/marketplace and the local GFS Express customer-service hotline below. In Saudi Arabia, file any formal postal complaint within 30 days and note the 5–7 working day carrier response deadline before escalating to the TGA. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## How to contact GFS Express

As read on [www.gfsxpress.com](https://www.gfsxpress.com/) on 13 December 2026 (regional customer-service lines, local time):

- **Saudi Arabia:** +966 8001240177 (Monday–Sunday, 09:00–18:00), complaints@gfsxpress.com
- **Kuwait:** +965 22207259 (Monday–Sunday, 09:00–18:00), complaints@gfsxpress.com
- **Qatar:** +974 44463606 (Monday–Sunday, 09:00–18:00), complaints@gfsxpress.com
- **Jordan:** +962 62229324 (Monday–Sunday, 09:00–18:00), complaints@gfsxpress.com
- **Oman:** +968 22711502 (Monday–Sunday, 10:00–19:00), complaints@gfsxpress.com
- **Bahrain:** +973 16616688 (Monday–Sunday, 08:00–21:00), complaints@gfsxpress.com
- **Azerbaijan:** \*8818 (Monday–Friday, 10:00–19:00; Saturday, 10:00–17:00)
- **Georgia:** +995 322110666 (Monday–Sunday, 09:00–18:00), GFS-Georgia@gfs-express.com
- **South Africa:** +27 872232303 (Monday–Sunday, 08:00–16:30), cs@gfs-rsa.com
- **Online tracker:** [track.gfsxpress.com](https://track.gfsxpress.com/)

## Tracking GFS Express parcels with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick GFS Express.

:::sources
- [GFS Express: Official Website](https://www.gfsxpress.com/) – GFS Express Ltd., 2–7 working days global delivery, WhatsApp/SMS/email tracking, COD, GCC road/air/sea freight and regional customer support phone lines, hours and emails
- [GFS Express: Customer Rights (TGA Notice PDF)](https://s3.gfscdn.com/g_dmc/774a4e84-b0b5-4bdd-981d-9dae85f30763.pdf) – Saudi Transport General Authority recipient rights, national address delivery, 30-day complaint window and 5–7 working day carrier resolution before TGA escalation
- [GFS Express: Privacy Policy](https://www.gfsxpress.com/#/privacy) – GFS Express Ltd. support directory and legal footer
- [Universal Parcel Scraper: GFS Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gfs-express) – `^CGD\d{11}$`, `^CGG\d{11}$` and `^CGX\d{8}$` high-confidence detection, `^GE\d{13}$` low-confidence detection, `track.gfsxpress.com` link rule, direct JSON gateway lookup, exact status wording table, flight-estimate filtering and UTC timestamp parsing
:::
