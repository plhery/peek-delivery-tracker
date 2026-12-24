---
title: Urmărire ECMS Express: numere, scanări și cine livrează
description: Urmărește un colet ECMS Express (易客满): cum arată numerele de 16 caractere, ce înseamnă scanările, cine livrează și contactul ECMS.
slug: ecms-express-urmarire-colet
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, cunoscut și ca ECMS Global) este o companie internațională de curierat expres care transportă colete pentru magazine online. Dacă un magazin ți-a trimis comanda prin ECMS, numărul are 16 caractere și începe cu EC, ES, AP sau AX: lipește-l în caseta de mai sus. ECMS transportă coletul peste graniță și prin vamă, apoi un curier local îl livrează.

## Numărul de urmărire ECMS Express: cum arată

Numerele ECMS au 16 caractere: EC, ES, AP sau AX, apoi trei până la cinci litere și cifre pentru restul. Cu caractere inventate:

| Număr | Ce este |
| --- | --- |
| `ECLAX48291057364` | EC, trei litere și unsprezece cifre: număr ECMS. |
| `ECSZXA4829105736` | EC, patru litere și zece cifre: tot ECMS. |
| `ECSZXAB482910573` | EC, cinci litere și nouă cifre: tot ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Aceleași structuri, începând cu ES, AP sau AX. |
| `ECLAX4829105736` | Doar 15 caractere: nu este formatul ECMS. Verifică dacă lipsește o cifră. |

Niciun alt curier din catalogul Peek nu folosește aceste structuri. Spațiile și literele mici nu contează în Peek.

**Unde îl găsești.** ECMS tipărește numărul pe scrisoarea de trăsură de pe eticheta coletului, iar magazinul îl transmite în e-mailul de expediere sau pe pagina comenzii tale. Dacă nu îl găsești, vezi [cum găsești numărul de urmărire](guide:find-tracking-number).

**Un link de urmărire.** Un link către pagina de urmărire ECMS care se termină cu `?number=` urmat de un număr completează acel număr și deschide verificarea prin imagine. Alte linkuri ECMS poartă numărul după `orderNumber=` sau `trackingno=`. Poți lipi oricare dintre ele în Peek: acesta găsește numărul ECMS din link.

## Statusurile de urmărire ECMS Express explicate

Pagina de urmărire ECMS îți cere mai întâi să treci o verificare prin imagine („Security verification”). Apoi rezumă coletul într-una dintre cele opt etichete, de la Shipment Information Received la Delivered sau Exception, și listează scanările de la cea mai nouă, cu dată, oră și loc. Peek afișează fiecare scanare cu formularea din înregistrarea ECMS. În ordinea în care le primește un colet:

| ECMS scrie | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Magazinul a trimis către ECMS detaliile coletului. ECMS nu are încă coletul. | „Label created” |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS a primit actele necesare pentru vamă sau a verificat identitatea destinatarului. Încă nu este o scanare a coletului. | „Label created” |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Depozitul ECMS de la începutul traseului are coletul: prima scanare reală. | „Received by carrier” |
| `Parcel has arrived at export distribution warehouse` | La depozitul de distribuție pentru export al ECMS, în aceeași zi cu prima scanare. | „In transit” |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | A plecat din acel depozit. | „In transit” |
| `Flight departure`, `Flight arrival` | Zborul a decolat, apoi a aterizat. | „In transit” |
| `Arriving notification received from terminal` | Terminalul cargo al aeroportului confirmă sosirea încărcăturii zborului. | „In transit” |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Depozitul ECMS de la aeroportul de sosire: coletul intră înainte de vama de import și pleacă odată ce aceasta se încheie. | „In transit” |
| `Shipment started customs clearance process.` | Vama din țara de destinație efectuează vămuirea. | „At customs” |
| `Shipment completed customs clearance process.` | Vama de import l-a eliberat. | „In transit” |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | La centrul din țara de destinație, unde este cântărit și așteaptă curierul local. | „In transit” |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS predă coletul curierului local care îl livrează. De acum poate apărea numărul acestuia. | „In transit” |
| `Return to origin` | O problemă la centrul de destinație, nu întotdeauna un retur: în istoricul păstrat în codul Peek, curierul local a preluat coletul a doua zi și livrarea a continuat. | „Needs attention” |
| `Local carrier has accepted package for final delivery` | Curierul local a preluat coletul. | „In transit” |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | În tranzit prin rețeaua curierului local, așa cum transmite ECMS. A doua linie poate reapărea în zilele următoare. | „In transit” |
| `Shipment is out for delivery.` | În curs de livrare. | „Out for delivery” |
| `Available for pickup` | Curierul local păstrează coletul ca să îl ridici. | „Ready for pickup” |
| `Shipment delivered to customer` | Livrat. | „Delivered” |

**În chineză.** Unele istorii redau acești pași în chineză, iar Peek le atribuie aceeași etapă ca echivalentelor lor în engleză: `发货预报已收到，正在等待货物到达我们的始发站仓库` (detalii primite, în așteptarea coletului), `干线航班起飞` și `干线航班已到达` (zborul a decolat, a aterizat), `货物已进入清关流程` (în vamă), `货物已清关放行` (vămit), `货物已到达目的站仓库` (la depozitul de destinație) și `货物出库前往配送中心安排最终派送` (în drum spre curierul local).

**Ore.** ECMS atribuie propriilor scanări ora și decalajul UTC al stației care le-a făcut, iar Peek le citește ca atare. Scanările curierului local transmise de ECMS poartă decalaj zero: Peek le citește ca UTC, cu excepția cazului în care o scanare din acel flux ar cădea cu mai mult de zece minute după momentul în care ECMS a înregistrat-o; atunci Peek citește orele fluxului ca ore locale, datate după loc. O linie de zbor (`Flight departure`, `Flight arrival`) marcată exact la miezul nopții indică doar ziua zborului și apare în Peek ca acea zi, fără oră. Vezi și [urmărirea unui colet din China](guide:tracking-from-china).

## Cine livrează coletele ECMS Express

Pentru ultima etapă, ECMS spune că are parteneriate „cu transportatori locali de încredere”. Pagina de urmărire poate menționa acest curier într-o casetă „Last Mile Delivery”, ca „LM Provider”, cu numărul propriu al curierului sub „LM Tracking No.” și un link „Track with …”. În istoriile păstrate în codul Peek, curierul local din Statele Unite este [SpeedX](carrier:speedx), ale cărui scanări ECMS le transmite ca `Parcel in transit during last mile delivery`.

**Cât durează.** ECMS spune că depinde de origine, destinație și serviciu. Din Statele Unite, pagina sa de servicii indică 3 până la 6 zile lucrătoare către Regatul Unit, 3 până la 11 către Canada, 3 până la 8 către Australia și 4 până la 8 către Uniunea Europeană.

**Încercările de livrare și ridicarea** urmează regulile curierului local, așa că întreabă-l pe acesta: ECMS nu publică reguli pentru destinatari. Vezi [livrare ratată](guide:missed-delivery).

## Coletul ECMS Express nu sosește sau urmărirea s-a blocat

**„We could not find a shipment for this tracking number.”** Urmărirea ECMS nu cunoaște numărul: o greșeală de tastare sau magazinul nu a trimis încă detaliile la ECMS. Peek afișează „Waiting for ECMS Express” și continuă să verifice. Verifică numărul; dacă nu apare nimic după câteva zile, întreabă vânzătorul dacă coletul a fost trimis cu adevărat. Dacă după două zile ECMS tot nu cunoaște numărul și niciun serviciu de urmărire nu îl găsește, Peek anunță acest lucru și adaugă că un colet din străinătate poate apărea abia după câteva zile.

**Blocat pe `Virtual Manifest has been received`.** ECMS are detaliile, nu și coletul. Întreabă magazinul când a predat coletul.

**Blocat la vamă.** După `Shipment started customs clearance process.`, coletul așteaptă vama din țara ta. Secțiunea FAQ a ECMS spune că la expedierile DDU sau DAP destinatarul poate fi nevoit să plătească taxe vamale și impozite înainte de livrare; la expedierile DDP expeditorul le plătește de obicei în avans. Pagina britanică de asistență a ECMS adaugă că ECMS nu livrează până când taxele vamale și impozitele nu sunt plătite și începe returul coletului dacă plata nu este primită în 30 de zile. Dacă ți se cere să plătești, vezi [colete reținute la vamă](guide:customs).

**Nimic după `Shipment is tendering to third party carrier for final delivery.`** Curierul local are coletul sau îl va primi în curând, iar urmărirea lui proprie poate fi înaintea celei ECMS. Găsește numele și numărul lui în caseta „Last Mile Delivery” de la ECMS și, dacă Peek nu urmărește deja coletul acolo, adaugă și acel număr în Peek. Mai multe în [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating).

**Livrat, dar nu a ajuns nimic.** Întreabă curierul local unde a lăsat coletul, apoi anunță vânzătorul. Vezi [livrat dar neprimit](guide:delivered-not-received).

**Pierdut, deteriorat sau produse greșite.** Secțiunea FAQ a ECMS te trimite la magazin sau vânzător pentru înlocuire sau rambursare. Doar expeditorul poate depune o reclamație la ECMS, în scris în termen de 30 de zile de la acceptarea coletului de către ECMS, așa că anunță rapid magazinul. Vezi [colete pierdute](guide:lost-parcel).

**Returnat.** Printre motivele ECMS se numără articole interzise sau restricționate, date de expediere greșite ori incomplete, probleme vamale, taxe și impozite neplătite și un destinatar care nu poate finaliza pașii vamali. Doar linia `Return to origin` nu este dovada unui retur: dacă scanările curierului local nu apar în câteva zile, întreabă vânzătorul. Vezi [returnat expeditorului](guide:returned-to-sender).

**Anularea sau modificarea comenzii.** ECMS nu poate face asta: este doar transportatorul. Întreabă vânzătorul.

## Număr de contact și serviciu clienți ECMS Express

Pagina Contact Us a ECMS enumeră aceste numere pentru țări vorbitoare de engleză, fără fus orar pentru program. Canada și Irlanda nu au o intrare proprie.

- **Statele Unite**: +1 626 956 5388, customerserviceus@ecmsglobal.com, luni până vineri, 09:00–18:00.
- **Regatul Unit**: 01753 528888, cs.uk@ecmsglobal.com, luni până vineri, 08:30–17:00.
- **Australia**: +61 2 8317 6262, cs.au@ecmsglobal.com, luni până vineri 11:00–20:00, sâmbătă 11:00–15:00.
- **Formular de mesaj**: „Shipment Support” ca tip de solicitare, cu un câmp pentru numărul de urmărire. Fiecare regiune are și o adresă de e-mail.

## Urmărirea unui colet ECMS Express cu Peek

[Peek](/) recunoaște un număr ECMS după formă și interoghează pagina de urmărire ECMS cu el. Nu este nevoie de cont, cod poștal sau număr de telefon.

Verificarea prin imagine a ECMS este o adunare sau o scădere cu numere de o cifră. Peek o citește singur și, dacă eșuează, mai încearcă o dată cu o imagine nouă. Când ECMS tot nu răspunde, Peek întreabă între timp serviciile de urmărire și afișează istoricul pe care îl dețin acestea, cu propriile lor formulări.

Peek afișează statusul, fiecare scanare cu oraș, regiune și țară, precum și țara de destinație, de la cea mai nouă, cu toate orele în fusul orar al dispozitivului tău; pe peektracker.com și în aplicațiile pentru iPhone și Android, istoricul se încheie cu „Times are in your time zone:” și numele acestuia. Omite referința magazinului și orice linkuri de plată din înregistrarea ECMS și nu afișează greutatea sau data estimată de livrare.

Când înregistrarea ECMS numește un curier local pe care Peek îl cunoaște, Peek afișează „Delivery with” acel curier, cu numărul lui atunci când scanările ECMS oferă unul. Cât timp acel curier are doar anunțul coletului, fără nicio scanare proprie, afișează în schimb „Announced to …, not received yet”. Dacă Peek citește propriul sistem de urmărire al acelui curier, îl interoghează și pe el, iar odată ce acesta afișează o scanare cel puțin la fel de recentă ca ultima de la ECMS, Peek urmărește coletul acolo și păstrează scanările ECMS. Altfel, adaugă „LM Tracking No.” ca un colet separat: Peek urmărește peste 5.500 de curieri.

Cât timp ai coletul deschis, sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute, și până la fiecare 2 minute de la ora 6:00 ora locală în ziua în care coletul iese la livrare, cât timp răspunde propria pagină de urmărire ECMS; altfel la fiecare oră. În ziua livrării, după câteva ore fără noutăți, Peek verifică mai rar. Doar prin servicii de urmărire, verificarea are loc la fiecare oră, la fiecare 3 ore după o zi liniștită și până la fiecare 15 minute în ziua ieșirii la livrare cât timp îl ai deschis sau notificările sunt pornite. Odată ce Peek urmărește coletul la curierul local, urmează ritmul acelui curier. După două zile fără noutăți (12 ore cât timp coletul încă afișează „Label created” sau „Received by carrier”), Peek verifică o dată pe oră, iar după șapte zile fără noutăți la „Label created”, o dată la 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Îți poate trimite notificări pentru „Every scan”, „Important steps” sau „Delivery only”. „Important steps” acoperă etapa vamală a ECMS, `Return to origin`, ieșirea la livrare, `Available for pickup` și livrarea, nu zborurile sau scanările din depozit. Peek nu poate contacta ECMS sau vânzătorul în locul tău.

## Întrebări despre urmărirea ECMS Express

### Ce este ECMS Express (易客满)?

O companie internațională de curierat expres și logistică, fondată în 2013, cu filiale proprii în China continentală, Hong Kong, Singapore, SUA, Regatul Unit, Europa, Coreea de Sud și Japonia. Site-ul său în chineză indică denumirea companiei ca 天津易客满国际物流有限公司.

### Unde pot urmări un colet ECMS Express?

În caseta de mai sus sau pe pagina ECMS „Track Your Shipment” de pe ecmsglobal.com, odată ce treci verificarea prin imagine.

### Cine livrează coletele ECMS Express în țara mea?

Un curier local cu care colaborează ECMS și pe care urmărirea ECMS îl poate numi sub „LM Provider”. În istoriile păstrate în codul Peek este SpeedX în SUA; pentru alte țări, verifică acea casetă sau întreabă vânzătorul.

### Ce înseamnă „Shipment is tendering to third party carrier for final delivery”?

ECMS predă coletul tău curierului local care îl livrează, al cărui număr poate apărea apoi sub „LM Tracking No.” pe pagina de urmărire ECMS. Peek afișează „In transit”.

### Pe cine contactez pentru un colet ECMS Express lipsă?

Mai întâi vânzătorul: secțiunea FAQ a ECMS trimite destinatarii la magazin pentru rambursări și înlocuiri, și doar expeditorul poate reclama la ECMS. Pentru livrarea propriu-zisă întreabă curierul local; ECMS indică numere de telefon în SUA, Regatul Unit și Australia.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – expres pentru magazine online
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – fondată în 2013
- [易客满: 关于我们 (despre noi)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, filiale proprii, denumirea companiei
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – curieri locali pentru ultima etapă, timpi de tranzit din Statele Unite
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – verificare prin imagine, etichete rezumative, scanări, caseta „Last Mile Delivery”, mesaj negăsit, link
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – scrisoare de trăsură, taxe vamale și impozite, retururi, anulare, colete pierdute, reclamații ale expeditorului în 30 de zile
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – numere de telefon regionale și program, formular de mesaj
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – livrare doar după plata taxelor vamale și a impozitelor, retur după 30 de zile fără plată
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nume, formate de numere, linkuri, verificare prin imagine și reîncercare, formulări ale scanărilor în engleză și chineză și etapele lor, ore, locuri, curierul local și numărul lui, ce omite Peek, servicii de urmărire
:::
