---
title: JCEX urmărire colet: numere JCZ, statusuri și cine livrează
description: Urmărește un colet JCEX din China: cum arată un număr de scrisoare JCZ, ce înseamnă fiecare status, cine livrează în țara ta și pe cine să întrebi.
slug: jcex-urmarire-colet
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) este o companie de logistică din Hangzhou, China, care expediază colete în străinătate pentru vânzătorii online și le predă unui transportator din țara ta pentru ultima porțiune, precum [USPS](carrier:usps) în Statele Unite sau Colissimo în Franța. Urmărește numărul pe pagina JCEX, [track.jcex.com](https://track.jcex.com/), sau în caseta de mai sus. Magazinul îl oferă în detaliile de expediere ale comenzii tale.

## Numărul de urmărire JCEX: cum arată

JCEX nu publică un format de număr. Numerele sale de scrisoare de trăsură încep cu JCZ și se termină cu DH sau IN. Cu cifre inventate:

| Număr | Ce este |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 cifre și DH (sau IN, ca în `JCZ1234567890IN`): o scrisoare de trăsură JCEX. |
| `JCZ123456789DH` | Doar 9 cifre: un număr tastat greșit, nu o formă JCEX. |

Literele mici și spațiile nu contează în Peek. Sistemul de urmărire JCEX acceptă până la 100 de numere odată, separate prin virgule.

**Unde îl găsești.** Nicio pagină JCEX nu spune cum ajunge numărul la tine. Vânzătorul comandă expedierea și dă numărul în e-mailul de expediere sau pe pagina comenzii. Dacă nu îl găsești, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number).

**Al doilea număr.** Sistemul de urmărire JCEX poate afișa un al doilea număr, `跟踪单号` (număr de urmărire), lângă scrisoarea de trăsură atunci când JCEX îl completează. Peek nu îl citește: când USPS sau Colissimo face livrarea, scanările lor apar în schimb în istoricul JCEX.

## Statusurile de urmărire JCEX explicate

Pagina de urmărire JCEX este doar în chineză, dar textul fiecărui rând poate fi în engleză, chineză sau ambele, după un decalaj UTC, o oră și un loc. Rândurile pe care le văd oamenii, în ordinea în care un colet trece de obicei prin ele, cu ceea ce afișează Peek cât timp fiecare este cel mai nou:

| JCEX spune | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Shipment order info received` | Vânzătorul a trimis comanda la JCEX. JCEX nu are încă coletul. | „Label created” |
| `Arrive at the delivery point` | Depozitul JCEX din China a primit coletul. Nu este punctul tău local de livrare. | „In transit” |
| `Item outbound in sorting center` | A plecat din centrul de sortare JCEX. | „In transit” |
| `Departed from origin facility to airport` | Pe drum spre aeroport. | „In transit” |
| `Flight dispatched（航班已飞）` | Zborul a plecat. | „In transit” |
| `Flight arrived（航班已落地）` | A aterizat în țara de destinație. | „In transit” |
| `Customs held（清关中）` | Vama de import. Partea în chineză spune „în curs de vămuire”: nu neapărat o problemă. | „At customs” |
| `Clearance processing complete（清关完成）` | A trecut de vamă. | „In transit” |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Așteaptă camionul către transportatorul care livrează. | „In transit” |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Predat depozitului transportatorului care livrează, nu ție. | „In transit” |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Transportatorul care livrează are coletul. | „In transit” |
| `out for delivery` | În curs de livrare. | „Out for delivery” |
| `Delivered` | Livrat ție. | „Delivered” |

`The order information has been sent` și `货物电子信息已经收到` înseamnă același lucru ca primul rând, `到达收货点(包裹已入库)` că un punct de colectare JCEX a înregistrat coletul. `under clearance` este vama de import, iar `CUSTOMS CLEARANCE COMPLETE` încheierea acesteia. `InTransit_Arrival` și `InTransit_Departure` marchează un hub din Hong Kong, iar `turck transferring（卡车运输中）` (ortografia JCEX) un colet aflat în camion. După predare vin propriile rânduri ale transportatorului care livrează: ale USPS în engleză, precum `Departed USPS Regional Facility`, `In Transit to Next Facility` și `ARRIVAL AT POST OFFICE` (toate „In transit”), ale Colissimo în franceză. Rândul Colissimo `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (la centrul local de distribuție, în curs de pregătire pentru tură) apare ca „Out for delivery”, iar `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` ca „Delivery attempted”. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` este doar eticheta transportatorului care livrează, înainte să aibă coletul: „Label created”.

Deasupra rândurilor, sistemul JCEX încadrează fiecare colet sub o etichetă de rezumat, explicată într-o notă: `收到信息` (așteaptă preluarea), `运输中` (în tranzit), `到达待取` (așteaptă la un punct de livrare), `派送途中` (în curs de livrare), `投递失败` (încercare de livrare eșuată), `可能异常` (posibilă problemă), `运输过久` (în tranzit de mult timp fără livrare) sau `查询不到` (nu s-a găsit urmărire).

Două lucruri induc în eroare. JCEX înregistrează predarea către depozitul transportatorului care livrează ca livrată, așa că pagina sa poate eticheta un colet `已签收` (semnat pentru primire) în timp ce acel transportator îl are încă: citește cele mai noi rânduri. Iar `Arrive at the delivery point` apare la început, în China, nu aproape de tine.

## Cine livrează coletele JCEX

JCEX nu livrează singur în țara ta. Paginile sale spun că pachetele mici (până la 2 kg, pe cale aeriană) sunt livrate de poștă, iar coletele expres mai grele de poștă sau de un curier comercial. În istoricele citite pe pagina JCEX, USPS a livrat în Statele Unite, iar Colissimo, serviciul de colete al [La Poste](carrier:la-poste), în Franța.

JCEX nu publică reguli pentru încercările de livrare, avize, puncte de ridicare sau durata de păstrare a unui colet: acestea aparțin transportatorului care livrează, iar rândurile sale din istoricul JCEX spun ce a făcut. Într-un istoric francez, Colissimo a scris că nu a putut livra coletul și îl va scoate din nou la livrare a doua zi (cu excepția duminicilor și sărbătorilor legale). Peek nu afișează numărul propriu al acelui transportator, așa că cere-l vânzătorului dacă trebuie să reprogramezi livrarea.

## Colet JCEX care nu ajunge sau urmărire blocată

**Cine acționează.** Clienții JCEX sunt vânzătorii care expediază cu acesta. JCEX nu publică o cale de reclamație pentru destinatari, așa că pentru un colet întârziat, pierdut, deteriorat sau returnat contactează vânzătorul sau platforma de pe care ai cumpărat.

**Încă fără urmărire.** Sistemul JCEX arată `查询不到` fără rânduri atât pentru o scrisoare de trăsură nouă pe care nu a scanat-o încă, cât și pentru un număr pe care nu îl cunoaște; Peek afișează între timp „Waiting for JCEX”. Dacă răspunsul JCEX listează scrisoarea de trăsură, aceasta rămâne până la prima scanare, fără cerere de verificare a numărului. Dacă JCEX tot nu cunoaște numărul după două zile și nimic altceva nu a răspuns pentru el, Peek anunță acest lucru și adaugă că un colet din străinătate poate apărea abia după câteva zile. Într-un cont Peek, numărul este apoi verificat din nou doar la 3 și la 7 zile de la adăugare, iar după 14 zile nu mai este verificat decât dacă coletul este actualizat manual sau dacă i se deschide linkul. În orice caz, dacă nu se schimbă nimic, verifică numărul cu vânzătorul. Dacă `Shipment order info received` este încă singurul rând o zi mai târziu, Peek notează că vânzătorul nu a predat încă coletul către JCEX: întreabă vânzătorul când o va face.

**Fără actualizare.** JCEX nu spune după cât timp un colet se încadrează la `运输过久`. Dacă nu se mișcă nimic, întreabă vânzătorul, care a comandat expedierea și poate întreba JCEX. Mai multe în [de ce urmărirea se oprește din actualizat](guide:tracking-not-updating) și [urmărirea coletelor din China](guide:tracking-from-china); pentru opriri la vamă sau taxe de import, care în UE includ acum o taxă de manipulare de 2 € per tip de produs (aplicabilă din 1 noiembrie 2026), vezi [colete reținute la vamă](guide:customs).

**Livrat dar nu este acolo.** Verifică dacă rândul de livrare vine de la transportatorul care livrează, nu de la predarea JCEX. Dacă da, vezi [livrat dar neprimit](guide:delivered-not-received).

## Număr de contact și serviciu clienți JCEX

Conform datelor din 21 octombrie 2026, JCEX indică un singur set de canale, toate în China:

- **Linie telefonică**: 400-887-1083, un număr de servicii chinez, între 9:00 și 18:00 ora Chinei, de luni până vineri. Închis în weekend și de sărbătorile legale.
- **E-mail**: cs@jcex.com.cn, pe care subsolul site-ului îl numește adresa sa de reclamații.
- **WeChat**: un cont de serviciu clienți, trecut în subsolul site-ului cu același program.
- **Sediu central**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, China.

Pagina de contact listează și filiale din China, care deservesc vânzătorii, dar niciun contact pentru destinatarii din străinătate. Pentru comandă întreabă vânzătorul; pentru livrarea finală, transportatorul care livrează.

## Urmărește un colet JCEX cu Peek

[Peek](/) recunoaște imediat JCEX după un număr `JCZ…DH` sau `JCZ…IN`, pe care niciun alt transportator din catalogul său nu îl împarte. Poate fi lipit și un link track.jcex.com cu `?nums=` și numărul. Peek urmărește doar numerele de scrisoare de trăsură JCZ ale JCEX: pentru un număr de comandă, cere-i vânzătorului scrisoarea de trăsură.

Peek citește urmărirea proprie a JCEX și arată statusul, istoricul cu locul fiecărei scanări pe hartă, ora livrării și țara de destinație. Afișează textul în engleză al unui rând unde JCEX are unul, și rândurile transportatorului care livrează așa cum le-a scris acesta, cu excepția potrivirilor exacte precum `Delivered`, care apar în propriile cuvinte ale Peek. `Arrive at the delivery point` și predarea către depozit se pun la în tranzit, nu ca gata de ridicat sau livrat. Ora fiecărei scanări se citește după ceasul pe care i-l dă JCEX, cel al Chinei sau al țării tale, și este afișată în fusul tău orar. Rândurile datate după interogare și cronologia pe care JCEX o scrie uneori dinainte până la predare nu sunt scanări: Peek le lasă în afara scanărilor și afișează o singură dată un rând repetat de JCEX. Un rând scris dinainte de JCEX nu contează niciodată ca scanare: nu schimbă statusul ori data estimată și nu trimite alertă. Istoricul se deschide atunci cu „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” până când coletul este livrat sau returnat, iar „Show them” listează aceste rânduri, în gri, fiecare cu „Predicted for” și ziua sa cât timp ziua nu a sosit, „Written in advance for” după ce a trecut. Dacă unul dintre aceste rânduri este o livrare a cărei oră a venit și nicio scanare nu arată coletul livrat sau returnat, Peek adaugă sub status: „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.”

Întrucât JCEX nu numește un transportator care livrează și Peek nu citește al doilea număr, Peek urmărește numărul JCEX până la final în loc să treacă la USPS sau Colissimo, ale căror scanări ajung prin istoricul JCEX. Nu afișează o dată estimată de livrare, serviciu sau dovadă de livrare pentru JCEX.

Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, verifică până la fiecare 10 minute, sau la fiecare 2 minute de la ora 6:00 ora locală în ziua în care coletul iese la livrare, cât timp propriul sistem de urmărire al JCEX răspunde (doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în acea zi); altfel din oră în oră. Te poate notifica la fiecare scanare, doar la pașii importanți sau „Delivery only”. După două zile fără noutăți (12 ore cât timp coletul încă arată „Label created” sau „Received by carrier”), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Nu poate contacta JCEX sau vânzătorul în locul tău.

## Întrebări despre urmărirea JCEX

### Este JCEX de încredere?

Da. JCEX este marca Jiacheng International Logistics, fondată în anul 2000 în Hangzhou, China, în care Huamao Logistics, companie listată la Shanghai, deține o participație din 2021. Aceasta afirmă că este furnizor de logistică desemnat pentru platforme precum Alibaba.com, Cainiao și DHgate.

### Ce înseamnă „Arrive at the delivery point” la JCEX?

Înseamnă că depozitul JCEX din China a primit coletul. Apare aproape de începutul istoricului, înainte de zbor, și nu are nicio legătură cu un punct de livrare de lângă tine.

### De ce spune JCEX livrat când nu am coletul?

JCEX înregistrează predarea către depozitul transportatorului care livrează ca livrată: rândul `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` înseamnă că îl are acum transportatorul local. Așteaptă propriile rânduri ale acelui transportator, care se încheie cu `Delivered`.

### Cine livrează coletele JCEX în SUA?

În istoricele din SUA citite pe pagina JCEX, USPS a livrat. Rândurile sale, precum `ARRIVAL AT POST OFFICE` și `out for delivery`, apar în istoricul JCEX.

### Cât durează livrarea prin JCEX?

Pe linia sa pentru pachete mici, JCEX le indică vânzătorilor 13–16 zile lucrătoare către Statele Unite, 8–11 către Regatul Unit și 9–13 către Europa. Estimarea magazinului pentru comanda ta este cea de urmat.

:::sources
- [JCEX: 全球轨迹查询平台 (urmărire)](https://track.jcex.com/) – urmărire doar în chineză, până la 100 de numere, etichete de rezumat și note, formulări de scanări, transportatori observați, al doilea număr gol, predare înregistrată ca livrată
- [JCEX: 联系我们 (contact)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – linie telefonică, e-mail, program, sediu central, filiale
- [JCEX: 佳成国际物流 (pagina principală)](https://www.jcex.com/) – e-mail reclamații, serviciu clienți WeChat, program, participație Huamao
- [JCEX: 佳成介绍 (despre)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – fondată 2000, vânzători de comerț electronic transfrontalier, Huamao 2021
- [JCEX: Site în engleză](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, platforme deservite, e-mail reclamații
- [JCEX: 国际小包 (pachete mici)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – până la 2 kg, aerian, livrat prin poștă, timpi de livrare
- [JCEX: 国际快递与快运 (expres și marfă)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – livrat prin poștă sau curieri comerciali
- [Comisia Europeană: Reforma vamală a UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxă de manipulare a Uniunii de 2 € din 1 noiembrie 2026
- [Comisia Europeană: Orientări privind taxa vamală de 3 EUR și taxa de manipulare a Uniunii](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per tip de produs vândut la distanță, indiferent de valoare
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce afișează Peek, forma numărului, rândurile de depozit și predare, formulări de scanări, rândurile preluate de la USPS și Colissimo, rânduri scrise dinainte
:::
