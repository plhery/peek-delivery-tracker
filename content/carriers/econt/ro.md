---
title: Urmărire Econt: număr de expediție, statusuri și oficii
description: Urmărește un colet Econt: unde găsești numărul de expediție, ce înseamnă statusurile Econt, oficii, Econtomat, reclamații și date de contact.
slug: econt-urmarire-colet
published: 2026-11-29
updated: 2026-12-25
---

Econt Express este un curier bulgar, fondat în 1993, care livrează la ușa ta, la oficiile sale și la lockerele Econtomat. Urmărește un colet cu „Track a shipment” pe [econt.com](https://www.econt.com/en/services/track-shipment), prin linkul din e-mailul sau SMS-ul de la Econt, ori lipind numărul de expediție în caseta de mai sus. Numărul apare în notificarea de la Econt sau în e-mailul de expediere de la magazin.

## Numărul de urmărire Econt: unde îl găsești

Econt îl numește număr de expediție (shipment number) sau număr de AWB (waybill number). E-mailurile și SMS-urile Econt conțin un link care deschide urmărirea; SMS-ul este o opțiune plătită de expeditor, deci nu orice colet primește unul. Niciun mesaj? Întreabă magazinul sau vezi [unde mai poți găsi un număr de urmărire](guide:find-tracking-number) (în engleză).

Econt nu publică un format fix, dar exemplele de numere AWB din manualul său de integrare XML au 13 cifre, iar Peek citește numerele de expediție Econt tot ca 13 cifre, precum numărul inventat `1048291057364`.

Treisprezece cifre se potrivesc și altor curieri, printre care [DPD France](carrier:dpd-fr), [Ukrposhta](carrier:ukrposhta) din Ucraina și [FAN Courier](carrier:fan-courier) din România, așa că verifică ce curier menționează e-mailul magazinului sau SMS-ul.

## Ce înseamnă statusurile de urmărire Econt

`econt.com` se deschide în bulgară, cu comutator pentru engleză. Acestea sunt etichetele de scanare ale Econt în engleză, așa cum le citește Peek, în ordinea în care le primește un colet.

| Statusul Econt | Ce înseamnă pentru tine |
| --- | --- |
| `Awaiting delivery to Econt` | Expeditorul a [creat eticheta](guide:tracking-statuses) (în engleză), dar nu a predat încă coletul. |
| `Submitted to courier` | Prima dată în listă: un curier l-a ridicat de la expeditor. Mai târziu: este în curs de livrare. |
| `Arrival at an office` | A ajuns la oficiul sau centrul logistic Econt menționat alături, posibil oficiul tău de ridicare. |
| `Received by line-haul` | Este pe o rută principală între centre; locul arată traseul, din oraș în oraș. |
| `Change delivery terms` | Cineva a schimbat livrarea, de exemplu oficiul. Coletul nu s-a deplasat. |
| `Shipment forwarding` | Este redirecționat către alt loc. |
| `Failed delivery` | Curierul nu a putut livra și l-a dus înapoi la un oficiu. |
| `Delivered` | Livrat ție sau ridicat. |
| `Delivery return` | Se întoarce la expeditor. |
| `Shipment destruction` | Coletul este în curs de distrugere; Peek afișează „Needs attention”. Întreabă magazinul sau Econt. |
| `Return receipt: Delivered` | Confirmarea de primire semnată a ajuns la expeditor; nu spune nimic nou despre coletul tău. |

`Submitted to courier` este cel care poate deruta: aceleași cuvinte înseamnă preluare la început și ultima milă la final, deci citește ce a apărut înaintea lui. `Failed delivery` dă motivul în paranteze. Un rând `Change delivery terms` arată ce s-a schimbat.

Pe site-ul în bulgară, rezumatul arată `В офис` când coletul așteaptă la un oficiu (gata de ridicare odată ce Econt numește oficiul care îl păstrează) și `Доставена` când a fost livrat. `Information` este o notă fără un pas de transport.

## Livrare Econt, oficii și Econtomat

**La ușă**, în interiorul unui oraș, Econt livrează la adresă până la ora 18:00 în următoarea zi lucrătoare; în alte localități, după programul propriu. Un e-mail sau SMS îți spune unde se află coletul și ce oficiu sau curier îl are. Expeditorul poate rezerva un interval orar de livrare sau livrare sâmbăta contra cost.

**La un oficiu**, un colet trimis pentru următoarea zi lucrătoare este acolo devreme dimineața, la deschiderea oficiului. Econt percepe o taxă zilnică de depozitare odată ce un colet a așteptat mai mult de șapte zile.

**La un Econtomat**, deschis 24/7: alege „Receive a shipment”, scanează codul QR sau introdu cele două coduri PIN, plătește cu cardul în aplicația Econt dacă este ceva de achitat și ia coletul din compartimentul deschis. Econtomatele primesc colete de până la 61 × 44 × 37 cm.

**Modificarea livrării.** Econt spune că poți schimba oricând destinatarul, locul și momentul livrării: prin telefon, prin notificarea pe e-mail sau din profilul tău e-Econt. Opțiunile includ alt oficiu, altă adresă, alt oraș sau altă zi, ori predarea către un vecin.

**Verificarea coletului.** Lista de tarife Econt include trei opțiuni gratuite pe care expeditorul le poate adăuga pentru tine: Review (verificare), Review and Test (verificare și testare) și Review, Test and Select (verificare, testare și selecție).

## Colet Econt întârziat, pierdut sau deteriorat

Econt indică următoarea zi lucrătoare pentru localitățile cu oficiu Econt, până la trei zile lucrătoare pentru localitățile fără oficiu și una până la două zile lucrătoare de la un Econtomat, în funcție de momentul expedierii. Nicio mișcare de zile întregi? Vezi [urmărire care nu se actualizează](guide:tracking-not-updating) (în engleză), apoi întreabă Econt sau magazinul.

**Deteriorat, lipsă sau pierdut.** Depune o reclamație prin „I want to file a claim” pe pagina de relații cu clienții Econt și anunță magazinul.

## Număr de contact și relații cu clienții Econt

Canalele Econt, de pe [pagina sa de relații cu clienții](https://www.econt.com/en/client-center):

- **Din Bulgaria sau Grecia:** `0 7001 7300`, la tariful unui apel local sau conform abonamentului tău telefonic.
- **Din alte țări:** `+359 88 565 43 21`, conform abonamentului tău telefonic.
- **Chat** cu „Ask Ena”.
- **Oficii** și programul lor prin localizatorul de oficii de pe aceeași pagină.

## Urmărirea unui colet Econt cu Peek

[Peek](/) nu poate recunoaște un colet Econt doar după cele 13 cifre: le propune și altor curieri, cum ar fi Ukrposhta, și întreabă odată cu ei și Econt când adaugi numărul pe site din Bulgaria sau în aplicație pe un telefon a cărui regiune este Bulgaria. Din orice altă țară, Peek întreabă Econt ultimul, după ce ceilalți curieri și serviciile de urmărire nu au găsit numărul. Dacă introduci numărul în caseta de pe această pagină, Peek întreabă mai întâi Econt, oriunde te-ai afla. Dacă niciunul nu îl cunoaște, vei vedea „not found yet · Peek keeps checking”: alege „Econt” cu „Change”. Sau lipește un link `econt.com` cu `/services/track-shipment/`, `/tracking/` ori `/tracking/?num=` și numărul, care identifică Econt pe loc.

Apoi afișează propriul său status, stabilit din rezumatul Econt când acesta indică unul clar, istoricul cu oficiul fiecărei scanări de oficiu pe hartă (un oficiu numit de Econt în bulgară apare ca orașul său acolo unde Peek îl poate localiza) și ora livrării. Cât timp coletul așteaptă, afișează numele oficiului Econt unde este păstrat. Peek nu afișează o zi estimată de livrare sau greutate pentru coletele Econt. Numărul de colete, referințele expeditorului și ale comenzii sunt omise; numele destinatarului apare celui care a adăugat coletul, ca „Recipient”, iar un link partajat al coletului îl ascunde.

Scanările păstrează etichetele în engleză de mai sus; o livrare semnată cu un nume în Econt apare ca `Delivered: <name>` pentru cine a adăugat coletul și în cuvintele Peek fără nume sau pe un link partajat; rândurile `Return receipt: …` nu schimbă nimic. Orele sunt citite după ora Sofiei. Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute, sau la fiecare 2 minute de la ora 6:00 ora Sofiei în ziua în care Econt scanează coletul ca fiind în curs de livrare, cât timp trackerul propriu al Econt răspunde (doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în acea zi); altfel din oră în oră. În ziua livrării, după câteva ore fără noutăți, Peek verifică mai rar. Te poate notifica la fiecare scanare, la pașii importanți sau doar în ziua livrării. După două zile fără noutăți (12 ore cât coletul arată încă „Label created” sau „Received by carrier”), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare.

## Întrebări despre urmărirea Econt

### Pot vedea urmărirea Econt în engleză?

În Peek, da: afișează scanările Econt cu etichetele în engleză din tabelul de mai sus. Și `econt.com` are versiune în engleză, cu „Track a shipment”.

### Cât durează livrarea Econt?

În Bulgaria, următoarea zi lucrătoare acolo unde localitatea are oficiu Econt, până la trei zile lucrătoare unde nu are și una până la două zile lucrătoare de la un Econtomat, în funcție de momentul expedierii, spune Econt.

### Cum urmăresc un colet Econt după numărul AWB?

Lipește numărul în caseta de mai sus și alege „Econt” cu „Change”: Peek nu poate recunoaște Econt doar din cifre. Sau introdu-l la „Track a shipment” pe `econt.com`.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – „Track a shipment” pe site-ul în engleză
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – site-ul în bulgară și etichetele
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – fondată în 1993, Bulgaria
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefoane și cost apel, Ask Ena, oficii, „I want to file a claim”
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – următoarea zi lucrătoare, ore de livrare, intervale orare, sâmbătă, taxă de depozitare, modificări, notificări, opțiuni de verificare
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, dimensiuni, cum ridici
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – link de urmărire în notificări
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – vecin, redirecționare, alegere oficiu
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – exemple de numere AWB de 13 cifre
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce citește Peek
:::
