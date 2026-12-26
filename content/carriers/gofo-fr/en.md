---
title: GOFO France tracking: GFFR numbers, statuses and help
description: Track a GOFO parcel in France: what GFFR and CIFR numbers look like, what GOFO's French statuses mean, and who to ask when a parcel is late or lost.
slug: gofo-france-tracking
published: 2026-10-11
updated: 2026-12-26
---

GOFO France is the French network of GOFO, a parcel carrier with networks in several countries, and it delivers parcels within France. Peek's carrier list also knows it as CIRRO Parcel France. Its tracking numbers start with `GFFR` or `CIFR`: track one on [GOFO's French tracking page](https://www.gofo.com/fr/tracking-results/), or paste it in the box above. No number yet? See [how to find a tracking number](guide:find-tracking-number).

## GOFO tracking number: what it looks like

These are the shapes Peek files under GOFO France, in capitals or not (invented examples):

| Shape | Invented example |
| --- | --- |
| GFFR and 13 digits | `GFFR4829173605841` |
| GFFR and 14 digits (passing its check digit) | `GFFR48291736058418` |
| CIFR and 13 digits | `CIFR4829173605841` |
| CIFR and 14 digits | `CIFR48291736058418` |

A 14-digit `GFFR` number has a check digit on the end: if that last digit doesn't check out, Peek won't detect it automatically.

A shop's own reference can stand in for the number: `PK` and 20 digits, sometimes written with hyphens, as in `PK-4829173605841927364-0` (invented). GOFO France's tracking answers for those references too, and GOFO keeps them beside its own `GFFR` or `CIFR` waybill.

GOFO's other networks follow the same pattern, with their own country after `GF` or `CI`. `GFIT` or `CIIT` numbers belong to [GOFO Italy](carrier:gofo-it), `GFNL` or `CINL` to [GOFO Netherlands](carrier:gofo-nl) and `GFES` or `CIES` to [GOFO Spain](carrier:gofo-es). `GFUS` with 14 digits, `GF` with only 13, or `CR` with 12 belong to [GOFO Express](carrier:gofo) in the United States, a separate network, and `GFCA` with 14 digits to [GOFO Canada](carrier:gofo-ca). None of these is a GOFO France number. More on telling shapes apart: [tracking number formats](guide:tracking-number-formats).

## GOFO tracking statuses: what the French words mean

Peek reads GOFO's French tracking. The usual scans, in the order a parcel meets them:

| GOFO's words | What it means for you |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | The shop is preparing the parcel; GOFO doesn't have it yet. |
| `Expédition en transit vers GOFO` | On its way to GOFO, which hasn't received it yet. |
| `Arrivé au site de prise en charge` | At the GOFO site that takes it in: GOFO's first scan of it. |
| `Votre colis a été pris en charge au centre de tri` | Scanned in at a GOFO sorting centre. |
| `Colis en cours d'acheminement` | Moving between GOFO sites. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | At GOFO's regional agency for your area, which delivers it. |
| `Le chauffeur est en route pour la livraison` | Out with the driver. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Not delivered: nobody was home. |
| `Livré` | Delivered. |

The first two lines trip people up: until `Arrivé au site de prise en charge` or the sorting centre's scan appears, GOFO doesn't have the parcel, and Peek shows it as "Label created".

GOFO's tracking also sorts parcels into broad categories. `Alerte` is a problem GOFO has flagged, which Peek shows as "Needs attention"; on its own it doesn't mean a delivery was attempted. `Retourné` is a parcel going back to the sender, shown as "Returned to sender".

## GOFO parcel late, missed, lost or damaged

**How long?** GOFO says a parcel is usually delivered three to five working days after it arrives in France, and one to two working days after its tracking shows "En cours de livraison" (GOFO's term, not a Peek status); GOFO can't give an exact delivery time. A parcel from outside the EU must clear customs first: until it's registered in a GOFO warehouse, its tracking may not move. For duties, VAT and the €2 handling fee per kind of product due since 1 November 2026, see [parcels held at customs](guide:customs).

**Not moving.** Peek keeps asking GOFO. When a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags that date ("No tracking update since Mon 12 Oct"), and past "Label created" it also shows "Parcels often go quiet on long flights, at customs or over a weekend." with a "Get help from GOFO France" link (changing after three weeks without news to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."). After 24 hours with only `Votre colis est en cours de préparation par l'expéditeur` or `Expédition en transit vers GOFO`, Peek says "The sender hasn’t handed it to GOFO France yet." GOFO asks you to contact it if nothing changes for more than five working days in France or the EU. See also [why tracking stops updating](guide:tracking-not-updating).

**Missed delivery.** After `Échec de la livraison, motif : Le destinataire n'est pas chez lui`, Peek shows "Delivery attempted", as it does when the driver couldn't reach you or your address, or you asked for another day; a failed attempt with any other reason shows as "Needs attention". GOFO makes up to three delivery attempts; if they fail, it keeps the parcel at its warehouse for 14 days: contact it within that time to arrange a new delivery, or the parcel goes back to the sender.

GOFO offers no pickup point, no change of delivery date and no return on request: to send back a parcel you no longer want, go through the shop. When you're out, the driver may also leave the parcel in your letterbox or with a neighbour: tell GOFO in advance if you don't want that. To change the address, use the form sent from cs@fr.gofo.com before the parcel is handed to the driver; if you didn't get it or the link has expired, contact GOFO quickly. See [missed deliveries](guide:missed-delivery) for what to check.

**Late.** Under EU consumer rules, a shop must deliver within 30 days unless you agreed on another time. If it doesn't, give it an extra, reasonable deadline; if that passes too, you can cancel the order and get your money back.

**Marked `Livré` but not there.** First look at the proof of delivery on GOFO's tracking page: it says where the parcel was left, sometimes with a photo. Check your letterbox, ask your neighbours or the building's caretaker, then report it to GOFO quickly; photos of the outside and entrance of your home or building can speed up its investigation but aren't required. The shop is responsible for delivering your order: it's up to the shop to contact the carrier and prove the parcel was delivered, and if it can't, to send the item again or refund you. More in [delivered but not received](guide:delivered-not-received).

**Damaged.** The shop is responsible for any damage from dispatch until you receive the parcel, even if it happened in transport. When you can, check the parcel in front of the driver. More in [damaged parcels](guide:damaged-parcel).

## GOFO France customer service

GOFO France's help page is on its French site, `gofo.com`, and Peek links to it as "Get help from GOFO France" when four days pass without a new scan past "Label created", before the parcel is out for delivery. As read on 18 December 2026, it gives recipients:

- **Phone:** **+33 9 70 70 90 65**, Monday to Friday 9:00 to 18:00, except public holidays;
- **Email:** **cs@fr.gofo.com**.

Contact GOFO about the delivery itself: proof of delivery, a new attempt, the address. For a late, lost or damaged order, start with the shop that sent it, since the shop answers for the delivery. Keep your `GFFR` or `CIFR` number and your order number at hand.

## Tracking a GOFO France parcel with Peek

Paste the number in the box at the top of this page: [Peek](/) shows the status and the scans, and can notify you when something changes. If it names another carrier, press "Change" and pick GOFO France.

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – phone (+33 9 70 70 90 65), email (cs@fr.gofo.com), hours (Mon–Fri 9:00–18:00 excl. public holidays); FAQ (in French): delivery times, "En cours de livraison", no exact time, customs clearance, tracking not moving, 3 attempts, 14-day warehouse hold, letterbox or neighbour, no pickup point, date change or return, address form and expired link, proof of delivery, photos for investigation
- [GOFO France: Suivi](https://www.gofo.com/fr/tracking-results/) – French tracking portal
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 handling fee since 1 November 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, active since 26 May 2023, head office in Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – delivery within 30 days, extra deadline, damage until receipt
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – the shop proves delivery, checking the parcel on delivery
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – number shapes and check digit, PK references, links, French scan wordings and categories, CIRRO Parcel France, what Peek shows and omits
:::
