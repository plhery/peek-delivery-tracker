---
title: Urmărire PostNL: numere, statusuri și livrare externă
description: Urmărire PostNL în afara Țărilor de Jos: ce înseamnă numerele NL și 3S, ce spun statusurile postnl.post, cine livrează în țara ta și pe cine întrebi.
slug: postnl-urmarire-colet
published: 2026-12-03
updated: 2026-12-24
---

PostNL este poșta olandeză. Trimite colete și scrisori de la magazine olandeze în străinătate, iar prin Spring GDS, divizia sa internațională, transportă colete pentru vânzători online din întreaga lume. Ambele se urmăresc pe site-ul internațional al PostNL, [postnl.post](https://postnl.post/), sau în caseta de mai sus. În țara ta, coletul este livrat de un transportator local, adesea poșta națională. Numărul se află în e-mailul de expediere al magazinului sau pe pagina comenzii tale.

## Numărul de urmărire PostNL: cum arată

PostNL folosește două tipuri de coduri de bare, potrivit documentației sale pentru dezvoltatori. Cu cifre inventate:

| Număr | Ce este |
| --- | --- |
| `CW000000005NL` | Două litere, 9 cifre, apoi NL: numărul poștal internațional al PostNL. Începutul cu C indică un colet spre o țară din afara UE, precum Marea Britanie, SUA, Canada sau Australia. |
| `LA000000005NL` | L: un pachet mic sau o scrisoare cu track & trace. `LW` este același serviciu. |
| `RI000000005NL` | R: o scrisoare recomandată. `RF` este același serviciu. |
| `UL000000005NL` | U: un pachet neurmărit. Nu te baza pe scanări în țara ta. |
| `3SABCD000000000` | 3S, un cod de client din litere, apoi cifre, 15 caractere în total: un cod de bare pentru colet PostNL. |
| `3SABCD0000000` | Același cod de bare în forma sa de 13 caractere. PostNL îl folosește pentru Parcel EU, serviciul său de colete din Țările de Jos către alte țări UE precum Irlanda. |

Ultima dintre cele nouă cifre ale unui număr NL este o cifră de control, așa că o singură cifră greșită face de obicei numărul nevalid.

postnl.post acceptă până la 150 de numere odată. Răspunde la numerele NL și la codurile de bare 3S de 15 caractere, dar le respinge pe cele de 13 caractere cu „The shipment barcode was incorrect.”. Pentru acestea — de exemplu un cod de bare Parcel EU spre Irlanda — cere magazinului numărul partenerului. Când un magazin comandă o etichetă Parcel EU, PostNL îi oferă codul de bare al partenerului din străinătate care va livra coletul, iar acel cod de bare poate fi urmărit la partener. Încă se poate schimba cât timp coletul se află în Țările de Jos.

## Statusurile de urmărire PostNL explicate

postnl.post afișează o bară de progres, `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`, cu scanările dedesubt în engleză. Majoritatea scanărilor numesc țara în care au avut loc. Rândurile pe care le vei întâlni, aproximativ în ordine:

| postnl.post spune | Ce înseamnă pentru tine |
| --- | --- |
| `Pre-advised`, `Preparing` | Expeditorul a comandat expedierea și a trimis datele către PostNL. Este posibil ca PostNL să nu aibă încă coletul. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL a preluat lotul expeditorului; scanarea proprie a coletului tău poate să urmeze încă. |
| `The item is received by PostNL` | PostNL a scanat trimiterea ta. Acest pas poate apărea la câteva zile după rândul centrului de acceptare. |
| `Departed`, `Transit` | Pe drum între țări, adesea pe cale aeriană. |
| `Arrived` | A ajuns într-o țară de pe traseu, de obicei a ta. |
| `Customs` | La vamă în țara de destinație. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | La sortare în țara afișată lângă scanare. |
| `The item is at the local delivery office` | La oficiul care îl va livra. |
| `The item is out for delivery` | Pe drum spre tine. |
| `Driver is en route to the pickup location` | Pe drum spre un punct de ridicare, nu spre ușa ta. |
| `Pick-up point` | Te așteaptă la un punct de ridicare. |
| `Unsuccesfull`, `Undelivered` | O încercare de livrare a eșuat. Ortografia aparține chiar PostNL. |
| `Undeliverable item, has been returned to shipper` | Se întoarce la expeditor. |
| `The item has been returned and arrived at PostNL` | Returul a ajuns la PostNL. |
| `Delivered` | Livrat. |

`The shipment barcode was not found.` înseamnă că postnl.post nu are încă nimic sub acel număr sau un caracter este greșit. „Destination: unknown” pe pagina de rezultate înseamnă că nicio scanare nu a indicat încă destinația. Dacă îi dai lui Peek codul poștal de livrare pentru un cod de bare 3S sau un număr S10, cum ar fi un număr NL, acesta citește și propriul tracker al PostNL, ale cărui rânduri diferă: pentru un colet livrat de PostNL în străinătate, `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (ieșit la livrare) și `We missed you; we’ll try again` (livrare ratată).

## Cine livrează coletele PostNL în țara ta

PostNL sau Spring GDS transportă coletul până în țara ta. Spring GDS spune că „gestionează segmentul internațional, în timp ce un partener local gestionează livrarea finală”, și că odată ce coletul intră în țara ta „este adesea predat serviciului tău poștal local (de ex., USPS, Royal Mail, Correos)”.

- **Statele Unite**: [USPS](carrier:usps). O solicitare privind o trimitere din străinătate trece prin expeditor, care ia legătura cu propria poștă. Pentru coletele comerciale spre teritoriul continental al SUA și Puerto Rico, magazinul semnează un act adițional care îi permite PostNL să facă vămuirea și să plătească în avans taxele de import pentru el.
- **Marea Britanie**: [Royal Mail](carrier:royal-mail), una dintre poștele locale menționate de Spring GDS.
- **Irlanda**: [An Post](carrier:an-post) pentru trimiterile poștale. Un cod de bare Parcel EU merge în schimb la partenerul PostNL din Irlanda, pe care PostNL nu îl numește.
- **Canada**: [Canada Post](carrier:canada-post). Dacă instrumentul său Track nu arată nimic, Canada Post îți cere să rogi expeditorul să deschidă o investigație prin poșta țării sale.
- **Australia**: [Australia Post](carrier:australia-post).

Un număr NL urmează standardul S10 al UPU, numerotarea comună pe care o folosesc poștele pentru trimiterile schimbate între ele, așa că îl poți încerca pe site-ul poștei tale odată ce coletul a ajuns. Un pachet neurmărit `UL` s-ar putea să nu arate nimic acolo.

Încercările de livrare, avizele și durata de păstrare urmează regulile transportatorului tău local; vezi [livrare ratată](guide:missed-delivery) și [colete neridicate](guide:uncollected-parcel). Taxele și tarifele vamale sunt în [colete reținute la vamă](guide:customs).

## Colet PostNL care nu se actualizează, pierdut sau returnat

**Încă fără scanări.** `Pre-advised` sau `Preparing` înseamnă că vânzătorul a comandat expedierea, dar este posibil să nu o fi predat încă. Spring GDS spune să lași 24 până la 48 de ore după ce primești numărul pentru prima scanare.

**Blocat în tranzit.** După `Departed` sau `Transit`, un colet transportat pe cale aeriană sau maritimă nu primește scanări până nu ajunge, iar vama reține adesea coletele câteva zile. Apoi încearcă același număr la poșta ta națională. După patru zile fără o scanare nouă la „Label created”, „Received by carrier” sau „In transit”, Peek arată ziua ultimei scanări în lista ta („No tracking update since Mon 12 Oct”) și, pe pagina coletului: „Parcels often go quiet on long flights, at customs or over a weekend.”, cu un link „Get help from PostNL” către serviciul clienți PostNL. După trei săptămâni fără scanare, pagina spune în schimb: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.” Mai multe în [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating). Un colet doar cu `Pre-advised` sau `Preparing` nu primește niciuna dintre aceste note: din ziua următoare, Peek spune „The sender hasn’t handed it to PostNL yet.”

**Livrat, dar nu este acolo.** Spring GDS sugerează să verifici la vecini, în locuri sigure precum o verandă sau un garaj și la orice recepție. Mai spune că transportatorii marchează uneori o trimitere ca livrată cu până la 24 de ore înainte să ajungă efectiv. După aceea, contactează vânzătorul. Vezi [livrat, dar neprimit](guide:delivered-not-received).

**Pierdut sau deteriorat.** Anunță vânzătorul imediat și fotografiază ambalajul deteriorat: vânzătorul are nevoie de fotografii pentru a depune o reclamație la Spring GDS. Vezi [colet pierdut](guide:lost-parcel).

**Returnat.** Cere vânzătorului să retrimită comanda sau să îți ramburseze banii. Spring GDS numește „Incorrect Address” și „Unclaimed” după perioada de păstrare drept motive frecvente și spune că un retur nu poate fi oprit odată ce a început. Vezi [returnat expeditorului](guide:returned-to-sender).

## Contact și serviciul clienți PostNL

Verificat la 22 octombrie 2026:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.” Pentru livrări în Țările de Jos, trimite la serviciul clienți PostNL.
- **Spring GDS**: nu poate discuta despre expedieri cu consumatorii din cauza confidențialității datelor și a contractelor sale cu vânzătorii. Vânzătorul deține contul și deschide investigații la Spring GDS.
- **Transportatorul tău local**: pentru o livrare ratată sau o nouă dată de livrare, contactează-l direct; Spring GDS nu poate aranja relivrări locale.

Pentru orice altceva, magazinul sau platforma de unde ai cumpărat este cea mai rapidă cale.

## Urmărește un colet PostNL cu Peek

[Peek](/) recunoaște pe loc numerele NL cu cifră de control validă și codurile de bare 3S cu un cod de client de patru litere. Un cod de bare 3S cu trei litere merge la [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), deși propriile ghiduri PostNL prezintă și coduri de trei litere. Pentru un cod de client mai scurt, Peek nu poate identifica transportatorul după formă (cu două litere întreabă și DHL eCommerce Netherlands): lipește-l totuși, Peek urmărește peste 5.500 de transportatori. Afișează „Checking tracking services…” în timp ce verifică; dacă apare transportatorul greșit, alege PostNL cu „Change”. Linkurile de pe postnl.post (`/track?barcodes=`) și mailingtechnology.com, trackerul Spring GDS (`/tracking?tn=`), sunt citite ca PostNL. Pentru un cod de bare 3S sau un număr S10, formularul oferă și un câmp opțional „Delivery postcode”: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.” Cu acesta, și țara pentru un cod poștal din afara Țărilor de Jos, Peek întreabă mai întâi propriul tracker PostNL; fără el, sunt întrebate alte surse.

Peek citește postnl.post și propriul tracker PostNL atunci când ai furnizat codul poștal. Afișează statusul, istoricul cu țara fiecărei scanări, ora livrării și țara de destinație. Orele scanărilor apar în fusul orar al dispozitivului tău (pe peektracker.com și în aplicațiile pentru iPhone și Android, istoricul se termină cu „Times are in your time zone:” și numele acestuia); în țările cu mai multe fusuri orare, precum SUA, Canada și Australia, Peek trebuie să presupună unul, așa că o scanare poate avea o diferență de câteva ore. PostNL nu oferă expeditorul. Doar propriul tracker PostNL, cu codul poștal, oferă o dată estimată de livrare sau un interval orar. Pentru un număr NL, odată ce PostNL numește destinația, Peek întreabă poșta națională a acelei țări, precum Royal Mail sau USPS, sub același număr și trece la ea imediat ce arată progrese mai noi. postnl.post consideră incorecte codurile de bare 3S de 13 caractere, așa că pentru acestea, fără codul poștal, Peek caută coletul prin [servicii universale de urmărire](guide:universal-tracker).

Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, Peek verifică PostNL până la fiecare 30 de minute, inclusiv când este ieșit la livrare; altfel, precum și după două zile fără noutăți (12 ore cât timp coletul arată încă „Label created” sau „Received by carrier”), verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. O reîmprospătare manuală așteaptă aceleași 30 de minute. Când alt transportator preia livrarea, Peek urmează ritmul transportatorului care livrează coletul. Peek te poate notifica la fiecare scanare, la pașii importanți sau doar în ziua livrării. Nu poate contacta PostNL sau magazinul în locul tău.

## Întrebări despre urmărirea PostNL

### Unde este coletul meu PostNL?

Cea mai recentă scanare indică etapa și țara în care se află. Odată ce o scanare arată țara ta, încearcă același număr pe site-ul poștei tale naționale: de obicei are scanările locale mai detaliate.

### Ce înseamnă „The shipment barcode was incorrect”?

postnl.post nu acceptă acel cod de bare. Este de obicei un cod de bare 3S de 13 caractere, formatul Parcel EU al PostNL. Cere magazinului numărul partenerului de livrare și urmărește-l la partener.

### Cine livrează coletele PostNL în SUA sau Marea Britanie?

De obicei poșta națională. Spring GDS, divizia internațională a PostNL, spune că un colet care intră în țara ta este adesea predat serviciului poștal local, cum ar fi USPS sau Royal Mail. Odată ce o scanare arată țara ta, încearcă același număr NL pe site-ul acelei poște.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 de numere, bară de progres, formulări ale scanărilor, răspunsuri „not found” și „incorrect”, destinație, contactează magazinul tău online
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – coduri de bare 3S de 13 sau 15 caractere, cod de client din litere, interval S10 NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 3S de 13 caractere și destinații, cod de bare al partenerului, Parcel Non-EU C și CW, LA/LW, RI/RF, UL, act adițional SUA pentru vămuire și taxe preplătite
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – parte din grupul PostNL, comerț electronic transfrontalier
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – serviciu poștal local, partener local, format de număr, prima scanare, pauze de tranzit și vamă, livrat dar neprimit, reclamații, retururi, relivrări, fără contact direct cu consumatorii
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – întrebările despre urmărire merg la magazinul online
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – expeditorul investighează prin poșta sa
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – un expeditor din afara SUA trece prin propria poștă
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – numerotare comună între poște, cifră de control
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce citește și afișează Peek
:::
