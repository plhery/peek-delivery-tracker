---
title: Mandaê tracking (Rastreaê): codes, statuses and help
description: Track a Mandaê (Nuvem Envio / Rastreaê) parcel in Brazil: tracking codes, Portuguese status meanings, partner carrier handoff and how to get order help.
slug: mandae-tracking
published: 2026-11-28
updated: 2026-11-28
---

Track a Mandaê (Nuvem Envio / Rastreaê) parcel across Brazil by pasting your tracking code or `rastreae.com.br` link into the box above. Founded in 2014 and part of the **Nuvemshop** group since 2021, Mandaê Serviços de Consultoria em Logística LTDA collects e-commerce orders through cross-docking hubs in São Paulo and Minas Gerais (collecting in more than 1,000 cities) and delivers to over 5,500 Brazilian cities by algorithmically selecting partner carriers — including [Correios](carrier:correios-br) and [Jadlog](carrier:jadlog) under Nuvem Envio. You can check a shipment on Mandaê's **Rastreaê** tracker at [rastreae.com.br/busca](https://rastreae.com.br/busca) or follow it in Peek with automatic updates.

## Mandaê tracking code: what it looks like

Mandaê's Rastreaê tracker accepts alphanumeric codes between 6 and 40 characters — either Mandaê's own shipment code (typically store letters followed by digits, or a numeric ID) or the tracking code assigned by the partner carrier delivering the parcel. With invented examples:

| Input | What it is |
| --- | --- |
| `MND48291736` | Mandaê alphanumeric tracking code (6–40 letters and digits). Because Mandaê codes vary by merchant and partner carrier, Peek does not assign bare codes to Mandaê automatically — tap "Change" and pick Mandaê, or paste the full Rastreaê link. |
| `https://rastreae.com.br/resultado/MND48291736` | Full Rastreaê tracking link (old `app.mandae.com.br/rastreamento/…` links also work): Peek selects Mandaê straight away and extracts the code automatically. |

Spaces, dashes and lower case don't matter when you paste the code into Peek.

**Where to find it.** The Brazilian online store (often a Nuvemshop merchant using Nuvem Envio) sends your Rastreaê link or tracking code by email or order page once the parcel is registered. If you paste the partner carrier's code under Mandaê, Mandaê returns its own canonical code for the order. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Mandaê / Rastreaê tracking statuses explained

Rastreaê publishes short scan titles in Portuguese (`descricao`) together with an overall order state (`situacaoEncomenda`). Peek keeps Mandaê's original Portuguese wording and maps each scan or state to a standard stage:

| Mandaê / Rastreaê shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Nova` / `Aguardando postagem` | Order registered in Mandaê; awaiting collection or drop-off from the store. | "Label created" |
| `Recebida na Mandaê` / `Coletada` | Collected from the store or checked in at Mandaê's cross-docking hub. | "Received by carrier" |
| `Encomenda encaminhada` / `Enviada` | Handed over to the chosen partner carrier (Rastreaê's detail line names the partner carrier and its code). | "In transit" |
| `Encomenda processada` | Processed at a partner carrier's unit. | "In transit" |
| `Recebida na unidade da transportadora` / `Encomenda recebida na unidade da transportadora` | Arrived at a partner carrier's distribution centre or hub. | "In transit" |
| `Encomenda em rota` | In transfer between distribution hubs on its way to your region. | "In transit" |
| `Encomenda em rota final` | Out on the final delivery route to your address today. | "Out for delivery" |
| `Aguardando retirada` | Waiting for the recipient to collect the parcel. | "Ready for pickup" |
| `Entrega realizada` / `Entregue` | Delivered to your address. | "Delivered" |
| `Devolvida` / `Devolvida para remetente` | Returned back to the sender. | "Returned to sender" |
| `Em devolução` / `Não coletada` / `Extraviada` / `Cancelada` / `Bloqueada` | Exception state — returning in progress, not collected, lost, cancelled or blocked. Contact the online store. | "Needs attention" |

Finished, pickup and exception order states (`Entregue`, `Aguardando retirada`, `Devolvida`, `Devolvida para remetente`, `Em devolução`, `Não coletada`, `Extraviada`, `Cancelada`, `Bloqueada`) take precedence even when no scan carries that stage; early states (`Nova`, `Aguardando postagem`, `Coletada`, `Enviada`) apply only when no scan maps to a stage, and generic states (`Pendente`, `Em Processamento`, `Expirada`) leave the stage to the scans.

**Times.** Mandaê's Rastreaê API provides timestamps with explicit UTC offsets (Brazil time), which Peek converts cleanly to your device's clock.

## How Mandaê and Nuvem Envio work in Brazil

According to Mandaê's [homepage](https://www.mandae.com.br/), [A Mandaê](https://www.mandae.com.br/a-mandae/) and [Serviços](https://www.mandae.com.br/servicos/) pages:

- **Multi-carrier e-commerce hub:** Founded in 2014 and acquired by Nuvemshop in 2021, Mandaê processes over **7 million deliveries a year** (12,000+ parcels per hour) across more than **5,500 Brazilian cities** from cross-docking centres in **São Paulo and Minas Gerais**, using routing algorithms to pick the partner carrier with the best delivery SLA and cost for each route.
- **Nuvem Envio options:** For Nuvemshop stores, Mandaê powers **Nuvem Envio Correios** (post-office drop-off via [Correios](carrier:correios-br)), **Nuvem Envio Com Coleta** (pickup in São Paulo and Minas Gerais routed across partner carriers) and **Nuvem Envio Jadlog** (express or economy delivery via [Jadlog](carrier:jadlog)).
- **Rastreaê AI tracking:** Mandaê tracks all shipments on [rastreae.com.br](https://rastreae.com.br/), which uses AI to estimate arrival dates and notify about possible delays.

## Mandaê parcel delayed, stuck or missing

- **Order listed with no scans yet.** If Mandaê knows the order (`Nova` / `Aguardando postagem`) without scans yet, Mandaê has not recorded a collection or drop-off scan from the store yet. Check again later or confirm dispatch with the store.
- **No updates after `Encomenda encaminhada` or `Encomenda em rota`.** See [why tracking stops updating](guide:tracking-not-updating).
- **Marked `Entrega realizada`, lost (`Extraviada`), returned (`Devolvida para remetente`) or blocked.** Check with neighbours, building concierge (*portaria*) or relatives first, then contact the **online store** you purchased from — Mandaê's logistics contract and customer support portal are exclusively for merchant accounts. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Mandaê customer service and contact

As read on 28 November 2026, Mandaê's [website](https://www.mandae.com.br/) (`Mandaê Serviços de Consultoria em Logística LTDA`, CNPJ `19.782.476/0001-50`) handles support through ticket and chat channels for registered merchant accounts (`app.mandae.com.br/login`) and does not publish a direct consumer telephone hotline:

- **Recipient tracking:** [rastreae.com.br/busca](https://rastreae.com.br/busca) — enter your Mandaê code or partner carrier code to see live status and partner details.
- **Order problems (delays, wrong address, returns, refunds):** Contact the **online store** where you placed your order; the merchant opens support tickets directly with Mandaê.

## Track a Mandaê parcel with Peek

- **A Rastreaê or Mandaê tracking link:** Paste a `rastreae.com.br/resultado/…` or `app.mandae.com.br/rastreamento/…` link into [Peek](/). Peek selects Mandaê straight away and extracts the tracking code automatically.
- **A bare tracking code:** Paste your code (for example `MND48291736`, invented). Because Mandaê codes have no single fixed prefix, Peek asks no carrier about the code and does not assign Mandaê automatically ("Peek will look it up after you add it.") — tap "Change" (or "Change carrier" on the parcel screen) and select Mandaê.

Peek queries Rastreaê directly in a browser session and displays the stage ("Label created", "Received by carrier", "In transit", "Out for delivery", "Ready for pickup", "Delivered", "Needs attention", "Returned to sender"), the original Portuguese scan titles with exact timestamps, the promised arrival date (`dataChegadaVendida`) while the parcel is still open, and Mandaê's canonical tracking code if you looked up the parcel using a partner carrier's code. Peek does not display the descriptive sub-sentences beside each scan title, the visual milestone bar or the partner carrier's name — tap "Open the Mandaê website" to open your parcel directly on `rastreae.com.br` if you need to see which partner carrier received it.

While Mandaê has no scans for your code yet, Peek shows "Waiting for Mandaê" and keeps checking; after two days not found, Peek shows "Check the tracking number". Because Mandaê lookups run through a browser session, Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 5 minutes when out for delivery today from 06:00 on the carrier's clock, while Mandaê's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Mandaê yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek tracks status only and cannot change delivery addresses or open tickets with Mandaê.

## Questions about Mandaê tracking

### What is Mandaê (and what is Rastreaê)?

Mandaê is a Brazilian e-commerce logistics platform (part of the Nuvemshop group since 2021) that collects orders from online stores and routes them across partner carriers to over 5,500 cities in Brazil. **Rastreaê** (`rastreae.com.br`) is Mandaê's official shipment tracking portal.

### Who actually delivers a Mandaê parcel?

Mandaê operates cross-docking centres in São Paulo and Minas Gerais and selects a partner carrier for final delivery — including Correios, Jadlog and regional carriers — based on cost and delivery speed. When `Encomenda encaminhada` appears on `rastreae.com.br`, the detail line names the partner carrier and its tracking code.

### What does `Encomenda em rota final` mean?

`Encomenda em rota final` means your parcel is on its final delivery route to your address today (Peek shows "Out for delivery"). By contrast, `Encomenda em rota` means it is still travelling between distribution hubs ("In transit").

### Can I track a Mandaê parcel using the partner carrier's code?

Yes — both Rastreaê and Peek's Mandaê tracker accept either Mandaê's own tracking code or the partner carrier's code, returning Mandaê's full order history and canonical code.

### How do I contact Mandaê if my parcel is delayed or lost?

Mandaê provides customer service directly to its merchant clients via tickets and chat rather than a public consumer hotline. Contact the **online store** where you ordered so the seller can open a support ticket with Mandaê.

:::sources
- [Mandaê: Home](https://www.mandae.com.br/) – multi-carrier algorithmic routing, 7M+ annual deliveries, 5,500+ Brazilian cities, 1,000+ collection cities, São Paulo & Minas Gerais cross-docking hubs, Rastreaê tracking, merchant ticket/chat support, CNPJ `19.782.476/0001-50`
- [Mandaê: A Mandaê](https://www.mandae.com.br/a-mandae/) – founded in 2014, part of Nuvemshop group (2021), Nuvem Envio launched (2022), cross-docking expansion in SP & MG
- [Mandaê: Serviços](https://www.mandae.com.br/servicos/) – Mandaê, Nuvem Envio Correios, Nuvem Envio Com Coleta and Nuvem Envio Jadlog
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – browser adapter (`browser: true`), empty `detectionRules`, 6–40 alphanumeric code support (own or partner code), `rastreae.com.br/resultado/` and `app.mandae.com.br/rastreamento/` link rules, Portuguese scan titles (`descricao`), order states (`situacaoEncomenda`), promised arrival date (`dataChegadaVendida`) and explicit UTC offsets
:::
