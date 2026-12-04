---
title: Urmărire BRT: numere, statusuri și livrări ratate
description: Urmărește un colet BRT în sau din Italia: unde găsești BRTcode sau numărul expedierii, ce înseamnă statusurile BRT în engleză, livrări ratate și contact.
slug: brt-urmarire-colet
published: 2026-10-10
updated: 2026-11-20
---

BRT este un curier expres italian, parte din grupul Geopost la fel ca DPD. Urmărește un colet cu linkul din SMS-ul sau e-mailul BRT, cu „Where is my shipment?” pe [brt.it](https://www.brt.it/en/) sau lipind numărul în caseta de mai sus. BRT trimite acel număr, BRTcode, când preia coletul, dacă expeditorul i-a dat datele tale de contact.

## Numărul de urmărire BRT și unde îl găsești

BRTcode apare în SMS-urile și e-mailurile BRT, pe documentul de transport și pe avizul de hârtie lăsat după o încercare ratată. Niciun mesaj? Vezi [unde altundeva poți găsi un număr de urmărire](guide:find-tracking-number).

Propriile pagini BRT nu se pun de acord asupra lungimii, așa că ghidează-te după formă:

| Formă (inventată) | Ce este |
| --- | --- |
| `012345678912` | 12 cifre: numărul expedierii de pe documentul de transport. |
| `01234567891234` | 14 cifre: un BRTcode sau un număr de expediere. |
| `012345678912345` | 15 cifre: un ID de colet pe care expeditorul îl pune pe colet. |
| 19 cifre | Un BRTcode, conform formularului de urmărire BRT. |

Codul de securitate de 3 cifre al BRT, folosit pentru a modifica o livrare, nu este un număr de urmărire.

Nimic găsit pe brt.it? Numărul poate fi tastat greșit sau coletul nu a intrat încă în rețeaua BRT. [Căutarea avansată](https://vas.brt.it/vas/sped_numspe_par.htm) BRT acoperă 12 luni, sau 2 luni pentru ID-urile de colet.

Paisprezece cifre se potrivesc și cu DPD în Germania, Elveția și Regatul Unit, iar doisprezece cu Mondial Relay, [Colis Privé](carrier:colis-prive) și alții, așa că verifică ce curier numește e-mailul magazinului sau SMS-ul. Mai multe în [formate de numere de urmărire](guide:tracking-number-formats).

## Ce înseamnă statusurile de urmărire BRT

Urmărirea BRT pe vas.brt.it se deschide în italiană, cu comutator către engleză; acestea sunt formulările sale în engleză. Anteturile rămân în italiană: Data (data), Ora (ora), Filiale (filiala la care întrebi), Evento (evenimentul). myBRT, unde duce caseta de pe brt.it, le poate formula diferit.

| Statusul BRT | Ce înseamnă pentru tine |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT are datele expeditorului, nu încă coletul: un [status „etichetă creată”](guide:tracking-statuses). |
| `COLLECTED` | BRT l-a preluat de la expeditor. |
| `DEPARTED` | A plecat dintr-o filială sau un hub BRT. |
| `ARRIVED AT DEPOT` | Este la filiala menționată în coloana Filiale. |
| `FOR DELIVERY` | Este pe drum cu curierul. |
| `NOTICE OF ATTEMPTED DELIVERY` | Nelivrat: nu era nimeni acasă, așa că curierul a lăsat un aviz. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Nelivrat: destinatarul sau adresa nu a fost găsită. |
| `TURMOIL` | O manifestație publică îl reține momentan. |
| `PATRONAL HOLIDAY` | Sărbătoarea sfântului patron al localității de destinație îl reține pentru ziua respectivă, înainte de a ajunge la depozitul care livrează. Nu se încearcă livrarea. |
| `DELIVERED` | Livrat. |
| `ARRIVED AT BRT-fermopoint` | Te așteaptă într-un magazin BRT-fermopoint. |
| `COLLECTED AT BRT-fermopoint` | Ridicat de la fermopoint. |
| `ARRIVED AT BRT LOCKER` | Așteaptă într-un locker BRT. |
| `COLLECTED AT BRT LOCKER` | Scos din locker. |
| `To collect at the parcel shop` | În străinătate: curierul care livrează l-a lăsat la unul dintre parcel shopurile sale. |
| `RETURNED TO SENDER` | Se întoarce la expeditor. |

`COLLECTED` singur reprezintă ridicarea de către BRT de la expeditor, nu a ta. În `UNKNOWN/INCOMPLETE CONSIGNEE` destinatarul (consignee) ești tu; BRT enumeră destinatarul necunoscut sau adresa incompletă printre motivele de reținere în depozit (mai jos). Un `DELIVERED` după `RETURNED TO SENDER` înseamnă că coletul s-a întors la expeditor.

## Colet BRT nelivrat: încercări ratate, fermopointuri și lockere

Dacă nu ești acasă, BRT lasă un aviz prin e-mail, SMS sau pe hârtie, iar noua încercare are loc de obicei în următoarea zi lucrătoare. Carta serviciilor BRT adaugă o a doua încercare și, dacă și aceea eșuează, un apel din partea filialei.

Cu linkul din mesajul BRT, sau în aplicația myBRT ori pe mybrt.it cu BRTcode și codul poștal sau PIN-ul, poți alege o altă zi sau un alt interval orar, poți opta pentru un BRT-fermopoint sau filială, poți elibera un colet aflat în depozit ori poți schimba adresa dacă expeditorul permite.

**În depozit („in giacenza”).** Printre motive se numără destinatar absent sau necunoscut, adresă greșită sau incompletă și marfă refuzată; detaliul de urmărire arată care. Eliberează-l din mesajul BRT sau din urmărire. BRT cere instrucțiuni expeditorului; fără instrucțiuni scrise, carta spune că coletul pleacă înapoi la 10 zile după ce expeditorul a fost anunțat, cu excepția cazului în care contractul magazinului prevede alte zile. Odată ce expeditorul a dat instrucțiuni, detaliul de urmărire arată dacă se percep costuri de depozitare, în sarcina expeditorului sau a ta; BRT nu publică nicio sumă.

**La o filială**, ridică-l personal sau trimite pe cineva cu actul său de identitate, o copie a actului tău și formularul de împuternicire BRT.

Magazinele **BRT-fermopoint** (chioșcuri de ziare, tutungerii, papetării și altele, unele deschise în weekend) îți trimit un mesaj când sosește coletul și îl păstrează 10 zile.

**Lockerele BRT** (în magazine, centre comerciale și benzinării; cele exterioare deschise 24 de ore) primesc colete individuale de până la 20 kg: scanează codul QR din mesajul BRT sau introdu PIN-ul de 8 cifre. Pentru un ecran defect sau un sertar gol, folosește formularul din partea de jos a e-mailului BRT de ridicare.

## Colet BRT întârziat, pierdut sau deteriorat

BRT își numește timpii de livrare orientativi. Dacă urmărirea se oprește, întreabă magazinul, care deține contractul cu BRT, sau filiala menționată în urmărire, ori alege „The delivery is delayed” pe pagina de [Suport](https://services.brt.it/en/support) BRT; vezi [urmărire care nu se actualizează](guide:tracking-not-updating).

Pentru pierdere sau deteriorare, dacă tu ai plătit costurile de transport, folosește formularul BRT de daune cu fotografii; dacă nu, anunță expeditorul. La ușă, notează concret deteriorările vizibile pe documentul de transport (BRT spune că mențiunile generale nu au valoare), iar deteriorările ascunse raportează-le în scris în termen de 8 zile calendaristice de la primire pentru coletele din Italia.

Și destinatarii pot face reclamație: atașează formularul de reclamație BRT, un PDF pe [pagina Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/), la formularul de pe services.brt.it/it/form-agcom. BRT răspunde în 45 de zile. Fără un răspuns satisfăcător, urmează concilierea prin conciliazioni@brt.it cu Casa del Consumatore, în care trebuie să te înscrii (50 € pe an, 25 € pentru litigii până la 50 €), apoi autoritatea de reglementare, AGCOM. Pentru un colet [marcat livrat dar neprimit](guide:delivered-not-received), verifică mai întâi cu vecinii și familia, apoi folosește raportarea corespunzătoare pe pagina de Suport BRT; calea reclamației vine după aceea.

## Număr de contact și relații cu clienții BRT

Canalele BRT pentru destinatari, conform datelor din 5 noiembrie 2026:

- **Formulare** prin pagina de [Suport](https://services.brt.it/en/support) BRT, care a înlocuit Contact us: alege cazul tău (întârziat, deteriorat, livrat dar neprimit și așa mai departe) pentru a ajunge la un formular de raportare. Nu afișează niciun număr de telefon.
- **Linie gratuită** 800 278 708, luni–vineri, 8:30–18:30, conform cartei serviciilor BRT în italiană. BRT nu spune dacă funcționează din străinătate.
- **E-mail** assistenzaclienti@brt.it, tot conform cartei, cu prenumele, numele, codurile poștale de ridicare și livrare și BRTcode, altfel BRT nu va răspunde.
- **Chat** pe brt.it, sau **filiala** ta, prin [căutarea de filiale](https://services.brt.it/en/customer-service/search-for-a-branch).

Numărul din Bologna de pe documentele BRT este sediul său, nu relații cu clienții.

> La 16 aprilie 2026, BRT a avertizat asupra SMS-urilor și e-mailurilor false care îi folosesc numele, de exemplu despre livrări ratate. Verifică expeditorul și, dacă ai îndoieli, nu da clic pe linkuri și nu deschide atașamente.

## Urmărește coletele BRT cu Peek

[Peek](/) recunoaște numerele BRT de 12, 14 și 15 cifre și ID-urile de colet care încep cu `EOB`. Pentru un ID `EOB` și majoritatea numerelor de 15 cifre, BRT este singurul curier pe care îl întreabă, indiferent de țara ta; pentru 12 cifre întreabă BRT alături de alți curieri care folosesc acea formă. Pentru 14 cifre întreabă BRT imediat, alături de rețelele DPD, dacă țara ta este Italia (în aplicațiile iPhone și Android, regiunea setată pe telefon; în browser, țara din care adaugi coletul); în alte locuri întreabă de obicei mai întâi rețelele DPD și alți curieri, și BRT abia dacă niciunul nu cunoaște numărul. Funcționează și linkurile de pe vas.brt.it cu `brtCode=`; codurile BRTcode de 19 cifre și linkurile mybrt.it nu funcționează.

Peek afișează statusurile BRT în engleză, cu excepția faptului că ridicarea dintr-un locker sau fermopoint apare ca „Delivered”. Cu Peek setat pe italiană, vezi formulările BRT în italiană și „Consegnata” pentru o livrare; un colet cu o scanare pe care Peek o știe doar în engleză, cum ar fi a unui locker, rămâne în engleză. Plasează locul fiecărei scanări pe o hartă, afișează greutatea și te poate notifica la schimbarea statusului. Elimină expeditorul, destinatarul, referința comerciantului, numărul de colete și volumul. Nu afișează detalii despre punctul de ridicare. BRT nu oferă o zi estimată, dar pentru un număr de 14 cifre Peek poate afișa estimarea de livrare din urmărirea DPD, care citește și numerele BRT, sau din cea a Chronopost dacă Chronopost a adus coletul în Italia. Estimarea dispare odată ce a trecut ziua ei, sau mai devreme dacă BRT livrează ori returnează coletul, îl lasă la un punct de ridicare, face o încercare de livrare eșuată sau raportează o problemă. Orele scanărilor BRT nu poartă fus orar: Peek le citește pe ora Italiei sau pe ora locală a unui depozit din străinătate și listează istoricul propriu BRT în ordinea BRT.

Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, Peek verifică până la fiecare 10 minute și până la fiecare 2 minute în ziua în care coletul iese la livrare, de la 6:00 ora locală sau, când estimarea DPD ori Chronopost dă un interval orar, cu o jumătate de oră înainte de deschiderea lui, cât timp răspunde propriul tracker BRT sau DPD (la fiecare 5 minute când urmărirea DPD are nevoie de browser; doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în acea zi); altfel din oră în oră. După două zile fără noutăți (12 ore cât timp coletul încă arată „Label created” sau „Received by carrier”), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare.

## Întrebări despre urmărirea BRT

### Unde este expedierea mea BRT?

Cel mai recent rând de urmărire BRT îți spune: `ARRIVED AT DEPOT` numește filiala care o deține, `FOR DELIVERY` înseamnă că este la curier. Nimic încă? Este posibil să nu fi ajuns la BRT.

### Este BRT același lucru cu DPD?

Nu chiar: ambele sunt mărci ale grupului Geopost. Pentru un colet care pleacă din Italia prin rețeaua DPD, detaliul de urmărire BRT face trimitere la urmărirea DPD.

### Cât durează livrarea prin BRT?

În general 24 până la 48 de ore în Italia, spune BRT, plus 12 până la 24 de ore pentru Calabria, Sicilia, Sardinia și locuri aflate la peste 800 km distanță; 48 până la 72 de ore către majoritatea țărilor europene.

### Unde este cel mai apropiat parcel shop BRT?

[Căutarea fermopoint](https://www.brt.it/en/brt-fermopoint/) BRT găsește cele mai apropiate magazine BRT-fermopoint de tine. Coletele de peste 20 kg nu pot fi trimise acolo.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, livrări, depozitări, termene, daune
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – unde apare BRTcode
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?”
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – lungimi, intervale de căutare
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – depozitări, costuri, filiale, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, căutare fermopoint
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – magazine, weekenduri, 10 zile
- [BRT: Locker](https://www.brt.it/en/network/locker/) – cod QR, PIN, limite
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – împuterniciți
- [BRT: Support](https://services.brt.it/en/support) – formulare de raportare, întârzieri, livrat dar neprimit
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – încercări, depozitări, daune, contacte, 45 de zile
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – reclamații, conciliere, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – destinatarii pot depune
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – taxă de membru
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – zile de depozitare convenite
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – mesaje false
- [DPD: Home](https://www.dpd.com/en/) – mărcile Geopost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce citește Peek, intervalele orare DPD și Chronopost
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – cât de des verifică Peek: până la fiecare 10 minute cât timp coletul este deschis sau în ziua livrării cu notificările pornite, la 2 sau 5 minute în livrare, cu o jumătate de oră înainte de un interval orar, din oră în oră prin servicii de urmărire (până la fiecare 15 minute în livrare), altfel din oră în oră
:::
