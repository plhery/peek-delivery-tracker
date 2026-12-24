---
title: CNE Express sporing: 3A5V-nummer, statuser og kontakt
description: Spor en pakke fra CNE Express (递一物流) fra Kina: 3A5V…-format, Arrived at destination og tollstatuser, lokale partnere, leveringstid og kontakt.
slug: cne-express-sporing
published: 2026-12-05
updated: 2026-12-25
---

Spor en pakke fra CNE Express (递一物流, CNE EXPRESS CO LTD, grunnlagt i Shanghai i 2003) fra Kina ved å lime inn nummeret på `3A5V` + 9 sifre i feltet over eller på [CNEs engelske sporingsside](https://www.cne.com/en/track). CNE sender grenseoverskridende bestillinger på vegne av selgere på eBay, Walmart, TikTok, Temu og SHEIN og overlater siste levering til lokale partnere som USPS, Royal Mail, DHL, La Poste, Evri, GLS eller DPD — sjekk `Last mile number` under `Shipment Information` hos CNE, eller la Peek følge gjenkjente overleveringer automatisk.

## Sporingsnummer fra CNE Express: slik ser det ut

CNE publiserer ikke noe fast nummerformat. Formen Peek kjenner igjen som CNEs, med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `3A5V482910573` | 3A5V og 9 sifre: et nummer fra CNE Express. |
| `3A5V48291057` | Bare 8 sifre: ikke CNEs form. Peek nevner ikke CNE, og ingen transportørs form passer, så Peek slår opp nummeret hos sporingstjenester når du har lagt det til. Sjekk om det mangler et siffer. |

Små bokstaver, mellomrom og bindestreker spiller ingen rolle i Peek. CNEs sporingsside tar flere numre samtidig, skilt med mellomrom eller komma.

**Hvor du finner det.** I selgerens sendings-e-post eller på bestillingssiden din. Finner du det ikke, se [hvordan du finner sporingsnummeret](guide:find-tracking-number), eller guidene for [Temu-bestillinger](guide:temu-orders) og [SHEIN-bestillinger](guide:shein-orders).

**Andre numre.** Under `Shipment Information` kan CNEs sporingsside også vise selgerens `Order number` og et `Last mile number`: nummeret som leverende transportør bruker for pakken din, sammen med nettstedet og telefonnummeret dens.

**CNEs postpakker.** CNE selger også China Posts egne tjenester, som International E-packet og China Post Packet. For et nummer i China Posts form, se [China Post](carrier:china-post).

## Sporingsstatuser hos CNE Express forklart

CNEs sporingsside viser en status over hendelseslinjene for hver pakke. På engelsk, slik CNE merker dem:

| CNEs status | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipping` | Underveis. | statusen til nyeste linje |
| `Customs inspection` | Tilbakeholdt i tollen (扣关 på CNEs kinesiske side). | "At customs" |
| `Delivered` | Levert. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Feil adresse, en mistet eller destruert pakke, eller et annet problem. | "Needs attention" |
| `Returned` | Sendt tilbake til selgeren. | "Returned to sender" |
| `Not delivered` | CNEs kinesiske side sier 未发送, «ikke sendt»: pakken har ikke dratt ennå. | statusen til nyeste linje |

`Time out` og `Unknown` kan også vises: da går Peek etter linjene. Hver linje oppgir et tidspunkt, CNEs ordlyd og et sted. Linjene mottakere ser, i den rekkefølgen en pakke vanligvis møter dem:

| CNE sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Parcel Infomation Received` | Selgeren sendte pakkeopplysningene til CNE (stavefeilen er CNEs). CNE har ikke pakken ennå. | "Label created" |
| `Picked Up by Courier` | CNE hentet pakken hos selgeren i Kina. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | På et CNE-anlegg: skannet inn, sortert, lastet. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Forlot et anlegg. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | På flyplassen i Kina, deretter gjennom Fastlands-Kinas eksporttoll. Ikke tollen i landet ditt. | "In transit" |
| `Shipment Departed From Original Country` | Flyet har forlatt Kina. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | En mellomlanding underveis. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Pakken har landet i landet ditt. Sortering og toll gjenstår: den er ikke på ditt lokale leveringskontor. | "In transit" |
| `The shipment is picked up by customs broker` | En tollmegler har tatt imot pakken for importfortolling. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Gjennom importtollen, deretter hentet fra flyplassen. | "In transit" |
| `Handled by local carrier` | CNE overleverte pakken til transportøren som leverer i landet ditt. Den transportørens egen mottaksskanning kommer etterpå. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Hos transportøren som leverer den, eller på en sorteringsterminal før den. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Sortert i landet ditt og sendt videre til den leverende transportørens lokale stasjon før utleveringsrunden. Denne «transit» er siste strekning, ikke et stopp i utlandet. | "In transit" |
| `On Board with Courier` | I budbilen: ute til levering. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Budet fant ingen hjemme. Levering prøves på nytt. | "Delivery attempted", eller "Needs attention" mens CNEs status sier `Exception` |
| `Sorting failed []` | Sorteringen mislyktes. De tomme hakeparentesene er CNEs. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE sendte pakken tilbake til selgeren, sin kunde. | "Returned to sender" |

Etter overleveringen vises den leverende transportørens egne linjer i CNEs historikk, ofte som en kort etikett etterfulgt av en forklaring. Peek leser etiketten, og for formuleringer den ikke kjenner, statusen CNE gir den linjen. CNEs sporingsside skriver tider uten tidssone, og ikke alle følger samme klokke (se spørsmålene under).

## Hvem leverer pakker fra CNE Express

CNE driver egne ruter til Europa, USA, Canada, Australia, Brasil og andre land, og velger lokale partnere i utlandet for utleveringen. Partnersiden nevner USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD og POST Luxembourg blant globale logistikkpartnere.

Peek leser tre av kodene CNE gir siste-mil-leverandørene sine: DHL i Tyskland ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) i Storbritannia og [USPS](carrier:usps) i USA. Når CNE oppgir en av dem og gir den transportørens eget nummer for pakken, viser pakkekortet i Peek det (for eksempel "Delivery with USPS") samt nummeret. Så lenge den transportøren bare har forhåndsmeldingen uten egen skanning, viser kortet i stedet "Announced to …, not received yet". Uten dette nummeret oppgir ikke Peek noen leverende transportør: transportøren sporer pakken med sitt eget nummer, ikke CNEs. Andre koder, som US SPX, gir ingen transportør i Peek.

CNE publiserer ingen regler om leveringsforsøk, hentelapper eller hentesteder: det er den leverende transportørens regler som gjelder. Se dens side, for eksempel [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) eller [POST Luxembourg](carrier:post-luxembourg), og [mislykket levering](guide:missed-delivery).

**Toll i EU.** Varer kjøpt på nett utenfor EU har siden 1. juli 2026 en tollavgift på €3 per varepost for pakker med verdi opptil €150, og siden 1. november 2026 et EU-håndteringsgebyr på €2 per varepost uansett verdi. En varepost er varer som deler tolltariffkode, beskrivelse og, der det kreves, opprinnelse. I EUs mva.-område påløper også importmva. dersom den ikke ble innkrevd ved kjøpet via IOSS. CNE ga selgerne sine beskjed 22. oktober 2026 om at selskapet på sine EU-ruter krever inn €2-gebyret fra dem på forhånd fra 26. oktober, for hver tariffkode i hver pakke, i tillegg til €3-tollen det har innkrevd på samme måte siden juli, og at det fortoller ut fra opplysningene selgeren oppgir. Meldingen sier ingenting om mva. eller om noe den leverende transportøren kan kreve av deg. Utenfor EU avhenger avgiftene av landet ditt: se [pakker i tollen](guide:customs).

**Forsinkelser.** CNE legger ut meldinger om ruteforsinkelser, som streik eller uvær i utlandet, på nyhetssiden sin på kinesisk (新闻公告).

## CNE Express-pakke oppdateres ikke, borte eller returnert

CNEs kunder er selgerne som bestiller frakten: ved en forsinket, tapt, skadet eller returnert pakke kontakter du selgeren eller markedsplassen først.

**Ingenting ennå.** Finner CNEs sporingsside ingenting, har ikke CNE registrert nummeret ennå: Peek viser "Waiting for CNE Express" og fortsetter å sjekke. Kjenner CNE fortsatt ikke nummeret etter to dager, og ingen sporingstjeneste finner det heller, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. `Not delivered` betyr at pakken ikke er sendt ennå (未发送 på CNEs kinesiske side); Peek viser da statusen til nyeste linje, som "Label created" for `Parcel Infomation Received`. Skjer det ingenting etter noen dager, kontroller nummeret med selgeren.

**Ingen oppdatering på flere dager.** Når en pakke som fortsatt er underveis ikke har fått en ny linje på fire dager, markerer Peek den med dagen for siste linje ("No tracking update since Mon 12 Oct") og minner om at pakker ofte er stille på lange flyreiser, i tollen eller i helgene; etter tre uker uten nytt ber den deg spørre selgeren i stedet. Mens Peek følger pakken på CNEs sporingsside, inneholder merknaden lenken "Get help from CNE Express" til CNEs kontaktside. En pakke som fortsatt står på "Label created", får verken merknaden eller lenken: Peek sier "The sender hasn’t handed it to CNE Express yet." Se [hvorfor sporing slutter å oppdateres](guide:tracking-not-updating) og [sporing av pakker fra Kina](guide:tracking-from-china).

**I tollen.** `Customs inspection` (扣关, holdt i tollen) eller `The shipment is picked up by customs broker` betyr at tollen har pakken. CNE fortoller den ut fra selgerens opplysninger, så spør selgeren først hvis den blir liggende der.

**Tapt, destruert, feil adresse eller returnert.** Ved `Lost`, `Destroyed` eller `Invalid address`, gi beskjed til selgeren med én gang og be om refusjon eller ny pakke: selgeren bestilte CNE og er den CNE forholder seg til. `Returned` eller `It was returned to customer's address by CNE` betyr at pakken gikk tilbake til selgeren: be butikken sende på nytt eller refundere deg. Se [tapte pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

**Levert, men mangler.** På CNEs sporingsside inneholder en linje med `View POD` leveringsbeviset, som et bilde: CNE ber om mottakerens navn eller postnummer for å vise det. Sjekk hvor den kan være lagt, spør naboer, og meld fra til selgeren. Se [levert, men ikke mottatt](guide:delivered-not-received).

## Kundeservice og kontakt for CNE Express

På [CNEs kontaktside](https://www.cne.com/en/about/contact):

- **Servicetelefon**: 400-021-5600, et kinesisk servicenummer som CNE kaller National Service Hotline.
- **Hovedkontor i Shanghai**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Åpningstider**: 08:30 til 18:00, mandag til søndag. CNE oppgir ingen tidssone; sorteringssentrene jobber døgnet rundt.
- **Nettskjema**: rådgivningsskjemaet på samme side. Velg `Complaint` som type, og oppgi telefon, e-post, navn, sporingsnummer og melding.

CNE oppgir ingen e-postadresse for kundeservice; de andre kontorene i Kina betjener selgere. Når det gjelder bestillingen din, spør selgeren først: det er selgeren som bestilte CNE, ikke du.

## Spor en CNE Express-pakke med Peek

[Peek](/) gjenkjenner CNE Express med én gang fra et 3A5V-nummer ("Detected carrier"). En cne.com-sporingslenke med `?no=` registrerer pakken under CNE Express uansett hvilket nummer den inneholder; har lenken flere, tar Peek det første. Lim inn andre CNE-numre likevel: Peek følger mer enn 5 500 transportører. Når nummerets form passer flere transportører, viser Peek "Checking tracking services…" mens den spør rundt; når den ikke passer noen, slår Peek opp nummeret når du har lagt det til. Hvis Peek ikke nevner CNE, trykk på "Change" og velg CNE Express under "All carriers" (søk på CNE eller 递一物流 finner den også), eller bruk "Change carrier" på en pakke du allerede har lagt til.

Peek leser CNEs egen sporing: statusen, hver linje med sted, destinasjonslandet og leverende transportør når CNE oppgir en av de tre over med nummeret dens. Den leser `Arrived at destination` og CNEs linje om overlevering til lokal transportør i Beijing-tid, finner tidssonen for de øvrige linjene ut fra stedet eller etappen og viser alle tider i enhetens tidssone. Selgerens ordrenummer, den leverende transportørens nettsted og telefonnummer og CNEs leveringsbevis utelates. CNE oppgir verken forventet leveringsdato eller vekt.

Når CNE oppgir den leverende transportøren og nummeret dens, spør Peek også den transportøren: en av de tre over, posten i landet ditt for et postsendingnummer (to bokstaver, ni sifre, to bokstaver), eller den ene transportøren formen på nummeret peker på. Så snart den transportøren viser en skanning som er minst like fersk som CNEs nyeste, følger Peek pakken der og beholder historikken fra CNE.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06.00 etter klokken til den nyeste skanningen (UTC når skanningen ikke oppgir tidssone) den dagen CNE skanner pakken som ute til levering, så lenge CNEs egen sporing svarer (kun via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Når en annen transportør overtar leveringen, følger Peek den transportørens takt. Etter to dager uten nytt (12 timer mens pakken fortsatt viser "Label created" eller "Received by carrier") sjekker Peek hver time, og hver 6. time etter sju dager uten nytt ved "Label created". Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg om "Every scan", "Important steps" eller "Delivery only". Den kan ikke kontakte CNE eller selgeren for deg.

## Spørsmål om sporing med CNE Express

### Er CNE Express (递一物流) seriøst?

Ja. CNE EXPRESS CO LTD (递一国际物流有限公司), grunnlagt i 2003 med hovedkontor i Shanghai, driver sorteringssentre i Jiaxing og Dongguan som etter selskapets opplysninger har kunnet håndtere mer enn 2 millioner forsendelser per dag siden 2020, og sender på vegne av selgere på Amazon, eBay, Walmart, TikTok, Temu og SHEIN.

### Hvem leverer CNE Express-pakker og hvor er siste-mil-nummeret?

CNE overlater siste levering til en lokal post- eller budpartner — partnersiden nevner USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri og POST Luxembourg. Se under `Shipment Information` på CNEs sporingsside etter `Last mile number` (Peek følger overleveringer til DHL Tyskland, Royal Mail, USPS og gyldig destinasjonspost automatisk).

### Hva betyr «Arrived at destination» i CNE Express-sporing?

Pakken din har landet i landet ditt, ikke på ditt lokale leveringskontor — sortering og importtoll gjenstår før overlevering til lokal transportør. CNE registrerer denne skanningen i Beijing-tid mens lokale transportører kan bruke lokal tid, så tidsstempler kan se ut til å komme i feil rekkefølge.

### Hvor lang tid tar levering med CNE Express?

CNEs tjenestesider oppgir veiledende tider på 3 til 8 virkedager for CNE Priority Express (til USA, Storbritannia, Frankrike og Tyskland) og 5 til 20 virkedager for CNE Standard Express; følg leveringsestimatet som vises av butikken.

### Hvordan kontakter jeg CNE Express om en forsinket eller savnet pakke?

Spør selgeren først, siden selgeren har avtalen med CNE. For å kontakte CNE direkte kan du ringe den kinesiske servicetelefonen `400-021-5600` eller Shanghai-kontoret `+86 21-5109 6677` (08:30 til 18:00, mandag til søndag, ingen tidssone oppgitt), eller sende rådgivningsskjemaet på [cne.com/en/about/contact](https://www.cne.com/en/about/contact) under `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – sporing, statusetiketter, linjer, Shipment Information, View POD
- [CNE: 运单追踪 (sporing, kinesisk)](https://www.cne.com/track) – 未发送 og 扣关 bak de engelske etikettene
- [CNE: Home](https://www.cne.com/en) – 2003, Shanghai, lokale partnere i utlandet, destinasjoner, plattformer, servicetelefon
- [CNE: 首页 (forside, kinesisk)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – sorteringssentre, kapasitet på over 2 millioner forsendelser per dag siden 2020, plattformer
- [CNE: Partner](https://www.cne.com/en/about/partner) – globale logistikkpartnere
- [CNE: Contact us](https://www.cne.com/en/about/contact) – servicetelefon, Shanghai-kontor, åpningstider, rådgivningsskjema
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – China Posts tjenester solgt av CNE
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 til 8 virkedager, ruter
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 til 20 virkedager
- [CNE: 新闻公告 (nyheter og meldinger)](https://www.cne.com/news/notice) – forsinkelsesmeldinger per destinasjon
- [CNE: 关于欧盟国家2026年11月税改通知 (melding om EU-skatteendring)](https://www.cne.com/news/article/rDe4ANa6KYOW) – €2 innkrevd på forhånd fra selgere fra 26. oktober i tillegg til €3, per pakke og tariffkode; fortolling ut fra selgerens deklarasjon
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 toll siden 1. juli 2026, €2 EU-håndteringsgebyr siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per varepost uansett verdi, hva en varepost er
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerform og lenker, ordlyd og koder (sortering, lokal stasjon og mislykket levering), siste-mil-leverandører, klokker, overlevering, hva Peek leser
:::
