---
title: JETSPEED tracking: JSD numbers, statuses and contact
description: Track a JETSPEED (捷速达国际快运) JSD parcel from China: 15-character number format, English scan wordings, planned-step handling, customs and contact details.
slug: jetspeed-tracking
published: 2026-11-28
updated: 2026-12-13
---

Track a JETSPEED (捷速达国际快运有限公司, Jetspeed Express, founded in 2012) parcel by pasting its 15-character `JSD` tracking number in the box above. JETSPEED handles cross-border e-commerce parcels, international express, air and ocean freight, and Mainland–Hong Kong lines from hubs in Shenzhen and Shanghai. You can check a parcel on [JETSPEED's order tracking page](https://www.jetspeed-express.com/cms/c/orders), or paste the number or tracking link into Peek to read the live timeline in your own time zone and separate future-dated steps from scans that have already happened.

## JETSPEED tracking number: what it looks like

The numbers Peek recognises as JETSPEED's start with `JSD` followed by twelve digits — 15 characters in all. With invented digits:

| Number | What it is |
| --- | --- |
| `JSD482917360514` | `JSD` and twelve digits: JETSPEED's standard waybill layout. Peek names JETSPEED straight away. |
| `JSD48291736051` | Only eleven digits after `JSD`: too short for JETSPEED's layout. Check for a missing digit. |
| Other shipper reference | Six to 40 letters and digits: Peek doesn't match it to JETSPEED by shape, but you can still look it up under JETSPEED by hand (see below). |

Spaces, dashes and lower case don't matter when you paste the number into Peek. On JETSPEED's own tracking page, multiple numbers can be queried at once by separating them with a semicolon (`;`).

**Where to find it.** According to [JETSPEED's order tracking page](https://www.jetspeed-express.com/cms/c/orders), the waybill number is usually on the shipping receipt, dispatch notice or e-commerce order details. If the seller hasn't sent one yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## JETSPEED tracking statuses explained

JETSPEED's tracker returns English lines, newest first. Depending on the shipping route, parcels follow one of two English wording styles — one with full sentences and destination country codes, and another with the origin hub or destination country in square brackets. Peek reads both styles and maps them to standard stages:

| JETSPEED shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Order information received by the carrier.` | The shipper sent the order data electronically; JETSPEED has not scanned the parcel yet. | "Label created" |
| `[Example Hub] The order information has been sent` | Same pre-scan booking step on JETSPEED's bracketed-hub routes. | "Label created" |
| `Consignment received at the local warehouse in …` | First physical scan at JETSPEED's origin warehouse. | "Received by carrier" |
| `[Example Hub] Consignment received at transit point` | First physical scan at the named origin hub on bracketed routes. | "Received by carrier" |
| `Export customs/release [Example]` | Export clearance at origin before departure — not destination import customs. | "In transit" |
| `Shipment is ready for transfer to the departure airport.` | Prepared at origin to move to the departure airport. | "In transit" |
| `Shipment arrived at the departure airport cargo facility.` | At the departure airport cargo terminal waiting for handover. | "In transit" |
| `Shipment handed over to the air carrier at the departure airport.` | Handed over to the airline for the international flight. | "In transit" |
| `Shipment departed the origin airport; international line-haul transit is in progress.` | Left the departure airport on the international flight (`Departure international airport` / `In air transportation` on bracketed routes). | "In transit" |
| `Shipment arrived at FR Airport` / `Shipment arrived at UNITED KINGDOM Airport` | Landed at the destination country's airport (`Arrive at airport [Example]` on bracketed routes). | "In transit" |
| `During the panel removal process` | Air freight is being unloaded from its pallet at the destination airport. | "In transit" |
| `The panel has been removed and is awaiting customs inspection.` | Unloaded from the pallet and waiting for import customs inspection. | "At customs" |
| `Customs clearance is in progress` / `Inspection documents are being submitted` / `The customs clearance is in good condition` | Import customs clearance is under way in the destination country. | "At customs" |
| `Customs clearance pending: required paperwork not received.` / `Import clearance failed: insufficient documentation submitted.` / `Customs clearance failed: incomplete documentation provided.` / `Customs clearance delayed: incomplete shipping documents.` | Import clearance is waiting for documents it hasn't received, or has stopped for lack of them. The parcel is still held at customs, not sent back. | "At customs" |
| `Clearance in the destination country has been completed` | Import customs cleared; ready for destination sorting and handover. | "In transit" |
| `Shipment arrived at the FR destination processing facility.` / `Arrival processing is in progress.` / `Destination processing completed.` | Received and processed at the destination hub (some lines also name a partner before the country). | "In transit" |
| `Shipment transferred to the carrier.` | Handed over to the local delivery carrier after destination processing. | "In transit" |
| `Shipment arrived at the local warehouse; inbound processing is in progress.` / `Shipment entered the local delivery network.` | Moving through the local carrier's warehouse and delivery network. | "In transit" |
| `Arrived at [France] warehouse, sorting in progress` / `Arrived at the delivery station …` | Sorted at the destination country warehouse or local delivery depot. | "In transit" |
| `Delivery has been scheduled with the carrier.` | The local delivery courier's round has been scheduled, before the driver heads out. | "In transit" |
| `… Out for Delivery` | The delivery round on JETSPEED's planned route. | A step written in advance, not a scan |
| `…,Delivered …` | The delivery on JETSPEED's planned route. | A step written in advance, not a scan |

**Times.** JETSPEED's tracker writes every timestamp without a time zone on China time (Shenzhen/Beijing, UTC+8), including scans in your country. Peek reads those timestamps on China time and converts them to your device's time zone.

**Steps written in advance.** JETSPEED's tracker can list planned steps dated after the moment you check. Peek holds any step dated in the future on JETSPEED's clock back behind "Show them" until its time arrives (see below), so predicted milestones don't appear as scans that have already happened. Peek also never counts JETSPEED's delivery-round (`Out for Delivery` or `Out for delivery in …`) and delivery (`Delivered`) rows as scans: they are steps written from the planned route, even once their time has passed. Your parcel keeps the stage of its last real scan, and those steps stay folded at the top of the history.

## Delivery times, local carriers and customs

According to [JETSPEED's services page](https://www.jetspeed-express.com/cms/c/services), reference transit times are **2–7 business days** for international express, **3–8 days** for international air freight, **same day or next day** between the Pearl River Delta and Hong Kong on its Mainland–Hong Kong lines, and by sailing schedule for ocean freight (FCL/LCL). JETSPEED notes that these reference windows generally start once goods enter the warehouse and receive a collection scan, and exclude destination public holidays, port or customs inspections, and recipient-side delays.

**Who delivers locally.** JETSPEED works with overseas partner agents for destination customs clearance and last-mile delivery across Southeast Asia, the Middle East, Europe and the Americas. Its website and tracker do not publish a fixed last-mile courier name or hand-off tracking number for online shoppers, so delivery attempts, redelivery rules and pickup-point hold periods depend on the local courier handling your parcel. Ask the seller which local company is delivering your order and whether it has a separate local tracking number.

**Customs and import charges.** Cross-border orders may be held for customs clearance or require import VAT, customs duty or handling fees depending on your country and how the seller declared the parcel. For what charges apply and how to pay them, see [parcels held at customs](guide:customs).

## JETSPEED parcel stuck, not found or not arriving

- **Not found on the tracker.** If JETSPEED's tracker has no record for your number, it displays `未查询到对应订单，请确认您输入的单号无误。` ("No matching order found; check the number"). Double-check all twelve digits after `JSD`. If you only ordered recently, wait a day or two for the seller to hand the parcel to JETSPEED; if it is still missing after two days, ask the seller to confirm the waybill number.
- **Stuck on `Order information received by the carrier.` or `[Example Hub] The order information has been sent`.** Only electronic order data exists so far — nobody has scanned the parcel at JETSPEED's warehouse. If nothing changes after a few days, ask the seller whether the parcel has shipped.
- **No updates for several days.** Gaps are common during international line-haul flights, pallet breakdown (`During the panel removal process`) or import customs clearance. See [why tracking stops updating](guide:tracking-not-updating) and [tracking a parcel from China](guide:tracking-from-china).
- **Held for missing documents.** `Customs clearance pending: required paperwork not received.` and `Import clearance failed: insufficient documentation submitted.` mean customs is waiting for papers. JETSPEED says the shipper usually has to provide a commercial invoice, a packing list and a customs declaration authorisation, so tell the seller.
- **Another site shows more steps than Peek.** Extra steps dated in the future on China time are predictions that Peek holds back until due rather than counting as completed scans. Its `Out for Delivery` and `Delivered` rows are written from the planned route, so Peek never counts them as scans, even once their time has passed.
- **Marked `Delivered` or missing.** Check safe places, neighbours and your building's reception, then ask the seller for the local courier's name and tracking number. Because the seller is JETSPEED's customer, claims for lost, damaged or returned parcels go through the seller or marketplace. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## JETSPEED contact number and customer service

As read on 13 December 2026, [JETSPEED's contact page](https://www.jetspeed-express.com/cms/c/contactus) lists:

- **Service hotline:** `（852）26681868` (`+852 2668 1868` from abroad), Monday to Saturday 09:00–18:00.
- **Business email:** `jetspeed-express@126.com` (the site's enquiry form opens your local email client addressed to this inbox; JETSPEED says its operations team usually answers a request received on a working day between 09:00 and 18:00 the same day or the next working day).
- **Operations hubs:** Shenzhen (Monday–Saturday 09:00–18:00) and Shanghai (Monday–Friday 09:00–18:00), plus overseas partner hubs.
- **Online tracking:** [jetspeed-express.com/cms/c/orders](https://www.jetspeed-express.com/cms/c/orders), available 24 hours a day.

JETSPEED's website is aimed at commercial shippers and e-commerce sellers rather than overseas retail recipients. For an online purchase, contact the seller or marketplace first — JETSPEED says the staff handling each leg report progress on an exception parcel within one business day.

## Track a JETSPEED parcel with Peek

- **A `JSD` number:** Paste your 15-character number (for example `JSD482917360514`, invented) into [Peek](/). Peek identifies JETSPEED immediately with "Detected carrier".
- **A JETSPEED tracking link:** Pasting a `jetspeed-express.com/search_kuai_di/search/orderid/…` URL also selects JETSPEED straight away, whatever format the reference uses.
- **Another reference:** Paste it all the same — Peek follows more than 5,500 carriers. To track a 6-to-40-character alphanumeric reference under JETSPEED by hand, tap "Change" when adding the parcel (or "Change carrier" on an existing parcel) and search for JETSPEED (typing `Jetspeed Express` or `捷速达` finds it too).

Peek reads JETSPEED's tracking page directly and shows the current stage ("Label created", "Received by carrier", "In transit", "At customs"), each scan's English wording, the place extracted from the wording or brackets, and the destination country when the destination processing row names it. Timestamps are read on China time and displayed in your device's time zone. Peek shows no expected delivery date because JETSPEED's tracker doesn't provide one, and doesn't hand the parcel over to a local courier automatically because the tracker gives no local tracking number — if the seller gives you one, add it as a separate parcel.

When JETSPEED lists steps dated in the future on its clock, Peek holds them back until due and opens the tracking history with "Other sites may show more steps, but they’re only predictions." followed by "Show them", where each held step appears greyed with its day ("Predicted for Mon 12 Oct") and triggers no stage change or alert. Once JETSPEED lists a delivery-round or delivery row, the line reads "JETSPEED’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." and the steps whose time has passed show as "Written in advance for …". If one is a `Delivered` row and no scan says the parcel arrived, Peek shows under the status: "JETSPEED shows estimates rather than real scans. If you have any questions, contact the seller or JETSPEED."

While JETSPEED has no record for your number, Peek shows "Waiting for JETSPEED" and keeps checking; if JETSPEED still doesn't know the number after two days, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open, and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have the parcel open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours.

If a parcel stays at "Label created" for 24 hours without a carrier scan or planned delivery rows, Peek shows "The sender hasn’t handed it to JETSPEED yet." After four days without a new scan, it still flags "No tracking update since …", while the handover line takes the place of the quiet notes and help link. On "Received by carrier" or "In transit", four days without a scan flags the last scan's date (for example, "No tracking update since Mon 12 Oct") and shows "Parcels often go quiet on long flights, at customs or over a weekend." with "Get help from JETSPEED" linking to JETSPEED's contact page. Once the time of a held delivery-round or delivery row has passed, the flag reads "Pre-written by JETSPEED, not a real scan: Delivered" (or "Out for delivery") instead, and the quiet note still shows. After three weeks without updates, it switches to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." with the same "Get help from JETSPEED" link. Neither quiet note shows while the newest scan is "At customs". "Open the JETSPEED website" opens your parcel on JETSPEED's tracker.

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek tracks status updates only and can't contact JETSPEED or the seller for you.

## Questions about JETSPEED tracking

### What is JETSPEED (捷速达国际快运)?

JETSPEED (捷速达国际快运有限公司, Jetspeed Express) is an international freight forwarder founded in 2012 with hubs in Shenzhen and Shanghai, offering international express, air and ocean freight, Mainland–Hong Kong transport and cross-border e-commerce logistics. Its standard parcel numbers are 15 characters: `JSD` plus twelve digits.

### Why is my JETSPEED `JSD` tracking number not found?

JETSPEED's site returns `未查询到对应订单，请确认您输入的单号无误。` when a number isn't in its system yet or has a typo. Confirm there are exactly twelve digits after `JSD` and ask the seller if nothing appears after two days.

### Why does JETSPEED say `During the panel removal process`?

That is JETSPEED's wording for unloading consolidated air freight off its aircraft pallet at the destination airport before import customs inspection. The next step is usually `The panel has been removed and is awaiting customs inspection.`

### Who delivers JETSPEED parcels in my country?

JETSPEED uses overseas partner agents for destination customs clearance and last-mile delivery, but neither its website nor its tracker names the local courier or gives a local tracking number. Ask the seller which local carrier is handling final delivery.

### How do I contact JETSPEED?

For an online order, contact the seller or marketplace first. JETSPEED's contact page lists hotline `（852）26681868` (`+852 2668 1868`, Mon–Sat 09:00–18:00) and business email `jetspeed-express@126.com`.

:::sources
- [JETSPEED: 首页 (home page)](https://www.jetspeed-express.com/) – company name (捷速达国际快运有限公司), founded 2012, shipping modes, hubs and tracking overview
- [JETSPEED: 关于捷速达 (about us)](https://www.jetspeed-express.com/cms/c/aboutus) – company history since 2012, six-step workflow, global hub roles, exception follow-up within one business day
- [JETSPEED: 运营项目 (services)](https://www.jetspeed-express.com/cms/c/services) – service categories, reference transit times (2–7 business days express, 3–8 days air, same/next day Pearl River Delta–HK), calculation start and exclusions, batch tracking with `;`
- [JETSPEED: 订单查询 (order tracking)](https://www.jetspeed-express.com/cms/c/orders) – online tracking page, `JSD` + 12-digit format hint, where to find the waybill number
- [JETSPEED: 联系我们 (contact us)](https://www.jetspeed-express.com/cms/c/contactus) – hotline `（852）26681868`, Mon–Sat 09:00–18:00, email `jetspeed-express@126.com`, Shenzhen and Shanghai hub hours, one-business-day response (read 13 December 2026)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `JSD` + 12-digit high-confidence detection, link rule, English scan wordings and stage mapping, China clock, planned delivery rows held back, not-found error wording and place parsing
:::
