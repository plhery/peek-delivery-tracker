---
title: Urmărire JD Logistics: numere JD, statusuri și contact
description: Urmărește un colet JD Logistics (京东物流): cum arată numerele JD și VG, ce înseamnă pașii JD, cine livrează în SUA și cum contactezi JD.
slug: jd-logistics-urmarire-colet
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) este divizia de logistică a JD.com, listată la rândul ei la bursa din Hong Kong. În străinătate operează sub brandurile JoyLogistics și JoyExpress: expediază stocurile vânzătorilor din depozitele sale din SUA, Regatul Unit, Australia și alte țări și transportă colete din China pentru comercianții online. Poți urmări un colet pe [site-ul internațional de urmărire JD](https://www.jingdonglogistics.com/Tracking), în engleză, sau lipind numărul în caseta de mai sus. Numărul vine de la magazinul care a expediat comanda ta.

## Numărul de urmărire JD Logistics: cum arată

Formatele pe care Peek le recunoaște ca JD Logistics și unul care nu este, cu cifre inventate:

| Număr | Ce este |
| --- | --- |
| `JD4829105736491` | JD și 13 cifre: un AWB JD Logistics. |
| `JDA482910573649` | JD, o literă și 12 cifre: tot JD Logistics. |
| `JDAP48291057364` | JD, două litere și 11 cifre: tot JD Logistics. |
| `VG48291057364` | VG și 11 cifre: tot JD Logistics, dar și numerele La Poste pot avea această formă, așa că Peek nu indică JD imediat (mai jos). |
| `JD482910573649182736` | JD și 18 cifre: nu este JD Logistics. [DHL Paket](carrier:dhl) folosește această formă. |

Literele mici, spațiile și cratimele nu contează în Peek. Site-ul internațional de urmărire JD acceptă până la 100 de numere odată, separate prin spații: apasă Enter sau „Track”.

**Unde îl găsești.** Magazinul care a rezervat JD îl oferă în e-mailul de expediere sau pe pagina comenzii tale. Dacă nu îl găsești, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number).

**Un colet în interiorul Chinei.** Un colet aflat pe drum în China, de exemplu către depozitul unui expeditor intermediar, se urmărește pe site-ul chinez al JD, [jdl.com](https://www.jdl.com/orderSearch). Tastează numărul de AWB sau de colet sub `运单查询` (căutare AWB) și apasă `立即查询` (caută acum). Acceptă mai multe numere, separate prin virgule, spații sau rânduri noi.

## Statusurile de urmărire JD Logistics explicate

Urmărirea internațională JD oferă fiecare pas în engleză, cu locul unde a avut loc. Aceștia sunt pașii văzuți de Peek în cuvintele JD, în ordinea în care îi întâlnește un colet plecat dintr-unul dintre depozitele JD din străinătate:

| Ce spune JD | Statusul Peek | Ce înseamnă pentru tine |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier” | Comanda ta a fost pregătită într-un depozit JD, unde se afla deja stocul vânzătorului. |
| `Weighed at Warehouse.` | „Received by carrier” | Cântărit în același depozit înainte de plecare. |
| `Departed from Warehouse.` | „In transit” | A părăsit depozitul JD. |
| `Handed over to Carrier` | „In transit” | JD l-a predat curierului care livrează în zona ta. |
| `Shipping Label Created` | fără schimbare | Eticheta acelui curier, transmisă prin JD. Statusul coletului rămâne neschimbat. |
| `Arrived at GOFO Regional Hub` | „In transit” | În SUA: GOFO Express, curierul pe care istoricul JD îl arată livrând acolo, l-a scanat la hubul său. |

**Un colet din China** parcurge alți pași, în această ordine. Mai întâi `Shipment Picked up` (ridicat de la magazin), apoi `Arrived at Warehouse`, `Weighed at Warehouse` și `Consolidation Completed` la depozitul JD din China, unde rămâne până la plecare: toți ca „Received by carrier”. Consolidat înseamnă ambalat împreună cu alte colete pentru zbor, nu livrat. Apoi, toți ca „In transit”: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (vămuire la export finalizată), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (ortografia JD: agentul vamal a ridicat coletul vămuit, nu tu) și `Handover to local carrier`. În SUA urmează pașii GOFO sub codurile JD: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (încărcat la un hub GOFO) și `Arrived at GOFO Delivery Station` („In transit”), apoi `Out for Delivery` („Out for delivery”).

**Numărul curierului local.** Pe site-ul JD, linia `Departed from Warehouse.` la un colet din China se termină cu „Tracking no” și numărul pe care curierul local din zona ta l-a dat coletului (în SUA, un număr GOFO care începe cu GFUS). Peek elimină acel număr din linie, dar interoghează cu el sistemul curierului respectiv atunci când forma numărului identifică curierul, așa cum GFUS și 14 cifre identifică GOFO. Odată ce GOFO afișează o scanare cel puțin la fel de recentă ca ultima de la JD, Peek urmărește coletul acolo, păstrează pașii JD în istoric, iar coletul afișează „Delivery with GOFO Express”. Pentru un număr pe care Peek nu îl poate lega de un curier, caută-l pe site-ul curierului local.

Peek citește ceilalți pași JD după codul pe care JD îl dă fiecăruia: comanda creată („Label created”); vămuire începută („At customs”); vămuire finalizată, descărcare sau încărcare la un centru de sortare, descărcare la sediul de destinație și un colet trimis mai departe sau sosit la un centru de sortare din străinătate („In transit”); curierul JD pe drum spre tine („Out for delivery”); semnat la primire („Delivered”). Fiecare linie păstrează cuvintele JD. Linia JD pentru ieșire în livrare include numele curierului și numărul lui de telefon: Peek le elimină pe amândouă.

**Linii din urmărirea chineză JD.** Pentru un colet din interiorul Chinei, liniile sunt în chineză. Printre ele: `京东快件已取件` (ridicat de la expeditor), `已到达【…】` (sosit la locația din paranteze: un centru de sortare sau stația de livrare înainte de traseul curierului), `正在派送中` (în curs de livrare) și `已送达` (livrat).

## Livrarea JD Logistics în SUA, Regatul Unit, Canada și Australia

**Colete din China.** Serviciul JD Cross-Border Parcels, pentru vânzătorii online care expediază din China, enumeră SUA, Regatul Unit, Australia, Canada, Mexic și Rusia. Vânzătorii aleg transport standard, expres sau economic. JD trimite coletele cu avionul, apoi le predă partenerilor locali pentru ultima etapă, care durează în medie 3 până la 6 zile lucrătoare, spune JD. Nu numește acești parteneri. În SUA, istoricul JD arată că livrează [GOFO Express](carrier:gofo), iar pașii GOFO apar în propria urmărire JD.

**Colete dintr-un depozit JD din apropierea ta.** JD operează și depozite în străinătate: în SUA (New Jersey, Los Angeles și Atlanta), în Anglia și în Sydney, printre altele. Un vânzător care păstrează stoc acolo poate expedia comanda ta din interiorul țării tale: atunci istoricul arată mai întâi `Picking Completed.` și `Weighed at Warehouse.`. Un colet din China începe în schimb cu `Shipment Picked up`.

Paginile JD nu spun câte încercări de livrare face curierul local sau unde așteaptă un colet ratat: depinde de curierul din țara ta. Vezi [livrare ratată](guide:missed-delivery).

**Vamă.** Un colet din China trece prin vama țării tale. Regulile JD pentru serviciul expres internațional din China spun că la vămuire pot apărea taxe vamale și impozite, că expeditorul sau destinatarul le plătește și că tariful de transport nu le include. Întreabă magazinul dacă prețul tău le-a inclus. Mai multe în [colete reținute la vamă](guide:customs).

## Colet JD Logistics care nu se actualizează, pierdut sau returnat

**Încă nimic.** Dacă site-ul JD nu găsește nimic sub acest număr, verifică-l cu vânzătorul. Peek afișează „Waiting for JD Logistics” și continuă să verifice.

**Fără actualizare de zile întregi.** Când un colet aflat la „Label created”, „Received by carrier” sau „In transit” nu a avut nicio scanare nouă de 4 zile, Peek notează că adesea coletele devin tăcute pe zboruri lungi, la vamă sau peste weekend (după trei săptămâni fără scanare îți spune în schimb să întrebi vânzătorul) și adaugă un link „Get help from JD Logistics” către pagina de contact JD (odată ce GOFO a preluat, „Get help from GOFO Express” și pagina de suport GOFO). Un colet aflat încă la „Label created” nu primește niciunul dintre aceste două mesaje: Peek afișează „The sender hasn’t handed it to JD Logistics yet.” Mai multe în [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating) și [urmărirea coletelor din China](guide:tracking-from-china).

**Întârziat sau pierdut.** Vânzătorul a rezervat JD, așa că întreabă mai întâi vânzătorul. Pentru serviciul expres internațional din China, regulile JD numesc timpul estimat de livrare de pe AWB doar orientativ: JD nu rambursează transportul și nu plătește despăgubiri în caz de întârziere. Vezi [colete pierdute](guide:lost-parcel).

**Returnat.** Regulile JD pentru expresul internațional din China nu oferă serviciu de retur odată ce un colet a părăsit China continentală. Pentru a returna o comandă, întreabă magazinul cum să procedezi. Vezi [returnat la expeditor](guide:returned-to-sender).

**Livrat, dar nu e acolo.** Întreabă magazinul, verifică la vecini și la recepția clădirii tale și vezi [livrat, dar neprimit](guide:delivered-not-received).

## Serviciul clienți și contact JD Logistics

Pagina internațională [Contact Us a JD](https://www.jingdonglogistics.com/contact) oferă serviciul clienți pe țări, cu programul de lucru:

- **Statele Unite**: org.cs.us1@jd.com, de luni până vineri, între 8:00 și 17:00.
- **Regatul Unit**: org.cs.eu1@jd.com, de luni până vineri, între 9:00 și 18:00, același serviciu clienți ca pentru Germania, Țările de Jos și Franța.
- **Australia**: +61 (02) 87239755 și org.cs.intl1@jd.com, de luni până vineri, între 9:00 și 18:00.

JD nu numește niciun fus orar pentru acest program, este închis de sărbătorile legale și nu listează contact pentru Canada sau Irlanda. În China, linia telefonică JD este 950616, scrisă 0086 950616 pe pagina în engleză International Express a JD; [pagina Contact Us de pe jdl.com](https://www.jdl.com/en/contactUs) are și un buton „Online Consultation”. Despre comanda în sine, întreabă magazinul: vânzătorul a rezervat JD, nu tu.

## Urmărește un colet JD Logistics cu Peek

[Peek](/) recunoaște imediat JD Logistics după formele JD… din tabelul de mai sus. Un număr VG se potrivește și cu forma La Poste: Peek îl verifică la La Poste și alte servicii de urmărire, iar dacă nu îl găsesc, apasă „Change” și alege JD Logistics. Un link de urmărire jingdonglogistics.com cu `waybillCodes=` încadrează coletul sub JD Logistics indiferent ce număr conține; dintr-un link jdl.com, Peek preia numărul doar când are una dintre formele JD…. Dacă numărul tău JD arată diferit, lipește-l oricum: Peek urmărește peste 4.500 de curieri. Apoi apasă „Change” și alege JD Logistics sub „All carriers” (căutarea Jingdong sau 京东物流 îl găsește de asemenea), sau folosește „Change carrier” la un colet pe care l-ai adăugat deja.

Peek citește urmărirea internațională JD: statusul, fiecare pas în cuvintele JD cu orașul și țara (în engleză, chiar și atunci când JD scrie țara în chineză) și ora livrării. Orele sunt citite după ceasul locului care a făcut scanarea și afișate în fusul orar al dispozitivului tău; pe peektracker.com și în aplicațiile pentru iPhone și Android, o linie sub istoric numește acel fus. Peek nu afișează o dată estimată de livrare pentru coletele JD. Elimină detaliile destinatarului și fotografiile de livrare pe care le poate conține urmărirea JD, numele și numărul de telefon al curierului, precum și numărul curierului local de la sfârșitul unei linii de plecare.

Pentru numerele JD ale coletelor din interiorul Chinei (JD și 13 cifre începând cu 0; JDJ, JDK, JDV sau JDX și 12 cifre; JDVA, JDVB, JDVC sau JDAZ și 11), Peek deschide urmărirea chineză a JD pe jdl.com în locul celei internaționale. Pentru JDW și 12 cifre, sau JDAP și 11, citește doar urmărirea internațională; pentru alte numere JD, mai întâi pe cea internațională, apoi pe cea chineză când prima nu are nimic. Peek afișează liniile chinezești în chineză, fără numele curierului, numărul de telefon sau numele celui care a semnat. Urmărirea chineză JD cere adesea o verificare pe care Peek nu o poate trece: Peek o lasă apoi în pace pentru acel număr timp de 6 ore sau mai mult, până la o zi, așa că dacă un colet din interiorul Chinei nu afișează nimic în Peek, caută-l pe jdl.com. Un răspuns gol de la JD nu dovedește că numărul este greșit: Peek continuă să verifice.

Cât timp ai coletul deschis, sau în ziua livrării lui cu notificările pornite, Peek verifică până la fiecare 10 minute și până la fiecare 2 minute (la fiecare 5 când trebuie să deschidă urmărirea chineză JD) de la ora 6:00 ora locală în ziua în care JD scanează coletul ca ieșit în livrare, cât timp propriul sistem JD răspunde; altfel din oră în oră. Doar prin servicii de urmărire, este din oră în oră, la fiecare 3 ore după o zi liniștită și până la fiecare 15 minute în ziua în care este în curs de livrare cât timp îl ai deschis sau ai notificările pornite. Când alt curier preia livrarea, Peek urmează ritmul curierului care livrează coletul. După două zile fără noutăți (12 ore cât timp coletul încă afișează „Label created” sau „Received by carrier”), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Te poate notifica pentru „Every scan”, „Important steps” sau „Delivery only”. Nu poate contacta JD sau magazinul în locul tău.

## Întrebări despre urmărirea JD Logistics

### Este JD Logistics de încredere?

Da. JD.com a început să își construiască rețeaua logistică națională în 2007, a înființat JD Logistics ca grup de afaceri în 2017 și l-a listat la Bursa din Hong Kong în mai 2021 (cod bursier 2618). La data de 30 iunie 2026 avea, potrivit companiei, peste 1.600 de depozite proprii, plus 2.000 operate de terți, pe 26 de piețe.

### Cum urmăresc un colet JD Logistics?

Pe jingdonglogistics.com/Tracking, sau pe jdl.com pentru un colet din interiorul Chinei. Sau lipește numărul în caseta de mai sus.

### Cine livrează coletele JD Logistics în SUA?

JD nu își numește partenerii locali. În SUA, istoricul JD arată că livrează GOFO Express: după `Handed over to Carrier` sau `Handover to local carrier` apar pași precum `Arrived at GOFO Regional Hub` și `Arrived at GOFO Delivery Station`, chiar în urmărirea JD. Când linia de plecare JD oferă numărul GFUS al GOFO, Peek urmărește coletul și pe sistemul GOFO odată ce GOFO l-a scanat.

### De ce nu se actualizează urmărirea mea JD Logistics?

JD nu are încă nimic sub acest număr, coletul este într-un zbor sau la vamă, ori curierul local nu a raportat încă. După 4 zile fără scanare, întreabă vânzătorul sau serviciul clienți JD pentru țara ta. Pentru un colet din interiorul Chinei, verifică jdl.com.

### Cum contactez JD Logistics?

Prin pagina Contact Us de pe jingdonglogistics.com, care oferă serviciul clienți și programul pentru SUA, Regatul Unit, Australia și alte țări, nu și pentru Canada sau Irlanda. În China, prin pagina Contact Us de pe jdl.com. Despre comanda ta, întreabă mai întâi magazinul.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – urmărire în engleză, până la 100 de numere separate prin spații, Enter sau „Track”
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – activitatea logistică a JD.com, HKEX 2618, JoyLogistics și JoyExpress, depozite și piețe la 30 iunie 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – adrese de e-mail pentru serviciul clienți, numărul pentru Australia, program și zile închise pe țări, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – țări deservite, opțiuni de expediere, zboruri, parteneri locali pentru ultima etapă, 3 până la 6 zile lucrătoare
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – depozite din SUA
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – depozit din Anglia
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – depozite din Sydney
- [JDL: 运单查询 (căutare AWB)](https://www.jdl.com/orderSearch) – urmărire în chineză, număr de AWB sau colet, mai multe numere
- [JDL: 服务细则 (reguli de serviciu)](https://www.jdl.com/serviceDetails) – expres internațional: taxe vamale și impozite, estimare doar orientativă, fără retururi după plecarea în străinătate
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – expres din China către destinatari din străinătate, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – linia 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, listare la Hong Kong în mai 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – forme de numere și linkuri, formulările și codurile pașilor JD, GOFO în istoricul JD, ce citește și ce elimină Peek, urmărirea chineză JD și ce numere o deschid, predarea către GOFO
:::
