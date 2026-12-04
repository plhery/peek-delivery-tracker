---
title: Spor Straightship: STRTD-numre, statusser og levering
description: Spor en Straightship-pakke i Canada (STRTD, STRCA, STSH): hvad ReadyForShipping og "delivered before 9:00pm" betyder, told og kundeservice.
slug: straightship-spor-pakke
published: 2026-10-23
updated: 2026-11-27
---

Spor en Straightship-pakke i Canada ved at indsætte dit `STRTD`-, `STRCA`- eller `STSH`-sporingsnummer i feltet ovenfor eller på [straightship.com](https://www.straightship.com/new/). Straightship har base i Burnaby i British Columbia, samarbejder blandt andet med SHEIN og leverer med egne chauffører (selskabet oplyser, at dets over 85 leveringshubs dækker 95% af Canadas befolkning); se bort fra en forsinket oversigt med `ReadyForShipping` og følg den nyeste linje i historikken (alle tidsstempler er i UTC), eller kontakt +1 (800) 452-3304 / SS@straightship.com efter et mislykket leveringsforsøg.

## Straightship-sporingsnummer: sådan ser det ud

Straightship offentliggør intet nummerformat. De numre Peek kender ser sådan ud, med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `STRTD482910573` | STRTD og 9 cifre. |
| `STRTD4829105736491827` | STRTD og 16 cifre (17 forekommer også). |
| `STRCA4829105736498` | STRCA og 13 cifre. |
| `STSHYW48291057364` | STSH, to bogstaver og 11 cifre. |

Små bogstaver og mellemrum betyder ikke noget i Peek. Straightships sporing svarer `No results found!` på et nummer, den ikke har: tjek nummeret op imod butikkens e-mail. Kan du slet ikke finde nummeret? Se [hvordan du finder dit sporingsnummer](guide:find-tracking-number) og ved en SHEIN-ordre [sporing af SHEIN-ordrer](guide:shein-orders).

## Forklaring af Straightships sporingsstatusser

Straightships sporing er på engelsk. Den viser en oversigt med en "Package Status" over en historik med tidspunkt, status og by for hver scanning. De linjer modtagere typisk ser, i den rækkefølge en pakke oftest møder dem:

| Straightship skriver | Hvad det betyder for dig |
| --- | --- |
| `Package information is created in the system` | Butikken oprettede etiketten. Straightship har ikke pakken endnu: den er stadig hos sælgeren eller på vej fra Asien. |
| `Package Received with Origin Scan warehouse` | Straightships første scanning i Canada med by og provins. |
| `Package is received at a Straightship station` | Den nåede et af Straightships depoter. Ældre sider skriver `Arrived at Facility`. |
| `Package arrived at transit station` | På et transitdepot, på vej til dit lokale depot. |
| `Package is in transit to a Straightship station` | Undervejs mellem depoter, før det depot der leverer den. |
| `Loading` | Læsses på depotet før leveringsruten. Kan optræde to gange med få sekunders mellemrum. |
| `Package will be delivered before 9:00pm` | Ude til levering i dag. En levering eller et leveringsforsøg følger samme dag. |
| `Attempted Delivery` | Chaufføren forsøgte, men kunne ikke levere. |
| `Shipment delayed` | Forsinket. Straightship giver ingen årsag på sporingen. |
| `Delivered` | Leveret, med by og provins. |
| `Package is being returned to shipper` | På vej tilbage til sælgeren. |

To linjer om mislykkede forsøg fortæller, hvad du skal gøre. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` betyder, at adressen var lukket; den samme linje med `unable to leave package at safe location` i stedet for `consignee closed` betyder, at chaufføren ikke fandt et sikkert sted at stille pakken. Begge beder dig sende en e-mail til Straightship for at aftale næste levering.

Tre ting forvirrer ofte:

- **Oversigten halter bagefter.** "Package Status" kan blive stående på `ReadyForShipping` (eller `Ready For Shipping`), mens pakken flytter sig mellem depoter. Læs historikken: dens nyeste linje er det, der tæller. Senere værdier er `Shipped`, `Delivered` og `ReturnedToSender`.
- **"In progress" er ikke ude til levering.** `Delivery is in progress` og `Your order is in Progress` dukker op efter en levering, der ikke skete, nogle gange flere dage senere og før en returnering. Send en e-mail til Straightship, hvis du ser dem.
- **Tiderne er i UTC.** Under historikken oplyser sporingen, at alle tidspunkter er i Coordinated Universal Time. En aftenscanning i Canada viser derfor næste dags dato.

En pakke under returnering kan stadig blive scannet på et depot og sendt ud igen: `Package is being returned to shipper` er ikke altid den sidste linje.

## Straightship-levering i Canada: hvem der bringer den

Straightships sporing er til Canada: overskriften lyder "Canada B2C Shipment Tracking". Straightship oplyser, at dets eget leveringsnetværk dækker 95% af Canadas befolkning med over 85 leveringshubs, og linjen for udkørsel lover levering før kl. 21.00. Det leverer også for [JS Express](carrier:js-express), et kinesisk logistikselskab: JS Express' sporing viser Straightships scanninger i Canada, og når JS Express' registrering indeholder et `STRTD`- eller `STRCA`-nummer, spørger Peek også Straightship.

For pakker, som det bringer ind i Canada fra USA, tilbyder Straightship forskellige muligheder for last-mile-transportører: sit eget netværk, [Canada Post](carrier:canada-post) eller [UPS](carrier:ups) samt [Purolator](carrier:purolator) på den engelske side, men FedEx på den kinesiske. Hvilken afhænger af forsendelsen. Straightship oplyser, at denne tjeneste leverer inden for 6 til 10 dage og fortolder inden for 24 timer. Sporingen viser kun Straightships egne depoter og nævner ingen anden transportør eller andet nummer.

Straightship offentliggør ingen regler om, hvor mange forsøg det gør, om det efterlader et kort, eller hvor længe det opbevarer en ikke-leveret pakke på depotet. Hvad det dog oplyser:

- **Efter et mislykket forsøg**: send en e-mail til SS@straightship.com med dit sporingsnummer, som sporingslinjen beder om.
- **For at ændre adresse eller telefonnummer**: brug kontaktformularen og vælg "Address and/or contact details update".
- **Leveringsbevis**: sporingen viser den seneste status samt leveringsfoto, hvor det findes ("and POD image (Where available)").

## Told på en Straightship-pakke fra Asien

Straightship fortolder for de virksomheder, det sender for, og den kinesiske serviceside oplyser, at det kan opkræve afgifterne i Canada (`DDU`). Hvis du bliver bedt om at betale for en Straightship-pakke, så tjek først med sælgeren. SHEIN oplyser, at alle dets ordrer til Canada leveres fortoldet uden toldgebyrer for dig. Andre sporingstjenester kan vise `Customs Released` før den første scanning i Canada; Straightships egen sporing gør det ikke. Før den første scanning kan historikken også vise `Customs Held For Examination`, mens tolden undersøger pakken, eller `Customs Rejected`, hvilket ikke altid er enden: ved en pakke, som Peek fulgte, undersøgte tolden den og frigav den to dage senere. Peek viser begge linjer som "At customs"; hvis en af dem bliver stående i dagevis, spørg sælgeren.

Hvad du skal betale afhænger af værdien og hvor varerne kommer fra. Med kurer betales intet op til CAD 20 fra Kina eller ethvert andet land end USA og Mexico, og told samt afgifter derover. Fra USA eller Mexico betales intet op til CAD 40, kun afgifter op til CAD 150, og told samt afgifter derover.

For en pakke sendt med kurer lader Canada Border Services Agency (CBSA) kureren afregne told og afgifter på dine vegne. CBSA oplyser, at kureren kontakter dig for at arrangere betaling af told og afgifter før levering og tilbageholder pakken, indtil du betaler, og at en kurers fortoldningsgebyrer er adskilt fra told og afgifter og uden for CBSA's kontrol. CBSA kontakter dig aldrig via telefon, sms eller e-mail for at bede om dit Social Insurance Number eller kortnummer: sådan en besked er svindel. Hvad du kan skylde, undtagelser og refusioner findes i [pakker tilbageholdt i tolden](guide:customs).

## Straightship-pakke kommer ikke frem, bortkommet eller returneret

**Hvem der handler.** Straightships kunder er de sælgere og platforme, der sender med det, og selskabet offentliggør ingen reklamationsvej for modtagere. For refusion eller en ny pakke skal du gå til butikken; for SHEIN, se [sporing af SHEIN-ordrer](guide:shein-orders).

**Sidder fast før Canada.** `Package information is created in the system` uden noget efter betyder, at pakken endnu ikke har nået Straightship i Canada. Den kan stadig være på vej fra Asien. Spørg sælgeren, hvornår den blev afsendt; se [sporing af en pakke fra Kina](guide:tracking-from-china).

**Ingen opdatering i Canada.** Hvis intet bevæger sig i flere dage efter en depotscanning, eller `Shipment delayed` vises, brug Straightships kontaktformular med "Delivery Status Enquiry". Mere i [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating).

**Markeret som leveret, men ikke der.** Kig efter et leveringsfoto på Straightships sporing (der er ikke altid et), tjek derefter hos naboerne, bygningens postrum og sikre steder omkring din dør. SHEIN tilføjer, at en pakke i sjældne tilfælde vises som leveret op til 48 timer før den ankommer. Brug derefter formularens "Delivered Order Not Received" og giv sælgeren besked; ved en SHEIN-ordre skal du kigge efter knappen "Parcel Delivered, Not Received" under Mine ordrer, som starter en anmodning om refusion. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Returneret.** `Package is being returned to shipper` betyder, at den er på vej tilbage til sælgeren. Bed sælgeren om refusion eller ny forsendelse; se [returneret til afsender](guide:returned-to-sender).

## Straightship telefonnummer og kundeservice

Som læst den 14. november 2026 oplyser Straightship:

- **Telefon**: +1 (800) 452-3304, mandag til fredag 08:00 til 21:00 og lørdag 08:00 til 16:00, Eastern time.
- **E-mail**: SS@straightship.com, adressen der fremgår af linjerne om mislykkede leveringsforsøg.
- **Kontaktformular**: på [kontaktsiden](https://www.straightship.com/new/contact.html), hvor sporingsnummer er påkrævet. Straightship beder dig afsætte 2 hverdage til svar.

For selve ordren, en refusion eller en returnering skal du kontakte sælgeren.

## Spor en Straightship-pakke med Peek

[Peek](/) genkender straks Straightship ud fra et `STRTD`- eller `STRCA`-nummer i de ovennævnte former, som ingen anden transportør i kataloget deler. Ud fra et `STSH`-nummer kan den ikke, da nogle også passer på Colis Privés numre: Peek spørger Straightship, om det har pakken, og vælger det, når det har. Kommer Straightship ikke frem, tryk på "Change" og vælg det under "Fits this number". Et sporingslink fra straightship.com (`/track-your-shipment/tracking-id/` og nummeret) kan også indsættes. Peek sporer kun disse former hos Straightship: hvis du vælger Straightship med "Change" til et andet nummer, siger Peek, at det "doesn’t issue numbers like this one". Til et Straightship-nummer i en anden form skal du bruge Straightships egen sporing.

Peek læser Straightships egen sporing og viser status, historik med by og provins for hver scanning samt leveringstidspunkt. Den læser sporingens tidspunkter som UTC, som sporingen angiver, og viser dem i din enheds tidszone; på peektracker.com samt i iPhone- og Android-appsene slutter historikken med "Times are in your time zone:" og dens navn. `Package will be delivered before 9:00pm` tæller som ude til levering, forsøgslinjerne som mislykkede forsøg, og `Delivery is in progress` som undervejs. Peek viser ingen forventet leveringsdato og udelader kundereference og leveringsfoto: se dem på Straightships sporing. Da Straightship ikke nævner nogen anden transportør, følger Peek Straightship-nummeret hele vejen.

Mens du har pakken åben, eller på dens leveringsdag med beskeder slået til, tjekker Peek op til hvert 10. minut, eller hvert 2. minut fra kl. 06.00 Pacific time den dag Straightship scanner pakken som ude til levering, aftenleveringer inklusive, mens Straightships egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give dig besked med "Every scan", "Important steps" eller "Delivery only". Den kan ikke kontakte Straightship eller sælgeren for dig.

## Spørgsmål om Straightship-sporing

### Hvorfor står der stadig ReadyForShipping hos Straightship?

Straightships oversigt "Package Status" kan blive stående på `ReadyForShipping` (eller `Ready For Shipping`), selv mens pakken bevæger sig gennem depoter i Canada. Læs altid den nyeste tidsstemplede scanning i historikken nedenunder (tider er i UTC).

### Hvad betyder "Package will be delivered before 9:00pm"?

Din pakke er ude til levering med en Straightship-chauffør i dag, og en levering eller et forsøg følger samme dag. Efter et mislykket forsøg (`consignee closed` eller `unable to leave package at safe location`), send en e-mail til SS@straightship.com med dit sporingsnummer for at aftale genlevering.

### Er Straightship troværdigt?

Ja. Straightship Solutions Limited har base i Burnaby i British Columbia, oplyser over 85 leveringshubs der dækker 95% af Canadas befolkning, samarbejder med SHEIN, Canada Post, FedEx, COSCO og YTO og tilbyder support på +1 (800) 452-3304 (man–fre 08:00–21:00, lør 08:00–16:00 ET).

### Hvor lang tid tager levering med Straightship?

Straightship angiver 6 til 10 dage (med fortoldning inden for 24 timer) for sin USA-til-Canada-tjeneste og offentliggør ingen fast transporttid fra Asien — følg butikkens ordreskøn, indtil `Package will be delivered before 9:00pm` vises.

### Hvem leverer Straightship-pakker?

Straightships egne chauffører på tværs af Canada som vist på sporingen; til forsendelser fra USA til Canada angiver Straightship også Canada Post, UPS og Purolator (eller FedEx på sin kinesiske serviceside) som last-mile-muligheder.

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Asien til Nordamerika, egen flåde, sporingsfelt, POD-billede, partnere, telefon, e-mail, åbningstider (læst 14. november 2026)
- [Straightship: About](https://www.straightship.com/new/about.html) – dør-til-dør fra Asien til Nordamerika
- [Straightship: Services](https://www.straightship.com/new/services.html) – eget netværk der dækker 95% af Canadas befolkning; USA-til-Canada på 6 til 10 dage, told inden for 24 timer, last-mile-muligheder eget netværk, Canada Post, Purolator eller UPS; fortoldning
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – samme USA-til-Canada-tjeneste med eget netværk, Canada Post, FedEx eller UPS til sidste mil
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – over 85 leveringshubs, over 500.000 Amazon-pakker om dagen, Walmart og Costco (læst 14. november 2026)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – kontaktårsager, sporingsnummer påkrævet, 2 hverdage (læst 14. november 2026)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kurerer afregner told og afgifter, fortoldningsgebyrer uden for CBSA's kontrol
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kureren arrangerer betaling før levering og tilbageholder pakken, ingen anmodninger om SIN eller kort
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – med kurer: CAD 20 fra andre lande, CAD 40 og CAD 150 fra USA og Mexico
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – ordrer til Canada leveret fortoldet
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – markeret som leveret op til 48 timer tidligt, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek viser, nummerformer, scanningsformuleringer, UTC-note, oversigtsværdier, `Customs Released` på andre sporere, toldstop frigivet to dage senere, overdragelsen fra JS Express
:::
