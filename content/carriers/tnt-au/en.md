---
title: TNT Australia tracking — domestic numbers, statuses & help
description: Track TNT Australia domestic express consignments. Check 3-letter + 9-digit numbers, depot scan wordings, Monday–Friday redelivery, and 13 11 50 support.
slug: tnt-australia-tracking
published: 2026-11-23
updated: 2026-12-25
---

TNT Australia (*TNT Express Australia*, integrating with FedEx Express) carries packages, documents and pallets across Australia through its depots ([tnt.com/express/en_au](https://www.tnt.com/express/en_au/site/home.html)). International shipments have a separate tracker (see [TNT](carrier:tnt)); Australian domestic consignments have a dedicated lookup on [tntexpress.com.au](https://www.tntexpress.com.au/interaction/Trackntrace.aspx).

You can check a domestic Australian consignment on [TNT Australia Track & Trace](https://www.tntexpress.com.au/interaction/Trackntrace.aspx) or paste your 12-character consignment number into the box above.

## TNT Australia tracking number formats

Peek tracks TNT Australia's domestic consignments by a 12-character number:

| Format (invented) | What it is |
| --- | --- |
| `SYD482917360` | **3 uppercase letters + 9 digits** (12 characters total) — standard TNT Australia domestic consignment number tracked on `tntexpress.com.au`. |

Because 3 letters followed by 9 digits also matches numbers used by [Purolator](carrier:purolator), Peek asks these two carriers together. It shows "TNT Australia has this parcel." once TNT Australia answers. Some prefixes, such as `RWM` for Kuehne+Nagel, are left out of TNT Australia's shape. A direct link from `tntexpress.com.au/interaction/ASPs/trackref_detail.asp?con=...` or `trackref.aspx?con=...` goes to TNT Australia at once.

TNT Australia's [Help Center](https://www.tnt.com/express/en_au/site/support.html) calls the **9-digit** number on the left side of the invoice, about 3 cm below the customer number, the shipment (consignment) number. Peek's TNT Australia tracker takes only 3 letters and 9 digits. For other Australian parcel formats, see the [tracking number formats guide](guide:tracking-number-formats).

## What TNT Australia tracking statuses mean

TNT Australia's domestic detail page lists four columns — `Status`, `Date`, `Time`, and `Depot` — along with an `Estimated Delivery by:` date at the top when available.

| TNT Australia wording | What it means |
| --- | --- |
| `Your shipment data is lodged` | The sender electronically submitted consignment data; TNT Australia has not collected the parcel yet. |
| `We've collected your shipment` | TNT Australia picked the consignment up from the sender, ahead of the first depot scan. |
| `We're processing your shipment` | Scanned at an origin, transit, or delivering TNT Australia depot. |
| `Your shipment's with a driver` | Out on a delivery vehicle for doorstep or business delivery today. |
| `New delivery address required` | A delivery round could not deliver to the listed address; the parcel is held at the local depot awaiting an updated address or depot collection. |
| `We've delivered your shipment` | Delivered to the recipient's address. |
| `Your shipment was collected` | The recipient collected the parcel in person from the holding TNT depot (distinct from `We've collected your shipment`, which is sender pickup). |
| `Book-In Delivery Requested` / `Book-In Delivery Arranged` | The recipient asked for a booked delivery, and TNT confirmed it. Notices, not scans: they keep the parcel's stage, and the confirmation can post after the delivery. |

## Redelivery, depot collection, and delays

[TNT Australia's Help Center](https://www.tnt.com/express/en_au/site/support.html) explains what to do if you miss a delivery or need to rearrange drop-off:

- **If the driver left a card:** Enter its number on TNT's [Sorry We Missed You](https://www.tnt.com.au/swmy/) site to book a new delivery or a pickup at the depot. If the card says the parcel went to a shop (FedEx / TNT Local Exchange), you have [7 days from the delivery attempt](https://www.tnt.com/express/en_au/site/shipping-services/tnt-local-exchange.html) to collect it, with the card and photo ID; after that it goes back to the sender.
- **If no card was left (or delivery hasn't been attempted yet):** Contact TNT Australia with your consignment number, full delivery address, and requested redelivery date.
- **Monday to Friday redeliveries only:** TNT Australia notes that orders can only be redelivered between Monday and Friday.
- **New delivery address required:** the parcel stays at the depot named in the `Depot` column until you give another address or collect it; contact TNT Australia. See the [missed delivery guide](guide:missed-delivery) and [when tracking stops updating](guide:tracking-not-updating) for more help.

If your Australian order is travelling with another domestic carrier, compare tracking on [Australia Post](carrier:australia-post), [Aramex Australia](carrier:aramex-au), [CouriersPlease](carrier:couriersplease), or [Border Express](carrier:border-express).

## Tracking TNT Australia with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick TNT Australia.

## Contacting TNT Australia

- **Phone (within Australia):** `13 11 50` (published across TNT Australia's site)
- **Help Center & redelivery info:** [TNT Australia Support](https://www.tnt.com/express/en_au/site/support.html)
- **Domestic tracking portal:** [tntexpress.com.au Track & Trace](https://www.tntexpress.com.au/interaction/Trackntrace.aspx) (tracks up to 10 domestic consignments, Sameday Local Jobs, or 1 electronic reference at a time)
- **TNT Australia website & international tracking link:** [tnt.com/express/en_au](https://www.tnt.com/express/en_au/site/home.html) and [Track & Trace overview](https://www.tnt.com/express/en_au/site/shipping-tools/tracking.html)

Have your 12-character domestic consignment number and delivery address ready when calling `13 11 50` or arranging a weekday redelivery.

:::sources
- [TNT Australia](https://www.tnt.com/express/en_au/site/home.html)
- [TNT Australia Help Center](https://www.tnt.com/express/en_au/site/support.html)
- [TNT Australia Track & Trace](https://www.tnt.com/express/en_au/site/shipping-tools/tracking.html)
- [TNT Express Australia Domestic Tracker](https://www.tntexpress.com.au/interaction/Trackntrace.aspx)
- [universal-parcel-scraper TNT Australia adapter](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/tnt-au)
:::
