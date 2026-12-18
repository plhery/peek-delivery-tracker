---
title: BH Pošta tracking: Bosnia S10 numbers, statuses and help
description: Track a BH Pošta (JP BH POŠTA Sarajevo) parcel to or from Bosnia and Herzegovina: BA S10 codes, Bosnian statuses, delivery standards, customs and call 1312.
slug: bh-posta-tracking
published: 2026-11-28
updated: 2026-12-18
---

Track a BH Pošta (JP BH POŠTA d.o.o. Sarajevo) parcel sent to or from Bosnia and Herzegovina by pasting its 13-character UPU S10 tracking code into the box above. Headquartered in Sarajevo, JP BH Pošta is one of Bosnia and Herzegovina's public postal operators, handling domestic and international letters, parcels up to 31.5 kg, BH PostExpress, EMS and PostPak cash-on-delivery across Bosnia and Herzegovina, Serbia and Montenegro. You can check an item on [posta.ba/pracenje-posiljaka/](https://www.posta.ba/pracenje-posiljaka/) or follow it in Peek with automatic updates.

## BH Pošta tracking number: what it looks like

BH Pošta tracks registered mail, parcels and EMS items using standard 13-character Universal Postal Union (UPU) S10 codes: two service letters, nine digits (including a check digit) and the two-letter origin country code (`BA` for items posted in Bosnia and Herzegovina). With invented digits:

| Number | What it is |
| --- | --- |
| `RR482917367BA` | Registered mail (`R`) posted in Bosnia and Herzegovina (`BA`), with valid check digit `7`. Peek asks BH Pošta together with Pošte Srpske (and [Chronopost](carrier:chronopost) when you look it up from France). |
| `CP482917367BA` | Parcel (`C`) posted in Bosnia and Herzegovina (`BA`), with valid check digit `7`. Peek asks BH Pošta together with Pošte Srpske (and [Chronopost](carrier:chronopost) when you look it up from France). |
| `RR482917360BA` | Invalid check digit (`0` instead of `7`): check your receipt or dispatch email for a mistyped digit. |
| Inbound foreign 13-character postal code (e.g. ending in `DE`, `CN`, `US`) | International mail sent **to** Bosnia and Herzegovina keeps the sending post's country suffix; BH Pošta's tracker also scans inbound postal codes once they arrive in Bosnia and Herzegovina. |

Spaces, dashes and lower case don't matter when you paste the code into Peek.

**Where to find it.** The sending post office prints the 13-character barcode on the posting receipt (`potvrda o prijemu pošiljke`), or an overseas seller emails it upon dispatch. If you don't have a code yet, see [how to find your tracking number](guide:find-tracking-number) and [tracking number formats](guide:tracking-number-formats).

## BH Pošta tracking statuses explained

BH Pošta's web tracker (`bhpwebout.posta.ba/trackwebapp/`) publishes scan descriptions in Bosnian alongside the postal office and country. Peek keeps the original Bosnian wording and maps each scan to a standard stage:

| BH Pošta shows | What it means for you | Peek shows |
| --- | --- | --- |
| `Prijem pošiljke od korisnika` / `Prijem pošiljke u pošti` | Accepted from the sender at a BH Pošta post office. | "Received by carrier" |
| `Ubacivanje pošiljke u vreću - Izvoz` | Placed into an outbound mail bag for international export. | "In transit" |
| `Otprema pošiljke u inostranstvo (EDI poruka )` | Dispatched abroad with electronic EDI pre-advice sent to the destination post. | "In transit" |
| `Prispijeće pošiljke u izmjeničnu poštu - Uvoz` | Inbound international item arrived at the Bosnian office of exchange. | "In transit" |
| `Otprema paketa na carinu - Uvoz` | Inbound parcel submitted to Bosnian customs inspection. | "At customs" |
| `Vraćanje pošiljke sa carine - Uvoz` | Returned from customs after clearance to continue toward delivery. | "In transit" |
| `Otprema pošiljke u uvozu prema: …` | Forwarded from import sorting toward your local delivery post office. | "In transit" |
| `Prispijeće pošiljke u dostavnu poštu - Uvoz` | Arrived at the local post office responsible for delivering to your address. | "In transit" |
| `Otprema pošiljke` / `Prispijeće pošiljke` / `Prispijeće pošiljke Brza pošta od Pošta Srpske` | Moving domestically between BH Pošta centres (or received from Pošte Srpske). | "In transit" |
| `Na dostavi` | Out for delivery with the local postal carrier today. | "Out for delivery" |
| `Pošiljka uručena` | Delivered to the recipient. | "Delivered" |

**Times.** BH Pošta prints local office timestamps (`dd.MM.yyyy HH:mm:ss`) without a UTC offset. Peek dates each scan on its local clock (or Sarajevo time) and shows times in your device's time zone, and the history ends with "Times are in your time zone:" and its name.

## Delivery times, parcel limits, customs and claims

According to BH Pošta's [Parcel Services](https://www.posta.ba/paketske-usluge/), [Customs Information](https://www.posta.ba/carinske-informacije/) and [Complaints & Claims](https://www.posta.ba/reklamacije-i-prigovori/) pages:

- **Domestic parcel delivery standards:** Within the same postal centre (canton), **1 working day** for priority/urgent parcels and **3 working days** for standard parcels; between cantons or to Bosnia's other public postal operators (Hrvatska pošta Mostar and Pošte Srpske), **2 working days** for priority/urgent parcels and **4 working days** for standard parcels (excluding the posting day, non-working days and customs clearance). International transit standards are indicative rather than guaranteed.
- **Size, weight and value rules:** Parcels can weigh up to **31.5 kg**, with maximum length **1,500 mm** and length + girth up to **3,000 mm** (minimum address face `90 × 140 mm`). Domestic parcels must declare a value (ordinary parcel up to `100.00 KM`; insured `vrijednosni paket` above `100.00 KM`, up to `10,000.00 KM`). Poste restante items are held at the destination post office for **30 days**.
- **Recipient requests:** Before delivery, recipients can submit a written request at their delivering post office (with ID) to hold a parcel at the post office (up to 30 days), forward it to a new address, or arrange redelivery after a missed delivery notice.
- **Bosnia & Herzegovina customs warnings:** BH Pošta's customs page specifically highlights that imported personal parcels containing **products of animal origin** — commonly online orders of **protein powders, fish oil / omega-3 capsules and collagen supplements** — are subject to veterinary/health inspection and quantity limits (such as 0.5 kg, 1 kg or 2 kg under BiH Official Gazette `90/17`, Annex IV). Non-compliant shipments are returned to the origin country or destroyed. See [parcels held at customs](guide:customs).
- **Inquiries & damage claims (`Potražnica`):** Only receipted items can be claimed. The **sender** may file a written inquiry (`P-105` / `CN 08`) within **6 months** of posting for non-delivery or delay. The **recipient** must report damage or missing contents **immediately upon delivery** (or by the next working day with proof it did not occur after delivery) so the post office draws up a damage report (`Zapisnik o neispravnosti pošiljke`). BH Pošta must issue a written decision within **30 days** (domestic) or **60 days** (international), after which compensation (`P-112`) can be requested within 30 days.

## BH Pošta parcel stuck, delayed or missing

- **Empty result on BH Pošta's tracker.** BH Pošta returns an empty table both when it has no record for a code yet and before its first postal scan. Check again later or verify the 13-character code with the sender.
- **Held on `Otprema paketa na carinu - Uvoz`.** Customs inspection times do not count toward postal transit standards; watch for a post-office notice requesting invoices or customs documentation. See [why tracking stops updating](guide:tracking-not-updating).
- **Damaged or missing item.** Report visible damage immediately upon handover at the door or post office counter; for lost online purchases, ask the seller to open a postal inquiry (`CN 08` / `P-105`) with their originating post. See [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel) and [lost parcels](guide:lost-parcel).

## BH Pošta contact number and customer service

As read on 18 December 2026, BH Pošta's [Contact](https://www.posta.ba/contact/) and [Complaints](https://www.posta.ba/reklamacije-i-prigovori/) pages list:

- **Customer Centre (within Bosnia and Herzegovina):** `1312` (telegram service: `1202`).
- **Regional Postal Centres (from abroad, replace leading `0` with `+387`):** Main Postal Centre Sarajevo `033 723 440` (`gpc@posta.ba`), CP Sarajevo `033 723 401`, Bihać `037 229 201`, Travnik `030 547 102`, Zenica `032 448 101`, Tuzla `035 308 101`, Mostar `036 511 511`, Goražde `038 241 187`.
- **Email & contact form:** `bhpostexpress@posta.ba` (complaints/express), `postanski@posta.ba` (postal traffic sector), and online contact form at [posta.ba/contact/](https://www.posta.ba/contact/).
- **Official tracker:** [posta.ba/pracenje-posiljaka/](https://www.posta.ba/pracenje-posiljaka/).
- **Headquarters:** JP BH POŠTA d.o.o. Sarajevo, Obala Kulina bana 8, 71000 Sarajevo, Bosnia and Herzegovina.

## Track a BH Pošta parcel with Peek

- **A `BA` 13-character postal code:** Paste your 13-character code (for example `RR482917367BA` or `CP482917367BA`, both invented) into [Peek](/). A code starting with `PZ`, `XR`, `XT`, `XU`, `XW` or `XY` and ending in `BA` is named [Chronopost](carrier:chronopost) straight away; for other valid `BA` codes, Peek shows "Checking tracking services…" and asks BH Pošta together with Pošte Srpske (plus [Chronopost](carrier:chronopost) when you look it up from France; outside France, Chronopost is asked only as a last resort), showing "BH Pošta has this parcel." once BH Pošta lists scans. With a wrong check digit, Peek says "This number’s check digit doesn’t add up."
- **An inbound foreign 13-character postal code:** Paste it as usual — Peek follows international postal transfers automatically, or you can tap "Change" (or "Change carrier" once added) and choose BH Pošta once the parcel enters Bosnia and Herzegovina. Peek can track only valid 13-character postal codes at BH Pošta; for any other number it says "BH Pošta doesn’t issue numbers like this one". Peek has no dedicated BH Pošta link pattern, though a link carrying a valid 13-character postal code still fills in that number — otherwise paste the code alone.

Peek reads BH Pošta's tracking web app directly and shows the stage ("Received by carrier", "In transit", "At customs", "Out for delivery", "Delivered") and every dated Bosnian scan with its postal office and country. Times are dated on each scan's local clock (or Sarajevo time) and shown in your device's time zone, and the history ends with "Times are in your time zone:" and its name. Peek shows no expected delivery date, weight, pickup point or proof of delivery, and while BH Pošta's tracker answers there is no "Open the BH Pošta website" button — you can look up directly at [posta.ba/pracenje-posiljaka/](https://www.posta.ba/pracenje-posiljaka/). When BH Pošta's table is empty, Peek falls back to tracking services.

Filed under BH Pošta before its first scan, a parcel shows "Waiting for BH Pošta". If BH Pošta still doesn't know the number two days later and nothing else answers for it, Peek shows "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.", checking daily, and then weekly once a week has passed since you added it.

While BH Pošta's own tracker answers, Peek checks up to every 10 minutes while you have the parcel open in Peek or on its delivery day with notifications on, and hourly otherwise. On the day BH Pošta shows the parcel out for delivery, from 6 a.m. Sarajevo time, those 10-minute checks speed up to every 2 minutes, slowing to every 5 minutes once Peek has stored no new scan for 4 hours, and to the regular pace after 8 hours.

After two days without news (12 hours while the parcel still shows "Label created" or "Received by carrier"), those 10-minute checks slow to hourly, and every 6 hours after seven days without news at "Label created". Through tracking services alone, Peek checks hourly, every 3 hours after a quiet day, and up to every 15 minutes on the day the parcel is out for delivery. When the parcel's notifications are off and nobody has opened Peek or its link for an hour, Peek checks every 6 hours, even out for delivery.

If a parcel on "Label created", "Received by carrier" or "In transit" goes four days without a new scan, Peek flags the last scan's date — such as "No tracking update since Mon 12 Oct". Past "Label created", the parcel's page also shows "Parcels often go quiet on long flights, at customs or over a weekend." with a "Get help from BH Pošta" link to BH Pošta's contact page; after more than three weeks without updates, that note reads "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." You can choose notifications for "Every scan", "Important steps" or "Delivery only". Peek monitors tracking status only and cannot submit customs documents or postal inquiries for you.

## Questions about BH Pošta tracking

### How do I track a parcel sent to or from Bosnia and Herzegovina with BH Pošta?

Paste your 13-character S10 tracking code (for example ending in `BA` for outgoing Bosnian mail, or the sending country's code for incoming mail) into Peek above or on [posta.ba/pracenje-posiljaka/](https://www.posta.ba/pracenje-posiljaka/).

### What does `Otprema paketa na carinu - Uvoz` mean?

It means your incoming international parcel has been handed to Bosnian customs for import inspection (Peek shows "At customs"). Once released, tracking updates to `Vraćanje pošiljke sa carine - Uvoz` ("In transit") and moves to your local delivery post office.

### How long does BH Pošta domestic parcel delivery take?

Within the same postal centre (canton), BH Pošta's delivery standard is **1 working day** for priority/urgent parcels and **3 working days** for standard parcels; across cantons or to HP Mostar / Pošte Srpske, **2 working days** (priority) and **4 working days** (standard).

### How long do I have to file a claim with BH Pošta?

Senders have **6 months** from posting to file a `Potražnica` (`P-105` / `CN 08`) for non-delivery or delay. Recipients must report damaged or missing contents **immediately upon delivery** (or by the next working day with proof). BH Pošta responds in writing within 30 days (domestic) or 60 days (international).

### How do I contact BH Pošta customer service?

Call `1312` within Bosnia and Herzegovina, call the Main Postal Centre in Sarajevo on `033 723 440` (`+387 33 723 440` from abroad), email `bhpostexpress@posta.ba` or `postanski@posta.ba`, or use [posta.ba/contact/](https://www.posta.ba/contact/).

:::sources
- [JP BH Pošta: Home (BS / EN)](https://www.posta.ba/) – JP BH POŠTA d.o.o. Sarajevo, BH PostExpress, EMS, PostPak COD (BiH, Serbia, Montenegro)
- [JP BH Pošta: Paketske usluge](https://www.posta.ba/paketske-usluge/) – 31.5 kg / 1,500 mm / 3,000 mm limits, domestic value declaration (100 KM / 10,000 KM), 1–4 working-day domestic delivery standards, 30-day poste restante hold, recipient written requests
- [JP BH Pošta: Carinske informacije](https://www.posta.ba/carinske-informacije/) – veterinary/health inspection and quantity limits on imported animal-origin products (protein powders, omega-3 fish oil, collagen) under Official Gazette 90/17
- [JP BH Pošta: Reklamacije i prigovori](https://www.posta.ba/reklamacije-i-prigovori/) – 6-month sender inquiry (`P-105`/`CN 08`), immediate recipient damage report, 30/60-day written response, `P-112` compensation claim, `bhpostexpress@posta.ba`, phone `1312`
- [JP BH Pošta: Kontakt](https://www.posta.ba/contact/) – Customer Centre `1312`, regional postal centre numbers, `postanski@posta.ba`, Sarajevo HQ Obala Kulina bana 8
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 13-character postal validation for `BA` codes, BH Pošta tracker, Bosnian scan wordings, office/country location extraction, empty-table provider fallback and scan timestamps
:::
