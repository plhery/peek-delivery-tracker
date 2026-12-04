---
title: Precision Deliveries tracking: ASL numbers, statuses, help
description: Track a Precision Deliveries (Fastfrate Group) parcel in Canada: ASL numbers, status meanings, 7-day delivery, hubs and 1-877-827-5070.
slug: precision-deliveries-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a Precision Deliveries parcel across Canada by pasting its `ASL` tracking number (or `track.precisiondeliveries.com` link) into the box above. Operating as part of Consolidated Fastfrate Inc. (**Fastfrate Group**, headquartered in Woodbridge, Ontario), Precision Deliveries handles more than 110,000 packages daily across Canada with over 1,000 drivers delivering B2B and B2C e-commerce orders seven days a week. You can look up a shipment on [track.precisiondeliveries.com](https://track.precisiondeliveries.com/) or follow it in Peek with automatic updates.

## Precision Deliveries tracking number: what it looks like

Precision Deliveries parcel IDs commonly start with `ASL` followed by ten digits (13 characters total), and its tracker also accepts other 3-letter + digit + 9-to-20 alphanumeric parcel IDs. With invented characters:

| Number | What it is |
| --- | --- |
| `ASL4829173605` | `ASL` followed by ten digits (13 characters total): Precision Deliveries' standard parcel ID format. Peek detects Precision Deliveries straight away. |
| `ASL48291736` | Only eight digits after `ASL`: too short for a Precision Deliveries parcel ID. Check your dispatch email for missing digits. |
| `https://track.precisiondeliveries.com/ASL4829173605` | Full Precision Deliveries tracking link: Peek selects Precision Deliveries straight away and extracts the parcel ID automatically. |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** The retailer or marketplace dispatch email (such as an Amazon or Shopify store shipping across Canada) sends your `ASL` tracking number or `track.precisiondeliveries.com` link when the order is manifested. If you don't have a number yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Precision Deliveries tracking statuses explained

Precision Deliveries uses structured EDI scan codes (including dedicated Amazon codes such as `AMZ_INBOUND_X4_NS` and `AMZ_DELIVERY_D1_SP`) with English descriptions (and French equivalents such as `Reçu au Terminal` and `Départ pour Livraison` on French views). Peek reads Precision's API directly and maps each code to a standard stage:

| Precision Deliveries shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Manifest Scan` (code `1`) | Electronic manifest sent by the shipper; Precision has not physically scanned the parcel yet. | "Label created" |
| `First Mile Inbound` (`INBOUND_RCVD`) | Collected from the shipping platform's first-mile pickup before terminal check-in. | "Received by carrier" |
| `Received at Terminal` (`X4NS1` / `AMZ_INBOUND_X4_NS`) | First physical scan inside a Precision Deliveries sorting terminal. | "Received by carrier" |
| `Out for Delivery` (`AMNS1` / `AMZ_OUTBOUND_OD_NS`) | Loaded onto a local driver's route for final delivery today. | "Out for delivery" |
| `Delivered - Mailroom/Mailbox` (`D1NS2` / `AMZ_DELIVERY_D1_LX`) | Delivered to your building's mailroom or mailbox. | "Delivered" |
| `Delivered - Safe location` (`AMZ_DELIVERY_D1_SP`) | Left in a safe location at your delivery address. | "Delivered" |

Other `D1` delivery codes (`D1NS1`, `D1NS4`–`D1NS6`, `AMZ_DELIVERY_D1_*`) also map to "Delivered".

**Times.** When Precision supplies both UTC and local scan timestamps with a valid Canadian offset, Peek preserves that exact Canadian time zone; where only one wall clock appears (such as on a manifest row), Peek keeps the local wall clock.

## Delivery network, 7-day coverage and services in Canada

According to Precision Deliveries' [homepage](https://precisiondeliveries.com/), [About Us](https://precisiondeliveries.com/about/), [Ecommerce Final Mile](https://precisiondeliveries.com/freight-solutions/final-mile-shipping/ecommerce-final-mile/) and [Expedited Parcel](https://precisiondeliveries.com/freight-solutions/final-mile-shipping/expedited-parcel-and-packages/) pages:

- **7-day B2B and B2C delivery:** Precision operates over 1,000 drivers delivering more than 110,000 packages a day across urban and rural Canadian markets, seven days a week (reporting 99.25% on-time performance), alongside same-day and next-day expedited parcel options, big-and-bulky deliveries and palletized freight.
- **Canadian hub network:** Listed hubs include Barrie, Hamilton, London, Oakville, Orillia, Gloucester (Ottawa), Pickering and Windsor in Ontario; Montreal and Saint-Augustin-de-Desmaures in Quebec; and Winnipeg in Manitoba — backed by Fastfrate Group's national LTL, intermodal, warehousing and cross-border network.
- **Proof of delivery:** Drivers capture proof of delivery at drop-off; for privacy, Peek omits proof-of-delivery photos and GPS coordinates, which remain on Precision's portal and with the merchant.

## Precision Deliveries parcel stuck, delayed or missing

- **Not found (`No Shipment Found`).** Precision Deliveries has no shipment record under that parcel ID yet. Verify the characters (for example `ASL` followed by ten digits) with the seller, or check again later.
- **Stuck on `Manifest Scan`.** The retailer created the shipping manifest, but Precision Deliveries has not scanned the parcel into a terminal yet. Contact the seller if no `First Mile Inbound` or `Received at Terminal` scan follows.
- **No updates after `Received at Terminal`.** Line-haul transfers between Canadian hubs or peak-season volumes can create short pauses before `Out for Delivery`. See [why tracking stops updating](guide:tracking-not-updating).
- **Marked `Delivered - Safe location` or `Delivered - Mailroom/Mailbox` but not found.** Check porches, side doors, parcel rooms, building lobbies and mailboxes first, then check Precision's tracking page and contact the retailer for a replacement or refund. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel) and [lost parcels](guide:lost-parcel).

## Precision Deliveries contact number and customer service

As read on 28 November 2026, Precision Deliveries' [Contact](https://precisiondeliveries.com/contact/) page lists:

- **Toll-free hub phone (Canada):** `1-877-827-5070` (listed for Barrie, Hamilton, London, Montreal, Orillia, Ottawa/Gloucester, Pickering, Saint-Augustin-de-Desmaures, Windsor and Winnipeg hubs; Oakville hub direct line `905-829-3242`).
- **Online support form:** [precisiondeliveries.com/contact/](https://precisiondeliveries.com/contact/) — choose "Customer Support" or "Service Issue", select "Final Mile Courier" and enter your tracking number.
- **Official tracker:** [track.precisiondeliveries.com](https://track.precisiondeliveries.com/).
- **Corporate headquarters:** 9701 Highway 50, Woodbridge, Ontario, Canada L4H 2G4 (Consolidated Fastfrate Inc.).

For online orders (such as Amazon or Shopify purchases), contact the retailer first for address corrections, replacements or refunds.

## Track a Precision Deliveries parcel with Peek

- **An `ASL` tracking number:** Paste your 13-character code (for example `ASL4829173605`, invented) into [Peek](/). Peek shows "Detected carrier" for Precision Deliveries straight away and queries Precision directly.
- **A Precision tracking link:** Pasting a `track.precisiondeliveries.com/<number>` link selects Precision Deliveries immediately.
- **Another Precision parcel ID:** For non-`ASL` parcel IDs (three letters, a digit and nine or more letters/digits), tap "Change" (or "Change carrier") and choose Precision Deliveries (searching `ASL Distribution` also finds it).

Peek queries Precision Deliveries' API directly and displays the stage ("Label created", "Received by carrier", "In transit", "Out for delivery", "Delivered"), up to 100 scan events, the expected delivery date (`edd`) while the parcel is open, and delivery time once delivered. To protect privacy, Peek omits recipient and shipper details, driver/route fields, GPS coordinates and proof-of-delivery photos. Tap "Open the Precision Deliveries website" to view the shipment on `track.precisiondeliveries.com`, or "Get help from Precision Deliveries" to open Precision's contact page.

While Precision has no scans for your parcel ID yet, Peek shows "Waiting for Precision Deliveries" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, while Precision Deliveries' own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Precision Deliveries yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot redirect deliveries or file claims with Precision.

## Questions about Precision Deliveries tracking

### What is Precision Deliveries (and why does my tracking number start with `ASL`)?

Precision Deliveries is part of Canada's Fastfrate Group, which also runs **ASL Distribution Services**, a warehousing and fulfillment company; Precision's standard parcel tracking numbers start with `ASL` followed by ten digits.

### Does Precision Deliveries deliver on weekends?

Yes — Precision Deliveries states on its website that over 1,000 drivers deliver B2B and B2C packages **7 days a week** across Canada.

### What does `Manifest Scan` mean on Precision Deliveries tracking?

`Manifest Scan` means the shipper sent electronic parcel details to Precision Deliveries, but the physical parcel has not yet been scanned at a Precision terminal (`First Mile Inbound` or `Received at Terminal`).

### What does `Delivered - Mailroom/Mailbox` or `Delivered - Safe location` mean?

The driver completed delivery to your building's mailroom or mailbox (`D1NS2` / `AMZ_DELIVERY_D1_LX`) or a safe spot at your address (`AMZ_DELIVERY_D1_SP`). Check those areas and view the proof-of-delivery details on `track.precisiondeliveries.com` or contact the retailer if you still cannot locate the parcel.

### How do I contact Precision Deliveries in Canada?

Call `1-877-827-5070` (Oakville hub `905-829-3242`) or submit a support message with your tracking number at [precisiondeliveries.com/contact/](https://precisiondeliveries.com/contact/). For retail purchases, contact the online store first.

:::sources
- [Precision Deliveries: Home & About Us](https://precisiondeliveries.com/about/) – part of Consolidated Fastfrate Inc. (Fastfrate Group), 110,000+ packages daily across Canada, 1,000+ drivers delivering 7 days a week, 99.25% on-time performance, Woodbridge ON headquarters
- [Precision Deliveries: Ecommerce & Expedited Parcel](https://precisiondeliveries.com/freight-solutions/final-mile-shipping/ecommerce-final-mile/) – final-mile e-commerce delivery, same-day/next-day options, real-time tracking and POD capture
- [Precision Deliveries: Contact](https://precisiondeliveries.com/contact/) – Canadian hub locations across ON, QC and MB, toll-free `1-877-827-5070`, Oakville `905-829-3242`, online Customer Support / Service Issue form
- [Precision Deliveries: Tracking](https://track.precisiondeliveries.com/) – `No Shipment Found` for a parcel ID it has no record of
- [ASL Distribution Services](https://asldistribution.com/) – Fastfrate Group's warehousing and fulfillment company
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^ASL\d{10}$` detection rule, `track.precisiondeliveries.com/<number>` link rule, EDI & Amazon scan code mapping, expected delivery date (`edd`), Canadian time-zone offset parsing and excluded PII/POD/GPS fields
:::
