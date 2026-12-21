---
title: Paack tracking: order number, postcode and delivery slots
description: Track a Paack parcel with your order number and postcode: delivery time slots, status meanings, PaackGo Points, Evri PK numbers and its union with Colis Privé.
slug: paack-tracking
published: 2026-10-11
updated: 2026-12-15
---

Paack is a last-mile delivery carrier for online shops. Together with Colis Privé, which takes the Paack brand gradually from January 2027, it is present in Spain, Portugal, France, Belgium and Luxembourg. Track your parcel and check its expected delivery day and time slot by entering both the order number (or label barcode) and delivery postcode on Paack's tracking page, or paste the number in the box above and choose Paack.

## Paack tracking number: where to find it

Paack's tracking page asks for the order number, or the barcode number on the parcel's label, with the delivery postcode. Most of Paack's numbers are the shop's own order numbers or label barcodes, so they have no fixed shape: look in the shop's order and shipping messages, or on the label. No number? Ask the shop, or see [how to find your tracking number](guide:find-tracking-number).

With no fixed shape, an order number can look like another carrier's (examples invented):

| Order number | What it looks like |
| --- | --- |
| `482917364AB` | Letters and digits: no carrier in particular. |
| `48291736` | 8 digits: also Mondial Relay's, [Colisweb](carrier:colisweb)'s and Heppner's shape. |
| `482917364055` | 12 digits: also [FedEx](carrier:fedex)'s, MRW's, BRT's and others'. |

If the shop says Paack delivers your order, the number is Paack's, whatever its shape.

A wrong number or postcode gives `Order not found. Incorrect order number or postal code.`

## What Paack's tracking statuses mean

Paack's page sums up the journey in four steps (order details received, at Paack's distribution centre, out for delivery, delivered), and its history adds the steps in between. Peek shows each step in its own words:

| In Peek | What it means for you |
| --- | --- |
| `Shipment information received` | The shop has sent Paack your order's details. Paack doesn't have the parcel yet. |
| `Shipment collected` | Paack's first scan of the parcel, at its distribution centre. |
| `In transit` | Paack has it; it isn't out for delivery yet. |
| `Courier assigned` | A courier has been assigned to deliver it. It comes back before each new attempt. |
| `Out for delivery` | With the courier, in the slot shown. |
| `Delivery attempt failed`, `Delivery issue` | Not delivered this time: the courier couldn't deliver, or your PaackGo Point was closed, full or refused the parcel. |
| `New delivery attempt scheduled` | Paack tries again, in the new slot shown. When Paack books it at the very moment of the failed attempt, it's part of that step and Peek doesn't show it. |
| `Ready for pickup` | Waiting at the PaackGo Point; Paack's page gives your last day to collect it. |
| `Delivered` | Delivered, or collected at the PaackGo Point. |
| `Returning to sender`, `Returned to sender` | Going back to the shop, or back there: for instance not collected in time, refused or left unpaid at the PaackGo Point. |
| `Shipment exception` | A problem with the parcel, such as damage or loss at the PaackGo Point: contact the shop. |

## Paack delivery slots and PaackGo Points

**The slot.** Paack's page gives your expected delivery day and time slot, on the local time of the delivery address. After a failed attempt, the slot shown is the new attempt's.

**PaackGo Points** are Paack's pickup points. Once your parcel is there, Paack's page shows the point's name and address, your last day to collect it, a pickup code and a QR code. If you don't collect it in time, it goes back to the shop.

## Paack parcel late, not delivered or damaged

You bought from the shop, not from Paack, so refunds, returns and cancellations go through the shop:

- **Late or stuck:** see [why tracking stops updating](guide:tracking-not-updating), then ask the shop.
- **Returned to the shop, or no tracking number:** ask the shop.
- **Lost or damaged:** contact the shop.
- **Delivered but not there:** ask your household and neighbours, then the shop. More in [delivered but not received](guide:delivered-not-received).

## Tracking a Paack parcel with Peek

[Peek](/) names Paack at once for `PK` and 18 digits, the number on parcels Paack delivers for Evri International, and tracks those without a postcode. It names Paack at once too for a label number of `5340` and 14 more digits, or of `94501369` and 15 more digits, which turns up on Paack's parcels. For a SHEIN package number (`C` or `E`, a six-digit date and 8 more digits), a 29-digit `00100909` timestamped number, or a 16-digit `9451162004` number, "Change" lists Paack under "Fits this number". Paack's other numbers have no shape of their own, and Peek can't ask Paack unprompted whether it knows one because Paack needs the delivery postcode. Any other number with letters usually gets no carrier ("Peek looks it up when you track"); one made only of digits may be offered to another carrier with that shape. Press "Change" and pick Paack, or paste a tracking link from mydeliveries.paack.app or paack.co. Picked by hand, Peek accepts at Paack 4 to 40 letters and digits (including at least one digit) and a 3- to 10-character delivery postcode with at least one digit.

Then fill in "Delivery postcode". It's marked optional because a `PK` number needs none, but Paack shows other orders only with it, and a postcode inside a link isn't used. A `PK` number without a postcode is tracked through Evri International; with one, Peek asks Paack's own page first and falls back to Evri International if Paack doesn't find the pair or doesn't answer. If you gave a postcode before, Peek offers it under the field ("Use …"), when you add the parcel and in "Change carrier". Paack answers only when both match, so a wrong pair looks like an unknown number. The postcode goes to Paack and, when needed, to tracking services. Peek writes the number in capitals and drops spaces, dots and hyphens: if nothing turns up, try Paack's page too, with the number exactly as written.

You see the status, the history, and the expected day and slot on the delivery address's clock (Canary Islands time for postcodes starting 35 or 38). The history's times show in your time zone: on peektracker.com and in the iPhone and Android apps, a line under it names the zone ("Times are in your time zone: …"). At a PaackGo Point, Peek shows its name and address, never the pickup code, QR code or deadline: for those, open Paack's page. Steps appear in Peek's own words; a PaackGo pickup shows as "Delivered". Paack gives no place for its scans and names no other carrier, so Peek follows none. For a `PK` number, though, the history comes from Evri International's tracker, in its wording and with places. The shop's name is left out and your address isn't shown; in your Peek account, your name shows under "Recipient", never on shared links or without an account. "Open the Paack website" opens Paack's tracking page for the number, without your postcode, so Paack may ask for it there (or the tracking service's site while only a tracking service has answered).

While Paack's or Evri's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day Paack scans the parcel out for delivery, from 6 a.m. in the delivery address's time zone—or from half an hour before Paack's delivery slot opens once Paack gives one—those 10-minute checks step up to every 2 minutes; without a slot, they slow to every 5 minutes once Peek has stored no new scan for 4 hours, and return to the regular pace after 8 hours, while parcels with a slot keep the 2-minute pace, in the slot and after it. Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or its notifications on. Peek can notify you of every scan, important steps or delivery day only. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". For a parcel filed under Paack, if Paack still hasn't listed it two days after its first not-found answer, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

When a parcel stays at "Label created" for 24 hours, Peek shows "The sender hasn’t handed it to Paack yet." instead of a quiet-parcel note. When the newest scan is four days old and the parcel is still at "Label created", "Received by carrier" or "In transit", Peek flags it with that scan's day, such as "No tracking update since Mon 12 Oct". At "Received by carrier" or "In transit", the parcel's page then says "Parcels often go quiet on long flights, at customs or over a weekend.", with a "Get help from Paack" link to Paack's support page. After three weeks with no new scan, it says "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

## Questions about Paack tracking

### How do I check my Paack delivery time slot?

Enter your order number and delivery postcode on Paack's tracking page (or add both in Peek): Paack displays the expected delivery day and local time slot, and updates it when a new attempt is scheduled.

### Why does Paack ask for my postcode, and why does it say "Order not found"?

Paack treats the order number and delivery postcode as a pair—if either is wrong or belongs to another address, Paack returns `Order not found`. Only `PK` + 18-digit numbers (from Evri International) track without a postcode in Peek.

### What does it mean when Paack reschedules a delivery?

After a failed home attempt (`Delivery attempt failed`) or a closed/full PaackGo Point (`Delivery issue`), Paack schedules another delivery attempt and updates the expected slot on its tracking page.

### How does PaackGo Point pickup work?

Once your parcel reaches `Ready for pickup`, Paack's tracking page lists the PaackGo Point's name and address, your last collection day, a pickup code and a QR code. Parcels left past the deadline return to the shop.

### What is Paack, and how is it connected to Colis Privé?

Paack is an e-commerce last-mile carrier that joined with Colis Privé in summer 2026 to operate under the single Paack brand rolled out gradually from January 2027 across France, Belgium, Luxembourg, Spain and Portugal. Until then, Colis Privé says, delivery and tracking carry on as usual: track your parcel with the carrier your shop names.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16 October 2026: together since summer 2026, one brand from January 2027, five countries, delivery and tracking as usual
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – order number or label barcode with the postcode, not-found message, number shapes, steps and the wording Peek stores, delivery slot, PaackGo Points
:::
