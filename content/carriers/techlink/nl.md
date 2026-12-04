---
title: Techlink-tracking: ZHPHD-nummers, statussen en hulp
description: Volg een Techlink-pakket (智禾) uit China: hoe een ZHPHD-nummer eruitziet, wat de scans betekenen, wie bezorgt en wat te doen als de tracking stopt.
slug: techlink-tracking
published: 2026-11-28
updated: 2026-11-28
---

Techlink (智禾国际物流, Zhihe International Logistics) is een logistiek bedrijf uit Shenzhen dat pakketten uit China naar Europa en Amerika verstuurt voor webwinkels. De nummers beginnen met ZHPHD en eindigen op ML: typ het jouwe in op de trackingpagina van Techlink, www.techlinksz.cn/trajectory, of in het vak hierboven. De winkel die je bestelling verzond geeft het nummer bij de verzendgegevens.

## Techlink-trackingnummer: hoe het eruitziet

Techlink publiceert geen nummerformaat. De vrachtbriefnummers tellen 19 tekens: ZHPHD, zes cijfers die als datum lezen (jaar, maand, dag), nog zes cijfers en ML. Met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, een datum, zes cijfers, ML: een vrachtbriefnummer van Techlink. |
| `ZHPHD261301000000ML` | Maand 13 is geen datum: niet de vorm van Techlink. Controleer op een typefout. |
| `RR482910576CN` | Twee letters, negen cijfers en CN: een nummer van [China Post](carrier:china-post), niet van Techlink. |

Kleine letters en spaties maken niet uit wanneer je het nummer in Peek plakt. Heb je een nummer met een andere vorm, zie dan [formaten van trackingnummers (in het Engels)](guide:tracking-number-formats).

**Waar je het vindt.** De klanten van Techlink zijn verkopers. De startpagina zegt dat de lijnen voor kleine pakketten naar Europa en Amerika verkopers bedienen op Amazon, Walmart en "TK", en zelfstandige webwinkels. AliExpress, Temu of Shein worden niet genoemd. De verkoper boekt het pakket en geeft het nummer door, meestal in de verzendmail of op je bestelpagina. Kun je het niet vinden, zie dan [hoe je een trackingnummer vindt (in het Engels)](guide:find-tracking-number).

## Trackingstatussen van Techlink uitgelegd

De trackingpagina van Techlink accepteert tot 40 nummers tegelijk, één per regel of gescheiden door komma's. De pagina is in het Chinees, ook nadat je het menu op Engels zet. Voor elk nummer toont hij de nieuwste scan, hoeveel scans er zijn (`条轨迹`, "scans") en het land van vertrek en aankomst, in het Chinees. Klik op de rij, of op `展开全部` ("alles uitklappen"), om elke scan met tijd en plaats te zien.

Een gekleurd teken vóór elk nummer vat de nieuwste scan samen: ▤ in het magazijn van Techlink, ➤ onderweg of uit voor bezorging, een groene ✓ bezorgd, een rode ! een probleem zoals een mislukte bezorging, en ? niets gevonden.

Techlink publiceert geen lijst van zijn scans. Het legt elke scan in het Engels en Chinees vast, met het tijdstip en bij de meeste ook het land. De regels die tot nu toe op de tracker zijn gezien:

| Techlink zegt | Wat het voor jou betekent |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | De verkoper heeft de bestelgegevens naar Techlink gestuurd. Techlink heeft het pakket nog niet. |
| `Parcel has been received and processed at original facility` (仓库入库) | Het pakket is ingeboekt in het magazijn van Techlink in China. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Ingepakt voor de lijn naar het buitenland en klaar om China te verlaten. |
| `Departed from the original facility` | Vertrokken uit het magazijn van Techlink in China. |
| `Export customs declaration completed` | De Chinese uitvoeraangifte, vastgelegd nadat het pakket het magazijn verliet. Het pakket staat niet vast bij de douane. |
| `Parcel is in transit to origin airport` | Onderweg in China, van het magazijn naar de vertrekluchthaven. |
| `Depart from the original airport` | De vlucht is vertrokken vanaf de luchthaven in China. |
| `Arrive at the destination airport` | De vlucht is geland in het land van bestemming. Invoerinklaring volgt hierna. |
| `Shipment Received at Facility` | Aangekomen bij een hub in het bestemmingsland, na de vlucht. |
| `Your shipment has arrived at sorting center` | In een sorteercentrum in het bestemmingsland, na de vlucht. |
| `Your shipment has been processed at sorting center and ready for shipping` | Dat sorteercentrum heeft het gesorteerd voor het volgende traject. |
| `Your shipment has departed from the transit origin` | Vertrokken uit dat sorteercentrum voor het volgende traject. |
| `In transit, it is currently in transit to the next facility` | Onderweg tussen twee vestigingen in het bestemmingsland. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Voor een pakket naar Australië: J&T Express Australia heeft het na de vlucht van Techlink overgenomen. Het klantenservicenummer van J&T kan volgen. |
| `The parcel is dispatched from the transit center to the next destination` | Scan van J&T Express Australia: vertrokken uit een transitcentrum naar het volgende traject. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Scan van J&T Express Australia: aangekomen in een distributiecentrum en klaar voor het volgende traject. |

In Peek is de status van het pakket "Label created" na de eerste regel, "Received by carrier" na de tweede en "In transit" na elk van de overige regels.

Voor een nummer dat hij niet kent, toont de pagina `查询不到轨迹` ("geen tracking gevonden"), `未知 → 未知` (onbekende landen) en `暂无最新轨迹` ("nog geen nieuwste scan").

## Wie bezorgt pakketten van Techlink

Techlink zegt dat niet. De startpagina beschrijft deur-tot-deurlijnen: luchtvracht vanuit China, inklaring door een eigen buitenlands bedrijf opgericht in 2023 en bezorging via eigen accounts bij vervoerders in het land van bestemming. Geen van die vervoerders wordt op de site genoemd en de tracking geeft geen naam van een vervoerder. In Italië tonen geschiedenissen die Peek heeft gelezen echter pakketten die naar [iMile](carrier:imile) gaan: de tracking van Techlink geeft regels van iMile door die openen met de naam van het centrum tussen haken, zoals `【Milan center】Parcel shipped to【VEN 07】.` In Australië neemt [J&T Express Australia](carrier:j-and-t-au) pakketten na de vlucht van Techlink over: de scans verschijnen in de geschiedenis van Techlink vanaf `The parcel has been successfully picked up and is being prepared for transportation.` (zie de tabel hierboven). In de Verenigde Staten geeft Techlink de scans door van [YWE](carrier:ywe), dat daar een deel van de pakketten bezorgt, zoals `Parcel departed from Facility.` en `Parcel received by local Facility.` (het bezorgstation), tot aan `Parcel is out for delivery.` of een mislukte bezorging.

De gegevens van de tracker kunnen het eigen nummer van de bezorgende vervoerder bevatten, maar zonder diens naam, en de pagina van Techlink heeft er geen veld voor. Zodra je weet welke vervoerder bezorgt, heeft diens tracking de rest en gelden zijn regels voor bezorgpogingen, niet-thuisberichten, afhaalpunten en bewaartermijnen. Techlink publiceert geen van deze regels.

De deur-tot-deurexpresdienst van Techlink wordt geleverd met betaalde rechten (DDP) of onbetaalde rechten (DDU). Welke de verkoper boekte bepaalt of invoerkosten voor jou kunnen zijn: zie [pakketten bij de douane (in het Engels)](guide:customs).

## Techlink-pakket komt niet aan of tracking zit vast

**Alleen `Parcel electronic information received`.** De verkoper heeft het pakket aangemeld, maar het heeft het magazijn van Techlink nog niet bereikt. Volgt er na enkele dagen niets, vraag de verkoper dan of het is verzonden.

**Vast na `Arrive at the destination airport`.** De vlucht is in jouw land geland. Invoerdouane en de overdracht aan de lokale vervoerder volgen hierna en kunnen dagen zonder scan opleveren. Na deze regel toonde de tracker van Techlink tot nu toe alleen stappen binnen het bestemmingsland: een hub, een sorteercentrum en de verdere rit daarvandaan, de vijf regels beginnend met `Shipment Received at Facility` in de tabel hierboven, en bij sommige pakketten de eigen scans van de bezorgende vervoerder in diens woorden, tot aan `Parcel is out for delivery.`, de bezorging of een mislukte bezorging. Blijft het stil, vraag de verkoper dan welke vervoerder in jouw land bezorgt en om het nummer van die vervoerder. Meer in [waarom tracking stopt met bijwerken (in het Engels)](guide:tracking-not-updating) en [een pakket uit China volgen (in het Engels)](guide:tracking-from-china).

**Niets gevonden.** Controleer het nummer bij de verkoper: een ZHPHD-nummer heeft precies 19 tekens. Een pakket dat de verkoper net heeft geboekt toont mogelijk ook nog niets.

**Kwijt, beschadigd of bezorgd maar niet daar.** Techlink publiceert geen claimprocedure voor ontvangers. De verkoper heeft het contract met Techlink, dus vraag de verkoper of de marktplaats om terugbetaling of een nieuw pakket. Zie [verloren pakketten (in het Engels)](guide:lost-parcel) en [bezorgd maar niet ontvangen (in het Engels)](guide:delivered-not-received); voor een Amazon-bestelling, [Amazon-bestellingen volgen (in het Engels)](guide:amazon-orders).

## Contactnummer en klantenservice van Techlink

De website van Techlink, www.techlinksz.cn, vermeldt geen telefoonnummer, e-mailadres of kantooradres. De link 联系我们 (contact) leidt nergens heen en de site heeft geen chat of contactformulier.

Voor alles over je bestelling is de verkoper degene die je moet vragen. Voor een bezorgprobleem in jouw land neem je contact op met de lokale vervoerder zodra je weet welke dat is.

## Een Techlink-pakket volgen met Peek

[Peek](/) noemt Techlink direct bij een ZHPHD-nummer: geen enkele andere vervoerder in zijn catalogus gebruikt die vorm. Er is geen Techlink-link om te plakken, omdat de trackingpagina het nummer niet in het webadres zet.

Peek leest de eigen tracker van Techlink, dezelfde die de trackingpagina gebruikt, en toont de status, elke scan met zijn land en het bestemmingsland. De Engelse regels van Techlink staan er zoals het bedrijf ze schrijft. De eigen scans in China en elke buitenlandse scan die opent met een centrumnaam tussen haken (`【…】`) worden gelezen op Chinese tijd; de scans van J&T Express Australia op een pakket naar Australië op de tijd van Sydney, ongeacht in welke staat het depot ligt; elke andere scan op de klok van zijn land. Peek toont elke tijd in de tijdzone van je apparaat. Techlink geeft geen verwachte bezorgdatum, gewicht of dienstnaam, dus Peek toont geen daarvan.

Wanneer de gegevens van Techlink het nummer van de bezorgende vervoerder bevatten, kijkt Peek naar de vorm ervan. Een internationaal postaal nummer (twee letters, negen cijfers, twee letters) wijst naar de post van het bestemmingsland; een nummer dat maar één vervoerder in de catalogus van Peek gebruikt wijst naar die vervoerder. Wanneer Peek de eigen tracking van die vervoerder leest, vraagt hij die op en schakelt hij erop over zodra daar voortgang verschijnt die minstens zo recent is als die van Techlink. Het pakket behoudt zijn ZHPHD-nummer en toont het andere nummer erbij. Anders blijft Peek op de tracker van Techlink, waarvan de tot nu toe geziene regels eindigen bij `Arrive at the destination airport` of een paar stappen later, in het bestemmingsland: houd er rekening mee dat de geschiedenis daar eindigt.

Terwijl je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot eens per 10 minuten, en vanaf 6:00 lokale tijd op de dag dat het pakket onderweg is voor bezorging tot eens per 2 minuten zolang de eigen tracker van Techlink antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op die dag); anders elk uur. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Voor meldingen kun je kiezen voor "Every scan", "Important steps" of "Delivery only". Het kan niet namens jou contact opnemen met Techlink of de verkoper.

## Vragen over Techlink-tracking

### Wat is Techlink?

Techlink is 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), een bedrijf dat pakketten uit China verzendt voor webwinkels, met lijnen voor kleine pakketten naar Europa en Amerika. De website is www.techlinksz.cn.

### Wat is een ZHPHD-trackingnummer?

Een vrachtbriefnummer van Techlink: ZHPHD, zes cijfers die als datum lezen, nog zes cijfers en ML. Volg het op de trackingpagina van Techlink of in Peek, dat het direct herkent.

### Wie bezorgt pakketten van Techlink?

Een vervoerder in jouw land die Techlink niet noemt; in Italië heeft de tracking scans van iMile doorgegeven, in de Verenigde Staten die van YWE en in Australië die van J&T Express Australia, dat pakketten na de vlucht overneemt. De tracker kan het nummer van die vervoerder bevatten zonder diens naam, dus vraag de verkoper welke vervoerder het is, of laat Peek het nummer volgen wanneer de vorm de vervoerder verraadt.

### Waarom is mijn Techlink-tracking gestopt?

De scans die tot nu toe op de tracker van Techlink zijn gezien eindigen wanneer de vlucht in jouw land landt (`Arrive at the destination airport`) of een paar stappen later, bij een hub of sorteercentrum daar of onderweg tussen twee vestigingen (`In transit, it is currently in transit to the next facility`); voor sommige pakketten geeft Techlink ook de scans van de bezorgende vervoerder door, tot aan `Parcel is out for delivery.`, de bezorging of een mislukte bezorging. Wat er na de overdracht gebeurt staat op de tracking van de lokale vervoerder, dus vraag de verkoper om die vervoerder en het nummer, en neem contact op met de verkoper als het pakket te laat is.

:::sources
- [Techlink: 智禾官网 (home)](http://www.techlinksz.cn/) – bedrijfsnaam, lijnen voor kleine pakketten naar Europa en Amerika, Amazon, Walmart, TK en zelfstandige winkels, DDU en DDP deur-tot-deur, inklaring in het buitenland en het bedrijf uit 2023, bezorgaccounts op bestemming, contactlink zonder doel
- [Techlink: 轨迹跟踪 (tracking)](http://www.techlinksz.cn/trajectory) – tot 40 nummers, Chinese pagina, landen, statustekens, antwoord voor een onbekend nummer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD-nummervorm, scanformuleringen in het Engels en Chinees, regels van iMile in Italië, overname door J&T Express Australia in Australië, scans van YWE in de Verenigde Staten, antwoorden van de tracker en nummer van de bezorgende vervoerder, wat Peek toont
:::
