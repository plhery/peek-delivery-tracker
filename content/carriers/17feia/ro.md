---
title: Urmărire 17FEIA: numere FEI…YQ, statusuri și livrare
description: Urmărește un colet 17FEIA (一起飞) din China: format FEI…YQ de 17 caractere, "Awaiting carrie scan" și statusuri vamale, predare DPD/DHL/FedEx și suport.
slug: 17feia-urmarire-colet
published: 2026-12-05
updated: 2026-12-25
---

Urmărește un colet 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) din China lipind numărul său `FEI…YQ` de 17 caractere (`FEI`, două litere precum `SZ`, zece cifre și `YQ`) în caseta de mai sus sau pe www.17feia.com. 17FEIA expediază coletele din depozitele sale din Shenzhen sau Shanghai, trece prin vama de import și predă livrarea unui partener local — când evidența sa numește DPD Germany, DHL sau FedEx cu un număr de partener, Peek urmărește predarea automat.

## Numărul de urmărire 17FEIA: cum arată

Peek recunoaște numerele 17FEIA ca FEI, două litere, zece cifre și YQ: 17 caractere în total. Pentru plecările din Shenzhen, cele două litere după FEI sunt SZ. Fiecare exemplu de mai jos este inventat:

| Număr | Ce este |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, două litere, zece cifre și YQ: un număr 17FEIA. Peek numește 17FEIA doar din număr. |
| `FEISZ482910573YQ` | Doar nouă cifre: nu este forma 17FEIA. Verifică dacă lipsește o cifră. |
| `FEISZ4829105736AB` | Alte două litere decât YQ la final. Peek nu numește 17FEIA doar din număr, dar întreabă sistemul de urmărire 17FEIA dacă are coletul. |
| `HHWKG4829105736YQ` | YQ, dar cu HHW la început: un număr [HuaHan Logistics](carrier:huahan). |

În Peek, literele mici, spațiile și cratimele nu contează.

**Unde îl găsești.** În e-mailul de expediere, pe pagina comenzii sau în contul tău de la un intermediar de expediere, dacă ai folosit unul. Altfel, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number). Ulterior, evidența 17FEIA îi poate oferi lui Peek și propriul număr al curierului care livrează.

## Statusurile de urmărire 17FEIA explicate

Evidența 17FEIA oferă pentru majoritatea liniilor o etichetă scurtă în chineză și o linie de text, cu cele mai noi primele. Peek afișează textul în engleză și citește etapa din etichetă. Propriile linii ale 17FEIA, în ordinea în care le întâlnește de obicei un colet:

| 17FEIA spune | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Item information received.` | 17FEIA are detaliile coletului, nu și coletul. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | În drum spre depozitul 17FEIA, care încă nu îl are. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | Depozitul 17FEIA din Shenzhen sau Shanghai are coletul. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Depozitul așteaptă ca clientul 17FEIA, cel care a comandat expedierea, să confirme comanda. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Comanda este confirmată. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Coletul a părăsit depozitul. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Coletul este declarat pentru export în China, o etapă de rutină înainte de zbor. Vama nu îl reține și nu este vama țării tale. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Zborul a plecat din China. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | O escală pe drum, apoi următorul zbor. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | A aterizat acolo unde coletul trece prin vama de import. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Un comisionar vamal a dus expedierea la depozitul său pentru vămuire. Nu este o livrare către tine. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Vama de import îl verifică. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | După aterizarea zborului în portul de vămuire, vama de import inspectează expedierea și nu i-a dat încă liber. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Vama de import i-a permis să treacă. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Predat la depozitul curierului care livrează. Urmează prima scanare a acelui curier ("carrie" este grafia sistemului de urmărire). | "In transit" |

**Două linii care nu schimbă nimic.** `Estimated departure date:` urmat de o dată este un plan scris înainte de zbor, nu o scanare: Peek o omite. `Flight delayed.` (`航班延误`) înseamnă că zborul are întârziere: Peek păstrează statusul liniei dinainte.

**Bara de progres.** Pagina de urmărire 17FEIA arată și o bară de la 仓库收货 (recepție depozit) prin 飞机起飞 (avionul a decolat) și 飞机落地 (avionul a aterizat) până la 成功签收 (semnat la primire). Peek nu copiază bara, dar afișează o linie etichetată 成功签收 ca "Delivered".

**Liniile curierului care livrează.** După predare, sistemul de urmărire 17FEIA poate transmite mai departe scanările curierului care livrează, etichetate 运输途中 (în tranzit), cu cuvintele și locul acelui curier, cum ar fi `The international shipment has been processed in the export parcel center` de la DHL. Peek le citește după text: o recepție rămâne "In transit", în timp ce ieșirea la livrare sau livrarea duc statusul mai departe.

**De ce orele par amestecate.** Etapele de depozit din China sunt pe ora Beijingului (UTC+8), cu 8 ore înaintea Londrei și cu 13 înaintea New Yorkului iarna. Scanările curierului care livrează sunt pe ora locală. Liniile de zbor și de vamă nu menționează un loc, iar fusul orar pe care li-l dă 17FEIA nu este întotdeauna al lor. Urmează ordinea liniilor.

## Cine livrează coletele 17FEIA

După vama de import, 17FEIA predă coletul unui curier care îl duce mai departe către tine. Pe [17feia.com](https://www.17feia.com/), 17FEIA promovează livrarea în minimum 7 zile în Europa, 6 zile în Regatul Unit și 12 zile în SUA.

**Ce arată codul Peek.** Peek cunoaște trei nume pe care 17FEIA le dă partenerilor săi: DPD-DE pentru [DPD Germany](carrier:dpd-de), DE-DHL pentru [DHL](carrier:dhl) în Germania și FEDEX-GROUND pentru [FedEx](carrier:fedex). Citește cinci destinații din evidența 17FEIA: Germania, Franța, Țările de Jos, Polonia și Statele Unite. Un istoric din codul Peek arată cum DHL din Germania preia un colet destinat Franței, pentru a-l preda companiei care livrează acolo.

**Livrare ratată.** Încercările și ridicarea urmează regulile curierului care livrează: întreabă-l pe el, cu propriul său număr. Vezi [livrare ratată](guide:missed-delivery).

**Vama în UE.** Bunurile cumpărate online din afara UE au o taxă vamală de €3 pe articol pentru colete în valoare de până la €150, de la 1 iulie 2026, și o taxă de procesare a Uniunii de €2 pe articol, indiferent de valoare, de la 1 noiembrie 2026. Un articol înseamnă bunurile care au aceeași clasificare tarifară, descriere și, unde se cere, origine. Peek nu a putut verifica cum se percep acestea pentru un colet 17FEIA: întreabă vânzătorul sau intermediarul dacă prețul tău le-a inclus. În alte părți, ceea ce datorezi depinde de țara ta. Cât timp vama de import inspectează expedierea și nu i-a dat liber, evidența 17FEIA afișează `Customs inspection in Progress, Release Pending.` Vezi [colete reținute în vamă](guide:customs), iar înainte de a plăti după un SMS sau e-mail, [SMS-uri înșelătoare de livrare](guide:delivery-scam-texts).

## Coletul 17FEIA nu se actualizează, este pierdut sau returnat

17FEIA lucrează pentru cel care a comandat expedierea: vânzătorul sau intermediarul pe care l-ai folosit. Pentru un colet întârziat, pierdut, deteriorat sau returnat, contactează-i pe ei mai întâi.

**Număr negăsit.** Pentru un număr pe care nu îl cunoaște, sistemul de urmărire 17FEIA nu arată niciun progres. Coletul afișează "Waiting for 17FEIA", iar Peek continuă să verifice. Dacă 17FEIA tot nu cunoaște numărul două zile mai târziu și nimic altceva nu a răspuns pentru el, Peek anunță acest lucru și adaugă că un colet din străinătate poate apărea abia după câteva zile. Verifică numărul comparându-l cu mesajul de expediere: FEI, două litere, zece cifre, YQ.

**Blocat pe `The order has information pending customer confirmation.`** Dacă ai folosit un intermediar, verifică-ți contul sau mesajele acolo. Altfel, întreabă vânzătorul.

**Liniște după zbor.** După `Flight has departed.`, poate să nu apară nimic nou zile întregi. După patru zile fără o linie nouă, Peek marchează coletul cu ziua acelei linii ("No tracking update since Mon 12 Oct"). Vezi [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating) și [urmărirea coletelor din China](guide:tracking-from-china).

**Livrat, dar nu a ajuns nimic.** Verifică în jurul locuinței și întreabă vecinii, apoi curierul care livrează și vânzătorul. Vezi [livrat dar neprimit](guide:delivered-not-received).

**Pierdut sau returnat.** Cere vânzătorului sau intermediarului o rambursare sau un colet nou. Vezi [colete pierdute](guide:lost-parcel) și [returnat la expeditor](guide:returned-to-sender).

## Contact și relații clienți 17FEIA

Pe [17feia.com](https://www.17feia.com/), 17FEIA indică (la 23 decembrie 2026) telefonul `400-880-9976`, un număr de asistență din China, e-mailul `info@17feia.com` și adresa biroului din Shanghai: `上海市闵行区中春路7001号明谷科技园G栋7层`. Pentru comanda ta, întreabă vânzătorul sau intermediarul care a comandat expedierea: ei sunt clienții 17FEIA. Pentru livrare, întreabă curierul care livrează.

## Urmărește un colet 17FEIA cu Peek

[Peek](/) numește 17FEIA imediat dintr-un număr FEI…YQ ("Detected carrier"): niciun alt curier urmărit de Peek nu folosește această formă. Funcționează și un link către pagina de urmărire 17FEIA cu numărul după `orderNumber=`. Nu este nevoie de cod poștal sau cont.

Pentru orice alt număr, precum cel al curierului care livrează, lipește-l oricum: Peek urmărește peste 5.500 de curieri. Când forma se potrivește mai multor curieri, fără certitudine pentru vreunul, Peek afișează "Checking tracking services…" cât întreabă în jur; când nu se potrivește niciunuia, Peek îl caută după ce îl adaugi. Pentru a alege tu curierul, apasă "Change" și caută 17FEIA, Feia sau 一起飞, sau folosește "Change carrier" pe un colet deja adăugat. Peek întreabă 17FEIA doar despre numere formate din FEI, două litere, zece cifre și două litere: pentru altul, linia spune că 17FEIA "doesn’t issue numbers like this one".

Peek afișează statusul, fiecare linie în engleza 17FEIA cu locul său unde este oferit, și țara de destinație. Citește etapele de depozit pe ora Beijingului și scanările curierului care livrează pe ora locală a locului lor, și afișează orele în fusul orar al dispozitivului tău. Liniile de zbor și de vamă nu menționează un loc, așa că Peek preia ceasul liniilor din jurul lor: ora Beijingului până când o linie spune că zborul a sosit, apoi ceasul curierului care livrează dacă 17FEIA îi transmite scanările, altfel pe cel al țării tale. Aceste ore pot fi decalate cu câteva ore. Peek omite bara de progres, originea, codurile poștale și greutatea. 17FEIA nu oferă dată estimată de livrare, denumire de serviciu, date ale expeditorului sau destinatarului și nici dovadă de livrare.

Când 17FEIA numește DPD Germany, DHL sau FedEx cu un număr în forma acelui curier, cardul coletului indică acest lucru ("Delivery with DPD Germany", de exemplu) și afișează acel număr după cel al 17FEIA. Cât timp acel curier are doar anunțul coletului, fără o scanare proprie, cardul afișează în schimb "Announced to …, not received yet". Odată ce acel curier arată o scanare cel puțin la fel de recentă ca cea mai nouă a 17FEIA, Peek urmărește coletul acolo și păstrează istoricul 17FEIA. Când sistemul de urmărire 17FEIA nu poate fi accesat, Peek întreabă în schimb servicii de urmărire și afișează istoricul lor, cu cuvintele lor.

Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute și până la fiecare 2 minute de la 6:00 ora locală în ziua în care coletul iese la livrare, cât timp propriul sistem de urmărire al 17FEIA răspunde (doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi liniștită și până la fiecare 15 minute în acea zi); altfel din oră în oră. În ziua livrării, după câteva ore fără noutăți, Peek verifică mai rar. După două zile fără noutăți (12 ore cât timp coletul încă afișează "Label created" sau "Received by carrier"), Peek verifică din oră în oră și la fiecare 6 ore după șapte zile fără noutăți la "Label created". Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Te poate notifica pentru "Every scan", "Important steps" sau "Delivery only"; "Important steps" include vama din portul de vămuire, nu declarația de export din China. Peek nu poate contacta 17FEIA, vânzătorul sau intermediarul tău în locul tău.

## Întrebări despre urmărirea 17FEIA

### Ce este 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) este o companie chineză de logistică transfrontalieră care primește colete în depozitele sale din Shenzhen sau Shanghai, le trimite în străinătate cu avionul sau cu camionul și le predă unui curier local după vama de import. AWB-urile sale au 17 caractere: `FEI`, două litere, zece cifre și `YQ`.

### Unde pot urmări un număr FEI…YQ?

Lipește numărul complet `FEI…YQ` de 17 caractere (sau un link `17feia.com` care conține `orderNumber=`) în caseta de mai sus din Peek, care detectează 17FEIA imediat, sau caută-l direct pe www.17feia.com.

### Ce înseamnă "Arrived at delivery hub，Awaiting carrie scan." la urmărirea 17FEIA?

Vama de import s-a încheiat și 17FEIA a lăsat coletul la depozitul curierului local de livrare ("carrie" este grafia 17FEIA), așteptând prima scanare a acelui curier. Odată ce curierul local îl scanează, sistemul său de urmărire se poate actualiza înaintea celui al 17FEIA.

### Cine livrează coletele 17FEIA după vamă?

Curierul local căruia 17FEIA îi predă coletul după vămuirea de import. Codul Peek recunoaște predările către DPD Germany (`DPD-DE`), DHL în Germania (`DE-DHL`) și FedEx (`FEDEX-GROUND`) când evidența 17FEIA include acel curier și număr; altfel, întreabă vânzătorul sau intermediarul.

### Pe cine contactez dacă coletul meu 17FEIA este blocat sau lipsește?

Contactează vânzătorul sau intermediarul care a comandat expedierea: ei sunt clientul 17FEIA (pe site apar telefonul `400-880-9976` și e-mailul `info@17feia.com`). Odată ce un curier local a scanat coletul, contactează acel curier pentru livrare.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxă vamală de €3 pe articol până la €150 de la 1 iulie 2026, taxă de procesare a Uniunii de €2 de la 1 noiembrie 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 pe articol indiferent de valoare, ce este un articol
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nume, forma numărului și plecări din Shenzhen, sistem de urmărire și link, etichete, linii și etape (inclusiv inspecția vamală), bară de progres, depozite, ceasuri, parteneri, destinații, ce citește Peek, predarea
:::
