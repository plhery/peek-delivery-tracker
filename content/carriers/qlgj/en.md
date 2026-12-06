---
title: Qilin International (QLGJ) tracking: QL…YQ numbers & help
description: Track a Qilin International (QLGJ / 琪林国际物流) parcel from China: 17-character QL…YQ format, scan meanings, DHL European hand-offs and contact guide.
slug: qilin-international-tracking
published: 2026-11-29
updated: 2026-11-29
---

Track a **Qilin International** (QLGJ / Guangzhou Qilin International Logistics Co., Ltd. / 广州市琪林国际物流有限公司) cross-border parcel by pasting its 17-character `QL…YQ` tracking number in the box above. Qilin International is a Chinese cross-border e-commerce logistics provider handling small parcels, international express, air-plus-delivery lines, land freight, FBA DDP shipments and warehousing alongside postal channels such as China Post (registered, ordinary, ePacket/EUB, EMS) and PostNL small packets. Peek queries Qilin International's tracking system directly (`http://www.qlgj168.com:8082/`), shows in English the Chinese lines it knows and follows the carrying partner's tracking number when Qilin International gives one Peek recognises.

## Qilin International tracking number: what it looks like

Qilin International waybills are 17 characters long: `QL`, thirteen digits and `YQ`. With an invented example:

:::anatomy QL 4829173605142 YQ
- QL | Qilin International prefix (`琪林`)
- 4829173605142 | Thirteen-digit shipment serial
- YQ | Suffix
:::

| Number | What it is | How Peek recognises it |
| --- | --- | --- |
| `QL4829173605142YQ` | 17 characters: `QL`, thirteen digits and `YQ`. | Detected automatically as Qilin International at high confidence. |
| `QL482917360514YQ` | Only 12 digits between `QL` and `YQ`. | Doesn't match Qilin International's 17-character format. |

Spaces, hyphens and lowercase letters don't matter when you paste into Peek.

**Where to find it.** The online merchant or cross-border seller sends the `QL…YQ` tracking number in your shipping email or order details page once the parcel is booked. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What Qilin International tracking statuses mean

Qilin International's Hualei feed combines English sorting and flight updates with Chinese transit notices and relayed [DHL](carrier:dhl) scans on European routes. Peek shows in English the Chinese lines it knows and maps every scan to its standard stages:

| Qilin International shows | What it means for your parcel | Peek shows |
| --- | --- | --- |
| `shipment information received`, or a French partner's pre-advice (`your parcel will soon be handed over to us! it is being prepared by the sender.`) | The parcel's data has arrived, before the first Shenzhen sorting-centre scan. | "Label created" |
| `The instruction data for this shipment have been provided by the sender to DHL electronically` | DHL's record of the parcel's data, copied after Qilin International hands the parcel over in Germany. | "Label created" on that line; the parcel stays "In transit" |
| `Inbound in sorting center` | First sorting-centre scan in Shenzhen. | "Received by carrier" |
| `SZX, START SITE TRANSPORT SHIPMENT`, `exit customs clearance complete`, `Domestic customs clearance completed`, `Wait for a flight`, `Cargo handed over to the airline`, `抵达航司已起飞` (`Handed to the airline, flight departed`), `The flight has taken off`, `Arrived at … Airport`, `航班已抵达` (`Flight arrived`) | Export cleared in China, handed to the airline and flown to the destination airport. | "In transit" |
| `Arrived at customs clearance warehouse` | Parcel reached the destination customs clearance warehouse. | "At customs" |
| `Customs clearance completed`, `清关完成，中转德国中`, `抵达德国，已交服务商` (`Arrived in Germany, handed to the delivering carrier`), `The international shipment has been processed in the parcel center of origin` | Import customs cleared, transited via Germany and handed over to the local delivering carrier (such as [DHL](carrier:dhl)). | "In transit" |

Forecast lines naming a booked flight's planned day — `Estimated departure is …` and `Estimated arrival date is …` — are forecasts rather than physical movements, so Peek displays them in the timeline without changing your parcel's current stage.

**Scan clocks.** Rows placed in China (a place written in Chinese, or Shenzhen, Shanghai, Guangzhou, China or `CN`) or without a place are read on Beijing time (`Asia/Shanghai`) and converted to your local time. Rows recorded abroad (such as destination airports) keep their local wall clock because no timezone offset is supplied. Rows copied from [DHL](carrier:dhl) are read on the clock of the town they name, else of Germany or the destination country, and converted to your local time.

## Services, European hand-offs and customs

According to Qilin International's website (`qlgj168.com`) and company profile:

- **Published services:** Cross-border e-commerce small parcels, international express, air-plus-delivery, land transport, warehousing, FBA DDP and postal channels including [China Post](carrier:china-post) (registered, ordinary, ePacket/EUB, EMS) and [PostNL](carrier:postnl) small packets.
- **Who delivers locally:** Qilin International handles origin sorting, export customs and air freight from China, then transfers cleared shipments to local destination carriers — commonly [DHL](carrier:dhl) in Germany and Europe. Whenever Qilin International's transfer field contains a carrying partner's tracking number that Peek recognises, Peek follows that partner automatically; if no recognised partner number appears, ask the seller which local courier delivers the parcel.
- **Customs and duties:** Cross-border parcels from China go through destination import clearance (`Arrived at customs clearance warehouse` to `Customs clearance completed`). Any VAT, duties or handling fees depend on destination rules and how the seller shipped the order. See [customs clearance and import fees](guide:customs).

## Qilin International parcel stuck, not found or delayed

- **Not found on Qilin International.** Double-check all thirteen digits between `QL` and `YQ`. Until the seller's order data reaches Qilin International, its tracker has no record of the number; if nothing appears after two days, ask the seller to confirm the number.
- **Stuck on `Wait for a flight` or `Arrived at customs clearance warehouse`.** Waiting for airline capacity, long-haul flights and European customs clearance through Germany routinely pause scans for several days or more. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **No movement after `抵达德国，已交服务商`.** Once Qilin International hands the parcel over in Germany, the next scans are the onward courier's (such as [DHL](carrier:dhl)). If none appear for several days, ask the seller for that courier's tracking number.
- **Delivered but not received, lost, damaged or returned.** Check with household members, reception or neighbours, check whether Peek shows a local carrying partner, and contact the seller or marketplace to open a refund or replacement claim. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting Qilin International

Qilin International's corporate site (`http://www.qlgj168.com/`) serves commercial shippers and gives one number, its nationwide customer-service line (`全国统一客服电话`): `13622809342` (`+86 136 2280 9342` from abroad), with no hours or email address. For delivery enquiries, refunds, replacements or lost-parcel claims on an online order, contact the store or marketplace where you purchased the item first.

## Tracking Qilin International with Peek

Peek queries Qilin International's Hualei tracker directly (`qlgj168.com:8082`) and displays the current stage, scan history with locations, destination country, canonical tracking number and — when Qilin International supplies one Peek recognises — the delivery partner and onward tracking number. The card then says "Delivery with DHL", or "Announced to DHL, not received yet" while DHL lists the parcel without a scan of its own. Peek discards parcel count, weight, customer reference, sender/recipient details, postcodes, signatory, proof of delivery and payment details, and shows no expected delivery date because Qilin International's tracker provides none.

While Qilin International doesn't list scans for your number yet, Peek shows "Waiting for Qilin International" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on, and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." with a "Get help from Qilin International" link to Qilin International's customer-service page ("Get help from DHL" once Peek follows DHL) After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Qilin International yet."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and can't redirect your parcel or contact Qilin International for you.

## Questions about Qilin International tracking

### What is Qilin International (QLGJ)?

Qilin International (**Guangzhou Qilin International Logistics Co., Ltd.**, `广州市琪林国际物流有限公司`) is a Chinese cross-border logistics company offering small parcels, international express, air-plus-delivery, land transport, warehousing and FBA DDP shipping.

### How can I recognise a Qilin International tracking number?

Qilin International tracking numbers have 17 characters: `QL`, thirteen digits and `YQ` (for example `QL4829173605142YQ`). Peek detects this format automatically as Qilin International.

### Who delivers a Qilin International parcel in Europe?

On European lines Qilin International commonly transits through Germany and hands cleared parcels to [DHL](carrier:dhl) or another local carrier. When Qilin International's record includes an onward tracking number Peek recognises, Peek follows that carrying partner automatically; otherwise ask the seller which local courier delivers it.

### Why didn't `Estimated departure is …` or `Estimated arrival date is …` change my parcel's stage?

Those lines record a booked flight's planned day before takeoff rather than a physical movement scan, so Peek keeps your parcel at the stage of the previous scan until the flight actually moves.

### How do I contact Qilin International about a delayed or missing parcel?

Qilin International's site gives one number, its nationwide customer-service line (`全国统一客服电话`): `13622809342` (`+86 136 2280 9342` from abroad), with no hours or email address. For delivery updates, replacements or refunds on an online order, contact the store or marketplace where you placed it first.

:::sources
- [Qilin International: Home](http://www.qlgj168.com/) – legal name `广州市琪林国际物流有限公司` (`粤ICP备2021045176号`), FBA DDP, international express, dedicated lines, China Post and PostNL small packets, nationwide customer-service line `13622809342`
- [Qilin International: Company Profile](http://www.qlgj168.com/about.aspx) – integrated cross-border e-commerce small parcels, express, air-plus-delivery, land transport, warehousing and in-house logistics system
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^QL\d{13}YQ$` high-confidence detection rule, Hualei tracker (`qlgj168.com:8082`), Chinese-to-English scan map, non-movement booked-flight notices, unlabelled DHL partner hand-off, Beijing vs local wall clock rules and discarded fields
:::
