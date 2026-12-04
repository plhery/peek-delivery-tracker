---
title: Urmărire HYWL: numere TRK și scanări Huiyi Logistics
description: Urmărește un colet HYWL (Huiyi Logistics, 汇一物流) din China: cum arată numerele TRK, ce înseamnă scanările în engleză și chineză și pe cine întrebi.
slug: hywl-urmarire-colet
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) este 深圳市汇一物流有限公司, o companie de logistică din Shenzhen, China, care expediază colete în străinătate pentru comercianții online. Dacă un magazin a trimis comanda ta cu HYWL, numărul tău este format din TRK și încă douăsprezece caractere, sau din patru litere, două cifre, D, patru cifre și patru litere: lipește-l în caseta de mai sus. Sistemul propriu de urmărire al HYWL se află pe site-ul său, în chineză, iar etapele apar în engleză, chineză sau ambele. HYWL nu numește compania care livrează în țara ta.

## Numărul de urmărire HYWL: cum arată

Numerele HYWL apar în două formate, ambele de 15 caractere. Cu caractere inventate:

| Număr | Ce este |
| --- | --- |
| `TRK000000000000` | TRK și douăsprezece caractere, fiecare o cifră sau o literă de la A la F: formatul pe care site-ul HYWL îl oferă ca exemplu. |
| `AAAA00D0000AAAA` | Patru litere, două cifre, D, patru cifre și patru litere: celălalt format al HYWL. |
| `TRK00000000000` | Doar unsprezece caractere după TRK: nu este formatul HYWL. Verifică dacă lipsește un caracter. |

Niciun alt transportator din catalogul Peek nu folosește vreunul dintre aceste formate, dar ambele sunt doar potriviri slabe, așa că Peek verifică mai întâi pe sistemul de urmărire al HYWL înainte de a considera un număr ca aparținând HYWL (mai multe mai jos). Spațiile, cratimele și literele mici nu contează în Peek. Sistemul propriu al HYWL citește numărul exact așa cum este tastat, așa că introdu-l acolo cu majuscule.

**Unde îl găsești.** Vânzătorul rezervă expedierea la HYWL și îți transmite numărul în e-mailul de expediere sau pe pagina comenzii tale. Dacă nu îl găsești, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number).

**Un link de urmărire.** Un link către pagina de urmărire HYWL care se termină cu `?number=` sau `?trackingNumber=` și un număr deschide exact acel colet. Lipește întregul link în Peek: acesta citește numărul și încadrează imediat coletul la Huiyi Logistics.

## Explicația statusurilor de urmărire HYWL

Înregistrarea HYWL oferă fiecărui pas un status și o formulare. Pagina sa de urmărire afișează statusul coletului sus, apoi ora, formularea și locul fiecărui pas, de la cel mai vechi. Statusurile:

| Statusul HYWL | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Picked Up` | HYWL are coletul. | „Received by carrier” |
| `In Transit` | Orice de la plecarea din punctul de preluare HYWL din China până la transportul în interiorul țării tale. | „In transit” |
| `Customs` | O etapă vamală. Cele din codul Peek arată că vama de export a Chinei s-a încheiat. | „In transit” pentru acelea, „At customs” pentru oricare alta |
| `Out for Delivery` | Ieșit la livrare. | „Out for delivery” |
| `Delivered` | Livrat. | „Delivered” |

Formulările spun mai mult. În ordinea în care le primește un colet:

| Ce afișează HYWL | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) a preluat coletul. Este primul pas, cu o localitate și un cod de birou. | „Received by carrier” |
| `Departed Pickup Point`, `离开收寄点` | A plecat din punctul unde l-a preluat HYWL. | „In transit” |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Într-un centru de procesare din China, apoi plecarea din el. | „In transit” |
| `邮件到达处理中心`, `邮件离开处理中心` | A ajuns la un centru de procesare, apoi a plecat din el. | „In transit” |
| `Received by Carrier`, `承运商接收` | Transportatorul de pe linia HYWL a preluat coletul de la HYWL. Nu este o expediere nouă. | „In transit” |
| `Departure from`, `启运` | A plecat din locul indicat între paranteze. | „In transit” |
| `In Transit`, `快件在该国内转运中, 干线中转` | Pe drum. Textul în chineză spune că se deplasează în China, pe ruta principală. | „In transit” |
| `Customs Clearance Completed`, `出口清关完成` | Vama de export a Chinei este gata. Nu este vama țării tale. | „In transit” |
| `Departure from International Hub`, `Arrival at Transit Hub` | A plecat dintr-un hub internațional, apoi a ajuns la un hub de tranzit pe drum. | „In transit” |
| `Arrival at` | A ajuns în țara de destinație, numită prin codul său între paranteze. | „In transit” |
| `邮件在该国内转运中` | Se deplasează în interiorul țării de destinație. | „In transit” |
| `Arrival at Processing Center`, `Departure from Processing Center` | Într-un centru de procesare din țara ta, apoi plecarea din el, cu orașul tău între paranteze. | „In transit” |
| `Dispatching`, `出门投递` | Ieșit la livrare. | „Out for delivery” |
| `Delivered`, `已妥投` | Livrat. | „Delivered” |

**Locuri.** Pașii HYWL din țara ta numesc orașul și codul tău poștal, iar primul pas un oraș și un cod de birou. Peek dă fiecărui pas doar orașul ca loc, dar formularea pasului păstrează codul poștal și orice nume aflat după „signed by” sau 签收人, așa cum le scrie HYWL. Un link partajat arată livrarea ca „Delivered” și omite ceilalți pași care numesc orașul și codul tău poștal.

**Pași în două limbi.** Când HYWL scrie un pas în engleză și apoi în chineză cu același loc (de exemplu `Dispatching`, apoi `出门投递`), Peek păstrează doar jumătatea în engleză, cu locul între paranteze drepte.

**Ore.** Sistemul de urmărire HYWL tipărește fiecare oră fără fus orar. Pașii al căror loc este în chineză, sau în Shenzhen, Guangzhou, Dongguan, Huizhou ori Hong Kong, sunt după ora Beijingului: iarna, ora 20:00 acolo înseamnă prânzul la Londra și 7 dimineața la New York.

**Pași datați în viitor.** Pagina de urmărire HYWL spune că angajații săi creează comenzile și întrețin urmărirea într-un sistem intern de back-office. Înregistrarea sa poate conține pași datați mai târziu decât momentul în care te uiți, iar pagina HYWL îi afișează oricum, sub un status care poate fi și el înainte. Peek reține fiecare astfel de pas de pe pagina HYWL până când ora lui a trecut: un pas din China după ora Beijingului, oricare altul citit ca UTC. Peek se bazează pe pașii pe care îi păstrează, nu pe statusul HYWL. Un pas datat în viitor nu s-a întâmplat încă, nici măcar `Delivered`.

## Cine livrează coletele HYWL

Site-ul HYWL spune că oferă linii cu livrare în străinătate, dar nu numește nicio companie care le livrează, iar sistemul de urmărire HYWL nu oferă nici compania, nici numărul acesteia pentru colet. Nici codul Peek nu numește vreuna, pentru nicio țară. Prin urmare, Peek nu știe cine livrează coletele HYWL în SUA, Regatul Unit, Irlanda, Canada sau Australia și nu le poate preda urmărirea coletului.

Propriii pași ai HYWL merg până la livrare: `Dispatching`, apoi `Delivered`. Peek nu a găsit timpi de livrare HYWL și nici reguli privind încercările de livrare, avizele, punctele de ridicare sau durata de păstrare: acestea aparțin companiei care livrează. Dacă o livrare merge prost, întreabă vânzătorul ce companie livrează comanda ta și care este numărul său de urmărire, apoi vezi [livrare ratată](guide:missed-delivery).

## Colet HYWL care nu ajunge sau urmărire blocată

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。”** Sistemul de urmărire HYWL afișează acest mesaj când nu găsește numărul sau nu poate răspunde: „nu se poate obține urmărirea acum, verifică dacă numărul este corect sau încearcă din nou mai târziu”. Verifică numărul caracter cu caracter, cu majuscule. Dacă nu apare nimic după câteva zile, întreabă vânzătorul dacă coletul a fost într-adevăr expediat.

**„已查到单号，暂无更多轨迹节点。”** „Număr găsit, deocamdată fără alți pași de urmărire”: comanda există, dar HYWL nu a adăugat încă niciun pas. Întreabă vânzătorul când a fost predat coletul.

**Pagina HYWL arată mai mult decât Peek.** Peek reține pașii de pe pagina HYWL datați după momentul verificării, așa că pagina HYWL poate arăta pași pe care Peek nu îi arată. Verifică orele lor: un pas datat în viitor nu s-a întâmplat încă. Ghidează-te după estimarea de livrare dată de magazin și întreabă vânzătorul odată ce a trecut. Mai multe în [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating) și [urmărirea unui colet din China](guide:tracking-from-china).

**Nimic după `Arrival at`.** Coletul a ajuns în țara ta. În Irlanda și în restul UE, o comandă online din afara UE plătește €3 taxă vamală per tip de produs când valorează €150 sau mai puțin (din 1 iulie 2026) și, din 1 noiembrie 2026, o taxă de procesare UE de €2 per tip de produs indiferent de valoare. HYWL nu spune cine le plătește. Dacă ți se cere să plătești taxe de import, vezi [colete reținute la vamă](guide:customs). Dacă stă zile întregi, întreabă vânzătorul ce companie îl livrează și sub ce număr.

**`Delivered`, dar nu a venit nimic.** Verifică mai întâi ora pasului: dacă este încă în viitor, pasul nu s-a întâmplat. Dacă a trecut, anunță vânzătorul și întreabă ce companie a livrat. Vezi [livrat, dar neprimit](guide:delivered-not-received).

**Pierdut sau returnat.** Vânzătorul a comandat expedierea prin HYWL, așa că vânzătorul sau platforma este locul unde ceri o rambursare sau un colet nou. Vezi [colete pierdute](guide:lost-parcel) și [returnat la expeditor](guide:returned-to-sender).

## Număr de contact și relații clienți HYWL

Verificat la 30 octombrie 2026, site-ul HYWL este în chineză și scris pentru vânzătorii care rezervă expedieri. Oferă o adresă în districtul Yantian din Shenzhen și 待补充 („va fi adăugat”) acolo unde ar trebui să fie numărul de telefon și adresa de e-mail.

Vânzătorul a rezervat expedierea la HYWL și este cel pe care trebuie să îl întrebi despre comanda ta, iar platforma dacă vânzătorul nu răspunde.

## Urmărește un colet HYWL cu Peek

[Peek](/) nu poate fi sigur de un număr HYWL doar după formă. Lipește-l oricum: Peek urmărește peste 4 500 de transportatori. În timp ce îl adaugi, Peek întreabă sistemul HYWL („Checking tracking services…”) și afișează „Huiyi Logistics has this parcel.” când sistemul cunoaște numărul. Altfel, apasă „Change” și alege Huiyi Logistics sub „Fits this number” (tastarea HYWL sau 汇一物流 îl găsește de asemenea), sau folosește „Change carrier” la un colet pe care l-ai adăugat deja.

Dacă adaugi un număr TRK fără să alegi un transportator și HYWL nu îl listează încă, Peek afișează „Probably Huiyi Logistics” și „Waiting for Huiyi Logistics’s first scan” și continuă să întrebe. După o săptămână îți cere să verifici numărul sau să alegi alt transportator.

Peek afișează statusul, fiecare pas cu locul lui și țara de destinație când înregistrarea HYWL o oferă. Citește pașii din China după ora Beijingului, stabilește ora celorlalți din locul sau etapa pe care se afla coletul și afișează fiecare oră în fusul orar al dispozitivului tău, cele mai noi primele; pe peektracker.com și în aplicațiile pentru iPhone și Android, istoricul se încheie cu „Times are in your time zone:” și numele acestuia. Omite țara de origine. Cât timp coletul este pe drum, traseul de pe harta ta se poate termina în orașul tău; linkurile partajate nu îl arată. HYWL nu oferă dată estimată de livrare, greutate, compania care livrează sau numărul ei, numele expeditorului ori destinatarului sau dovadă de livrare, așa că Peek nu afișează niciuna dintre ele.

Când sistemul de urmărire HYWL nu poate fi accesat, Peek întreabă în schimb servicii de urmărire și afișează istoricul pe care acestea îl păstrează, în cuvintele lor. Copiile lor pot arăta pași datați în viitor, dar un pas datat cu mai mult de o oră după verificarea Peek nu devine niciodată statusul coletului. Așa că verifică ora fiecărui pas.

Peek rămâne pe sistemul de urmărire HYWL: dacă vânzătorul îți dă numărul companiei de livrare, adaugă-l ca un colet separat. Cât timp ai coletul deschis, sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute. Cu `Dispatching` sau `出门投递`, coletul afișează „Out for delivery” și, în aceleași condiții, Peek verifică până la fiecare 2 minute, dar numai cât timp propriul sistem HYWL răspunde, în ziua acelui pas și de la ora 6:00 locală; cât timp răspund servicii de urmărire, verifică din oră în oră, la fiecare 3 ore după o zi fără noutăți și în acea zi până la fiecare 15 minute doar cât timp ai coletul deschis sau notificările pornite. Altfel, și după două zile fără noutăți (12 ore cât timp coletul încă arată „Label created” sau „Received by carrier”), Peek verifică din oră în oră, și la fiecare 6 ore după șapte zile fără noutăți la „Label created”. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Te poate notifica la fiecare scanare, doar la etapele importante sau doar la livrare: „Important steps” acoperă `Dispatching` și `Delivered`, nu vama de export sau sortarea HYWL. Peek nu poate contacta HYWL sau vânzătorul în locul tău.

## Întrebări despre urmărirea HYWL

### Ce este HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), o companie de logistică din Shenzhen, China. Spune că a fost fondată în 2013 și expediază colete în străinătate pentru comercianți online transfrontalieri și companii comerciale. Numerele sale încep cu TRK sau au litera D între cifre.

### Unde pot urmări un colet HYWL?

În caseta de mai sus, sau pe pagina de urmărire HYWL la szhywl.it.com, în chineză: tastează numărul cu majuscule și apasă 官网查询. Celălalt buton, 17TRACK 查询, deschide același număr pe 17TRACK, un serviciu de urmărire.

### Ce înseamnă 出门投递 și 已妥投 în urmărirea HYWL?

出门投递 înseamnă ieșit la livrare, `Dispatching` în formularea în engleză a HYWL. 已妥投 înseamnă livrat: `Delivered`. Verifică ora pasului: pagina de urmărire HYWL arată și pași datați în viitor, iar aceștia nu s-au întâmplat încă.

### Cine livrează coletele HYWL în țara mea?

HYWL nu spune, iar sistemul său de urmărire nu oferă nicio companie de livrare sau număr; nici codul Peek nu numește vreuna. Întreabă vânzătorul ce companie livrează comanda ta.

### Pe cine contactez pentru un colet HYWL lipsă?

Vânzătorul de la care ai comandat: el a rezervat expedierea la HYWL. Site-ul HYWL nu afișează niciun număr de telefon sau e-mail, doar 待补充 („va fi adăugat”).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – numele companiei, Shenzhen, 2013, clienți și servicii, livrare în străinătate, cele două butoane ale paginii de urmărire, adresă în Yantian, telefon și e-mail „va fi adăugat”
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – urmărire publică, comenzi și urmărire întreținute în back-office, mesajele sale, ore afișate așa cum sunt stocate, linkul care deschide un singur colet
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxă vamală €3 per tip de produs până la €150 din 1 iulie 2026, taxă de procesare €2 din 1 noiembrie 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nume, formate de numere și potrivirea lor slabă, linkuri, coduri, formulări și etape, jumătatea în engleză a pașilor bilingvi, locuri și coduri poștale, ora Beijingului, pași datați în viitor reținuți, fără companie de livrare, ce afișează și ce omite Peek
:::
