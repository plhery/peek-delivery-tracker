---
title: GOFO Express sporing: statuser, bilder og kundeservice
description: Spor en pakke med GOFO Express i USA: hvordan sporingsnummeret ser ut, hva statusene betyr, mislykket levering, leveringsbilder og kundeservice.
slug: gofo-express-sporing
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express er et amerikansk pakkeselskap: det henter pakker fra avsenderens lager og flytter dem via sine knutepunkter til utleveringsstasjonen som betjener ditt område. Lim inn nummeret i feltet over for å spore pakken din; GOFOs egen nettside har også en sporingsside. Nummeret kommer fra butikken som sendte bestillingen din, vanligvis i sendings-e-posten eller på bestillingssiden din. Ingenting der? Se [hvordan du finner et sporingsnummer](guide:find-tracking-number).

## GOFO-sporingsnummer: hvordan det ser ut

GOFOs amerikanske numre kommer i fire former. De Peek knytter til GOFO, med oppdiktede sifre:

| Form (oppdiktet) | Hva det er |
| --- | --- |
| `GFUS12345678901234` | GFUS etterfulgt av 14 sifre: GOFOs amerikanske fraktbrevnummer. Peek leser en bokstav O skrevet rett etter GFUS som et null |
| `GF1234567890123` | GF etterfulgt av 13 sifre: en eldre serie GOFO fortsatt sporer |
| `CR123456789012` | CR etterfulgt av 12 sifre: enda en eldre serie |
| `MGP1234567890123` | MGP etterfulgt av 13 sifre: et sporingsnummer noen pakker har ved siden av GFUS-fraktbrevet |

Noen pakker har både et GFUS-fraktbrevnummer og et CR-sporingsnummer, eller et MGP-sporingsnummer (MGP og 13 sifre), og begge finner samme pakke. På DHgate-pakker som GOFO leverer for [DHLink](carrier:dhlink), er sporingsnummeret DHLinks eget, `FC` og 13 sifre, og GOFOs sporing finner også pakken med det.

**Numre som ligner.** GOFO driver nettverk i andre land, hvert med sine egne numre: et `GFCA`-nummer med 14 sifre tilhører [GOFO Canada](carrier:gofo-ca), `GFFR`- og `CIFR`-numre [GOFO France](carrier:gofo-fr), `GFIT`- og `CIIT`-numre [GOFO Italy](carrier:gofo-it), `GFES`- og `CIES`-numre GOFO Spain, `GFNL`- og `CINL`-numre GOFO Netherlands. Peek gjenkjenner dem med én gang og sporer dem i det landets nettverk. Et `YT`-nummer tilhører [YunExpress](carrier:yunexpress), selv når GOFO står for sluttleveringen: GOFOs amerikanske sporing godtar det samme nummeret, og YunExpress' sporing viser også GOFOs skanninger.

## GOFOs sporingsstatuser forklart

GOFOs skanninger er på engelsk. Her er de en pakke kan møte, omtrent i rekkefølge; ikke alle pakker møter alle:

| GOFOs status | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipping Label Created` | Avsenderen opprettet etiketten. GOFO har ikke pakken ennå. | «Label created» |
| `Pick Up Start` | GOFO har dratt ut for å hente pakken hos avsenderen; det har den ikke ennå. | «Label created» |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO har ikke mottatt pakken fra avsenderens lager ennå. | «Label created» |
| `Pick Up Success` | GOFO hentet pakken hos avsenderen. | «Received by carrier» |
| `Arrived at GOFO Regional Origin Hub` | Den nådde GOFOs første knutepunkt. | «Received by carrier» |
| `Arrived at Sorting Center` | Den nådde et sorteringssenter før det regionale knutepunktet. | «In transit» |
| `Arrived at GOFO Regional Hub` | Den nådde et knutepunkt på vei til deg. | «In transit» |
| `Processing at GOFO Facility` | Sorteres på et GOFO-anlegg. | «In transit» |
| `Departed GOFO Regional Hub` | Den forlot det knutepunktet. | «In transit» |
| `Loaded on Vehicle` | Lastet på et kjøretøy for neste etappe. | «In transit» |
| `In Transit to Next Facility` | På vei mellom GOFO-anlegg. | «In transit» |
| `Arrived at GOFO Delivery Station` | På den lokale stasjonen som betjener ditt område. GOFO oppgir at levering vanligvis følger innen 1–2 kalenderdager. | «In transit» |
| `Departed GOFO Delivery Station` | Den forlot stasjonen. | «In transit» |
| `Out for Delivery` | Ute med sjåføren i dag. | «Out for delivery» |
| `Delivered` | Sjåføren leverte pakken. | «Delivered» |
| `Delivery Exception, Business Closed` | Sjåføren fikk ikke levert fordi bedriften var stengt. | «Delivery attempted» |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adressen er feil eller ufullstendig, noen ganger notert dagen etter en mislykket levering: pakken venter til noen legger til manglende opplysninger. | «Needs attention» |
| `Label Cancelled` | Etiketten ble kansellert: ingen pakke kommer under dette nummeret. | «Needs attention» |

GOFOs leveringsskanning kan legge til en detalj etter kommaet, og sporingssiden viser også en estimert leveringsdato.

## GOFO-levering: bilder og mislykkede leveringer

**Leveringsbilder.** Når du oppgir mottakernavnet som ble brukt på bestillingen, viser GOFOs sporingsside leveringsbeviset, i de fleste tilfeller med et bilde av hvor pakken ble satt igjen. Peek utelater bildene.

**Mislykket levering.** `Delivery Exception` betyr at sjåføren forsøkte, men ikke fikk levert. Årsaken følger etter kommaet og varierer; `Business Closed` er én av dem. Peek viser da pakken som «Delivery attempted» og siterer GOFOs linje under «What GOFO Express says». GOFO sier at det vanligvis prøver igjen innen 24 timer. Et adresseproblem, som et manglende leilighetsnummer — som GOFOs sporing kan vise som `Incorrect/Insufficient Address…` (se tabellen over) — kan sende pakken tilbake til det lokale lageret: gi beskjed til butikken som sendte den. Du kan ikke hente en pakke hos GOFO selv.

## GOFO-pakke forsinket, ikke mottatt eller ikke bestilt

**Står stille.** Hvis bare `Shipping Label Created`, `Pick Up Start` eller `Pickup Exception…` vises, har GOFO ikke pakken ennå: spør butikken om den er sendt. Etter en dag med dette sier Peek at avsenderen ikke har levert pakken inn ennå. Hvis det går fire dager uten ny skanning før pakken er ute til levering, viser Peek en melding med lenken «Get help from GOFO Express» til GOFOs kundeserviceside. Mer om [sporing som ikke oppdaterer seg](guide:tracking-not-updating).

**Dine rettigheter når en bestilling er forsinket.** Under FTCs regel Mail, Internet, or Telephone Order Merchandise Rule må en selger sende innen tiden den oppgir, eller innen 30 dager fra bestillingen din hvis ingen tid er oppgitt. Hvis forsendelsen forsinkes, må selgeren gi deg beskjed og la deg velge mellom å godta forsinkelsen og å kansellere med full refusjon. Hvis den ikke sender, skylder den deg full refusjon, ikke bare gavekort eller tilgodelapp. FTCs første steg: kontakt selgeren.

**Levert, men ikke mottatt.** Sjekk leveringsbildet på GOFOs sporingsside, se rundt postkassen din, og spør naboer eller byggets resepsjon. Meld det så til GOFO, si fra til butikken, og se [levert men ikke mottatt](guide:delivered-not-received). Hvis du aldri fikk bestillingen og selskapet ikke tilbakefører beløpet, sier FTC at du bør bestride belastningen hos kortutstederen din. For kredittkort må innsigelsen være skriftlig innen 60 dager etter at første faktura med belastningen ble sendt deg.

**En pakke sendt til deg som du ikke bestilte.** Etter amerikansk lov trenger du ikke betale for varer du ikke har bestilt, eller sende dem tilbake: FTC sier du kan beholde dem som en gratis gave.

**Tapt.** Kontakt butikken: GOFO sier at avsenderen kan åpne en etterlysning hos GOFO for deg. Be også butikken om refusjon eller en ny sending; mer i [tapt pakke](guide:lost-parcel).

**Returnert.** GOFO returnerer en pakke som er skadet under transport, eller én med feil eller ufullstendig adresse eller en adresse det ikke kan betjene, som en militæradresse. Når den først er på vei tilbake, kan den ikke stoppes: be butikken om en ny sending. Mer i [returnert til avsender](guide:returned-to-sender).

## GOFO Express kundeservice

For alt om selve bestillingen, start hos butikken som sendte den. For leveringen oppga GOFOs kundeserviceside — den som Peeks lenke «Get help from GOFO Express» åpner — dette 4. november 2026 (tider i Eastern Time):

- **Telefon, mottakerlinje:** +1 (949) 688-6032, kl. 9 til 21 mandag til fredag, kl. 11 til 19 lørdag og søndag.
- **WhatsApp:** +1 (787) 469-5811, kl. 9 til 21 mandag til fredag, kl. 11 til 20 lørdag og søndag.
- **E-post:** cs@mail.gofo.com, eller henvendelsesskjemaet og chatten på samme side. Skjemaet ber om fraktbrevnummeret, så ha GOFO-nummeret ditt klart.

## Spor GOFO Express-pakker med Peek

[Peek](/) navngir GOFO Express med én gang for et `GFUS`-nummer («Detected carrier»). For et `GF`-, `CR`- eller `MGP`-nummer spør det GOFO om det har pakken og navngir GOFO Express når det har den. Mellomrom i nummeret spiller ingen rolle. Til GOFO kjenner nummeret, fortsetter Peek å sjekke; en pakke lagt under GOFO Express (et `GFUS`-nummer, eller en du har valgt GOFO for) viser imens «Waiting for GOFO Express». Hvis GOFO to dager senere fortsatt ikke kjenner nummeret på en slik pakke og ingenting annet har svart på det, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. På en Peek-konto sjekkes nummeret deretter på nytt bare 3 og 7 dager etter at det ble lagt til, og etter 14 dager sjekkes det ikke lenger, med mindre pakken oppdateres manuelt eller lenken til den åpnes. AliExpress / Cainiao sporer noen AliExpress-pakker under GOFOs `GFUS`-nummer: når GOFO bare har vist etiketten i to dager, spør Peek også Cainiao om reisen før GOFO. Du kan også velge GOFO Express med «Change», eller lime inn en amerikansk GOFO-sporingslenke med `searchID=` og nummeret i.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, leser Peek GOFOs amerikanske sporing opptil hvert 30. minutt, også når pakken er ute til levering; ellers hver time. Det venter en time etter en mislykket sjekk, og en manuell oppdatering venter like lenge. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Det viser status, hver skanning med sted og delstat fra GOFO, disse stedene på et kart, nøyaktig tid for hver skanning, leveringstid og destinasjon. Peek fjerner linjen med GOFOs supportkontakter fra hver skanning og viser hver skanning slik GOFO skriver den, ved en levering med detaljen etter kommaet. Peek viser GOFOs forventede leveringsdag til pakken er ute til levering, levert eller returnert, og utelater leveringsbilder, koordinater og vekt, så åpne GOFOs side for bildene. Peek kan varsle deg om hver skanning, bare viktige trinn eller bare leveringsdagen. Det kan ikke kontakte GOFO eller butikken for deg.

## Spørsmål om GOFO-sporing

### Er GOFO Express seriøst?

Ja. GOFO Express er et amerikansk pakkeselskap med egen sporing som følger pakker fra avsenderens lager via GOFOs knutepunkter til utleveringsstasjonene. GOFO sier det amerikanske nettverket dekker over 12 000 postnumre (ZIP codes) og når 75% av befolkningen. GOFO driver også nettverk i Canada, Frankrike, Italia, Spania og Nederland, hvert med egne numre.

### Hva betyr Shipping Label Created hos GOFO?

Avsenderen har laget fraktetiketten, og GOFO har ikke pakken ennå. Deretter kommer `Pick Up Start`, når GOFO drar ut for å hente den, og `Pick Up Success`, så snart det har den.

### Hvorfor virker ikke GOFO-sporingsnummeret mitt?

Sjekk at det er et amerikansk GOFO-nummer: GFUS, GF, CR eller MGP. `GFCA`-, `GFFR`-, `GFIT`-, `GFES`- og `GFNL`-numre hører til GOFOs nettverk i andre land, og `YT`-numre til YunExpress. En DHgate-pakke som GOFO leverer, kan også slås opp på GOFOs sporing med DHLinks `FC`-nummer. Hvis butikken akkurat ga deg nummeret, kjenner GOFO det kanskje ikke ennå: Peek fortsetter å sjekke. Hvis GOFO fortsatt ikke kjenner det to dager senere og pakken ligger under GOFO Express, ber Peek deg sjekke det, velge en annen transportør eller slette pakken. Hvis den viser `Label Cancelled`, kommer det ingenting under det nummeret, så be butikken om riktig nummer.

### Hvorfor har AliExpress-bestillingen min et GOFO-nummer?

Cainiao, som sporer AliExpress-bestillinger, følger noen av dem under GOFOs GFUS-nummer når GOFO leverer dem i USA. For et GFUS-nummer spør Peek GOFO, og også Cainiao så lenge GOFO bare viser etiketten. Mer i [AliExpress-bestillinger](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-post og åpningstider, skjema og chat, ingen selvhenting; FAQ: leveringsbevis, ny levering, adresseproblemer, 1–2 dager fra stasjonen, avsenderens etterlysning, returer
- [GOFO: Home](https://www.gofo.com/us/) – over 12 000 postnumre (ZIP codes), 75% av befolkningen
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – sendingsfrister, forsinkelser og refusjoner, kortinnsigelser, ubestilte varer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – GOFOs nummerformer og nettverk i andre land, GFUS-, CR- og MGP-numre, DHLinks FC-numre, YunExpress-numre, GOFOs sporing og hjelpeside, skanningsformuleringer, deres betydning og hva Peek viser for hver, hva GOFOs side viser og hva Peek leser, Cainiao
:::
