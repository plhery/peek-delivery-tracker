---
title: Urmărire colet ePost Global: numere EPG și cine livrează
description: Urmărește un colet ePost Global (PPX Track / RRD): format EPG cu 10–15 cifre, predări "Data Received" și "In transit to", vamă UE și parteneri de livrare.
slug: epost-global-urmarire-colet
published: 2026-12-04
updated: 2026-12-25
---

Urmărește un colet ePost Global (cunoscut și ca PPX Track, RR Donnelley sau RRD International Logistics) lipind numărul său `EPG` (`EPG` urmat de 10 până la 15 cifre) în caseta de mai sus sau pe epgtrack.com. În istoricele pe care le deține codul Peek, unul dintre centrele sale de procesare din SUA scanează coletul la intrare, apoi ePost Global îl predă unui partener poștal sau de curierat local menționat pe linia `In transit to … tracking #: …` — când Peek cunoaște acel partener, urmărește predarea automat.

## Număr de urmărire ePost Global: cum arată

Peek cunoaște o singură formă pentru ePost Global: EPG și 10 până la 15 cifre. Cu cifre inventate:

| Număr (inventat) | Ce este |
| --- | --- |
| `EPG482910573649182` | EPG și 15 cifre: un număr ePost Global. |
| `EPG4829105736` | EPG și 10 cifre: tot al ePost Global, cel mai scurt pe care îl acceptă Peek. |
| `EPG482910573` | Doar nouă cifre: nu este forma ePost Global. Trei litere și nouă cifre se potrivesc pentru [Purolator](carrier:purolator) și alți curieri, printre care TNT Australia, așa că Peek întreabă Purolator și TNT Australia care dintre ei cunoaște numărul. Dacă alegi ePost Global pentru el, Peek spune că "doesn’t issue numbers like this one". Verifică dacă lipsește o cifră. |
| `EPG4829105736491827` | 16 cifre, una în plus: Peek nu recunoaște niciun curier. Verifică dacă există o cifră în plus. |
| `LZ482910576US` | Două litere, nouă cifre și US: un număr poștal american. Peek indică [USPS](carrier:usps) pentru majoritatea celor care încep cu C, E, L sau R. Pentru a vedea și liniile proprii ale ePost Global, adaugă numărul EPG. |

Spațiile, cratimele și literele mici nu contează când lipești un număr în Peek.

**Unde îl găsești.** În e-mailul de expediere al magazinului sau pe pagina comenzii tale. Dacă nu îl găsești, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number) și [formatele numerelor de urmărire](guide:tracking-number-formats).

## Statusurile de urmărire ePost Global explicate

Trackerul ePost Global afișează fiecare linie cu o oră, o formulare și, de cele mai multe ori, un loc. Liniile sale proprii, în ordinea în care le întâlnește un colet:

| ePost Global spune | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Data Received` | Magazinul a trimis către ePost Global datele coletului. ePost Global nu are încă coletul. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Adăugată la un minut după date, de fiecare dată: parte a etichetei, nu un semn că coletul se mișcă. | "Label created" |
| `Parcel Received and Processing` | Unul dintre centrele de procesare ale ePost Global are coletul. Linia indică orașul și statul centrului. | "Received by carrier" |
| `Parcel Shipped` | Coletul a părăsit centrul de procesare. | "In transit" |
| `In transit to … tracking #: …` | Predat partenerului care îl transportă mai departe, la un minut după expediere. Linia numește serviciul partenerului și oferă propriul număr al partenerului pentru colet. Poate scrie și `In transit via …` sau `tracking#:`. | "In transit" |
| `In transit` | Aceeași predare, fără serviciu sau număr. | "In transit" |

**Liniile partenerului.** După predare, trackerul ePost Global transmite mai departe propriile linii ale partenerului. Cele pe care le cunoaște codul Peek:

| După predare | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partenerul OSM Worldwide are datele coletului. | nicio schimbare |
| `Arrived at OSM facility`, `Departed OSM facility` | Într-o unitate OSM Worldwide, apoi la plecare din aceasta. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Propriul partener de livrare al OSM Worldwide are coletul. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partenerul [ECMS Express](carrier:ecms-express) are coletul în depozitul său de export. | "In transit" |
| `Customer Information Manifested` | DAI Post, partenerul pentru Noua Zeelandă, are datele coletului. | nicio schimbare |
| `Checked in at origin hub` | La hubul DAI Post din Statele Unite. | "In transit" |
| `Airline Delay` | Zborul are întârziere: o întârziere, nu o problemă cu coletul. | "In transit" |
| `Collected from the airline for processing` | Preluat de la zbor, în țara de destinație. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL, prin Spring, are coletul și l-a înregistrat pentru transport. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL, prin Spring, l-a adăugat într-o expediere aeriană. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | Notificările La Poste pentru un colet pe care PostNL îl aduce în Franța: este încă pe drum spre acolo. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | Rețeaua europeană GLS: coletul a părăsit hubul său, apoi a ajuns la un centru de colete din țara ta. | "In transit" |
| `The parcel is expected to be delivered during the day.` | Rețeaua europeană GLS: coletul este azi la curier pentru livrare. | "Out for delivery" |
| `The parcel has been delivered.` | Rețeaua europeană GLS: livrat. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Pentru un colet livrat de [Royal Mail](carrier:royal-mail), partenerul său din Regatul Unit: pe drum spre Regatul Unit, într-un depozit înainte și după vamă, apoi spre oficiul de livrare. | "In transit" |
| `Arrived in customs` | Același partener: la vama britanică, în același minut în care depozitul scanează intrarea coletului. | "At customs" |
| `Ready for Collection` | Același partener: coletul te așteaptă la un punct de ridicare. | "Ready for pickup" |

Recepția de către un partener după `Parcel Shipped` contează ca în tranzit, nu ca un nou început. Peek citește alte linii ale partenerilor, cum ar fi o livrare, după formularea lor, folosind regulile aplicate tuturor curierilor. O linie necunoscută apare așa cum a fost scrisă și contează ca "In transit", cu excepția cazului în care coletul este deja ieșit la livrare sau a trecut de acel punct: atunci statusul rămâne neschimbat.

## Cine livrează coletele ePost Global

ePost Global spune că relațiile sale cu poștele și curierii de livrare finală acoperă șase continente. În istoricele pe care le deține codul Peek, partenerii includ OSM Worldwide, DAI Post pentru Noua Zeelandă, ECMS Express, rețeaua europeană GLS, Royal Mail în Regatul Unit și [PostNL](carrier:postnl) prin Spring, cu [La Poste](carrier:la-poste) preluând în Franța după PostNL. Când ePost Global nu numește niciun partener, dar oferă un număr poștal (două litere, nouă cifre, două litere), Peek întreabă poșta țării de destinație, precum [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) sau [Australia Post](carrier:australia-post): vezi mai jos.

**Încercări de livrare și ridicare.** Numărul de încercări și locul unde așteaptă un colet ratat urmează regulile partenerului: întreabă partenerul folosind numărul lui. Vezi [livrare ratată](guide:missed-delivery) și [colete neridicate](guide:uncollected-parcel).

**Vama în UE.** Bunurile cumpărate online din afara UE au o taxă vamală de €3 per articol pentru coletele cu valoare de până la €150 din 1 iulie 2026 și o taxă de procesare a Uniunii de €2 per articol, indiferent de valoare, din 1 noiembrie 2026. Un articol reprezintă bunurile care împart aceeași clasificare tarifară, descriere și, unde este necesar, origine. În zona de TVA a UE se datorează și TVA la import, cu excepția cazului în care a fost perceput la cumpărare prin IOSS. ePost Global spune că expedierile DDP și DDU datorează deopotrivă taxa vamală și taxa de procesare: în regim DDP expeditorul plătește taxele înainte ca coletul să ajungă, deci nu plătești nimic la livrare; în regim DDU le plătești la livrare. Germania nu mai acceptă expedieri DDU, iar ePost a dezactivat rutarea DDU acolo pe 26 octombrie. În altă parte, ce datorezi depinde de țara ta. Vezi [colete reținute la vamă](guide:customs).

## Colet ePost Global fără actualizări, pierdut sau returnat

**Încă nimic.** Când trackerul ePost Global nu are nicio actualizare pentru număr, Peek afișează "Waiting for ePost Global" și continuă verificările. Verifică numărul: EPG și 10 până la 15 cifre. Dacă ePost Global tot nu cunoaște numărul după două zile și niciun serviciu de urmărire nu îl găsește, Peek anunță acest lucru și adaugă că un colet din străinătate poate apărea abia după câteva zile. Dacă nu apare nimic după câteva zile, întreabă magazinul dacă coletul a fost expediat cu adevărat.

**Nimic nou după predare.** Partenerul are coletul, iar propria lui urmărire poate fi înaintea celei a ePost Global. Peek urmărește coletul acolo când poate (vezi mai jos). Altfel, caută numele și numărul partenerului în linia de predare.

**Fără actualizare de zile întregi.** După patru zile fără o linie nouă, Peek marchează coletul cu ziua ultimei linii ("No tracking update since Mon 12 Oct"), notează că adesea coletele nu primesc scanări pe zboruri lungi, la vamă sau în weekend (după trei săptămâni fără noutăți, recomandă să întrebi vânzătorul) și adaugă un link "Get help from ePost Global", sau pe cel al partenerului odată ce Peek urmărește coletul la un partener a cărui pagină de ajutor o cunoaște. Un colet aflat încă la "Label created" nu primește nici nota, nici linkul: Peek scrie "The sender hasn’t handed it to ePost Global yet." Vezi [de ce nu se mai actualizează urmărirea](guide:tracking-not-updating).

**Livrat, dar nu a venit nimic.** Întreabă partenerul, apoi magazinul. Vezi [livrat, dar neprimit](guide:delivered-not-received).

**Pierdut sau returnat.** Cere magazinului sau platformei rambursarea ori un colet nou. Vezi [colete pierdute](guide:lost-parcel) și [returnat la expeditor](guide:returned-to-sender).

## Serviciul clienți și contact ePost Global

Pe epostglobalshipping.com, ePost Global oferă un număr gratuit, +1 866-784-8444, și unul local, +1 310-784-8485, fără program și fără e-mail de suport. Asistentul său online, ePost Assist, este la epostassist.epgtrack.com, iar pagina sa de contact pentru suport are un formular. Pentru un colet care s-a oprit din mișcare, Peek pune link către pagina de contact pentru suport ePost Global ca "Get help from ePost Global".

Pentru o comandă dintr-un magazin, întreabă mai întâi magazinul: el a comandat livrarea. Odată ce un partener are coletul, întreabă partenerul despre livrarea propriu-zisă.

## Urmărește un colet ePost Global cu Peek

[Peek](/) recunoaște ePost Global pe loc după EPG și 10 până la 15 cifre ("Detected carrier") și interoghează trackerul ePost Global doar cu acel număr: nu este nevoie de cod poștal sau cont. Funcționează și un link de urmărire din trackerul ePost Global sau din PPX Track: Peek preia numărul din el, pe primul dacă linkul conține mai multe. Dacă ai doar numărul partenerului, lipește-l oricum: Peek urmărește peste 5.500 de curieri.

Peek afișează statusul, fiecare linie cu locul ei, țara de destinație și partenerul cu numărul lui când ePost Global le oferă. Lasă deoparte bara de progres a trackerului, codurile poștale și numerele de scrisori de transport aerian. Trackerul ePost Global nu oferă dată estimată de livrare, greutate sau dovadă de livrare, așa că nici Peek nu afișează așa ceva. Linkul de pe pagina coletului, "Open the ePost Global website", deschide numărul în trackerul ePost Global.

Trackerul afișează ore fără fus orar. Peek citește `Parcel Received and Processing` și `Parcel Shipped` după ora statului centrului de procesare, când întregul stat are aceeași oră, liniile GLS după ora Europei Centrale și pe cele ale Royal Mail după ora Regatului Unit, iar celelalte linii după ora locului lor sau a segmentului pe care se afla coletul. Fiecare oră este afișată în fusul orar al dispozitivului tău; pe peektracker.com și în aplicațiile de iPhone și Android, istoricul se încheie cu "Times are in your time zone:" și numele lui.

Când ePost Global numește un partener cunoscut de Peek, cardul coletului indică acest lucru ("Delivery with PostNL", de exemplu, sau "Announced to PostNL, not received yet" cât timp partenerul respectiv are doar anunțul coletului, fără nicio scanare proprie) și afișează numărul partenerului după numărul EPG, dacă ePost Global oferă unul. Peek întreabă apoi și acel partener: după numărul lui sau după numărul EPG dacă ePost Global nu oferă niciunul. Fără un partener numit, Peek întreabă poșta țării de destinație pentru un număr poștal, ca mai sus, iar pentru un alt număr singurul curier spre care indică forma lui. Peek întreabă doar curieri a căror urmărire proprie o citește. Odată ce acel curier afișează o scanare cel puțin la fel de recentă ca cea mai nouă de la ePost Global, Peek urmărește coletul acolo și păstrează istoricul ePost Global. Altfel, Peek rămâne la trackerul ePost Global și la copiile acestuia ale liniilor partenerului. Același lucru este valabil pentru un colet livrat de rețeaua europeană GLS: ePost Global nu spune care companie națională GLS îl livrează.

Cât timp ai coletul deschis, sau în ziua livrării lui cu notificările pornite, Peek verifică până la fiecare 10 minute și până la fiecare 2 minute de la ora 6:00 ora locală în ziua în care coletul iese la livrare, cât timp răspunde propriul tracker al ePost Global (doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în acea zi); altfel din oră în oră. În ziua livrării, după câteva ore fără noutăți, Peek verifică mai rar. Când un alt curier preia livrarea, Peek urmează ritmul acelui curier. După două zile fără noutăți (12 ore cât coletul încă arată "Label created" sau "Received by carrier"), Peek verifică din oră în oră, și la fiecare 6 ore după șapte zile fără noutăți la "Label created". Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Te poate notifica pentru "Every scan", "Important steps" sau "Delivery only". Peek nu poate contacta ePost Global sau magazinul în locul tău.

## Întrebări despre urmărirea ePost Global

### Ce este PPX Track (RRD) și cum arată un număr EPG?

PPX Track (și RR Donnelley / RRD International Logistics) sunt alte denumiri pe care catalogul Peek le asociază cu ePost Global. Numerele sale de urmărire sunt `EPG` urmat de 10 până la 15 cifre, iar Peek acceptă și linkuri de urmărire de pe epgtrack.com sau PPX Track.

### Ce înseamnă "In transit to" la urmărirea ePost Global?

`In transit to … tracking #: …` (sau `In transit via …`) apare imediat după `Parcel Shipped` și marchează predarea din centrul american de procesare al ePost Global către partenerul care îți transportă coletul mai departe, împreună cu propriul număr de urmărire al acelui partener.

### De ce este blocată urmărirea mea ePost Global la "Data Received"?

`Data Received` (și `Shipment in Transit to the ePost Global Processing Center` un minut mai târziu) înseamnă doar că magazinul a transmis datele comenzii. ePost Global nu are fizic coletul până la `Parcel Received and Processing` — întreabă magazinul când a expediat coletul.

### Cine livrează coletele ePost Global în țara mea?

Partenerul local numit pe linia de predare ePost Global: în istoricele pe care le deține codul Peek, partenerii includ OSM Worldwide, DAI Post (Noua Zeelandă), ECMS Express, rețeaua europeană GLS, Royal Mail (Regatul Unit), PostNL prin Spring și La Poste (Franța), plus poștele naționale de destinație pentru numerele poștale internaționale.

### Cum contactez ePost Global?

Întreabă mai întâi magazinul: el a comandat livrarea. ePost Global oferă două numere de telefon, +1 866-784-8444 și +1 310-784-8485, dar niciun e-mail de suport, iar pentru un colet care nu se mai mișcă, linkul "Get help from ePost Global" din Peek deschide pagina de contact pentru suport ePost Global.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxă vamală de €3 per articol până la €150 din 1 iulie 2026, taxă de procesare a Uniunii de €2 din 1 noiembrie 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per articol indiferent de valoare, ce este un articol
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – nume, forma EPG, linkuri de urmărire, trackerul, formulări și etape, linii ale partenerilor, fusuri orare, partenerul și numărul lui, țara de destinație, ce este omis, pagina de ajutor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formele numerelor Purolator și USPS, predarea către partener sau poșta din țara ta
:::
