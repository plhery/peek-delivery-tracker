---
title: JD Logistics pakket volgen: JD-nummers, statussen en contact
description: Volg een JD Logistics (京东物流) pakket: JD- en VG-nummers, betekenis van de stappen, wie er in de VS bezorgt, douane en hoe je JD bereikt.
slug: jd-logistics-pakket-volgen
published: 2026-11-29
updated: 2026-11-29
---

JD Logistics (京东物流, Jingdong Logistics) is de logistieke tak van JD.com en zelf beursgenoteerd in Hongkong. In het buitenland werkt het bedrijf onder de merknamen JoyLogistics en JoyExpress: het verzendt voorraad van verkopers vanuit eigen magazijnen in de VS, het VK, Australië en andere landen, en vervoert pakketten vanuit China voor webwinkels. Volg een pakket op de [internationale tracker van JD](https://www.jingdonglogistics.com/Tracking), in het Engels, of plak het nummer in het vak hierboven. Het nummer komt van de winkel die je bestelling verzond.

## JD Logistics-trackingnummer: hoe het eruitziet

De vormen die Peek herkent als JD Logistics, en één die dat niet is, met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `JD4829105736491` | `JD` en 13 cijfers: een vrachtbrief van JD Logistics. |
| `JDA482910573649` | `JD`, een letter en 12 cijfers: ook JD Logistics. |
| `JDAP48291057364` | `JD`, twee letters en 11 cijfers: ook JD Logistics. |
| `VG48291057364` | `VG` en 11 cijfers: ook JD Logistics, maar nummers van La Poste kunnen deze vorm ook hebben, dus Peek noemt JD niet meteen (zie onder). |
| `JD482910573649182736` | `JD` en 18 cijfers: geen JD Logistics. [DHL Paket](carrier:dhl) gebruikt deze vorm. |

Kleine letters, spaties en streepjes maken in Peek niet uit. De internationale tracker van JD accepteert tot 100 nummers tegelijk, gescheiden door spaties: druk op Enter of "Track".

**Waar je het vindt.** De winkel die JD heeft ingeschakeld geeft het nummer in de verzendmail of op je bestelpagina. Kun je het niet vinden, zie [hoe je je trackingnummer vindt](guide:find-tracking-number) (in het Engels).

**Een pakket binnen China.** Een pakket dat onderweg is binnen China, bijvoorbeeld naar het magazijn van een expediteur, volg je op de Chinese site van JD, [jdl.com](https://www.jdl.com/orderSearch). Vul het vrachtbrief- of pakketnummer in onder `运单查询` (vrachtbrief zoeken) en druk op `立即查询` (nu zoeken). De site accepteert meerdere nummers, gescheiden door komma's, spaties of nieuwe regels.

## Trackingstatussen van JD Logistics uitgelegd

De internationale tracking van JD toont elke stap in het Engels, met de plaats waar deze plaatsvond. Dit zijn de stappen die Peek in de woorden van JD heeft gezien, in de volgorde waarin een pakket uit een van JD's buitenlandse magazijnen ze tegenkomt:

| JD zegt | Status in Peek | Wat het voor jou betekent |
| --- | --- | --- |
| `Picking Completed.` | "Received by carrier" | Je bestelling is gepickt in een magazijn van JD waar de voorraad van de verkoper al lag. |
| `Weighed at Warehouse.` | "Received by carrier" | Gewogen in datzelfde magazijn voordat het vertrekt. |
| `Departed from Warehouse.` | "In transit" | Het pakket heeft het magazijn van JD verlaten. |
| `Handed over to Carrier` | "In transit" | JD heeft het overgedragen aan de vervoerder die bij jou bezorgt. |
| `Shipping Label Created` | geen wijziging | Het label van die vervoerder, doorgegeven door JD. De status van het pakket blijft zoals die was. |
| `Arrived at GOFO Regional Hub` | "In transit" | In de VS: GOFO Express, de vervoerder die volgens JD's geschiedenis daar bezorgt, heeft het gescand op zijn hub. |

**Een pakket vanuit China** krijgt andere stappen, in deze volgorde. Eerst `Shipment Picked up` (opgehaald bij de winkel), dan `Arrived at Warehouse`, `Weighed at Warehouse` en `Consolidation Completed` in JD's magazijn in China, dat het bewaart tot vertrek: allemaal "Received by carrier". Consolidated betekent samengevoegd met andere pakketten voor de vlucht, niet bezorgd. Daarna, allemaal "In transit": `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (uitvoervrijgave voltooid), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD's spelling: de inklaringsagent heeft het vrijgegeven pakket opgehaald, niet jij) en `Handover to local carrier`. In de VS volgen de stappen van GOFO onder JD's codes: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (geladen op een GOFO-hub) en `Arrived at GOFO Delivery Station` ("In transit"), daarna `Out for Delivery` ("Out for delivery").

**Het nummer van de lokale vervoerder.** Op de tracker van JD eindigt `Departed from Warehouse.` bij een pakket vanuit China met "Tracking no" en het nummer dat de lokale bezorger aan het pakket gaf (in de VS een GOFO-nummer dat begint met `GFUS`). Peek laat dat nummer uit de regel weg, maar bevraagt de tracker van die vervoerder ermee wanneer de vorm van het nummer de vervoerder aanwijst, zoals `GFUS` en 14 cijfers GOFO aanwijzen. Zodra GOFO een scan toont die minstens zo nieuw is als de nieuwste van JD, volgt Peek het pakket daar, bewaart het de stappen van JD in de geschiedenis en toont het pakket "Delivery with GOFO Express". Bij een nummer dat Peek niet aan een vervoerder kan koppelen, zoek je het zelf op op de site van de lokale vervoerder.

Peek leest JD's overige stappen aan de hand van de code die JD aan elke stap geeft: de aangemaakte bestelling ("Label created"); douaneafhandeling gestart ("At customs"); afhandeling voltooid, lossen of laden in een sorteercentrum, lossen op de bestemmingslocatie en een pakket doorgestuurd naar of aangekomen bij een sorteercentrum in het buitenland ("In transit"); de koerier van JD onderweg naar jou ("Out for delivery"); getekend voor ontvangst ("Delivered"). Elke regel behoudt JD's eigen tekst. JD's bezorgregel noemt de koerier en geeft zijn telefoonnummer: Peek laat beide weg.

**Regels uit de Chinese tracker van JD.** Voor een pakket binnen China staan de regels in het Chinees. Onder meer: `京东快件已取件` (opgehaald bij de afzender), `已到达【…】` (aangekomen op de locatie tussen haken: een sorteercentrum, of het bezorgstation vóór de rit van de koerier), `正在派送中` (onderweg voor bezorging) en `已送达` (bezorgd).

## Bezorging door JD Logistics in de VS, het VK, Canada en Australië

**Pakketten vanuit China.** De dienst Cross-Border Parcels van JD, voor webwinkels die vanuit China verzenden, noemt de VS, het VK, Australië, Canada, Mexico en Rusland. Verkopers kiezen standaard-, expres- of economyverzending. JD vliegt de pakketten uit en draagt ze vervolgens voor de laatste kilometer over aan lokale partners, wat volgens JD gemiddeld 3 tot 6 werkdagen duurt. Het noemt die partners niet. In de VS toont JD's geschiedenis dat [GOFO Express](carrier:gofo) bezorgt, en de stappen van GOFO verschijnen in JD's eigen tracking.

**Pakketten uit een JD-magazijn bij jou in de buurt.** JD beheert ook magazijnen in het buitenland: onder meer in de VS (New Jersey, Los Angeles en Atlanta), in Engeland en in Sydney. Een verkoper die daar voorraad aanhoudt kan je bestelling vanuit eigen land verzenden: dan begint de geschiedenis met `Picking Completed.` en `Weighed at Warehouse.`. Een pakket vanuit China begint in plaats daarvan met `Shipment Picked up`.

De pagina's van JD zeggen niet hoeveel bezorgpogingen de lokale vervoerder doet of waar een gemist pakket blijft liggen: dat hangt af van de vervoerder in jouw land. Zie [gemiste bezorging](guide:missed-delivery) (in het Engels).

**Douane.** Een pakket vanuit China gaat door de douane in jouw land. Volgens JD's regels voor internationale expreszendingen vanuit China kunnen bij inklaring invoerrechten en belastingen ontstaan, betaalt de afzender of de ontvanger deze, en zitten ze niet in de verzendkosten. Vraag de winkel of jouw prijs ze omvatte. Meer in [pakketten vast bij de douane](guide:customs) (in het Engels).

## JD Logistics-pakket werkt niet bij, is kwijt of retour

**Nog niets.** Vindt JD's tracker niets onder het nummer, controleer het dan bij de verkoper. Peek toont "Waiting for JD Logistics" en blijft controleren.

**Dagenlang geen update.** Wanneer een pakket dat op "Label created", "Received by carrier" of "In transit" staat 4 dagen geen nieuwe scan heeft gehad, merkt Peek op dat pakketten vaak stil zijn tijdens lange vluchten, bij de douane of in het weekend (na drie weken zonder scan raadt Peek aan om de verkoper te vragen), en voegt een link "Get help from JD Logistics" naar JD's contactpagina toe (zodra GOFO heeft overgenomen: "Get help from GOFO Express" en de klantenservicepagina van GOFO). Een zending die nog op "Label created" staat, krijgt geen van beide meldingen: Peek zegt dan "The sender hasn’t handed it to JD Logistics yet." Meer in [waarom tracking niet meer bijwerkt](guide:tracking-not-updating) (in het Engels) en [pakketten uit China volgen](guide:tracking-from-china) (in het Engels).

**Vertraagd of kwijt.** De verkoper heeft JD geboekt, dus vraag eerst de verkoper. Voor internationale expreszendingen vanuit China noemen JD's regels de geschatte bezorgtijd op de vrachtbrief slechts een indicatie: JD vergoedt geen verzendkosten en betaalt geen schadevergoeding bij vertraging. Zie [vermiste pakketten](guide:lost-parcel) (in het Engels).

**Retour.** JD's regels voor internationale expreszendingen vanuit China bieden geen retourdienst zodra een pakket het Chinese vasteland heeft verlaten. Vraag de winkel hoe je een bestelling kunt retourneren. Zie [retour naar afzender](guide:returned-to-sender) (in het Engels).

**Bezorgd maar niet daar.** Vraag de winkel, controleer bij buren en de receptie van je gebouw, en zie [bezorgd maar niet ontvangen](guide:delivered-not-received) (in het Engels).

## Klantenservice en contact van JD Logistics

De internationale [Contact Us-pagina](https://www.jingdonglogistics.com/contact) van JD geeft de klantenservice per land met openingstijden:

- **Verenigde Staten**: `org.cs.us1@jd.com`, maandag tot en met vrijdag, 8:00 tot 17:00.
- **Verenigd Koninkrijk**: `org.cs.eu1@jd.com`, maandag tot en met vrijdag, 9:00 tot 18:00 — dezelfde klantenservice als voor Duitsland, Nederland en Frankrijk.
- **Australië**: `+61 (02) 87239755` en `org.cs.intl1@jd.com`, maandag tot en met vrijdag, 9:00 tot 18:00.

JD noemt geen tijdzone bij deze uren, is gesloten op feestdagen en vermeldt geen contact voor Canada of Ierland. In China is JD's hotline `950616`, op JD's Engelse International Express-pagina geschreven als `0086 950616`; de [Contact Us-pagina op jdl.com](https://www.jdl.com/en/contactUs) heeft ook een knop "Online Consultation". Vraag over de bestelling zelf eerst de winkel: de verkoper boekte JD, niet jij.

## Een JD Logistics-pakket volgen met Peek

[Peek](/) herkent JD Logistics direct aan de `JD…`-vormen in de tabel hierboven. Een `VG`-nummer past ook bij de vorm van La Poste: Peek controleert het bij La Poste en andere trackingdiensten, en als die het niet vinden, tik dan op "Change" en kies JD Logistics. Een `jingdonglogistics.com`-trackinglink met `waybillCodes=` zet het pakket onder JD Logistics ongeacht welk nummer erin staat; uit een `jdl.com`-link neemt Peek het nummer alleen over wanneer het een van de `JD…`-vormen heeft. Ziet je JD-nummer er anders uit, plak het dan toch: Peek volgt meer dan 5.500 vervoerders. Tik daarna op "Change" en kies JD Logistics onder "All carriers" (zoeken op `Jingdong` of `京东物流` vindt het ook), of gebruik "Change carrier" op een al toegevoegd pakket.

Peek leest JD's internationale tracking: de status, elke stap in JD's woorden met plaats en land (in het Engels, ook wanneer JD het land in het Chinees schrijft) en het bezorgtijdstip. Tijden worden gelezen op de klok van de plaats die de scan maakte en getoond in de tijdzone van jouw apparaat; op `peektracker.com` en in de iPhone- en Android-apps noemt een regel onder de geschiedenis die zone. Peek toont geen verwachte bezorgdatum voor JD-pakketten. Het laat gegevens van de ontvanger en bezorgfoto's weg die JD's tracking kan bevatten, evenals naam en telefoonnummer van de koerier en het nummer van de lokale vervoerder aan het eind van een vertrekregel.

Voor JD-nummers van pakketten binnen China (`JD` en 13 cijfers beginnend met `0`; `JDJ`, `JDK`, `JDV` of `JDX` en 12 cijfers; `JDVA`, `JDVB`, `JDVC` of `JDAZ` en 11) opent Peek JD's Chinese tracker op `jdl.com` in plaats van de internationale. Voor `JDW` en 12 cijfers, of `JDAP` en 11, leest het alleen de internationale tracker; voor andere JD-nummers eerst de internationale en vervolgens de Chinese wanneer die niets heeft. Peek toont de Chinese regels in het Chinees, zonder naam of telefoonnummer van de koerier en zonder de naam van wie tekende. JD's Chinese tracker vraagt vaak om een controle waar Peek niet doorheen kan: Peek laat die dan 6 uur of langer rusten voor dat nummer, tot een dag, dus als een pakket binnen China niets toont in Peek, zoek het dan op via `jdl.com`. Een leeg antwoord van JD bewijst niet dat het nummer fout is: Peek blijft controleren.

Terwijl je het pakket open hebt staan, of op de bezorgdag met meldingen ingeschakeld, controleert Peek tot elke 10 minuten, en tot elke 2 minuten (elke 5 wanneer het JD's Chinese tracker moet openen) vanaf 6:00 uur lokale tijd op de dag waarop JD het pakket scant als onderweg voor bezorging, zolang JD's eigen tracker antwoordt; anders elk uur. Alleen via trackingdiensten is het elk uur, elke 3 uur na een rustige dag en tot elke 15 minuten op de dag dat het pakket onderweg is voor bezorging, onder dezelfde voorwaarde. Wanneer een andere vervoerder de bezorging overneemt, volgt Peek het tempo van de vervoerder die het pakket bezorgt. Na twee dagen zonder nieuws (12 uur terwijl het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je melden bij "Every scan", "Important steps" of "Delivery only". Het kan geen contact opnemen met JD of de winkel voor jou.

## Vragen over JD Logistics-tracking

### Is JD Logistics betrouwbaar?

Ja. JD.com begon in 2007 met het opbouwen van zijn landelijke logistieke netwerk, richtte JD Logistics in 2017 op als zelfstandig bedrijfsonderdeel en bracht het in mei 2021 naar de beurs van Hongkong (aandelencode 2618). Op 30 juni 2026 had het naar eigen zeggen meer dan 1.600 eigen magazijnen plus 2.000 door derden beheerde magazijnen in 26 markten.

### Hoe volg ik een JD Logistics-pakket?

Op `jingdonglogistics.com/Tracking`, of op `jdl.com` voor een pakket binnen China. Of plak het nummer in het vak hierboven.

### Wie bezorgt JD Logistics-pakketten in de VS?

JD noemt zijn lokale partners niet. In de VS toont JD's geschiedenis dat GOFO Express bezorgt: na `Handed over to Carrier` of `Handover to local carrier` volgen stappen zoals `Arrived at GOFO Regional Hub` en `Arrived at GOFO Delivery Station` in JD's eigen tracking. Wanneer JD's vertrekregel het `GFUS`-nummer van GOFO geeft, volgt Peek het pakket ook op GOFO's tracker zodra GOFO het heeft gescand.

### Waarom werkt mijn JD Logistics-tracking niet bij?

JD heeft nog niets onder het nummer, het pakket zit op een vlucht of bij de douane, of de lokale vervoerder heeft nog niet gerapporteerd. Vraag na 4 dagen zonder scan de verkoper, of de klantenservice van JD voor jouw land. Controleer voor een pakket binnen China op `jdl.com`.

### Hoe neem ik contact op met JD Logistics?

Via de Contact Us-pagina op `jingdonglogistics.com`, die klantenservice en openingstijden geeft voor de VS, het VK, Australië en andere landen (waaronder Nederland via het Europese e-mailadres), maar niet voor Canada of Ierland. In China via de Contact Us-pagina op `jdl.com`. Vraag over je bestelling eerst de winkel.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – Engelse tracker, tot 100 nummers gescheiden door spaties, Enter of "Track"
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – logistieke tak van JD.com, HKEX 2618, JoyLogistics en JoyExpress, magazijnen en markten op 30 juni 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – e-mailadressen van klantenservice, Australisch nummer, openingstijden en sluitingsdagen per land, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – bediende landen, verzendopties, vluchten, lokale partners voor de laatste kilometer, 3 tot 6 werkdagen
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – Amerikaanse magazijnen
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – magazijn in Engeland
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – magazijnen in Sydney
- [JDL: 运单查询 (waybill search)](https://www.jdl.com/orderSearch) – Chinese tracker, vrachtbrief- of pakketnummer, meerdere nummers
- [JDL: 服务细则 (service rules)](https://www.jdl.com/serviceDetails) – internationale expreszendingen: invoerrechten en belastingen, schatting alleen ter indicatie, geen retouren zodra in het buitenland
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – expres vanuit China naar buitenlandse ontvangers, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – hotline 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, beursgang Hongkong in mei 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummervormen en links, stapteksten en codes van JD, GOFO in JD's geschiedenis, wat Peek leest en weglaat, JD's Chinese tracker en welke nummers die openen, overdracht aan GOFO
:::
