---
title: Econt tracking: shipment number, statuses and offices
description: Track an Econt parcel in Bulgaria: where to find the shipment number, what Econt's English statuses mean, offices, Econtomats, claims and contacts.
slug: econt-tracking
published: 2026-10-13
updated: 2026-11-17
---

Econt Express is a Bulgarian courier, founded in 1993, that delivers to your door, to its offices and to Econtomat parcel lockers. Track a parcel with "Track a shipment" on [econt.com](https://www.econt.com/en/services/track-shipment), with the link in Econt's email or SMS, or by pasting the shipment number in the box above. The number comes from Econt's notification or the shop's shipping email.

## Econt tracking number: where to find it

Econt calls it the shipment number or waybill number. Econt's emails and SMS carry a link that opens the tracking; SMS is an option the sender pays for, so not every parcel gets one. No message? Ask the shop, or see [where else to find a tracking number](guide:find-tracking-number).

Econt publishes no format, but the sample waybill numbers in its XML integration manual have 13 digits, and Peek reads Econt's shipment numbers as 13 digits too, like the invented `1048291057364`.

Thirteen digits also fit other carriers, among them [DPD France](carrier:dpd-fr), Ukraine's [Ukrposhta](carrier:ukrposhta) and Romania's [FAN Courier](carrier:fan-courier), so check which carrier the shop's email or the SMS names.

## What Econt's tracking statuses mean

econt.com opens in Bulgarian, with a switch to English. These are Econt's scan labels in English, as Peek reads them, in the order a parcel meets them.

| Econt's status | What it means for you |
| --- | --- |
| `Awaiting delivery to Econt` | The sender has [made the label](guide:tracking-statuses) but not handed the parcel over yet. |
| `Submitted to courier` | First in the list: a courier has collected it from the sender. Later on: it's out for delivery. |
| `Arrival at an office` | It reached the Econt office or logistics centre named beside it, possibly your pickup office. |
| `Received by line-haul` | It's on a trunk route between centres; the place shows the route, town to town. |
| `Change delivery terms` | Someone changed the delivery, for example the office. The parcel hasn't moved. |
| `Shipment forwarding` | It's being sent on to another place. |
| `Failed delivery` | The courier couldn't deliver and took it back to an office. |
| `Delivered` | Delivered to you, or picked up. |
| `Delivery return` | It's going back to the sender. |
| `Shipment destruction` | The parcel is being destroyed; Peek shows "Needs attention". Ask the shop or Econt. |
| `Return receipt: Delivered` | The signed return receipt reached the sender; it says nothing new about your parcel. |

`Submitted to courier` is the confusing one: the same words mean a pickup at the start and the last mile at the end, so read what came before it. `Failed delivery` gives a reason in brackets. A `Change delivery terms` line names what changed.

On the Bulgarian site the summary reads `В офис` when the parcel waits at an office (ready for pickup once Econt names the office storing it) and `Доставена` when delivered. `Information` is a note without a step.

## Econt delivery, offices and Econtomats

**At the door**, within a town, Econt delivers to the address by 6pm on the next working day; elsewhere, on its own schedule. An email or SMS tells you where the parcel is and which office or courier has it. The sender can book a delivery time slot, or Saturday delivery for a fee.

**At an office**, a parcel sent for the next working day is there early in the morning, when the office opens. Econt charges a storage fee per day once a parcel has waited more than seven days.

**At an Econtomat**, open 24/7: choose "Receive a shipment", scan the QR code or enter the two PIN codes, pay by card in the Econt app if anything is due, and take the parcel from the open box. Econtomats take parcels up to 61 x 44 x 37 cm.

**Changing the delivery.** Econt says you can change the recipient, place and time of delivery at any time: by phone, through the email notification or in your e-Econt profile. Options include another office, address, town or day, or leaving it with a neighbour.

**Checking the goods.** Econt's price list has three free options a sender can add for you: Review, Review and Test, and Review, Test and Select.

## Econt parcel late, lost or damaged

Econt gives the next working day for places with an Econt office, up to three working days for places without one, and one to two working days from an Econtomat, depending on when the parcel was sent. No movement for days? See [tracking that isn't updating](guide:tracking-not-updating), then ask Econt or the shop.

**Damaged, missing or lost.** File a claim through "I want to file a claim" on Econt's customer service page, and tell the shop.

## Econt contact number and customer service

Econt's channels, on its [customer service page](https://www.econt.com/en/client-center):

- **From Bulgaria or Greece:** 0 7001 7300, at the price of a local call or as your phone plan charges.
- **From other countries:** +359 88 565 43 21, as your phone plan charges.
- **Chat** with "Ask Ena".
- **Offices** and their opening times through the office finder on the same page.

## Tracking an Econt parcel with Peek

[Peek](/) can't tell an Econt parcel from its 13 digits: it offers them to other carriers, such as Delhivery, and asks Econt first when you add the number on the website from Bulgaria, or in the app on a phone whose region is Bulgaria. From anywhere else, Peek asks Econt last, once the other carriers and tracking services have missed the number. Type the number in the box on this page and Peek asks Econt first, wherever you are. If none knows it, you'll see "not found yet · Peek keeps checking": pick "Econt" with "Change". Or paste an econt.com link with `/services/track-shipment/`, `/tracking/` or `/tracking/?num=` and the number, which names Econt straight away.

It then shows its own status, set from Econt's summary when that settles one, the history with the office of each office scan on a map (an office Econt names in Bulgarian shows as its town where Peek can place it), and the delivery time. While the parcel waits, it shows the name of the Econt office storing it. Econt gives no expected delivery day or weight. The parcel count, the courier's name, sender and order references are left out; the recipient's name shows to whoever added the parcel, as "Recipient", and a shared parcel link hides it.

Scans keep the English labels above; a delivery Econt signs with a name shows as `Delivered: <name>` to whoever added the parcel, and in Peek's own words without a name or on a shared link; `Return receipt: …` lines change nothing. Times are read as Sofia time. While you have the parcel open, or on its delivery day with notifications on, it checks up to every 10 minutes, or every 2 minutes from 6 a.m. Sofia time on the day Econt scans the parcel out for delivery, while Econt's own tracker answers (through tracking services alone, hourly, every 3 hours after a quiet day and up to every 15 minutes on that day); otherwise hourly. It can notify you of every scan, important steps or on delivery day only. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

## Questions about Econt tracking

### Can I see Econt tracking in English?

In Peek, yes: it shows Econt's scans with the English labels in the table above. econt.com also has an English version, with "Track a shipment".

### How long does Econt delivery take?

In Bulgaria, the next working day where the town has an Econt office, up to three working days where it doesn't, and one to two working days from an Econtomat, depending on when it was sent, says Econt.

### How do I track an Econt parcel by its waybill number?

Paste the number in the box above and pick "Econt" with "Change": Peek can't tell Econt from the digits alone. Or enter it under "Track a shipment" on econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – "Track a shipment" on the English site
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – Bulgarian site and labels
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – founded 1993, Bulgaria
- [Econt: Customer service center](https://www.econt.com/en/client-center) – phones and call cost, Ask Ena, offices, "I want to file a claim"
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – next working day, delivery times, time slots, Saturday, storage fee, changes, notifications, review options
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, sizes, how to receive
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – tracking link in notifications
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – neighbour, forwarding, office choice
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-digit sample waybill numbers
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads
:::
