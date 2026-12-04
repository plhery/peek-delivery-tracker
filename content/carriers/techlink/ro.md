---
title: Urmărire Techlink: numere ZHPHD, statusuri și ajutor
description: Urmărește un colet Techlink (智禾) din China: cum arată un număr ZHPHD, ce înseamnă scanările, cine livrează și ce faci când urmărirea se oprește.
slug: techlink-urmarire-colet
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) este o companie de logistică din Shenzhen care transportă colete din China spre Europa și America pentru vânzători online. Numerele sale încep cu ZHPHD și se termină cu ML: introdu-l pe al tău pe pagina de urmărire Techlink, www.techlinksz.cn/trajectory, sau în caseta de mai sus. Magazinul care a expediat comanda îți oferă numărul împreună cu detaliile de expediere.

## Numărul de urmărire Techlink: cum arată

Techlink nu publică niciun format de număr. Scrisorile sale de trăsură au 19 caractere: ZHPHD, șase cifre care se citesc ca o dată (an, lună, zi), încă șase cifre și ML. Cu cifre inventate:

| Număr | Ce este |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, o dată, șase cifre, ML: o scrisoare de trăsură Techlink. |
| `ZHPHD261301000000ML` | Luna 13 nu este o dată: nu este formatul Techlink. Verifică dacă există o greșeală de tastare. |
| `RR482910576CN` | Două litere, nouă cifre și CN: un număr [China Post](carrier:china-post), nu Techlink. |

Literele mici și spațiile nu contează când lipești numărul în Peek. Dacă ai un număr în alt format, vezi [formate de numere de urmărire](guide:tracking-number-formats).

**Unde îl găsești.** Clienții Techlink sunt vânzătorii. Pagina sa principală spune că liniile sale de colete mici spre Europa și America deservesc vânzători de pe Amazon, Walmart și „TK”, precum și magazine online independente. Nu menționează AliExpress, Temu sau Shein. Vânzătorul rezervă expedierea și îți transmite numărul, de obicei în e-mailul de expediere sau pe pagina comenzii tale. Dacă nu îl găsești, vezi [cum găsești numărul tău de urmărire](guide:find-tracking-number).

## Statusurile de urmărire Techlink explicate

Pagina de urmărire Techlink acceptă până la 40 de numere odată, unul pe linie sau separate prin virgule. Pagina rămâne în chineză chiar și după ce schimbi meniul în engleză. Pentru fiecare număr afișează cea mai recentă scanare, câte scanări există (`条轨迹`, „scanări”) și țările din care pleacă și spre care merge coletul, în chineză. Fă clic pe rândul său sau pe `展开全部` („extinde tot”) pentru a vedea fiecare scanare cu ora și locul ei.

Un semn colorat în fața fiecărui număr rezumă ultima scanare: ▤ la depozitul Techlink, ➤ pe drum sau în curs de livrare, un ✓ verde livrat, un ! roșu o problemă cum ar fi o livrare eșuată, iar ? nimic găsit.

Techlink nu publică o listă a scanărilor sale. Înregistrează fiecare scanare în engleză și chineză, cu ora și, pentru majoritatea, cu țara. Liniile văzute până acum în sistemul său de urmărire:

| Techlink scrie | Ce înseamnă pentru tine |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Vânzătorul a trimis către Techlink detaliile comenzii. Techlink nu are încă coletul. |
| `Parcel has been received and processed at original facility` (仓库入库) | Coletul a fost înregistrat în depozitul Techlink din China. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Este ambalat pentru linia internațională și urmează să părăsească China. |
| `Departed from the original facility` | A plecat din depozitul Techlink din China. |
| `Export customs declaration completed` | Declarația vamală de export din China continentală, înregistrată după plecarea coletului din depozit. Coletul nu este reținut la vamă. |
| `Parcel is in transit to origin airport` | Pe drum în China, de la depozit către aeroportul de plecare. |
| `Depart from the original airport` | Zborul a decolat de pe aeroportul din China. |
| `Arrive at the destination airport` | Zborul a aterizat în țara de destinație. Urmează vămuirea la import. |
| `Shipment Received at Facility` | A ajuns la un hub din țara de destinație după zbor. |
| `Your shipment has arrived at sorting center` | Se află într-un centru de sortare din țara de destinație după zbor. |
| `Your shipment has been processed at sorting center and ready for shipping` | Acel centru de sortare l-a sortat pentru etapa următoare. |
| `Your shipment has departed from the transit origin` | A plecat din acel centru de sortare spre etapa următoare. |
| `In transit, it is currently in transit to the next facility` | Este pe drum între două centre din țara de destinație. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Pentru un colet spre Australia: J&T Express Australia l-a preluat de la Techlink după zbor. Poate urma numărul de suport J&T. |
| `The parcel is dispatched from the transit center to the next destination` | Scanare J&T Express Australia: a plecat dintr-un centru de tranzit spre etapa următoare. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Scanare J&T Express Australia: se află într-un centru de distribuție, fiind pregătit pentru etapa următoare. |

În Peek, statusul coletului este „Label created” după prima linie, „Received by carrier” după a doua și „In transit” după oricare dintre celelalte.

Pentru un număr pe care nu îl cunoaște, pagina afișează `查询不到轨迹` („nu s-a găsit urmărire”), `未知 → 未知` (țări necunoscute) și `暂无最新轨迹` („încă nicio scanare recentă”).

## Cine livrează coletele Techlink

Techlink nu precizează. Pagina sa principală descrie linii ușă-la-ușă: transport aerian din China, vămuire printr-o companie proprie din străinătate, înființată în 2023, și livrare prin conturile sale proprii la curieri din țara de destinație. Nu numește niciunul dintre acești curieri pe site-ul său, iar urmărirea sa nu indică numele vreunui curier. În Italia însă, istoriile citite de Peek arată colete care merg către [iMile](carrier:imile): urmărirea Techlink transmite liniile iMile, care încep cu numele centrului între paranteze, cum ar fi `【Milan center】Parcel shipped to【VEN 07】.` În Australia, [J&T Express Australia](carrier:j-and-t-au) preia coletele de la Techlink după zbor: scanările sale apar în istoricul Techlink începând cu `The parcel has been successfully picked up and is being prepared for transportation.` (vezi tabelul de mai sus). În Statele Unite, Techlink transmite scanările [YWE](carrier:ywe), care livrează acolo o parte dintre colete, precum `Parcel departed from Facility.` și `Parcel received by local Facility.` (stația sa de livrare), până la `Parcel is out for delivery.` sau o livrare eșuată.

Înregistrările sistemului său de urmărire pot conține propriul număr al curierului care livrează, dar fără numele acestuia, iar pagina Techlink nu are niciun câmp pentru el. Odată ce știi ce curier livrează, urmărirea lui are restul parcursului, iar regulile lui se aplică pentru încercările de livrare, avize, punctele de ridicare și durata de păstrare a coletului. Techlink nu publică niciuna dintre acestea.

Serviciul expres ușă-la-ușă al Techlink este oferit cu taxe vamale plătite (DDP) sau neplătite (DDU). Varianta aleasă de vânzător decide dacă taxele de import îți pot reveni ție: vezi [colete reținute la vamă](guide:customs).

## Coletul Techlink nu sosește sau urmărirea s-a blocat

**Doar `Parcel electronic information received`.** Vânzătorul a rezervat expedierea, dar coletul nu a ajuns încă în depozitul Techlink. Dacă nu urmează nimic timp de câteva zile, întreabă vânzătorul dacă a fost expediat.

**Blocat după `Arrive at the destination airport`.** Zborul a aterizat în țara ta. Urmează vama de import și predarea către curierul local, ceea ce poate aduce zile fără nicio scanare. După această linie, sistemul Techlink a arătat până acum doar pași din interiorul țării de destinație: un hub, un centru de sortare și drumul mai departe din acesta — cele cinci linii care încep cu `Shipment Received at Facility` în tabelul de mai sus — și, pentru unele colete, propriile scanări ale curierului care livrează, în formularea acestuia, până la `Parcel is out for delivery.`, livrare sau o livrare eșuată. Dacă rămâne fără noutăți, întreabă vânzătorul ce curier livrează în țara ta și cere numărul acelui curier. Mai multe în [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating) și [urmărirea unui colet din China](guide:tracking-from-china).

**Nimic găsit.** Verifică numărul cu vânzătorul: un număr ZHPHD are exact 19 caractere. Este posibil și ca un colet abia rezervat de vânzător să nu afișeze încă nimic.

**Pierdut, deteriorat sau livrat, dar absent.** Techlink nu publică nicio procedură de reclamație pentru destinatari. Vânzătorul are contractul cu Techlink, așa că solicită vânzătorului sau platformei de vânzare o rambursare ori un colet nou. Vezi [colete pierdute](guide:lost-parcel) și [livrat dar neprimit](guide:delivered-not-received); pentru o comandă Amazon, [urmărirea comenzilor Amazon](guide:amazon-orders).

## Număr de contact și serviciu clienți Techlink

Site-ul Techlink, www.techlinksz.cn, nu afișează niciun număr de telefon, adresă de e-mail sau adresă de birou. Linkul 联系我们 (contactează-ne) nu duce nicăieri, iar site-ul nu are chat sau formular de contact.

Pentru orice aspect legat de comanda ta, vânzătorul este cel pe care trebuie să îl întrebi. Pentru o problemă de livrare în țara ta, întreabă curierul local odată ce știi care este.

## Urmărirea unui colet Techlink cu Peek

[Peek](/) identifică imediat Techlink pentru un număr ZHPHD: niciun alt curier din catalogul său nu folosește această structură. Nu există un link Techlink de lipit, deoarece pagina sa de urmărire nu pune numărul în adresă.

Peek citește propriul sistem de urmărire Techlink — același pe care îl folosește pagina sa de urmărire — și afișează statusul, fiecare scanare cu țara ei și țara de destinație. Liniile în engleză ale Techlink apar exact așa cum le scrie. Propriile sale scanări din China și orice scanare din străinătate care începe cu numele unui centru între paranteze (`【…】`) sunt citite după ora Chinei; scanările J&T Express Australia pentru un colet spre Australia după ora din Sydney, indiferent în ce stat se află depozitul; orice altă scanare după ora țării respective. Peek afișează fiecare oră în fusul orar al dispozitivului tău. Techlink nu oferă o dată estimată de livrare, greutate sau denumire a serviciului, așa că Peek nu afișează niciuna.

Când înregistrarea Techlink conține numărul curierului care livrează, Peek îi analizează structura. Un număr poștal internațional (două litere, nouă cifre, două litere) trimite la poșta țării de destinație; un număr folosit de un singur curier din catalogul Peek trimite la acel curier. Când Peek citește propria urmărire a acelui curier, îl interoghează și trece la el de îndată ce afișează un progres cel puțin la fel de recent ca al Techlink. Coletul își păstrează numărul ZHPHD și afișează celălalt număr alături de el. Altfel, Peek rămâne pe urmărirea Techlink, ale cărei linii văzute până acum se opresc la `Arrive at the destination airport` sau câțiva pași mai târziu, în țara de destinație: așteaptă-te ca istoricul să se încheie acolo.

Cât timp ai coletul deschis, sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute, și până la fiecare 2 minute de la ora 6:00 ora locală în ziua în care iese la livrare, cât timp răspunde propriul sistem de urmărire Techlink (doar prin servicii de urmărire, o dată pe oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în acea zi); altfel o dată pe oră. După două zile fără noutăți (12 ore cât timp coletul încă afișează „Label created” sau „Received by carrier”), Peek verifică o dată pe oră, și la fiecare 6 ore după șapte zile fără noutăți la „Label created”. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Pentru notificări, alege „Every scan”, „Important steps” sau „Delivery only”. Nu poate contacta Techlink sau vânzătorul în locul tău.

## Întrebări despre urmărirea Techlink

### Ce este Techlink?

Techlink este 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), o companie care transportă colete din China pentru vânzători online, cu linii de colete mici spre Europa și America. Site-ul său este www.techlinksz.cn.

### Ce este un număr de urmărire ZHPHD?

O scrisoare de trăsură Techlink: ZHPHD, șase cifre care se citesc ca o dată, încă șase cifre și ML. Urmărește-l pe pagina de urmărire Techlink sau în Peek, care îl recunoaște imediat.

### Cine livrează coletele Techlink?

Un curier din țara ta pe care Techlink nu îl numește; în Italia urmărirea sa a transmis scanările iMile, în Statele Unite pe ale YWE, iar în Australia pe ale J&T Express Australia, care preia coletele după zbor. Sistemul său poate conține numărul acelui curier fără nume, așa că întreabă vânzătorul ce curier este sau lasă Peek să urmărească numărul atunci când structura lui indică curierul.

### De ce s-a oprit urmărirea mea Techlink?

Scanările văzute până acum în urmărirea Techlink se opresc când zborul aterizează în țara ta (`Arrive at the destination airport`) sau câțiva pași mai târziu, la un hub ori centru de sortare de acolo sau pe drum între două centre (`In transit, it is currently in transit to the next facility`); pentru unele colete, Techlink transmite și scanările curierului care livrează, până la `Parcel is out for delivery.`, livrare sau o livrare eșuată. Ce se întâmplă după predare apare în urmărirea curierului local, așa că cere vânzătorului numele acelui curier și numărul lui și contactează vânzătorul dacă coletul întârzie.

:::sources
- [Techlink: 智禾官网 (pagina principală)](http://www.techlinksz.cn/) – denumirea companiei, linii de colete mici spre Europa și America, Amazon, Walmart, TK și magazine independente, DDU și DDP ușă-la-ușă, vămuire în străinătate și compania din 2023, conturi de livrare la destinație, link de contact fără țintă
- [Techlink: 轨迹跟踪 (urmărire)](http://www.techlinksz.cn/trajectory) – până la 40 de numere, pagină în chineză, țări, simboluri de status, răspuns pentru un număr necunoscut
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – structura numărului ZHPHD, formulări de scanare în engleză și chineză, liniile iMile în Italia, preluarea J&T Express Australia în Australia, scanările YWE în Statele Unite, răspunsurile sistemului de urmărire și numărul curierului care livrează, ce afișează Peek
:::
