---
title: 4PX pakket volgen: nummers, statussen en contact
description: Volg een 4PX-pakket uit China: hoe een 4PX-nummer eruitziet, wat elke status betekent, wie de laatste mijl bezorgt en wie je vraagt bij vertraging.
slug: 4px-pakket-volgen
published: 2026-12-02
updated: 2026-12-25
---

4PX (递四方速递, 4PX Express Co., Ltd.) is een grensoverschrijdend logistiek bedrijf uit Shenzhen, China, dat pakketten voor webverkopers naar het buitenland verstuurt en ze voor de laatste mijl overdraagt aan een vervoerder in jouw land. Volg het nummer op de eigen site van 4PX, [track.4px.com](https://track.4px.com/), of in het vak hierboven. Het nummer komt van de webshop of marktplaats waar je hebt gekocht, in de verzendgegevens van je bestelling.

## 4PX-trackingsnummer: hoe het eruitziet

4PX publiceert geen voorbeeldnummer; de site accepteert 5 tot 50 letters en cijfers. Veelvoorkomende vormen, met verzonnen cijfers:

| Nummer | Van wie het is |
| --- | --- |
| `4PX1234567890128CN` | 4PX, dan 13 cijfers, dan CN: het eigen nummer van 4PX. |
| `LP1234567890123CN` | LP, 13 cijfers en CN: waarschijnlijk 4PX. |
| `LP12345678901234` | LP en 14 cijfers, geen CN: [Cainiao](carrier:cainiao), het logistieke kenmerk van AliExpress. |
| `RR000000005GB` | Een [postaal nummer](guide:tracking-number-formats) dat eindigt op een landcode: de postdienst van dat land, hier Royal Mail. |
| `YT1234567890123456` | Niet 4PX, maar [YunExpress](carrier:yunexpress). |

Peek accepteert ook kleine letters en spaties. De resultatenpagina van 4PX kan twee nummers tonen: het "4PX Order No." en een "Tracking No.", dat hoort bij de vervoerder die in jouw land bezorgt. De webshop geeft je mogelijk dat lokale nummer in plaats van dat van 4PX; de site van 4PX beantwoordt een deel daarvan ook.

## Uitleg van 4PX-trackingstatussen

De scanregels van 4PX zijn meestal in het Engels, en de site kan ze vertalen naar vereenvoudigd Chinees of de oorspronkelijke tekst tonen. De regels die mensen te zien krijgen, in de volgorde waarin een pakket ze tegenkomt:

| Wat 4PX meldt | Wat het voor jou betekent |
| --- | --- |
| `Parcel information received` | De verkoper heeft de zending aangemaakt. 4PX heeft het pakket nog niet. |
| `4px received shipment.` | 4PX heeft het pakket in zijn magazijn ontvangen. |
| `Shipment arrived at facility and measured.` | Gemeten in een vestiging van 4PX. |
| `Hand over to airline.` | Overgedragen aan de luchtvaartmaatschappij voor de vlucht naar het buitenland. |
| `Arrival to the destination airport` | Geland in jouw land. |
| `Customs clearance agent received the shipment in destnation country.` | Bij de douane in jouw land (de spelfout komt van 4PX). |
| `Released from customs: customs cleared.` | De douane is afgerond; het pakket gaat verder. |
| `In transit, it's progressing through post network` | De lokale vervoerder heeft het in handen. |
| `Out for delivery` | Onderweg met de bezorger naar jou toe. |
| `Delivery attempt unsuccessful` | De bezorger kon het niet afleveren. |
| `Delivered, in/at mailbox` | Bezorgd in of bij je brievenbus. |

`Shipping information received`, `Waybill generated`, `Shipping label created` en `Advance notice - package information received.` betekenen hetzelfde als de eerste rij. `Shipping label created, usps awaiting item` betekent dat er een USPS-label bestaat en USPS het pakket nog niet heeft gescand; het achtervoegsel "usps awaiting item" kan ook achter latere regels voorkomen.

Bovenop de scans plaatst 4PX elk pakket onder één overzichtslabel. `receive forecast` is de vooraanmelding: 4PX heeft de bestelling, maar het pakket nog niet. `In Transit` omvat alles van het magazijn tot de laatste mijl. `Arrived for Pickup` betekent dat het pakket klaarligt bij een afhaalpunt. `Exception` dekt een onbereikbare ontvanger, een fout adres, weigering, schade, verlies, een niet op tijd opgehaald pakket, vertraging, een mislukte eerste poging of douaneproblemen. `Suspected return` betekent dat de bezorgende vervoerder het mogelijk terugstuurt. `Trajectory stalled` betekent 15 dagen zonder update, en `No Data Found` betekent dat 4PX niets vindt onder dat nummer: het kan verkeerd zijn getypt of nog geen updates hebben.

## 4PX-bezorging, afhalen en mislukte bezorging

4PX bezorgt niet zelf aan je deur. Op de site staat dat het pakket "wordt overgedragen aan het bezorgbedrijf in het land van bestemming", bijvoorbeeld [Royal Mail](carrier:royal-mail) in het Verenigd Koninkrijk of [USPS](carrier:usps) in de VS. Zodra dat gebeurt, geeft het vak "Terminal Service Provider" op de resultatenpagina de contactgegevens en website van dat bedrijf.

Bezorgpogingen, niet-thuisberichten, opnieuw inplannen en hoe lang een pakket blijft liggen zijn de regels van die vervoerder, niet van 4PX: 4PX publiceert daar niets over. De toelichting bij `Arrived for Pickup` vraagt je het pakket "zo snel mogelijk op te halen om te voorkomen dat het door de dienstverlener wordt teruggestuurd". Gebruik na `Delivery attempt unsuccessful` het "Tracking No." en de contactgegevens in dat vak om bij de lokale vervoerder te vragen naar een nieuwe bezorging of het zelf ophalen.

## 4PX-pakket wordt niet bijgewerkt, kwijt of retour

**Nog geen tracking.** De site van 4PX meldt: "Er is momenteel geen spoor van uw pakket. Wacht geduldig af of neem contact op met de verkoper om naar de bezorgstatus te informeren." `No Data Found` kan ook op een typefout wijzen.

**Dagenlang vast.** Na 15 dagen zonder scan plaatst 4PX het pakket onder `Trajectory stalled` en meldt dat het mogelijk kwijt of vertraagd is, of dat een vervoerder zijn scans niet heeft ingevoerd. Controleer eerst de eigen tracking van de lokale vervoerder met het "Tracking No.". Meer hierover bij [waarom tracking niet meer bijwerkt](guide:tracking-not-updating).

**Bezorgd maar niet ontvangen.** De melding van 4PX onder `Successful delivery` vraagt je om contact op te nemen met de klantenservice voor bevestiging. Begin bij de lokale vervoerder die de bezorging deed: zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Retour of kwijt.** 4PX publiceert geen claimprocedure of termijn voor ontvangers, en beschrijft retouren en claims op zijn websites als diensten voor verkopers. De winkel of marktplaats heeft het contract met 4PX, dus vraag die om terugbetaling of een nieuw pakket, en de lokale vervoerder om opheldering over wat er bij bezorging gebeurde.

## Klantenservice en contactnummer van 4PX

Gelezen op 11 oktober 2026 vermeldt de trackingsite van 4PX één contactpunt voor iedereen, onder Help, Contact Us:

- **Telefoon**: 0755-23508000, een nummer in Shenzhen, China (+86 755 2350 8000 vanuit het buitenland). Openingstijden of talen worden niet vermeld.
- **E-mail**: track@4px.com.
- **Adres**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX geeft geen apart ontvangerscontact voor het Verenigd Koninkrijk, Ierland, de VS of enig ander land. Voor alles rond de bestelling is de webshop sneller; gebruik voor de eindbezorging de lokale vervoerder uit het vak "Terminal Service Provider".

## Een 4PX-pakket volgen met Peek

[Peek](/) herkent een `4PX…CN`-nummer direct. Bij een LP-nummer dat eindigt op CN toont de app "Checking tracking services…" en daarna "4PX has this parcel." zodra 4PX het kent; zo niet, kies dan de vervoerder via "Change". Een link van track.4px.com met `#/result/0/` en het nummer wordt als 4PX ingelezen ongeacht welk nummer erin staat, dus het werkt ook voor het lokale "Tracking No.". Bestellingen uit meerdere pakketten gaan via universele trackingdiensten.

Peek leest 4PX in het Engels uit en toont de status, de geschiedenis met de plaats van elke scan op een kaart, het bezorgtijdstip, het land van bestemming en de lokale vervoerder met zijn nummer, als die vervoerder in de lijst van Peek staat (zoals USPS). Het pakket kan dan daar worden gevolgd zodra die nieuwere voortgang toont. 4PX geeft geen verwachte bezorgdatum of gewicht.

Scantijden worden gelezen in de tijdzones van 4PX, of bij een scan zonder tijdzone in de lokale tijd van die plaats, en weergegeven in de tijdzone van jouw apparaat. Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, en vanaf 6:00 lokale tijd op de dag waarop het pakket uitgaat voor bezorging tot elke 2 minuten, zolang de eigen tracker van 4PX antwoordt; anders elk uur. Via trackingdiensten is dat elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op de bezorgdag onder dezelfde voorwaarde. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Zodra een andere vervoerder de bezorging overneemt, volgt Peek het tempo van de bezorgende vervoerder. Je kunt meldingen krijgen bij elke scan, alleen belangrijke stappen of "Delivery only". Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Peek kan geen contact opnemen met 4PX of de webshop namens jou.

## Vragen over 4PX-tracking

### Waar is 4PX gevestigd?

In Shenzhen, China: de trackingsite noemt 4PX Express Co., Ltd. in BaoAn District, ShenZhen. Volgens 4PX is het bedrijf opgericht in 2004.

### Is 4PX betrouwbaar?

Ja, 4PX is een gevestigd Chinees logistiek bedrijf dat een eigen wereldwijde trackingsite runt en samen met Cainiao een logistiek park in Dongguan heeft. Als de site `No Data Found` toont, zegt 4PX dat het nummer mogelijk verkeerd is of nog niet bijgewerkt: controleer het en neem daarna contact op met de winkel.

### Wat betekent "Parcel information received" bij een 4PX-pakket?

De verkoper heeft de zending aangemaakt en de gegevens doorgestuurd, maar 4PX heeft het pakket nog niet ontvangen. De volgende stap, zoals `4px received shipment.`, volgt zodra het pakket het magazijn van 4PX bereikt.

### Hoe lang duurt verzending met 4PX?

4PX publiceert geen bezorgtijden voor ontvangers, dus de schatting om van uit te gaan is die van de winkel of marktplaats bij je bestelling. Aan verkopers noemt 4PX voor kleine pakketten 3 tot 10, 7 tot 10 of 15 tot 28 werkdagen, afhankelijk van de dienst. Als er 15 dagen niets beweegt, beschouwt 4PX het pakket als stilgevallen.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – nummerregels, overzichtslabels, vertaling, vak Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – labeltoelichtingen, overdracht aan lokale vervoerder, melding zonder spoor
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefoon, e-mail, adres
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, claims
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – bedrijf en diensten voor verkopers
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – retouren als verkopersdienst
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – opgericht in 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – logistiek park van Cainiao en 4PX
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – wat Peek toont
:::
