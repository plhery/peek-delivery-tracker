---
title: TForce Freight tracking: PRO numbers, statuses and claims
description: Track TForce Freight (formerly UPS Freight) by 9-digit PRO or PARS number: US/Canada LTL status meanings, home delivery appointments, claims and 800-333-7400.
slug: tforce-freight-tracking
published: 2026-11-03
updated: 2026-11-27
---

TForce Freight (formerly UPS Freight) is an LTL freight carrier moving pallets and heavy shipments across the United States, all of Canada and over 600 points in Mexico. Track a delivery with the 9-digit PRO number (or 13-digit `2205` Canadian PARS number) from your shop or shipper in the box above, or look it up by PRO, BOL or PO number on www.tforcefreight.com.

## TForce Freight tracking number: the PRO number

TForce's tracking page looks freight up by PRO number, or by bill of lading (BOL) or purchase order (PO) number with a range of shipping dates. Peek tracks by PRO. With invented digits:

| Number (invented) | What it is |
| --- | --- |
| `482917363` | The PRO: nine digits. The last is a check digit, what's left when the first eight are divided by 7, so it's always 0 to 6. |
| `48291736` | A PRO without its leading 0. TForce's tracker adds the 0, and so does Peek once you pick TForce Freight. |
| `2205482917363` | A PARS number, used by customs brokers for freight into Canada: 2205, then the PRO. Paste it whole: Peek asks TForce by the PRO in it. |

A nine-digit PRO ending in 7, 8 or 9 has a typo. Peek's catalog also knows TForce Freight as UPS Freight and TForce.

**Where to find it.** In the shop's shipping email or on your order page; for freight between businesses, ask the sender. See [how to find your tracking number](guide:find-tracking-number).

**Same shape, other carriers.** Nine digits with the same check digit also fit [TNT](carrier:tnt) and XPO. TForce Logistics (TForce Final Mile), whose numbers start with `TF`, is a separate carrier in Peek. If your email names one of them, pick that carrier. More in [tracking number formats](guide:tracking-number-formats).

## What TForce Freight's tracking statuses mean

TForce's tracker shows a status beside the PRO, such as `In Transit` or `Delivered`, then the history, newest first, each line with the service center's town and state, a date and a time. The lines carry no code: Peek reads their wording. In the order a shipment meets them:

| TForce Freight says | What it means for you | Peek shows |
| --- | --- | --- |
| `SHIPMENT HAS BEEN PICKED-UP.` | The driver has collected the freight from the shipper. | "Received by carrier" |
| `SHIPMENT IS AT A TFORCE FREIGHT LOCATION` | It's at the service center on the shipper's side. | "In transit" |
| `DEPARTURE` | It has left a service center. | "In transit" |
| `SHIPMENT HAS ARRIVED AT A SERVICE CENTER.` | It has reached a service center on the way, or the one that delivers to you. | "In transit" |
| `SENT EMAIL. TFORCE FREIGHT IS ATTEMPTING TO OBTAIN APPOINTMENT INFORMATION` | TForce has emailed the consignee, whoever receives the freight, to set a delivery appointment. Answer it. | "In transit" |
| `A DELIVERY APPOINTMENT HAS BEEN SCHEDULED WITH THE CONSIGNEE.` | A delivery day is agreed. This line is sometimes recorded after the delivery. | "In transit" |
| `OUT FOR DELIVERY` | It's on the truck for delivery. | "Out for delivery" |
| `Shipment not delivered. Delivery attempted after normal business hours. Tforce will attempt delivery on next business day we service this area.` | Not delivered on this run. Any line starting `Shipment not delivered.` reads this way, with the reason after it. | "Delivery attempted" |
| `SHIPMENT HAS BEEN DELIVERED TO THE CONSIGNEE.` | Delivered. TForce's page shows who signed. | "Delivered" |

A `Delivered` status beside the PRO always shows as "Delivered"; otherwise the newest line Peek can read decides, and other lines show as TForce writes them. TForce's tracking page can also email you updates. More in [tracking statuses explained](guide:tracking-statuses).

## How TForce Freight delivers

TForce carries the freight to the service center that serves you, then delivers it by truck. Its tracker gives an estimated delivery day, which Peek keeps until the freight is delivered or the day has passed. Peek's code hands the shipment over to no other carrier.

TForce's rules tariff (LTL Rules Tariff UPGF 102-T, effective 17 August 2026) sets out how delivery works:

- **Homes.** Where its trucks may legally go, TForce must first agree the date and approximate time with you or the shipper. A business run from a home counts as a home. It delivers to the ground-floor entrance, garage entrance or carport, or you collect the freight at its terminal. Home delivery is an extra service with its own charge, billed to whoever ordered it or pays the freight.
- **At the truck.** Delivery means unloading next to the truck. Inside delivery and a lift gate cost extra: ask whoever booked the freight whether they're included.
- **Arrival notice.** When the shipping papers ask for one, TForce notifies the consignee by the next business day after the freight reaches the delivering service center, normally by phone or email.
- **Not delivered.** If the freight is refused or the consignee can't be found, TForce tells the shipper it's in storage, and storage charges can apply. A new attempt is charged unless you collect the freight at the service center; at a home, only if you missed an agreed date.

**Into Canada.** As TForce's Canada page explains, freight from the US clears customs at the border through a customs broker. Freight that fails to clear there waits in a customs-bonded warehouse at destination, and storage charges apply. The importer of record pays the broker's fee, duties and taxes.

## TForce Freight shipment not found, late, damaged or lost

**Not found.** For a PRO it doesn't know, TForce's tracker shows `Not Available` and `Please check ProNumber` with the number. Peek then shows "Waiting for TForce Freight" if you filed the shipment under TForce Freight, "No tracking history yet" if not, and asks again later. Check each digit, and ask the shipper whether TForce has the freight yet.

**A digit is wrong.** A PRO whose last digit fails the check isn't TForce's, and Peek never asks TForce about it. If you pick TForce Freight anyway, Peek says it "doesn’t issue numbers like this one", and the shipment shows "Check the tracking number".

**Not updating.** After four days without a new line, a shipment showing "Received by carrier" or "In transit" gets a flag with the day of its latest line ("No tracking update since Mon 12 Oct"), with the note "Parcels often go quiet on long flights, at customs or over a weekend." and a "Get help from TForce Freight" link. Ask the shop or the shipper. See [tracking that isn't updating](guide:tracking-not-updating).

**Missed delivery.** After a `Shipment not delivered.` line, Peek flags the shipment ("Check the carrier’s next steps"). Call TForce or ask whoever booked the freight to set a new delivery. More in [missed deliveries](guide:missed-delivery).

**Short or damaged at delivery.** TForce's Cargo Claims Information page says to check the freight every time and tell the driver at once:

- Count the pieces against the delivery receipt, and open damaged boxes with the driver.
- Note exactly what's missing or damaged on both your copy and TForce's copy of the delivery receipt.
- Don't refuse the shipment unless the damage has made the goods worthless.
- Ask the Over, Short & Damage (OS&D) person at your local service center to trace missing pieces.

**Damage found later.** Report it within 5 business days of delivery and ask for an inspection, leaving the packing as you found it. An inspection report isn't a claim.

**Filing a claim.** A claim is a written demand for payment by the shipment's owner. For an online order, start with the shop, which holds the booking. TForce's rules:

- File it within nine months of delivery, or of the shipping date if nothing arrived.
- Use TForce's Standard Claim Form or a letter naming the shipment and the amount, with the vendor invoice, freight bill, bill of lading and any repair invoices. Mail or fax it (below), not both.
- TForce acknowledges claims within 30 days. Its liability is limited to $25.00 per pound per package, less for some goods, unless the shipper bought extra coverage on the bill of lading.

If tracking says delivered and nothing came, see [delivered but not received](guide:delivered-not-received). More in [damaged parcels](guide:damaged-parcel) and [lost parcels](guide:lost-parcel).

## TForce Freight customer service and contact

As listed on TForce's pages:

- **Customer Service:** (800) 333-7400, toll-free from the US, Canada, Guam, Puerto Rico and the U.S. Virgin Islands, for tracking, proof of delivery and problems. From elsewhere: (804) 231-8555.
- **Email:** the Email TForce Freight Customer Support form, linked from TForce's Contact Us page; it has a field for the PRO.
- **Claims Department:** (888) 653-9720, for a claim's status. Claims go to Claims Processing, TForce Freight, PO Box 1216, Richmond, VA 23218, or by fax to (866) 580-1944.
- **Your service center:** the Service Center Directory, under Service Information on www.tforcefreight.com.

The shop or the sending business is often quicker: they hold the booking with TForce.

TForce's pages quoted here, all on www.tforcefreight.com: Tracking; Fact Sheet; Rules Tariffs, with the LTL Rules Tariff UPGF 102-T; Canada; Cargo Claims Information; Contact Us, with Email TForce Freight Customer Support; Service Information.

## Track a TForce Freight shipment with Peek

A PRO's shape doesn't tell Peek it's TForce's: nine digits fit TNT and XPO too. Paste it all the same: Peek follows more than 4,500 carriers. While "Checking tracking services…" shows, Peek asks all three at once, then DPD Ireland and tracking services if none knows it; if TForce alone has the freight, its name shows with "has this parcel", and if several know it, you choose. For a PARS number, Peek asks TForce together with FAN Courier; for an eight-digit PRO, Peek asks only tracking services. Or press "Change" and pick TForce Freight under "Fits this number", or use "Change carrier" later. A link to TForce's tracker (`proNumbers=`) or the UPS Freight tracker (`TrackProNumber=`) names TForce at once ("Detected carrier").

Peek asks TForce's tracker by the PRO alone. It shows the status, each line with its town and state, the estimated delivery day, the destination country on the shipment's map, the weight in your own units and, only to you, the recipient's town on the map and name under "Recipient"; it leaves out the shipper, the appointment, BOL and PO numbers and the piece count, and gets no proof of delivery. "Open the TForce Freight website" opens your number on TForce's tracker, or for a PARS number the PRO in it. If that tracker can't be reached or asks for a CAPTCHA, Peek asks [tracking services](guide:universal-tracker).

TForce gives each line its service center's local time, with no time zone. Peek reads it on the clock of the line's town, else of its state or province when Peek can tell which one it is (the main clock where there are several), else of a line next to it or of where the freight is going, else on Eastern time, and shows it in your device's time zone.

While you have the shipment open in Peek, or on its delivery day with notifications on, Peek asks TForce directly up to every 10 minutes, and up to every 2 minutes from 6 a.m. on the latest scan's clock (Eastern time by default) on the day TForce scans the freight out for delivery, while TForce's own tracker answers (through tracking services alone, hourly, every 3 hours after a quiet day and up to every 15 minutes on that day). Otherwise, and after two days without news (12 hours while the shipment still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the shipment's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. It can notify you of "Every scan", "Important steps" or "Delivery only". It can't contact TForce, the shop or the shipper for you, or file a claim.

## Questions about TForce Freight tracking

### What is a TForce Freight PRO number and how do I check it?

A TForce Freight PRO number is 9 digits long (sometimes given without a leading `0`), where the last digit is a modulo-7 check digit (always 0 to 6). A 9-digit number ending in 7, 8 or 9 has a typo; Canadian customs shipments may also use a 13-digit PARS number starting with `2205` followed by the PRO.

### Can I track TForce Freight by BOL or PO number instead of a PRO?

Yes, on TForce's own Tracking page on www.tforcefreight.com by supplying a bill of lading (BOL) or purchase order (PO) number with a shipping date range. Peek tracks by PRO (or `2205` PARS) number only.

### How does TForce Freight home (residential) delivery work?

Where its trucks may legally go, TForce first schedules a delivery date and approximate time with you or the shipper, then unloads next to the truck at the ground-floor entrance, garage entrance or carport (or holds it at the terminal for pickup). Residential delivery, inside delivery and lift gate service carry extra charges.

### What is the deadline to report damage or file a TForce Freight claim?

Note visible shortages or damage on both copies of the delivery receipt at handover. Report concealed damage found after delivery within 5 business days for an inspection, and file a written cargo claim within 9 months of delivery (or of the shipping date if nothing arrived).

### What is TForce Freight's customer service and claims phone number?

Call Customer Service toll-free from the US and Canada at (800) 333-7400 ((804) 231-8555 from elsewhere), or call the Claims Department at (888) 653-9720 for claim status.

:::sources
- [Universal Parcel Scraper: TForce Freight](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/tforce-freight) – names, PRO shapes, links, wordings and stages, not-found answer, what Peek keeps, clocks
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – carriers sharing the shape, no hand-off, tracking services as a fallback
:::
