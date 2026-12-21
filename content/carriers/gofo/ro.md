---
title: GOFO Express urmărire: statusuri, fotografii și suport
description: Urmărește un colet GOFO Express în SUA: formatul numărului, ce înseamnă statusurile, livrări eșuate, fotografii de livrare și cum contactezi suportul.
slug: gofo-express-urmarire-colet
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express este un curier de colete din SUA: ridică coletele din depozitul expeditorului și le transportă prin hub-urile sale către stația de livrare care deservește zona ta. Lipește numărul în caseta de mai sus pentru a-ți urmări coletul; și site-ul GOFO are propriul tracker. Numărul vine de la magazinul care ți-a expediat comanda, de obicei în e-mailul de expediere sau pe pagina comenzii. Nu este acolo? Vezi [cum să găsești un număr de urmărire](guide:find-tracking-number).

## Numărul de urmărire GOFO: cum arată

Numerele GOFO din SUA au patru formate. Cele pe care Peek le asociază cu GOFO, cu cifre inventate:

| Format (inventat) | Ce este |
| --- | --- |
| `GFUS12345678901234` | GFUS urmat de 14 cifre: numărul de AWB GOFO din SUA. Litera O tastată imediat după GFUS este citită de Peek ca un zero |
| `GF1234567890123` | GF urmat de 13 cifre: o serie mai veche pe care GOFO o urmărește în continuare |
| `CR123456789012` | CR urmat de 12 cifre: o altă serie mai veche |
| `MGP1234567890123` | MGP urmat de 13 cifre: un număr de urmărire pe care unele colete îl au alături de AWB-ul GFUS |

Unele colete au atât un număr AWB GFUS, cât și un număr de urmărire CR sau MGP (MGP și 13 cifre), iar oricare dintre ele găsește același colet. Pe coletele DHgate pe care GOFO le livrează pentru [DHLink](carrier:dhlink), numărul de urmărire este cel propriu DHLink, `FC` și 13 cifre, iar trackerul GOFO găsește coletul și după acesta.

**Numere asemănătoare.** GOFO operează rețele și în alte țări, fiecare cu propriile numere: un număr `GFCA` cu 14 cifre aparține [GOFO Canada](carrier:gofo-ca), numerele `GFFR` și `CIFR` aparțin [GOFO France](carrier:gofo-fr), `GFIT` și `CIIT` aparțin [GOFO Italy](carrier:gofo-it), `GFES` și `CIES` aparțin GOFO Spain, iar `GFNL` și `CINL` aparțin GOFO Netherlands. Peek le recunoaște imediat și le urmărește în rețeaua țării respective. Un număr `YT` aparține [YunExpress](carrier:yunexpress), chiar și atunci când GOFO face livrarea finală: trackerul GOFO din SUA acceptă același număr, iar urmărirea YunExpress afișează și scanările GOFO.

## Statusurile de urmărire GOFO explicate

Scanările GOFO sunt în engleză. Iată cele pe care un colet le poate întâlni, aproximativ în ordine; nu fiecare colet trece prin toate:

| Statusul GOFO | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Shipping Label Created` | Expeditorul a creat eticheta. GOFO nu are încă coletul. | „Label created“ |
| `Pick Up Start` | GOFO a pornit să ridice coletul de la expeditor; nu îl are încă. | „Label created“ |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO nu a primit încă coletul din depozitul expeditorului. | „Label created“ |
| `Pick Up Success` | GOFO a ridicat coletul de la expeditor. | „Received by carrier“ |
| `Arrived at GOFO Regional Origin Hub` | A ajuns la primul hub GOFO. | „Received by carrier“ |
| `Arrived at Sorting Center` | A ajuns la un centru de sortare, înainte de hub-ul regional. | „In transit“ |
| `Arrived at GOFO Regional Hub` | A ajuns la un hub în drum spre tine. | „In transit“ |
| `Processing at GOFO Facility` | În curs de sortare într-un centru GOFO. | „In transit“ |
| `Departed GOFO Regional Hub` | A plecat din acel hub. | „In transit“ |
| `Loaded on Vehicle` | Încărcat într-un vehicul pentru etapa următoare. | „In transit“ |
| `In Transit to Next Facility` | În tranzit între centrele GOFO. | „In transit“ |
| `Arrived at GOFO Delivery Station` | La stația locală care livrează în zona ta. GOFO spune că livrarea urmează de obicei în 1–2 zile calendaristice. | „In transit“ |
| `Departed GOFO Delivery Station` | A plecat din stație. | „In transit“ |
| `Out for Delivery` | Cu curierul pe traseu astăzi. | „Out for delivery“ |
| `Delivered` | Curierul a livrat coletul. | „Delivered“ |
| `Delivery Exception, Business Closed` | Curierul nu a putut livra deoarece firma era închisă. | „Delivery attempted“ |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adresa este greșită sau incompletă, uneori notată a doua zi după o livrare eșuată: coletul așteaptă până când cineva adaugă detaliile lipsă. | „Needs attention“ |
| `Label Cancelled` | Eticheta a fost anulată: nu vine niciun colet sub acest număr. | „Needs attention“ |

Scanarea de livrare GOFO poate adăuga un detaliu după virgulă, iar pagina de urmărire afișează și o dată estimată de livrare.

## Livrarea GOFO: fotografii și livrări ratate

**Fotografii de livrare.** Odată ce introduci numele destinatarului folosit la comandă, pagina de urmărire GOFO afișează dovada livrării, în majoritatea cazurilor cu o fotografie a locului unde a fost lăsat coletul. Peek omite fotografiile.

**Livrare ratată.** `Delivery Exception` înseamnă că șoferul a încercat, dar nu a putut livra. Motivul urmează după virgulă și variază; `Business Closed` este unul dintre ele. Peek afișează atunci coletul ca „Delivery attempted“ și citează linia GOFO sub „What GOFO Express says“. GOFO spune că încearcă din nou de obicei în 24 de ore. O problemă de adresă, cum ar fi un număr de apartament lipsă — pe care urmărirea GOFO o poate arăta ca `Incorrect/Insufficient Address…` (vezi tabelul de mai sus) — poate trimite coletul înapoi la depozitul local: anunță magazinul care l-a expediat. Nu poți ridica personal un colet de la GOFO.

## Colet GOFO întârziat, neprimit sau necomandat

**Nu se mișcă.** Dacă apar doar `Shipping Label Created`, `Pick Up Start` sau `Pickup Exception…`, GOFO nu are încă coletul: întreabă magazinul dacă a fost expediat. După o zi în această situație, Peek anunță că expeditorul nu a predat încă coletul. Dacă trec patru zile fără o scanare nouă înainte ca coletul să iasă la livrare, Peek afișează o notă cu linkul „Get help from GOFO Express“ către pagina de suport GOFO. Mai multe despre [urmărirea care nu se actualizează](guide:tracking-not-updating).

**Drepturile tale când o comandă întârzie.** Potrivit regulii FTC (Mail, Internet, or Telephone Order Merchandise Rule), vânzătorul trebuie să expedieze în termenul declarat, sau în 30 de zile de la comandă dacă nu declară niciunul. Dacă expedierea întârzie, vânzătorul trebuie să te anunțe și să îți permită să alegi între a accepta întârzierea și a anula pentru o rambursare completă. Dacă nu expediază, îți datorează o rambursare integrală, nu doar un card cadou sau credit în magazin. Primul pas indicat de FTC: contactează vânzătorul.

**Livrat, dar neprimit.** Verifică fotografia de livrare pe pagina de urmărire GOFO, uită-te în jurul cutiei poștale și întreabă vecinii sau recepția clădirii. Apoi raportează la GOFO, anunță magazinul și vezi [livrat dar neprimit](guide:delivered-not-received). Dacă nu ai primit niciodată comanda iar compania nu restituie suma, FTC recomandă să contești tranzacția la emitentul cardului. Pentru un card de credit, contestația trebuie făcută în scris, în termen de 60 de zile de la trimiterea primului extras care conține debitarea.

**Un colet trimis ție pe care nu l-ai comandat.** Conform legii din SUA, nu trebuie să plătești pentru marfă pe care nu ai comandat-o și nici să o trimiți înapoi: FTC spune că o poți păstra ca dar gratuit.

**Pierdut.** Contactează magazinul: GOFO spune că expeditorul poate deschide o investigație la GOFO pentru tine. Cere magazinului și rambursarea sau o nouă expediere; mai multe în [colet pierdut](guide:lost-parcel).

**Returnat.** GOFO returnează un colet deteriorat în tranzit, ori unul cu adresă greșită, incompletă sau pe care nu o poate deservi, precum o adresă militară. Odată pornit înapoi, nu poate fi oprit: cere magazinului o nouă expediere. Mai multe în [returnat la expeditor](guide:returned-to-sender).

## Serviciul clienți GOFO Express

Pentru orice legat de comanda în sine, începe cu magazinul care a expediat-o. Pentru livrare, pagina de suport GOFO — cea pe care o deschide linkul „Get help from GOFO Express“ din Peek — lista la 4 noiembrie 2026 următoarele (orele sunt pe fusul Eastern Time):

- **Telefon, linia destinatarilor:** +1 (949) 688-6032, de la 9:00 la 21:00 de luni până vineri, de la 11:00 la 19:00 sâmbătă și duminică.
- **WhatsApp:** +1 (787) 469-5811, de la 9:00 la 21:00 de luni până vineri, de la 11:00 la 20:00 sâmbătă și duminică.
- **E-mail:** cs@mail.gofo.com, sau formularul de solicitare și chatul de pe aceeași pagină. Formularul cere numărul AWB, așa că ține numărul GOFO la îndemână.

## Urmărirea coletelor GOFO Express cu Peek

[Peek](/) numește GOFO Express imediat pentru un număr `GFUS` („Detected carrier“). Pentru un număr `GF`, `CR` sau `MGP`, întreabă GOFO dacă are coletul și numește GOFO Express atunci când confirmă. Spațiile din număr nu contează. Până când GOFO cunoaște numărul, Peek continuă să verifice; un colet încadrat la GOFO Express (un număr `GFUS` sau unul pentru care ai ales GOFO) arată între timp „Waiting for GOFO Express“. Dacă GOFO nu cunoaște numărul unui astfel de colet nici după două zile și nimic altceva nu a răspuns pentru el, Peek anunță acest lucru și adaugă că un colet din străinătate poate apărea abia după câteva zile. Într-un cont Peek, numărul este apoi verificat din nou doar la 3 și la 7 zile de la adăugare, iar după 14 zile nu mai este verificat decât dacă coletul este actualizat manual sau dacă i se deschide linkul. AliExpress / Cainiao urmărește unele colete AliExpress sub numărul `GFUS` al GOFO: când GOFO a arătat doar eticheta timp de două zile, Peek întreabă și Cainiao despre traseul anterior GOFO. Poți alege GOFO Express și cu „Change“, ori poți lipi un link de urmărire GOFO SUA cu `searchID=` și numărul în el.

Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, Peek citește urmărirea GOFO din SUA până la fiecare 30 de minute, inclusiv când coletul este în livrare; altfel din oră în oră. Așteaptă o oră după o verificare eșuată, iar reîmprospătarea manuală așteaptă la fel. După două zile fără noutăți (12 ore cât timp coletul încă arată „Label created“ sau „Received by carrier“), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created“, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Afișează statusul, fiecare scanare cu orașul și statul date de GOFO, acele locuri pe hartă, ora exactă a fiecărei scanări, ora livrării și destinația. Peek elimină din fiecare scanare rândul cu datele de contact ale suportului GOFO și arată fiecare scanare așa cum o scrie GOFO, la o livrare inclusiv detaliul de după virgulă. Peek arată ziua estimată de livrare a GOFO până când coletul intră în livrare, este livrat sau returnat, și omite fotografiile de livrare, coordonatele și greutatea, așa că deschide pagina GOFO pentru fotografii. Peek te poate notifica la fiecare scanare, doar la pașii importanți sau doar în ziua livrării. Nu poate contacta GOFO sau magazinul în locul tău.

## Întrebări despre urmărirea GOFO

### Este GOFO Express legitim?

Da. GOFO Express este un curier de colete din SUA cu propriul sistem de urmărire, care urmărește coletele din depozitul expeditorului prin hub-urile GOFO până la stațiile sale de livrare. GOFO afirmă că rețeaua sa din SUA acoperă peste 12.000 de coduri ZIP, ajungând la 75% din populație. GOFO operează rețele și în Canada, Franța, Italia, Spania și Țările de Jos, fiecare cu propriile numere.

### Ce înseamnă Shipping Label Created la GOFO?

Expeditorul a creat eticheta de expediere, iar GOFO nu are încă coletul. Apoi vin `Pick Up Start`, când GOFO pornește să îl ridice, și `Pick Up Success`, odată ce îl are.

### De ce nu funcționează numărul meu de urmărire GOFO?

Verifică să fie un număr GOFO din SUA: GFUS, GF, CR sau MGP. Numerele `GFCA`, `GFFR`, `GFIT`, `GFES` și `GFNL` aparțin rețelelor GOFO din alte țări, iar numerele `YT` aparțin YunExpress. Un colet DHgate livrat de GOFO poate fi căutat în trackerul GOFO și după numărul `FC` al DHLink. Dacă magazinul tocmai ți-a dat numărul, este posibil ca GOFO să nu îl cunoască încă: Peek continuă să verifice. Dacă GOFO nu îl cunoaște nici după două zile și coletul este încadrat la GOFO Express, Peek te roagă să îl verifici, să alegi alt curier sau să ștergi coletul. Dacă arată `Label Cancelled`, nu vine nimic sub acel număr, deci cere magazinului numărul corect.

### De ce are comanda mea AliExpress un număr GOFO?

Cainiao, care urmărește comenzile AliExpress, urmărește unele dintre ele sub numărul GFUS al GOFO atunci când GOFO le livrează în SUA. Pentru un număr GFUS, Peek întreabă GOFO, și de asemenea Cainiao cât timp GOFO arată doar eticheta. Mai multe în [comenzi AliExpress](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-mail și program, formular și chat, fără ridicare personală; FAQ: dovada livrării, relivrare, probleme de adresă, 1–2 zile de la stație, investigația expeditorului, retururi
- [GOFO: Home](https://www.gofo.com/us/) – peste 12.000 de coduri ZIP, 75% din populație
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – termene de expediere, întârzieri și rambursări, contestații card, marfă necomandată
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formatele de numere GOFO și rețelele din alte țări, numere GFUS, CR și MGP, numere FC ale DHLink, numere YunExpress, trackerul și pagina de ajutor GOFO, textele scanărilor, înțelesul lor și ce afișează Peek pentru fiecare, ce afișează pagina GOFO și ce citește Peek, Cainiao
:::
