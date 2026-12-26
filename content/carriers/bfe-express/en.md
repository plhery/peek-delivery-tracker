---
title: BFE Express tracking — numbers, statuses, and delivery
description: Track BFE Express parcels to Argentina, Peru, Uruguay, and the US. Check CK and WYB tracking numbers, customs handoffs, statuses, and regional support emails.
slug: bfe-express-tracking
published: 2026-11-23
updated: 2026-12-26
---

BFE Express (*BFEexpress*, operated by Hongkong Bfe Info Tech Co Limited and established in 2005) is a cross-border e-commerce logistics and final-mile delivery network connecting international sellers — including Temu Argentina merchants — with recipients in Argentina, Peru, Uruguay, and the United States. The company provides international freight, customs clearance, local warehousing, and hyper-local last-mile delivery tracked through [bfeexpress.com/tracking](https://www.bfeexpress.com/tracking).

Because BFE Express manages the international arrival and customs clearance leg before handing parcels over to regional last-mile depots, a single tracking timeline typically combines English airport/customs scans with Spanish local delivery scans.

## BFE Express tracking number formats

Peek takes BFE Express numbers of 6 to 50 letters and digits. BFE Express's contact form takes these layouts, by destination:

| Format (invented) | Destination & details |
| --- | --- |
| `CK54829173604518` | `CK54` + 12 digits (16 characters) — Argentina; Peek names BFE Express straight away. |
| `CK548291736045182` | `CK54` + 13 digits (17 characters) — alternate Argentina format; Peek names BFE Express straight away. |
| `CK512829173604518` | `CK512` + 12 digits (17 characters) — Peru format; Peek names BFE Express straight away. |
| `CK598829173604518` | `CK598` + 12 digits (17 characters) — Uruguay format; Peek names BFE Express straight away. |
| `WYB482917360` | `WYB` + 9 digits (12 characters) — Peru waybill format (overlaps with [Purolator](carrier:purolator) and [TNT Australia](carrier:tnt-au)). |

The digits after `CK` follow the destination: `54` for Argentina, `512` for Peru and `598` for Uruguay. If you paste a bfeexpress.com/track link with the number itself in its address, Peek reads the number and selects BFE Express immediately. The address BFE Express's tracking page opens after a search hides the number, so paste the number itself instead. For other cross-border number patterns, see the [tracking number formats guide](guide:tracking-number-formats).

## What BFE Express tracking statuses mean

BFE Express's tracker lists two groups of rows, the international first leg and the last mile, and Peek reads both.

| BFE Express scan wording | What it means |
| --- | --- |
| `Arrived at Airport of destination` | The flight carrying your parcel landed in the destination country. |
| `Transport to next facility` | Moving between the airport terminal and the local clearance or sorting depot. |
| `Customs declaration completed` | Destination customs clearance finished, before the hand-over to the last mile. |
| `Turned over to last mile facility` | Handed over from BFE's clearance leg to the local delivering depot. |
| `Se ha recibido el paquete.` / `El paquete ha sido recibido.` / `Tu paquete fue recibido por en: ...` | Received at the local Argentina or Uruguay last-mile depot. |
| `En embarque` / `En transporte` / `En tránsito` / `En camino` / `Tu paquete está en viaje a ...` | Loaded and travelling between local domestic depots toward your city. |
| `Tu paquete se encuentra en ...` / `En espera para salir a reparto en ...` | Sitting at the local delivering office awaiting dispatch onto a courier route. |
| `Reparto en curso` / `En reparto` | Out with the local delivery driver today. |
| `NO ENTREGADO` / `Local comercial cerrado` / `Fallo en la entrega` / `Fallo en la entrega: Destinatario no disponible` | The round couldn't deliver, for instance because the business was closed or the recipient wasn't available. The parcel then goes on in transit. |
| `Entregado` | Delivered to the recipient. BFE's own status for the parcel says `Delivered` beside it. |

BFE Express's English rows put the place first, before a comma (such as `<City>, Customs declaration completed`); its Spanish rows in Argentina put the country first, and the Uruguayan last mile names the place after `en` or `a`. When BFE's own status for the parcel says `Delivered`, Peek marks it delivered even if the newest row says otherwise.

## Customs clearance, last-mile handoffs, and delays

BFE Express's site offers parcel shipping, international freight, customs clearance, local warehousing and last-mile delivery, and courts Temu Argentina sellers. A few points help explain how timelines behave:

- **Before the destination airport:** if BFE Express's tracker shows nothing yet, check the seller's order page, and read [when tracking stops updating](guide:tracking-not-updating).
- **Customs and the last mile:** `Customs declaration completed` and `Turned over to last mile facility` can post an hour apart at the same place, with the local depot's receipt (`Se ha recibido el paquete.` or `Tu paquete fue recibido por en: ...`) a day later. If a parcel pauses at destination customs, check the [customs guide](guide:customs).
- **Planned delivery day:** BFE Express can give a planned delivery day while the parcel is on its way, and Peek shows it. Peek drops it once the parcel is out for delivery, delivered, returned or ready for pickup, after a delivery attempt or a reported problem, once a scan is later than that day, or once that day has passed.
- **Marked delivered or damaged:** BFE Express's [Customer Support page](https://www.bfeexpress.com/contactUS) lists both among its FAQ and says to have your tracking number ready when contacting your local team. See also the [delivered not received guide](guide:delivered-not-received).

For domestic parcels in Argentina handled directly by local carriers, compare with [OCA](carrier:oca) and [Andreani](carrier:andreani).

## Tracking BFE Express with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick BFE Express.

## Contacting BFE Express

As read on bfeexpress.com on 17 December 2026, BFE Express lists regional customer support emails on its [Contact Us page](https://www.bfeexpress.com/contactUS), with working hours **Monday to Friday, 9:00 AM – 6:00 PM** (excluding public holidays; no time zone stated):

- **Argentina:** `info@ar.bfeexpress.com`
- **Peru:** `info@pe.bfeexpress.com`
- **Uruguay:** `info@uy.bfeexpress.com`
- **United States:** `info@us.bfeexpress.com`
- **Paraguay:** `info_py@bfeexpress.com`
- **Costa Rica:** `info@cr.bfeexpress.com`
- **Other supported regions (Colombia, Ecuador, Serbia, Dominica):** `info@other.bfeexpress.com`
- **Official website & tracking:** [bfeexpress.com](https://www.bfeexpress.com/) and [bfeexpress.com/tracking](https://www.bfeexpress.com/tracking)

Keep your full `CK...` or `WYB...` tracking number ready when emailing your country desk.

:::sources
- [BFE Express](https://www.bfeexpress.com/)
- [BFE Express Tracking](https://www.bfeexpress.com/tracking)
- [BFE Express Customer Support](https://www.bfeexpress.com/contactUS)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/bfe-express) – number detection, status mapping, clock handling and what Peek shows
:::
