---
title: Urmărire WanbExpress: numere WNB…YQ, scanări și livrare
description: Urmărește un colet WanbExpress (Wanb Express / WANB) din China: numere WNB…YQ, semnificația scanărilor, curieri locali (iMile, InPost, Poste Italiane) și vamă.
slug: wanbexpress-urmarire-colet
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express sau WANB) este un transportator transfrontalier chinez ale cărui scanări urmăresc coletele din China, prin zbor și vamă, înainte să le predea curierilor locali precum iMile (Germania), InPost (Regatul Unit) sau Poste Italiane (Italia). Introdu numărul AWB de 17 caractere `WNB…YQ` în caseta de mai sus sau verifică pe `tracking.wanbexpress.com` (protejat cu reCAPTCHA) pentru a vedea scanările și numărul de urmărire al curierului care livrează.

## Numărul de urmărire WanbExpress: cum arată

Numerele AWB WanbExpress au formatul WNB, două litere, zece cifre și YQ, 17 caractere în total. Cu cifre inventate:

| Număr | Ce este |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, două litere, zece cifre și YQ: un AWB WanbExpress. |
| `WNBKG482910573YQ` | Doar nouă cifre: nu respectă formatul WanbExpress. Verifică dacă lipsește o cifră. |
| `JSEKG4829105736YQ` | Se termină tot în YQ, dar începe cu JSE: un număr [JS Express](carrier:js-express). |
| `JXCKG4829105736YQ` | Cu JXC în față: un număr [Juxi Express](carrier:juxi-express). |

Mai mulți expeditori chinezi își termină numerele AWB în YQ, fiecare cu propriile litere la început: WNB este cel care indică WanbExpress. Spațiile, cratimele și literele mici nu contează când lipești numărul în Peek.

**Unde îl găsești.** Magazinul îți trimite numărul în e-mailul de expediere sau pe pagina comenzii. Dacă nu îl găsești, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number).

**Un link de urmărire.** Un link către sistemul WanbExpress care se termină cu `?trackingNumbers=` și un număr deschide exact acel colet. Numărul WNB este partea de după semnul egal: copiază-l de acolo în Peek.

**Un al doilea număr.** Sistemul de urmărire WanbExpress poate afișa și numărul folosit de curierul care livrează coletul. Acel număr aparține celuilalt curier: caută-l pe sistemul aceluia sau adaugă-l în Peek ca un colet separat.

## Ce înseamnă statusurile de urmărire WanbExpress

Scanările WanbExpress sunt în engleză, fiecare cu o oră și uneori un loc. Iată-le în ordinea în care le enumeră codul Peek:

| WanbExpress afișează | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Magazinul a rezervat expedierea și a trimis datele. WanbExpress nu are încă coletul. | „Label created” |
| `Parcel received at Shenzhen Sorting Centre.` | Centrul de sortare din Shenzhen, China, are coletul: prima scanare a coletului în sine. | „Received by carrier” |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Sortat, apoi plecat din acel centru. | „In transit” |
| `Customs declaration completed` | Declarația vamală pentru colet este gata. Formularea nu precizează vama cărei țări și nu este încă vămuirea: aceea este `Custom clearance completed`. | „In transit” |
| `Parcel departure in Transit Facility, Parcel Departure` | A părăsit un centru de tranzit. | „In transit” |
| `Parcel is leaving Airport, Parcel Leaving Port` | Pleacă cu zborul spre țara de destinație. | „In transit” |
| `Parcel arrives at Airport, Parcel Arrival` | A aterizat în țara ta sau în apropiere. Urmează vama. | „In transit” |
| `Custom clearance completed` | Vama de import i-a dat liber. | „In transit” |
| `Parcel received by in JFK01.` | WanbExpress îl înregistrează ca primit pentru ultimul segment. Formularea omite cine l-a primit. | „In transit” |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Notificarea unui partener cu propriile cuvinte, transmisă fără un cod WanbExpress: coletul nu i-a fost predat încă. | „Label created”, sau o etapă ulterioară dacă o scanare a avansat deja coletul |
| `In transit along Poste Italiane’s logistic network` | Pe drum spre tine prin rețeaua curierului care livrează, aici [Poste Italiane](carrier:poste-italiane). | „In transit” |
| `Parcel is out for delivery.` | Pe ruta de livrare. | „Out for delivery” |
| `Consignee absent, Consignee could not be found.` | Încercarea partenerului de livrare nu a găsit pe nimeni. | „Delivery attempted” |
| `Placed in Parcelshop/Parcel locker` | După încercarea ratată, partenerul a lăsat coletul într-un punct de ridicare sau locker pentru tine. | „Ready for pickup” |
| `Parcel has been delivered.(Front door)` | Livrat. `(Front door)` precizează unde a fost lăsat. | „Delivered” |

**Scanările curierului care livrează.** După zbor, urmărirea WanbExpress transmite propriile scanări ale curierului care livrează, cu cuvintele acestuia, de obicei fără cod WanbExpress. Pe un colet către Germania, istoricul WanbExpress arată livrarea cu [iMile](carrier:imile), fiecare rând iMile fiind precedat de numele centrului sau stației sale în 【paranteze】:

| iMile afișează | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Received.` | Centrul iMile din țara de destinație are coletul. | „In transit” |
| `Arrived.` | La stația de livrare, depozitul care acoperă zona ta. | „In transit” |
| `Dispatch task assigned to DA.` | Un șofer (DA, delivery associate) a fost alocat rutei, lucru care poate apărea cu ore înainte de plecare. | „In transit” |
| `Shipment out for delivery.` | Pe ruta de livrare. | „Out for delivery” |
| `<Route not completed>` | Ruta s-a încheiat înainte ca șoferul să ajungă la colet: nu s-a încercat la nicio ușă, deci e o întârziere, nu o încercare. Coletul se întoarce la stația de livrare (DS). | „In transit” |
| `Back To DS.` | Din nou la stația de livrare (DS). | „Delivery attempted” imediat după rută (`Shipment out for delivery.`); după o încercare deja raportată, un aviz care nu schimbă nimic; după `<Route not completed>`, „In transit” |
| `Scheduled to <2026-11-02> .` | Ziua programată pentru următoarea încercare, după ce coletul s-a întors la stație. | Își păstrează starea pe care o avea |

Mișcările altor parteneri vin în același fel. La coletele către Statele Unite, `Parcel received by Transit Facility.` este recepția partenerului de ultim kilometru la o unitate de tranzit, `In Processing at Transit Facility.` sortarea după ce primește coletul, `In Transit to Next Facility.` deplasarea spre unitatea de livrare, iar `Parcel received by local Facility.` recepția acelei unități înainte de ruta de livrare. `It is currently in transit to the next facility` și `The package is being transferred to the next facility` sunt transferuri ale unui partener între unitățile sale după zbor, iar `Shipment arrived to sorting centre / Shipment in the sorting centre` este recepția într-un centru de sortare al partenerului înainte de rută. Peek afișează toate cele șapte ca „In transit”. La un colet către Regatul Unit, rândurile [InPost](carrier:inpost) pot apărea înainte ca centrul de sortare WanbExpress să scaneze coletul: `Your parcel is on its way to InPost. Please check back for updates`, afișat de Peek ca „Label created”, apoi `We have your parcel. Please check back for updates`, „Received by carrier”. `We'll apply your My Account preferences to this parcel delivery` este nota InPost că se aplică preferințele din contul destinatarului, nu o scanare: Peek o păstrează în istoric, dar nu schimbă etapa. La fel, nu schimbă nimic nici `Consignee Contacted`, apelul curierului partenerului, înregistrat în același minut cu o rută care nu a găsit pe nimeni.

**Orele.** Ora fiecărei scanări vine cu decalajul său față de UTC. Peek le citește astfel și le afișează pe toate în fusul orar al dispozitivului tău, cele mai noi primele. Pentru pauzele și predările prin care trec coletele din China, vezi [urmărirea unui colet din China](guide:tracking-from-china).

## Cine livrează coletele WanbExpress

Scanările WanbExpress urmăresc coletul din China, prin vamă și mai departe către un curier local, care îl livrează. Sistemul WanbExpress poate numi acel curier, poate oferi numărul lui pentru colet și poate afișa o fotografie de livrare. Peek omite fotografia de livrare. Când își poate da seama cui aparține numărul curierului care livrează, afișează „Delivery with …” și urmărește acel curier; altfel, verifică pe sistemul WanbExpress sau întreabă vânzătorul.

**Ce arată codul Peek.** Pe un colet către Germania, istoricul WanbExpress arată livrarea cu iMile, iar o scanare WanbExpress numește rețeaua Poste Italiane. Pe un colet către Regatul Unit apar rândurile InPost.

**Încercări de livrare și ridicare.** Oricine livrează, se aplică propriile sale reguli: câte încercări face, dacă lasă aviz, unde așteaptă un colet ratat și cât timp. Peek nu a găsit reguli WanbExpress pentru niciuna dintre acestea. Odată ce știi curierul și numărul lui, verifică urmărirea lui proprie și întreabă-l cum să reprogramezi livrarea. Vezi [livrare ratată](guide:missed-delivery).

## Colet WanbExpress care nu ajunge sau urmărire blocată

**Număr negăsit.** Dacă sistemul WanbExpress nu cunoaște numărul, Peek afișează „Waiting for WanbExpress” și continuă să verifice. Dacă WanbExpress tot nu cunoaște numărul după două zile și nimic altceva nu a răspuns pentru el, Peek afișează „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.” Verifică numărul față de mesajul vânzătorului caracter cu caracter: WNB, două litere, zece cifre, YQ. Dacă nu apare nimic după câteva zile, întreabă vânzătorul dacă a fost trimis într-adevăr coletul.

**Blocat la `Shipping Order Created.` sau `Parcel Data Received`.** Magazinul a rezervat expedierea, dar WanbExpress nu a scanat încă coletul. Întreabă magazinul când a predat coletul.

**Blocat după `Parcel arrives at Airport, Parcel Arrival`.** Cel mai probabil coletul așteaptă vama de import. La intrarea în UE (Germania sau Italia, de exemplu), bunurile cumpărate online datorează o taxă vamală de 3 € pe tip de produs pentru coletele cu valoare de până la 150 € și, din 1 noiembrie 2026, o taxă de procesare a Uniunii de 2 € pe tip de produs, indiferent de valoare. Dacă ți se cere să plătești taxe de import, vezi [colete reținute la vamă](guide:customs); dacă stă mult acolo, anunță vânzătorul. Mai multe în [de ce nu se mai actualizează urmărirea](guide:tracking-not-updating).

**Nimic după `Custom clearance completed`.** Curierul care livrează are deja coletul sau îl va primi în curând, iar propria lui urmărire poate fi înaintea celei WanbExpress. Găsește numele și numărul lui pe sistemul WanbExpress, sau întreabă vânzătorul ce curier livrează și sub ce număr.

**Încercare de livrare.** După un rând precum `Back To DS.` imediat după rută, curierul care livrează decide când încearcă din nou și unde așteaptă coletul. Întreabă-l pe el, nu pe WanbExpress.

**Livrat, dar nu a ajuns nimic.** Caută o fotografie de livrare pe sistemul WanbExpress, apoi întreabă curierul care livrează și vânzătorul. Mai multe în [livrat, dar neprimit](guide:delivered-not-received).

**Pierdut sau returnat.** Vânzătorul a rezervat coletul la WanbExpress, deci vânzătorul sau platforma este cel căruia să îi ceri o rambursare sau un colet nou. Vezi [colete pierdute](guide:lost-parcel) și [returnat la expeditor](guide:returned-to-sender).

## Număr de contact și asistență clienți WanbExpress

Peek nu a putut verifica site-ul WanbExpress, așa că această pagină nu listează date de contact pentru WanbExpress. Vânzătorul a rezervat coletul cu WanbExpress și el este cel pe care să îl întrebi despre comanda ta, sau platforma dacă vânzătorul nu răspunde. Pentru livrarea în sine, întreabă curierul care livrează.

## Urmărirea unui colet WanbExpress cu Peek

[Peek](/) recunoaște un număr WanbExpress după formă: WNB, două litere, zece cifre și YQ, pe care nu o folosește niciun alt curier din catalogul său, și întreabă sistemul WanbExpress doar cu acel număr. Nu este nevoie de cont, cod poștal sau număr de telefon.

Sistemul WanbExpress nu răspunde până când Google reCAPTCHA nu verifică faptul că întreabă o persoană, așa că Peek îl accesează dintr-un browser. Când sistemul tot nu răspunde, Peek apelează la servicii de urmărire și afișează istoricul lor, cu cuvintele lor. Acel istoric poate rămâne în urma celui propriu WanbExpress.

Din sistemul WanbExpress, Peek arată statusul, fiecare scanare cu locul ei, precum și țările de origine și destinație din înregistrarea WanbExpress. Când acea înregistrare marchează coletul ca în tranzit, în curs de livrare sau livrat, Peek merge după ea, chiar dacă cuvintele ultimei scanări spun mai puțin. Peek nu arată o dată estimată de livrare.

Peek omite fotografiile de livrare și adresa destinatarului pe care le poate afișa sistemul WanbExpress. Când sistemul WanbExpress dă numărul curierului care livrează și Peek își poate da seama cui aparține, Peek poate afișa „Delivery with …” și poate urmări coletul pe urmărirea acelui curier; altfel, pentru scanările proprii ale acelui curier, adaugă și numărul lui în Peek. Peek urmărește peste 5.500 de curieri.

Cât timp ai coletul deschis, sau în ziua livrării cu notificările activate, iar sistemul WanbExpress răspunde, Peek verifică până la fiecare 10 minute, și până la fiecare 2 minute de la ora 6:00 după ceasul WanbExpress în ziua în care coletul iese la livrare (la fiecare 5 minute când verificarea deschide un browser); altfel din oră în oră. Cât timp răspund în schimb servicii de urmărire, verifică din oră în oră, la fiecare 3 ore după o zi liniștită și până la fiecare 15 minute în acea zi cât îl ții deschis sau ai notificările activate. După două zile fără noutăți (12 ore cât coletul arată încă „Label created” sau „Received by carrier”), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Te poate notifica la fiecare scanare, doar la pașii importanți sau cu „Delivery only”. „Important steps” (livrare, ridicare, vamă, încercări ratate și retururi) acoperă ruta de livrare, o încercare ratată și livrarea, dar nu rândurile vamale WanbExpress, pe care Peek le socotește „In transit”. Peek nu poate contacta WanbExpress sau vânzătorul în locul tău.

## Întrebări despre urmărirea WanbExpress

### Ce este WanbExpress (Wanb Express / WANB)?

Un transportator transfrontalier chinez, numit și Wanb Express, WanBang Express sau WANB. În codul Peek, scanările sale încep la un centru de sortare din Shenzhen, acoperă zborul și vama și continuă cu scanările curierului local din țara ta.

### Unde pot urmări un colet WanbExpress WNB…YQ?

Introdu numărul complet de 17 caractere `WNB…YQ` (`WNB`, două litere, zece cifre, `YQ`) în caseta de mai sus sau pe tracking.wanbexpress.com, care folosește Google reCAPTCHA și poate arăta și numele și numărul curierului care livrează.

### Ce înseamnă „Customs declaration completed” la WanbExpress?

Că o declarație vamală pentru coletul tău este gata — nu este încă vămuirea de import, care apare ca `Custom clearance completed`. Peek afișează ambele rânduri ca „In transit”.

### Cine livrează coletele WanbExpress în Germania, Regatul Unit, Italia sau SUA?

Un curier local pe care sistemul WanbExpress îl poate numi alături de un al doilea număr de urmărire. Codul Peek arată iMile în Germania, rânduri InPost în Regatul Unit, rețeaua Poste Italiane în Italia și unități locale de tranzit/livrare în SUA; verifică sistemul WanbExpress sau întreabă vânzătorul.

### Pe cine contactez pentru un colet WanbExpress blocat sau lipsă?

Contactează mai întâi vânzătorul sau platforma, deoarece magazinul a rezervat expedierea la WanbExpress; pentru probleme de livrare pe ultimul kilometru, contactează curierul local odată ce ai numărul său de urmărire.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – denumiri, formatul numărului WNB, sistemul de urmărire, verificarea reCAPTCHA și linkul care deschide un colet, formulările scanărilor și etapele lor, scanările preluate ale iMile pe un colet spre Germania și rândul de reprogramare, mișcările preluate ale partenerului de ultim kilometru din SUA și ale altor parteneri, rândurile preluate ale InPost pe un colet spre Regatul Unit și nota privind setările contului care nu schimbă nimic, scanarea care numește rețeaua Poste Italiane, ore cu decalaje UTC, ce afișează sistemul (curierul care livrează, numărul său, fotografii de livrare, adresa destinatarului), ce păstrează și omite Peek și serviciile de urmărire la care apelează
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxă vamală de 3 € pe tip de produs până la 150 € din 1 iulie 2026, taxă de procesare a Uniunii de 2 € din 1 noiembrie 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € pe tip de produs la fel ca taxa vamală de 3 €, indiferent de valoare
:::
