---
title: Urmărire colet Yanwen: format UL…YP și cine livrează
description: Urmărește un colet Yanwen (UL…YP, UK…YP, BYS sau YW): ce înseamnă fiecare status, ce curier local livrează, timpi de livrare și date de contact.
slug: yanwen-urmarire-colet
published: 2026-10-11
updated: 2026-11-27
---

Un număr de urmărire cu două litere (adesea `UL` sau `UK`), 9 cifre și `YP` la final — sau `BYS` urmat de 9 cifre — aparține companiei Yanwen, o firmă chineză de logistică fondată la Beijing în 1998, care expediază comenzi online în străinătate și le predă unui curier local pentru livrarea finală. Poți urmări coletul pe site-ul Yanwen, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), sau în caseta de mai sus; numărul vine de la magazin sau de pe platforma de comerț, în detaliile de livrare ale comenzii.

## Număr de urmărire Yanwen: cum arată

Yanwen nu publică un număr de exemplu și nici o pagină de ajutor pentru destinatari. Formatele pe care le poartă coletele Yanwen, cu cifre inventate:

| Număr | Cui îi aparține |
| --- | --- |
| `BYS123456789` | BYS și 9 cifre: Yanwen. |
| `UL000000005YP` | Două litere, 9 cifre, apoi YP: Yanwen. UL și UK sunt începuturi frecvente. |
| `YWABC123456789012` | YW, trei litere și 12 cifre: numărul de ultim kilometru al unui colet livrat în SUA. |
| `RR000000005CN` | Aceeași formă de tip poștal cu terminația CN: [China Post](carrier:china-post), nu Yanwen. |
| `YT1234567890123456` | Nu Yanwen, ci [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Nu Yanwen, ci [Cainiao](carrier:cainiao), referința logistică a AliExpress. |

Un număr Yanwen de tip poștal se termină întotdeauna în YP; orice altă terminație aparține unei alte poște. Pagina de rezultate Yanwen afișează două numere: „Tracking Number”, care este al Yanwen, și „Last Mile Tracking”, care aparține curierului care livrează în țara ta. Dacă magazinul ți-a dat acel număr local, site-ul Yanwen răspunde și la el. Dacă nu găsești niciun număr, cere-l magazinului.

Site-ul Yanwen acceptă până la 100 de numere odată, dar urmărirea directă acoperă doar documentele de transport din ultimul an. Nu urmărește produse China Post.

## Statusurile de urmărire Yanwen explicate

Site-ul de urmărire Yanwen există doar în engleză și chineză, iar scanările proprii ale Yanwen sunt în engleză în ambele variante. Rândurile pe care le văd destinatarii, în ordinea în care le întâlnește coletul:

| Ce afișează Yanwen | Ce înseamnă pentru tine |
| --- | --- |
| `Order processed by shipper` | Vânzătorul a înregistrat expedierea. Yanwen nu are încă coletul. |
| `Yanwen Pickup Scan` | Yanwen are coletul în China. |
| `Yanwen facility - Outbound` | A părăsit centrul de sortare Yanwen. |
| `Tendered for Delivery` | Predat pentru transportul internațional, la câteva minute după plecarea din centrul de sortare Yanwen și înainte de vama de export. În ciuda formulării, nu este o cursă de livrare. |
| `International shipment release - Export` | Vama de export din China a fost finalizată. |
| `Port of departure - Departure` | Predat companiei aeriene și expediat cu avionul. |
| `Port of destination - Arrival` | A sosit în țara ta sau în apropierea ei. |
| `International shipment release - Import` | Vama de import l-a eliberat. |
| `Batch delivery to carrier` | Predat curierului local. Urmează scanările acestuia. |
| `Parcel is out for delivery.` | Pe drum spre tine (serviciul propriu Yanwen din SUA). |
| `<User not at home>` | O încercare de livrare a eșuat, după cum transmite curierul local. |
| `Delivered.` | Livrat, în formularea unui curier local. |

`Order Submited.` și `Waybill Generated` înseamnă același lucru ca primul rând: există doar eticheta, iar coletul este posibil să nu fi plecat încă de la vânzător. `Shipping Order Created.` este o notificare de comandă a unui partener: Peek păstrează etapa pe care coletul o avea deja. `Pick up by local carrier at destination port` înseamnă același lucru ca `Batch delivery to carrier`. După aceea, rândurile aparțin curierului local, uneori cu un prefix de țară sau cu numele unui depozit între paranteze: de exemplu `Out for Delivery` sau `Delivered, In/At Mailbox` de la USPS. Rândurile unui curier local vin cu majuscule, fără numele lui: `ARRIVE TRANSITHUB` (hub-ul său de tranzit), `TASK ASSIGNED` (sarcina sa de livrare) și `ORDER SORTED` (sortarea sa), toate „In transit” în Peek. În Italia, `First parcel scan along Poste Italiane’s logistic network` este prima scanare Poste Italiane după predarea de la Yanwen, nu o preluare nouă („In transit”). Mesajul USPS `Shipping Label Created, USPS Awaiting Item` poate apărea cât timp coletul este încă în China: este doar înregistrarea etichetei de către USPS, așa că Peek păstrează etapa anterioară și nu afișează niciun loc pentru el. Mesajul DHL `The recipient has selected a Packstation as the new delivery address.` poate apărea și el cât coletul este încă în China: consemnează doar faptul că ai ales un DHL Packstation pentru livrare, iar Peek îl tratează la fel.

Unele colete sunt predate către China Post după `Yanwen facility - Outbound`. Yanwen retransmite apoi scanările China Post în chineză, explicate pe pagina [China Post](carrier:china-post); `中国邮政已收取邮件` este chiar acea predare. `【…】退回，备注:安检退回` înseamnă că un centru de sortare a trimis coletul înapoi la controlul de securitate și îl rezolvă înainte să îl trimită mai departe: nu este un retur la vânzător. Peek îl afișează ca „Needs attention”.

Deasupra scanărilor, Yanwen încadrează fiecare colet într-o categorie. `Info_Received` este etapa etichetei. `In_Transportation` acoperă totul, de la zbor la vamă și etapa locală. `End_of_Tracking` înseamnă că Yanwen a încetat să urmărească coletul: nu spune nimic despre locul în care se află și nu este nici livrare, nici pierdere. `Not_Found`, împreună cu linia `No information was found`, înseamnă că Yanwen nu are nimic sub acel număr. Rândul unui colet livrat arată zilele necesare, de exemplu „Delivered（7d）”.

## Livrare, ridicare și livrare eșuată Yanwen

Yanwen nu livrează direct în Europa: declară că lucrează „cu transportatori locali pentru a efectua livrarea coletului pe ultimul kilometru”. Când menționează acel curier, pagina de rezultate afișează o casetă de note cu „Distributor”, „Distributor Website” și „Contact Number”. Pentru unele colete caseta este goală.

Cine livrează depinde de țară și de serviciul ales de magazin. Lista de produse Yanwen menționează, de exemplu, linii către Regatul Unit prin [Royal Mail](carrier:royal-mail), Yodel, Hermes și [Evri](carrier:evri). În SUA, coletele urmărite pe site-ul Yanwen au fost livrate de [USPS](carrier:usps), [UniUni](carrier:uniuni) sau YanwenExpress, o firmă americană de livrare finală al cărei site nu precizează dacă are legătură cu Yanwen (vezi [YWE](carrier:ywe)), iar în Canada de Emile sau UniUni. În Australia, Yanwen predă coletele în loturi către [J&T Express Australia](carrier:j-and-t-au) în portul de sosire; scanările J&T apar apoi în istoricul Yanwen, iar Peek afișează preluarea J&T ca „In transit”.

Încercările de livrare, avizele, reprogramarea și perioada de păstrare a coletului țin de regulile curierului local: Yanwen nu publică niciuna. `Available_For_Pick_Up` înseamnă că coletul așteaptă la un punct de ridicare; `Undelivered` înseamnă că livrarea a eșuat. Folosește numărul „Last Mile Tracking” și datele de contact din caseta de note pentru a cere acelui curier o nouă livrare.

Pe pagina de rezultate, fiecare scanare afișează decalajul său GMT.

## Colet Yanwen blocat, pierdut sau returnat

**Încă fără urmărire.** Cât timp coletul este la `Info_Received`, vânzătorul a creat eticheta, dar este posibil să nu îl fi predat. Întreabă magazinul când a fost trimis.

**Blocat de zile întregi.** Odată ce coletul este la curierul local, verifică urmărirea proprie a curierului local cu numărul „Last Mile Tracking”. Mai multe detalii în [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating).

**Livrat, dar nu a ajuns.** Livrarea a fost făcută de curierul local, așa că începe acolo, apoi contactează magazinul. Vezi [livrat, dar neprimit](guide:delivered-not-received).

**Pierdut, deteriorat sau returnat.** Yanwen nu publică nicio procedură de reclamație, termen sau despăgubire pentru destinatari. Site-urile sale sunt pentru vânzători, iar magazinul sau platforma de comerț are contractul cu Yanwen, așa că solicită-i rambursarea sau un nou colet. `Exception` și `Returned` sunt categoriile Yanwen pentru aceste situații.

**Colete mai vechi.** Documentele de transport dispar din urmărirea directă după un an; anunțul Yanwen spune că un operator de la linia telefonică le poate căuta în continuare.

## Număr de contact și relații cu clienții Yanwen

Yanwen indică următoarele canale:

- **Linie telefonică**: 400-108-5656, de luni până sâmbătă, între 9:00 și 18:00, conform paginii sale de contact în chineză. Un număr 400 este un număr de serviciu chinezesc; Yanwen nu precizează dacă funcționează din străinătate sau ce limbi se vorbesc.
- **E-mail**: marketing@yw56.com.cn, singura adresă de pe site-ul său în engleză. Yanwen nu o numește adresă de suport.
- **Alte canale**: un chat online în colțul din dreapta jos pe yw56.com.cn, un portal pentru clienți și un cont WeChat, toate în chineză și destinate vânzătorilor.
- **Livrare finală în SUA**: pagina de asistență pentru clienți a YanwenExpress nu afișează niciun număr de telefon și nicio adresă de e-mail.

Yanwen nu publică date de contact pentru nicio țară europeană. Pentru comandă, magazinul sau platforma de comerț este mai rapidă; pentru livrarea propriu-zisă, folosește curierul și numărul din caseta de note.

## Urmărește un colet Yanwen cu Peek

[Peek](/) recunoaște imediat numerele BYS, numerele YP și numerele americane YW. Un număr YP cu o cifră de control greșită nu este recunoscut ca aparținând Yanwen: alege Yanwen cu „Change”. Un link de pe track.yw56.com.cn cu `nums=` este citit ca Yanwen indiferent ce număr conține, astfel încât funcționează și pentru numărul local.

Afișează statusul, istoricul cu orașul sau regiunea fiecărei scanări pe hartă, timpul de livrare, țara de destinație și curierul local cu numărul său („Delivery with” acel curier sau „Announced to …, not received yet” cât timp acel curier are doar anunțul coletului, fără o scanare proprie). Când Yanwen indică un curier local aflat pe lista Peek și numărul i se potrivește, Peek interoghează acel curier și trece la el odată ce acesta arată progrese mai noi. Yanwen nu oferă o dată estimată de livrare; Peek nu afișează niciun punct de ridicare și elimină referințele de comandă, datele de contact și codurile poștale.

Orele scanărilor sunt citite cu decalajele GMT ale Yanwen și afișate în fusul orar al dispozitivului tău, iar scanările repetate sunt eliminate. Un pas USPS `In Transit to Next Facility` retransmis cu ora miezului nopții arată doar ziua, deoarece USPS datează acești pași doar cu ziua. `Delivered` și `Out for delivery` apar cu formulările Peek; celelalte rânduri apar așa cum sunt scrise, inclusiv `Delivered.`. Cât timp ai coletul deschis sau în ziua livrării cu notificările activate, Peek verifică până la fiecare 10 minute, și până la fiecare 2 minute de la ora 6:00 ora locală în ziua în care coletul iese la livrare, cât timp propriul tracker Yanwen răspunde; altfel din oră în oră. Prin servicii de urmărire, verifică din oră în oră, la fiecare 3 ore după o zi liniștită și până la fiecare 15 minute în ziua livrării în aceeași condiție. Când alt curier preia livrarea, Peek urmează ritmul acelui curier. Te poate notifica la fiecare scanare, doar la pașii importanți sau „Delivery only”. După două zile fără noutăți (12 ore cât timp coletul încă arată „Label created” sau „Received by carrier”), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Nu poate contacta Yanwen sau magazinul în locul tău.

## Întrebări despre urmărirea Yanwen

### Ce înseamnă un număr de urmărire care se termină în YP (ca UL…YP)?

Două litere (adesea `UL` sau `UK`), 9 cifre și `YP` reprezintă formatul de urmărire de tip poștal al Yanwen — `YP` înseamnă Yanwen, nu poșta unei țări. Yanwen se ocupă de drumul din China și predă coletul unui curier local din țara ta, care poate atribui un al doilea număr de urmărire pentru livrarea finală.

### Unde este coletul meu Yanwen?

Ultima scanare arată etapa și, când este înregistrată, un oraș sau o regiune. Odată ce apare `Batch delivery to carrier`, un curier local din țara ta are coletul: verifică pagina de rezultate Yanwen sau Peek pentru numele acelui curier și numărul de urmărire de ultim kilometru.

### Ce înseamnă Yanwen facility - Outbound?

Coletul a părăsit centrul de sortare Yanwen din China. Urmează `Arrived at domestic terminal station`, vama de export (`International shipment release - Export`) și zborul internațional.

### Este Yanwen de încredere?

Da. Yanwen este o companie de logistică fondată la Beijing în 1998, care a devenit furnizor logistic recomandat pentru AliExpress și eBay în 2015 și expediază colete transfrontaliere, curierii locali ocupându-se de livrarea finală.

### Cât durează livrarea prin Yanwen?

Yanwen nu publică timpi de livrare pentru destinatari, așa că ghidează-te după estimarea de livrare pe care magazinul sau platforma o afișează la comanda ta. Urmărirea directă acoperă documentele de transport din ultimul an; pentru coletele din China în general, vezi [urmărirea unui colet din China](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – site de urmărire, limbi, coloane de rezultate, categorii, casetă de note, linie telefonică
- [Yanwen: 燕文追踪 (urmărire, chineză)](https://track.yw56.com.cn/) – scanări în engleză, notificare China Post
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – companie, Beijing 1998, livrare finală prin curieri locali, linie telefonică, e-mail
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress și eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – linie telefonică, e-mail
- [Yanwen: 联系我们 (contact)](https://www.yw56.com.cn/webfile/联系我们/) – program linie telefonică, linii de produse prin Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (canale oficiale de urmărire)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 de numere, limită de un an, căutare telefonică, chat, portal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – livrare finală în SUA
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – fără număr de telefon sau adresă de e-mail
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce afișează Peek, scanările J&T Express Australia după predarea în lot, notificarea Packstation de la DHL, scanările cu majuscule ale unui curier local, prima scanare Poste Italiane
:::
