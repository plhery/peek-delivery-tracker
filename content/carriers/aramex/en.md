---
title: Aramex tracking: 11-digit numbers, pickup & help
description: Track an Aramex international or domestic parcel across the Middle East and 70 countries: 11-digit waybill format, status meanings, 7-day pickup and support.
slug: aramex-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track an **Aramex** shipment by pasting its 11-digit tracking number or an `aramex.com` tracking link in the box above. Founded in 1982 and headquartered in the UAE, Aramex operates across 600+ cities in 70 countries — including core Middle East networks in the UAE, Saudi Arabia, Egypt and Jordan — across International Express (including Shop & Ship and MyUS parcel forwarding), Domestic Express, Freight Forwarding and Supply Chain Logistics. If your parcel is a domestic Australian or New Zealand courier delivery using the former Fastway network, see [Aramex Australia](carrier:aramex-au) or [Aramex New Zealand](carrier:aramex-nz) instead. You can track directly on [aramex.com/us/en/track/shipments](https://www.aramex.com/us/en/track/shipments) or keep updates together in Peek.

## Aramex tracking number: what it looks like

Standard Aramex express waybill numbers are **11 digits** whose final digit is a modulo-7 check digit calculated over the first ten digits. With an invented example:

:::anatomy 3482917360 6
- 3482917360 | Ten-digit shipment serial
- 6 | Modulo-7 check digit (`3482917360 mod 7 = 6`)
:::

| Number or link | What it is | How Peek recognises it |
| --- | --- | --- |
| `34829173606` | 11-digit Aramex waybill passing the modulo-7 check digit. | Low confidence shared with other 11-digit carriers (such as GLS, PostLogistics, Blue Dart and PPL). Peek doesn't probe Aramex automatically on a bare 11-digit number — paste it on this page or tap "Change" to select **Aramex**. |
| `https://www.aramex.com/us/en/track/shipments?ShipmentNumber=34829173606` | Aramex tracking link with a `ShipmentNumber=` query parameter. | Detected automatically as Aramex at high confidence; Peek extracts the 11-digit waybill. |

Spaces and hyphens don't matter when you paste into Peek. Changing the check digit — such as `34829173609` — fails Aramex's modulo-7 check.

**Where to find it.** The merchant, sender or Shop & Ship / MyUS forwarding account sends the 11-digit waybill number in your shipping email, SMS or receipt. On Aramex's tracking page you can check multiple tracking numbers at once separated by spaces or commas. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Aramex tracking statuses mean

Aramex's tracking portal publishes detailed English activity sentences with city, country and local date/time. Peek keeps Aramex's exact wording and maps each scan to its standard stages:

| Aramex shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `Shipper generated a new shipment label, but the shipment has not been handed over to Aramex, yet. Shipment will be updated once collected from shipper and received in Aramex offices` | Electronic label created; Aramex doesn't have the parcel yet. | "Label created" |
| `Shipment collected from the shipper` / `The shipment has been received at our Aramex origin office and will continue its journey to the destination country` | Physical parcel collected or scanned in at the origin Aramex office. | "Received by carrier" |
| `The shipment has left the Aramex origin office…`, `The shipment has reached Aramex transit office…`, `The shipment has arrived at the Aramex office at the destination…`, `Label added to shipment, shipment now waiting to be handed to the last mile courier.` | Moving through origin, transit and destination Aramex hubs, or waiting for handover to a last-mile courier. | "In transit" |
| `The shipment is currently going through customs inspection` | Undergoing customs inspection at export or import. | "At customs" |
| `An Aramex Delivery Champion has the shipment and is expected to reach the customer's doorstep shortly` | Out with the Aramex courier for final delivery. | "Out for delivery" |
| `We've attempted to deliver the shipment` | Courier attempted delivery without completing it. | "Delivery attempted" |
| `The shipment has been delivered` | Delivered at the destination. | "Delivered" |
| `Updated delivery address required from customer` / `Shipment Confiscated by Customs Authorities` / `An issue was encountered which prevented the processing of this shipment…` | Needs updated address details, held or confiscated by customs, or stopped by a processing exception. | "Needs attention" |

Non-movement notes — such as `One of our Aramex delivery champion has contacted the customer and they have responded`, `Customer ID received`, `Shipment charges paid`, `The value of the shipment has been successfully confirmed`, customer delivery-instruction notes and geopolitical flight-delay advisories — appear in your timeline without changing your parcel's current stage. Updates such as `The delivery address has been updated` or `The delivery has to be rescheduled for the following business day` move an earlier exception back to "In transit".

**Scan clocks.** Aramex's cross-border portal displays date and time (`dd MMM yy HH:mm`) without timezone offsets, so Peek keeps every scan on the local wall clock reported by Aramex.

## Delivery, Aramex Pickup Points and fraud warnings

According to [About Aramex](https://www.aramex.com/us/en/about-aramex), [Aramex Pickup Points](https://www.aramex.com/us/en/services-solutions/aramex-pickup-points) and [Aramex Fraud Prevention](https://www.aramex.com/us/en/fraud-prevention):

- **Aramex Pickup Points and 7-day hold:** You can collect or drop off shipments at Aramex outlets, parcel lockers or partner Pickup Points (such as cafés, retail stores and pharmacies). Once your shipment arrives at the Pickup Point, Aramex sends an SMS with location details, and you have **7 days** to pick it up at a convenient time.
- **Global network vs Australia/New Zealand:** Aramex operates globally from the UAE across 600+ cities in 70 countries (including Shop & Ship and MyUS parcel forwarding). Domestic parcels handled by Aramex's former Fastway operations in Australia and New Zealand use separate portals and tracking formats — see [Aramex Australia](carrier:aramex-au) and [Aramex New Zealand](carrier:aramex-nz).
- **Scam and phishing protection:** Aramex warns that it **never** asks for personal or payment details via email or traditional mail, and never asks for your mobile app activation key over phone or email. Verify any unexpected tracking number directly on `www.aramex.com` and report suspicious messages through **CareHub** (`Report Fraud/Scam`).

## Aramex parcel stuck, not found or needing action

- **Not found on Aramex.** Check all 11 digits carefully. Until the shipper's order data reaches Aramex, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the waybill number (and confirm whether it is global Aramex rather than Aramex Australia or Aramex New Zealand).
- **Stuck on `Shipper generated a new shipment label…`** The shipper created the waybill electronically, but Aramex hasn't collected or scanned the parcel at its origin office yet. Contact the seller if several days pass with no scan.
- **Held in customs or address update requested.** If tracking shows `The shipment is currently going through customs inspection` or `Updated delivery address required from customer`, check SMS/email or open your shipment on [aramex.com/us/en/track/shipments](https://www.aramex.com/us/en/track/shipments) to submit ID documents, pay duties or update your address. See [customs clearance and import fees](guide:customs) and [why tracking stops updating](guide:tracking-not-updating).
- **Delivered but not received, lost, damaged or returned.** Check with household members, building reception or your selected Pickup Point, then submit a case through Aramex **CareHub** and contact the seller for a refund or replacement. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting Aramex

Aramex routes customer enquiries by country through its online [Help Center](https://www.aramex.com/us/en/support/help-center):

- **CareHub support cases:** Open [Aramex Help Center](https://www.aramex.com/us/en/support/help-center) and select **Care Hub** to submit a case, track case updates or report fraud/scams (`Report Fraud/Scam`).
- **FAQs and office locator:** Browse answers on [Aramex FAQs](https://www.aramex.com/us/en/faqs) or locate your nearest local branch and outlet through [Find Nearest Office](https://www.aramex.com/us/en/contact-support/find-outlet).
- **Online orders:** For refunds, replacements or shipping claims on store purchases, contact the retailer alongside your CareHub enquiry.

## Tracking Aramex with Peek

Peek fetches Aramex's tracking page directly and shows the current status, full scan history (up to 100 events) with city and country locations, the weight of a single-item shipment and destination country. Peek discards recipient details and shows no expected delivery date because Aramex's tracking page provides none; Aramex also provides no separate partner tracking number in its reply. Tap "Open the Aramex website" to view your waybill directly on `aramex.com`.

While Aramex doesn't list scans for your number yet, Peek shows "Waiting for Aramex" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while Aramex's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Aramex yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't update your address, schedule delivery or contact Aramex for you.

## Questions about Aramex tracking

### Why didn't Peek auto-detect my 11-digit Aramex number?

Many carriers use 11-digit numbers (including GLS, PostLogistics, Blue Dart and PPL), so Peek doesn't guess Aramex automatically from bare digits alone. Paste an `aramex.com` link containing `?ShipmentNumber=` for instant automatic detection, or paste the 11 digits on this page or select **Aramex** via "Change".

### How long does an Aramex Pickup Point hold my parcel?

According to Aramex's Pickup Points page, once you receive the SMS confirming delivery to an Aramex outlet, locker or partner Pickup Point, you have **7 days** to collect your shipment.

### What is the difference between Aramex, Aramex Australia and Aramex New Zealand?

Global **Aramex** (headquartered in the UAE) operates in 600+ cities across 70 countries and uses 11-digit waybills on `aramex.com`. Domestic courier shipments in Australia and New Zealand run on Aramex's former Fastway networks with different tracking formats — see [Aramex Australia](carrier:aramex-au) and [Aramex New Zealand](carrier:aramex-nz).

### Is an Aramex email asking for payment or my app activation key real?

Aramex's Fraud Prevention page states that Aramex never asks for personal or payment details via email or traditional mail, and never asks for your mobile app activation key over phone or email. Verify tracking numbers directly on `www.aramex.com` and report scams through **CareHub**.

### How do I contact Aramex customer support?

Visit the [Aramex Help Center](https://www.aramex.com/us/en/support/help-center) and open **Care Hub** to submit and track a support case, or use [Find Nearest Office](https://www.aramex.com/us/en/contact-support/find-outlet) to locate your local Aramex branch.

:::sources
- [Aramex: Track Shipments](https://www.aramex.com/us/en/track/shipments) – official shipment tracker (space- or comma-separated multi-tracking, Advanced Tracking, Aramex app)
- [Aramex: About Aramex](https://www.aramex.com/us/en/about-aramex) – founded 1982 (Amman and New York), UAE headquarters, Dubai Financial Market listing (2005), 600+ cities across 70 countries, 16,000+ staff, International Express (Shop & Ship, MyUS), Domestic Express, Freight Forwarding, Logistics & Supply Chain Solutions
- [Aramex: Pickup Points](https://www.aramex.com/us/en/services-solutions/aramex-pickup-points) – Aramex outlets, lockers and partner Pickup Points (cafés, retail stores, pharmacies), SMS delivery notice and 7-day collection window
- [Aramex: Help Center](https://www.aramex.com/us/en/support/help-center) – Care Hub case submission, FAQs and outlet locator links
- [Aramex: Fraud Prevention](https://www.aramex.com/us/en/fraud-prevention) – verifying tracking numbers on `www.aramex.com`, app activation key warning, no email/mail payment requests, reporting scams via CareHub
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 11-digit mod-7 detection rule (no automatic HTTP/browser recognition), `aramex.com?ShipmentNumber=` link rule, direct HTML parser, scan wording map, non-movement notes, single-item weight conversion, local wall clocks and discarded recipient fields
:::
