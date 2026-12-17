---
title: CTTYEX tracking: CTTY numbers, scans and Beijing time
description: Track a CTTYEX (诚泰通运) parcel from China: CTTY…CN 16-character format, Beijing time stamps, "查询不到" not-found error, local delivery handover and support.
slug: cttyex-tracking
published: 2026-10-28
updated: 2026-12-17
---

Track a CTTYEX (Shenzhen Chengtai Tongyun International Logistics / 深圳诚泰通运国际物流, which says it was founded in 2011) parcel from China by pasting its 16-character `CTTY` + ten digits + `CN` number in the box above or on [cttyvip888.com](https://www.cttyvip888.com/assets/html/search.html) (capitals only, last two months of parcels). CTTYEX flies parcels for sellers on platforms such as Amazon, Wish, Tophatter, VOVA and Shopify and logs every scan — even local scans in your country — in Beijing time (`UTC+8`), which Peek converts to your device's time zone.

## CTTYEX tracking number: what it looks like

CTTYEX's site says nothing about its number format, but the numbers its tracker gives parcels have one fixed shape. Every example below is made up:

| Number | What it is |
| --- | --- |
| `CTTY6051827049CN` | CTTY, ten digits and CN: a CTTYEX number. |
| `CTTY605182704CN` | Nine digits only: not a CTTYEX shape. A digit is missing; if no carrier answers for it, its page on peektracker.com says "This starts like a CTTYEX tracking number but is one character short, so it may be mistyped." |
| `LX482910576CN` | Two letters, nine digits and CN: a [China Post](carrier:china-post) number, not CTTYEX's, despite the same CN ending. |

Peek takes the number in lower case or with spaces. CTTYEX's site doesn't: its search box accepts only letters and digits, and its tracker only matches the number in capitals, so type it as CTTY…CN, without spaces.

**Where to find it.** CTTYEX's customers are the online sellers who ship with it. The seller books the parcel and gives you the number, in the shipping email or on your order page. If you can't find it, see [how to find your tracking number](guide:find-tracking-number).

**On CTTYEX's site.** Open 物流查询 (logistics lookup), type one number per line and press 提交 (submit). That opens the tracker, 快件跟踪 (parcel tracking), which only finds parcels from the last two months.

## CTTYEX tracking statuses explained

CTTYEX's site explains none of its statuses. The tracker is in Chinese, but each scan is in English, newest first, under a Chinese summary line with the destination country (目的地) and a status (状态):

| CTTYEX says | What it means for you |
| --- | --- |
| `运输途中` | "In transit". It can show while the only scan is the order data, so read the scans below it. |
| `查询不到` | "Can't be found": the tracker knows no parcel by this number and lists no scans at all. |

Then come CTTYEX's steps in China, earliest first. None of them gives a place:

| CTTYEX says | What it means for you |
| --- | --- |
| `Order information received` | The order's data has reached CTTYEX from the seller. The parcel itself is still with the seller. |
| `Arrive at the cross border receiving point` | The parcel is now in CTTYEX's hands, at the point in China where it takes in cross-border parcels. `Arrive at the receiving point` is the same step. |
| `Goods leave the operation center` | Out of CTTYEX's operation centre in China. |
| `Arrival at domestic internationality airport` | At the airport in China, before the flight. `internationality` is CTTYEX's spelling. |
| `Departure from the airport of origin domestic` | Flown out of China. |

After the flight, the rows come from CTTYEX's agent in your country and the network that delivers:

| CTTYEX says | What it means for you |
| --- | --- |
| `Arrive at the destination international airport` | The parcel has landed in your country. `Item arrives at destination airport` is the same step. |
| `Import customs clearance` | Import customs, written after the port's town. The parcel isn't released yet. |
| `transfer to local acting company International self-operation team` | Handed to CTTYEX's agent in your country after customs. |
| `Leave the … processing center` | It has left a processing centre, whose town stands where the … is. |
| `Internationaliy Package received at processing center` | The delivering network's first scan, not a new acceptance. `Internationaliy` is CTTYEX's spelling. |
| `Arrived at logistics carrier Facility In Transit to Next Facility` | At a facility of the network that delivers, on the way to the next one. The tracker calls that network only "logistics carrier". |
| `Accepted at logistics carrier Regional Destination Facility` | The delivering network's first scan in your region. "Accepted" doesn't mean a fresh start: CTTYEX has had the parcel since China. |
| `Arrive at the last mile sorting and distribution center` | In the delivering network's last-mile sorting centre, near you. |
| `Leaving the sorting center` | It has left that sorting centre. |
| `Arrive at the sorting and distribution center` | At a sorting centre, whose town the tracker writes after `Arrive`. |
| `package is on the way` | Written after the town; it follows that town's sorting-centre scan. It doesn't say a delivery round has started. |
| `Delivered` | The delivering network has delivered the parcel. The row opens with the town and the postcode. |

In the US, the three rows from `Accepted at logistics carrier Regional Destination Facility` to `Leaving the sorting center` open with the town, state and ZIP code. These are the wordings Peek has recorded from CTTYEX's tracker; any other line shows as CTTYEX writes it.

**Every time is Beijing time.** CTTYEX's tracker prints its times without a time zone, but each one is Beijing time (UTC+8), including the scans made in your country. Beijing's date turns at 16:00 UTC. A scan made in the UK or Ireland after 16:00 in winter, or 17:00 in summer, carries the next day's date; in New York, after 11:00 in winter or noon in summer.

## Who delivers CTTYEX parcels

CTTYEX takes the parcel in China and flies it out. After the landing, its agent in your country clears import customs and a local network delivers. Neither CTTYEX's site nor its tracker names that network: the tracker calls it only "logistics carrier" and gives no second tracking number. The CTTY number stays the one to follow, through customs and the local sorting centres.

CTTYEX publishes no rules for recipients on delivery attempts, notice cards, pickup points or how long a parcel is held, and its tracker gives no delivery estimate: go by the one the shop gave. A card or message from a local carrier means its own rules hold; [missed deliveries](guide:missed-delivery) explains what to do.

## CTTYEX parcel not arriving or tracking stuck

**Only `Order information received`.** CTTYEX has the order's data but not yet the parcel, even when the summary says `运输途中`. If no new row follows for days, ask the seller to confirm the parcel was handed over.

**Quiet after `Departure from the airport of origin domestic`.** Nothing new shows until the landing or the import clearance in your country. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).

**Held at `Import customs clearance`.** The tracker says nothing about duty or fees and gives no company name, so it can't confirm a text or email asking you to pay for a CTTYEX parcel. Read [delivery scam texts](guide:delivery-scam-texts) first; [parcels held at customs](guide:customs) covers the rest.

**`查询不到`.** Check the number with the seller and type it in capitals. The tracker also drops parcels after two months.

**Lost, damaged or sent back.** Nothing on CTTYEX's site covers claims, compensation or returns. CTTYEX's contract is with the seller, so the refund or replacement comes from the seller, or from the marketplace you ordered on: [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender) explain how.

## CTTYEX contact

As read on cttyvip888.com on 17 December 2026, CTTYEX's [联系我们 (contact us) page](https://www.cttyvip888.com/assets/html/contact.html) gives an address in Fuyong, Bao'an District, Shenzhen, and an email address. It lists no phone number, chat or contact form, is written in Chinese and has nothing for recipients. For your order, write to the seller.

## Track a CTTYEX parcel with Peek

[Peek](/) names CTTYEX straight away from the number alone: CTTY, ten digits and CN is a shape no other carrier Peek follows uses. You can also paste a cttyvip888.com tracker link carrying the number.

Peek reads the parcel from CTTYEX's tracker: its status, its scans and the country it's going to. Where a row opens with a town, or a town and state, Peek makes that the scan's place and drops the ZIP code; a processing centre's town stays in the wording. Peek also leaves out phone numbers. Duplicate rows are shown once, and each scan stays in CTTYEX's English. Each time is read on Beijing time and shown in your device's time zone, so the dates line up with your day; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name.

Peek's status follows the newest scan it understands, and the summary only when it understands none. `Order information received` counts as "Label created", the two receiving-point lines as "Received by carrier", `Import customs clearance` as "At customs", `Accepted at logistics carrier Regional Destination Facility` and `Internationaliy Package received at processing center` as "In transit", and `Delivered` as "Delivered". A line Peek doesn't know is read by its words, so one saying the parcel was delivered counts as delivered.

CTTYEX's tracker shows no delivery estimate, weight or service name, and names neither the delivering company nor a second number, so Peek has none of them either. It keeps asking CTTYEX's tracker under the CTTY number and never moves the parcel to another carrier.

While CTTYEX's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise (if an unmapped line puts the parcel out for delivery, from 6 a.m. Beijing time, those 10-minute checks step up to every 2 minutes, slow to every 5 minutes once Peek has stored no new scan for 4 hours, and return to the regular pace after 8 hours). Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the day it is out for delivery while you have it open or its notifications on.

After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After 24 hours at "Label created" with nothing new, Peek explains that the sender may not have handed the parcel over yet. After four days without a new scan while the parcel still shows "Label created", "Received by carrier" or "In transit", Peek flags it, and past "Label created" it also offers "Get help from CTTYEX" (to CTTYEX's Chinese contact page). It can notify you of "Every scan", "Important steps" or "Delivery only". It can't contact CTTYEX or the seller for you.

## Questions about CTTYEX tracking

### What is CTTYEX (诚泰通运)?

CTTYEX is Shenzhen Chengtai Tongyun International Logistics (深圳诚泰通运国际物流), a cross-border e-commerce forwarder in Shenzhen that says it was founded in 2011 and runs charter flights to the US, UK, Canada, Germany and Australia. Its tracking numbers are 16 characters: `CTTY`, ten digits and `CN`.

### Where do I track a CTTY…CN number and why must it be uppercase?

Paste it into the box above in Peek (which accepts lowercase and spaces), or open 物流查询 on [cttyvip888.com](https://www.cttyvip888.com/assets/html/search.html) and enter it in capital letters with no spaces — CTTYEX's own tracker only matches uppercase `CTTY…CN` numbers.

### Why are CTTYEX scan dates ahead or on Beijing time?

Every timestamp on CTTYEX's tracker is printed in Beijing time (UTC+8) without a time-zone label, even for scans made in Europe or North America, so an afternoon scan locally can carry tomorrow's date. Peek reads every timestamp as Beijing time and converts it to your device's time zone.

### Why does CTTYEX's tracker say 查询不到?

`查询不到` is Chinese for "can't be found": check for a typo, enter the full 16-character number in capitals without spaces, and note that CTTYEX's tracker only keeps parcels from the last two months. If it still fails, confirm the number with the seller.

### Who delivers CTTYEX parcels and who do I contact if one is missing?

After import customs, a local delivery network finishes delivery, though CTTYEX calls it only "logistics carrier" and publishes no second number. Contact the seller or marketplace first — CTTYEX's Chinese contact page lists only a Shenzhen address and email for shippers, with no recipient support or claims page.

:::sources
- [CTTYEX: 深圳诚泰通运国际物流 (home)](https://www.cttyvip888.com/) – company name
- [CTTYEX: 关于我们 (about us)](https://www.cttyvip888.com/assets/html/about_us.html) – founded in 2011, logistics for sellers on Amazon, Wish, Tophatter, VOVA and Shopify, charter flights to the US, UK, Canada, Germany and Australia
- [CTTYEX: 物流查询 (search)](https://www.cttyvip888.com/assets/html/search.html) – one number per line, letters and digits only, submit button
- [CTTYEX: 快件跟踪 (tracking)](https://www.cttyvip888.com/index/tracknumber/track) – Chinese tracker powered by 诚泰通运国际物流, destination and status columns, parcels from the last two months
- [CTTYEX: 联系我们 (contact us)](https://www.cttyvip888.com/assets/html/contact.html) – address in Fuyong, Bao'an District, Shenzhen, and an email address; no phone, chat or form
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – cross-border e-commerce forwarder, CTTY number shape and what CTTY stands for, lookup in capitals, the tracker's summary statuses and English scans, its agent abroad and the unnamed delivering network, every time on Beijing time, towns, states and ZIP codes in rows abroad, what Peek shows and leaves out
:::
