---
title: Chukou1 tracking: EC-FirstClass codes, handoffs & help
description: Track a Chukou1 (CK1 / 出口易) cross-border parcel via EC-FirstClass: processing number structure, scan milestones, local carrier handoffs & China contacts.
slug: chukou1-tracking
published: 2026-11-23
updated: 2026-12-26
---

Chukou1 (*CK1*, Chinese *出口易*, operated by *Guangzhou Beifayi Information Technology Co., Ltd.* / *BFE*) is a major Chinese cross-border e-commerce logistics and overseas warehousing operator headquartered in Guangzhou with branches in Shenzhen, Shanghai and Wuhan and processing hubs in Dongguan and Yiwu. Operating overseas fulfilment warehouses in the US, UK, Germany, France, Poland, Canada, Australia, Peru and Argentina alongside dedicated international small-parcel lines (Europe/US super lines, global economy lines, Latin America and TEMU-Y2) for sellers on Amazon, eBay, AliExpress, SHEIN, TikTok Shop, Walmart and Wayfair, Chukou1 tracks parcels through its **EC-FirstClass** platform ([ec.chukou1.com](https://ec.chukou1.com/), supporting up to 100 numbers at once). You can check a shipment there or paste your code into the box above.

## Chukou1 tracking numbers (EC-FirstClass processing format)

Check your marketplace order page or dispatch email for Chukou1's processing number. Chukou1's own numbers encode a 3-letter service prefix, a 6-digit `YYMMDD` order date, a 3- or 4-character merchant code and a 6- or 7-digit serial (18 to 20 characters total):

| Format (invented) | What it is |
| --- | --- |
| `CZN261015ABCD482917` | 19-character Chukou1 processing number (`CZN` + date `261015` + 4-char customer code `ABCD` + 6-digit serial). |
| `CUE261015KLM4829173` | 19-character Chukou1 processing number (`CUE` + date `261015` + 3-char customer code `KLM` + 7-digit serial). |

After export clearance, Chukou1 hands the parcel to a carrier for the rest of the journey (EC-FirstClass names China Post, [USPS](carrier:usps), [DHL](carrier:dhl), [FedEx](carrier:fedex) and [UPS](carrier:ups) among the carriers it works with) and shows both Chukou1's first-leg history and that carrier's relayed scans under your processing number. See [tracking number formats](guide:tracking-number-formats).

## What Chukou1 (EC-FirstClass) tracking statuses mean

Chukou1 pairs an overall shipment status (`InProcess`, `InTransit`, `Delivered`) with first-leg English milestones and relayed destination-carrier scans using each scanning location's local wall-clock time:

| Chukou1 says | What it means for you | Peek shows |
| --- | --- | --- |
| `Shipment information received`, `Carrier received the manifest` | Electronic order received from the seller before physical intake at Chukou1's hub. | "Label created" |
| `Item received by Logistics Centre`, `Carrier received the shipment` | Physical parcel scanned into Chukou1's origin warehouse in China. | "Received by carrier" |
| `Item was sent out from Logistics Centre`, `Transfer to Airport of Origin`, `Departed from Airport of Origin`, `Arrived at Airport of destination`, `Shipment started the customs clearance process at origin` | Moved from hub to origin airport, exported and landed in the destination country. | "In transit" |
| `Customs clearance in progress`, `Shipment started the customs clearance process at destination`, `Shipment is awaiting customs clearance at destination` | Undergoing destination import customs inspection. | "At customs" |
| `Customs declaration completed`, `Turned over to last mile facility`, `Last mile Ascan`, `Arrived at Post Office` | Cleared import customs, transferred to the local last-mile carrier and scanned into its network. | "In transit" |
| `Shipment is out for delivery` / `Out for Delivery` | Loaded for final delivery by the destination carrier. | "Out for delivery" |
| `Shipment is available for pickup` | Ready to collect at a local post office or pickup point. | "Ready for pickup" |
| `Wrong Address`, `Refused`, `Cannot be delivered` | Delivery attempt failed due to address issue, refusal or inability to deliver. | "Delivery attempted" |
| `Return To Sender`, `Delivered To Sender` | Returned back toward or delivered back to the shipper. | On its way back to the sender; `Delivered To Sender`: "Returned to sender" |
| `Lost` | Exception flagged as lost in transit; contact your seller immediately. | "Needs attention" |
| `Shipment delivered to customer` / `Delivered` | Delivered by the destination partner (with signatory name where recorded). | "Delivered" |

## Cross-border delivery, local handoffs and customs

On [chukou1.com](https://www.chukou1.com/) and [ec.chukou1.com](https://ec.chukou1.com/), Chukou1 operates as a B2B cross-border consolidator and overseas warehouse provider rather than a consumer doorstep delivery fleet.

- **Local partner controls final delivery:** once `Turned over to last mile facility` and `Last mile Ascan` appear, delivery attempts, redirection, safe-place rules and pickup-point holding days follow whichever local postal or courier operator takes over in your country.
- **Customs and import charges:** cross-border shipments into the EU, US, UK, Canada or Australia are subject to destination customs clearance (`Customs clearance in progress`), import VAT and applicable duties (including the €3 EU customs duty up to €150 and €2 EU handling fee on non-EU orders) unless settled by the merchant at checkout. The €3 duty applies until 1 July 2028. See [parcels held at customs](guide:customs).

## Chukou1 parcel stuck, quiet or missing

Because online merchants hold the shipping account with Chukou1, always contact the seller or marketplace first for refunds, reshipments or address corrections.

- **Quiet gaps between China and destination:** international air transit and customs batches often pause tracking for several days between `Departed from Airport of Origin`, `Arrived at Airport of destination` and `Last mile Ascan`. See [why tracking stops updating](guide:tracking-not-updating).
- **Track with the handed-off local number:** once EC-FirstClass links the destination partner's barcode, checking that local carrier directly often reveals delivery windows or redelivery options.
- **Delivered, damaged or lost:** check with household members, neighbours and the local delivery carrier first, then raise a dispute with the seller before marketplace buyer protection expires. See [delivered but not received](guide:delivered-not-received), [damaged parcel](guide:damaged-parcel), [lost parcel](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Chukou1 customer service and contacts

Official contacts published on [Chukou1 Contact Us](https://www.chukou1.com/About/Contact.aspx) and [chukou1.com](https://www.chukou1.com/):

- **China national service hotline:** `4006 908 223`.
- **Complaints line (Mon–Fri):** `13360562736`.
- **Branch offices:** Guangzhou HQ `020-23380666` (Units 2403–04, Tower A1, Hangxin Centre, No. 840 Huangpu Avenue East, Huangpu District, Guangzhou), Shenzhen `0755-28263408`, Shanghai `021-59793099`, Wuhan `027-59083347`.

> Beware of fake text messages asking for a small online payment to "release" a cross-border parcel at customs. Verify any genuine import fee through your marketplace order page or local postal operator's website first. See [delivery scam texts](guide:delivery-scam-texts).

## Track a Chukou1 parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Chukou1.

:::sources
- [Chukou1: Official Website](https://www.chukou1.com/) – cross-border small-parcel lines, overseas warehouses (US, UK, DE, FR, PL, CA, AU, PE, AR), FBA first-mile and Guangzhou HQ (*广州市贝法易信息科技有限公司*)
- [Chukou1: Contact Us](https://www.chukou1.com/About/Contact.aspx) – `4006 908 223`, complaints `13360562736`, Guangzhou/Shenzhen/Shanghai/Wuhan branch phones and addresses (help URL linked by Peek)
- [EC-FirstClass (Chukou1 Tracking Platform)](https://ec.chukou1.com/) – 100-number global tracker and the carriers it names (China Post, USPS, DHL, FedEx, UPS)
- [Universal Parcel Scraper: chukou1](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/chukou1) – processing-number format, `ec.chukou1.com`/`chukou1.com` link rules, first-leg + partner scan parsing, signatory/postcode/handoff extraction, dropped POD PDF and help URL
:::
