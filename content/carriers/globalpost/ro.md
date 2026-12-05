---
title: Urmărire GlobalPost: numere GP și cine livrează
description: Urmărește un colet GlobalPost (GP…US/GB sau SDC): de ce Economy se oprește după vamă, parteneri locali, termene de livrare, colete pierdute și suport.
slug: globalpost-urmarire-colet
published: 2026-12-05
updated: 2026-12-05
---

Urmărește un colet GlobalPost (parte din Auctane, folosit de vânzătorii de pe ShipStation și Stamps.com) lipind numărul său `GP` (`GP`, patru litere pentru serviciu, zece cifre și `US` sau `GB` — sau o etichetă mai veche `SDC` + 15 cifre) în caseta de mai sus sau pe goglobalpost.com/tracking. GlobalPost procesează coletele în centrele sale de expediere și predă livrarea finală unei poște locale sau unui curier (afișat sub "Final Mile Tracking By" în sistemul său de urmărire); la GlobalPost Economy, urmărirea se oprește de regulă după vama de import. Dacă un colet nu a sosit în termen de 30 de zile de la expediere, contactează mai întâi vânzătorul.

## Numărul de urmărire GlobalPost: cum arată

Peek recunoaște numerele actuale GlobalPost după forma lor: GP, patru litere pentru serviciu, zece cifre, apoi US sau GB pentru țara din care a fost trimis coletul. Cu litere și cifre inventate:

| Număr (inventat) | Ce este |
| --- | --- |
| `GPECON4829105736US` | GP, patru litere, zece cifre și US: un colet GlobalPost trimis din Statele Unite. |
| `GPSTND4829105736GB` | La fel, terminat în GB: trimis din Regatul Unit. |
| `SDC482910573649182` | SDC și 15 cifre: o etichetă GlobalPost mai veche. Peek nu numește niciun curier doar din număr: alege GlobalPost cu "Change". |
| `GPECON482910573US` | Doar nouă cifre: Peek nu recunoaște niciun curier. Verifică dacă lipsește o cifră. |
| `LZ482910576US` | Un număr poștal american, nu forma GlobalPost: Peek numește [USPS](carrier:usps). Dacă alegi GlobalPost pentru el, Peek spune că "doesn’t issue numbers like this one". |

Peek ignoră spațiile, cratimele și literele mici.

**Unde îl găsești.** În e-mailul de expediere al vânzătorului sau pe pagina comenzii tale. Dacă nu îl găsești, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number) și [formate de numere de urmărire](guide:tracking-number-formats).

**Un al doilea număr.** Sub "Final Mile Tracking By", sistemul de urmărire GlobalPost poate indica propriul număr al companiei de livrare pentru colet și poate deschide coletul și cu acel număr.

## Statusurile de urmărire GlobalPost explicate

Sistemul de urmărire GlobalPost afișează scanările de la cea mai nouă la cea mai veche, fiecare cu oră, text și de cele mai multe ori loc, și redă scanările partenerilor săi cu propriile cuvinte. În ordinea în care le întâlnește un colet:

| GlobalPost spune | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Label Created` | Vânzătorul a creat eticheta. Încă nu s-a mișcat nimic. | "Label created" |
| `Data Received` | GlobalPost are detaliile coletului de la vânzător, nu și coletul. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Un partener l-a scanat: USPS în drum spre GlobalPost sau poșta din țara ta. | "In transit" |
| `Arrived at GlobalPost Facility` | Un centru de expediere GlobalPost are coletul. Scanările USPS pe drum până acolo pot apărea mai întâi. | "Received by carrier" sau "In transit" după o scanare anterioară în tranzit |
| `Departed GlobalPost Facility` | A părăsit acel centru. | "In transit" |
| `Departed from Origin Country` | A părăsit Statele Unite sau Regatul Unit. | "In transit" |
| `In Transit`, `In-Transit` | Pe drum. | "In transit" |
| `Arrived in Destination Country` | A ajuns în țara ta. | "In transit" |
| `In Customs` | Este la vama din țara ta. | "At customs" |
| `Cleared Customs` | Vama i-a permis să treacă mai departe. | "In transit" |
| `Out for Delivery` | Pe ruta de livrare de astăzi. | "Out for delivery" |
| `Attempted Delivery` | Compania de livrare a încercat; nimeni nu a putut să îl preia. | "Delivery attempted" |
| `Exception, No Action Required` | O problemă la livrarea în țara ta pentru care nu trebuie să faci nimic. | "Needs attention" |
| `Delayed, No Action Required` | Cu întârziere; nu ai nimic de făcut din partea ta. | "Needs attention" |
| `Delivered` | Livrat. | "Delivered" |

O linie se poate termina cu nota GlobalPost că actualizările de urmărire pot dura: textul dinaintea ei este statusul. Peek citește orice altă linie după formulare, cu regulile pe care le folosește pentru fiecare curier; o linie pe care nu o cunoaște este afișată așa cum este scrisă.

**Retururi.** Sistemul de urmărire GlobalPost arată un retur ca pe o livrare: un colet trimis înapoi se termină tot cu `Delivered`, plasat în orașul expeditorului. Când acel oraș este în altă țară decât a ta, Peek afișează "Returned to sender".

## Cine livrează coletele GlobalPost în țara ta

GlobalPost predă coletele Economy și Standard unui operator poștal, precum USPS, pentru transportul în străinătate. Paginile sale nu numesc un partener de livrare pentru fiecare țară, dar sistemul de urmărire o poate face, împreună cu numărul partenerului.

**Ce arată urmărirea depinde de serviciul** ales de vânzător:

| Serviciu | Urmărire | Taxe vamale și impozite | Timp comunicat vânzătorului de GlobalPost |
| --- | --- | --- | --- |
| Economy | până în țara ta, până trece de vamă | plătești tu | 10 până la 14 zile lucrătoare |
| Standard | până la ușa ta | plătești tu | 6 până la 10 zile lucrătoare |
| Plus, Plus – Duties & Taxes Included | până la ușa ta | plătește vânzătorul | 5 până la 8 zile lucrătoare |
| Flat Rate (fost Go) | până la ușa ta | în prețul vânzătorului | 6 până la 10 zile lucrătoare |

Din Statele Unite, Plus ajunge în peste 30 de țări, printre care Regatul Unit, Irlanda, Canada și Australia; Flat Rate acoperă Canada, Australia, Noua Zeelandă, Hong Kong și Mexic. Nu ești sigur care este? Întreabă vânzătorul.

**Livrare ratată și ridicare.** Compania care livrează în țara ta face încercările și păstrează un colet ratat: întreab-o pe ea, cu numărul ei. Vezi [livrare ratată](guide:missed-delivery), [colete neridicate](guide:uncollected-parcel) și paginile poștelor: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Vama.** La Economy și Standard, taxele vamale și impozitele sunt de plătit de către tine ("Delivered Duties Unpaid"). În Irlanda și restul UE, bunurile cumpărate online din afara UE au o taxă vamală de €3 per tip de produs pentru colete în valoare de până la €150, de la 1 iulie 2026, și o taxă de procesare a Uniunii de €2 per tip de produs, indiferent de valoare, de la 1 noiembrie 2026. În zona de TVA a UE se datorează și TVA la import, cu excepția cazului în care a fost percepută la achiziție prin IOSS. Irlanda de Nord contează ca teritoriu UE pentru vamă și TVA la bunuri, spune Comisia Europeană. Paginile de servicii GlobalPost nu spun cum se percepe taxa de €2: întreabă vânzătorul dacă prețul tău a inclus-o. În rest, vezi [colete reținute în vamă](guide:customs).

## Coletul GlobalPost nu se actualizează, este pierdut sau returnat

**Încă nimic.** Până când sistemul de urmărire GlobalPost are o linie pentru număr, Peek afișează "Waiting for GlobalPost" și continuă să verifice. Dacă GlobalPost tot nu cunoaște numărul după două zile și niciun serviciu de urmărire nu îl găsește, Peek spune: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Doar cu `Label Created`, este posibil ca coletul să nu fi ajuns încă la GlobalPost. Dacă nu apare nimic după câteva zile, întreabă vânzătorul dacă a fost trimis.

**Nicio actualizare de zile întregi.** GlobalPost spune că actualizările pot dura la expedierile internaționale și că vremea, sărbătorile, grevele și vama le pot întârzia. La Economy, urmărirea se termină după vama din țara ta. Când un colet încă pe drum nu are o scanare nouă timp de patru zile, Peek îl marchează cu ziua ultimei scanări ("No tracking update since Mon 12 Oct") și o notă că coletele rămân adesea fără vești în zboruri lungi, la vamă sau peste weekend; după trei săptămâni fără noutăți, nota îți spune să întrebi vânzătorul. Nota include un link către pagina de asistență GlobalPost ("Get help from GlobalPost") sau către pagina de ajutor a companiei de livrare, odată ce Peek urmărește coletul acolo și cunoaște pagina. Un colet care arată încă "Label created" nu primește nici nota, nici linkul: Peek spune "The sender hasn’t handed it to GlobalPost yet." Vezi [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating).

**Nu a ajuns după 30 de zile.** GlobalPost te roagă să contactezi vânzătorul dacă coletul nu a sosit în termen de 30 de zile de la data expedierii: vânzătorul poate verifica și depune o reclamație la GlobalPost în termen de 90 de zile de la expediere. O reclamație durează până la trei săptămâni. Vezi [colete pierdute](guide:lost-parcel).

**Livrat, dar nu a ajuns nimic.** Întreabă compania de livrare numită în urmărire, apoi vânzătorul. Vezi [livrat dar neprimit](guide:delivered-not-received).

**Nelivrabil sau returnat.** GlobalPost menționează cauzele obișnuite: o adresă greșită sau incompletă, taxe vamale sau impozite neplătite, notificări vamale ratate, articole restricționate sau un colet care nu poate fi vămuit în țară. Poșta țării de destinație se ocupă apoi de el: în majoritatea cazurilor se întoarce la vânzător sau așteaptă la oficiul poștal local. GlobalPost nu poate da o dată pentru un retur și nu primește un nou număr de urmărire pentru el de la poștă. Condițiile sale exclud coletele nelivrabile din reclamații, așa că întreabă vânzătorul despre o rambursare sau un colet nou. Vezi [returnat la expeditor](guide:returned-to-sender).

## Relații clienți și contact GlobalPost

Serviciul clienți GlobalPost răspunde la info@goglobalpost.com și la (888) 899-1255, de luni până vineri între 6:00 și 18:00 ora Pacificului. [Formularul său de contact](https://www.goglobalpost.com/contact-support/) acceptă și destinatari: alege "Recipient" și introdu numărul de urmărire. GlobalPost spune că echipa sa de suport vede aceleași informații ca pagina de urmărire.

Pentru un colet care nu a sosit, GlobalPost te trimite mai întâi la vânzător: vânzătorul a comandat livrarea și depune orice reclamație. Un colet din China trimis cu China Post nu este o expediere GlobalPost, spune GlobalPost: întreabă expeditorul.

## Urmărește un colet GlobalPost cu Peek

[Peek](/) numește GlobalPost imediat dintr-un număr GP ("Detected carrier") și întreabă sistemul de urmărire GlobalPost doar după acel număr: nu este nevoie de cod poștal sau cont. Funcționează și un link din sistemul de urmărire GlobalPost. Pentru un număr SDC mai vechi, alege GlobalPost cu "Change". Dacă tot ce ai este numărul companiei de livrare, lipește-l oricum: Peek urmărește peste 5.500 de curieri.

Peek afișează statusul, fiecare scanare cu locul ei, țara de destinație și compania de livrare cu numărul ei atunci când GlobalPost le numește. Omite bara de progres, orașul expeditorului și orașul tău și codurile poștale. GlobalPost nu oferă dată estimată de livrare, greutate sau dovadă de livrare, așa că Peek nu afișează niciuna. "Open the GlobalPost website" deschide numărul în sistemul de urmărire GlobalPost.

Orele GlobalPost nu poartă fus orar: Peek citește fiecare scanare pe ceasul locului ei sau al segmentului pe care se afla coletul și o afișează în fusul orar al dispozitivului tău; pe peektracker.com și în aplicațiile pentru iPhone și Android, istoricul se termină cu "Times are in your time zone:" și numele acestuia.

Când GlobalPost numește o companie de livrare pe care Peek o cunoaște sub acel nume, cardul coletului afișează "Delivery with" cu acea companie și listează numărul ei după numărul GP, iar Peek întreabă și acea companie. Cât timp acea companie are doar anunțul coletului, fără o scanare proprie, cardul afișează în schimb "Announced to …, not received yet". Cu un număr dar fără o companie pe care Peek să o cunoască, Peek întreabă poșta țării tale pentru un număr poștal sau acel unic curier spre care indică forma numărului. Odată ce acea companie are o scanare cel puțin la fel de recentă ca cea mai nouă a GlobalPost, Peek urmărește coletul acolo și păstrează istoricul GlobalPost.

Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute și până la fiecare 2 minute (la fiecare 5 când trebuie să deschidă sistemul de urmărire GlobalPost într-un browser) de la 6:00 ora locală în ziua în care coletul iese la livrare, cât timp propriul sistem de urmărire al GlobalPost răspunde (doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi liniștită și până la fiecare 15 minute în acea zi); altfel, și după două zile fără noutăți (12 ore cât timp coletul încă afișează "Label created" sau "Received by carrier"), verifică din oră în oră, și la fiecare 6 ore după șapte zile fără noutăți la "Label created". Când Peek urmărește coletul la compania de livrare, urmează ritmul acelei companii. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Te poate notifica pentru "Every scan", "Important steps" sau "Delivery only". Peek nu poate contacta GlobalPost sau vânzătorul în locul tău.

## Întrebări despre urmărirea GlobalPost

### Este GlobalPost legitim și cum arată un număr de urmărire GP?

Da: GlobalPost face parte din Auctane, livrează în peste 220 de țări prin platforme precum ShipStation și Stamps.com și spune că a livrat peste 60 de milioane de expedieri. Numerele actuale au 18 caractere — `GP`, patru litere pentru serviciu, zece cifre și `US` sau `GB` — în timp ce etichetele mai vechi încep cu `SDC` plus 15 cifre.

### De ce s-a oprit urmărirea mea GlobalPost Economy după vamă?

La GlobalPost Economy, urmărirea se oprește odată ce coletul ajunge în țara ta și trece prin vamă, așa că coletul poate sosi în continuare fără alte actualizări. Standard, Plus și Flat Rate includ urmărire din ușă în ușă; verifică "Final Mile Tracking By" în sistemul de urmărire GlobalPost pentru un eventual număr al curierului local.

### Cine livrează coletele GlobalPost în țara mea?

Un operator poștal local sau un curier comercial din țara ta de destinație. Sistemul de urmărire GlobalPost poate arăta curierul și propriul său număr de urmărire sub "Final Mile Tracking By", iar Peek întreabă și acel curier când îl cunoaște, sau poșta țării tale pentru un număr poștal.

### Cât durează livrarea prin GlobalPost?

GlobalPost indică 5 până la 6 zile către țări apropiate și până la 20 de zile mai departe; vânzătorilor le comunică 10 până la 14 zile lucrătoare pentru Economy, 6 până la 10 pentru Standard și Flat Rate și 5 până la 8 pentru Plus (taxe vamale și impozite incluse) din momentul în care centrul său de expediere procesează coletul.

### Cum contactez GlobalPost sau raportez un colet lipsă?

Trimite e-mail la `info@goglobalpost.com`, sună la `(888) 899-1255` (de luni până vineri, 6:00–18:00 ora Pacificului) sau folosește opțiunea "Recipient" pe [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Dacă coletul tău nu a ajuns în 30 de zile de la expediere, GlobalPost le spune destinatarilor să contacteze mai întâi vânzătorul, deoarece vânzătorul depune orice reclamație în termen de 90 de zile.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, cum funcționează, urmărire, întârzieri, termene de livrare, retururi, reclamații, fără reclamații pentru colete nelivrabile
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – compararea serviciilor: urmărire, taxe vamale, timpi de tranzit
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-mail, telefon, program, formular, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – țări, expedieri livrate
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – sistemul de urmărire
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – centre de expediere, timp de tranzit ca estimare
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxă vamală €3 per tip de produs până la €150, taxă de procesare a Uniunii €2, date
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per tip de produs indiferent de valoare
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – forme de numere, formulări, partener de livrare, retururi, ceasuri
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – forma numărului USPS, predare către compania de livrare
:::
