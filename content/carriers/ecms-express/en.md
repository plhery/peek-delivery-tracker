---
title: ECMS Express tracking: numbers, scans and who delivers
description: Track an ECMS Express (易客满) parcel: what its 16-character numbers look like, what each scan means, who delivers it and how to reach ECMS.
slug: ecms-express-tracking
published: 2026-10-31
updated: 2026-12-26
---

ECMS Express (易客满, also ECMS Global) is an international express company that ships parcels for online shops. If a shop sent your order with ECMS, your number has 16 characters and starts with EC, ES, AP or AX: paste it in the box above. ECMS carries the parcel abroad and through customs, then a local carrier delivers it.

## ECMS Express tracking number: what it looks like

ECMS's numbers are 16 characters: EC, ES, AP or AX, then three to five letters, then digits for the rest. With invented characters:

| Number | What it is |
| --- | --- |
| `ECLAX48291057364` | EC, three letters and eleven digits: an ECMS number. |
| `ECSZXA4829105736` | EC, four letters and ten digits: ECMS too. |
| `ECSZXAB482910573` | EC, five letters and nine digits: ECMS too. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | The same layouts, opening with ES, AP or AX. |
| `ECLAX4829105736` | Only 15 characters: not ECMS's layout. Check for a missing digit. |

No other carrier in Peek's catalog uses these layouts. Spaces and lower case don't matter in Peek.

**Where to find it.** ECMS prints the number on the waybill on the parcel's label, and the shop passes it on in its shipping email or on your order page. If you can't find it, see [how to find your tracking number](guide:find-tracking-number).

**A tracking link.** A link to ECMS's tracker ending in `?number=` and a number fills that number in and opens the picture check. Other ECMS links carry the number after `orderNumber=`, `order_number=` or `trackingno=`. You can paste any of them into Peek: it finds the ECMS number in the link.

## ECMS Express tracking statuses explained

ECMS's tracker first asks you to pass a picture check ("Security verification"). It then sums the parcel up in one of eight labels, from Shipment Information Received to Delivered or Exception, and lists its scans, newest first, with date, time and place. Peek shows each scan in the words of ECMS's record. In the order a parcel gets them:

| ECMS says | What it means for you | Peek shows |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | The shop has sent ECMS the parcel's details. ECMS doesn't have the parcel yet. | "Label created" |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS has the papers customs need, or has checked the recipient's ID. Still not a scan of the parcel. | "Label created" |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | ECMS's warehouse at the start of the journey has the parcel: its first real scan. | "Received by carrier" |
| `Parcel has arrived at export distribution warehouse` | At ECMS's export warehouse, the same day as that first scan. | "In transit" |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | It has left that warehouse. | "In transit" |
| `Flight departure`, `Flight arrival` | The flight has left, then landed. | "In transit" |
| `Arriving notification received from terminal` | The airport's cargo terminal says the flight's cargo has arrived. | "In transit" |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | ECMS's warehouse at the arrival airport: the parcel comes in before import customs and leaves once they're done. | "In transit" |
| `Shipment started customs clearance process.` | Customs in the destination country are clearing it. | "At customs" |
| `Shipment completed customs clearance process.` | Import customs have let it through. | "In transit" |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | At the facility in the destination country, where it's weighed and waits for the local carrier. | "In transit" |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS is handing the parcel to the local carrier that delivers it. Its number may show from now on. | "In transit" |
| `Return to origin` | A problem at the destination facility, not always a return: in the history Peek's code holds, the local carrier took the parcel the next day and the delivery went on. | "Return in progress" |
| `Local carrier has accepted package for final delivery` | The local carrier has the parcel. | "In transit" |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Moving through the local carrier's network, as ECMS passes it on. The second can come back on later days. | "In transit" |
| `Shipment is out for delivery.` | On the delivery run. | "Out for delivery" |
| `Available for pickup` | The local carrier holds the parcel for you to collect. | "Ready for pickup" |
| `Shipment delivered to customer` | Delivered. | "Delivered" |

**In Chinese.** Some histories give these steps in Chinese, and Peek gives them the same stage as their English twins: `发货预报已收到，正在等待货物到达我们的始发站仓库` (details received, waiting for the parcel), `干线航班起飞` and `干线航班已到达` (flight left, landed), `货物已进入清关流程` (in customs), `货物已清关放行` (cleared), `货物已到达目的站仓库` (at the destination warehouse) and `货物出库前往配送中心安排最终派送` (on its way to the local carrier).

**Times.** ECMS gives its own scans the clock and UTC offset of the station that made them, and Peek reads them that way. The local carrier's scans, as ECMS relays them, carry an offset of zero: Peek reads them as UTC, unless a scan of that feed would then fall more than ten minutes after ECMS recorded it; then Peek reads the feed's times as local times, dated by the place. A flight line (`Flight departure`, `Flight arrival`) stamped at midnight sharp gives only the flight's day, and shows in Peek as that day, without a time. See also [tracking a parcel from China](guide:tracking-from-china).

## Who delivers ECMS Express parcels

For the last leg, ECMS says it partners "with trusted local carriers". Its tracker can name that carrier in a "Last Mile Delivery" box, as "LM Provider", with the carrier's own number under "LM Tracking No." and a "Track with …" link. In the histories Peek's code holds, the local carrier in the United States is [SpeedX](carrier:speedx), whose scans ECMS relays as `Parcel in transit during last mile delivery`.

**How long it takes.** ECMS says it depends on the origin, the destination and the service. From the United States, its service page gives 3 to 6 business days to the UK, 3 to 11 to Canada, 3 to 8 to Australia and 4 to 8 to the European Union.

**Delivery attempts and pickup** follow the local carrier's rules, so ask that carrier: ECMS publishes none for recipients. See [missed delivery](guide:missed-delivery).

## ECMS Express parcel not arriving or tracking stuck

**"We could not find a shipment for this tracking number."** ECMS's tracker doesn't know the number: a typo, or the shop hasn't sent ECMS the details yet. Peek shows "Waiting for ECMS Express" and keeps checking. Check the number; if nothing comes after a few days, ask the seller whether the parcel was really sent. If ECMS still doesn't know the number after two days and no tracking service finds it either, Peek says so and adds that a parcel from abroad can take days to show up.

**Stuck on `Virtual Manifest has been received`.** ECMS has the details, not the parcel. Ask the shop when it handed the parcel over.

**Stuck at customs.** After `Shipment started customs clearance process.`, the parcel waits for your country's customs. ECMS's FAQ says that on DDU or DAP shipments the recipient may have to pay duties and taxes before delivery; on DDP shipments the shipper usually pays them in advance. ECMS's UK support page adds that ECMS does not deliver until duties and taxes are paid, and starts returning the parcel if payment is not received within 30 days. If you're asked to pay, see [parcels held at customs](guide:customs).

**Nothing after `Shipment is tendering to third party carrier for final delivery.`** The local carrier has the parcel, or soon will, and its own tracking may be ahead of ECMS's. Find its name and number in ECMS's "Last Mile Delivery" box and, unless Peek already follows the parcel there, add that number to Peek too. More in [why tracking stops updating](guide:tracking-not-updating).

**Delivered, but nothing came.** Ask the local carrier where it left the parcel, then tell the seller. See [delivered but not received](guide:delivered-not-received).

**Lost, damaged or the wrong items.** ECMS's FAQ sends you to the retailer or seller for a replacement or a refund. Only the shipper can claim from ECMS, in writing within 30 days of ECMS accepting the parcel, so tell the shop quickly. See [lost parcels](guide:lost-parcel).

**Returned.** ECMS's reasons include prohibited or restricted items, wrong or incomplete shipping details, customs problems, unpaid duties and taxes, and a recipient who can't complete the customs steps. A `Return to origin` line alone isn't proof of a return: if the local carrier's scans don't follow within a few days, ask the seller. See [returned to sender](guide:returned-to-sender).

**Cancelling or changing the order.** ECMS can't: it's only the carrier. Ask the seller.

## ECMS Express contact number and customer service

As read on 13 December 2026, ECMS's Contact Us page lists these contacts for English-speaking countries, with no time zone for the hours. Canada and Ireland have no entry of their own.

- **United States**: `(+1) 626 956 5388`, `customerserviceus@ecmsglobal.com`, Monday to Friday, 09:00 to 18:00 (closed weekends and holidays).
- **United Kingdom**: `01753 528888` (`+44 1753 528888` from abroad), `cs.uk@ecmsglobal.com`, Monday to Friday, 08:30 to 17:00 (closed weekends and holidays).
- **Australia**: `(+61) 2 8317 6262`, `cs.au@ecmsglobal.com`, Monday to Friday 11:00 to 20:00, Saturday 11:00 to 15:00 (closed Sundays and holidays).
- **Message form**: "Shipment Support" as the inquiry type, with an optional tracking number and an attachment of up to 10 MB.
- **Other regions**: the page also lists phones and emails for Mainland China (`(+86) 400 086 1756`, `service@ecmsglobal.com`), Hong Kong, Taiwan (email only), Singapore, Japan, South Korea, the Philippines, Thailand, Malaysia and Indonesia.

## Track an ECMS Express parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick ECMS Express.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – express for online shops
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – founded in 2013
- [易客满: 关于我们 (about us)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, own branches, company name
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – local carriers for the last leg, transit times from the United States
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – picture check, summary words, scans, "Last Mile Delivery" box, not-found message, link
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – waybill, duties and taxes, returns, cancelling, lost parcels, claims by the shipper within 30 days
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regional phone numbers, emails and hours (US, UK, Australia, China and Asia-Pacific), message form with optional attachment (read 13 December 2026)
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – no delivery until duties and taxes are paid, return after 30 days unpaid (read 13 December 2026)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – names, number shapes, links, picture check and retry, scan wordings in English and Chinese and their stages, clocks, places, the local carrier and its number, what Peek leaves out, tracking services
:::
