---
title: Yanwen tracking number: UL…YP format and who delivers
description: Track a Yanwen parcel (UL…YP, UK…YP, BYS or YW numbers): what each status means, which local carrier delivers it, delivery times and Yanwen contact details.
slug: yanwen-tracking
published: 2026-10-11
updated: 2026-11-27
---

A tracking number with two letters (often `UL` or `UK`), 9 digits and `YP` at the end — or `BYS` plus 9 digits — belongs to Yanwen, a Chinese logistics company founded in Beijing in 1998 that ships online orders abroad and hands them to a local carrier for the last mile. Track your parcel on Yanwen's site, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), or in the box above; the number comes from the shop or marketplace in your order's shipping details. One thing to know: once a local carrier has the parcel, Yanwen's result page gives that carrier's own number as the "Last Mile Tracking": follow the last leg on that carrier's own tracking.

## Yanwen tracking number: what it looks like

Yanwen publishes no example number and no help page for recipients. The shapes Yanwen's parcels carry, with invented digits:

| Number | Whose it is |
| --- | --- |
| `BYS123456789` | BYS and 9 digits: Yanwen. |
| `UL000000005YP` | Two letters, 9 digits, then YP: Yanwen. UL and UK are common starts. |
| `YWABC123456789012` | YW, three letters and 12 digits: the last-mile number of a parcel delivered in the US. |
| `RR000000005CN` | The same postal shape ending in CN: [China Post](carrier:china-post), not Yanwen. |
| `YT1234567890123456` | Not Yanwen but [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Not Yanwen but [Cainiao](carrier:cainiao), AliExpress's logistics reference. |

A Yanwen postal-style number always ends in YP; any other ending belongs to another post. Yanwen's result page shows two numbers: the "Tracking Number", which is Yanwen's, and the "Last Mile Tracking", which belongs to the carrier delivering in your country. If the shop gave you that local number, Yanwen's site answers it too. If you can't find any number, ask the shop for it.

Yanwen's site takes up to 100 numbers at once, but self-service tracking only covers waybills from the past year. It doesn't track China Post products.

## Yanwen tracking statuses explained

Yanwen's tracking site comes in English and Chinese only, and Yanwen's own scan lines are English in both. The lines people see, in the order a parcel meets them:

| Yanwen says | What it means for you |
| --- | --- |
| `Order processed by shipper` | The seller has booked the shipment. Yanwen doesn't have the parcel yet. |
| `Order Submited.`, `Waybill Generated` | The same: only the label exists, and the parcel may not have left the seller. |
| `Shipping Order Created.` | A partner's order notice. Peek keeps the stage the parcel already had. |
| `Shipping Label Created, USPS Awaiting Item` | USPS's record of the label, which can turn up while the parcel is still in China. Peek keeps the stage the parcel already had and shows no place for it. |
| `The recipient has selected a Packstation as the new delivery address.` | From DHL, and it can come while the parcel is still in China: it only records that you chose a DHL Packstation for delivery. Peek keeps the stage the parcel already had. |
| `Yanwen Pickup Scan` | Yanwen has the parcel in China. |
| `Yanwen facility - Outbound` | It has left Yanwen's sorting centre. |
| `中国邮政已收取邮件` | On some parcels, the hand-over to China Post after `Yanwen facility - Outbound`. Yanwen then relays China Post's scans in Chinese, explained on the [China Post](carrier:china-post) page. |
| `【…】退回，备注:安检退回` | A sorting centre sent the parcel back at its security check and deals with it before sending it on: it isn't a return to the seller. Peek shows "Needs attention". |
| `Tendered for Delivery` | Handed over for the trip abroad, minutes after leaving Yanwen's sorting centre and before export customs. Despite the words, not a delivery round. |
| `International shipment release - Export` | Export customs in China is done. |
| `Port of departure - Departure` | Handed to the airline and flown out. |
| `Port of destination - Arrival` | Arrived in or near your country. |
| `International shipment release - Import` | Import customs has released it. |
| `Batch delivery to carrier`, `Pick up by local carrier at destination port` | Handed to the local carrier. Its scans follow. |
| `First parcel scan along Poste Italiane’s logistic network` | In Italy: Poste Italiane's first scan after Yanwen's hand-over, not a new pickup. |
| `ARRIVE TRANSITHUB`, `TASK ASSIGNED`, `ORDER SORTED` | One local carrier's lines, in capitals without its name: its transit hub, its delivery task and its sorting. |
| `Parcel is out for delivery.` | On its way to you (Yanwen's own US service). |
| `<User not at home>` | A delivery attempt failed, as relayed from the local carrier. |
| `Delivered.` | Delivered, in the words of one local carrier. |

**Local carriers' lines** follow the hand-over, sometimes with a country prefix or a depot name in brackets: USPS's `Out for Delivery` or `Delivered, In/At Mailbox`, for example. USPS dates its `In Transit to Next Facility` steps by day alone, so when one is relayed at midnight, Peek shows only its day.

**Categories.** Above the scans, Yanwen files each parcel under one: `Info_Received` is the label stage, `In_Transportation` covers everything from the flight to customs and the local leg, and `Not_Found`, with the line `No information was found`, means Yanwen has nothing under that number. `End_of_Tracking` means Yanwen stopped following the parcel: it says nothing about where the parcel is, and is neither a delivery nor a loss.

**Times.** On the result page, each scan shows its GMT offset, and a delivered parcel's row shows the days it took, such as "Delivered（7d）".

## Yanwen delivery, pickup and failed delivery

Yanwen doesn't deliver in Europe itself: it says it works "with local carriers to fulfill the last mile package delivery". When it names that carrier, the result page shows a notes box with "Distributor", "Distributor Website" and "Contact Number". For some parcels the box is empty.

Who delivers depends on the country and the shop's choice of service. Yanwen's product list names UK lines via [Royal Mail](carrier:royal-mail), Yodel, Hermes and [Evri](carrier:evri), for example. In the US, parcels tracked on Yanwen's site have been delivered by [USPS](carrier:usps), [UniUni](carrier:uniuni) or YanwenExpress, a US last-mile company whose site doesn't say whether it is linked to Yanwen (see [YWE](carrier:ywe)), and in Canada by Emile or UniUni. In Australia, Yanwen hands its parcels in batches to [J&T Express Australia](carrier:j-and-t-au) at the port of arrival; J&T's scans then show in Yanwen's history.

Attempts, notice cards, rescheduling and how long a parcel waits are the local carrier's rules: Yanwen publishes none. `Available_For_Pick_Up` means the parcel is waiting at a pickup point; `Undelivered` means delivery failed. Use the "Last Mile Tracking" number and the contact in the notes box to ask that carrier about a new delivery.

## Yanwen package not updating, lost or returned

**No tracking yet.** While the parcel is at `Info_Received`, the seller has made a label but may not have handed it over. Ask the shop when it was sent.

**Stuck for days.** Once the parcel is with the local carrier, check the local carrier's own tracking with the "Last Mile Tracking" number. More in [why tracking stops updating](guide:tracking-not-updating).

**Delivered but not there.** The local carrier made the delivery, so start there, then the shop. See [delivered but not received](guide:delivered-not-received).

**Lost, damaged or returned.** Yanwen publishes no claim process, deadline or compensation for recipients. Its sites are for sellers, and the shop or marketplace holds the contract with Yanwen, so ask it for a refund or a new parcel. `Exception` and `Returned` are Yanwen's categories for these cases.

**Older parcels.** Waybills drop out of self-service tracking after a year; Yanwen's announcement says a person on its hotline can still look them up.

## Yanwen contact number and customer service

Yanwen lists these channels:

- **Hotline**: 400-108-5656, Monday to Saturday, 9:00 to 18:00, according to its Chinese contact page. A 400 number is a Chinese service number; Yanwen doesn't say whether it works from abroad or which languages are spoken.
- **Email**: marketing@yw56.com.cn, the only address on its English site. Yanwen doesn't call it a support address.
- **Other channels**: an online chat at the bottom right of yw56.com.cn, a customer portal and a WeChat account, all in Chinese and aimed at sellers.
- **US last mile**: YanwenExpress's customer support page shows no phone number or email address.

Yanwen publishes no contact for any European country. For the order, the shop or marketplace is quicker; for the delivery itself, use the carrier and number in the notes box.

## Track a Yanwen parcel with Peek

[Peek](/) recognises BYS numbers, YP numbers and US YW numbers straight away. A YP number with a wrong check digit isn't recognised as Yanwen's: pick Yanwen with "Change". A link from track.yw56.com.cn with `nums=` is read as Yanwen whatever number it holds, so it works for the local number too. Peek shows the status, the history with the town or region of each scan on a map, the delivery time, the destination country and the local carrier with its number: "Delivery with" that carrier, or "Announced to …, not received yet" while that carrier has only the announcement. When Yanwen names a local carrier Peek tracks and the number fits, Peek follows the parcel on to it. Times are in your device's time zone. Yanwen gives no expected delivery date, and Peek shows no pickup point. It can't contact Yanwen or the shop for you.

## Questions about Yanwen tracking

### What does a tracking number ending in YP (like UL…YP) mean?

Two letters (often `UL` or `UK`), 9 digits and `YP` is Yanwen's postal-style tracking format — `YP` stands for Yanwen rather than a country's post. Yanwen handles the trip out of China and passes the parcel to a local carrier in your country, which may assign a second last-mile tracking number.

### What does Yanwen facility - Outbound mean?

The parcel has left Yanwen's sorting centre in China. Next come `Arrived at domestic terminal station`, export customs (`International shipment release - Export`) and the international flight.

### Is Yanwen legit?

Yes. Yanwen is a logistics company founded in Beijing in 1998 that became a recommended logistics provider for AliExpress and eBay in 2015 and ships cross-border parcels with local carriers handling the last mile.

### How long does Yanwen take to deliver?

Yanwen publishes no delivery times for recipients, so go by the delivery estimate the shop or marketplace shows on your order. For parcels from China in general, see [tracking a parcel from China](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – tracking site, languages, result columns, categories, notes box, hotline
- [Yanwen: 燕文追踪 (tracking, Chinese)](https://track.yw56.com.cn/) – scans in English, China Post notice
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – company, 1998 Beijing, last mile by local carriers, hotline, email
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress and eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – hotline, email
- [Yanwen: 联系我们 (contact us)](https://www.yw56.com.cn/webfile/联系我们/) – hotline hours, product lines via Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (official tracking channels)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 numbers, one-year limit, phone lookup, chat, portal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – last-mile delivery in the US
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – no phone number or email address
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek shows, J&T Express Australia's scans after the batch hand-over, DHL's Packstation notice, a local carrier's scans in capitals, Poste Italiane's first scan
:::
