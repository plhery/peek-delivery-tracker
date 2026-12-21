---
title: GOFO Express sporing: statusser, billeder og kundeservice
description: Spor en pakke med GOFO Express i USA: hvordan sporingsnummeret ser ud, hvad statusserne betyder, mislykket levering, leveringsfotos og kundeservice.
slug: gofo-express-spor-pakke
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express er et amerikansk pakkefirma: det afhenter pakker på afsenderens lager og flytter dem gennem sine hubs til den udleveringsstation, der dækker dit område. Indsæt nummeret i feltet ovenfor for at spore din pakke; GOFO's egen hjemmeside har også en sporingsside. Nummeret kommer fra butikken, som sendte din ordre, normalt i dens forsendelsesmail eller på din ordreside. Intet der? Se [hvordan du finder et sporingsnummer](guide:find-tracking-number).

## GOFO-sporingsnummer: hvordan det ser ud

GOFO's amerikanske numre findes i fire former. Dem Peek knytter til GOFO, med opdigtede cifre:

| Form (opdigtet) | Hvad det er |
| --- | --- |
| `GFUS12345678901234` | GFUS efterfulgt af 14 cifre: GOFO's amerikanske fragtbrevsnummer. Peek læser et bogstav O indtastet lige efter GFUS som et nul |
| `GF1234567890123` | GF efterfulgt af 13 cifre: en ældre serie, som GOFO stadig sporer |
| `CR123456789012` | CR efterfulgt af 12 cifre: endnu en ældre serie |
| `MGP1234567890123` | MGP efterfulgt af 13 cifre: et sporingsnummer, som nogle pakker bærer ved siden af deres GFUS-fragtbrev |

Nogle pakker bærer både et GFUS-fragtbrevsnummer og et CR-sporingsnummer, eller et MGP-sporingsnummer (MGP og 13 cifre), og begge finder den samme pakke. På DHgate-pakker, som GOFO leverer for [DHLink](carrier:dhlink), er sporingsnummeret DHLinks eget, `FC` og 13 cifre, og GOFO's sporing finder også pakken med det.

**Numre der ligner hinanden.** GOFO driver netværk i andre lande, hvert med sine egne numre: et `GFCA`-nummer med 14 cifre hører til [GOFO Canada](carrier:gofo-ca), `GFFR`- og `CIFR`-numre til [GOFO France](carrier:gofo-fr), `GFIT`- og `CIIT`-numre til [GOFO Italy](carrier:gofo-it), `GFES`- og `CIES`-numre til GOFO Spain, `GFNL`- og `CINL`-numre til GOFO Netherlands. Peek genkender dem straks og sporer dem i det pågældende lands netværk. Et `YT`-nummer tilhører [YunExpress](carrier:yunexpress), selv når GOFO står for slutleveringen: GOFO's amerikanske sporing tager imod det samme nummer, og YunExpress' sporing viser også GOFO's skanninger.

## GOFO's sporingsstatusser forklaret

GOFO's skanninger er på engelsk. Her er dem, en pakke kan møde, omtrent i rækkefølge; ikke alle pakker møder dem alle:

| GOFO's status | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipping Label Created` | Afsenderen har oprettet etiketten. GOFO har ikke pakken endnu. | "Label created" |
| `Pick Up Start` | GOFO er kørt ud for at hente pakken hos afsenderen; det har den ikke endnu. | "Label created" |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO har ikke modtaget pakken fra afsenderens lager endnu. | "Label created" |
| `Pick Up Success` | GOFO hentede pakken hos afsenderen. | "Received by carrier" |
| `Arrived at GOFO Regional Origin Hub` | Den nåede GOFO's første hub. | "Received by carrier" |
| `Arrived at Sorting Center` | Den nåede et sorteringscenter før den regionale hub. | "In transit" |
| `Arrived at GOFO Regional Hub` | Den nåede en hub på vej mod dig. | "In transit" |
| `Processing at GOFO Facility` | Sorteres i en GOFO-bygning. | "In transit" |
| `Departed GOFO Regional Hub` | Den forlod den hub. | "In transit" |
| `Loaded on Vehicle` | Læsset på et køretøj til næste strækning. | "In transit" |
| `In Transit to Next Facility` | På vej mellem GOFO-bygninger. | "In transit" |
| `Arrived at GOFO Delivery Station` | På den lokale station, som dækker dit område. GOFO oplyser, at levering normalt følger inden for 1–2 kalenderdage. | "In transit" |
| `Departed GOFO Delivery Station` | Den forlod stationen. | "In transit" |
| `Out for Delivery` | Ude med chaufføren i dag. | "Out for delivery" |
| `Delivered` | Chaufføren leverede pakken. | "Delivered" |
| `Delivery Exception, Business Closed` | Chaufføren kunne ikke levere, fordi virksomheden var lukket. | "Delivery attempted" |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adressen er forkert eller ufuldstændig, sommetider noteret dagen efter en mislykket levering: pakken venter, til nogen tilføjer de manglende oplysninger. | "Needs attention" |
| `Label Cancelled` | Etiketten blev annulleret: der kommer ingen pakke under dette nummer. | "Needs attention" |

GOFO's leveringsskanning kan tilføje en detalje efter kommaet, og sporingssiden viser også en forventet leveringsdato.

## GOFO-levering: billeder og mislykkede leveringer

**Leveringsfotos.** Når du indtaster det modtagernavn, der blev brugt på ordren, viser GOFO's sporingsside leveringsbeviset, i de fleste tilfælde med et billede af, hvor pakken blev efterladt. Peek udelader billederne.

**Mislykket levering.** `Delivery Exception` betyder, at chaufføren forsøgte, men ikke kunne levere. Årsagen følger efter kommaet og varierer; `Business Closed` er én af dem. Peek viser da pakken som "Delivery attempted" og citerer GOFO's linje under "What GOFO Express says". GOFO siger, at det normalt forsøger igen inden for 24 timer. Et adresseproblem, som et manglende lejlighedsnummer — som GOFO's sporing kan vise som `Incorrect/Insufficient Address…` (se tabellen ovenfor) — kan sende pakken tilbage til det lokale lager: giv besked til butikken, der sendte den. Du kan ikke selv afhente en pakke hos GOFO.

## GOFO-pakke forsinket, ikke modtaget eller ikke bestilt

**Står stille.** Hvis kun `Shipping Label Created`, `Pick Up Start` eller `Pickup Exception…` vises, har GOFO ikke pakken endnu: spørg butikken, om den er sendt. Efter en dag med dette siger Peek, at afsenderen endnu ikke har afleveret pakken. Hvis der går fire dage uden ny skanning, før pakken er ude til levering, viser Peek en note med et "Get help from GOFO Express"-link til GOFO's kundeserviceside. Mere om [sporing der ikke opdaterer](guide:tracking-not-updating).

**Dine rettigheder når en ordre er forsinket.** Under FTC's regel Mail, Internet, or Telephone Order Merchandise Rule skal en sælger sende inden for den tid, den angiver, eller inden for 30 dage efter din ordre, hvis den ikke angiver nogen tid. Hvis forsendelsen forsinkes, skal sælgeren fortælle dig det og lade dig vælge mellem at acceptere forsinkelsen og at annullere med fuld tilbagebetaling. Hvis den ikke sender, skylder den dig fuld tilbagebetaling, ikke blot et gavekort eller tilgodebevis. FTC's første skridt: kontakt sælgeren.

**Leveret, men ikke modtaget.** Tjek leveringsfotoet på GOFO's sporingsside, se omkring din postkasse, og spørg naboer eller bygningens reception. Meld det derefter til GOFO, fortæl butikken det, og se [leveret men ikke modtaget](guide:delivered-not-received). Hvis du aldrig modtog ordren, og firmaet ikke tilbagefører beløbet, siger FTC, at du skal gøre indsigelse over for din kortudsteder. For et kreditkort skal indsigelsen være skriftlig inden for 60 dage efter, at den første opgørelse med opkrævningen blev sendt til dig.

**En pakke sendt til dig, som du ikke har bestilt.** Ifølge amerikansk lov behøver du ikke betale for varer, du ikke har bestilt, eller sende dem tilbage: FTC siger, at du kan beholde dem som en gratis gave.

**Bortkommet.** Kontakt butikken: GOFO siger, at afsenderen kan åbne en efterlysning hos GOFO for dig. Bed også butikken om tilbagebetaling eller en ny forsendelse; mere i [bortkommet pakke](guide:lost-parcel).

**Returneret.** GOFO returnerer en pakke, der er beskadiget under transport, eller én med forkert eller ufuldstændig adresse eller en adresse, det ikke kan betjene, f.eks. en militæradresse. Når den først er på vej tilbage, kan den ikke stoppes: bed butikken om en ny forsendelse. Mere i [returneret til afsender](guide:returned-to-sender).

## GOFO Express kundeservice

Ved alt om selve ordren skal du starte hos butikken, der sendte den. For leveringen oplistede GOFO's kundeserviceside — den som Peeks "Get help from GOFO Express"-link åbner — følgende den 4. november 2026 (tider i Eastern Time):

- **Telefon, modtagerlinje:** +1 (949) 688-6032, kl. 9 til 21 mandag til fredag, kl. 11 til 19 lørdag og søndag.
- **WhatsApp:** +1 (787) 469-5811, kl. 9 til 21 mandag til fredag, kl. 11 til 20 lørdag og søndag.
- **E-mail:** cs@mail.gofo.com, eller henvendelsesformularen og chatten på samme side. Formularen beder om fragtbrevsnummeret, så hav dit GOFO-nummer klar.

## Spor GOFO Express-pakker med Peek

[Peek](/) navngiver GOFO Express med det samme ved et `GFUS`-nummer ("Detected carrier"). Ved et `GF`-, `CR`- eller `MGP`-nummer spørger det GOFO, om det har pakken, og navngiver GOFO Express, når det har. Mellemrum i nummeret betyder ikke noget. Indtil GOFO kender nummeret, bliver Peek ved med at tjekke; en pakke oprettet under GOFO Express (et `GFUS`-nummer, eller en du har valgt GOFO for) viser imens "Waiting for GOFO Express". Hvis GOFO to dage senere stadig ikke kender nummeret på en sådan pakke, og intet andet har svaret på det, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. På en Peek-konto tjekkes nummeret derefter kun 3 og 7 dage efter tilføjelsen og efter 14 dage slet ikke mere, medmindre pakken opdateres manuelt, eller dens link åbnes. AliExpress / Cainiao sporer nogle AliExpress-pakker under GOFO's `GFUS`-nummer: når GOFO i to dage kun har vist etiketten, spørger Peek også Cainiao om rejsen før GOFO. Du kan også vælge GOFO Express med "Change", eller indsætte et amerikansk GOFO-sporingslink med `searchID=` og nummeret i.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, læser Peek GOFO's amerikanske sporing op til hvert 30. minut, også når pakken er ude til levering; ellers hver time. Det venter en time efter et mislykket tjek, og en manuel opdatering venter lige så længe. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Det viser status, hver skanning med by og delstat fra GOFO, disse steder på et kort, det nøjagtige tidspunkt for hver skanning, leveringstidspunkt og destination. Peek fjerner linjen med GOFO's supportkontakter fra hver skanning og viser hver skanning, som GOFO skriver den, ved en levering med detaljen efter kommaet. Peek viser GOFO's forventede leveringsdag, indtil pakken er ude til levering, leveret eller returneret, og udelader leveringsfotos, koordinater og vægt, så åbn GOFO's side for billederne. Peek kan give dig besked ved hver skanning, kun vigtige trin eller kun på leveringsdagen. Det kan ikke kontakte GOFO eller butikken for dig.

## Spørgsmål om GOFO-sporing

### Er GOFO Express troværdigt?

Ja. GOFO Express er et amerikansk pakkefirma med egen sporing, som følger pakker fra afsenderens lager gennem GOFO's hubs til dets udleveringsstationer. GOFO oplyser, at dets amerikanske netværk dækker mere end 12.000 postnumre (ZIP codes) og når 75% af befolkningen. GOFO driver også netværk i Canada, Frankrig, Italien, Spanien og Holland, hvert med egne numre.

### Hvad betyder Shipping Label Created hos GOFO?

Afsenderen har lavet fragtetiketten, og GOFO har ikke pakken endnu. Derefter kommer `Pick Up Start`, når GOFO kører ud for at hente den, og `Pick Up Success`, når det har fået den.

### Hvorfor virker mit GOFO-sporingsnummer ikke?

Tjek, at det er et amerikansk GOFO-nummer: GFUS, GF, CR eller MGP. `GFCA`-, `GFFR`-, `GFIT`-, `GFES`- og `GFNL`-numre hører til GOFO's netværk i andre lande, og `YT`-numre til YunExpress. En DHgate-pakke, som GOFO leverer, kan også slås op på GOFO's sporing med DHLinks `FC`-nummer. Hvis butikken lige har givet dig nummeret, kender GOFO det måske ikke endnu: Peek bliver ved med at tjekke. Hvis GOFO stadig ikke kender det to dage senere, og pakken er registreret under GOFO Express, beder Peek dig tjekke det, vælge en anden transportør eller slette pakken. Hvis den viser `Label Cancelled`, kommer der intet under det nummer, så spørg butikken efter det rigtige.

### Hvorfor har min AliExpress-ordre et GOFO-nummer?

Cainiao, der sporer AliExpress-ordrer, følger nogle af dem under GOFO's GFUS-nummer, når GOFO leverer dem i USA. Ved et GFUS-nummer spørger Peek GOFO, og også Cainiao så længe GOFO kun viser etiketten. Mere i [AliExpress-ordrer](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-mail og åbningstider, formular og chat, ingen selvafhentning; FAQ: leveringsbevis, ny levering, adresseproblemer, 1–2 dage fra stationen, afsenderens efterlysning, returer
- [GOFO: Home](https://www.gofo.com/us/) – mere end 12.000 postnumre (ZIP codes), 75% af befolkningen
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – afsendelsesfrister, forsinkelser og tilbagebetalinger, kortindsigelser, ubestilte varer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – GOFO's nummerformer og netværk i andre lande, GFUS-, CR- og MGP-numre, DHLinks FC-numre, YunExpress-numre, GOFO's sporing og hjælpeside, skanningsformuleringer, deres betydning og hvad Peek viser for hver, hvad GOFO's side viser og hvad Peek læser, Cainiao
:::
