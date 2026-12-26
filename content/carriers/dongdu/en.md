---
title: Dongdu Logistics tracking: DDGYL numbers and statuses
description: Track a Dongdu Logistics (DDGYL) parcel from China to Latin America: 15-character DDGYL…YQ format, scan meanings, customs and Shenzhen support details.
slug: dongdu-tracking
published: 2026-11-29
updated: 2026-12-25
---

Track a **Dongdu Logistics** (**东渡物流 / 东渡供应链**, `Shenzhen Dongdu Supply Chain International Logistics Co., Ltd.`) cross-border parcel by pasting its 15-character `DDGYL…YQ` tracking number — or a `ddgyl.vip/index/tracknumber/track` link — in the box above. Founded in 2022 and headquartered in Nanshan District, Shenzhen, China, Dongdu Supply Chain specialises in cross-border logistics between China and Latin America, covering small-packet lines, overseas warehouses, air and ocean freight, FBA air-delivery and DDU/DDP shipping. You can look up parcels from the last 2 months directly on [ddgyl.vip/index/tracknumber/track](https://www.ddgyl.vip/index/tracknumber/track) or let [Peek](/) check Dongdu Logistics automatically.

## Dongdu Logistics tracking number: format and where to find it

Dongdu Logistics numbers recognised automatically by Peek are 15 characters long: `DDGYL`, followed by 8 digits, ending in `YQ`. Dongdu's tracker also accepts other 8-to-40-character alphanumeric shipment references (with at least one digit) when you choose Dongdu Logistics manually. All examples below are invented:

| Example (invented) | What it is |
| --- | --- |
| `DDGYL48291736YQ` | `DDGYL` + 8 digits + `YQ` (15 characters): Dongdu Logistics tracking number. Peek checks it with **Dongdu Logistics** automatically. |
| `https://www.ddgyl.vip/index/tracknumber/track?nos=DDGYL48291736YQ` | Dongdu Logistics tracking link (`ddgyl.vip/index/tracknumber/track?nos=...`): Peek identifies **Dongdu Logistics** immediately. |
| `DDGYL4829173YQ` | Only 7 digits (14 characters): invalid length — check your dispatch email for a missing digit. |

Spaces and hyphens are ignored when you paste a number.

**Where to find it.** Check your order confirmation or marketplace shipping details — Dongdu's website lists partnerships with Latin American e-commerce platforms including **Mercado Libre**, **Linio** and **B2W**. Note that Dongdu's web tracker only returns records for parcels within the past **2 months** (up to 20 numbers per lookup). If your order page only shows a store order number, see [how to find your tracking number](guide:find-tracking-number), [tracking number formats](guide:tracking-number-formats) and [tracking parcels from China](guide:tracking-from-china).

## What Dongdu Logistics tracking statuses mean

Dongdu's tracking portal publishes English scan descriptions without numeric status codes, plus a short summary status (such as `运输途中` / `In transit`, or `查询不到` / `Not Found` when a number is unknown). Peek reads the portal JSON directly and maps each milestone as follows:

| Dongdu wording | What it means | Peek shows |
| --- | --- | --- |
| `Order information received` | Electronic order data has reached Dongdu; the parcel is awaiting physical receipt. | "Label created" |
| `Arrive at the cross border receiving point` / `Arrive at the receiving point` | Received physically at Dongdu's cross-border intake point in China. | "Received by carrier" |
| `Goods leave the operation center` | Dispatched from Dongdu's domestic operations centre. | "In transit" |
| `Arrival at domestic internationality airport` / `Departure from the airport of origin domestic` | Checked in at the departure airport in China and flown out on the international leg. | "In transit" |
| `Arrive at the destination international airport` | Landed at the international airport in the destination country. | "In transit" |
| `Import customs clearance` | Undergoing destination import customs processing (before release). | "At customs" |
| `Leave the … processing center` / `Accepted at logistics carrier regional destination facility` | Released onward into the destination sorting and last-mile carrier network. | "In transit" |
| `Arrive at the last mile sorting and distribution center` / `Leaving the sorting center` | Moving through the local final-mile distribution hubs. | "In transit" |
| `Delivered` | Delivered to the recipient. | "Delivered" |

**Clocks and fields.** Dongdu's tracking system prints every scan timestamp in Beijing time (`Asia/Shanghai`), including scans abroad, so Peek converts each timestamp to your own time zone and adds "Times are in your time zone:" below the timeline. Peek also extracts the destination country (mapped from Dongdu's Chinese country field) and strips HTML formatting from scan descriptions; Dongdu's portal does not return an estimated delivery date or parcel weight.

## Dongdu Logistics services and Latin America customs

According to [www.ddgyl.vip](https://www.ddgyl.vip/):

- **Latin America small packets (`拉美小包`):** End-to-end cross-border small-packet delivery, air/ocean freight and overseas-warehouse fulfillment tailored to Latin American e-commerce sellers.
- **Overseas warehouses & marketplace lines (`海外仓`):** Dedicated self-operated Latin America channels supporting **Mercado Libre**, **Linio** and **B2W** merchants.
- **Air, sea and FBA freight (`空海运`):** Latin America FBA air delivery, oversized air freight and both **DDU** (duties unpaid) and **DDP** (duties paid) customs options.
- **Customs and import duties:** International parcels from China into Latin America, the US, the UK or the EU undergo destination import customs inspection (`Import customs clearance`). Under **DDP**, duties are arranged by the sender; under **DDU**, local import VAT or customs duties may be billed to the recipient before release. In the **EU**, the European Commission notes that since 1 July 2026 consignments up to €150 from outside the EU carry a €3 customs duty per kind of product, and since 1 November 2026 a €2 Union handling fee also applies; in the **UK**, GOV.UK says the delivery courier bills any VAT or duty and holds the parcel for about 3 weeks if unpaid. The €3 duty applies until 1 July 2028. See [parcels held at customs](guide:customs).

## When a Dongdu Logistics parcel is stuck, missing or over 2 months old

- **`查询不到` / `Not Found`:** Either the seller only just created the label, a digit is missing from the 15-character `DDGYL…YQ` code, or the shipment is older than 2 months — Dongdu's tracker explicitly notes that lookup results cover parcels from the past **2 months** only.
- **Multi-day gap after airport departure or during customs:** Long-haul flights from China to Latin America and destination customs checks frequently pause tracking for several days. See [tracking that isn't updating](guide:tracking-not-updating).
- **Missing, damaged or returned parcel:** Contact the marketplace seller or store where you ordered first, as the seller holds the shipping contract with Dongdu Logistics. See [delivered but not received](guide:delivered-not-received), [lost parcels](guide:lost-parcel), [damaged parcels](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## How to contact Dongdu Logistics

As read on [www.ddgyl.vip](https://www.ddgyl.vip/) on 29 November 2026:

- **Customer support email:** `service@ddgyl.vip`.
- **Headquarters address:** Room 107, Building A, Chuangye Yihao Building, No. 43 Yanshan Road, Yanshan Community, Zhaoshang Subdistrict, Nanshan District, Shenzhen, China (`深圳市南山区招商街道沿山社区沿山路43号创业壹号大楼A栋107室`).
- **Online web tracker:** [www.ddgyl.vip/index/tracknumber/track](https://www.ddgyl.vip/index/tracknumber/track) (up to 20 numbers per lookup; past 2 months).

## Tracking Dongdu Logistics parcels with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Dongdu Logistics.

:::sources
- [Dongdu Logistics: Home](https://www.ddgyl.vip/) – Shenzhen Dongdu Supply Chain International Logistics Co., Ltd. (founded 2022, Nanshan District, Shenzhen), Latin America small packets, overseas warehouses, Mercado Libre/Linio/B2W partnerships, FBA air freight, DDU/DDP, email `service@ddgyl.vip`, Shenzhen headquarters address
- [Dongdu Logistics: Parcel Tracking](https://www.ddgyl.vip/index/tracknumber/track) – 2-month lookup window, max 20 tracking numbers per query
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 customs duty up to €150 since 1 July 2026 and €2 Union handling fee since 1 November 2026
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – UK courier VAT/duty bill and ~3-week hold
- [Universal Parcel Scraper: Dongdu Logistics](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/dongdu) – `^DDGYL\d{8}YQ$` detection, `ddgyl.vip/index/tracknumber/track?nos=` link rule, direct `getTrackingByNos` JSON adapter, CTTYEX/LinHan status mapping and Beijing-time clock conversion
:::
