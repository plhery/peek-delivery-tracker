---
title: TopYou pakket volgen: TYZR-nummers, scans en bezorgers
description: Volg een TopYou-pakket (通邮 / SZTY56) uit China: TYZR…YQ-nummers, betekenis van scans, bezorgers (USPS, GOFO, iMile, DPD) en contact in Shenzhen.
slug: topyou-pakket-volgen
published: 2026-11-29
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 of SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, dat volgens eigen opgave in 2016 in Shenzhen is opgericht) is een grensoverschrijdende expediteur met internationale lijnen vanuit China. Plak je 17 tekens lange `TYZR…YQ`-vrachtbriefnummer in het vak hierboven (of in hoofdletters op `track.szty56.com`) om je pakket te volgen vanuit Shenzhen via uitvoer, vlucht, douane en overdracht aan de bezorger, zoals USPS in de VS, GOFO in Frankrijk en Italië, iMile in Duitsland of DPD in Oostenrijk.

## TopYou trackingnummer: hoe het eruitziet

De vrachtbriefnummers van TopYou bestaan uit TYZR, één letter, tien cijfers en YQ — 17 tekens in totaal; sommige hebben een andere letter in plaats van de R. Met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, een letter, tien cijfers en YQ: een vrachtbriefnummer van TopYou. |
| `TYZRA000000017YQ` | Slechts negen cijfers: niet de vorm van TopYou. Controleer op een ontbrekend cijfer. |
| `JXCAB0000000017YQ` | Eindigt ook op YQ, net als vrachtbrieven van andere Chinese expediteurs, maar begint met JXC: een nummer van [Juxi Express](carrier:juxi-express). |

Spaties en kleine letters maken niet uit wanneer je het nummer in Peek plakt. De eigen tracker van TopYou, [track.szty56.com](https://track.szty56.com/), maakt wel onderscheid tussen hoofdletters en kleine letters, dus typ het nummer daar in hoofdletters. Kun je het niet vinden in je bestelgegevens, kijk dan bij [hoe je een trackingnummer vindt](guide:find-tracking-number).

**Een tweede nummer.** Het dossier van TopYou kan ook het eigen nummer van de bezorgende vervoerder bevatten, dat de tracker van TopYou toont.

**Kopieer het nummer, geen link.** Peek leest geen links van de tracker van TopYou: plak het nummer zelf.

## TopYou trackingstatussen uitgelegd

TopYou schrijft zijn scans in het Engels. In de volgorde waarin een pakket ze krijgt:

| TopYou meldt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Parcel Data Received` | De winkel heeft de pakketgegevens naar TopYou gestuurd, maar TopYou heeft het pakket nog niet. | "Label created" |
| `Arrived at the first mile sorting center` | Het magazijn van TopYou in China heeft het pakket: de eerste scan in handen van TopYou. | "Received by carrier" |
| `Departed from the first mile sorting center` | Het heeft dat magazijn verlaten. | "In transit" |
| `Arrived at airport of the original country` | Op de luchthaven van vertrek, vóór de vlucht. | "In transit" |
| `Departed from Airport to destination country` | De vlucht naar jouw land is vertrokken. | "In transit" |
| `Arrived at destination airport` | Geland in jouw land. | "In transit" |
| `Departed from customs of` | De douane van jouw land heeft het vrijgegeven. TopYou laat het land achter "of" leeg en Peek laat het woord "of" weg. | "In transit" |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | In de VS: USPS heeft het pakket na de vlucht van TopYou overgenomen. Het is geen nieuwe zending. | "In transit" |

**Nieuwere vrachtbrieven.** TopYou verwoordt sommige van dezelfde stappen anders op zijn nieuwere vrachtbrieven:

| TopYou meldt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou heeft het pakket in China: de eerste scan. | "Received by carrier" |
| `Shipment arrived at a carrier facility` | Onderweg verder vanuit het eerste magazijn van TopYou. Het pakket wordt niet opnieuw ingenomen. | "In transit" |
| `Shipment started the customs clearance process at origin` | Chinese uitvoerinklaring, een routinestap vóór de vlucht. De douane houdt het niet tegen en het is niet de invoerdouane van jouw land. | "In transit" |
| `Shipment arrived in the destination country` | Het heeft jouw land bereikt. | "In transit" |
| `Shipment started the customs clearance process at destination` | De invoerdouane van jouw land heeft het. | "At customs" |
| `Shipment completed the customs clearance process at destination` | Ingeklaard en onderweg naar de bezorgende vervoerder. | "In transit" |
| `Shipment is out for delivery` | Nog niet onderweg met de bezorger, wat de tekst ook zegt: in Frankrijk en Italië markeert dit de overdracht aan GOFO in het eerste sorteercentrum, dagen voordat de chauffeur van GOFO vertrekt. | "In transit" |

**Lijnen die een postbedrijf bezorgt.** Op een lijn waarop het postbedrijf van jouw land bezorgt, verwoordt TopYou zijn scans tot aan de douane van jouw land weer anders:

| TopYou meldt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Accepted by carrier` | TopYou heeft het pakket in China: de eerste scan. | "Received by carrier" |
| `Inbound in sorting center` | Minuten later ingeboekt in het eerste magazijn van TopYou. Het is nog niet onderweg. | "Received by carrier" |
| `Outbound in sorting center` | Het heeft dat magazijn verlaten. TopYou voegt `, Lastmile Number:` en het nummer waarmee de post bezorgt toe; Peek laat dat slotdeel van de regel weg. | "In transit" |
| `Received by line-haul`, `Hand over to airline` | Overgenomen voor vervoer en vervolgens overgedragen aan de luchtvaartmaatschappij. | "In transit" |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Een tussenstop onderweg naar jouw land. | "In transit" |
| `Airline arrived at destination country`, `Arrive at destination country` | Het heeft jouw land bereikt. | "In transit" |
| `Export clearance success` | De Chinese uitvoerdouane heeft het vrijgegeven. Het wordt niet vastgehouden. | "In transit" |
| `Import clearance success` | De douane van jouw land heeft het vrijgegeven voor de post. De post kan nog steeds eigen douanescans tonen. | "In transit" |
| `Customs Clearance Completed Successfully` | De douane van jouw land heeft het vrijgegeven, minuten na de overdracht aan de bezorgende vervoerder, die het pakket nu heeft. | "In transit" |

**De scans van de bezorgende vervoerder.** Na de overdracht kan de tracker van TopYou doorgaan met de eigen scans van de bezorgende vervoerder: die van USPS bij een pakket naar de Verenigde Staten, die van GOFO in Frankrijk en Italië, zoals `Arrived at sorting center`, `The package left sorting center` en `Package departed from sorting center` (bij of vertrekkend uit een van de sorteercentra van GOFO: "In transit"), `Arrived at GOFO Regional Destination Facility` (bij het regionale depot van GOFO: "In transit") en `The driver is out for delivery` (de chauffeur van GOFO komt het brengen: "Out for delivery").

In Duitsland verschijnen de scans van iMile als iMile's benaming voor de stap, een komma en iMile's zin: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (doorgestuurd vanuit een iMile-centrum: "In transit"), `Delivery, Your order has arrived at 【Dortmund01】` (op het iMile-station van waaruit wordt bezorgd: "In transit"), `Delivery, Your order has assigned delivery drvier.` (er is een chauffeur toegewezen maar die is nog niet vertrokken; de spelfout is van iMile: "In transit") en `Delivery, Our delivery associate is out for delivery.` (de chauffeur van iMile komt het brengen: "Out for delivery"). Een regel die begint met `Delivery` betekent dus niet dat de chauffeur al vertrokken is. Een iMile-regel die niets verplaatst, zoals een voorraadtelling, laat de status ongewijzigd. Een melding van een afhaalpunt die begint met `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.` betekent dat het pakket daar klaarligt om met je afhaalcode op te halen: "Ready for pickup".

In Oostenrijk verschijnen de scans van DPD in het Engels van DPD: `In parcel delivery center` (in het bezorgdepot van DPD: "In transit"), `In delivery` (de chauffeur van DPD komt het brengen: "Out for delivery"), `Unfortunately, consignee not present. Notification was left.` (niemand thuis en DPD heeft een bericht achtergelaten: "Delivery attempted"), `Parcel was handed over to Pickup parcel shop` en `Takeover by Pickup parcel shop` (het ligt voor je klaar bij een DPD Pickup parcelshop: "Ready for pickup") en `Parcel was not picked up` (niet op tijd opgehaald, dus DPD stuurt het terug naar de afzender: "Needs attention").

Als er twee dagen geen nieuwe scan komt, schrijft TopYou zelf `Parcel in transit` ("In transit"): een melding van TopYou, geen nieuwe scan, en nog geen teken dat de bezorger het pakket al naar je toe brengt.

## Wie bezorgt TopYou-pakketten

**Verenigde Staten.** USPS neemt het pakket na de vlucht over van de lijn van TopYou, en de tracker van TopYou kan doorgaan met de scans van USPS. Het tweede nummer in het dossier van TopYou is dan het nummer waarmee [USPS](carrier:usps) het volgt.

**Frankrijk en Italië.** GOFO kan bezorgen: [GOFO France](carrier:gofo-fr) of [GOFO Italy](carrier:gofo-it). De tracker van TopYou toont de overdracht als `Shipment is out for delivery` en daarna de scans van GOFO.

**Duitsland.** [iMile](carrier:imile) kan bezorgen, waarna de tracker van TopYou doorgaat met de scans van iMile.

**Oostenrijk.** [DPD Austria](carrier:dpd-at) kan bezorgen, waarna de tracker van TopYou doorgaat met de scans van DPD.

**Elders.** Het dossier van TopYou kan het nummer van de bezorgende vervoerder tonen, maar niet de naam, en de naam van de TopYou-lijn waarmee je pakket reist verklapt het ook niet: een lijn kan de naam van een andere vervoerder dragen. Op een lijn die een postbedrijf bezorgt, staat het nummer van de post ook aan het einde van de regel `Outbound in sorting center`, achter `Lastmile Number:`. Vraag dus aan de verkoper welk bedrijf je bestelling bezorgt.

## TopYou-pakket komt niet aan of tracking staat stil

**Blijft hangen op `Shipment started the customs clearance process at destination`.** De douane van jouw land heeft het pakket. Als je om invoerkosten wordt gevraagd — in de EU geldt sinds 1 november 2026 ook een behandelingsvergoeding van 2 € per soort product — zie [pakketten bij de douane](guide:customs); blijft het daar dagenlang staan, zeg het de verkoper. Meer in [waarom tracking stopt met updaten](guide:tracking-not-updating).

**Niets na `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` of `Import clearance success`.** De bezorgende vervoerder zou het pakket moeten hebben. Zoek het nummer op de tracker van TopYou of vraag de verkoper welke vervoerder bezorgt en onder welk nummer. Achtergrond in [een pakket uit China volgen](guide:tracking-from-china).

**Niet gevonden of nog geen scans.** De tracker van TopYou antwoordt 查询不到 (niet gevonden) op een nummer dat hij niet kent, en kan 暂无轨迹信息 (nog geen trackinginformatie) antwoorden vóór de eerste scan. Peek toont dan "Waiting for TopYou" en blijft controleren; als TopYou het nummer twee dagen later nog steeds niet kent en niets anders ervoor heeft geantwoord, meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. Peek ziet aan het antwoord van TopYou wanneer TopYou de zending wel vermeldt maar nog niet heeft gescand. TopYou kent het nummer dan wel: Peek blijft controleren en toont "Waiting for TopYou", zonder verzoek om het nummer te controleren. Als TopYou een dag of langer alleen `Parcel Data Received` heeft getoond, zegt Peek "The sender hasn’t handed it to TopYou yet." Vraag de winkel wanneer hij het verstuurt. Controleer het nummer teken voor teken aan de hand van het bericht van de verkoper; komt er na een paar dagen niets, vraag dan aan de verkoper of het pakket echt is verzonden.

**Bezorgd, maar niets ontvangen.** Bij een Amerikaans pakket dat USPS bezorgt: vraag je postkantoor en laat het daarna de verkoper weten. Meer in [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Kwijt of retour.** De verkoper heeft het pakket bij TopYou geboekt, dus de verkoper of het platform is degene bij wie je om terugbetaling of een nieuw pakket vraagt. Zie [kwijtgeraakte pakketten](guide:lost-parcel) en [retour afzender](guide:returned-to-sender).

## TopYou telefoonnummer en klantenservice

Per 23 december 2026 vermeldt de website van TopYou, [szty56.com](https://www.szty56.com/), een telefoonnummer in Shenzhen, +86 755 8181 9898 (0755-81819898 binnen China), een informatielijn, +86 180 2584 4454, het e-mailadres `2543370662@qq.com` en openingstijden van 9:00 tot 18:00 op werkdagen, zonder tijdzone. Een klantenservice voor ontvangers wordt niet genoemd: de klanten van TopYou zijn de winkels die ermee verzenden. De verkoper heeft het pakket bij TopYou geboekt en is je aanspreekpunt voor je bestelling, en het platform als de verkoper niet reageert.

## Een TopYou-pakket volgen met Peek

[Peek](/) herkent een TopYou-nummer aan de vorm: TYZR, een letter, tien cijfers en YQ, die geen andere vervoerder in zijn catalogus gebruikt. Met een andere letter in plaats van de R is de vorm slechts een zwakke overeenkomst: Peek toont "Checking tracking services…" en vraagt de tracker van TopYou of die het nummer kent. Peek vraagt de tracker van TopYou alleen naar nummers in deze twee vormen. Heb je alleen het nummer van de bezorgende vervoerder, plak dan dat nummer: Peek volgt meer dan 5.500 vervoerders.

Peek leest de eigen tracker van TopYou en toont de status, elke scan in de woorden van TopYou of van de vervoerder die hij doorgeeft, het land van bestemming en het gewicht uit het dossier van TopYou. Een plaats die alleen uit een land bestaat, wordt bij de eigen scans van TopYou weggelaten, zodat de luchthavenscan in China niet lijkt plaats te vinden in jouw land. Wanneer het dossier van TopYou het pakket als bezorgd of geretourneerd markeert, toont Peek "Delivered" of "Returned to sender", ook als de woorden van de laatste scan dat niet doen. De eigen scans van TopYou staan op Pekingtijd. Voor de scans van de bezorgende vervoerder die hij doorgeeft, geeft de tracker van TopYou niet altijd de juiste tijdzone, dus berekent Peek de tijd zelf; alle tijden worden in de tijdzone van je apparaat getoond. Er is geen verwachte bezorgdatum: TopYou geeft er geen.

Wanneer het dossier van TopYou het nummer van de bezorgende vervoerder bevat, probeert Peek dat bij de post van jouw land als het een geldig internationaal postvolgnummer is (twee letters, negen cijfers met een juist controlecijfer, twee letters), of anders bij de ene vervoerder waartoe de vorm zeker behoort, zolang Peek de eigen tracker van die vervoerder leest. Zodra die vervoerder een scan toont die minstens zo recent is als de laatste van TopYou, volgt Peek het pakket daar en toont beide nummers, waarbij de scans van TopYou in de geschiedenis bewaard blijven. Een nummer dat Peek niet aan één vervoerder kan koppelen, zoals alleen 20 cijfers, wat USPS en anderen gebruiken, wordt niet geprobeerd: Peek blijft bij de tracker van TopYou, die ook de scans van de bezorgende vervoerder kan tonen.

Peek controleert tot elke 10 minuten terwijl je het pakket geopend hebt, of op de bezorgdag met meldingen aan (anders elk uur), en elk uur zodra TopYou stil is geworden: na 12 uur zonder nieuwe scan zolang het pakket nog op "Label created" of "Received by carrier" staat, of na twee dagen in elke andere stap, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Zodra het pakket onderweg is voor bezorging, controleert Peek tot elke 2 minuten: op die dag vanaf 6:00 uur plaatselijke tijd, zolang de eigen tracker van TopYou antwoordt. Via trackingdiensten controleert het elk uur, elke 3 uur na een stille dag, en op de dag dat het pakket onderweg is voor bezorging tot elke 15 minuten zolang je het pakket open hebt of meldingen aan staan. Wanneer een andere vervoerder de bezorging overneemt, volgt Peek het tempo van de vervoerder die bezorgt. Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je melden bij elke scan, alleen belangrijke stappen of "Delivery only". "Important steps" (bezorging, afhalen, douane, mislukte pogingen en retouren) waarschuwt bij de douane van jouw land (`Shipment started the customs clearance process at destination`), bij GOFO's `The driver is out for delivery` en iMile's `Delivery, Our delivery associate is out for delivery.`, en bij de bezorging, maar niet bij de uitvoerinklaring in China, de vlucht, de douanevrijgave of `Shipment is out for delivery`. Peek kan niet namens jou contact opnemen met TopYou of de verkoper.

## Vragen over TopYou tracking

### Wat is TopYou (通邮 / SZTY56)?

Het is 深圳市通邮物流科技（集团）股份有限公司, ook 通邮集团, Tongyou of SZTY56 genoemd, een grensoverschrijdende expediteur in Shenzhen, China. Het bedrijf geeft aan in 2016 te zijn opgericht, vestigingen en sorteercentra te hebben in Shenzhen, Guangzhou, Shanghai en andere Chinese steden, en meer dan 800.000 bestellingen per dag te verwerken.

### Hoe ziet een TopYou trackingnummer eruit en waarom wordt het niet gevonden?

Vrachtbriefnummers van TopYou tellen 17 tekens: `TYZR` (of `TYZ` en een andere letter), één letter, tien cijfers en `YQ`. De tracker van TopYou op track.szty56.com is hoofdlettergevoelig en antwoordt 查询不到 wanneer een nummer onbekend is of 暂无轨迹信息 vóór de eerste scan.

### Waarom toont TopYou mijn land voordat mijn pakket China verlaat?

Omdat de tracker van TopYou het land van bestemming naast zijn eigen scans zet, zelfs op de vertrekluchthaven. Ga af op de tekst: `Arrived at airport of the original country` betekent dat het pakket nog op de vlucht wacht.

### Wie bezorgt TopYou-pakketten in de VS, Europa en elders?

In de Verenigde Staten neemt USPS het na de vlucht over. In Frankrijk en Italië kan het GOFO zijn, in Duitsland iMile en in Oostenrijk DPD. Elders kan het dossier van TopYou een tweede trackingnummer tonen zonder de vervoerder te noemen: vraag de verkoper welk bedrijf bezorgt.

### Hoe neem ik contact op met TopYou over een vertraagd of vermist pakket?

Vraag eerst de verkoper of het platform, omdat de winkel de zending bij TopYou heeft geboekt. De website van TopYou, szty56.com, vermeldt een telefoonnummer in Shenzhen (+86 755 8181 9898, werkdagen 9:00–18:00), maar geen klantenservice voor ontvangers.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefoon, openingstijden
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – opgericht 2016, vestigingen, bestellingen per dag, diensten
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – de tracker van TopYou
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – EU-behandelingsvergoeding van 2 € vanaf 1 november 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per soort product verkocht op afstand, ongeacht de waarde
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – bedrijfsnaam en andere namen, vorm van TYZR-nummers, hoofdletters op de tracker van TopYou, geen links die Peek leest, scanformuleringen en hun stadia, het bestemmingsland naast de eigen scans van TopYou, Pekingtijd en de tijdzones van doorgegeven scans, overname door USPS in de VS, GOFO in Frankrijk en Italië, iMile in Duitsland en DPD in Oostenrijk, doorgegeven scans van de bezorgende vervoerder en melding van een afhaalpunt, het tweede nummer, het Lastmile-nummer op een postlijn en de lijnnaam, onbekende nummers en nummers zonder scans, pakketgegevens voordat TopYou het pakket heeft, wat Peek toont en hoe het een pakket overdraagt
:::
