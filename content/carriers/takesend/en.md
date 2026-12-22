---
title: Take Send tracking: TS numbers, statuses and handoffs
description: Track a Take Send (泰嘉物流) TS parcel from China: 15-character TS2YMMDD format, scan wordings, last-mile handoffs, shipping lines and Shenzhen contact info.
slug: takesend-tracking
published: 2026-11-28
updated: 2026-12-22
---

Track a Take Send (泰嘉物流, 深圳市泰嘉物流有限公司, Takesend Logistics, founded in Shenzhen in 2009) parcel by pasting its 15-character `TS` tracking number in the box above. Take Send is a Chinese cross-border e-commerce freight forwarder operating from Shenzhen, Guangzhou, Yiwu and Hong Kong across postal channels, international express and dedicated parcel lines. Peek reads Take Send's own Kingtrans tracking page directly, dates scans abroad on their airport's or country's clock and names the delivering partner when Take Send's record gives a number Peek recognises.

## Take Send tracking number: what it looks like

Take Send waybill numbers that Peek checks automatically are 15 characters: `TS`, a six-digit date starting with `2` (`2YMMDD`), and seven more digits. With invented digits:

| Number | What it is |
| --- | --- |
| `TS2610154829173` | `TS`, a six-digit date (`261015`) and seven digits: Take Send's standard 15-character waybill layout. This shape only suggests Take Send — Peek asks Take Send's tracker before filing it there. |
| `TS2613154829173` | Month `13` is invalid: doesn't fit Take Send's date-coded lookup rule. Check for a transposed digit. |
| `TS4829173605142` | `TS` plus thirteen digits without a `2YMMDD` date: Peek won't suggest Take Send automatically, but manual selection under Take Send accepts any `TS` + 13 digits. |

Spaces, dashes and lower case don't matter when you paste the number into Peek.

**Where to find it.** The seller or dropshipping warehouse books the shipment with Take Send and provides the `TS` number in your order confirmation or dispatch email. Note that if the seller booked an express or postal channel through Take Send as an agent, they may give you the underlying carrier's tracking number (such as [DHL Express](carrier:dhl-express), [UPS](carrier:ups), [FedEx](carrier:fedex), [PostNL](carrier:postnl) or [China Post](carrier:china-post)) instead of a `TS` number. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Take Send tracking statuses explained

Take Send's tracker returns English scan lines (newest first) alongside a numeric summary status code. Peek reads the scan wording first and falls back to the record's summary label when needed:

| Take Send shows | What it means for you | Peek shows |
| --- | --- | --- |
| `The Item is at the shippers warehouse` | The order has been created while the parcel is still at the seller's warehouse. | "Label created" |
| `Shipment information received` / `Forecast has been received` | Electronic shipment forecast reached Take Send; the parcel hasn't entered Take Send's hub yet. | "Label created" |
| `Enter the distribution center` | Take Send's distribution centre scanned the parcel in — its first physical scan. | "Received by carrier" |
| `Leaving the distribution center` | Left Take Send's distribution centre. | "In transit" |
| `Scan receipt` / `Barcode scanning` | Facility processing scan after leaving the distribution centre. | "In transit" |
| `Packaged` | Bagged or packed for its international line. | "In transit" |
| `Depart from facility to service provider` | Handed off from Take Send's facility to the air-line or consolidation partner. | "In transit" |
| `Export customs declaration completed` | Export customs cleared in China before the flight — not a destination customs hold. | "In transit" |
| `Next stop destination airport` / `Arrived at destination airport` | En route to or landed at the destination country's airport. | "In transit" |
| `Custom clearance in process - import` / `The package is being submitted for customs clearance` | Going through import customs clearance in your country. | "At customs" |
| `Customs clearance completed` / `The package has been cleared through customs` | Import customs cleared; ready for handover to the local carrier. | "In transit" |
| `The package has been transferred to the service provider` | Handed over to the local delivering partner after import clearance. | "In transit" |
| `Shipment out for delivery` | Out with the local delivery driver today. | "Out for delivery" |
| `Shipment delivered` | Delivered to the recipient or designated address. | "Delivered" |

When a parcel's newest scan uses wording outside that list, Peek reads Take Send's summary status label: `Info Received` maps to "Label created", `Outbound` / `In Transit` / `Transit` to "In transit", `Delivery` to "Delivered", `Alert` to "Needs attention", and `Return` to "Returned to sender". Three administrative summary labels — `No Update`, `Enquiry` and `Case close` — describe the tracker's case status rather than where the parcel is, so Peek doesn't change the parcel's stage from them alone. Notice-only rows (such as revised sea-freight sailing forecasts) don't set a stage by themselves either, and rows dated after the check (such as a future airline `Flight Arrived（航班抵达）` timestamp) are shown apart, greyed, as steps Take Send wrote in advance, and count as scans only once that time passes.

**Times.** Scans in China (or without a place name) are read on Beijing time (UTC+8, no daylight saving). Scans tagged with a three-letter airport code (such as AMS) or a single-time-zone country code are dated on that airport's or country's clock and converted to your device's time zone, while scans in a multi-time-zone country keep their local wall clock until dated by place. On peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and the zone's name.

## Who delivers Take Send parcels

Take Send is a forwarder and first-tier agent, not a local delivery courier abroad. According to [Take Send's dedicated-line](https://www.takesend.com/zhuanxian/), [postal](https://www.takesend.com/youzheng/) and [express](https://www.takesend.com/kuaidi/) pages, last-mile delivery depends on the line the seller chose:

- **United States:** [USPS](carrier:usps), [DHL Express](carrier:dhl-express), [UPS](carrier:ups) or [FedEx](carrier:fedex) (and partners such as [YWE](carrier:ywe) on dedicated US lines).
- **United Kingdom:** [Royal Mail](carrier:royal-mail) or Yodel.
- **Germany & France:** [DPD Germany](carrier:dpd-de) / [DPD France](carrier:dpd-fr).
- **Spain & Italy:** national post ([Poste Italiane](carrier:poste-italiane) in Italy, Correos in Spain) or DPD.
- **Canada, Australia & New Zealand:** [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post) and [NZ Post](carrier:nz-post) (Take Send cites 6–9 days on its New Zealand line).
- **Japan & Russia:** Sagawa Express in Japan (5–7 days cited); postal/dedicated delivery in Russia (15–25 days cited).
- **Postal & global express channels:** [China Post](carrier:china-post), [EMS](carrier:ems), [PostNL](carrier:postnl), [Singapore Post](carrier:singapore-post), Hong Kong Post, DHL Express, UPS, FedEx and Aramex.

When Take Send's tracking record includes a partner's tracking number in its transfer field whose format another carrier claims uniquely (such as a [YWE](carrier:ywe) number on a US line), Peek shows that carrier and its number. It follows the parcel there once that carrier has scanned it, if Peek can read its tracking.

**Customs and import charges.** Take Send offers VAT-prepaid (DDP) European lines and commercial clearance on dedicated routes, as well as a duty-payment service for DHL and UPS shippers, but whether taxes or handling fees are prepaid depends on what the seller booked. For what recipients may have to pay at import, see [parcels held at customs](guide:customs).

## Take Send parcel stuck, delayed or missing

- **Stuck on `The Item is at the shippers warehouse`, `Shipment information received` or `Forecast has been received`.** Take Send has only received the electronic forecast; the parcel hasn't reached its distribution centre yet. Ask the seller if no `Enter the distribution center` scan appears after a few days.
- **No updates after `Depart from facility to service provider` or `Export customs declaration completed`.** Wait through the flight and destination arrival scan; peak-season backlogs can pause updates for several days at destination hubs. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Tracker shows `Alert`, `No Update`, `Enquiry` or `Case close`.** `Alert` flags a problem with the parcel ("Needs attention" in Peek), without saying which. `No Update`, `Enquiry` or `Case close` are internal case statuses on Take Send's tracker — contact the seller if the parcel is overdue.
- **Delivered but not received, lost, damaged or returned.** Check whether a partner courier took over final delivery (Peek shows "Delivery with …" when Take Send's record names one) or ask the seller for the local courier's number. Because the seller is Take Send's client, refunds, claims and reshipments go through the seller or marketplace. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Take Send contact number and customer service

As read on takesend.com on 15 December 2026, Take Send's [about](https://www.takesend.com/about/) and [support centre](https://www.takesend.com/kefu/) pages (in Chinese) list:

- **National hotline (China):** 400-098-5699, Monday–Friday 09:00–18:00, Saturday 09:00–16:00, Sunday 11:00–18:00 (China time).
- **Shenzhen Longhua headquarters:** 0755-83895699 (+86 755 8389 5699 from abroad), operations 0755-86180676 — Building B, Zhiyuan Yungu, No. 73 Guanlan Avenue, Longhua District, Shenzhen, Guangdong.
- **Other self-operated branches:** Shenzhen Futian 0755-83249387, Guangzhou 020-81002670, Yiwu (Zhejiang) 0579-85812895.
- **Online & WeChat:** online chat (`在线客服`) and Enterprise WeChat (`企业微信`) on [takesend.com](https://www.takesend.com/); official WeChat ID takesend.

Take Send's support serves Chinese e-commerce shippers and account holders. If you are an overseas buyer waiting on an online order, contact the seller or marketplace first.

## Track a Take Send parcel with Peek

- **A date-coded `TS` number:** Paste a 15-character number (for example `TS2610154829173`, invented) into [Peek](/). Because this shape only suggests Take Send, Peek asks Take Send's tracker before filing it there ("Checking tracking services…") and confirms "Take Send has this parcel." once Take Send finds it. If Take Send doesn't know it yet, tap "Change" and pick Take Send under "Fits this number" (or use "Change carrier" later).
- **A Take Send tracking link:** Pasting a k5.takesend.com/WebTrack?bills=… link selects Take Send straight away.
- **Another `TS` number or partner number:** Any `TS` + 13 digits works if you choose Take Send manually (typing Takesend Logistics or 泰嘉物流 finds it too). If the seller gave you a DHL, UPS, FedEx, USPS or postal number instead, paste it straight into Peek — Peek follows more than 5,500 carriers.

Peek queries Take Send's Kingtrans K5 tracker directly in English and shows the stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Delivered", "Needs attention", "Returned to sender"), the scan history with wording and place (omitting Take Send's own company name when written in the place column, and holding back future-dated rows until that time passes), and the destination country. Peek shows no expected delivery date, weight or service name (the tracker doesn't provide them). Because Take Send has no direct public tracking link in Peek's catalog, Peek shows no "Open the Take Send website" button when Take Send's own tracker answers whether you typed the number or pasted a k5.takesend.com link; while only a tracking service has answered, the link under the number opens that service's site (such as "Open the 17TRACK website"), and once handed over to a delivering partner with a tracking page, it opens that carrier's site.

When Take Send's record names a partner's tracking number that Peek recognises at high confidence (such as [YWE](carrier:ywe) on a US line), Peek shows "Delivery with YWE" (or "Announced to YWE, not received yet" before the partner scans it). It follows the parcel on the partner's tracking once the partner has scanned it, if Peek can read that tracking.

While Take Send has no record yet, Peek shows "Waiting for Take Send" and keeps checking; after two days not found, Peek shows "Check the tracking number" and adds that a parcel from abroad can take days to show up. As long as Take Send's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open, or on its delivery day with notifications on, and hourly otherwise. On the day Take Send says the parcel is out for delivery, those checks come up to every 2 minutes from 6 a.m. on that scan's clock (or Beijing time when no zone is given). That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. After 12 hours at "Label created" or "Received by carrier", or after two days without news, Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When notifications are off and nobody has opened Peek or its link for an hour, Peek checks every 6 hours, even out for delivery. Once another carrier takes over delivery, Peek follows that carrier's pace and limits instead, and "Get help from …" switches to that carrier's help page if it has one.

After four days without a new scan on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags the date — for example "No tracking update since Mon 12 Oct". On "Received by carrier" or "In transit", Peek also shows "Parcels often go quiet on long flights, at customs or over a weekend." (after three weeks, "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.") and "Get help from Take Send" linking to Take Send's support centre. On "Label created", neither quiet note nor help link appears: after 24 hours, Peek says "The sender hasn’t handed it to Take Send yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't contact Take Send or the seller for you.

## Questions about Take Send tracking

### What is Take Send (泰嘉物流)?

Take Send (深圳市泰嘉物流有限公司, Takesend Logistics) is a Chinese cross-border logistics provider founded in 2009 and headquartered in Shenzhen, with branches in Guangzhou and Yiwu. It ships e-commerce parcels via postal channels, international express (as a first-tier agent for DHL, UPS, FedEx and others) and dedicated country lines.

### Why does my Take Send tracking number start with `TS26…`?

Take Send waybills carry `TS`, a six-digit date (`2YMMDD`) and seven digits — 15 characters total (for example `TS2610154829173`, invented). Peek checks Take Send directly for numbers matching that shape.

### Who delivers Take Send parcels after they arrive in my country?

It depends on the line the seller booked: for example USPS, DHL, UPS, FedEx or YWE in the US; Royal Mail or Yodel in the UK; DPD in Germany and France; Canada Post, Australia Post or NZ Post in those countries. When Take Send's record gives a tracking number only one partner uses, Peek shows that partner, and follows the parcel there once the partner has scanned it, if Peek can read its tracking.

### Why does Take Send say `Export customs declaration completed`?

That scan confirms export clearance in China before the international flight, not destination import customs. Your country's import customs step appears later as `Custom clearance in process - import` and `Customs clearance completed`.

### How do I contact Take Send?

Overseas buyers should contact the seller or marketplace first. Take Send's Chinese support centre ([takesend.com/kefu/](https://www.takesend.com/kefu/)) lists national hotline 400-098-5699 (Mon–Fri 09:00–18:00, Sat 09:00–16:00, Sun 11:00–18:00, China time), and its [about page](https://www.takesend.com/about/) gives Shenzhen HQ 0755-83895699 (+86 755 8389 5699 from abroad).

:::sources
- [Take Send: 首页 (home page)](https://www.takesend.com/) – company overview, Shenzhen headquarters, East/South China and Hong Kong branches, main express, dedicated-line and cloud-warehouse services
- [Take Send: 关于我们 (about us)](https://www.takesend.com/about/) – founded 2009, Shenzhen/Guangzhou/Yiwu branches, 150 core staff, >5,000 m² office space, strategic carrier partners, hotline 400-098-5699, branch phone numbers and addresses, service hours and WeChat ID takesend
- [Take Send: 客服中心 (support centre)](https://www.takesend.com/kefu/) – support portal, transit-time updates, hotline and hours
- [Take Send: 专线小包 (dedicated lines)](https://www.takesend.com/zhuanxian/) – country-specific dedicated lines, last-mile partners (USPS/DHL/UPS/FedEx, Royal Mail/Yodel, DPD, Canada Post, Australia Post, NZ Post, Sagawa Express, Correios, Poste Italiane/Correos) and cited transit times
- [Take Send: 邮政渠道 (postal channels)](https://www.takesend.com/youzheng/) – China Post, EMS, Hong Kong Post, Singapore Post, PostNL and DHL Germany postal channels
- [Take Send: 国际快递 (international express)](https://www.takesend.com/kuaidi/) – first-tier agent channels for DHL, UPS, FedEx, DPD and Aramex
- [Take Send: 关税代缴 (duty payment)](https://www.takesend.com/payduty/) – shipper duty-payment service for DHL and UPS parcels
- [Take Send: K5 tracking page](http://k5.takesend.com:8180/WebTrack) – Kingtrans tracking form and status tabs
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `TS2YMMDD` + 7-digit detection and recognition rule, Kingtrans K5 lookup, scan wordings and `trackstatus` codes, Beijing/airport/country scan clock handling, future-dated row holding and partner hand-off extraction
:::
