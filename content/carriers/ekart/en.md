---
title: Ekart tracking: tracking IDs, statuses and RTO explained
description: Track an Ekart Logistics parcel in India: 14-character tracking ID format, what InscannedAtDH, undelivered_attempted and RTO mean, and who to contact.
slug: ekart-tracking
published: 2026-11-02
updated: 2026-12-26
---

Track an Ekart (eKart Logistics) parcel in India by pasting its 14-character tracking ID (three letters, `C`, `P` or `R`, and ten digits — such as `FMPP…`) in the box above or on ekartlogistics.in. Get the tracking ID (not the store's order number) from the seller's shipping message. If tracking shows `InscannedAtDH`, your parcel is at the delivery hub before going out; `ShipmentRtoConfirmed` or `Marked RTO` means it is returning to the seller — contact the shop or marketplace first, as Ekart lists no recipient phone number.

## Ekart tracking ID: what it looks like

Peek's code knows Ekart's tracking IDs as three letters, then `C`, `P` or `R`, then ten digits: 14 characters in all. With invented digits:

| Tracking ID (invented) | What it is |
| --- | --- |
| `FMPP4829105736` | One of the letter groups Peek ties to Ekart (listed below), then `C`, `P` or `R` and ten digits. Peek names Ekart from the shape alone. |
| `ABCP4829105736` | Other letters in front, same layout. It may be Ekart's, but Peek can't tell from the shape alone, so it asks Ekart. |

The letter groups Peek ties to Ekart are `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` and `TEL`. Spaces and lower case don't matter when you paste the ID into Peek. Two exceptions: an ID that starts with `PB` in this layout is read as [Parcelforce](carrier:parcelforce)'s, the UK courier, and one that starts with `HRBC` isn't offered as Ekart's, as it fits an AliExpress shape. If yours came from an Indian shop, press "Change" and pick Ekart.

Use the tracking ID, not the shop's order number. Can't find it? Look for an Ekart tracking link in the shop's message, or see [how to find your tracking number](guide:find-tracking-number).

## Ekart tracking statuses explained

Ekart's tracker lists each scan with a date, a time and a city. Some lines are plain English, such as `Shipment Created`. Others are a code followed by a dash and the hub's name, such as `InscannedAtDH` and then the hub. The lines Peek's code knows from Ekart's tracker, roughly in the order a parcel gets them:

| Ekart says | What it means for you | Peek shows |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | The seller has booked Ekart. Ekart doesn't have the parcel yet. | "Label created" |
| `OutForPickupEvent` | An Ekart pickup run is on its way to the seller. The parcel is still with the seller. | "Label created" |
| `NotPickedEvent` | The pickup failed: the parcel is still with the seller. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart has collected the parcel from the seller. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` and the next hub | Moving through Ekart's network, between hubs. | "In transit" |
| `Expected` | The hub it's travelling to has been told it's coming. | "In transit" |
| `Received`, `Received at` and the hub | Arrived at an Ekart hub. | "In transit" |
| `InscannedAtFacility` | Scanned in at an Ekart facility. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | At the delivery hub (DH) that serves your area: delivery comes next. | "In transit" |
| `Out For Delivery` | On the delivery run today. | "Out for delivery" |
| `Delivered` | Delivered to you. After an RTO line, delivered back to the seller (below). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | A delivery was tried and didn't succeed. `undelivered_update` can come at the same moment, beside the hub. | "Delivery attempted" |
| `undelivered_unattempted` | The delivery run ended without an attempt. | "Delivery attempted" |
| `Unsuccessful` and a reason, such as `Unsuccessful Unable to attempt delivery due to operational issues` or `Unsuccessful Undelivered. (Rescheduled to: …)` | The day's delivery run ended without delivering, in words. A date after `Rescheduled to:` is the day of the next try. An `Unsuccessful` line about a pickup isn't read this way. | "Delivery attempted" |
| `PickupCancel` | The pickup was cancelled before the parcel entered Ekart's network. | "Needs attention" |
| `ShipmentRtoConfirmed` | The return to the seller (RTO) is confirmed: the parcel is going back. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | In words, after delivery runs that didn't deliver: the parcel is marked to go back to the seller, with the reason after the colon. Later lines are on the way back. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | On its way back to the seller. | "Return in progress" |

**RTO.** Peek reads `ShipmentRtoConfirmed`, a `Marked RTO` line, or any line whose code starts with `Rto` or `Return`, as the start of the return to the seller: that line and every later one are on the way back. `InscannedAtDH` then means the seller's hub, not yours, and a later `Delivered` means the parcel reached the seller: Peek shows it as "Returned to sender", not "Delivered". More in [what tracking statuses mean](guide:tracking-statuses).

## How Ekart delivers in India

Peek's code knows Ekart in India only. Ekart's FAQ says it operates across 5,000 pincodes in the first mile for pickups and 15,000 pincodes in the last mile for deliveries. The lines above trace the route: a pickup from the seller, Ekart's hubs, the delivery hub near you, then the delivery run. Peek hands Ekart parcels to no other carrier.

Ekart's FAQ for sellers says delivery times depend on the pickup pincode, and that Ekart makes five reattempts at a pickup from the seller and three at a delivery to you. A seller can reschedule a shipment on customer request if it has not been marked RTO. To change the day, ask the shop that booked Ekart. See [missed a delivery](guide:missed-delivery).

## Ekart tracking not updating, RTO or not delivered

**Stuck on `Shipment Created` or `Pickup Requested`.** The seller has booked Ekart but hasn't handed the parcel over yet. `NotPickedEvent` means a pickup failed. Ask the seller when it will ship.

**No new scan for days.** After four days without a new scan while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags it with the day of that scan: "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", it also shows "Parcels often go quiet on long flights, at customs or over a weekend." — or, after three weeks, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." — alongside a "Get help from Ekart" link to Ekart's FAQ page. A shipment still on "Label created" gets neither note nor link: after 24 hours without a handover scan, Peek says "The sender hasn’t handed it to Ekart yet." Ask the shop what's holding it up. See [why tracking stops updating](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` or `Unsuccessful`.** Delivery didn't happen; `Rescheduled to:` gives the day Ekart plans to try again. The tracker's next lines show whether the parcel goes out again or heads back. Make sure the shop has your right address and phone number.

**`ShipmentRtoConfirmed` or `Marked RTO: ORDER_REJECT`.** The parcel is going back to the seller. Once Ekart's tracker shows it `Delivered` there, Peek shows "Returned to sender". Ask the shop for a refund or to send it again: see [returned to sender](guide:returned-to-sender).

**`PickupCancel`.** The pickup from the seller was cancelled, so the parcel never entered Ekart's network. Ask the seller whether your order is still coming.

**Delivered, but nothing came.** Check with your household, neighbours and your building's security or reception, then tell the shop. See [delivered but not received](guide:delivered-not-received).

**Lost or damaged.** Ask the seller or the marketplace you bought from: it booked Ekart. See [lost parcels](guide:lost-parcel) and [damaged parcels](guide:damaged-parcel).

## Ekart customer care and contact

As read on ekartlogistics.in on 14 December 2026, Ekart's website lists no phone number or email for recipients; its FAQ sends sellers to a ticket on its portal, answered within 24 hours, and its footer prints the address Tower 5(A,B,C), Embassy Tech Village, Bengaluru, Karnataka - 560103. For a parcel that has stopped moving, Peek links ekartlogistics.in/faq as "Get help from Ekart". For an order, ask the shop or marketplace you bought from first: it booked Ekart, and a refund or a new parcel comes from it.

Before you pay anything a parcel text asks for, read [delivery scam texts](guide:delivery-scam-texts).

## Track an Ekart parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Ekart.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – 5,000 pickup and 15,000 delivery pincodes, five first-mile and three last-mile reattempts, rescheduling before RTO, seller portal tickets answered within 24 hours, Bengaluru address
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – names, tracking ID shapes and how Peek detects them, tracking links, Ekart's tracker, scan wordings and codes with their stages, RTO, expected delivery date
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprocket's tracking links
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Parcelforce's PB and AliExpress's HRBC shapes, carriers recognition asks, hand-offs
:::
