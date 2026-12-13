---
title: Anjun Logistics tracking: China-to-Brazil statuses and SAC
description: Track an Anjun Logistics or Anjun Express parcel: AJ tracking numbers, China and Brazil status lines, Remessa Conforme customs clearance and SAC contacts.
slug: anjun-logistics-tracking
published: 2026-11-23
updated: 2026-12-13
---

Anjun Logistics (operating in Brazil as Anjun Express) is a cross-border and domestic e-commerce carrier founded in 2011 in China that entered Brazil in 2019 and expanded to nationwide Brazilian delivery in 2025. It handles first-mile collection in China, air export, customs clearance in Brazil and last-mile delivery across the country — either through its own delivery network and collection points or by handing parcels over to [Correios](carrier:correios-br) after import clearance. You can check international shipments on [Anjun's global tracker](https://anjuntrack.com/trajectory), check Brazilian domestic shipments on [Anjun Express Brazil](https://anjunexpress.com/trackPackage), or paste the tracking number into the box above.

## Anjun tracking number: format and where to find it

Your tracking number appears in the marketplace or online store's dispatch notification (including international orders from Chinese platforms shipping to Brazil). Anjun's own numbers have 17 characters: `AJ`, a valid 6-digit date (`YYMMDD`) and 9 digits. Peek also recognises 17-character `KW` + 13 digits + `BR` codes as a weak match for Anjun and checks them with Anjun automatically.

| Format (invented) | What it is |
| --- | --- |
| `AJ261015482917364` | Anjun Logistics / Anjun Express code: `AJ` + valid 6-digit date (`YYMMDD`) + 9 digits. Peek names Anjun straight away. |
| `KW4829105736491BR` | `KW` + 13 digits + `BR` (17 characters): weak match for Anjun. Peek checks it with Anjun automatically. |

Anjun runs two tracking portals: [anjuntrack.com](https://anjuntrack.com/trajectory) covers China-to-Brazil cross-border consignments, while [anjunexpress.com](https://anjunexpress.com/trackPackage) focuses on Brazilian last-mile and domestic parcels. If your order instead has a 15-character `BR` + 12 digits + digit/letter code (or `SPXLM` + 8 digits), check [SPX Express Brazil](carrier:spx-br); 15 digits starting with `8880`, `8881` or `99988` belong to [J&T Express Brazil](carrier:j-and-t-br); and two letters, nine digits (with a valid check digit) and `BR` belong to [Correios](carrier:correios-br). See [tracking number formats](guide:tracking-number-formats) to identify other prefixes.

## What Anjun Logistics tracking statuses mean

Cross-border Anjun parcels usually switch from English scan lines in China and Hong Kong to Portuguese lines once they reach Brazil.

| Anjun says | What it means for you | Peek shows |
| --- | --- | --- |
| `Objeto postado` | Electronic pre-advice or posting recorded before warehouse intake. | "Label created" |
| `The goods have arrived at Anjun`; `Objeto coletado` as the first scan of a parcel sent within Brazil | Anjun's warehouse in China has the parcel, or Anjun collected it from a sender in Brazil. | "Received by carrier" |
| `The goods have been issued`, `Departed Facility in SHENZHEN`, `Arrived at Sort Facility HONG KONG INTERNATIONAL AIRPORT`, `Departed Facility in HONG KONG INTERNATIONAL AIRPORT`, `Arrived at Sort Facility Destination Airport` | Export processing, flight departure from Shenzhen or Hong Kong and arrival at the Brazilian destination airport. | "In transit" |
| `Recebimento de cargas no armazém courier` | Received at the courier terminal in Brazil, before customs. | "In transit" |
| `Entrada no armazém alfândegado de TFK`, `Informações enviadas para análise da autoridade aduaneira/órgãos anuentes`, `Análise concluída - importação autorizada` | Bonded warehouse intake, the declaration sent to customs and the end of its review. | "At customs" |
| `Pacote Liberado Aguadando a Coleta de Last Mile`, `Saída do Centro Internacional`, `Coletado por Last Mile`, `Objeto coletado`, `Objeto recebido pelos Correios do Brasil` | Released from customs and handed to Anjun's last-mile network or to Correios for domestic delivery. | "In transit" |
| `O pacote chegou ao centro de trânsito`, `O pacote saiu do centro de trânsito`, `Objeto chegou ao ponto de entrega` | Moving through Brazilian transit hubs and reaching the local delivery station (not out for delivery yet). | "In transit" |
| `Objeto saiu para entrega ao destinatário` | A local courier is out delivering your parcel today. | "Out for delivery" |
| `A entrega falhou` (for example `Cliente ausente` or `Endereço fora da rota`) | Delivery could not be completed (recipient absent or address off route). | "Delivery attempted" |
| `A entrega falhou: Pacote não pertence à Base` | The parcel reached the wrong local base and is being rerouted rather than attempted at your door. | "In transit" |
| `O pacote está a caminho do centro de trânsito para devolução.` | Back to a transit centre after failed deliveries. It can still go out for delivery again. | "Needs attention" |
| `O pacote foi assinado`, `Objeto entregue ao destinatário` | Anjun recorded the parcel as signed for and delivered. | "Delivered" |

Note that `Objeto chegou ao ponto de entrega` means the parcel reached Anjun's local delivery depot — not a customer pickup counter — so wait for `Objeto saiu para entrega ao destinatário` before expecting the driver.

## Anjun Express Brazil network and delivery

On [Anjun Express's Brazilian website](https://anjunexpress.com/home), the company lists first-mile collection, [last-mile delivery](https://anjunexpress.com/lastMile), B2B logistics, warehousing, direct shipping and Super Express; its last-mile page adds a 25,000 m² bonded warehouse at São Paulo's GRU Airport. Its homepage cites more than 1,000 collection points, over 350 vehicles and over 2,000 staff (its [collection-point partner page](https://anjunexpress.com/collectionPoint) cites more than 500 points).

Anjun Express does not publish a fixed number of delivery attempts, guaranteed delivery timeframe or parcel-holding period on its public pages. For exact deadlines or delivery-attempt rules on an online purchase, check the order page in the store or marketplace where you bought the item.

## Customs clearance and Remessa Conforme in Brazil

Because most Anjun parcels arrive in Brazil from China, they clear Brazilian import customs under [Receita Federal's Programa Remessa Conforme (PRC)](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/programa-remessa-conforme-o-que-e-como-funciona):

- **Certified marketplace or store:** taxes are paid at checkout. Consignments to individuals up to US$50 (goods, freight and insurance) carry 0% federal Import Duty plus 17% to 20% state ICMS. Above US$50, Import Duty is 60% with a US$30 discount on the tax amount, plus 17% to 20% ICMS.
- **Non-certified store:** 60% federal Import Duty with no discount (even up to US$50) plus 17% to 20% ICMS, billed when the parcel enters Brazil before release.

While your parcel is at `Entrada no armazém alfândegado de TFK` or `Informações enviadas para análise da autoridade aduaneira/órgãos anuentes`, Receita Federal or partner regulatory agencies are inspecting the declaration. If customs requests documents or payment, check your marketplace order messages and Anjun's customs contact rather than paying through random links. See [parcels held at customs](guide:customs).

## Anjun parcel stuck, failed delivery or missing

For purchases from online marketplaces, the platform or seller is responsible for refunds, reshipments and customs disputes.

**No scan between China and Brazil.** Air export, airport queues and bonded warehouse intake commonly create gaps of several days between `Departed Facility in HONG KONG INTERNATIONAL AIRPORT` and `Recebimento de cargas no armazém courier`. See [why tracking stops updating](guide:tracking-not-updating).

**Misrouted to the wrong base.** `A entrega falhou: Pacote não pertence à Base` looks alarming, but it means the parcel was sorted to the wrong local depot and needs internal transfer before an actual delivery attempt at your address.

**Delivered but not received.** Check with relatives, neighbours and your building's reception (*portaria*) first, then report it to the marketplace and Anjun's SAC. See [delivered but not received](guide:delivered-not-received).

**Damaged, lost or returning.** Keep photos of damaged packaging and contact the seller promptly; see [damaged parcel](guide:damaged-parcel) and [lost parcel](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Anjun Express customer service and support

As read on 13 December 2026 on [anjunexpress.com/home](https://anjunexpress.com/home), Anjun Express lists these Brazilian support channels:

- **National customer service (SAC) phone:** (11) 5026-7008 (+55 11 5026-7008 from abroad), Monday to Friday from 08:00 to 17:30 (excluding holidays).
- **SAC email:** sac@anjun.com.br.
- **International express / customs enquiries:** atendimento.aduaneiro@anjun.com.br.
- **International customs ombudsman (*Ouvidoria*):** ouvidoria.aduaneira@anjun.com.br.
- **Consumer mediation:** if a dispute with a participating company stays unresolved, Brazilian consumers with a silver or gold gov.br account can use [Consumidor.gov.br](https://www.consumidor.gov.br/pages/conteudo/publico/1), where participating companies commit to reply within 10 days.

> Watch out for fake customs payment messages sent by SMS or WhatsApp claiming your Anjun parcel is blocked. Verify any customs notice inside the marketplace where you ordered or directly with atendimento.aduaneiro@anjun.com.br before paying. See [delivery scam texts](guide:delivery-scam-texts).

## Track an Anjun Logistics parcel with Peek

[Peek](/) identifies Anjun Logistics automatically from any 17-character `AJ` tracking number (with a valid `YYMMDD` date), checks 17-character `KW` + 13 digits + `BR` codes with Anjun automatically, and recognises pasted `anjuntrack.com` (`/trackQuery?t=` or `/trajectory?orderNum=`) or `anjunexpress.com/trackPackage?tracking=` links carrying either code. If you ever need to switch carriers manually, tap "Change" while adding or "Change carrier" on the parcel view and select Anjun Logistics.

Peek checks anjuntrack.com first for cross-border history and, if that portal has no scans yet, automatically checks anjunexpress.com as well so domestic Brazilian parcels appear without extra steps. Peek displays the stage ("Label created", "Received by carrier", "In transit", "At customs", "Out for delivery", "Delivery attempted", "Needs attention", "Delivered"), English and Portuguese scan lines, any failed-delivery reason (such as `Cliente ausente`), the town and state in Brazil (street addresses are stripped), the destination country and local wall-clock times (China time in China, Brazil time in Brazil, shown in your device's time zone). Peek drops the site's progress bar, recipient street address, GPS coordinates, driver name, support phone/email text inside scan notes, signatures and photos; estimated delivery dates, parcel weights and any downstream local handoff number are not provided by Anjun's tracker. "Open the Anjun Logistics website" opens your parcel on anjuntrack.com/trackQuery.

While you have the parcel open in Peek, or on its delivery day with notifications on, Peek checks up to every 10 minutes; on the day Anjun shows `Objeto saiu para entrega ao destinatário`, every 2 minutes from 6 a.m. Brasília time while Anjun's own tracking answers (every 5 minutes after a check that had to open a browser to get past Anjun Express's bot check); otherwise hourly. That 2-minute pace drops to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. After 12 hours with only "Label created" or "Received by carrier", or two days without news, it checks hourly even while the parcel is open, and every 6 hours after seven days at "Label created". When Anjun's tracking doesn't answer and Peek follows the parcel through tracking services alone, it checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the out-for-delivery day while you have it open or notifications are on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

If a parcel stays at "Label created" for 24 hours without a carrier scan, Peek shows "The sender hasn’t handed it to Anjun Logistics yet." After four days without a scan, it still flags "No tracking update since …", while the handover line takes the place of the quiet notes. On "Received by carrier" or "In transit" — never on "At customs" — four days without a scan flags that scan's day (such as "No tracking update since Mon 12 Oct") and shows "Parcels often go quiet on long flights, at customs or over a weekend." After three weeks with no new scan, it switches to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

You can choose alerts for "Every scan", "Important steps" or "Delivery only". Peek tracks updates only and cannot clear customs or contact Anjun Express for you.

## Questions about Anjun Logistics tracking

### Why is my Anjun parcel tracking showing both English and Portuguese?

Cross-border shipments start at Anjun's Chinese warehouses and Hong Kong export hubs, which log English scans, and switch to Portuguese once the consignment reaches Brazil for customs clearance and local delivery.

### What does `A entrega falhou: Pacote não pertence à Base` mean?

It means the parcel arrived at the wrong local Anjun delivery base by mistake, not that a driver missed you at home. Anjun reroutes it to the right base, so Peek keeps it in "In transit".

### How do I contact Anjun Express customer service?

Use sac@anjun.com.br, call (11) 5026-7008 (+55 11 5026-7008 from abroad, Mon–Fri 08:00–17:30 excluding holidays), or email atendimento.aduaneiro@anjun.com.br for customs issues (ouvidoria.aduaneira@anjun.com.br for the customs ombudsman).

### Can Anjun hand my parcel over to Correios?

Yes. Some cross-border parcels clear customs and show `Objeto recebido pelos Correios do Brasil`, meaning Correios handles final domestic delivery while Anjun's tracker still reports the handoff.

:::sources
- [Anjun Express: Home](https://anjunexpress.com/home) – Brazilian services, network counts, active SAC phone/email, customs and ombudsman emails (read 13 December 2026)
- [Anjun Express: About Us](https://anjunexpress.com/aboutUs) – founded 2011, entered Brazil 2019, national Brazil coverage 2025
- [Anjun Express: Track Package](https://anjunexpress.com/trackPackage) – Brazilian tracking portal
- [AnjunTrack: Trajectory](https://anjuntrack.com/trajectory) – China-to-Brazil cross-border tracking portal
- [Anjun Express: Last-Mile](https://anjunexpress.com/lastMile) – Brazilian last-mile delivery service
- [Anjun Express: Collection Points](https://anjunexpress.com/collectionPoint) – partner collection point network
- [Receita Federal: Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/programa-remessa-conforme-o-que-e-como-funciona) – Brazilian import duty and ICMS rules
- [Consumidor.gov.br](https://www.consumidor.gov.br/pages/conteudo/publico/1) – public consumer mediation platform (10-day response, silver/gold gov.br account)
- [Universal Parcel Scraper: anjun](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/anjun) – `AJ` and `KW…BR` format detection, dual-portal lookup, `anjuntrack.com/trackQuery` link, status mapping and stripped personal fields
:::
