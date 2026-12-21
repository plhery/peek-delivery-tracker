---
title: J&T Express Australia sporing: JTAU-numre og statuser
description: Spor en J&T Express Australia-pakke: hvordan et JTAU-nummer ser ut, hva hver linje betyr og hva du gjør ved forsinkelse eller tap.
slug: jt-express-australia-sporing
published: 2026-12-04
updated: 2026-12-04
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) er den australske grenen av J&T Express, pakkekonsernet bak J&T i Sørøst-Asia og Kina. Det leverer pakker i Australia for e-handelsplattformer, merkevarer og forhandlere, inkludert bestillinger fra utlandet så snart de har gått gjennom tollen. Hvis en butikk sendte bestillingen din med J&T, begynner sporingsnummeret med `JTAU`: lim det inn i feltet over eller slå det opp på [J&Ts egen sporing](https://www.jtexpress.au/tracking). Butikken som sendte bestillingen din har nummeret, i forsendelses-e-posten eller på ordresiden din.

## J&T Express Australia-sporingsnummer: hvordan det ser ut

J&T kaller det sporingsnummer eller fraktbrevnummer (waybill number). Et australsk J&T-fraktbrev er `JTAU` etterfulgt av 12 sifre, 16 tegn i alt, og Peek kjenner ingen annen form for det. Med oppdiktede sifre:

| Nummer (oppdiktet) | Hva det er |
| --- | --- |
| `JTAU482910573649` | `JTAU` og 12 sifre: en J&T Express Australia-pakke. Peek angir J&T Express Australia med en gang. |
| `JTAU48291057364` | Ett siffer for kort. Ikke J&T Express Australias form, og Peek gjenkjenner ingen transportør: sjekk etter et manglende siffer. Hvis ingen transportør svarer for det, sier peektracker.com "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` og 12 sifre: [J&T Express UK](carrier:j-and-t-uk), ikke det australske nettverket. |
| `JTDE482910573649` | `JTDE` og 12 sifre: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` og 12 sifre: [J&T Express Middle East](carrier:j-and-t-middle-east), i Saudi-Arabia, De forente arabiske emirater og Kuwait. |
| `JT4829105736491` | `JT` og 13 sifre: J&Ts nettverk i Sørøst-Asia og i Kina ([J&T Express China](carrier:j-and-t-cn)). |

J&Ts nettverk i andre land har sine egne sporingssider og egne numre: bare `JTAU` tilhører det australske nettverket. Mellomrom, bindestreker og små bokstaver spiller ingen rolle i Peek: `jtau 4829 1057 3649` leses likt som første linje. Peeks katalog kjenner også transportøren som J&T Express (AU), J&T Express AU, J&T Australia og JT Express Australia.

**Hvor du finner det.** I butikkens forsendelses-e-post, på ordresiden til butikken eller markedsplassen, eller i en melding om leveringen. J&T får navnet ditt, adressen og kontaktinformasjonen fra avsenderen eller markedsplassen du bestilte på, så hvis du ikke finner nummeret, spør butikken eller se [hvordan du finner et sporingsnummer](guide:find-tracking-number).

**Søking.** J&Ts sporing sier `No tracking records yet` for et nummer det ikke kjenner. Hvis Peek fortsetter å vise "Waiting for J&T Express Australia", sjekk alle 16 tegnene mot butikkens e-post, og spør deretter butikken.

## J&T Express Australia-sporingsstatuser forklart

J&Ts sporing gir hver skanning som et tidspunkt og én setning, uten depot eller by. Peek ber om setningene på engelsk. Dette er dem Peeks kode har sett på ekte J&T Express Australia-pakker, i den rekkefølgen en pakke møter dem:

| J&Ts status | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | En pakke fra utlandet har passert tollen, og J&T har hentet den hos tollmegleren. J&Ts første skanning av en importert pakke. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T har pakken og gjør den klar for transport. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Den har nådd et J&T-senter, klar for neste etappe. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Den har forlatt et J&T-senter til neste stopp. | "In transit" |
| `Your parcel is out for delivery.` | Den er på vei til deg for levering. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Budet fant bygningen stengt, og J&T vil prøve igjen. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Leveringen mislyktes fordi adressen ser feil ut, og J&T ber om en korrigert adresse. | "Delivery attempted" |
| `Your parcel has been delivered.` | Levert. | "Delivered" |

`The parcel has been picked up from customs clearance.` høres ut som en tollstopp, men betyr det motsatte: tollen er ferdig og J&T har pakken. Mer om pakker fra utlandet i [toll](guide:customs).

En setning som ikke er i denne tabellen følger reglene Peek bruker for hver transportør; en Peek ikke gjenkjenner vises slik J&T skrev den og teller som "In transit", med mindre pakken allerede er ute til levering eller forbi det punktet: da forblir statusen som den var.

På J&Ts sporing slutter noen setninger med J&Ts kundeservicenummer eller en oppfordring til å ringe det. Peek utelater det. Det fjerner også alt i hakeparenteser, telefonnumre samt navn på bud, sjåfører og avsendere. Den som la til pakken ser hvem som signerte for, mottok eller hentet den; en delt lenke viser leveringen som "Delivered", uten navnet. Fordi skanningene ikke nevner noe sted, kan verken J&Ts sporing eller Peek fortelle deg hvilken delstat eller hvilket depot pakken er på.

## J&T Express Australia levering og leveringsbevis

J&T rekrutterer leveringspartnere over hele Australia, selskaper som utfører siste-mil-levering og henting. På de ekte pakkene bak Peeks kode tar J&Ts bud pakken ut til levering og leverer den deretter eller melder hvorfor leveringen mislyktes. Peeks kode viser ingen overlevering til en annen transportør: J&Ts sporing følger pakken til døren din.

**Pakker fra utenlandske linjer.** Linjer som frakter pakker fra utlandet kan overlevere dem til J&T i Australia. [Yanwen](carrier:yanwen), et kinesisk logistikkselskap, leverer pakkene sine i partier i ankomsthavnen, og Yanwens egen sporing bærer deretter J&Ts setninger, noen med J&Ts kundeservicenummer etter seg. Hvis bestillingen din kom med et Yanwen-nummer, fortsett å følge det nummeret: Peek viser J&Ts skanninger i historikken, uten det nummeret, og viser J&Ts henting som "In transit", siden Yanwen hadde pakken lenge før.

**Ute til levering.** `Your parcel is out for delivery.` betyr at pakken din er med på en leveringsrute. J&Ts sporing gir ikke noe leveringsvindu eller forventet dag, så Peek kan ikke vise noe heller.

**Bygning stengt.** `The building was closed when we arrived. We'll try again.` betyr at J&T kommer med pakken en annen gang. Der Peeks kode så den på en ekte pakke, kom den rett etter at pakken gikk ut til levering, og pakken forlot deretter transittsenteret igjen. Hvis bygningen ofte er stengt på dagtid, spør butikken om du kan bruke en annen leveringsadresse.

**Adresseproblem.** Etter `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.`, sjekk adressen på bestillingen din. Mangler noe, som et leilighetsnummer eller postnummeret, gi beskjed til butikken med en gang: den bestilte leveringen med adressen du oppga. Se [hvordan du endrer en leveringsadresse](guide:change-delivery-address) og [mislykkede leveringer](guide:missed-delivery).

**Forsøk, trygge steder og hentesteder.** J&T sier ikke på nettstedet sitt hvor mange ganger det prøver, om det legger pakker på et trygt sted eller hvor lenge det oppbevarer en pakke det ikke kunne levere. Blant J&T Express Australia-linjene Peeks kode kjenner til, sender ingen en pakke til hentested eller pakkeboks. Spør butikken eller se i leveringsmeldingene dine.

**Leveringsbevis.** J&Ts personvernerklæring beskriver hva som skjer ved døren din:

- Sjåføren registrerer hver levering eller hvert leveringsforsøk i J&Ts app. Registreringen kan inneholde bilder av pakken der den ble lagt, dato og klokkeslett, posisjonen til sjåførens enhet, en signatur der det trengs og leveringsnotater.
- J&T ber sjåførene fotografere pakken der de legger den, og så langt det er mulig holde personer, bilskilt og innsiden av boliger utenfor bildet.
- Du får leveringsbeviset som en lenke på SMS eller annen elektronisk melding. Alle med lenken kan åpne den, og den navngir ikke sjåføren.
- Hvis du ikke ønsker at det tas bilde, sier J&T at du kan gi leveringsinstruksjoner via personvernkontakten deres, dataprotection@jtexpress.au.

## J&T-pakke beveger seg ikke, mangler eller levert men ikke mottatt

Butikken valgte J&T, så for en nettbestilling er butikken din første kontakt.

**Ingen nye skanninger.** En pakke som viser "Received by carrier" eller "In transit" uten ny linje på fire dager får en merking i Peek med dagen for den nyeste linjen ("No tracking update since Mon 12 Oct") og en "Get help from J&T Express Australia"-lenke. Hvis ingenting skjer etter det, spør butikken eller J&Ts kundeservice (nedenfor), med sporingsnummeret ditt. Mer om [sporing som ikke oppdateres](guide:tracking-not-updating).

**Ingen sporing ennå.** Et nummer J&Ts sporing ikke kjenner ennå vises som "Waiting for J&T Express Australia". Butikker oppretter ofte nummeret før de leverer fra seg pakken. Hvis J&T fortsatt ikke kjenner nummeret to dager senere og ingenting annet har svart for det, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. På en Peek-konto sjekkes nummeret deretter på nytt bare 3 og 7 dager etter at det ble lagt til, og etter 14 dager sjekkes det ikke lenger, med mindre pakken oppdateres manuelt eller lenken til den åpnes. Sjekk nummeret med butikken og spør om pakken virkelig er sendt.

**Levert men ikke der.** Åpne leveringsbevislenken i J&Ts SMS og sjekk stedet bildet viser, deretter rundt døren din, hos husstanden og hos naboer. Fortsatt borte? Meld fra til butikken og J&T med sporingsnummeret ditt: J&Ts personvernerklæring sier at det bruker disse registreringene til å undersøke savnede, skadede og feilleverte pakker. Be butikken om refusjon eller en ny pakke. Se også [levert men ikke mottatt](guide:delivered-not-received).

**Tapt eller skadet.** J&Ts nettsted angir ingen reklamasjonsprosess for mottakere. Butikken eller markedsplassen får leveringsbeviset også, så be den om refusjon eller erstatning med sporingsnummeret ditt. Se [tapte pakker](guide:lost-parcel) og [skadede pakker](guide:damaged-parcel).

## J&T Express Australia kundeservice og kontakt

Som oppført på [J&Ts kontaktside](https://www.jtexpress.au/contact):

- **Telefon:** 13 18 18, åpningstid 08:00 til 20:00. Siden nevner ingen ukedager.
- **E-post:** service@jtexpress.au.

Sidens andre adresser er for bedrifter (business@jtexpress.au) og kommende leveringspartnere (partner@jtexpress.au). J&Ts personvernerklæring sier at kundesenteret og kundestøtteleverandørene ligger i Malaysia og på Filippinene.

For en nettbestilling, gi beskjed til butikken også: den bestilte leveringen hos J&T. For en markedsplassbestilling, bruk hjelpen på ordresiden. På en pakke som har sluttet å bevege seg åpner Peeks "Get help from J&T Express Australia"-lenke J&Ts kontaktside.

J&T kan sende deg en SMS med leveringsbevislenke etter en levering, så en SMS om en J&T-pakke er ikke nødvendigvis falsk. Hvis en ber deg betale eller oppgi opplysningene dine, sjekk den mot [svindel-SMS-er om levering](guide:delivery-scam-texts) før du trykker på noe.

## Sporing av J&T Express Australia-pakker med Peek

[Peek](/) angir J&T Express Australia med en gang fra et `JTAU`-nummer ("Detected carrier"), tastet med eller uten mellomrom, store eller små bokstaver, og spør J&Ts egen sporing med nummeret alene: ingen postnummer eller konto. En www.jtexpress.au/tracking-lenke med `?q=` og nummeret fungerer også; med en annen type nummer i leser Peek det nummeret som om du hadde limt det inn alene. Hvis det du har ikke er et `JTAU`-nummer, lim det inn likevel: Peek følger mer enn 5 500 transportører. Et `JT`-nummer med 13 sifre passer J&Ts nettverk i Sørøst-Asia og i Kina: Peek spør J&T Express China og sporingstjenester ("Checking tracking services…"). Å velge J&T Express Australia med "Change" for en annen form hjelper ikke: Peek sier at det "doesn’t issue numbers like this one".

Peek viser statusen, hver skanning på sitt eksakte tidspunkt og leveringstidspunktet. J&T oppgir hver skanning som et eksakt øyeblikk, så Peek viser det i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene slutter historikken med "Times are in your time zone:" og navnet på den. Skanninger kommer på J&Ts engelsk. J&T oppgir ikke sted, forventet leveringsdag eller vekt, så Peek viser ikke noe kart. Peek viser ikke J&Ts leveringsbevis heller: åpne lenken i J&Ts SMS for bildet. J&Ts sporing kan også vise kontaktinformasjon til kontorer; Peek utelater den. Ved en svært lang historikk beholder det de 100 nyeste skanningene. "Open the J&T Express Australia website", på pakkesiden, åpner nummeret ditt i J&Ts sporing.

Frem til J&T skanner pakken fortsetter Peek å spørre og viser "Waiting for J&T Express Australia" (eller, hvis J&T fortsatt ikke kjenner nummeret to dager senere, en oppfordring om å sjekke det). Når J&Ts sporing ikke kan nås eller ikke kjenner nummeret, spør Peek sporingstjenester og viser historikken deres, med deres egne ord.

Mens pakken er åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og hvert 2. fra kl. 6.00 lokal tid den dagen J&T skanner den som ute til levering, mens J&T svarer (gjennom sporingstjenester alene: hver time, hver 3. time etter en stille dag, opptil hvert 15. minutt den dagen); ellers hver time. Etter to stille dager (12 timer ved "Received by carrier"), hver time, og hver 6. time etter sju dager ved "Label created". Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Varsler: "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte J&T eller butikken, endre adressen eller bestille levering på nytt.

## Spørsmål om J&T Express Australia-sporing

### Er J&T Express Australia seriøst?

Ja. Australian Business Register oppfører J&T EXPRESS AUSTRALIA PTY LTD som et australsk privat selskap med et ABN (18 698 743 609) aktivt siden 4. juni 2026 og hovedforretningssted i New South Wales; personvernerklæringen oppgir registrert kontor i Villawood NSW. Det er en del av J&T Express, et pakkekonsern notert i Hongkong (01519.HK) som startet i Indonesia i 2015. Sporingsnumrene begynner med `JTAU`, og hver setning i statustabellen over ble lest på ekte J&T Express Australia-pakker.

### Hva betyr "picked up from customs clearance" i J&T-sporing?

Tollen er ferdig. Pakken kom fra utlandet, gikk gjennom tollen, og J&T hentet den hos tollmegleren for å levere den. Det er J&Ts første skanning av en importert pakke, og Peek viser den som "Received by carrier", ikke som en tollstopp.

### Hvorfor blir ikke J&T-sporingsnummeret mitt funnet?

Sjekk at det begynner med `JTAU` og har 12 sifre etterpå: numre fra J&Ts andre nettverk, som `JTUK` i Storbritannia, er ikke australske. Hvis nummeret er riktig, har J&T kanskje ikke pakken ennå: sporingen sier `No tracking records yet`, og Peek viser "Waiting for J&T Express Australia". Hvis J&T fortsatt ikke kjenner nummeret to dager senere og ingenting annet har svart for det, ber Peek deg sjekke det, velge en annen transportør eller slette pakken. Hvis J&T fortsatt ikke har noen registrering etter flere dager, spør butikken.

### Hvordan kontakter jeg J&T Express Australia?

Ring 13 18 18 (åpningstid 08:00 til 20:00) eller send e-post til service@jtexpress.au, som oppført på kontaktsiden. For en nettbestilling, gi beskjed til butikken også: den bestilte leveringen.

### Tar J&T Express Australia bilde ved levering?

Ja. Personvernerklæringen sier at sjåførene fotograferer pakken og hvor de la den, og at du får leveringsbeviset som en lenke på SMS eller annen elektronisk melding.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – sporing, sporings- eller fraktbrevnummer, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefon 13 18 18, åpningstid, e-postene service, business og partner; e-handelsplattformer, merkevarer og forhandlere
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – leveringspartnere over hele Australia for siste-mil-levering og henting
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express-konsernet, 01519.HK, grunnlagt i Indonesia i 2015, Sørøst-Asia og Kina
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – selskapsnavn og registrert kontor; mottakeropplysninger fra avsendere og markedsplasser; leveringsbevis, bilder og SMS-lenke; instruksjoner mot bilde og personvernkontakt; undersøkelser; leveringsbevis til avsendere; kundestøtteleverandører i Malaysia og på Filippinene
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – navn, JTAU-formen, sporingslenker, sporingens setninger lest på ekte pakker og stegene deres, tollhenting, mislykkede leveringer, engelske setninger, eksakte skanningstider, ikke noe sted, forventet dag, vekt eller leveringsbevis, kundeservicelinjer, tekst i hakeparenteser, navn etter rolle og telefonnumre utelatt, hvem som signerte beholdt, kontoropplysninger, 100 nyeste skanninger, hjelpeside
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – andre J&T-nettverks former, ingen overlevering til en annen transportør, sporingstjenester som reserve, Yanwens partioverlevering til J&T og J&T-skanningene sporingen videreformidler
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktivt ABN siden 4. juni 2026, australsk privat selskap, hovedforretningssted i NSW
:::
