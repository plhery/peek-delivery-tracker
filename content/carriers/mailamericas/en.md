---
title: MailAmericas tracking: ML/MMXQP numbers, customs & help
description: Track a MailAmericas cross-border parcel to Latin America, Africa or the Middle East: ML, MMXQP, DOMC and MH formats, status codes, customs taxes and support.
slug: mailamericas-tracking
published: 2026-11-29
updated: 2026-12-18
---

Track a **MailAmericas** cross-border parcel by pasting its tracking number or a MailAmericas tracking link in the box above. MailAmericas ships international e-commerce orders from origins in China, India, Europe and the United States to more than 80 countries across Latin America, Africa and the Middle East, combining origin consolidation, air transport, integrated customs clearance and local last-mile delivery. You can look up a parcel via [MailAmericas's Help Center](https://mailamericas.com/en/help-center) or tracking page, or track it in Peek to keep every scan, customs update and delivery estimate on one card.

## MailAmericas tracking number: what it looks like

MailAmericas issues several tracking number layouts depending on the origin, destination country and service line. With invented examples:

:::anatomy ML AR 482917360 EX
- ML | MailAmericas cross-border prefix
- AR | Two-letter destination or route code
- 482917360 | Nine-digit parcel serial
- EX | Suffix (`EX`, `R` or `XX`)
:::

| Number or link | What it is | How Peek recognises it |
| --- | --- | --- |
| `MLAR482917360EX`, `MLBR482917360R`, `MLBR482917360XX` | 14–15 characters: `ML`, two letters, nine digits and `R`, `EX` or `XX`. | Detected automatically as MailAmericas. |
| `MMXQP482917360E` | 15 characters: `MMXQP`, nine digits and `E`, `N` or `R`. | Detected automatically as MailAmericas. |
| `DOMC482917360R` | 14 characters: `DOMC`, nine digits and `R`. | Detected automatically as MailAmericas. |
| `MLCO4829173R` | 12 characters: `ML`, two letters, seven digits and `R`. | Detected automatically as MailAmericas. |
| `UN482917367MH` | 13-character postal format ending `MH` (with a valid check digit), not starting `PZ`, `XR`, `XT`, `XU`, `XW` or `XY` (Peek names Chronopost for those). | Peek asks MailAmericas (together with [Chronopost](carrier:chronopost) when you look it up from France); if neither knows it yet, Peek shows "Probably MailAmericas". |
| MailAmericas tracking link (`mailamericas.com`) | A tracking link from `mailamericas.com` that carries the number. | Detected automatically as MailAmericas; Peek extracts the tracking number. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek. Dropping a digit — such as `MLAR48291736EX` (8 digits instead of 9) — stops automatic matching. If your seller sent another layout, typing it in the box on this page asks MailAmericas first when it doesn't belong to another carrier by its shape. You can also pick **MailAmericas** via "Change" (or "Change carrier" once added) or paste the full `mailamericas.com` tracking link. Peek can track 8 to 40 letters and digits containing at least one digit at MailAmericas; for any other number it says "MailAmericas doesn’t issue numbers like this one".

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
| `LM-5`, `PF-2`, `RT-1`, `RT-3` | Returned after failed deliveries, received back at the return warehouse or marked there for disposal instead of a return (`RT-3`, which MailAmericas still sums up as returned). | `LM-5`, `RT-1`: on its way back to the sender; `PF-2`: "Returned to sender"; `RT-3`: "Needs attention" |
| `Claim`, `Cancelled`, origin retention or customs intervention | Opened as a lost/damaged claim, cancelled, retained at origin or flagged for customs intervention. | "Needs attention" |

Notice codes that record background checks — tax ID and buyer-details checks (`SM-1`, `SM-2`, `SM-4`, `SM-9`), prepaid import duty recorded (`AD-4`), informational notices (`AV-1`) and delivery moved to a later round (`LM-11`) — appear in the timeline without changing your parcel's current stage. When a branch takes a parcel back from a round under `DV-1` before another delivery attempt, Peek keeps the failed attempt rather than marking the parcel returned.

**Scan clocks.** MailAmericas returns local dates and times without timezone offsets. Peek dates destination scans on their local clock when the destination country and region have an unambiguous time zone (Argentina, Colombia, Peru, and mapped states or regions in Mexico and Chile), and dates origin-warehouse scans when the origin country is distinct from the destination. Times show in your device's time zone, and the history ends with "Times are in your time zone:" and its name.

## Delivery, customs taxes and failed attempts

According to [MailAmericas's website](https://mailamericas.com/en) and [Help Center](https://mailamericas.com/en/help-center):

- **Typical delivery times:** International shipments generally take **7 to 21 business days**, depending on the destination country and type of service contracted.
- **Coverage and local delivery:** MailAmericas operates origin warehouses across China, India, Europe and the United States and delivers to more than 80 countries across Latin America (including Argentina, Brazil, Chile, Colombia, Mexico, Peru and Uruguay), Africa and the Middle East.
- **Customs clearance and taxes:** If your parcel is held in customs, you may need to provide additional documentation or pay taxes; check your shipment status and follow the instructions provided. When pending taxes are due, MailAmericas sends a notification with a payment link and shows the status on your tracking page. See [customs clearance and import fees](guide:customs).
- **Missed deliveries and address changes:** If you aren't home when delivery is attempted, the carrier attempts delivery again or leaves a notice with instructions to reschedule delivery or pick up the parcel at a collection point. Changing the delivery address is possible in some cases — contact MailAmericas's support team with your tracking number to verify.

## MailAmericas parcel stuck, not found or delayed

- **Not found on MailAmericas.** Double-check every letter and digit of your `ML`, `MMXQP`, `DOMC` or `MH` code. Until the seller's order data reaches MailAmericas, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the tracking number.
- **Stuck on `OC-1` (Label created).** The seller generated the shipping label electronically, but MailAmericas hasn't logged origin warehouse receipt (`WH-1`) yet. Contact the seller if several days pass without movement.
- **Long pauses during flight or customs (`TD-4`, `AD-1`, `AD-2`).** Intercontinental flights and customs reviews often go several days or longer without a scan. Check the tracking page for any pending tax-payment link or ID request (`SM-*`). See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Delivered (`PF-1`) but not received, lost, damaged or returned.** Check with household members, reception or neighbours, then contact the merchant who sold you the order to request a refund or replacement — and submit a support case via [MailAmericas's Help Center](https://mailamericas.com/en/help-center). See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting MailAmericas

As read on 18 December 2026, MailAmericas handles recipient support through its online [Help Center](https://mailamericas.com/en/help-center):

- **How to open a support case:** First search for your tracking number in the [Help Center](https://mailamericas.com/en/help-center), then use the contact support option linked to that shipment.
- **Response time:** MailAmericas's Help Center states a Customer Experience response time of **up to 72 hours**.

For refunds, replacements, order cancellations or missing-item claims, contact the seller or marketplace where you placed the order.

## Tracking MailAmericas with Peek

Peek reads MailAmericas's tracking feed directly (falling back to opening MailAmericas's website in a browser when MailAmericas's firewall holds plain requests) and shows the current stage, full scan history with locations, destination country, estimated delivery date when MailAmericas supplies one (ignoring placeholder dates before 2000) and delivery timestamp. MailAmericas's tracking reply gives no separate last-mile tracking number, so Peek stays on the MailAmericas feed throughout the journey. When MailAmericas returns the recipient's name, it shows under "Recipient" on your own parcel page when you are signed in (never without an account or on a shared link); when MailAmericas gives a delivery town alongside a destination country or a placed scan, your own map can end at that town (hidden on shared links). Peek shows no service name, weight, origin country, sender name, recipient ID, delivery partner label, proof-of-delivery photos or payment details, and strips phone numbers from scan text. While MailAmericas's own tracker answers, "Open the MailAmericas website" opens the parcel on `mailamericas.com`.

For a 13-character postal number ending `MH` that doesn't start `PZ`, `XR`, `XT`, `XU`, `XW` or `XY` (Peek names Chronopost for those), Peek asks MailAmericas (together with [Chronopost](carrier:chronopost) when you look it up from France; outside France, Chronopost is asked only as a last resort; DHL eCommerce too for a `GM` number, Flash Express for a `TH` one); if none knows it yet, the parcel shows "Probably MailAmericas" and "Waiting for MailAmericas’s first scan", keeps its regular pace for 30 days on a parcel in a Peek account, and after a week without a scan the parcel's page says "MailAmericas still doesn’t list it after a week. Check the number with the sender, or choose another carrier."

Filed under MailAmericas, a parcel with no scans yet shows "Waiting for MailAmericas" while Peek keeps checking; after two days not found and nothing else answering for it, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to MailAmericas yet."

While MailAmericas's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day MailAmericas shows the parcel out for delivery, from 6 a.m. local time, those 10-minute checks speed up to every 2 minutes while MailAmericas answers without Peek opening its website in a browser, and to every 5 minutes after a check that had to open it, slowing to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours.

After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), those 10-minute checks slow to hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the day the parcel is out for delivery while you have it open or its notifications on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks every 6 hours, even out for delivery.

If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and past "Label created" it also shows "Parcels often go quiet on long flights, at customs or over a weekend." with a "Get help from MailAmericas" link, changing after more than three weeks without updates to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't pay customs fees, change your delivery address or contact MailAmericas for you.

## Questions about MailAmericas tracking

### How long does a MailAmericas delivery take?

According to MailAmericas's Help Center, international shipments generally take **7 to 21 business days**, depending on the destination country and type of service contracted.

### How do I pay customs taxes on a MailAmericas parcel?

When your parcel has pending import taxes, MailAmericas sends a notification containing a payment link, and you can also check the status directly on your MailAmericas tracking page.

### What do codes like `WH-1`, `AD-2` and `LM-2` mean?

MailAmericas groups scans by journey leg: `OC` is order creation, `WH` is origin warehouse, `HB` and `TD` cover transit hubs and flights, `AD` is destination customs (`AD-2` held for review, `AD-3` released), `RC` and `LM` cover local last-mile delivery (`LM-2` out for delivery, `LM-4` ready for pickup) and `PF-1` is delivered.

### Can I change my delivery address with MailAmericas?

MailAmericas says changing the delivery address is possible in some cases. Search your tracking number in the [MailAmericas Help Center](https://mailamericas.com/en/help-center) and contact their support team to verify whether your parcel is still eligible.

### How do I contact MailAmericas customer support?

Enter your tracking number in the [MailAmericas Help Center](https://mailamericas.com/en/help-center) first to unlock the contact support option for that parcel. MailAmericas states a Customer Experience response time of up to 72 hours.

:::sources
- [MailAmericas: Home (EN)](https://mailamericas.com/en) – twenty years of cross-border e-commerce experience, 80+ destinations across Latin America, Africa and the Middle East (including Argentina, Brazil, Chile, Colombia, Mexico, Peru and Uruguay), origins in China, India, Europe and the United States, integrated customs and own last-mile operations
- [MailAmericas: Help Center (EN)](https://mailamericas.com/en/help-center) – 7–21 business days general transit time, customs hold and pending tax payment links, address change verification, missed delivery re-attempt or collection point notice, search tracking number first, up to 72-hour Customer Experience response time
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `ML` (`R`/`EX`/`XX` and 12-char), `MMXQP`, `DOMC` and 13-character `MH` detection and recognition rules, `mailamericas.com` tracking links, direct and browser tracking steps, `OC`/`WH`/`HB`/`TD`/`AR`/`AD`/`WI`/`RC`/`LM`/`PF`/`RT`/`DV-1` code map, non-movement notices (`SM-*`, `AD-4`, `AV-1`, `LM-11`), destination/origin clock conversion, recipient name/address on own page, phone stripping and omitted fields
:::
