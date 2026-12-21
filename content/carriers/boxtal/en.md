---
title: Boxtal tracking: references, statuses, carriers and claims
description: Track a Boxtal parcel: 20-character shipping references, Boxtal's nine statuses, partner carrier handoffs, delivery disputes, claims and customer service.
slug: boxtal-tracking
published: 2026-12-08
updated: 2026-12-08
---

Boxtal, a Paris-based SASU, is a French multi-carrier shipping platform and registered freight forwarder: it books the delivery with a partner carrier in the sender's name. Senders buy labels on Boxtal and hand parcels to partner carriers — such as [Chronopost](carrier:chronopost), [La Poste / Colissimo](carrier:la-poste), [Mondial Relay](carrier:mondial-relay), [Colis Privé](carrier:colis-prive), [Relais Colis](carrier:relais-colis), [UPS](carrier:ups), [FedEx](carrier:fedex), [DHL Express](carrier:dhl-express) or [TNT](carrier:tnt) — which perform the transport and delivery. Paste your Boxtal reference above, or check it on [Boxtal's tracking page](https://shipping.boxtal.com/fr/fr/suivi/suivre-mon-envoi). No reference yet? See [how to find a tracking number](guide:find-tracking-number).

## Boxtal tracking references: what they look like

A Boxtal shipment reference is 20 characters long: ten digits (the third and fourth a month, 01 to 12, the fifth and sixth a day, 01 to 31), four uppercase letters, four letters or digits, and two uppercase letters at the end:

| Shape | Invented example | What it is |
| --- | --- | --- |
| 10 digits (a month and a day in places 3 to 6) + 4 letters + 4 letters or digits + 2 letters | `2604150000BOXTABCDFR` | Standard 20-character Boxtal reference, recognised as Boxtal straight away |

The partner carrier also issues its own tracking number. You can paste either code in Peek; starting from the Boxtal reference, Peek names the delivering carrier as soon as Boxtal does, and follows that carrier's own tracking once it has scanned the parcel. More on formats: [tracking number formats](guide:tracking-number-formats).

## Boxtal tracking statuses explained

Boxtal maps partner carrier scans onto nine high-level states (codes `A`–`H` and `R`):

| Boxtal's status | What it means for you | Peek shows |
| --- | --- | --- |
| `Waiting for pick up` | Label booked (`A`); waiting for carrier collection from the sender. | "Label created" |
| `Waiting for drop off` | Label booked (`B`); waiting for the sender to drop the parcel off. | "Label created" |
| `In transit` | On the way (`C`). Used for every scan between collection and delivery, including drop-off at a relay point. | "In transit" |
| `At relay point` | Ready to collect at your pickup point or locker (`G`). | "Ready for pickup" |
| `Delivery attempt` | Delivery attempted (`E`) without completion. | "Delivery attempted" |
| `Exception` | Carrier flagged an issue (`D`) — check the delivering carrier for details. | "Needs attention" |
| `Delivered` | Delivered (`F` — French `Livré` — or `H`). | "Delivered" |
| `Returned` | Returning to the sender (`R`). | "Returned to sender" |

Because Boxtal folds all transit scans into `In transit` with no separate out-for-delivery state, the partner carrier's own scans give finer detail once Peek follows that leg directly.

## Partner carriers booked through Boxtal

Boxtal's [partner carriers page](https://www.boxtal.com/fr/fr/preuves/transporteurs) lists:

- **France & European parcel / relay:** [La Poste / Colissimo](carrier:la-poste) (customer service handled directly by La Poste), [Chronopost](carrier:chronopost), [Mondial Relay](carrier:mondial-relay), [Colis Privé](carrier:colis-prive), [Relais Colis](carrier:relais-colis), Happy-Post and Lettre suivie, plus [Delivengo](carrier:delivengo) for small international parcels under 2 kg.
- **Express & freight:** [UPS](carrier:ups), [FedEx](carrier:fedex), [DHL Express](carrier:dhl-express), [TNT](carrier:tnt), [DHL Freight](carrier:dhl-freight) and Sodexi.

Delivery attempts, pickup-point hold times and ID checks follow the chosen carrier's rules. Under Article 6.1.5 of Boxtal's [General Terms](https://legal.boxtal.com/fr/fr/conditions-generales-vente), if home delivery fails, the sender has **7 calendar days** from the notice to choose redelivery, storage or return.

**Customs and EU fees.** Under Article 6.1.10, Boxtal is not a customs broker (`représentant en douane`); import duties, VAT and clearance fees on international orders fall on the recipient, and the delivering carrier may ask for them at delivery; if the recipient doesn't pay, Boxtal can bill the sender. See [parcels held at customs](guide:customs).

## Boxtal parcel stuck, missing, damaged or marked delivered

Boxtal's client is the **sender** who bought the label (for Colissimo, La Poste's own customer service answers), so **contact the shop or sender first** — only the account holder can file surveys and claims in Boxtal, and deadlines in Boxtal's [Help Centre](https://help.boxtal.com/fr/fr/) and [General Terms](https://legal.boxtal.com/fr/fr/conditions-generales-vente) are tight:

- **Quiet over 72 hours (location survey):** The sender should open a [location survey (`enquête de localisation`)](https://help.boxtal.com/fr/fr/article/requesting-shipment-location-survey) within **30 calendar days** of carrier handover. Investigation times listed by Boxtal run **10 business days** (Chronopost, Colis Privé, DHL Express), **12** (UPS), **15** (Colissimo, FedEx, Sodexi, TNT International), **21** (Delivengo, Mondial Relay), **30** (DHL Freight, TNT National) and **60 business days** (Happy-Post). See [why tracking stops updating](guide:tracking-not-updating).
- **Lost parcel:** A [loss claim](https://help.boxtal.com/fr/fr/article/claiming-compensation-for-loss) must be filed within **30 calendar days** of handover once the survey confirms loss. For EU retail purchases, the shop must deliver within 30 days unless you agreed another date. See [lost parcels](guide:lost-parcel).
- **Marked `Delivered` but missing:** Check your letterbox, caretaker and neighbours, then tell the sender immediately. Boxtal gives senders just **3 working days** from the delivery date to [dispute delivery](https://help.boxtal.com/fr/fr/article/disputing-delivery), with a signed recipient non-receipt declaration (`attestation sur l'honneur`) and front/back ID copy. Under Article 8.6, Boxtal excludes disputes on unsigned home/letterbox deliveries, deliveries against a code or QR code (at home or at a pickup point), lockers and Delivengo — though EU shops still have to prove delivery. See [delivered but not received](guide:delivered-not-received).
- **Damaged or missing items:** Inspect the parcel at handover. Under Boxtal's [damage guide](https://help.boxtal.com/fr/fr/article/claiming-compensation-for-damage), signed deliveries require written, specific, dated reservations or refusal; damaged pickup-point parcels must be refused and logged on the point's terminal (call the locker number for Mondial Relay lockers). Senders have **3 working days** (domestic) or **14 calendar days** (international) to claim, and **14 calendar days** for photos and invoice (**5 business days** for Relais Colis). See [damaged parcels](guide:damaged-parcel).
- **Sent back before the pickup point's holding time ended:** the sender can claim within **7 business days** of the return notice (Article 8.5), and Boxtal refunds its fee. See [returned to sender](guide:returned-to-sender) and [missed deliveries](guide:missed-delivery).

## Boxtal customer service

Boxtal tells account holders on [shipping.boxtal.com/fr/fr/contact](https://shipping.boxtal.com/fr/fr/contact) not to contact partner carriers directly (except Colissimo). As a recipient, start with the sender. On 8 December 2026, Boxtal listed:

- **Contact form:** [shipping.boxtal.com/fr/fr/contact](https://shipping.boxtal.com/fr/fr/contact) (no public phone number)
- **Help Centre:** [help.boxtal.com/fr/fr/](https://help.boxtal.com/fr/fr/) (linked by Peek as "Get help from Boxtal")
- **Hours:** Monday to Friday, 9 a.m. to 6 p.m.
- **Consumer mediation (for direct Boxtal consumer bookings):** Free mediation via **FEVAD** (`mediateurfevad.fr`, BP 20015, 75362 Paris Cedex 8) after an unresolved written complaint.

## Tracking a Boxtal parcel with Peek

[Peek](/) recognises 20-character Boxtal references (`2604150000BOXTABCDFR`, invented) and `boxtal.com` / `shipping.boxtal.com` links (`?reference=`) straight away. You can also choose Boxtal via "Change" ("Change carrier" on the parcel screen, searching `Boxtal`, `Boxtal Connect`, `Boxtal Shipping` or `Envoimoinscher`).

Peek reads Boxtal directly and keeps the status, history, scan locations, and the **delivering carrier and its tracking number**; it leaves out parcel count. While the partner carrier has only an electronic announcement, Peek keeps the parcel under Boxtal and shows "Announced to <Carrier>, not received yet". Otherwise the parcel reads "Delivery with <Carrier>" from the moment Boxtal names that carrier; once the carrier shows a scan of its own no older than Boxtal's newest, Peek follows it directly, and merges both legs into one timeline (if you also added the carrier's number, Peek merges the two parcels by itself). A partner number that needs the recipient's postcode, as Mondial Relay's 8-digit and Colis Privé's 12-character numbers do, stays on Boxtal's tracking.

While open in Peek, or on delivery day with notifications on, Peek checks up to every 10 minutes — and up to every 2 minutes from 6 a.m. on the delivering carrier's clock once that carrier, followed directly, scans it out for delivery; otherwise hourly, and every 6 hours after seven days without news at "Label created", or when the parcel's notifications are off and nobody has opened Peek or its link for an hour. If only `Waiting for pick up` or `Waiting for drop off` shows a day after the label, Peek says "The sender hasn’t handed it to Boxtal yet." Until a first scan appears, Peek shows "Waiting for Boxtal"; after two days with the number still unknown, it says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. Four days without a new scan at "Received by carrier" or "In transit" show "Parcels often go quiet on long flights, at customs or over a weekend." and "Get help from Boxtal" (the delivering carrier's help page once Peek follows it); three quiet weeks show "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Local France times convert to your time zone ("Times are in your time zone: …"), with "Every scan", "Important steps" or "Delivery only" alerts. Peek monitors tracking only and cannot open Boxtal claims for you.

## Questions about Boxtal tracking

### Is Boxtal a real delivery company?

Boxtal is a registered French shipping broker (`commissionnaire de transport`, DRIEA Île-de-France, RCS Paris B 489 553 081, 69 boulevard Haussmann, 75008 Paris, operating since 2007). It books delivery with the partner carrier the sender picks, in the sender's name, and handles its customers' support across those carriers.

### Why did my tracking switch from Boxtal to Mondial Relay, Chronopost or UPS?

Boxtal is the platform where the sender bought the label; the partner carrier handles transport and delivery. Peek shows "Delivery with <Carrier>" as soon as Boxtal names that carrier, and once the carrier has scanned your parcel, Peek follows its tracking with both legs in one timeline.

### Who do I contact if my Boxtal parcel is lost or damaged?

Contact the shop or sender first. Only the Boxtal account holder can file surveys and claims, with tight deadlines: **3 working days** for a delivery dispute or domestic damage claim and **30 calendar days** from handover for a location survey or loss claim.

### Why does Boxtal still say `Waiting for drop off` or `Waiting for pick up`?

The label has been created, but the partner carrier has not scanned the parcel yet. If it still shows a day later, Peek says the sender hasn’t handed it to Boxtal yet: ask the sender whether they have.

:::sources
- [Boxtal: Accueil](https://www.boxtal.com/fr/fr/accueil) – multi-carrier shipping platform, unified support
- [Boxtal: Qui sommes-nous ?](https://www.boxtal.com/fr/fr/qui-sommes-nous) – operating since 2007, Paris headquarters
- [Boxtal: Mentions légales](https://legal.boxtal.com/fr/fr/mentions-legales) – Boxtal SASU, RCS Paris B 489 553 081, 69 boulevard Haussmann 75008 Paris, DRIEA Île-de-France freight forwarder registration
- [Boxtal: Les transporteurs partenaires](https://www.boxtal.com/fr/fr/preuves/transporteurs) – partner carrier list and Colissimo direct-support note
- [Boxtal: Service client unique](https://www.boxtal.com/fr/fr/preuves/service-client) – Mon–Fri 09:00–18:00 hours
- [Boxtal: Contact](https://shipping.boxtal.com/fr/fr/contact) – online contact form and instruction not to call partner carriers
- [Boxtal: Suivre mon envoi](https://shipping.boxtal.com/fr/fr/suivi/suivre-mon-envoi) – public tracking page
- [Boxtal Help Centre: Demander une enquête pour localiser une expédition](https://help.boxtal.com/fr/fr/article/requesting-shipment-location-survey) – 72-hour rule, 30-day deadline, per-carrier investigation timelines
- [Boxtal Help Centre: Demander une indemnisation en cas de perte](https://help.boxtal.com/fr/fr/article/claiming-compensation-for-loss) – loss claim prerequisites and 30-day deadline
- [Boxtal Help Centre: Demander une indemnisation en cas de dommage](https://help.boxtal.com/fr/fr/article/claiming-compensation-for-damage) – 3 working days domestic / 14 calendar days international deadlines, reservations and refusal rules
- [Boxtal Help Centre: Contester une livraison](https://help.boxtal.com/fr/fr/article/disputing-delivery) – 3-day dispute window, non-receipt declaration and ID copy
- [Boxtal: Conditions Générales de Vente](https://legal.boxtal.com/fr/fr/conditions-generales-vente) – Articles 6.1.5, 6.1.10, 8.2–8.7, 10 (7-day failed-delivery window, customs duties, dispute exclusions, early-return claim, FEVAD mediation)
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – EU 30-day deadline and seller damage liability
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – seller must prove delivery
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 20-character reference rule, aliases, link rules, Europe/Paris clock, nine English status labels (A–H, R), partner handoff and kept/omitted fields
:::
