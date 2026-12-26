---
title: Thailand Post tracking: TH codes, EMS statuses & help
description: Track a Thailand Post (ไปรษณีย์ไทย) parcel: 13-character TH numbers, domestic and EMS scan codes, COD remittance, customs clearance and 1545 support.
slug: thailand-post-tracking
published: 2026-11-23
updated: 2026-12-26
---

**Thailand Post** (*Thailand Post Co., Ltd.*, Thai *บริษัท ไปรษณีย์ไทย จำกัด*) is the national postal operator of Thailand ([thailandpost.co.th](https://www.thailandpost.co.th/index.php?page=index&language=en)). Serving domestic mail, registered parcels, EMS, Same Day, heavy LogisPost and cash-on-delivery (COD) across Thailand as well as international [EMS](carrier:ems) World, Registered, ePacket, Courier Post and Courier Post Plus worldwide, Thailand Post provides public tracking at [track.thailandpost.co.th](https://track.thailandpost.co.th/) and international updates via [international.thailandpost.com](https://sites.google.com/thailandpost.com/interthp/update). You can look up a Thai postal shipment there or paste your 13-character `TH` tracking number into the box above.

## Thailand Post tracking numbers (13-character `TH` format)

Tracked domestic and international Thailand Post items use 13-character postal numbers: two uppercase service letters, 8 serial digits, 1 check digit and the country code `TH`:

| Format (invented) | What it is |
| --- | --- |
| `EE482917367TH` | 13-character Thailand Post [EMS](carrier:ems) express item (`EE` prefix + 9 digits with valid check digit + `TH`). |
| `RR739184627TH` | 13-character Thailand Post registered mail or small packet (`RR` prefix + 9 digits with valid check digit + `TH`). |

Thailand Post's other tracked services use the same 13-character structure with a check digit, each with its own two letters. Untracked ordinary letters without a 13-character barcode cannot be tracked online. See [tracking number formats](guide:tracking-number-formats).

## What Thailand Post tracking statuses mean

Thailand Post's tracker pairs UPU-aligned numeric `statusID` codes with English descriptions (and Thai branch names), covering both Thai domestic scans and relayed international EDI updates from destination postal operators:

| Thailand Post code & wording | What it means for you | Peek shows |
| --- | --- | --- |
| `3` `Posting/Collection` | Accepted at a Thailand Post counter or collected from the sender. | "Received by carrier" |
| `9` `Arrival at outward office of exchange`, `15` `Departure From Outward OE`, `18` `Arrival at inward office of exchange` | Processed through an international office of exchange for export or import. | "In transit" |
| `23`–`27` `In transit`, `Item into sorting center`, `Arrival at post office` | Moving between mail sorting centres and arriving at the delivering local post office. | "In transit" |
| `31` `Item out for physical delivery` | Out with the Thailand Post postal officer for doorstep delivery today. | "Out for delivery" |
| `57` `Contact recipient` | Delivery officer attempted to call the recipient (non-movement activity; keeps the parcel's current stage). | Keeps prior stage |
| `32` `Item arrival at collection point for pick-up (by recipient)` | Deposited at a Thailand Post parcel locker or collection point ready for pickup. | "Ready for pickup" |
| `34` `Scheduled for further delivery attempt today` / `Item held, addressee notified` (group 4) | Delivery attempt unsuccessful (for example addressee absent or customs/COD charges due). | "Delivery attempted" |
| `28` `Return to the origin post office` | Exception flagged and item routing back toward the origin post office. | "Return in progress" |
| `35/L` `The sender received the returned item` | Returned parcel handed back to the original sender. | "Returned to sender" |
| `35/S` `Final delivery` | Delivered to the recipient (may be followed by `36` `Successfully transfer money to seller` on COD orders, which does not alter the delivery time). | "Delivered" |

## Domestic COD, international handoffs and customs

- **International exports (`...TH` abroad):** after `15` (`Departure From Outward OE`), your country's national postal operator — such as [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [La Poste](carrier:la-poste), [DHL](carrier:dhl) / Deutsche Post or [Australia Post](carrier:australia-post) — handles import customs clearance and local delivery while relaying EDI scans back to Thailand Post.
- **Customs duties & import VAT:** parcels exported from Thailand or imported into Thailand are subject to destination customs rules, import VAT and clearance fees (including EU charges on non-EU orders). If tracking shows `34` (`Item held, addressee notified due to Payment of charges`), check your mailbox or local post office for a customs/payment notice. See [parcels held at customs](guide:customs).
- **Cash on Delivery (COD) inside Thailand:** on domestic COD shipments, Thailand Post posts `35/S` (`Final delivery`) when the recipient receives and pays for the parcel, followed by `36` (`Successfully transfer money to seller`) once funds remit to the seller.

## Thailand Post parcel delayed, held or missing

- **Quiet gap after leaving Thailand:** international airmail dispatches (especially Registered `R...TH` and economy parcels) frequently pause for several days or weeks between `Departure From Outward OE` and `Arrival at inward office of exchange`. Checking the same 13-character `TH` barcode on your destination post's website often reveals extra customs or local delivery details. See [why tracking stops updating](guide:tracking-not-updating).
- **Lost, damaged or returned shipments:** contact the sender or marketplace first and keep your 13-character barcode and receipt. See [lost parcel](guide:lost-parcel), [damaged parcel](guide:damaged-parcel), [delivered but not received](guide:delivered-not-received) and [returned to sender](guide:returned-to-sender).

## Thailand Post customer service and 1545 Contact Center

As read on 18 December 2026, official support channels published on [Thailand Post Contact Us](https://www.thailandpost.co.th/un/contact_thp/un/41) and [thailandpost.co.th](https://www.thailandpost.co.th/index.php?page=index&language=en):

- **THP Contact Center (Thailand):** `1545` (general inquiries, item tracing and service complaints), Monday to Friday 08:00–18:00, weekends and public holidays 09:00–17:00.
- **Official contact & inquiry portal:** [thailandpost.co.th/un/contact_thp/un/41](https://www.thailandpost.co.th/un/contact_thp/un/41).
- **Online tracker & international advisories:** [track.thailandpost.co.th](https://track.thailandpost.co.th/) and [international.thailandpost.com](https://sites.google.com/thailandpost.com/interthp/update).

> Beware of fake text messages or LINE messages claiming a Thailand Post parcel needs a small fee paid through an unfamiliar link. Verify any tracking or customs charge directly via [track.thailandpost.co.th](https://track.thailandpost.co.th/) or the THP Contact Center `1545`. See [delivery scam texts](guide:delivery-scam-texts).

## Track a Thailand Post parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Thailand Post.

:::sources
- [Thailand Post: Official Website](https://www.thailandpost.co.th/index.php?page=index&language=en) – *Thailand Post Co., Ltd.*, domestic/international EMS, Registered, Courier Post, LogisPost and COD services
- [Thailand Post: Contact Us & THP Contact Center 1545](https://www.thailandpost.co.th/un/contact_thp/un/41) – official customer support, complaints portal and `1545` hotline
- [Thailand Post: Public Tracker](https://track.thailandpost.co.th/) – official online tracking lookup
- [Thailand Post: International Service Advisories](https://sites.google.com/thailandpost.com/interthp/update) – international tracking status and service notices
- [Universal Parcel Scraper: thailand-post](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/thailand-post) – 13-character `TH` check-digit validation, dual-host failover, `statusID` mapping (`3`–`36`, `57`), Bangkok vs. foreign EDI clocks and omitted fields
:::
