---
title: Delivengo tracking: follow a La Poste parcel from France
description: Track a Delivengo parcel from France (La Poste export): …FR postal numbers, status meanings, local post hand-off (USPS, Royal Mail, Canada Post) and help.
slug: delivengo-tracking
published: 2026-10-12
updated: 2026-12-21
---

Delivengo is [La Poste](carrier:la-poste)'s international export service for small parcels shipped from France under a standard 13-character `…FR` postal number (such as `LD482910576FR`, invented). Paste the number from your French seller in the box above (or track it on laposte.fr — MyDelivengo is for senders only): La Poste carries the parcel out of France, then your national post handles customs and last-mile delivery.

## Your Delivengo tracking number

Delivengo numbers are international postal numbers: two letters, nine digits and `FR`, such as `LD482910576FR` (invented).

**Where it comes from.** The shop gives it to you, usually in its shipping email. The MyDelivengo site, mydelivengo.laposte.fr, is the shop's account area, not a place for you to look it up. If you can't find the number, see [how to find your tracking number](guide:find-tracking-number).

**Numbers that look alike** (all invented):

| Shape | Whose it is |
| --- | --- |
| `LD482910576FR` | La Poste: Delivengo, Colissimo and other French postal items share this shape. |
| `LD482910576GB` | The same shape with another country's letters belongs to that country's post (here [Royal Mail](carrier:royal-mail)), not to Delivengo. |

The last two letters say which post issued the number. Nothing in a `…FR` number tells Delivengo apart from any other La Poste item, and that doesn't matter: the tracking is the same. Numbers ending `FR` that start with `PZ`, `XR`, `XT`, `XU`, `XW` or `XY` belong to [Chronopost](carrier:chronopost) rather than La Poste. The numbers carry a check digit, so one wrong digit makes the number invalid, and Peek doesn't recognise it. Copy the number rather than typing it.

## Delivengo suivi: what the tracking says

La Poste's tracking answers Delivengo numbers like any other La Poste item. Peek puts each of its scans in a stage; here is what La Poste's scan behind each of these stages means:

| Stage in Peek | What La Poste's scan means |
| --- | --- |
| "Label created" | The shipment is announced: the shop has made the label, but La Poste doesn't have the parcel yet. |
| "Received by carrier" | La Poste has taken the parcel in charge. |
| "In transit" | The parcel is moving: through France, ready to leave France, or arrived in or moving through your country. |
| "At customs" | The parcel has entered customs. Once it is released, it goes back to "In transit". |
| "Delivered" | The parcel has been delivered. If it isn't there, see [delivered but not received](guide:delivered-not-received). |
| "Needs attention" | Something went wrong, such as damage, a refusal or a wrong address, or the parcel is being sent back to the shop. La Poste's scan can give the reason: an incorrect address, a pickup deadline that passed or import documents that weren't in order. |
| "Returned to sender" | The parcel is back with the shop. |

After export, the post in your country does the last mile, and La Poste's history can go quiet: the last scan you see may be the parcel leaving France or arriving in your country.

## Delivery and missed deliveries

**Who delivers.** Your own country's postal service does the last mile, not La Poste.

**If you're out.** Your local post's rules apply, not La Poste's: how it lets you know, how long it keeps the parcel and whether it tries again. See [missed delivery](guide:missed-delivery).

**Customs.** Within the EU, from France to Ireland for example, there are no customs duties to pay: the EU says none are due when goods move from one EU country to another. Outside the EU, in the UK, the US, Canada or Australia, your country's rules apply; see [parcel held at customs](guide:customs).

## Delivengo parcel late, stuck or lost

The shop sent the parcel from its Delivengo account, so start with the shop.

**No update for days.** After export, La Poste's history can go quiet while your local post does the last mile. Peek can also follow some countries' posts (see below). If nothing moves, ask the shop. [Tracking that isn't updating](guide:tracking-not-updating) covers the usual reasons.

**Lost or damaged.** Ask the shop for a new parcel or a refund. If you live in the EU, Your Europe says the trader is responsible for any damage from dispatch until you receive the goods, and that if they haven't arrived within 30 days, or the agreed time, you should remind the trader and give it a reasonable extra time; if it still doesn't deliver, you can end the contract and be refunded. See [lost parcel](guide:lost-parcel).

**Returned.** A parcel that can't be delivered goes back to the shop: Peek shows "Needs attention" while it travels back, then "Returned to sender". Ask the shop whether it will send it again. See [returned to sender](guide:returned-to-sender).

## Delivengo contact

- **The shop first.** It sent the parcel and has the Delivengo account.
- **La Poste, for a complaint.** As read on 21 December 2026 on [Arcep's postal dispute page](https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/la-resolution-des-litiges-postaux.html), a complaint can reach La Poste by phone on 36 31 (Monday to Friday 8:30 am to 7 pm, Saturday 8:30 am to 1 pm) or +33 810 821 821 (Monday to Friday 8 am to 7 pm), on its website, by letter or at a postal contact point. Arcep notes that the sender's and the recipient's rights are not quite the same, and doesn't say whether these channels handle Delivengo parcels.
- **Your local post** once the parcel is in your country, with the same number.

## Tracking a Delivengo parcel with Peek

[Peek](/) has no Delivengo connection of its own: it tracks these parcels through La Poste's tracking, like any La Poste or Colissimo item. Paste a valid `…FR` postal number (other than `PZ`, `XR`, `XT`, `XU`, `XW` or `XY`, which go straight to [Chronopost](carrier:chronopost)) and Peek names "La Poste / Colissimo" at once; you can pick "Delivengo" with "Change", and the tracking is the same. A `laposte.fr` tracking link that carries the number goes straight to "La Poste / Colissimo" too. Peek accepts only supported 13-, 14- or 15-character La Poste numbers here; for any other number it says "Delivengo doesn’t issue numbers like this one" (or "La Poste / Colissimo doesn’t issue numbers like this one").

Peek shows what La Poste publishes: the status, the history with the country of each scan and the expected delivery when La Poste gives one. It leaves out your name and address. Statuses appear in La Poste's French, except a few common ones, such as delivered, which are shown in your language. Scan times in France are read on Paris time and partner scans abroad on that country's clock when settled, shown in your device's time zone ("Times are in your time zone:" and its name at the end of the history). While La Poste's own tracker answers, "Open the La Poste / Colissimo website" (or "Open the Delivengo website" if you picked Delivengo) opens the parcel on `laposte.fr`.

When La Poste gives the destination country, Peek can also ask the post it follows there, and switches to it once it shows newer progress. It does so for every EU country, the UK, Switzerland, Norway, the US, Canada, Australia and Japan, among others. La Poste's history can still go quiet after export, so the last leg doesn't always show.

While La Poste's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day La Poste shows the parcel out for delivery, from 6 a.m. local time, those 10-minute checks speed up to every 2 minutes, slowing to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. Once the destination post takes over, Peek follows that post's pace. Through tracking services alone, it checks hourly, every 3 hours once the newest scan is a day old, and up to every 15 minutes on the day the parcel is out for delivery while you have it open or its notifications on.

After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), Peek checks hourly, and every 6 hours after seven days without news at "Label created". When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery.

After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to La Poste / Colissimo yet." (or "Delivengo" if you picked Delivengo). When a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags that date ("No tracking update since Mon 12 Oct"), and past "Label created" it also shows "Parcels often go quiet on long flights, at customs or over a weekend." with a "Get help from La Poste / Colissimo" (or "Get help from Delivengo") link, changing after three weeks without news to "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Its notifications can cover "Every scan", "Important steps" or "Delivery only".

## Questions about Delivengo tracking

### What is Delivengo and is it the same as Colissimo?

Delivengo is La Poste's export service for small international parcels from France, distinct from Colissimo, though both use 13-character `…FR` postal numbers and share La Poste's tracking on laposte.fr.

### Why has my Delivengo tracking stopped after leaving France?

Once your parcel exits France, your destination country's national post takes over the last mile and La Poste's feed can go quiet. Try the same `…FR` number on your local post's site (once La Poste gives the destination country, Peek also queries EU, UK, US, Canada, Australia, Swiss, Norwegian and Japanese posts automatically).

### Can I track a Delivengo parcel to the USA, UK, Canada or Australia?

Yes, using the same `…FR` tracking number on laposte.fr and in Peek. Once La Poste reports the destination country, Peek also checks [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [Canada Post](carrier:canada-post) or Australia Post and switches when newer progress appears.

### Do I pay customs duties on a Delivengo parcel from France?

No customs duties apply between EU member states (for example France to Ireland). Outside the EU — including the UK, US, Canada and Australia — your local customs rules apply.

### Who do I contact if a Delivengo parcel is late, lost or returned?

Contact the French shop first (it holds the Delivengo account, and under EU rules traders answer for delivery and damage until receipt). Once in your country, you can also check with your local post using the same `…FR` number, or reach La Poste on 36 31 or +33 810 821 821.

:::sources
- [Universal Parcel Scraper: Delivengo](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/delivengo) – La Poste's export service, last mile by the destination post, quiet history after export, account area, no number rule of its own
- [Universal Parcel Scraper: La Poste](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/la-poste) – shared tracking, number shape and check digit, what each scan means
- [European Union: EU customs union in action](https://european-union.europa.eu/priorities-and-actions/actions-topic/customs_en) – no customs duties between EU countries
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – trader responsible for damage until delivery, missing delivery
- [Arcep: La résolution des litiges postaux](https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/la-resolution-des-litiges-postaux.html) – complaints to La Poste: phone lines, hours, website, letter, postal contact point, sender and recipient rights
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – what Peek reads
:::
