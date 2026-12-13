---
title: Veho tracking: VH numbers, delivery PIN, SMS & help
description: Track a Veho US e-commerce parcel: VH and VEHO label formats, delivery windows, 4-digit PIN rules, photo proof, missed attempts and SMS 68953 support.
slug: veho-tracking
published: 2026-11-29
updated: 2026-12-13
---

Track a **Veho** parcel in the United States by pasting its `VH` tracking ID, `VEHO` label barcode or track.shipveho.com link in the box above. Operated by Veho Tech, Inc. across more than 60 US markets, Veho handles next-day and two-day e-commerce last-mile delivery nearly every day of the year — including weekends and holidays — using its own warehouse network and crowdsourced driver partners. You can check your package on [track.shipveho.com](https://track.shipveho.com/) or track it in Peek to keep live status updates, delivery windows and alerts in one place.

## Veho tracking number: what it looks like

Veho uses a 14-character `VH` tracking ID on consumer tracking links, and also accepts the longer `VEHO` label barcode printed on some boxes. With invented examples:

:::anatomy VH 482917360514
- VH | Veho tracking ID prefix
- 482917360514 | Twelve alphanumeric characters identifying the parcel
:::

| Number or link | What it is | How Peek recognises it |
| --- | --- | --- |
| `VH482917360514` | 14 characters: `VH` followed by 12 uppercase letters or digits. | Low-confidence Veho candidate; Peek checks Veho automatically during browser recognition. |
| `VEHOATL482917360` | 16 characters: `VEHO`, three letters and nine digits (label barcode). | Low-confidence Veho candidate checked automatically during browser recognition; when Veho matches the barcode to its single package, Peek records the canonical `VH` tracking ID. |
| `https://track.shipveho.com/#/trackingid/VH482917360514` | Veho tracking link (`/#/trackingid/…`, `/#/barcode/…` or `?trackingId=…`). | Detected automatically as Veho at high confidence; Peek extracts the tracking code. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek. Dropping a character — such as `VH48291736051` (13 characters) — no longer matches Veho's `VH` format (and instead matches La Poste's low-confidence layout). Veho's own API accepts alphanumeric tokens of 6 to 40 characters for sender barcodes, so if your merchant sent another barcode format, paste it on this page or select **Veho** via "Change".

**Where to find it.** Veho sends your tracking link by SMS, and the original merchant includes the Veho tracking ID in your shipping confirmation email. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Veho tracking statuses mean

Veho's tracking service logs each warehouse, transit and route operation with a facility city/state and an exact timestamp. Peek maps every operation to its standard stages and displays Veho's wording (including the sender's name when Veho supplies it):

| Veho shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `Order info received` (`created`) | Electronic shipment record created before Veho collects the package from the merchant. | "Label created" |
| `Departed <Merchant> facility` (`pickedUpFromClient`) | Collected from the merchant's fulfillment facility. | "Received by carrier" |
| `Package is in transit to a Veho Facility`, `Arrived at Veho facility`, `At Veho facility`, `In transit` | Moving through first-mile line-haul and Veho sorting warehouses. | "In transit" |
| `Out for delivery` (`pickedUpFromVeho`) | Loaded with your Veho driver partner for today's route. | "Out for delivery" |
| `Delivered` (`delivered`) | Delivered to your address; Veho may also send delivery photos on its own tracking page or SMS. | "Delivered" |
| `Delivery issue: Driver could not locate delivery address.` / `…could not access delivery address.` / `…location closed…` / `…delivery was refused` / `…Unable to deliver to military base` / `…issue during delivery` | Driver reached the address but couldn't complete delivery (wrong/missing unit, gate or door code needed, closed office/mailroom, refused, military base or safety issue). | "Delivery attempted" |
| `Delivery issue` (other route issue), `Package delayed`, `Delivery issue: Driver reported damage to the package`, `Delivery issue: Unforeseen weather is impacting the speed of your delivery`, `Returned to Veho facility`, `Transit error`, `Issue with order` | Route delay, weather impact, package damage, misdelivery, cancellation, not received from merchant or return to a Veho facility. | "Needs attention" |
| `Issue with order` (`returnedToClient`) / `Update received` (`returned`) | Being returned to the original merchant after unsuccessful delivery attempts. | "Returned to sender" |

Consumer pickup operations (`outForPickup`, `pickedUpFromConsumer` and related return-collection codes) appear on Veho's guest tracker simply as `Update received` without a stage of their own.

**Scan clocks and delivery windows.** Veho sends explicit timezone-offset timestamps on every scan and delivery window (`startsAt` to `endsAt`), so Peek converts all times accurately to your device's timezone. If Veho marks the order date as `Delayed`, Peek clears any earlier estimated delivery date instead of showing an outdated one.

## Delivery instructions, 4-digit PINs, address changes and claims

According to [Veho's Customers FAQ](https://www.shipveho.com/customers-faq):

- **Delivery instructions and photos:** Add access codes, drop-off notes or a "perfect placement" spot photo via the Veho tracking page, the Veho iOS/Android app or by texting **68953**. Drivers won't enter residences or garages for safety reasons, and Veho notes that fulfilling every instruction can't be guaranteed.
- **No facility pickup or custom time slots:** Veho doesn't offer customer pickup at its warehouses and can't schedule a specific delivery day or time window on request.
- **Address changes and cancellations:** You can update the delivery address for a single shipment on Veho's tracking page or mobile app only within Veho's contracted delivery ZIP codes (not to another market). Permanent address changes and order cancellations must go through the original merchant, and orders can't be cancelled once en route.
- **Deliveries requiring a 4-digit PIN:** Some merchants require in-person handover with a unique **4-digit delivery PIN**. Veho sends the PIN by SMS and email on delivery day once the driver picks up the package, and you can also view it or share it with a trusted person from the logged-in Veho tracking page. Each PIN expires at the end of the delivery route or end of day; Veho makes **up to 2 delivery attempts** before returning an undelivered PIN package to the merchant.
- **Proof of delivery, lost or damaged parcels:** Drivers may take placement photos showing the package and building/house number. If a package is missing after delivery, review the delivery photos, check with your household and text **68953** so Veho can investigate and post the verification for the merchant. Veho doesn't issue refunds or claim payments directly to consumers — all refunds and replacements are handled by the original merchant.

## Veho parcel stuck, not found or missing

- **Not found on Veho.** Double-check every character of your `VH` tracking ID or `VEHO` barcode. Until the merchant's order data reaches Veho, its tracker has no record of the number; if nothing appears after two days, check the shipping confirmation email or ask the merchant to verify the tracking ID.
- **Only `Order info received`.** The merchant created the shipment record electronically, but Veho hasn't collected it from the merchant's facility yet. Ask the merchant if no pickup scan appears after a few days.
- **Delivery issue (`Delivery attempted` or `Package delayed`).** If the driver couldn't access a gate, door code or closed mailroom, add the access code on [track.shipveho.com](https://track.shipveho.com/), in the Veho app or by texting **68953** before the next route attempt. See [why tracking stops updating](guide:tracking-not-updating).
- **Delivered but not received, damaged or returned.** Check Veho's delivery photos and your household first, text **68953** to open a Veho investigation, and contact the merchant for a refund or replacement. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting Veho

As read on [Veho's Customers FAQ](https://www.shipveho.com/customers-faq) on 13 December 2026, Veho handles recipient support by SMS and through its tracking portal and mobile app:

- **Text Support:** Text **68953** (US short code; message and data rates may apply; text `HELP` for help or `STOP` to opt out) to reach a Veho support agent, update instructions or open a missing-package investigation.
- **Tracking portal and mobile app:** Manage delivery instructions, gate codes, eligible address edits and delivery PINs on [track.shipveho.com](https://track.shipveho.com/) or the Veho iOS/Android app.
- **Refunds and replacements:** Contact the original merchant directly — Veho directs all refund, replacement and claim payouts to the seller.

## Tracking Veho with Peek

Peek queries Veho's tracking service directly (with a guest session Veho's tracker page grants in a browser, which serves Peek's lookups for up to an hour) and displays the current stage, full scan history (up to 100 events) with facility city and state, sender name, canonical `VH` tracking ID when you enter a label barcode, estimated delivery date or delivery time window (`startsAt`–`endsAt`) and exact delivery timestamp. Peek does not request your street address, support cases or 4-digit delivery PIN, discards destination address fields and shows no weight or service tier because Veho's guest tracker provides none. Tap "Open the Veho website" to add gate codes or, once signed in, check a delivery PIN on track.shipveho.com.

While Veho doesn't list scans for your number yet, Peek shows "Waiting for Veho" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on — and every 2 minutes once it is out for delivery today (every 5 minutes after a check that had to open a browser for a new Veho guest session), from 6 a.m. on the clock of Veho's newest scan (else the parcel's time zone in Veho's answer, else US Eastern time) or half an hour before Veho's delivery window opens, whichever is later, while Veho's own tracker answers. When Veho gives no delivery window, those checks slow to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Otherwise Peek checks hourly. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes once it is out for delivery today while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", the parcel's page also says "Parcels often go quiet on long flights, at customs or over a weekend." with "Get help from Veho", and after more than three weeks without updates it says "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." with "Get help from Veho". On "Label created", neither quiet note nor the help link appears: after 24 hours with no handover scan, Peek says "The sender hasn’t handed it to Veho yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't add gate codes, view your delivery PIN, change your address or contact Veho for you.

## Questions about Veho tracking

### Can I pick up my package from a Veho warehouse?

No. Veho's Customers FAQ states that Veho does not offer customer package pickup at its facilities.

### Can I reschedule my Veho delivery or choose a specific time window?

No. Veho does not accept requests for a specific delivery day or time slot; you can monitor the live estimated delivery window on track.shipveho.com, in the Veho app or in Peek.

### How does a Veho delivery PIN work?

When a merchant requires in-person delivery, Veho sends a unique **4-digit PIN** by SMS and email on delivery day once the driver picks up your package (and shows it when you sign in on track.shipveho.com). You can share it with a trusted person to receive on your behalf. The PIN expires at the end of the route or day, and after **2 unsuccessful attempts** the package is returned to the merchant.

### Who handles refunds if my Veho package is lost or damaged?

Contact the original merchant. Veho investigates lost or damaged deliveries when you text **68953** and updates the order for merchant review, but Veho does not pay claims or refunds directly to consumers.

### How do I contact Veho customer support?

Text **68953** to connect with Veho Support, or open support from the Veho iOS/Android app or [Veho Customers FAQ](https://www.shipveho.com/customers-faq).

:::sources
- [Veho: Home](https://www.shipveho.com/) – Veho Tech, Inc., next-day and two-day e-commerce delivery nearly every day of the year including weekends and holidays, crowdsourced driver partners
- [Veho: About Us](https://www.shipveho.com/about-us) – warehouse network and crowdsourced driver platform across 60+ US markets
- [Veho: Customers FAQ](https://www.shipveho.com/customers-faq) – SMS support 68953, delivery instructions and no indoor/garage entry, no facility pickup, no custom delivery window requests, in-market address edits, order cancellation rules, photo proof of delivery, merchant-only refunds/claims and 4-digit delivery PIN (2 attempts before return, same-day expiry)
- [Veho: Tracker](https://track.shipveho.com/) – official tracking portal, Veho app (track shipments, edit delivery instructions) and 68953 text support
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `VH` + 12 alphanumeric and `VEHO` + 3 letters + 9 digits browser-recognition rules, `track.shipveho.com` link rules, GraphQL guest query omitting address/support/PIN, operation and delivery-issue status maps, explicit offset timestamps, delivery time windows and `Delayed` withdrawal
:::
