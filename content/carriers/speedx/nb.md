---
title: SpeedX-sporing: statuser, mislykkede leveringer, kontakt
description: Spor en SpeedX-pakke i USA: hvordan et SPX-sporingsnummer ser ut, hva SpeedX-statusene betyr, leveringsforsøk, bilder og kontakt med kundeservice.
slug: speedx-sporing
published: 2026-12-04
updated: 2026-12-04
---

SpeedX (Speed Xpress Inc., New Hyde Park, New York) er et last-mile-leveringsselskap som leverer nettbestillinger til døren i USA. Spor en pakke på [tracking.speedx.io](https://tracking.speedx.io/) eller lim inn nummeret i feltet over. Nummeret kommer fra butikken du bestilte fra: SpeedX lager etiketten for butikken, så butikken har det før SpeedX har pakken.

## SpeedX-sporingsnummer: format og hvor du finner det

SpeedX sier at alle numrene deres begynner med `SPX`. I praksis er det SPX, tre bokstaver og deretter 12 eller 18 sifre. Formene, med oppdiktede tegn:

| Form (oppdiktet) | Hva det er |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 bokstaver og 12 sifre (18 tegn) |
| `SPXLGA482910573649182736` | SPX, 3 bokstaver og 18 sifre (24 tegn) |

Peek ignorerer små bokstaver og mellomrom.

**Hvor det er.** Se i butikkens sendings-e-post eller på ordresiden din. Hvis du ikke finner det, sier SpeedX at du bør spørre forhandleren; [finne et sporingsnummer](guide:find-tracking-number) nevner andre steder å lete. SpeedX kan også sende deg SMS-oppdateringer når pakken er ute til levering, noe du melder deg på via nettstedet deres.

**Numre som ligner.** `SPX` fulgt bare av sifre passer ikke noen av formene. Det gjør heller ikke `SPXPH` og sifre: det er SPX Express på Filippinene, et annet selskap. Hvis et `SPX…`-nummer har et siffer for mye eller for lite, sammenlign det med e-posten fra butikken. SpeedX' numre overlapper aldri med numrene til [UniUni](carrier:uniuni), [GOFO](carrier:gofo) eller [USPS](carrier:usps). Hvis et nummer fortsatt ikke blir funnet, foreslår SpeedX å sjekke med forhandleren: pakken din kan være hos et annet last-mile-selskap.

## Hva SpeedX-sporingsstatuser betyr

SpeedX' sporingsside finnes bare på engelsk. Dette er linjene en pakke vanligvis møter, i rekkefølge.

| SpeedX' status | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipping Label Created` | Butikken opprettet en etikett. SpeedX har ikke pakken ennå. | "Label created" |
| `Pickup Requested` | Butikken bestilte SpeedX til å hente pakken. SpeedX har den ikke ennå. | "Label created" |
| `Parcel Picked Up` | SpeedX' sjåfør har hentet pakken fra butikken. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX har den og sorterer den på det første anlegget. | "In transit" |
| `In transit to destination facility` | På vei mellom SpeedX-anlegg. | "In transit" |
| `Processing at Transit Facility` | Sortert på et anlegg underveis. | "In transit" |
| `Arrival at Destination Facility` | Den har nådd anlegget som betjener området ditt. | "In transit" |
| `Processing at Designated Facility` | Sortert der for en sjåførs rute. | "In transit" |
| `Out for Delivery` | En sjåfør har den, og den er på vei til deg i dag. | "Out for delivery" |
| `Attempted Delivery: No access` | Sjåføren kom ikke frem til døren din: en port, en leilighetsbygning, byggearbeid eller dårlig vær. | "Delivery attempted" |
| `Delivered` | Levert. Siden legger til hvor den ble lagt, som postrommet, og et bilde. | "Delivered" |
| `Waiting for collection from Parcelshop` | Etter runden ble pakken levert til en parcelshop, der den venter på at du henter den. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Pakken er hentet fra parcelshopen. | "Delivered" |
| `Parcel Void` | SpeedX flagget et problem med pakken. Spør butikken. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Pakken ble ikke funnet på sorteringsanlegget. Spør butikken. | "Needs attention" |
| `Parcel Disposal` | SpeedX meldte om et problem og forklarer det ikke. Spør butikken hva som skjer videre. | "Needs attention" |

Så lenge sporingen bare viser `Shipping Label Created`, har ikke SpeedX mottatt pakken: butikken eller lageret dens har den fortsatt.

Et forsøk kan også ha andre grunner, som `Attempted Delivery:Building Closed/Weekend/Holiday` for en bedrift som var stengt; Peek viser det også som "Delivery attempted". Under et forsøk legger SpeedX til et notat om hva som skjer videre: `The package is undeliverable and schedule to redelivery` betyr at den går ut igjen, `The package is undeliverable and return to facility` at den går tilbake til anlegget. Peek viser notatet etter ordlyden.

Når den siste hendelsen er et problem (`Parcel Void`, `Parcel Disposal`, en pakke som ikke ble funnet), plasserer SpeedX den i en kategori som `Last Mile Intercept` eller `Last Mile Undelivered`. SpeedX forklarer ikke disse offentlig: spør butikken.

## SpeedX-levering, leveringsforsøk og henting

**Pakker fra utlandet.** SpeedX leverer også bestillinger sendt utenfra USA. Den grenseoverskridende tjenesten kan ta imot dem ved store amerikanske flyplassknutepunkter og fortolle dem gjennom amerikansk toll med egen tollbehandling før de sorteres inn i leveringsnettverket. For avgifter og hvem som betaler dem, se [pakker holdt i tollen](guide:customs).

**Helger.** SpeedX leverer overalt der de dekker på lørdager kl. 08.00–20.00 lokal tid, og på søndager i noen områder til samme tider. De tilbyr ingen leveringsvinduer og ingen beskjed når sjåføren er i nærheten.

**Signatur og bilde.** De fleste SpeedX-pakker krever ingen signatur; aldersbegrensede varer som alkohol kan kreve en voksen på 21 år eller eldre. Hvis ingen er hjemme, setter sjåføren igjen pakken og tar et bilde. For å se det sporer du pakken på speedx.io og oppgir leverings-ZIP-koden din.

**Instruksjoner og adresse.** SpeedX tar imot leveringsinstruksjoner (portkoder, hvor pakken skal legges, åpningstider, et telefonnummer) via Miles, chatboten deres, med sporingsnummeret ditt. Sjåføren får dem også. Du kan ikke snakke direkte med sjåføren. SpeedX kan endre gateadresse eller leilighetsnummer hvis de får beskjed i tide; for en annen by, delstat eller ZIP-kode må du gå til forhandleren.

**Mislykket levering.** Hvis et forsøk ble registrert og du mener det ikke burde ha skjedd, sjekk adressen på butikkens nettsted og send deretter rettelser eller instruksjoner gjennom chatten. SpeedX sier at pakken da skal leveres på nytt innen 1 til 2 virkedager. SpeedX publiserer ikke hvor mange forsøk de gjør eller hvor lenge de oppbevarer en pakke.

**Henting.** SpeedX sier at du ikke kan hente en pakke på anleggene deres: de må levere den. Noen pakker havner likevel hos en parcelshop etter en runde: da viser historikken `Waiting for collection from Parcelshop`, og du henter pakken der.

## SpeedX-pakke beveger seg ikke, ikke levert eller mistet

**Beveger seg ikke.** SpeedX ber deg kontakte forhandleren hvis statusen ikke har endret seg på tre virkedager. Mer om [sporing som ikke oppdaterer](guide:tracking-not-updating).

**Levert, men ikke der.** SpeedX sier selv at en pakke noen ganger markeres som levert før den faktisk ankommer, eller legges et uventet sted rundt eiendommen. Sjekk leveringsbildet, deretter for- og bakveranda, postrom eller postkasse, garasje, siden av huset og skjermede steder, og spør andre i husstanden eller bygningen. Si fra til SpeedX via Miles, og kontakt deretter forhandleren for neste steg. Se også [levert, men ikke mottatt](guide:delivered-not-received).

**Mistet, skadet eller feil adresse.** SpeedX tar ikke imot krav fra mottakere. Kontakt forhandleren for krav, refusjon eller erstatning med ordrenummer, sporingsnummer og eventuelle meldinger; ved skade kan forhandleren be om bilder. SpeedX publiserer ingen frist for dette.

**Returer.** Når pakken først er levert, går en retur tilbake gjennom butikken du handlet fra; SpeedX henter ikke fra adressen din. Hvis den ennå ikke er levert, kan du be Miles stoppe leveringen, så kan SpeedX returnere pakken til forhandleren.

## SpeedX kundeservicenummer og chat

SpeedX' kanaler for mottakere i USA, som oppført på [støttesiden](https://speedx.io/customer-service-and-support/):

- **Chat:** Miles, SpeedX' chatbot, kl. 08.00–20.00 ET hver dag. Åpne sporing, skriv inn nummeret ditt, og chatten vises nederst i hjørnet av skjermen.
- **Telefon:** 1-949-667-6769, kl. 09.00–21.00 EST mandag til fredag og kl. 11.00–20.00 EST i helgene. Den samme siden sier også at SpeedX ikke har noe telefonnummer og viser til Miles, så forvent å bli sendt til chatten.
- **E-post:** speedxops@speedx.io.

## Spor SpeedX-pakker med Peek

[Peek](/) navngir SpeedX med én gang fra et SPX-nummer i hvilken som helst av formene, eller fra en tracking.speedx.io-lenke med nummeret i.

Den leser SpeedX' egen sporingsside og viser statusen og hver skanning med byen sin på et kart på tidspunktet SpeedX registrerte den, pluss leveringstidspunktet og, når SpeedX' side gir en, forventet leveringsdag. Den utelater leveringsbildet, så se på SpeedX' side for bildet. Mens pakken er på vei, kan ruten på ditt eget kart ende i byen din; delte lenker viser den ikke. Når SpeedX legger til et notat om hvor pakken ble lagt, beholder leveringslinjen det som skrevet; på en delt lenke vises bare "Delivered". Andre linjer vises slik SpeedX skriver dem, inkludert `Out for Delivery`. Det er ingen overføring til en annen transportør å følge.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, eller opptil hvert 2. minutt fra kl. 06.00 lokal tid den dagen SpeedX skanner pakken ute til levering, så lenge SpeedX' egen sporing svarer (kun via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Den kan varsle deg når statusen endres. Etter to dager uten nytt (12 timer mens pakken fortsatt viser "Label created" eller "Received by carrier") sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på "Label created". Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Etter fire dager uten ny skanning mens pakken viser "Label created", "Received by carrier" eller "In transit", sier Peek at det har blitt stille og lenker til SpeedX' støtteside ("Get help from SpeedX"). En pakke som fortsatt står på "Label created", får ikke den meldingen: Peek sier "The sender hasn’t handed it to SpeedX yet." Hvis SpeedX' side ikke svarer, har andre sporingskilder sjelden SpeedX-pakker, så det kommer kanskje ikke noe nytt før den gjør det.

## Spørsmål om SpeedX-sporing

### Er SpeedX-sporing pålitelig?

Ja. SpeedX er merkevaren til Speed Xpress Inc., et last-mile-leveringsselskap grunnlagt i 2022 i New York som leverer for nettbutikker over hele USA. Anmeldere nevner blant annet pakker fra Temu.

### Kan jeg hente SpeedX-pakken min?

Ikke hos SpeedX: de tillater ikke henting fra anleggene sine, så de må levere pakken. Hvis sporingen derimot viser `Waiting for collection from Parcelshop`, ble pakken lagt hos en parcelshop etter en runde, og du henter pakken der.

### Hvor lang tid bruker SpeedX på å levere?

SpeedX publiserer ingen leveringstid for mottakere. De selger neste-dag- og andredagslevering til avsendere, og enhver anslått dato kommer fra butikken, som SpeedX sier kanskje ikke er den faktiske datoen.

### Hvorfor fungerer ikke SpeedX-sporingsnummeret mitt?

SpeedX' sporingsside sier at avsenderen kanskje ikke har sendt pakkedataene ennå, eller at nummeret er feil. SpeedX foreslår å sjekke nummeret med forhandleren, da pakken kan være hos et annet leveringsselskap.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – SPX-prefiks, ordliste, SMS, helger, signatur, bilder, instruksjoner, adresseendringer, ingen henting, forsinkelser, pakker markert levert tidlig, krav, returer, telefon, e-post, chatbottider
- [SpeedX: Tracking](https://tracking.speedx.io/) – statusordlyd, notater, kategorier, melding om ukjent nummer, kun engelsk
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – last-mile-leverandør, etiketter laget av SpeedX, dekning av amerikanske ZIP-koder, neste-dag- og 2nd-day-tjenester, leveringsbevisbilder
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – pakker fra utlandet ved amerikanske flyplassknutepunkter, tollbehandling, sortering inn i SpeedX' nettverk
- [SpeedX: About Us](https://speedx.io/about-us/) – grunnlagt 2022 i New York, amerikanske byer
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., adresse i New Hyde Park
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – anmeldere som nevner Temu-pakker
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek leser fra SpeedX, hva den viser for hver status og hvilke numre den gjenkjenner
:::
