---
title: GEODIS Poland sporing: PL-nummer, statusser og levering
description: Spor en forsendelse fra GEODIS Poland (tidligere PEKAES) på Strefa Klienta: PL + 16 cifre, statusser, pallelevering, reklamation og +48 22 460 26 26.
slug: geodis-polen-sporing
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network med hovedsæde i Błonie, tidligere PEKAES indtil GEODIS opkøbte selskabet i 2021) er det polske palle- og pakkenetværk under SNCF-ejede GEODIS, som angiver 24 til 48 timer inden for Polen som standard (paller til privatadresser leveres mandag til fredag, 8:00 til 16:00). Hvad du skal gøre afhænger af, hvad afsenderen har givet dig:

- **Et nummer med PL og 16 cifre, eller et link til Strefa Klienta:** en forsendelse med GEODIS Poland, pakke eller palle. Indsæt en af delene i feltet ovenfor, eller søg nummeret frem på GEODIS Polands egen sporing, [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Et andet GEODIS-nummer:** Peek aflæser én anden GEODIS-sporing, nemlig GEODIS France, hvis numre begynder med 1G (nedenfor). Søgningen på geodis.com finder luft-, sø- og last-mile-forsendelser og henviser vejtransporter til Strefa Klienta.
- **Intet nummer:** butikken eller afsenderen udleverer det, oftest i ordrebekræftelsen eller forsendelsesmailen.

## GEODIS Poland sporingsnummer: format og hvor du finder det

GEODIS arbejder kun for virksomheder, så nummeret findes hos den, der sendte varen med GEODIS — som regel en butik eller producent: har du det ikke, så spørg afsenderen. Stadig intet? Se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

| Nummer (opdigtet) | Hvad det er |
| --- | --- |
| `PL4829105736491827` | PL og 16 cifre: et forsendelsesnummer hos GEODIS Poland, som sporingen kalder "Shipment No.". |
| `1G0000000000` | 1G og 10 store bogstaver eller cifre: et nummer fra [GEODIS](carrier:geodis) i Frankrig, som spores på GEODIS' franske modtagerportal og ikke på Strefa Klienta. |

På Strefa Klienta indtaster du nummeret i feltet "Enter Shipment No." og trykker på "Search". Hvis sporingen svarer `Shipment with such number does not exist`, kender den ikke nummeret: kontakt butikken eller afsenderen, som GEODIS anbefaler, når et nummer ikke virker. Et svar på polsk, `Proszę wprowadzić właściwy numer przesyłki.`, beder om et gyldigt forsendelsesnummer: tjek for en tastefejl.

## Hvad GEODIS Polands sporingsstatusser betyder

Strefa Klienta findes på polsk og engelsk. En søgning viser først et overblik: status, leveringsland, terminaler, datoer, antal kolli samt leveringens postnummer og by. Linket "Details" åbner scanningerne, hver med tidspunkt og terminalens sted. Den engelske sides formuleringer i den rækkefølge, en forsendelse normalt gennemgår:

| GEODIS skriver | Hvad det betyder for dig |
| --- | --- |
| `Received from the sender` | GEODIS har afhentet forsendelsen hos afsenderen. |
| `Inbound Scan From Driver to Terminal` | En chauffør har afleveret den på en terminal: opsamlingsterminalen efter afhentning eller, efter `Outbound for Delivery`, leveringsterminalen ved afslutningen på en tur. Hvis der ikke står `Consignee Absent` eller `Failed delivery (SMS)` foran, blev der ikke gjort noget leveringsforsøg på den tur: forsendelsen venter på den næste. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Den har forladt den terminal med lastbil mod terminalen, der dækker din adresse. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Den er ankommet til den terminal, der skal levere den. |
| `Awaiting Delivery` | Den venter på den terminal på en udkørselstur. |
| `Outbound for Delivery` | Den er med leveringsbilen. |
| `Consignee Absent` | Chaufføren traf dig ikke hjemme. |
| `Failed delivery (SMS)` | Et leveringsforsøg mislykkedes, bekræftet pr. sms. |
| `Awaiting designation of new delivery date` | GEODIS venter på, at der fastlægges en ny leveringsdato. |
| `Awaiting Decision` | GEODIS venter på instruktioner fra afsenderen. |
| `Delivery Refusal` | Modtageren afviste forsendelsen. |
| `Request for Return` | GEODIS har fået besked på at returnere den: den er på vej tilbage til afsenderen, men ikke fremme endnu. |
| `Delivered` | Leveret. `Delivered (SMS)` betyder det samme, bekræftet pr. sms. |
| `Claim Received` | Der er oprettet en reklamation. Det er kun en registrering; forsendelsen flytter sig ikke. |

Et par scanninger markerer en standsning: `Stopped at Hub` og `Stopped at Collection Terminal` (forsendelsen holdes tilbage på et sorteringscenter eller på første terminal), `Not Dispatched` (den nåede ikke sin planlagte lastbil eller tur, men er stadig i netværket) og `Failure`. En linje, der starter med `Pseudoscan`, annullerer de foregående leverings-, retur- og reklamationsscanninger. Den polske side viser de samme trin på polsk, såsom `wydanie do dostawy` for ude til levering og `doręczone` for leveret. Læs mere om faserne i [sporingsstatusser](guide:tracking-statuses).

## GEODIS-levering i Polen: hjemmelevering, advisering og afhentning

GEODIS' generelle betingelser, gældende siden 4. november 2024, fastlægger, hvordan leveringer foregår. De binder kunden — den virksomhed, der har bestilt transporten (normalt butikken) — og giver størstedelen af leveringsreglerne for palleforsendelser (stykgods):

- **Mislykket levering.** Er du ikke hjemme, efterlader chaufføren besked om forsøget. Efter andet mislykkede forsøg sendes forsendelsen tilbage til afsenderen; den sendes også retur, hvis du afviser den, eller afsenderen opgav en forkert adresse. Se [mislykket levering](guide:missed-delivery) og [returneret til afsender](guide:returned-to-sender).
- **Paller til en privatadresse.** GEODIS leverer disse kun på hverdage, mandag til fredag, 8:00 til 16:00. Kunden skal oplyse dit mobilnummer: GEODIS sender leveringsopdateringer dertil og aftaler leveringen på forhånd via telefon, sms eller e-mail, med opkald senest på den dag, levering er mulig. Kan GEODIS ikke få fat i dig inden for to hverdage, kontakter selskabet kunden og returnerer forsendelsen til afsenderen.
- **Aflæsning.** Chaufføren aflæsser en palle til en privatadresse i gadeplan, eller på det nærmeste sikre, befæstede sted, hvis lastbilen ikke kan standse sikkert der. Indbæring ("wniesienie"), et fast tidspunkt og levering inden 10:00 eller 12:00 (kun visse postnumre) er særskilte ydelser, som kunden kan bestille.
- **Afhentning på terminal.** Når kunden beder om, at du henter forsendelsen på en GEODIS-terminal, venter den i 48 timer regnet i hverdage fra den instruktion. Du henter den mandag til fredag, 11:00 til 16:00; derefter sendes den tilbage til afsenderen.
- **Efterkrav.** Du kan betale kontant eller med kort, BLIK eller en anden kontantløs metode, som GEODIS accepterer, op til 10.000 PLN.
- **Kvittering.** Du skriver under på chaufførens enhed eller på fragtdokumenterne. Ifølge GEODIS' betingelser må du ikke tjekke indholdet, før du har kvitteret, så efterse emballagen og noter eventuelle skader eller mangler på dokumenterne med det samme.

## Forsinket, beskadiget eller udeblevet forsendelse fra GEODIS Poland

**Opdaterer ikke.** Hvis scanningerne stopper i flere dage, så se [sporing der ikke opdaterer](guide:tracking-not-updating) og spørg butikken.

**Forsinket.** Polens forbrugermyndighed UOKiK slår fast, at en sælger skal levere hurtigt og inden for 30 dage fra købet, medmindre andet er aftalt. Derefter kan du give sælgeren en ekstra frist, og hvis varerne stadig ikke kommer frem, hæve købet.

**Beskadigede eller manglende varer.** Udfyld en skadesrapport ("protokół szkody") sammen med chaufføren ved levering på GEODIS' blanket, underskrevet af jer begge. Anmeld skjulte skader eller manko til GEODIS inden for 7 dage efter modtagelsen; den, der reklamerer, skal dokumentere, at det skete før levering. Behold varerne til GEODIS' besigtigelse, og tag billeder, der viser dato og klokkeslæt. GEODIS' reklamationsblanket advarer om, at en skadesrapport alene ikke er en reklamation. Se [beskadiget pakke](guide:damaged-parcel).

**Hvem reklamerer.** Efter GEODIS' betingelser indgives reklamationer af kunden eller en person med skriftlig fuldmagt fra kunden. De sendes skriftligt til reklamationsafdelingen i Błonie uden forsinkelse: inden for 14 dage fra modtagelsen ved skade eller manko, og inden for 21 dage fra den planlagte leveringsdag ved forsinkelse eller bortkomst. Som køber tager du sagen med butikken: UOKiK angiver, at sælgeren har ansvaret for pakken, indtil du har modtaget den, også når transportøren forårsagede skaden, så du klager til sælgeren, som gør krav gældende over for transportøren.

## Kontakt og kundeservice for GEODIS Poland

GEODIS' kontaktkanaler i Polen, aflæst 14. november 2026:

- **Kundeservice (Dział Obsługi Klienta):** +48 22 460 26 26, som oplyst på den polske side for Strefa Klienta. Der er ikke angivet åbningstider.
- **Reklamationer med post:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Blanketterne til reklamation og skadesrapport ligger på Strefa Klienta.
- **Afdelinger:** [GEODIS' polske kontaktside](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) oplister 42 lokationer i Polen med adresser, herunder afdelinger under GEODIS Road Network.
- **Onlineformular:** formularen på geodis.com er til tilbud og kræver et firmanavn: den henvender sig til erhvervskunder.

## Sporing af en GEODIS Poland-pakke med Peek

PL og 16 cifre er ikke et format, der kun tilhører GEODIS (PL står for Polen), så Peek kan ikke udpege GEODIS Poland ud fra nummeret alene. Indsæt det alligevel: Peek følger over 5.500 transportører. Den spørger GEODIS Poland, om nummeret er kendt, og viser "GEODIS Poland has this parcel.", når det er. Hvis GEODIS endnu ikke viser nummeret, står pakken som "Probably GEODIS Poland" og "Waiting for GEODIS Poland’s first scan", mens Peek bliver ved med at tjekke; hvis GEODIS stadig ikke kender det efter en uge, foreslår Peek at tjekke nummeret hos afsenderen eller vælge en anden transportør. For selv at vælge transportør trykker du på "Change" på transportørlinjen og vælger "GEODIS Poland" under "Fits this number", eller søger efter den; søger du på Pekaes, dukker den også op. "GEODIS" alene er GEODIS France. På en pakke, du allerede har tilføjet, bruger du "Change carrier". Et link til Strefa Klienta, der indeholder nummeret, kræver intet af dette: Peek genkender det direkte som GEODIS Poland.

Peek læser Strefa Klienta på engelsk og viser statussen, hver scanning i GEODIS' engelske ordlyd med terminalens sted, leveringstidspunkt og modtagerland. Scanninger på polske terminaler læses i Warszawa-tid; en terminal i udlandet beholder sit eget ur. Peek viser hver tid i din enheds tidszone; på peektracker.com og i iPhone- og Android-appsene slutter historikken med "Times are in your time zone:" og zonens navn. Når en `Pseudoscan`-linje annullerer tidligere scanninger, fjerner Peek dem også, og `Claim Received` lader statussen stå uændret. GEODIS' sporing giver ingen forventet leveringsdato, vægt, servicenavn, modtagernavn eller leveringsbevis. Peek udelader leveringspostnummer, antal kolli, terminalkoder samt bemærkninger, som kan nævne, hvem der skrev under. Mens forsendelsen er på vej, kan Peek lade ruten på dit kort ende i leveringsbyen; delte links viser den ikke.

Mens du har forsendelsen åben, eller på leveringsdagen med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 6:00 lokal tid den dag GEODIS scanner forsendelsen som ude til levering, så længe GEODIS' egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Efter to dage uden nyt (12 timer mens forsendelsen stadig står på "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når forsendelsens notifikationer er slået fra, og ingen har åbnet Peek eller forsendelsens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Du kan få notifikationer ved hver scanning, vigtige trin eller kun på leveringsdagen. Peek kan ikke fastsætte en leveringsdato, aftale afhentning eller oprette en reklamation: ring til GEODIS eller kontakt butikken.

## Spørgsmål om sporing af GEODIS Poland

### Er GEODIS Poland det samme som PEKAES?

Ja. GEODIS købte PEKAES i 2021, og netværket drives nu af GEODIS Road Network. Sporingen ligger fortsat på strefaklienta.pekaes.geodis.pl.

### Hvor lang tid tager det GEODIS at levere pakker og paller i Polen?

GEODIS angiver 24 til 48 timer inden for Polen som standard, eller næste dag inden kl. 12 med ekspres. Betingelserne giver pakker op til 30 kg 48 timer fra afhentning (eksklusive weekender og helligdage) og paller 2 hverdage, begge "som regel".

### Leverer GEODIS om lørdagen i Polen, og bærer chaufføren min ordre ind?

GEODIS' betingelser nævner ikke lørdagslevering: paller til privatadresser leveres mandag til fredag, 8:00 til 16:00 i gadeplan. Indbæring ("wniesienie") tilbydes kun for palleforsendelser, når afsenderen har bestilt det (op til 300 kg, 150 m fra aflæsningsstedet og op til anden etage uden elevator).

### Hvor mange leveringsforsøg gør GEODIS Poland, og hvor længe venter afhentning på terminal?

Efter andet mislykkede forsøg returneres forsendelsen til afsenderen. Når afsenderen beder om afhentning på terminal, venter forsendelsen 48 timer (i hverdage) og kan hentes mandag til fredag, 11:00 til 16:00.

### Hvad er GEODIS Polands kundeservicenummer, og hvordan melder jeg en skade?

Ring til Dział Obsługi Klienta på +48 22 460 26 26. Ved synlig skade underskriver du en skadesrapport ("protokół szkody") sammen med chaufføren; anmeld skjult skade inden for 7 dage fra modtagelsen, og kontakt butikken ved netkøb (kunden indsender skriftlig reklamation inden for 14 dage fra modtagelsen ved skade, eller inden for 21 dage fra planlagt leveringsdag ved forsinkelse eller bortkomst).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – søgefelt og knap (læst 14. november 2026), svar ved ukendt nummer, blanketter til reklamation og skadesrapport
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – kundeservicenummer, generelle betingelser
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – kunden, forsøg, paller til privatadresser, advisering, aflæsning, indbæring, terminalafhentning, efterkrav, kvittering, leveringstider, reklamationer
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – reklamationsadresse, skadesrapport er ikke en reklamation
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – hvor nummeret er, luft-, sø- og last-mile-forsendelser på geodis.com, vejtransport på egen sporing, nummer virker ikke
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta som GEODIS' sporing
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – kun erhverv, transittider
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontaktformular, 42 lokationer
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – PEKAES købt i 2021, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – sælger ansvarlig til levering
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dage, ekstra frist, ophævelse
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat, links til Strefa Klienta, statusformuleringer, udkørsel bragt tilbage til terminal, GEODIS Frances numre, hvad Peek læser
:::
