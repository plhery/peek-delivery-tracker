---
title: JCEX-tracking: JCZ-nummers, statussen en wie bezorgt
description: Volg een JCEX-pakket uit China: hoe een JCZ-vrachtbriefnummer eruitziet, wat elke status betekent, wie in jouw land bezorgt en wie je vraagt als het vastloopt.
slug: jcex-tracking
published: 2026-11-28
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) is een logistiek bedrijf in Hangzhou, China, dat pakketten voor webwinkels naar het buitenland verstuurt en ze voor het laatste stuk overdraagt aan een vervoerder in jouw land, zoals [USPS](carrier:usps) in de Verenigde Staten of Colissimo in Frankrijk. Volg het nummer op de tracker van JCEX, [track.jcex.com](https://track.jcex.com/), of in het vak hierboven. De winkel geeft het nummer bij de verzendgegevens van je bestelling.

## JCEX-trackingnummer: hoe het eruitziet

JCEX publiceert geen nummerformaat. De vrachtbriefnummers beginnen met JCZ en eindigen op DH of IN. Met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 cijfers en DH (of IN, zoals `JCZ1234567890IN`): een vrachtbriefnummer van JCEX. |
| `JCZ123456789DH` | Maar 9 cijfers: een verkeerd getypt nummer, niet de vorm van JCEX. |

Kleine letters en spaties maken in Peek niet uit. De tracker van JCEX accepteert tot 100 nummers tegelijk, gescheiden door komma's.

**Waar je het vindt.** Geen enkele pagina van JCEX zegt hoe het nummer jou bereikt. De verkoper boekt het pakket en geeft het nummer in de verzendmail of op de bestelpagina. Kun je het niet vinden, zie dan [hoe je een trackingnummer vindt (in het Engels)](guide:find-tracking-number).

**Een tweede nummer.** De tracker van JCEX kan naast het vrachtbriefnummer een tweede nummer tonen, `跟踪单号` (trackingnummer), wanneer JCEX dat invult. Peek leest het niet: wanneer USPS of Colissimo bezorgt, verschijnen hun scans in plaats daarvan in de geschiedenis van JCEX.

## Trackingstatussen van JCEX uitgelegd

De tracker van JCEX is alleen in het Chinees, maar de tekst van elke regel kan Engels, Chinees of beide zijn, na een UTC-offset, een tijdstip en een plaats. De regels die mensen zien, in de volgorde waarin een pakket ze meestal tegenkomt, met wat Peek toont wanneer elk de nieuwste is:

| JCEX zegt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Shipment order info received` | De verkoper heeft de bestelling naar JCEX gestuurd. JCEX heeft het pakket nog niet. | "Label created" |
| `Arrive at the delivery point` | Het magazijn van JCEX in China heeft het pakket ontvangen. Niet jouw lokale afhaalpunt. | "In transit" |
| `Item outbound in sorting center` | Vertrokken uit het sorteercentrum van JCEX. | "In transit" |
| `Departed from origin facility to airport` | Onderweg naar de luchthaven. | "In transit" |
| `Flight dispatched（航班已飞）` | De vlucht is vertrokken. | "In transit" |
| `Flight arrived（航班已落地）` | Geland in het land van bestemming. | "In transit" |
| `Customs held（清关中）` | Invoerdouane. Het Chinese deel zegt "bezig met inklaren": niet per se een probleem. | "At customs" |
| `Clearance processing complete（清关完成）` | Door de douane heen. | "In transit" |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Wacht op de vrachtwagen naar de bezorgende vervoerder. | "In transit" |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Overgedragen aan het depot van de bezorgende vervoerder, niet aan jou. | "In transit" |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | De bezorgende vervoerder heeft het pakket. | "In transit" |
| `out for delivery` | Onderweg voor bezorging. | "Out for delivery" |
| `Delivered` | Bij jou bezorgd. | "Delivered" |

`The order information has been sent` en `货物电子信息已经收到` betekenen hetzelfde als de eerste rij, `到达收货点(包裹已入库)` dat een inzamelpunt van JCEX het pakket heeft ingeboekt. `under clearance` is invoerdouane en `CUSTOMS CLEARANCE COMPLETE` het einde daarvan. `InTransit_Arrival` en `InTransit_Departure` markeren een hub in Hongkong, en `turck transferring（卡车运输中）` (de spelling van JCEX) een pakket op een vrachtwagen. Na de overdracht volgen de eigen regels van de bezorgende vervoerder: die van USPS in het Engels, zoals `Departed USPS Regional Facility`, `In Transit to Next Facility` en `ARRIVAL AT POST OFFICE` (allemaal "In transit"), en die van Colissimo in het Frans. Colissimo's `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (op het lokale bezorgkantoor, wordt klaargemaakt voor de rit) verschijnt als "Out for delivery", en `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` als "Delivery attempted". `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` is alleen het label van de bezorgende vervoerder, voordat die het pakket heeft: "Label created".

Boven de regels plaatst de tracker van JCEX elk pakket onder een samenvattingslabel, uitgelegd in een toelichting: `收到信息` (wacht op ophaling), `运输中` (onderweg), `到达待取` (wacht bij een afhaalpunt), `派送途中` (onderweg voor bezorging), `投递失败` (mislukte bezorgpoging), `可能异常` (mogelijk probleem), `运输过久` (lang onderweg zonder bezorging) of `查询不到` (geen tracking gevonden).

Twee dingen brengen mensen in verwarring. JCEX boekt de overdracht aan het depot van de bezorgende vervoerder als bezorgd, waardoor de pagina een pakket als `已签收` (getekend voor ontvangst) kan labelen terwijl die vervoerder het nog heeft: lees de nieuwste regels. En `Arrive at the delivery point` komt aan het begin, in China, niet bij jou in de buurt.

## Wie bezorgt pakketten van JCEX

JCEX bezorgt zelf niet in jouw land. De pagina's van JCEX zeggen dat kleine pakketten (tot 2 kg, per luchtpost) door de post worden bezorgd, en zwaardere expreszendingen door de post of een commerciële koerier. In geschiedenissen gelezen op de tracker van JCEX bezorgde USPS in de Verenigde Staten en Colissimo, de pakketdienst van [La Poste](carrier:la-poste), in Frankrijk.

JCEX publiceert geen regels over bezorgpogingen, niet-thuisberichten, afhaalpunten of hoe lang een pakket wordt bewaard: die zijn van de bezorgende vervoerder, en diens regels in de geschiedenis van JCEX vermelden wat er is gebeurd. In één Franse geschiedenis schreef Colissimo dat het pakket niet kon worden bezorgd en de volgende dag opnieuw op bezorgrit zou gaan (behalve zondagen en feestdagen). Peek toont het eigen nummer van die vervoerder niet, dus vraag de verkoper erom als je een bezorging moet verzetten.

## JCEX-pakket komt niet aan of tracking zit vast

**Wie onderneemt actie.** De klanten van JCEX zijn de verkopers die ermee verzenden. JCEX publiceert geen claimroute voor ontvangers, dus neem voor een laat, verloren, beschadigd of teruggestuurd pakket contact op met de verkoper of de marktplaats waar je hebt gekocht.

**Nog geen tracking.** De tracker van JCEX toont `查询不到` zonder regels zowel voor een nieuw vrachtbriefnummer dat nog niet is gescand als voor een nummer dat hij niet kent; Peek toont ondertussen "Waiting for JCEX". Als het antwoord van JCEX het vrachtbriefnummer wel vermeldt, blijft dat staan tot de eerste scan, zonder verzoek het nummer te controleren. Als JCEX het nummer twee dagen later nog steeds niet kent en geen andere dienst heeft geantwoord, meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. In een Peek-account wordt het nummer daarna alleen nog 3 en 7 dagen na het toevoegen opnieuw gecontroleerd, en na 14 dagen niet meer, tenzij het pakket wordt ververst of de link ervan wordt geopend. Controleer het nummer hoe dan ook bij de verkoper als er niets verandert. Als `Shipment order info received` een dag later nog steeds de enige regel is, merkt Peek op dat de verkoper het pakket nog niet aan JCEX heeft overgedragen: vraag de verkoper wanneer dat gebeurt.

**Geen update.** JCEX zegt niet na hoe lang een pakket geldt als `运输过久`. Als er niets beweegt, vraag dan de verkoper, die het pakket heeft geboekt en navraag kan doen bij JCEX. Meer in [waarom tracking stopt met bijwerken (in het Engels)](guide:tracking-not-updating) en [pakketten uit China volgen (in het Engels)](guide:tracking-from-china); voor douanestops of invoerkosten, waartoe in de EU nu een afhandelingsvergoeding van €2 per soort product behoort (verschuldigd sinds 1 november 2026), zie [pakketten bij de douane (in het Engels)](guide:customs).

**Bezorgd maar niet daar.** Controleer of de bezorgregel van de bezorgende vervoerder komt, niet van de overdracht door JCEX. Als dat zo is, zie [bezorgd maar niet ontvangen (in het Engels)](guide:delivered-not-received).

## Contactnummer en klantenservice van JCEX

Op 21 oktober 2026 vermeldde JCEX één reeks kanalen, allemaal in China:

- **Hulplijn**: 400-887-1083, een Chinees servicenummer, 9:00 tot 18:00 Chinese tijd, maandag tot en met vrijdag. Gesloten in het weekend en op feestdagen.
- **E-mail**: cs@jcex.com.cn, dat de voettekst van de site het klachtenadres noemt.
- **WeChat**: een klantenserviceaccount, vermeld in de voettekst met dezelfde uren.
- **Hoofdkantoor**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, China.

De contactpagina noemt ook vestigingen in heel China, bedoeld voor verkopers, en geen contact voor ontvangers in het buitenland. Vraag de verkoper over je bestelling, en de bezorgende vervoerder over de eindbezorging.

## Een JCEX-pakket volgen met Peek

[Peek](/) noemt JCEX direct bij een `JCZ…DH`- of `JCZ…IN`-nummer, een vorm die geen enkele andere vervoerder in zijn catalogus deelt. Een track.jcex.com-link met `?nums=` en het nummer kan ook worden geplakt. Peek volgt alleen de JCZ-vrachtbriefnummers van JCEX: vraag voor een bestelnummer de verkoper om het vrachtbriefnummer.

Peek leest de eigen tracking van JCEX en toont de status, de geschiedenis met de plaats van elke scan op een kaart, het bezorgtijdstip en het land van bestemming. Het toont de Engelse tekst van een regel waar JCEX die heeft, en de regels van de bezorgende vervoerder zoals die ze schreef, behalve exacte overeenkomsten zoals `Delivered`, die in de eigen woorden van Peek verschijnen. `Arrive at the delivery point` en de overdracht aan het depot tellen als onderweg, niet als klaar om op te halen of bezorgd. Het tijdstip van elke scan wordt gelezen op de klok die JCEX opgeeft, die van China of van jouw land, en getoond in je eigen tijdzone. Regels die na de opvraging zijn gedateerd, en de tijdlijn die JCEX soms tot aan de overdracht vooruit schrijft, zijn geen scans: Peek laat ze weg uit de scans en toont een regel die JCEX herhaalt één keer. Een vooruit geschreven regel telt nooit als scan: hij verandert geen status of verwachte datum en stuurt geen melding. De geschiedenis opent dan met "JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." totdat het pakket is bezorgd of teruggestuurd, en "Show them" toont deze regels in het grijs, elk met "Predicted for" en de dag zolang die nog moet komen, of "Written in advance for" zodra die voorbij is. Is een van die regels een bezorging waarvan de tijd gekomen is, en zegt geen scan dat het pakket bezorgd of teruggestuurd is, dan zet Peek onder de status: "JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX."

Omdat JCEX geen bezorgende vervoerder noemt en Peek het tweede nummer niet leest, volgt Peek het JCEX-nummer tot het einde in plaats van over te schakelen op USPS of Colissimo, waarvan de scans via de geschiedenis van JCEX binnenkomen. Het toont voor JCEX geen verwachte bezorgdatum, dienst of afleverbewijs.

Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot eens per 10 minuten, of elke 2 minuten vanaf 6:00 lokale tijd op de dag dat het pakket onderweg is voor bezorging, zolang de eigen tracker van JCEX antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op die dag); anders elk uur. Peek kan je een melding sturen voor elke scan, alleen belangrijke stappen of "Delivery only". Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan niet namens jou contact opnemen met JCEX of de verkoper.

## Vragen over JCEX-tracking

### Is JCEX betrouwbaar?

Ja. JCEX is het merk van Jiacheng International Logistics, opgericht in 2000 in Hangzhou, China, waarin het in Shanghai beursgenoteerde Huamao Logistics sinds 2021 een belang heeft. Het zegt een aangewezen logistieke dienstverlener te zijn voor platforms als Alibaba.com, Cainiao en DHgate.

### Wat betekent "Arrive at the delivery point" bij JCEX?

Het betekent dat het magazijn van JCEX in China het pakket heeft ontvangen. Deze regel staat aan het begin van de geschiedenis, vóór de vlucht, en heeft niets te maken met een afhaalpunt bij jou in de buurt.

### Waarom zegt JCEX bezorgd terwijl ik mijn pakket niet heb?

JCEX boekt zijn overdracht aan het depot van de bezorgende vervoerder als bezorgd: de regel `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` betekent dat de lokale vervoerder het nu heeft. Wacht op de eigen regels van die vervoerder, eindigend met `Delivered`.

### Wie bezorgt JCEX-pakketten in de VS?

In de Amerikaanse geschiedenissen gelezen op de tracker van JCEX bezorgde USPS. Diens regels, zoals `ARRIVAL AT POST OFFICE` en `out for delivery`, verschijnen in de geschiedenis van JCEX.

### Hoe lang doet JCEX over de bezorging?

Op zijn lijn voor kleine pakketten geeft JCEX verkopers 13 tot 16 werkdagen naar de Verenigde Staten, 8 tot 11 naar het VK en 9 tot 13 naar Europa op. Houd de schatting van de winkel voor jouw bestelling aan.

:::sources
- [JCEX: 全球轨迹查询平台 (tracking)](https://track.jcex.com/) – alleen-Chinese tracker, tot 100 nummers, samenvattingslabels en toelichtingen, scanformuleringen, waargenomen bezorgende vervoerders, leeg tweede nummer, overdracht geboekt als bezorgd
- [JCEX: 联系我们 (contact)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – hulplijn, e-mail, uren, hoofdkantoor, vestigingen
- [JCEX: 佳成国际物流 (home page)](https://www.jcex.com/) – klachtenadres, WeChat-klantenservice, uren, belang van Huamao
- [JCEX: 佳成介绍 (about)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – opgericht in 2000, grensoverschrijdende e-commerceverkopers, Huamao 2021
- [JCEX: English site](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, platforms die het bedient, klachtenadres
- [JCEX: 国际小包 (small parcels)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – tot 2 kg, per luchtpost, bezorgd door de post, levertijden
- [JCEX: 国际快递与快运 (express and freight)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – bezorgd door de post of commerciële koeriers
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 afhandelingsvergoeding van de Unie vanaf 1 november 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per soort op afstand verkocht product, ongeacht de waarde
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – wat Peek toont, nummervorm, magazijn- en overdrachtsregels, scanformuleringen, doorgegeven regels van USPS en Colissimo, vooruit geschreven regels
:::
