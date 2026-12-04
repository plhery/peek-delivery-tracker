---
title: APC Postal Logistics tracking: statuses, customs and help
description: Track an APC Postal Logistics parcelConnect shipment: 22-character and 15–16-character formats, status meanings, local carrier handoff, DDP/DDU customs and support.
slug: apc-postal-logistics-tracking
published: 2026-11-28
updated: 2026-11-29
---

Track an APC Postal Logistics shipment by pasting your tracking number into the box above. Founded in 2001, APC Postal Logistics is a US-based international parcel and mail consolidator operating three US processing facilities and exporting e-commerce orders (`parcelConnect™`) and international mail (`MagTrac`) to more than 200 countries worldwide. You can check a shipment on [tracking.apc-pli.com](https://tracking.apc-pli.com/) or track it in Peek to see estimated delivery dates, customs progress and, when APC reports a destination carrier Peek recognises, follow the local delivery leg too.

## APC Postal Logistics tracking number: what it looks like

APC Postal Logistics uses two distinctive alphanumeric formats containing a 5-digit prefix followed by `P` or `A`, as well as 16-digit numeric codes. With invented characters:

| Number | What it is |
| --- | --- |
| `48291P0573648291736054` | Five digits, `P` and 16 digits (22 characters total): APC `parcelConnect` tracking format. Peek detects APC Postal Logistics straight away. |
| `48291A057364829` | Five digits, `A` and nine or ten digits (15–16 characters total): APC tracking format. Peek detects APC Postal Logistics straight away. |
| `48291P05736482917360` | Only 14 digits after `P`: two digits short of the 22-character format. Check your dispatch email for missing digits. |
| 16-digit APC number | Some APC shipments use a 16-digit numeric code; because Peek does not match 16-digit numbers to APC automatically, tap "Change" (or "Change carrier") and choose APC Postal Logistics manually. |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** The merchant sends your APC number or `tracking.apc-pli.com` link when your international order ships from the United States. If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## APC Postal Logistics tracking statuses explained

APC Postal Logistics displays English milestones covering US facility consolidation, export departure, international transit, customs clearance and destination delivery. Peek maps each APC status code and line to a standard stage:

| APC Postal Logistics shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Label created.` | Order information sent electronically; APC has not scanned the physical parcel yet. | "Label created" |
| `Arrived at APC.` | Parcel received at an APC US processing facility. | "Received by carrier" |
| `Order processed and ready for export at APC.` | Sorted and prepared for international export at APC. | "In transit" |
| `Departed APC facility, on the way.` | Left APC's US facility toward the export airport. | "In transit" |
| `Arrived at airport.` / `Departed airport.` | Reached the airport and departed on an international flight. | "In transit" |
| `On the way.` / `With local carrier.` | Travelling internationally or transferred to the local postal/courier operator. | "In transit" |
| `Arrived at facility, on the way.` / `Departed facility, on the way.` | Moving through a regional or destination sorting centre. | "In transit" |
| `Delayed.` | Carrier reported a transit delay; wait for the next scan. | "In transit" |
| `Customs inspection in progress.` | Being examined or assessed by destination customs. | "At customs" |
| `Cleared customs.` | Released by customs to continue toward local delivery. | "In transit" |
| `Out for delivery.` | With the local delivery driver or postal carrier today. | "Out for delivery" |
| `Order is ready for pickup at a collection point.` | Held at a post office or local pickup location for collection. | "Ready for pickup" |
| `Delivered.` | Delivered to the recipient or designated drop-off point. | "Delivered" |

**Times and places.** APC's own US facility scans carry true UTC timestamps, while airline and destination-partner scans often arrive as local wall-clock times. To protect address privacy, Peek leaves out locations on label-created, delivered, failed-attempt and returned scans and omits place labels containing street numbers or postcodes.

## How APC Postal Logistics works: US hubs, DDP/DDU and handoff

According to APC Postal Logistics' [homepage](https://www.apc-pli.com/), [About Us](https://www.apc-pli.com/about-us), [eCommerce](https://www.apc-pli.com/cross-border-shipping-ecommerce) and [FAQ](https://www.apc-pli.com/faq) pages:

- **Three US processing facilities:** APC operates three US processing facilities (its leadership page lists offices in East Rutherford NJ, Los Angeles CA and Baltimore MD) and exports parcels within **24 hours of receipt** to more than **200 countries** via priority and expedited options.
- **Why tracking starts in the United States:** Because APC is a US-based cross-border consolidator, international orders first travel to an APC US hub before flying overseas — one of the topics on APC's consumer tracking support form.
- **Last-mile delivery partner:** APC does not deliver parcels to your door itself outside its consolidation network; once cleared at the destination, your national post or a local courier completes delivery. When APC publishes a `finalMileCarrier` or partner link Peek recognises alongside the local tracking number (stripping [USPS](carrier:usps) routing-barcode ZIP prefixes where applicable), Peek follows the local carrier automatically alongside APC.
- **DDP vs DDU customs and taxes:** Merchants choose either **Delivered Duty Paid (DDP)** — where duties and taxes are calculated at checkout via APC's `LandIT!™` platform — or **Delivered Duty Unpaid (DDU)**, where you pay import VAT, customs duties or a local clearance fee before release. See [parcels held at customs](guide:customs) for how import charges work.

## APC Postal Logistics parcel stuck, delayed or missing

- **Stuck on `Label created.`** The merchant created the shipping label, but the parcel has not yet reached APC's US processing centre. Ask the seller if no `Arrived at APC.` scan appears after several working days.
- **No updates after `Departed airport.` or `With local carrier.`** International air consolidation and destination customs processing frequently leave multi-day gaps before the local carrier scans the parcel. See [why tracking stops updating](guide:tracking-not-updating).
- **Customs duty/tax payment required.** For DDU shipments, the local postal service or customs broker notifies you if duty or VAT must be paid before delivery; APC's consumer tracking support form also includes a "Duty and Tax Payment" option.
- **Address change, wrong country, missing or returned parcel.** APC's consumer tracking support form covers "My tracking stopped", "My address has changed", "My parcel has been returned to shipper" and "Tracking shows my package is in the wrong country", and APC also links to its Service Alerts page for international delivery disruptions. For refunds or reshipments on online orders, contact the merchant directly. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## APC Postal Logistics contact and consumer tracking support

As read on 28 November 2026, APC Postal Logistics' [consumer tracking support](https://www.apc-pli.com/consumer-tracking-support) and [FAQ](https://www.apc-pli.com/faq) pages direct recipients to online self-service rather than a public consumer telephone hotline:

- **Consumer tracking support form:** [apc-pli.com/consumer-tracking-support](https://www.apc-pli.com/consumer-tracking-support) — select your issue ("How do I track my package?", "Where is my order?", "My tracking stopped", "My address has changed", "My parcel has been returned to shipper", "Why is my package in the United States?", "Tracking shows my package is in the wrong country", "Duty and Tax Payment") and enter your tracking number.
- **Official tracker:** [tracking.apc-pli.com](https://tracking.apc-pli.com/).
- **General FAQs:** [apc-pli.com/faq](https://www.apc-pli.com/faq) (plus Service Alerts linked from the consumer support page).

For online purchases, contact the retailer first for replacements or refunds — only the shipper holds the commercial contract with APC.

## Track an APC Postal Logistics parcel with Peek

- **A `P` or `A` tracking number:** Paste your 22-character `P` number (for example `48291P0573648291736054`, invented) or 15–16-character `A` number (for example `48291A057364829`, invented) into [Peek](/). Peek shows "Detected carrier" for APC Postal Logistics right away.
- **An APC tracking link:** Pasting a `tracking.apc-pli.com/<number>` link selects APC Postal Logistics straight away.
- **A 16-digit numeric APC code:** Paste the 16 digits, then tap "Change" (or "Change carrier") and choose APC Postal Logistics manually — Peek does not probe APC automatically for bare 16-digit numbers.

Peek queries APC Postal Logistics' tracking API directly and displays the stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Ready for pickup", "Delivered"), the destination country, APC's expected delivery date window while the parcel is still open, and last-mile handoff ("Delivery with …" or "Announced to …, not received yet") when APC reports a destination carrier Peek recognises alongside the local tracking number. Tap "Open the APC Postal Logistics website" to open your parcel directly on `tracking.apc-pli.com`, or "Get help from APC Postal Logistics" to open APC's consumer tracking support page.

While APC has no scans for your number yet, Peek shows "Waiting for APC Postal Logistics" and keeps checking (APC returns the same error message for unknown numbers, unreceived labels and temporary lookup failures, so Peek also checks tracking services). Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while APC's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. Once the parcel has moved to another carrier, that carrier's pace applies: with USPS, at most every 30 minutes, and hourly after a failed check. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to APC Postal Logistics yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek tracks delivery progress only and cannot edit your delivery address or collect customs payments.

## Questions about APC Postal Logistics tracking

### What is APC Postal Logistics?

APC Postal Logistics is a US-based international parcel and mail consolidator founded in 2001. It processes e-commerce orders (`parcelConnect™`) through three US facilities, exports within 24 hours of receipt and delivers to more than 200 countries through destination postal and local courier partners.

### Why is my APC Postal Logistics package in the United States?

When a merchant uses APC Postal Logistics for international shipping, the order first goes to one of APC's three US processing facilities for export labelling, customs data processing and air consolidation before flying to your country.

### Who delivers my APC Postal Logistics parcel locally?

APC hands parcels off to your national postal service or a local delivery courier in the destination country. When APC publishes a final-mile carrier Peek recognises alongside the local tracking number, Peek displays it and tracks the local leg automatically.

### Do I have to pay customs duties or taxes on an APC parcel?

That depends on how the seller shipped it. Under **DDP** (`LandIT!™`), duties and taxes are paid at checkout; under **DDU**, destination customs or your local carrier bills you before release.

### How do I contact APC Postal Logistics about a missing or delayed parcel?

Use the online form at [apc-pli.com/consumer-tracking-support](https://www.apc-pli.com/consumer-tracking-support) and select the matching issue category, and contact the retailer you bought from if you need an address fix, replacement or refund.

:::sources
- [APC Postal Logistics: Home](https://www.apc-pli.com/) – 20+ years in business and 200+ markets served
- [APC Postal Logistics: About Us](https://www.apc-pli.com/about-us) – founded in 2001, `parcelConnect`, three US facilities, leadership offices in East Rutherford NJ, Los Angeles CA and Baltimore MD
- [APC Postal Logistics: eCommerce](https://www.apc-pli.com/cross-border-shipping-ecommerce) – `parcelConnect™` integrations, priority and expedited DDP/DDU services, 24-hour export from receipt across three US processing facilities, `LandIT!™` checkout duty/tax calculation
- [APC Postal Logistics: Consumer Tracking Support](https://www.apc-pli.com/consumer-tracking-support) – recipient tracking support categories (stopped/missing tracking, address change, returned parcel, US transit, wrong country, duty/tax payment) and Service Alerts
- [APC Postal Logistics: FAQ](https://www.apc-pli.com/faq) – shipping to over 200 countries, `LandIT!™` duties and taxes at checkout, `MagTrac` international mail tracking
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^\d{5}P\d{16}$` and `^\d{5}A\d{9,10}$` detection rules, 16-digit manual acceptance, `tracking.apc-pli.com/<number>` link rule, status code mapping, expected delivery window, `finalMileCarrier` handoff with USPS barcode prefix stripping, UTC vs local wall-clock handling and address-level place redaction
:::
