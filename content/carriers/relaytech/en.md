---
title: Relay tracking: RELR numbers, postcode, Pitstops and help
description: Track a Relay UK parcel with your RELR tracking ID and postcode: status meanings, neighbourhood Pitstop collection, delivery reattempts and support contact.
slug: relay-tracking
published: 2026-11-28
updated: 2026-12-14
---

Track a Relay UK parcel by pasting its `RELR` tracking ID and UK delivery postcode into the box above. Relay (Relay Technology) is a UK hyperlocal e-commerce delivery network partnering with retailers such as ASOS, THG and WanB, routing orders through neighbourhood **Pitstops** (local shops) for home delivery, Pick-Up Drop-Off (PUDO) collection and label-free returns. Relay only releases shipment details when your tracking ID is paired with the matching delivery postcode — either on [relaytech.co/track-order](https://www.relaytech.co/track-order) or inside Peek.

## Relay tracking number: what it looks like

Relay UK tracking IDs start with `RELR` followed by eight uppercase letters or digits (12 characters total). With invented characters:

| Number | What it is |
| --- | --- |
| `RELR4829K7M4` | `RELR` followed by eight letters or digits (12 characters): Relay's standard format. Peek detects Relay immediately and asks for your UK delivery postcode. |
| `RELR4829K7M` | Only 11 characters: one character short of a Relay tracking ID. Check the retailer's dispatch email for a missing letter or digit. |

Spaces, dashes and lower case don't matter when you paste the tracking ID into Peek.

**Delivery postcode required.** Both Relay's own tracking page and Peek's direct connection to Relay require the UK delivery postcode (for example `SW1A 1AA`) alongside the `RELR` code. Relay returns a not-found response for both unknown IDs and mismatched postcodes, so verify that you entered the exact delivery postcode from your order. If you don't have your `RELR` code yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Relay tracking statuses explained

Relay's tracking feed reports internal event slugs, which Peek turns into readable English phrases (and maps to standard stages):

| Relay shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Order created` / `Awaiting parcel drop off` | Shipment details registered; Relay is waiting to receive the parcel. | "Label created" |
| `Received at pitstop` | Parcel scanned in at a neighbourhood Relay Pitstop. | "Received by carrier" |
| `Received from shipper` / `Entered relay network` / `Processed at gateway` | Handed over by the retailer and processed through Relay's UK gateway. | "In transit" |
| `Driver collected parcel from pitstop` / `Scheduled` / `Preparing customer collection` | Moving between Pitstops or scheduled for local delivery or shop collection. | "In transit" |
| `Out for delivery` | With your local Relay courier for delivery today (Peek also shows Relay's estimated arrival window when provided). | "Out for delivery" |
| `Awaiting customer collection` | Ready for you to collect at the named Relay Pitstop (Peek shows the Pitstop name and address). | "Ready for pickup" |
| `Delivery failed will reattempt` / `Reattempting delivery` | Delivery was missed; Relay is scheduling another attempt. | "Delivery attempted" |
| `Delivered` / `Collected by customer` | Delivered to your address or collected from the Pitstop. | "Delivered" |
| `Manifested not received` / `Cancelled` / `Lost in transit` / `Discarded` / `Rts failed` | Shipment exception, cancellation, missing parcel or failed return — contact the retailer. | "Needs attention" |
| `Return to sender pending` / `Returning to sender` / `Customer rejected rts pending` / `Hsc received rts parcel` / `Rts parcel dispatched` | Parcel is being returned to the sender. | "Returned to sender" |

Delay notices (`Delayed`, `Customer collection delayed`) appear in the timeline without changing the parcel's current stage.

**Times.** Scan timestamps that include a UTC offset keep that exact offset; timestamps without an offset stay on the local wall clock shown by Relay.

## How Relay works: Pitstops, safe places and delivery rules

According to Relay's [Track Order](https://www.relaytech.co/track-order), [Pitstops](https://www.relaytech.co/pitstops), [Retailers](https://www.relaytech.co/retailers) and [About](https://www.relaytech.co/about) pages:

- **Neighbourhood Pitstops:** Instead of traditional hub-and-spoke depots, Relay routes parcels through local shops open at least 10 hours a day, six days a week (Monday to Saturday) with CCTV, supporting next-day and standard home delivery, local PUDO collections and label-free returns.
- **Delivery attempts:** Relay attempts delivery **at least two times** before returning a parcel to the sender.
- **Not going to be home (safe place):** Open Relay's tracking portal at [relaytech.co/track-order](https://www.relaytech.co/track-order) with your Tracking ID and postcode and use the **Order Update** section to add safe place instructions. Relay's own portal also displays live courier location, ETA and stops away on delivery day.
- **Address or delivery date changes:** Relay states that it **cannot** change the delivery date or delivery address once it has received the parcel. Contact the sender/retailer directly to cancel the order or arrange an updated address. See [changing your delivery address](guide:change-delivery-address).

## Relay parcel delayed, damaged or missing

- **Not found with your postcode.** Double-check both the 12-character `RELR` ID and the exact delivery postcode on your order.
- **Delayed or quiet tracking.** If your parcel shows `Delayed` or stops moving for several days, see [why tracking stops updating](guide:tracking-not-updating). Relay advises contacting the **sender/retailer** directly so Relay can investigate with them.
- **Damaged, missing or marked delivered but not received.** Check any safe place you added in Relay's Order Update panel and ask neighbours first, then contact the retailer directly for a replacement or refund. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel), [missed delivery](guide:missed-delivery) and [returned to sender](guide:returned-to-sender).

## Relay customer service and contact

As read on relaytech.co on 14 December 2026, Relay's [Track Order](https://www.relaytech.co/track-order), [Order Tracking Contact Form](https://www.relaytech.co/track-order-contact-form) and [Contact](https://www.relaytech.co/contact) pages list:

- **Recipient order-tracking contact form:** [relaytech.co/track-order-contact-form](https://www.relaytech.co/track-order-contact-form).
- **Support email:** support@relaytech.co (business enquiries: [relaytech.co/contact](https://www.relaytech.co/contact)).
- **Official tracker (ID + postcode):** [relaytech.co/track-order](https://www.relaytech.co/track-order).

For delayed, damaged, missing or misaddressed orders, Relay directs recipients to contact the retailer/sender first so the merchant can raise the investigation with Relay.

## Track a Relay parcel with Peek

- **Paste your `RELR` number:** Paste your 12-character code (for example `RELR4829K7M4`, invented) into [Peek](/). Peek shows "Detected carrier" for Relay immediately and opens the "Delivery postcode" field with the note "Relay shows the parcel only with the delivery postcode."
- **Add your UK delivery postcode:** Enter your delivery postcode (for example `SW1A 1AA`) when adding the parcel. If you leave it blank, Peek asks tracking services meanwhile and the parcel page says "Relay needs the delivery postcode to find this parcel." with "Add postcode".

Peek reads Relay's tracker directly with your `RELR` code and postcode and displays the stage ("Label created", "Received by carrier", "In transit", "Out for delivery", "Ready for pickup", "Delivery attempted", "Delivered", "Needs attention", "Returned to sender"), its scan history, the estimated arrival window when Relay provides one, and the Pitstop pickup point name and address for shop collections. Times are shown in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name. Because Relay's tracking page needs both your ID and postcode entered by hand, Peek does not show an "Open the Relay website" button; visit [relaytech.co/track-order](https://www.relaytech.co/track-order) to add safe-place instructions or, on delivery day, see the courier's live location and how many stops away it is. To protect privacy, Peek does not display street-level recipient addresses (using only the destination town on your private map) and leaves out live GPS coordinates, safe-place or door codes, courier notes and proof-of-delivery photos.

While Relay has no scans yet, Peek shows "Waiting for Relay" and keeps checking. Two days after Relay first finds no order under the ID and postcode, Peek shows "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." While a parcel waits for a missing or refused postcode with no answer for a day, Peek checks daily and rechecks straight away as soon as you add or edit the postcode. Once Relay answers, Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on, and hourly otherwise. On the day Relay scans the parcel out for delivery, it checks up to every 2 minutes from 6 a.m. local time while you have it open or notifications are on and Relay's own tracker answers. When no delivery window is given, those checks slow to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

After four days without a new scan while a parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", it also shows "Parcels often go quiet on long flights, at customs or over a weekend." — or, after more than three weeks without updates, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." — alongside a "Get help from Relay" link to Relay's order-tracking contact form. A shipment still on "Label created" gets neither note nor link: after 24 hours without a handover scan, Peek says "The sender hasn’t handed it to Relay yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot add safe-place instructions or redirect your delivery.

## Questions about Relay tracking

### What is Relay delivery in the UK?

Relay (Relay Technology) is a UK e-commerce delivery network working with retailers including ASOS, THG and WanB. Instead of hub-and-spoke depots, it uses neighbourhood **Pitstops** (local shops) for home deliveries, PUDO collections and label-free returns.

### Why do I need my postcode to track a Relay parcel?

Relay's tracking service only returns shipment details when the `RELR` tracking ID is paired with the exact UK delivery postcode. Without a matching postcode, Relay returns no parcel data.

### How many times will Relay try to deliver my parcel?

According to Relay's tracking FAQ, Relay attempts delivery **at least two times** before returning an undelivered parcel to the sender.

### Can I change my Relay delivery date or address, or leave safe-place instructions?

You can add safe-place instructions through the **Order Update** section on [relaytech.co/track-order](https://www.relaytech.co/track-order), but Relay cannot change the delivery date or delivery address once it has received the parcel — contact the retailer instead.

### How do I contact Relay if my parcel is delayed, damaged or missing?

Relay asks recipients to contact the **sender/retailer** directly for delayed, damaged or missing orders so Relay can investigate with them. You can also reach Relay via [relaytech.co/track-order-contact-form](https://www.relaytech.co/track-order-contact-form) or support@relaytech.co.

:::sources
- [Relay: Home](https://www.relaytech.co/) – UK hyperlocal delivery network, Pitstop model, ASOS / THG / WanB retailer partners
- [Relay: Track Order](https://www.relaytech.co/track-order) – Tracking ID + postcode lookup, Order Update safe place, live ETA/stops away, at least 2 delivery attempts, no date/address changes after receipt, sender-first policy for delayed/damaged/missing parcels
- [Relay: Pitstops](https://www.relaytech.co/pitstops) – neighbourhood local shops open 10+ hours/day, 6+ days/week with CCTV
- [Relay: Retailers](https://www.relaytech.co/retailers) – next-day/standard home delivery, PUDO collection and label-free returns
- [Relay: About](https://www.relaytech.co/about) – Relay Technology overview and founders
- [Relay: Order Tracking Contact Form](https://www.relaytech.co/track-order-contact-form) – recipient support form and support@relaytech.co
- [Relay: Contact](https://www.relaytech.co/contact) – general contact page
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 12-character `RELR` detection rule, optional UK postcode requirement, status slug mapping, arrival window, Pitstop pickup point details, local clocks and excluded GPS/safe-place/photo fields
:::
