---
title: Urmărire GOFO Italy: numere GFIT, statusuri și reclamații
description: Urmărește un colet GOFO Italy (CIRRO Parcel Italy): numere GFIT și CIIT, traduceri statusuri italiene, livrări ratate, regula UE de 30 de zile și AGCOM.
slug: gofo-italy-urmarire-colet
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (listat și ca CIRRO Parcel Italy, operat de GOFO Italia s.r.l.) este rețeaua internă de livrare GOFO din toată Italia. Urmărește un colet `GFIT` sau `CIIT` pe pagina italiană de urmărire GOFO Express de pe gofo.com sau lipește numărul de urmărire în caseta de mai sus. Dacă nu ai încă un număr, vezi [cum să găsești un număr de urmărire](guide:find-tracking-number).

## Numărul de urmărire GOFO: cum arată

Acestea sunt formatele pe care Peek le încadrează la GOFO Italy, indiferent dacă sunt scrise cu majuscule sau minuscule:

| Format | Exemplu inventat |
| --- | --- |
| GFIT și 13 cifre | `GFIT4829105736284` |
| GFIT și 14 cifre | `GFIT48291057362848` |
| CIIT și 13 cifre | `CIIT4829105736284` |
| CIIT și 14 cifre | `CIIT48291057362841` |

Celelalte rețele GOFO urmează același tipar, cu propriul cod de țară după `GF` sau `CI`. Numerele `GFFR` și `CIFR` aparțin [GOFO France](carrier:gofo-fr), `GFNL` aparține GOFO Netherlands, iar `GFES` aparține GOFO Spain. `GFUS` cu 14 cifre, `GF` cu doar 13 sau `CR` cu 12 aparțin [GOFO Express](carrier:gofo) din Statele Unite, o rețea separată, iar `GFCA` cu 14 cifre aparține [GOFO Canada](carrier:gofo-ca). Un număr care începe cu `GFIT`, dar are 12 sau 15 cifre, nu este încadrat de Peek la GOFO Italy: verifică-l pentru o greșeală de tastare. Mai multe despre cum să deosebești formatele: [formate de numere de urmărire](guide:tracking-number-formats).

## Statusurile de urmărire GOFO: ce înseamnă expresiile în italiană

Peek citește urmărirea italiană a GOFO, astfel că scanările apar în cuvintele italiene ale GOFO indiferent de limba ta. Cele obișnuite, în ordinea în care le întâlnește un colet:

| Ce scrie GOFO | Ce înseamnă pentru tine |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Expeditorul pregătește coletul și îl va preda în curând către GOFO. |
| `Registrato presso il centro di trasferimento` | Scanat la intrarea într-un centru de transfer GOFO. |
| `Il pacco ha lasciato il centro di smistamento` | A părăsit un centru de sortare GOFO. |
| `Arrivato alla struttura di destinazione regionale GOFO` | A ajuns la unitatea regională GOFO pentru zona ta. |
| `Preparazione alla consegna` | Este pregătit în depozit înainte de plecarea curierului. |
| `Il corriere è fuori per la consegna` | În curs de livrare cu curierul. |
| `Consegna fallita, tipo:Destinatario assente` | Nelivrat: nu era nimeni acasă. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Nelivrat: adresa este greșită. |
| `Il pacco è stato restituito al centro di smistamento` | Întors la centrul de sortare GOFO după o livrare care nu a reușit. |
| `Consegnato` | Livrat. |

Două rânduri induc adesea în eroare. Până când după primul rând nu apare o scanare, GOFO nu are coletul, iar Peek îl arată ca „Label created”. Iar `Il pacco è stato restituito al centro di smistamento` nu înseamnă că coletul se întoarce la magazin: este înapoi la centrul de sortare GOFO, iar Peek îl arată ca „Needs attention”. O livrare apare în orice limbă simplu ca `Consegnato`: propria linie de livrare a GOFO poate spune mai mult, inclusiv detalii despre destinatar, pe care Peek le omite.

Urmărirea GOFO grupează coletele și în categorii largi. `Avviso` este o problemă semnalată de GOFO, pe care Peek o arată ca „Needs attention”; de una singură nu înseamnă că s-a încercat o livrare. `Restituito` este un colet care se întoarce la expeditor, afișat ca „Returned to sender”.

Dacă [YunExpress](carrier:yunexpress) a predat coletul tău către GOFO Italy, propria urmărire a YunExpress poate retransmite scanările GOFO în engleză: `Preparing for delivery` la depozit înainte ca curierul să plece și `Package departed from sorting center` alături de varianta italiană `Il pacco ha lasciato il centro di smistamento`.

## Colet GOFO întârziat, ratat, pierdut sau deteriorat

**Nu se mișcă.** Peek continuă să întrebe GOFO. Dacă trec patru zile fără o scanare nouă înainte ca coletul să fie ieșit la livrare, pagina coletului din Peek menționează acest lucru și afișează un link către pagina de ajutor GOFO Italy („Get help from GOFO Italy”). Dacă apare doar rândul despre pregătirea de către expeditor, pagina afișează în schimb, din ziua următoare, „The sender hasn’t handed it to GOFO Italy yet.” Vezi și [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating).

**Livrare ratată.** După `Consegna fallita, tipo:Destinatario assente` sau `Consegna fallita, tipo:L'indirizzo è errato`, Peek arată „Delivery attempted”, la fel ca în cazul unei încercări eșuate cu orice alt motiv după `tipo:`. Ce urmează depinde de GOFO: vezi [livrări ratate](guide:missed-delivery) pentru ce poți verifica.

**Întârziat.** Conform regulilor UE pentru consumatori, un magazin trebuie să livreze în 30 de zile, dacă nu ai convenit alt termen. Dacă nu o face, acordă-i un termen suplimentar rezonabil; dacă trece și acela, poți anula comanda și poți primi banii înapoi.

**Marcat `Consegnato`, dar negăsit.** Magazinul este responsabil de livrarea comenzii tale: revine magazinului să contacteze curierul și să dovedească faptul că coletul a fost livrat, iar dacă nu poate, să retrimită produsul sau să te ramburseze. Ce să verifici mai întâi în jurul locuinței găsești la [livrat, dar neprimit](guide:delivered-not-received).

**Deteriorat.** Magazinul răspunde pentru orice deteriorare din momentul expedierii până când primești coletul, așa că verifică-l în fața curierului ori de câte ori poți. Dacă cutia este vizibil deteriorată, autoritatea poștală italiană AGCOM precizează că o poți refuza sau o poți accepta cu rezerve. Mai multe la [colete deteriorate](guide:damaged-parcel).

## Cum să depui o reclamație pentru o livrare GOFO Italy

Începe cu magazinul care a trimis coletul, deoarece acesta răspunde pentru livrare. Pentru o reclamație împotriva curierului însuși, AGCOM, autoritatea italiană de reglementare în comunicații, stabilește o singură procedură pentru operatorii poștali, iar coletele de până la 31,5 kg sunt considerate trimiteri poștale:

1. Trimite operatorului o reclamație scrisă, pe formularul de pe site-ul său sau pe unul pe care îl soliciți prin e-mail. Trebuie să răspundă în 45 de zile.
2. Dacă răspunsul nu te mulțumește sau nu primești niciunul în 45 de zile, cere operatorului conciliere (conciliation). Aceasta se încheie în 60 de zile.
3. Dacă eșuează și aceasta, ai 90 de zile să ceri AGCOM soluționarea litigiului prin Formulario CP. AGCOM decide în 150 de zile, iar decizia este obligatorie pentru ambele părți.

AGCOM poate dispune rambursări sau despăgubiri prevăzute de reguli, nu daune-interese; pentru acestea, precum și în orice moment, poți merge în schimb în instanță. Dacă operatorul nu răspunde la reclamația sau cererea ta de conciliere, raportează situația pe Portale delle segnalazioni al AGCOM. Centrul de contact AGCOM răspunde de luni până vineri, între 10:00 și 14:00, la 800.185060 de pe un telefon fix sau la 081.750750 de pe mobil ori din străinătate.

## Serviciul clienți GOFO Italy

Pagina de ajutor GOFO Italy se află pe site-ul său italian, gofo.com, iar Peek face legătura către ea sub textul „Get help from GOFO Italy” când trec patru zile fără o scanare nouă, odată ce GOFO are coletul, înainte de a fi ieșit la livrare. Compania din spate, GOFO Italia s.r.l., are sediul social la Via Juan Manuel Fangio 11, 20045 Lainate (MI). Ține la îndemână numărul `GFIT` sau `CIIT` și numărul comenzii.

## Urmărirea unui colet GOFO Italy cu Peek

[Peek](/) recunoaște de unul singur numerele `GFIT` și `CIIT`. Poți lipi și un link de pe pagina italiană de urmărire GOFO (de pe gofo.com sau gofoexpress.it, cu `id=` și numărul).

Cât timp ai coletul deschis sau în ziua livrării cu notificările pornite, Peek citește urmărirea italiană a GOFO până la fiecare 10 minute, și până la fiecare 2 minute de la ora 6:00 ora locală în ziua în care GOFO scanează coletul ca ieșit la livrare, cât timp răspunde propriul tracker al GOFO (doar prin servicii de urmărire, din oră în oră, la fiecare 3 ore după o zi fără noutăți și până la fiecare 15 minute în acea zi); altfel din oră în oră. După două zile fără noutăți (12 ore cât timp coletul încă arată „Label created” sau „Received by carrier”), Peek verifică din oră în oră, iar după șapte zile fără noutăți la „Label created”, la fiecare 6 ore. Când notificările coletului sunt oprite și nimeni nu a deschis Peek sau linkul coletului în ultima oră, Peek îl verifică la fiecare 6 ore, chiar și când coletul este ieșit la livrare. Afișează statusul, istoricul cu locul pe care GOFO îl menționează la fiecare scanare, ora livrării și acele locuri pe o hartă, și te poate notifica la fiecare scanare, doar la pașii importanți sau doar în ziua livrării. Acolo unde GOFO dă doar un cod de depozit sau țara, scanarea nu arată niciun loc. Până când GOFO nu listează o primă scanare, Peek arată „Waiting for GOFO Italy” și continuă să întrebe în loc să declare imediat numărul necunoscut. Dacă GOFO tot nu cunoaște numărul două zile mai târziu și nimic altceva nu a răspuns pentru el, Peek anunță acest lucru și adaugă că un colet din străinătate poate apărea abia după câteva zile. Într-un cont Peek, numărul este apoi verificat din nou doar la 3 și la 7 zile de la adăugare, iar după 14 zile nu mai este verificat decât dacă coletul este actualizat manual sau dacă i se deschide linkul. Dacă GOFO listează expedierea dar nu a scanat-o încă, cunoaște numărul: Peek continuă să verifice și arată „Waiting for GOFO Italy”, fără cererea de a verifica numărul. Peek arată data estimată de livrare a GOFO până când coletul este ieșit la livrare, livrat, returnat sau într-un punct de ridicare; nu arată greutatea și omite fotografiile de livrare și notificările GOFO. Nu poate contacta GOFO sau magazinul în locul tău.

## Întrebări despre urmărirea GOFO

### Cum urmăresc un colet GOFO Italy cu un număr GFIT sau CIIT?

Lipește numărul tău `GFIT` sau `CIIT` (13 sau 14 cifre) în caseta de mai sus sau introdu-l pe gofo.com. Peek arată etapa livrării păstrând liniile italiene de scanare ale GOFO — de exemplu, `Il corriere è fuori per la consegna` înseamnă în curs de livrare cu curierul.

### Este GOFO Express Italy același lucru cu CIRRO Parcel Italy?

Da, pentru urmărirea în Italia: lista de curieri a Peek indexează GOFO Italy sub numele alternativ CIRRO Parcel Italy. O etichetă care menționează doar „Cirro” poate aparține și rețelei franceze sau olandeze a GOFO.

### Ce înseamnă „Il pacco è stato restituito al centro di smistamento”?

Înseamnă că coletul s-a întors la centrul de sortare GOFO după o încercare de livrare eșuată (cum ar fi `Destinatario assente`), nu că se întoarce deja la magazin. Peek îl marchează „Needs attention”, în timp ce `Restituito` înseamnă returnare la expeditor.

### Este GOFO Italy o firmă legitimă?

Compania italiană a GOFO este GOFO Italia s.r.l., înregistrată în Lainate (Milano). În Determina n. 12/26/DSP (2 septembrie 2026), autoritatea poștală AGCOM a consemnat trei presupuse încălcări notificate la 17 iunie 2026; GOFO a recunoscut și a plătit amenzi reduse pentru capetele privind carta serviciilor și procedura de soluționare a litigiilor, contestând totodată acuzația privind autorizația.

### Ce pot face dacă coletul meu GOFO Italy întârzie, este deteriorat sau pierdut?

Începe cu magazinul: conform regulilor UE trebuie să livreze în 30 de zile, dacă nu s-a convenit altfel, și să dovedească livrarea dacă un colet marcat `Consegnato` nu a ajuns niciodată. Împotriva curierului însuși (pentru colete de până la 31,5 kg), trimite o reclamație scrisă (termen de răspuns de 45 de zile), apoi conciliere (60 de zile) și Formulario CP al AGCOM (90 de zile), sau sună la AGCOM la 800.185060 / 081.750750. Mai multe la [colete pierdute](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., sediu social în Lainate, procedura AGCOM din 2026 și amenda plătită în cuantum redus (2 septembrie 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – reclamație în 45 de zile, conciliere în 60, Formulario CP în 90, colete până la 31,5 kg, colete deteriorate, centru de contact
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – livrare în 30 de zile, termen suplimentar, deteriorare până la primire
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – magazinul dovedește livrarea, verificarea coletului la livrare
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formate de numere, linkuri, formulări și categorii italiene de scanare, retransmiteri în engleză ale YunExpress, CIRRO Parcel Italy, ce afișează și ce omite Peek
:::
