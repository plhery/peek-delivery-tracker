---
title: Urmărire YWE (YanwenExpress): numere, scanări și contact
description: Urmărește un colet YWE (YanwenExpress) în Statele Unite: cum arată un număr YWE, ce înseamnă fiecare scanare de la hub la ușă și pe cine să întrebi.
slug: ywe-urmarire-colet
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, operat de Yanwen Express LLC) este o companie de livrare pe ultimul kilometru din Statele Unite: aduce colete din huburile sale la ușa ta pentru magazine online, retaileri și marketplace-uri. Numerele sale sunt formate din YWE și 14 cifre: lipește-l pe al tău în caseta de mai sus sau în propriul sistem de urmărire YWE pe [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## Numărul de urmărire YWE: cum arată

Numerele YWE sunt formate din YWE și 14 cifre, 17 caractere în total. Cu cifre inventate:

| Număr | Ce este |
| --- | --- |
| `YWE48291057364911` | YWE și 14 cifre: un număr YWE. |
| `YWE4829105736491` | Doar 13 cifre: nu este formatul YWE. Verifică dacă lipsește o cifră; dacă niciun curier nu răspunde pentru el, pagina sa de pe peektracker.com afișează „This starts like a YWE tracking number but is one character short, so it may be mistyped.” |
| `YWLAX482910573649` | YW, trei litere și 12 cifre: un număr [Yanwen](carrier:yanwen), nu unul YWE. |

Spațiile și literele mici nu contează când lipești numărul în Peek.

**Unde îl găsești.** În e-mailul de expediere al magazinului sau pe pagina comenzii tale. Dacă nu îl găsești, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number).

**Un link de urmărire.** Un link către urmărirea YWE care se termină cu `?label=` și un număr deschide acel colet. Poți lipi întregul link în Peek. Sistemul de urmărire YWE acceptă până la 30 de numere odată.

## Explicația statusurilor de urmărire YWE

Sistemul de urmărire YWE listează fiecare scanare cu data și ora, decalajul față de GMT și orașul și statul, începând cu cea mai nouă. Scanările sunt în engleză. În ordinea în care le primește un colet:

| YWE afișează | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Shipping Order Created.` | Expeditorul a rezervat livrarea la YWE. YWE nu are încă coletul. | „Label created” |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE a ridicat containerul cu care a zburat coletul tău. Coletul în sine nu este încă scanat. | „In transit” |
| `Container received` | Hubul a preluat containerul. | „In transit” |
| `Parcel received by in LAX01.` | Prima scanare proprie a coletului în hubul YWE. `Parcel received by NJC01.`, fără „in”, este aceeași scanare într-un alt hub. | „In transit” |
| `Parcel departed from Facility.` | A plecat din hub. | „In transit” |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | La un hub pe drum, înainte de stația care livrează în zona ta. | „In transit” |
| `Parcel received by local  Facility.` | La stația de livrare, depozitul care livrează în zona ta. | „In transit” |
| `Parcel is out for delivery.` | Pe traseul de livrare. | „Out for delivery” |
| `Parcel has been delivered.(Front door)` | Livrat. Parantezele spun unde a fost lăsat coletul. | „Delivered” |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Livrarea a eșuat din motivul din parantezele pătrate. Coletul se întoarce la depozitul YWE, nu la expeditor. | „Delivery attempted” |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Același lucru, formulat ca failed: înapoi la depozitul YWE, de unde coletul poate ieși din nou la livrare. | „Delivery attempted” |
| `Return to sender` | Coletul este trimis înapoi. Nu a ajuns încă la expeditor. | „Needs attention” |
| `Returned to sender, shipment has been received in sender warehouse.` | Înapoi la expeditor. | „Returned to sender” |

**Coduri, motive și locuri.** `LAX01` și `NJC01` sunt coduri de huburi: scanările din alte huburi poartă propriul lor cod în acel loc. La fel, `[Restricted Address]` este un motiv pentru o livrare eșuată, iar `(Front door)` un loc unde este lăsat coletul: alte scanări indică alte motive și locuri.

**Alert nu înseamnă întotdeauna o problemă.** Sistemul de urmărire YWE sortează coletele în Awaiting, Transit, Delivered, Alert și Returned după ultima scanare. El încadrează `Parcel received by local  Facility.`, recepția stației de livrare, la Alert, deși este un pas normal. Peek îl afișează ca „In transit”.

**Alte formulări.** O scanare care nu apare în tabel este afișată în Peek așa cum a scris-o YWE, iar Peek deduce etapa din cuvintele ei acolo unde poate.

**Ore.** Fiecare scanare vine cu decalajul hubului său față de GMT. Peek citește orele astfel și le afișează pe toate în fusul orar al dispozitivului tău; pe peektracker.com și în aplicațiile pentru iPhone și Android, istoricul se încheie cu „Times are in your time zone:” și numele acestuia.

## Cine livrează coletele YWE

**Statele Unite.** YWE asigură chiar ea ultimul kilometru, prin ceea ce site-ul său numește „Delivery Service Partner networks nationwide”: echipe locale de livrare care se alătură rețelei sale oriunde în SUA pentru a livra sau ridica colete pentru ea. În codul Peek, un istoric YWE merge de la hubul YWE, sau de la ridicarea de la expeditor, la ușa ta și nu menționează niciun alt curier.

YWE spune că a început în Los Angeles în 2024 și plănuiește să acopere cea mai mare parte a Statelor Unite până la sfârșitul anului 2026.

**Încercări de livrare și ridicare.** YWE nu publică reguli privind numărul de încercări, avizele sau punctele de ridicare. După o încercare eșuată, scanarea sa spune că coletul se întoarce la depozitul YWE. Pentru a întreba despre o nouă livrare, trimite un e-mail la YWE (mai jos) cu numărul de urmărire, adresa ta completă și eventuale instrucțiuni de livrare. Vezi [livrare ratată](guide:missed-delivery).

**Regatul Unit, Irlanda, Canada și Australia.** YWE nu menționează niciun serviciu în afara Statelor Unite. Dacă ai primit un număr YWE pentru un colet către o altă țară, întreabă vânzătorul ce curier îl livrează acolo.

**YWE și Yanwen.** [Yanwen](carrier:yanwen) este un curier separat în Peek, cu propriile numere și urmărire, iar site-ul YWE nu spune dacă cele două sunt legate. Când urmărirea Yanwen indică YanwenExpress ca distribuitor al unui colet și oferă un număr YWE pentru el, Peek afișează „Delivery with YWE” și interoghează și urmărirea YWE. Cât timp YWE are doar anunțul coletului, fără nicio scanare proprie, afișează în schimb „Announced to YWE, not received yet”. Imediat ce YWE afișează o scanare cel puțin la fel de recentă ca ultima de la Yanwen, Peek urmărește coletul pe urmărirea YWE și păstrează scanările Yanwen.

## Colet YWE care nu ajunge sau urmărire blocată

**`NOT_FOUND`.** Urmărirea YWE afișează acest mesaj pentru un număr fără scanări și enumeră cauze posibile: coletul nu a fost încă acceptat sau scanat, numărul este greșit sau a fost expediat cu atât de mult timp în urmă încât urmărirea a dispărut. Peek afișează „Waiting for YWE” și continuă să verifice. Verifică numărul comparându-l cu mesajul vânzătorului: YWE și 14 cifre. Dacă nu apare nimic după câteva zile, întreabă vânzătorul dacă a fost trimis coletul.

**Blocat la `Shipping Order Created.`** YWE are detaliile livrării, nu coletul. YWE scanează prima dată un colet când îl ridică de la expeditor sau îl primește la hubul său din SUA, așa că întreabă vânzătorul unde este coletul acum și când a fost trimis. Dacă a fost expediat din China, vezi [urmărirea unui colet din China](guide:tracking-from-china).

**Blocat la `Container picked up by YWE,LAX01 Awaiting Item.`** YWE are containerul, dar nu a scanat încă coletul tău din el.

**`Parcel delivery abnormal` sau `Parcel delivery failed`.** Livrarea a eșuat din motivul din parantezele pătrate, iar coletul se întoarce la depozitul YWE. Trimite un e-mail la YWE cu numărul, adresa ta completă și eventuale instrucțiuni de livrare, și anunță vânzătorul.

**`Return to sender`.** Coletul este pe drum înapoi. Odată ce apare `Returned to sender, shipment has been received in sender warehouse.`, expeditorul îl are. Cere vânzătorului rambursare sau un colet nou. Vezi [returnat la expeditor](guide:returned-to-sender).

**Livrat, dar nu a venit nimic.** Parantezele din scanarea de livrare, precum `(Front door)`, spun unde a fost lăsat. Pentru un colet livrat, urmărirea YWE are un link „view receipt”: introdu codul tău ZIP în „Recipient's postal code” pentru a vedea fotografiile livrării, când există. Apoi trimite un e-mail la YWE și anunță vânzătorul. Vezi [livrat, dar neprimit](guide:delivered-not-received).

**Pierdut.** Conturile YWE sunt doar pentru firme, deci clientul YWE este firma care a rezervat livrarea, nu tu. Cere vânzătorului sau marketplace-ului o rambursare sau un colet nou. Site-ul YWE nu indică nicio procedură de reclamație pentru destinatari. Vezi [colete pierdute](guide:lost-parcel), și mai multe în [de ce nu se mai actualizează urmărirea](guide:tracking-not-updating).

## Număr de contact și serviciu clienți YWE

Conform site-ului în limba engleză al YWE la 10 noiembrie 2026:

- **E-mail**: o adresă în subsolul fiecărei pagini. Un clic pe ea arată ce să trimiți: întrebarea ta, numărul de urmărire, iar în corpul e-mailului adresa ta completă, eventuale instrucțiuni de livrare, numărul tău de telefon și adresa de e-mail, și ce soliciți.
- **Telefon**: niciunul. Pagina Customer support spune „Calling us for further enquiries”, dar nu afișează niciun număr și niciun program.
- **Întrebări frecvente**: pe pagina Customer support, scrise mai degrabă pentru partenerii de livrare decât pentru persoanele care așteaptă un colet.

Pentru comanda ta, întreabă vânzătorul. Pentru livrarea în sine, scrie pe e-mail la YWE.

## Urmărește un colet YWE cu Peek

[Peek](/) recunoaște un număr YWE după forma sa, YWE și 14 cifre, pe care nu o folosește niciun alt curier din catalogul său, și interoghează urmărirea YWE cu el. Funcționează și un link către urmărirea YWE. Nu este nevoie de cont, cod poștal sau număr de telefon.

Peek afișează statusul, fiecare scanare cu orașul, statul și țara ei, și ora livrării. Scanările repetate sunt eliminate. Când o scanare de livrare numește persoana care a preluat coletul, numele rămâne în ea pentru tine; un link partajat arată livrarea fără nume.

Urmărirea YWE poate arăta și o dată estimată de livrare cât timp coletul este în tranzit, o hartă cu poziția șoferului și fotografiile livrării. Peek le omite, precum și rândurile de stradă ale locului unei scanări. Nu afișează nicio dată estimată de livrare.

Urmărirea YWE nu menționează niciun alt curier, astfel că la un colet adăugat cu numărul său YWE, Peek nu afișează niciun rând „Delivery with” și rămâne la urmărirea YWE până la livrare. Dacă urmărirea YWE nu poate fi contactată, Peek întreabă între timp servicii de urmărire.

Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute, și până la fiecare 2 minute de la 6:00 ora locală în ziua în care coletul iese la livrare, cât timp răspunde propriul sistem de urmărire al YWE (doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în acea zi); altfel din oră în oră. După două zile fără noutăți (12 ore cât timp coletul încă arată „Label created” sau „Received by carrier”), Peek verifică din oră în oră, și la fiecare 6 ore după șapte zile fără noutăți la „Label created”. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Te poate notifica la fiecare scanare, doar la pașii importanți (livrare, ridicare, vamă, încercări ratate și retururi) sau „Delivery only”. Nu poate contacta YWE sau vânzătorul în locul tău.

## Întrebări despre urmărirea YWE

### Ce este YWE (YanwenExpress)?

O companie de livrare pe ultimul kilometru din Statele Unite, operată de Yanwen Express LLC. Livrează colete pentru magazine online, retaileri și marketplace-uri printr-o rețea de echipe locale de livrare și spune că a început în Los Angeles în 2024.

### Este YWE același lucru cu Yanwen?

Peek îi tratează ca doi curieri: Yanwen are propriile numere și urmărire, iar site-ul YWE nu spune dacă cele două sunt legate. Când urmărirea Yanwen indică YanwenExpress ca distribuitor al unui colet și oferă un număr YWE pentru el, Peek urmărește acel număr și pe urmărirea YWE.

### Unde pot urmări un colet YWE?

În caseta de mai sus sau pe urmărirea YWE de pe yanwenexpress.com, care acceptă până la 30 de numere odată. Folosește numărul complet: YWE și 14 cifre.

### Ce înseamnă „Container picked up by YWE”?

YWE a ridicat containerul cu care a zburat coletul tău. Codul de după virgulă, precum LAX01, indică hubul. Scanarea proprie a coletului tău, `Parcel received by in LAX01.`, vine mai târziu. Peek afișează „In transit” pentru ambele.

### Pe cine contactez pentru un colet YWE lipsă?

Mai întâi vânzătorul: el a rezervat livrarea la YWE. YWE primește întrebări prin e-mail, la adresa din subsolul site-ului său, cu numărul de urmărire. Nu afișează niciun număr de telefon.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – livrare pe ultimul kilometru în Statele Unite prin rețele Delivery Service Partner, 30 de numere odată, e-mail în subsol și ce să trimiți
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles în 2024, cea mai mare parte a Statelor Unite până la sfârșitul lui 2026
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – scanări cu decalajul față de GMT, oraș și stat, categoriile Awaiting, Transit, Delivered, Alert și Returned, NOT_FOUND și cauze posibile, fereastra de livrare, harta șoferului, „view receipt” cu codul poștal al destinatarului, 30 de numere
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – fără număr de telefon sau program afișat, întrebări frecvente pentru parteneri de livrare
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – echipe de livrare din Statele Unite care se alătură rețelei sale
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, conturi doar pentru firme
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nume, forma numărului YWE, urmărirea și linkul ei, formulările scanărilor și etapele lor, coduri de hub, motive și locuri, încadrarea la Alert, decalaje față de GMT, locuri și nume pe care Peek le păstrează sau le omite, ce omite Peek, niciun alt curier în istoricul YWE, predarea de la Yanwen când indică YanwenExpress
:::
