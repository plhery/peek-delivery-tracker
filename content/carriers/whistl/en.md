---
title: Whistl tracking: who delivers your parcel and what to do
description: Track a Whistl parcel: where the reference comes from, what each status means, which carrier delivers it after Whistl and who to ask when it goes wrong.
slug: whistl-tracking
published: 2026-10-13
updated: 2026-12-15
---

Whistl, formerly TNT Post UK, is a UK delivery company that ships parcels for shops and hands them to carriers such as [Royal Mail](carrier:royal-mail), Evri or DPD for the last mile. Track it on Whistl's Parcelhub tracker with the reference from the shop's dispatch email or tracking link, or paste its tracking link in the box above. Once the parcel is handed over, the delivering carrier's own number and tracking usually tell you more.

## Whistl tracking number: where to find it

Whistl publishes no number format. Its guides say the tracker searches "by UPI (typically the item barcode) or Consignment Number": the UPI identifies one parcel, a consignment is everything sent to you together. References vary by shop and carrier, from a letter and many digits to the delivering carrier's own barcode.

You find it in the shop's dispatch email, often as a link to Whistl's tracker. For fully tracked parcels, the delivering carrier also emails and texts you on the day of delivery, under its own brand and with its own number and tracking.

The tracker asks for a "Tracking Reference" and an optional postcode, then shows each parcel's "Tracking Number:", its scans and the "Carrier:" and "Service:" it was booked with.

A reference can have another carrier's shape, such as the delivering carrier's own barcode:

| Number shape (invented) | Whose it looks like |
| --- | --- |
| `RR482917367GB` | Royal Mail (two letters, nine digits, `GB`) |
| `H00KLM0048291708` | Evri's 16-character barcode, see [Evri tracking](carrier:evri) |
| `48291736482917` | 14 digits: DPD UK among several others, see [DPD UK](carrier:dpd-uk) |
| `ZDBKLM482917` | XDP, see [XDP tracking](carrier:xdp) |

More on reading a number in [which carrier a tracking number belongs to](guide:tracking-number-formats).

## Whistl tracking statuses explained

Whistl's tracker, in English only, turns every carrier's scans into the same "normalised events"; fully tracked parcels also show the carrier's comments. In the order a parcel meets them:

| Whistl says | What it means for you |
| --- | --- |
| `Shipment Created` | The shop has booked it. Nothing has moved yet. |
| `Item receipted and processed by Whistl` | Whistl has it at one of its depots. |
| `Handed over to Delivery Carrier` | The carrier named on the page now delivers it. |
| `Handed over to Royal Mail` | Royal Mail now has it for the last mile. |
| `Arrived At Depot` | At a depot on the way. |
| `Shipment is Out for Delivery` | Out for delivery today. |
| `DELIVERED - Left as authorised` | Left where you allowed, without a signature. |
| `Left with Neighbour` | Delivered to a neighbour. |
| `Delivered col. point` | At a collection point, waiting for you. |
| `No-one to receive` | Nobody was in: look for a card or a message from the carrier. |
| `Held by customs` | [Customs](guide:customs) is holding it. |
| `Return - Delivered` | It went back and the sender has it. |

Three that confuse people:

- **`Shipment Created` on its own** only means booked. If nothing follows for days, the shop may not have sent it yet.
- **`Handed over to …`** is often the last thing Whistl shows. For part-tracked items Whistl says it is "not possible to track items after handover". Follow the parcel with the delivering carrier's number instead.
- **Problems** such as `Delayed`, `Bad Address`, `Refused`, `Lost` or `Item damaged` mean something has gone wrong; `Shipment Deleted` means the sender cancelled it. Lines like `Item Weight Changed` or `Label reprinted` are notes and don't move the parcel.

## Whistl parcel delivery and missed deliveries

The delivering carrier, not Whistl, brings the parcel, and its rules apply. Whistl's domestic fully tracked guide names [DPD UK](carrier:dpd-uk), [Evri](carrier:evri), [Royal Mail](carrier:royal-mail) and Yodel (which Peek tracks as [InPost](carrier:inpost)) among its UK delivery carriers. If you're out, the carrier leaves a card or an electronic notice with the date of the attempt, the courier's name and phone number, how many attempts it has made and when it will try again; on services with a set delivery day, it tries again on the following working days. Part-tracked items in the UK go to Royal Mail: if you're out, the item waits at your local delivery office for up to 18 days, then goes back to the sender.

Part-tracked items abroad go to international partners, so the local post's rules apply. Whistl has no pickup points of its own: `Delivered col. point` means the carrier's shop or locker. A refused parcel is treated as undeliverable, goes back to the sender and redelivery cannot be rearranged.

Marked delivered but not there? Whistl's guides say to check the calling card, safe places and neighbours first. Then see [delivered but not received](guide:delivered-not-received).

## Whistl parcel not delivered, delayed or lost

Whistl's contact page tells the public to "contact the retailer from which you purchased it". The shop holds the contract, raises a "Where Is My Item" query with Whistl and makes any claim.

What Whistl's guides say:

- A UK parcel that can't be delivered goes back to the sender within 5 working days of coming back into Whistl's network (unless the sender has a weekly returns agreement).
- For part-tracked items, Whistl pays the shop no compensation for delays in postal processing, handover or delivery, and Whistl can't help once an item has been handed over and not delivered.
- Senders must submit claims on Whistl's claims portal within the delivering carrier's required deadline, so ask the shop early.

When tracking stalls, start with [why tracking stops updating](guide:tracking-not-updating).

## Whistl contact number and customer service

As read on [Whistl's contact page](https://www.whistl.co.uk/contact) on 15 December 2026:

- **About your parcel:** the shop you bought from.
- **Tracking:** the "Whistl Tracking Portal" button on the contact page.
- **General enquiries:** 01628 702 965 (+44 1628 702 965 from abroad), between 8:30am and 5:30pm UK time.
- **Customer Services email:** packagescustomerservices@whistl.co.uk, which "cannot assist the public with item-related tracking queries".
- **Head office:** Network House, Third Avenue, Marlow, Buckinghamshire, SL7 1EY.

Ask the shop, and once the parcel is handed over, the carrier or local post named on the tracker.

## Tracking Whistl parcels with Peek

For a reference made of `L` and 17 digits, such as `L48291736482917364` (invented), the shape only suggests Whistl: Peek asks Whistl directly ("Checking tracking services…") and shows "Whistl has this parcel." once Whistl knows it. Other Whistl references have no shape of their own, so paste a Whistl link instead (web.parcelhub.net or despatch.whistl.co.uk `/Tracking/reference/…`, or trackmyitem.whistl.co.uk `/tracking/…`), or add the reference and pick "Whistl" with "Change" (or "Change carrier" later). No postcode is needed. A reference shaped like another carrier's number, such as the delivering carrier's own (a Royal Mail `…GB` number, say), tracks that carrier, not Whistl.

[Peek](/) reads Whistl's Parcelhub tracker. Its times carry no time zone: Peek reads them on the clock of the scan's place when Whistl names one, otherwise on UK time, and shows every time in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and the zone's name. Peek lists Whistl's own history and can show the carrier that delivers the parcel with that carrier's number. There's no expected delivery day, weight or pickup point. Statuses keep Whistl's English wording, except plain `Delivered`, `In transit` and `Returned to sender`, shown in Peek's words. When the result comes from Whistl's own tracker, "Open the Whistl website" opens the parcel on web.parcelhub.net (or on the Whistl or Parcelhub link you added it from); while only a tracking service has answered, the link opens that service's site instead.

When Whistl names Royal Mail, Parcelforce Worldwide, DPD UK, DHL Parcel UK, Amazon Shipping, [InPost](carrier:inpost) (Yodel included, which Peek tracks as InPost), [UPS](carrier:ups), [FedEx](carrier:fedex) or Evri, Peek can follow the parcel there. A parcel named only as DPD isn't followed: add the carrier's own number. A reference covering several parcels isn't tracked: add each parcel number.

As long as Whistl's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open, or on its delivery day with notifications on, and hourly otherwise. On the day Whistl says the parcel is out for delivery, those checks come up to every 2 minutes from 6 a.m. local time (UK time when Whistl doesn't name a place) — or every 5 minutes after a check that had to open Whistl's tracker in a browser. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Once Peek follows the delivering carrier instead, that carrier's pace and limits apply (for example, hourly for Royal Mail, out for delivery too). When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

After four days without a new scan while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags the date of the latest scan ("No tracking update since Mon 12 Oct"). On "Received by carrier" or "In transit", it also says "Parcels often go quiet on long flights, at customs or over a weekend." — or, after three weeks, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." — with a "Get help from Whistl" link to Whistl's contact page; once the delivering carrier takes over and Peek has its help page, the link names that carrier and opens its page instead. A parcel still on "Label created" gets neither note nor link: after 24 hours with no handover scan, Peek says "The sender hasn’t handed it to Whistl yet." You can choose alerts for "Every scan", "Important steps" or "Delivery only".

## Questions about Whistl tracking

### Is Whistl part of Royal Mail?

No. Whistl UK Ltd is a separate company, the former TNT Post UK. It hands many items to Royal Mail for final delivery, which is why `Handed over to Royal Mail` appears.

### Who delivers Whistl parcels?

Usually another carrier: DPD, Evri, Yodel, Royal Mail and other UK parcel carriers, and international postal partners abroad.

### Is Whistl tracking legit?

Yes. Whistl's own tracking runs on web.parcelhub.net, despatch.whistl.co.uk and trackmyitem.whistl.co.uk, and Parcelhub is part of the Whistl Group.

### Why does my Whistl tracking number not work?

The tracker answers "Unable to find shipment" when it doesn't know the reference. Check it with the shop, or track the delivering carrier's number from its text or email.

:::sources
- [Whistl: Contact Us](https://www.whistl.co.uk/contact) – public told to ask the retailer, phone 01628 702 965 and hours, Customer Services email, tracking portal, head office
- [Whistl: home page](https://www.whistl.co.uk/) – Whistl UK Ltd, business services, Parcelhub part of the Whistl Group
- [Whistl: Domestic Fully Tracked Customer Guide (October 2025)](https://www.whistl.co.uk/1817/6062/1711/Whistl_Domestic_Fully_Tracked_Customer_Guide_-_V2.2_October_2025.pdf) – DPD, Evri, Royal Mail and Yodel, UPI and consignment, normalised events, carrier texts and emails on the delivery day, missed delivery notice, refused delivery, 5 working days return, sender queries and claims portal
- [Whistl: Part Tracked Services Customer Guide v1.7](https://www.whistl.co.uk/download_file/force/3171/250) – handover to Royal Mail and international partners, 18 days holding at Royal Mail delivery office, no compensation for delay
- [Parcelhub: Part Tracked Services Customer Guide V1.0](https://www.whistlparcels.co.uk/hubfs/Parcels/Documents/Parcelhub_Part_Tracked_Customer_Guide_-_V1_September_2024.pdf) – tracking portals, search by UPI or consignment, no help after handover
- [Parcelhub: Tracking](https://web.parcelhub.net/Tracking) – public Parcelhub tracking page
- [Whistl Despatch: Tracking](https://despatch.whistl.co.uk/tracking) – same tracker under Whistl's name
- [Wikipedia: Whistl](https://en.wikipedia.org/wiki/Whistl) – rebrand from TNT Post UK, Royal Mail final delivery
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads, recorded statuses, number detection, browser fallback and partner handovers
:::
