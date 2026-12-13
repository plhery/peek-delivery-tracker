---
title: Huaya Express tracking: HYYT numbers, statuses and help
description: Track a Huaya Express (华亚运通) HYYT…GZ parcel from Guangzhou: number format, status meanings, why tracking stops after customs and who to contact.
slug: huaya-express-tracking
published: 2026-10-28
updated: 2026-12-13
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) is a Guangzhou freight forwarder shipping online orders abroad from China. Huaya publishes no number format; the waybills Peek knows are `HYYT`, twelve digits and `GZ`: paste yours in the box above, or follow the 物流跟踪 (logistics tracking) link in the top menu of hyytgz.com. Huaya's tracking ends at `It has been handed over to the service provider.` or after some of the local carrier's scans (in the US, at times up to `Delivered`), and it never names that carrier or its number, except on a line through DHL in Germany and a line into Mexico, where it copies DHL's and J&T Express's scans, and on a Swedish line that names Early Bird.

## Huaya Express tracking number: what it looks like

Huaya publishes no number format. The layout Peek knows is HYYT, twelve digits and GZ. Example numbers, all made up:

| Number | What it is |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, twelve digits, GZ: the shape of a Huaya Express waybill. |
| `HYYT00000000017GZ` | Eleven digits: one got lost in copying. Copy it again from the seller's message. |
| `RR482910576CN` | A postal number ending in CN: [China Post](carrier:china-post) tracks it, not Huaya. |

Peek reads the number with or without spaces, in capitals or not.

**Getting the number.** Huaya works for shops: its home page names Shopify stores, Vova, DHgate (敦煌) and Facebook sellers. So the number comes from the shop you ordered from; if it hasn't arrived, see [how to find your tracking number](guide:find-tracking-number). Huaya's tracker also takes the shop's order reference, typed exactly as the shop wrote it, dashes and all.

**A tracking link with an IP address.** Huaya's tracker isn't on hyytgz.com but on a numeric address over plain HTTP. Paste a link to it, with `trackIndex.htm`, `documentCode=` and your number in it, straight into Peek. The 物流跟踪 link in the site's footer opens 17TRACK, a tracking service, instead.

## Huaya Express tracking statuses explained

Huaya's tracker has a Chinese and an English version. The scan lines Peek knows from it are in English, except the warehouse receipt and some later lines about the airport, the flight, customs and the hand-over, which can come in Chinese, and one line from Sweden, in Swedish. In the order a parcel gets them:

| Huaya says | What it means for you |
| --- | --- |
| `Shipping Label Created` | The label of the carrier that will deliver it in your country exists: order data only, Huaya doesn't have the parcel yet. |
| `Shipment not yet received or processed` | Also the delivering carrier's line, relayed before the parcel reaches Huaya's collection point: that carrier has only the order data, and Huaya doesn't have the parcel yet either. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya has the parcel at its Guangzhou warehouse: the first scan in its hands. The Chinese line says it arrived at the receiving point. |
| `Package departed from the warehouse` | It has left that warehouse. |
| `Customs export clearance completed` | Mainland China has cleared it for export. Your country's import check comes later. |
| `Package handed over to airline` | Handed to the airline for the international leg. |
| `Shipment Announced` | Huaya has notified the carrier that will deliver it in your country. That carrier hasn't received it yet. |
| `Package in transit to destination country` | Travelling to your country. |
| `Package arrived at destination country` | It has reached your country. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Your country's customs have let it through; the local carrier still has to collect it. |
| `It has been handed over to the service provider.` | The local carrier has collected it. Huaya names neither that carrier nor its number, and the lines Peek knows after this one are a US carrier's scans: `Arrived at Origin Hub`, at its first hub, by Chicago's O'Hare airport, then `Departed Origin Hub`, `Arrived at Destination Hub` (its hub nearest you), `Departed Destination Hub`, `Arrived At Warehouse`, its warehouse before the delivery round, `Out for Delivery`, the round itself ("Out for delivery" in Peek), and `Delivered`, at your town ("Delivered" in Peek). |
| `Din leverans ?r bokad med Early Bird.` | Swedish for "Your delivery is booked with Early Bird": in Sweden, [Early Bird](carrier:early-bird) will deliver the parcel. Huaya's tracker writes the `ä` of `är` as `?`. |

Huaya's times come without a time zone: they're Beijing time, except on the DHL scans it copies and the US carrier's scans at a US town, which keep the time of the place where the parcel was scanned, and on the J&T Express scans it copies on a line into Mexico, which are on Mexico City time. If the tracker has nothing for a number, its 参考号 (reference) column repeats the number and the rest of the row stays blank.

## Who delivers Huaya Express parcels

Huaya's tracking record names no delivering company and no second number, apart from DHL in the DHL scans it copies on a line through Germany, J&T Express in the scans it copies on a line into Mexico, and Early Bird in the Swedish line. Its website doesn't settle it either: its pages for sellers don't agree with themselves. The UK line's page ends with USPS, and the Australia line's page has the parcel flown to the US for USPS. The carrier that delivers your parcel is the one the seller names, so ask the seller for that carrier and its tracking number. Import charges are covered in [parcels held at customs](guide:customs).

## Huaya Express parcel not arriving or tracking stuck

**Only `Shipping Label Created` or `Shipment not yet received or processed`.** Both are the delivering carrier's order data, sent before the parcel reaches Huaya's warehouse in Guangzhou. From a day after the first of these lines, Peek shows "The sender hasn’t handed it to Huaya Express yet." under "Label created", without its note about parcels going quiet on the way; four days after the newest of these lines, its card also says "No tracking update since" and that line's date. If nothing follows for several days, ask the seller whether it has been handed over.

**Last line `It has been handed over to the service provider.`** Huaya's tracker may add nothing after it: the later lines seen so far are a US carrier's scans, from `Arrived at Origin Hub` up to `Delivered`. Once Huaya has scanned the parcel in, four days without a new scan brings Peek's note "Parcels often go quiet on long flights, at customs or over a weekend.", and over three weeks brings "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." — both with a "Get help from Huaya Express" link. The parcel now travels under the local carrier's own number: ask the seller for the carrier and that number, and track it there. Background in [tracking a parcel from China](guide:tracking-from-china).

**Waiting after the import customs line.** Customs are done and the parcel is waiting for the local carrier to collect it. If several days pass without the hand-over line, tell the seller. See [why tracking stops updating](guide:tracking-not-updating).

**No result.** Peek takes Huaya's answer for a number it doesn't know (above) as Huaya listing the shipment without a scan yet: it keeps checking and shows "Waiting for Huaya Express", with no request to check the number. So check what you typed against the seller's message yourself: HYYT, twelve digits, GZ. If it's right and Huaya still has nothing, ask the seller to confirm it booked the parcel with Huaya.

**Late, lost or returned.** Huaya's claim terms are written for the shops that book with it, not for you. Ask the seller for a new parcel or a refund, and if the seller stops answering, open a dispute on the marketplace you bought from. See [lost parcels](guide:lost-parcel), [returned to sender](guide:returned-to-sender) and [delivered but not received](guide:delivered-not-received).

## Huaya Express contact number and customer service

As read on 13 December 2026 on hyytgz.com, all in Chinese:

- **Phone**: `18039073131` (company service hotline, 公司服务热线) and `19927659392` (contact phone, 联系电话) in the site footer. Both are Chinese mobile numbers: add `+86` when calling from outside mainland China. No hours or languages are given.
- **Email**: `2065332407@qq.com`, a QQ Mail address labelled as the company email (公司邮箱).
- **Form**: the 投诉建议 (complaints and suggestions) page asks for your name (姓名), mobile number (手机号码), email address (邮箱) and message (留言).
- **Address**: 广东省广州市白云区嘉禾街道望岗西岭路8号A栋1楼, in Guangzhou's Baiyun district, as the footer of its pages gives it.
- **Contact page**: the 联系我们 (contact us) page, where Peek's "Contact Huaya Express support" link leads, adds `15659593733` (also on WeChat, 微信同步) beside `19927659392`, and gives another address in Baiyun: 广州市白云区鹤龙街道黄边二街水仙塘工业园18一楼.

The 关于我们 (about us) and 服务网点 (branches) pages hold nothing but a title, and no page is written for recipients. Start with the shop for anything about your order.

## Track a Huaya Express parcel with Peek

Paste an HYYT…GZ number, or a link to Huaya's tracker with it after `documentCode=`, and [Peek](/) files it under Huaya Express straight away: in Peek's catalog that layout belongs to Huaya alone. A shop's order reference looks like nothing in particular, but Peek follows more than 5,500 carriers: enter the reference, then pick Huaya Express under "Change" (华亚运通 or GZHY bring it up too). For a parcel you've added already, use "Change carrier". Peek then also shows the number Huaya tracks the order under. Peek drops dashes, though, so look up a reference with dashes on Huaya's own tracker.

Peek gets its updates from Huaya's own tracker: each line in Huaya's own words with its place when it has one, plus the destination country. The label line and `Shipment not yet received or processed` show as "Label created", the warehouse scan as "Received by carrier", the later lines above as "In transit", and the US carrier's `Out for Delivery` and `Delivered` as "Out for delivery" and "Delivered". Times are converted from Beijing to your device's time zone (DHL's copied scans and the US carrier's scans at a US town from the time where the parcel was scanned, J&T Express's copied scans from Mexico City time); on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name. If Huaya's tracker shows a line whose time hasn't come yet in Beijing, Peek leaves it out of the scans until then. Peek also holds back a line the record shows was written more than twelve hours before the time it carries, or more than six hours before it in the same second as such a line: a forecast, not a scan. The history then opens with "Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." until the parcel is delivered or returned, and "Show them" lists these lines, greyed, each with "Predicted for" and its day while that day is ahead, "Written in advance for" once it has passed; they never count as a scan, change the status or send an alert. If one of them is a delivery whose time has come and no scan says the parcel was delivered or returned, Peek adds under the status: "Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express." Huaya gives no delivery date, so Peek shows none.

Huaya's record gives Peek no delivering company or number to follow, so Peek stays with Huaya's tracker, whose history ends at the hand-over line or with a US carrier's scans after it, at times up to the delivery; only on a line through DHL in Germany or a line into Mexico does it go on, with the DHL or J&T Express scans Huaya copies. To follow the rest, add the local carrier's number from the seller as a second parcel.

Peek counts both customs lines as in transit, since they report clearance, not a hold, but the Chinese `航班落地，清关中` (landed, clearance under way) as "At customs". So of Huaya's own lines, "Important steps" (delivery, pickup, customs, missed attempts and returns) alerts you only to that one, and "Delivery only" stays quiet. DHL's and J&T Express's copied scans and the US carrier's alert you like any carrier's: the delivery round and the delivery under "Delivery only" too.

While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, and up to every 2 minutes from 6 a.m. local time on the day the parcel shows "Out for delivery" (slowing to every 5 minutes once 4 hours pass without Peek storing a new scan, and back to the regular pace after 8 hours), while Huaya's own tracker answers (through tracking services alone, hourly, every 3 hours after a quiet day and up to every 15 minutes on that day); otherwise hourly. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. You can choose "Every scan", "Important steps" or "Delivery only", and "Contact Huaya Express support" links to Huaya's contact page. Peek can't contact Huaya Express or the shop for you.

## Questions about Huaya Express tracking

### What is Huaya Express (华亚运通)?

It is 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), a Guangzhou forwarder founded in 2004 that ships for Shopify stores, Vova, DHgate and Facebook sellers. Its site says it mainly uses China Post, its own duties-included lines to the US and Europe, lines for sensitive goods and the big four express companies.

### What does a Huaya Express tracking number look like?

Huaya publishes no number format; the waybills Peek knows are 18 characters: `HYYT`, twelve digits and `GZ`. Paste it into the box above in Peek (which detects Huaya Express straight away) or open Huaya's tracker via the top-menu 物流跟踪 link on hyytgz.com.

### Why does my Huaya Express tracking say "Shipping Label Created" for days?

`Shipping Label Created` and `Shipment not yet received or processed` come from the destination carrier's order data before the parcel reaches Huaya's warehouse in Guangzhou. Wait for `Package received & scanned at warehouse` (`到达收货点`), and ask the seller if several days pass with no warehouse scan.

### Why has my Huaya tracking stopped at "It has been handed over to the service provider."?

Huaya's leg ends once a local carrier in your country collects the parcel after import customs. Huaya names neither that carrier nor its number, even when it passes on a US carrier's scans (at times up to `Delivered`); only a line through DHL in Germany and a line into Mexico, whose DHL and J&T Express scans it copies, and a Swedish line that names Early Bird say who delivers. Ask the seller for the carrier and its number.

### Who do I contact about a missing or delayed Huaya Express parcel?

Contact the shop or marketplace you bought from: Huaya's claim terms are written for shippers, and hyytgz.com lists only Chinese mobile numbers (`18039073131`, `19927659392` and, on its contact page, `15659593733`), a QQ Mail address (`2065332407@qq.com`) and a complaints form, all in Chinese, and no page written for recipients.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (home)](http://hyytgz.com/) – company name, founded in 2004, shops it serves, main services, the 物流跟踪 links (tracker in Chinese and English, 17TRACK), hotline `18039073131`, contact phone `19927659392`, company email, full Baiyun street address
- [Huaya Express: 欧洲双清包税小包 (Europe and UK lines)](http://hyytgz.com/ywfw.php?id=21) – UK lines with US text ending with USPS; claim terms for shippers
- [Huaya Express: 澳大利亚专线小包 (Australia line)](http://hyytgz.com/ywfw.php?id=27) – Australia line flown to the US for USPS; claim terms for shippers
- [Huaya Express: 投诉建议 (complaints and suggestions)](http://hyytgz.com/message.php) – the form's fields
- [Huaya Express: 关于我们 (about us)](http://hyytgz.com/about.php) – no content
- [Huaya Express: 服务网点 (branches)](http://hyytgz.com/outlets.php) – no content
- [Huaya Express: 联系我们 (contact us)](http://hyytgz.com/contact.php) – mobile `15659593733` (WeChat), second Baiyun address
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – English company name, tracker address and links, HYYT shape, scan wordings and meanings (the US carrier's up to `Delivered`, the delivering carrier's line before the collection point), Beijing clock (the local clock for DHL's copied scans and the US carrier's scans at a US town, Mexico City time for J&T Express's copied scans), lines dated after a check, unknown-number answer, search by reference, no delivering carrier named, what Peek shows
:::
