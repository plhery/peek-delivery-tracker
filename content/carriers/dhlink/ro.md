---
title: Urmărire DHLink: numere, statusuri și cine livrează
description: Urmărește un colet DHLink dintr-o comandă DHgate: ce numere acceptă DHLink, ce înseamnă scanările în engleză, cine livrează în țara ta și pe cine contactezi.
slug: dhlink-urmarire-colet
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) este platforma de logistică transfrontalieră a DHgate (敦煌网). Fondată în 2014, expediază comenzi pentru vânzătorii DHgate și alți clienți, din China sau din depozitele sale din străinătate, și le predă unui curier din țara ta pentru ultimul segment. Urmărește numărul pe [pagina de urmărire DHLink](https://www.dhlink.com/trackQuery?lang=en) sau în caseta de mai sus. Ia numărul din comanda ta DHgate sau cere-l vânzătorului.

## Numărul de urmărire DHLink: cum arată

DHLink nu publică un format oficial pentru numere. Sistemul său de urmărire acceptă până la 40 de numere odată și recunoaște ceea ce numește Global Tracking No., Logistics Delivery No. și numărul de preluare DHLink (pickup number). Forme întâlnite pe coletele DHLink, cu cifre inventate:

| Număr | Ce este |
| --- | --- |
| `FC0000000000000` | FC și 13 cifre: numărul propriu al DHLink, „DHLink No.” Pe unele linii este și numărul de urmărire. |
| `XZG000000000WL` | XZG, 9 cifre, WL: numărul unui partener de linie, pe care DHLink îl găsește ca număr de urmărire. |
| `YLUS0000000000` | YLUS și 10 cifre: o linie către SUA livrată de GOFO. |
| `QH000000000000FS` | QH, 12 cifre, FS: o altă linie către SUA livrată de GOFO. |
| `EYT0000000000HZ` | EYT, 10 cifre, HZ: o linie către SUA livrată de SwiftX. |
| `CYS00000000000` | CYS și 11 cifre: o linie către SUA livrată de [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, apoi YI, ZO, US sau ZI, 10 cifre, YQ: o formă a documentelor de transport [Juxi Express](carrier:juxi-express) la care sistemul DHLink răspunde și pentru unele colete pe o linie către SUA. Peek recunoaște fiecare număr JXC ca Juxi Express și întreabă și DHLink despre el. |
| `RR000000005CN` | Două litere, 9 cifre și CN: un număr [China Post](carrier:china-post). Unele colete DHLink circulă prin China Post cu un astfel de număr. |
| `GFUS00000000000000` | Nu este al DHLink: un număr [GOFO Express](carrier:gofo), ultimul segment al unor linii către SUA. |

Într-un rezultat, DHLink afișează „DHLink No.” și „Tracking No.”, iar atunci când livrează un alt curier, un „Last Leg No.” pentru acel curier. Dacă numărul de urmărire diferă de numărul DHLink, folosește numărul de urmărire: căutat doar după numărul DHLink, un astfel de colet s-ar putea să nu apară. Fără `lang=en` în adresă, pagina se deschide în chineză.

## Statusurile de urmărire DHLink explicate

Un rezultat arată statusul (`In transit`, `Delivered`), codurile țării de origine și ale țării de destinație, codul liniei, o bară de progres cu `Original Leaving`, `Destination Arrived`, `Pending delivery` și `Delivered`, precum și fiecare scanare cu ora ei. Un colet livrat afișează și „Signed for - Signed for time”. Rândurile provin din mai multe surse, astfel încât aceeași scanare apare adesea de mai multe ori. Rândurile în engleză ale DHLink, în ordinea în care le parcurge un colet:

| DHLink afișează | Ce înseamnă pentru tine |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Pe o linie spre sud-estul Europei: Pactic, platforma din Ungaria prin care trece acea linie, are datele coletului. Înainte de scanarea din depozitul DHLink, Peek arată „Label created”; când rândul reapare după zbor, coletul rămâne „In transit”. |
| `Arrive at the collection warehouse` | Depozitul de colectare al DHLink din China a primit coletul. |
| `The collection warehouse has completed sorting` | A fost sortat acolo. |
| `Package received & scanned at warehouse` | Înregistrat în depozitul DHLink. |
| `Parcel handed over to carrier,waiting for transportation` | Punctul de colectare îl are și așteaptă transportul. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | A plecat din depozit. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Pe unele linii: depozitul liniei din China a ambalat coletul în sac pentru zbor, a sosit numărul master air waybill al zborului, iar coletul a părăsit depozitul. Peek arată „In transit”. |
| `Customs export clearance completed`, `Package handed over to airline` | Vama chineză de export l-a eliberat, apoi o companie aeriană l-a preluat. |
| `Flight departure`, `The flight has taken off` | A zburat din China. |
| `Shipment Departed From Original Country at …` | La fel: a părăsit China. |
| `Departed from airport of origin` | Zborul a plecat din China („In transit” în Peek). |
| `The flight has arrived and the board is being dismantled` | A aterizat; paleții sunt desfăcuți. |
| `Dismantling the board` | La fel: paletul este desfăcut la aeroportul de sosire („In transit” în Peek). |
| `Shipment has arriveved at destination Country at …` | În țara ta. Greșeala de ortografie aparține DHLink. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | După zbor, un hub al unui partener din Europa, indicat printr-un cod în locul punctelor, apoi transportul său de linie mai departe. Pe linia spre sud-estul Europei acestea sunt rândurile Pactic, de la hubul său din Ungaria (cod HU). Peek arată „In transit”. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Vama de import l-a eliberat; urmează ca curierul din țara ta să îl preia. |
| `UPS/USPS/Fedex` | Urmează predarea către curierul din SUA. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Predat curierului din SUA. Nu ți-a fost livrat încă. |
| `Package picked up by last-mile carrier` | Curierul din țara ta l-a preluat. |
| `Scheduled for Delivery` | În curs de livrare. |
| `Shipment has delivered at …` | Livrat. |

Liniile către SUA adaugă scanări de hub precum `Arrived at Origin Hub` și `Departed Destination Hub`; pe una dintre ele, `Shipping Order Created.` este comanda liniei, cu o oră înainte ca depozitul să aibă coletul („Label created” în Peek). O unitate a unui curier de ultim segment poate scrie `Parcel received by ABC01.`, cu propriul cod în locul lui ABC01, după preluarea coletului din depozitul DHLink, apoi `Parcel departed from Facility.` câteva minute mai târziu, ambele „In transit”. După predare vin rândurile curierului care livrează, cum ar fi `Arrived at GOFO Delivery Station` de la GOFO sau `No Access to Delivery Location` de la USPS (o încercare nereușită). Rândurile UniUni sunt `Parcel received at UniUni sorting hub.`, `Parcel processed.` (la acel hub, cu câteva minute înainte de cursa de livrare) și `Parcel scanned and in transit.`, uneori după orașul și statul hubului, toate „In transit” în Peek. Pe liniile China Post apar și rândurile China Post, unele doar în chineză: `中国邮政 已收取邮件` (China Post a preluat trimiterea), `送交出口海关` (prezentată la vama de export), `已妥投` după un cod de țară (livrată). Pentru un număr pe care nu îl cunoaște, pagina afișează `There is no track for this waybill number`.

## Cine livrează coletele DHLink

Site-ul DHLink este scris pentru vânzători și nu numește partenerii de ultim segment pe țări. Sistemul său de urmărire arată cine livrează. Pe liniile către SUA, o scanare spune că coletul a mers la „UPS/USPS/Fedex” fără a preciza care dintre ei; rândurile următoare sunt ale acelui curier, cum ar fi ale [USPS](carrier:usps). Unele linii către SUA se încheie cu [GOFO Express](carrier:gofo) sau SwiftX, al căror număr apare ca „Last Leg No.” (propriul tracker GOFO găsește coletele DHgate pe care le livrează și după numărul DHLink, FC și 13 cifre); în Elveția, acel număr poate aparține [DPD Switzerland](carrier:dpd-ch). Coletele transportate de China Post își păstrează numărul CN până la final: vezi [China Post](carrier:china-post) pentru a afla cine le livrează în țara ta.

Odată ce cunoști curierul și numărul său, propria lui urmărire oferă detaliile locale, iar regulile lui se aplică încercărilor de livrare, avizelor și ridicării: vezi [livrare ratată](guide:missed-delivery). De la 1 noiembrie 2026, UE percepe o taxă de manipulare de 2 € per tip de produs pentru comenzile online din afara uniunii; vânzătorul sau curierul care livrează o plătește și ți-o poate transfera la finalizarea comenzii sau înainte de livrare. Pentru taxe vamale și alte costuri la bunuri din China, vezi [colete reținute la vamă](guide:customs).

## Colet DHLink care nu se actualizează, pierdut sau marcat livrat dar lipsă

**Negăsit.** Verifică numărul din comanda ta DHgate și încearcă numărul de urmărire în locul numărului DHLink. Un număr de ultim segment nu găsește nimic pe pagina DHLink: verifică-l la acel curier. Dacă ai ales DHLink cu „Change” pentru un număr pe care DHLink nu îl cunoaște, Peek arată „Waiting for DHLink” și continuă să verifice. Dacă DHLink tot nu cunoaște numărul două zile mai târziu și nimic altceva nu a răspuns pentru el, Peek afișează „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.”

**Blocat după zbor sau vamă.** Caută un „Last Leg No.” și verifică-l la acel curier, ale cărui scanări pot fi mai noi decât ale DHLink. Mai multe în [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating) și [urmărirea unui colet din China](guide:tracking-from-china).

**Livrat dar lipsă, pierdut sau întârziat.** Regulile DHLink de rambursare și despăgubire pentru coletele cu probleme sunt scrise pentru vânzători: vânzătorul face reclamația la DHLink, iar tu discuți cu vânzătorul sau cu DHgate. Ele exclud cauzele datorate cumpărătorului: o livrare întârziată pentru că coletul nu a fost ridicat sau semnat, ori o vămuire eșuată pentru că cumpărătorul nu a ajutat la timp. Așadar ridică-l, răspunde prompt solicitărilor vamale și anunță vânzătorul din timp: el poate depune reclamație doar în termen de 90 de zile de la înregistrarea expedierii. Vezi [livrat dar neprimit](guide:delivered-not-received) și [colete pierdute](guide:lost-parcel).

## Contact și relații cu clienții DHLink

La data de 4 noiembrie 2026, pagina de contact DHLink listează o singură adresă de relații cu clienții, dhlinkservice@dhlink.com, și un formular de solicitare pe platformă. Site-ul are și un asistent de chat, „AI 小飞”. Pagina de contact este în chineză și nu afișează niciun număr de telefon. Pentru comanda ta, contactează mai întâi vânzătorul prin DHgate; pentru o problemă de livrare în țara ta, curierul care livrează.

## Urmărește un colet DHLink cu Peek

[Peek](/) recunoaște imediat un număr `YLUS` cu 10 cifre ca fiind DHLink. Numerele FC, XZG, QH, EYT și CYS sunt doar potriviri slabe după formă: lipește-le totuși — Peek urmărește peste 5 500 de curieri. Afișează „Checking tracking services…” și apoi „DHLink has this parcel.” când DHLink cunoaște numărul; altfel alege DHLink cu „Change”. Peek recunoaște imediat un număr `JXC` (JXC, două litere, 10 cifre și `YQ`) ca [Juxi Express](carrier:juxi-express), iar deoarece sistemul DHLink răspunde pentru unele colete `JXCYI`, `JXCZO`, `JXCUS` și `JXCZI`, Peek întreabă și DHLink despre fiecare număr `JXC` odată ce este adăugat: când DHLink cunoaște numărul, Peek îl urmărește sub DHLink; altfel îl urmărește ca Juxi Express. Un număr China Post (două litere, 9 cifre, CN) merge la China Post.

Peek citește sistemul de urmărire DHLink. Afișează statusul, istoricul cu locul fiecărei scanări și țara de destinație și listează fiecare scanare o singură dată. Scanările din China sunt citite pe ora Beijingului, scanările USPS pe ora statului lor din SUA, iar rândurile Pactic, pe o linie prin Ungaria, pe ora Budapestei; celelalte păstrează ora dată de DHLink. DHLink nu oferă ora livrării, greutatea sau numele serviciului, iar Peek elimină codurile poștale și referințele de comandă. Singura sa estimare de livrare este o scanare USPS preluată „Out for Delivery, Expected Delivery …” citită pe ora statului său din SUA: cât timp acea scanare este cea mai nouă, Peek arată intervalul acelei zile când scanarea oferă unul; o scanare care dă doar o oră limită nu adaugă nicio estimare, deoarece „Out for delivery” înseamnă deja astăzi. Când „Last Leg No.” este un număr GOFO (GFUS și 14 cifre), unul SwiftX (SWX și 18 cifre) sau unul DPD Switzerland (14 cifre care încep cu 060 sau 061), Peek afișează acel curier și numărul său, îl întreabă și trece la el de îndată ce arată un progres mai nou. Celelalte numere de ultim segment rămân în istoricul DHLink.

Cât timp sistemul de urmărire DHLink răspunde, Peek verifică până la fiecare 10 minute cu coletul pe ecran sau cu alertele activate dacă livrarea este așteptată astăzi. De la ora 6:00 după ceasul curierului, în ziua în care coletul iese la livrare, verificările pot rula la fiecare 2 minute cu coletul pe ecran sau cu alertele activate. Dacă curierul oferă un interval de livrare, verificările mai rapide încep cel mai devreme cu o jumătate de oră înainte de deschiderea lui. Altfel, verificările sunt din oră în oră. Când răspunde doar un serviciu de urmărire, Peek verifică din oră în oră, la fiecare 3 ore odată ce ultima scanare are o zi și până la fiecare 15 minute în ziua în care coletul iese la livrare cât timp ai coletul deschis sau notificările activate. Odată ce urmărește coletul la curierul care îl livrează, Peek verifică în ritmul propriu al acelui curier. Te poate notifica la fiecare scanare, la pașii importanți sau doar în ziua livrării. Pentru verificările la curierul însuși, după două zile fără noutăți (12 ore cât timp coletul încă arată „Label created” sau „Received by carrier”), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Nu poate contacta DHLink, DHgate sau vânzătorul în locul tău.

## Întrebări despre urmărirea DHLink

### Ce este DHLink?

Platforma de logistică transfrontalieră a DHgate, operată de 驼飞侠科技（北京）有限公司 din Beijing. Fondată în 2014, expediază comenzi din China și din depozite din străinătate prin propriile linii și prin curieri parteneri.

### Cine livrează coletul meu DHLink?

Un curier din țara ta. Pe liniile către SUA, DHLink predă coletele către UPS, USPS sau FedEx, ori către GOFO, SwiftX sau UniUni; în Elveția, uneori către DPD. Caută „Last Leg No.” în rezultatul DHLink.

### Ce înseamnă „The goods have been delivered to UPS/USPS/Fedex”?

DHLink a predat coletul curierului din SUA. Nu ți-a fost livrat încă: urmează scanările acelui curier.

:::sources
- [DHLink: Despre noi (关于我们)](https://www.dhlink.com/about/introduce) – fondată în 2014, platforma de logistică transfrontalieră a DHgate, pentru DHgate și alți clienți
- [DHLink: Pagina principală (首页)](https://www.dhlink.com/) – expediere directă din China, depozite în străinătate, link către urmărirea comenzilor DHgate
- [DHLink: Urmărire (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 de numere, numere acceptate, câmpuri de rezultat, DHLink No., Tracking No., Last Leg No., bară de progres, „There is no track for this waybill number”
- [DHLink: Contact (联系我们)](https://www.dhlink.com/about/connect) – e-mail relații cu clienții, formular de solicitare, chat
- [DHLink: Acord de servicii (服务协议)](https://www.dhlink.com/agreementPage/service) – operator 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (Reguli de despăgubire DHLink)](https://seller.dhgate.com/help/c7502/516002.html) – despăgubiri pentru vânzători, tipuri de logistică, excluderi pentru livrare întârziată și vămuire eșuată cauzate de cumpărător, reclamații în 90 de zile de la comanda logistică
- [Revenue: Comunicat de presă privind taxa de manipulare a Uniunii](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € per tip de produs de la 1 noiembrie 2026, pentru bunuri cumpărate din afara UE, plătită de vânzător sau de compania de livrare, care o poate transfera la finalizarea comenzii sau înainte de livrare
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – forme de numere (YLUS recunoscut imediat; CYS pe o linie UniUni către SUA; JXC recunoscut ca Juxi Express și DHLink întrebat de asemenea), formulări ale scanărilor (rândurile Pactic de date, hub și line-haul; rândurile unei linii pentru ambalare în sac, air waybill și zbor; scanările UniUni de hub și tranzit; comanda unei linii către SUA; recepția și plecarea dintr-o unitate de ultim segment), parteneri de ultim segment, trackerul GOFO acceptă numerele FC ale DHLink, ce citește și afișează Peek
:::
