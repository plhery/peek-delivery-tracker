---
title: Urmărire colet Paack: număr comandă, cod poștal, intervale
description: Urmărește un colet Paack cu numărul comenzii și codul poștal: intervale de livrare, semnificația statusurilor, PaackGo Points, numere Evri PK și Colis Privé.
slug: paack-urmarire-colet
published: 2026-12-04
updated: 2026-12-04
---

Paack este un curier de livrare pe ultimul kilometru pentru magazinele online. Împreună cu Colis Privé, care preia treptat marca Paack începând din ianuarie 2027, este prezent în Spania, Portugalia, Franța, Belgia și Luxemburg. Urmărește coletul și verifică ziua și intervalul orar estimate de livrare introducând atât numărul comenzii (sau codul de bare de pe etichetă), cât și codul poștal de livrare pe pagina de urmărire Paack, sau lipește numărul în caseta de mai sus și alege Paack.

## Număr de urmărire Paack: unde îl găsești

Pagina de urmărire Paack cere numărul comenzii, sau numărul codului de bare de pe eticheta coletului, împreună cu codul poștal de livrare. Majoritatea numerelor Paack sunt numerele de comandă proprii ale magazinului sau codurile de bare de pe etichetă, așa că nu au o formă fixă: caută în mesajele magazinului despre comandă și expediere sau pe etichetă. Nu ai numărul? Întreabă magazinul sau vezi [cum să găsești numărul de urmărire](guide:find-tracking-number).

Fără o formă fixă, un număr de comandă poate semăna cu cel al altui curier (exemple inventate):

| Număr de comandă | Cu ce seamănă |
| --- | --- |
| `123456789AB` | Litere și cifre: niciun curier anume. |
| `12345678` | 8 cifre: și forma Mondial Relay, [Colisweb](carrier:colisweb) și Heppner. |
| `123456789012` | 12 cifre: și cea a [FedEx](carrier:fedex), MRW, BRT și a altora. |

Dacă magazinul spune că Paack îți livrează comanda, numărul este al Paack, indiferent de forma lui.

Un număr sau un cod poștal greșit afișează `Order not found. Incorrect order number or postal code.`

## Ce înseamnă statusurile de urmărire Paack

Pagina Paack rezumă traseul în patru pași (datele comenzii primite, la centrul de distribuție Paack, ieșit la livrare, livrat), iar istoricul adaugă pașii intermediari. Peek afișează fiecare pas cu propriile sale cuvinte:

| În Peek | Ce înseamnă pentru tine |
| --- | --- |
| `Shipment information received` | Magazinul a trimis către Paack datele comenzii tale. Paack nu are încă coletul. |
| `Shipment collected` | Prima scanare a coletului de către Paack, la centrul său de distribuție. |
| `In transit` | Paack îl are; nu a ieșit încă la livrare. |
| `Courier assigned` | A fost alocat un curier pentru livrare. Reapare înaintea fiecărei noi încercări. |
| `Out for delivery` | La curier, în intervalul orar afișat. |
| `Delivery attempt failed`, `Delivery issue` | Nelivrat de data aceasta: curierul nu a putut livra, sau punctul tău PaackGo Point era închis, plin ori a refuzat coletul. |
| `New delivery attempt scheduled` | Paack încearcă din nou, în noul interval afișat. Când Paack o programează chiar în momentul încercării eșuate, face parte din acel pas și Peek nu o afișează separat. |
| `Ready for pickup` | Așteaptă la PaackGo Point; pagina Paack indică ultima zi în care îl poți ridica. |
| `Delivered` | Livrat sau ridicat de la PaackGo Point. |
| `Returning to sender`, `Returned to sender` | Se întoarce la magazin sau a ajuns deja înapoi: de exemplu, neridicat la timp, refuzat sau neplătit la PaackGo Point. |
| `Shipment exception` | O problemă cu coletul, precum deteriorarea sau pierderea la PaackGo Point: contactează magazinul. |

## Intervale de livrare Paack și PaackGo Points

**Intervalul orar.** Pagina Paack afișează ziua și intervalul orar estimate de livrare, la ora locală a adresei de livrare. După o încercare eșuată, intervalul afișat este cel al noii încercări.

**PaackGo Points** sunt punctele de ridicare Paack. Odată ce coletul a ajuns acolo, pagina Paack arată numele și adresa punctului, ultima zi pentru ridicare, un cod de ridicare și un cod QR. Dacă nu îl ridici la timp, se întoarce la magazin.

## Colet Paack întârziat, nelivrat sau deteriorat

Ai cumpărat de la magazin, nu de la Paack, așa că rambursările, retururile și anulările trec prin magazin:

- **Întârziat sau blocat:** vezi [de ce nu se mai actualizează urmărirea](guide:tracking-not-updating), apoi întreabă magazinul.
- **Returnat la magazin sau fără număr de urmărire:** întreabă magazinul.
- **Pierdut sau deteriorat:** contactează magazinul.
- **Livrat, dar nu este acolo:** întreabă membrii gospodăriei și vecinii, apoi magazinul. Mai multe în [livrat, dar neprimit](guide:delivered-not-received).

## Urmărirea unui colet Paack cu Peek

[Peek](/) recunoaște Paack imediat pentru `PK` urmat de 18 cifre — numărul de pe coletele pe care Paack le livrează pentru Evri International — și le urmărește fără cod poștal. Recunoaște Paack imediat și pentru un număr de etichetă format din `5340` și încă 14 cifre sau din `94501369` și încă 15 cifre, care apare pe coletele Paack. Pentru un număr de colet SHEIN — `C` sau `E`, o dată de șase cifre (an, lună, zi) și încă 8 cifre — "Change" afișează Paack la "Fits this number". Celelalte numere Paack nu au o formă proprie, iar Peek nu poate întreba Paack dacă recunoaște vreunul. Orice alt număr cu litere nu primește de obicei niciun curier ("Peek looks it up when you track"); unul format doar din cifre poate fi propus altui curier cu acea formă. Apasă "Change" și alege Paack, sau lipește un link către pagina de urmărire Paack cu `tracking_number=`, de pe mydeliveries.paack.app sau paack.co/shipments/tracking.

Apoi completează "Delivery postcode". Este marcat opțional deoarece un număr `PK` nu are nevoie de el, însă Paack afișează celelalte comenzi doar cu el, iar un cod poștal aflat într-un link nu este folosit. Un număr `PK` fără cod poștal este urmărit prin Evri International; cu cod poștal, Peek întreabă mai întâi propria pagină Paack și revine la Evri International dacă Paack nu găsește perechea sau nu răspunde. Dacă ai mai introdus un cod poștal anterior, Peek îl propune sub câmp ("Use …"), atât când adaugi coletul, cât și în "Change carrier". Paack răspunde doar când ambele se potrivesc, așa că o pereche greșită arată ca un număr necunoscut. Codul poștal este trimis la Paack și, la nevoie, la servicii de urmărire. Peek scrie numărul cu majuscule și elimină spațiile, punctele și cratimele: dacă nu apare nimic, încearcă și pagina Paack, cu numărul exact așa cum este scris.

Vezi statusul, istoricul, precum și ziua și intervalul estimate la ora adresei de livrare (ora Insulelor Canare pentru codurile poștale care încep cu 35 sau 38). Orele din istoric apar în fusul tău orar: pe peektracker.com și în aplicațiile de iPhone și Android, un rând de sub istoric numește acel fus ("Times are in your time zone: …"). La un PaackGo Point, Peek ar trebui să arate numele și adresa punctului (încă neobservat pe un colet real), niciodată codul de ridicare, codul QR sau termenul-limită: pentru acestea, deschide pagina Paack. Pașii apar cu propriile cuvinte ale Peek; o ridicare de la PaackGo Point apare ca "Delivered". Paack nu oferă locul scanărilor și nu numește alt curier, deci Peek nu urmărește alt curier. Pentru un număr `PK`, totuși, istoricul vine din trackerul Evri International, cu formulările și locurile sale. Numele magazinului este omis, iar adresa ta nu este afișată; numele tău apare la "Recipient" pe pagina coletului tău, niciodată pe un link partajat. Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, verificările rulează până la fiecare 10 minute, sau la fiecare 2 minute în ziua în care Paack scanează coletul ieșit la livrare, de la ora 6:00 ora locală sau, când Paack indică un interval, cu o jumătate de oră înainte de deschiderea lui, cât timp răspunde propriul tracker Paack sau Evri (doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în acea zi); altfel din oră în oră. Peek te poate notifica pentru fiecare scanare, pași importanți sau doar în ziua livrării. După două zile fără noutăți (12 ore cât coletul încă arată "Label created" sau "Received by carrier"), Peek verifică din oră în oră, și la fiecare 6 ore după șapte zile fără noutăți la "Label created". Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare.

## Întrebări despre urmărirea Paack

### Cum îmi verific intervalul orar de livrare Paack?

Introdu numărul comenzii și codul poștal de livrare pe pagina de urmărire Paack (sau adaugă-le pe amândouă în Peek): Paack afișează ziua estimată de livrare și intervalul orar local, și îl actualizează când se programează o nouă încercare.

### De ce cere Paack codul poștal și de ce spune "Order not found"?

Paack tratează numărul comenzii și codul poștal de livrare ca pe o pereche — dacă oricare dintre ele este greșit sau aparține altei adrese, Paack returnează `Order not found`. Doar numerele `PK` + 18 cifre (de la Evri International) se urmăresc fără cod poștal în Peek.

### Ce înseamnă când Paack reprogramează o livrare?

După o încercare eșuată la domiciliu (`Delivery attempt failed`) sau un PaackGo Point închis ori plin (`Delivery issue`), Paack programează o altă încercare de livrare și actualizează intervalul estimat pe pagina sa de urmărire.

### Cum funcționează ridicarea dintr-un PaackGo Point?

Odată ce coletul ajunge la `Ready for pickup`, pagina de urmărire Paack afișează numele și adresa PaackGo Point, ultima zi de ridicare, un cod de ridicare și un cod QR. Coletele rămase după termenul-limită se întorc la magazin.

### Ce este Paack și ce legătură are cu Colis Privé?

Paack este un curier de livrare pe ultimul kilometru pentru comerțul electronic care s-a unit cu Colis Privé în vara anului 2026 pentru a opera sub marca unică Paack, lansată treptat din ianuarie 2027 în Franța, Belgia, Luxemburg, Spania și Portugalia. Până atunci, spune Colis Privé, livrarea și urmărirea continuă ca de obicei: urmărește coletul cu curierul indicat de magazin.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16 octombrie 2026: împreună din vara 2026, o singură marcă din ianuarie 2027, cinci țări, livrare și urmărire ca de obicei
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – număr de comandă sau cod de bare al etichetei cu codul poștal, mesaj negăsit, forme de numere, pași și formulări salvate de Peek, interval de livrare, PaackGo Points
:::
