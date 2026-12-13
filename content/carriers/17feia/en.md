---
title: 17FEIA tracking: FEI…YQ numbers, statuses and delivery
description: Track a 17FEIA (一起飞) parcel from China: FEI…YQ 17-character number format, "Awaiting carrie scan" and customs statuses, DPD/DHL/FedEx handover and support.
slug: 17feia-tracking
published: 2026-11-03
updated: 2026-12-13
---

Track a 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) parcel from China by pasting its 17-character `FEI…YQ` number (`FEI`, two letters such as `SZ`, ten digits and `YQ`) in the box above or on www.17feia.com. 17FEIA dispatches parcels from its Shenzhen or Shanghai warehouses, clears import customs and hands delivery to a local partner — when its record names DPD Germany, DHL or FedEx with a partner number, Peek follows the handover automatically.

## 17FEIA tracking number: what it looks like

Peek knows 17FEIA's numbers as FEI, two letters, ten digits and YQ: 17 characters in all. For departures from Shenzhen, the two letters after FEI are SZ. Every example below is made up:

| Number | What it is |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, two letters, ten digits and YQ: a 17FEIA number. Peek names 17FEIA from the number alone. |
| `FEISZ482910573YQ` | Only nine digits: not 17FEIA's shape. Check for a missing digit. |
| `FEISZ4829105736AB` | Two letters other than YQ at the end. Peek doesn't name 17FEIA from the number alone, but asks 17FEIA's tracker whether it has it. |
| `HHWKG4829105736YQ` | YQ, but HHW in front: a [HuaHan Logistics](carrier:huahan) number. |

In Peek, small letters, spaces and dashes don't matter.

**Where to find it.** In the shipping email, on your order page, or in your forwarder account if you used one. Otherwise, see [how to find your tracking number](guide:find-tracking-number). Later, 17FEIA's record can also give Peek the delivering carrier's own number.

## 17FEIA tracking statuses explained

17FEIA's record gives most lines a short label in Chinese and a line of text, newest first. Peek shows the English text and reads the step from the label. 17FEIA's own lines, in the order a parcel usually meets them:

| 17FEIA says | What it means for you | Peek shows |
| --- | --- | --- |
| `Item information received.` | 17FEIA has the parcel's details, not the parcel. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | On its way to 17FEIA's warehouse, which doesn't have it yet. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | 17FEIA's warehouse in Shenzhen or Shanghai has the parcel. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | The warehouse waits for 17FEIA's customer, who booked the shipment, to confirm the order. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | The order is confirmed. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | The parcel left the warehouse. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | The parcel is being declared for export in China, a routine step before the flight. Customs aren't holding it, and it isn't your country's customs. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | The flight has left China. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | A stop on the way, then the next flight. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Landed where the parcel clears import customs. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | A customs broker took the shipment to its warehouse for clearance. Not a delivery to you. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Import customs are checking it. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`), `Customs inspection in Progress, Awaiting inspection result.` (`海关查验中，等待海关通知查验结果`) | After the flight landed at the clearance port, import customs are inspecting the shipment and haven't released it, or haven't given the result of the inspection yet. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Import customs let it through. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Handed in at the delivering carrier's depot. That carrier's first scan comes next. ("carrie" is the tracker's spelling.) | "In transit" |

**Lines that move nothing, and domestic returns.** Four lines followed by a date are plans written ahead, not scans, and Peek leaves them out: `Estimated departure date:` (`预计起飞日期`), `Estimated sail date:` (`预计开船时间`), `Estimated Arrival at Clearance Port on:` (`预计到达清关港时间`) and `Estimated arrival at destination port on:` (`预计到达目的港时间`). `Flight delayed.` (`航班延误`) means the flight is late: Peek keeps the status of the line before it. A `国内退回` label means the parcel is going back to the sender inside China, which Peek shows as "Returned to sender".

**The progress bar.** 17FEIA's tracking page also shows a bar from 仓库收货 (warehouse receipt) through 飞机起飞 (plane took off) and 飞机落地 (plane landed) to 成功签收 (signed for). Peek doesn't copy the bar, but shows a line labelled 成功签收 as "Delivered".

**The delivering carrier's lines.** After the hand-over, 17FEIA's tracker can pass on the delivering carrier's scans, labelled 运输途中 (in transit), in that carrier's words and with its place, such as DHL's `The international shipment has been processed in the export parcel center`. Peek reads them by their words: a receipt stays "In transit", while out for delivery or delivered move the status on.

**Why the times look out of order.** The warehouse steps in China are on Beijing time (UTC+8), 8 hours ahead of London and 13 ahead of New York in winter. The delivering carrier's scans are on local time. The flight and customs lines name no place, and the time zone 17FEIA gives them isn't always theirs. Go by the order of the lines.

## Who delivers 17FEIA parcels

After import customs, 17FEIA hands the parcel to a carrier that takes it on to you. On [17feia.com](https://www.17feia.com/), 17FEIA describes air, road (truck) and ocean freight serving the EU, the UK and the Americas across 100+ dedicated lines and 400+ last-mile partners. Its homepage cites 20–22 days for core products and delivery in as little as 14 days to the UK, 15 days to Europe (7 days for bulky e-commerce goods) and 20 days to the US.

**What Peek's code shows.** Peek knows three names 17FEIA gives its partners: DPD-DE for [DPD Germany](carrier:dpd-de), DE-DHL for [DHL](carrier:dhl) in Germany and FEDEX-GROUND for [FedEx](carrier:fedex). It reads five destinations on 17FEIA's record: Germany, France, the Netherlands, Poland and the United States. One history in Peek's code shows DHL in Germany taking a parcel bound for France, to hand it to the company that delivers there.

**Missed delivery.** Attempts and pickup follow the delivering carrier's rules: ask it, with its own number. See [missed delivery](guide:missed-delivery).

**Customs in the EU.** Goods bought online from outside the EU carry a €3 customs duty per item on parcels worth up to €150, since 1 July 2026, and a €2 Union handling fee per item, whatever the value, since 1 November 2026. The €3 duty applies until 1 July 2028. An item is the goods sharing a tariff classification, description and, where required, origin. Peek couldn't check how these are charged on a 17FEIA parcel: ask the seller or your forwarder whether your price included them. Elsewhere, what you owe depends on your country. While import customs inspect the shipment and haven't released it, 17FEIA's record reads `Customs inspection in Progress, Release Pending.` See [parcels held at customs](guide:customs), and before paying after a text or email, [delivery scam texts](guide:delivery-scam-texts).

## 17FEIA parcel not updating, lost or returned

17FEIA works for whoever booked the shipment: the seller, or the forwarder you used. For a late, lost, damaged or returned parcel, contact them first.

**Number not found.** For a number it doesn't know, 17FEIA's tracker shows no progress. The parcel shows "Waiting for 17FEIA" and Peek keeps checking. If 17FEIA still doesn't know the number two days later and nothing else has answered for it, Peek shows "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Check the number against the shipping message: FEI, two letters, ten digits, YQ.

**Stuck on `The order has information pending customer confirmation.`** If you used a forwarder, check your account or messages there. Otherwise, ask the seller.

**Quiet for days.** After `Flight has departed.`, there may be nothing new for days. If a parcel stays at "Label created" for 24 hours without a carrier scan, Peek shows "The sender hasn’t handed it to 17FEIA yet." After four days without a scan, it still flags "No tracking update since …", while the handover line takes the place of the quiet notes. On "Received by carrier" or "In transit" — never on "At customs" — four days without a new line flags the day of that line ("No tracking update since Mon 12 Oct") and shows "Parcels often go quiet on long flights, at customs or over a weekend." After three weeks without updates, it switches to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." See [why tracking stops updating](guide:tracking-not-updating) and [tracking parcels from China](guide:tracking-from-china).

**Delivered, but nothing came.** Check around your home and ask neighbours, then the delivering carrier and the seller. See [delivered but not received](guide:delivered-not-received).

**Lost or returned.** Ask the seller or forwarder for a refund or a new parcel. See [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## 17FEIA contact and customer service

As read on 13 December 2026, [17feia.com](https://www.17feia.com/) lists these contact details for Shanghai Hongshan International Logistics Co., Ltd. (`上海宏杉国际物流有限公司`):

- **Enquiry phone (`咨询电话`):** `400-880-9976`, a Chinese service number.
- **Email (`电子邮箱`):** `info@17feia.com`.
- **Office address (`办公地址`):** 7/F, Building G, Minggu Technology Park, No. 7001 Zhongchun Road, Minhang District, Shanghai (`上海市闵行区中春路7001号明谷科技园G栋7层`).

About your order, ask the seller or forwarder that booked the shipment first: they are 17FEIA's customers. For the delivery itself, ask the delivering carrier.

## Track a 17FEIA parcel with Peek

[Peek](/) names 17FEIA at once from a FEI…YQ number ("Detected carrier"): no other carrier Peek follows uses this shape. A link to 17FEIA's tracking page with the number after `orderNumber=` works too. No postcode or account is needed.

For any other number, such as the delivering carrier's, paste it all the same: Peek follows more than 5,500 carriers. When the shape fits several carriers, none of them for sure, Peek shows "Checking tracking services…" while it asks around; when it fits none, Peek looks it up once you add it. To set the carrier yourself, tap "Change" and search for 17FEIA, Feia or 一起飞, or use "Change carrier" on a parcel you've already added. Peek asks 17FEIA only about numbers made of FEI, two letters, ten digits and two letters: for another one, the line says 17FEIA "doesn’t issue numbers like this one".

Peek shows the status, each line in 17FEIA's English with its place where it gives one, and the destination country. It reads the warehouse steps on Beijing time and the delivering carrier's scans on their place's local time, and shows times in your device's time zone. The flight and customs lines name no place, so Peek takes the clock of the lines around them: Beijing time until a line says the flight arrived, then the delivering carrier's clock if 17FEIA passes on its scans, else your country's. Those times can be a few hours off. Peek leaves out the progress bar, the origin, postcodes and the weight. 17FEIA gives no expected delivery date, service name, sender or recipient details, or proof of delivery. "Open the 17FEIA website" opens 17FEIA's tracking page with the number filled in.

When 17FEIA names DPD Germany, DHL or FedEx with a number of that carrier's shape, the parcel card says so ("Delivery with DPD Germany", for example) and lists that number after 17FEIA's. While that carrier has only the announcement of the parcel, with no scan of its own, the card says "Announced to …, not received yet" instead. Once that carrier shows a scan at least as recent as 17FEIA's newest, Peek follows the parcel there and keeps 17FEIA's history. When 17FEIA's tracker can't be reached, Peek asks tracking services instead and shows their history, in their words.

While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, and up to every 2 minutes from 6 a.m. on the carrier's clock on the day the parcel goes out for delivery, while 17FEIA's own tracker answers; otherwise hourly. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have the parcel open or notifications are on. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. It can notify you of "Every scan", "Important steps" or "Delivery only"; "Important steps" includes customs at the clearance port, not the export declaration in China. Peek can't contact 17FEIA, the seller or your forwarder for you.

## Questions about 17FEIA tracking

### What is 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics Co., Ltd. / 上海宏杉国际物流有限公司, founded in 2005 in Shanghai) is a Chinese cross-border logistics company that receives parcels at its Shenzhen or Shanghai warehouses, sends them abroad by air, truck or sea, and hands them to a local carrier after import customs. Its waybills are 17 characters: `FEI`, two letters, ten digits and `YQ`.

### Where can I track an FEI…YQ number?

Paste the full 17-character `FEI…YQ` number (or a `17feia.com` link containing `orderNumber=`) into the box above in Peek, which detects 17FEIA immediately, or look it up directly on www.17feia.com.

### What does "Arrived at delivery hub，Awaiting carrie scan." mean on 17FEIA tracking?

Import customs are finished and 17FEIA has dropped the parcel at the local delivery carrier's depot ("carrie" is 17FEIA's spelling), waiting for that carrier's first scan. Once the local carrier scans it, its tracker may update ahead of 17FEIA's.

### Who delivers 17FEIA parcels after customs?

The local carrier 17FEIA hands the parcel to after import clearance. Peek's code recognises handovers to DPD Germany (`DPD-DE`), DHL in Germany (`DE-DHL`) and FedEx (`FEDEX-GROUND`) when 17FEIA's record includes that carrier and number; otherwise, ask the seller or forwarder.

### Who do I contact if my 17FEIA parcel is stuck or missing?

Contact the seller or forwarder that booked the shipment first: they are 17FEIA's customers. For delivery, contact the local carrier once it has scanned the parcel. `17feia.com` lists enquiry phone `400-880-9976`, email `info@17feia.com` and its Shanghai office address.

:::sources
- [17FEIA: 首页 (home)](https://www.17feia.com/) – Shanghai Hongshan International Logistics Co., Ltd. (founded 2005), EU/UK/Americas air, road and sea freight, 100+ dedicated lines, 400+ last-mile partners, reference transit times, enquiry phone `400-880-9976`, email `info@17feia.com` and Shanghai office address (read 13 December 2026)
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 customs duty per item up to €150 since 1 July 2026, €2 Union handling fee since 1 November 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per item whatever the value, what an item is
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – names, number shape and Shenzhen departures, tracker and link, labels, dropped estimate labels, domestic returns (`国内退回`), lines and stages (including customs inspections), progress bar, warehouses, clocks, partners, destinations, what Peek reads, the hand-over
:::
