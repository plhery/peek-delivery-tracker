---
title: TIPSA tracking: numbers, statuses and missed deliveries
description: Track a TIPSA parcel in Spain or Portugal: 22-digit number vs 10-digit waybill, Spanish statuses like Ausente, 15-day agency hold, SEUR Pickup and phone 900.
slug: tipsa-tracking
published: 2026-10-11
updated: 2026-12-18
---

TIPSA is a Spanish express parcel carrier in the Geopost group, with over 300 agencies across Spain, Portugal and Andorra. Track a parcel using its full 22-digit shipment number on TIPSA's [Delivery locator](https://www.tip-sa.com/en/delivery-locator) (with your destination postcode) or paste it in the box above. If you lack the number or need to rearrange delivery after an `Ausente`, contact the shop or your local TIPSA agency through TIPSA's [agency finder](https://www.tip-sa.com/es/agencias-de-transporte).

## TIPSA tracking number: what it looks like

TIPSA's locator asks for the 22-digit shipment number and marks the destination postcode as required too. The number is made of two agency codes followed by the waybill (albarán):

:::anatomy 028145 028145 4829105736
- 028145 | First agency code: a TIPSA agency handling the shipment
- 028145 | Second agency code: another agency on the shipment
- 4829105736 | Waybill (albarán): the shipment's own number
:::

| Shape (invented) | What it is |
| --- | --- |
| `0281450281454829105736` | The full 22-digit TIPSA number. Use this one. |
| `028145 028145 4829105736` | The same number with spaces. Peek reads it; TIPSA's locator field holds only 22 characters, so type it there without spaces. |
| `4829105736` | The 10-digit waybill alone. TIPSA's locator doesn't take it, and Peek doesn't take it as a TIPSA number. |

Shops can have TIPSA send emails and SMS when the parcel sets off, when it reaches the agency, after an incident and after delivery, and their tracking links lead to TIPSA's shipment page. Without the number, TIPSA's locator also searches by the shipment's reference, but then asks for an identifier (agency plus client) that you'd have to get from the sender. More places to look are in [how to find your tracking number](guide:find-tracking-number).

Twenty-two digits also fit [Austrian Post](carrier:austrian-post), [USPS](carrier:usps) and [Estafeta](carrier:estafeta). A number whose two agency codes both start with `00` has the shape of a [CTT Express](carrier:ctt-express) number, another Spanish carrier, so check which carrier the shop's email names. People often search for "TIPSA 10 digits": only the full 22-digit form works, so find it in the email or ask the sender.

## What TIPSA's tracking statuses mean

TIPSA's shipment page is in Spanish only, even when you open the locator from the English site. Its top part shows a short timeline with labels such as `Documentado`, `En camino`, `En reparto` and `Entregado`; below, a table lists each scan with date, time and town. These are the scan wordings:

| TIPSA's status | What it means for you |
| --- | --- |
| `PENDIENTE DE ENTREGAR A TIPSA` | The shop has registered the shipment, but TIPSA doesn't have the parcel yet: a ["label created" status](guide:tracking-statuses). |
| `TRANSITO` | On its way between TIPSA agencies and hubs. |
| `LECTURA EN HUB MADRID` | Scanned at one of TIPSA's hubs; the hub's name varies (`LECTURA EN HUB BARCELONA`, `LECTURA EN HUB BARBERA`). |
| `Pendiente de llegada` | Not yet at the agency that will deliver it. |
| `LEIDO EN DESTINO` | Scanned at the destination. |
| `LECTURA EN AGENCIA DESTINO` | Scanned at the agency that delivers, followed by its name. |
| `REPARTO` | Out for delivery. |
| `Ausente` | The courier couldn't deliver because nobody could be reached. |
| `Faltan Datos / Datos incorrectos` | Address details are missing or wrong. Noted on the delivery round, before another attempt. |
| `Cerrado` | The courier found the address closed. Noted on the delivery round, after `REPARTO`. |
| `Solicitada en otra dirección` | Delivery was asked for at another address, and the parcel is rerouted. |
| `DISPONIBLE` or `Pendiente de recoger en Tipsa` | After a missed delivery, it's held at the agency for you. |
| `Devolver a Origen` | Going back to the sender. |
| `ENTREGADO` | Delivered. |

`Ausente` comes with TIPSA's own note: it couldn't contact you, will try again the next working day, and you can call the destination agency to arrange delivery. The page names that agency, with its address, under "AGENCIA DESTINO".

## TIPSA missed delivery, agencies and pickup points

TIPSA delivers through its own network across mainland Spain and Portugal, the Balearic and Canary Islands, Ceuta and Melilla, and abroad through DPDgroup. After an `Ausente`, a second attempt follows the next working day; the price shops pay includes two attempts, or three with its Premium service for online shops.

**Collecting at the agency.** If you'll be away or would rather collect it, TIPSA's FAQ says the parcel stays at the agency nearest your postcode for 15 days from dispatch, not from its arrival. After that it goes back to the sender. Bring your DNI or passport; someone collecting for you needs a photocopy of yours. TIPSA's [agency finder](https://www.tip-sa.com/es/agencias-de-transporte) searches by province or postcode.

**Changing the address.** Only the sender can change the delivery address or details, TIPSA says, so ask the shop.

**Pickup points and lockers.** TIPSA shares a network of Pickup points with [SEUR](carrier:seur), in shops and in lockers open 24/7. Most points open at least six days a week, and you have 7 days to collect the parcel. Delivery to a point is an option the shop offers. Find one with TIPSA's [Pickup point finder](https://aplicaciones.tip-sa.com/puntospickup/).

Some shops also book Saturday delivery or a pre-alert, an SMS and email telling you the day the parcel reaches its destination. With the Premium service you can also pick a delivery time slot, give or take an hour; TIPSA doesn't say where you pick it, so ask the destination agency.

**Paying on delivery.** With cash on delivery (contrarreembolso), TIPSA collects the amount the shop set when it delivers the parcel, up to €1,000 per shipment; with carriage forward (portes debidos), it collects the shipping cost at the destination. TIPSA doesn't say whether you pay in cash or by card: ask the shop or the destination agency. Both are paid when the parcel reaches you, so a text or email "from TIPSA" asking you to pay through a link fits neither: don't pay, and look the number up on tip-sa.com's locator. More in [delivery scam texts](guide:delivery-scam-texts).

## TIPSA parcel late, lost or returned

TIPSA's pages don't cover a parcel whose tracking stops moving. Call the destination agency named on the shipment page, or ask the shop; [tracking that isn't updating](guide:tracking-not-updating) explains when to worry.

For loss or damage, TIPSA's FAQ is short: contact the sender and tell them. The shop holds the contract with TIPSA and makes the claim; TIPSA publishes no claims procedure or deadline for recipients. TIPSA has no page on a parcel marked `ENTREGADO` that never arrived: tell the sender in that case too.

A parcel not collected within 15 days of dispatch is returned to the sender, so ask the shop about a refund or a new shipment.

## TIPSA contact number and customer service

As read on TIPSA's contact pages and FAQs on 18 December 2026:

- **Phone:** 902 10 10 47 or 900 10 10 47. The Spanish FAQ gives only 900 10 10 47. TIPSA states no opening hours or call costs.
- **Contact form:** on [tip-sa.com/en/contact](https://www.tip-sa.com/en/contact), with the reason "I have a problem with my shipment" and your shipment number.
- **Email:** info@tip-sa.com, which the FAQ gives for a missing shipment number.

To arrange a delivery, call the destination agency named on the shipment page. Portugal has no separate line: TIPSA's Portuguese contact page gives the same two numbers. TIPSA's app pages are still online, but its store listings no longer load.

## Tracking TIPSA parcels with Peek

[Peek](/) takes the 22-digit number with or without spaces. Other carriers share that shape, so Peek asks TIPSA together with [Austrian Post](carrier:austrian-post) (and [CTT Express](carrier:ctt-express) too when both 6-digit agency codes start `00` and the second isn't on CTT Express's listed agency list; numbers with a listed CTT Express agency code go straight to CTT Express). If TIPSA and another asked carrier both know the number, TIPSA wins automatically, and you see "TIPSA has this parcel." when TIPSA knows it.

Because Peek takes its 22-digit shape for TIPSA's (two 6-digit agency codes starting `0` plus a 10-digit waybill), if none of the asked carriers knows it yet, Peek shows "Probably TIPSA" and "Waiting for TIPSA’s first scan", keeps its regular pace for 30 days on a parcel in a Peek account, and after a week without a scan the parcel's page says "TIPSA still doesn’t list it after a week. Check the number with the sender, or choose another carrier." No postcode is needed.

A 10-digit waybill can't be tracked through TIPSA, even after "Change" or from a link. Peek doesn't suggest TIPSA for ten digits or ask it about them. Peek can track only a full 22-digit number at TIPSA; for any other number it says "TIPSA doesn’t issue numbers like this one". Look for the full 22-digit number, or the tracking link, in the shop's shipping email or SMS, or ask the shop. Tracking links from a shop's TIPSA email on `tip-sa.com` that carry the 22-digit number work too; links to TIPSA's locator or its shipment pages on `tipsa-dinapaq.com` are not read. While TIPSA's own tracker answers, "Open the TIPSA website" opens the shipment on `tip-sa.com`.

Filed under TIPSA, a parcel not yet listed shows "Waiting for TIPSA" while Peek keeps checking; if TIPSA still doesn't know the number two days later, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link.

After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to TIPSA yet." When a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags that date ("No tracking update since Mon 12 Oct"), and past "Label created" it also shows "Parcels often go quiet on long flights, at customs or over a weekend." with a "Get help from TIPSA" link, changing after three weeks without news to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

Peek shows the status, the history with each scan's town on a map, the sender's name unless TIPSA masks it, and the weight. Statuses stay in TIPSA's Spanish, as written, and Peek also sums each one up in its own words: `PENDIENTE DE ENTREGAR A TIPSA` shows as "Label created"; `REPARTO` as "Out for delivery"; `Ausente`, `Cerrado` and `Faltan Datos / Datos incorrectos` as "Delivery attempted"; `DISPONIBLE` and `Pendiente de recoger en Tipsa` as "Ready for pickup"; `Devolver a Origen` as "Needs attention"; `ENTREGADO` as "Delivered"; and the other scans as "In transit".

Peek reads every scan time as Madrid time, Portuguese agencies included, and shows it in your device's time zone; the history ends with "Times are in your time zone:" and its name. Peek shows no expected delivery date, recipient, address, postcodes, reference, parcel count, volume or proof of delivery, and doesn't follow the parcel to another carrier.

While TIPSA's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open or on its delivery day with notifications on, and hourly otherwise. On the day TIPSA scans the parcel out for delivery, from 6 a.m. Madrid time, those 10-minute checks speed up to every 2 minutes, slowing to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Through tracking services alone, it checks hourly, every 3 hours once the newest scan is a day old, and up to every 15 minutes on the day the parcel is out for delivery while you have it open or its notifications on.

After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. You can choose alerts for "Every scan", "Important steps" or "Delivery only".

## Questions about TIPSA tracking

### What is TIPSA in Spain and Portugal?

TIPSA (*Transporte Integral de Paquetería*) is an express parcel company in the Geopost group, with more than 330 agencies listed on its Spanish about page (over 300 on its Portuguese home page), 13 hubs including Madrid, Barcelona and Valencia, and international delivery through DPDgroup.

### Can I track a TIPSA parcel with a 10-digit number?

No. Both TIPSA's Delivery locator and Peek require the full 22-digit shipment number (two 6-digit agency codes plus the 10-digit waybill/*albarán*). If you only have the 10-digit waybill, ask the sender for the complete 22-digit code or tracking link.

### What does "Ausente" mean on TIPSA tracking, and how long is a parcel held?

`Ausente` means nobody could be reached on delivery. TIPSA tries again the next working day (two attempts standard, three on Premium) and lets you call the destination agency to arrange redelivery or collection. Parcels stay at the agency for 15 days from dispatch (bring DNI or passport), or 7 days at Pickup points shared with SEUR.

### How long does TIPSA take to deliver?

It depends on the service the shop bought: TIPSA offers 24-hour (next working day) or 48-hour delivery in Spain, and 24 hours to main towns (24 to 48 hours elsewhere) in Portugal.

### What is the TIPSA customer service phone number and email?

TIPSA lists 900 10 10 47 and 902 10 10 47 (Spanish FAQ gives only 900 10 10 47; Portugal uses the same numbers), email info@tip-sa.com for missing shipment numbers, and the form at [tip-sa.com/en/contact](https://www.tip-sa.com/en/contact). For scheduling delivery, contact the destination agency named on your tracking page.

:::sources
- [TIPSA: Delivery locator](https://www.tip-sa.com/en/delivery-locator) – 22-digit number, form, search by reference with an identifier (agency + client)
- [TIPSA: Frequently Asked Questions](https://www.tip-sa.com/en/recursos/faqs) – missing number, 15-day hold, ID, address change, lost or damaged, phones, email
- [TIPSA: Contact](https://www.tip-sa.com/en/contact) – phones (900 10 10 47, 902 10 10 47), form reasons
- [TIPSA: Collection points](https://www.tip-sa.com/en/services/collection-points) – Pickup network
- [TIPSA: Pre-alert](https://www.tip-sa.com/en/services/pre-alert) – SMS and email notice, Portugal delivery times
- [TIPSA: TIPSA APP](https://www.tip-sa.com/en/recursos/app) – app page
- [TIPSA: Consulta de Envíos](https://dinapaqweb.tipsa-dinapaq.com/dinapaqweb/detalle_envio.php) – Spanish-only shipment page, status wordings and explanations, destination agency
- [TIPSA: Localizar mi envío](https://www.tip-sa.com/es/localizacion-envios) – Spanish locator, phone in footer
- [TIPSA: Preguntas frecuentes](https://www.tip-sa.com/es/recursos/faqs) – coverage, 900 number
- [TIPSA: Empresa de transporte urgente](https://www.tip-sa.com/es/tipsa) – Geopost, 330 agencies, hubs, lockers
- [TIPSA: Página inicial (Portugal)](https://www.tip-sa.com/pt) – more than 300 agencies
- [TIPSA: FAQs eTIPSA](https://www.tip-sa.com/es/faqs-etipsa) – two attempts, 24 and 48 hours, time slot with eTIPSA Premium, Saturday, shop notifications
- [TIPSA: 360º eCommerce](https://www.tip-sa.com/es/envios-de-paquetes/360o-ecommerce) – three attempts with Premium
- [TIPSA: Recogida en puntos de recogida](https://www.tip-sa.com/es/envios-de-paquetes/puntos-de-recogidas) – shared with SEUR, 7 days, opening days
- [TIPSA: Agencias de transporte](https://www.tip-sa.com/es/agencias-de-transporte) – agency finder
- [TIPSA: Puntos Pickup](https://aplicaciones.tip-sa.com/puntospickup/) – pickup point finder
- [TIPSA: Contrarreembolso](https://www.tip-sa.com/es/envios-de-paquetes/reembolso) – amount collected at the destination on delivery, up to €1,000 per shipment
- [TIPSA: Portes debidos](https://www.tip-sa.com/es/envios-de-paquetes/portes-debidos) – shipping cost collected at the destination
- [TIPSA: Aviso legal](https://www.tip-sa.com/es/tipsa-aviso-legal) – company name
- [TIPSA: Contacto (Portugal)](https://www.tip-sa.com/pt/contacto) – same numbers for Portugal
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 22-digit number shape, `tip-sa.com` tracking links, `Cerrado`, each status's stage and omitted fields
:::
