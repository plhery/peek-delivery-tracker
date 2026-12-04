---
title: Straightship sporing: STRTD-numre, statuser og levering
description: Spor en Straightship-pakke i Canada (STRTD, STRCA, STSH): hva ReadyForShipping og «delivered before 9:00pm» betyr, toll og kundeservice.
slug: straightship-sporing
published: 2026-10-23
updated: 2026-11-27
---

Spor en Straightship-pakke i Canada ved å lime inn `STRTD`-, `STRCA`- eller `STSH`-sporingsnummeret ditt i feltet over eller på [straightship.com](https://www.straightship.com/new/). Straightship har base i Burnaby i Britisk Columbia, har partnere som SHEIN og leverer med egne sjåfører (selskapet sier at de over 85 leveringssentralene dekker 95% av Canadas befolkning); se bort fra et etterslepende sammendrag med `ReadyForShipping` og følg den nyeste linjen i historikken (alle tidsstempler er i UTC), eller kontakt +1 (800) 452-3304 / SS@straightship.com etter et mislykket leveringsforsøk.

## Straightship-sporingsnummer: slik ser det ut

Straightship oppgir ikke noe nummerformat. Numrene Peek kjenner ser slik ut, med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `STRTD482910573` | STRTD og 9 sifre. |
| `STRTD4829105736491827` | STRTD og 16 sifre (17 forekommer også). |
| `STRCA4829105736498` | STRCA og 13 sifre. |
| `STSHYW48291057364` | STSH, to bokstaver og 11 sifre. |

Små bokstaver og mellomrom betyr ikke noe i Peek. Straightships sporing svarer `No results found!` på et nummer den ikke har: sjekk nummeret mot e-posten fra butikken. Finner du ikke nummeret i det hele tatt? Se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number), og for en SHEIN-ordre [sporing av SHEIN-ordrer](guide:shein-orders).

## Forklaring på Straightships sporingsstatuser

Straightships sporing er på engelsk. Den viser et sammendrag med en «Package Status» over en historikk med tidspunkt, status og by for hver skanning. Linjene folk vanligvis ser, i omtrentlig rekkefølge:

| Straightship sier | Hva det betyr for deg |
| --- | --- |
| `Package information is created in the system` | Butikken opprettet etiketten. Straightship har ikke pakken ennå: den er fortsatt hos selgeren eller på vei fra Asia. |
| `Package Received with Origin Scan warehouse` | Straightships første skanning i Canada, med by og provins. |
| `Package is received at a Straightship station` | Den har kommet til et av Straightships depoter. Eldre sider sier `Arrived at Facility`. |
| `Package arrived at transit station` | Ved et transittdepot, på vei til ditt lokale depot. |
| `Package is in transit to a Straightship station` | Underveis mellom depoter, før det som leverer den. |
| `Loading` | Lastes på depotet før leveringsrunden. Kan dukke opp to ganger med sekunders mellomrom. |
| `Package will be delivered before 9:00pm` | Ute til levering i dag. En levering eller et forsøk følger samme dag. |
| `Attempted Delivery` | Sjåføren prøvde, men fikk ikke levert. |
| `Shipment delayed` | Forsinket. Straightship gir ingen grunn i sporingen. |
| `Delivered` | Levert, med by og provins. |
| `Package is being returned to shipper` | På vei tilbake til selgeren. |

To linjer om mislykkede forsøk forteller deg hva du skal gjøre. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` betyr at adressen var stengt; den samme linjen med `unable to leave package at safe location` i stedet for `consignee closed` betyr at sjåføren ikke fant noe trygt sted å legge pakken. Begge ber deg sende e-post til Straightship for å avtale neste levering.

Tre ting forvirrer mange:

- **Sammendraget henger etter.** «Package Status» kan bli stående på `ReadyForShipping` (eller `Ready For Shipping`) mens pakken beveger seg mellom depoter. Les historikken: den nyeste linjen er det som teller. Senere verdier er `Shipped`, `Delivered` og `ReturnedToSender`.
- **«In progress» betyr ikke ute til levering.** `Delivery is in progress` og `Your order is in Progress` dukker opp etter en levering som ikke skjedde, noen ganger dager senere og før en retur. Send e-post til Straightship hvis du ser dem.
- **Tidene er i UTC.** Under historikken står det at hvert tidspunkt er i Coordinated Universal Time. En kveldsskanning i Canada viser derfor neste dags dato.

En pakke som er under retur kan fortsatt bli skannet på et depot og sendt ut på nytt: `Package is being returned to shipper` er ikke alltid den siste linjen.

## Straightship-levering i Canada: hvem som leverer

Straightships sporing er for Canada: overskriften lyder «Canada B2C Shipment Tracking». Straightship sier at sitt eget leveringsnettverk dekker 95% av Canadas befolkning med over 85 leveringssentraler, og utkjøringslinjen lover levering før kl. 21.00. Selskapet leverer også for [JS Express](carrier:js-express), et kinesisk logistikkselskap: JS Express' sporing viser Straightships skanninger i Canada, og når registreringen hos JS Express har et `STRTD`- eller `STRCA`-nummer, spør Peek også Straightship.

For pakker som føres inn i Canada fra USA tilbyr Straightship ulike valg av siste-mil-transportører: eget nettverk, [Canada Post](carrier:canada-post) eller [UPS](carrier:ups), pluss [Purolator](carrier:purolator) på den engelske siden men FedEx på den kinesiske. Hvilken det blir, avhenger av forsendelsen. Straightship sier at denne tjenesten leverer innen 6 til 10 dager og fortoller innen 24 timer. Sporingen viser bare Straightships egne depoter og nevner ingen annen transportør eller noe ekstra nummer.

Straightship oppgir ingen regler for hvor mange forsøk det gjør, om det legges igjen hentelapp eller hvor lenge en ulevert pakke oppbevares på depotet. Det selskapet opplyser:

- **Etter et mislykket forsøk**: send e-post til SS@straightship.com med sporingsnummeret ditt, slik sporingslinjen ber om.
- **For å endre adresse eller telefonnummer**: bruk kontaktskjemaet og velg «Address and/or contact details update».
- **Leveringsbevis**: sporingen viser siste status og leveringsbilde der det er tilgjengelig («and POD image (Where available)»).

## Toll på en Straightship-pakke fra Asia

Straightship fortoller for bedriftene det sender for, og den kinesiske tjenestesiden sier at det kan kreve inn avgiftene i Canada (`DDU`). Hvis du blir bedt om å betale for en Straightship-pakke, sjekk med selgeren først. SHEIN sier at alle ordrene til Canada leveres ferdig fortollet, uten tollgebyrer for deg å betale. Andre sporingstjenester kan vise `Customs Released` før den første skanningen i Canada; Straightships egen sporing gjør ikke det. Før den første skanningen kan historikken også vise `Customs Held For Examination`, mens tollen undersøker pakken, eller `Customs Rejected`, som ikke alltid er slutten: på en pakke Peek fulgte, undersøkte tollen den og frigav den to dager senere. Peek viser begge linjene som «At customs»; hvis en av dem blir stående i flere dager, spør selgeren.

Hva du skylder avhenger av verdien og hvor varene kommer fra. Med budfirma betales ingenting opptil CAD 20 fra Kina eller andre land enn USA og Mexico, og toll samt avgifter over dette. Fra USA eller Mexico betales ingenting opptil CAD 40, kun avgifter opptil CAD 150, og toll samt avgifter over dette.

For en pakke som kommer med budfirma, lar Canada Border Services Agency (CBSA) budfirmaet gjøre opp toll og avgifter på dine vegne. CBSA sier at budfirmaet kontakter deg for å ordne betaling av toll og avgifter før levering og holder tilbake pakken til du betaler, og at et budfirmas fortollingsgebyrer er atskilt fra toll og avgifter og utenfor CBSAs kontroll. CBSA kontakter deg aldri per telefon, SMS eller e-post for å be om ditt Social Insurance Number eller kortnummer: en slik melding er svindel. Hva du kan skylde, unntak og refusjoner står i [pakker holdt tilbake i tollen](guide:customs).

## Straightship-pakke kommer ikke frem, mistet eller returnert

**Hvem som handler.** Straightships kunder er selgerne og plattformene som sender med selskapet, og det publiserer ingen reklamasjonsvei for mottakere. For refusjon eller en ny pakke, gå til butikken; for SHEIN, se [sporing av SHEIN-ordrer](guide:shein-orders).

**Står fast før Canada.** `Package information is created in the system` uten noe etter betyr at pakken ikke har nådd Straightship i Canada ennå. Den kan fortsatt være på vei fra Asia. Spør selgeren når den ble sendt; se [sporing av en pakke fra Kina](guide:tracking-from-china).

**Ingen oppdatering i Canada.** Hvis ingenting beveger seg på flere dager etter en depotskanning, eller `Shipment delayed` vises, bruk Straightships kontaktskjema med «Delivery Status Enquiry». Mer i [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating).

**Merket levert men ikke der.** Se etter et leveringsbilde i Straightships sporing (det finnes ikke alltid), sjekk deretter hos naboer, i byggets postrom og på trygge steder rundt døren din. SHEIN legger til at en pakke i sjeldne tilfeller vises som levert opptil 48 timer før den kommer. Bruk deretter skjemaets «Delivered Order Not Received» og gi beskjed til selgeren; på en SHEIN-ordre ser du etter knappen «Parcel Delivered, Not Received» under Mine bestillinger, som starter en refusjonsforespørsel. Se [levert men ikke mottatt](guide:delivered-not-received).

**Returnert.** `Package is being returned to shipper` betyr at den er på vei tilbake til selgeren. Be selgeren refundere deg eller sende den på nytt; se [returnert til avsender](guide:returned-to-sender).

## Straightships telefonnummer og kundeservice

Lest den 14. november 2026 oppgir Straightship:

- **Telefon**: +1 (800) 452-3304, mandag til fredag 08:00 til 21:00 og lørdag 08:00 til 16:00, Eastern time.
- **E-post**: SS@straightship.com, adressen som gis i linjene om mislykkede leveringsforsøk.
- **Kontaktskjema**: på [kontaktsiden](https://www.straightship.com/new/contact.html), der sporingsnummer er påkrevd. Straightship ber deg regne med 2 virkedager på svar.

For selve bestillingen, en refusjon eller en retur, kontakt selgeren.

## Spor en Straightship-pakke med Peek

[Peek](/) kjenner igjen Straightship med én gang fra et `STRTD`- eller `STRCA`-nummer i formatene over, som ingen annen transportør i katalogen deler. Fra et `STSH`-nummer kan den ikke, siden noen også passer Colis Privés numre: Peek spør Straightship om selskapet har pakken og velger det når det har den. Hvis Straightship ikke dukker opp, trykk «Change» og velg det under «Fits this number». En sporingslenke fra straightship.com (`/track-your-shipment/tracking-id/` og nummeret) kan også limes inn. Peek sporer bare disse formatene med Straightship: hvis du velger Straightship med «Change» for et annet nummer, sier Peek at det «doesn’t issue numbers like this one». For et Straightship-nummer i et annet format, bruk Straightships egen sporing.

Peek leser Straightships egen sporing og viser status, historikk med by og provins for hver skanning samt leveringstidspunkt. Den leser sporingens tidspunkter som UTC, slik sporingen oppgir, og viser dem i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene slutter historikken med «Times are in your time zone:» og navnet på den. `Package will be delivered before 9:00pm` regnes som ute til levering, forsøkslinjene som mislykkede forsøk, og `Delivery is in progress` som underveis. Peek viser ingen forventet leveringsdato og utelater kundereferansen og leveringsbildet: se dem på Straightships sporing. Siden Straightship ikke nevner noen annen transportør, følger Peek Straightship-nummeret helt frem.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, eller hvert 2. minutt fra kl. 06.00 Pacific time den dagen Straightship skanner pakken som ute til levering, kveldsleveringer inkludert, mens Straightships egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg med «Every scan», «Important steps» eller «Delivery only». Den kan ikke kontakte Straightship eller selgeren for deg.

## Spørsmål om Straightship-sporing

### Hvorfor står det fortsatt ReadyForShipping hos Straightship?

Straightships sammendrag «Package Status» kan bli stående på `ReadyForShipping` (eller `Ready For Shipping`) selv mens pakken beveger seg gjennom depoter i Canada. Les alltid den nyeste tidsstemplede skanningen i historikken under (tidene er i UTC).

### Hva betyr «Package will be delivered before 9:00pm»?

Pakken din er ute til levering med en Straightship-sjåfør i dag, og en levering eller et forsøk følger samme dag. Etter et mislykket forsøk (`consignee closed` eller `unable to leave package at safe location`), send e-post til SS@straightship.com med sporingsnummeret ditt for å avtale ny levering.

### Er Straightship pålitelig?

Ja. Straightship Solutions Limited har base i Burnaby i Britisk Columbia, oppgir over 85 leveringssentraler som dekker 95% av Canadas befolkning, samarbeider med SHEIN, Canada Post, FedEx, COSCO og YTO, og tilbyr kundestøtte på +1 (800) 452-3304 (man–fre 08:00–21:00, lør 08:00–16:00 ET).

### Hvor lang tid tar levering med Straightship?

Straightship oppgir 6 til 10 dager (med fortolling innen 24 timer) for sin USA-til-Canada-tjeneste og oppgir ingen fast transporttid fra Asia — følg butikkens ordreestimat til `Package will be delivered before 9:00pm` dukker opp.

### Hvem leverer Straightship-pakker?

Straightships egne sjåfører over hele Canada som vist i sporingen; for forsendelser fra USA til Canada oppgir Straightship også Canada Post, UPS og Purolator (eller FedEx på den kinesiske tjenestesiden) som siste-mil-alternativer.

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Asia til Nord-Amerika, egen flåte, sporingsfelt, POD-bilde, partnere, telefon, e-post, åpningstider (lest 14. november 2026)
- [Straightship: About](https://www.straightship.com/new/about.html) – dør-til-dør fra Asia til Nord-Amerika
- [Straightship: Services](https://www.straightship.com/new/services.html) – eget nettverk som dekker 95% av Canadas befolkning; USA-til-Canada-tjeneste på 6 til 10 dager, toll innen 24 timer, siste-mil-alternativer eget nettverk, Canada Post, Purolator eller UPS; fortolling
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – den samme USA-til-Canada-tjenesten med eget nettverk, Canada Post, FedEx eller UPS for siste mil
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – over 85 leveringssentraler, over 500 000 Amazon-pakker om dagen, Walmart og Costco (lest 14. november 2026)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – kontaktårsaker, sporingsnummer påkrevd, 2 virkedager (lest 14. november 2026)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – budfirmaer gjør opp toll og avgifter, fortollingsgebyrer utenfor CBSAs kontroll
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – budfirmaet ordner betaling før levering og holder tilbake pakken, ingen forespørsler om SIN eller kort
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – med budfirma: CAD 20 fra andre land, CAD 40 og CAD 150 fra USA og Mexico
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – ordrer til Canada levert ferdig fortollet
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – levert opptil 48 timer tidlig, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek viser, nummerformater, skanningsformuleringer, UTC-merknad, sammendragsverdier, `Customs Released` på andre sporere, tollstopp frigitt to dager senere, overleveringen fra JS Express
:::
