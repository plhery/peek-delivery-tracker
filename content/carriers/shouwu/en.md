---
title: Shouwu tracking: SWECN…YQ numbers, scans and who delivers
description: Track a Shouwu International (守务国际) parcel from China: what a SWECN…YQ number looks like, what its statuses mean and who delivers it in the UK and US.
slug: shouwu-tracking
published: 2026-10-30
updated: 2026-11-20
---

Shouwu International (守务国际, also SWE) is a Shanghai logistics company that ships parcels for online sellers in China to Europe and the United States, where a post or courier delivers them. If a shop sent your order with Shouwu, its number starts with SWECN and ends with YQ: paste it in the box above or in Shouwu's tracker at [admin.shshouwu.com](https://admin.shshouwu.com/track.html). The shop gives you the number with your order's shipping details. One thing to know: Shouwu's tracker doesn't name the courier that delivers in your country, so for the last leg ask the seller for the courier's number.

## Shouwu tracking number: what it looks like

Shouwu's waybills are SWECN, twelve digits and YQ, 19 characters in all. With invented digits:

| Number | What it is |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, twelve digits and YQ: a Shouwu waybill. |
| `SWECN48291057364YQ` | Only eleven digits: not Shouwu's layout. Check for a missing digit. |
| `JSEAA4829105736YQ` | Also ends in YQ, but opens with JSE: a [JS Express](carrier:js-express) number. |

Other Chinese forwarders end their waybills in YQ too, with their own letters in front and, in Peek's catalog, mostly ten digits. SWECN and twelve digits mark Shouwu. Spaces, dashes and lower case don't matter in Peek.

**Where to find it.** If it isn't in the shop's shipping email or on your order page, see [how to find your tracking number](guide:find-tracking-number).

**You may get the courier's number instead.** Shouwu lets the seller choose which number to pass on: Shouwu's own, which follows the parcel end to end, or the number of the courier that delivers in your country. So a Shouwu parcel can reach you under a [Royal Mail](carrier:royal-mail), Yodel or [Evri](carrier:evri) number in the UK, or a [USPS](carrier:usps) number in the US. Paste that all the same.

**A tracking link.** Shouwu's "Copy Link" button gives a link to its tracker with `?q=` and the number. It opens that parcel, and you can paste the whole link into Peek. Shouwu's tracker takes up to 40 numbers at once, one per line.

## Shouwu tracking statuses explained

Shouwu's tracker is in English under a Chinese heading. It gives each parcel one of five statuses, which it calls "auto-judged by the system" and "only for information reference use", and its destination country, then each scan's time and wording, but not its place. The statuses come first below, then the scans in the order a parcel gets them: Shouwu's own, those it writes in Chinese (Peek shows them as written) and those it relays from the courier that delivers.

| Shouwu says | What it means for you |
| --- | --- |
| `Not Found` | The status while Shouwu has nothing under that number: "We seem can't identify the number." |
| `Preparing` | The status of a parcel handed to Shouwu's warehouse in China, or being weighed and sealed there, Shouwu says. It can show before the first scan. |
| `In Transit` | The status from the handover to a carrier, through customs, to the trip inside your country. |
| `Undelivered` | The status after a failed delivery attempt. |
| `Delivered` | The status once the parcel is delivered to the addressee. |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | The seller has booked the parcel. Shouwu doesn't have it yet. |
| `货物电子信息已经收到` | The goods' electronic data received: it comes with the order data. |
| `Carrier received the shipment` | Shouwu writes it two hours after the order data, days before the first warehouse scan: no one has the parcel yet, and Peek still shows "Label created". |
| `Picked up by Shipping Partner` | Shouwu's shipping partner has collected the parcel from the seller: the first scan after the order data. |
| `Arrival processing center` | Shouwu's warehouse in China has taken the parcel in. |
| `Package processing completed` | The warehouse is done with it, before the flight. |
| `申报过港中` | After a batch's code: the batch is declared for the road to Hong Kong. |
| `Shipment started the customs clearance process at origin` | Export clearance in China has started, a routine step before the flight. Customs aren't holding the parcel. |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Sent from the transfer warehouse to the airport, where China's export clearance is under way: not your country's customs. |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | China has cleared it for export; nothing is held. |
| `已到港，安排航班中` | At the port of departure, waiting for a flight. |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | At the departure airport after export clearance, being loaded onto a flight. |
| `预计23号的航班` | The flight is booked, here for the 23rd; with `二程` in front, for the second leg. |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | At the airport in Shanghai, then flown out of China. |
| `航班已飞`, `二程航班已飞` | The flight, or the second leg's, has left. |
| `The ship has already set sail` | On a sea line: the ship has left China, after export clearance and before it reaches the port abroad. |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Landed in your country. |
| `已落地` | Landed. |
| `NOA received` | The agent in your country has the airline's notice of arrival; customs comes next. |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Your country's customs are clearing it. |
| `已落地，清关提货中` | Landed, being cleared and collected from the airline: at customs. |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Your country's customs have let it through. |
| `清关完成` | Cleared through customs. |
| `Scheduled For Delivery` | Shouwu's line after import clearance, days before the courier's depot and round: a delivery is planned, not under way. |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Handed to the courier that delivers in your country, not delivered to you ("deliverey" is Shouwu's spelling). |
| `已交仓扫描` | Scanned in at the delivering courier's depot. |
| `Your consignment has been picked up` | The courier has collected it from Shouwu's depot abroad, after customs: not the pickup from the seller (that one is `Picked up by Shipping Partner`, near the start), nor a pickup by you. |
| `Out for delivery` | The local courier's delivery round. |
| `Abnormal delivery` | The round didn't deliver. The courier's reason follows as a scan of its own in angle brackets, such as `<Incorrect address.>`. |
| `Delivered by post man`, `This parcel has been delivered` | The local post or courier has delivered it. Peek shows "Delivered" once Shouwu's status says `Delivered` too. |
| `Picked up` | In the US, FedEx has collected the parcel from Shouwu's depot after import clearance (its line gives the town and postcode). Not the pickup from the seller, `Picked up by Shipping Partner`, nor a pickup by you. |
| `Arrived at FedEx location`, `Departed FedEx location` | FedEx's own scans at its facilities in the US, after it collected the parcel from Shouwu's depot. |
| `The shipment has been processed in the destination parcel center` | DHL has sorted it at the parcel centre that serves your address, before its delivery round. |
| `Mis routed` | The courier delivering in Germany sent the parcel to the wrong facility and is sending it on: a delay, not a stop. The delivery round can still come the same day. |
| `The recipient is unknown` | DHL's round in Germany found no such recipient at the address; the parcel goes back. |
| `Shipment will be returned to origin-Bad address` | DHL is sending the parcel back because it couldn't find the address: on its way back, not with the sender yet. Ask the seller. Peek shows "Needs attention". |
| `Shipment sent directly from parcel center to business customer` | DHL has delivered it from its parcel centre straight to a business address. If DHL had sent the parcel back, the same line means the return reached the sender. |
| `In transit.` | On a line [DPD](carrier:dpd-de) delivers, Shouwu's history goes on in DPD's words, each ending with a full stop. |
| `At parcel delivery centre.` | DPD's depot that delivers, before the round and again after a missed one. |
| `Out for delivery.` | DPD's delivery round. |
| `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` | DPD's round failed over a wrong address: the parcel goes back to DPD's depot, not to the sender. |
| `【Milan center】Received.` | When iMile delivers in Italy, Shouwu relays its lines: iMile's centre has received the parcel. |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Sent on to iMile's delivery station, then arrived there. |
| `【ROM 10】Shipment out for delivery.` | iMile's delivery round. |
| `<User not at home>`, `【ROM 10】 Back To DS.` | The driver didn't find you, and the parcel is back at the delivery station. |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | After two failed rounds, the station sends it back to iMile's centre. |
| `Back to Sender for reason: wrong recipient address or address related problem` | After its failed rounds, iMile is sending the parcel back, here over the address (another reason can follow the colon): on its way back, not with the sender yet. Ask the seller. Peek shows "Needs attention". |
| `【Milan Transit Center】Order Closed.` | iMile closes the delivery order without delivering; ask the seller. Peek shows "Needs attention". |

- **iMile's centres.** iMile's lines name the centre in 【】 brackets: yours may name another centre than Milan center or ROM 10.
- **Times out by hours.** Shouwu's system records every scan's local time as if it were Beijing time, scans abroad too, so on its tracker a scan in the UK or the US shows hours early and the flight looks hours shorter. Go by the order of the rows; Peek corrects the times and shows them in your time zone.

## Who delivers Shouwu parcels

Shouwu says it works directly with USPS, Royal Mail, La Poste, DHL, DPD and Hermes. Its line pages, in Chinese, name the couriers by country:

- **United Kingdom.** The UK lines cover the whole of the UK. Their last-mile couriers are Royal Mail, Yodel and Evri (spelt ERVI there); the line for goods with batteries goes mainly by Royal Mail.
- **United States.** The US lines cover the whole country, delivered mainly by USPS; in histories Peek has read, [FedEx](carrier:fedex) delivers there too.
- **European Union.** Shouwu also has lines to Germany, delivered mainly by [DHL](carrier:dhl), [Hermes](carrier:hermes-de) or [DPD](carrier:dpd-de) depending on the line, France (mainly [Colissimo](carrier:la-poste)), the Netherlands (mainly DHL), Sweden (mainly [Early Bird](carrier:early-bird)) and Italy (an economy line, 10 to 12 working days, delivered by UniUni and [Poste Italiane](carrier:poste-italiane); in histories Peek has read, [iMile](carrier:imile) delivers there too, with the lines above). Here too the seller may pass on the courier's number.
- **Ireland, Canada and Australia.** Shouwu lists no line for them and names no courier. Ask the seller who delivers.

Shouwu's tracker gives no courier's name or number, beyond what a scan's wording may say.

**Missed deliveries.** Attempts, cards and pickup points follow the courier's rules. Under `Undelivered`, Shouwu's tracker tells you to contact the carrier for a new delivery or to collect the parcel at once, before the carrier's deadline, or it "might be returned to the sender". Shouwu's UK and US line terms, in Chinese, say a parcel that can't be delivered isn't sent back to China and is destroyed by default. Either way, act on a card quickly. See [missed delivery](guide:missed-delivery) and [uncollected parcels](guide:uncollected-parcel).

## Shouwu parcel not arriving or tracking stuck

**`Not Found`.** Shouwu gives four reasons: it hasn't accepted the parcel yet, hasn't scanned it yet, the number is wrong, or the parcel was posted so long ago that its tracking is gone. It says processing usually takes a few days. Peek shows "Waiting for Shouwu International". Check the number character by character; if nothing comes after a few days, ask the seller.

**Stuck on `Preparing`, `Shipment information received` or `Carrier received the shipment`.** Shouwu doesn't have the parcel yet, or hasn't sent it off from its warehouse. Ask the seller when it was handed over.

**Stuck at customs.** After `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` or `已落地，清关提货中`, it waits for your country's customs. On the EU lines, goods bought online from outside the EU now owe €3 duty per kind of product in parcels worth up to €150 (since 1 July 2026) and the EU's €2 handling fee per kind of product, at any value (since 1 November 2026); Shouwu's line pages don't say who pays them. The €3 duty applies until 1 July 2028. If you're asked for import charges, see [parcels held at customs](guide:customs).

**Nothing after `Delivery to local courier`.** The courier has it, but Shouwu's tracker doesn't give the courier's number. Ask the seller for the courier's number and paste it into Peek. More in [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).

**Delivered, but nothing came.** Shouwu's line terms say that when the courier's site shows a delivery that never arrived, Shouwu helps look into it but pays nothing. So ask the courier first, then the seller. In the US, USPS takes a Missing Mail search from the sender or the recipient, starting 7 days from mailing. See [delivered but not received](guide:delivered-not-received).

**Lost or damaged.** The seller is Shouwu's customer, and under Shouwu's line terms it must claim within 30 days of Shouwu shipping the parcel. For a parcel with no delivery scan after Shouwu's warehouse took it in, Shouwu pays the declared value plus the shipping charge, at most 200 yuan per shipment, and nothing for damage in transit. So ask the shop or marketplace for a refund or a new parcel, and don't wait. See [lost parcels](guide:lost-parcel).

## Shouwu contact number and customer service

As read on 30 October 2026, Shouwu's website, www.sedel.com, is in Chinese and made for sellers booking shipments. It lists mobile numbers for its Shanghai head office and five branches, a QQ chat link and WeChat codes. There's no email address, no contact form, no contact in English and nothing for recipients. The tracker gives no contact at all.

For your order, ask the seller: it booked the parcel with Shouwu and makes the claims. For the delivery itself, ask the courier in your country.

## Track a Shouwu parcel with Peek

[Peek](/) names Shouwu straight away for a SWECN…YQ number: SWECN, twelve digits and YQ, a shape no other carrier in its catalog uses. A link from Shouwu's tracker works too. No account, postcode or phone number is needed. Peek shows the status, the destination country and each scan with its place, which Shouwu's page leaves out, in your time zone. Shouwu gives no delivery estimate, so Peek shows no expected delivery date. With no courier named, Peek doesn't follow the parcel on to the courier, even when the history relays iMile's lines: if you have the courier's number, add it as a parcel of its own. It can't contact Shouwu or the seller for you.

## Questions about Shouwu tracking

### What is Shouwu International (守务国际)?

A Shanghai logistics company, 上海守务国际物流有限公司, that ships parcels for cross-border online sellers. It says it started in 2018 as an air freight forwarder and turned to e-commerce lines to Europe and the US in 2019.

### How long does Shouwu take to deliver?

It depends on the line the seller chose. Shouwu's reference times are 5 to 8 working days on its UK standard line, 10 to 12 on UK economy, 6 to 8 on US standard and 8 to 12 on US economy. In the EU, they're 4 to 7 working days to Germany and France, 4 to 8 to the Netherlands and Sweden, and 10 to 12 to Italy.

### Who delivers Shouwu parcels in the UK and the US?

A local post or courier: Shouwu's line pages name Royal Mail, Yodel and Evri in the UK, and mainly USPS in the US. For Ireland, Canada and Australia it names none, so ask the seller.

### Does "delivered to the carrier" mean my Shouwu parcel has arrived?

No. `The goods have been delivered to the carrier` and `Delivery to local courier` mean Shouwu has handed the parcel to the courier that delivers in your country. Your delivery shows later, as `Delivered by post man` or `This parcel has been delivered`.

### Why does Shouwu say `Carrier received the shipment` when nobody has the parcel?

Shouwu writes it two hours after the order data, days before its warehouse scans the parcel. The first real step is `Picked up by Shipping Partner`, when its partner collects the parcel from the seller.

:::sources
- [Shouwu International: 守务国际包裹追踪 (parcel tracking)](https://admin.shshouwu.com/track.html) – English tracker, 40 numbers, statuses and their explanations, scans without places, "Copy Link", "Not Found"
- [Shouwu International: 首页 (home page)](http://www.sedel.com/) – contact list, QQ chat, company name
- [Shouwu International: 关于我们 (about us)](http://www.sedel.com/about-us.html) – 2018 and 2019, direct partners
- [Shouwu International: 主营线路 (main lines)](http://www.sedel.com/main-route.html) – lines by country
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, choice of number, 5 to 8 working days, no return to China, claims
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 to 12 working days
- [Shouwu International: 英国带电 (UK, batteries)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – mainly Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – mainly USPS, 6 to 8 working days, no return to China, claims
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 to 12 working days
- [Shouwu International: 德国标快 (Germany standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – mainly DHL, choice of number, 4 to 7 working days, claims
- [Shouwu International: 德国经济 (Germany economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – mainly Hermes, 4 to 7 working days
- [Shouwu International: 德国带电 (Germany, batteries)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – mainly DPD, 4 to 7 working days
- [Shouwu International: 法国标快 (France standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – mainly Colissimo, 4 to 7 working days
- [Shouwu International: 荷兰标快 (Netherlands standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – mainly DHL, 4 to 8 working days
- [Shouwu International: 瑞典经济 (Sweden economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – mainly EarlyBird, 4 to 8 working days
- [Shouwu International: 意大利经济 (Italy economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni and Poste Italiane, choice of number, 10 to 12 working days
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 duty from 1 July 2026, €2 handling fee from 1 November 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – senders or recipients, from 7 days
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – number shape, tracker and link, statuses, scan wordings and stages (the export and destination clearance, airport loading and hand-over rows read since 9 November, the partner's pickup from the seller, FedEx's pickup from the US depot and the ship leaving China since 14 November, FedEx's own scans and DHL's delivery to a business since 15 November), iMile's lines relayed in Italy (its return to sender too), DPD's lines, clocks, places, what Peek shows
:::
