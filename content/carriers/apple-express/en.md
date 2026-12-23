---
title: Apple Express tracking: APPL numbers, statuses and contacts
description: Track an Apple Express parcel in Canada or the US by APPL number, 13-digit reference or order number: status meanings, SprintStar links and contacts.
slug: apple-express-tracking
published: 2026-11-28
updated: 2026-12-24
---

Track an **Apple Express** courier or e-commerce delivery across Canada and the United States by pasting your `APPL` tracking number, 13-digit reference, 8- or 9-digit order number, or an Apple Express / SprintStar tracking link in the box above. Established in 1985, with offices in Mississauga, Ontario and Miami, Florida, Apple Express provides same-day, next-day, ground, air and last-mile delivery for retail, IT and healthcare shippers across more than 360 North American warehouses. You can also check status directly on [track.appleexpress.com](https://track.appleexpress.com/), or let [Peek](/) monitor every scan automatically.

## Apple Express tracking number: shapes and where to find it

Apple Express assigns its own 8- or 9-digit order numbers and also lets you track shipments using shipper references — including `APPL` references, 13-digit shipper references and `CACAINIAO` references. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `APPL4829173605142` | `APPL` plus 13 digits (17 characters): recognised by Peek as **Apple Express** straight away. |
| `1024829173605` | 13 digits starting `102`: offered for **Apple Express** in Canada and the US (also shared with overseas couriers, so Peek confirms during lookup). |
| `48291736` | 8- or 9-digit Apple Express order number: paste it into Peek, then click "Change" and pick **Apple Express**, or paste the full `track.appleexpress.com` or `sprintstar.ca` link. |
| `CACAINIAO48291736051` | `CACAINIAO` plus 11 digits: marketplace reference that auto-detects as [Cainiao](carrier:cainiao). If Apple Express is delivering it, click "Change" and pick **Apple Express**. |
| `APPL482917360514` | Only 12 digits after `APPL`: missing one digit — double-check your shipping email or order page. |

Peek also recognises tracking URLs straight away from `track.appleexpress.com/orderNumber/…`, `track.appleexpress.com/reference/…`, `goapple.appleexpress.com` (`OrderNo=…`) and `sprintstar.ca` (`Orderno=…`). Spaces, hyphens and letter case do not matter when pasting.

**Where to find the number.** Look in the retailer's dispatch email, SMS notification or marketplace order page. When you look up a parcel by a shipper reference, Peek also displays Apple Express's underlying 8- or 9-digit order number under "Apple Express tracks this as". Still stuck? See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Apple Express tracking statuses mean

Apple Express's tracking API returns English scan descriptions (and older SprintStar / `goapple` wording) without numeric status codes. Peek reads them directly and groups them into clear stages:

| Apple Express wording | What it means | Peek shows |
| --- | --- | --- |
| `Order Created` / `Waiting for Parcel` / `Electronic Order Request Received from Shipper` | The shipper has submitted the order electronically, but Apple Express does not yet have the parcel. | "Label created" |
| `Package Processed` | First depot scan confirming Apple Express has received and processed the parcel at origin. | "Received by carrier" |
| `In Transit to Local Sort Facility` / `Arrived at Local Sort Facility` / `Package Arrived` | Moving between hubs or arrived at the local sorting depot (`In Transit to Canada Sort Facility` and `Arrived at Canada Sort Facility` appear on SprintStar shipments). | "In transit" |
| `Parcel Received, Out for Delivery Soon` / `Processed for Delivery` | At the delivering depot being prepared for dispatch — not yet on a delivery vehicle. | "In transit" |
| `Out for Delivery` / `Out for Delivery, second attempt` | On a driver's route for delivery today (including a re-attempt after a missed delivery). | "Out for delivery" |
| `Exception - No Buzz Code` | The driver could not enter the building without a buzzer code; the parcel goes out for another attempt. | "Delivery attempted" |
| `Delivered` / `Delivered - Left at door` | Delivery is complete. | "Delivered" |
| `Return to Shipper` | The parcel is being returned to the sender (also triggered when the order state is `ReturntoOrigin`). | On its way back to the sender |
| `Cancelled` / `PackageLost` (order state) | Apple Express reports the order as cancelled or lost. | "Needs attention" |

**Notification rows don't move the stage.** Apple Express logs administrative messages such as `Pending Delivery Notification Sent`, `Delivery Instructions Added`, `Delivery Notification Sent` and `Delivery Exception Notification Sent` alongside physical scans. Peek preserves the preceding scan's stage for these notice rows so they never overwrite your parcel's real status.

**Clocks and estimates.** When Apple Express gives an `Estimated Delivery:` date (other than `"To Be Determined"`), Peek shows it under "Expected: …" until the parcel is delivered or returned. Scans stamped `ET` or `PT` are converted to your device's time zone; scans without a stated time zone stay in local wall-clock time. Peek keeps depot town and province names, and omits delivery instructions, cancellation names/reasons and proof-of-delivery photos or signatures.

## Apple Express delivery services and coverage

According to Apple Express's official [About Us](https://www.appleexpress.com/about-us/), [Same Day](https://www.appleexpress.com/transportation/same-day/), [Next Day and Ground](https://www.appleexpress.com/transportation/next-day-and-ground/) and [Reverse Logistics](https://www.appleexpress.com/transportation/reverse-logistics/) pages:

- **Company background and network:** Founded in 1985 as a local courier, Apple Express launched 24/7 service in 1987, expanded nationwide across Canada between 1991 and 1996, entered the US market in 2005, and operates more than 360 warehouses across Canada and the United States serving retail, IT and healthcare clients. It participates in the TSA Indirect Air Carrier (IAC) Program and the Transport Canada Air Cargo Security Program.
- **Local and same-day delivery:** Offers four local tiers — **`Non-Stop`** (pickup within 30 minutes and delivered non-stop), **`90 Minute`** and **`120 Minute`** (pickup and delivery within 90 or 120 minutes of the order, within 35 kilometres) and **`Same Day`** (pickup and delivery within regular business hours).
- **Next Day, Ground and Air (`Next Flight Out`):** **`Next Day`** delivers by the end of the next business day across most points in North America; **`Ground Delivery`** covers routine North American shipments in **1 to 5 days**; **`Next Flight Out`** puts urgent freight on the first available commercial flight with pickup in 30 to 60 minutes, customs clearance and document preparation.
- **Reverse logistics:** Collects returns across Canada and the US during normal and after-hours windows, including on-site `SmartCourier` de-installation and asset-tag capture for business accounts.
- **Cross-border customs into Canada:** For international parcels entering Canada, you generally pay 5% GST and, in some provinces, provincial sales tax, or [13% to 15% HST](https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html) in Ontario and the Atlantic provinces, plus any duty. The Canada Border Services Agency (CBSA) exempts goods worth CAN$20 or less and gifts from family or friends abroad worth CAN$60 or less. By courier from the United States or Mexico, goods are free of duty and tax [up to CAN$40 and free of duty up to CAN$150](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html). Certain US goods have been subject to counter tariffs since 8 September 2026. See [parcels held at customs](guide:customs).

## Missed deliveries, buzz-code exceptions and lost parcels

- **`Exception - No Buzz Code`:** If your apartment building needs an intercom or buzzer code, contact Apple Express or check the retailer's delivery instructions option so the driver can get in on `Out for Delivery, second attempt`. See [missed deliveries](guide:missed-delivery).
- **Stuck on `Order Created` or `Waiting for Parcel`:** The shipper has created the label, but Apple Express has not yet scanned the physical parcel at its depot. See [tracking that isn't updating](guide:tracking-not-updating).
- **Marked `Delivered - Left at door` but missing:** Peek does not display proof-of-delivery photos or signatures; check `track.appleexpress.com` with your number and check porches, lobbies or parcel rooms, then contact the retailer. See [delivered but not received](guide:delivered-not-received) and [lost parcels](guide:lost-parcel).
- **`Return to Shipper` or `Cancelled`:** Once an order switches to returning or cancelled, contact the store for a refund or replacement. See [returned to sender](guide:returned-to-sender).

## How to contact Apple Express

As read on Apple Express's [Contact](https://www.appleexpress.com/contact/) page on 28 November 2026:

- **Canada:** `5400 Explorer Drive, Mississauga, ON L4W 5H8` — Telephone `905-602-9499`, Toll-Free `1-888-641-2142`.
- **United States office:** `1715 N.W. 84th Avenue, Miami, FL 33126` — Telephone `305-599-0291`, Toll-Free `1-888-672-7753`.
- **Online tracking and multi-order search:** [track.appleexpress.com](https://track.appleexpress.com/) (supports single and multi-order tracking).

## Tracking Apple Express parcels with Peek

- **`APPL` + 13 digits (`APPL4829173605142`) or tracking links:** Paste directly into [Peek](/) — Peek detects **Apple Express** straight away, including links from `track.appleexpress.com`, `goapple.appleexpress.com` and `sprintstar.ca`.
- **13-digit `102…` references (`1024829173605`):** Peek includes **Apple Express** automatically when searching from Canada or the US.
- **8- or 9-digit order numbers (`48291736`) or `CACAINIAO…` references:** Paste into Peek, click "Change" (or "Change carrier") and choose **Apple Express**.

Peek queries Apple Express's tracking API (`trackapi.appleexpress.com`) directly. It displays the current stage ("Label created", "Received by carrier", "In transit", "Out for delivery", "Delivery attempted", "Delivered", "Returned to sender", "Needs attention"), up to 100 scans newest first, the canonical 8- or 9-digit order number ("Apple Express tracks this as") when tracked by reference, and the expected delivery day ("Expected: …") when Apple Express provides one. Use "Open the Apple Express website" to open `track.appleexpress.com` directly, or "Get help from Apple Express" to reach Apple Express's contact page.

When Apple Express has no scans yet, Peek shows "Waiting for Apple Express" and keeps checking; after two days without a record, it shows "Check the tracking number". While you view the parcel or on delivery day with notifications on, Peek checks Apple Express directly up to every 10 minutes (every 2 minutes from 6 a.m. local time once it is out for delivery). Otherwise, and after two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), it checks hourly (every 6 hours after 7 quiet days in "Label created"). Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel stays without updates for four days in "Label created", "Received by carrier" or "In transit", Peek shows "No tracking update since Mon 12 Oct" and "Parcels often go quiet on long flights, at customs or over a weekend.", and after three weeks without news it shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Apple Express yet."

Notifications can be set to "Every scan", "Important steps" or "Delivery only". Peek monitors tracking only and cannot add buzzer codes, reschedule deliveries or view proof-of-delivery photos.

## Questions about Apple Express tracking

### What is an `APPL` tracking number?

A 17-character code starting with `APPL` followed by 13 digits (such as the invented `APPL4829173605142`) is an **Apple Express** shipper reference. Peek recognises it straight away and resolves the underlying 8- or 9-digit Apple Express order number automatically.

### Why did I get a SprintStar tracking link for an Apple Express parcel?

SprintStar's tracking links (`sprintstar.ca`) carry Apple Express order numbers. Pasting a `sprintstar.ca` link into Peek opens the parcel directly under **Apple Express**.

### Does `Parcel Received, Out for Delivery Soon` mean my parcel is on the truck?

No. Apple Express logs `Parcel Received, Out for Delivery Soon` when the parcel reaches the local delivering depot ahead of dispatch, so Peek shows "In transit" until an actual `Out for Delivery` scan appears.

### What does `Exception - No Buzz Code` mean on Apple Express?

The driver arrived at your building and could not gain entry without a buzzer or intercom code. Peek shows "Delivery attempted", and Apple Express normally schedules a follow-up round (`Out for Delivery, second attempt`); contact Apple Express or update your delivery instructions with the shipper so the driver can get in.

### How can I reach Apple Express customer support in Canada or the US?

In Canada, call `905-602-9499` or toll-free `1-888-641-2142` (Mississauga, ON office). In the United States, call `305-599-0291` or toll-free `1-888-672-7753` (Miami, FL office), or use the contact form at [appleexpress.com/contact](https://www.appleexpress.com/contact/).

:::sources
- [Apple Express: Order Tracking](https://track.appleexpress.com/) – single and multi-order tracking portal
- [Apple Express: Contact](https://www.appleexpress.com/contact/) – Mississauga, ON office (`905-602-9499`, `1-888-641-2142`) and Miami, FL US office (`305-599-0291`, `1-888-672-7753`)
- [Apple Express: About Us](https://www.appleexpress.com/about-us/) – founded 1985, 24/7 service 1987, Canada-wide expansion 1991–1996, US expansion 2005, healthcare/IT/retail focus
- [Apple Express: Same Day](https://www.appleexpress.com/transportation/same-day/) – Non-Stop (30 min pickup), 90/120 Minute (within 35 km), Same Day, Next Flight Out (30–60 min pickup, customs clearance), TSA IAC & Transport Canada Air Cargo Security Program
- [Apple Express: Next Day and Ground](https://www.appleexpress.com/transportation/next-day-and-ground/) – Next Day across most of North America, Ground Delivery 1–5 days
- [Apple Express: Reverse Logistics](https://www.appleexpress.com/transportation/reverse-logistics/) – over 360 warehouses across Canada and the US, SmartCourier returns
- [CBSA: Importing by mail or courier](https://www.cbsa-asfc.gc.ca/import/postal-postale/dtytx-drttx-eng.html) – 5% GST, CAN$20 goods and CAN$60 gift exemptions, counter tariffs on certain US goods
- [Universal Parcel Scraper: Apple Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/apple-express) – `^APPL\d{13}$`, `^102\d{10}$`, 8–9 digit order & `CACAINIAO` references, `track.appleexpress.com`/`goapple`/`sprintstar.ca` link rules, direct API adapter, status wordings, notice rows, ET/PT clocks and expected delivery
:::
