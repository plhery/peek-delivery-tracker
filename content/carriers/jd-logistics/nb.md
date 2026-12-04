---
title: JD Logistics-sporing: JD-numre, statuser og kontakt
description: Spor en JD Logistics-pakke (京东物流): slik ser JD- og VG-numre ut, hva JD-trinnene betyr, hvem som leverer i USA og hvordan du når JD.
slug: jd-logistics-tracking
published: 2026-11-28
updated: 2026-11-28
---

JD Logistics (京东物流, Jingdong Logistics) er JD.coms logistikkvirksomhet, som selv er børsnotert i Hongkong. I utlandet opererer selskapet under merkene JoyLogistics og JoyExpress: det sender selgeres varelager fra sine varehus i USA, Storbritannia, Australia og andre land, og frakter pakker fra Kina for nettbutikker. Spor en pakke på [JDs internasjonale sporingsside](https://www.jingdonglogistics.com/Tracking) på engelsk, eller lim inn nummeret i feltet ovenfor. Nummeret kommer fra butikken som sendte bestillingen din.

## JD Logistics-sporingsnummer: slik ser det ut

Formatene Peek kjenner som JD Logistics, og ett som ikke er det, med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `JD4829105736491` | JD og 13 sifre: et JD Logistics-fraktbrev. |
| `JDA482910573649` | JD, én bokstav og 12 sifre: også JD Logistics. |
| `JDAP48291057364` | JD, to bokstaver og 11 sifre: også JD Logistics. |
| `VG48291057364` | VG og 11 sifre: også JD Logistics, men La Postes numre kan ha samme form, så Peek navngir ikke JD med én gang (nedenfor). |
| `JD482910573649182736` | JD og 18 sifre: ikke JD Logistics. [DHL Paket](carrier:dhl) bruker denne formen. |

Små bokstaver, mellomrom og bindestreker spiller ingen rolle i Peek. JDs internasjonale sporing tar opptil 100 numre om gangen, skilt med mellomrom: trykk Enter eller "Track".

**Hvor du finner det.** Butikken som bestilte frakt hos JD gir deg det i sin forsendelses-e-post eller på bestillingssiden. Finner du det ikke, se [hvordan finne et sporingsnummer (på engelsk)](guide:find-tracking-number).

**En pakke inne i Kina.** En pakke på vei innenfor Kina, for eksempel til et spedisjonslager, spores på JDs kinesiske side, [jdl.com](https://www.jdl.com/orderSearch). Skriv inn fraktbrev- eller pakkenummeret under `运单查询` (fraktbrevsøk) og trykk `立即查询` (søk nå). Den tar flere numre skilt med komma, mellomrom eller linjeskift.

## JD Logistics' sporingsstatuser forklart

JDs internasjonale sporing gir hvert trinn på engelsk, med stedet der det skjedde. Dette er trinnene Peek har sett med JDs egne ord, i rekkefølgen en pakke fra et av JDs varehus i utlandet møter dem:

| JD sier | Peeks status | Hva det betyr for deg |
| --- | --- | --- |
| `Picking Completed.` | "Received by carrier" | Bestillingen din ble plukket på et JD-varehus som allerede hadde selgerens varer på lager. |
| `Weighed at Warehouse.` | "Received by carrier" | Veid på samme varehus før avgang. |
| `Departed from Warehouse.` | "In transit" | Har forlatt JDs varehus. |
| `Handed over to Carrier` | "In transit" | JD overleverte den til transportøren som leverer hos deg. |
| `Shipping Label Created` | ingen endring | Den transportørens etikett, videresendt av JD. Pakkens status forblir som den var. |
| `Arrived at GOFO Regional Hub` | "In transit" | I USA: GOFO Express, transportøren JDs historikk viser leverer der, skannet den på sin hub. |

**En pakke fra Kina** møter andre trinn i denne rekkefølgen. Først `Shipment Picked up` (hentet hos butikken), deretter `Arrived at Warehouse`, `Weighed at Warehouse` og `Consolidation Completed` på JDs varehus i Kina, som holder den til avreise: alle "Received by carrier". Consolidated betyr pakket sammen med andre pakker til flyet, ikke levert. Deretter, alle "In transit": `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (eksportklarering ferdig), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JDs stavemåte: fortollingsagenten hentet den klarerte pakken, ikke du) og `Handover to local carrier`. I USA følger GOFOs trinn under JDs koder: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (lastet på en GOFO-hub) og `Arrived at GOFO Delivery Station` ("In transit"), deretter `Out for Delivery` ("Out for delivery").

**Den lokale transportørens nummer.** På JDs sporing slutter `Departed from Warehouse.` for en pakke fra Kina med "Tracking no" og nummeret transportøren som leverer hos deg ga pakken (i USA et GOFO-nummer som begynner med GFUS). Peek utelater nummeret fra selve linjen, men spør den transportørens sporing med det når nummerets form identifiserer transportøren, slik GFUS og 14 sifre identifiserer GOFO. Så snart GOFO viser en skanning som er minst like ny som JDs nyeste, følger Peek pakken der, beholder JDs trinn i historikken, og pakken viser "Delivery with GOFO Express". For et nummer Peek ikke kan knytte til en transportør, slå det opp på den lokale transportørens side.

Peek leser JDs øvrige trinn etter koden JD gir hvert av dem: ordren opprettet ("Label created"); tollklarering startet ("At customs"); klarering ferdig, lossing eller lasting på sorteringssenter, lossing på destinasjonsstedet og pakke sendt videre til eller ankommet et sorteringssenter i utlandet ("In transit"); JDs bud på vei til deg ("Out for delivery"); kvittert for ("Delivered"). Hver linje beholder JDs egne ord. JDs ut-til-levering-linje oppgir budets navn og telefonnummer: Peek fjerner begge deler.

**Linjer fra JDs kinesiske sporing.** For en pakke inne i Kina er linjene på kinesisk. Blant dem: `京东快件已取件` (hentet hos avsenderen), `已到达【…】` (ankommet stedet i klammeparentes: et sorteringssenter, eller leveringsstasjonen før budets rute), `正在派送中` (ute til levering) og `已送达` (levert).

## JD Logistics-levering i USA, Storbritannia, Canada og Australia

**Pakker fra Kina.** JDs tjeneste Cross-Border Parcels, for nettbutikker som sender fra Kina, oppgir USA, Storbritannia, Australia, Canada, Mexico og Russland. Selgere velger standard-, ekspress- eller økonomifrakt. JD flyr pakkene ut og overleverer dem deretter til lokale partnere for siste etappe, noe som ifølge JD tar 3 til 6 virkedager i gjennomsnitt. Selskapet navngir ikke disse partnerne. I USA viser JDs historikk at [GOFO Express](carrier:gofo) leverer, og GOFOs trinn kommer med i JDs egen sporing.

**Pakker fra et JD-varehus nær deg.** JD driver også varehus i utlandet: i USA (New Jersey, Los Angeles og Atlanta), i England og i Sydney, blant annet. En selger som har lager der kan sende bestillingen din innenlands: da viser historikken `Picking Completed.` og `Weighed at Warehouse.` først. En pakke fra Kina begynner i stedet med `Shipment Picked up`.

JDs sider sier ikke hvor mange leveringsforsøk den lokale transportøren gjør, eller hvor en pakke venter etter et mislykket leveringsforsøk: det er opp til transportøren i ditt land. Se [mislykket levering (på engelsk)](guide:missed-delivery).

**Toll.** En pakke fra Kina går gjennom tollen i landet ditt. JDs regler for internasjonal ekspress fra Kina sier at toll og avgifter kan påløpe ved fortolling, at avsender eller mottaker betaler dem, og at fraktprisen ikke inkluderer dem. Spør butikken om prisen din inkluderte dem. Mer i [pakker i tollen (på engelsk)](guide:customs).

## JD Logistics-pakke oppdaterer ikke, tapt eller returnert

**Ingenting ennå.** Hvis JDs sporing ikke finner noe på nummeret, sjekk det med selgeren. Peek viser "Waiting for JD Logistics" og fortsetter å sjekke.

**Ingen oppdatering på flere dager.** Når en pakke som står på "Label created", "Received by carrier" eller "In transit" ikke har hatt noen ny skanning på 4 dager, bemerker Peek at pakker ofte er stille på lange flyreiser, i tollen eller i helger (etter tre uker uten skanning ber den deg i stedet spørre selgeren), og legger til en "Get help from JD Logistics"-lenke til JDs kontaktside (så snart GOFO har overtatt: "Get help from GOFO Express" og GOFOs kundeserviceside). En sending som fortsatt står på "Label created", får ingen av disse meldingene: Peek sier da "The sender hasn’t handed it to JD Logistics yet." Mer i [hvorfor sporing stopper å oppdatere (på engelsk)](guide:tracking-not-updating) og [sporing av pakker fra Kina (på engelsk)](guide:tracking-from-china).

**Forsinket eller tapt.** Selgeren bestilte frakten hos JD, så spør selgeren først. For internasjonal ekspress fra Kina kaller JDs regler den estimerte leveringstiden på fraktbrevet kun en referanse: JD refunderer ingen frakt og betaler ingen kompensasjon ved forsinkelse. Se [tapte pakker (på engelsk)](guide:lost-parcel).

**Returnert.** JDs regler for internasjonal ekspress fra Kina tilbyr ingen returtjeneste når en pakke først har forlatt Fastlands-Kina. For å returnere en bestilling, spør butikken hvordan. Se [returnert til avsender (på engelsk)](guide:returned-to-sender).

**Levert men ikke der.** Spør butikken, sjekk med naboer og bygningens resepsjon, og se [levert men ikke mottatt (på engelsk)](guide:delivered-not-received).

## Kundeservice og kontakt for JD Logistics

JDs internasjonale [Contact Us-side](https://www.jingdonglogistics.com/contact) oppgir kundeservice etter land, med åpningstider:

- **USA**: org.cs.us1@jd.com, mandag til fredag, 8:00 til 17:00.
- **Storbritannia**: org.cs.eu1@jd.com, mandag til fredag, 9:00 til 18:00, samme kundeservice som for Tyskland, Nederland og Frankrike.
- **Australia**: +61 (02) 87239755 og org.cs.intl1@jd.com, mandag til fredag, 9:00 til 18:00.

JD oppgir ingen tidssone for disse tidene, holder stengt på helligdager og lister ingen kontakt for Canada eller Irland. I Kina er JDs kundetelefon 950616, skrevet 0086 950616 på JDs engelske International Express-side; [Contact Us-siden på jdl.com](https://www.jdl.com/en/contactUs) har også en "Online Consultation"-knapp. For selve bestillingen, spør butikken: det var selgeren som bestilte hos JD, ikke du.

## Spor en JD Logistics-pakke med Peek

[Peek](/) navngir JD Logistics med én gang ut fra JD…-formene i tabellen ovenfor. Et VG-nummer passer også La Postes form: Peek sjekker det hos La Poste og andre sporingstjenester, og hvis de ikke finner det, trykk "Change" og velg JD Logistics. En sporingslenke fra jingdonglogistics.com med `waybillCodes=` legger pakken under JD Logistics uansett hvilket nummer den inneholder; fra en jdl.com-lenke tar Peek bare nummeret når det har en av JD…-formene. Hvis JD-nummeret ditt ser annerledes ut, lim det inn likevel: Peek følger over 4 500 transportører. Trykk deretter "Change" og velg JD Logistics under "All carriers" (søk på Jingdong eller 京东物流 finner den også), eller bruk "Change carrier" på en pakke du allerede har lagt til.

Peek leser JDs internasjonale sporing: statusen, hvert trinn med JDs ord med by og land (på engelsk, selv når JD skriver landet på kinesisk) og leveringstidspunktet. Tider leses i tidssonen til stedet som gjorde skanningen og vises i din enhets tidssone; på peektracker.com og i iPhone- og Android-appene oppgir en linje under historikken den tidssonen. Peek viser ingen forventet leveringsdato for JD-pakker. Den utelater mottakerens opplysninger og leveringsbildene JDs sporing kan inneholde, budets navn og telefonnummer, samt den lokale transportørens nummer på slutten av en avgangslinje.

For JD-numre til pakker inne i Kina (JD og 13 sifre som starter med 0; JDJ, JDK, JDV eller JDX og 12 sifre; JDVA, JDVB, JDVC eller JDAZ og 11) åpner Peek JDs kinesiske sporing på jdl.com i stedet for den internasjonale. For JDW og 12 sifre, eller JDAP og 11, leser den bare den internasjonale sporingen; for andre JD-numre først den internasjonale, og deretter den kinesiske når den første ikke har noe. Peek viser de kinesiske linjene på kinesisk, uten budets navn, telefonnummer eller navnet på den som kvitterte. JDs kinesiske sporing ber ofte om en kontroll Peek ikke kan løse: da lar Peek den ligge for det nummeret i 6 timer eller mer, opptil et døgn, så hvis en pakke inne i Kina ikke viser noe i Peek, slå den opp på jdl.com. Et tomt svar fra JD beviser ikke at nummeret er feil: Peek fortsetter å sjekke.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt (hvert 5. når den må åpne JDs kinesiske sporing) fra kl. 06.00 lokal tid den dagen JD skanner pakken som ute til levering, så lenge JDs egen sporing svarer; ellers hver time. Gjennom sporingstjenester alene er det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på dagen den er ute til levering mens du har den åpen eller varsler er på. Når en annen transportør overtar leveringen, følger Peek tempoet til transportøren som leverer pakken. Etter to dager uten nytt (12 timer mens pakken fortsatt viser "Label created" eller "Received by carrier") sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på "Label created". Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg om "Every scan", "Important steps" eller "Delivery only". Den kan ikke kontakte JD eller butikken for deg.

## Spørsmål om JD Logistics-sporing

### Er JD Logistics legitimt?

Ja. JD.com begynte å bygge sitt landsdekkende logistikknettverk i 2007, skilte ut JD Logistics som forretningsgruppe i 2017 og børsnoterte selskapet på Hong Kong Stock Exchange i mai 2021 (aksjekode 2618). Per 30. juni 2026 hadde selskapet over 1 600 egne varehus, pluss 2 000 drevet av tredjeparter, på tvers av 26 markeder, opplyser det.

### Hvordan sporer jeg en JD Logistics-pakke?

På jingdonglogistics.com/Tracking, eller på jdl.com for en pakke inne i Kina. Eller lim inn nummeret i feltet ovenfor.

### Hvem leverer JD Logistics-pakker i USA?

JD navngir ikke sine lokale partnere. I USA viser JDs historikk at GOFO Express leverer: etter `Handed over to Carrier` eller `Handover to local carrier` kommer trinn som `Arrived at GOFO Regional Hub` og `Arrived at GOFO Delivery Station`, i JDs egen sporing. Når JDs avgangslinje oppgir GOFOs GFUS-nummer, følger Peek også pakken på GOFOs sporing så snart GOFO har skannet den.

### Hvorfor oppdaterer ikke JD Logistics-sporingen min?

JD har ingenting registrert på nummeret ennå, pakken er på et fly eller i tollen, eller den lokale transportøren har ikke rapportert. Etter 4 dager uten skanning, spør selgeren eller JDs kundeservice for ditt land. For en pakke inne i Kina, sjekk jdl.com.

### Hvordan kontakter jeg JD Logistics?

Gjennom Contact Us-siden på jingdonglogistics.com, som oppgir kundeservice og åpningstider for USA, Storbritannia, Australia og andre land, ikke Canada eller Irland. I Kina gjennom Contact Us-siden på jdl.com. Om selve bestillingen, spør butikken først.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – engelsk sporing, opptil 100 numre skilt med mellomrom, Enter eller "Track"
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – JD.coms logistikkvirksomhet, HKEX 2618, JoyLogistics og JoyExpress, varehus og markeder per 30. juni 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – e-postadresser for kundeservice, nummer for Australia, åpningstider og stengte dager per land, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – land som betjenes, fraktvalg, flyreiser, lokale partnere, 3 til 6 virkedager
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – varehus i USA
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – varehus i England
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – varehus i Sydney
- [JDL: 运单查询 (waybill search)](https://www.jdl.com/orderSearch) – kinesisk sporing, fraktbrev- eller pakkenummer, flere numre
- [JDL: 服务细则 (service rules)](https://www.jdl.com/serviceDetails) – internasjonal ekspress: toll og avgifter, estimat kun som referanse, ingen retur når pakken først er i utlandet
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – ekspress fra Kina til mottakere i utlandet, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – kundetelefon 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, børsnotering i Hongkong i mai 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformer og lenker, JDs trinnformuleringer og koder, GOFO i JDs historikk, hva Peek leser og utelater, JDs kinesiske sporing og hvilke numre som åpner den, overlevering til GOFO
:::
