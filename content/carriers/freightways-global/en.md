---
title: Freightways Global tracking: PHC, NZC & GSS imports to NZ
description: Track a Freightways Global import to New Zealand: PHC, NZC and GSS numbers, status meanings, Post Haste and NZ Couriers handoff, NZ Customs GST and help.
slug: freightways-global-tracking
published: 2026-12-22
updated: 2026-12-22
---

**Freightways Global** (also *First Global*, *First Global Logistics*, *First Global Mail*, *FG Mail Connect* / `fgmailconnect`, *FG International*) is the international freight and cross-border e-commerce arm of New Zealand's Freightways Group. It clears inbound parcels from overseas (China, Australia, Southeast Asia, the US, the UK, Europe) through New Zealand Customs and Ministry for Primary Industries (MPI) biosecurity at bonded facilities in Auckland, Christchurch and Wellington, then passes them to a domestic courier.

Freightways Global is **not** [Post Haste](carrier:post-haste) or New Zealand Couriers: it handles international import clearance, while those domestic couriers deliver to your door. For a domestic Post Haste parcel, see [Post Haste tracking](carrier:post-haste). Paste your number or `track.fgmailconnect.co.nz` link above, or check [track.fgmailconnect.co.nz](https://track.fgmailconnect.co.nz/).

## Freightways Global tracking numbers: what they look like

Inbound parcels on `track.fgmailconnect.co.nz` carry a New Zealand courier label (`PHC` or `NZC` + nine digits), often paired with a sender-account alias or `GSS` reference. With invented numbers:

:::anatomy PHC 482917360
- PHC | Post Haste import prefix
- 482917360 | Nine-digit consignment number
:::

| Number (invented) | What it is |
| --- | --- |
| `PHC482917360` | `PHC` + 9 digits: [Post Haste](carrier:post-haste) import, tracked from overseas label allocation through delivery. |
| `482917-PHC482917360` | Account (1–12 digits, with or without hyphen) + `PHC` + 9 digits: accepted by Freightways Global, not Post Haste. |
| `GSS48291736051428` | `GSS` + 14 digits (6–20 manually): GoSweetSpot reference beside the import label. |
| `NZC482917360` | `NZC` + 9 digits (or with account prefix): New Zealand Couriers import. [DAI Post](carrier:dai-post) shares bare `NZC` + 9 digits. |
| `PHC48291736` | Only 8 digits after `PHC`: missing a digit. |

Paste any `track.fgmailconnect.co.nz/?id=…` link whole. See [how to find a tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Who delivers Freightways Global parcels in New Zealand

After Customs and MPI clearance (targeting handover into the domestic network in under 24 hours), Freightways Global passes parcels to **New Zealand Couriers** (`NZC`), **[Post Haste](carrier:post-haste)** (`PHC`) or **Kiwi Express Oversize** ([Parcel Import](https://freightwaysglobal.co.nz/parcel-import/)). Overseas forwarders [Yanwen](carrier:yanwen) and [Techlink](carrier:techlink) also feed New Zealand `PHC` and `NZC` imports straight onto Freightways Global in Peek.

## What Freightways Global tracking statuses mean

| Freightways Global shows | Meaning | Peek shows |
| --- | --- | --- |
| `Tracking number allocated & order ready` | Import label created abroad. | "Label created" |
| `Customs Data received / processed – shipment on route to destination country` | Administrative notice; no stage change. | Keeps prior stage |
| `Customs cleared in NZ` | Cleared New Zealand Customs. | "In transit" |
| `Handed over to final mile carrier.` | Passed to domestic courier network. | "In transit" |
| `Picked up` | Collected by domestic courier after handover. | "In transit" |
| `CBIN Internal Code Only` | Internal depot bin scan. | "In transit" |
| `Your parcel is in transit to delivery depot` | Moving to local delivery depot. | "In transit" |
| `On courier vehicle for delivery` | Out with courier for delivery. | "Out for delivery" |
| `Delivered` | Delivered (may add `Signed by: …`). | "Delivered" |

**Times.** Every row on `track.fgmailconnect.co.nz` uses **New Zealand time (`Pacific/Auckland`)**, including early allocation and customs-data rows listing an overseas town. Peek converts every timestamp to your time zone.

## New Zealand Customs, GST and border levies

According to [New Zealand Customs](https://www.customs.govt.nz/sending-and-receiving/receive-items-from-overseas) and its [Goods levies schedule](https://www.customs.govt.nz/business/goods-levies) (effective 1 April 2026):

- **NZ$1,000 or less (excluding alcohol and tobacco):** Customs collects no GST or duty at the border; overseas sellers may charge **15% GST** at checkout (Freightways Global also offers DDP collection). A combined Customs and MPI **Low-Value Goods Levy** applies per consignment (**NZ$2.21 excl. GST** air — NZ$1.46 Customs + NZ$0.75 MPI — or **NZ$2.09 excl. GST** sea), usually paid by the forwarder, which may pass it on.
- **Over NZ$1,000 (or alcohol/tobacco of any value, or same-day combined orders over NZ$1,000):** Customs collects **15% GST** (on goods + duty + international freight and insurance), any applicable **duty**, and the **High-Value Goods Levy** (**NZ$51.81 excl. GST** air — NZ$7.24 Customs + NZ$44.57 MPI — or **NZ$118.44 excl. GST** sea). Imports of NZ$1,000 or more also need a **Customs Number** (a broker can apply).
- **Deadlines and rules:** Formal Import Entries are due within **20 days** of arrival (freight depots typically give 3–4 free storage days before storage fees and often return uncleared parcels after 20 days). Gifts face the same GST/duty rules; prohibited items or false declarations risk seizure or a $400 fine, and food, plant/animal items, tyres or weapons may need a permit. Customs does not store or track parcels. See [parcels held at customs](guide:customs).

## Parcel stopped, delayed, lost or damaged

**No scans or "No results found".** Check every digit. The portal drops expired consignments, so "No results found" means not listed yet or expired. See [why tracking stops updating](guide:tracking-not-updating).

**Who to ask.** Contact the **retailer or marketplace** first. Under New Zealand's Consumer Guarantees Act (CGA), [Consumer Protection](https://www.consumerprotection.govt.nz/general-help/common-consumer-issues/delivery-issues) states that a business arranging delivery is responsible until goods arrive in acceptable condition and on time (or within a reasonable time); if not, claim a repair, replacement or refund (return postage for faulty items is on the seller). For overseas sellers, [online shopping rights](https://www.consumerprotection.govt.nz/general-help/ways-to-buy-and-pay/online-shopping/know-your-rights-when-shopping-online) notes NZ law applies but is harder to enforce abroad — use platform disputes or a card **chargeback**. Private-individual sales and change of mind are excluded. (If you hired a domestic NZ carrier yourself, the Contract and Commercial Law Act covers loss/damage up to NZ$2,000 per unit under default limited carrier's risk, with 30 days to claim unless the contract sets less; mail services are excluded.) See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

**Freightways Global contact** (read 22 December 2026 on [freightwaysglobal.co.nz/contact/](https://freightwaysglobal.co.nz/contact/); no hours published): `+64 9 255 5015`, `cs@freightwaysglobal.co.nz`, 616 Oruarangi Road, Māngere, Auckland 2022 (PO Box 107-142, Auckland Airport 2150), and online form.

## Tracking Freightways Global with Peek

[Peek](/) recognises `track.fgmailconnect.co.nz` links straight away. In New Zealand, Peek asks both [Post Haste](carrier:post-haste) and Freightways Global for `PHC` + 9 digits (taking Freightways Global when both answer, as its page holds the overseas leg too), and asks Freightways Global for account-prefixed `PHC` and `GSS` + 14 digits (ignoring other shippers' domestic GoSweetSpot jobs). For bare `NZC` + 9 digits ([DAI Post](carrier:dai-post)), tap "Change" or "Change carrier" and choose **Freightways Global** (`First Global`, `FG Mail Connect`, `fgmailconnect` or `FG International`).

Peek reads single-parcel imports directly from `track.fgmailconnect.co.nz`, showing stage, scans and places in your time zone, canonical `PHC`/`NZC` number, weight (kg) and destination (`NZ`), keeping any signatory private to the parcel's owner; it omits delivery photos, account references, barcodes, cubic volume, partner links and ETA. Tap "Open the Freightways Global website" for the portal. Peek cannot clear customs or contact the seller or courier.

## Questions about Freightways Global tracking

### Is Freightways Global the same as Post Haste or New Zealand Couriers?

No. Freightways Global handles import clearance within the Freightways Group, then hands parcels to New Zealand Couriers, [Post Haste](carrier:post-haste) or Kiwi Express Oversize.

### Why did Peek file my `NZC` number under DAI Post?

[DAI Post](carrier:dai-post) owns bare `NZC` + 9 digits by shape. Paste the `track.fgmailconnect.co.nz` link or pick Freightways Global via "Change" / "Change carrier" ([Yanwen](carrier:yanwen) and [Techlink](carrier:techlink) imports follow automatically).

### Why does `track.fgmailconnect.co.nz` say "No results found"?

The import is not live yet, a digit is wrong, or the history has expired. Confirm the code with the seller.

:::sources
- [Freightways Global: Parcel Import](https://freightwaysglobal.co.nz/parcel-import/) – bonded clearance, < 24 h handover, NZ Couriers/Post Haste/Kiwi Express Oversize, DDP
- [Freightways Global: About](https://freightwaysglobal.co.nz/about/) – Freightways Group
- [Freightways Global: Contact](https://freightwaysglobal.co.nz/contact/) – phone, email, Auckland address, contact form
- [Freightways Global: Tracker](https://track.fgmailconnect.co.nz/) – GoSweetSpot portal
- [NZ Customs: Receive items from overseas](https://www.customs.govt.nz/sending-and-receiving/receive-items-from-overseas) – NZ$1,000 rule, 15% GST, Customs Number, 20-day entry, storage, $400 fine
- [NZ Customs: Duty and GST](https://www.customs.govt.nz/sending-and-receiving/duty-and-gst) – combined orders, GST base, Goods Levy
- [NZ Customs: Goods levies](https://www.customs.govt.nz/business/goods-levies) – 1 April 2026 levies excl. GST
- [Consumer Protection NZ: Delivery issues](https://www.consumerprotection.govt.nz/general-help/common-consumer-issues/delivery-issues) – CGA, CCLA $2,000 / 30 days
- [Consumer Protection NZ: Online shopping rights](https://www.consumerprotection.govt.nz/general-help/ways-to-buy-and-pay/online-shopping/know-your-rights-when-shopping-online) – overseas disputes, chargebacks, exclusions
- [Universal Parcel Scraper (`a2-clocks-1222`)](https://github.com/plhery/universal-parcel-scraper) – `PHC`/`NZC`/`GSS`, DAI Post, Yanwen/Techlink, `Pacific/Auckland`, statuses, fields
:::
