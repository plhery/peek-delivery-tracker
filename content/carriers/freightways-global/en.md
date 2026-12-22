---
title: Freightways Global tracking: PHC, NZC & GSS imports to NZ
description: Track a Freightways Global import to New Zealand: PHC, NZC and GSS numbers, status meanings, Post Haste and NZ Couriers handoff, NZ Customs GST and help.
slug: freightways-global-tracking
published: 2026-12-22
updated: 2026-12-22
---

**Freightways Global** (also *First Global*, *First Global Logistics*, *First Global Mail*, *FG Mail Connect* / `fgmailconnect`, *FG International*) is the international freight and cross-border e-commerce arm of New Zealand's Freightways Group. It clears inbound parcels from overseas (China, Australia, Southeast Asia, the US, the UK, Europe) through New Zealand Customs and Ministry for Primary Industries (MPI) biosecurity at bonded facilities in Auckland, Christchurch and Wellington, then passes them to a domestic courier.

Freightways Global is **not** [Post Haste](carrier:post-haste) or [New Zealand Couriers](carrier:nz-couriers): it handles international import clearance, while those domestic couriers deliver to your door. For a domestic Post Haste parcel, see [Post Haste tracking](carrier:post-haste). Paste your number or `track.fgmailconnect.co.nz` link above, or check [track.fgmailconnect.co.nz](https://track.fgmailconnect.co.nz/).

## Freightways Global tracking numbers: what they look like

Imports carry a New Zealand courier number: `PHC` or `NZC` and nine digits. Some also have a longer number that starts with the sender's account, or a `GSS` reference. With invented numbers:

:::anatomy PHC 482917360
- PHC | Post Haste import prefix
- 482917360 | Nine-digit consignment number
:::

| Number (invented) | What it is |
| --- | --- |
| `PHC482917360` | `PHC` + 9 digits: an import that [Post Haste](carrier:post-haste) delivers. |
| `482917-PHC482917360` | The sender's account (1–12 digits) in front of the `PHC` number: works on Freightways Global's tracker, not on Post Haste's. |
| `GSS48291736051428` | `GSS` + 14 digits: a reference from GoSweetSpot, the shipping software behind the tracker. |
| `NZC482917360` | `NZC` + 9 digits: an import that New Zealand Couriers delivers. [DAI Post](carrier:dai-post) uses numbers of the same shape. |
| `PHC48291736` | Only 8 digits after `PHC`: missing a digit. |

You can also paste a whole `track.fgmailconnect.co.nz/?id=…` link. See [how to find a tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Who delivers Freightways Global parcels in New Zealand

After Customs and MPI clearance (targeting handover into the domestic network in under 24 hours), Freightways Global passes parcels to **[New Zealand Couriers](carrier:nz-couriers)** (`NZC`), **[Post Haste](carrier:post-haste)** (`PHC`) or **Kiwi Express Oversize** ([Parcel Import](https://freightwaysglobal.co.nz/parcel-import/)). If you track a parcel to New Zealand with [Yanwen](carrier:yanwen) or [Techlink](carrier:techlink), it can get a `PHC` or `NZC` number on arrival; Peek can then follow it at Freightways Global.

## What Freightways Global tracking statuses mean

| Freightways Global shows | Meaning | Peek shows |
| --- | --- | --- |
| `Tracking number allocated & order ready` | Import label created abroad. | "Label created" |
| `Customs Data received / processed – shipment on route to destination country` | Paperwork sent ahead to customs; the parcel itself hasn't moved. | The stage stays as it was |
| `Customs cleared in NZ` | Cleared New Zealand Customs. | "In transit" |
| `Handed over to final mile carrier.` | Passed to domestic courier network. | "In transit" |
| `Picked up` | Collected by domestic courier after handover. | "In transit" |
| `CBIN Internal Code Only` | A scan at the depot, meant for the courier's own staff. | "In transit" |
| `Your parcel is in transit to delivery depot` | Moving to local delivery depot. | "In transit" |
| `On courier vehicle for delivery` | Out with courier for delivery. | "Out for delivery" |
| `Delivered` | Delivered (may add `Signed by: …`). | "Delivered" |

**Times.** The tracker writes every time in New Zealand time, even on early lines that name a town overseas. Peek shows them in your time zone.

## New Zealand Customs, GST and border levies

According to [New Zealand Customs](https://www.customs.govt.nz/sending-and-receiving/receive-items-from-overseas) and its [Goods levies schedule](https://www.customs.govt.nz/business/goods-levies) (effective 1 April 2026):

- **NZ$1,000 or less (excluding alcohol and tobacco):** Customs collects no GST or duty at the border; overseas sellers may charge **15% GST** at checkout. A combined Customs and MPI **Low-Value Goods Levy** applies per consignment (**NZ$2.21** by air or **NZ$2.09** by sea, before GST). The forwarder pays it and may pass it on to you.
- **Over NZ$1,000, or alcohol and tobacco of any value:** Customs collects **15% GST** (on goods + duty + international freight and insurance), any applicable **duty**, and the **High-Value Goods Levy** (**NZ$51.81** by air or **NZ$118.44** by sea, before GST). You also need a **Customs Number**. Several orders from the same supplier that arrive on the same day count as one shipment, which can take you over NZ$1,000.
- **Deadlines and rules:** Formal Import Entries are due within **20 days** of arrival (freight depots typically give 3–4 free storage days before storage fees and often return uncleared parcels after 20 days). Gifts follow the same GST and duty rules. Prohibited items or false declarations risk seizure or a $400 fine, and food, plant/animal items, tyres or weapons may need a permit. Customs does not store or track parcels. See [parcels held at customs](guide:customs).

## Parcel stopped, delayed, lost or damaged

**No scans or "No results found".** Check every digit. "No results found" can mean that the import isn't listed yet, or that its history has been removed. See [why tracking stops updating](guide:tracking-not-updating).

**Who to ask.** Contact the **retailer or marketplace** first. Under New Zealand's Consumer Guarantees Act (CGA), [Consumer Protection](https://www.consumerprotection.govt.nz/general-help/common-consumer-issues/delivery-issues) states that a business arranging delivery is responsible until goods arrive in acceptable condition and on time (or within a reasonable time); if not, claim a repair, replacement or refund (return postage for faulty items is on the seller). For overseas sellers, [online shopping rights](https://www.consumerprotection.govt.nz/general-help/ways-to-buy-and-pay/online-shopping/know-your-rights-when-shopping-online) notes NZ law applies but is harder to enforce abroad — use platform disputes or a card **chargeback**. Private-individual sales and change of mind are excluded. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

**Freightways Global contact** (read 22 December 2026 on [freightwaysglobal.co.nz/contact/](https://freightwaysglobal.co.nz/contact/); no hours published): `+64 9 255 5015`, `cs@freightwaysglobal.co.nz`, 616 Oruarangi Road, Māngere, Auckland 2022 (PO Box 107-142, Auckland Airport 2150), and online form.

## Tracking Freightways Global with Peek

Paste your number or your `track.fgmailconnect.co.nz` link into [Peek](/). For an `NZC` number, Peek suggests New Zealand Couriers or [DAI Post](carrier:dai-post): to see the overseas part of the trip and customs too, tap "Change" (or "Change carrier" on a parcel already added) and pick **Freightways Global**. Do the same if a `PHC` number comes up as Post Haste.

Peek shows the stage, the scans and places in your time zone, the weight and, once delivered, who signed (to the parcel's owner only). The tracker gives no expected delivery date. It can show several parcels under one number; Peek follows single-parcel imports only. Tap "Open the Freightways Global website" for the tracker itself.

## Questions about Freightways Global tracking

### Is Freightways Global the same as Post Haste or New Zealand Couriers?

No. Freightways Global handles import clearance within the Freightways Group, then hands parcels to New Zealand Couriers, [Post Haste](carrier:post-haste) or Kiwi Express Oversize.

### Why does Peek suggest another courier for my `NZC` number?

New Zealand Couriers and [DAI Post](carrier:dai-post) use numbers of the same shape for parcels that never went through Freightways Global. If yours came from abroad, paste the `track.fgmailconnect.co.nz` link instead, or pick Freightways Global with "Change carrier".

### Why does `track.fgmailconnect.co.nz` say "No results found"?

The import isn't listed yet, a digit is wrong, or the history is too old and has been removed. Check the number with the seller.

:::sources
- [Freightways Global: Parcel Import](https://freightwaysglobal.co.nz/parcel-import/) – bonded clearance, < 24 h handover, NZ Couriers/Post Haste/Kiwi Express Oversize
- [Freightways Global: About](https://freightwaysglobal.co.nz/about/) – Freightways Group
- [Freightways Global: Contact](https://freightwaysglobal.co.nz/contact/) – phone, email, Auckland address, contact form
- [Freightways Global: Tracker](https://track.fgmailconnect.co.nz/) – GoSweetSpot portal
- [NZ Customs: Receive items from overseas](https://www.customs.govt.nz/sending-and-receiving/receive-items-from-overseas) – NZ$1,000 rule, 15% GST, Customs Number, 20-day entry, storage, $400 fine
- [NZ Customs: Duty and GST](https://www.customs.govt.nz/sending-and-receiving/duty-and-gst) – GST base, Goods Levy
- [NZ Customs: Duty and allowances](https://www.customs.govt.nz/sending-and-receiving/duty-and-gst/duty-and-allowances) – several orders on the same day, gifts, alcohol and tobacco
- [NZ Customs: Goods levies](https://www.customs.govt.nz/business/goods-levies) – 1 April 2026 levies excl. GST
- [Consumer Protection NZ: Delivery issues](https://www.consumerprotection.govt.nz/general-help/common-consumer-issues/delivery-issues) – Consumer Guarantees Act
- [Consumer Protection NZ: Online shopping rights](https://www.consumerprotection.govt.nz/general-help/ways-to-buy-and-pay/online-shopping/know-your-rights-when-shopping-online) – overseas disputes, chargebacks, exclusions
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – number formats, DAI Post, Yanwen/Techlink, scan times, statuses, fields
:::
