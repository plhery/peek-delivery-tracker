---
title: GOFO Italy-sporing: GFIT-numre, statusser og klager
description: Spor en GOFO Italy-pakke (CIRRO Parcel Italy): GFIT- og CIIT-numre, italienske statusoversættelser, mislykkede leveringer, EU's 30-dagesregel og AGCOM-klager.
slug: gofo-italy-sporing
published: 2026-12-03
updated: 2026-12-25
---

GOFO Italy (også opført som CIRRO Parcel Italy, drevet af GOFO Italia s.r.l.) er GOFO's indenrigs leveringsnetværk i hele Italien. Spor en `GFIT`- eller `CIIT`-pakke på GOFO Express' italienske sporing på gofo.com, eller indsæt sporingsnummeret i feltet ovenfor. Hvis du ikke har et nummer endnu, se [hvordan du finder et sporingsnummer](guide:find-tracking-number).

## GOFO-sporingsnummer: sådan ser det ud

Dette er de formater, Peek placerer under GOFO Italy, uanset store eller små bogstaver:

| Format | Opdigtet eksempel |
| --- | --- |
| GFIT og 13 cifre | `GFIT4829105736284` |
| GFIT og 14 cifre | `GFIT48291057362848` |
| CIIT og 13 cifre | `CIIT4829105736284` |
| CIIT og 14 cifre | `CIIT48291057362841` |

GOFO's andre netværk følger samme mønster med deres egen landekode efter `GF` eller `CI`. `GFFR`- og `CIFR`-numre tilhører [GOFO France](carrier:gofo-fr), `GFNL` tilhører GOFO Netherlands og `GFES` GOFO Spain. `GFUS` med 14 cifre, `GF` med kun 13 eller `CR` med 12 tilhører [GOFO Express](carrier:gofo) i USA, et separat netværk, og `GFCA` med 14 cifre tilhører [GOFO Canada](carrier:gofo-ca). Et nummer, der begynder med `GFIT`, men har 12 eller 15 cifre, placerer Peek ikke under GOFO Italy: tjek det for en tastefejl. Mere om at kende formater fra hinanden: [sporingsnummerformater](guide:tracking-number-formats).

## GOFO-sporingsstatusser: hvad de italienske ord betyder

Peek læser GOFO's italienske sporing. De sædvanlige scanninger, i den rækkefølge en pakke møder dem:

| GOFO's ord | Hvad det betyder for dig |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Afsenderen klargør pakken og overdrager den snart til GOFO. |
| `Registrato presso il centro di trasferimento` | Scannet ind på et GOFO-omlastningscenter. |
| `Il pacco ha lasciato il centro di smistamento` | Den har forladt et GOFO-sorteringscenter. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Ankommet til GOFO's regionale anlæg for dit område. |
| `Preparazione alla consegna` | Klargøres på depotet, før kuréren kører ud. |
| `Il corriere è fuori per la consegna` | Ude med kuréren. |
| `Consegna fallita, tipo:Destinatario assente` | Ikke leveret: der var ingen hjemme. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Ikke leveret: adressen er forkert. |
| `Il pacco è stato restituito al centro di smistamento` | Tilbage på GOFO's sorteringscenter efter en levering, der mislykkedes. |
| `Consegnato` | Leveret. |

To linjer snyder ofte folk. Indtil en scanning følger efter den første, har GOFO ikke pakken, og Peek viser den som "Label created". Og `Il pacco è stato restituito al centro di smistamento` betyder ikke, at pakken er på vej tilbage til butikken: den er tilbage på GOFO's sorteringscenter, og Peek viser den som "Needs attention".

GOFO's sporing inddeler også pakker i brede kategorier. `Avviso` er et problem, GOFO har markeret, som Peek viser som "Needs attention"; i sig selv betyder det ikke, at levering blev forsøgt. `Restituito` er en pakke på vej tilbage til afsenderen, vist som "Sent back".

Hvis [YunExpress](carrier:yunexpress) overdrog din pakke til GOFO Italy, kan YunExpress' egen sporing videresende GOFO's scanninger på engelsk: `Preparing for delivery` på depotet før kuréren kører ud, og `Package departed from sorting center` ved siden af det italienske `Il pacco ha lasciato il centro di smistamento`.

## GOFO-pakke forsinket, mislykket levering, bortkommet eller beskadiget

**Bevæger sig ikke.** Peek bliver ved med at spørge GOFO. Hvis der går fire dage uden en ny scanning, før pakken er ude til levering, oplyser Peeks pakkeside det og linker til GOFO Italys hjælpeside ("Get help from GOFO Italy"). Hvis kun afsenderens klargøringslinje vises, skriver siden i stedet fra næste dag "The sender hasn’t handed it to GOFO Italy yet." Se også [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating).

**Mislykket levering.** Efter `Consegna fallita, tipo:Destinatario assente` eller `Consegna fallita, tipo:L'indirizzo è errato` viser Peek "Delivery attempted", og det samme gælder et mislykket forsøg med enhver anden årsag efter `tipo:`. Hvad der sker bagefter, er op til GOFO: se [mislykkede leveringer](guide:missed-delivery) for hvad du kan tjekke.

**Forsinket.** Efter EU's forbrugerregler skal en butik levere inden for 30 dage, medmindre du aftalte en anden frist. Gør den ikke det, giver du den en ekstra, rimelig frist; udløber den også, kan du annullere ordren og få pengene tilbage.

**Markeret `Consegnato`, men ikke der.** Butikken er ansvarlig for at levere din ordre: det er op til butikken at kontakte transportøren og bevise, at pakken blev leveret, og hvis den ikke kan, at sende varen igen eller refundere dig. Hvad du bør tjekke omkring din bolig først, se [leveret, men ikke modtaget](guide:delivered-not-received).

**Beskadiget.** Butikken er ansvarlig for enhver skade fra afsendelse, til du modtager pakken, så tjek den foran kuréren, når du kan. Hvis kassen er synligt beskadiget, siger Italiens posttilsyn AGCOM, at du kan afvise den eller modtage den med forbehold. Mere i [beskadigede pakker](guide:damaged-parcel).

## Sådan klager du over en GOFO Italy-levering

Start hos butikken, der sendte pakken, da den hæfter for leveringen. For en klage mod selve transportøren fastsætter AGCOM, Italiens kommunikationstilsyn, én vej for postoperatører, og pakker op til 31,5 kg tæller som post:

1. Send operatøren en skriftlig klage via formularen på dens hjemmeside eller en formular, du beder om via mail. Den skal svare inden for 45 dage.
2. Hvis svaret ikke tilfredsstiller dig, eller der ikke kommer svar inden for 45 dage, beder du operatøren om mægling (conciliation). Den afsluttes inden for 60 dage.
3. Mislykkes det også, har du 90 dage til at bede AGCOM afgøre tvisten med dets Formulario CP. AGCOM træffer afgørelse inden for 150 dage, og afgørelsen er bindende for begge parter.

AGCOM kan pålægge refusion eller kompensation fastsat af reglerne, men ikke erstatning; for det, og på ethvert tidspunkt, kan du i stedet gå til domstolene. Hvis operatøren ikke besvarer din klage eller din anmodning om mægling, indberet det på AGCOM's Portale delle segnalazioni. AGCOM's kontaktcenter svarer mandag til fredag, 10:00 til 14:00, på 800.185060 fra en fastnettelefon eller 081.750750 fra en mobil eller fra udlandet.

## GOFO Italys kundeservice

GOFO Italys hjælpeside ligger på dens italienske side gofo.com, og Peek linker til den som "Get help from GOFO Italy", når der går fire dage uden en ny scanning, når GOFO har pakken, før den er ude til levering. Selskabet bag, GOFO Italia s.r.l., har hjemsted på Via Juan Manuel Fangio 11, 20045 Lainate (MI). [Kontaktsiden](https://www.gofo.com/it/contact-us) oplyser telefonnummeret `+39 02 9994 9488`, mandag til fredag kl. 9-18, og e-mailadressen `cs@it.gofo.com`. Hav dit `GFIT`- eller `CIIT`-nummer og dit ordrenummer klar.

## Sporing af en GOFO Italy-pakke med Peek

[Peek](/) genkender `GFIT`- og `CIIT`-numre af sig selv. Du kan også indsætte et link fra GOFO's italienske sporingsside (på gofo.com eller gofoexpress.it, med `id=` og nummeret).

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, læser Peek GOFO's italienske sporing op til hvert 10. minut, og op til hvert 2. minut fra kl. 06:00 lokal tid den dag, GOFO scanner pakken ude til levering, så længe GOFO's egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en dag uden nyt og op til hvert 15. minut den dag); ellers hver time. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Efter to dage uden nyt (12 timer, mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Det viser status, historik med det sted GOFO opgiver for hver scanning, leveringstidspunkt og de steder på et kort, og det kan give besked ved hver scanning, kun vigtige trin eller kun på leveringsdagen. Hvor GOFO kun angiver en depotkode eller landet, viser scanningen intet sted. Indtil GOFO viser en første scanning, viser Peek "Waiting for GOFO Italy" og bliver ved med at spørge i stedet for straks at kalde nummeret ukendt. Hvis GOFO stadig ikke kender nummeret to dage senere, og intet andet har svaret for det, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. På en Peek-konto tjekkes nummeret derefter kun 3 og 7 dage efter tilføjelsen og efter 14 dage slet ikke mere, medmindre pakken opdateres manuelt, eller dens link åbnes. Hvis GOFO viser forsendelsen, men endnu ikke har scannet den, kender den nummeret: Peek fortsætter med at tjekke og viser "Waiting for GOFO Italy" uden opfordring til at tjekke nummeret. Peek viser GOFO's forventede leveringsdato, indtil pakken er ude til levering, leveret, returneret eller på et afhentningssted; det viser ingen vægt og udelader leveringsfotos og GOFO's meddelelser. Det kan ikke kontakte GOFO eller butikken for dig.

## Spørgsmål om GOFO-sporing

### Hvordan sporer jeg en GOFO Italy-pakke med et GFIT- eller CIIT-nummer?

Indsæt dit `GFIT`- eller `CIIT`-nummer (13 eller 14 cifre) i feltet ovenfor eller indtast det på gofo.com. Peek viser leveringsfasen, mens GOFO's italienske scanningslinjer bevares — for eksempel betyder `Il corriere è fuori per la consegna` ude med kuréren.

### Er GOFO Express Italy det samme som CIRRO Parcel Italy?

Ja, for sporing i Italien: Peeks transportørliste indekserer GOFO Italy under det alternative navn CIRRO Parcel Italy. En etiket, der kun nævner "Cirro", kan også tilhøre GOFO's franske eller hollandske netværk.

### Hvad betyder "Il pacco è stato restituito al centro di smistamento"?

Det betyder, at pakken vendte tilbage til GOFO's sorteringscenter efter et mislykket leveringsforsøg (såsom `Destinatario assente`), ikke at den allerede er på vej tilbage til butikken. Peek markerer den som "Needs attention", mens `Restituito` betyder retur til afsenderen.

### Er GOFO Italy legitimt?

GOFO's italienske selskab er GOFO Italia s.r.l., registreret i Lainate (Milano). I Determina n. 12/26/DSP (2. september 2026) registrerede posttilsynet AGCOM tre påståede overtrædelser meddelt den 17. juni 2026; GOFO erkendte og betalte nedsatte bøder for klagepunkterne om servicecharteret og tvistproceduren, mens selskabet bestred anklagen om tilladelsen.

### Hvad kan jeg gøre, hvis min GOFO Italy-pakke er forsinket, beskadiget eller bortkommet?

Start hos butikken: efter EU-regler skal den levere inden for 30 dage, medmindre andet er aftalt, og bevise levering, hvis en pakke markeret `Consegnato` aldrig ankom. Mod selve transportøren (for pakker op til 31,5 kg) sender du en skriftlig klage (45 dages svarfrist), derefter mægling (60 dage) og AGCOM's Formulario CP (90 dage), eller ringer til AGCOM på 800.185060 / 081.750750. Mere i [bortkomne pakker](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., hjemsted i Lainate, AGCOM's sag fra 2026 og bøden betalt i nedsat beløb (2. september 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – klage inden for 45 dage, mægling inden for 60, Formulario CP inden for 90, pakker op til 31,5 kg, beskadigede pakker, kontaktcenter
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – levering inden for 30 dage, ekstra frist, skade indtil modtagelse
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – butikken beviser levering, tjek af pakken ved levering
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformater, links, italienske scanningsformuleringer og kategorier, YunExpress' engelske videresendelser, CIRRO Parcel Italy, hvad Peek viser og udelader
:::
