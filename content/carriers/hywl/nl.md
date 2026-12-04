---
title: HYWL volgen: Huiyi Logistics TRK-nummers en scans
description: Volg een HYWL-pakket (Huiyi Logistics, 汇一物流) uit China: hoe TRK-nummers eruitzien, wat Engelse en Chinese scans betekenen en wie je moet vragen.
slug: hywl-pakket-volgen
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) is 深圳市汇一物流有限公司, een logistiek bedrijf in Shenzhen, China, dat pakketten voor webverkopers naar het buitenland verzendt. Als een webshop je bestelling met HYWL heeft verstuurd, bestaat je nummer uit TRK gevolgd door twaalf tekens, of uit vier letters, twee cijfers, een D, vier cijfers en vier letters: plak het in het vak hierboven. De eigen tracker van HYWL staat op zijn website in het Chinees, en de stappen verschijnen in het Engels, Chinees of allebei. HYWL noemt het bedrijf dat in jouw land bezorgt niet.

## HYWL-trackingsnummer: hoe het eruitziet

De nummers van HYWL komen in twee indelingen voor, beide 15 tekens lang. Met verzonnen tekens:

| Nummer | Wat het is |
| --- | --- |
| `TRK000000000000` | TRK en twaalf tekens, telkens een cijfer of een letter van A tot en met F: het voorbeeld op de website van HYWL. |
| `AAAA00D0000AAAA` | Vier letters, twee cijfers, D, vier cijfers en vier letters: de andere indeling van HYWL. |
| `TRK00000000000` | Slechts elf tekens na TRK: niet het formaat van HYWL. Controleer of er een teken ontbreekt. |

Geen enkele andere vervoerder in de catalogus van Peek gebruikt deze indelingen, maar beide zijn slechts zwakke herkenningen, dus Peek checkt eerst bij de tracker van HYWL voordat het een nummer aan HYWL toewijst (meer hieronder). Spaties, streepjes en kleine letters maken in Peek niet uit. De eigen tracker van HYWL leest het nummer exact zoals getypt, dus typ het daar in hoofdletters.

**Waar je het vindt.** De verkoper meldt het pakket aan bij HYWL en geeft het nummer door in de verzendmail of op je bestelpagina. Kun je het niet vinden? Zie [hoe je je trackingsnummer vindt](guide:find-tracking-number).

**Een trackinglink.** Een link naar de tracker van HYWL die eindigt op `?number=` of `?trackingNumber=` en een nummer opent precies dat ene pakket. Plak de hele link in Peek: de app leest het nummer en plaatst het pakket direct onder Huiyi Logistics.

## Uitleg van HYWL-trackingstatussen

Het overzicht van HYWL geeft elke stap een status en een tekst. De tracker toont de status van het pakket bovenaan, gevolgd door tijdstip, tekst en plaats van elke stap, oudste eerst. De statussen:

| HYWL-status | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Picked Up` | HYWL heeft het pakket. | "Received by carrier" |
| `In Transit` | Alles vanaf het vertrek bij het innamepunt van HYWL in China tot de rit binnen jouw land. | "In transit" |
| `Customs` | Een douanestap. De varianten in de code van Peek geven aan dat de Chinese uitvoerinklaring klaar is. | "In transit" voor die stappen, "At customs" voor elke andere |
| `Out for Delivery` | Onderweg voor bezorging. | "Out for delivery" |
| `Delivered` | Bezorgd. | "Delivered" |

De teksten vertellen meer. In de volgorde waarin een pakket ze krijgt:

| Wat HYWL meldt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) heeft het pakket ingenomen. Dit is de eerste stap, met plaatsnaam en kantoorcode. | "Received by carrier" |
| `Departed Pickup Point`, `离开收寄点` | Het pakket heeft het innamepunt van HYWL verlaten. | "In transit" |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Bij een verwerkingscentrum in China, en daarna vertrokken. | "In transit" |
| `邮件到达处理中心`, `邮件离开处理中心` | Aangekomen bij een verwerkingscentrum, daarna weer vertrokken. | "In transit" |
| `Received by Carrier`, `承运商接收` | De vervoerder op de lijn van HYWL heeft het pakket van HYWL overgenomen. Het is geen nieuwe zending. | "In transit" |
| `Departure from`, `启运` | Vertrokken uit de plaats tussen haakjes. | "In transit" |
| `In Transit`, `快件在该国内转运中, 干线中转` | Onderweg. De Chinese tekst zegt dat het binnen China over de hoofdlijn beweegt. | "In transit" |
| `Customs Clearance Completed`, `出口清关完成` | De Chinese exportdouane is afgerond. Niet de douane van jouw land. | "In transit" |
| `Departure from International Hub`, `Arrival at Transit Hub` | Vertrokken uit een internationale hub, daarna aangekomen bij een doorvoerhub onderweg. | "In transit" |
| `Arrival at` | Aangekomen in het land van bestemming, aangeduid met de landcode tussen haakjes. | "In transit" |
| `邮件在该国内转运中` | Onderweg binnen het land van bestemming. | "In transit" |
| `Arrival at Processing Center`, `Departure from Processing Center` | Bij een verwerkingscentrum in jouw land en daarna vertrokken, met jouw plaatsnaam tussen haakjes. | "In transit" |
| `Dispatching`, `出门投递` | Onderweg voor bezorging. | "Out for delivery" |
| `Delivered`, `已妥投` | Bezorgd. | "Delivered" |

**Plaatsen.** Stappen van HYWL in jouw land noemen je woonplaats en postcode, en de eerste stap noemt een plaatsnaam en kantoorcode. Als plaats van elke stap neemt Peek alleen de plaatsnaam, maar de tekst van de stap behoudt de postcode en elke naam achter "signed by" of 签收人, zoals HYWL ze schrijft. Een gedeelde link toont de bezorging als "Delivered" en laat de andere stappen weg die je woonplaats en postcode noemen.

**Stappen in twee talen.** Wanneer HYWL een stap eerst in het Engels en daarna in het Chinees met dezelfde plaats schrijft (bijvoorbeeld `Dispatching` en dan `出门投递`), bewaart Peek alleen het Engelse deel met de plaats tussen vierkante haken.

**Tijden.** De tracker van HYWL drukt elke tijd af zonder tijdzone. Stappen met een plaatsnaam in het Chinees, of in Shenzhen, Guangzhou, Dongguan, Huizhou of Hongkong, staan op Peking-tijd: in de winter is 20:00 daar 12:00 in Londen en 7:00 's ochtends in New York.

**Vooruitgedateerde stappen.** De trackingpagina van HYWL vermeldt dat medewerkers de zendingen aanmaken en de tracking bijhouden in een interne backoffice. Het overzicht kan stappen bevatten met een tijdstip later dan het moment waarop je kijkt, en de tracker van HYWL toont ze toch, onder een status die ook vooruit kan lopen. Peek houdt elke vooruitgedateerde stap uit de tracker van HYWL tegen tot het tijdstip is verstreken: een stap in China volgens Peking-tijd, elke andere gelezen als UTC. Peek baseert zich op de stappen die het behoudt, niet op de status van HYWL. Een vooruitgedateerde stap is nog niet gebeurd, zelfs `Delivered` niet.

## Wie bezorgt HYWL-pakketten

De website van HYWL meldt dat het bedrijf lijnen met bezorging in het buitenland aanbiedt, maar noemt geen enkele bezorgpartij, en de tracker van HYWL geeft noch het bedrijf noch diens pakketnummer. De code van Peek noemt er ook geen voor enig land. Daarom weet Peek niet wie HYWL-pakketten bezorgt in de VS, het Verenigd Koninkrijk, Ierland, Canada of Australië, en kan het pakket daar niet aan overdragen.

De eigen stappen van HYWL lopen door tot aan bezorging: `Dispatching`, daarna `Delivered`. Peek vond geen levertijden van HYWL en geen regels voor bezorgpogingen, niet-thuisbriefjes, afhaalpunten of bewaartermijnen: die gelden vanuit het bezorgbedrijf. Gaat een bezorging mis, vraag dan aan de verkoper welk bedrijf je bestelling bezorgt en om het bijbehorende trackingsnummer, en zie [gemiste bezorging](guide:missed-delivery).

## HYWL-pakket komt niet aan of tracking zit vast

**"暂时无法获取轨迹，请确认单号是否正确或稍后再试。"** De tracker van HYWL toont dit als hij het nummer niet vindt of niet kan antwoorden: "kan de tracking nu niet ophalen, controleer of het nummer klopt of probeer het later opnieuw". Controleer het nummer teken voor teken in hoofdletters. Komt er na een paar dagen nog niets, vraag dan de verkoper of het pakket echt is verstuurd.

**"已查到单号，暂无更多轨迹节点。"** "Nummer gevonden, voorlopig geen verdere trackingstappen": de bestelling bestaat, maar HYWL heeft er nog geen stappen aan toegevoegd. Vraag de verkoper wanneer het pakket is overgedragen.

**De tracker van HYWL toont meer dan Peek.** Peek houdt stappen uit de tracker van HYWL tegen die ná het controlemoment zijn gedateerd, zodat de pagina van HYWL stappen kan tonen die Peek weglaat. Controleer de tijdstippen: een vooruitgedateerde stap heeft nog niet plaatsgevonden. Houd de leveringsinschatting van de webshop aan en neem contact op met de verkoper zodra die is verstreken. Meer lees je bij [waarom tracking niet meer bijwerkt](guide:tracking-not-updating) en [een pakket uit China volgen](guide:tracking-from-china).

**Niets na `Arrival at`.** Het pakket is aangekomen in jouw land. In Ierland en de rest van de EU geldt voor een online bestelling van buiten de EU €3 invoerrechten per soort product bij een waarde van €150 of minder (sinds 1 juli 2026) en, sinds 1 november 2026, €2 EU-afhandelingskosten per soort product ongeacht de waarde. HYWL vermeldt niet wie die betaalt. Krijg je een verzoek om invoerkosten te betalen, zie dan [pakketten bij de douane](guide:customs). Blijft het dagen liggen, vraag de verkoper dan welk bedrijf het bezorgt en onder welk nummer.

**`Delivered`, maar niets ontvangen.** Controleer eerst het tijdstip van de stap: ligt dat nog in de toekomst, dan is de stap nog niet gebeurd. Is het verstreken, meld het dan aan de verkoper en vraag welk bedrijf bezorgde. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Kwijt of retour.** De verkoper heeft het pakket bij HYWL geboekt, dus de verkoper of marktplaats is degene bij wie je om terugbetaling of een nieuw pakket vraagt. Zie [verloren pakketten](guide:lost-parcel) en [retour naar afzender](guide:returned-to-sender).

## Contactnummer en klantenservice van HYWL

Gelezen op 30 oktober 2026 is de website van HYWL in het Chinees en geschreven voor verkopers die zendingen boeken. Er staat een adres in het district Yantian in Shenzhen en 待补充 ("wordt nog toegevoegd") op de plek waar telefoonnummer en e-mailadres zouden moeten staan.

De verkoper boekte het pakket bij HYWL en is het aanspreekpunt voor je bestelling, en de marktplaats als de verkoper niet reageert.

## Een HYWL-pakket volgen met Peek

[Peek](/) kan een HYWL-nummer niet met zekerheid herkennen aan het formaat alleen. Plak het toch: Peek volgt meer dan 4.500 vervoerders. Tijdens het toevoegen vraagt Peek de tracker van HYWL ("Checking tracking services…") en toont "Huiyi Logistics has this parcel." wanneer de tracker het nummer kent. Druk anders op "Change" en kies Huiyi Logistics onder "Fits this number" (ook zoeken op HYWL of 汇一物流 vindt het), of gebruik "Change carrier" bij een pakket dat je al hebt toegevoegd.

Als je een TRK-nummer toevoegt zonder vervoerder te kiezen en HYWL het nog niet kent, toont Peek "Probably Huiyi Logistics" en "Waiting for Huiyi Logistics’s first scan" en blijft het vragen. Na een week vraagt de app om het nummer te controleren of een andere vervoerder te kiezen.

Peek toont de status, elke stap met bijbehorende plaats en het land van bestemming wanneer het overzicht van HYWL dat geeft. Stappen in China worden op Peking-tijd gelezen, van andere stappen wordt de klok afgeleid uit de plaats of het traject, en elk tijdstip wordt weergegeven in de tijdzone van jouw apparaat, nieuwste eerst; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" gevolgd door de naam ervan. Het land van herkomst wordt weggelaten. Zolang het pakket onderweg is, kan de route op je eigen kaart in je woonplaats eindigen; gedeelde links tonen die niet. HYWL geeft geen verwachte bezorgdatum, gewicht, bezorgbedrijf of bijbehorend nummer, naam van afzender of ontvanger of afleverbewijs, dus Peek toont daar niets van.

Wanneer de tracker van HYWL niet bereikbaar is, vraagt Peek in plaats daarvan trackingdiensten en toont het de geschiedenis die zij bewaren, in hun bewoordingen. Hun kopieën kunnen vooruitgedateerde stappen bevatten, maar een stap die meer dan een uur na het controlemoment van Peek ligt wordt nooit de status van het pakket. Controleer dus het tijdstip van elke stap.

Peek blijft bij de tracker van HYWL: geeft de verkoper je het nummer van het lokale bezorgbedrijf, voeg dat dan als apart pakket toe. Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten. Bij `Dispatching` of `出门投递` toont het pakket "Out for delivery", en onder dezelfde voorwaarden controleert Peek tot elke 2 minuten, maar alleen zolang de eigen tracker van HYWL antwoordt, op de dag van die stap en vanaf 6:00 lokale tijd; zolang trackingdiensten antwoorden is dat elk uur, elke 3 uur na een stille dag, en op die dag tot elke 15 minuten alleen terwijl je het pakket open hebt of meldingen aan staan. Anders, en na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont), controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Je kunt meldingen krijgen bij elke scan, alleen belangrijke stappen of alleen bezorging: "Important steps" omvat `Dispatching` en `Delivered`, niet de exportdouane of sortering van HYWL. Peek kan geen contact opnemen met HYWL of de verkoper namens jou.

## Vragen over HYWL-tracking

### Wat is HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), een logistiek bedrijf in Shenzhen, China. Het bedrijf zegt te zijn opgericht in 2013 en verzendt pakketten naar het buitenland voor grensoverschrijdende webverkopers en handelsbedrijven. De nummers beginnen met TRK of hebben een D tussen cijfers.

### Waar kan ik een HYWL-pakket volgen?

In het vak hierboven, of op de tracker van HYWL op szhywl.it.com in het Chinees: typ het nummer in hoofdletters en druk op 官网查询. De andere knop, 17TRACK 查询, opent hetzelfde nummer op 17TRACK, een trackingdienst.

### Wat betekenen 出门投递 en 已妥投 bij HYWL-tracking?

出门投递 betekent onderweg voor bezorging, `Dispatching` in de Engelse tekst van HYWL. 已妥投 betekent bezorgd: `Delivered`. Controleer het tijdstip van de stap: de tracker van HYWL toont ook vooruitgedateerde stappen, en die hebben nog niet plaatsgevonden.

### Wie bezorgt HYWL-pakketten in mijn land?

HYWL zegt dat niet, en zijn tracker geeft geen bezorgbedrijf of nummer; de code van Peek noemt er ook geen. Vraag de verkoper welk bedrijf je bestelling bezorgt.

### Met wie neem ik contact op over een vermist HYWL-pakket?

De verkoper bij wie je hebt besteld: die boekte het pakket bij HYWL. De website van HYWL vermeldt geen telefoonnummer of e-mailadres, alleen 待补充 ("wordt nog toegevoegd").

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – bedrijfsnaam, Shenzhen, 2013, klanten en diensten, bezorging in het buitenland, de twee knoppen van de tracker, adres in Yantian, telefoon en e-mail "wordt nog toegevoegd"
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – publieke tracker, bestellingen en tracking bijgehouden in de backoffice, meldingen, tijden zoals opgeslagen afgedrukt, link die één pakket opent
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 invoerrechten per soort product tot €150 sinds 1 juli 2026, €2 afhandelingskosten sinds 1 november 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namen, nummerindelingen en hun zwakke herkenning, links, codes, teksten en fasen, Engels deel van tweetalige stappen, plaatsen en postcodes, Peking-klok, vooruitgedateerde stappen tegengehouden, geen bezorgbedrijf, wat Peek toont en weglaat
:::
