---
title: SpeedX-sporing: statusser, mislykkede leveringer, kontakt
description: Spor en SpeedX-pakke i USA: hvordan et SPX-sporingsnummer ser ud, hvad SpeedX' statusser betyder, leveringsforsøg, fotos og kontakt til kundeservice.
slug: speedx-sporing
published: 2026-12-04
updated: 2026-12-04
---

SpeedX (Speed Xpress Inc., New Hyde Park, New York) er et last-mile-leveringsfirma, der bringer onlineordrer til døren i USA. Spor en pakke på [tracking.speedx.io](https://tracking.speedx.io/) eller indsæt dens nummer i feltet ovenfor. Nummeret kommer fra butikken, du bestilte hos: SpeedX opretter etiketten for butikken, så butikken har det, før SpeedX har pakken.

## SpeedX-sporingsnummer: format og hvor du finder det

SpeedX siger, at alle dets numre begynder med `SPX`. I praksis er det SPX, tre bogstaver og derefter 12 eller 18 cifre. Formerne med opdigtede tegn:

| Form (opdigtet) | Hvad det er |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 bogstaver og 12 cifre (18 tegn) |
| `SPXLGA482910573649182736` | SPX, 3 bogstaver og 18 cifre (24 tegn) |

Peek ignorerer små bogstaver og mellemrum.

**Hvor det er.** Kig i butikkens forsendelsesmail eller på din ordreside. Hvis du ikke kan finde det, siger SpeedX, at du skal spørge forhandleren; [find et sporingsnummer](guide:find-tracking-number) nævner andre steder at kigge. SpeedX kan også sende dig SMS-opdateringer, når pakken er ude til levering, hvilket du tilmelder dig på dets hjemmeside.

**Numre der ligner.** `SPX` efterfulgt kun af cifre passer ikke til nogen af formerne. Heller ikke `SPXPH` og cifre: det er SPX Express i Filippinerne, et andet selskab. Hvis et `SPX…`-nummer har et ciffer for meget eller for lidt, så sammenlign det med butikkens mail. SpeedX' numre overlapper aldrig med dem fra [UniUni](carrier:uniuni), [GOFO](carrier:gofo) eller [USPS](carrier:usps). Hvis et nummer stadig ikke findes, foreslår SpeedX at tjekke med forhandleren: din pakke kan være hos et andet last-mile-selskab.

## Hvad SpeedX' sporingsstatusser betyder

SpeedX' sporingsside findes kun på engelsk. Her er de linjer, en pakke normalt møder, i rækkefølge.

| SpeedX' status | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipping Label Created` | Butikken oprettede en etiket. SpeedX har ikke pakken endnu. | "Label created" |
| `Pickup Requested` | Butikken bestilte SpeedX til at hente pakken. SpeedX har den ikke endnu. | "Label created" |
| `Parcel Picked Up` | SpeedX' chauffør har afhentet pakken fra butikken. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX har den og sorterer den på det første anlæg. | "In transit" |
| `In transit to destination facility` | På vej mellem SpeedX-anlæg. | "In transit" |
| `Processing at Transit Facility` | Sorteret på et anlæg undervejs. | "In transit" |
| `Arrival at Destination Facility` | Den har nået det anlæg, der betjener dit område. | "In transit" |
| `Processing at Designated Facility` | Sorteret der til en chaufførs rute. | "In transit" |
| `Out for Delivery` | En chauffør har den, og den er på vej til dig i dag. | "Out for delivery" |
| `Attempted Delivery: No access` | Chaufføren kunne ikke komme frem til din dør: en port, en lejlighedsbygning, byggearbejde eller dårligt vejr. | "Delivery attempted" |
| `Delivered` | Leveret. Siden tilføjer, hvor den blev lagt, såsom postrummet, og et foto. | "Delivered" |
| `Waiting for collection from Parcelshop` | Efter ruten blev pakken afleveret i en parcelshop, hvor den venter på, at du henter den. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Pakken er blevet hentet i parcelshoppen. | "Delivered" |
| `Parcel Void` | SpeedX markerede et problem med pakken. Spørg butikken. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Pakken kunne ikke findes på sorteringsanlægget. Spørg butikken. | "Needs attention" |
| `Parcel Disposal` | SpeedX rapporterede et problem og forklarer det ikke. Spørg butikken, hvad der sker nu. | "Needs attention" |

Så længe sporingen kun viser `Shipping Label Created`, har SpeedX ikke modtaget pakken: butikken eller dens lager har den stadig.

Et forsøg kan også have andre årsager, såsom `Attempted Delivery:Building Closed/Weekend/Holiday` for en virksomhed, der var lukket; Peek viser det også som "Delivery attempted". Under et forsøg tilføjer SpeedX en note om, hvad der sker derefter: `The package is undeliverable and schedule to redelivery` betyder, at den kommer ud igen, `The package is undeliverable and return to facility` at den går tilbage til anlægget. Peek viser noten efter ordlyden.

Når den seneste hændelse er et problem (`Parcel Void`, `Parcel Disposal`, en pakke ikke fundet), lægger SpeedX den i en kategori som `Last Mile Intercept` eller `Last Mile Undelivered`. SpeedX forklarer ikke disse offentligt: spørg butikken.

## SpeedX-levering, leveringsforsøg og afhentning

**Pakker fra udlandet.** SpeedX leverer også ordrer sendt uden for USA. Dets grænseoverskridende tjeneste kan modtage dem ved store amerikanske lufthavnsknudepunkter og toldbehandle dem gennem amerikansk told med egen fortoldning, før de sorteres ind i leveringsnetværket. For told og hvem der betaler, se [pakker tilbageholdt i tolden](guide:customs).

**Weekender.** SpeedX leverer overalt, hvor det dækker, om lørdagen fra kl. 8 til 20 lokal tid, og om søndagen i nogle områder med samme tider. Det tilbyder ingen leveringstidsrum og ingen besked, når chaufføren er i nærheden.

**Underskrift og foto.** De fleste SpeedX-pakker kræver ingen underskrift; aldersbegrænsede varer såsom alkohol kan kræve en voksen på 21 år eller derover. Hvis ingen er hjemme, efterlader chaufføren pakken og tager et foto. For at se det skal du spore pakken på speedx.io og indtaste din leverings-ZIP-kode.

**Instruktioner og adresse.** SpeedX tager imod leveringsinstruktioner (portkoder, hvor pakken skal lægges, åbningstider, et telefonnummer) gennem Miles, dets chatbot, med dit sporingsnummer. Chaufføren får dem også. Du kan ikke tale direkte med chaufføren. SpeedX kan ændre en gadeadresse eller et lejlighedsnummer, hvis det hører det i tide; for en anden by, delstat eller ZIP-kode skal du gå til forhandleren.

**Mislykket levering.** Hvis et forsøg blev registreret, og du mener, at det ikke burde være sket, skal du tjekke adressen på butikkens hjemmeside og derefter sende rettelser eller instruktioner via chatten. SpeedX siger, at pakken derefter bør genleveres inden for 1 til 2 hverdage. SpeedX offentliggør ikke, hvor mange forsøg det gør, eller hvor længe det opbevarer en pakke.

**Afhentning.** SpeedX siger, at du ikke kan hente en pakke på dets anlæg: det skal levere den. Nogle pakker ender alligevel i en parcelshop efter en rute: så viser historikken `Waiting for collection from Parcelshop`, og du henter pakken der.

## SpeedX-pakke bevæger sig ikke, ikke leveret eller bortkommet

**Bevæger sig ikke.** SpeedX beder dig kontakte forhandleren, hvis statussen ikke har ændret sig i tre hverdage. Mere om [sporing, der ikke opdaterer](guide:tracking-not-updating).

**Leveret men ikke der.** SpeedX siger selv, at en pakke undertiden markeres som leveret, før den faktisk ankommer, eller efterlades et uventet sted omkring ejendommen. Tjek leveringsfotoet, derefter for- og bagveranda, postrum eller postkasse, garage, husets side og beskyttede steder, og spørg andre i husstanden eller bygningen. Giv SpeedX besked via Miles, og kontakt derefter forhandleren for næste skridt. Se også [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet, beskadiget eller forkert adresse.** SpeedX accepterer ikke krav fra modtagere. Kontakt forhandleren for et krav, refundering eller erstatning med dit ordrenummer, sporingsnummer og eventuelle beskeder; ved skade kan forhandleren bede om fotos. SpeedX offentliggør ingen frist for dette.

**Returneringer.** Når den først er leveret, går en returnering tilbage gennem butikken, du købte fra; SpeedX afhenter ikke fra din adresse. Hvis den endnu ikke er leveret, kan du bede Miles om at stoppe leveringen, og SpeedX kan returnere pakken til forhandleren.

## SpeedX' kundeservicenummer og chat

SpeedX' kanaler for modtagere i USA, som anført på dets [supportside](https://speedx.io/customer-service-and-support/):

- **Chat:** Miles, SpeedX' chatbot, kl. 8 til 20 ET hver dag. Åbn sporing, indtast dit nummer, og chatten vises i nederste hjørne af skærmen.
- **Telefon:** 1-949-667-6769, kl. 9 til 21 EST mandag til fredag og kl. 11 til 20 EST i weekenden. Samme side siger også, at SpeedX ikke har noget telefonnummer og peger på Miles, så forvent at blive sendt til chatten.
- **E-mail:** speedxops@speedx.io.

## Spor SpeedX-pakker med Peek

[Peek](/) angiver straks SpeedX ud fra et SPX-nummer i begge former, eller fra et tracking.speedx.io-link med nummeret i.

Den læser SpeedX' egen sporingsside og viser statussen samt hver scanning med dens by på et kort på det tidspunkt, SpeedX registrerede den, plus leveringstidspunktet og, når SpeedX' side angiver en, den anslåede leveringsdag. Den udelader leveringsfotoet, så kig på SpeedX' side for fotoet. Mens pakken er på vej, kan ruten på dit eget kort ende i din by; delte links viser den ikke. Når SpeedX tilføjer en note om, hvor pakken blev lagt, beholder leveringslinjen den som skrevet; på et delt link vises kun "Delivered". Andre linjer vises, som SpeedX skriver dem, inklusiv `Out for Delivery`. Der er ingen overdragelse til et andet fragtfirma at følge.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, eller op til hvert 2. minut fra kl. 06.00 lokal tid den dag SpeedX scanner pakken ude til levering, så længe SpeedX' egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Den kan give dig besked, når statussen ændres. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt ved "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Efter fire dage uden ny scanning, mens pakken viser "Label created", "Received by carrier" eller "In transit", siger Peek, at den er blevet stille, og linker til SpeedX' supportside ("Get help from SpeedX"). En pakke, der stadig står på "Label created", får ikke den besked: Peek siger "The sender hasn’t handed it to SpeedX yet." Hvis SpeedX' side ikke svarer, har andre sporingskilder sjældent SpeedX-pakker, så der er måske intet nyt, før den gør det.

## Spørgsmål om SpeedX-sporing

### Er SpeedX-sporing troværdig?

Ja. SpeedX er varemærket for Speed Xpress Inc., et last-mile-leveringsfirma grundlagt i 2022 i New York, som leverer for netbutikker i hele USA. Anmeldere nævner blandt andet pakker fra Temu.

### Kan jeg afhente min SpeedX-pakke?

Ikke hos SpeedX: det tillader ikke afhentning på sine anlæg, så det skal levere pakken. Hvis sporingen derimod viser `Waiting for collection from Parcelshop`, blev pakken efterladt i en parcelshop efter en rute, og du henter pakken der.

### Hvor lang tid tager SpeedX om at levere?

SpeedX offentliggør ingen leveringstid for modtagere. Det sælger næste-dags- og andendagslevering til afsendere, og enhver anslået dato kommer fra butikken, hvilket SpeedX siger måske ikke er den faktiske dato.

### Hvorfor virker mit SpeedX-sporingsnummer ikke?

SpeedX' sporingsside siger, at afsenderen måske ikke har sendt pakkedataene endnu, eller at nummeret er forkert. SpeedX foreslår at tjekke nummeret hos forhandleren, da pakken kan være hos et andet leveringsfirma.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – SPX-præfiks, ordliste, SMS, weekender, underskrift, fotos, instruktioner, adresseændringer, ingen afhentning, forsinkelser, pakker markeret leveret for tidligt, krav, returneringer, telefon, e-mail, chatbottens tider
- [SpeedX: Tracking](https://tracking.speedx.io/) – statusformuleringer, noter, kategorier, ukendt-nummer-besked, kun engelsk
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – last-mile-udbyder, etiketter lavet af SpeedX, dækning af amerikanske ZIP-koder, næste-dags- og 2nd-day-tjenester, leveringsbevisfotos
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – pakker fra udlandet ved amerikanske lufthavnsknudepunkter, fortoldning, sortering ind i SpeedX' netværk
- [SpeedX: About Us](https://speedx.io/about-us/) – grundlagt i 2022 i New York, amerikanske byer
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., adresse i New Hyde Park
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – anmeldere, der nævner Temu-pakker
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek læser fra SpeedX, hvad det viser for hver status, og hvilke numre det genkender
:::
