---
title: Ekart pakket volgen: tracking-ID's, statussen en RTO
description: Volg een Ekart Logistics-pakket in India: formaat van de 14-tekens tracking-ID, betekenis van InscannedAtDH, undelivered_attempted en RTO, en contact.
slug: ekart-pakket-volgen
published: 2026-12-05
updated: 2026-12-26
---

Volg een Ekart-pakket (eKart Logistics) in India door de 14-tekens tracking-ID (drie letters, `C`, `P` of `R` en tien cijfers — zoals `FMPP…`) in het vak hierboven te plakken of op ekartlogistics.in. Haal de tracking-ID (niet het bestelnummer van de winkel) uit het verzendbericht van de verkoper. Toont de tracking `InscannedAtDH`, dan is je pakket bij het bezorgcentrum voordat het op bezorging gaat; `ShipmentRtoConfirmed` of `Marked RTO` betekent dat het teruggaat naar de verkoper — neem eerst contact op met de winkel of marktplaats, want Ekart vermeldt geen telefoonnummer voor ontvangers.

## Ekart tracking-ID: hoe die eruitziet

De code van Peek herkent tracking-ID's van Ekart als drie letters, dan `C`, `P` of `R`, dan tien cijfers: 14 tekens in totaal. Met verzonnen cijfers:

| Tracking-ID (verzonnen) | Wat het is |
| --- | --- |
| `FMPP4829105736` | Een van de lettergroepen die Peek aan Ekart koppelt (hieronder opgesomd), dan `C`, `P` of `R` en tien cijfers. Peek noemt Ekart puur op basis van de vorm. |
| `ABCP4829105736` | Andere letters vooraan, zelfde opbouw. Het kan van Ekart zijn, maar Peek kan dat niet alleen aan de vorm zien, dus vraagt het Ekart (zie hieronder). |

De lettergroepen die Peek aan Ekart koppelt zijn `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` en `TEL`. Spaties en kleine letters maken niet uit als je de ID in Peek plakt. Twee uitzonderingen: een ID die met `PB` begint in dit formaat wordt gelezen als die van [Parcelforce](carrier:parcelforce), de Britse koerier, en een die met `HRBC` begint wordt niet als Ekart aangeboden omdat die bij een AliExpress-vorm past. Kwam je pakket van een Indiase winkel, druk dan op "Change" en kies Ekart.

Gebruik de tracking-ID, niet het bestelnummer van de winkel. Kun je die niet vinden? Zoek een Ekart-trackinglink in het bericht van de winkel of zie [hoe je je trackingnummer vindt](guide:find-tracking-number).

## Ekart-trackingstatussen uitgelegd

De tracker van Ekart toont bij elke scan een datum, een tijd en een stad. Sommige regels zijn gewoon Engels, zoals `Shipment Created`. Andere zijn een code gevolgd door een streepje en de naam van de hub, zoals `InscannedAtDH` en daarna de hub. De regels die de code van Peek herkent van de Ekart-tracker, grofweg in de volgorde waarin een pakket ze krijgt:

| Ekart meldt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | De verkoper heeft Ekart geboekt. Ekart heeft het pakket nog niet. | "Label created" |
| `OutForPickupEvent` | Een ophaalrit van Ekart is onderweg naar de verkoper. Het pakket is nog bij de verkoper. | "Label created" |
| `NotPickedEvent` | De ophaling mislukte: het pakket is nog bij de verkoper. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart heeft het pakket bij de verkoper opgehaald. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` en de volgende hub | Onderweg door het netwerk van Ekart, tussen hubs. | "In transit" |
| `Expected` | De hub waar het naartoe gaat heeft bericht gekregen dat het eraan komt. | "In transit" |
| `Received`, `Received at` en de hub | Aangekomen bij een Ekart-hub. | "In transit" |
| `InscannedAtFacility` | Ingescand op een Ekart-vestiging. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | Bij de bezorghub (DH) voor jouw regio: bezorging volgt als volgende stap. | "In transit" |
| `Out For Delivery` | Vandaag mee met de bezorgrit. | "Out for delivery" |
| `Delivered` | Bij jou bezorgd. Na een RTO-regel: terugbezorgd bij de verkoper (hieronder). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Er is een bezorgpoging gedaan zonder succes. `undelivered_update` kan op hetzelfde moment naast de hub verschijnen. | "Delivery attempted" |
| `undelivered_unattempted` | De bezorgrit eindigde zonder poging. | "Delivery attempted" |
| `Unsuccessful` en een reden, zoals `Unsuccessful Unable to attempt delivery due to operational issues` of `Unsuccessful Undelivered. (Rescheduled to: …)` | De bezorgrit van die dag eindigde zonder levering, in woorden. Een datum na `Rescheduled to:` is de dag van de volgende poging. Een `Unsuccessful`-regel over ophalen wordt niet zo gelezen. | "Delivery attempted" |
| `PickupCancel` | De ophaling is geannuleerd voordat het pakket het netwerk van Ekart binnenkwam. | "Needs attention" |
| `ShipmentRtoConfirmed` | De retour naar de verkoper (RTO) is bevestigd: het pakket gaat terug. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | In woorden, na bezorgritten zonder levering: het pakket is gemarkeerd voor retour naar de verkoper, met de reden na de dubbele punt. Latere regels zijn de terugweg. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Op weg terug naar de verkoper. | "Return in progress" |

**RTO.** Peek leest `ShipmentRtoConfirmed`, een regel met `Marked RTO` of elke regel waarvan de code begint met `Rto` of `Return` als het begin van de retour naar de verkoper: die regel en elke latere regel horen bij de terugweg. `InscannedAtDH` betekent dan de hub van de verkoper, niet de jouwe, en een latere `Delivered` betekent dat het pakket de verkoper bereikte: Peek toont het als "Returned to sender", niet "Delivered". Meer in [wat trackingstatussen betekenen](guide:tracking-statuses).

## Hoe Ekart bezorgt in India

De code van Peek kent Ekart alleen in India. De regels hierboven schetsen de route: ophalen bij de verkoper, hubs van Ekart, het bezorgcentrum bij jou in de buurt en daarna de bezorgrit. Peek draagt Ekart-pakketten aan geen enkele andere vervoerder over.

Volgens Ekarts FAQ voor verkopers hangt de levertijd af van de postcode (pincode) waar het pakket bij de verkoper wordt opgehaald, en doet Ekart na een mislukte bezorging nog drie pogingen. De verkoper kan de bezorging op verzoek van de klant verzetten zolang het pakket niet als RTO is gemarkeerd. Wil je een andere dag, vraag dat dan aan de winkel die Ekart boekte. Zie [bezorging gemist](guide:missed-delivery).

## Ekart-tracking werkt niet bij, RTO of niet bezorgd

**Blijft hangen op `Shipment Created` of `Pickup Requested`.** De verkoper heeft Ekart geboekt maar het pakket nog niet overgedragen. `NotPickedEvent` betekent dat ophalen mislukte. Vraag de verkoper wanneer het wordt verzonden.

**Dagenlang geen nieuwe scan.** Als een pakket dat is geboekt, opgehaald of onderweg is vier dagen geen nieuwe scan heeft gehad, markeert Peek het met de dag van die scan: "No tracking update since Mon 12 Oct". Vraag de winkel wat de vertraging veroorzaakt. Zie [waarom tracking niet meer bijwerkt](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` of `Unsuccessful`.** Bezorging vond niet plaats; `Rescheduled to:` geeft de dag waarop Ekart het opnieuw wil proberen. De volgende regels van de tracker laten zien of het pakket opnieuw op bezorging gaat of terugkeert. Controleer of de winkel je juiste adres en telefoonnummer heeft.

**`ShipmentRtoConfirmed` of `Marked RTO: ORDER_REJECT`.** Het pakket gaat terug naar de verkoper. Zodra de tracker van Ekart het daar als `Delivered` toont, laat Peek "Returned to sender" zien. Vraag de winkel om terugbetaling of opnieuw verzenden: zie [teruggestuurd naar afzender](guide:returned-to-sender).

**`PickupCancel`.** Het ophalen bij de verkoper werd geannuleerd, dus het pakket is nooit het netwerk van Ekart binnengekomen. Vraag de verkoper of je bestelling nog komt.

**Bezorgd, maar niets ontvangen.** Vraag rond bij huisgenoten, buren en de beveiliging of receptie van je gebouw, en meld het daarna bij de winkel. Zie [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Zoekgeraakt of beschadigd.** Vraag de verkoper of de marktplaats waar je kocht: die heeft Ekart geboekt. Zie [zoekgeraakte pakketten](guide:lost-parcel) en [beschadigde pakketten](guide:damaged-parcel).

## Klantenservice en contact van Ekart

De website van Ekart vermeldt geen telefoonnummer of e-mailadres voor ontvangers; de FAQ verwijst verkopers naar een ticket op het portaal, beantwoord binnen 24 uur. Vraag voor een bestelling eerst de winkel of marktplaats waar je kocht: die heeft Ekart geboekt en een terugbetaling of vervangend pakket komt van daar.

Lees, voordat je iets betaalt waar een pakket-sms om vraagt, [nep-sms'jes over pakketten](guide:delivery-scam-texts).

## Een Ekart-pakket volgen met Peek

Plak de tracking-ID in [Peek](/). Met een van de lettergroepen hierboven, gevolgd door `C`, `P` of `R`, noemt Peek Ekart direct ("Detected carrier"); met "Change" kies je een andere vervoerder. Met andere letters vooraan toont Peek "Checking tracking services…" en vraagt de tracker van Ekart of die de ID kent: zodra die een scan toont, meldt Peek "Ekart has this parcel." en volgt het pakket daar. Heeft de tracker van Ekart er nog niets voor, dan vraagt Peek in plaats daarvan trackingdiensten; om toch Ekarts eigen regels te krijgen druk je op "Change", waar Ekart onder "Fits this number" staat, en kies je die.

Een Ekart-trackinglink plakken (ekartlogistics.com, dan shipmenttrack en de ID) werkt ook: Peek haalt de ID eruit en kiest Ekart, ongeacht de letters. Stuurde de verkoper in plaats daarvan een shiprocket.co-trackinglink, dan kun je die plakken: Peek volgt het pakket dan op de trackingpagina van [Shiprocket](carrier:shiprocket), niet die van Ekart. Ekart handmatig kiezen voor iets anders dan vier letters en tien cijfers toont "doesn’t issue numbers like this one".

Onder Ekart geplaatst toont een pakket "Waiting for Ekart" tot de eerste scan van Ekart. Twee dagen nadat Ekart voor het eerst meldt het nummer niet te kennen, laat Peek weten dat het nog onbekend is en dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. Een pakket toegevoegd zonder vervoerder toont "No tracking history yet". Peek leest de eigen tracker van Ekart, zonder account of telefoonnummer: elke regel in Ekarts woorden, codes inbegrepen, met exacte tijd en de stad die Ekart opgeeft, nieuwste eerst en zonder dubbele regels. Tijden worden getoond in de tijdzone van jouw apparaat; op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan. Het toont Ekarts verwachte bezorgdatum terwijl het pakket naar je onderweg is, en haalt die weg zodra het bezorgd is of teruggaat.

Zolang je het pakket open hebt, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, of elke 2 minuten vanaf 6:00 Indiase tijd op de dag waarop Ekart het pakket uitscant voor bezorging, zolang Ekarts eigen tracker antwoordt (alleen via trackingdiensten elk uur, elke 3 uur na een stille dag en tot elke 15 minuten op die dag terwijl je het open hebt of meldingen aan staan); anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Na twee dagen zonder nieuws (12 uur zolang het pakket nog op "Label created" of "Received by carrier" staat) controleert het elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Meldingen: "Every scan", "Important steps" of "Delivery only". Peek kan geen contact opnemen met Ekart of de winkel namens jou.

## Vragen over Ekart-tracking

### Hoe volg ik mijn Ekart Logistics-pakket?

Plak de 14-tekens tracking-ID uit de verzendmail of sms van de winkel in het vak hierboven in Peek, of voer die in op ekartlogistics.in (of plak een `ekartlogistics.com/shipmenttrack/…`-link rechtstreeks in Peek). Gebruik de tracking-ID, niet het bestelnummer van de winkel.

### Hoe ziet een Ekart tracking-ID eruit?

Een Ekart tracking-ID bestaat uit 14 tekens: drie letters, dan `C`, `P` of `R`, dan tien cijfers — bijvoorbeeld `FMPP4829105736` (verzonnen). Peek herkent 17 veelvoorkomende voorvoegsels (waaronder `FMP`, `DEL`, `MYN`, `MYS`, `SHO` en `SRT`) automatisch en controleert Ekarts tracker voor andere vierletterige voorvoegsels.

### Wat betekent InscannedAtDH bij Ekart-tracking?

`InscannedAtDH` (en `PrimaryDHInscan`) betekent dat het pakket is ingescand op een Ekart-bezorghub (DH). Op weg naar jou is dat de lokale hub vóór `Out For Delivery`; na een RTO-scan is dat de hub van de verkoper.

### Wat betekenen undelivered_attempted en RTO bij Ekart-tracking?

`undelivered_attempted` of `Unsuccessful` betekent dat de bezorgrit eindigde zonder levering (een datum bij `Rescheduled to:` geeft de volgende poging aan). `ShipmentRtoConfirmed` of `Marked RTO: ORDER_REJECT` start Return to Origin (RTO): het pakket gaat terug naar de verkoper en een latere scan `Delivered` betekent dat de verkoper het weer heeft ontvangen.

### Wat is het klantenservicenummer van Ekart voor een vermist of vertraagd pakket?

De website van Ekart publiceert geen telefoonnummer of e-mailadres voor klantenservice voor ontvangers (de FAQ behandelt tickets op het verkopersportaal, beantwoord binnen 24 uur). Neem contact op met de winkel of marktplaats waar je bestelde voor vertragingen, RTO-terugbetalingen of vervanging.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – drie nieuwe bezorgpogingen, verzetten vóór RTO, ondersteuning voor verkopers via een ticket op het portaal, beantwoord binnen 24 uur
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – namen, vormen van tracking-ID's en hoe Peek ze herkent, trackinglinks, Ekarts tracker, scanformuleringen en codes met fasen, RTO, verwachte bezorgdatum
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – trackinglinks van Shiprocket
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vormen PB van Parcelforce en HRBC van AliExpress, vervoerders die bij herkenning worden gevraagd, overdrachten
:::
