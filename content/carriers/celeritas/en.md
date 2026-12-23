---
title: Celeritas tracking: reference numbers, statuses and pickup
description: Track a Celeritas parcel across Spain, Portugal and Andorra: 9-digit reference numbers, Spanish status meanings, Puntos Celeritas 15-day pickup and support.
slug: celeritas-tracking
published: 2026-11-28
updated: 2026-11-29
---

Track a Celeritas parcel across Spain, Portugal and Andorra by pasting your 9-digit tracking reference (`número de referencia`) or Celeritas tracking link into the box above. Celeritas Transporte S.L. is a Madrid-based e-commerce logistics operator managing more than 200,000 daily deliveries and returns through a multi-carrier transport network and almost 9,000 **Puntos Celeritas®** pickup shops. You can look up a parcel at [celeritastransporte.com/seguimiento-paquete-pedidos/](https://celeritastransporte.com/seguimiento-paquete-pedidos/) or follow it in Peek with automatic status updates.

## Celeritas tracking number: what it looks like

Celeritas tracks shipments using a 9-digit numeric reference (`número de referencia`). With invented digits:

| Input | What it is |
| --- | --- |
| `482917360` | 9 digits: Celeritas's standard reference format. Because other carriers also use 9-digit numbers, Peek does not assign bare 9-digit numbers to Celeritas automatically — tap "Change" and pick Celeritas, or paste the full tracking link. |
| `https://celeritastransporte.com/seguimiento-paquete-pedidos/?refer=482917360` | Full Celeritas tracking URL containing `?refer=`: Peek recognises Celeritas immediately and extracts the 9-digit reference automatically. |

Spaces and dashes don't matter when you paste the reference into Peek.

**Where to find it.** The store's shipping email or SMS lists the 9-digit reference or links straight to `celeritastransporte.com/seguimiento-paquete-pedidos/`. If Celeritas displays `Esta referencia no existe`, double-check the digits or ask the seller whether the order has been passed to Celeritas yet. See [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## Celeritas tracking statuses explained

Celeritas publishes scan descriptions in Spanish. Peek keeps Celeritas's original Spanish wording in the timeline and maps each line to a standard stage:

| Celeritas shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Envío pendiente de recibir` | Shipping details registered; Celeritas has not physically received the parcel yet. | "Label created" |
| `Pedido recibido por almacén` / `Pedido en preparación` | Order received and being prepared inside the fulfilment warehouse. | "Label created" |
| `Salida de almacén origen` | Left the origin warehouse to enter the transport network. | "In transit" |
| `Lectura en almacen de Cruce` / `Lectura en almacén de Cruce` | Scanned at a cross-dock sorting hub (Celeritas sometimes writes `almacen` without an accent). | "In transit" |
| `Envío recibido en agencia de origen` | Checked in at the origin transport depot. | "In transit" |
| `Recibido en plataforma local` | Arrived at the local hub serving your delivery area. | "In transit" |
| `Entrega concertada` | A specific delivery appointment has been agreed. | "In transit" |
| `Envío en reparto` | Out with the local delivery driver today. | "Out for delivery" |
| `Destinatario ausente` | Delivery attempted, but nobody was available at the address. | "Delivery attempted" |
| `Pospuesta en punto` | Drop-off at the selected pickup point was postponed. | "Delivery attempted" |
| `Disponible para recoger en agencia de transporte` | Held at the local transport agency for collection (kept for 7 days after a failed delivery attempt). | "Ready for pickup" |
| `Envío entregado` | Delivered to you or collected at the pickup point. | "Delivered" |
| `Devolución preparada en plataforma local` / `Devolución entregada en almacén de destino` | Return shipment prepared at the local hub or delivered back to the destination warehouse (also shown under the heading `ENVIO DEVUELTO`). | On its way back to the sender; `Devolución entregada en almacén de destino`: "Returned to sender" |

**Times.** Celeritas timestamps use local Spain time (`Europe/Madrid`) without a UTC offset.

## Puntos Celeritas, home delivery and returns

According to Celeritas's [About Us](https://celeritastransporte.com/sobre-nosotros/), [Puntos Celeritas](https://celeritastransporte.com/punto-celeritas/informacion/), [Services](https://celeritastransporte.com/servicios/), [Returns](https://celeritastransporte.com/servicios/devoluciones/) and [Contact](https://celeritastransporte.com/contacto/) pages:

- **Almost 9,000 Puntos Celeritas®:** Partner shops across Spain and Portugal (within 3 km of 90% of the population, with over 95% of parcels available within 24 hours). When your order arrives at a Punto Celeritas, Celeritas notifies you by email or SMS and holds the parcel for **15 days** (`celeritastransporte.com/contacto/`). If you misplace your collection PIN, you can regenerate it online on the contact page.
- **Missed home delivery & rescheduling:** If delivery fails (`Destinatario ausente`), use Celeritas's contact portal to reschedule a morning or afternoon slot, change the delivery date, or collect from the local transport agency where failed-attempt parcels are held for **7 days**. See [missed delivery](guide:missed-delivery) and [uncollected parcels](guide:uncollected-parcel).
- **Changing address or cancelling:** On Celeritas's contact page, recipients can request an address change to another home or street address in Spain, Portugal or Andorra (not to a Celeritas partner shop), cancel an unwanted order (or refuse delivery at the door at no cost), or cancel a scheduled return pickup. See [changing your delivery address](guide:change-delivery-address).
- **Label-free returns & Citibox:** Celeritas supports paperless returns via a digital code emailed to you and scanned at any Punto Celeritas, home return collections, and residential **Citibox Returns** parcel lockers.

## Celeritas parcel stuck, delayed or missing

- **Reference not found (`Esta referencia no existe`).** Celeritas has no shipment under that 9-digit reference yet: check that all nine digits match your confirmation email, or ask the store whether it has transferred the order to Celeritas.
- **Stuck on `Envío pendiente de recibir` or `Pedido en preparación`.** The parcel is still with the seller or fulfilment warehouse in Guadalajara, Zaragoza or elsewhere and has not reached the sorting hub yet. Contact the store if there is no `Salida de almacén origen` scan after a few days.
- **No updates in transit.** Scans can pause between `Salida de almacén origen` and `Recibido en plataforma local`, especially over weekends or holidays. See [why tracking stops updating](guide:tracking-not-updating).
- **Marked delivered (`Envío entregado`) but not received.** Confirm whether a neighbour, concierge or Punto Celeritas received it, then use Celeritas's contact form ("Mi paquete aparece entregado/recogido y yo no lo he recibido/entregado") and contact the online retailer. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) and [returned to sender](guide:returned-to-sender).

## Celeritas customer service and contact

As read on 28 November 2026, Celeritas's [contact page](https://celeritastransporte.com/contacto/) handles recipient enquiries through interactive web forms rather than a public consumer phone number:

- **Recipient help & self-service portal:** [celeritastransporte.com/contacto/](https://celeritastransporte.com/contacto/) — choose your case to track a parcel, reschedule a missed delivery, change delivery date or street address, regenerate a lost collection PIN, report a missed return pickup, cancel an order or report a parcel marked delivered but not received.
- **Official tracking page:** [celeritastransporte.com/seguimiento-paquete-pedidos/](https://celeritastransporte.com/seguimiento-paquete-pedidos/).
- **Registered office:** CELERITAS TRANSPORTE S.L., C/ de San Germán, 39, 28020 Madrid, Spain.

For refunds, replacements or damaged online purchases, always contact the store you ordered from as well.

## Track a Celeritas parcel with Peek

- **A Celeritas tracking link:** Paste the full `celeritastransporte.com/seguimiento-paquete-pedidos/?refer=…` link into [Peek](/). Peek selects Celeritas straight away and extracts the 9-digit reference automatically.
- **A 9-digit reference alone:** Paste your nine digits (for example `482917360`, invented). Because 9-digit numbers also fit other carriers, Peek shows "Checking tracking services…" rather than assigning Celeritas automatically; tap "Change" (or "Change carrier" on the parcel screen) and choose Celeritas.

Peek reads Celeritas's tracking page directly (falling back to a browser session when needed) and shows the stage ("Label created", "In transit", "Out for delivery", "Ready for pickup", "Delivery attempted", "Delivered", "Returned to sender"), the original Spanish scan descriptions with Madrid local wall-clock times, and the parcel weight in kilograms (`Kilos:`). Peek leaves out the store name, order number, local sub-carrier name, town fields, Punto Celeritas shop name and expected delivery date (Celeritas gives none). Tap "Open the Celeritas website" to open your reference directly on `celeritastransporte.com`, or "Get help from Celeritas" to open the Celeritas contact portal.

While Celeritas has no record for your reference yet, Peek shows "Waiting for Celeritas" and keeps checking; after two days not found, Peek shows "Check the tracking number". Peek checks up to every 10 minutes while you have the parcel open or on delivery day with notifications on (every 2 minutes when out for delivery today from 06:00 on the carrier's clock, or every 5 minutes when a check has to open a browser, while Celeritas's own tracker answers), and hourly otherwise. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, it checks hourly, every 3 hours after a quiet day and up to every 15 minutes on the delivery day. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct" — and shows "Parcels often go quiet on long flights, at customs or over a weekend." After more than three weeks without updates, Peek shows "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." A shipment still on "Label created" gets neither note: Peek says "The sender hasn’t handed it to Celeritas yet."

You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot reschedule deliveries, change addresses or resend collection PINs.

## Questions about Celeritas tracking

### What is Celeritas?

Celeritas Transporte S.L. is a Madrid-based e-commerce fulfilment, transport and returns operator handling over 200,000 daily deliveries and returns across Spain, Portugal and Andorra, with warehouses in Guadalajara and Zaragoza, an automated Madrid sorting hub and almost 9,000 **Puntos Celeritas®** pickup shops.

### How long does a Punto Celeritas hold my parcel?

Once you receive the email or SMS confirming your parcel has arrived at a Punto Celeritas, it stays available for **15 days**. If a home delivery attempt fails and the parcel is held at a local transport agency (`Disponible para recoger en agencia de transporte`), it waits **7 days**.

### What if I lost my Punto Celeritas pickup PIN?

Open [celeritastransporte.com/contacto/](https://celeritastransporte.com/contacto/) and select the option for a lost PIN ("He perdido mi número PIN") to regenerate it online.

### Can I change my Celeritas delivery address or date?

Yes — on [celeritastransporte.com/contacto/](https://celeritastransporte.com/contacto/), you can request a different delivery date, pick a morning or afternoon slot after a missed attempt, or change to another home/street address in Spain, Portugal or Andorra (changes to a Celeritas partner shop are not accepted via that form).

### Why didn't Peek detect Celeritas from my 9-digit number automatically?

Bare 9-digit codes are shared by multiple carriers, so Peek does not lock them to Celeritas on format alone. Paste your full `celeritastransporte.com/seguimiento-paquete-pedidos/?refer=…` link to select Celeritas immediately, or tap "Change" and pick Celeritas from the carrier list.

:::sources
- [Celeritas: Home](https://celeritastransporte.com/) – e-commerce logistics, multi-carrier transport, ~300 staff, 200,000+ daily parcels/returns, almost 9,000 Puntos Celeritas
- [Celeritas: About Us](https://celeritastransporte.com/sobre-nosotros/) – 15+ years, 200,000+ daily deliveries and returns, Guadalajara & Zaragoza fulfilment warehouses, automated Madrid sorting hub, almost 9,000 Puntos Celeritas in Spain and Portugal
- [Celeritas: Puntos Celeritas](https://celeritastransporte.com/punto-celeritas/informacion/) – almost 9,000 pickup points in Spain and Portugal, within 3 km of 90% of population, >95% available in 24h
- [Celeritas: Services](https://celeritastransporte.com/servicios/) – multi-carrier home delivery, pickup points and fulfilment services
- [Celeritas: Returns](https://celeritastransporte.com/servicios/devoluciones/) – paperless Punto Celeritas returns via emailed digital code, home return pickup, Citibox Returns lockers
- [Celeritas: Tracking](https://celeritastransporte.com/seguimiento-paquete-pedidos/) – 9-digit reference lookup (`?refer=`), Madrid office address (`C/ de San Germán, 39, 28020 Madrid`)
- [Celeritas: Contact](https://celeritastransporte.com/contacto/) – CELERITAS TRANSPORTE S.L., 15-day Punto Celeritas retention, PIN regeneration ("He perdido mi número PIN"), address/date change rules (Spain, Portugal, Andorra street addresses only), order cancellation and delivered-not-received form ("Mi paquete aparece entregado/recogido y yo no lo he recibido/entregado")
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – direct HTTP + browser-fallback adapter, empty `detectionRules`, `?refer=` link rule, Spanish status wordings, 7-day transport agency hold after a failed attempt, `Esta referencia no existe`, weight (`Kilos:`), Madrid local clocks and excluded personal fields
:::
