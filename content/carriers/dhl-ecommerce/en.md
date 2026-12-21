---
title: DHL eCommerce tracking: GM numbers, statuses and contacts
description: Track a DHL eCommerce parcel (formerly DHL Global Mail): the GM number, what each status means, who delivers it and who to ask when it stalls.
slug: dhl-ecommerce-tracking
published: 2026-10-11
updated: 2026-12-18
---

DHL eCommerce, formerly DHL Global Mail, is DHL's parcel division for online shops. It sorts your parcel at its own distribution centres, then hands it to a delivery company in your country: [USPS](carrier:usps) in the US, elsewhere the local post or another carrier. Track it with the number in the shop's shipping email on DHL eCommerce's Webtrack site, or paste it in the box above.

## DHL eCommerce tracking number format

DHL eCommerce numbers have at least ten characters and typically start with GM. Webtrack takes up to 10 numbers at once, separated by commas. No number at all? Ask the shop.

| Shape (invented) | What it is |
| --- | --- |
| `GM4829103756182947` | GM and 16 to 18 digits: the GM number, DHL eCommerce's usual shape. |
| `GM4829103756` | GM and 8 to 15 digits: a shorter GM number. |
| `9261482910375618294712` | 22 digits starting 9261 or 9361: the USPS number a US parcel carries once it's handed to USPS. |
| `7394028156342819` | 16 or 17 digits: another DHL eCommerce shape. |
| `0031482910375618294712365084912` | 0031 and 27 digits: another DHL eCommerce shape. |

Webtrack's "Delivery by" line names the last-mile carrier, whose own number may appear later.

Lookalikes: 16 digits can also be TNT's, Evri's, Canada Post's or Correos Express's, and a 9261 or 9361 number USPS's. A 14-digit number can belong to [DHL eCommerce UK](carrier:dhl-ecommerce-uk), a separate network with its own tracking, a `JVGL` number to [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), and [DHL Express](carrier:dhl-express) and [DHL Paket](carrier:dhl) use other shapes again. More in [tracking number formats](guide:tracking-number-formats).

## DHL eCommerce tracking statuses explained

Webtrack shows a one-line status (`En Route`, `Delivered`, `Exception`…) above a "Tracking History" of scans in capitals. The scans people see most, in the order a parcel meets them:

| DHL eCommerce says | What it means for you |
| --- | --- |
| `LABEL CREATED` | The shop has made the label. DHL eCommerce doesn't have the parcel yet. |
| `EN ROUTE TO DHL ECOMMERCE DISTRIBUTION CENTER OR AWAITING PROCESSING` | It's on its way to DHL, or still waiting at the shop. |
| `PACKAGE RECEIVED AT DHL ECOMMERCE DISTRIBUTION CENTER` | DHL eCommerce has it. |
| `PROCESSED` | It has been sorted at the distribution centre. |
| `DEPARTURE ORIGIN DHL ECOMMERCE FACILITY` | It has left the first DHL eCommerce facility. |
| `ARRIVAL DESTINATION DHL ECOMMERCE FACILITY` | It has reached the DHL eCommerce facility near you. |
| `CUSTOMS CLEARANCE` | It's in customs. |
| `TENDERED TO DELIVERY SERVICE PROVIDER, ALLOW 1-3 DAYS FOR UPDATES FOR PACKAGES WITHIN THE US` | It has been handed to the carrier that delivers it. For US parcels, updates can pause for up to 3 days. |
| `OUT FOR DELIVERY` | It's with the driver or mail carrier today. |
| `DELIVERY ATTEMPT FAILED` | Nobody could take it. Look for a notice from the delivering carrier. |
| `DELIVERED` | Delivered. |
| `RETURNED TO SENDER` | It's going back to the shop. |

US parcels also show USPS's scans after the handover, such as `ARRIVAL AT POST OFFICE`.

One scan confuses people. `Picked up at parcelshop` means the sender dropped it off at a shop. Nothing is waiting there for you.

## How DHL eCommerce delivers: USPS, local posts and missed parcels

Within the US, DHL eCommerce's Webtrack FAQ says USPS delivers the parcel at the time your mail usually comes. For international parcels, the "local delivery service provider" takes over, which "can be either the local post office or another delivery company".

So notices, pickup counters, holding times and redelivery follow that carrier's rules. DHL asks you to check your mailbox for the parcel or a notice, and to give any delivery instructions to USPS or the local carrier.

Changing the address: Webtrack's FAQ says that once a parcel leaves the shop, DHL eCommerce can't change it, so ask the shop.

## DHL eCommerce parcel delayed, lost or returned

**No scans yet.** Webtrack's FAQ says tracking events typically show up within 24 to 48 hours; if there are none after 48 hours, ask the shop. When Webtrack finds nothing, it suggests checking the number, then contacting the shop.

**No update for days.** Webtrack's FAQ names weather, holidays, customs, strikes and other events outside DHL's control. For US parcels, the handover scan itself allows 1 to 3 days for updates. See [why tracking stops updating](guide:tracking-not-updating).

**Not arrived.** If the parcel hasn't come by the end of the expected delivery window, Webtrack's FAQ says to contact the shop. In the EU, Your Europe adds that the trader is responsible for any damage until you receive the goods and should deliver within 30 days unless you agreed otherwise; if it doesn't, remind it and give it extra time, then you can end the contract and get a refund.

**Customs.** `CUSTOMS CLEARANCE` means the parcel is in customs. [Parcels held at customs](guide:customs) explains what you may pay.

**Returned.** `RETURNED TO SENDER` means it's going back to the shop: ask the shop for a refund or a new delivery.

## DHL eCommerce customer service and contact number

Ask the shop first, as Webtrack's FAQ advises. As read on 18 December 2026, Webtrack's "Contact Customer Service" page has a card for each country a parcel is sent from, among them:

- **United States and Canada** (parcels sent from the US or Canada): +1 317-554-5191, Monday to Friday 8 AM to 8 PM EST (Canada's card says 8 AM to 9 PM ET).
- **Germany:** the card sends you to [DHL's German customer service](https://www.dhl.de/de/privatkunden/hilfe-kundenservice.html), Monday to Sunday 7 AM to 8 PM.
- **Ireland:** 818 370050 (from within Ireland), Monday to Friday 8 AM to 6 PM.
- **Australia:** +61 37 0356818, Monday to Friday 8 AM to 6 PM.
- **France:** +33 1 80 14 63 32, Monday to Friday 8 AM to 6 PM.
- **Austria and Switzerland:** +49 228 92 95 95 95, Monday to Friday 9 AM to 6 PM (Austria's card says 8 AM).
- **United Kingdom:** the card lists DHL eCommerce UK's line, 024 7693 7770 (and WhatsApp +44 330 053 2583). See the [DHL eCommerce UK](carrier:dhl-ecommerce-uk) page.

Webtrack's "Contact Support" form says someone should be in touch "within 24-72 hours". Call costs aren't stated.

## Tracking a DHL eCommerce parcel with Peek

[Peek](/) names DHL eCommerce straight away ("Detected carrier") for `GM` and 16 to 18 digits (`GM4829103756182947`, invented). For a shorter `GM` number of 8 to 15 digits (`GM4829103756`, invented), Peek shows "Checking tracking services…" and asks DHL eCommerce together with the carriers that use numbers of the same length: [GLS Italy](carrier:gls-it) and [TNT Italy](carrier:tnt-it) for 8 digits, GLS Italy for 9, [La Poste](carrier:la-poste) for 11, [Colis Privé](carrier:colis-prive) for 10 or 15 digits when you look it up from France, and [Aramex Australia](carrier:aramex-au) or [Aramex New Zealand](carrier:aramex-nz) for 10 digits when you look it up from Australia or New Zealand (when Peek can't tell your country, Colis Privé and both Aramex networks are asked too; elsewhere, only as last resorts), and DHL eCommerce wins automatically if more than one answers. While none lists it yet, Peek shows "Probably DHL eCommerce" and "Waiting for DHL eCommerce’s first scan", keeps its regular pace for 30 days on a parcel in a Peek account, and after a week the parcel's page says "DHL eCommerce still doesn’t list it after a week. Check the number with the sender, or choose another carrier."

For `0031` and 27 digits (`0031482910375618294712365084912`, invented), Peek asks DHL eCommerce alone; while DHL eCommerce doesn't list it yet, Peek shows "Probably DHL eCommerce" and "Waiting for DHL eCommerce’s first scan", keeps its regular pace for 30 days on a parcel in a Peek account, and after a week the parcel's page says "DHL eCommerce still doesn’t list it after a week. Check the number with the sender, or choose another carrier." For shared shapes, Peek asks the likely carriers at the same time — [TNT](carrier:tnt) and DHL eCommerce for 16 digits (plus [Canada Post](carrier:canada-post) and [Correos Express](carrier:correos-express) when the last digit checks out; a number starting 17 or 18 goes to [Vinted Go](carrier:vinted-go) too when its last digit checks out, and to TNT only as a last resort), [Colis Privé](carrier:colis-prive) and DHL eCommerce for 17 digits when you look it up from France or Peek can't tell your country, and [Austrian Post](carrier:austrian-post) and DHL eCommerce for a 22-digit `9261` or `9361` number, then [USPS](carrier:usps) if neither knows it.

When only DHL eCommerce knows the number, Peek shows "DHL eCommerce has this parcel." If several carriers know it, Peek lists each marked "Knows this number" and you choose. Typing another 10- to 40-character number with at least one digit in the box on this page asks DHL eCommerce first when the number doesn't belong to another carrier by its shape. To pick DHL eCommerce yourself, tap "Change" (or "Change carrier" once added): Peek can track 10 to 40 letters and digits containing at least one digit at DHL eCommerce; for any other number it says "DHL eCommerce doesn’t issue numbers like this one". Tracking links from webtrack.dhlglobalmail.com and ecommerceportal.dhl.com that carry the number work too, as do dhl.com tracking links when the number has a DHL eCommerce shape.

Filed under DHL eCommerce before its first scan, a parcel shows "Waiting for DHL eCommerce". If DHL eCommerce still doesn't know the number two days later and nothing else answers for it, Peek says so and adds that a parcel from abroad can take days to show up. In a Peek account, the number is then checked again 3 and 7 days after it was added; checks stop after 14 days unless you refresh the parcel or open its link. After 24 hours at "Label created" with nothing past it, Peek says "The sender hasn’t handed it to DHL eCommerce yet."

Webtrack is asked first. When it doesn't list the parcel, Peek opens DHL's global tracking page on dhl.com, which takes longer and can fail when DHL blocks automated visits. You see the status, each scan with its town and country on a map, the expected delivery day when DHL gives one, the sender and the delivery time; from Webtrack, also the weight and the delivering carrier. While DHL eCommerce's own tracker answers, "Open the DHL eCommerce website" opens the parcel on dhl.com, or on the DHL eCommerce link you added it from. Times show in your device's time zone, and the history ends with "Times are in your time zone:" and its name. Peek leaves out your address, the shop's reference and the name of whoever signed. Scans keep DHL's US English wording, and every delivered scan shows as "Delivered".

When Webtrack names USPS, the parcel moves to USPS with its number once USPS shows a scan no older than DHL eCommerce's newest, and its page says "Delivery with USPS". While USPS has only the announcement of the parcel, with no scan of its own, it says "Announced to USPS, not received yet" instead. Peek does the same with other final carriers Webtrack names, such as [La Poste](carrier:la-poste), [Austrian Post](carrier:austrian-post), [Poczta Polska](carrier:poczta-polska), [Correos](carrier:correos-spain) or [Poste Italiane](carrier:poste-italiane). Parcels answered by DHL's global page aren't followed to a local post.

While DHL eCommerce's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day DHL eCommerce shows the parcel out for delivery, from 6 a.m. UTC, those 10-minute checks speed up to every 2 minutes (every 5 minutes after a check that had to open DHL's page in a browser), slowing to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours. After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), those 10-minute checks slow to hourly, and after seven days without news at "Label created", every 6 hours.

Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the day the parcel is out for delivery while you have it open or its notifications on. Once the parcel has moved to another carrier, that carrier's pace applies: with USPS, at most every 30 minutes (through tracking services too), and hourly after a failed check. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks every 6 hours, even out for delivery.

After four days without a scan on a parcel at "Label created", "Received by carrier" or "In transit", Peek flags it with that scan's day ("No tracking update since …"). Past "Label created", the parcel's page also shows "Parcels often go quiet on long flights, at customs or over a weekend." and a "Get help from DHL eCommerce" link (from USPS or the other final carrier once the parcel has moved to it); after three weeks without a new scan, that note reads "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Notifications can follow "Every scan", "Important steps" or "Delivery only". Peek can't contact DHL eCommerce or the shop for you.

## Questions about DHL eCommerce tracking

### Is DHL eCommerce the same as DHL Express?

No. DHL eCommerce is DHL's parcel division for online shops and usually leaves the final delivery to a local post or carrier. DHL Express has its own tracking, and Peek tracks the two as separate carriers.

### Is DHL eCommerce delivered by USPS?

Within the US, yes: DHL's Webtrack FAQ says USPS makes the final delivery. Abroad, the local post or another delivery company does.

### Why is there no DHL eCommerce tracking information yet?

Webtrack's FAQ says tracking events typically appear within 24 to 48 hours. If there are still none after 48 hours, contact the shop that sent the parcel.

### Is DHL eCommerce legit?

Yes. It's DHL's parcel division for online shops, formerly known as DHL Global Mail.

:::sources
- [DHL eCommerce: Webtrack tracking](https://webtrack.dhlecs.com/) – tracking site, status labels, details box, 10 numbers, no-result advice, contact form, email updates
- [DHL eCommerce: Webtrack Contact Customer Service](https://webtrack.dhlecs.com/support/customer-service) – country cards, phone numbers, hours, FAQ on tracking after 24 to 48 hours, USPS delivery, delays, missing parcels, address changes, instructions
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – trader responsible for damage until delivery, 30 days, extra time, refund
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formerly DHL Global Mail, number shapes and the USPS number, scan wordings and stages, DHL Express's own tracking, what Peek reads and shows
:::
