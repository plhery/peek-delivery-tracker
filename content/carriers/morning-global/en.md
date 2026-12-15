---
title: Morning Global tracking: BR…MG numbers, statuses, contact
description: Track a Morning Global (MG) parcel: BR…MG numbers, status meanings like Handed Over for Delivery, local delivery partners and customer service contact.
slug: morning-global-tracking
published: 2026-11-02
updated: 2026-12-15
---

Morning Global (MG), founded in 1987, is the international division of Morning Express Group, a Hong Kong courier group shipping parcels for online shops and marketplaces across more than 220 destinations. It usually hands your parcel to a local partner in your country for final delivery. Paste the tracking number the shop gave you (such as a `BR…MG` number) in the box above, or enter it on Morning Global's [Trace & Track page](https://www.morninglobal.com/trace-track/).

## Morning Global tracking number: what it looks like

Morning Global publishes no number format. Peek's catalog knows one shape for it. With invented digits:

| Number | What it is |
| --- | --- |
| `BR482910573MG` | BR (or BS, as in `BS482910573MG`), nine digits and MG: a Morning Global number. The same layout fits postal numbers too, so Peek checks the number with Morning Global before naming it. |
| `BR48291057MG` | Only eight digits: not Morning Global's shape. Peek doesn't point to Morning Global. Check for a missing digit. |

Lower case, spaces and dashes don't matter in Peek. Morning Global's tracker takes up to 20 numbers at once, separated by commas.

**Where to find it.** In the shop's shipping email or on your order page. If you can't find it, see [how to find your tracking number](guide:find-tracking-number) and [tracking parcels from China](guide:tracking-from-china).

**A number in another shape.** Once you choose Morning Global, Peek asks its tracker about any number of 8 to 40 characters that mixes letters and digits.

**Two services.** Morning Global sells MG International Express (MGIE), which it runs itself, door to door, and the cheaper MG International Postal (MGIP), through postal hubs around the world. Between them, MGIE and MGIP cover more than 220 destinations and take parcels up to 30 kg.

## Morning Global tracking statuses explained

Morning Global's tracker lists the parcel's lines under `Shipment Journey`, each with a status, often a description, a date and time, and a place, often a country code with its clock's UTC offset, such as `CA (UTC-4)`. In the order a parcel usually meets them:

| Morning Global says | What it means for you | Peek shows |
| --- | --- | --- |
| `Order Created` | The shop has booked the shipment. Morning Global doesn't have the parcel yet. | "Label created" |
| `Collection` | Morning Global has collected the parcel from the shop. | "Received by carrier" |
| `Arrive Hub` | At a Morning Global hub. | "In transit" |
| `Depart Origin` | It left the hub where its journey starts. | "In transit" |
| `Depart Hub` | It left a hub (a line from Morning Global's former tracker page). | "In transit" |
| `Ready for Departure` | Ready to leave for your country. | "In transit" |
| `Flight Departure to Destination` | The flight to your country has left. | "In transit" |
| `Arrive Destination` | It has reached your country. Customs and the hand-over to the delivering partner still follow. | "In transit" |
| `Customs Clearance Begins` | Your country's customs have it. | "At customs" |
| `Customs Cleared` | Customs have let it through. | "In transit" |
| `Handed Over for Delivery` | Handed to the partner that delivers it in your country. It isn't out for delivery yet. | "In transit" |
| `Arrived at Sorting Center`, `Departed from Sorting Center` | Sorted at the delivery partner's sorting centre before the delivery round. | "In transit" |
| `Out for Delivery` | On the delivery run. | "Out for delivery" |
| `Delivered` | Delivered. | "Delivered" |

When a line's description says more than its status, Peek shows the status, a colon, then the description, without phone numbers. Wording that isn't on this list is read by Peek's general rules, or shown with no step of its own.

**Not found.** For a number it doesn't know, Morning Global's tracker answers `No shipment record was found for this tracking number.`

## Who delivers Morning Global parcels

With `Handed Over for Delivery`, Morning Global hands the parcel to the partner that delivers it in your country. Its website doesn't name its delivery partners, and its tracker doesn't name them to Peek. Its tracker shows no field for the partner's own tracking number: to rearrange a delivery, ask the shop or Morning Global's support for it.

**Its own teams.** Morning Global lists the UK and the US among its self-operated locations, with regional headquarters in London and Los Angeles. Canada is among its key locations, beside the US; Australia is in its partner network.

**Delivery attempts and pickup.** Morning Global publishes no rules for delivery attempts, notice cards or pickup points: they're the delivering partner's. See [missed delivery](guide:missed-delivery) and [uncollected parcels](guide:uncollected-parcel).

**Customs in the EU (Ireland).** Goods bought online from outside the EU carry a €3 customs duty per item on parcels worth up to €150, since 1 July 2026, and a €2 Union handling fee per item, whatever the value, since 1 November 2026, plus import VAT unless it was collected at checkout through IOSS. The €3 duty applies until 1 July 2028. An item is the goods sharing a tariff classification, description and, where required, origin. On 22 October 2026, Morning Global told the shops that ship with it that from 1 November a EUR 2 Customs Handling Fee is charged for each customs declaration line, whatever the parcel's value, plus VAT on the fee where the destination country requires it. Its notice doesn't say whether shops pass the fee on to you. In the UK, the US, Canada and Australia, what you owe depends on your country: see [parcels held at customs](guide:customs).

**Customs documents.** When customs need an ID copy, an invoice or another document, Morning Global's site has an Upload Clearance Documents form, which asks for the tracking number. Use it only on morninglobal.com: a text asking you to pay or send ID through another link may be a scam (see [delivery scam texts](guide:delivery-scam-texts)).

**Delays.** Morning Global posts delay notices on its News page. On 30 October 2026 it warned that industrial action in Australia could delay MGIP parcels there by about 2 to 3 business days.

## Morning Global parcel not updating, lost or returned

Morning Global's customers are the shops that book it. For a late, lost, damaged or returned parcel, contact the shop or the marketplace first.

**Not found yet.** If Peek doesn't know the carrier yet but the number is in Morning Global's BR…MG shape, Peek says "Probably Morning Global" and shows "Waiting for Morning Global’s first scan" while it keeps asking. A BR…MG number that also passes the check digit postal numbers carry gets neither: Peek asks Chronopost and Morning Global, and names the one that knows the number. For a parcel already filed under Morning Global, it shows "Waiting for Morning Global". If nothing comes after a week, check the number with the shop.

**Stuck at `Order Created`.** The shop has booked the shipment but hasn't handed the parcel over yet. Ask the shop when it will.

**At customs.** `Customs Clearance Begins` means your country's customs have the parcel. If you're asked to pay, see [parcels held at customs](guide:customs); if it stays there long, tell the shop.

**No update for days.** After four days without a new line while the parcel is on "Label created", "Received by carrier" or "In transit" (not "At customs"), Peek flags it with the day of its latest line ("No tracking update since Mon 12 Oct"). On "Received by carrier" or "In transit", it also notes that parcels often go quiet on long flights, at customs or over a weekend (after three weeks, it says to ask the seller instead) and adds a "Get help from Morning Global" link to Morning Global's contact page. A parcel still on "Label created" gets neither note nor link: after 24 hours with no handover scan, Peek says "The sender hasn’t handed it to Morning Global yet." After `Handed Over for Delivery`, ask for the delivering partner's number. See [why tracking stops updating](guide:tracking-not-updating).

**Lost or damaged.** Act fast. Morning Global's terms give its customer, the shop, 30 days from the day Morning Global accepted the parcel to report a claim, and 90 days to send the documents. They cap compensation at the parcel's declared value, at most US$50 a parcel, when Morning Global was at fault. Ask the shop for a refund or a new parcel. See [lost parcels](guide:lost-parcel) and [damaged parcels](guide:damaged-parcel).

**Wrong address or refused.** Morning Global's terms count a delivery that fails because of a wrong or incomplete address, nobody answering, or a refusal as a completed order for the shop. Check your address with the shop. If the parcel goes back, see [returned to sender](guide:returned-to-sender).

**Delivered, but nothing came.** Check where it was left and ask neighbours. Morning Global's tracker can show who signed under `Signed By`, which Peek leaves out. Then tell the shop. See [delivered but not received](guide:delivered-not-received).

## Morning Global customer service and contact

As read on Morning Global's [Contact page](https://www.morninglobal.com/contact/) on 15 December 2026, for shipment enquiries:

- **United States**: cs.mgus@morninglobal.com, +1 888 981 8688.
- **United Kingdom**: cs.mgeu@morninglobal.com, +44 20 7019 9035.
- **Hong Kong and Macao** (Hong Kong is its global headquarters): cs.mghk@morninglobal.com, +852 3669 6360.
- **Other regional teams**: mainland China, India, Italy, the Philippines and Singapore each have their own address on the same page.
- **Elsewhere**: cs.mgworldwide@morninglobal.com, Morning Global's worldwide team, also on WhatsApp at +1 (479) 777 3307 or through a QR code on the same page.
- **Online form**: on the same page, with your name, email and a message.

Morning Global gives no opening hours. Its tracker asks you to give your tracking number when you contact support. About your order itself, ask the shop first: it booked Morning Global, not you.

## Track a Morning Global parcel with Peek

[Peek](/) doesn't name Morning Global from a BR…MG or BS…MG number alone. Paste it all the same: Peek follows more than 5,500 carriers. It checks the number ("Checking tracking services…") and says "Morning Global has this parcel." when Morning Global's tracker knows it. A www.morninglobal.com tracking link with `tracking_number=` or `ydh=` files the parcel under Morning Global at once ("Detected carrier"). If Peek doesn't find it, tap "Change" and pick Morning Global under "Fits this number" or "All carriers", or use "Change carrier" on a parcel you've already added.

Peek reads Morning Global's own tracker by the number alone, with no postcode. It shows the status, each line with its place, the destination country and the delivery time. It reads a line's time on the UTC offset given beside the country, a line without one on the clock of its place, a neighbouring line's or Hong Kong's, and shows every time in your device's time zone; on peektracker.com and in the iPhone and Android apps, the history ends with "Times are in your time zone:" and the zone's name. It leaves out the origin, the `Estimated Delivery`, the weight, the pieces, the `Reference` and the `Signed By` field, so it shows no expected delivery date. When the result comes from Morning Global's own site, "Open the Morning Global website" opens the parcel on morninglobal.com (or on the Morning Global link you added it from); while only a tracking service has answered, the link opens that service's site instead.

As Morning Global names no delivering partner, Peek follows the parcel on Morning Global's tracker to the end, even when a `BR…MG` number also passes the check digit postal numbers carry: it doesn't ask your country's post about it.

Peek checks at most once an hour, out for delivery too, and waits 2 hours after a failed check; a manual refresh waits the same. After seven days without news at "Label created", it checks every 6 hours. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks it every 6 hours, even out for delivery. It can notify you of "Every scan", "Important steps" or "Delivery only": "Important steps" covers `Customs Clearance Begins`, `Out for Delivery` and `Delivered`. It can't contact Morning Global or the shop for you.

## Questions about Morning Global tracking

### Is Morning Global a legitimate courier?

Yes. Morning Global, founded in 1987, is the international division of Morning Express Group, a Hong Kong courier group, with its global headquarters in Hong Kong and its own operations in 14 countries, it says. It ships for brands, retailers and marketplaces.

### How do I track a Morning Global (BR…MG) parcel?

Paste the tracking number the shop gave you in the box above, or type it on Morning Global's Trace & Track page (which takes up to 20 numbers at once, separated by commas). If Peek doesn't recognise a different format automatically, tap "Change" and choose Morning Global.

### What does "Handed Over for Delivery" mean on Morning Global?

Morning Global has handed the parcel to the partner that delivers it in your country, after customs. It isn't on a delivery van yet: `Out for Delivery` follows, sometimes after lines from the partner's sorting centre.

### Who delivers Morning Global parcels in the US, UK, Canada or Australia?

Morning Global lists the UK and the US among its self-operated locations (with regional headquarters in London and Los Angeles), Canada among its key locations and Australia in its partner network, though its website and tracker do not name the individual delivery partner. Ask the shop or Morning Global's support for that partner's number.

### How do I contact Morning Global customer service?

Email cs.mgus@morninglobal.com (+1 888 981 8688) in the US, cs.mgeu@morninglobal.com (+44 20 7019 9035) in the UK, cs.mghk@morninglobal.com (+852 3669 6360) in Hong Kong and Macao, or cs.mgworldwide@morninglobal.com (WhatsApp +1 (479) 777 3307) elsewhere, with your tracking number. About your order, ask the shop first.

:::sources
- [Morning Global: Trace & Track](https://www.morninglobal.com/trace-track/) – tracker, up to 20 numbers, Shipment Journey, Estimated Delivery, Reference, Signed By, not-found message, support with the tracking number
- [Morning Global: Home](https://www.morninglobal.com/) – founded 1987, Asia-based, 14 self-operated countries, news notices
- [Morning Global: About Us](https://www.morninglobal.com/about-us/) – international division of Morning Express Group, Hong Kong, brands, retailers and marketplaces
- [Morning Global: Services](https://www.morninglobal.com/services/) – MGIE and MGIP, more than 220 destinations, up to 30 kg
- [Morning Global: Global Network](https://www.morninglobal.com/global-network/) – self-operated locations (UK, USA), partner networks (Australia), United States & Canada
- [Morning Global: Contact](https://www.morninglobal.com/contact/) – regional teams' mailboxes and phones, worldwide team and its WhatsApp number, form, global and regional headquarters, offices across mainland China
- [Morning Global: Upload Clearance Documents](https://www.morninglobal.com/upload-clearance-documents/) – customs documents form
- [Morning Global: Terms and Conditions (Privacy Policy page)](https://www.morninglobal.com/privacy-policy/) – failed deliveries, claim deadlines, US$50 cap
- [Morning Global: EUR 2 Customs Handling Fee for EU-bound B2C Shipments](https://www.morninglobal.com/morning-global-service-update-introduction-of-eur-2-customs-handling-fee-for-eu-bound-b2c-shipments-from-1-november-2026/) – EUR 2 per declaration line since 1 November 2026, VAT on the fee
- [Morning Global: Extended Transit Times in Australia](https://www.morninglobal.com/morning-global-service-impact-notice-extended-transit-times-in-australia-due-to-industrial-action/) – MGIP delays of about 2 to 3 business days
- [Morning Global: News](https://www.morninglobal.com/news/) – service notices
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 duty since 1 July 2026, €2 Union handling fee since 1 November 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per item whatever the value, what an item is
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – number shape and links, status wordings and their steps, places and clocks, what Peek reads and leaves out, no delivery partner, no hand-off to a post
:::
