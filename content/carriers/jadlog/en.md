---
title: Jadlog tracking: 14-digit codes, Pickup, Predict and status
description: Track a Jadlog parcel in Brazil: 14-digit tracking numbers, Portuguese and Geopost statuses, Jadlog Pickup points, Predict 1-hour SMS windows and support.
slug: jadlog-tracking
published: 2026-11-23
updated: 2026-12-26
---

Jadlog is one of Brazil's largest express parcel and e-commerce logistics operators and the Brazilian subsidiary of Europe's Geopost group (alongside DPD, Chronopost, SEUR, BRT and Speedy). Across Brazil it runs more than 500 franchises covering roughly 5,000 municipalities, over 7,000 vehicles and more than 4,000 Jadlog Pickup partner shops. You can track a shipment in the `RASTREIE SUA ENCOMENDA` box on [Jadlog's homepage](https://www.jadlog.com.br/jadlog/home), or paste the 14-digit code into the box above.

## Jadlog tracking number: 14-digit format and where to find it

Look for your shipment code (*código de rastreio* or *remessa*) in the online store's dispatch email, your marketplace order screen or the shipping label. Jadlog tracking numbers are 14 consecutive digits:

| Format (invented) | What it is |
| --- | --- |
| `48291736405821` | Jadlog 14-digit parcel number. Shares the 14-digit shape with Geopost/DPD carriers in Europe such as [DPD Germany](carrier:dpd-de), [Chronopost](carrier:chronopost), [SEUR](carrier:seur) and [BRT](carrier:brt). |

Peek tracks by the 14-digit parcel number alone and never asks for your CPF. If your code has 15 digits starting with `8880`, it belongs to [J&T Express Brazil](carrier:j-and-t-br); a 15-character `BR` code belongs to [SPX Express Brazil](carrier:spx-br); a 17-character `AJ` code belongs to [Anjun Logistics](carrier:anjun); and a 13-character code ending in `BR` belongs to [Correios](carrier:correios-br). See [tracking number formats](guide:tracking-number-formats) for other shapes.

## What Jadlog tracking statuses mean

Because Jadlog is part of Geopost, tracking lines appear in Portuguese on Jadlog's site or in English when read through Geopost's tracking API.

| Jadlog / Geopost says | What it means for you | Peek shows |
| --- | --- | --- |
| `Order created`, `COLETA SOLICITADA` | The seller created the shipment electronically and requested collection; Jadlog has not scanned the physical parcel yet. | "Label created" |
| `EMISSAO` | Jadlog issued the transport document and took the parcel into its network. | "Received by carrier" |
| `Em transferência` | The parcel is moving between Jadlog franchises, sorting hubs or linehaul units across Brazil. | "In transit" |
| `Em rota de entrega` | A local courier loaded the parcel and is out delivering it to your address. | "Out for delivery" |
| `ENTREGUE` | Jadlog recorded the parcel as delivered. | "Delivered" |

When a store prints shipping labels in batches before Jadlog's van picks them up, `Order created` or `COLETA SOLICITADA` can remain the only event for a couple of working days. Once `Em transferência` appears, long road distances between Brazilian states can also leave multi-day gaps before the destination franchise scans the parcel.

## Jadlog services: Predict, Pickup points and international export

Jadlog lists its core services on [jadlog.com.br/jadlog/servicos](https://www.jadlog.com.br/jadlog/servicos), [Quem Somos](https://www.jadlog.com.br/jadlog/quemsomos) and dedicated product pages:

- **Jadlog.com and Jadlog Package:** e-commerce delivery (Jadlog.com handles parcels up to 30 kg; Jadlog Package covers B2C and B2B road shipments).
- **Jadlog Rodo, RodoEconômico, Cargo and DOC:** heavier road freight up to 50 kg (Rodo), economy road service, B2B air cargo and document transport.
- **[Jadlog Predict](https://www.jadlog.com.br/jadlog/jadlogPredict):** available in metropolitan and high-volume areas, sending an automatic SMS alert with a 1-hour delivery window so you know when to expect the driver.
- **[Jadlog Pickup](https://www.jadlog.com.br/jadlog/pickup):** more than 4,000 partner shops across Brazil (reaching over 90% of the population) for parcel collection, drop-off and e-commerce reverse returns (*Reversa*), with SMS and email notices to follow the parcel.
- **[Jadlog Internacional](https://www.jadlog.com.br/jadlog/internacional):** export shipping from Brazil to 154 countries (300 destinations) using Geopost's international network.

**Delivery attempts and collection deadlines.** Jadlog's [help page](https://www.jadlog.com.br/jadlog/atendimento) says it makes three delivery attempts, on different days and at different times. After the third, the parcel goes back to the local unit and then to the sender, so contact the store before that. If you would rather collect it at the unit, ask the store whether that is possible. Jadlog's website gives no guaranteed delivery time and no fixed holding time at Pickup shops: check the SMS or email notice sent for your Pickup parcel, or your online store's order screen, for the collection deadline.

## Jadlog parcel stuck, delayed or not received

For online store purchases, the seller is Jadlog's contractual customer and handles refunds, address corrections and reshipments.

**Stuck at `Order created` or `COLETA SOLICITADA`.** The seller generated the shipment data, but Jadlog has not yet collected or billed the parcel into its network. Ask the store whether the package has left their warehouse.

**Quiet in transit (`Em transferência`).** Road transfers across Brazilian states, weekends and regional hub backlogs regularly pause tracking between franchise scans. See [why tracking stops updating](guide:tracking-not-updating).

**Marked `ENTREGUE` but missing.** Check with relatives, neighbours and your building's *portaria* (reception/doorman) first, and check whether you selected a Jadlog Pickup shop at checkout. If nobody received it, contact the store straight away so it can open an investigation with Jadlog. See [delivered but not received](guide:delivered-not-received).

**Damaged, lost or returned.** Keep the outer packaging and take clear photos of any damage and the shipping label before contacting the seller; see [damaged parcel](guide:damaged-parcel) and [lost parcel](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Contacting Jadlog and consumer options

Jadlog's [Atendimento page](https://www.jadlog.com.br/jadlog/atendimento) gives no phone number or email address for recipients, but it has a contact form, *Fale conosco*, which asks for your parcel number, CPF, email and phone number. Jadlog says to use it when tracking has not moved for more than five days. Your practical options are:

- **Contact the online store first:** stores hold the shipping contract (`CT-e` / invoice) needed to open delivery inquiries, change an address or authorise a refund.
- **Local franchise finder:** look up the serving branch on [Jadlog Unidades e Franquias](https://www.jadlog.com.br/jadlog/unidades) if you need information on a local depot.
- **Privacy and personal-data requests (LGPD):** Jadlog provides a dedicated data-subject portal on [jadlog.com.br/jadlog/lgpd](https://www.jadlog.com.br/jadlog/lgpd).
- **Consumer mediation:** if a dispute with a participating store or carrier cannot be settled directly, Brazilian consumers with a silver or gold gov.br account can register a free complaint on [Consumidor.gov.br](https://www.consumidor.gov.br/pages/conteudo/publico/1), where participating companies commit to reply within 10 days.

> Be wary of SMS, WhatsApp or email links asking you to pay a small "release fee" or "redelivery tax" for a domestic Jadlog parcel. Confirm any unexpected charge with the store where you placed your order first. See [delivery scam texts](guide:delivery-scam-texts).

## Track a Jadlog parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick Jadlog.

:::sources
- [Jadlog: Home](https://www.jadlog.com.br/jadlog/home) – `RASTREIE SUA ENCOMENDA` tracker and Brazilian network overview
- [Jadlog: Quem Somos](https://www.jadlog.com.br/jadlog/quemsomos) – Geopost group membership, 500+ franchises, 4,000+ Pickup partners, 7,000+ vehicles, 7,000 direct and indirect staff, 154 countries
- [Jadlog: Produtos e Serviços](https://www.jadlog.com.br/jadlog/servicos) – Jadlog.com (up to 30 kg), Package, Rodo (up to 50 kg), RodoEconômico, Cargo, DOC
- [Jadlog: Pickup](https://www.jadlog.com.br/jadlog/pickup) – 4,000+ partner shops, >90% population reach, SMS/email notifications and Reversa returns
- [Jadlog: Predict](https://www.jadlog.com.br/jadlog/jadlogPredict) – automatic SMS alerts with 1-hour delivery window
- [Jadlog: Internacional](https://www.jadlog.com.br/jadlog/internacional) – export to 154 countries / 300 destinations via Geopost
- [Jadlog: Unidades e Franquias](https://www.jadlog.com.br/jadlog/unidades) – Brazilian franchise and unit finder
- [Jadlog: Atendimento](https://www.jadlog.com.br/jadlog/atendimento) – contact form (*Fale conosco*), three delivery attempts, answers for recipients
- [Jadlog: LGPD](https://www.jadlog.com.br/jadlog/lgpd) – data-subject privacy portal
- [Consumidor.gov.br](https://www.consumidor.gov.br/pages/conteudo/publico/1) – public consumer mediation platform (10-day response, silver/gold gov.br account)
- [Universal Parcel Scraper: jadlog](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/jadlog) – 14-digit detection and Brazil priority (`DPD Brazil` alias), `captcha?cte=` link rule, Geopost guest API, status mapping and refresh cadence
:::
