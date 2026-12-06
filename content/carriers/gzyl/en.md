---
title: GZYL tracking: YL…YQ numbers, scans and who to ask
description: Track a GZYL (广州云链, Guangzhou Yunlian) parcel: YL…YQ numbers, scan meanings, why Delivered can be scheduled ahead, Swiss Post hand-over and who to contact.
slug: gzyl-tracking
published: 2026-10-30
updated: 2026-11-27
---

GZYL (广州云链, Guangzhou Yunlian, 广州云链货运代理有限公司) is a Guangzhou freight forwarder whose waybills follow `YL`, ten digits and `YQ`. Paste your `YL…YQ` number in the box above to track it in English and filter out scheduled predictions: GZYL's tracker (linked from yunlianhouyun.com) can write a parcel's timeline ahead of time, so a `Delivered` line there isn't always a real delivery scan.

## GZYL tracking number: what it looks like

GZYL's waybills are YL, ten digits and YQ, 14 characters in all. With invented digits:

| Number | What it is |
| --- | --- |
| `YL0000000000YQ` | YL, ten digits and YQ: the layout of GZYL's waybills. Peek checks it with GZYL's tracker. |
| `YL7380000000YQ` | YL738, seven digits and YQ: from this shape, Peek names GZYL at once. |
| `YL000000000YQ` | Only nine digits: not GZYL's layout. Check for a missing digit. |
| `GZXH0000000000YQ` | GZXH, ten digits and YQ: Xinghe Freight (星和货运), another forwarder. Its tracking runs on GZYL's tracker, in GZYL's words. |
| `JXCAA0000000000YQ` | Also ends in YQ, as many Chinese forwarders' numbers do, but starts with JXC: a [Juxi Express](carrier:juxi-express) number. |

Spaces and lower case don't matter when you paste the number into Peek.

**Where to find it.** The seller books the parcel with GZYL and passes the number on. If you can't find it, see [how to find your tracking number](guide:find-tracking-number).

## GZYL tracking statuses explained

GZYL writes its own steps in English, typos included. In the order a parcel gets them:

| GZYL says | What it means for you | Peek shows |
| --- | --- | --- |
| `Order information received` | The seller has sent GZYL the order's details. GZYL doesn't have the parcel yet. | "Label created" |
| `Arrive at the cross border receiving point` | GZYL has the parcel: the first scan in its hands. | "Received by carrier" |
| `Goods leave the operation center` | The parcel has left GZYL's operation centre. | "In transit" |
| `Arrive at the international airport` | At the airport, waiting for its flight. | "In transit" |
| `Departing from the airport` | The flight has left. | "In transit" |
| `Item arrives at destination airport` | Landed in your country. | "In transit" |
| `local carrier Agent Import customs clearance` | An agent in your country is clearing the parcel through import customs. | "At customs" |
| `The import customs keep it for inspection` | Your country's customs are inspecting the parcel. | "At customs" |
| `Customs clearance completed` | Through customs and on its way again. | "In transit" |
| `Internationaliy Package received at processing center` | A processing centre in your country has taken the cleared parcel. It isn't a new pickup. | "In transit" |
| `Leave the email processing center` | The parcel has left that processing centre. | "In transit" |
| `Arrival sorting, distribution center` | At a distribution centre in your country, with its town after the words. | "In transit" |
| `Leaving the sorting center` | Leaving a sorting centre, with its town. | "In transit" |
| `Package is on the way` | Moving on in your country, with a town. It doesn't say the parcel is out for delivery. | "In transit" |
| `Delivered` | The delivery, with the town. It may be a plan, not a scan: see below. | "Delivered", with a note, unless Peek holds it back (below) |

**Through the United States.** A parcel can also show `Los Angeles Processing Center has received it`, with a city in brackets after it: a processing centre in the United States has taken it on its way to its destination. Peek shows "In transit".

**A line in Chinese.** For an order with no scans yet, the platform GZYL's tracker runs on writes `货物电子信息已经收到` by itself: "the goods' electronic information has been received". The seller has created the order, but nobody has scanned the parcel. Peek shows the line in Chinese, under "Label created".

**Through China Post.** A parcel can also show `广州处理中心已收寄`, with the city in brackets after it: China Post's acceptance at its Guangzhou processing centre, which GZYL relays in Chinese. On Xinghe Freight's numbers, `香港处理中心已收寄` is the same acceptance at the Hong Kong processing centre. Peek shows either line in Chinese, under "Received by carrier".

**Times.** Every time on GZYL's tracker is on Beijing's clock, steps in your country included, with no time zone shown. In winter, a step at 20:00 there is noon in London and 7am in New York.

**Steps written in advance.** GZYL can write a parcel's whole timeline ahead, from collection to its last step in your country, well before the times its steps show, and the tracker shows each one once its time comes. A step written that way is a plan, not a scan of your parcel. [Meiteshun](carrier:mtscn), on the same tracking platform, does this too. GZYL's plan then ends in a `Delivered` the platform adds in an evening batch on the day it shows: dated the day after the plan's last step, during office hours in Beijing, whatever your country. Tracking services that copy GZYL's record can show those steps too, so a `Delivered` on GZYL's tracker or on a tracking service doesn't prove your parcel arrived.

## Who delivers GZYL parcels

Peek doesn't know who delivers GZYL parcels in the US, the UK, Ireland, Canada or Australia: GZYL's steps in your country name no company. The only delivering company Peek can hand a GZYL parcel over to is [Swiss Post](carrier:swiss-post), in Switzerland and Liechtenstein.

Peek found no delivery times from GZYL, and no rules for delivery attempts, pickup points or how long a parcel is held: those are the delivering company's. On GZYL's tracking page, look at the 渠道转单号 (transfer number) column, and at 跟踪号码 (tracking number) when it holds something other than your YL…YQ number: either can be the delivering company's number, which you can add to Peek as a parcel of its own. If there's none, ask the seller which company delivers your order and for its tracking number.

## GZYL parcel not arriving or tracking stuck

**Only `Order information received` or `货物电子信息已经收到`.** The seller has created the order, but GZYL hasn't scanned the parcel. If nothing follows after a few days, ask the seller whether it has really been sent.

**Stuck at customs.** If you're asked for import charges, see [parcels held at customs](guide:customs). In Ireland, since 1 November 2026, an EU handling fee of €2 per distinct item (two identical ones count as one), whatever the parcel's value, comes on top of the duty; if the shop didn't charge both at checkout, the delivery company can ask you for them before it delivers. If the parcel stays there for days, tell the seller.

**GZYL's tracker or a tracking service shows more than Peek.** Peek holds back steps written ahead of the time they show, the `Delivered` that ends GZYL's plan, and steps dated after its last check (below), so the extra steps may be GZYL's plan, not scans. A step GZYL wrote ahead never counts as a scan: it changes no status or expected date and sends no alert. When it has held back steps GZYL wrote ahead, Peek's tracking history opens with one line until the parcel is delivered or returned: "GZYL’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." "Show them", after it, lists those steps greyed, newest first, each with the day GZYL gave it ("Predicted for Mon 12 Oct" while that day is ahead, "Written in advance for Mon 12 Oct" once it has passed). If one of them is a delivery whose time has come and no scan says the parcel was delivered or returned, Peek adds under the status: "GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL." Go by the delivery estimate the shop gave, and ask the seller once it has passed. More in [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).

**`Delivered`, but nothing came.** The step may be part of GZYL's plan, not a scan. Unless Swiss Post delivers the parcel, Peek says so under "Delivered": "GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL." Tell the seller the parcel hasn't arrived, and ask which company delivers it and for its number. More in [delivered but not received](guide:delivered-not-received).

**Nothing found.** For a number it doesn't know, GZYL's tracker shows one result with your number under 参考号 (reference) and every other field empty. Peek takes that answer as not found: it shows "Waiting for GZYL", and two days later "Check the tracking number". Compare the number with the seller's message.

**Lost or returned.** The seller booked the parcel with GZYL, so ask the seller, or the marketplace, for a refund or a new parcel. See [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## GZYL contact number and customer service

As read on 10 November 2026, the contact page (联系我们) of GZYL's website, in Chinese, lists a 24-hour hotline (全国24小时服务热线), a WeChat account and an after-sales QQ account (售后QQ), but nothing for recipients: these channels serve GZYL's customers, the sellers. The seller booked the parcel and is the one to ask about your order, and the marketplace if the seller doesn't answer.

## Track a GZYL parcel with Peek

[Peek](/) names GZYL at once for a number that starts YL738, with seven more digits and YQ ("Detected carrier"). Other numbers of YL, ten digits and YQ are only a weak match. Paste yours all the same: Peek follows more than 5,500 carriers. While you add it, Peek asks GZYL's tracker ("Checking tracking services…") and shows "GZYL has this parcel." when the tracker returns a result for the number, even the empty one it shows for a number it doesn't know. Otherwise press "Change" and pick GZYL under "Fits this number" (typing 广州云链 finds it too), or use "Change carrier" on a parcel you've already added. A seller's reference works too, but only once you pick GZYL yourself: press "Change" (or "Change carrier") and search for GZYL. Peek then shows the order's own number, labelled "GZYL tracks this as". Peek drops dashes, though, so a reference with dashes isn't found: ask the seller for the YL…YQ number.

Peek reads GZYL's own tracker and shows the status, each step with its place, and the destination country when GZYL's record gives it. Times are read on Beijing time and shown in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name. Peek leaves out the names, address, postcodes, weight, fees, signature and proof of delivery GZYL's record can hold, and shows no expected delivery date: GZYL gives none.

Peek holds back any step written more than twelve hours before the time it shows, any step written in the same second as one written more than half an hour before its time, except the order's registration, and any step dated after the moment it checks, on Beijing time. On an order with steps written ahead, it holds back `Delivered` too, even one written on its own day. When the tracker's data interface has no steps for a number, Peek reads GZYL's tracking page instead; that page doesn't show when a step was written, so there Peek holds back every `Delivered`. It goes by the steps it keeps, not by the record's summary status. An order whose steps are all held back has no tracking history in Peek yet. Peek then shows "Waiting for GZYL", with no request to check the number: it counts steps written ahead as GZYL having the order, as it does a shipment GZYL lists without a scan yet, and keeps asking GZYL's tracker. Peek also sets aside tracking services' copies of the steps it holds back as GZYL's plan, `Delivered` included, even when it keeps other steps of the order. When GZYL's tracker can't be reached, though, Peek asks tracking services instead, and their copies can include steps GZYL wrote ahead.

Apart from a hand-over to Swiss Post, Peek stays with GZYL: if the seller gives you the delivering company's number, add it as a parcel of its own. While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, and up to every 2 minutes on the day a parcel shows "Out for delivery" (from 6 a.m. local time or, when the carrier gives a window, from half an hour before it opens), while GZYL's or Swiss Post's own tracker answers, though none of the GZYL steps Peek knows gives that status. Otherwise it checks hourly. Through tracking services, it's hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day under the same condition. Once Swiss Post has taken over, Peek follows its pace. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. It can notify you of every scan, important steps only or the delivery only: "Important steps" covers GZYL's two customs steps and `Delivered`, not its flights or sorting. Peek can't contact GZYL or the seller for you.

## Questions about GZYL tracking

### What is GZYL (广州云链)?

GZYL is 广州云链货运代理有限公司 (Guangzhou Yunlian), a freight forwarder in Guangzhou, China, with a Chinese-language website at yunlianhouyun.com. Its waybills use the 14-character format `YL`, ten digits and `YQ`.

### Is every YL…YQ tracking number from GZYL?

Not automatically. `YL`, ten digits and `YQ` is GZYL's layout—Peek names GZYL immediately for `YL738…YQ` numbers and checks GZYL's tracker for other `YL…YQ` codes. Nine or eleven digits don't match GZYL, and `GZXH…YQ` belongs to Xinghe Freight.

### Why does GZYL show "Delivered" when nothing arrived?

GZYL often writes much of a parcel's timeline ahead of time and adds `Delivered` on a fixed schedule, not from a local delivery scan. Peek holds back predicted steps and notes that GZYL shows estimates rather than real scans—tell the seller nothing arrived and ask which company delivers it.

### Who delivers GZYL parcels in my country?

GZYL's scans never name the local delivery company (only in Switzerland and Liechtenstein can Peek hand a parcel over to Swiss Post). Check 渠道转单号 (transfer number) on GZYL's page or ask the seller for the local carrier and its tracking number.

### How do I contact GZYL about a lost or delayed parcel?

Contact the seller or marketplace first. Although yunlianhouyun.com lists a Chinese 24-hour hotline, WeChat and after-sales QQ for business clients (sellers), GZYL publishes no support channel for recipients.

:::sources
- [广州云链货运代理有限公司 (GZYL): Home](http://yunlianhouyun.com/) – company name, Chinese site, parcel search (小包查询) on GZYL's tracker
- [广州云链货运代理有限公司 (GZYL): 联系我们 (contact)](http://yunlianhouyun.com/contact.html) – hotline, WeChat and after-sales QQ
- [Revenue: Union Handling Fee](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 per distinct item in Ireland from 1 November 2026, whatever the value, on top of the €3 duty, at checkout or before delivery
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – company and other names, the tracker on a bare address, YL…YQ number shapes, YL738 named at once and the others a weak match, Xinghe Freight on GZYL's tracker, search by number or reference with its dashes, step wordings and their stages, the platform's Chinese line, towns after wordings, Beijing clock, timeline written in advance, the answer for an unknown number, the tracking page's transfer-number and tracking-number columns, Swiss Post as the only hand-over, what Peek shows, holds back and leaves out
:::
