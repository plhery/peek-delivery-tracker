---
title: WhatsShip tracking: WS…DL numbers, statuses and support
description: Track a WhatsShip cross-border parcel by 21-character WS…DL reference: scan meanings, partner handoffs, customs checks and how Peek follows updates.
slug: whatsship-tracking
published: 2026-11-29
updated: 2026-12-13
---

Track a **WhatsShip** (WhatsShip Logistics Inc.) cross-border e-commerce parcel by pasting its 21-character `WS…DL` tracking reference in the box above. WhatsShip is a cross-border express, air-freight and fulfillment logistics platform connecting online merchants and warehouses with partner carriers across 200+ countries, publishing parcel tracking through its site [whatsship.com](https://www.whatsship.com/) and 57track.com. Paste your `WS…DL` number into [Peek](/) to query WhatsShip's public tracking feed directly and receive automatic delivery updates.

## WhatsShip tracking number: format and where to find it

WhatsShip's public guest tracking format is a 21-character order reference starting with `WS`, followed by 17 digits and ending with `DL`. All 21 characters must be pasted in full: without the `DL` suffix or with a digit missing, the reference no longer fits WhatsShip's format and Peek won't ask WhatsShip about it. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `WS48291736051428391DL` | `WS` + 17 digits + `DL` (21 characters): WhatsShip order reference. Paste it into Peek: Peek doesn't file it under WhatsShip by its shape alone, but asks **WhatsShip** whether it has it. |
| `WS4829173605142839DL` | Only 16 digits (20 characters): invalid length — check your dispatch email for a missing digit. |

Spaces and hyphens are ignored when you paste the reference.

**Where to find it.** Check your online store's shipping confirmation email or order-tracking page. WhatsShip integrates with merchants and fulfillment warehouses (listing Shopify, [YunExpress](carrier:yunexpress), [GOFO](carrier:gofo) and [UniUni](carrier:uniuni) among its strategic partners and carrier integrations on whatsship.com). Note that WhatsShip's tracking website does not put the tracking number in a shareable URL path, so paste the `WS…DL` code itself rather than a link. If you only have a store order ID, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## What WhatsShip tracking statuses mean

WhatsShip's tracking feed combines structured node codes (`ORDER_CREATION`, `MAIN_LINE_DEPART`, `CUSTOMS_PROCESSING`, `DELIVERED`) with partner-relayed scan descriptions (such as `Shipment information received` or `Delivered to local carrier`). Peek maps both node-coded and code-less partner rows directly:

| WhatsShip node code or wording | What it means | Peek shows |
| --- | --- | --- |
| `ORDER_CREATION` / `Shipment information received` | The merchant or fulfillment warehouse registered the shipment electronically; the parcel is awaiting physical intake. | "Label created" |
| `FIRST_MILE_ARRIVE` | Received at the origin first-mile facility (if a partner scan already moved the parcel earlier, Peek reads a subsequent `FIRST_MILE_ARRIVE` as "In transit"). | "Received by carrier" |
| `FIRST_MILE_DEPART` / `DEPART_CONFIRM_OC` / `ARRIVE_ORIN_CUSTOMS` / `EXPORT_CUSTOMS_COMPLETE` | Export handling, origin customs clearance and departure toward the international linehaul flight. | "In transit" |
| `MAIN_LINE_DEPART` / `MAIN_LINE_ARRIVE` | Departed on the international air/main-line leg or landed in the destination country. | "In transit" |
| `CUSTOMS_PROCESSING` | Undergoing destination import customs clearance. | "At customs" |
| `CUSTOMS_COMPLETE` / `IN_TRANSIT` / `IN_TRANSIT_CARRIER` / `TRANSITHUB_ARRIVE` | Cleared customs and moving through the destination network or handed over (`Delivered to local carrier`) to the local delivery partner. | "In transit" |
| `DELIVERY_ATTEMPT` (`Out for delivery`) | Out with the local delivery courier for final delivery. | "Out for delivery" |
| `DELIVERY_ATTEMPT` (`Delivery attempt failed` / `Delivery failed`) | The courier attempted delivery and could not complete handover. | "Delivery attempted" |
| `DELIVERED` (`Delivered`) | Final delivery completed. | "Delivered" |

**Clocks and fields.** WhatsShip scans may carry an explicit time-zone offset or only a local wall clock; Peek converts scans with an offset to your time zone and keeps scans without an offset in local wall time. Peek strips appended third-party support boilerplate from scan descriptions and reads the destination country code when returned; WhatsShip's feed does not provide an estimated delivery date or parcel weight.

## WhatsShip services, address correction and customs

According to [www.whatsship.com](https://www.whatsship.com/):

- **Cross-border Express & Priority Air Freight:** WhatsShip markets direct cross-border e-commerce lines across 200+ countries, plus a Priority Air Freight service advertised at **3–5 business days worldwide** and global overseas warehousing/fulfillment.
- **Carrier integrations:** WhatsShip's website lists strategic partner and carrier integrations with **Shopify**, **[YunExpress](carrier:yunexpress)**, **[GOFO](carrier:gofo)** and **[UniUni](carrier:uniuni)**, and notes that its tracking widget links out to 57track.com for full details.
- **Dynamic Address Correction:** Where enabled by the merchant, WhatsShip coordinates in-transit address corrections directly with the buyer via email notification flows when an incorrect address is detected, aiming to prevent returns and delays.
- **Destination customs and import fees:** International parcels moving through WhatsShip clear import customs in the destination country (`CUSTOMS_PROCESSING` -> `CUSTOMS_COMPLETE`). In the **US**, CBP explains that online orders imported from abroad may be subject to customs entry and duties depending on value and origin. In the **EU**, the European Commission notes that since 1 July 2026 consignments up to €150 from outside the EU carry a temporary €3 customs duty per kind of product (until 1 July 2028), and since 1 November 2026 a €2 Union handling fee also applies. In the **UK**, GOV.UK says the delivery courier bills any VAT, duty or fee and typically holds the parcel for about 3 weeks before returning it if unpaid. See [parcels held at customs](guide:customs).

## When a WhatsShip parcel is stuck, missing or shows a wrong address

- **Not found (`Tracking number not exist!`):** Verify all 21 characters (`WS`, 17 digits, `DL`) with no missing suffix, or check with the merchant if the label was only just created and WhatsShip has no record for it yet.
- **Quiet after `MAIN_LINE_DEPART` or `CUSTOMS_PROCESSING`:** International flights, customs inspection and handover to a local last-mile partner (`TRANSITHUB_ARRIVE` / `Delivered to local carrier`) commonly create multi-day gaps between scans. See [tracking that isn't updating](guide:tracking-not-updating).
- **Wrong delivery address:** Check your email (including spam) in case the merchant enabled WhatsShip's Dynamic Address Correction flow; otherwise contact the online store immediately so the merchant or its fulfillment warehouse can request a correction.
- **Delivered but missing, damaged or disputed:** Contact the store where you placed the order first — WhatsShip serves merchants and fulfillment warehouses directly (including automated Proof of Delivery retrieval for merchant disputes). See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).
- **Unexpected tracking-fee texts:** Be cautious of unsolicited SMS messages asking for payment or personal details to release a parcel; in the US, the U.S. Postal Inspection Service warns never to click links in unexpected delivery texts. See [delivery scam texts](guide:delivery-scam-texts).

## How to contact WhatsShip

As read on [www.whatsship.com](https://www.whatsship.com/) on 13 December 2026:

- **Primary contact for shoppers:** Contact the online store or marketplace where you bought the item — WhatsShip's platform is built for merchants and fulfillment warehouses.
- **Published tracking email:** tracking@57track.com (listed under Contact in the whatsship.com footer alongside Contact Sales, with no shopper telephone hotline).
- **Official website & portal:** [www.whatsship.com](https://www.whatsship.com/) (operated by **WhatsShip Logistics Inc.**; full tracking records are hosted via 57track.com).

## Tracking WhatsShip parcels with Peek

Paste your 21-character `WS…DL` code (`WS48291736051428391DL`) into [Peek](/). Peek doesn't file a number under WhatsShip by its shape alone: it asks **WhatsShip** and shows "WhatsShip has this parcel." once WhatsShip knows the number. To file it under WhatsShip straight away, click "Change" (or "Change carrier" on a parcel already added) and select **WhatsShip** under "Fits this number".

Peek queries WhatsShip's public tracking service directly, showing the current stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Delivery attempted", "Delivered"), up to 100 deduplicated scans newest first, city/province/country locations when present, and the destination country code. Use "Open the WhatsShip website" on the parcel page to open whatsship.com/#tracking (paste your code there, as WhatsShip does not pre-fill it in the URL).

If WhatsShip doesn't list a `WS…DL` reference yet and you add it anyway, Peek shows "Probably WhatsShip" and "Waiting for WhatsShip’s first scan", with the note "Looks like a number from WhatsShip, but it isn’t listed yet: senders often create it before handover.", and keeps asking WhatsShip. After a week the note becomes "WhatsShip still doesn’t list it after a week. Check the number with the sender, or choose another carrier." and Peek offers "Choose another carrier". A parcel already filed under WhatsShip shows "Waiting for WhatsShip" instead; if WhatsShip still doesn't know the number after two days, Peek shows "Check the tracking number" and "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." While you have the parcel open or on delivery day with notifications enabled, Peek checks WhatsShip directly up to every 10 minutes — and every 2 minutes once it is out for delivery that day, from 6 a.m. on the delivery scan's time-zone offset (or Beijing time when the scan gives no offset). That 2-minute pace drops to every 5 minutes once the newest scan Peek has stored is 4 hours old, and to the regular pace once it is 8 hours old. Otherwise it checks hourly. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly even while the parcel is open, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. After four days without a scan in "Label created", "Received by carrier" or "In transit", Peek shows "No tracking update since Mon 12 Oct" (parcels in "At customs" don't get that flag). On "Received by carrier" or "In transit", the parcel's page also says "Parcels often go quiet on long flights, at customs or over a weekend.", and after three weeks without news it says "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." On "Label created", neither quiet note appears: after 24 hours with no handover scan, Peek says "The sender hasn’t handed it to WhatsShip yet."

Notifications support "Every scan", "Important steps" or "Delivery only". Peek monitors tracking only and cannot submit an address correction, download merchant Proof of Delivery photos or contact the seller for you.

## Questions about WhatsShip tracking

### What does a WhatsShip tracking number look like?

WhatsShip's public tracking references are 21 characters long: `WS`, followed by 17 digits, ending in `DL` (for example `WS48291736051428391DL`). You must enter all 21 characters including the `DL` suffix.

### Why does WhatsShip tracking mention 57track.com, YunExpress, GOFO or UniUni?

WhatsShip uses 57track.com to serve its public tracking details, and whatsship.com lists Shopify, YunExpress, GOFO and UniUni among its strategic partners and carrier integrations.

### Does `Delivered to local carrier` mean my WhatsShip parcel was delivered to me?

No. That scan (`TRANSITHUB_ARRIVE`) means the parcel was handed over to a local delivery carrier in the destination country, not delivered to your door. Peek keeps the parcel in "In transit" until a final `Delivered` scan confirms handover to you.

### How can I fix a wrong delivery address on a WhatsShip parcel?

WhatsShip offers a Dynamic Address Correction email flow when enabled by the merchant — check your email inbox and spam folder for an address-correction message. If you haven't received one, contact the online store straight away so the seller can update the delivery details through its fulfillment warehouse.

### How long does WhatsShip delivery take?

WhatsShip advertises **3–5 business days worldwide** for its Priority Air Freight service on whatsship.com. Standard Cross-border Express delivery times vary by merchant shipping method, destination country and customs clearance.

:::sources
- [WhatsShip: Global Logistics Solutions](https://www.whatsship.com/) – WhatsShip Logistics Inc., Cross-border Express, Priority Air Freight (3–5 business days), Warehousing & Fulfillment, Dynamic Address Correction email flow, Automated Dispute Resolution (POD), Open API Access, 57track.com full tracking link, tracking@57track.com contact email and Shopify/YunExpress/GOFO/UniUni partner integrations
- [U.S. Customs and Border Protection: Internet Purchases](https://www.cbp.gov/trade/basic-import-export/internet-purchases) – US import customs and duty rules for international online orders
- [U.S. Postal Inspection Service: Smishing package tracking text scams](https://www.uspis.gov/news/scam-article/smishing-package-tracking-text-scams) – advice against clicking links in unexpected delivery texts
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – UK courier VAT/duty bill and ~3-week hold
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – temporary €3 customs duty up to €150 since 1 July 2026 (until 1 July 2028) and €2 Union handling fee since 1 November 2026
- [Universal Parcel Scraper: WhatsShip](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/whatsship) – `^WS\d{17}DL$` detection, direct tracking lookup, node-code and partner-wording status maps, `FIRST_MILE_ARRIVE` late-arrival rule, GOFO support-text stripping and mixed offset/local-clock handling
:::
