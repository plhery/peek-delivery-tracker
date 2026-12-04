---
title: Neighbour Express tracking: Canada delivery, returns & help
description: Track a Neighbour Express parcel or NR return in Canada: tracking links, status meanings, 48h delivery, 1-3 week refund timeline and 1-800-683-5708.
slug: neighbour-express-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a **Neighbour Express** last-mile delivery or e-commerce return in Canada by pasting your `neighbourexpress.com` tracking link — or your shipment or `NR` return reference — into the box above. Founded in 2021 and based in Richmond, British Columbia, Neighbour Express operates more than 100 Neighbour Express Point community pickup and drop-off stations across Canada (expanding to 15 major cities including Montreal, Calgary, Edmonton, Ottawa, Winnipeg and Victoria), handling e-commerce last-mile delivery and integrated parcel returns. You can check a shipment at [neighbourexpress.com/track](https://neighbourexpress.com/track) or follow it in Peek with automatic updates.

## Neighbour Express tracking number: what it looks like

Neighbour Express tracks two types of 6- to 40-character alphanumeric references: **return labels** (beginning with `NR`, or `N` with `R` as the 6th character) and **shipment references** (all other order/package codes), plus direct `neighbourexpress.com` / `neighbourexpress.ca` links. With invented characters:

| Input | What it is |
| --- | --- |
| `https://neighbourexpress.com/track?no=NR4829173605` | Full Neighbour Express tracking URL (`neighbourexpress.com/track?no=…` or `neighbourexpress.ca/track?trackingNumber=…`): Peek selects Neighbour Express straight away and extracts the reference automatically. |
| `NR4829173605` | Return label starting with `NR` (or `NxxxxR…`): because bare alphanumeric codes overlap with other carriers, paste it into Peek, tap "Change" and choose Neighbour Express. |
| Shipment reference (6–40 letters/digits) | Outbound e-commerce delivery reference: paste it into Peek, tap "Change" (or "Change carrier") and choose Neighbour Express. |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** For deliveries, your online retailer sends the Neighbour Express tracking link or number in your dispatch email; for free returns, the return portal generates a printable label starting with `NR` once your return request is submitted. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Neighbour Express tracking statuses explained

Neighbour Express's tracking API returns English status milestones with numeric status codes (`1`, `2`, `3`, `4`, `10`, `100`, `203`, `900`), city/province locations (on shipment routes) and explicit UTC offsets. Peek maps each code to a standard stage:

| Neighbour Express shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Label Created` (`1`) / `shipment data generated in NB system` (`100`) | Shipper submitted electronic parcel or return data; Neighbour Express does not physically hold the parcel yet. | "Label created" |
| `Shipment received by NB Store` (`2`) | Parcel scanned in at a Neighbour Express partner store or drop-off point. | "Received by carrier" |
| `In Transit` (`3`) / `Arrive warehouse` (`4`) | Moving through Neighbour Express's transit network or arrived at its sorting/return warehouse. | "In transit" |
| `Delivered` (`10` / code `203` or `900`) | Delivered to the recipient address or completed at the return warehouse. | "Delivered" |

**Times and omitted details.** Neighbour Express supplies explicit UTC offsets (such as `UTC-05:00` or `UTC-08:00`) which Peek preserves alongside Canadian cities/provinces (`City, Province, Canada`). To protect privacy, Peek omits recipient details, street addresses, free-form notes, delivery photos and signatures; Neighbour Express provides no expected delivery date.

## Delivery services, PUDO stations and return refund timelines

According to Neighbour Express's [homepage](https://neighbourexpress.com/), [About Us](https://neighbourexpress.com/about-neighbour-express), [Shipping Service](https://neighbourexpress.com/shipping-service) and [Free Return Service](https://neighbourexpress.com/free-return-service) pages:

- **Three Canadian delivery tiers:** **Last-Mile Delivery** for small air-freight packages (**5–25 kg**), targeting sorting, labelling and initial delivery **within 48 hours** of warehouse arrival (with online tracking, SMS notifications, POD photos and redelivery on failure, plus warehouse/station self-pickup, scheduled delivery and signature options); **M/L Parcel Delivery** by truck (**25–68 kg**); and **LTL Truck Delivery** (**over 68 kg**, including oversized items).
- **100+ community pickup & drop-off stations:** Founded in 2021, Neighbour Express operates 100+ Neighbour Express Point community stations with expansion across 15 major Canadian cities including Montreal, Calgary, Edmonton, Ottawa, Winnipeg and Victoria.
- **Free Return Service (`NR` labels) & refund timing:** Print your `NR` return label, stick it on the box and drop it off at a nearby Neighbour Express store ([neighbourexpress.com/find_a_location](https://neighbourexpress.com/find_a_location)). Neighbour Express's Return Q&A states it takes **3–5 working days** for the courier to deliver your return to the warehouse, plus **2–3 working days** for warehouse inspection and uploading proof photos to the seller — and **1 to 3 weeks** overall for the seller to issue your refund. Parcels returned **without** a shipping label or tracking number cannot be matched for a refund.

## Neighbour Express parcel not found, stuck or delayed refund

- **Tracking number not found.** Neighbour Express's Q&A advises refreshing the page first and contacting the vendor if the number still does not appear; verify you dropped off the parcel with its printed `NR` barcode attached.
- **No update after dropping off a return at a PUDO store.** Neighbour Express's support FAQ says a return typically reaches its warehouse **5–8 business days** after drop-off; if a return dropped off more than a week ago still shows no update, submit a Support Ticket. See [why tracking stops updating](guide:tracking-not-updating).
- **Refund delayed or parcel missing.** Neighbour Express states it handles logistics and inspection photos only — **product and refund questions go to your vendor** (normal refund turnaround is 1–3 weeks). For lost or misdelivered parcels, submit a Support Ticket at [neighbourexpress.com/support](https://neighbourexpress.com/support) with your tracking number and contact the seller. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel) and [lost parcels](guide:lost-parcel).

## Neighbour Express contact number and customer service

As read on 28 November 2026, Neighbour Express's [homepage](https://neighbourexpress.com/) and [Support](https://neighbourexpress.com/support) pages list:

- **Toll-free phone (Canada):** `1-800-683-5708`.
- **Customer service email:** `NBSERVICE@neighbourexpress.com`.
- **Online Support Ticket & FAQs:** [neighbourexpress.com/support](https://neighbourexpress.com/support) (select Contact Reason, Details, Tracking Number, Province/City and optional attachment).
- **Official tracker & drop-off locator:** [neighbourexpress.com/track](https://neighbourexpress.com/track) and [neighbourexpress.com/find_a_location](https://neighbourexpress.com/find_a_location).
- **Headquarters:** Richmond, BC V6V 1K4, Canada.

## Track a Neighbour Express parcel with Peek

- **A Neighbour Express tracking link:** Paste a `neighbourexpress.com/track?no=…` or `neighbourexpress.ca/track?trackingNumber=…` link (for example `https://neighbourexpress.com/track?no=NR4829173605`, invented) into [Peek](/). Peek selects Neighbour Express straight away and extracts the reference automatically.
- **A bare `NR` return code or shipment reference:** Paste it into Peek; because bare alphanumeric references overlap with other carriers, Peek shows "Checking tracking services…". Tap "Change" (or "Change carrier" on the parcel screen) and choose **Neighbour Express**.

Peek queries Neighbour Express directly and displays the stage ("Label created", "Received by carrier", "In transit", "Delivered"), up to 100 scan events with explicit UTC offsets and Canadian cities/provinces, and delivery timestamp once delivered — omitting recipient names, street addresses, notes, delivery photos and signatures. Neighbour Express supplies no expected delivery date. Tap "Open the Neighbour Express website" to open your shipment on `neighbourexpress.com/track`, or "Get help from Neighbour Express" to open Neighbour Express's support page.

While Neighbour Express has no scans for your reference yet, Peek shows "Waiting for Neighbour Express" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks outbound shipments directly over HTTP and `NR` return labels through a browser session — up to every 10 minutes while you have the parcel open or on delivery day with notifications on (while Neighbour Express's own tracker answers, every 2 minutes when out for delivery today from 06:00 on the carrier's clock on direct HTTP, or every 5 minutes while lookups open a browser), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When only tracking services answer, it checks hourly, every 3 hours once a day passes without a new scan, and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Neighbour Express yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot issue return refunds, book pickups or open support tickets.

## Questions about Neighbour Express tracking

### What is Neighbour Express?

Founded in 2021 and based in Richmond, BC, Neighbour Express is a Canadian last-mile parcel delivery and e-commerce return network operating 100+ community pickup/drop-off stations across major Canadian cities.

### Why does my Neighbour Express return tracking number start with `NR`?

`NR` (or `N` with `R` as the 6th character) identifies a Neighbour Express **return label** generated when you request a return through an online seller. Stick the printed label onto the box before dropping it off at a Neighbour Express partner store.

### How long does a Neighbour Express delivery or return take?

For small air-freight deliveries (5–25 kg), Neighbour Express aims to sort and attempt initial delivery **within 48 hours** of warehouse arrival. For returns, expect **3–5 working days** from drop-off to the warehouse, **2–3 working days** for warehouse inspection, and **1–3 weeks** overall for the seller to issue your refund.

### Why haven't I received my refund after dropping off a Neighbour Express return?

Neighbour Express handles return transport, warehouse inspection and uploading proof photos to your seller; the **vendor** issues the refund (normally within 1–3 weeks). Also note that returns dropped off without a printed label or tracking number cannot be processed for refund.

### How do I contact Neighbour Express in Canada?

Call toll-free `1-800-683-5708`, email `NBSERVICE@neighbourexpress.com`, or submit a Support Ticket with your tracking number at [neighbourexpress.com/support](https://neighbourexpress.com/support).

:::sources
- [Neighbour Express: Home & About Us](https://neighbourexpress.com/about-neighbour-express) – founded 2021 in Richmond, BC V6V 1K4, 100+ community stations across major Canadian cities, 5–25 kg (48h warehouse-to-delivery target), 25–68 kg M/L parcel & >68 kg LTL tiers
- [Neighbour Express: Free Return Service](https://neighbourexpress.com/free-return-service) – `NR` return label workflow, 3–5 working days to warehouse, 2–3 working days warehouse check & photo upload, 1–3 week seller refund timeline, label requirement
- [Neighbour Express: Support & Track](https://neighbourexpress.com/support) – toll-free `1-800-683-5708`, `NBSERVICE@neighbourexpress.com`, Support Ticket form, FAQ (5–8 business days from drop-off to the warehouse, a Support Ticket after a week without updates)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `neighbour-express` adapter (direct HTTP for outbound shipments, browser session for `NR`/`NxxxxR` returns), empty `detectionRules`, `neighbourexpress.{com,ca}/track` (`no` and `trackingNumber` params) link rule, status codes (`1`/`2`/`3`/`4`/`10`/`100`/`203`/`900`), explicit UTC offsets and omitted PII/POD fields
:::
