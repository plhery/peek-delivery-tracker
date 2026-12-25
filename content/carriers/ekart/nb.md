---
title: Ekart sporing: sporings-ID, statuser og RTO forklart
description: Spor en Ekart Logistics-pakke i India: 14-tegns sporings-ID, hva InscannedAtDH, undelivered_attempted og RTO betyr, og hvem du kontakter.
slug: ekart-sporing
published: 2026-12-05
updated: 2026-12-26
---

Spor en Ekart-pakke (eKart Logistics) i India ved å lime inn den 14-tegns sporings-ID-en (tre bokstaver, `C`, `P` eller `R` og ti sifre — som `FMPP…`) i feltet over eller på ekartlogistics.in. Hent sporings-ID-en (ikke butikkens ordrenummer) fra selgerens sendingsmelding. Viser sporingen `InscannedAtDH`, er pakken din på utleveringssenteret før utkjøring; `ShipmentRtoConfirmed` eller `Marked RTO` betyr at den går i retur til selgeren — kontakt butikken eller markedsplassen først, siden Ekart ikke oppgir telefonnummer for mottakere.

## Ekart sporings-ID: slik ser den ut

Peeks kode kjenner igjen Ekarts sporings-ID-er som tre bokstaver, så `C`, `P` eller `R`, så ti sifre: 14 tegn totalt. Med oppdiktede sifre:

| Sporings-ID (oppdiktet) | Hva den er |
| --- | --- |
| `FMPP4829105736` | En av bokstavgruppene Peek knytter til Ekart (listet under), så `C`, `P` eller `R` og ti sifre. Peek angir Ekart ut fra formen alene. |
| `ABCP4829105736` | Andre bokstaver først, samme oppsett. Det kan være Ekarts, men Peek kan ikke avgjøre det ut fra formen alene, så den spør Ekart (se under). |

Bokstavgruppene Peek knytter til Ekart er `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` og `TEL`. Mellomrom og små bokstaver spiller ingen rolle når du limer inn ID-en i Peek. To unntak: en ID som starter med `PB` i dette oppsettet leses som [Parcelforce](carrier:parcelforce)s, den britiske budtjenesten, og en som starter med `HRBC` foreslås ikke som Ekarts fordi den passer en AliExpress-form. Kom pakken din fra en indisk butikk, trykk "Change" og velg Ekart.

Bruk sporings-ID-en, ikke butikkens ordrenummer. Finner du den ikke? Se etter en Ekart-sporingslenke i meldingen fra butikken, eller se [hvordan du finner sporingsnummeret](guide:find-tracking-number).

## Sporingsstatuser hos Ekart forklart

Ekarts sporing viser hver skanning med dato, klokkeslett og by. Noen linjer står på vanlig engelsk, som `Shipment Created`. Andre er en kode etterfulgt av bindestrek og navnet på knutepunktet, som `InscannedAtDH` og deretter knutepunktet. Linjene Peeks kode kjenner fra Ekarts sporing, omtrent i den rekkefølgen en pakke får dem:

| Ekart sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Selgeren har bestilt Ekart. Ekart har ikke pakken ennå. | "Label created" |
| `OutForPickupEvent` | En hentetur fra Ekart er på vei til selgeren. Pakken er fortsatt hos selgeren. | "Label created" |
| `NotPickedEvent` | Hentingen mislyktes: pakken er fortsatt hos selgeren. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart har hentet pakken hos selgeren. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` og neste hub | På vei gjennom Ekarts nettverk, mellom knutepunkter. | "In transit" |
| `Expected` | Knutepunktet pakken er på vei til har fått melding om at den kommer. | "In transit" |
| `Received`, `Received at` og knutepunktet | Ankommet et Ekart-knutepunkt. | "In transit" |
| `InscannedAtFacility` | Skannet inn ved et Ekart-anlegg. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | På leveringsknutepunktet (DH) som dekker området ditt: deretter følger leveringen. | "In transit" |
| `Out For Delivery` | Ute på leveringsrunden i dag. | "Out for delivery" |
| `Delivered` | Levert til deg. Etter en RTO-linje: levert tilbake til selgeren (under). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Levering ble forsøkt, men lyktes ikke. `undelivered_update` kan komme samtidig ved siden av knutepunktet. | "Delivery attempted" |
| `undelivered_unattempted` | Leveringsrunden endte uten et forsøk. | "Delivery attempted" |
| `Unsuccessful` og en årsak, som `Unsuccessful Unable to attempt delivery due to operational issues` eller `Unsuccessful Undelivered. (Rescheduled to: …)` | Dagens leveringsrunde endte uten levering, i ord. En dato etter `Rescheduled to:` er dagen for neste forsøk. En `Unsuccessful`-linje om henting leses ikke på denne måten. | "Delivery attempted" |
| `PickupCancel` | Hentingen ble avbestilt før pakken kom inn i Ekarts nettverk. | "Needs attention" |
| `ShipmentRtoConfirmed` | Returen til selgeren (RTO) er bekreftet: pakken går tilbake. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | I ord, etter leveringsrunder uten levering: pakken er merket for retur til selgeren, med årsaken etter kolonet. Senere linjer gjelder returen. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | På vei tilbake til selgeren. | "Return in progress" |

**RTO.** Peek leser `ShipmentRtoConfirmed`, en `Marked RTO`-linje eller enhver linje med en kode som starter på `Rto` eller `Return` som starten på returen til selgeren: den linjen og hver senere linje gjelder veien tilbake. `InscannedAtDH` betyr da selgerens knutepunkt, ikke ditt, og en senere `Delivered` betyr at pakken nådde selgeren: Peek viser den som "Returned to sender", ikke "Delivered". Mer i [hva sporingsstatuser betyr](guide:tracking-statuses).

## Hvordan Ekart leverer i India

Peeks kode kjenner Ekart bare i India. Linjene over viser ruten: henting hos selgeren, Ekarts knutepunkter, utleveringssenteret i nærheten av deg og deretter leveringsrunden. Peek overfører ikke Ekart-pakker til noen annen transportør.

Ifølge Ekarts FAQ for selgere avhenger leveringstiden av postnummeret (pincode) der pakken hentes hos selgeren, og etter en mislykket levering prøver Ekart tre ganger til. Selgeren kan endre leveringsdagen hvis kunden ber om det, så lenge pakken ikke er merket RTO. Vil du ha en annen dag, spør butikken som bestilte Ekart. Se [mislykket levering](guide:missed-delivery).

## Ekart sporing oppdateres ikke, RTO eller ikke levert

**Står fast på `Shipment Created` eller `Pickup Requested`.** Selgeren har bestilt Ekart, men ikke levert fra seg pakken ennå. `NotPickedEvent` betyr at en henting mislyktes. Spør selgeren når den blir sendt.

**Ingen ny skanning på flere dager.** Når en pakke som er bestilt, hentet eller underveis, ikke har fått noen ny skanning på fire dager, markerer Peek den med dagen for den skanningen: "No tracking update since Mon 12 Oct". Spør butikken hva som holder den tilbake. Se [hvorfor sporing slutter å oppdateres](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` eller `Unsuccessful`.** Levering fant ikke sted; `Rescheduled to:` gir dagen Ekart planlegger å prøve igjen. Sporingens neste linjer viser om pakken går ut igjen eller snur tilbake. Sjekk at butikken har riktig adresse og telefonnummer til deg.

**`ShipmentRtoConfirmed` eller `Marked RTO: ORDER_REJECT`.** Pakken går tilbake til selgeren. Så snart Ekarts sporing viser den som `Delivered` der, viser Peek "Returned to sender". Be butikken om refusjon eller ny sending: se [returnert til avsender](guide:returned-to-sender).

**`PickupCancel`.** Hentingen hos selgeren ble avbestilt, så pakken kom aldri inn i Ekarts nettverk. Spør selgeren om bestillingen din fortsatt kommer.

**Levert, men ingenting kom.** Sjekk med husstanden, naboer og bygningens vakthold eller resepsjon, og meld deretter fra til butikken. Se [levert, men ikke mottatt](guide:delivered-not-received).

**Tapt eller skadet.** Spør selgeren eller markedsplassen du kjøpte fra: den bestilte Ekart. Se [tapte pakker](guide:lost-parcel) og [skadede pakker](guide:damaged-parcel).

## Ekart kundeservice og kontakt

Ekarts nettsted oppgir intet telefonnummer eller e-post for mottakere; dets FAQ viser selgere til en sak i portalen som besvares innen 24 timer. For en bestilling, kontakt butikken eller markedsplassen du kjøpte fra først: den bestilte Ekart, og refusjon eller en ny pakke kommer derfra.

Før du betaler noe en pakke-SMS ber om, les [svindel-SMS om leveringer](guide:delivery-scam-texts).

## Spor en Ekart-pakke med Peek

Lim inn sporings-ID-en i [Peek](/). Med en av bokstavgruppene over, så `C`, `P` eller `R`, angir Peek Ekart med én gang ("Detected carrier"); "Change" velger en annen transportør. Med andre bokstaver foran viser Peek "Checking tracking services…" og spør Ekarts sporing om den har ID-en: så snart den viser en skanning, sier Peek "Ekart has this parcel." og følger den der. Har Ekarts sporing ingenting for den ennå, spør Peek sporingstjenester i stedet; for likevel å få Ekarts egne linjer trykker du "Change", der Ekart står under "Fits this number", og velger den.

Å lime inn Ekarts sporingslenke (ekartlogistics.com, deretter shipmenttrack og ID-en) fungerer også: Peek henter ID-en derfra og angir Ekart uansett bokstaver. Sendte selgeren en shiprocket.co-sporingslenke i stedet, kan du lime inn den: Peek følger da pakken på [Shiprocket](carrier:shiprocket)s sporingsside, ikke Ekarts. Velger du Ekart manuelt for noe annet enn fire bokstaver og ti sifre, vises "doesn’t issue numbers like this one".

Registrert under Ekart viser en pakke "Waiting for Ekart" frem til Ekarts første skanning. To dager etter at Ekart første gang sier at den ikke kjenner nummeret, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. En pakke lagt til uten transportør viser "No tracking history yet". Peek leser Ekarts egen sporing uten konto eller telefonnummer: hver linje med Ekarts ord, koder inkludert, med nøyaktig tid og byen Ekart oppgir, nyest først og uten gjentakelser. Tider vises i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene avsluttes historikken med "Times are in your time zone:" og navnet dens. Den viser Ekarts forventede leveringsdato mens pakken er på vei til deg, og fjerner den når pakken er levert eller på vei tilbake.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, eller hvert 2. minutt fra kl. 06.00 indisk tid den dagen Ekart skanner pakken som ute til levering, så lenge Ekarts egen sporing svarer (kun via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen mens du har den åpen eller varsler er på); ellers hver time. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Etter to dager uten nytt (12 timer mens pakken fortsatt viser "Label created" eller "Received by carrier") sjekker den hver time, og hver 6. time etter sju dager uten nytt ved "Label created". Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Varsler: "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte Ekart eller butikken for deg.

## Spørsmål om Ekart-sporing

### Hvordan sporer jeg Ekart Logistics-pakken min?

Lim inn den 14-tegns sporings-ID-en fra butikkens sendings-e-post eller SMS i feltet over i Peek, eller skriv den inn på ekartlogistics.in (eller lim inn en `ekartlogistics.com/shipmenttrack/…`-lenke direkte i Peek). Bruk sporings-ID-en, ikke butikkens ordrenummer.

### Hvordan ser en Ekart sporings-ID ut?

En Ekart sporings-ID er 14 tegn: tre bokstaver, så `C`, `P` eller `R`, så ti sifre — for eksempel `FMPP4829105736` (oppdiktet). Peek gjenkjenner 17 vanlige prefikser (inkludert `FMP`, `DEL`, `MYN`, `MYS`, `SHO` og `SRT`) automatisk og sjekker Ekarts sporing for andre firebokstavsprefikser.

### Hva betyr InscannedAtDH i Ekart-sporing?

`InscannedAtDH` (og `PrimaryDHInscan`) betyr at pakken ble skannet inn på et av Ekarts leveringsknutepunkter (DH). På vei til deg er det det lokale knutepunktet før `Out For Delivery`; etter en RTO-skanning er det selgerens knutepunkt.

### Hva betyr undelivered_attempted og RTO i Ekart-sporing?

`undelivered_attempted` eller `Unsuccessful` betyr at leveringsrunden endte uten levering (en `Rescheduled to:`-dato viser neste forsøk). `ShipmentRtoConfirmed` eller `Marked RTO: ORDER_REJECT` starter Return to Origin (RTO): pakken returneres til selgeren, og en senere `Delivered`-skanning betyr at selgeren har mottatt den tilbake.

### Hva er Ekarts kundeservicenummer for en savnet eller forsinket pakke?

Ekarts nettsted oppgir intet telefonnummer eller e-post for kundeservice til mottakere (dets FAQ dekker saker i selgerportalen, besvart innen 24 timer). Kontakt butikken eller markedsplassen du bestilte fra for forsinkelser, RTO-refusjoner eller erstatninger.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – tre nye leveringsforsøk, ny leveringsdag før RTO, støtte for selgere via en sak i portalen, besvart innen 24 timer
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – navn, sporings-ID-former og hvordan Peek gjenkjenner dem, sporingslenker, Ekarts sporing, skanningsordlyd og koder med stadier, RTO, forventet leveringsdato
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprockets sporingslenker
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Parcelforces PB- og AliExpress' HRBC-former, transportører som spørres ved gjenkjenning, overleveringer
:::
