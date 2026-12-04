---
title: YunExpress pakket volgen: YT-nummers, statussen en bezorging
description: Volg een YunExpress (YT / YT2)-pakket op yuntrack.com: welke vervoerder YT-nummers gebruikt, wat statussen betekenen, wie bezorgt en levertijden.
slug: yunexpress-pakket-volgen
published: 2026-11-29
updated: 2026-11-29
---

YunExpress (ook geschreven als Yun Express) is de logistieke vervoerder uit Shenzhen achter trackingnummers die beginnen met `YT` — waaronder `YT2` en `YT22` — gevolgd door 16 cijfers (in totaal 18 tekens), gebruikt door verkopers op Amazon, Temu, SHEIN en AliExpress. Volg een `YT`-zending op [yuntrack.com](https://www.yuntrack.com/), het eigen trackingplatform van YunExpress, of plak het nummer in het vak hierboven. YunExpress vermeldt geen sms-berichten of e-mails aan ontvangers, dus kijk in de verzendmail van de winkel of op je bestelpagina.

## YunExpress trackingnummer: YT en 16 cijfers

Yuntrack vraagt om "your YunExpress tracking number (starting with YT)" en noemt geen lengte. Verzonnen voorbeelden, met [vergelijkbare nummers van andere vervoerders](guide:tracking-number-formats):

| Nummer | Peek leest het als |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT en 16 cijfers). |
| `YT1234567890123` | [YTO Express](carrier:yto), een andere vervoerder (YT en 13 cijfers). |
| `YT123456789012345` | Geen YunExpress (YT en 15 cijfers): controleer op een ontbrekend cijfer. |
| `LP12345678901234` | Een AliExpress-logistiekreferentie (LP en 14 cijfers), zie [Cainiao](carrier:cainiao). |

Begint het met YT2 of YT22? Het is nog steeds een YunExpress-nummer: YT en daarna 16 cijfers, ongeacht waarmee die beginnen. YunExpress zegt niet waar de cijfers voor staan, dus tel ze liever dan er betekenis achter te zoeken.

Kun je het niet vinden in de berichten van de winkel? Zie [hoe je je trackingnummer vindt](guide:find-tracking-number).

Yuntrack accepteert tot 100 nummers per zoekopdracht, gescheiden door komma's, spaties of regeleinden. Zodra een lokale vervoerder het overneemt, kan de detailpagina van het pakket het eigen nummer van die vervoerder tonen onder "Additional Notes". YunExpress geeft geen termijn waarbinnen een nieuw nummer moet verschijnen; als yuntrack `Not Found` antwoordt, controleer dan de YT en alle 16 cijfers en vraag de winkel om het te bevestigen.

## Wat trackingstatussen van YunExpress betekenen

Yuntrack is alleen in het Engels. Het plaatst elk pakket onder een tabblad (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` of `Returned`) en somt de scans op. De gebruikelijke, in globale volgorde:

| YunExpress meldt | Wat het voor jou betekent |
| --- | --- |
| `Shipment information received` | De verkoper heeft de gegevens doorgestuurd; YunExpress heeft het pakket mogelijk nog niet. |
| `Shipment picked up` | YunExpress heeft het bij de verkoper opgehaald. |
| `The country of origin commences customs declaration.` | Uitvoerdouane waar het vertrekt, niet de jouwe. |
| `International flight has departed`, `Departed from AIRPORT` | Op zijn internationale vlucht. |
| `Start Customs Clearence` | Invoerdouane is begonnen (spelling van YunExpress). |
| `Customs inspection - Import` | Geselecteerd voor douanecontrole. |
| `Clearance processing completed - Import` | Door de douane gekomen. |
| `Delivered to local carrier` | Overgedragen aan de vervoerder die bezorgt, niet aan jou. |
| `Item accepted` | Doorgegeven door die vervoerder: hij heeft het pakket van YunExpress overgenomen. Een overdracht, geen bezorging aan jou. |
| `Arrived at GOFO Regional Destination Facility` | Aangekomen bij GOFO, de bezorgvervoerder die in de scan wordt genoemd. |
| `The driver is out for delivery` | Onderweg met de bezorger. |
| `Your parcel is out for delivery.` | Doorgegeven door J&T Express Australia voor een pakket naar Australië: onderweg met de bezorger. Kan eindigen met het klantenservicenummer van J&T. |
| `Item is out for delivery` | Doorgegeven door de vervoerder van `Item accepted`: onderweg met de bezorger. |
| `Delivered by Mailbox` | In je brievenbus. |

`Transit` betekent onderweg; de nieuwste scan geeft de stap aan. YunExpress legt `Alert`, zijn tabblad voor pakketten met een probleem, niet uit: lees de regel eronder en vraag de winkel als er niets verandert.

Na `Delivered to local carrier` volgen de eigen regels van de lokale vervoerder, ook in het Engels ([wat ze betekenen](guide:tracking-statuses)). `Sender goods issue` van DPD is een gegevensmelding terwijl het pakket nog in China is, geen probleem met je goederen. Als DHL in Duitsland het overneemt, geeft YunExpress diens regels door: `The instruction data for this shipment have been provided by the sender to DHL electronically` is de gegevensmelding van DHL, "Label created" in Peek; `Pick-up was successful.` is de ophaling door DHL na de overdracht, niet de eerste ophaling. Daarna volgen `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (tussen pakketcentra, niet de bezorgronde) en `The shipment has been processed in the destination parcel center`, dat bij jou in de buurt, en `Movement / tour vehicle arrived`, bij het bezorgdepot voordat de ronde wordt geladen: allemaal "In transit" in Peek. `Not delivered-Consignee could not be reached` is een ronde waarbij niemand werd aangetroffen: "Delivery attempted". De paginacode van Yuntrack heeft ook een voortgangslijn (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); `Pickup` daarin is de ophaling bij de verkoper, geen afhaalpunt. Voor sommige pakketten toont yuntrack ook een `Estimated delivery time`.

## Wie bezorgt YunExpress-pakketten in het VK en de VS

YunExpress vliegt pakketten uit China, laat ze inklaren bij de douane en draagt ze vervolgens over aan een lokale vervoerder, [de gebruikelijke route voor pakketten uit China](guide:tracking-from-china). De regels na `Delivered to local carrier` noemen soms de vervoerder die jouw pakket heeft.

**VK en Ierland.** YunExpress startte in 2016 een speciale VK-lijn, maar zijn pagina's noemen geen bezorgpartner in het VK of Ierland en geen kantoor of telefoonlijn voor ontvangers daar: vraag voor de bezorging de vervoerder die in je tracking wordt genoemd. Een van de lijnen bezorgt in het hele VK, inclusief eilanden daarbinnen, maar niet op eilanden daarbuiten zoals Jersey en Guernsey. De pagina's zeggen niets tegen Britse kopers over btw of invoerrechten; zie [wat je mogelijk betaalt](guide:customs).

**VS.** De Chinese site van YunExpress biedt verkopers een last-miledienst aan, CIRRO-E-COMMERCE, zonder te zeggen welke pakketten die vervoert. Het lanceerde in 2020 ook een lijn "US Standard Postal Service", maar zegt niet welke lokale vervoerder een bepaald Amerikaans pakket bezorgt. Sommige Amerikaanse geschiedenissen laten zien dat [GOFO](carrier:gofo) bezorgt: hun scans worden doorgegeven vanuit GOFO, de in de scans genoemde last-milevervoerder, en de eigen tracking van GOFO kent die pakketten onder hetzelfde YT-nummer.

YunExpress zegt niets tegen ontvangers over bezorgpogingen, briefjes, bewaartijden of opnieuw inplannen; kijk daarvoor bij de lokale vervoerder die in de tracking wordt genoemd.

Een ongedateerd Chinees artikel van YunExpress beschrijft afhaalpuntlijnen in Europa: YunExpress kiest het dichtstbijzijnde afhaalpunt of de dichtstbijzijnde pakketkluis binnen 3 km, of jij kiest zelf. Het geeft gemiddeld 6 tot 10 kalenderdagen vanaf aanmelding tot het punt en zegt dat de tracking het adres van het punt toont.

## YunExpress-tracking werkt niet bij, vertraagd of kwijt

YunExpress geeft ontvangers geen stappen, claimformulier of termijn voor een vastgelopen, vertraagd, verloren of beschadigd pakket. De klant is de accounthouder die het contract tekent, dus de verkoper of winkel heeft het recht op een claim: neem contact op met de winkel of marktplaats met je bestel- en YT-nummers. Voor lange pauzes tussen scans, zie [waarom tracking stopt met bijwerken](guide:tracking-not-updating).

Vast op `Customs inspection - Import`? De blog van YunExpress voor verkopers zegt dat geselecteerd worden op zichzelf geen lang oponthoud betekent; het niveau van de controle bepaalt dat. Een documentcontrole voegt meestal enkele werkdagen tot ongeveer een week toe; een scan- of fysieke inspectie vaak een tot twee weken, soms met opslag- of inspectiekosten; een beoordeling door de autoriteiten weken tot meer dan een maand. Wat je mogelijk verschuldigd bent staat in [pakket vastgehouden bij de douane](guide:customs).

Gemarkeerd als bezorgd maar niet daar? De trackingpagina kan een bewijs van aflevering bieden; vraag daarna de lokale vervoerder en de winkel, en zie [wat je nog meer kunt controleren](guide:delivered-not-received). `Returned` betekent dat het teruggaat; YunExpress publiceert geen retourregels voor ontvangers, dus vraag de winkel.

## YunExpress telefoonnummer en klantenservice

In oktober 2026 vermeldde YunExpress geen telefoonnummer, formulier of kantoor voor ontvangers in het VK, Ierland of de VS. Het vermeldde wel:

- **E-mail** info@yunexpress.com, als "Customer Service" in de voettekst van yunexpress.com, 8:00 tot 23:00 zonder tijdzone. Het zegt niet dat ontvangers worden geholpen; de startpagina biedt "Human experts with rapid responses (EN/CN)".
- **Telefoon** 400-8575-500 op yunexpress.cn, een nummer voor het Chinese vasteland; er staat niet bij of het vanuit het buitenland werkt.
- **Regionale contacten** alleen voor Azië en Australië.

Het vak Feedback van Yuntrack gaat over de website. Begin bij de winkel, die het contract heeft, en daarna bij de lokale vervoerder die in de tracking wordt genoemd. Als dat GOFO is in de VS, staat de klantenservice op de Amerikaanse site, gofo.com.

## Een YunExpress-pakket volgen met Peek

[Peek](/) herkent YT en 16 cijfers als YunExpress en accepteert yuntrack.com-links. Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert het tot elke 10 minuten (elke 5 minuten vanaf 6.00 uur lokale tijd op de dag waarop het pakket als onderweg voor bezorging wordt gescand, zolang de eigen tracker van YunExpress antwoordt); anders elk uur. Via trackingdiensten is het elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op de bezorgdag onder dezelfde voorwaarde. Het zet elke scan op een kaart en kan je melden wanneer de status verandert. Na twee dagen zonder nieuws (12 uur terwijl het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het toont de status, geschiedenis, plaats van elke scan en bezorgtijdstip. Scans in China leest het op de Chinese klok; de landing van de vlucht en de regels eindigend op `- Import`, wanneer ze geen plaats noemen, op de klok van de aankomstluchthaven die YunExpress opgeeft; scans van J&T Express Australia van een pakket naar Australië op de tijd van Sydney, in welke deelstaat het depot ook ligt; en de meeste andere op de klok van hun plaats of, als ze er geen noemen, van de scans ervoor of erna. Het toont elk tijdstip in de tijdzone van jouw apparaat.

Wanneer YunExpress de lokale vervoerder en zijn nummer noemt, kan Peek het pakket naar die vervoerder volgen, zij het niet voor elk pakket. Het toont geen verwachte bezorgdatum of afhaalpunt voor YunExpress-pakketten, laat bestelreferenties weg en kan niet namens jou contact opnemen met YunExpress of een claim indienen.

## Vragen over YunExpress tracking

### Welke vervoerder gebruikt YT- en YT2-trackingnummers?

YunExpress, wanneer `YT` wordt gevolgd door 16 cijfers (18 tekens in totaal), inclusief nummers die beginnen met `YT2` of `YT22`. Zowel de site van YunExpress als yuntrack vraagt om een nummer "starting with YT". `YT` en 13 cijfers is [YTO Express](carrier:yto), een andere Chinese vervoerder. Volg een YunExpress-nummer op yuntrack.com of plak het in het vak hierboven; zodra een lokale vervoerder het overneemt, kan de tracking ook het nummer van die vervoerder tonen.

### Wat is yuntrack.com en in welke branche zit het?

`yuntrack.com` is het eigen Track & Trace Platform van YunExpress. YunExpress is een vervoerder voor grensoverschrijdende pakketlogistiek en verzending, opgericht in Shenzhen in 2014. YunExpress linkt ernaar als "Tracking" vanaf yunexpress.com, en het trackingvak op yunexpress.com opent je resultaten daar. Het is in het Engels, accepteert tot 100 YT-nummers per zoekopdracht en vereist geen account.

### Is YunExpress betrouwbaar?

Ja, het is een echt logistiek bedrijf: Shenzhen Qianhai YunExpress Logistics Co., Ltd., opgericht in Shenzhen in 2014. Volgens eigen zeggen werd het in 2017 een aanbevolen logistiek partner van Amazon en in april 2025 een officiële partner van AliExpress.

### Waar is YunExpress gevestigd?

In Longgang District, Shenzhen, China. Het vermeldt geen kantoor voor ontvangers in het VK, Ierland of de VS; het privacybeleid uit 2024 noemt Hongkong YunExpress Logistics Limited als verwerkingsverantwoordelijke buiten het Chinese vasteland.

### Hoe lang duurt bezorging via YunExpress?

Volgens de eigen schattingen van YunExpress voor verkopers duurt Standard Express 3 tot 5 werkdagen naar het VK, 5 tot 8 naar de VS, 8 tot 10 naar Canada en 4 tot 7 naar Australië. Priority Express, gelanceerd in 2024 voor het VK en de VS, geeft dezelfde 3 tot 5 dagen naar het VK, afgelegen postcodes daargelaten, en 5 tot 8 naar de VS. Een Chinese productpagina voor een andere lijn geeft 5 tot 8 werkdagen naar het VK, 6 tot 10 naar Ierland en 8 tot 15 naar de VS. Je kunt meestal niet zien welke lijn de verkoper koos, en douanecontroles kosten extra tijd.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – trackingsite van YunExpress, YT-nummers, alleen Engels, Feedback
- [YunExpress: paginacode van Yuntrack](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – "starting with YT", scheidingstekens, tabbladen, Alert, voortgangslijn, Additional Notes, bewijs van aflevering, geschatte levertijd
- [YunExpress: paginacode resultaten Yuntrack](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – tabbladen, Not Found, Last Mile Tracking, 100 nummers per zoekopdracht, geen account nodig
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – bedrijf, adres, e-mail, openingstijden, "starting with YT", trackingvak en link "Tracking" naar yuntrack
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, VK-lijn 2016, Amerikaanse postlijn 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – contracthouder als klant, bedrijf in Hongkong
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – marktplaatsen
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standaardtijden
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – VK- en VS-lijnen, tijden, afgelegen postcodes
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – tijden van een andere lijn, dekking in het VK zonder Jersey of Guernsey
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – afhaalpuntlijnen
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – AliExpress-partner
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – douanecontroles
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – kleine pakketten, Chinees nummer, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionale contacten
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – wat Peek leest en toont, scans van GOFO in YunExpress-geschiedenissen, scanklokken
:::
