---
title: JETSPEED-pakket volgen: JSD-nummers, statussen, hulp
description: Volg een JETSPEED-pakket (捷速达) uit China: het JSD-formaat, wat de Engelse statussen betekenen, douane en btw in Nederland, vooraf geschreven stappen en contact.
slug: jetspeed-pakket-volgen
published: 2026-12-05
updated: 2026-12-26
---

JETSPEED (捷速达国际快运有限公司, Jetspeed Express) is een Chinese expediteur, opgericht in 2012. Het vervoert pakketten van grensoverschrijdende webshops, internationale expreszendingen, lucht- en zeevracht en zendingen tussen het Chinese vasteland en Hongkong, vanuit centra in Shenzhen en Shanghai. Plak het `JSD`-nummer van 15 tekens in het vak hierboven, of zoek het op [de Chineestalige trackingpagina van JETSPEED](https://www.jetspeed-express.com/cms/c/orders) (het taalmenu biedt ook Engels). Peek zet de tijden om naar jouw tijdzone en houdt echte scans apart van stappen die JETSPEED vooraf op zijn tracker zet.

## JETSPEED-trackingnummer: hoe het eruitziet

Nummers die Peek als JETSPEED herkent, beginnen met `JSD` en hebben daarna twaalf cijfers: 15 tekens in totaal. Met verzonnen cijfers:

| Nummer (verzonnen) | Wat het is |
| --- | --- |
| `JSD482917360514` | `JSD` en twaalf cijfers: het gewone JETSPEED-formaat. Peek herkent JETSPEED meteen. |
| `JSD48291736051` | Slechts elf cijfers na `JSD`: er ontbreekt er een. Controleer het nummer. |
| Andere referentie van de afzender | 6 tot 40 letters en cijfers: Peek koppelt die niet op vorm aan JETSPEED, maar je kunt JETSPEED zelf kiezen (zie verderop). |

Spaties, streepjes en kleine letters maken in Peek niet uit. Op de site van JETSPEED kun je meerdere nummers tegelijk opzoeken door ze te scheiden met een puntkomma (`;`).

**Waar je het vindt.** Volgens [de trackingpagina van JETSPEED](https://www.jetspeed-express.com/cms/c/orders) staat het nummer meestal op het verzendbewijs, in het verzendbericht of bij de bestelgegevens in de webshop. Heb je het nog niet, vraag het dan aan de verkoper.

## Statussen van JETSPEED uitgelegd

De tracker van JETSPEED toont Engelstalige regels, de nieuwste bovenaan. Afhankelijk van de route gebruikt hij een van twee stijlen: volledige zinnen met de landcode van bestemming, of korte zinnen met het vertrekcentrum of het land tussen vierkante haken. Peek leest ze allebei:

| JETSPEED toont | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Order information received by the carrier.` | De afzender heeft de bestelgegevens doorgegeven; JETSPEED heeft het pakket nog niet gescand. | "Label created" |
| `[Example Hub] The order information has been sent` | Dezelfde aanmelding op de routes met haken. | "Label created" |
| `Consignment received at the local warehouse in …` | Eerste fysieke scan: het pakket is binnen in een magazijn van JETSPEED. | "Received by carrier" |
| `[Example Hub] Consignment received at transit point` | Eerste fysieke scan in het vertrekcentrum tussen de haken. | "Received by carrier" |
| `Export customs/release [Example]` | Uitklaring (exportaangifte) in China, vóór vertrek. Dit is niet de Nederlandse douane. | "In transit" |
| `Shipment is ready for transfer to the departure airport.`, `Shipment arrived at the departure airport cargo facility.`, `Shipment handed over to the air carrier at the departure airport.` | Klaar voor het vliegveld, aangekomen bij de vrachtterminal en overgedragen aan de luchtvaartmaatschappij. | "In transit" |
| `Shipment departed the origin airport; international line-haul transit is in progress.` | De internationale vlucht is vertrokken (`Departure international airport` of `In air transportation` op de routes met haken). | "In transit" |
| `Shipment arrived at … Airport` | Geland in het land van bestemming, aangeduid met een landcode of naam (`UNITED KINGDOM`); `Arrive at airport [Example]` op de routes met haken. | "In transit" |
| `During the panel removal process` | Op het vliegveld van aankomst wordt de luchtvracht van de pallets gehaald. | "In transit" |
| `The panel has been removed and is awaiting customs inspection.` | Van de pallet af; wacht op controle door de douane bij invoer. | "At customs" |
| `Customs clearance is in progress`, `Inspection documents are being submitted`, `The customs clearance is in good condition` | De inklaring in het land van bestemming loopt. | "At customs" |
| `Customs clearance pending: required paperwork not received.`, `Import clearance failed: insufficient documentation submitted.`, `Customs clearance failed: incomplete documentation provided.`, `Customs clearance delayed: incomplete shipping documents.` | Er ontbreken documenten voor de invoer. Het pakket blijft bij de douaneafhandeling en is niet teruggestuurd. | "At customs" |
| `Clearance in the destination country has been completed` | De inklaring is afgerond. | "In transit" |
| `Shipment arrived at the … destination processing facility.`, `Arrival processing is in progress.`, `Destination processing completed.` | Aangekomen en verwerkt in het centrum van bestemming; de landcode staat in de regel. | "In transit" |
| `Shipment transferred to the carrier.` | Overgedragen aan de vervoerder die in het land van bestemming bezorgt. | "In transit" |
| `Shipment arrived at the local warehouse; inbound processing is in progress.`, `Shipment entered the local delivery network.` | In het magazijn en daarna het netwerk van die vervoerder. | "In transit" |
| `Arrived at [Example] warehouse, sorting in progress`, `Arrived at the delivery station …` | Gesorteerd in het magazijn in het land van bestemming of bij het bezorgdepot. | "In transit" |
| `Delivery has been scheduled with the carrier.` | De bezorging is ingepland bij de lokale vervoerder; de bezorger is nog niet onderweg. | "In transit" |
| `… Out for Delivery` | De bezorgrit uit de geplande route van JETSPEED. | vooraf geschreven stap, geen scan |
| `…,Delivered …` | De aflevering uit de geplande route van JETSPEED. | vooraf geschreven stap, geen scan |

**Tijden.** JETSPEED schrijft alle tijden zonder tijdzone, op Chinese tijd (Shenzhen, UTC+8), ook voor scans in Europa: in de winter loopt die 7 uur voor op Nederland. Peek leest ze als Chinese tijd en toont ze in de tijdzone van je toestel.

**Vooraf geschreven stappen.** De tracker van JETSPEED kan stappen tonen met een datum die nog moet komen. En Peek telt de regels voor de bezorgrit (`Out for Delivery`) en de aflevering (`Delivered`) van JETSPEED nooit als scans, ook niet als hun datum voorbij is: ze komen uit de geplande route. Je pakket houdt de status van zijn laatste echte scan, en die stappen staan ingeklapt boven in de geschiedenis (zie verderop).

## Levertijden, bezorging in Nederland en douane

Op [de dienstenpagina van JETSPEED](https://www.jetspeed-express.com/cms/c/services) staan als richtlijn **2 tot 7 werkdagen** voor internationale express, **3 tot 8 dagen** voor luchtvracht, **dezelfde of de volgende dag** tussen de Parelrivierdelta en Hongkong, en een vaarschema per route voor zeevracht. Die tijden tellen meestal vanaf het moment dat de goederen in het magazijn zijn en als opgehaald zijn gescand, zonder feestdagen in het land van bestemming, controles aan de grens of vertraging door de ontvanger.

**Wie bezorgt in Nederland.** JETSPEED werkt met agenten in Zuidoost-Azië, het Midden-Oosten, Europa en Amerika, die de inklaring in de haven of op het vliegveld van bestemming, het ophalen daar en de afstemming van de eindbezorging regelen. Op zijn bedrijfspagina staan RTM en HAM (Rotterdam en Hamburg) als Europese knooppunten voor inklaring en bezorging, maar de site en de tracker noemen de vervoerder die in Nederland bezorgt niet en tonen geen lokaal trackingnummer. Vanaf `Shipment transferred to the carrier.` ligt het pakket bij die vervoerder: vraag de verkoper welke dat is. Volgens de Douane maakt het transportbedrijf naast het internationale nummer een eigen Nederlands track & trace-nummer aan, dat je bezorger aan je doorgeeft. Krijg je dat, voeg het dan als apart pakket toe in Peek. Bezorgpogingen, niet-thuisberichten en hoe lang een pakket bij een afhaalpunt blijft, bepaalt die vervoerder.

**Douane en btw in Nederland.** Een pakket van buiten de EU moet bij de Douane worden aangegeven, meestal door je pakketbezorger of de verkoper. Volgens de Douane betaalt het bedrijf dat de aangifte doet sinds 1 juli 2026 € 3 invoerrechten per productcategorie voor zendingen tot en met € 150, en sinds 1 november 2026 daarnaast een Europese afhandelingsvergoeding van € 2 per productcategorie, ook boven € 150. Over beide bedragen komt btw. Het bedrijf kan ze aan je doorberekenen, meestal al bij het afrekenen, soms later via de bezorger. Daarnaast:

- **btw**, meestal 21% (9% voor onder meer boeken en tijdschriften): soms betaal je die al bij het bestellen, anders brengt het post- of koeriersbedrijf hem in rekening;
- **afhandelingskosten** van de pakketbezorger: een eigen vast bedrag per bezorger, dat de Douane niet bepaalt en dat iets anders is dan de Europese afhandelingsvergoeding.

De Douane stuurt je zelf geen rekening of betaalverzoek. Twijfel je over een betaalverzoek, neem dan contact op met de webshop of de bezorger via de gegevens op hun eigen website. De € 3 en € 2 gelden in de hele EU, dus ook in België. Meer in [pakketten bij de douane](guide:customs) (in het Engels).

## JETSPEED-pakket vast, niet gevonden of niet aangekomen

- **Niet gevonden op de tracker.** Kent JETSPEED het nummer niet, dan toont de site `未查询到对应订单，请确认您输入的单号无误。` ("Geen bestelling gevonden, controleer het ingevoerde nummer"). Controleer de twaalf cijfers na `JSD`. Heb je net besteld, geef de verkoper dan een dag of twee om het pakket aan JETSPEED te geven; staat het er na twee dagen nog niet, vraag de verkoper dan het nummer te bevestigen.
- **Blijft op `Order information received by the carrier.` of `[…] The order information has been sent`.** Er zijn alleen bestelgegevens: het pakket is nog niet in een magazijn van JETSPEED gescand. Gebeurt er na een paar dagen niets, vraag de verkoper dan of het echt is verstuurd.
- **Dagenlang geen nieuws.** Dat is normaal tijdens de internationale vlucht, het van de pallets halen (`During the panel removal process`) of de invoer. JETSPEED waarschuwt dat grenscontroles en feestdagen zijn updates wat kunnen vertragen.
- **Vast door ontbrekende documenten.** `Customs clearance pending: required paperwork not received.` en `Import clearance failed: insufficient documentation submitted.` betekenen dat er papieren ontbreken. Volgens JETSPEED moet de afzender meestal een handelsfactuur, een paklijst en een volmacht voor de douaneaangifte aanleveren: laat het de verkoper weten. Volgens de Douane betekent "customs" in een track & trace dat het pakket bij de inklaringsafdeling van de bezorger ligt, niet bij de Douane zelf, en kan de Douane je daar niet mee helpen. Je krijgt soms de gelegenheid om documenten aan te leveren; de afhandeling kan enkele weken duren, en reageer je niet op tijd of betaal je niet, dan stuurt de bezorger het pakket terug naar de afzender.
- **JETSPEED toont `Delivered`, maar je hebt niets.** Peek telt die regel niet als scan. Kijk in je brievenbus en bij de buren, en vraag de verkoper welke vervoerder bezorgt en met welk nummer. Zie ook [bezorgd maar niet ontvangen](guide:delivered-not-received) (in het Engels).
- **Kwijt, beschadigd of teruggestuurd.** De verkoper is de klant van JETSPEED: dien je klacht in bij de verkoper of het platform, die zich op zijn beurt tot de vervoerder wendt. Volgens Your Europe is de verkoper verantwoordelijk voor schade vanaf de verzending tot het moment dat je het pakket ontvangt, en moet hij binnen 30 dagen leveren, tenzij jullie iets anders hebben afgesproken. Is het dan nog niet bezorgd, wijs de verkoper daarop en geef hem een redelijke extra termijn; levert hij ook dan niet, dan mag je de aankoop annuleren en je geld terugkrijgen.

## Klantenservice en telefoonnummer van JETSPEED

Op [de contactpagina van JETSPEED](https://www.jetspeed-express.com/cms/c/contactus), bekeken op 5 december 2026:

- **Telefoon:** `（852）26681868` (`+852 2668 1868` vanuit Nederland), maandag tot en met zaterdag van 09:00 tot 18:00. De pagina noemt geen tijdzone.
- **E-mail:** `jetspeed-express@126.com`, voor vragen over vervoersoplossingen en documenten. Het formulier op de site opent alleen je mailprogramma met een bericht aan dat adres. JETSPEED zegt verzoeken die op werkdagen tussen 09:00 en 18:00 binnenkomen meestal dezelfde of de volgende werkdag te beantwoorden.
- **Centra:** Shenzhen (verzamelen, sorteren en export; maandag tot en met zaterdag 09:00–18:00) en Shanghai (maandag tot en met vrijdag 09:00–18:00), plus agenten in het buitenland op lokale werkdagen.
- **Online tracking:** [jetspeed-express.com/cms/c/orders](https://www.jetspeed-express.com/cms/c/orders), 24 uur per dag.

Volgens JETSPEED hoef je geen contact op te nemen om de tracking te bekijken. De site is bedoeld voor bedrijven die verzenden, niet voor ontvangers: heb je online besteld, ga dan eerst naar de verkoper of het platform. JETSPEED zegt dat een medewerker elk pakket met een probleem oppakt en binnen een werkdag laat weten hoe het verder gaat.

## Een JETSPEED-pakket volgen met Peek

- **Een `JSD`-nummer:** plak de 15 tekens (bijvoorbeeld `JSD482917360514`, verzonnen) in [Peek](/), dat JETSPEED meteen herkent ("Detected carrier").
- **Een JETSPEED-link:** een link `jetspeed-express.com/search_kuai_di/search/orderid/…` kiest ook JETSPEED, wat de vorm van de referentie ook is.
- **Een andere referentie:** plak hem gerust, Peek volgt meer dan 5.500 vervoerders. Wil je een referentie van 6 tot 40 letters en cijfers bij JETSPEED volgen, tik dan bij het toevoegen op "Change" (of op "Change carrier" bij een pakket dat er al staat) en kies JETSPEED onder "All carriers"; zoeken op `Jetspeed Express` of `捷速达` vindt het ook.

Peek leest de tracker van JETSPEED rechtstreeks en toont de fase ("Label created", "Received by carrier", "In transit" of "At customs"), elke regel in het Engels van JETSPEED, de plaats die de regel of de haken noemen, en het land van bestemming als de regel van het aankomstcentrum dat vermeldt. Het leest de tijden als Chinese tijd en toont ze in jouw tijdzone. JETSPEED geeft geen verwachte bezorgdatum, Peek dus ook niet. Peek schakelt niet zelf over naar de lokale vervoerder, omdat de tracker diens nummer niet toont: krijg je dat nummer van de verkoper of de bezorger, voeg het dan als nieuw pakket toe.

Zet JETSPEED stappen op zijn tracker met een tijd die volgens zijn klok nog moet komen, dan houdt Peek ze apart tot hun tijd. Boven in de geschiedenis staat dan "Other sites may show more steps, but they’re only predictions." en met "Show them" zie je elke stap grijs met zijn dag ("Predicted for Mon 12 Oct"), zonder dat de fase verandert of er een melding komt. Zodra JETSPEED een bezorgrit of aflevering toont, wordt die zin "JETSPEED’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." en staan de stappen waarvan de tijd voorbij is erbij als "Written in advance for …". Gaat het om `Delivered` en zegt geen enkele scan dat het pakket is aangekomen, dan zet Peek onder de status: "JETSPEED shows estimates rather than real scans. If you have any questions, contact the seller or JETSPEED."

Zolang JETSPEED je nummer niet kent, toont Peek "Waiting for JETSPEED" en blijft het kijken. Kent JETSPEED het na twee dagen nog niet en vindt geen trackingdienst het, dan meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen.

Peek controleert het pakket hooguit elke 10 minuten als je het open hebt, en anders elk uur. Na twee dagen zonder nieuws (12 uur als het nog op "Label created" of "Received by carrier" staat) kijkt Peek elk uur, ook als je het open hebt, en na zeven dagen zonder nieuws op "Label created" elke 6 uur. Antwoorden alleen trackingdiensten, dan kijkt Peek elk uur, en elke 3 uur na een dag zonder verandering. Staan de meldingen voor het pakket uit en heeft niemand Peek of de link van het pakket het afgelopen uur geopend, dan kijkt Peek elke 6 uur.

Staat een pakket op "Label created", "Received by carrier" of "In transit" en komt er vier dagen geen nieuwe scan bij, dan markeert Peek de dag van de laatste ("No tracking update since Mon 12 Oct"). Behalve bij "Label created" komt daar de opmerking bij "Parcels often go quiet on long flights, at customs or over a weekend." en de link "Get help from JETSPEED" naar de contactpagina van JETSPEED. Na drie weken wordt dat "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Bij "Label created" zegt Peek vanaf een dag na het label in plaats daarvan "The sender hasn’t handed it to JETSPEED yet." Met "Open the JETSPEED website" open je je pakket op de tracker van JETSPEED.

Voor meldingen kun je kiezen uit "Every scan", "Important steps" of "Delivery only". Peek volgt alleen de status van de zending: het kan niet namens jou contact opnemen met JETSPEED of de verkoper.

## Veelgestelde vragen over JETSPEED-tracking

### Wat is JETSPEED (捷速达国际快运)?

JETSPEED (捷速达国际快运有限公司, Jetspeed Express) is een Chinese expediteur, opgericht in 2012. Het begon met expreszendingen tussen Zuid-China en Hongkong en doet nu internationale express, lucht- en zeevracht, vervoer tussen China en Hongkong en logistiek voor verkopers in grensoverschrijdende e-commerce. Zijn gewone pakketnummers hebben 15 tekens: `JSD` en twaalf cijfers.

### Waarom vindt JETSPEED mijn JSD-nummer niet?

De site van JETSPEED toont `未查询到对应订单，请确认您输入的单号无误。` als het nummer nog niet in het systeem staat of een typfout bevat. Controleer of er precies twaalf cijfers na `JSD` staan, en vraag het de verkoper als het er na twee dagen nog niet is.

### Wie bezorgt JETSPEED-pakketten in Nederland?

Een lokale vervoerder waarmee het Europese agentennetwerk van JETSPEED werkt, maar de site en de tracker noemen die niet en tonen geen lokaal nummer. Vraag de verkoper welke vervoerder bezorgt; het Nederlandse track & trace-nummer van die vervoerder kun je ook in Peek volgen.

### Wat doe ik als JETSPEED `Delivered` toont en ik niets heb gekregen?

Peek ziet de bezorg- en afleverregels van JETSPEED als vooraf geschreven stappen, niet als scans: ze bewijzen niet dat het pakket is bezorgd. Is er niets gekomen, vraag de verkoper dan welke vervoerder bezorgt en met welk nummer, en dien een klacht in bij de verkoper als het pakket zoek blijft.

### Hoe neem ik contact op met JETSPEED?

Heb je online besteld, ga dan eerst naar de verkoper of het platform. Op de contactpagina van JETSPEED staan het telefoonnummer `（852）26681868` (`+852 2668 1868`, maandag tot en met zaterdag 09:00–18:00) en het e-mailadres `jetspeed-express@126.com`.

:::sources
- [JETSPEED: 首页 (home)](https://www.jetspeed-express.com/) – bedrijfsnaam, opgericht in 2012, express, lucht- en zeevracht, vervoer China–Hongkong, meerdere nummers met `;`
- [JETSPEED: 关于捷速达 (over ons)](https://www.jetspeed-express.com/cms/c/aboutus) – geschiedenis sinds 2012, e-commerceverkopers als klant, agentennetwerk in Europa (RTM/HAM), problemen binnen een werkdag opgepakt
- [JETSPEED: 运营项目 (diensten)](https://www.jetspeed-express.com/cms/c/services) – richtlijnen voor levertijden (2 tot 7 werkdagen, 3 tot 8 dagen, dezelfde of volgende dag), startpunt en uitzonderingen, documenten voor de douane
- [JETSPEED: 订单查询 (tracking)](https://www.jetspeed-express.com/cms/c/orders) – trackingpagina, `JSD` en twaalf cijfers, waar je het nummer vindt, vertraging door controles of feestdagen
- [JETSPEED: 联系我们 (contact)](https://www.jetspeed-express.com/cms/c/contactus) – telefoon `（852）26681868`, openingstijden, e-mail, formulier, reactietijd, centra in Shenzhen en Shanghai, agenten in het buitenland, tracking zonder contact
- [Douane: Extra kosten bij online bestellingen](https://www.douane.nl/onderwerpen/online-shoppen-en-pakketpost/shoppen-bij-een-buitenlandse-webwinkel/extra-kosten-bij-bestellen/) – € 3 invoerrechten en € 2 afhandelingsvergoeding per productcategorie, btw 21% en 9%, afhandelingskosten van de bezorger, geen betaalverzoek van de Douane
- [Douane: Waar is mijn pakket?](https://www.douane.nl/onderwerpen/online-shoppen-en-pakketpost/waar-is-mijn-pakket/) – Nederlands track & trace-nummer, "customs" is de inklaringsafdeling van de bezorger, documenten aanleveren, enkele weken, terug naar afzender
- [Europese Commissie: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – € 3 sinds 1 juli 2026 en € 2 sinds 1 november 2026 in de hele EU
- [Your Europe: Verzending en levering](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_nl.htm) – levering binnen 30 dagen, verantwoordelijkheid van de verkoper tot ontvangst, ontbinden bij te late levering
- [Universal Parcel Scraper: JETSPEED](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/jetspeed) – herkenning van `JSD` en twaalf cijfers, links, Engelse labels en hun fasen, Chinese tijd, vooraf geschreven bezorgrit en aflevering, stappen in de toekomst, melding bij onbekend nummer en plaatsen
:::
