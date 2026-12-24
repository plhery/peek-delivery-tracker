---
title: Econt-sporing: sendingsnummer, statuser og kontorer
description: Spor en Econt-pakke i Bulgaria: hvor du finner sendingsnummeret, hva Econts engelske statuser betyr, kontorer, Econtomats, reklamasjoner og kontakt.
slug: econt-sporing
published: 2026-12-03
updated: 2026-12-25
---

Econt Express er et bulgarsk budfirma, grunnlagt i 1993, som leverer til døren din, til sine kontorer og til Econtomat-pakkeskap. Spor en pakke med «Track a shipment» på [econt.com](https://www.econt.com/en/services/track-shipment), med lenken i Econts e-post eller SMS, eller ved å lime inn sendingsnummeret i feltet over. Nummeret kommer fra Econts varsel eller butikkens sendings-e-post.

## Econt-sporingsnummer: hvor du finner det

Econt kaller det sendingsnummer (shipment number) eller fraktbrevnummer (waybill number). Econts e-poster og SMS-er inneholder en lenke som åpner sporingen; SMS er et tilvalg avsenderen betaler for, så ikke hver pakke får en. Ingen melding? Spør butikken, eller se [hvor ellers du kan finne et sporingsnummer](guide:find-tracking-number).

Econt publiserer ikke noe format, men eksemplene på fraktbrevnumre i XML-integrasjonsmanualen har 13 sifre, og Peek leser også Econts sendingsnumre som 13 sifre, som det oppdiktede `1048291057364`.

Tretten sifre passer også andre transportører, blant dem [DPD France](carrier:dpd-fr), ukrainske [Ukrposhta](carrier:ukrposhta) og rumenske [FAN Courier](carrier:fan-courier), så sjekk hvilken transportør butikkens e-post eller SMS nevner.

## Hva Econts sporingsstatuser betyr

econt.com åpner på bulgarsk, med bytte til engelsk. Dette er Econts skanningsetiketter på engelsk, slik Peek leser dem, i den rekkefølgen en pakke møter dem.

| Econts status | Hva det betyr for deg |
| --- | --- |
| `Awaiting delivery to Econt` | Avsenderen har [laget etiketten](guide:tracking-statuses), men ennå ikke overlevert pakken. |
| `Submitted to courier` | Først i listen: et bud har hentet den hos avsenderen. Senere: den er ute til levering. |
| `Arrival at an office` | Den har nådd Econt-kontoret eller logistikksenteret som nevnes ved siden av, muligens ditt hentekontor. |
| `Received by line-haul` | Den er på en hovedlinje mellom sentre; stedet viser ruten fra by til by. |
| `Change delivery terms` | Noen endret leveringen, for eksempel kontoret. Pakken har ikke flyttet seg. |
| `Shipment forwarding` | Den sendes videre til et annet sted. |
| `Failed delivery` | Budet fikk ikke levert og tok den tilbake til et kontor. |
| `Delivered` | Levert til deg eller hentet. |
| `Delivery return` | Den går tilbake til avsenderen. |
| `Shipment destruction` | Pakken destrueres; Peek viser «Needs attention». Spør butikken eller Econt. |
| `Return receipt: Delivered` | Den signerte mottakskvitteringen har nådd avsenderen; den sier ingenting nytt om pakken din. |

`Submitted to courier` er den forvirrende linjen: de samme ordene betyr henting i starten og siste strekning på slutten, så les hva som kom før den. `Failed delivery` oppgir en årsak i parentes. En linje med `Change delivery terms` nevner hva som ble endret.

På den bulgarske siden står det `В офис` i sammendraget når pakken venter på et kontor (klar til henting så snart Econt oppgir kontoret som lagrer den) og `Доставена` når den er levert. `Information` er en merknad uten et trinn.

## Econt-levering, kontorer og Econtomats

**På døren** leverer Econt innenfor en by til adressen innen kl. 18:00 neste virkedag; andre steder etter sin egen ruteplan. En e-post eller SMS forteller hvor pakken er og hvilket kontor eller bud som har den. Avsenderen kan bestille et leveringsvindu eller lørdagslevering mot et gebyr.

**På et kontor** er en pakke sendt for neste virkedag der tidlig om morgenen når kontoret åpner. Econt krever et lagringsgebyr per dag når en pakke har ventet i mer enn sju dager.

**Ved en Econtomat**, åpen døgnet rundt: velg «Receive a shipment», skann QR-koden eller tast inn de to PIN-kodene, betal med kort i Econt-appen hvis noe skal betales, og ta pakken ut av den åpne luken. Econtomats tar pakker opptil 61 x 44 x 37 cm.

**Endre leveringen.** Econt sier du kan endre mottaker, sted og tidspunkt for levering når som helst: på telefon, via e-postvarselet eller i e-Econt-profilen din. Valgene inkluderer et annet kontor, en annen adresse, by eller dag, eller å legge den hos en nabo.

**Kontrollere varene.** Econts prisliste har tre gratis valg en avsender kan legge til for deg: Review, Review and Test, og Review, Test and Select.

## Econt-pakke forsinket, borte eller skadet

Econt oppgir neste virkedag for steder med et Econt-kontor, opptil tre virkedager for steder uten et, og én til to virkedager fra en Econtomat, avhengig av når pakken ble sendt. Ingen bevegelse på flere dager? Se [sporing som ikke oppdateres](guide:tracking-not-updating), og spør deretter Econt eller butikken.

**Skadet, savnet eller tapt.** Send en klage via «I want to file a claim» på Econts kundeserviceside, og gi butikken beskjed.

## Econts kontaktnummer og kundeservice

Econts kanaler, på [kundeservicesiden](https://www.econt.com/en/client-center):

- **Fra Bulgaria eller Hellas:** 0 7001 7300, til lokal samtaletakst eller slik mobilabonnementet ditt tar betalt.
- **Fra andre land:** +359 88 565 43 21, slik mobilabonnementet ditt tar betalt.
- **Chat** med «Ask Ena».
- **Kontorer** og åpningstidene deres gjennom kontorfinneren på samme side.

## Spore en Econt-pakke med Peek

[Peek](/) kan ikke skille en Econt-pakke fra de 13 sifrene alene: det sender dem til andre transportører, som Ukrposhta, og spør Econt sammen med dem når du legger til nummeret på nettstedet fra Bulgaria, eller i appen på en telefon med Bulgaria som region. Fra alle andre steder spør Peek Econt sist, når de andre transportørene og sporingstjenestene ikke fant nummeret. Skriver du nummeret i feltet på denne siden, spør Peek Econt først, uansett hvor du er. Hvis ingen kjenner det, ser du «not found yet · Peek keeps checking»: velg «Econt» med «Change». Eller lim inn en econt.com-lenke med `/services/track-shipment/`, `/tracking/` eller `/tracking/?num=` og nummeret, som peker ut Econt med én gang.

Det viser da sin egen status, satt ut fra Econts sammendrag når det avgjør én status, historikken med kontoret for hver kontorskanning på et kart (et kontor Econt nevner på bulgarsk vises som byen sin der Peek kan plassere den), og leveringstidspunktet. Mens pakken venter, viser det navnet på Econt-kontoret som oppbevarer den. Peek viser ingen forventet leveringsdag eller vekt for Econt-pakker. Antall kolli samt avsender- og ordrereferanser utelates; mottakerens navn vises til den som la til pakken som «Recipient», og en delt pakkelenke skjuler det.

Skanninger beholder de engelske etikettene over; en levering Econt kvitterer med et navn vises som `Delivered: <name>` til den som la til pakken, og med Peeks egne ord uten navn eller på en delt lenke; linjer med `Return receipt: …` endrer ingenting. Tider leses som Sofiatid. Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker det opptil hvert 10. minutt, eller hvert 2. minutt fra kl. 06:00 Sofiatid den dagen Econt skanner pakken ute til levering, så lenge Econts egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en dag uten nytt og opptil hvert 15. minutt den dagen); ellers hver time. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Det kan varsle deg ved hver skanning, viktige steg eller bare på leveringsdagen. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering.

## Spørsmål om Econt-sporing

### Kan jeg se Econt-sporing på engelsk?

I Peek, ja: det viser Econts skanninger med de engelske etikettene i tabellen over. econt.com har også en engelsk versjon, med «Track a shipment».

### Hvor lang tid tar levering med Econt?

I Bulgaria neste virkedag der stedet har et Econt-kontor, opptil tre virkedager der det ikke har et, og én til to virkedager fra en Econtomat, avhengig av når den ble sendt, sier Econt.

### Hvordan sporer jeg en Econt-pakke med fraktbrevnummeret?

Lim inn nummeret i feltet over og velg «Econt» med «Change»: Peek kan ikke kjenne igjen Econt bare på sifrene. Eller skriv det inn under «Track a shipment» på econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – «Track a shipment» på den engelske siden
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bulgarsk side og etiketter
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – grunnlagt 1993, Bulgaria
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefonnumre og samtalepris, Ask Ena, kontorer, «I want to file a claim»
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – neste virkedag, leveringstider, tidsvinduer, lørdag, lagringsgebyr, endringer, varsler, kontrollvalg
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, mål, hvordan hente
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – sporingslenke i varsler
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – nabo, videresending, valg av kontor
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-sifrede eksempler på fraktbrevnumre
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek leser
:::
