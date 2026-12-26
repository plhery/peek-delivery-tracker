---
title: BYHD tracking: BYHD numbers, scans and who delivers
description: Track a BYHD (博益弘达) parcel from China: BYHD + 9-digit waybill format, English/Chinese scan meanings, finding the local carrier number and who to contact.
slug: byhd-tracking
published: 2026-10-28
updated: 2026-12-26
---

BYHD (博益弘达, Bo Yi Hong Da in pinyin) is 深圳市博益弘达物流有限公司, a logistics company in Shenzhen, China, that ships cross-border parcels abroad for online sellers. Paste your `BYHD` + 9-digit waybill in the box above, or enter it in the 快递查询 (parcel lookup) box on byhd56.com. Expect only a few early scans from BYHD, and a second number on its tracker: the one the company that delivers your parcel uses.

## BYHD tracking number: what it looks like

BYHD publishes no number format. The waybills its tracker finds orders by are BYHD followed by nine digits. With invented digits:

| Number | What it is |
| --- | --- |
| `BYHD482917365` | BYHD and nine digits: a BYHD waybill. |
| `BYHD48291736` | Only eight digits: not BYHD's layout. Check for a missing digit. |
| `RR482917367CN` | Two letters, nine digits and CN: a [China Post](carrier:china-post) number, not BYHD's. |

Lower case and spaces don't matter when you paste it into Peek.

**Where to find it.** BYHD works for sellers (its site offers them a login, sign-up and price lookup), so the number comes from the shop you bought from, with its shipping details. If you can't find it, see [how to find your tracking number](guide:find-tracking-number).

**A second number on BYHD's tracker.** BYHD's tracker finds your order by its BYHD number but doesn't show that number back. The number under 跟踪号码 (tracking number) is the one the delivering company gave the parcel, and 参考号 (reference) is the seller's own. BYHD doesn't say whose number it is, but its shape often does: see [tracking number formats](guide:tracking-number-formats).

**A shop's reference.** BYHD's tracker also finds an order by the seller's reference, typed exactly as the seller wrote it, dashes included.

## BYHD tracking statuses explained

BYHD publishes no list of its statuses, and its tracker mixes English and Chinese. The lines known so far, in the order a parcel meets them:

| BYHD says | What it means for you |
| --- | --- |
| `The electronic cargo information has been received` | The seller has created the order and sent BYHD its details. BYHD hasn't scanned the parcel yet. |
| `到达收货点` | "Arrived at the receiving point": BYHD has the parcel. |
| `Goods leaving the operation center` | The parcel has left BYHD's operation centre. |

The first line isn't a scan: Hualei (华磊), the forwarder platform behind BYHD's tracker, as behind [Lingdong](carrier:lingdong)'s and [Yilong Logistics](carrier:yilong-logistics)', writes it by itself for an order with no scans yet.

BYHD's times carry no time zone. They're Beijing time, so a line at 08:00 there happened the evening before by New York's clock.

## Who delivers BYHD parcels

BYHD's tracker gives the number of the company that delivers in your country, but not its name, and its website doesn't say which partner delivers in which country. BYHD publishes no delivery times and no rules for delivery attempts, pickup points or how long a parcel is held: those are the delivering company's. If the number's shape doesn't tell you which company that is, ask the seller. Asked to pay import charges? See [parcels held at customs](guide:customs).

## BYHD parcel not arriving or tracking stuck

**Only `The electronic cargo information has been received`.** The seller has booked the parcel, but BYHD hasn't scanned it. If nothing follows after a few days, ask the seller whether it has really been sent.

**Stuck on `Goods leaving the operation center`.** That's as far as BYHD's known lines go, so silence after it doesn't mean the parcel has stopped. Track it under the delivering company's number from BYHD's tracker, or ask the seller for it. More in [tracking a parcel from China](guide:tracking-from-china) and [why tracking stops updating](guide:tracking-not-updating).

**Nothing found.** For a number it doesn't know, BYHD's tracker shows one result with the number under 参考号 (reference) and every other field empty. Peek takes that answer as an unknown number: it shows "Waiting for BYHD" and keeps checking, and two days after the first such answer says so and adds that a parcel from abroad can take days to show up. Compare the number with the seller's message too, character by character.

**Lost, damaged or returned.** BYHD publishes no claim process, and its legal notice page is empty. The seller booked the parcel with BYHD, so ask the seller or the marketplace for a refund or a new parcel. See [lost parcels](guide:lost-parcel), [returned to sender](guide:returned-to-sender) and [delivered but not received](guide:delivered-not-received).

## BYHD contact number and customer service

BYHD lists no customer service line. Its site, in Chinese only, gives a mobile number for a named contact person, with no hours, and an address in Longhua District, Shenzhen (深圳市龙华区). It lists no email address, contact form or office outside China. For anything about your order, the seller is the one to ask.

## Track a BYHD parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick BYHD.

:::sources
- [BYHD: 深圳市博益弘达物流有限公司 (home)](http://www.byhd56.com/) – company name, the 快递查询 box and the tracker it opens, login, sign-up and price lookup for shippers, address in the footer
- [BYHD: 公司介绍 (company profile)](http://www.byhd56.com/about.html) – Shenzhen base, cross-border services for online sellers, lines by sea and air, regions served
- [BYHD: 联系我们 (contact)](http://www.byhd56.com/contact.html) – a mobile number for a named contact person, no hours
- [BYHD: 法律声明 (legal notice)](http://www.byhd56.com/legal.html) – the page has no content
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Hualei platform, BYHD number shape, the delivering company's number and the seller's reference on BYHD's tracker, search by reference with its dashes, scan wordings and how Peek shows them, the platform's line for an order without scans, Beijing clock, the answer for an unknown number, what Peek shows, holds back, leaves out and hands over
:::
