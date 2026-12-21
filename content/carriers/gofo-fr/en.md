---
title: GOFO France tracking: GFFR numbers, statuses and help
description: Track a GOFO parcel in France: what GFFR and CIFR numbers look like, what GOFO's French statuses mean, and who to ask when a parcel is late or lost.
slug: gofo-france-tracking
published: 2026-10-11
updated: 2026-12-18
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

Peek reads GOFO's French tracking, so the scans appear in GOFO's French words whatever your language. The usual ones, in the order a parcel meets them:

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

The first two lines trip people up: until `Arrivé au site de prise en charge` or the sorting centre's scan appears, GOFO doesn't have the parcel, and Peek shows it as "Label created". A delivery shows as `Livré` alone, in every language: GOFO's own delivery line can say more, including details about the recipient, which Peek leaves out.

GOFO's tracking also sorts parcels into broad categories. `Alerte` is a problem GOFO has flagged, which Peek shows as "Needs attention"; on its own it doesn't mean a delivery was attempted. `Retourné` is a parcel going back to the sender, shown as "Returned to sender".

## GOFO parcel late, missed, lost or damaged

**How long?** GOFO says a parcel is usually delivered three to five working days after it arrives in France, and one to two working days after its tracking shows "En cours de livraison" (GOFO's term, not a Peek status); GOFO can't give an exact delivery time. A parcel from outside the EU must clear customs first: until it's registered in a GOFO warehouse, its tracking may not move. For duties, VAT and the €2 handling fee per kind of product due since 1 November 2026, see [parcels held at customs](guide:customs).

**Not moving.** Peek keeps asking GOFO. When a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags that date ("No tracking update since Mon 12 Oct"), and past "Label created" it also shows "Parcels often go quiet on long flights, at customs or over a weekend." with a "Get help from GOFO France" link (changing after three weeks without news to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."). After 24 hours with only `Votre colis est en cours de préparation par l'expéditeur` or `Expédition en transit vers GOFO`, Peek says "The sender hasn’t handed it to GOFO France yet." GOFO asks you to contact it if nothing changes for more than five working days in France or the EU. See also [why tracking stops updating](guide:tracking-not-updating).

**Missed delivery.** After `Échec de la livraison, motif : Le destinataire n'est pas chez lui`, Peek shows "Delivery attempted", as it does when the driver couldn't reach you or your address, or you asked for another day; a failed attempt with any other reason shows as "Needs attention". GOFO makes up to three delivery attempts; if they fail, it keeps the parcel at its warehouse for 14 days: contact it within that time to arrange a new delivery, or the parcel goes back to the sender.

GOFO offers no pickup point, no change of delivery date and no return on request: to send back a parcel you no longer want, go through the shop. When you're out, the driver may also leave the parcel in your letterbox or with a neighbour: tell GOFO in advance if you don't want that. To change the address, use the form sent from cs@fr.gofo.com before the parcel is handed to the driver; if you didn't get it or the link has expired, contact GOFO quickly. See [missed deliveries](guide:missed-delivery) for what to check.

**Late.** Under EU consumer rules, a shop must deliver within 30 days unless you agreed on another time. If it doesn't, give it an extra, reasonable deadline; if that passes too, you can cancel the order and get your money back.

**Marked `Livré` but not there.** First look at the proof of delivery on GOFO's tracking page: it says where the parcel was left, sometimes with a photo (Peek shows no delivery photos). Check your letterbox, ask your neighbours or the building's caretaker, then report it to GOFO quickly; photos of the outside and entrance of your home or building can speed up its investigation but aren't required. The shop is responsible for delivering your order: it's up to the shop to contact the carrier and prove the parcel was delivered, and if it can't, to send the item again or refund you. More in [delivered but not received](guide:delivered-not-received).

**Damaged.** The shop is responsible for any damage from dispatch until you receive the parcel, even if it happened in transport. When you can, check the parcel in front of the driver. More in [damaged parcels](guide:damaged-parcel).

## GOFO France customer service

GOFO France's help page is on its French site, `gofo.com`, and Peek links to it as "Get help from GOFO France" when four days pass without a new scan past "Label created", before the parcel is out for delivery. As read on 18 December 2026, it gives recipients:

- **Phone:** **+33 9 70 70 90 65**, Monday to Friday 9:00 to 18:00, except public holidays;
- **Email:** **cs@fr.gofo.com**.

Contact GOFO about the delivery itself: proof of delivery, a new attempt, the address. For a late, lost or damaged order, start with the shop that sent it, since the shop answers for the delivery. Keep your `GFFR` or `CIFR` number and your order number at hand.

## Tracking a GOFO France parcel with Peek

[Peek](/) recognises `GFFR` (13 digits, or 14 digits passing its check digit) and `CIFR` (13 or 14 digits) numbers straight away. You can also paste a tracking link from GOFO's French tracking page on `gofo.com` or `gofoexpress.fr`. A `PK` reference works too: Peek asks GOFO France about it and names GOFO France once GOFO finds it; while GOFO doesn't know it yet, the parcel shows "Probably GOFO France" and "Waiting for GOFO France’s first scan", keeps its regular pace for 30 days on a parcel in a Peek account, and after a week without a scan Peek shows "GOFO France still doesn’t list it after a week. Check the number with the sender, or choose another carrier."

Peek can track `GFFR` or `CIFR` with 13 or 14 digits, or `PK` with 20 digits, at GOFO France; for any other number it says "GOFO France doesn’t issue numbers like this one". While GOFO France's own tracker answers, "Open the GOFO France website" opens the parcel on `gofo.com`.

While GOFO France's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day GOFO scans the parcel out for delivery, from 6 a.m. local time, those 10-minute checks speed up to every 2 minutes, slowing to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours.

After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), those 10-minute checks slow to hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the day the parcel is out for delivery while you have it open or its notifications on. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks every 6 hours, even out for delivery.

Peek shows the status, history with the place GOFO names for each scan, delivery time and those places on a map, and you can choose alerts for "Every scan", "Important steps" or "Delivery only". Where GOFO gives only a depot code or the country, the scan shows no place. GOFO gives each scan's local time. Times show in your device's time zone, and the history ends with "Times are in your time zone:" and its name.

Until GOFO lists a first scan on a parcel filed under GOFO France, Peek shows "Waiting for GOFO France" and keeps asking rather than calling the number unknown at once. If GOFO still doesn't know the number two days later and nothing else has answered for it, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link.

If GOFO lists the shipment but hasn't scanned it yet, it knows the number: Peek keeps checking and shows "Waiting for GOFO France", with no request to check the number. Peek shows GOFO's expected delivery date until the parcel is out for delivery, delivered, returned or at a pickup point; Peek shows no weight, delivery photos, recipient verification details or GOFO's notices. It can't contact GOFO or the shop for you.

## Questions about GOFO tracking

### What does "Expédition en transit vers GOFO" mean?

The parcel is on its way to GOFO, which hasn't received it yet. GOFO's own first scan comes next: `Arrivé au site de prise en charge` or `Votre colis a été pris en charge au centre de tri`. Until then, Peek shows the parcel as "Label created".

### Is GOFO legit?

Yes. GOFO FRANCE is a French SAS listed in INSEE's Sirene register under Siren 978 559 839, active since May 2023, with its head office in Marly-la-Ville (Val-d'Oise).

### Is GOFO the same as CIRRO Parcel?

In France, for tracking purposes, yes: Peek's carrier list gives GOFO France the other name CIRRO Parcel France. A tracker that says only "Cirro" may mean GOFO's French, Italian or Dutch network, or Cirro's own cross-border line, which hands parcels to national posts under their numbers.

### What can I do if my GOFO parcel is lost?

Contact the shop. Under EU rules it answers for the delivery until the parcel reaches you, so if it can't prove delivery, it must send the item again or refund you. More in [lost parcels](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – phone (+33 9 70 70 90 65), email (cs@fr.gofo.com), hours (Mon–Fri 9:00–18:00 excl. public holidays); FAQ (in French): delivery times, "En cours de livraison", no exact time, customs clearance, tracking not moving, 3 attempts, 14-day warehouse hold, letterbox or neighbour, no pickup point, date change or return, address form and expired link, proof of delivery, photos for investigation
- [GOFO France: Suivi](https://www.gofo.com/fr/tracking-results/) – French tracking portal
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 handling fee since 1 November 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, active since 26 May 2023, head office in Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – delivery within 30 days, extra deadline, damage until receipt
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – the shop proves delivery, checking the parcel on delivery
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – number shapes and check digit, PK references, links, French scan wordings and categories, CIRRO Parcel France, what Peek shows and omits
:::
