---
title: Urmărire Ekart: coduri, statusuri și RTO explicate
description: Urmărește un colet Ekart Logistics în India: format ID de 14 caractere, ce înseamnă InscannedAtDH, undelivered_attempted și RTO și contact.
slug: ekart-urmarire-colet
published: 2026-12-05
updated: 2026-12-26
---

Urmărește un colet Ekart (eKart Logistics) în India lipind ID-ul de urmărire de 14 caractere (trei litere, `C`, `P` sau `R` și zece cifre — precum `FMPP…`) în caseta de mai sus sau pe ekartlogistics.in. Folosește ID-ul de urmărire (nu numărul de comandă al magazinului) din mesajul de expediere al vânzătorului. Dacă urmărirea arată `InscannedAtDH`, coletul tău este la hubul de livrare înainte să iasă pe traseu; `ShipmentRtoConfirmed` sau `Marked RTO` înseamnă retur la vânzător — contactează mai întâi magazinul sau platforma, deoarece Ekart nu publică un număr de telefon pentru destinatari.

## ID-ul de urmărire Ekart: cum arată

Codul Peek recunoaște ID-urile de urmărire Ekart ca trei litere, apoi `C`, `P` sau `R`, apoi zece cifre: 14 caractere în total. Cu cifre inventate:

| ID de urmărire (inventat) | Ce este |
| --- | --- |
| `FMPP4829105736` | Unul dintre grupurile de litere asociate de Peek cu Ekart (enumerate mai jos), apoi `C`, `P` sau `R` și zece cifre. Peek identifică Ekart doar după formă. |
| `ABCP4829105736` | Alte litere la început, aceeași structură. Poate aparține Ekart, dar Peek nu poate spune doar din formă, așa că întreabă Ekart (vezi mai jos). |

Grupurile de litere pe care Peek le asociază cu Ekart sunt `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` și `TEL`. Spațiile și literele mici nu contează când lipești ID-ul în Peek. Două excepții: un ID care începe cu `PB` în această structură este citit drept [Parcelforce](carrier:parcelforce), curierul britanic, iar unul care începe cu `HRBC` nu este propus drept Ekart, deoarece se potrivește unei forme AliExpress. Dacă coletul tău vine dintr-un magazin indian, apasă "Change" și alege Ekart.

Folosește ID-ul de urmărire, nu numărul de comandă al magazinului. Nu îl găsești? Caută un link de urmărire Ekart în mesajul magazinului sau consultă [cum găsești numărul de urmărire](guide:find-tracking-number).

## Statusurile de urmărire Ekart explicate

Sistemul Ekart listează fiecare scanare cu dată, oră și oraș. Unele linii sunt în engleză simplă, cum ar fi `Shipment Created`. Altele sunt un cod urmat de o cratimă și numele hubului, precum `InscannedAtDH` și apoi hubul. Liniile pe care codul Peek le cunoaște din sistemul Ekart, aproximativ în ordinea în care le primește un colet:

| Ce scrie Ekart | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Vânzătorul a comandat Ekart. Ekart nu are încă coletul. | "Label created" |
| `OutForPickupEvent` | O cursă de ridicare Ekart este pe drum spre vânzător. Coletul este încă la vânzător. | "Label created" |
| `NotPickedEvent` | Ridicarea a eșuat: coletul este încă la vânzător. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart a ridicat coletul de la vânzător. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` și următorul hub | Se deplasează prin rețeaua Ekart, între huburi. | "In transit" |
| `Expected` | Hubul către care se îndreaptă a fost anunțat că sosește. | "In transit" |
| `Received`, `Received at` și hubul | A sosit la un hub Ekart. | "In transit" |
| `InscannedAtFacility` | Scanat la intrarea într-o unitate Ekart. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | La hubul de livrare (DH) care deservește zona ta: urmează livrarea. | "In transit" |
| `Out For Delivery` | Pe traseul de livrare astăzi. | "Out for delivery" |
| `Delivered` | Livrat ție. După o linie RTO: livrat înapoi vânzătorului (mai jos). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | S-a încercat o livrare, fără succes. `undelivered_update` poate apărea în același moment, lângă hub. | "Delivery attempted" |
| `undelivered_unattempted` | Cursa de livrare s-a încheiat fără o încercare. | "Delivery attempted" |
| `Unsuccessful` și un motiv, precum `Unsuccessful Unable to attempt delivery due to operational issues` sau `Unsuccessful Undelivered. (Rescheduled to: …)` | Cursa de livrare a zilei s-a încheiat fără livrare, exprimat în cuvinte. O dată după `Rescheduled to:` este ziua următoarei încercări. O linie `Unsuccessful` despre ridicare nu este citită astfel. | "Delivery attempted" |
| `PickupCancel` | Ridicarea a fost anulată înainte ca coletul să intre în rețeaua Ekart. | "Needs attention" |
| `ShipmentRtoConfirmed` | Returul către vânzător (RTO) este confirmat: coletul se întoarce. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | În cuvinte, după curse fără livrare: coletul este marcat pentru retur la vânzător, cu motivul după două puncte. Liniile următoare arată drumul înapoi. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Pe drum înapoi către vânzător. | "Return in progress" |

**RTO.** Peek citește `ShipmentRtoConfirmed`, o linie `Marked RTO` sau orice linie al cărei cod începe cu `Rto` ori `Return` drept începutul returului la vânzător: acea linie și fiecare linie ulterioară sunt pe drumul de întoarcere. `InscannedAtDH` înseamnă atunci hubul vânzătorului, nu al tău, iar un `Delivered` ulterior înseamnă că coletul a ajuns la vânzător: Peek îl afișează ca "Returned to sender", nu "Delivered". Mai multe în [ce înseamnă statusurile de urmărire](guide:tracking-statuses).

## Cum livrează Ekart în India

Codul Peek cunoaște Ekart doar în India. Liniile de mai sus trasează ruta: ridicare de la vânzător, huburile Ekart, hubul de livrare de lângă tine, apoi cursa de livrare. Peek nu predă coletele Ekart niciunui alt curier.

Potrivit paginii FAQ a Ekart pentru vânzători, timpul de livrare depinde de codul poștal (pincode) de unde este ridicat coletul de la vânzător, iar după o livrare nereușită Ekart mai încearcă de trei ori. Vânzătorul poate reprograma livrarea la cererea clientului, cât timp coletul nu este marcat RTO. Dacă vrei altă zi, întreabă magazinul care a comandat Ekart. Vezi [livrare ratată](guide:missed-delivery).

## Urmărire Ekart blocată, RTO sau colet nelivrat

**Blocat pe `Shipment Created` sau `Pickup Requested`.** Vânzătorul a comandat Ekart, dar nu a predat încă coletul. `NotPickedEvent` înseamnă o ridicare eșuată. Întreabă vânzătorul când va fi expediat.

**Fără scanare nouă de câteva zile.** Când un colet comandat, ridicat sau în tranzit nu are nicio scanare nouă timp de patru zile, Peek îl marchează cu ziua acelei scanări: "No tracking update since Mon 12 Oct". Întreabă magazinul ce îl reține. Vezi [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` sau `Unsuccessful`.** Livrarea nu a avut loc; `Rescheduled to:` indică ziua în care Ekart plănuiește o nouă încercare. Următoarele linii ale sistemului arată dacă coletul iese din nou sau se întoarce. Asigură-te că magazinul are adresa și numărul tău de telefon corecte.

**`ShipmentRtoConfirmed` sau `Marked RTO: ORDER_REJECT`.** Coletul se întoarce la vânzător. Odată ce sistemul Ekart îl arată `Delivered` acolo, Peek afișează "Returned to sender". Cere magazinului o rambursare sau o reexpediere: vezi [returnat la expeditor](guide:returned-to-sender).

**`PickupCancel`.** Ridicarea de la vânzător a fost anulată, astfel că coletul nu a intrat niciodată în rețeaua Ekart. Întreabă vânzătorul dacă comanda ta mai vine.

**Livrat, dar nu a ajuns nimic.** Verifică cu membrii gospodăriei, vecinii și paza sau recepția clădirii, apoi anunță magazinul. Vezi [livrat, dar neprimit](guide:delivered-not-received).

**Pierdut sau deteriorat.** Întreabă vânzătorul sau platforma de unde ai cumpărat: ei au comandat Ekart. Vezi [colete pierdute](guide:lost-parcel) și [colete deteriorate](guide:damaged-parcel).

## Relații clienți și contact Ekart

Site-ul Ekart nu publică număr de telefon sau e-mail pentru destinatari; pagina sa FAQ trimite vânzătorii către un tichet pe portal, la care se răspunde în 24 de ore. Pentru o comandă, întreabă mai întâi magazinul sau platforma de unde ai cumpărat: ei au comandat Ekart, iar o rambursare sau un colet nou vine de la ei.

Înainte să plătești ceva cerut printr-un SMS despre un colet, citește [SMS-uri false de livrare](guide:delivery-scam-texts).

## Urmărește un colet Ekart cu Peek

Lipește ID-ul de urmărire în [Peek](/). Cu unul dintre grupurile de litere de mai sus, urmat de `C`, `P` sau `R`, Peek numește Ekart imediat ("Detected carrier"); "Change" alege alt curier. Cu alte litere la început, Peek afișează "Checking tracking services…" și întreabă sistemul Ekart dacă are ID-ul: odată ce apare o scanare, Peek afișează "Ekart has this parcel." și îl urmărește acolo. Dacă sistemul Ekart nu are nimic încă, Peek întreabă în schimb serviciile de urmărire; pentru a primi totuși liniile proprii ale Ekart, apasă "Change", unde Ekart se află sub "Fits this number", și alege-l.

Lipirea linkului de urmărire Ekart (ekartlogistics.com, apoi shipmenttrack și ID-ul) funcționează și ea: Peek extrage ID-ul și numește Ekart indiferent de litere. Dacă vânzătorul a trimis în schimb un link de urmărire shiprocket.co, îl poți lipi pe acela: Peek urmărește atunci coletul pe pagina de urmărire [Shiprocket](carrier:shiprocket), nu pe cea Ekart. Alegerea manuală a Ekart pentru altceva decât patru litere și zece cifre afișează "doesn’t issue numbers like this one".

Încadrat la Ekart, un colet afișează "Waiting for Ekart" până la prima scanare Ekart. La două zile după ce Ekart spune prima dată că nu cunoaște numărul, Peek anunță acest lucru și adaugă că un colet din străinătate poate apărea abia după câteva zile. Un colet adăugat fără curier afișează "No tracking history yet". Peek citește sistemul propriu Ekart fără cont sau număr de telefon: fiecare linie în cuvintele Ekart, coduri incluse, cu ora exactă și orașul oferit de Ekart, cele mai noi primele și fără repetări. Orele sunt afișate în fusul orar al dispozitivului tău; pe peektracker.com și în aplicațiile de iPhone și Android, istoricul se încheie cu "Times are in your time zone:" și numele acestuia. Afișează data estimată de livrare a Ekart cât timp coletul este pe drum spre tine și o elimină odată ce este livrat sau se întoarce.

Cât timp ai coletul deschis, sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute, sau la fiecare 2 minute de la 6:00 ora Indiei în ziua în care Ekart scanează coletul pentru livrare, cât timp sistemul propriu Ekart răspunde (doar prin servicii de urmărire, la fiecare oră, la fiecare 3 ore după o zi liniștită și până la fiecare 15 minute în acea zi cât timp îl ai deschis sau notificările sunt pornite); altfel la fiecare oră. În ziua livrării, după câteva ore fără noutăți, Peek verifică mai rar. După două zile fără noutăți (12 ore cât timp coletul arată încă "Label created" sau "Received by carrier"), verifică la fiecare oră, și la fiecare 6 ore după șapte zile fără noutăți la "Label created". Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Notificări: "Every scan", "Important steps" sau "Delivery only". Peek nu poate contacta Ekart sau magazinul în locul tău.

## Întrebări despre urmărirea Ekart

### Cum îmi urmăresc coletul Ekart Logistics?

Lipește ID-ul de urmărire de 14 caractere din e-mailul sau SMS-ul de expediere al magazinului în caseta de mai sus din Peek sau introdu-l pe ekartlogistics.in (ori lipește direct în Peek un link `ekartlogistics.com/shipmenttrack/…`). Folosește ID-ul de urmărire, nu numărul de comandă al magazinului.

### Cum arată un ID de urmărire Ekart?

Un ID de urmărire Ekart are 14 caractere: trei litere, apoi `C`, `P` sau `R`, apoi zece cifre — de exemplu `FMPP4829105736` (inventat). Peek recunoaște automat 17 prefixe frecvente (inclusiv `FMP`, `DEL`, `MYN`, `MYS`, `SHO` și `SRT`) și verifică sistemul Ekart pentru alte prefixe de patru litere.

### Ce înseamnă InscannedAtDH în urmărirea Ekart?

`InscannedAtDH` (și `PrimaryDHInscan`) înseamnă că coletul a fost scanat la un hub de livrare (DH) Ekart. Pe drum spre tine, este hubul local înainte de `Out For Delivery`; după o scanare RTO, este hubul vânzătorului.

### Ce înseamnă undelivered_attempted și RTO în urmărirea Ekart?

`undelivered_attempted` sau `Unsuccessful` înseamnă că tura de livrare s-a încheiat fără livrare (o dată după `Rescheduled to:` arată următoarea încercare). `ShipmentRtoConfirmed` sau `Marked RTO: ORDER_REJECT` pornește Return to Origin (RTO): coletul se întoarce la vânzător, iar o scanare ulterioară `Delivered` înseamnă că vânzătorul l-a primit înapoi.

### Care este numărul de relații clienți Ekart pentru un colet lipsă sau întârziat?

Site-ul Ekart nu publică un număr de telefon sau un e-mail de suport pentru destinatari (FAQ-ul său acoperă tichetele de pe portalul vânzătorilor, cu răspuns în 24 de ore). Contactează magazinul sau platforma de unde ai comandat pentru întârzieri, rambursări RTO sau înlocuiri.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – trei noi încercări de livrare, reprogramare înainte de RTO, suport pentru vânzători printr-un tichet pe portal, cu răspuns în 24 de ore
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – denumiri, forme de ID-uri de urmărire și cum le detectează Peek, linkuri de urmărire, sistemul Ekart, formulări și coduri de scanare cu etapele lor, RTO, data estimată de livrare
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – linkuri de urmărire Shiprocket
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formele PB ale Parcelforce și HRBC ale AliExpress, curierii întrebați la recunoaștere, predări
:::
