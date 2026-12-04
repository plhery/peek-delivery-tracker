---
title: Urmărire R+L Carriers: numere PRO, statusuri și reclamații
description: Urmărește o expediere de marfă R+L Carriers după numărul PRO: format și cifră de control, Shipment Delayed, 800-543-5589 și reclamații SUA.
slug: rl-carriers-urmarire-colet
published: 2026-12-04
updated: 2026-12-04
---

Urmărește o expediere de marfă din SUA a R+L Carriers (R&L Carriers) cu numărul său PRO: nouă cifre, sau două litere și șapte cifre, care se termină cu o cifră de control (uneori scris cu o cratimă sau cu un `I` la început). Lipește PRO în caseta de mai sus, sau introdu până la 25 de numere PRO ori ID-uri de cereri de ridicare pe pagina de shipment tracing de pe rlcarriers.com. Dacă marfa ta întârzie, lipsește sau este deteriorată, începe cu magazinul sau expeditorul care a rezervat transportul, sau sună R+L Carriers la 800-543-5589.

## Numărul de urmărire R+L Carriers: numărul PRO

Sistemul de urmărire R+L caută marfa după numărul său PRO. Peek cunoaște aceste forme pentru el. Cu cifre inventate:

| Număr (inventat) | Ce este |
| --- | --- |
| `48291057-3` | Nouă cifre, ultima fiind cifră de control, scrisă aici după o cratimă. |
| `482910573` | Același PRO fără cratimă. |
| `RL482910-5` | Două litere și șapte cifre, ultima fiind cifră de control. Poate fi scris și fără cratimă. |
| `I482910573` | Un PRO așa cum îl scrie sistemul R+L, cu un `I` în față. Litera `I` nu face parte din număr: Peek acceptă PRO cu sau fără ea. |

Sistemul de urmărire R+L verifică ultima cifră, astfel încât o cifră tastată greșit poate fi prinsă (vezi mai jos). Peek elimină spațiile și cratimele înainte de a întreba R+L. Catalogul său cunoaște R+L Carriers și ca R&L Carriers, R and L Carriers și RL Carriers.

**Unde îl găsești.** În e-mailul de expediere al magazinului sau pe pagina comenzii tale; pentru marfă între firme, întreabă firma care a trimis-o. Vezi [cum să găsești numărul de urmărire](guide:find-tracking-number).

**Alți curieri cu aceeași formă.** Nouă cifre singure se potrivesc și cu [TNT](carrier:tnt), TForce Freight și XPO, iar un `I` urmat de nouă cifre se potrivește cu [Australia Post](carrier:australia-post). Dacă e-mailul tău menționează pe unul dintre ei, urmărește acolo. Mai multe în [formate de numere de urmărire](guide:tracking-number-formats).

## Ce înseamnă statusurile de urmărire R+L Carriers

Sistemul de urmărire R+L rezumă expedierea deasupra istoricului său, apoi listează fiecare linie cu o dată și o oră. Numește terminalele după oraș și stat. Liniile sale nu poartă coduri: Peek le citește formularea. În ordinea în care o expediere le întâlnește, punctele reprezentând un oraș și un stat, sau un terminal:

| R+L spune | Ce înseamnă pentru tine | Peek afișează |
| --- | --- | --- |
| `Picked Up in …` | R+L a ridicat marfa de la expeditor, în orașul expeditorului. Peek afișează întreaga formulare, dar nu ia orașul ca loc al liniei. | „Received by carrier” |
| `Arrived at origin terminal` | A ajuns la terminalul R+L de partea expeditorului. | „In transit” |
| `Departed … in route to …` | A plecat dintr-un terminal spre următorul, sau spre terminalul de destinație. | „In transit” |
| `Arrived at …` | A ajuns la un terminal de pe drum, numit după orașul său. | „In transit” |
| `Arrived at destination terminal` | Este la terminalul de partea ta, ultima oprire înainte de livrare. | „In transit” |
| `Shipment Delayed` | Ceva a reținut-o. Rezumatul R+L numește atunci expedierea întârziată și păstrează o zi estimată de livrare. | „In transit” |
| `Delivered` | Livrată. | „Delivered” |

**Rezumatul.** Deasupra liniilor, sistemul R+L numește expedierea în tranzit, întârziată sau livrată. Când acel rezumat este mai avansat decât liniile, Peek merge după rezumat: o expediere rezumată ca livrată afișează „Delivered” chiar dacă cea mai nouă linie nu spune asta. Când sistemul are un rezumat dar încă nicio linie, Peek afișează doar statusul.

Codul Peek nu cunoaște nicio formulare R+L pentru ieșită la livrare, livrare ratată, problemă sau retur. Celelalte linii urmează regulile pe care Peek le folosește pentru orice curier. O linie pe care niciuna nu o citește apare totuși așa cum a fost scrisă și contează ca veste că marfa se mișcă („In transit”); după o livrare, nu schimbă nimic. Mai multe în [statusuri de urmărire explicate](guide:tracking-statuses).

## Cum livrează R+L Carriers

Cât timp marfa se deplasează, sistemul R+L oferă o zi estimată de livrare, iar Peek o afișează până când expedierea este livrată. Sistemul R+L nu numește niciun alt transportator pentru livrare, iar codul Peek nu predă expedierea nimănui.

Această pagină nu oferă ore de livrare, programări de livrare, încercări sau reguli de ridicare a mărfii de la un terminal. Întreabă magazinul sau firma care a rezervat transportul cum și când ajunge la ușa ta: ei dețin rezervarea la R+L.

## Expediere R+L Carriers negăsită, întârziată, deteriorată sau pierdută

**Negăsită.** Pentru un PRO pe care nu îl cunoaște, sistemul R+L răspunde `No records found for Number:` urmat de PRO cu un `I` în față. Peek afișează atunci „Waiting for R+L Carriers” pentru un PRO încadrat la R+L Carriers și întreabă din nou mai târziu. Verifică fiecare cifră cu e-mailul magazinului. Dacă numărul este corect, întreabă expeditorul dacă R+L a ridicat marfa.

**O cifră este greșită.** Pentru un PRO a cărui cifră de control nu se potrivește, sistemul R+L răspunde cu PRO urmat de `Pro number failed check digit validation.` Peek afișează atunci „Check the tracking number”. Compară numărul, cifră cu cifră, cu e-mailul magazinului sau cu documentele de transport.

**Întârziată sau nu se actualizează.** După `Shipment Delayed`, Peek păstrează expedierea pe „In transit” cu ziua estimată de R+L. După patru zile fără o linie nouă, o expediere care afișează „Received by carrier” sau „In transit” primește un marcaj cu ziua ultimei sale linii („No tracking update since Mon 12 Oct”). Întreabă magazinul sau expeditorul. Vezi [urmărirea care nu se actualizează](guide:tracking-not-updating).

**Deteriorată, incompletă sau pierdută.** Anunță mai întâi magazinul sau expeditorul: ei au rezervat transportul. Pentru marfa pe care o companie de transport rutier o duce între statele SUA, legea federală stabilește aceste reguli:

- Transportatorul răspunde pentru pierderea sau avarierea efectivă a mărfii față de persoana pe care chitanța sau conosamentul (bill of lading) o îndreptățește la despăgubire. Răspunderea sa poate fi limitată la o valoare declarată de expeditor sau convenită în scris cu transportatorul.
- Un transportator nu poate acorda mai puțin de 9 luni pentru depunerea unei reclamații, nici mai puțin de 2 ani pentru a merge în instanță, calculați din ziua în care spune în scris că respinge orice parte a reclamației. Conosamentul sau contractul stabilește termenul efectiv.
- O reclamație este o cerere scrisă, depusă la transportator în aceste termene, care identifică expedierea, ține transportatorul răspunzător și cere o sumă de bani specificată sau determinabilă. O notă despre daună sau lipsă pe dovada de livrare nu contează singură ca reclamație.
- Când transportatorul are nevoie de ele, reclamația este însoțită de conosament, dovada taxelor de transport și factură. Pentru un colet întreg sau o expediere care nu a ajuns niciodată, dacă transportatorul nu poate confirma pierderea altfel, primește o declarație scrisă certificată de la destinatar (consignee) că marfa nu a sosit din nicio altă sursă.
- Transportatorul confirmă în scris o reclamație în termen de 30 de zile. Plătește, respinge sau face o ofertă fermă în scris în 120 de zile; dacă nu poate, scrie atunci despre stadiul reclamației și apoi la fiecare 60 de zile.

Dacă urmărirea spune `Delivered` și nu a venit nimic, vezi [livrat, dar neprimit](guide:delivered-not-received). Mai multe în [colete deteriorate](guide:damaged-parcel) și [colete pierdute](guide:lost-parcel).

## Serviciul clienți și contact R+L Carriers

Așa cum a fost citit pe site-ul R+L Carriers la 17 noiembrie 2026:

- **Telefon:** 800-543-5589, numărul pe care R+L îl afișează în partea de sus a paginilor sale.
- **R+L Cares:** un formular pe site-ul R+L pentru o problemă nerezolvată, o întrebare sau feedback; R+L spune că merge direct la conducerea executivă.
- **Reclamații:** site-ul R+L trimite la Cargo Claims, instrucțiunile sale pentru depunerea unei reclamații de marfă.

R+L transportă marfa pentru cel care a rezervat transportul, așa că întreabă-i pe ei mai întâi: magazinul pentru o comandă online, firma expeditoare pentru marfă între firme. Ei dețin rezervarea și pot rezolva cu R+L.

## Urmărește o expediere R+L Carriers cu Peek

Forma unui PRO de nouă cifre nu îi spune lui Peek că este al R+L: nouă cifre se potrivesc și altor transportatori. Lipește-l oricum: Peek urmărește peste 4.500 de transportatori. Pentru două litere și șapte cifre, Peek întreabă R+L pe loc și afișează „R+L Carriers has this parcel.” când R+L cunoaște PRO-ul. Pentru nouă cifre tastate cu cratimă înaintea cifrei de control, Peek include R+L printre transportatorii potriviți și îl întreabă alături de TNT, TForce Freight și XPO. Peek elimină cratima când adaugi numărul, iar pentru nouă cifre fără cratimă întreabă TNT, TForce Freight și XPO când numărul trece verificarea lor, dar nu R+L: apasă „Change” și caută R+L Carriers după nume. La o expediere pe care ai adăugat-o deja, folosește „Change carrier”. Dacă un serviciu de urmărire arată apoi marfa în mișcare și numește R+L Carriers, Peek încadrează expedierea la R+L și întreabă sistemul R+L la verificările ulterioare.

Cu `I` în față, numărul se potrivește cu R+L Carriers și Australia Post: Peek întreabă R+L, nu Australia Post, și încadrează expedierea la R+L când R+L cunoaște PRO-ul. Funcționează și un link către pagina de shipment tracing a R+L care conține PRO (`pro=`): Peek numește R+L pe loc („Detected carrier”).

Peek întreabă sistemul R+L doar după PRO: fără cont sau cod poștal. Afișează statusul, fiecare linie (cu orașul și statul terminalului când linia le menționează), ziua estimată de livrare și greutatea în unitățile tale (R+L oferă livre). Îți arată numele destinatarului și, cât timp expedierea este pe drum, orașul destinatarului pe hartă (un link distribuit le omite pe amândouă). Omite numărul de piese, referințele, expeditorul, restul adresei destinatarului, numărul conosamentului și documentele. Sistemul R+L nu oferă lui Peek dovada livrării. „Open the R+L Carriers website”, pe pagina expedierii, deschide PRO-ul în sistemul R+L.

Când sistemul R+L nu poate fi contactat sau nu poate citi expedierea, Peek întreabă [servicii de urmărire](guide:universal-tracker) și afișează istoricul lor, în cuvintele lor.

Liniile R+L au o dată și o oră, dar niciun fus orar. Peek citește fiecare linie după ceasul orașului terminalului, altfel al statului terminalului (cel principal unde un stat are mai multe), altfel al liniei dinainte sau de după ea, altfel după Eastern time, și afișează fiecare oră în fusul orar al dispozitivului tău.

Peek verifică până la fiecare 10 minute cât timp ai expedierea deschisă, sau în ziua livrării ei cu notificările pornite, cât timp răspunde propriul sistem de urmărire R+L (doar prin servicii de urmărire la fiecare oră, la fiecare 3 ore după o zi liniștită și până la fiecare 15 minute în ziua livrării); altfel, și odată ce o expediere nu a avut o linie nouă timp de două zile (12 ore cât timp încă afișează „Label created” sau „Received by carrier”), verifică la fiecare oră, și la fiecare 6 ore după șapte zile fără noutăți la „Label created”. Când notificările expedierii sunt oprite și nimeni nu a deschis Peek sau linkul expedierii în ultima oră, Peek o verifică la fiecare 6 ore, chiar și când expedierea este ieșită la livrare. Te poate notifica la „Every scan”, „Important steps” sau „Delivery only”. Peek nu poate contacta R+L, magazinul sau expeditorul în locul tău, nu poate programa o livrare și nu poate depune o reclamație.

## Întrebări despre urmărirea R+L Carriers

### Ce este un număr PRO R+L Carriers și unde îl găsesc?

Un număr PRO este numărul de urmărire de marfă al R+L Carriers: nouă cifre, sau două litere și șapte cifre, unde ultima cifră este o cifră de control (uneori arătată după o cratimă, sau cu un `I` la început în sistemul R+L). Îl primești din e-mailul de expediere al magazinului sau de la firma care a rezervat transportul.

### De ce spune R+L Carriers „No records found for Number” sau că cifra de control a eșuat?

`Pro number failed check digit validation.` înseamnă că cel puțin o cifră a fost tastată greșit: compară fiecare cifră cu e-mailul de expediere. `No records found for Number:` înseamnă că sistemul R+L nu are încă nicio înregistrare — verifică dacă e-mailul menționează R+L Carriers și întreabă expeditorul dacă R+L a ridicat marfa.

### Ce înseamnă „Shipment Delayed” la urmărirea R+L Carriers?

Ceva a reținut marfa pe drum, iar linia nu dă niciun motiv. Rezumatul R+L etichetează expedierea ca întârziată păstrând o zi estimată de livrare, iar Peek o păstrează pe „In transit” — cere magazinului sau expeditorului o actualizare.

### Care este numărul de telefon al serviciului clienți R+L Carriers?

Sună la 800-543-5589 (afișat în partea de sus a site-ului R+L Carriers) sau trimite formularul R+L Cares pe rlcarriers.com pentru probleme nerezolvate. Pentru o comandă online, contactează mai întâi magazinul sau expeditorul, deoarece ei dețin rezervarea transportului.

### Cât timp am să depun o reclamație de marfă la R+L Carriers?

Pentru marfă interstatală din SUA, legea federală (49 U.S.C. 14706 și 49 CFR Part 370) nu permite unui transportator să acorde mai puțin de 9 luni pentru depunerea unei reclamații scrise, sau mai puțin de 2 ani pentru a acționa în instanță după ce respinge în scris orice parte a acesteia, iar conosamentul sau contractul stabilește termenul efectiv; transportatorii trebuie să confirme o reclamație în 30 de zile și să o soluționeze sau să o actualizeze în 120 de zile. Începe cu cine a rezervat transportul și verifică pagina Cargo Claims a R+L.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – nume, forme PRO și `I` în față, linkuri de urmărire, formulările sistemului și etapele lor, rezumatul, răspunsurile pentru negăsit și cifra de control, ziua estimată de livrare, greutate, fusuri orare, ce omite Peek
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – transportatori care împart formele, fără predare, servicii de urmărire ca rezervă
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – număr PRO sau ID cerere de ridicare, până la 25 de numere, alte referințe cu MyRLC (citit la 17 noiembrie 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – formularul pentru probleme, întrebări și feedback, trimis conducerii executive R+L; 800-543-5589 în partea de sus a paginii; linkul Cargo Claims către instrucțiuni de depunere a unei reclamații de marfă (citit la 17 noiembrie 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – răspunderea față de persoana îndreptățită prin conosament, valoare limitată, 9 luni pentru reclamație și 2 ani pentru acțiune în instanță
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – ce conține o reclamație, note pe dovezile de livrare, documente justificative, 30, 120 și 60 de zile
:::
