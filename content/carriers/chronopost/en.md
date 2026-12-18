---
title: Chronopost tracking: numbers, statuses and pickup points
description: Track a Chronopost France parcel in English: 13-character & 15-character DPD numbers, French status translations, 8-day Pickup relay holds and 09 69 39 13 91.
slug: chronopost-tracking
published: 2026-10-11
updated: 2026-12-17
---

Chronopost is the express parcel carrier of France's La Poste Groupe (part of Geopost alongside DPD). Paste your 13-character (`XY…FR`, `…JB`/`JF`/`TS`), `XN` + 12-digit or 14/15-character parcel number in the box above (or on chronopost.fr) to track your shipment — below you'll find English translations of Chronopost's French statuses, Pickup relay and locker holding limits (8 and 5 days) and support details.

## Chronopost tracking number format

Chronopost's number usually has 13 characters (two letters, nine digits, two letters), or 15 in DPD's shape. If you don't have it, ask the shop, or see [how to find a tracking number](guide:find-tracking-number).

| Shape (invented) | What it is |
| --- | --- |
| `XY482917367FR` | Two letters, nine digits, two letters: the usual Chronopost number. |
| `AB482917367JB` | The same shape ending in JB, JF or TS. |
| `XN482917365428` | XN and 12 digits: Chronopost tracks these too. |
| `48291736542819R` | 15 characters, 14 digits and a check character (letter or digit): DPD's parcel number shape, which Chronopost tracks too. |
| `24829173654281` | 14 digits, not starting with 10 or 870: can be Chronopost's, but DPD and other carriers use this shape too. |

The 13-character shape is the international postal format: a number ending FR may be [La Poste](carrier:la-poste)'s Colissimo, one ending CH, GB or DE another country's post. The 15-character shape is also DPD's, so it may be a [DPD Switzerland](carrier:dpd-ch), [DPD Germany](carrier:dpd-de), [DPD Portugal](carrier:dpd-pt) or [DPD UK](carrier:dpd-uk) parcel. If Chronopost doesn't know it, check the carrier the shop's email names.

## What Chronopost's tracking statuses mean

Chronopost's tracking statuses are in French. In the order a parcel meets them:

| Chronopost's status | What it means for you |
| --- | --- |
| `Colis en cours de préparation chez l'expéditeur` | Label made; the shop hasn't handed the parcel over. |
| `Colis déposé par l'expéditeur` | The shop has handed it to Chronopost. |
| `Tri effectué dans l'agence de départ` | Sorted at the first depot. |
| `Colis en cours d'acheminement` | Moving through Chronopost's network. |
| `Tri effectué dans l'agence de distribution` | Sorted at your delivery depot. |
| `Livraison reportée de 24h` | The depot keeps it a day without trying; delivery resumes by itself. |
| `Colis en cours de livraison` | Out for delivery today. |
| `Echec de livraison suite à l'absence du destinataire.` | Nobody was home. |
| `Colis mis à disposition au point de retrait` | Waiting for you at a pickup point. |
| `Colis en retour expéditeur` | Going back to the shop. |
| `Livraison effectuée` | Delivered. |

`Livraison reportée de 24h` (a missort, an address check, a closed business) doesn't mean the parcel is lost. `Destinataire informé par SMS ou mail` and `Instruction de livraison reçue` only record a notice or your instruction; the parcel hasn't moved. A `Livraison effectuée` after `Colis en retour expéditeur` means the parcel is back with the shop.

## Chronopost delivery, point relais and missed deliveries

If you're out, the parcel can wait at a pickup point: in France, Chronopost's are Pickup relays and lockers, post offices and its own depots. At a Pickup point you get an email or SMS when it's ready, with the deadline to collect it. Pickup says that deadline is never more than:

- 8 days at a Pickup relay;
- 5 days in a Pickup locker.

After that deadline, the parcel goes back to the sender automatically.

At a Pickup relay or locker you need the Pickup Pass (QR code) or the codes sent by email or SMS; at a relay, your original ID also works. Lockers are self-service and can be open around the clock. Someone else can collect it with your Pickup Pass or codes, or at a relay with the originals of their ID and yours; Pickup accepts no written proxy.

## Chronopost parcel stuck, not delivered or lost

**No update or late.** Complaints about a late delivery go to the shop, which booked it: in France, an online shop alone answers for a delivery by the carrier it chose. See [tracking that isn't updating](guide:tracking-not-updating).

**Lost or damaged.** Claim through the shop. If it arrives damaged, you can note it on the delivery slip, then contact the shop's customer service quickly. At a Pickup relay, report the damage to the shopkeeper, who records it; you can still take the parcel or refuse it.

**Marked delivered but not received.** Contact the shop: if it can't prove you received the parcel, the loss is its risk. See [delivered but not received](guide:delivered-not-received).

## Chronopost customer service

As read on [chronopost.fr](https://www.chronopost.fr/fr/particulier/nous-contacter) (in French) and pickup.fr on 17 December 2026, Chronopost's contact channels are:

- **Léonard**, Chronopost's chatbot, available at any time for tracking and delivery questions; La Poste Groupe's report says complex cases go to a person.
- **Phone:** 09 69 39 13 91 (charged as a normal call), Monday to Friday 8am to 7pm (excluding public holidays) and Saturday 8am to 12pm French time.
- **X (formerly Twitter):** a direct message to customer service, from the "@Chronopost SAV" link on the contact page.
- **Shop2Shop parcels:** chronoshop2shop.fr.

If Chronopost leaves a written, dated and signed complaint unanswered for at least two months, or you dispute its answer, turn to the Médiateur du Groupe La Poste, within a year of the complaint.

> Scam SMS and emails use Chronopost's name. Chronopost says it asks for no ID or delivery fees for deliveries in France. Forward doubtful emails to abuse@chronopost.fr and report scam SMS to 33700.

## Tracking Chronopost parcels with Peek

[Peek](/) names Chronopost straight away for 13-character numbers starting `PZ`, `XR`, `XT`, `XU`, `XW` or `XY` with a valid check digit (ending `FR`, `DE`, `IT`, `NL`, `US` and most other country codes), or ending `JB`, `JF` or `TS`. For valid ones ending `GB`, `CH`, `ES`, `BE`, `PT`, `AT` and some other countries' codes (such as `SE`, `IE`, `CN` or `JP`), it asks Chronopost and, for some of them, that country's post (such as [bpost](carrier:bpost) for `BE` or [Austrian Post](carrier:austrian-post) for `AT`, and [Royal Mail](carrier:royal-mail) for `GB` if Chronopost doesn't know it). It asks Chronopost alone about those prefixes when the check digit fails, about numbers ending `RV` or `VF`, about `XN` + 12 digits (with or without a check character), and about `XM`, `XR`, `XU`, `XW` or `PC` + 12 digits + a check character. Valid numbers ending `FR` with other prefixes go to [La Poste](carrier:la-poste) (if the check digit fails on `GC`, `GL`, `MK` or `NT`…`FR`, Peek asks Chronopost).

For 14 digits and a valid check character, Peek asks Chronopost, [DPD Switzerland](carrier:dpd-ch) and [DPD Germany](carrier:dpd-de), plus [DPD UK](carrier:dpd-uk), [DPD Portugal](carrier:dpd-pt) or [DPD Austria](carrier:dpd-at) when you look it up from that country; if Chronopost alone knows it, Peek names Chronopost, and if another carrier knows it too, you choose yours. For plain 14 digits that don't start with `10` or `870`, Peek asks Chronopost alongside DPD and other carriers when you look it up from France or with no country known (outside France, only as a last resort unless a tracking service names it, or unless you type it in the box on this page). You can also press "Change" and pick Chronopost under "Fits this number". Chronopost and chronoshop2shop.fr tracking links work too. No postcode is needed.

Wordings stay French, except the common ones, which Peek shows in English: `Colis en cours d'acheminement` and `Colis en transit` as "On the way", `Colis en cours de livraison` as "Out for delivery", `Colis remis au destinataire au point de retrait` as "Collected by the recipient" and `Livraison effectuée` as "Delivered". Peek maps each scan's office and shows the destination country, delivery time, the partner's number in Germany or Portugal and, while the parcel waits, the relay or locker's name and address.

While the parcel is on its way, Peek shows the delivery day Chronopost's tracking page estimates, with its time slot when it gives one; a booked redelivery day or delivery slot takes its place, as does the coming Monday when Chronopost writes `Livraison prévue lundi prochain` between Friday and Sunday. Peek drops your address and the point's contacts. A parcel to Germany or Portugal with a partner number can be followed to that country's DPD. After a return starts, delivery counts as returned to sender. A scan Chronopost gives without a time zone is read on the clock of its place.

While Chronopost's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day Chronopost scans the parcel out for delivery, from 6 a.m. French time (or from 30 minutes before a delivery slot Chronopost gives opens), those 10-minute checks step up to every 2 minutes, or every 5 minutes after a check that had to open a browser, as reading Chronopost's estimated delivery day usually does; where no delivery slot is given, they slow to every 5 minutes once Peek has stored no new scan for 4 hours, and return to the regular pace after 8 hours. A parcel out for delivery since an earlier day is checked hourly until Chronopost scans it again.

Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the day it is out for delivery while you have it open or its notifications on. When another carrier takes over the delivery, Peek follows the pace of the carrier delivering the parcel. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to Chronopost yet." After four days without a new scan while the parcel still shows "Label created", "Received by carrier" or "In transit", Peek flags it, and past "Label created" it also shows the note "Parcels often go quiet on long flights, at customs or over a weekend." with "Get help from Chronopost" (to Chronopost's French contact page; once Peek follows a delivering partner such as DPD Germany or DPD Portugal, the label and link switch to that carrier when it has a help page). It can notify you of "Every scan", "Important steps" or "Delivery only", and can't contact Chronopost for you.

## Questions about Chronopost tracking

### Is Chronopost part of La Poste or DPD?

Yes: Chronopost belongs to Geopost, the parcel holding of La Poste Groupe alongside DPD. Some Chronopost parcels share DPD's 15-character number shape (14 digits + check character), and parcels to Germany or Portugal can hand over to local DPD.

### What does "Livraison reportée de 24h" mean on Chronopost tracking?

It means delivery was postponed by 24 hours at the depot (for example after a missort, address check or closed business) and resumes automatically — it does not mean the parcel is lost.

### How long does Chronopost hold a parcel at a Pickup relay or locker?

Pickup says the collection deadline is never more than **8 days** at a Pickup relay and **5 days** in a Pickup locker (the exact date is in your SMS or email), after which the parcel returns to the sender automatically.

### Can someone else pick up my Chronopost parcel at a Pickup point?

Yes: with your Pickup Pass (QR code) or email/SMS codes at a relay or locker, or at a Pickup relay with the originals of both their ID and yours (Pickup does not accept written proxies).

### How do I contact Chronopost or report a missing or damaged parcel?

For an online order, contact the shop first — in France, the seller answers for delivery by the carrier it chose. You can reach Chronopost on 09 69 39 13 91 or via its chatbot Léonard on chronopost.fr (forward scam emails to abuse@chronopost.fr and scam SMS to 33700).

:::sources
- [Chronopost: Nous contacter (particulier)](https://www.chronopost.fr/fr/particulier/nous-contacter) – Léonard chatbot, phone 09 69 391 391 (non-surcharged call), hours, X `@Chronopost SAV`, Shop2Shop (help page linked from Peek)
- [La Poste Groupe: Chronopost](https://www.lapostegroupe.com/en/focus/la-poste-groupes-subsidiaries/chronopost) – express parcels; pickup points in France: depots, post offices, Pickup points
- [La Poste Groupe: 2025 Integrated Report](https://www.lapostegroupe.com/assets/media/le-groupe-laposte/ad4Q_p1ZCF7ETKqb_MEL_LAPO_RI_seul_2025_EN_14042026.pdf) – Léonard, Chronopost's chatbot (p. 18)
- [Pickup: FAQ](https://www.pickup.fr/faq-particulier/) – notice when ready, 8 days at a relay for Chronopost, 5 in a locker, return to sender, Pickup Pass and codes, collecting for someone else, lockers up to 24/7, Chronopost's phone number, damage at a relay
- [Service-Public: Achat à distance, livraison du bien](https://www.service-public.gouv.fr/particuliers/vosdroits/F10037) – the seller answers for the delivery, damaged and missing parcels
- [Médiateur du groupe La Poste: Conditions de saisine](https://mediateur.groupelaposte.com/pages/conditions-requises-a-la-saisine-du-mediateur-de-la-consommation-du-groupe-la-poste) – Chronopost disputes, two months, one year
- [Cybermalveillance.gouv.fr: L'hameçonnage à la livraison de colis](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/actualites/escroqueries-livraison-colis) – no ID or fees in France, abuse@chronopost.fr, 33700
- [Geopost: leboncoin is teaming up with Chronopost](https://www.geopost.com/en/news/leboncoin-is-teaming-up-with-chronopost/) – Chronopost in Geopost, Shop2Shop
- [Geopost: About us](https://www.geopost.com/en/about-us/) – Geopost belongs to La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads
:::
