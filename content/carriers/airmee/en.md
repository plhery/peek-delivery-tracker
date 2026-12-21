---
title: Airmee tracking: AM numbers, lockers, delivery and help
description: Track an Airmee parcel in Sweden and Denmark: AM numbers and tracking links, status meanings, 7-day home and iBoxen locker delivery, returns and support.
slug: airmee-tracking
published: 2026-11-28
updated: 2026-12-21
---

Airmee (operated by Airmiz AB in Sweden and Airmiz Denmark ApS in Denmark, founded in 2018) is a Nordic last-mile delivery courier offering seven-day-a-week home delivery, 24/7 outdoor parcel lockers and label-less home returns for major e-commerce retailers such as Amazon Prime in the Nordics, Apotea, Adlibris, Acne Studios, Sellpy and Meds. Track your parcel by pasting its tracking number or `tracking.airmee.com` link in the box above, via the tracking link Airmee texts or emails you, or in the Airmee app (iOS and Android).

## Airmee tracking number: what it looks like

Airmee normally sends a direct tracking link by SMS (and email), so you don't always need to type a code on Airmee's site. When you do have a shipment ID — for example from Amazon or your retailer's order page — Peek recognises `AM` numbers automatically and accepts Airmee's other formats by hand. With invented characters:

| Number | What it is |
| --- | --- |
| `AM482917360` | `AM` and nine digits: an 11-character format used on Airmee shipments (including Amazon orders in Sweden). Because [GLS Italy](carrier:gls-it) also uses two letters plus nine digits, Peek asks both carriers to confirm which one has the parcel. |
| `K7M4P9` | Six-character Airmee shipment code: accepted by Airmee's tracker if you pick Airmee by hand or paste the `tracking.airmee.com` link. |
| `ORD482917` | Retailer order number (4 to 40 letters and digits, with at least one digit): works in Peek when you select Airmee manually or paste Airmee's tracking link. |

Spaces, dashes and lower case don't matter when you paste into Peek.

**Where to find it.** Look in the SMS or email Airmee sent once your delivery was booked, inside the Airmee app, or in your retailer's order history. If you can't find a code, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Airmee tracking statuses explained

Airmee's tracking page turns its internal courier codes into English status labels based on whether the parcel is on its way to you or heading back as a return. Peek shows those exact labels:

| Airmee shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Shipment Booked` | The retailer booked the delivery; Airmee doesn't have the parcel yet. | "Label created" |
| `Awaiting Handover` | The parcel did not arrive at Airmee's warehouse from the retailer as scheduled. | "Label created" |
| `In Transit` | Scanned at one of Airmee's warehouses (named in the event). | "In transit" |
| `Out for Delivery` | Loaded into the courier's van for your delivery round. | "Out for delivery" |
| `Delivery in progress` | The courier is driving to you (Airmee's app and SMS link show live van tracking). | "Out for delivery" |
| `Ready for Pickup` | Delivered to a parcel locker or service point and ready to collect. | "Ready for pickup" |
| `Delivered` | Delivered to your home or collected from the locker. | "Delivered" |
| `Delivery Attempt Failed` | The courier couldn't reach you; a new attempt is planned while attempts remain. | "Delivery attempted" |
| `Delivery Delayed` | An operational delay (for instance, a parcel missed the van load); the delivery date moves. | "Needs attention" |
| `Delivery Cancelled` | Cancelled by the retailer or by Airmee. | "Needs attention" |
| `Pickup Booked` / `Label printed` / `Pickup in Progress` / `Pickup Delayed` | A home return collection has been booked, labelled, started or rescheduled. | "Label created" |
| `Pickup Attempt Failed` | The courier couldn't reach you to collect a scheduled return. | "Needs attention" |
| `Return Collected` / `Return in progress` / `Return Initiated Due to Packaging Issue` / `In Return Transit` / `Returned` | Parcel is being returned (after failed attempts, uncollected locker time, packaging damage or your return booking) or has arrived back at the retailer. | "Returned to sender" |

Booking updates — `Delivery Date Updated by Customer`, `Delivery Date Updated by Retailer`, `Return Date Updated by Customer`, `Return Date Updated by Retailer` and `Packaging Issue Reported` (when the delivery continues) — appear in the history without changing the parcel's current stage.

## Home delivery, iBoxen lockers, changes and returns

According to [Airmee's support](https://www.airmee.com/en/support/) and [about](https://www.airmee.com/en/about/) pages:

- **Seven-day delivery:** Airmee delivers **7 days a week**, including evening, daytime and express slots for small to bulky packages. Once the courier is on the way, you can follow the van in real time and see an exact delivery time in the Airmee app or via your SMS link.
- **Not home & door drop:** You can choose to have the parcel left outside your door in the Airmee app or SMS link, provided the delivery does not require a signature or ID check. If someone else accepts a delivery that requires ID, they must show **both your ID and their own ID** to the courier. You cannot collect parcels from Airmee's terminals for safety and security reasons.
- **Changing delivery details:** You can add your **door code, intercom, floor number and name on the door**, or **change your delivery date until 13:30 on the day of delivery**, in the Airmee app or via your SMS tracking link (available time slots depend on the retailer). For security reasons, Airmee **cannot change your delivery address or phone number** — contact the online retailer instead. See [changing a delivery address](guide:change-delivery-address).
- **Parcel lockers (iBoxen, 7 days):** Outdoor Airmee lockers are open **24/7**. To open the locker, download the **iBoxen** app, identify yourself with **BankID**, and allow **Bluetooth** and **Location Services**. You can check the locker's address in the Airmee app or SMS link, and you can authorise someone else to collect your parcel inside the iBoxen app. Parcels stay in the locker for **7 days** before returning to the merchant (see [uncollected parcels](guide:uncollected-parcel) and [parcel lockers](guide:parcel-lockers)). You cannot change the date, time or locker for a locker delivery, though Airmee support can switch it to home delivery.
- **Label-less home returns:** When the webshop offers Airmee returns, you can book a return pickup from your home address (7 days a week) in the Airmee app or via the SMS link — even for parcels originally delivered to a locker (you cannot drop returns in a locker). **No return label is needed:** the courier brings the label and attaches it at pickup. If you miss a pickup, book a new one in the app or SMS link; to change a booked pickup date, chat with Airmee support. See [tracking returns](guide:returns-tracking).

## Delayed, missed, damaged or missing Airmee parcel

- **Only `Shipment Booked` or no delivery time shown:** Airmee has not received the parcel from the online retailer yet. You'll be notified once Airmee receives it; ask the retailer if it hasn't moved after a few days. See [why tracking stops updating](guide:tracking-not-updating).
- **Delayed delivery (`Delivery Delayed`):** Airmee states that when a delivery is delayed, you'll receive a new delivery date in the Airmee app or via your SMS link within **1–2 days**. If more than two days pass since the last update, contact Airmee support.
- **Missed delivery (`Delivery Attempt Failed`):** If the courier hits a problem on the route, they call from a **010- or hidden number**. When delivery can't be completed, a new attempt is scheduled for the next possible day. See [missed deliveries](guide:missed-delivery).
- **Can't open the locker:** Check that Bluetooth and Location Services are enabled for the iBoxen app; if the door still won't open, contact Airmee support.
- **Damaged item or missing parcel:** For damaged items, Airmee notes that every retailer has its own claims routine — contact the online retailer where you placed the order. For a parcel marked delivered that you can't find, check outside your door and with neighbours, then contact Airmee support and the retailer. In Sweden, unresolved consumer disputes with a trader can be submitted to [Allmänna reklamationsnämnden (ARN)](https://www.arn.se/) (impartial review; filing fee 150 SEK, non-refundable). See [damaged parcels](guide:damaged-parcel), [delivered but not received](guide:delivered-not-received) and [lost parcels](guide:lost-parcel).

## Airmee customer service and contact details

As read on 21 December 2026, Airmee's [support](https://www.airmee.com/en/support/), [for retailers](https://www.airmee.com/en/for-retailers/) and [privacy policy](https://www.airmee.com/en/privacy-policy/) pages list:

- **Live chat support:** Directly inside the **Airmee app** (iOS and Android) or through the tracking link sent by SMS. Airmee's retailer page states customer support operates via chat, email and phone **7 days a week**.
- **Email:** `help@airmee.com` (listed in Airmee's privacy policy).
- **Support FAQ:** [airmee.com/en/support/](https://www.airmee.com/en/support/) (Swedish: [airmee.com/sv/support/](https://www.airmee.com/sv/support/)).
- **Web tracker:** [tracking.airmee.com/#/shipment-search](https://tracking.airmee.com/#/shipment-search).
- **Company addresses:** Airmiz AB, Västmannagatan 4, 111 24 Stockholm, Sweden; Airmiz Denmark ApS, c/o Lundgrens, Tuborg Boulevard 12, 4., DK-2900 Hellerup, Denmark (CVR 42786780).

To change your delivery address, update your phone number or claim for a damaged or missing item, contact the online retailer directly.

## Track an Airmee parcel with Peek

- **An `AM` number:** Paste your 11-character number (for example `AM482917360`, invented) into [Peek](/). Because [GLS Italy](carrier:gls-it) shares the same two-letter + nine-digit shape, Peek shows "Checking tracking services…" and asks both carriers (asking Airmee first when your lookup country is Sweden or Denmark). When Airmee knows the shipment, Peek confirms "Airmee has this parcel." If neither carrier has it yet, tap "Change" and pick Airmee under "Fits this number" (or use "Change carrier" later).
- **An Airmee tracking link:** Pasting a `tracking.airmee.com/#/shipment-track/…` URL picks Airmee straight away, whatever code format it uses.
- **A 6-character code or order number:** Peek can't match short codes or retailer order numbers to Airmee by shape alone. When you type one in the box on this page, Peek asks Airmee directly; from Peek's main page, tap "Change" (or "Change carrier" later) and search for Airmee (`Airmee AB` or `Airmiz AB` finds it too). For Airmee, Peek accepts 4 to 40 letters and digits containing at least one digit; for any other number it says "Airmee doesn’t issue numbers like this one" (or on a saved parcel, "This carrier doesn’t issue tracking numbers like this one. Check the number, or choose another carrier.").

Peek queries Airmee's tracker directly and displays the stage ("Label created", "In transit", "Out for delivery", "Ready for pickup", "Delivered", "Delivery attempted", "Needs attention", "Returned to sender"), each timeline step with its timestamp (converted to your device's time zone, ending with "Times are in your time zone:" and its name) and Airmee warehouse names, the retailer's name as sender (for outbound deliveries), the destination country, and the delivery time window while the delivery is open. Repeated `Delivery in progress` van-position rows are collapsed to one step. Peek leaves out your town and postcode, live van GPS coordinates, delivery instructions, delivery attempt counts, weight, recipient name and proof of delivery. While Airmee's own tracker answers, "Open the Airmee website" opens the parcel on `tracking.airmee.com` (or use your SMS link / Airmee app for the live map, exact ETA countdown, door codes and locker details).

While Airmee has no record for your number yet, Peek shows "Waiting for Airmee" and keeps checking; after two days not found, Peek shows "Check the tracking number".

While Airmee's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day Airmee shows the parcel out for delivery, from 6 a.m. local time (starting 30 minutes before Airmee's delivery window opens when Airmee gives one), those 10-minute checks speed up to every 2 minutes; if Airmee gives no delivery window, they slow to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Through tracking services alone, it checks hourly, every 3 hours once the newest scan is a day old, and up to every 15 minutes on the day the parcel is out for delivery while you have it open or its notifications on.

After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to Airmee yet."

If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and, past "Label created", shows "Parcels often go quiet on long flights, at customs or over a weekend." with "Get help from Airmee" linking to Airmee's support page. After more than three weeks without updates, that note reads "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't change your delivery slot or contact Airmee for you.

## Questions about Airmee tracking

### How do I track my Airmee package?

Open the tracking link in the SMS or email Airmee sent you, use the Airmee app (iOS/Android), search on [tracking.airmee.com](https://tracking.airmee.com/#/shipment-search), or paste your `AM` number or tracking link into Peek above.

### What days and times does Airmee deliver?

Airmee delivers **7 days a week**, including evening, daytime and express delivery slots depending on what your retailer offers. Once the courier is on the way, the Airmee app and SMS link show real-time van tracking and an exact delivery time.

### How long does an Airmee parcel stay in a locker?

**7 days.** Outdoor lockers are open 24/7 and unlocked using the iBoxen app with BankID, Bluetooth and Location Services. Uncollected parcels return to the e-commerce retailer after 7 days.

### Can I change my Airmee delivery date or address?

You can change a home delivery date until **13:30 on the day of delivery** in the Airmee app or via your SMS tracking link. Airmee cannot change your delivery address or phone number for security reasons — ask the online retailer instead.

### How do I return an Airmee parcel without a label?

Book a home return pickup in the Airmee app or via your SMS link (if the webshop offers Airmee returns). You don't need a printed label — the courier brings the return label when collecting the parcel from your home address.

:::sources
- [Airmee: Home](https://www.airmee.com/en/) – last-mile home delivery 7 days a week, 24/7 lockers, label-less returns, Airmee app
- [Airmee: About us](https://www.airmee.com/en/about/) – founded 2018 by Julian Lee and Adrian Prelipcean, Nordic e-commerce deliveries, live chat in app
- [Airmee: Support](https://www.airmee.com/en/support/) – locker 7-day hold and iBoxen/BankID/Bluetooth/Location Services, 13:30 same-day date change cutoff, 010/hidden courier calls, 1–2 day delay updates, no terminal pickup, ID rules for proxies, no address/phone changes, label-less home returns and damaged-item routine
- [Airmee: For retailers](https://www.airmee.com/en/for-retailers/) – Nordic partners (Amazon Prime since 2021, Acne Studios, Apotea, Adlibris, Sellpy, Meds), 7-day support via chat, email and phone
- [Airmee: Download App](https://www.airmee.com/en/download-app/) – iOS and Android app tracking and history
- [Airmee: Privacy Policy](https://www.airmee.com/en/privacy-policy/) – `help@airmee.com`, Airmiz AB (Västmannagatan 4, 111 24 Stockholm) and Airmiz Denmark ApS (Tuborg Boulevard 12, 4., DK-2900 Hellerup, CVR 42786780)
- [Allmänna reklamationsnämnden (ARN)](https://www.arn.se/) – Swedish consumer dispute board, impartial recommendation, 150 SEK non-refundable filing fee
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `AM` + 9-digit detection shared with GLS Italy, Sweden/Denmark country priority, 4–40 alphanumeric manual lookup, `tracking.airmee.com` link rule, exact status labels, delivery time windows and filtered fields
:::
