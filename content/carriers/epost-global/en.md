---
title: ePost Global tracking: EPG numbers and who delivers
description: Track an ePost Global (PPX Track / RRD) parcel: EPG 10–15 digit format, "Data Received" and "In transit to" partner handovers, EU customs and who delivers.
slug: epost-global-tracking
published: 2026-11-02
updated: 2026-12-14
---

Track an ePost Global (also known as PPX Track, RR Donnelley or RRD International Logistics) parcel by pasting its `EPG` number (`EPG` followed by 10 to 15 digits) in the box above or on epgtrack.com. In the histories Peek's code holds, one of its US processing centres scans the parcel in, then ePost Global hands it to a local postal or courier partner named on the `In transit to … tracking #: …` line — when Peek knows that partner, it follows the handover automatically.

## ePost Global tracking number: what it looks like

Peek knows one shape for ePost Global: EPG and 10 to 15 digits. With invented digits:

| Number (invented) | What it is |
| --- | --- |
| `EPG482910573649182` | EPG and 15 digits: an ePost Global number. |
| `EPG4829105736` | EPG and 10 digits: also ePost Global's, the shortest Peek takes. |
| `EPG482910573` | Only nine digits: not ePost Global's shape. Three letters and nine digits fit [Purolator](carrier:purolator) and other carriers, TNT Australia among them, so Peek asks Purolator and TNT Australia which one knows the number. If you choose ePost Global for it, Peek says it "doesn’t issue numbers like this one". Check for a missing digit. |
| `EPG4829105736491827` | 16 digits, one too many: Peek recognises no carrier. Check for an extra digit. |
| `LZ482910576US` | Two letters, nine digits and US: a US postal number. Peek names [USPS](carrier:usps) for most starting with C, E, L or R. To see ePost Global's own lines as well, add the EPG number. |

Spaces, dashes and lower case don't matter when you paste a number into Peek.

**Where to find it.** In the shop's shipping email or on your order page. If you can't find it, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## ePost Global tracking statuses explained

ePost Global's tracker lists each line with a time, a wording and, mostly, a place. Its own lines, in the order a parcel meets them:

| ePost Global says | What it means for you | Peek shows |
| --- | --- | --- |
| `Data Received` | The shop has sent ePost Global the parcel's details. ePost Global doesn't have the parcel yet. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Added a minute after the details, every time: part of the label, not a sign that the parcel is moving. | "Label created" |
| `Parcel Received and Processing` | One of ePost Global's processing centres has the parcel. The line gives the centre's town and state. | "Received by carrier" |
| `Parcel Shipped` | The parcel has left the processing centre. | "In transit" |
| `In transit to … tracking #: …` | Handed to the partner that carries it on, a minute after shipping. The line names the partner's service and gives the partner's own number for the parcel. It can also read `In transit via …` or `tracking#:`. | "In transit" |
| `In transit` | The same handover, without the service or the number. | "In transit" |

**The partner's lines.** After the handover, ePost Global's tracker passes on the partner's own lines. Those Peek's code knows:

| After the handover | What it means for you | Peek shows |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | OSM Worldwide, the partner, has the parcel's details. | no change |
| `Arrived at OSM facility`, `Departed OSM facility` | At an OSM Worldwide facility, then on its way out. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | OSM Worldwide's own delivery partner has the parcel. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | [ECMS Express](carrier:ecms-express), the partner, has the parcel at its export warehouse. | "In transit" |
| `Customer Information Manifested` | DAI Post, the partner for New Zealand, has the parcel's details. | no change |
| `Checked in at origin hub` | At DAI Post's hub in the United States. | "In transit" |
| `Airline Delay` | The flight is late: a delay, not a problem with the parcel. | "In transit" |
| `Collected from the airline for processing` | Off the flight, in the destination country. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL, through Spring, has the parcel and has listed it for transport. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL, through Spring, has added it to an air shipment. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | La Poste's notices for a parcel PostNL brings to France: it is still on its way there. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | GLS's European network: the parcel has left its hub, then reached a parcel centre in your country. | "In transit" |
| `The parcel is expected to be delivered during the day.` | GLS's European network: the parcel is out with the driver today. | "Out for delivery" |
| `The parcel has been delivered.` | GLS's European network: delivered. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | For a parcel [Royal Mail](carrier:royal-mail) delivers, its partner in the UK: on its way to the UK, at a depot, before and after customs, then on to the delivery office. | "In transit" |
| `Arrived in customs` | The same partner: at UK customs, in the minute the depot scans the parcel in. | "At customs" |
| `Ready for Collection` | The same partner: the parcel waits for you at a collection point. | "Ready for pickup" |

A partner's receipt after `Parcel Shipped` counts as in transit, not as a new start. Peek reads other partner lines, such as a delivery, by their wording, with the rules it uses for every carrier. A line it doesn't know shows as written and counts as "In transit", unless the parcel is already out for delivery or past that point: then the status stays as it was.

## Who delivers ePost Global parcels

ePost Global says its postal and final-mile carrier relationships span six continents. In the histories Peek's code holds, its partners include OSM Worldwide, DAI Post for New Zealand, ECMS Express, GLS's European network, Royal Mail in the UK and [PostNL](carrier:postnl) through Spring, with [La Poste](carrier:la-poste) taking over in France after PostNL. When ePost Global names no partner but gives a postal number (two letters, nine digits, two letters), Peek asks the post of the destination country, such as [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) or [Australia Post](carrier:australia-post): see below.

**Delivery attempts and pickup.** Attempts and where a missed parcel waits follow the partner's rules: ask the partner, with its number. See [missed delivery](guide:missed-delivery) and [uncollected parcels](guide:uncollected-parcel).

**Customs in the EU.** Goods bought online from outside the EU carry a €3 customs duty per item on parcels worth up to €150, since 1 July 2026, and a €2 Union handling fee per item, whatever the value, since 1 November 2026. The €3 duty applies until 1 July 2028. An item is the goods sharing a tariff classification, description and, where required, origin. In the EU's VAT area, import VAT is due as well, unless it was charged at purchase through IOSS. ePost Global says DDP and DDU shipments owe the duty and the fee alike: under DDP the shipper pays the charges before the parcel arrives, so you pay nothing at delivery; under DDU you pay them on delivery. Germany stopped accepting DDU shipments on 1 November 2026, and ePost turned off DDU routing there on 26 October 2026. Elsewhere, what you owe depends on your country. See [parcels held at customs](guide:customs).

## ePost Global parcel not updating, lost or returned

**Nothing yet.** When ePost Global's tracker has no update for the number, Peek shows "Waiting for ePost Global" and keeps checking. Check the number: EPG and 10 to 15 digits. If ePost Global still doesn't know the number after two days and no tracking service finds it either, Peek says: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." If nothing comes after a few days, ask the shop whether the parcel was really sent.

**Nothing new after the handover.** The partner has the parcel, and its own tracking may be ahead of ePost Global's. Peek follows the parcel there when it can (see below). Otherwise, find the partner's name and number in the handover line.

**No update for days.** After four days without a new line while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags it with the day of its latest line ("No tracking update since Mon 12 Oct"). On "Received by carrier" or "In transit", it also notes that parcels often go quiet on long flights, at customs or over a weekend (after three weeks with nothing new, it says to ask the seller instead), and adds a "Get help from ePost Global" link — or the partner's own once Peek follows the parcel with a partner whose help page it knows. A shipment still on "Label created" gets neither note nor link: once the label is a day old, Peek says "The sender hasn’t handed it to ePost Global yet." See [why tracking stops updating](guide:tracking-not-updating).

**Delivered, but nothing came.** Ask the partner, then the shop. See [delivered but not received](guide:delivered-not-received).

**Lost or returned.** Ask the shop, or the marketplace, for a refund or a new parcel. See [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## ePost Global customer service and contact

As read on epostglobalshipping.com on 14 December 2026, ePost Global gives a toll-free number, +1 866-784-8444, a local number, +1 310-784-8485, and the postal address 11137 Warland Drive, Cypress, CA 90630 USA, with no opening hours and no support email. Its online assistant, ePost Assist, is at epostassist.epgtrack.com (to check package status or open and track a support ticket), and its contact-support page has a support form. For a parcel that has stopped moving, Peek links ePost Global's contact-support page as "Get help from ePost Global".

For an order from a shop, ask the shop first: it booked the delivery. Once a partner has the parcel, ask the partner about the delivery itself.

## Track an ePost Global parcel with Peek

[Peek](/) names ePost Global at once from EPG and 10 to 15 digits ("Detected carrier"), and asks ePost Global's tracker by that number alone: no postcode or account is needed. A tracking link from ePost Global's tracker or from PPX Track works too: Peek takes the number from it, the first one if the link holds several. If all you have is the partner's number, paste it all the same: Peek follows more than 5,500 carriers.

Peek shows the status, each line with its place, the destination country, and the partner with its number when ePost Global gives them. It leaves out the tracker's progress bar, postcodes and air waybill numbers. ePost Global's tracker gives no expected delivery date, weight or proof of delivery, so Peek shows none. The link on the parcel's page, "Open the ePost Global website", opens the number on ePost Global's tracker.

The tracker prints times without a time zone. Peek reads `Parcel Received and Processing` and `Parcel Shipped` on the clock of the centre's state, when the whole state keeps one time, GLS's lines on Central European time and Royal Mail's on UK time, and other lines on the clock of their place or of the leg the parcel was on. Every time is shown in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and its name.

When ePost Global names a partner Peek knows, the parcel card says so ("Delivery with PostNL", for example, or "Announced to PostNL, not received yet" while that partner has only the announcement of the parcel, with no scan of its own) and lists the partner's number after the EPG number, if ePost Global gives one. Peek then asks that partner too: under its number, or under the EPG number if ePost Global gives none. With no partner named, Peek asks the destination country's post for a postal number, as above, and for another number the one carrier its shape points to. Peek asks only carriers whose own tracking it reads. Once that carrier shows a scan at least as recent as ePost Global's newest, Peek follows the parcel there and keeps ePost Global's history. Otherwise, Peek stays with ePost Global's tracker and its copies of the partner's lines. That is also the case for a parcel GLS's European network delivers: ePost Global doesn't say which national GLS company delivers it.

While you have the parcel open, or on its delivery day with notifications on, Peek checks up to every 10 minutes, and up to every 2 minutes from 6 a.m. local time on the day the parcel goes out for delivery, while ePost Global's own tracker answers. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. At other times, Peek checks hourly. Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the day it is out for delivery while you have it open or notifications are on. When another carrier takes over the delivery, Peek follows that carrier's pace and limits instead (for example, USPS at most every 30 minutes and Royal Mail hourly, out for delivery too). After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek can't contact ePost Global or the shop for you.

## Questions about ePost Global tracking

### What is PPX Track (RRD) and what does an EPG number look like?

PPX Track (and RR Donnelley / RRD International Logistics) are other names Peek's catalog maps to ePost Global. Its tracking numbers are `EPG` followed by 10 to 15 digits, and Peek also accepts tracking links from epgtrack.com or PPX Track.

### What does "In transit to" mean on ePost Global tracking?

`In transit to … tracking #: …` (or `In transit via …`) appears right after `Parcel Shipped` and marks the handover from ePost Global's US processing centre to the partner carrying your parcel onward, along with that partner's own tracking number.

### Why is my ePost Global tracking stuck on "Data Received"?

`Data Received` (and `Shipment in Transit to the ePost Global Processing Center` one minute later) only means the shop transmitted the order data. ePost Global does not physically have the parcel until `Parcel Received and Processing` — ask the shop when it dispatched the shipment.

### Who delivers ePost Global parcels in my country?

The local partner named on ePost Global's handover line: in the histories Peek's code holds, partners include OSM Worldwide, DAI Post (New Zealand), ECMS Express, GLS's European network, Royal Mail (UK), PostNL through Spring and La Poste (France), plus destination national posts for international postal numbers.

### How do I contact ePost Global?

Ask the shop first: it booked the delivery. ePost Global gives two phone numbers, +1 866-784-8444 and +1 310-784-8485, but no support email, and on a parcel that has stopped moving, Peek's "Get help from ePost Global" link opens ePost Global's contact-support page.

:::sources
- [ePost Global: About us](https://epostglobalshipping.com/about-us) – postal and final-mile carrier relationships spanning six continents
- [ePost Global: Contact & Support](https://epostglobalshipping.com/contact-support) – support form, toll-free +1 866-784-8444, local +1 310-784-8485, Cypress address
- [ePost Global: ePost Assist](https://epostassist.epgtrack.com/) – online assistant to check package status and create or check a support ticket
- [ePost Global: EU customs implementation guide](https://epostglobalshipping.com/eu-customs-fee-ecommerce) – DDP and DDU shipments subject to the €3 duty and €2 Union handling fee, Germany ending DDU on 1 November 2026, ePost turning off DDU routing to Germany on 26 October
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 customs duty per item up to €150 from 1 July 2026 until 1 July 2028, €2 Union handling fee since 1 November 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per item whatever the value, what an item is
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – names, the EPG shape, tracking links, the tracker, wordings and their stages, partners' lines, clocks, the partner and its number, destination country, what is left out, help page
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Purolator and USPS number shapes, hand-off to the partner or the post in your country
:::
