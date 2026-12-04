---
title: MailAmericas tracking: ML/MMXQP numbers, customs & help
description: Track a MailAmericas cross-border parcel to Latin America, Africa or the Middle East: ML, MMXQP, DOMC and MH formats, status codes, customs taxes and support.
slug: mailamericas-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track a **MailAmericas** cross-border parcel by pasting its tracking number or a `mailamericas.com/tracking` link in the box above. MailAmericas ships international e-commerce orders from origins in China, Europe and the United States to more than 80 destinations across Latin America, Africa and the Middle East, combining line-haul flights, integrated customs clearance and local last-mile delivery. You can look up a parcel on [mailamericas.com/en/tracking](https://mailamericas.com/en/tracking), or track it in Peek to keep every scan, customs update and delivery estimate on one card.

## MailAmericas tracking number: what it looks like

MailAmericas issues several tracking number layouts depending on the origin, destination country and service line. With invented examples:

:::anatomy ML AR 482917360 EX
- ML | MailAmericas cross-border prefix
- AR | Two-letter destination or route code
- 482917360 | Nine-digit parcel serial
- EX | Suffix (`EX` or `R`)
:::

| Number or link | What it is | How Peek recognises it |
| --- | --- | --- |
| `MLAR482917360EX`, `MLBR482917360R` | 14–15 characters: `ML`, two letters, nine digits and `EX` or `R`. | Detected automatically as MailAmericas. |
| `MMXQP482917360E` | 15 characters: `MMXQP`, nine digits and `E`, `N` or `R`. | Detected automatically as MailAmericas. |
| `DOMC482917360R` | 14 characters: `DOMC`, nine digits and `R`. | Detected automatically as MailAmericas. |
| `MLCO4829173R` | 12 characters: `ML`, two letters, seven digits and `R`. | Peek checks MailAmericas first automatically. |
| `UN482917367MH` | 13-character UPU S10 postal format ending `MH` (with a valid check digit). | Peek checks MailAmericas first ahead of [Chronopost](carrier:chronopost). |
| `https://mailamericas.com/tracking?number_id=MLAR482917360EX` | MailAmericas tracking link (`number_id=` or `tracking=`, with or without `/en/`, `/es/` or `/pt/`). | Detected automatically as MailAmericas; Peek extracts the tracking number. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek. Dropping a digit — such as `MLAR48291736EX` (8 digits instead of 9) — stops automatic matching. MailAmericas's own tracker accepts alphanumeric numbers of 8 to 40 characters containing at least one digit, so if your seller sent another layout, select **MailAmericas** via "Change" or paste the full `mailamericas.com` tracking link.

**Where to find it.** The store or marketplace sends the MailAmericas number or tracking link in your shipping confirmation email or order details page once the label is created. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What MailAmericas tracking statuses mean

MailAmericas tags each scan with a leg-and-number code (such as `WH-1`, `AD-2` or `LM-2`), a stage heading and a description line. Peek maps those codes to its standard stages and keeps MailAmericas's English wording (stripping any embedded phone numbers):

| MailAmericas code | What happens to your parcel | Peek shows |
| --- | --- | --- |
| `OC-1` | Label generated; the seller hasn't handed the parcel over yet. | "Label created" |
| `WH-1` | Received at the origin warehouse. | "Received by carrier" |
| `WH-2`, `WH-3`, `HB-1`–`HB-4`, `TD-1`, `TD-3`, `TD-4` | Processed or dispatched from the origin warehouse or transit hub, moving to the airport or in flight. | "In transit" |
| `TD-2`, `AR-2`, `AD-1`, `AD-2` | Export clearance at origin, presented to destination customs, received by customs or held for customs review. | "At customs" |
| `AR-1`, `AD-3`, `AD-7`, `WI-2`–`WI-4`, `RC-0`–`RC-4`, `LM-0`, `LM-1`, `LM-12` | Airline handover, customs release, transfer to an intermediate warehouse or last-mile provider and sorting at the delivery office. | "In transit" |
| `LM-2` | Out with the courier or postman for final delivery. | "Out for delivery" |
| `LM-4` | Held at the local delivery office waiting for collection. | "Ready for pickup" |
| `LM-3`, `LM-7`, `LM-9` | Delivery attempted without success — recipient absent or address problem. | "Delivery attempted" |
| `PF-1` | Delivered to the recipient or delivery point. | "Delivered" |
| `LM-5`, `PF-2`, `RT-1`, `RT-3` | Returned after failed deliveries, received back at the return warehouse or marked there for disposal instead of a return (`RT-3`, which MailAmericas still sums up as returned). | "Returned to sender" |
| `Claim`, `Cancelled`, origin retention or customs intervention | Opened as a lost/damaged claim, cancelled, retained at origin or flagged for customs intervention. | "Needs attention" |

Notice codes that record background checks — tax ID and buyer-details checks (`SM-1`, `SM-2`, `SM-4`, `SM-9`), prepaid import duty recorded (`AD-4`), informational notices (`AV-1`) and delivery moved to a later round (`LM-11`) — appear in the timeline without changing your parcel's current stage.

**Scan clocks.** MailAmericas returns wall-clock dates and times without timezone offsets. Peek converts destination scans to your local time when the destination country and region have an unambiguous clock (Argentina, Colombia, Peru, and mapped states or regions in Mexico and Chile), and converts origin-warehouse scans when the origin country is distinct from the destination. Scans whose zone can't be placed stay on their local wall clock.

## Delivery, customs taxes and failed attempts

According to [MailAmericas's website](https://mailamericas.com/en) and [Help Center](https://mailamericas.com/en/help-center):

- **Typical delivery times:** International shipments generally take **7 to 21 business days**, depending on the destination country and service contracted.
- **Coverage and local delivery:** MailAmericas ships from hubs in China, Europe and the United States to 30 countries in the Americas (including Argentina, Brazil, Chile, Colombia, Costa Rica, Dominican Republic, Ecuador, El Salvador, Mexico, Peru and Uruguay), 44 countries in Africa and 14 in the Middle East and Asia, using its own local operations and last-mile partners. MailAmericas's tracking reply does not publish a separate last-mile carrier tracking number, so Peek stays on the MailAmericas feed throughout the journey.
- **Customs clearance and taxes:** Each destination country applies its own simplified import regime, value thresholds and tax rules. If your parcel is held in customs or has pending taxes, MailAmericas sends a notification with a payment link and shows instructions on your tracking page. See [customs clearance and import fees](guide:customs).
- **Missed deliveries and address changes:** If you aren't home when delivery is attempted, the local carrier attempts delivery again or leaves a notice with instructions to reschedule or collect the parcel at a pickup point. Address changes are possible in some cases — contact MailAmericas support with your tracking number to verify.
- **Undeliverable parcels:** After failed attempts, the shipper chooses in advance between return to origin, holding at destination for another attempt or disposal (`RT-3`).

## MailAmericas parcel stuck, not found or delayed

- **Not found on MailAmericas.** Double-check every letter and digit of your `ML`, `MMXQP`, `DOMC` or `MH` code. Until the seller's order data reaches MailAmericas, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the tracking number.
- **Stuck on `OC-1` (Label created).** The seller generated the shipping label electronically, but MailAmericas hasn't logged origin warehouse receipt (`WH-1`) yet. Contact the seller if several days pass without movement.
- **Long pauses during flight or customs (`TD-4`, `AD-1`, `AD-2`).** Intercontinental flights and customs reviews in Latin America frequently go several days or longer without a scan. Check the tracking page for any pending tax-payment link or ID request (`SM-*`). See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Delivered (`PF-1`) but not received, lost, damaged or returned.** Check with household members, reception or neighbours, then contact the merchant who sold you the order to request a refund or replacement — and submit a support case via [MailAmericas's Help Center](https://mailamericas.com/en/help-center). See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting MailAmericas

MailAmericas handles recipient support in English, Spanish and Portuguese through its online [Help Center](https://mailamericas.com/en/help-center):

- **How to open a support case:** First search your tracking number on the [Help Center](https://mailamericas.com/en/help-center) page, then use the contact support option linked to that shipment.
- **Response time:** MailAmericas's Help Center states a Customer Experience response time of **up to 72 hours**.
- **Online orders:** For refunds, replacements, order cancellations or missing-item claims, contact the seller or marketplace where you placed the order.

## Tracking MailAmericas with Peek

Peek reads MailAmericas's tracking feed directly (falling back to a browser check when MailAmericas's firewall holds plain requests) and shows the current stage, full scan history with locations, destination country, estimated delivery date when MailAmericas supplies one (ignoring placeholder 1970 dates) and delivery timestamp. Peek omits origin country, sender name, recipient ID, delivery partner label, proof-of-delivery photos and payment details, and strips phone numbers from scan text. Tap "Open the MailAmericas website" to check payment links or open a case directly on `mailamericas.com`.

While MailAmericas doesn't list scans for your number yet, Peek shows "Waiting for MailAmericas" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, or every 5 minutes when a check opens a browser, while MailAmericas's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to MailAmericas yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't pay customs fees, change your delivery address or contact MailAmericas for you.

## Questions about MailAmericas tracking

### How long does a MailAmericas delivery take?

According to MailAmericas's Help Center, international shipments generally take **7 to 21 business days**, depending on the destination country and shipping service.

### How do I pay customs taxes on a MailAmericas parcel?

When your parcel has pending import taxes, MailAmericas sends a notification containing a payment link, and you can also check the status and payment instructions directly on your MailAmericas tracking page.

### What do codes like `WH-1`, `AD-2` and `LM-2` mean?

MailAmericas groups scans by journey leg: `OC` is order creation, `WH` is origin warehouse, `HB` and `TD` cover transit hubs and flights, `AD` is destination customs (`AD-2` held for review, `AD-3` released), `RC` and `LM` cover local last-mile delivery (`LM-2` out for delivery, `LM-4` ready for pickup) and `PF-1` is delivered.

### Can I change my delivery address with MailAmericas?

MailAmericas says changing the delivery address is possible in some cases. Search your tracking number in the [MailAmericas Help Center](https://mailamericas.com/en/help-center) and contact their support team to check whether your parcel is still eligible.

### How do I contact MailAmericas customer support?

Enter your tracking number on the [MailAmericas Help Center](https://mailamericas.com/en/help-center) page first to unlock the support option for that parcel. MailAmericas provides support in English, Spanish and Portuguese with a published response time of up to 72 hours.

:::sources
- [MailAmericas: Home (EN)](https://mailamericas.com/en) – twenty years of cross-border e-commerce experience, 80+ destinations (30 Americas, 44 Africa, 14 Middle East and Asia), origins in China, Europe and the United States, Spanish/Portuguese/English support, undeliverable parcel options
- [MailAmericas: Help Center (EN)](https://mailamericas.com/en/help-center) – 7–21 business days general transit time, customs hold and pending tax payment links, address change verification, missed delivery re-attempt or collection point notice, up to 72-hour Customer Experience response time
- [MailAmericas: Tracking (EN)](https://mailamericas.com/en/tracking) – official real-time parcel tracking portal
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `ML`, `MMXQP`, `DOMC` and S10 `MH` detection and HTTP recognition rules, `mailamericas.com/tracking` link rules, direct and browser tracking steps, `OC`/`WH`/`HB`/`TD`/`AR`/`AD`/`WI`/`RC`/`LM`/`PF`/`RT` code map, non-movement notices (`SM-*`, `AD-4`, `AV-1`, `LM-11`), destination/origin clock conversion, phone stripping and discarded fields
:::
