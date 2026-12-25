---
title: Ekart sporing: tracking-ID, statusser og RTO forklaret
description: Spor en Ekart Logistics-pakke i Indien: 14-tegns tracking-ID, hvad InscannedAtDH, undelivered_attempted og RTO betyder, og hvem du kontakter.
slug: ekart-sporing
published: 2026-12-05
updated: 2026-12-26
---

Spor en Ekart-pakke (eKart Logistics) i Indien ved at indsætte dens 14-tegns tracking-ID (tre bogstaver, `C`, `P` eller `R` og ti cifre — som `FMPP…`) i feltet ovenfor eller på ekartlogistics.in. Brug tracking-ID'et (ikke butikkens ordrenummer) fra sælgerens forsendelsesbesked. Viser sporingen `InscannedAtDH`, er din pakke på udleveringscentret inden udbringning; `ShipmentRtoConfirmed` eller `Marked RTO` betyder retur til sælgeren — kontakt butikken eller markedspladsen først, da Ekart ikke oplyser noget telefonnummer for modtagere.

## Ekart tracking-ID: sådan ser det ud

Peeks kode genkender Ekarts tracking-ID'er som tre bogstaver, derefter `C`, `P` eller `R`, derefter ti cifre: 14 tegn i alt. Med opdigtede cifre:

| Tracking-ID (opdigtet) | Hvad det er |
| --- | --- |
| `FMPP4829105736` | En af bogstavgrupperne Peek knytter til Ekart (listet nedenfor), derefter `C`, `P` eller `R` og ti cifre. Peek angiver Ekart alene ud fra formen. |
| `ABCP4829105736` | Andre bogstaver forrest, samme opbygning. Det kan være Ekarts, men Peek kan ikke afgøre det alene ud fra formen, så den spørger Ekart (se nedenfor). |

Bogstavgrupperne Peek knytter til Ekart er `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` og `TEL`. Mellemrum og små bogstaver gør ingen forskel, når du indsætter ID'et i Peek. To undtagelser: et ID, der begynder med `PB` i dette format, læses som [Parcelforce](carrier:parcelforce)s, den britiske kurér, og et der begynder med `HRBC` foreslås ikke som Ekarts, da det passer på en AliExpress-form. Kom din pakke fra en indisk butik, tryk "Change" og vælg Ekart.

Brug tracking-ID'et, ikke butikkens ordrenummer. Kan du ikke finde det? Kig efter et Ekart-sporingslink i butikkens besked, eller se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

## Ekart sporingsstatusser forklaret

Ekarts sporing angiver dato, klokkeslæt og by for hver scanning. Nogle linjer står på almindeligt engelsk, som `Shipment Created`. Andre er en kode efterfulgt af en bindestreg og hubbens navn, som `InscannedAtDH` og derefter hubben. De linjer, Peeks kode genkender fra Ekarts sporing, omtrent i den rækkefølge en pakke får dem:

| Ekart skriver | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Sælgeren har bestilt Ekart. Ekart har ikke pakken endnu. | "Label created" |
| `OutForPickupEvent` | En Ekart-afhentning er på vej til sælgeren. Pakken er stadig hos sælgeren. | "Label created" |
| `NotPickedEvent` | Afhentningen mislykkedes: pakken er stadig hos sælgeren. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart har afhentet pakken hos sælgeren. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` og næste hub | På vej gennem Ekarts netværk mellem hubs. | "In transit" |
| `Expected` | Den hub, pakken er på vej til, har fået besked om ankomsten. | "In transit" |
| `Received`, `Received at` og hubben | Ankommet til en Ekart-hub. | "In transit" |
| `InscannedAtFacility` | Indscannet på et Ekart-anlæg. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | På udleveringshubben (DH) for dit område: derefter følger leveringen. | "In transit" |
| `Out For Delivery` | Ude på leveringsruten i dag. | "Out for delivery" |
| `Delivered` | Leveret til dig. Efter en RTO-linje: leveret tilbage til sælgeren (nedenfor). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Levering blev forsøgt uden held. `undelivered_update` kan komme samtidig ved siden af hubben. | "Delivery attempted" |
| `undelivered_unattempted` | Leveringsruten sluttede uden et forsøg. | "Delivery attempted" |
| `Unsuccessful` og en årsag, som `Unsuccessful Unable to attempt delivery due to operational issues` eller `Unsuccessful Undelivered. (Rescheduled to: …)` | Dagens leveringsrute sluttede uden levering, med ord. En dato efter `Rescheduled to:` er dagen for næste forsøg. En `Unsuccessful`-linje om afhentning læses ikke sådan. | "Delivery attempted" |
| `PickupCancel` | Afhentningen blev annulleret, før pakken kom ind i Ekarts netværk. | "Needs attention" |
| `ShipmentRtoConfirmed` | Retur til sælgeren (RTO) er bekræftet: pakken er på vej tilbage. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Med ord, efter leveringsruter uden levering: pakken er markeret til retur til sælgeren med årsagen efter kolonet. Senere linjer gælder returrejsen. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | På vej tilbage til sælgeren. | "Return in progress" |

**RTO.** Peek læser `ShipmentRtoConfirmed`, en linje med `Marked RTO` eller enhver linje med en kode, der begynder med `Rto` eller `Return`, som starten på returen til sælgeren: den linje og alle senere linjer hører til turen tilbage. `InscannedAtDH` betyder så sælgerens hub, ikke din, og en senere `Delivered` betyder, at pakken nåede sælgeren: Peek viser den som "Returned to sender", ikke "Delivered". Mere i [hvad sporingsstatusser betyder](guide:tracking-statuses).

## Sådan leverer Ekart i Indien

Peeks kode kender kun Ekart i Indien. Linjerne ovenfor viser ruten: afhentning hos sælgeren, Ekarts hubs, udleveringscentret i nærheden af dig og derefter leveringsruten. Peek overdrager ikke Ekart-pakker til andre transportører.

Ifølge Ekarts FAQ til sælgere afhænger leveringstiden af postnummeret (pincode), hvor pakken hentes hos sælgeren, og efter en mislykket levering prøver Ekart tre gange mere. Sælgeren kan ombooke leveringen, hvis kunden beder om det, så længe pakken ikke er markeret RTO. Vil du have en anden dag, så spørg butikken, der bestilte Ekart. Se [mislykket levering](guide:missed-delivery).

## Ekart sporing opdaterer ikke, RTO eller ikke leveret

**Sidder fast på `Shipment Created` eller `Pickup Requested`.** Sælgeren har bestilt Ekart, men endnu ikke overdraget pakken. `NotPickedEvent` betyder, at en afhentning mislykkedes. Spørg sælgeren, hvornår den sendes.

**Ingen ny scanning i dagevis.** Når en pakke, der er bestilt, afhentet eller undervejs, ikke har fået en ny scanning i fire dage, markerer Peek den med dagen for den scanning: "No tracking update since Mon 12 Oct". Spørg butikken, hvad der forsinker den. Se [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` eller `Unsuccessful`.** Leveringen skete ikke; `Rescheduled to:` angiver den dag, Ekart planlægger at forsøge igen. Sporingens næste linjer viser, om pakken kommer ud igen eller går retur. Tjek, at butikken har din rigtige adresse og telefonnummer.

**`ShipmentRtoConfirmed` eller `Marked RTO: ORDER_REJECT`.** Pakken er på vej tilbage til sælgeren. Når Ekarts sporing viser den som `Delivered` der, viser Peek "Returned to sender". Bed butikken om refundering eller genfremsendelse: se [returneret til afsender](guide:returned-to-sender).

**`PickupCancel`.** Afhentningen hos sælgeren blev annulleret, så pakken kom aldrig ind i Ekarts netværk. Spørg sælgeren, om din ordre stadig er på vej.

**Leveret, men intet er kommet.** Tjek med husstanden, naboer og bygningens sikkerhed eller reception, og giv derefter butikken besked. Se [leveret, men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller beskadiget.** Spørg sælgeren eller den markedsplads, du købte fra: den bestilte Ekart. Se [bortkomne pakker](guide:lost-parcel) og [beskadigede pakker](guide:damaged-parcel).

## Ekart kundeservice og kontakt

Ekarts hjemmeside oplyser intet telefonnummer eller e-mail for modtagere; dens FAQ henviser sælgere til en sag i portalen, som besvares inden for 24 timer. Ved en ordre skal du spørge butikken eller markedspladsen, du købte fra, først: den bestilte Ekart, og refundering eller en ny pakke kommer derfra.

Inden du betaler noget, som en pakke-sms beder om, så læs [fup-sms'er om pakker](guide:delivery-scam-texts).

## Spor en Ekart-pakke med Peek

Indsæt tracking-ID'et i [Peek](/). Med en af bogstavgrupperne ovenfor, efterfulgt af `C`, `P` eller `R`, angiver Peek straks Ekart ("Detected carrier"); "Change" vælger en anden transportør. Med andre bogstaver forrest viser Peek "Checking tracking services…" og spørger Ekarts sporing, om den har ID'et: så snart den viser en scanning, siger Peek "Ekart has this parcel." og følger den der. Har Ekarts sporing endnu intet, spørger Peek sporingstjenester i stedet; for alligevel at få Ekarts egne linjer trykker du på "Change", hvor Ekart står under "Fits this number", og vælger den.

Indsættelse af Ekarts sporingslink (ekartlogistics.com, derefter shipmenttrack og ID'et) virker også: Peek henter ID'et og angiver Ekart uanset bogstaverne. Sendte sælgeren et shiprocket.co-sporingslink i stedet, kan du indsætte det: Peek følger da pakken på [Shiprocket](carrier:shiprocket)s sporingsside, ikke Ekarts. Vælger du Ekart manuelt til andet end fire bogstaver og ti cifre, vises "doesn’t issue numbers like this one".

Oprettet under Ekart viser en pakke "Waiting for Ekart" indtil Ekarts første scanning. To dage efter at Ekart første gang siger, at den ikke kender nummeret, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. En pakke tilføjet uden transportør viser "No tracking history yet". Peek læser Ekarts egen sporing uden konto eller telefonnummer: hver linje med Ekarts ordlyd, koder inklusiv, med nøjagtigt tidspunkt og den by Ekart angiver, nyest først og uden gentagelser. Tider vises i din enheds tidszone; på peektracker.com og i iPhone- og Android-apps slutter historikken med "Times are in your time zone:" og dens navn. Den viser Ekarts forventede leveringsdato, mens pakken er på vej til dig, og fjerner den, når pakken er leveret eller på vej tilbage.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, eller hvert 2. minut fra kl. 6.00 indisk tid den dag Ekart scanner pakken ude til levering, mens Ekarts egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag, mens du har den åben eller notifikationer er slået til); ellers hver time. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker den hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Notifikationer: "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte Ekart eller butikken for dig.

## Spørgsmål om Ekart sporing

### Hvordan sporer jeg min Ekart Logistics-pakke?

Indsæt det 14-tegns tracking-ID fra butikkens forsendelsesmail eller sms i feltet ovenfor i Peek, eller indtast det på ekartlogistics.in (eller indsæt et `ekartlogistics.com/shipmenttrack/…`-link direkte i Peek). Brug tracking-ID'et, ikke butikkens ordrenummer.

### Hvordan ser et Ekart tracking-ID ud?

Et Ekart tracking-ID er 14 tegn: tre bogstaver, derefter `C`, `P` eller `R`, derefter ti cifre — for eksempel `FMPP4829105736` (opdigtet). Peek genkender 17 almindelige præfikser (herunder `FMP`, `DEL`, `MYN`, `MYS`, `SHO` og `SRT`) automatisk og tjekker Ekarts sporing for andre firebogstavspræfikser.

### Hvad betyder InscannedAtDH i Ekart sporing?

`InscannedAtDH` (og `PrimaryDHInscan`) betyder, at pakken blev scannet ind på en Ekart-udleveringshub (DH). På vej til dig er det den lokale hub før `Out For Delivery`; efter en RTO-scanning er det sælgerens hub.

### Hvad betyder undelivered_attempted og RTO i Ekart sporing?

`undelivered_attempted` eller `Unsuccessful` betyder, at udbringningsruten sluttede uden levering (en `Rescheduled to:`-dato viser næste forsøg). `ShipmentRtoConfirmed` eller `Marked RTO: ORDER_REJECT` starter Return to Origin (RTO): pakken returneres til sælgeren, og en senere `Delivered`-scanning betyder, at sælgeren har modtaget den igen.

### Hvad er Ekarts kundeservicenummer ved manglende eller forsinket pakke?

Ekarts hjemmeside offentliggør intet kundeservicenummer eller e-mail for modtagere (dens FAQ dækker sager på sælgerportalen, besvaret inden for 24 timer). Kontakt butikken eller markedspladsen, du bestilte fra, ved forsinkelser, RTO-refunderinger eller erstatning.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – tre nye leveringsforsøg, ombooking før RTO, support til sælgere via sag på portalen, besvaret inden for 24 timer
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – navne, former for tracking-ID'er og hvordan Peek genkender dem, sporingslinks, Ekarts sporing, scanningsformuleringer og koder med faser, RTO, forventet leveringsdato
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprockets sporingslinks
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Parcelforces PB- og AliExpress' HRBC-former, transportører der spørges ved genkendelse, overdragelser
:::
