---
title: Econt-sporing: forsendelsesnummer, statusser og kontorer
description: Spor en Econt-pakke i Bulgarien: hvor du finder forsendelsesnummeret, hvad Econts engelske statusser betyder, kontorer, Econtomats, reklamationer og kontakt.
slug: econt-sporing
published: 2026-12-03
updated: 2026-12-25
---

Econt Express er en bulgarsk kurér, grundlagt i 1993, som leverer til din dør, til sine kontorer og til Econtomat-pakkebokse. Spor en pakke med "Track a shipment" på [econt.com](https://www.econt.com/en/services/track-shipment), via linket i Econts mail eller sms, eller ved at indsætte forsendelsesnummeret i feltet ovenfor. Nummeret kommer fra Econts besked eller butikkens forsendelsesmail.

## Econt-sporingsnummer: hvor du finder det

Econt kalder det forsendelsesnummer (shipment number) eller fragtbrevsnummer (waybill number). Econts mails og sms'er indeholder et link, der åbner sporingen; sms er et tilvalg, som afsenderen betaler for, så ikke hver pakke får en. Ingen besked? Spørg butikken, eller se [hvor du ellers finder et sporingsnummer](guide:find-tracking-number).

Econt offentliggør intet format, men eksemplerne på fragtbrevsnumre i XML-integrationsmanualen har 13 cifre, og Peek læser også Econts forsendelsesnumre som 13 cifre, såsom det opdigtede `1048291057364`.

Tretten cifre passer også på andre transportører, heriblandt [DPD France](carrier:dpd-fr), ukrainske [Ukrposhta](carrier:ukrposhta) og rumænske [FAN Courier](carrier:fan-courier), så tjek hvilken transportør butikkens mail eller sms nævner.

## Hvad Econts sporingsstatusser betyder

econt.com åbner på bulgarsk, med mulighed for at skifte til engelsk. Dette er Econts scanningsetiketter på engelsk, som Peek læser dem, i den rækkefølge en pakke møder dem.

| Econts status | Hvad det betyder for dig |
| --- | --- |
| `Awaiting delivery to Econt` | Afsenderen har [oprettet etiketten](guide:tracking-statuses), men har endnu ikke overdraget pakken. |
| `Submitted to courier` | Først på listen: en kurér har afhentet den hos afsenderen. Senere: den er ude til levering. |
| `Arrival at an office` | Den har nået det Econt-kontor eller logistikcenter, der nævnes ved siden af, muligvis dit afhentningskontor. |
| `Received by line-haul` | Den er på en hovedrute mellem centre; stedet viser ruten fra by til by. |
| `Change delivery terms` | Nogen har ændret leveringen, for eksempel kontoret. Pakken har ikke flyttet sig. |
| `Shipment forwarding` | Den sendes videre til et andet sted. |
| `Failed delivery` | Kuréren kunne ikke levere og tog den med tilbage til et kontor. |
| `Delivered` | Leveret til dig eller afhentet. |
| `Delivery return` | Den går tilbage til afsenderen. |
| `Shipment destruction` | Pakken destrueres; Peek viser "Needs attention". Spørg butikken eller Econt. |
| `Return receipt: Delivered` | Den underskrevne modtagelseskvittering har nået afsenderen; den siger intet nyt om din pakke. |

`Submitted to courier` er den forvirrende linje: de samme ord betyder afhentning i begyndelsen og udbringning til sidst, så læs hvad der kom før den. `Failed delivery` angiver en grund i parentes. En linje med `Change delivery terms` nævner, hvad der blev ændret.

På den bulgarske side står der `В офис` i oversigten, når pakken venter på et kontor (klar til afhentning, så snart Econt oplyser hvilket kontor der opbevarer den), og `Доставена`, når den er leveret. `Information` er en note uden et trin.

## Econt-levering, kontorer og Econtomats

**Til døren** leverer Econt inden for en by til adressen senest kl. 18:00 næste hverdag; andre steder efter egen tidsplan. En mail eller sms fortæller, hvor pakken er, og hvilket kontor eller hvilken kurér der har den. Afsenderen kan bestille et leveringstidsrum eller lørdagslevering mod gebyr.

**På et kontor** er en pakke sendt til næste hverdag klar tidligt om morgenen, når kontoret åbner. Econt opkræver et opbevaringsgebyr pr. dag, når en pakke har ventet i mere end syv dage.

**Ved en Econtomat**, åben 24/7: vælg "Receive a shipment", scan QR-koden eller indtast de to PIN-koder, betal med kort i Econt-appen hvis noget skyldes, og tag pakken ud af den åbne boks. Econtomats tager pakker op til 61 x 44 x 37 cm.

**Ændring af leveringen.** Econt oplyser, at du når som helst kan ændre modtager, sted og tidspunkt for leveringen: telefonisk, via mailbeskeden eller i din e-Econt-profil. Mulighederne omfatter et andet kontor, en anden adresse, by eller dag, eller at lægge den hos en nabo.

**Kontrol af varerne.** Econts prisliste har tre gratis muligheder, som en afsender kan tilføje for dig: Review, Review and Test, samt Review, Test and Select.

## Econt-pakke forsinket, bortkommet eller beskadiget

Econt angiver næste hverdag for steder med et Econt-kontor, op til tre hverdage for steder uden et og en til to hverdage fra en Econtomat, afhængigt af hvornår pakken blev sendt. Ingen bevægelse i dagevis? Se [sporing der ikke opdaterer](guide:tracking-not-updating), og spørg derefter Econt eller butikken.

**Beskadiget, savnet eller bortkommet.** Indsend en reklamation via "I want to file a claim" på Econts kundeserviceside, og giv butikken besked.

## Econts kontaktnummer og kundeservice

Econts kanaler, på dets [kundeserviceside](https://www.econt.com/en/client-center):

- **Fra Bulgarien eller Grækenland:** 0 7001 7300, til lokal takst eller ifølge dit telefonabonnement.
- **Fra andre lande:** +359 88 565 43 21, ifølge dit telefonabonnement.
- **Chat** med "Ask Ena".
- **Kontorer** og deres åbningstider via kontorfinderen på samme side.

## Sporing af en Econt-pakke med Peek

[Peek](/) kan ikke genkende en Econt-pakke på dens 13 cifre: det tilbyder dem til andre transportører, såsom Ukrposhta, og spørger Econt sammen med dem, når du tilføjer nummeret på hjemmesiden fra Bulgarien eller i appen på en telefon, hvis region er Bulgarien. Fra alle andre steder spørger Peek Econt sidst, når de øvrige transportører og sporingstjenester ikke fandt nummeret. Skriver du nummeret i feltet på denne side, spørger Peek Econt først, uanset hvor du er. Hvis ingen kender det, ser du "not found yet · Peek keeps checking": vælg "Econt" med "Change". Eller indsæt et econt.com-link med `/services/track-shipment/`, `/tracking/` eller `/tracking/?num=` og nummeret, hvilket udpeger Econt med det samme.

Det viser derefter sin egen status, sat ud fra Econts oversigt når den afgør en status, historikken med kontoret for hver kontorscanning på et kort (et kontor, som Econt nævner på bulgarsk, vises som sin by, hvor Peek kan placere den), samt leveringstidspunktet. Mens pakken venter, viser det navnet på det Econt-kontor, der opbevarer den. Peek viser ingen forventet leveringsdag eller vægt for Econt-pakker. Antal kolli samt afsender- og ordrereferencer udelades; modtagerens navn vises for den, der tilføjede pakken, som "Recipient", og et delt pakkelink skjuler det.

Scanninger beholder de engelske etiketter ovenfor; en levering, som Econt underskriver med et navn, vises som `Delivered: <name>` for den, der tilføjede pakken, og med Peeks egne ord uden navn eller på et delt link; linjer med `Return receipt: …` ændrer intet. Tider læses som Sofiatid. Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker det op til hvert 10. minut, eller hvert 2. minut fra kl. 06:00 Sofiatid den dag, Econt scanner pakken ude til levering, så længe Econts egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en dag uden nyt og op til hvert 15. minut den dag); ellers hver time. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Det kan give dig besked ved hver scanning, vigtige trin eller kun på leveringsdagen. Efter to dage uden nyt (12 timer, mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering.

## Spørgsmål om Econt-sporing

### Kan jeg se Econt-sporing på engelsk?

I Peek, ja: det viser Econts scanninger med de engelske etiketter i tabellen ovenfor. econt.com har også en engelsk udgave med "Track a shipment".

### Hvor lang tid tager levering med Econt?

I Bulgarien næste hverdag hvor byen har et Econt-kontor, op til tre hverdage hvor den ikke har et, og en til to hverdage fra en Econtomat, afhængigt af hvornår pakken blev sendt, siger Econt.

### Hvordan sporer jeg en Econt-pakke med dens fragtbrevsnummer?

Indsæt nummeret i feltet ovenfor og vælg "Econt" med "Change": Peek kan ikke kende Econt på cifrene alene. Eller indtast det under "Track a shipment" på econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – "Track a shipment" på den engelske side
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bulgarsk side og etiketter
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – grundlagt 1993, Bulgarien
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefonnumre og opkaldspris, Ask Ena, kontorer, "I want to file a claim"
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – næste hverdag, leveringstider, tidsrum, lørdag, opbevaringsgebyr, ændringer, beskeder, kontrolmuligheder
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, mål, hvordan man afhenter
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – sporingslink i beskeder
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – nabo, videresendelse, valg af kontor
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-cifrede eksempel-fragtbrevsnumre
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek læser
:::
