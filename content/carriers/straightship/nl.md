---
title: Straightship volgen: STRTD-nummers, statussen en bezorging
description: Volg een Straightship-pakket in Canada (STRTD, STRCA, STSH): wat ReadyForShipping en "delivered before 9:00pm" betekenen, douane en contact.
slug: straightship-pakket-volgen
published: 2026-10-23
updated: 2026-11-27
---

Volg een Straightship-pakket in Canada door je `STRTD`-, `STRCA`- of `STSH`-trackingnummer in het vak hierboven te plakken of op [straightship.com](https://www.straightship.com/new/). Straightship is gevestigd in Burnaby (Brits-Columbia), werkt samen met onder meer SHEIN en bezorgt met eigen chauffeurs (volgens eigen opgave dekken de ruim 85 bezorghubs 95% van de Canadese bevolking); negeer een achterblijvende samenvatting `ReadyForShipping` en kijk naar de nieuwste regel in de geschiedenis (alle tijden zijn in UTC), of neem na een mislukte poging contact op via +1 (800) 452-3304 / SS@straightship.com.

## Straightship-trackingnummer: hoe het eruitziet

Straightship publiceert geen nummerformaat. De nummers die Peek kent zien er zo uit, met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `STRTD482910573` | STRTD en 9 cijfers. |
| `STRTD4829105736491827` | STRTD en 16 cijfers (17 komt ook voor). |
| `STRCA4829105736498` | STRCA en 13 cijfers. |
| `STSHYW48291057364` | STSH, twee letters en 11 cijfers. |

Kleine letters en spaties maken in Peek niet uit. De tracker van Straightship antwoordt op een onbekend nummer met `No results found!`: controleer het nummer aan de hand van de e-mail van de webwinkel. Kun je het nummer helemaal niet vinden? Zie [hoe je je trackingnummer vindt](guide:find-tracking-number) en voor een SHEIN-bestelling [SHEIN-bestellingen volgen](guide:shein-orders).

## Betekenis van Straightship-trackingstatussen

De tracker van Straightship is in het Engels. Hij toont een samenvatting met een "Package Status" boven een geschiedenis met tijdstip, status en plaats van elke scan. De regels die mensen te zien krijgen, in de volgorde waarin een pakket ze meestal doorloopt:

| Straightship meldt | Wat het voor jou betekent |
| --- | --- |
| `Package information is created in the system` | De webwinkel heeft het label aangemaakt. Straightship heeft het pakket nog niet: het is nog bij de verkoper of onderweg uit Azië. |
| `Package Received with Origin Scan warehouse` | De eerste scan van Straightship in Canada, met plaats en provincie. |
| `Package is received at a Straightship station` | Het heeft een van de depots van Straightship bereikt. Oudere pagina's tonen `Arrived at Facility`. |
| `Package arrived at transit station` | Op een doorvoerdepot, onderweg naar je lokale depot. |
| `Package is in transit to a Straightship station` | Onderweg tussen depots, nog vóór het depot dat bezorgt. |
| `Loading` | Wordt op het depot geladen vóór de bezorgronde. Kan twee keer verschijnen, seconden na elkaar. |
| `Package will be delivered before 9:00pm` | Vandaag onderweg voor bezorging. Dezelfde dag volgt een bezorging of een bezorgpoging. |
| `Attempted Delivery` | De chauffeur heeft het geprobeerd maar kon niet bezorgen. |
| `Shipment delayed` | Vertraagd. Straightship geeft geen reden op de tracker. |
| `Delivered` | Bezorgd, met plaats en provincie. |
| `Package is being returned to shipper` | Onderweg terug naar de verkoper. |

Twee regels over mislukte pogingen vertellen wat je moet doen. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` betekent dat het bezorgadres gesloten was; dezelfde regel met `unable to leave package at safe location` in plaats van `consignee closed` betekent dat de chauffeur geen veilige plek vond om het pakket achter te laten. Beide vragen je Straightship te e-mailen om de volgende bezorging te regelen.

Drie dingen zorgen voor verwarring:

- **De samenvatting loopt achter.** De "Package Status" kan op `ReadyForShipping` (of `Ready For Shipping`) blijven staan terwijl het pakket tussen depots beweegt. Lees de geschiedenis: de nieuwste regel telt. Latere waarden zijn `Shipped`, `Delivered` en `ReturnedToSender`.
- **"In progress" betekent niet onderweg voor bezorging.** `Delivery is in progress` en `Your order is in Progress` duiken op na een niet-gelukte bezorging, soms dagen later en vóór een retourzending. E-mail Straightship als je ze ziet.
- **De tijden zijn in UTC.** Onder de geschiedenis vermeldt de tracker dat elke tijd in Coordinated Universal Time staat. Een avondscan in Canada toont daardoor de datum van de volgende dag.

Een pakket dat wordt geretourneerd kan nog op een depot worden gescand en opnieuw op pad worden gestuurd: `Package is being returned to shipper` is niet altijd de laatste regel.

## Straightship-bezorging in Canada: wie brengt het

De tracker van Straightship is voor Canada: de kop luidt "Canada B2C Shipment Tracking". Straightship zegt dat zijn eigen bezorgnetwerk 95% van de Canadese bevolking bereikt, met meer dan 85 bezorghubs, en de bezorgregel belooft bezorging vóór 21.00 uur. Het bezorgt ook voor [JS Express](carrier:js-express), een Chinees logistiek bedrijf: de tracking van JS Express toont de scans van Straightship in Canada, en wanneer het dossier van JS Express een `STRTD`- of `STRCA`-nummer bevat, bevraagt Peek ook Straightship.

Voor pakketten die het vanuit de VS naar Canada brengt, biedt Straightship verschillende opties voor last-mile-vervoerders: zijn eigen netwerk, [Canada Post](carrier:canada-post) of [UPS](carrier:ups), plus [Purolator](carrier:purolator) op de Engelse pagina maar FedEx op de Chinese. Welke het wordt, hangt af van de zending. Straightship zegt dat deze dienst binnen 6 tot 10 dagen bezorgt en binnen 24 uur door de douane gaat. De tracker toont alleen eigen depots van Straightship en noemt geen andere vervoerder of tweede nummer.

Straightship publiceert geen regels over hoeveel pogingen het doet, of het een briefje achterlaat of hoe lang het een niet-bezorgd pakket op het depot bewaart. Wat het wel vermeldt:

- **Na een mislukte poging**: mail SS@straightship.com, zoals de trackerregel vraagt, met je trackingnummer.
- **Om je adres of telefoonnummer te wijzigen**: gebruik het contactformulier en kies "Address and/or contact details update".
- **Bezorgbewijs**: de tracker toont de nieuwste status en een bezorgfoto waar beschikbaar ("and POD image (Where available)").

## Douane bij een Straightship-pakket uit Azië

Straightship klaart pakketten in voor de bedrijven waarvoor het verzendt, en de Chinese dienstenpagina zegt dat het de belastingen in Canada kan innen (`DDU`). Als je wordt gevraagd te betalen voor een Straightship-pakket, controleer dat dan eerst bij de verkoper. SHEIN zegt dat al zijn bestellingen naar Canada inclusief invoerrechten worden geleverd, zonder douanekosten voor jou. Andere trackers kunnen `Customs Released` tonen vóór de eerste scan in Canada; de eigen tracker van Straightship doet dat niet. Vóór die eerste scan kan de geschiedenis ook `Customs Held For Examination` tonen terwijl de douane het pakket controleert, of `Customs Rejected`, wat niet altijd het einde is: bij een pakket dat Peek volgde, controleerde de douane het en gaf het twee dagen later vrij. Peek toont beide regels als "At customs"; als een ervan dagen blijft staan, vraag het dan aan de verkoper.

Wat je verschuldigd bent hangt af van de waarde en de herkomst van de goederen. Per koerier betaal je niets tot CAD 20 uit China of enig ander land dan de VS en Mexico, en daarboven invoerrechten en belastingen. Uit de VS of Mexico betaal je niets tot CAD 40, alleen belastingen tot CAD 150 en daarboven invoerrechten en belastingen.

Voor een pakket per koerier laat de Canada Border Services Agency (CBSA) de koerier invoerrechten en belastingen namens jou afrekenen. De CBSA zegt dat de koerier contact met je opneemt om de betaling vóór bezorging te regelen en het pakket vasthoudt tot je betaalt, en dat inklaringskosten van een koerier losstaan van invoerrechten en belastingen en buiten de controle van de CBSA vallen. De CBSA neemt nooit per telefoon, sms of e-mail contact op om je Social Insurance Number of kaartnummer te vragen: zo'n bericht is oplichting. Wat je verschuldigd bent, de vrijstellingen en terugbetalingen staan in [pakketten bij de douane](guide:customs).

## Straightship-pakket komt niet aan, kwijt of geretourneerd

**Wie handelt.** De klanten van Straightship zijn de verkopers en platforms die ermee verzenden, en het publiceert geen claimroute voor ontvangers. Ga voor een terugbetaling of een nieuw pakket naar de webwinkel; zie voor SHEIN [SHEIN-bestellingen volgen](guide:shein-orders).

**Vast vóór Canada.** `Package information is created in the system` zonder iets erna betekent dat het pakket Straightship in Canada nog niet heeft bereikt. Het kan nog onderweg zijn vanuit Azië. Vraag de verkoper wanneer het is verzonden; zie [een pakket uit China volgen](guide:tracking-from-china).

**Geen update in Canada.** Als er na een depotscan dagenlang niets beweegt of `Shipment delayed` verschijnt, gebruik dan het contactformulier van Straightship met "Delivery Status Enquiry". Meer in [waarom tracking niet meer bijwerkt](guide:tracking-not-updating).

**Bezorgd gemeld maar niet ontvangen.** Zoek naar een bezorgfoto op de tracker van Straightship (die is er niet altijd), controleer daarna bij de buren, in de postkamer van je gebouw en op veilige plekken rond je deur. SHEIN voegt toe dat een pakket in zeldzame gevallen tot 48 uur voordat het aankomt al als bezorgd wordt weergegeven. Gebruik vervolgens "Delivered Order Not Received" in het formulier en meld het aan de verkoper; zoek bij een SHEIN-bestelling naar de knop "Parcel Delivered, Not Received" in Mijn bestellingen, die een terugbetalingsverzoek start. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Geretourneerd.** `Package is being returned to shipper` betekent dat het teruggaat naar de verkoper. Vraag de verkoper om terugbetaling of opnieuw verzenden; zie [terug naar afzender](guide:returned-to-sender).

## Straightship-telefoonnummer en klantenservice

Op 14 november 2026 vermeldde Straightship:

- **Telefoon**: +1 (800) 452-3304, maandag t/m vrijdag 08:00 tot 21:00 en zaterdag 08:00 tot 16:00, Eastern time.
- **E-mail**: SS@straightship.com, het adres dat in de regels voor mislukte bezorgpogingen staat.
- **Contactformulier**: op [de contactpagina](https://www.straightship.com/new/contact.html), waarbij het trackingnummer verplicht is. Straightship vraagt 2 werkdagen te wachten op een antwoord.

Neem voor de bestelling zelf, een terugbetaling of een retour contact op met de verkoper.

## Een Straightship-pakket volgen met Peek

[Peek](/) herkent Straightship meteen aan een `STRTD`- of `STRCA`-nummer in bovenstaande vormen, die geen enkele andere vervoerder in de catalogus deelt. Aan een `STSH`-nummer lukt dat niet meteen, omdat sommige ook passen bij nummers van Colis Privé: Peek vraagt Straightship of het het pakket heeft en kiest Straightship zodra dat zo is. Komt Straightship niet vanzelf naar voren, tik dan op "Change" en kies het onder "Fits this number". Een trackinglink van straightship.com (`/track-your-shipment/tracking-id/` gevolgd door het nummer) kun je ook plakken. Peek volgt alleen deze vormen bij Straightship: kies je via "Change" Straightship voor een ander nummer, dan meldt Peek dat de vervoerder "doesn’t issue numbers like this one". Gebruik voor een Straightship-nummer in een andere vorm de eigen tracker van Straightship.

Peek leest de eigen tracker van Straightship en toont de status, de geschiedenis met plaats en provincie van elke scan en het bezorgtijdstip. Het leest de tijden van de tracker als UTC, zoals de tracker aangeeft, en toont ze in de tijdzone van je apparaat; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan. `Package will be delivered before 9:00pm` telt als onderweg voor bezorging, de pogingsregels als mislukte pogingen en `Delivery is in progress` als onderweg. Peek toont geen verwachte bezorgdatum en laat de klantreferentie en de bezorgfoto weg: bekijk die op de tracker van Straightship. Omdat Straightship geen andere vervoerder noemt, volgt Peek het Straightship-nummer tot het einde.

Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, of elke 2 minuten vanaf 6.00 uur Pacific time op de dag waarop Straightship het pakket als onderweg voor bezorging scant, inclusief avondbezorgingen, zolang de eigen tracker van Straightship antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op die dag); anders elk uur. Na twee dagen zonder nieuws (12 uur terwijl het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je melden met "Every scan", "Important steps" of "Delivery only". Het kan niet namens jou contact opnemen met Straightship of de verkoper.

## Vragen over Straightship-tracking

### Waarom staat bij Straightship nog steeds ReadyForShipping?

De samenvatting "Package Status" van Straightship kan op `ReadyForShipping` (of `Ready For Shipping`) blijven staan, zelfs terwijl het pakket al door depots in Canada gaat. Lees altijd de nieuwste scan met tijdstempel in de geschiedenis eronder (tijden zijn in UTC).

### Wat betekent "Package will be delivered before 9:00pm"?

Je pakket is vandaag onderweg met een chauffeur van Straightship, en dezelfde dag volgt een bezorging of bezorgpoging. Mail na een mislukte poging (`consignee closed` of `unable to leave package at safe location`) naar SS@straightship.com met je trackingnummer om een nieuwe bezorging af te spreken.

### Is Straightship betrouwbaar?

Ja. Straightship Solutions Limited is gevestigd in Burnaby (Brits-Columbia), vermeldt meer dan 85 bezorghubs die 95% van de Canadese bevolking dekken, werkt samen met SHEIN, Canada Post, FedEx, COSCO en YTO, en biedt ondersteuning op +1 (800) 452-3304 (ma–vr 08:00–21:00, za 08:00–16:00 ET).

### Hoe lang duurt bezorging met Straightship?

Straightship geeft 6 tot 10 dagen (met inklaring binnen 24 uur) op voor zijn dienst van de VS naar Canada en publiceert geen vaste levertijd vanuit Azië — volg de schatting van de webwinkel totdat `Package will be delivered before 9:00pm` verschijnt.

### Wie bezorgt Straightship-pakketten?

De eigen chauffeurs van Straightship in heel Canada, zoals op de tracker te zien is; voor zendingen van de VS naar Canada noemt Straightship ook Canada Post, UPS en Purolator (of FedEx op de Chinese dienstenpagina) als last-mile-opties.

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Azië naar Noord-Amerika, eigen wagenpark, trackingvak, POD-foto, partners, telefoon, e-mail, openingstijden (gelezen 14 november 2026)
- [Straightship: About](https://www.straightship.com/new/about.html) – deur-tot-deur van Azië naar Noord-Amerika
- [Straightship: Services](https://www.straightship.com/new/services.html) – eigen netwerk met dekking van 95% van de Canadese bevolking; VS-naar-Canada-dienst in 6 tot 10 dagen, douane binnen 24 uur, last-mile-opties eigen netwerk, Canada Post, Purolator of UPS; inklaring
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – dezelfde VS-naar-Canada-dienst met eigen netwerk, Canada Post, FedEx of UPS voor de last mile
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – meer dan 85 bezorghubs, meer dan 500.000 Amazon-pakketten per dag, Walmart en Costco (gelezen 14 november 2026)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – contactredenen, trackingnummer verplicht, 2 werkdagen (gelezen 14 november 2026)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – koeriers rekenen invoerrechten en belastingen af, inklaringskosten buiten controle van de CBSA
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – koerier regelt betaling vóór bezorging en houdt pakket vast, geen verzoeken om SIN of kaartgegevens
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – per koerier: CAD 20 uit andere landen, CAD 40 en CAD 150 uit de VS en Mexico
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – bestellingen naar Canada geleverd inclusief invoerrechten
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – tot 48 uur eerder als bezorgd gemeld, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – wat Peek toont, nummervormen, scanformuleringen, UTC-melding, samenvattingswaarden, `Customs Released` op andere trackers, douanecontroles twee dagen later vrijgegeven, overdracht van JS Express
:::
