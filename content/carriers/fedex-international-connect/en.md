---
title: FedEx International Connect tracking: FIC numbers and scans
description: Track a FedEx International Connect (FIC) parcel by 20-character number: scan meanings, local partner handoffs, UK and EU import charges and consumer rights.
slug: fedex-international-connect-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a **FedEx International Connect (FIC)** cross-border parcel by pasting your 20-character FIC tracking number or `fictracking.fedex.com` link in the box above. FedEx International Connect handles international e-commerce parcels exported from the UK and other hubs and hands them to local postal or courier partners for final delivery. You can look up a shipment directly on [fictracking.fedex.com](https://fictracking.fedex.com/) or let [Peek](/) check FIC automatically and follow the local partner's scans when FIC links to a recognised partner carrier's tracker.

## FedEx International Connect tracking number: format and differences from standard FedEx

An FIC tracking number has 20 characters: three uppercase shipper letters, four digits, the two-letter origin country code (often `GB`) and eleven digits. Starlinks Global shares the same 20-character pattern, so Peek checks **FedEx International Connect** first (`preferred`) during lookup, and recognises `fictracking.fedex.com` links immediately. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `FEX4829GB17360514289` | 3 letters + 4 digits + 2-letter origin country + 11 digits (20 characters): FedEx International Connect (FIC) number. Peek checks FIC first automatically. |
| `https://fictracking.fedex.com/?MyFICNumber=FEX4829GB17360514289` | FIC tracking link (`?MyFICNumber=…`): Peek recognises **FedEx International Connect** straight away. |
| `FEX4829GB1736051428` | Only 10 trailing digits instead of 11: incomplete number — re-check your dispatch email. |

Spaces, dashes and letter case are ignored when pasting.

**Not the same as standard FedEx numbers.** Standard 12-digit, 15-digit and 20-digit all-numeric numbers belong on [FedEx](carrier:fedex), and 13-digit Polish domestic numbers on [FedEx Poland](carrier:fedex-pl). While the search box on [fictracking.fedex.com](https://fictracking.fedex.com/) accepts an FIC tracking number, a Carrier Local tracking number or an Order Reference number, Peek's FedEx International Connect adapter queries FIC only by the 20-character FIC number. If you only have the local postal or courier tracking number, paste that number directly so Peek tracks it with the local carrier instead. Still searching? See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What FedEx International Connect statuses mean

FIC's tracking page lists scans newest first in uppercase English, usually paired with a numeric event code (final delivery rows carry no code). Peek reads these directly and maps them to standard stages:

| Code | FIC wording | What it means | Peek shows |
| --- | --- | --- | --- |
| `218` | `LABEL CREATED` / `EXPECTED FROM <shipper>` | The shipper has created the label or announced the parcel; FedEx does not yet have it. | "Label created" |
| `218` / `198` | `DEPARTED CLIENT` / `DEPARTED <shipper>` / `ACCEPTED AT FEDEX PROCESSING CENTRE` | FedEx has collected or received the parcel into its processing network. | "Received by carrier" |
| `102` / `200` / `210` / `211` | `ARRIVED AT FEDEX PROCESS CENTRE` / `OUTBOUND EXPORT CUSTOMS CLEARED` / `RECEIVED INTERNATIONAL FREIGHT DEPOT` / `PROCESSED INTERNATIONAL FREIGHT DEPOT` | Export sorting and outbound customs clearance before international dispatch. | "In transit" |
| `248` / `249` / `247` | `DEPARTED INTERNATIONAL FREIGHT DEPOT` / `DEPARTED TO DESTINATION COUNTRY` / `ARRIVAL AT DESTINATION HUB` | International line-haul departure and arrival in the destination country. | "In transit" |
| `204` / `432` | `ARRIVED IN COUNTRY / NON EU PRESENTED TO CUSTOMS` / `RECEIVED INTO CUSTOMS` | Presented to destination customs for inspection or duty assessment. | "At customs" |
| `433` | `CUSTOMS CLEARED` | Customs has released the shipment for onward local delivery. | "In transit" |
| `203` / `212` / `201` / `206` | `TRANSFERRED TO PARTNER CARRIER` / `RECEIVED BY PARTNER CARRIER` / `ARRIVED AT DELIVERY DEPOT` / `ARRIVED AT DELIVERY OFFICE` | Handed over to the local postal or courier partner for last-mile delivery. | "In transit" |
| `340` | `OUT FOR DELIVERY` | Out on the local partner's delivery route today. | "Out for delivery" |
| — | `DELIVERED` | Delivery has been completed. | "Delivered" |

**What Peek reads and drops.** From FIC's "Shipment Details" table, Peek displays the parcel weight in kilograms, destination country and — when the `"View More Tracking"` button opens a recognised partner carrier's own tracker for the partner tracking number shown on the page — automatically switches last-mile tracking to that partner carrier (links to third-party aggregator pages do not name a partner). FIC's tracker does not supply an expected delivery date, and Peek omits the shipper's customer reference and piece count. Duplicate partner rows are deduplicated automatically.

**Scan clocks across borders.** Early scans keep their facility local wall-clock times. From `RECEIVED BY PARTNER CARRIER` onward, partner scans without a location are read in the destination country's time zone when that country uses a single time zone (so European partner scans do not drift against FIC's UK hub clock); otherwise they remain local times.

## Customs charges in the UK, Ireland and the EU

Cross-border FIC parcels often cross the UK–EU border or arrive from outside Europe, triggering `ARRIVED IN COUNTRY / NON EU PRESENTED TO CUSTOMS` (`204`) or `RECEIVED INTO CUSTOMS` (`432`):

- **UK:** GOV.UK says Royal Mail, Parcelforce or the courier contacts you with a bill stating any VAT, duty or delivery charges to pay, and normally holds the parcel for about **3 weeks**. If unpaid, the parcel is returned to the sender.
- **Ireland and the EU:** The European Commission and Ireland's Revenue note that since **1 July 2026**, most non-EU online orders worth **€150 or less** owe a **€3 customs duty** per distinct kind of product (tariff code), and since **1 November 2026**, non-EU online orders also owe a **€2 Union handling fee** per kind of product. The €3 duty applies until 1 July 2028. If the store did not collect these at checkout, Revenue says the postal service or courier collects them before delivery (and VAT if IOSS was not used); the Union handling fee is non-refundable even if goods are returned.

More in [parcels held at customs](guide:customs).

## Late, missing or suspicious messages for an FIC parcel

- **No record found (`Sorry we have no record of your reference on file at this time`):** FIC has no shipment record under that 20-character number yet. Confirm all 20 characters with the retailer or check again later.
- **Quiet after `DEPARTED TO DESTINATION COUNTRY` or `TRANSFERRED TO PARTNER CARRIER`:** Cross-border transit and customs queues commonly pause scans for several days. See [tracking that isn't updating](guide:tracking-not-updating).
- **Online-order delivery rights in England:** Citizens Advice says the seller is responsible for getting your order to you and should chase the courier; if an item left somewhere you did not agree to goes missing, the seller must sort it out.
- **Online-order delivery rights in Ireland:** The CCPC says that without a specific agreed delivery date, your order must arrive within **30 days** of purchase. If it doesn't, agree a new delivery date with the business; if that passes too (or the business refuses/cannot deliver), you are entitled to a full refund, and the seller remains responsible until you or someone you nominate has physical possession.
- **Scam payment texts and emails:** Citizens Advice warns that a message asking you to pay to receive or reschedule a parcel via a link is usually a scam; Revenue likewise states it never sends emails or SMS with payment links for customs duty or the Union handling fee. In the UK, GOV.UK advises forwarding suspicious texts to **`7726`** for free and suspicious emails to `report@phishing.gov.uk`. See [delivery scam texts](guide:delivery-scam-texts), [delivered but not received](guide:delivered-not-received) and [lost parcels](guide:lost-parcel).

## Tracking FedEx International Connect parcels with Peek

Paste your 20-character FIC number (such as the invented `FEX4829GB17360514289`) or a `fictracking.fedex.com/?MyFICNumber=…` link into [Peek](/). Pasting the link selects **FedEx International Connect** immediately; for a bare 20-character number, Peek checks FIC first automatically (or you can choose it directly via "Change" / "Change carrier").

Peek connects directly to `fictracking.fedex.com`, showing the current stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Delivered"), weight in kg, destination country and up to 100 deduplicated scans newest first. When FIC's `"View More Tracking"` button points to a recognised local carrier's own tracker for the listed partner number, Peek automatically follows final delivery with that local carrier while preserving FIC's export leg under "Earlier journey". Use "Open the FedEx International Connect website" to open the FIC tracking page directly, or "Get help from FedEx International Connect" to visit FedEx UK customer support.

When FIC has no record yet, Peek shows "Waiting for FedEx International Connect" and keeps checking; after two days without a record, it shows "Check the tracking number". While you view the parcel or on delivery day with notifications enabled, Peek checks FIC directly up to every 10 minutes (every 2 minutes from 6 a.m. local time once it is out for delivery). Otherwise, and after two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), it checks hourly (every 6 hours after 7 quiet days in "Label created"). Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After four days without a scan in "Label created", "Received by carrier" or "In transit", Peek shows "No tracking update since Mon 12 Oct" and "Parcels often go quiet on long flights, at customs or over a weekend.", and after three weeks without news it shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to FedEx International Connect yet."

Notifications support "Every scan", "Important steps" or "Delivery only". Peek monitors tracking only and cannot pay customs charges, change delivery addresses or file retailer claims.

## Questions about FedEx International Connect tracking

### What is a FedEx International Connect (FIC) tracking number?

An FIC tracking number is a 20-character cross-border code made of three shipper letters, four digits, a two-letter origin country code and eleven digits (such as the invented `FEX4829GB17360514289`). It is separate from standard 12-, 15- and 20-digit all-numeric [FedEx](carrier:fedex) numbers.

### Why won't my order reference work in Peek's FIC tracker?

While [fictracking.fedex.com](https://fictracking.fedex.com/) lets you search by FIC number, Carrier Local tracking number or Order Reference, Peek's FedEx International Connect adapter only queries FIC by the 20-character FIC number. If you have the local carrier's tracking number instead, paste that into Peek so it tracks with the delivering carrier directly.

### Who delivers my FIC parcel after `TRANSFERRED TO PARTNER CARRIER`?

FIC hands shipments over to local postal or courier partners in the destination country. When FIC's `"View More Tracking"` button links to a recognised partner carrier's own tracker for the partner tracking number, Peek automatically switches final tracking to that local carrier and keeps the FIC export history under "Earlier journey".

### How long is a parcel held at UK customs if import charges are due?

GOV.UK says the courier or postal operator sends you a bill for any VAT, duty or delivery charges and normally holds the parcel for about 3 weeks before returning it to the sender if unpaid.

### Is a text asking me to pay customs duty through a link genuine?

Treat payment links in unexpected texts or emails with caution. Citizens Advice says delivery companies will not ask you to pay through a text or email link, and Ireland's Revenue says it never sends emails or texts with payment links for customs duty or the Union handling fee. Check your tracking number directly on `fictracking.fedex.com` or in Peek, and in the UK forward suspicious texts to `7726` for free.

:::sources
- [FedEx International Connect: Tracking Portal](https://fictracking.fedex.com/) – search by FIC tracking number, Carrier Local tracking number or Order Reference number
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – courier VAT/duty bill, ~3-week hold, return to sender
- [GOV.UK: Report internet scams and phishing](https://www.gov.uk/report-suspicious-emails-websites-phishing) – forward suspicious texts to `7726` and emails to `report@phishing.gov.uk`
- [Citizens Advice: If something you ordered hasn't arrived](https://www.citizensadvice.org.uk/consumer/somethings-gone-wrong-with-a-purchase/if-something-you-ordered-hasnt-been-delivered/) – seller responsibility, unagreed safe-place deliveries, scam payment link warning (England)
- [CCPC: Your consumer rights if your order is not delivered](https://www.ccpc.ie/consumer-advice/consumer-rights/buying-goods/non-delivery-of-goods) – 30-day delivery rule, new date, full refund, seller responsibility until physical possession (Ireland)
- [Revenue: Buying goods from outside the EU](https://www.revenue.ie/en/customs/individuals/buying-online-personal/outside-eu.aspx) – €3 customs duty per distinct product type up to €150 from 1 July 2026, checkout vs courier collection
- [Revenue: Union Handling Fee, what does this mean for consumers?](https://www.revenue.ie/en/customs/individuals/union-handling-fee/what-does-this-mean.aspx) – €2 Union handling fee from 1 November 2026, non-refundable, scam email/SMS warning
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 duty from 1 July 2026 and €2 Union handling fee from 1 November 2026
- [Universal Parcel Scraper: FedEx International Connect](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/fedex-international-connect) – `^[A-Z]{3}\d{4}[A-Z]{2}\d{11}$` preferred rule, `fictracking.fedex.com/?MyFICNumber=` link rule, direct HTML adapter, status codes (`102`–`433`), `"View More Tracking"` partner handoff and destination-zone clocks
:::
