---
title: SkyPostal tracking: SKAMZUS & SP codes, statuses & support
description: Track a SkyPostal parcel from the US to Latin America: SKAMZUS and SP...BR codes, Miami hub and customs scan codes (CEN, HTI, DEL) and recipient support.
slug: skypostal-tracking
published: 2026-11-23
updated: 2026-12-26
---

**SkyPostal** is a Miami-headquartered US domestic and cross-border Latin America parcel delivery network founded by Albert P. and A.J. Hernandez ([skypostal.com](https://www.skypostal.com/)). Operating through its main US export hub in Miami, Florida, SkyPostal moves e-commerce parcels for major retailers and marketplaces — including Amazon, Temu and eBay — into Brazil, Mexico, Colombia, Peru, Ecuador, Chile and Costa Rica, clearing export and import customs and handing off final doorstep delivery to regional Latin American partners. You can check a shipment on [tracking.skypostal.com](https://tracking.skypostal.com/) or paste your SkyPostal tracking number or link into the box above.

## SkyPostal tracking numbers (`SKAMZUS` & `SP...BR` formats)

SkyPostal issues several cross-border tracking formats depending on the originating merchant and destination country, most commonly 17-character `SKAMZUS` codes (used heavily for Amazon US exports to Latin America) and 15-character `SP...BR` codes for Brazil:

| Format (invented) | What it is |
| --- | --- |
| `SKAMZUS0482917365` | 17-character SkyPostal Amazon-US export code (`SKAMZUS` + 10 digits). |
| `SP04829173605BR` | 15-character SkyPostal Brazil cross-border parcel code (`SP` + 11 digits + `BR`). |

When selected manually, SkyPostal's tracker also looks up other 8- to 40-character alphanumeric merchant waybills and partner references containing at least one digit. See [tracking number formats](guide:tracking-number-formats).

## What SkyPostal tracking statuses mean

SkyPostal attaches a 3-letter event code to each checkpoint — covering electronic pre-clearance, Miami hub intake, flights, destination customs and relayed local-carrier scans:

| SkyPostal code & wording | What it means for you | Peek shows |
| --- | --- | --- |
| `DRC` (`DATA RECEIVED`), `HCV` (`HS_CODE VALIDATION`), `TIC` (`TAX ID COLLECTED`), `DCO` (`DOCUMENTATION COMPLETE`) | Order data, HS tariff validation and buyer tax ID received before the parcel arrives at SkyPostal's hub. | "Label created" |
| `RUT` (`RECEPTACLE RECEIVED IN US TRANSPORT FACILITY`), `REC` (`RECEIVED`) | Physical parcel received at SkyPostal's Miami export facility. | "Received by carrier" |
| `XRS` (`X-RAY SCAN`), `PLP` (`PROVIDER LABEL PRINTED`), `INC` (`NESTED TO RECEPTACLE`), `PRO`, `MNF`, `FDP` (`FLIGHT DEPARTED`), `ATT`, `ATC` (`ARRIVED IN COUNTRY`), `DTP` (`DELIVERED FROM AIRLINE TO OPERATOR`) | Processed at Miami, flown out and transferred from the airline to the ground operator in the destination country (not doorstep delivery). | "In transit" |
| `CEN` (`CUSTOMS ENTRY`), `CHE` (`CUSTOMS HOLD AT CONTROL ENTITY`) | Entered destination customs clearance or waiting for release from the airport bonded warehouse. | "At customs" |
| `CCH` (`CUSTOMS CLEARED`), `TTC` (`TENDERED TO LOCAL CARRIER`), `TDP`, `PES` (`PROVIDER ENTRY SCAN`), `INT`, `PRH`, `PDH`, `SLH` (`HOLD RESOLVED`) | Cleared customs, handed to the local Latin American carrier and moving through local transfer hubs. | "In transit" |
| `OFD` (`OUT FOR DELIVERY`) | Out with the destination partner courier for delivery today. | "Out for delivery" |
| `PIK` (`AVAILABLE FOR PICKUP`) | Ready for recipient collection at a local pickup point or post office. | "Ready for pickup" |
| `CNA` (`CONSIGNEE NOT AVAILABLE`) | Delivery attempt failed because no one was available to receive the parcel. | "Delivery attempted" |
| `HTI` (`HOLD FOR PROBLEMATIC TAX ID`), `ICA` (`INCORRECT / INCOMPLETE ADDRESS`), `DRF` (`DELIVERY REFUSED`), `PLR` (`PROVIDER LABEL REJECTED`), `INH` (`ON HOLD`) | Held for a tax ID problem, a wrong or incomplete address, a rejected label or a refusal. | "Needs attention" |
| `DEL` (`DELIVERED`) | Delivered to the recipient by the destination partner. | "Delivered" |

Note that `DTP` (*Delivered from airline to operator*) simply means the airline handed the airmail bag to the destination ground handler — Peek keeps `DTP` at "In transit" rather than marking it delivered. Internal billing events (`CUT`, `PAY`, `FSC`) are left unstaged.

## Latin America customs, tax IDs (`HTI`) and local handoffs

Cross-border shipments moving from the United States into Latin America through SkyPostal rely on strict customs and tax-ID compliance:

- **Buyer tax ID (`TIC` / `HTI`):** SkyPostal's scans record when the buyer's tax ID is collected (`TAX ID COLLECTED`) and when a parcel is held over it (`HOLD FOR PROBLEMATIC TAX ID`). SkyPostal's FAQ for merchants says it ships only DDP (Delivered Duty Paid): it pays the duties and taxes before the parcel leaves the US, so the recipient pays nothing at delivery. If tracking shows `HTI`, ask the seller, or submit a request on [SkyPostal's support page](https://www.skypostal.com/support/) with your full tracking number. See [parcels held at customs](guide:customs).
- **Local last-mile delivery and attempts:** once `CCH` (*Customs cleared*) and `TTC` (*Tendered to local carrier*) appear, a local carrier delivers the parcel, and SkyPostal's tracker lists its scans with the partner's town. SkyPostal's FAQ for merchants says it makes at least two delivery attempts per parcel, and three in some countries.

## SkyPostal parcel delayed, held or missing

- **Quiet gaps between Miami and destination customs:** tracking often pauses between `FDP` (`FLIGHT DEPARTED`), `ATC` (`ARRIVED IN COUNTRY`) and `CCH` (`CUSTOMS CLEARED`) while consolidated shipments clear customs inspection. See [why tracking stops updating](guide:tracking-not-updating).
- **Address errors (`ICA`) or refused deliveries (`DRF`):** contact your online marketplace (Amazon, Temu, eBay, etc.) first for reshipment or refund, and use the recipient forms on [skypostal.com/support/](https://www.skypostal.com/support/) with your full tracking number if the parcel is still held locally. See [delivered but not received](guide:delivered-not-received), [lost parcel](guide:lost-parcel), [damaged parcel](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## SkyPostal customer service and recipient support

As read on skypostal.com on 14 December 2026, [SkyPostal Tracking & Support](https://www.skypostal.com/support/) handles recipient enquiries through per-country online support forms rather than direct email addresses or phone numbers:

- **Country support forms:** choose your destination country (Peru, Brazil, Mexico, Ecuador, Colombia or Other country) to open its form for late, missing, damaged or returned packages, address changes, customs, duties or taxes, returns or general questions; you can write in English, Spanish or Portuguese. SkyPostal says its team for your country replies as soon as possible (responses may take longer during peak season).
- **US gateway:** Miami, Florida ([skypostal.com/about/](https://www.skypostal.com/about/)).

> Beware of fake WhatsApp or SMS messages demanding an urgent tax payment through an unfamiliar website to release a Latin America import. Verify any real customs tax directly through your marketplace order page or official national customs/postal portal. See [delivery scam texts](guide:delivery-scam-texts).

## Track a SkyPostal parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick SkyPostal.

:::sources
- [SkyPostal: Official Website](https://www.skypostal.com/) – US domestic and Latin America cross-border shipping, Miami gateway, Brazil/Colombia/Peru/Ecuador/Costa Rica/Mexico network
- [SkyPostal: About](https://www.skypostal.com/about/) – company history, founders Albert P. and AJ Hernández, Miami gateway and Latin America private delivery network
- [SkyPostal: Support and Package Tracking](https://www.skypostal.com/support/) – per-country online recipient support forms (Peru, Brazil, Mexico, Ecuador, Colombia, Other country), Amazon/Temu/eBay partner note, Spanish/Portuguese support, DDP shipping and minimum two delivery attempts (three in select countries)
- [SkyPostal: Tracking Portal](https://tracking.skypostal.com/) – public single-parcel tracker
- [Universal Parcel Scraper: skypostal](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/skypostal) – `SKAMZUS` and `SP...BR` detection rules, `tracking.skypostal.com` link rules, 3-letter event code map (`DRC`–`DEL`, `DTP`, `HTI`), browser fallback and scan clocks
:::
