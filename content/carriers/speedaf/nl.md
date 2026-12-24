---
title: Speedaf Express volgen: nummers, statussen en contact
description: Volg een Speedaf Express (速达非) pakket uit China naar Nigeria, Kenia, Ghana, Pakistan of de VAE: NG/KE/PK-nummers, pending Tax, 3 pogingen en hotlines.
slug: speedaf-pakket-volgen
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, opgericht in 2019 met ZTO als een van de oorspronkelijke aandeelhouders) vliegt e-commercepakketten vanuit China naar Afrika, het Midden-Oosten, Pakistan en delen van Europa en bezorgt ze via eigen koeriers (5–10 werkdagen richtlooptijd bij eParcel). Volg je vrachtbrief met landcode (`NG…`, `KE…`, `PK…`, `AE…`) in hoofdletters op [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), in de Speedaf-app of in het veld hierboven.

## Speedaf-trackingnummer: hoe het eruitziet

Een Speedaf-nummer begint met de landcode van de bestemming: NG voor Nigeria, KE voor Kenia enzovoort. Twee indelingen, met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `NG482910573R` | Landcode, 9 cijfers en een letter, meestal R, soms E. |
| `KE482910573649` | Landcode en 12 cijfers. |
| `PK482910573649T` | Hetzelfde met een T aan het eind. |
| `LP48291057364918` | Geen Speedaf: een [Cainiao](carrier:cainiao)-referentie van AliExpress. |

De tracker van Speedaf accepteert tot 20 nummers tegelijk, één per regel. Typ ze in hoofdletters: kleine letters leest hij als onbekend. Helemaal geen nummer? Zie [hoe je een trackingnummer vindt](guide:find-tracking-number) of [AliExpress-bestellingen](guide:aliexpress-orders).

## Wat de trackingstatussen van Speedaf betekenen

Speedaf schrijft zijn scans in het Engels, anders in het Chinees, en soms in de taal van jouw land. Vestigingen staan tussen haken, zoals 【this】, binnen de regel. In de volgorde waarin een pakket uit China ze tegenkomt:

| Speedaf meldt | Peek toont | Wat het voor jou betekent |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Het magazijn van Speedaf in China, ervoor genoemd, heeft het pakket. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | In een zending verpakt en daarna uit het magazijn vertrokken. |
| `clearance in progress` | In transit | Uitvoeraangifte in China. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Naar de luchthaven, aan boord van de vlucht en geland in jouw land. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Van de luchthaven naar de douane in jouw land gebracht. |
| `pending Tax` | At customs | Er is invoerrecht verschuldigd voordat de douane het vrijgeeft (zie onder). |
| `Customs clearance tax paid` | At customs | De belasting is betaald; de inklaring gaat door. |
| `Customs Clearance Completed` | In transit | De douane heeft het vrijgegeven. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | In het magazijn of distributiecentrum van Speedaf in jouw land. |
| `Received in` | In transit | De eerste vestiging van Speedaf in jouw land heeft het. Het is geen nieuwe afhaling. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Onderweg tussen de centra van Speedaf en de vestiging die bij jou bezorgt. |
| `scanned for delivery` | Out for delivery | Een koerier heeft het bij zich voor bezorging. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | De bezorging is verplaatst naar een andere dag, daarna tussen haken vermeld. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Het pakket is geweigerd. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | De koerier keerde terug omdat de belasting niet was betaald. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | Het ligt bij de eerder genoemde Speedaf-vestiging. Haal het op met je afhaalcode. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Bezorgd of opgehaald. De regel kan de afhaalvestiging noemen. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Het gaat terug naar het magazijn van Speedaf. |
| `Warehouse received` | Returned to sender | Het geretourneerde pakket is terug in het magazijn van Speedaf. |

Een kaal `In Transit` kan een ophouding verbergen: de achterliggende Speedaf-code staat voor een pakket dat voor voorraadtelling wordt vastgehouden. `Products not for personal use` en `Clearance Exception` betekenen dat de douane een vraag of probleem heeft; `Long Time Tax No Paid,Email To Sender` betekent dat de belasting lang onbetaald bleef en Speedaf de afzender aanschrijft. Let in het Chinees op `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") en `包裹【已签收】` ("Delivered").

## Speedaf-bezorging: deur, afhaalpunt en pogingen

Speedaf werkt met eigen last-mile-koeriers, met deur-tot-deurbezorging en rembours (COD). De pagina "Look for Service Site" brengt de vestigingen in kaart.

Bezorgregels komen uit de voorwaarden van elk land, geschreven voor de afzender, en verschillen per land. Die van Nigeria en de VAE gelden voor binnenlandse bezorgingen van Speedaf daar:

- **Verenigde Arabische Emiraten:** "Every shipment will have 3 free delivery attempts"; een onbezorgbaar pakket gaat terug naar de afzender.
- **Kenia, Oeganda en Pakistan:** het pakket gaat terug naar de afzender als het "cannot be delivered successfully upon a third attempt", of als je het weigert of weigert de kosten te betalen. Alle drie voegen toe dat Speedaf op het adres bezorgt, "but not necessarily to the named receiver in person".
- **Nigeria en de VAE:** een pakket geldt als onbezorgbaar als je het of het COD-bedrag weigert, als het adres fout is of buiten het gebied van Speedaf ligt, of als de gevraagde bezorgdag "exceeds Speedaf holding time". Geen van beide noemt die bewaartermijn.

Speedaf publiceert geen afhaaltermijn voor zijn vestigingen. De koerier gemist? Zie [gemiste bezorgingen](guide:missed-delivery).

## Douanerechten bij Speedaf: pending Tax

Als er belasting verschuldigd is, stopt de tracking bij `pending Tax`. Voor een pakket naar Zuid-Afrika toont de trackingpagina van Speedaf dan naast het vrachtbriefnummer een link "I want to pay taxes" en na betaling "Taxes paid".

Als een sms of e-mail om betaling vraagt, vergelijk die dan eerst met de tracking op speedaf.com: zie [neppe bezorg-sms'jes](guide:delivery-scam-texts) en [pakketten bij de douane](guide:customs).

## Speedaf-pakket vertraagd, kwijt of bezorgd maar niet ontvangen

**Vastgelopen.** Als de tracking dagenlang niet beweegt, zie [een pakket uit China volgen](guide:tracking-from-china) en [tracking die niet bijwerkt](guide:tracking-not-updating).

**Wie kan claimen.** De voorwaarden van Speedaf voor Kenia, Oeganda en Pakistan stellen "The claim is only between the shipper and SPEEDAF"; die van Nigeria en de VAE: "Claims will only be settled with the Shipper." Bij een online bestelling is de winkel de afzender, dus vraag de winkel of marktplaats om terugbetaling of een nieuw pakket.

**Meld het snel bij de winkel.** De voorwaarden van Speedaf kennen korte termijnen:

- **Schade:** schriftelijk binnen 7 kalenderdagen na bezorging in Kenia en Oeganda, binnen 72 uur in Nigeria en de VAE, binnen 48 uur in Saoedi-Arabië.
- **Bezorgd maar niet ontvangen:** een betwist afleverbewijs binnen 5 kalenderdagen in Nigeria en de VAE, 5 werkdagen in Pakistan.
- **Kwijt:** in Nigeria en de VAE een trackingklacht binnen 14 kalenderdagen na ophaling. Zonder scan gedurende meer dan 24 uur zoekt Speedaf 7 werkdagen en verklaart het pakket daarna verloren als het niet wordt gevonden.

De trackingpagina van Speedaf noemt wie voor het pakket heeft getekend: kijk daar eerst. Meer in [bezorgd maar niet ontvangen](guide:delivered-not-received) en [verloren pakketten](guide:lost-parcel).

## Contactnummer en klantenservice van Speedaf

Zoals gelezen op 28 oktober 2026 (Egypte en Marokko op 8 november, Nigeria en China op 14 november 2026) vermeldt elke landensite van Speedaf onderaan de eigen contactgegevens (die van Ierland en Zambia openen via de landenkiezer: kies het land, dan English):

| Land | Telefoon | E-mail | Uren |
| --- | --- | --- | --- |
| Nigeria | +234 800 070 7070, +234 708 063 6400, +234 9073064940 (ook WhatsApp) | ng.info@speedaf.com, nigeria.info@speedaf.com | Ma–vr 8:00–17:00, za 8:00–14:00 |
| Ghana | +233 30 824 9100 | gh.info@speedaf.com | Ma–za 8:30–17:30 |
| Kenia | +254 741 000 666, +254 741 000 888; WhatsApp +254 741000666 | kenya.info@speedaf.com | Ma–vr 8:00–18:00, za 8:00–14:00 |
| Oeganda | +256 709 198 795 | ug.info@speedaf.com | Ma–vr 9:00–17:00, za 9:00–14:00 |
| Zambia | +260 971269390 | zm.info@speedaf.com | Ma–vr 7:45–17:15, za 8:00–13:00 |
| Zuid-Afrika | +27 108247184, +27 726393849; WhatsApp +27 664562613 | cs.southafrica@speedaf.com | niet opgegeven |
| Pakistan | +92 311 118 7654; WhatsApp +92 3450010817 | pk.info@speedaf.com | Ma–zo 9:00–18:00 |
| VAE | +971 800 178 | ae.info@speedaf.com | Ma–za 9:00–18:00 |
| Saoedi-Arabië | niet vermeld | sa.info@speedaf.com | niet opgegeven |
| Ierland | +35312633068; WhatsApp +353 834281088 | info_customerserviceie@speedaf.com | Ma–vr 8:30–17:30 |
| Egypte | +20 15818, +20 1050383370 | eg.info@speedaf.com | Za–do 9:00–18:00 |
| Marokko | +212 522 100 888 | ma.info@speedaf.com | Ma–vr 9:00–18:00 |
| China | +86 400 888 0975 | info@speedaf.com | Ma–vr 9:30–18:30 |

Het Help Center van Speedaf voegt hotlines toe voor de andere landen op de lijst: Kazachstan +7 778 371 9358, Mauritius 4687316, de Malediven +960 7678788, Zwitserland +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, ma–vr 8:00–18:30), Servië +41 798559737, Montenegro +382 60021040, Albanië +355 45620111. Elke site heeft ook een formulier "Customer Support".

## Een Speedaf-pakket volgen met Peek

[Peek](/) herkent een Speedaf-nummer aan de vorm wanneer het begint met NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV of TR, gevolgd door 9 cijfers en R of E, of met een van die codes, CV of IE, gevolgd door 12 cijfers en een T. Met 12 cijfers zonder T is de vorm op zichzelf niet genoeg: Peek vraagt het aan Speedaf, en je ziet "Checking tracking services…", daarna "Speedaf has this parcel." als Speedaf het nummer kent. Voor Zwitserland, Albanië, Montenegro of Servië kent Peek geen nummervorm: kies daarvoor, en voor elk nummer dat op geen van beide vormen past, "Speedaf" via "Change". Een speedaf.com-trackinglink met `tradeNo=` wordt als Speedaf gelezen ongeacht het nummer erin. Peek stuurt het nummer in hoofdletters, dus kleine letters zijn prima.

Peek leest de eigen tracking van Speedaf: de status, de geschiedenis, het bestemmingsland en de bezorgtijd. Elke scan draagt de klok van zijn vestiging, de Chinese in de magazijnen en daarna die van jouw land, en Peek toont het in de tijdzone van je apparaat; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan. Speedaf noemt zijn vestigingen alleen binnen de regels, dus er is geen kaart; een verwachte bezorgdag toont Peek meestal niet: verplaatst Speedaf de bezorging naar een andere dag, dan staat die dag in de regel van die scan. Als Speedaf het nummer kent maar geen scans toont, zoals bij sommige oudere pakketten, toont Peek "Waiting for Speedaf" en blijft het controleren; bij een 12-cijferig nummer dat niet onder Speedaf staat, vraagt de pakketpagina "Do you know who delivers it?" totdat een vervoerder het kent. Kent Speedaf het nummer van een pakket onder Speedaf twee dagen later nog steeds niet en heeft niets anders geantwoord, dan meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. In een Peek-account wordt het nummer daarna alleen nog 3 en 7 dagen na het toevoegen opnieuw gecontroleerd, en na 14 dagen niet meer, tenzij het pakket wordt ververst of de link ervan wordt geopend.

De naam van wie voor het pakket tekende blijft voor jou in de bezorgscan staan; een gedeelde link verbergt die en toont die scan als `Delivered`. Peek laat ook het afleverbewijs, de betaallink voor invoerrechten en het aantal dozen weg, en volgt alleen het nummer dat je toevoegde, niet andere dozen van een vrachtbrief. Speedaf bezorgt zelf, dus er is geen tweede vervoerder.

Terwijl je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten en tot elke 2 minuten vanaf 6:00 lokale tijd op de dag dat Speedaf het pakket uit voor bezorging scant, zolang de eigen tracker van Speedaf antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op die dag); anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je waarschuwen bij elke scan, alleen belangrijke stappen of "Delivery only". Het kan geen invoerrechten betalen, bezorging herplannen of namens jou contact opnemen met Speedaf of de winkel.

## Vragen over Speedaf-tracking

### Is Speedaf Express betrouwbaar?

Ja. Speedaf is een logistiek bedrijf opgericht in 2019 met ZTO als een van de oorspronkelijke aandeelhouders, met eigen tracking op speedaf.com en eigen last-mile-koeriers in Afrika, het Midden-Oosten, Pakistan en geselecteerde Europese markten.

### Naar welke landen bezorgt Speedaf en hoe lang duurt het?

Speedaf vermeldt naast China ook Egypte, Zuid-Afrika, Marokko, de VAE, Ghana, Nigeria, Kenia, Oeganda, Saoedi-Arabië, Pakistan, Kazachstan, Mauritius, de Malediven, Zwitserland, Montenegro, Albanië, Ierland, Servië en Zambia. De eParcel-dienst noemt een richtlooptijd van 5–10 werkdagen vanuit China (niet gegarandeerd).

### Wat betekent "pending Tax" bij Speedaf-tracking?

Er is invoerrecht of belasting verschuldigd voordat de douane in jouw land het pakket vrijgeeft (voor Zuid-Afrika voegt speedaf.com een link "I want to pay taxes" toe). Na betaling volgen `Customs clearance tax paid` en `Customs Clearance Completed`.

### Hoeveel bezorgpogingen doet Speedaf?

In de VAE vermelden de voorwaarden van Speedaf 3 gratis bezorgpogingen, en in Kenia, Oeganda en Pakistan gaat een pakket terug naar de afzender als een derde poging mislukt of als je bezorging of kosten weigert.

### Hoe neem ik contact op met de klantenservice van Speedaf in Nigeria, Kenia, Ghana, Pakistan of de VAE?

Gebruik de lokale hotline of het e-mailadres van jouw land uit de tabel hierboven — bijv. Nigeria `+234 800 070 7070`, Kenia `+254 741 000 666`, Ghana `+233 30 824 9100`, Pakistan `+92 311 118 7654` of VAE `+971 800 178`. Claims worden alleen met de afzender afgehandeld, neem dus ook snel contact op met de winkel.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – opgericht 2019, ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – landen; contacten van Ierland en Zambia (kies het land, dan English); contacten van China (gelezen 14 november 2026)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – pakketten uit China voor online verkopers, 5-10 werkdagen
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – eigen last-mile-koeriers, COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, deur-tot-deur
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – looptijd; tracking op de website of in de klantenapp, hotlines per land (gelezen 14 november 2026)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – tot 20 nummers; belastinglink voor Zuid-Afrika
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – kaart van vestigingen
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – contactformulier
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – telefoons, e-mails, uren, WhatsApp (gelezen 14 november 2026)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – telefoon, e-mail, uren
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – telefoons, e-mail, uren, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – telefoon, e-mail, uren
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – telefoons, e-mail, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – telefoon, e-mail, uren, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – telefoon, e-mail, uren
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – e-mail
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – telefoons, e-mail, uren (gelezen 8 november 2026)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – telefoon, e-mail, uren (gelezen 8 november 2026)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – pogingen, weigering, ontvanger, claims, levertijden
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – idem voor Oeganda
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – pogingen, ontvanger, claims, betwiste bezorging
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – binnenlandse bezorging: pogingen, onbezorgbare pakketten, claimtermijnen, claims bij de afzender
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – binnenlandse bezorging: onbezorgbare pakketten, claimtermijnen, claims bij de afzender
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – schade binnen 48 uur
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – netwerk, nummervormen (RE, RW en TR gecontroleerd 8 november 2026), scanformuleringen en betekenissen, wat de Speedaf-pagina en Peek tonen
:::
