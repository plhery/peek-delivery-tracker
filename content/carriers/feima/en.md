---
title: Feima tracking: FM numbers, statuses and customer support
description: Track a Feima (FINMA PEGASUS / Finmaship) parcel: FM...CN tracking numbers, what Feima's scans mean, local courier handoffs and who to contact for help.
slug: feima-tracking
published: 2026-12-08
updated: 2026-12-08
---

Feima — also listed in Peek as **FINMA PEGASUS**, **Finmaship**, `飞马物流` and `飛馬物流` — operates at [finmaship.com](https://finmaship.com/) as a cross-border e-commerce shipper offering Special Line Small Packet, Postal Parcel and International Express services. Paste your `FM…CN` number above, or check it on [finmaship.com/waybill-tracking](https://finmaship.com/waybill-tracking/). No number yet? See [how to find a tracking number](guide:find-tracking-number).

## Feima tracking numbers: what they look like

The Feima numbers Peek knows start with `FM`, end with `CN`, and carry ten or nine digits between them:

| Shape | Invented example | How Peek handles it |
| --- | --- | --- |
| `FM` + 10 digits + `CN` | `FM4829173605CN` | Recognised as Feima straight away (high confidence) |
| `FM` + 9 digits + `CN` | `FM482917360CN` | Low-confidence match — paste it all the same: Peek follows 5,500+ carriers, checks Feima automatically, and names Feima once it answers |

Some 9-digit numbers also pass China Post's check-digit test: Peek then files them under China Post instead of asking Feima. For any 9-digit number, you can pick Feima yourself via "Change" ("Change carrier" on the parcel page, searching `Feima`, `Finmaship`, `FINMA PEGASUS` or `飞马物流`). More on formats: [tracking number formats](guide:tracking-number-formats).

## Feima tracking statuses explained

Peek knows three scan lines from Feima's tracker, all in English:

| Feima's wording | What it means for you | Peek shows |
| --- | --- | --- |
| `Shipment picked up` | First physical scan (seen in the United States, sometimes days before processing). | "Received by carrier" |
| `Processed at …` | Processed at the city named after `at`. | "In transit" |
| `Shipping by courier` | Moving onward with a courier at the destination. Feima names neither the courier nor a local tracking number, and this scan does not mean out for doorstep delivery today. | "In transit" |

`Shipping by courier` is typically the last line Feima publishes before delivery; because no local courier or handoff number appears, tracking can stay quiet here until the parcel arrives.

## Delayed, quiet or missing Feima parcels

Feima's [About FAQ](https://finmaship.com/about/) says tracking usually appears **24 to 48 hours** after dispatch. Because `finmaship.com` publishes no transit guarantees, attempt rules or recipient claim process, **contact the seller first** if a parcel stops updating, arrives damaged or never arrives. See [why tracking stops updating](guide:tracking-not-updating), [lost parcels](guide:lost-parcel), [delivered but not received](guide:delivered-not-received) and [damaged parcels](guide:damaged-parcel).

## Feima customer service

As read on 8 December 2026, [finmaship.com/contact](https://finmaship.com/contact/) lists:

- **Email:** `support@finmaship.com` (plus an on-page form; no working phone number is published)
- **Hours shown on site:** Monday to Saturday, 8:00 AM–5:00 PM; Sunday closed (no time zone stated)
- **Address shown on site:** `11200 Biscayne Blvd apt 134`, Miami, Florida

## Tracking a Feima parcel with Peek

[Peek](/) recognises `FM` + 10 digits + `CN` (`FM4829173605CN`, invented) at once and checks Feima automatically for most `FM` + 9 digits + `CN` numbers (`FM482917360CN`, invented). Peek keeps the status, history, scan locations, service name, destination country and the tracking number Feima gives the parcel. It shows no estimated delivery date, delivery time or local handoff carrier, and leaves out parcel count, weight, customer references, recipient details, postcodes, signatures, proof of delivery and payment details.

While you have the parcel open, Peek checks up to every 10 minutes; otherwise hourly. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours. Until Feima's tracker lists the number, a parcel filed under Feima shows "Waiting for Feima", and Peek keeps checking. If Feima still doesn't know the number two days later and nothing else has answered for it, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. When the newest scan is four days old and the parcel is still at "Received by carrier" or "In transit", the parcel's page says "Parcels often go quiet on long flights, at customs or over a weekend.", with a "Get help from Feima" link to Feima's contact page. After three weeks with no new scan, it says "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Scan times show in your device's time zone, and the history ends with "Times are in your time zone:" and its name. Of the Feima lines Peek knows, only "Every scan" alerts you: none is a customs, out-for-delivery or delivery step, which "Important steps" and "Delivery only" wait for. Peek monitors tracking only and cannot contact Feima or the seller for you.

## Questions about Feima tracking

### What does `Shipping by courier` mean on Feima tracking?

Your parcel is moving with a courier at the destination, without a named courier or second tracking number. Peek keeps it as "In transit" rather than "Out for delivery" because it does not confirm same-day doorstep delivery.

### Why isn't my `FM…CN` number updating yet?

Feima's site says tracking usually appears within 24 to 48 hours of dispatch. If nothing shows after two days, check for typos and ask the seller to confirm dispatch.

### Who should I contact if a Feima parcel is lost?

Contact the seller or marketplace first. Feima's site lists `support@finmaship.com` but describes no claim process for recipients: ask the seller for a new parcel or a refund, and if the seller stops answering, open a dispute on the marketplace you bought from.

:::sources
- [FINMA PEGASUS (finmaship.com): Home](https://finmaship.com/) – FINMA PEGASUS services (Special Line Small Packet, Postal Parcel, International Express), hours and Miami address
- [FINMA PEGASUS: About](https://finmaship.com/about/) – FAQ: tracking usually available 24–48 hours after dispatch
- [FINMA PEGASUS: Contact](https://finmaship.com/contact/) – `support@finmaship.com`, Mon–Sat 8 am–5 pm hours, contact form and address (help URL linked by Peek)
- [FINMA PEGASUS: Waybill Tracking](https://finmaship.com/waybill-tracking/) – public tracking page on finmaship.com
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `FM` + 10 digits + `CN` (high) and `FM` + 9 digits + `CN` (low) rules, aliases, live English scan wordings, kept and omitted fields
:::
