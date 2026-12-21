---
title: J&T Express Germany sporing: JTDE-numre og statuser
description: Spor en J&T Express-pakke i Tyskland: hvordan et JTDE-nummer ser ut, hva hver sporingslinje betyr og hva du gjør ved forsinket eller savnet pakke.
slug: jt-express-germany-sporing
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt am Main) er det tyske nettverket i pakkekonsernet J&T Express: det leverer pakker i Tyskland. Hvis en butikk sendte bestillingen din med J&T, starter sporingsnummeret med `JTDE`: lim det inn i feltet ovenfor eller slå det opp på [J&Ts egen sporing på jtexpress.de](https://www.jtexpress.de/tracking). Butikken som sendte bestillingen din har nummeret i sendingsbekreftelsen eller på ordresiden din.

## J&T Express Germany sporingsnummer: slik ser det ut

J&Ts FAQ opplyser at sporingsnumrene starter med JTDE. Peek kjenner bare én form for dem: `JTDE` etterfulgt av 12 sifre, til sammen 16 tegn. Med oppdiktede sifre:

| Nummer (oppdiktet) | Hva det er |
| --- | --- |
| `JTDE000000000005` | `JTDE` og 12 sifre: en J&T Express Germany-pakke. Peek oppgir J&T Express Germany med én gang. |
| `JTDE00000000000` | Ett siffer for kort: ikke J&T Express Germanys format, og Peek gjenkjenner ingen transportør. Sjekk om et siffer mangler. |

Hvis et nummer har ett siffer for lite eller for mye etter `JTDE` og ingen transportør svarer på det, sier pakkesiden på peektracker.com det («This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped.» eller «… but has one character too many, so it may be mistyped.») og ber deg sammenligne det med sendingsmeldingen.

**Hvor du finner det.** J&T sier at avsenderen gir deg det, og at det står på butikkens ordreside, i ordrebekreftelsen, i en sendingsmail eller SMS, i e-poster som varsler eller bekrefter leveringen og på pakkens etikett. Finner du det ikke, viser J&T deg til avsenderen eller handleplattformens kundeservice. Se også [hvordan finne et sporingsnummer](guide:find-tracking-number).

J&Ts sporing tar opptil 10 numre i ett søk, atskilt med mellomrom eller komma.

**Numre som ligner.** J&Ts nettverk i andre land har sine egne sporinger og numre: `JTUK` og 12 sifre er [J&T Express UK](carrier:j-and-t-uk), `JTAU` og 12 sifre [J&T Express Australia](carrier:j-and-t-au), `JTE` og 12 sifre [J&T Express Middle East](carrier:j-and-t-middle-east), og `JT` med 13 sifre brukes av J&T i Sørøst-Asia og Kina ([J&T Express China](carrier:j-and-t-cn)). Bare `JTDE` tilhører det tyske nettverket. Hvis J&Ts sporing svarer `Keine Abfrageergebnisse` (`No tracking records yet` på engelsk), eller Peek fortsetter å vise «Waiting for J&T Express Germany», sammenlign nummeret med e-posten fra butikken eller spør butikken.

## J&T Express Germany sporingsstatuser forklart

J&Ts sporing viser hver skanning som et klokkeslett og én setning, uten sted. Den åpnes på tysk; bytt siden til engelsk eller kinesisk i språkmenyen, så lastes skanningene inn på det språket. Peek ber om setningene på engelsk, så disse er dem Peek viser i rekkefølgen en pakke møter dem:

| J&Ts status | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T har hentet pakken hos avsenderen. | «Received by carrier» |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Den nådde et J&T-sorteringssenter. | «In transit» |
| `The shipment is dispatched from the transit center to the next destination` | Den forlot senteret mot neste stopp. | «In transit» |
| `Your package has been loaded and is on its way to you` | Den er i varebilen: ute til levering. | «Out for delivery» |
| `Delivery failed because the address could not be found` | Sjåføren fant ikke adressen din. | «Delivery attempted» |
| `Delivery failed, customer refused to accept` | Mottakeren nektet å ta imot pakken. | «Delivery attempted» |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Sjåføren leverte pakken på et hentested: J&T sender deg detaljene på e-post for henting. | «Ready for pickup» |
| `Your package has been successfully delivered.` | Levert. J&T legger til hvordan (se nedenfor). | «Delivered» |
| `Returns have begun` | Etter mislykket levering er pakken på vei tilbake til avsenderen. | «Returned to sender» |
| `The shipment has been returned` | Returen er fullført. | «Returned to sender» |

En setning som ikke står i tabellen følger reglene Peek bruker for alle transportører; en setning Peek ikke kjenner igjen vises slik J&T skrev den og regnes som «In transit», med mindre pakken allerede er ute til levering eller lenger: da forblir statusen som den var.

Lastelinjen kan vises flere ganger: J&T skriver den én gang per leveringsrute. Leveringslinjen fortsetter med leveringstypen i 【】-parenteser og slutter med en kundeservicelinje. Peek utelater den linjen og beholder kun typen, uten parenteser, når den er én av disse seks:

- `Left with neighbor`: hos en nabo;
- `Front Door Porch`: ved inngangsdøren;
- `Front Desk Reception`: i en resepsjon;
- `Garden Yard`: i hagen eller på gårdsplassen;
- `Mailbox`: i postkassen;
- `Garage`: i garasjen.

En pakke lagt hos en nabo lyder derfor `Your package has been successfully delivered. The delivery type is Left with neighbor.` i Peek.

**Hvilken nabo?** På J&Ts sporing har skanningen `Zustelldetails anzeigen` (`Click to view delivery details` på den engelske siden). Klikk på den og skriv inn postnummeret for leveringsadressen for å se naboens navn og husnummer; etter fem feil postnumre må du vente før du kan prøve igjen. Peek spør bare med nummeret og viser kun at pakken ble levert til en nabo: intet navn og ingen adresse. Det utelater ethvert navn eller telefonnummer i en J&T-linje.

## J&T Express Germany levering: naboer, sikre steder og bilder

I historikkene Peeks kode har, laster J&Ts bud pakken for en leveringsrute og leverer den, legger den på et hentested eller melder hvorfor leveringen mislyktes. Peeks kode viser ingen overlevering til en annen transportør: J&Ts sporing følger pakken til den er levert. Sjåføren ved døren din kan jobbe for en av J&Ts franchisepartnere: J&Ts nettsted sier de søker partnere over hele Tyskland hvis team leverer pakker.

**Ute til levering.** `Your package has been loaded and is on its way to you` betyr at pakken er på en leveringsrute. I disse historikkene kommer den timer før leveringen samme morgen. J&Ts sporing oppgir intet leveringsvindu eller forventet dag, så Peek kan heller ikke vise noe.

**Leveringsvalg.** Leveringsvarselet på e-post for pakken din har en lenke til [J&Ts side for leveringsvalg](https://www.jtexpress.de/delivery-preference). Bekreft postnummeret ditt og velg så en av metodene J&T tilbyr: kvittert av deg, av en nabo (du oppgir navn og om vedkommende bor ved siden av eller i din etasje) eller i en resepsjon, eller satt uten signatur ved inngangsdøren, i hagen, i postkassen eller i garasjen. J&T sier at sjåføren følger valget ditt, noe som unngår omleveringer og feilleveringer, og at det du oppgir bare brukes for den leveringen. Velger du et sted uten signatur, advarer siden om at tapsrisikoen er din når pakken er satt der. Tillater pakkens status ikke lenger noe valg, sier siden fra om det.

**Leveringsbilde.** J&Ts personvernerklæring for leveringsbevis sier at sjåføren fotograferer pakken ved overlevering til deg eller på avtalt sted, med kun pakken og den nødvendige delen av stedet i bildet; personer som tilfeldigvis fanges opp sladdes automatisk. J&T sletter som hovedregel bildet seks måneder etter levering, kan lagre det til en klage reist innen den tiden er avsluttet og kan vise det til avsenderen for å løse en klage.

**Nektet eller ikke funnet.** Etter `Delivery failed, customer refused to accept` lastet budet pakken på en ny rute neste morgen i historikkene Peeks kode har. Etter `Delivery failed because the address could not be found`, sjekk adressen på bestillingen din. Mangler noe, som leilighetsnummer eller navnet på ringeklokken, si fra til butikken med én gang: den bestilte leveringen med adressen du oppga. J&Ts FAQ sier også at du straks bør kontakte avsenderen eller handleplattformen: når en pakke først er sendt, avhenger muligheten for adresseendring av hvor den er og avsenderens regler. `Returns have begun` kan følge etter en mislykket levering. Se [hvordan endre leveringsadresse](guide:change-delivery-address) og [mislykkede leveringer](guide:missed-delivery).

**Forsøk og henting.** J&Ts nettsted oppgir intet antall leveringsforsøk, ingen oppbevaringstid og ingen leveringstider, og lister ingen pakkeshoper, pakkebokser eller depoter der du kan hente en pakke. Én J&T Express Germany-linje som Peeks kode kjenner sier riktignok at pakken ble levert til et hentested, med detaljene i en e-post fra J&T. Spør butikken eller sjekk leveringsmeldingene dine.

## J&T Express-pakke forsinket, savnet eller returnert

Butikken valgte J&T, så for en nettbestilling er butikken ditt første kontaktpunkt. Etter tysk rett bærer selgeren risikoen for tap eller skade under transport når du som forbruker kjøper fra en næringsdrivende, med mindre du selv engasjerte transportøren uten at selgeren på forhånd hadde navngitt den.

**Ingen bevegelse.** J&T publiserer ingen leveringstider for mottakere. En pakke som viser «Received by carrier» eller «In transit» uten ny linje i fire dager får et flagg i Peek med dagen for siste linje («No tracking update since Mon 12 Oct») og en lenke «Get help from J&T Express Germany». Skjer det ikke noe etter det, spør butikken eller ring J&Ts telefonlinje med nummeret ditt. Mer om [sporing som ikke oppdateres](guide:tracking-not-updating).

**Ingen sporing ennå.** Et nummer J&Ts sporing ikke kjenner ennå vises som «Waiting for J&T Express Germany». Butikker oppretter ofte nummeret før de leverer fra seg pakken. Hvis J&T to dager senere fortsatt ikke kjenner nummeret og ingenting annet har svart for det, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. På en Peek-konto sjekkes nummeret deretter på nytt bare 3 og 7 dager etter at det ble lagt til, og etter 14 dager sjekkes det ikke lenger, med mindre pakken oppdateres manuelt eller lenken til den åpnes. Sjekk nummeret med butikken og spør om pakken virkelig ble sendt.

**Levert men ikke mottatt.** Les leveringslinjen i Peek: nevner den et sted som `Mailbox` eller `Garage`, se der; står det `Left with neighbor`, spør naboene eller slå opp naboen på J&Ts sporing (se ovenfor). J&Ts FAQ ber deg også sjekke om familie, naboer eller vaktmester tok imot pakken. Fortsatt borte? Meld det til J&Ts telefonlinje, og be butikken om refusjon eller en ny pakke med sporingsnummeret ditt. Se også [levert men ikke mottatt](guide:delivered-not-received).

**Mistet, skadet eller returnert.** Be butikken om refusjon eller erstatning med sporingsnummeret ditt. J&Ts FAQ gir intet klageskjema, ingen frist eller erstatning for mottakere; tysk lov setter fristene. Etter § 438 i Handelsgesetzbuch (HGB) meldes synlige skader senest ved levering (å si fra til sjåføren er nok), og skjulte skader innen sju dager etter levering i tekstform, for eksempel på e-post til J&T; å sende i tide holder for å møte fristen. Kommer du ikke til enighet med J&T om en mistet eller skadet pakke, kan du ta den til Bundesnetzagenturs postale meklingsnemnd (Schlichtungsstelle Post), som er gebyrfri, tar imot saker fra både mottakere og avsendere og ber om søknad via nettskjemaet sitt. Pakker fra store nettbutikker reiser imidlertid ofte på særskilte vilkår som utelukker mekling; da kan du fremdeles henvende deg til Bundesnetzagenturs forbrukertjeneste for postsaker (Verbraucherservice Post). Se [mistede pakker](guide:lost-parcel), [skadede pakker](guide:damaged-parcel) og [returnert til avsender](guide:returned-to-sender).

## J&T Express Germany kundeservice og kontakt

J&T Express Germanys kanaler, slik de ble lest på [kontaktsiden](https://www.jtexpress.de/get-help) 14. november 2026:

- **Telefon:** +49 6931090650 (069 31090650 i Tyskland), mandag til fredag 8:00 til 20:00, stengt på helligdager.
- **E-post:** de-jtservice@jtexpress.de.
- **Livechat:** «Start Chat» på de engelske kontakt- og FAQ-sidene, lest 3. november 2026 (14. november sier de tyske sidene «Chat starten»).
- **Leveringsbilder og personopplysninger:** de-dpo@jtexpress.de (fra personvernerklæringen for leveringsbevis).
- **Kontor:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Det juridiske varselet oppgir registrert adresse Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Start likevel hos butikken for en nettbestilling: den bestilte leveringen hos J&T. For en markedsplassordre bruker du hjelpen på ordresiden. På en pakke som har stoppet opp, åpner Peeks lenke «Get help from J&T Express Germany» J&Ts kontaktside.

## Sporing av J&T Express Germany-pakker med Peek

[Peek](/) oppgir J&T Express Germany med én gang fra et `JTDE`-nummer («Detected carrier»), skrevet med eller uten mellomrom og med store eller små bokstaver, og spør J&Ts egen sporing med bare nummeret: intet postnummer eller konto. En lenke fra www.jtexpress.de/tracking med `?q=` og nummeret virker også; har den en annen type nummer, leser Peek det som om du hadde limt det inn alene. Hvis det du har ikke er et `JTDE`-nummer, lim det inn likevel: Peek følger over 5 500 transportører. Å velge J&T Express Germany med «Change» for et annet format hjelper ikke: Peek sier at den «doesn’t issue numbers like this one».

Peek viser status, hver skanning på eksakt tidspunkt og leveringstidspunktet. J&T oppgir hver skanning som et eksakt øyeblikk, så Peek viser den i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene oppgir siste linje under historikken den («Times are in your time zone: …»). Skanninger vises på J&Ts engelsk, selv om du leser dem på tysk på jtexpress.de. J&T oppgir intet sted, forventet leveringsdag eller vekt, så Peek viser intet kart. På en svært lang historikk beholder det de 100 nyeste skanningene. «Open the J&T Express Germany website» på pakkesiden åpner nummeret ditt på J&Ts sporing.

Inntil J&T skanner pakken fortsetter Peek å spørre og viser «Waiting for J&T Express Germany» (eller, hvis J&T fortsatt ikke kjenner nummeret to dager senere, en oppfordring til å sjekke det). Peek spør ingen sporingstjenester for J&T Express Germany: hver skanning kommer fra J&Ts egen sporing. Hvis J&Ts sporing senere svarer uten skanning for en pakke som allerede har noen, beholder Peek skanningene det har funnet og sier, hvis det vedvarer: «The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking.»

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt og opptil hvert 2. minutt fra kl. 6 lokal tid den dagen J&T skanner pakken ute til levering, så lenge J&Ts egen sporing svarer; ellers hver time. Etter to dager uten ny skanning (12 timer mens den viser «Received by carrier») sjekker det hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Det kan varsle deg om «Every scan», «Important steps» eller «Delivery only». Peek kan ikke kontakte J&T eller butikken for deg, endre adressen eller bestille ny levering.

## Spørsmål om J&T Express Germany sporing

### Er J&T Express Germany legitimt?

Ja. J&T Express Germany GmbH, registrert i Frankfurt am Main, er det tyske selskapet i J&T Express, et pakkekonsern grunnlagt i Indonesia i 2015 og børsnotert i Hongkong. Tysklands posttilsyn Bundesnetzagentur har hatt GmbH-selskapet i sitt register over posttilbydere siden 1. september 2026. J&T søker franchisepartnere over hele Tyskland for utkjøring og henting. Hver setning i statustabellen ovenfor ble lest på ekte J&T Express Germany-pakker.

### Hvilken nabo har J&T-pakken min?

J&Ts sporing forteller deg det: under leveringsskanningen klikker du på `Zustelldetails anzeigen` (`Click to view delivery details` på engelsk) og skriver inn leveringspostnummeret for å se naboens navn og husnummer. Peek viser bare `Left with neighbor`, uten navn eller adresse.

### Har J&T Express pakkeshoper i Tyskland?

J&Ts tyske nettsted lister ingen, men én J&T Express Germany-linje Peek kjenner sier at pakken ble levert til et hentested med detaljene i en e-post fra J&T. På siden for leveringsvalg kan du be om levering til deg, til en nabo, i en resepsjon eller på et trygt sted på adressen din.

### Hvorfor blir ikke J&T-sporingsnummeret mitt funnet?

Sjekk at det starter med `JTDE` og har 12 sifre etter: numre fra J&Ts andre nettverk, som `JTUK` i Storbritannia, er ikke tyske. Hvis nummeret er riktig, har J&T kanskje ikke pakken ennå: sporingen svarer `Keine Abfrageergebnisse` (`No tracking records yet`), og Peek viser «Waiting for J&T Express Germany». Kjenner J&T fortsatt ikke nummeret to dager senere og ingenting annet har svart på det, ber Peek deg sjekke det, velge en annen transportør eller slette pakken. Har J&T fortsatt intet etter flere dager, spør butikken.

### Hvordan kontakter jeg J&T Express i Tyskland?

Ring +49 6931090650 (mandag til fredag 8:00 til 20:00), bruk livechatten på jtexpress.de eller send e-post til de-jtservice@jtexpress.de. Spør ved en nettbestilling butikken først: den bestilte leveringen.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – sporing, opptil 10 numre, språk, omlastede skanninger, melding uten treff, nabodetaljer bak postnummeret, fem forsøk
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – JTDE-numre og hvor de finnes, levert ikke mottatt, feil adresse, livechat; ingen leveringstider, forsøk eller klageregler
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – lenke i varslingsmailen, postnummersjekk, metoder med og uten signatur, risiko på valgt sted, færre omleveringer og feilleveringer, opplysninger bare brukt for den leveringen
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefon, åpningstider, chat, e-post, kontoradresse
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt am Main
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – leveringsbilder, seks måneder, klager, personvernkontakt
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franchisepartnere over hele Tyskland for utkjøring og henting
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – grunnlagt 2015 i Indonesia, børsnotering i Hongkong
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – navn, JTDE-formen, sporingslenker, setninger fra sporingen på ekte pakker og stadiene deres, leveringsruter, leveringstyper, hva som utelates, hjelpeside
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – engelske setninger, nøyaktige skanningstider, intet sted, forventet dag eller vekt, navn og telefonnumre utelatt, nyeste 100 skanninger
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – andre J&T-nettverks formater, ingen overlevering til annen transportør, ingen sporingstjenester spurt
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – selgerens transportrisiko
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – synlig skade meldt ved levering, skjult skade innen sju dager, tekstform, rettidig sending er nok
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – register over posttilbydere: J&T Express Germany GmbH, oppført 1. september 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – mottakere kan søke, nettskjema, gebyrfritt, særskilte vilkår for nettbutikkpakker, Verbraucherservice Post
:::
