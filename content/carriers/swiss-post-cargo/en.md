---
title: Swiss Post Cargo tracking: statuses, delivery and contact
description: Track a Swiss Post Cargo freight shipment (formerly PostLogistics): barcode or reference lookup, status meanings, delivery to the kerb or ramp and contacts.
slug: swiss-post-cargo-tracking
published: 2026-10-12
updated: 2026-12-24
---

Swiss Post Cargo (formerly PostLogistics, trading under this brand since 1 March 2025) is Swiss Post's freight network for pallets and heavy goods carried by truck across Switzerland, Liechtenstein and abroad. Track the barcode or the reference the sender gave you on `tt.swisspost-cargo.com` or paste it in the box above (ordinary Swiss Post parcels belong on [Swiss Post's page](carrier:swiss-post)). Below: what `Data entry POST` and `Loaded for Delivery` mean, kerbside delivery rules and who to contact.

## Swiss Post Cargo tracking number

Swiss Post Cargo's tracker takes a barcode for one item or a reference from the sender. A reference brings up every barcode in its consignment. The shapes Peek links to Swiss Post Cargo (digits invented):

| Number | What it is |
| --- | --- |
| `00482917365428193648` | 20 digits starting `00`: a pallet or item barcode (an SSCC). The last digit is a check digit. |
| `PL-48291736` | `PL-` and 8 digits: a customer reference. |

Check the shop's emails, then ask the shop. [How to find your tracking number](guide:find-tracking-number) has more places to look. If the tracker finds nothing, check the digits, then ask the sender.

Two kinds of number that aren't tracked as Swiss Post Cargo:

- **Swiss Post parcels:** 18 digits starting `99` (printed `99.00.482917.36542819`) or two letters, nine digits and `CH` (`RR482917367CH`).
- **PostLogistics references** like `48291736-542`: PostLogistics now trades as Swiss Post Cargo, and its old tracker, tracking.postlogistics.ch, no longer opens. Peek tracks these references as PostLogistics.

## Swiss Post Cargo track and trace statuses

Swiss Post Cargo words its scans in English, German, French or Italian. In English, a delivered shipment reads like this:

| Swiss Post Cargo says | What it means for you |
| --- | --- |
| `Data entry POST` | The sender's data has arrived. The goods are not with Swiss Post Cargo yet. |
| `Received warehouse POST` | The goods have reached a Swiss Post Cargo hub or depot, named next to the scan. |
| `Loaded for Delivery` | It's on the delivery truck: out for delivery. |
| `IMAGE` | A delivery photo, listed just before the delivery scan. |
| `DELIVERED SCANNED` | Delivered, in the town shown. |
| `SIGNATURE` | The signature taken at delivery, at the same time as the delivery scan. |

`Data entry POST` is only data: "POST" is part of the wording, and nothing has moved yet. `IMAGE` and `SIGNATURE` are proof that belongs to the delivery, not new events.

## Swiss Post Cargo delivery: when, where and missed deliveries

**When.** Swiss Post's freight brochure says freight is generally delivered on the next working day. In Switzerland and Liechtenstein, places a heavy goods vehicle can reach get it by 17:00 Swiss time on the next working day. Hard-to-reach Alpine valleys and mountain areas (Valais, Ticino and Graubünden) get it by 17:00 on the second working day.

**Where.** As standard, freight goes to the first door on the ground floor, the ramp or the kerb, during business hours, not upstairs. The driver expects access with a pallet truck, and unloading is the recipient's job: a driver who unloads does it on your behalf. The driver asks you to sign to confirm the delivery was correct.

**Extras the sender books.** A notice by phone, email or SMS, a planned delivery, delivery to a floor and a second delivery are extra services, so you get them only if the sender ordered them.

**Missed delivery and pickup.** Swiss Post's freight brochure mentions no pickup points or lockers, and a second delivery is one of the extras above. It doesn't say how long goods wait at a depot or how you can reschedule. Ask the shop, which booked the transport.

## Swiss Post Cargo shipment late, lost or damaged

The shop is Swiss Post Cargo's customer: businesses order its services, so a delay, damage or a missing item goes to the shop first. Report damage to the shop straight away, with photos.

**No update for days.** `Data entry POST` alone means the goods may still be with the sender: ask the shop when it hands them over. [Tracking that isn't updating](guide:tracking-not-updating) explains the usual reasons.

**Delivered but not there.** Look for the `SIGNATURE` and `IMAGE` rows on the tracker, then contact the shop. [Delivered but not received](guide:delivered-not-received) walks through the next steps.

**Suspicious messages.** Swiss Post's phishing page says fake messages in Swiss Post's name arrive by SMS, email, WhatsApp, websites, calls and social media, often about parcels, fees, tracking or personal data.

## Swiss Post Cargo contact number

Swiss Post Cargo works for the shop, so start there: the shop booked the transport. Swiss Post Cargo has no central hotline. Its [contact page](https://www.swisspost-cargo.com/ch-en/help-and-contact) lists Kundenmanagement.cargo@post.ch for freight (business customers only) and, for furniture and appliances from its installation service, +41 58 386 74 74, Monday to Friday 09:00 to 12:00 and 14:00 to 17:00, and aufstellservice@post.ch.

For Swiss Post letters and parcels (not Cargo), Swiss Post's line is +41 848 888 888 (CHF 0.08 a minute from a Swiss landline), Monday to Friday 07:30 to 18:00 and Saturday 08:00 to 12:00, Swiss time.

## Tracking a Swiss Post Cargo shipment with Peek

A 20-digit barcode starting `00` belongs to whoever shipped it, not to one carrier, so [Peek](/) shows "Checking tracking services…" and names Swiss Post Cargo only if Swiss Post Cargo knows the number. A `PL-48291736` reference is asked of Swiss Post Cargo and TNT Italy, whose numbers can take the same shape. For any other reference of 6 to 40 letters and digits, pick Swiss Post Cargo with "Change", or paste a tt.swisspost-cargo.com or apv.swisspost-cargo.com Track & Trace link (`/public/trackandtrace/` followed by the number). A Swiss Post parcel number in such a link is tracked as Swiss Post.

Peek shows the status and the history with the town of each scan on a map, with the delivery time. Times are read on Zurich time and shown in your device's time zone. `Loaded for Delivery` counts as out for delivery. The signature and photo rows fold into the delivery scan, without the picture. Peek has no expected delivery, weight or pickup point.

A reference shared by several shipments is read only while just one of them has scans from the last 60 days; otherwise Swiss Post Cargo doesn't find it (Peek shows "Waiting for Swiss Post Cargo" and, after two days, asks you to check the number), so use the barcode. While you have the shipment open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, or every 2 from 6 a.m. Swiss time on the day Swiss Post Cargo scans the shipment out for delivery, while Swiss Post Cargo's own tracker answers (through tracking services alone, hourly, every 3 hours after a quiet day and up to every 15 minutes on that day), and can notify you of every scan, important steps or delivery day only. Otherwise, and after two days without news (12 hours while the shipment still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the shipment's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

## Questions about Swiss Post Cargo tracking

### What is Swiss Post Cargo?

It is the brand Swiss Post's goods logistics has used since 1 March 2025 (including Swiss Post Cargo CH AG, wholly owned by Swiss Post) for business freight from single pallets to full truckloads in Switzerland, Liechtenstein and abroad.

### Is PostLogistics the same as Swiss Post Cargo?

Yes. PostLogistics now trades as Swiss Post Cargo; its old `tracking.postlogistics.ch` tracker no longer opens, replaced by `tt.swisspost-cargo.com`. Peek still tracks older PostLogistics references like `48291736-542`.

### What do "Data entry POST" and "Loaded for Delivery" mean?

`Data entry POST` means Swiss Post Cargo received the sender's electronic data but does not have the freight yet (`POST` is part of the label, not physical movement). `Loaded for Delivery` means the shipment is on the delivery truck today; `IMAGE` and `SIGNATURE` accompany `DELIVERED SCANNED` as delivery proof.

### How long does Swiss Post Cargo take and where does the driver deliver?

Swiss Post's freight brochure states next-working-day delivery by 17:00 across accessible parts of Switzerland and Liechtenstein, and by 17:00 on the second working day in mountain areas (Valais, Ticino, Graubünden). Standard delivery goes to the ground-floor door, ramp or kerb, and unloading is the recipient's job; delivery to another floor is an extra the sender books.

### How do I contact Swiss Post Cargo about a delivery, SMS or damage?

Start with the shop that booked the transport — especially for damage (report immediately with photos), rescheduling or verifying an SMS notice. Swiss Post Cargo's contact page lists Kundenmanagement.cargo@post.ch for business customers and +41 58 386 74 74 for its installation service; Swiss Post's parcel/letter helpline is +41 848 888 888.

:::sources
- [Swiss Post Cargo: Small consignments (Truck) (PDF)](https://cdn.sanity.io/media-libraries/mlO0GuIhhoO8/files/containers/3Gw8Q9OxakkVviRbjm6zMQbEtTv/spc-factsheet-stueckgut-en) – single items to whole truckloads, orders through Swiss Post Cargo Web by business customers, next working day, mountain areas, ground floor, unloading, signature, sender extras including a second delivery, regular location updates
- [Swiss Post: Logistics market](https://site.post.ch/en/about-us/company/strategy-and-value/business-activities/logistics) – Swiss Post Cargo is Swiss Post's goods logistics, solutions for companies in Switzerland and abroad
- [Swiss Post: Group companies](https://site.post.ch/en/about-us/company/governance/organisation/subsidiaries) – Swiss Post Cargo CH AG, 100% Swiss Post
- [Swiss Post: Help and contact](https://www.post.ch/en/help-and-contact) – letters and parcels line, price, hours
- [Swiss Post: Current fraud attempts](https://site.post.ch/en/about-us/security/phishing-and-fraud/current-fraud-attempts) – fake messages in Swiss Post's name
- [VerkehrsRundschau: Schweizerische Post mit neuem Marktauftritt](https://www.verkehrsrundschau.de/nachrichten/transport-logistik/logistik-schweizerische-post-fuehrt-neue-marke-ein-3626449) – Swiss Post Cargo name from 1 March 2025, PostLogistics among the first group companies to take it
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads: barcodes and references, number shapes, the English scan wordings, Track & Trace addresses, PostLogistics now trading as Swiss Post Cargo
:::
