---
title: Urmărire 4PX: numere, statusuri și contact
description: Urmărește un colet 4PX din China: cum arată numărul 4PX, ce înseamnă fiecare status, cine livrează ultimul kilometru și pe cine întrebi la blocaj.
slug: 4px-urmarire-colet
published: 2026-12-03
updated: 2026-12-25
---

4PX (递四方速递, 4PX Express Co., Ltd.) este o companie de logistică transfrontalieră cu sediul în Shenzhen, China, care expediază colete în străinătate pentru comercianții online și le predă unui transportator din țara ta pentru ultimul kilometru. Urmărește numărul pe site-ul propriu al 4PX, [track.4px.com](https://track.4px.com/), sau în caseta de mai sus. Numărul vine de la magazinul sau platforma de unde ai cumpărat, în detaliile de livrare ale comenzii tale.

## Numărul de urmărire 4PX: cum arată

4PX nu publică niciun număr de exemplu; site-ul său acceptă între 5 și 50 de litere și cifre. Forme uzuale, cu cifre inventate:

| Număr | Al cui este |
| --- | --- |
| `4PX1234567890128CN` | 4PX, apoi 13 cifre, apoi CN: numărul propriu al 4PX. |
| `LP1234567890123CN` | LP, 13 cifre și CN: probabil 4PX. |
| `LP12345678901234` | LP și 14 cifre, fără CN: [Cainiao](carrier:cainiao), referința logistică a AliExpress. |
| `RR000000005GB` | Un [număr poștal](guide:tracking-number-formats) care se termină cu un cod de țară: poșta acelei țări, aici Royal Mail. |
| `YT1234567890123456` | Nu 4PX, ci [YunExpress](carrier:yunexpress). |

Peek acceptă și litere mici sau spații. Pagina de rezultate 4PX poate arăta două numere: „4PX Order No.” și un „Tracking No.”, care aparține transportatorului care livrează în țara ta. Magazinul îți poate da acel număr local în locul celui de la 4PX; site-ul 4PX răspunde și la o parte dintre ele.

## Explicația statusurilor de urmărire 4PX

Rândurile de scanare 4PX sunt de obicei în engleză, iar site-ul le poate traduce în chineză simplificată sau afișa textul original. Rândurile pe care oamenii le văd, în ordinea în care le parcurge un colet:

| Ce afișează 4PX | Ce înseamnă pentru tine |
| --- | --- |
| `Parcel information received` | Vânzătorul a creat expedierea. 4PX nu are încă coletul. |
| `4px received shipment.` | 4PX a primit coletul în depozitul său. |
| `Shipment arrived at facility and measured.` | Măsurat într-o unitate 4PX. |
| `Hand over to airline.` | Predat companiei aeriene pentru zborul în străinătate. |
| `Arrival to the destination airport` | A aterizat în țara ta. |
| `Customs clearance agent received the shipment in destnation country.` | La vama din țara ta (greșeala de tipar aparține 4PX). |
| `Released from customs: customs cleared.` | Vămuirea s-a încheiat; coletul merge mai departe. |
| `In transit, it's progressing through post network` | Este la transportatorul local. |
| `Out for delivery` | Este la curier, în drum spre tine. |
| `Delivery attempt unsuccessful` | Curierul nu a putut face livrarea. |
| `Delivered, in/at mailbox` | Livrat în sau la cutia ta poștală. |

`Shipping information received`, `Waybill generated`, `Shipping label created` și `Advance notice - package information received.` înseamnă același lucru ca primul rând. `Shipping label created, usps awaiting item` înseamnă că există o etichetă USPS, dar USPS nu a scanat încă coletul; terminația „usps awaiting item” poate apărea și după rânduri ulterioare.

Pe lângă scanări, 4PX încadrează fiecare colet sub o etichetă rezumat. `receive forecast` este preavizul: 4PX are comanda, dar nu și coletul. `In Transit` acoperă tot traseul din depozit până la ultimul kilometru. `Arrived for Pickup` înseamnă că coletul așteaptă la un punct de ridicare. `Exception` acoperă un destinatar de negăsit, o adresă greșită, un refuz, o daună, o pierdere, un colet neridicat la timp, o întârziere, o primă încercare eșuată sau probleme vamale. `Suspected return` înseamnă că transportatorul local l-ar putea trimite înapoi. `Trajectory stalled` înseamnă lipsa actualizărilor timp de 15 zile, iar `No Data Found` înseamnă că 4PX nu găsește nimic sub acel număr: poate fi tastat greșit sau nu are încă actualizări.

## Livrare 4PX, ridicare și livrare eșuată

4PX nu livrează personal până la ușa ta. Site-ul său spune că coletul „este predat companiei de livrare din țara de destinație”, de exemplu [Royal Mail](carrier:royal-mail) în Regatul Unit sau [USPS](carrier:usps) în SUA. Odată ce se întâmplă asta, caseta „Terminal Service Provider” din pagina de rezultate oferă datele de contact și site-ul acelei companii.

Încercările, avizele, reprogramarea și durata de păstrare țin de regulile acelui transportator, nu de ale 4PX: 4PX nu publică niciuna. Nota sa de la `Arrived for Pickup` îți cere să ridici coletul „cât mai curând posibil pentru a evita returnarea lui de către furnizorul de servicii”. După `Delivery attempt unsuccessful`, folosește „Tracking No.” și contactul din acea casetă pentru a întreba transportatorul local despre o nouă livrare sau ridicare.

## Colet 4PX care nu se actualizează, pierdut sau returnat

**Încă fără urmărire.** Site-ul 4PX afișează: „Momentan nu există nicio urmă a coletului dumneavoastră. Vă rugăm să așteptați cu răbdare sau să contactați comerciantul pentru a verifica statusul livrării.” `No Data Found` poate însemna și un număr tastat greșit.

**Blocat de zile întregi.** După 15 zile fără scanare, 4PX trece coletul la `Trajectory stalled` și spune că poate fi pierdut sau întârziat, ori că un transportator nu și-a introdus scanările. Verifică mai întâi pagina de urmărire a transportatorului local cu „Tracking No.”. Mai multe în [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating).

**Livrat, dar nu e acolo.** Nota 4PX sub `Successful delivery` îți cere să contactezi serviciul clienți pentru confirmare. Începe cu transportatorul local, care a efectuat livrarea: vezi [livrat, dar neprimit](guide:delivered-not-received).

**Returnat sau pierdut.** 4PX nu publică nicio procedură sau termen de reclamație pentru destinatari, iar site-urile sale descriu retururile și reclamațiile ca servicii pentru vânzători. Magazinul sau platforma deține contractul cu 4PX, așa că solicită acolo o rambursare sau un colet nou, iar transportatorului local cere-i lămuriri despre tot ce s-a întâmplat la livrare.

## Serviciul clienți și numărul de contact 4PX

Verificat la 11 octombrie 2026, site-ul de urmărire 4PX afișează un singur contact pentru toată lumea, sub Help, Contact Us:

- **Telefon**: 0755-23508000, un număr din Shenzhen, China (+86 755 2350 8000 din străinătate). Nu sunt indicate orele de lucru sau limbile.
- **E-mail**: track@4px.com.
- **Adresă**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX nu afișează niciun contact pentru destinatari în Regatul Unit, Irlanda, SUA sau altă țară. Pentru orice ține de comandă, magazinul răspunde mai repede; pentru livrarea finală, folosește transportatorul local din caseta „Terminal Service Provider”.

## Urmărește un colet 4PX cu Peek

[Peek](/) recunoaște imediat un număr `4PX…CN`. Pentru un număr LP care se termină în CN, aplicația afișează „Checking tracking services…” și apoi „4PX has this parcel.” când 4PX îl cunoaște; dacă nu, alege transportatorul cu „Change”. Un link de pe track.4px.com cu `#/result/0/` și numărul este citit ca 4PX indiferent ce număr conține, deci funcționează și pentru „Tracking No.” local. Comenzile cu mai multe colete merg către servicii universale de urmărire.

Peek citește 4PX în engleză și afișează statusul, istoricul cu locul fiecărei scanări pe hartă, ora livrării, țara de destinație și transportatorul local cu numărul lui, când acel transportator este în lista Peek (de exemplu USPS). Atunci coletul poate fi urmărit acolo imediat ce apare un progres mai nou. 4PX nu oferă dată estimată de livrare sau greutate.

Orele scanărilor sunt citite în fusurile orare 4PX — o scanare fără fus orar după ora locului respectiv — și afișate în fusul orar al dispozitivului tău. Cât timp ai coletul deschis, sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute, și până la fiecare 2 minute de la ora 6:00 locală în ziua în care coletul iese la livrare, cât timp propriul sistem 4PX răspunde; altfel din oră în oră. Prin servicii de urmărire verifică din oră în oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în ziua livrării în aceleași condiții. În ziua livrării, după câteva ore fără noutăți, Peek verifică mai rar. Când alt transportator preia livrarea, Peek urmează apoi ritmul transportatorului care livrează. Te poate notifica la fiecare scanare, doar la etapele importante sau cu „Delivery only”. După două zile fără noutăți (12 ore cât timp coletul încă arată „Label created” sau „Received by carrier”), Peek verifică din oră în oră, și la fiecare 6 ore după șapte zile fără noutăți la „Label created”. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Nu poate contacta 4PX sau magazinul în locul tău.

## Întrebări despre urmărirea 4PX

### Unde are sediul 4PX?

În Shenzhen, China: site-ul său de urmărire indică 4PX Express Co., Ltd. în BaoAn District, ShenZhen. 4PX afirmă că a fost fondată în 2004.

### Este 4PX de încredere?

Da, 4PX este o companie chineză consacrată de logistică ce operează propriul site global de urmărire și, împreună cu Cainiao, un parc logistic în Dongguan. Dacă site-ul afișează `No Data Found`, 4PX spune că numărul poate fi greșit sau încă neactualizat: verifică-l, apoi întreabă magazinul.

### Ce înseamnă „Parcel information received” la un colet 4PX?

Vânzătorul a creat expedierea și a transmis datele acesteia, dar 4PX nu a primit încă coletul. Următorul pas, precum `4px received shipment.`, apare după ce coletul ajunge în depozitul 4PX.

### Cât durează livrarea prin 4PX?

4PX nu publică timpi de livrare pentru destinatari, așa că estimarea după care să te ghidezi este cea afișată de magazin sau platformă pentru comanda ta. Vânzătorilor, 4PX le indică pentru colete mici 3–10, 7–10 sau 15–28 de zile lucrătoare, în funcție de serviciu. Dacă nimic nu se mișcă timp de 15 zile, 4PX tratează coletul ca blocat.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – reguli pentru numere, etichete rezumat, traducere, caseta Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – indicații pentru etichete, predare către transportatorul local, mesaj fără urmă
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-mail, adresă
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reclamații
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – companie și servicii pentru vânzători
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – retururi ca serviciu pentru vânzători
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – fondată în 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – parcul logistic Cainiao și 4PX
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce afișează Peek
:::
