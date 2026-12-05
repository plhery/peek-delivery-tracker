---
title: Meiteshun tracking: AMTS numbers, scans and who to ask
description: Track a Meiteshun Logistics (MTSCN / 美特顺) parcel from Shenzhen: AMTS…FS numbers, why Delivered can be predicted in advance, last-mile hand-over and contact.
slug: meiteshun-tracking
published: 2026-10-28
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) is a cross-border forwarder in Shenzhen, China, whose waybills run `AMTS`, nine digits and `FS`. Paste your `AMTS…FS` number in the box above to track your order and filter out advance-written steps: Meiteshun's tracker writes a parcel's entire timeline—including `Delivered`—at order creation, so a `Delivered` line on its page does not by itself prove your parcel arrived.

## Meiteshun tracking number: what it looks like

Meiteshun's waybills are AMTS, nine digits and FS. With invented digits:

| Number | What it is |
| --- | --- |
| `AMTS000000017FS` | AMTS, nine digits and FS: a Meiteshun waybill. |
| `AMTS00000001FS` | Only eight digits: not Meiteshun's layout. Check for a missing digit. |
| `RR482910576CN` | Two letters, nine digits and CN: a [China Post](carrier:china-post) number, not Meiteshun's. |

Lower case and spaces don't matter when you paste it into Peek.

**Where to find it.** The seller books the parcel with Meiteshun and passes the number on. If you can't find it, see [how to find your tracking number](guide:find-tracking-number).

**A shop's reference.** Meiteshun's tracker also finds an order by the seller's own reference, typed exactly as given, dashes included, and then shows the AMTS number.

**A link with numbers instead of a name.** Meiteshun's tracker runs on a bare server address over plain HTTP, not on a web domain. A link to it has that numeric address where a site's name would be, and holds `trackIndex.htm`, `documentCode=` and your number or reference: you can paste it into Peek as it is.

## Meiteshun tracking statuses explained

Every Meiteshun order follows the same script, and most of its steps are written in advance (below). The wordings, in the order the script runs, with what Peek shows while each is the latest:

| Meiteshun says | What it means for you | Peek shows |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | The first step: Meiteshun's collection in Shenzhen. | "Received by carrier" |
| `item inbound in sorting center` | At a sorting centre, with the place `ShenZhen`. | "In transit" |
| `item outbound in sorting center` | Leaving that sorting centre. | "In transit" |
| `Arriving at the terminal` | At an airport terminal, with the place `Hong Kong`. | "In transit" |
| `Leaving the terminal, the airline will take off` | The flight leaves Hong Kong. | "In transit" |
| `Arriving at the destination country` | Landed in your country, shown by its two-letter code (`US` for the United States). | "In transit" |
| `Customs clearanceisin progress` | Import customs in your country. The missing spaces are Meiteshun's. | "At customs" |
| `Customs clearance completed` | Through customs and on its way again. | "In transit" |
| `Arriving at the mail processing center` | At a processing centre in your country. | "In transit" |
| `Arrive at the sorting and distribution center` | At a sorting centre near you, with your town or region. | "In transit" |
| `package is on the way` | The step before the delivery. It doesn't say the parcel is out for delivery. | "In transit" |
| `Delivered` | The script's last step (below). | "Delivered", unless Peek holds the step back (below) |

For an order with no steps yet, the platform writes `货物电子信息已经收到` by itself: "the goods' electronic information has been received". The seller has created the order, but nobody has scanned the parcel; Peek shows the line in Chinese, under "Label created".

A step's place comes before a comma at its start, and steps in your country add your town or region and postcode after the wording. Every time is on Beijing's clock, even for steps in your country: a step at 21:00 on Meiteshun's tracker is the afternoon in London and the morning in New York.

**Steps written in advance.** Meiteshun runs its tracking on its own tracker on Hualei (华磊), a forwarder platform that other Chinese forwarders such as [Pengyou](carrier:pengyou) use too. On Meiteshun's, all of an order's steps are written when the order is created, each with the time it is planned for, from the collection to `Delivered`. They're a forecast, not scans of your parcel: they say where the parcel was planned to be on a date. Tracking services that copy Meiteshun's record show the same steps.

## Who delivers Meiteshun parcels

Meiteshun's steps in your country don't name the company that delivers there. The service name on its records is MTS全球小包, MTS global small parcel. On Meiteshun's tracking page, a number under 渠道转单号 (transfer number), or under 跟踪号码 (tracking number) when it isn't your AMTS number, can be the delivering company's: add it to Peek as a parcel of its own.

Peek found no delivery times from Meiteshun, and no rules for delivery attempts, pickup points or how long a parcel is held. Ask the seller which company delivers your order and for its number: that company's tracking and rules are the ones that count. If you're asked for import charges, which in the EU now include a €2 handling fee per kind of product, whatever the parcel's value (due since 1 November 2026), see [parcels held at customs](guide:customs).

## Meiteshun parcel not arriving or tracking stuck

**"Delivered", but nothing came.** The step may be the script's forecast, not a scan. Tell the seller the parcel hasn't arrived and ask for the delivering company's number. More in [delivered but not received](guide:delivered-not-received).

**Every step on time, but no parcel.** The steps were written when the order was created, so they show the plan, not where the parcel is. Go by the delivery estimate the shop gave, and ask the seller once it passes.

**Stuck in Shenzhen in Peek.** If Peek shows only the first steps in Shenzhen while a tracking link from the seller shows more, the steps missing from Peek's scans were written in advance or are dated after its check (below). A step written in advance never counts as a scan: it changes no status or expected date and sends no alert. Until the parcel is delivered or returned, Peek opens its tracking history with "Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." and lists the steps it held back under "Show them", greyed, each with "Predicted for" and its day while that day is ahead, "Written in advance for" once it has passed. If one of them is a delivery whose time has come and no scan says the parcel was delivered or returned, Peek adds under the status: "Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller." Look on Meiteshun's tracking page for the company that delivers in your country and its tracking number; if there's none, ask the seller. More in [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).

**Nothing found.** For a number it doesn't know, Meiteshun's tracker shows the number as a reference with every other field empty. Peek takes that answer as not found: it shows "Waiting for Meiteshun Logistics", and two days later "Check the tracking number". Check the number with the seller.

**Lost, damaged or returned.** The seller booked the parcel with Meiteshun, so ask the seller or the marketplace for a refund or a new parcel. See [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Meiteshun contact number and customer service

For anything about your order, ask the seller first: it booked the parcel with Meiteshun. If the seller doesn't answer, ask the marketplace. If neither helps, 17TRACK's page on Meiteshun lists an email address for it, szmeiteshun@163.com, its website, mtswl.com.cn, and an office in Shenzhen's Longgang district, but no phone number (as read on 10 November 2026): write with your AMTS number and the seller's name.

## Track a Meiteshun parcel with Peek

[Peek](/) recognises a Meiteshun number by its shape: AMTS, nine digits and FS, which no other carrier in its catalog uses. A link to Meiteshun's tracker with `documentCode=` and the number or the seller's reference in it can be pasted too. For a 22-character reference starting `N20` (date, time and seven digits), Peek asks Meiteshun directly and picks it when Meiteshun knows it. Peek can't tell any other seller's reference by its shape: paste it all the same, as Peek follows more than 5,500 carriers, then press "Change" and pick Meiteshun Logistics (typing 美特顺 or MTSCN finds it too), or use "Change carrier" on a parcel you already added. Peek then shows the order's AMTS number too. Peek drops dashes, though, typed or in a link, so look up a reference with dashes on Meiteshun's own tracker.

Peek reads Meiteshun's own tracker and shows the status, each scan with its place, and the destination country. Scans show as Meiteshun writes them: `Customs clearanceisin progress` counts as customs, and `package is on the way` as in transit, not out for delivery. Peek keeps your town from the steps in your country and leaves out the postcode. Scan times are read on Beijing time and shown in your device's time zone. Peek leaves out the names, address, weight, fees, signature and proof of delivery Meiteshun's record can hold, and shows no expected delivery date: Meiteshun gives none.

Peek holds back a step written more than twelve hours before the time it carries, and any step dated after the moment it checks, on Beijing time. It goes by the steps it keeps, not by the record's summary status. When an order's whole script was written at its creation, Peek keeps only the steps dated before that moment or up to six hours after it, so the `Delivered` written then is held back. When Peek has to read the `trackIndex.htm` page, because the tracker's lookup lists no steps for the number, it holds back every `Delivered` there: that page doesn't show when a step was written. An order whose steps are all held back has no tracking history in Peek yet and shows "Waiting for Meiteshun Logistics", with no request to check the number: Peek counts steps written in advance as Meiteshun having the order, as it does a shipment Meiteshun lists without a scan yet, and keeps asking Meiteshun's tracker. Whether Peek holds back some steps or all of them, it also sets aside the copies tracking services make of those steps.

Peek follows the parcel on Meiteshun's tracker. Meiteshun's records never name the carrier that delivers abroad, so Peek takes no hand-over: add the delivering carrier's number from the seller as a parcel of its own.

While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, and up to every 2 minutes on the day a parcel goes out for delivery (from 6 a.m. local time or, when the carrier gives a window, from half an hour before it opens), while Meiteshun's own tracker answers, though no Meiteshun step Peek knows gives that status. Otherwise it checks hourly. Through tracking services, it's hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day under the same condition. After two days with nothing new (or 12 hours while the parcel still shows "Label created" or "Received by carrier"), it checks hourly, which an order whose whole script was written at its creation soon reaches, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. It can notify you of every scan, important steps only or "Delivery only", and can't contact Meiteshun or the seller for you.

## Questions about Meiteshun tracking

### What is Meiteshun Logistics (MTSCN / 美特顺)?

It is 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), a freight forwarder in Shenzhen, China. Its waybill numbers are `AMTS`, nine digits and `FS`, and its records show the service name MTS全球小包.

### Is an AMTS…FS tracking number from China Post?

No. `AMTS`, nine digits and `FS` is Meiteshun's format (eight digits means a missing digit). China Post's international numbers are two letters, nine digits and `CN`.

### Why does Meiteshun say "Delivered" when my parcel hasn't arrived?

Meiteshun's Hualei tracker writes an entire planned timeline—delivery included—when the order is created. Peek holds back those predicted steps so they don't trigger false alerts; tell the seller the parcel hasn't arrived and ask for the local carrier's number.

### Who delivers Meiteshun (MTSCN) parcels in my country?

Meiteshun's steps never name the local delivery company. Check Meiteshun's tracking page under 渠道转单号 (transfer number) or 跟踪号码 for a second tracking number, or ask the seller which company delivers locally and add that number to Peek.

### How do I contact Meiteshun Logistics about a missing parcel?

Start with the seller (or marketplace), since the seller booked the shipment. If neither responds, 17TRACK lists szmeiteshun@163.com and website mtswl.com.cn (Shenzhen Longgang office, no phone number); include your `AMTS` number and the seller's name.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – email address, website and Shenzhen office listed for Meiteshun, no phone
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 Union handling fee from 1 November 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per kind of product sold at a distance, whatever its value, counted per declaration line (one per kind of product) like the €3 duty
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – company name, Hualei platform, AMTS number shape, the tracker and its links, search by reference, the script and its wordings, places and Beijing clock, steps written in advance, the answer for an unknown number, the platform's Chinese line, service name, no delivery company in the steps, the tracking page's transfer-number and tracking-number columns, what Peek shows, holds back and leaves out
:::
