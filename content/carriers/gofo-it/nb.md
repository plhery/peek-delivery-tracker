---
title: GOFO Italy-sporing: GFIT-numre, statuser og klager
description: Spor en GOFO Italy-pakke (CIRRO Parcel Italy): GFIT- og CIIT-numre, italienske statusoversettelser, mislykkede leveringer, EUs 30-dagersregel og AGCOM-klager.
slug: gofo-italy-sporing
published: 2026-12-03
updated: 2026-12-25
---

GOFO Italy (også oppført som CIRRO Parcel Italy, drevet av GOFO Italia s.r.l.) er GOFOs innenlandske leveringsnettverk i hele Italia. Spor en `GFIT`- eller `CIIT`-pakke på GOFO Express sin italienske sporing på gofo.com, eller lim inn sporingsnummeret i feltet over. Hvis du ikke har et nummer ennå, se [hvordan du finner et sporingsnummer](guide:find-tracking-number).

## GOFO-sporingsnummer: slik ser det ut

Dette er formatene Peek plasserer under GOFO Italy, uansett store eller små bokstaver:

| Format | Oppdiktet eksempel |
| --- | --- |
| GFIT og 13 sifre | `GFIT4829105736284` |
| GFIT og 14 sifre | `GFIT48291057362848` |
| CIIT og 13 sifre | `CIIT4829105736284` |
| CIIT og 14 sifre | `CIIT48291057362841` |

GOFOs andre nettverk følger samme mønster med sin egen landskode etter `GF` eller `CI`. `GFFR`- og `CIFR`-numre tilhører [GOFO France](carrier:gofo-fr), `GFNL` tilhører GOFO Netherlands og `GFES` tilhører GOFO Spain. `GFUS` med 14 sifre, `GF` med bare 13 eller `CR` med 12 tilhører [GOFO Express](carrier:gofo) i USA, et separat nettverk, og `GFCA` med 14 sifre tilhører [GOFO Canada](carrier:gofo-ca). Et nummer som begynner med `GFIT`, men har 12 eller 15 sifre, plasserer Peek ikke under GOFO Italy: sjekk det for en skrivefeil. Mer om å skille formater fra hverandre: [formater på sporingsnumre](guide:tracking-number-formats).

## GOFO-sporingsstatuser: hva de italienske ordene betyr

Peek leser GOFOs italienske sporing. De vanligste skanningene, i den rekkefølgen en pakke møter dem:

| GOFOs ord | Hva det betyr for deg |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Avsenderen klargjør pakken og overleverer den snart til GOFO. |
| `Registrato presso il centro di trasferimento` | Skannet inn ved et GOFO-omlastingssenter. |
| `Il pacco ha lasciato il centro di smistamento` | Den har forlatt et GOFO-sorteringssenter. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Ankommet GOFOs regionale anlegg for området ditt. |
| `Preparazione alla consegna` | Klargjøres på depotet før budet drar ut. |
| `Il corriere è fuori per la consegna` | Ute med budet. |
| `Consegna fallita, tipo:Destinatario assente` | Ikke levert: ingen var hjemme. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Ikke levert: adressen er feil. |
| `Il pacco è stato restituito al centro di smistamento` | Tilbake på GOFOs sorteringssenter etter en levering som ikke gikk gjennom. |
| `Consegnato` | Levert. |

To linjer lurer ofte folk. Inntil en skanning følger etter den første, har ikke GOFO pakken, og Peek viser den som «Label created». Og `Il pacco è stato restituito al centro di smistamento` betyr ikke at pakken er på vei tilbake til butikken: den er tilbake på GOFOs sorteringssenter, og Peek viser den som «Needs attention».

GOFOs sporing sorterer også pakker i brede kategorier. `Avviso` er et problem GOFO har flagget, som Peek viser som «Needs attention»; alene betyr det ikke at levering ble forsøkt. `Restituito` er en pakke på vei tilbake til avsenderen, vist som «Sent back».

Hvis [YunExpress](carrier:yunexpress) leverte pakken din videre til GOFO Italy, kan YunExpress sin egen sporing formidle GOFOs skanninger på engelsk: `Preparing for delivery` på depotet før budet drar ut, og `Package departed from sorting center` ved siden av det italienske `Il pacco ha lasciato il centro di smistamento`.

## GOFO-pakke forsinket, mislykket levering, borte eller skadet

**Beveger seg ikke.** Peek fortsetter å spørre GOFO. Hvis fire dager går uten en ny skanning før pakken er ute til levering, sier Peeks pakkeside fra og lenker til GOFO Italys hjelpeside («Get help from GOFO Italy»). Hvis bare avsenderens klargjøringslinje vises, sier siden i stedet, fra neste dag, «The sender hasn’t handed it to GOFO Italy yet.» Se også [hvorfor sporing slutter å oppdatere](guide:tracking-not-updating).

**Mislykket levering.** Etter `Consegna fallita, tipo:Destinatario assente` eller `Consegna fallita, tipo:L'indirizzo è errato` viser Peek «Delivery attempted», og det samme gjelder et mislykket forsøk med enhver annen årsak etter `tipo:`. Hva som skjer videre er opp til GOFO: se [mislykkede leveringer](guide:missed-delivery) for hva du bør sjekke.

**Forsinket.** Etter EUs forbrukerregler må en butikk levere innen 30 dager med mindre du avtalte en annen frist. Gjør den ikke det, gir du den en ekstra, rimelig frist; utløper også den, kan du heve kjøpet og få pengene tilbake.

**Merket `Consegnato`, men ikke der.** Butikken har ansvaret for å levere bestillingen din: det er opp til butikken å kontakte transportøren og bevise at pakken ble levert, og hvis den ikke kan det, sende varen på nytt eller refundere deg. Hva du bør sjekke rundt boligen din først, se [levert, men ikke mottatt](guide:delivered-not-received).

**Skadet.** Butikken har ansvaret for enhver skade fra utsendelse til du mottar pakken, så sjekk den foran budet når du kan. Hvis esken er synlig skadet, sier Italias posttilsyn AGCOM at du kan nekte å ta imot den eller ta imot med forbehold. Mer i [skadede pakker](guide:damaged-parcel).

## Slik klager du på en GOFO Italy-levering

Begynn hos butikken som sendte pakken, siden den står ansvarlig for leveringen. For en klage mot selve transportøren fastsetter AGCOM, Italias kommunikasjonstilsyn, én vei for postoperatører, og pakker opptil 31,5 kg regnes som post:

1. Send operatøren en skriftlig klage på skjemaet fra nettsiden deres eller et du ber om på e-post. Den må svare innen 45 dager.
2. Hvis svaret ikke tilfredsstiller deg, eller intet svar kommer innen 45 dager, ber du operatøren om megling (conciliation). Den avsluttes innen 60 dager.
3. Mislykkes det også, har du 90 dager på å be AGCOM avgjøre tvisten med Formulario CP. AGCOM beslutter innen 150 dager, og avgjørelsen binder begge parter.

AGCOM kan pålegge refusjon eller kompensasjon fastsatt av reglene, men ikke erstatning; for det, og når som helst, kan du i stedet gå til retten. Hvis operatøren ikke svarer på klagen din eller meglingsforespørselen, meld det på AGCOMs Portale delle segnalazioni. AGCOMs kontaktsenter svarer mandag til fredag, 10:00 til 14:00, på 800.185060 fra fasttelefon eller 081.750750 fra mobil eller fra utlandet.

## GOFO Italys kundeservice

GOFO Italys hjelpeside ligger på den italienske siden gofo.com, og Peek lenker til den som «Get help from GOFO Italy» når fire dager går uten ny skanning, etter at GOFO har mottatt pakken og før den er ute til levering. Selskapet bak, GOFO Italia s.r.l., har forretningsadresse Via Juan Manuel Fangio 11, 20045 Lainate (MI). [Kontaktsiden](https://www.gofo.com/it/contact-us) oppgir telefonnummeret `+39 02 9994 9488`, mandag til fredag kl. 9–18, og e-postadressen `cs@it.gofo.com`. Ha `GFIT`- eller `CIIT`-nummeret og ordrenummeret ditt klart.

## Spore en GOFO Italy-pakke med Peek

[Peek](/) kjenner igjen `GFIT`- og `CIIT`-numre på egen hånd. Du kan også lime inn en lenke fra GOFOs italienske sporingsside (på gofo.com eller gofoexpress.it, med `id=` og nummeret).

Mens du har pakken åpen, eller på leveringsdagen med varsler på, leser Peek GOFOs italienske sporing opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06:00 lokal tid den dagen GOFO skanner pakken ute til levering, så lenge GOFOs egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en dag uten nytt og opptil hvert 15. minutt den dagen); ellers hver time. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Det viser status, historikk med stedet GOFO oppgir for hver skanning, leveringstidspunkt og disse stedene på et kart, og kan varsle deg ved hver skanning, bare viktige steg eller bare på leveringsdagen. Der GOFO bare oppgir en depotkode eller landet, viser skanningen intet sted. Inntil GOFO viser en første skanning, viser Peek «Waiting for GOFO Italy» og fortsetter å spørre i stedet for straks å kalle nummeret ukjent. Hvis GOFO fortsatt ikke kjenner nummeret to dager senere og ingenting annet har svart for det, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. På en Peek-konto sjekkes nummeret deretter på nytt bare 3 og 7 dager etter at det ble lagt til, og etter 14 dager sjekkes det ikke lenger, med mindre pakken oppdateres manuelt eller lenken til den åpnes. Hvis GOFO lister forsendelsen men ikke har skannet den ennå, kjenner den nummeret: Peek fortsetter å sjekke og viser «Waiting for GOFO Italy», uten oppfordring til å sjekke nummeret. Peek viser GOFOs forventede leveringsdato inntil pakken er ute til levering, levert, returnert eller på et hentested; det viser ingen vekt og utelater leveringsbilder og GOFOs meldinger. Det kan ikke kontakte GOFO eller butikken for deg.

## Spørsmål om GOFO-sporing

### Hvordan sporer jeg en GOFO Italy-pakke med et GFIT- eller CIIT-nummer?

Lim inn `GFIT`- eller `CIIT`-nummeret ditt (13 eller 14 sifre) i feltet over eller skriv det inn på gofo.com. Peek viser leveringsfasen mens GOFOs italienske skanningslinjer beholdes — for eksempel betyr `Il corriere è fuori per la consegna` ute med budet.

### Er GOFO Express Italy det samme som CIRRO Parcel Italy?

Ja, for sporing i Italia: Peeks transportørliste indekserer GOFO Italy under det alternative navnet CIRRO Parcel Italy. En etikett som bare nevner «Cirro», kan også tilhøre GOFOs franske eller nederlandske nettverk.

### Hva betyr «Il pacco è stato restituito al centro di smistamento»?

Det betyr at pakken gikk tilbake til GOFOs sorteringssenter etter et mislykket leveringsforsøk (som `Destinatario assente`), ikke at den allerede returneres til butikken. Peek merker den som «Needs attention», mens `Restituito` betyr retur til avsenderen.

### Er GOFO Italy seriøst?

GOFOs italienske selskap er GOFO Italia s.r.l., registrert i Lainate (Milano). I Determina n. 12/26/DSP (2. september 2026) registrerte posttilsynet AGCOM tre påståtte brudd varslet 17. juni 2026; GOFO innrømmet og betalte reduserte bøter for punktene om serviceerklæringen og tvisteprosedyren, mens selskapet bestred punktet om tillatelsen.

### Hva kan jeg gjøre hvis GOFO Italy-pakken min er forsinket, skadet eller borte?

Begynn hos butikken: etter EU-regler må den levere innen 30 dager med mindre annet er avtalt, og bevise levering hvis en pakke merket `Consegnato` aldri kom frem. Mot selve transportøren (for pakker opptil 31,5 kg) sender du en skriftlig klage (45 dagers svarfrist), deretter megling (60 dager) og AGCOMs Formulario CP (90 dager), eller ringer AGCOM på 800.185060 / 081.750750. Mer i [tapte pakker](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., forretningsadresse i Lainate, AGCOMs sak fra 2026 og boten betalt i redusert beløp (2. september 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – klage innen 45 dager, megling innen 60, Formulario CP innen 90, pakker opptil 31,5 kg, skadede pakker, kontaktsenter
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – levering innen 30 dager, ekstra frist, skade frem til mottak
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – butikken beviser levering, sjekke pakken ved levering
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformater, lenker, italienske skanningsformuleringer og kategorier, YunExpress sine engelske formidlinger, CIRRO Parcel Italy, hva Peek viser og utelater
:::
