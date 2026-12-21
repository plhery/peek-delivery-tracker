---
title: Delivengo tracking: follow a La Poste parcel from France
description: Track a Delivengo parcel from France (La Poste export): …FR postal numbers, status meanings, local post hand-off (USPS, Royal Mail, Canada Post) and help.
slug: delivengo-tracking
published: 2026-10-12
updated: 2026-12-21
---

Delivengo is [La Poste](carrier:la-poste)'s export service for small parcels that shops send abroad from France. Your number has 13 characters and ends in `FR`: paste it in the box above, or on laposte.fr. La Poste carries the parcel out of France, then your own country's post takes it through customs and delivers it. At that point La Poste's history can go quiet, and your post's tracking takes over.

## Your Delivengo tracking number

Delivengo numbers are international postal numbers: two letters, nine digits and `FR`, such as `LD482910576FR` (invented).

**Where it comes from.** The shop gives it to you, usually in its shipping email. The MyDelivengo site, mydelivengo.laposte.fr, is the shop's account area, not a place for you to look it up. If you can't find the number, see [how to find your tracking number](guide:find-tracking-number).

**Numbers that look alike** (all invented):

| Shape | Whose it is |
| --- | --- |
| `LD482910576FR` | La Poste: Delivengo, Colissimo and other French postal items share this shape. |
| `LD482910576GB` | The same shape with another country's letters belongs to that country's post (here [Royal Mail](carrier:royal-mail)), not to Delivengo. |

Nothing in a `…FR` number tells Delivengo apart from any other La Poste item, and the tracking is the same. Numbers ending `FR` that start with `PZ`, `XR`, `XT`, `XU`, `XW` or `XY` belong to [Chronopost](carrier:chronopost) instead. The numbers carry a check digit, so one wrong digit makes the number invalid: copy it rather than typing it.

## Delivengo suivi: what the tracking says

La Poste's tracking answers Delivengo numbers like any other La Poste item. Peek sorts its scans into these stages:

| Stage in Peek | What La Poste's scan means |
| --- | --- |
| "Label created" | The shipment is announced: the shop has made the label, but La Poste doesn't have the parcel yet. |
| "Received by carrier" | La Poste has taken the parcel in charge. |
| "In transit" | The parcel is moving: through France, ready to leave France, or arrived in or moving through your country. |
| "At customs" | The parcel has entered customs. Once it is released, it goes back to "In transit". |
| "Delivered" | The parcel has been delivered. If it isn't there, see [delivered but not received](guide:delivered-not-received). |
| "Needs attention" | Something went wrong, such as damage, a refusal or a wrong address, or the parcel is being sent back to the shop. La Poste's scan can give the reason: an incorrect address, a pickup deadline that passed or import documents that weren't in order. |
| "Returned to sender" | The parcel is back with the shop. |

After export, the last scan from La Poste may be the parcel leaving France or arriving in your country.

## Delivery and missed deliveries

**Who delivers.** Your own country's postal service does the last mile, not La Poste.

**If you're out.** Your local post's rules apply, not La Poste's: how it lets you know, how long it keeps the parcel and whether it tries again. See [missed delivery](guide:missed-delivery).

**Customs.** Within the EU, from France to Ireland for example, there are no customs duties to pay: the EU says none are due when goods move from one EU country to another. Outside the EU, in the UK, the US, Canada or Australia, your country's rules apply; see [parcel held at customs](guide:customs).

## Delivengo parcel late, stuck or lost

The shop sent the parcel from its Delivengo account, so start with the shop.

**No update for days.** Once the parcel has left France, try the same number on your local post's site. If nothing moves there either, ask the shop. [Tracking that isn't updating](guide:tracking-not-updating) covers the usual reasons.

**Lost or damaged.** Ask the shop for a new parcel or a refund. If you live in the EU, Your Europe says the trader is responsible for any damage from dispatch until you receive the goods, and that if they haven't arrived within 30 days, or the agreed time, you should remind the trader and give it a reasonable extra time; if it still doesn't deliver, you can end the contract and be refunded. See [lost parcel](guide:lost-parcel).

**Returned.** A parcel that can't be delivered goes back to the shop. Ask the shop whether it will send it again. See [returned to sender](guide:returned-to-sender).

## Delivengo contact

- **The shop first.** It sent the parcel and has the Delivengo account.
- **La Poste.** As read on 21 December 2026 on [its parcel contact page](https://aide.laposte.fr/kb/fr/page/nous-contacter/l-envoi-ou-la-reception), call 36 31 from France (Monday to Friday 8:30 am to 7 pm, Saturday 8:30 am to 1 pm) or +33 810 821 821 from abroad (Monday to Friday 8:30 am to 7 pm French time, in French or English, €0.06 a minute plus the call). [Arcep](https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/la-resolution-des-litiges-postaux.html), France's postal regulator, says a complaint can also go through La Poste's website, by letter or to a postal contact point, and that the sender's and the recipient's rights are not quite the same.
- **Your local post** once the parcel is in your country, with the same number.

## Tracking a Delivengo parcel with Peek

[Peek](/) names La Poste / Colissimo as soon as you paste a valid `…FR` number. Delivengo parcels have the same tracking, so there's nothing to change. You see the status, the country of each scan and, when La Poste gives one, the expected delivery date, in your time zone. In English or German, Peek shows La Poste's own wording in that language for the scans it knows; the rest stay in French.

When La Poste gives the destination country, Peek also asks that country's post if it can, and follows the parcel there once the post shows newer progress. It can for every EU country, the UK, Switzerland, Norway, the US, Canada, Australia and Japan, among others.

## Questions about Delivengo tracking

### Is Delivengo the same as Colissimo?

No. Delivengo is La Poste's export service for small parcels from France, separate from Colissimo. Both use 13-character `…FR` numbers and La Poste's tracking on laposte.fr.

### Why has my Delivengo tracking stopped after leaving France?

Your country's post has the parcel from there, and La Poste's scans can stop. Try the same `…FR` number on your post's own site, or in Peek, which can follow it to many of them.

### Can I track a Delivengo parcel to the USA, UK, Canada or Australia?

Yes, with the same `…FR` number, on laposte.fr and in Peek. Once La Poste reports the destination country, Peek also checks [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [Canada Post](carrier:canada-post) or Australia Post.

:::sources
- [Universal Parcel Scraper: Delivengo](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/delivengo) – La Poste's export service, last mile by the destination post, quiet history after export, account area, no number rule of its own
- [Universal Parcel Scraper: La Poste](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/la-poste) – shared tracking, number shape and check digit, what each scan means
- [European Union: EU customs union in action](https://european-union.europa.eu/priorities-and-actions/actions-topic/customs_en) – no customs duties between EU countries
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – trader responsible for damage until delivery, missing delivery
- [La Poste: Besoin d'aide pour l'envoi ou la réception d'un courrier colis ?](https://aide.laposte.fr/kb/fr/page/nous-contacter/l-envoi-ou-la-reception) – 36 31 and the international line, their hours and cost
- [Arcep: La résolution des litiges postaux](https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/la-resolution-des-litiges-postaux.html) – complaints to La Poste: website, letter, postal contact point, sender and recipient rights
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads
:::
