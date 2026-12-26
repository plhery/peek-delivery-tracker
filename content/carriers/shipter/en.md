---
title: Shipter tracking — H3 Korean export numbers & statuses
description: Track Shipter (H3 Networks) international air parcels from South Korea. Check H3...KR tracking numbers, destination handoffs, statuses, and tracking links.
slug: shipter-tracking
published: 2026-11-23
updated: 2026-12-25
---

Shipter, run by **H3 NETWORKS Co., Ltd.** in South Korea, ships B2B and B2C parcels from Korea to more than **100 countries** through 40+ logistics channels, on an air network that links more than 25 airports every week ([shipter.kr](https://www.shipter.kr/)). Its B2B service covers transport, customs and warehousing; its B2C service covers overseas delivery, customs and the last mile. Amazon Korea chose it as an official logistics partner in its SPN (Service Provider Network), it is registered as a carrier with eBay, Kogan and Allegro, its tracking is linked to AfterShip and 17TRACK, and it works as an influencer seeding partner.

You can check a parcel on [shipter.kr/tracking](https://www.shipter.kr/tracking) or paste your `H3...KR` tracking number into the box above.

## Shipter tracking number format

Shipter's tracking numbers start with `H3` and end with `KR`, with two letters and five or six digits between:

| Format (invented) | What it is |
| --- | --- |
| `H3AU482917KR` | 12 characters: `H3`, two letters, six digits and `KR`. Peek asks Shipter alone. |
| `H3FR48291KR` | 11 characters: `H3`, two letters, five digits and `KR`. Peek asks Shipter alone. |

A tracking link from `shipter.kr/tracking/<number>` or `shiptertracking.com/trackingResult/<number>` files the parcel under Shipter straight away. For parcels Korea Post carries out of South Korea, see [Korea Post](carrier:korea-post); for other shapes, the [tracking number formats guide](guide:tracking-number-formats).

## What Shipter tracking statuses mean

Shipter's tracking timeline combines its own South Korean export and international air-freight milestones with relayed scans from the local last-mile courier in your destination country, in English.

| Shipter / partner scan wording | What it means |
| --- | --- |
| `The shipment information has been received by shipter, but the package has not been picked up yet.` | Pre-advice received from the Korean seller; Shipter has not scanned the physical box yet. |
| `The parcel has been scanned by shipter and ready to be shipped.` | Shipter received and scanned the parcel at its Korean facility. |
| `The parcel has been shipped.` / `The flight has been departed.` / `Depart origin airport` | Dispatched from South Korea on an international cargo flight. |
| `Arrived at destination airport` / `Collected from airport terminal` | Landed in the destination country and collected from the airport cargo terminal. |
| `Import customs cleared` | Destination customs released the parcel to move on to local delivery. |
| `Arrived at destination` / `In transit` | Handed into the destination sorting flow ahead of local courier scans. |
| `Parcel received in processing centre (...)` / `Parcel depart from ... depot` / `The item is ready for shipment...` | Processed and dispatched inside the local destination courier network. |
| `Your parcel has been received at ... depot..` / `Your parcel is currently in transit to ...` | Relayed from the last-mile partner in the destination country, with its depot and town. |
| `Out for delivery` / `Your parcel is with your local courier and ready for delivery..` | Out with the local delivery driver today. |
| `Your parcel was delivered` / `Delivered.` | Delivered to the recipient's address. |

Two notices relayed from the last-mile partner, `Your parcel will be entrusted to last mile .it is being prepared by your sender` and `Shipping information received`, come after Shipter's acceptance scan. They don't mean the parcel went backwards.

## International air transit, customs, and local handoffs

Shipter flies parcels out of South Korea and hands them to a local courier in the destination country:

- **Flight and airport:** After `Depart origin airport`, Shipter shows `Arrived at destination airport` when the flight lands, `Collected from airport terminal` once the parcel leaves the cargo terminal, and `Import customs cleared` once the destination's import clearance is done. See the [customs guide](guide:customs) and [when tracking stops updating](guide:tracking-not-updating).
- **Local last-mile delivery:** A courier in the destination country delivers the parcel, and Shipter relays its depot, `Out for delivery` and delivery scans into its own timeline.
- **No estimated delivery date:** Shipter's public tracking API does not publish an estimated delivery date; track delivery progress by watching for `Import customs cleared`, local depot receipt, and `Out for delivery`.

## Tracking Shipter with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Shipter.

## Contacting Shipter

Shipter works for the companies that ship with it:

- **Official website & service inquiry:** [shipter.kr](https://www.shipter.kr/) (H3 NETWORKS Co., Ltd.; *이용문의* for service inquiries)
- **Official online tracker:** [shipter.kr/tracking](https://www.shipter.kr/tracking)
- **Contact the seller first:** each client company has a dedicated CS manager at Shipter, which handles issues, returns and claims with its clients. If your parcel is delayed, damaged or missing, contact the store that sent it with your `H3...KR` number.

:::sources
- [Shipter (H3 NETWORKS Co., Ltd.)](https://www.shipter.kr/)
- [Shipter Tracking](https://www.shipter.kr/tracking)
- [universal-parcel-scraper Shipter adapter](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shipter)
:::
