---
title: PDU tracking: Parcel Delivery Union codes, statuses & help
description: Track a PDU (Parcel Delivery Union / 友递联) cross-border parcel: waybill formats, transit and last-mile statuses, customs clearance and Shanghai contacts.
slug: pdu-tracking
published: 2026-11-23
updated: 2026-12-26
---

**PDU** (*Parcel Delivery Union*, operated by *Shanghai Youdilian Technology Co., Ltd.*, Chinese *友递联科技*) is a Shanghai-headquartered cross-border smart-logistics provider founded in 2022 ([pduni.com](https://www.pduni.com/)). Operating self-run branches and local operations hubs in more than 10 countries across North America, Europe, Africa and Asia, PDU provides e-commerce merchants and manufacturers with end-to-end customs clearance, pickup, overseas last-mile delivery and cash-on-delivery (COD) collection. You can check a shipment on PDU's English waybill portal at [pduni.com/MV/en/customer-services/waybill-inquiry](https://www.pduni.com/MV/en/customer-services/waybill-inquiry) or paste your tracking number into the box above.

## PDU tracking numbers (`PD` suffix and custom waybills)

Many PDU cross-border parcels carry a 12-character code made of two letters, 8 digits and `PD`:

| Format (invented) | What it is |
| --- | --- |
| `MX48291736PD` | 12-character PDU cross-border waybill (`MX` + 8 digits + `PD`). |
| `CO73918462PD` | Alternative 12-character `..PD` waybill format used on international routes. |

PDU's public inquiry page also accepts other alphanumeric service waybills of 6 to 40 characters when you select PDU manually. See [tracking number formats](guide:tracking-number-formats).

## What PDU tracking statuses mean

PDU assigns each shipment and scan an overall state code (`TRANSIT`, `COLLECTING`, `DELIVERY`, `SIGNED`, etc.) alongside English or destination-language scan wording (frequently Spanish on Latin American lanes, often prefixed with a short local carrier code such as `ENT,Entregado` which Peek cleans for display):

| PDU state or scan wording | What it means for you | Peek shows |
| --- | --- | --- |
| `Shipment information sent to PDU.`, `Package not found in last mile or customs process.` | Electronic order received by PDU before physical intake or before the last-mile network has created its first record. | "Label created" |
| `COLLECTING` (`Being Collected`), `FINAL_COLLECTING` (`Last-Mile Collection`), `TRANSIT` (`In Transit`) | Collected from origin or moving through international transit and regional distribution centres. | "In transit" |
| `Recogida en Aduanas`, `Ingreso a CEDI`, `En tránsito nacional` | Picked up from customs, inducted into the national distribution centre (CEDI) or moving in domestic transit. | "In transit" |
| `DELIVERY` (without a route-departure wording) | Handed into the destination delivery carrier's network; Peek keeps this as transit until the actual delivery round starts. | "In transit" |
| `Salida a Ruta` | Out on the local courier's delivery route today. | "Out for delivery" |
| `DELIVERY_EXCEPTION` (`Delivery Exception`), `TO_BE_RETURN` (`Awaiting Return`) | Delivery exception flagged or parcel pending return to sender; contact the seller or local courier. | "Needs attention" |
| `RETURNED` (`Returned`) | Returned back toward the shipper or origin warehouse. | "Returned to sender" |
| `SIGNED` (`Delivered`), `Entregado` | Delivered and signed for at the destination address. | "Delivered" |

Note that PDU's early message `Package not found in last mile or customs process.` simply means the local last-mile partner has not scanned the parcel yet — it does **not** mean customs has detained your parcel.

## Customs clearance, overseas last-mile delivery and COD

According to [pduni.com](https://www.pduni.com/) and the [PDU Help Center](https://www.pduni.com/MV/en/customer-services/help-center):

- **Self-operated clearance & AI HS matching:** PDU runs its own customs clearance network in 10+ countries with automated HS-code matching and duty pre-payment workflows; per its Help Center FAQ, PDU does not charge a separate fee for formal export customs declarations, and merchants can submit supplemental customs documents online if anything is missing.
- **Local last-mile delivery:** once destination customs releases the shipment (`Recogida en Aduanas` / `Ingreso a CEDI`), local branches or partner couriers perform doorstep delivery and, where ordered, cash-on-delivery (COD) collection.
- **Import taxes & duties:** destination import VAT or customs fees depend on local tax thresholds and whether your retailer collected duties at checkout. See [parcels held at customs](guide:customs).

## PDU parcel stuck, quiet or missing

Because online merchants and factories hold the shipping account with PDU, **always contact your seller or marketplace first** for address fixes, refunds or reshipments.

- **Quiet gaps between China and local intake:** scans often pause for several days between `Shipment information sent to PDU.` (or `Package not found in last mile or customs process.`) and `Recogida en Aduanas` / `Ingreso a CEDI` while air or ocean consolidation reaches the destination country. See [why tracking stops updating](guide:tracking-not-updating).
- **`DELIVERY_EXCEPTION` or `TO_BE_RETURN`:** act promptly — verify your delivery address and phone number with your seller so the local hub can schedule a fresh attempt before the parcel switches to `RETURNED`.
- **Marked delivered or damaged:** check with household members, building reception and neighbours first, then open a claim with the retailer before buyer protection closes. See [delivered but not received](guide:delivered-not-received), [lost parcel](guide:lost-parcel), [damaged parcel](guide:damaged-parcel) and [returned to sender](guide:returned-to-sender).

## PDU customer service and Shanghai contacts

Official contact details published on [PDU Waybill Inquiry](https://www.pduni.com/MV/en/customer-services/waybill-inquiry) and [PDU Help Center](https://www.pduni.com/MV/en/customer-services/help-center):

- **Legal entity:** *Shanghai Youdilian Technology Co., Ltd.* (*友递联科技*, ICP `沪ICP备2022026205号`).
- **Telephone hotline:** `021-50837888` (`+86 21 5083 7888`).
- **Email:** `service@pduni.com`.
- **Headquarters:** Room 305, 6F, Zhonghai Building, Zhenbei Road, Putuo District, Shanghai, China.
- **Online tracker & help:** [pduni.com/MV/en/customer-services/waybill-inquiry](https://www.pduni.com/MV/en/customer-services/waybill-inquiry) and [pduni.com/MV/en/customer-services/help-center](https://www.pduni.com/MV/en/customer-services/help-center).

> PDU's Help Center explicitly warns users to watch out for impersonation scams using PDU's logo or contact details. Never pay customs or delivery fees through an unverified text message link — confirm any charge via your retailer or official carrier portal first. See [delivery scam texts](guide:delivery-scam-texts).

## Track a PDU parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick PDU.

:::sources
- [PDU: Official Website](https://www.pduni.com/) – founded 2022 in Putuo District, Shanghai, 10+ country self-operated clearance & last-mile network, COD
- [PDU: Waybill Tracking Portal](https://www.pduni.com/MV/en/customer-services/waybill-inquiry) – public English waybill lookup, `service@pduni.com` and `021-50837888`
- [PDU: Help Center & FAQs](https://www.pduni.com/MV/en/customer-services/help-center) – customs FAQs, anti-impersonation notice and Shanghai HQ address (*Shanghai Youdilian Technology Co., Ltd.*)
- [Universal Parcel Scraper: pdu](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/pdu) – `^[A-Z]{2}\d{8}PD$` detection rule, `traceByWeb` API, state/wording mapping (`DELIVERY` vs. `Salida a Ruta`), prefix cleaning and UTC-offset/Beijing timestamp handling
:::
