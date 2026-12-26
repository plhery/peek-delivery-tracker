---
title: PasarEX tracking — Amazon AMZPSR codes, customs & help
description: Track PasarEX (Pasar Express) packages in Colombia, Chile, Panama and Barbados: AMZPSR numbers, customs statuses, 5-business-day PQR claims and phone numbers.
slug: pasarex-tracking
published: 2026-11-23
updated: 2026-12-26
---

PasarEX (the commercial brand of *PASAR EXPRESS SAS*, founded in Colombia in 1993) handles cross-border e-commerce courier, air cargo, customs brokerage and last-mile delivery across **Colombia**, **Chile**, **Panama** and **Barbados**, operating a Miami logistics centre and multimodal routes from China. Paste your tracking number (such as a 15-character `AMZPSR…` Amazon code) or a tracking.pasarex.com link above to follow manifest intake, import customs clearance, warehouse scans and final delivery.

## PasarEX tracking number formats

Peek takes PasarEX numbers of 6 to 30 letters and digits with at least one digit. One shape is PasarEX's alone:

| Format (invented) | What it is |
| --- | --- |
| `AMZPSR482917360` | `AMZPSR` + 9 digits (15 characters) — an Amazon number that PasarEX's tracker looks up; no other carrier in Peek has this shape, so Peek recognises it as PasarEX at once. |

If your order confirmation includes a direct tracking URL on tracking.pasarex.com (`/` or `/tracking` with `awb=`), pasting that link into Peek extracts the waybill and assigns PasarEX immediately. For any other PasarEX guide number, pick PasarEX manually in Peek. For broader e-commerce tracking patterns, see the [tracking number formats guide](guide:tracking-number-formats) and the [Amazon orders guide](guide:amazon-orders).

## What PasarEX tracking statuses mean

PasarEX groups scan rows under broad category headings on its tracker (`COMMENTS`, `IN CUSTOMS PROCESS`, `RECEIVED FOR DELIVERY`, `IN TRANSIT`, `IN WAREHOUSE`, `OUT FOR DISTRIBUTION`, `DELIVERED`, `SHIPPING WITH DELIVERY ISSUE`), with individual scan sentences written in Spanish or English along with the city and date/time.

| PasarEX scan wording | What it means |
| --- | --- |
| `Orden de pedido recibida - paquete no arribado` / `Information (Manifest) of the shipment received.` | Electronic manifest data reached PasarEX before the physical parcel arrived at its import hub. |
| `Carga consolidada para importación recibida` / `Reception of consolidated cargo in import.` | The consolidated air import load arrived at PasarEX's gateway station (such as Bogotá) ahead of customs. |
| `Entry to station for customs processing.` | The parcel has entered the customs station for import clearance. |
| `Cleared by customs by PasarEx.` / `Cleared by customs and transferred to OPS.` | PasarEX cleared the shipment through customs and transferred it to domestic operations. |
| `Ingresó a bodega` / `Package received in warehouse.` / `Shipment in warehouse.` / `Reception of consolidated cargo at a station.` | Checked into a PasarEX warehouse or destination station between legs of the domestic route. |
| `Package in transit` / `Package in ground transit` / `Package in air transit.` | Moving by road or air between PasarEX stations. |
| `Vuelo retrasado` / `International flight delayed.` | The international flight is delayed; the parcel stays in transit. |
| `Applies to cargo that may experience delivery delays due to disturbances or protests` / `Applies to shipments that go out on route and the courier is unable to make a delivery attempt.` | A delay notice: possible disruption from protests, or a round that ended without trying your door. Peek shows the parcel as "In transit". |
| `Shipment left to local route for final delivery` | Out on a local delivery route with the courier today. |
| `No one at home at the time of delivery` | The courier tried to deliver but found no one at the address. If no new round follows, contact PasarEX. |
| `Shipment delivered in perfect condition` | Delivered to the recipient's address. |

A notice such as `A delivery agreement has been made with the consignee` records an arrangement during the round without changing the parcel's stage.

## Customs clearance, PQR claims, and delivery expectations

Because PasarEX clears cross-border imports directly as a customs broker before domestic distribution:

- **Before the parcel arrives:** while tracking only shows `Information (Manifest) of the shipment received.` or `Orden de pedido recibida - paquete no arribado`, the order is booked but the parcel hasn't reached PasarEX yet. Expect a quiet gap until `Reception of consolidated cargo in import.` or `Carga consolidada para importación recibida` posts. See the [customs guide](guide:customs) and [when tracking stops updating](guide:tracking-not-updating).
- **Colombia PQR and indemnity rules (CRC Resolution 5050 of 2016):** On [PasarEX Colombia Support](https://pasarex.com/co/soporte/), Pasar Express SAS publishes statutory claim deadlines under Law 1369/2009 and Resolution 5050/2016. Recipients must file spoliation or damage claims within **5 business days** of receiving the parcel, while senders have **10 calendar days** (domestic) or **6 months** (international) for loss, spoliation, or damage (corporate contracts may apply their own terms). Claims require copies of the air waybill (*Guía Aérea*), commercial invoice, Pasar Express invoice, item list, packaging description, and photographs. PasarEX normally resolves PQRs within **15 business days** (extendable if further investigation is needed), and users have **10 business days** after notification to submit an appeal (*recurso de reposición y en subsidio de apelación*).

## Tracking PasarEX with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick PasarEX.

## Contacting PasarEX

As read on pasarex.com on 15 December 2026, PasarEX publishes phone lines and email addresses for each country:

- **Colombia ([pasarex.com/co/soporte](https://pasarex.com/co/soporte/)):** +57 601 384 7000, +57 601 390 6000 (also Bogotá PQR line), +57 601 291 6500, +57 300 919 7521, +57 300 919 7532; email sac@pasar.net (support) and pqr@pasar.net (PQRs/claims)
- **Chile ([pasarex.com/cl](https://pasarex.com/cl/)):** +56 2 2571 7500; email clgestionpe@pasar.net
- **Panama ([pasarex.com/pa](https://pasarex.com/pa/)):** +507 836 0399; email pagestionpe@pasar.net and pqr@pasar.net
- **Barbados:** +1 246 4370277, +1 305 7042435
- **Company overview:** [PasarEX Colombia](https://pasarex.com/co/) and [Nosotros](https://pasarex.com/co/nosotros/)

:::sources
- [PasarEX Colombia](https://pasarex.com/co/) – services, countries served, Miami logistics centre, multimodal routes from China
- [PasarEX Colombia — Soporte y PQR](https://pasarex.com/co/soporte/) – Colombia, Chile, Panama and Barbados phone lines, sac@pasar.net, pqr@pasar.net, Law 1369/2009 and CRC Resolution 5050/2016 claim and PQR deadlines and the documents a claim needs
- [PasarEX Colombia — Nosotros](https://pasarex.com/co/nosotros/) – PASAR EXPRESS SAS overview
- [PasarEX Chile](https://pasarex.com/cl/) – founded in Colombia in 1993, Chile phone +56 2 2571 7500 and clgestionpe@pasar.net
- [PasarEX Panamá](https://pasarex.com/pa/) – Panama phone +507 836 0399, pagestionpe@pasar.net and pqr@pasar.net
- [PasarEX: Tracking portal](https://tracking.pasarex.com/) – PasarEX's public tracker
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `AMZPSR` + 9 digits recognised at once, tracking.pasarex.com link rule, reCAPTCHA check on each lookup, 60-minute refresh floor, what the tracker shows (no delivery date, weight or proof of delivery), Spanish and English scan map and local-clock city dating
:::
