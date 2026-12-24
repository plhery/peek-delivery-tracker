---
title: 17FEIA pakket volgen: FEI…YQ-nummers, statussen en bezorging
description: Volg een 17FEIA-pakket (一起飞) uit China: 17-tekens FEI…YQ-nummer, "Awaiting carrie scan" en douanestatussen, overdracht aan DPD/DHL/FedEx en hulp.
slug: 17feia-pakket-volgen
published: 2026-12-05
updated: 2026-12-25
---

Volg een pakket van 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) uit China door het 17-tekens `FEI…YQ`-nummer (`FEI`, twee letters zoals `SZ`, tien cijfers en `YQ`) in het vak hierboven of op www.17feia.com te plakken. 17FEIA verzendt pakketten vanuit zijn magazijnen in Shenzhen of Shanghai, klaart ze in bij de invoerdouane en draagt de bezorging over aan een lokale partner — wanneer de gegevens DPD Germany, DHL of FedEx met een partnernummer noemen, volgt Peek de overdracht automatisch.

## 17FEIA-track-and-tracenummer: hoe het eruitziet

Peek kent de nummers van 17FEIA als FEI, twee letters, tien cijfers en YQ: in totaal 17 tekens. Voor vertrek uit Shenzhen zijn de twee letters na FEI altijd SZ. Elk voorbeeld hieronder is verzonnen:

| Nummer | Wat het is |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, twee letters, tien cijfers en YQ: een 17FEIA-nummer. Peek noemt 17FEIA op basis van het nummer alleen. |
| `FEISZ482910573YQ` | Slechts negen cijfers: niet de vorm van 17FEIA. Controleer of er een cijfer ontbreekt. |
| `FEISZ4829105736AB` | Twee andere letters dan YQ aan het einde. Peek noemt 17FEIA niet op basis van het nummer alleen, maar vraagt aan de tracker van 17FEIA of die het pakket kent. |
| `HHWKG4829105736YQ` | YQ, maar met HHW vooraan: een nummer van [HuaHan Logistics](carrier:huahan). |

In Peek maken kleine letters, spaties en streepjes niets uit.

**Waar je het vindt.** In de verzendmail, op je bestelpagina of in je account bij een doorstuurservice als je die hebt gebruikt. Zie anders [hoe je je track-and-tracenummer vindt](guide:find-tracking-number). Later kunnen de gegevens van 17FEIA Peek ook het eigen nummer van de bezorgende vervoerder geven.

## Uitleg van 17FEIA-trackingstatussen

Het overzicht van 17FEIA geeft bij de meeste regels een kort label in het Chinees en een tekstregel, nieuwste eerst. Peek toont de Engelse tekst en leest de stap uit het label. De eigen regels van 17FEIA, in de volgorde waarin een pakket ze meestal tegenkomt:

| 17FEIA zegt | Wat dit voor jou betekent | Peek toont |
| --- | --- | --- |
| `Item information received.` | 17FEIA heeft de gegevens van het pakket, nog niet het pakket zelf. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Onderweg naar het magazijn van 17FEIA, dat het nog niet heeft. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | Het magazijn van 17FEIA in Shenzhen of Shanghai heeft het pakket. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Het magazijn wacht tot de klant van 17FEIA, die de zending heeft besteld, de bestelling bevestigt. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | De bestelling is bevestigd. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Het pakket heeft het magazijn verlaten. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Het pakket wordt in China aangegeven voor export, een routinestap vóór de vlucht. De douane houdt het niet vast en het is niet de douane van jouw land. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | De vlucht is uit China vertrokken. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Een tussenstop onderweg, gevolgd door de volgende vlucht. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Geland waar het pakket door de invoerdouane gaat. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Een douane-expediteur heeft de zending voor inklaring naar zijn magazijn gebracht. Geen bezorging bij jou. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | De invoerdouane controleert het pakket. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Nadat de vlucht op de inklaringshaven is geland, inspecteert de invoerdouane de zending en heeft deze nog niet vrijgegeven. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | De invoerdouane heeft het pakket doorgelaten. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Afgeleverd bij het depot van de bezorgende vervoerder. De eerste scan van die vervoerder volgt hierna ("carrie" is de spelling van de tracker). | "In transit" |

**Twee regels die niets veranderen.** `Estimated departure date:` gevolgd door een datum is een planning van vóór de vlucht, geen scan: Peek laat die weg. `Flight delayed.` (`航班延误`) betekent dat de vlucht vertraging heeft: Peek behoudt de status van de regel ervoor.

**De voortgangsbalk.** De trackingpagina van 17FEIA toont ook een balk van 仓库收货 (magazijnontvangst) via 飞机起飞 (vliegtuig opgestegen) en 飞机落地 (vliegtuig geland) naar 成功签收 (getekend voor ontvangst). Peek kopieert de balk niet, maar toont een regel met het label 成功签收 als "Delivered".

**De regels van de bezorgende vervoerder.** Na de overdracht kan de tracker van 17FEIA scans van de bezorgende vervoerder doorgeven, gelabeld 运输途中 (onderweg), in de eigen woorden van die vervoerder en met de plaats, zoals `The international shipment has been processed in the export parcel center` van DHL. Peek leest ze op basis van de tekst: een ontvangst blijft "In transit", terwijl uit voor bezorging of bezorgd de status verder zet.

**Waarom de tijden niet op volgorde lijken te staan.** De magazijnstappen in China staan in Pekingtijd (UTC+8), in de winter 8 uur vóór Londen en 13 uur vóór New York. De scans van de bezorgende vervoerder staan in lokale tijd. De vlucht- en douaneregels noemen geen plaats en de tijdzone die 17FEIA eraan geeft, is niet altijd de juiste. Houd de volgorde van de regels aan.

## Wie bezorgt 17FEIA-pakketten

Na de invoerdouane draagt 17FEIA het pakket over aan een vervoerder die het verder naar jou brengt. Op [17feia.com](https://www.17feia.com/) adverteert 17FEIA met bezorging vanaf 7 dagen in Europa, 6 dagen in het Verenigd Koninkrijk en 12 dagen in de VS.

**Wat de code van Peek laat zien.** Peek kent drie namen die 17FEIA aan zijn partners geeft: DPD-DE voor [DPD Germany](carrier:dpd-de), DE-DHL voor [DHL](carrier:dhl) in Duitsland en FEDEX-GROUND voor [FedEx](carrier:fedex). Hij leest vijf bestemmingen uit de gegevens van 17FEIA: Duitsland, Frankrijk, Nederland, Polen en de Verenigde Staten. Eén geschiedenis in de code van Peek laat zien hoe DHL in Duitsland een pakket bestemd voor Frankrijk aanneemt om het over te dragen aan het bedrijf dat daar bezorgt.

**Gemiste bezorging.** Pogingen en afhalen volgen de regels van de bezorgende vervoerder: vraag het daar met het eigen nummer van die vervoerder. Zie [gemiste bezorging](guide:missed-delivery).

**Douane in de EU.** Goederen die online buiten de EU worden gekocht, zijn sinds 1 juli 2026 onderworpen aan €3 invoerrecht per artikelsoort voor pakketten met een waarde tot €150, en sinds 1 november 2026 aan een EU-afhandelingsvergoeding van €2 per artikelsoort, ongeacht de waarde. Een artikelsoort zijn de goederen met dezelfde tariefindeling, omschrijving en, waar vereist, oorsprong. Peek kon niet nagaan hoe deze bij een 17FEIA-pakket worden geheven: vraag aan de verkoper of je doorstuurservice of ze bij je prijs waren inbegrepen. Elders hangt wat je verschuldigd bent af van je land. Zolang de invoerdouane de zending inspecteert en nog niet heeft vrijgegeven, vermeldt het overzicht van 17FEIA `Customs inspection in Progress, Release Pending.` Zie [pakketten bij de douane](guide:customs) en, voordat je betaalt na een sms of e-mail, [valse sms'jes over pakketbezorging](guide:delivery-scam-texts).

## 17FEIA-pakket werkt niet bij, kwijt of retour

17FEIA werkt voor degene die de zending heeft geboekt: de verkoper of de doorstuurservice die je hebt gebruikt. Neem bij een vertraagd, kwijtgeraakt, beschadigd of geretourneerd pakket eerst contact met hen op.

**Nummer niet gevonden.** Voor een nummer dat de tracker van 17FEIA niet kent, toont hij geen voortgang. Het pakket toont "Waiting for 17FEIA" en Peek blijft controleren. Als 17FEIA het nummer na twee dagen nog steeds niet kent en niets anders ervoor heeft geantwoord, meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. Controleer het nummer aan de hand van het verzendbericht: FEI, twee letters, tien cijfers, YQ.

**Vast op `The order has information pending customer confirmation.`** Als je een doorstuurservice hebt gebruikt, controleer daar dan je account of berichten. Vraag het anders aan de verkoper.

**Stil na de vlucht.** Na `Flight has departed.` kan er dagenlang niets nieuws verschijnen. Na vier dagen zonder nieuwe regel markeert Peek het pakket met de dag van die regel ("No tracking update since Mon 12 Oct"). Zie [waarom tracking stopt met bijwerken](guide:tracking-not-updating) en [pakketten uit China volgen](guide:tracking-from-china).

**Bezorgd, maar niets ontvangen.** Kijk rond je woning en vraag het aan de buren, daarna aan de bezorgende vervoerder en de verkoper. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Kwijt of retour.** Vraag de verkoper of doorstuurservice om terugbetaling of een nieuw pakket. Zie [verloren pakketten](guide:lost-parcel) en [retour afzender](guide:returned-to-sender).

## Contact en klantenservice van 17FEIA

Op [17feia.com](https://www.17feia.com/) staan (op 23 december 2026) telefoonnummer `400-880-9976`, een Chinees servicenummer, e-mailadres `info@17feia.com` en het kantooradres in Shanghai: `上海市闵行区中春路7001号明谷科技园G栋7层`. Vraag voor je bestelling de verkoper of doorstuurservice die de zending heeft geboekt: zij zijn de klanten van 17FEIA. Vraag voor de bezorging de bezorgende vervoerder.

## Volg een 17FEIA-pakket met Peek

[Peek](/) noemt 17FEIA meteen aan de hand van een FEI…YQ-nummer ("Detected carrier"): geen enkele andere vervoerder die Peek volgt gebruikt deze vorm. Een link naar de trackingpagina van 17FEIA met het nummer na `orderNumber=` werkt ook. Postcode of account zijn niet nodig.

Plak elk ander nummer, zoals dat van de bezorgende vervoerder, toch gewoon: Peek volgt meer dan 5.500 vervoerders. Wanneer de vorm bij meerdere vervoerders past maar bij geen enkele met zekerheid, toont Peek "Checking tracking services…" terwijl het rondvraagt; wanneer de vorm nergens bij past, zoekt Peek het op zodra je het toevoegt. Om de vervoerder zelf in te stellen, tik je op "Change" en zoek je op 17FEIA, Feia of 一起飞, of gebruik je "Change carrier" bij een pakket dat je al hebt toegevoegd. Peek vraagt 17FEIA alleen naar nummers bestaande uit FEI, twee letters, tien cijfers en twee letters: voor een ander nummer zegt de regel dat 17FEIA "doesn’t issue numbers like this one".

Peek toont de status, elke regel in het Engels van 17FEIA met de plaats waar die wordt genoemd, en het land van bestemming. Het leest de magazijnstappen in Pekingtijd en de scans van de bezorgende vervoerder in de lokale tijd van hun plaats, en toont tijden in de tijdzone van je apparaat. De vlucht- en douaneregels noemen geen plaats, dus neemt Peek de klok van de regels eromheen: Pekingtijd tot een regel zegt dat de vlucht is aangekomen, daarna de klok van de bezorgende vervoerder als 17FEIA diens scans doorgeeft, anders die van jouw land. Die tijden kunnen een paar uur afwijken. Peek laat de voortgangsbalk, de herkomst, postcodes en het gewicht weg. 17FEIA geeft geen verwachte bezorgdatum, servicenaam, afzender- of ontvangergegevens en geen bezorgbewijs.

Wanneer 17FEIA DPD Germany, DHL of FedEx noemt met een nummer in de vorm van die vervoerder, geeft de pakketkaart dat aan ("Delivery with DPD Germany", bijvoorbeeld) en vermeldt dat nummer na dat van 17FEIA. Zolang die vervoerder alleen de vooraanmelding van het pakket heeft, zonder eigen scan, toont de kaart in plaats daarvan "Announced to …, not received yet". Zodra die vervoerder een scan toont die minstens zo recent is als de nieuwste van 17FEIA, volgt Peek het pakket daar en bewaart de geschiedenis van 17FEIA. Wanneer de tracker van 17FEIA niet bereikbaar is, vraagt Peek in plaats daarvan trackingdiensten en toont hun geschiedenis, in hun woorden.

Terwijl je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, en tot elke 2 minuten vanaf 6.00 uur lokale tijd op de dag dat het pakket uit voor bezorging gaat, zolang de eigen tracker van 17FEIA antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een rustige dag en tot elke 15 minuten op die dag); anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je melden bij "Every scan", "Important steps" of "Delivery only"; "Important steps" omvat de douane op de inklaringshaven, niet de exportaangifte in China. Peek kan geen contact opnemen met 17FEIA, de verkoper of je doorstuurservice namens jou.

## Vragen over 17FEIA-tracking

### Wat is 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) is een Chinees grensoverschrijdend logistiek bedrijf dat pakketten ontvangt in zijn magazijnen in Shenzhen of Shanghai, ze per vliegtuig of vrachtwagen naar het buitenland stuurt en na de invoerdouane overdraagt aan een lokale vervoerder. De vrachtbrieven tellen 17 tekens: `FEI`, twee letters, tien cijfers en `YQ`.

### Waar kan ik een FEI…YQ-nummer volgen?

Plak het volledige 17-tekens `FEI…YQ`-nummer (of een `17feia.com`-link met `orderNumber=`) in het vak hierboven in Peek, dat 17FEIA direct herkent, of zoek het rechtstreeks op via www.17feia.com.

### Wat betekent "Arrived at delivery hub，Awaiting carrie scan." bij 17FEIA-tracking?

De invoerdouane is afgerond en 17FEIA heeft het pakket afgegeven bij het depot van de lokale bezorgvervoerder ("carrie" is de spelling van 17FEIA), in afwachting van de eerste scan van die vervoerder. Zodra de lokale vervoerder het scant, kan diens tracker eerder bijwerken dan die van 17FEIA.

### Wie bezorgt 17FEIA-pakketten na de douane?

De lokale vervoerder aan wie 17FEIA het pakket na inklaring overdraagt. De code van Peek herkent overdrachten aan DPD Germany (`DPD-DE`), DHL in Duitsland (`DE-DHL`) en FedEx (`FEDEX-GROUND`) wanneer het overzicht van 17FEIA die vervoerder en dat nummer bevat; vraag het anders aan de verkoper of doorstuurservice.

### Met wie neem ik contact op als mijn 17FEIA-pakket vastzit of kwijt is?

Neem contact op met de verkoper of doorstuurservice die de zending heeft geboekt: zij zijn de klant van 17FEIA (op de website staan telefoonnummer `400-880-9976` en e-mailadres `info@17feia.com`). Zodra een lokale vervoerder het pakket heeft gescand, neem je over de bezorging contact op met die vervoerder.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 invoerrecht per artikelsoort tot €150 sinds 1 juli 2026, €2 EU-afhandelingsvergoeding sinds 1 november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per artikelsoort ongeacht de waarde, wat een artikelsoort is
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namen, nummervorm en vertrek uit Shenzhen, tracker en link, labels, regels en stappen (inclusief de douane-inspectie), voortgangsbalk, magazijnen, klokken, partners, bestemmingen, wat Peek leest, de overdracht
:::
