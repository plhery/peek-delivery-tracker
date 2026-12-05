---
title: GEODIS Poland sporing: PL-nummer, statuser og levering
description: Spor en sending fra GEODIS Poland (tidligere PEKAES) på Strefa Klienta: PL + 16 sifre, statuser, pallelevering, reklamasjon og +48 22 460 26 26.
slug: geodis-polen-sporing
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network med hovedkontor i Błonie, tidligere PEKAES frem til GEODIS kjøpte selskapet i 2021) er det polske palle- og pakkenettverket til SNCF-eide GEODIS, som oppgir 24 til 48 timer innen Polen som standard (paller til privatadresser leveres mandag til fredag, 8:00 til 16:00). Hva du bør gjøre avhenger av hva avsenderen har gitt deg:

- **Et nummer med PL og 16 sifre, eller en lenke til Strefa Klienta:** en sending med GEODIS Poland, pakke eller palle. Lim inn nummeret eller lenken i feltet ovenfor, eller søk opp nummeret på GEODIS Polands egen sporing, [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Et annet GEODIS-nummer:** Peek leser én annen GEODIS-sporing, nemlig GEODIS France, der numrene starter med 1G (nedenfor). Søket på geodis.com finner luft-, sjø- og last-mile-sendinger og henviser veitransport til Strefa Klienta.
- **Intet nummer:** det er butikken eller avsenderen som oppgir det, oftest i ordrebekreftelsen eller sendings-e-posten.

## GEODIS Poland sporingsnummer: format og hvor du finner det

GEODIS arbeider kun for bedrifter, så nummeret ligger hos den som sendte deg varen med GEODIS, vanligvis en butikk eller produsent: har du det ikke, spør avsenderen. Fortsatt ingenting? Se [hvordan du finner sporingsnummeret](guide:find-tracking-number).

| Nummer (oppdiktet) | Hva det er |
| --- | --- |
| `PL4829105736491827` | PL og 16 sifre: et sendingsnummer fra GEODIS Poland, som sporingen kaller «Shipment No.». |
| `1G0000000000` | 1G og 10 store bokstaver eller sifre: et nummer fra [GEODIS](carrier:geodis) i Frankrike, som spores på GEODIS' franske mottakerportal og ikke på Strefa Klienta. |

På Strefa Klienta skriver du nummeret i feltet «Enter Shipment No.» og trykker «Search». Svarer sporingen `Shipment with such number does not exist`, kjenner den ikke nummeret: kontakt butikken eller avsenderen, slik GEODIS anbefaler når et nummer ikke fungerer. Et svar på polsk, `Proszę wprowadzić właściwy numer przesyłki.`, ber om et gyldig sendingsnummer: se etter en skrivefeil.

## Hva sporingsstatusene til GEODIS Poland betyr

Strefa Klienta finnes på polsk og engelsk. Et søk viser først en oversikt: status, leveringsland, terminaler, datoer, antall kolli samt mottakerens postnummer og sted. Lenken «Details» åpner skanningene, hver med tidspunkt og stedet til terminalen. Den engelske sidens formuleringer i den rekkefølgen en sending vanligvis møter dem:

| GEODIS skriver | Hva det betyr for deg |
| --- | --- |
| `Received from the sender` | GEODIS har hentet sendingen hos avsenderen. |
| `Inbound Scan From Driver to Terminal` | En sjåfør har brakt den inn på en terminal: henteterminalen etter opphenting eller, etter `Outbound for Delivery`, leveringsterminalen på slutten av en rute. Hvis verken `Consignee Absent` eller `Failed delivery (SMS)` står foran, ble det ikke gjort noe leveringsforsøk på den ruten: sendingen venter på den neste. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Den har forlatt terminalen på lastebil på vei mot terminalen som betjener adressen din. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Den har ankommet terminalen som skal levere den. |
| `Awaiting Delivery` | Den venter på den terminalen på en utleveringsrute. |
| `Outbound for Delivery` | Den er ute på leveringsbilen. |
| `Consignee Absent` | Sjåføren fant deg ikke hjemme. |
| `Failed delivery (SMS)` | Et leveringsforsøk mislyktes, bekreftet på SMS. |
| `Awaiting designation of new delivery date` | GEODIS venter på at en ny leveringsdato blir fastsatt. |
| `Awaiting Decision` | GEODIS venter på instrukser fra avsenderen. |
| `Delivery Refusal` | Mottakeren nektet å ta imot sendingen. |
| `Request for Return` | GEODIS har fått beskjed om retur: den er på vei tilbake til avsenderen, men ikke fremme ennå. |
| `Delivered` | Levert. `Delivered (SMS)` betyr det samme, bekreftet på SMS. |
| `Claim Received` | En reklamasjon er registrert. Det er bare en oppføring; sendingen beveger seg ikke. |

Et par skanninger signaliserer opphold: `Stopped at Hub` og `Stopped at Collection Terminal` (sendingen holdes igjen på en sorteringsterminal eller på den første terminalen), `Not Dispatched` (den rakk ikke sin planlagte lastebil eller rute, men er fortsatt i nettverket) og `Failure`. En linje som starter med `Pseudoscan`, annullerer leverings-, retur- og reklamasjonsskanningene foran den. Den polske siden viser de samme trinnene på polsk, for eksempel `wydanie do dostawy` for ute til levering og `doręczone` for levert. Mer om fasene finner du i [sporingsstatuser](guide:tracking-statuses).

## Levering med GEODIS i Polen: hjemlevering, varsling og henting

De generelle vilkårene til GEODIS, gjeldende fra 4. november 2024, fastsetter hvordan leveringer foregår. De binder oppdragsgiveren — bedriften som bestilte transporten (som regel butikken) — og gir hoveddelen av leveringsreglene for pallesendinger (stykkgods):

- **Mislykket levering.** Er du ikke hjemme, legger sjåføren igjen melding om forsøket. Etter et andre mislykket forsøk går sendingen tilbake til avsenderen; den returneres også hvis du nekter mottak eller hvis avsenderen oppga feil adresse. Se [mislykket levering](guide:missed-delivery) og [returnert til avsender](guide:returned-to-sender).
- **Paller til privatadresse.** GEODIS leverer disse kun på virkedager, mandag til fredag, 8:00 til 16:00. Oppdragsgiveren må oppgi mobilnummeret ditt: GEODIS sender leveringsvarsler dit og avtaler leveringen på forhånd via telefon, SMS eller e-post, og ringer senest den dagen levering er mulig. Får GEODIS ikke tak i deg innen to virkedager, kontakter selskapet oppdragsgiveren og sender sendingen i retur til avsenderen.
- **Lossing.** Sjåføren losser en pallesending til privatadresse på bakkenivå, eller på nærmeste trygge, faste sted dersom lastebilen ikke kan stoppe trygt ved adressen. Innbæring («wniesienie»), fast klokkeslett og levering innen 10:00 eller 12:00 (bare enkelte postnumre) er tilleggstjenester oppdragsgiveren kan bestille.
- **Henting på terminal.** Når oppdragsgiveren ber om at du henter sendingen på en GEODIS-terminal, blir den stående i 48 timer regnet i virkedager fra den beskjeden. Du henter den mandag til fredag, 11:00 til 16:00; etter det går den i retur til avsenderen.
- **Postoppkrav.** Du kan betale kontant, eller med kort, BLIK eller en annen kontantløs betalingsmåte GEODIS godtar, opptil 10 000 PLN.
- **Signering.** Du signerer på sjåførens enhet eller på fraktdokumentene. Vilkårene til GEODIS sier at du ikke kan kontrollere innholdet før du signerer, så se over emballasjen og noter eventuelle skader eller mangler på dokumentene med en gang.

## Sending med GEODIS Poland forsinket, skadet eller ikke levert

**Oppdateres ikke.** Stopper skanningene i flere dager, se [sporing som ikke oppdateres](guide:tracking-not-updating) og ta kontakt med butikken.

**Forsinket.** Polens forbrukermyndighet UOKiK slår fast at en selger må levere uten ugrunnet opphold og innen 30 dager fra kjøpet med mindre annet er avtalt. Etter det kan du gi selgeren en tilleggsfrist, og dersom varene fremdeles uteblir, heve kjøpet.

**Skadede eller manglende varer.** Fyll ut en skaderapport («protokół szkody») sammen med sjåføren ved levering, på GEODIS' skjema, signert av dere begge. Meld skjulte skader eller manko til GEODIS innen 7 dager fra mottak; den som reklamerer, må dokumentere at det skjedde før levering. Ta vare på varene for inspeksjon fra GEODIS og ta bilder som viser dato og klokkeslett. Reklamasjonsskjemaet til GEODIS advarer om at en skaderapport alene ikke er en reklamasjon. Se [skadet pakke](guide:damaged-parcel).

**Hvem som reklamerer.** Etter vilkårene til GEODIS sendes reklamasjoner inn av oppdragsgiveren eller noen med skriftlig fullmakt fra oppdragsgiveren. De sendes skriftlig til reklamasjonsavdelingen i Błonie uten opphold: innen 14 dager fra mottak ved skade eller mangel, og innen 21 dager fra planlagt leveringsdag ved forsinkelse eller tap. Som kjøper forholder du deg til butikken: UOKiK slår fast at selgeren har ansvaret for pakken til du har mottatt den, selv når transportøren forårsaket skaden, så du reklamerer til selgeren som igjen krever erstatning fra transportøren.

## Kontakt og kundeservice for GEODIS Poland

Kontaktkanalene til GEODIS i Polen, lest 14. november 2026:

- **Kundeservice (Dział Obsługi Klienta):** +48 22 460 26 26, som oppgitt på den polske siden til Strefa Klienta. Åpningstider er ikke oppgitt.
- **Reklamasjoner per post:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Skjemaene for reklamasjon og skaderapport finnes på Strefa Klienta.
- **Avdelinger:** [GEODIS' polske kontaktside](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) lister 42 steder i Polen med adresser, blant dem filialene til GEODIS Road Network.
- **Nettskjema:** skjemaet på geodis.com er for pristilbud og krever firmanavn: det er ment for bedrifter.

## Sporing av en GEODIS Poland-pakke med Peek

PL og 16 sifre er ikke et format som tilhører GEODIS alene (PL står for Polen), så Peek kan ikke kjenne igjen GEODIS Poland bare ut fra nummeret. Lim det inn likevel: Peek følger mer enn 5 500 transportører. Appen spør GEODIS Poland om nummeret er kjent og viser «GEODIS Poland has this parcel.» når det er det. Hvis GEODIS ikke har registrert det ennå, viser pakken «Probably GEODIS Poland» og «Waiting for GEODIS Poland’s first scan» mens Peek fortsetter å spørre; dersom GEODIS fortsatt ikke kjenner nummeret etter en uke, foreslår Peek å sjekke nummeret med avsenderen eller velge en annen transportør. For å velge transportør selv trykker du på «Change» på transportørlinjen og velger «GEODIS Poland» under «Fits this number», eller søker etter den; å skrive Pekaes finner den også. «GEODIS» alene er GEODIS France. På en pakke du allerede har lagt til, bruker du «Change carrier». En lenke til Strefa Klienta som inneholder nummeret, krever ingenting av dette: Peek tar den automatisk som GEODIS Poland.

Peek leser Strefa Klienta på engelsk og viser statusen, hver skanning i GEODIS' engelske ordlyd med terminalens sted, leveringstidspunkt og mottakerland. Skanninger på polske terminaler leses i Warszawa-tid; en terminal i utlandet bruker sin egen klokke. Peek viser hvert tidspunkt i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene avsluttes historikken med «Times are in your time zone:» og navnet på tidssonen. Når en `Pseudoscan`-rad annullerer tidligere skanninger, fjerner Peek dem også, og `Claim Received` lar statusen stå som den var. Sporingen til GEODIS gir ingen forventet leveringsdato, vekt, tjenestenavn, mottakernavn eller leveringsbevis. Peek utelater leveringspostnummer, antall kolli, terminalkoder samt merknader som kan oppgi hvem som signerte. Mens sendingen er på vei, kan Peek la ruten på kartet ditt ende i leveringsbyen; delte lenker viser den ikke.

Mens du har sendingen åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil annethvert minutt fra kl. 6:00 lokal tid den dagen GEODIS skanner sendingen ut til levering, så lenge GEODIS' egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Etter to dager uten nytt (12 timer mens sendingen fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Du kan få varsler ved hver skanning, viktige trinn eller bare på leveringsdagen. Peek kan ikke fastsette leveringsdato, avtale henting eller melde en reklamasjon: ring GEODIS eller ta kontakt med butikken.

## Spørsmål om sporing med GEODIS Poland

### Er GEODIS Poland det samme som PEKAES?

Ja. GEODIS kjøpte PEKAES i 2021, og nettverket drives nå av GEODIS Road Network. Sporingen ligger fortsatt på strefaklienta.pekaes.geodis.pl.

### Hvor lang tid bruker GEODIS på å levere pakker og paller i Polen?

GEODIS oppgir 24 til 48 timer innen Polen som standard, eller neste dag før kl. 12 med ekspress. Vilkårene gir pakker opptil 30 kg 48 timer fra henting (unntatt helger og helligdager) og paller 2 virkedager, begge «som regel».

### Leverer GEODIS på lørdager i Polen, og bærer sjåføren bestillingen min inn?

Vilkårene til GEODIS nevner ikke lørdagslevering: paller til privatadresser leveres mandag til fredag, 8:00 til 16:00 på bakkenivå. Innbæring («wniesienie») tilbys bare for pallesendinger når avsenderen har bestilt det (opptil 300 kg, 150 m fra lossestedet og opptil andre etasje uten heis).

### Hvor mange leveringsforsøk gjør GEODIS Poland, og hvor lenge ligger sendingen til terminalhenting?

Etter et andre mislykket forsøk returneres sendingen til avsenderen. Når avsenderen ber om terminalhenting, venter sendingen i 48 timer (i virkedager) og kan hentes mandag til fredag, 11:00 til 16:00.

### Hva er telefonnummeret til kundeservice hos GEODIS Poland, og hvordan melder jeg skade?

Ring Dział Obsługi Klienta på +48 22 460 26 26. Ved synlig skade signerer du en skaderapport («protokół szkody») sammen med sjåføren; meld skjult skade innen 7 dager fra mottak, og kontakt butikken for nettkjøp (oppdragsgiveren sender skriftlig reklamasjon innen 14 dager fra mottak ved skade, eller innen 21 dager fra planlagt leveringsdag ved forsinkelse eller tap).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – søkefelt og knapp (lest 14. november 2026), svar når nummer mangler, skjemaer for reklamasjon og skaderapport
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – kundeservicenummer, generelle vilkår
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – oppdragsgiver, forsøk, paller til privatadresser, varsling, lossing, innbæring, terminalhenting, postoppkrav, signering, leveringstider, reklamasjoner
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – reklamasjonsadresse, skaderapport er ikke en reklamasjon
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – hvor nummeret finnes, luft-, sjø- og last-mile-sendinger på geodis.com, veitransport i egen sporing, nummer som ikke virker
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta som GEODIS' sporing
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – kun bedrifter, leveringstider
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontaktskjema, 42 avdelinger
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – oppkjøpet av PEKAES i 2021, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – selger ansvarlig frem til levering
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dager, tilleggsfrist, heving
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat, lenker til Strefa Klienta, statusformuleringer, rute brakt tilbake til terminal, GEODIS Frances numre, hva Peek leser
:::
