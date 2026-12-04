---
title: JD Logistics sporing: JD-numre, statusser og kontakt
description: Spor en JD Logistics-pakke (京东物流): hvordan JD- og VG-numre ser ud, hvad JD's sporingstrin betyder, hvem der leverer i USA og kontakt til JD.
slug: jd-logistics-spor-pakke
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) er JD.com's logistikforretning, som selv er børsnoteret i Hongkong. I udlandet arbejder virksomheden under navnene JoyLogistics og JoyExpress: den afsender sælgeres varer fra sine lagre i USA, Storbritannien, Australien og andre lande og transporterer pakker fra Kina for netbutikker. Spor en pakke på [JD's internationale sporingsside](https://www.jingdonglogistics.com/Tracking) på engelsk, eller indsæt nummeret i feltet ovenfor. Nummeret kommer fra den butik, der har afsendt din ordre.

## JD Logistics-sporingsnummer: hvordan det ser ud

De former, Peek genkender som JD Logistics, samt én, der ikke er det, med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `JD4829105736491` | JD og 13 cifre: et JD Logistics-fragtbrev. |
| `JDA482910573649` | JD, et bogstav og 12 cifre: også JD Logistics. |
| `JDAP48291057364` | JD, to bogstaver og 11 cifre: også JD Logistics. |
| `VG48291057364` | VG og 11 cifre: også JD Logistics, men La Postes numre kan have denne form, så Peek navngiver ikke JD med det samme (nedenfor). |
| `JD482910573649182736` | JD og 18 cifre: ikke JD Logistics. [DHL Paket](carrier:dhl) bruger denne form. |

Små bogstaver, mellemrum og bindestreger er uden betydning i Peek. JD's internationale sporing tager op til 100 numre på én gang, adskilt med mellemrum: tryk Enter eller "Track".

**Hvor du finder det.** Den butik, der bookede JD, giver det i sin forsendelsesmail eller på din ordreside. Kan du ikke finde det, så se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**En pakke i Kina.** En pakke på vej inden for Kina, for eksempel til en speditørs lager, spores på JD's kinesiske side, [jdl.com](https://www.jdl.com/orderSearch). Indtast fragtbrevs- eller pakkenummeret under `运单查询` (søg fragtbrev) og tryk på `立即查询` (søg nu). Den tager flere numre adskilt af kommaer, mellemrum eller linjeskift.

## JD Logistics-sporingsstatusser forklaret

JD's internationale sporing giver hvert trin på engelsk med det sted, hvor det skete. Dette er de trin, Peek har set med JD's ord, i den rækkefølge en pakke fra et af JD's lagre i udlandet møder dem:

| JD siger | Peeks status | Hvad det betyder for dig |
| --- | --- | --- |
| `Picking Completed.` | "Received by carrier" | Din ordre blev plukket på et JD-lager, som allerede havde sælgerens varer. |
| `Weighed at Warehouse.` | "Received by carrier" | Vejet på det samme lager, før den afsendes. |
| `Departed from Warehouse.` | "In transit" | Den har forladt JD's lager. |
| `Handed over to Carrier` | "In transit" | JD overdragede den til den transportør, der leverer nær dig. |
| `Shipping Label Created` | ingen ændring | Den transportørs label, videregivet af JD. Pakkens status forbliver som den var. |
| `Arrived at GOFO Regional Hub` | "In transit" | I USA: GOFO Express, transportøren som JD's historik viser leverer der, har scannet den på sin hub. |

**En pakke fra Kina** møder andre trin i denne rækkefølge. Først `Shipment Picked up` (afhentet hos butikken), derefter `Arrived at Warehouse`, `Weighed at Warehouse` og `Consolidation Completed` på JD's lager i Kina, hvor den opbevares til afgang: alle "Received by carrier". Konsolideret betyder pakket sammen med andre pakker til flyet, ikke leveret. Derefter, alle "In transit": `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (eksportfortoldning afsluttet), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD's stavemåde: toldagenturet afhentede den fortoldede pakke, ikke dig) og `Handover to local carrier`. I USA følger GOFO's trin under JD's koder: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (læsset på en GOFO-hub) og `Arrived at GOFO Delivery Station` ("In transit"), derefter `Out for Delivery` ("Out for delivery").

**Den lokale transportørs nummer.** På JD's sporingsside slutter `Departed from Warehouse.` på en pakke fra Kina med "Tracking no" og det nummer, som den lokale transportør tæt på dig gav pakken (i USA et GOFO-nummer, der begynder med GFUS). Peek udelader det nummer fra linjen, men spørger den transportørs sporing med det, når nummerets form navngiver transportøren, som GFUS og 14 cifre navngiver GOFO. Så snart GOFO viser en scanning, der er mindst lige så ny som JD's nyeste, følger Peek pakken der, beholder JD's trin i historikken, og pakken viser "Delivery with GOFO Express". For et nummer, Peek ikke kan knytte til en transportør, slå det op på den lokale transportørs side.

Peek læser JD's øvrige trin ud fra den kode, JD giver hvert trin: ordren oprettet ("Label created"); fortoldning startet ("At customs"); fortoldning afsluttet, aflæsning eller læsning på et sorteringscenter, aflæsning på modtagestationen samt en pakke sendt videre til eller ankommet til et sorteringscenter i udlandet ("In transit"); JD's kurer på vej til dig ("Out for delivery"); kvitteret for ("Delivered"). Hver linje beholder JD's egne ord. JD's udbringningslinje nævner kureren og giver telefonnummeret: Peek udelader begge dele.

**Linjer fra JD's kinesiske sporing.** For en pakke i Kina står linjerne på kinesisk. Blandt dem er `京东快件已取件` (afhentet hos afsenderen), `已到达【…】` (ankommet til det sted, der nævnes i parenteserne: et sorteringscenter eller leveringsstationen før kurerens rute), `正在派送中` (ude til levering) og `已送达` (leveret).

## JD Logistics-levering i USA, Storbritannien, Canada og Australien

**Pakker fra Kina.** JD's Cross-Border Parcels-tjeneste, for netbutikker der sender fra Kina, nævner USA, Storbritannien, Australien, Canada, Mexico og Rusland. Sælgere vælger standard-, ekspres- eller økonomiforsendelse. JD flyver pakkerne ud og overdrager dem derefter til lokale partnere til den sidste strækning, som ifølge JD i gennemsnit tager 3 til 6 arbejdsdage. JD navngiver ikke disse partnere. I USA viser JD's historik, at [GOFO Express](carrier:gofo) leverer, og GOFO's trin vises i JD's egen sporing.

**Pakker fra et JD-lager tæt på dig.** JD driver også lagre i udlandet: i USA (New Jersey, Los Angeles og Atlanta), i England og i Sydney, blandt andre. En sælger, der har lager der, kan sende din ordre indefra dit land: det er her, historikken viser `Picking Completed.` og `Weighed at Warehouse.` først. En pakke fra Kina begynder i stedet med `Shipment Picked up`.

JD's sider oplyser ikke, hvor mange leveringsforsøg den lokale transportør foretager, eller hvor en mislykket pakke venter: det afhænger af transportøren i dit land. Se [mislykket levering](guide:missed-delivery).

**Told.** En pakke fra Kina går gennem tolden i dit land. JD's regler for international ekspres fra Kina siger, at told og afgifter kan opstå ved fortoldning, at afsenderen eller modtageren betaler dem, og at fragtprisen ikke omfatter dem. Spørg butikken, om din pris gjorde. Mere i [pakker tilbageholdt i tolden](guide:customs).

## JD Logistics-pakke opdaterer ikke, er bortkommet eller returneret

**Intet endnu.** Hvis JD's sporing ikke finder noget under nummeret, så tjek det med sælgeren. Peek viser "Waiting for JD Logistics" og bliver ved med at tjekke.

**Ingen opdatering i dagevis.** Når en pakke, der står som "Label created", "Received by carrier" eller "In transit", ikke har haft en ny scanning i 4 dage, bemærker Peek, at pakker ofte er stille på lange flyvninger, i tolden eller hen over en weekend (efter tre uger uden scanning råder den i stedet til at spørge sælgeren), og tilføjer linket "Get help from JD Logistics" til JD's kontaktside (når GOFO har overtaget, "Get help from GOFO Express" og GOFO's kundeserviceside). En forsendelse, der stadig står på "Label created", får ingen af de to beskeder: Peek skriver "The sender hasn’t handed it to JD Logistics yet." Mere i [hvorfor sporing holder op med at opdatere](guide:tracking-not-updating) og [sporing af pakker fra Kina](guide:tracking-from-china).

**Forsinket eller bortkommet.** Sælgeren bookede JD, så spørg sælgeren først. For sin internationale ekspres fra Kina kalder JD's regler den forventede leveringstid på fragtbrevet udelukkende vejledende: JD refunderer ingen fragt og betaler ingen kompensation ved forsinkelse. Se [bortkomne pakker](guide:lost-parcel).

**Returneret.** JD's regler for international ekspres fra Kina tilbyder ingen returservice, når en pakke først har forladt det kinesiske fastland. For at returnere en ordre, spørg butikken hvordan. Se [returneret til afsender](guide:returned-to-sender).

**Leveret men ikke der.** Spørg butikken, tjek med naboer og bygningens reception, og se [leveret men ikke modtaget](guide:delivered-not-received).

## JD Logistics kundeservice og kontakt

JD's internationale [Contact Us-side](https://www.jingdonglogistics.com/contact) angiver kundeservice efter land med åbningstider:

- **USA**: org.cs.us1@jd.com, mandag til fredag, 8:00 til 17:00.
- **Storbritannien**: org.cs.eu1@jd.com, mandag til fredag, 9:00 til 18:00, samme kundeservice som for Tyskland, Nederlandene og Frankrig.
- **Australien**: +61 (02) 87239755 og org.cs.intl1@jd.com, mandag til fredag, 9:00 til 18:00.

JD nævner ingen tidszone for disse tider, har lukket på helligdage og anfører ingen kontakt for Canada eller Irland. I Kina er JD's hotline 950616, skrevet 0086 950616 på JD's engelske side for International Express; [Contact Us-siden på jdl.com](https://www.jdl.com/en/contactUs) har også knappen "Online Consultation". Om selve ordren, spørg butikken: sælgeren bookede JD, ikke dig.

## Spor en JD Logistics-pakke med Peek

[Peek](/) genkender JD Logistics med det samme fra JD…-formerne i tabellen ovenfor. Et VG-nummer passer også til La Postes form: Peek tjekker det hos La Poste og andre sporingstjenester, og hvis de ikke finder det, tryk på "Change" og vælg JD Logistics. Et sporingslink på jingdonglogistics.com med `waybillCodes=` registrerer pakken under JD Logistics uanset hvilket nummer det indeholder; fra et jdl.com-link tager Peek kun nummeret, når det har en af JD…-formerne. Hvis dit JD-nummer ser anderledes ud, indsæt det alligevel: Peek følger over 4.500 transportører. Tryk derefter på "Change" og vælg JD Logistics under "All carriers" (søgning på Jingdong eller 京东物流 finder den også), eller brug "Change carrier" på en pakke, du allerede har tilføjet.

Peek læser JD's internationale sporing: status, hvert trin med JD's ord samt by og land (på engelsk, selv når JD skriver landet på kinesisk) og leveringstiden. Tiderne læses efter uret på det sted, der foretog scanningen, og vises i din enheds tidszone; på peektracker.com og i iPhone- og Android-appene angiver en linje under historikken denne tidszone. Peek viser ingen forventet leveringsdato for JD-pakker. Den udelader modtagerens oplysninger og de leveringsfotos, JD's sporing kan indeholde, kurerens navn og telefonnummer samt den lokale transportørs nummer sidst på en afgangslinje.

For JD-numre på pakker i Kina (JD og 13 cifre, der begynder med 0; JDJ, JDK, JDV eller JDX og 12 cifre; JDVA, JDVB, JDVC eller JDAZ og 11) åbner Peek JD's kinesiske sporing på jdl.com i stedet for den internationale. For JDW og 12 cifre, eller JDAP og 11, læser den kun den internationale sporing; for andre JD-numre først den internationale og derefter den kinesiske, når den første intet har. Peek viser de kinesiske linjer på kinesisk uden kurerens navn, telefonnummer eller navnet på den, der kvitterede. JD's kinesiske sporing beder ofte om en kontrol, som Peek ikke kan bestå: Peek lader den da hvile for det nummer i 6 timer eller mere, op til et døgn, så hvis en pakke i Kina ikke viser noget i Peek, slå den op på jdl.com. Et tomt svar fra JD beviser ikke, at nummeret er forkert: Peek bliver ved med at tjekke.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut (hvert 5., når den skal åbne JD's kinesiske sporing) fra kl. 6.00 lokal tid på den dag, JD scanner pakken som ude til levering, så længe JD's egen sporing svarer; ellers hver time. Alene via sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på udbringningsdagen, mens du har den åben eller har notifikationer slået til. Når en anden transportør overtager leveringen, følger Peek tempoet hos den transportør, der leverer pakken. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give besked ved "Every scan", "Important steps" eller "Delivery only". Den kan ikke kontakte JD eller butikken for dig.

## Spørgsmål om JD Logistics-sporing

### Er JD Logistics legitimt?

Ja. JD.com begyndte at opbygge sit landsdækkende logistiknetværk i 2007, oprettede JD Logistics som forretningsgruppe i 2017 og børsnoterede det på børsen i Hongkong i maj 2021 (aktiekode 2618). Den 30. juni 2026 havde det ifølge egne oplysninger over 1.600 egne lagre plus 2.000 drevet af tredjeparter på tværs af 26 markeder.

### Hvordan sporer jeg en JD Logistics-pakke?

På jingdonglogistics.com/Tracking, eller på jdl.com for en pakke i Kina. Eller indsæt nummeret i feltet ovenfor.

### Hvem leverer JD Logistics-pakker i USA?

JD navngiver ikke sine lokale partnere. I USA viser JD's historik, at GOFO Express leverer: efter `Handed over to Carrier` eller `Handover to local carrier` kommer trin som `Arrived at GOFO Regional Hub` og `Arrived at GOFO Delivery Station` i JD's egen sporing. Når JD's afgangslinje angiver GOFO's GFUS-nummer, følger Peek også pakken på GOFO's sporing, så snart GOFO har scannet den.

### Hvorfor opdaterer min JD Logistics-sporing ikke?

JD har intet under nummeret endnu, pakken er på et fly eller i tolden, eller den lokale transportør har ikke rapporteret. Efter 4 dage uden en scanning, spørg sælgeren eller JD's kundeservice for dit land. For en pakke i Kina, tjek jdl.com.

### Hvordan kontakter jeg JD Logistics?

Gennem Contact Us-siden på jingdonglogistics.com, som angiver kundeservice og åbningstider for USA, Storbritannien, Australien og andre lande, ikke Canada eller Irland. I Kina gennem jdl.com's Contact Us-side. Angående din ordre, spørg butikken først.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – engelsk sporing, op til 100 numre adskilt med mellemrum, Enter eller "Track"
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – JD.com's logistikforretning, HKEX 2618, JoyLogistics og JoyExpress, lagre og markeder den 30. juni 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – kundeservicemails, Australiens nummer, åbningstider og lukkedage efter land, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – betjente lande, forsendelsesmuligheder, fly, partnere på sidste strækning, 3 til 6 arbejdsdage
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – amerikanske lagre
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – lager i England
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – lagre i Sydney
- [JDL: 运单查询 (søg fragtbrev)](https://www.jdl.com/orderSearch) – kinesisk sporing, fragtbrevs- eller pakkenummer, flere numre
- [JDL: 服务细则 (tjenesteregler)](https://www.jdl.com/serviceDetails) – international ekspres: told og afgifter, estimat kun vejledende, ingen returnering når pakken er ude af landet
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – ekspres fra Kina til modtagere i udlandet, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – hotline 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, børsnotering i Hongkong i maj 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformer og links, JD's trinformuleringer og koder, GOFO i JD's historik, hvad Peek læser og udelader, JD's kinesiske sporing og hvilke numre der åbner den, overdragelse til GOFO
:::
