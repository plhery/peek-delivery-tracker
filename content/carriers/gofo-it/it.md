---
title: GOFO Italy tracking: codici GFIT, stati e reclami
description: Traccia un pacco GOFO Italy (codici GFIT e CIIT, anche CIRRO Parcel Italy): significato degli stati, giorni di consegna, reclami AGCOM e assistenza clienti.
slug: gofo-italy-tracking
published: 2026-10-11
updated: 2026-12-25
---

GOFO Italy (GOFO Italia s.r.l., nota nell'elenco di Peek anche come CIRRO Parcel Italy) è la rete italiana di GOFO e consegna pacchi con codici di tracking che iniziano con `GFIT` o `CIIT`. Per tracciare il pacco inserisci il codice sulla pagina italiana di GOFO su gofo.com oppure incollalo nel campo qui sopra, dove vedi ogni stato in italiano e, quando GOFO la indica, la data di consegna prevista. Non hai ancora il codice? Leggi [codice tracking, dove si trova](guide:find-tracking-number).

## Codice di tracking GOFO: com'è fatto

Queste sono le forme che Peek attribuisce a GOFO Italy, in maiuscolo o in minuscolo:

| Forma | Esempio inventato |
| --- | --- |
| GFIT e 13 cifre | `GFIT4829105736284` |
| GFIT e 14 cifre | `GFIT48291057362848` |
| CIIT e 13 cifre | `CIIT4829105736284` |
| CIIT e 14 cifre | `CIIT48291057362841` |

Le altre reti di GOFO seguono lo stesso schema, con il proprio Paese dopo `GF` o `CI`. I codici `GFFR` e `CIFR` sono di GOFO France, `GFNL` di GOFO Paesi Bassi e `GFES` di GOFO Spagna. Un `GFUS` con 14 cifre, un `GF` con solo 13 o un `CR` con 12 sono di GOFO Express negli Stati Uniti, una rete diversa, e un `GFCA` con 14 cifre è di GOFO Canada. Se il tuo codice inizia con `GFIT` ma ha 12 o 15 cifre, Peek non lo attribuisce a GOFO Italy: controlla che non ci sia un errore di battitura. Per confrontare le forme: [formati dei codici di tracking](guide:tracking-number-formats).

## Stati del tracking GOFO: cosa vogliono dire

Peek legge il tracciamento italiano di GOFO e ne riporta le parole così come sono. Ecco le diciture più comuni, nell'ordine in cui un pacco le incontra:

| Le parole di GOFO | Cosa vuol dire per te |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Il mittente sta preparando il pacco e lo affiderà presto a GOFO. |
| `Registrato presso il centro di trasferimento` | Scansionato in un centro di trasferimento GOFO. |
| `Il pacco ha lasciato il centro di smistamento` | È partito da un centro di smistamento GOFO. |
| `Arrivato alla struttura di destinazione regionale GOFO` | È alla struttura regionale GOFO della tua zona. |
| `Preparazione alla consegna` | Lo stanno preparando al deposito, prima che parta il corriere. |
| `Il corriere è fuori per la consegna` | È con il corriere. |
| `Consegna fallita, tipo:Destinatario assente` | Non consegnato: non c'era nessuno. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Non consegnato: l'indirizzo è sbagliato. |
| `Il pacco è stato restituito al centro di smistamento` | È tornato al centro di smistamento di GOFO dopo una consegna non riuscita. |
| `Consegnato` | Consegnato. |

Due righe possono trarre in inganno. Finché alla prima non ne segue un'altra, GOFO non ha il pacco, e Peek lo mostra come «Etichetta creata». E `Il pacco è stato restituito al centro di smistamento` non vuol dire che il pacco torna al negozio: è di nuovo al centro di smistamento di GOFO, e Peek lo mostra come «Da controllare».

Il tracciamento di GOFO raggruppa anche i pacchi in grandi categorie. `Avviso` è un problema segnalato da GOFO, che Peek mostra come «Da controllare»; da solo non vuol dire che c'è stato un tentativo di consegna. `Restituito` è un pacco che torna al mittente, mostrato come «Rispedito al mittente».

Se GOFO Italy ha ricevuto il pacco da [YunExpress](carrier:yunexpress), il tracciamento di YunExpress può riportare le scansioni di GOFO in inglese: `Preparing for delivery` al deposito prima che parta il corriere, e `Package departed from sorting center` accanto all'italiano `Il pacco ha lasciato il centro di smistamento`.

## Pacco GOFO in ritardo, non consegnato, smarrito o danneggiato

**Nessun aggiornamento.** Peek continua a chiedere a GOFO. Se un pacco resta quattro giorni senza nuove scansioni prima di partire per la consegna, Peek lo segnala nell'elenco con il giorno dell'ultima scansione («Nessun aggiornamento da lun 12 ott») e nella sua pagina scrive «Spesso un pacco resta in silenzio durante un lungo volo, in dogana o nel fine settimana.», con un link alla pagina di assistenza di GOFO Italy («Chiedi aiuto a GOFO Italy»). Dopo tre settimane senza scansioni scrive invece «Niente di nuovo da più di tre settimane. Se il pacco non è ancora arrivato, contatta il venditore.» Un pacco con la sola riga di preparazione da parte del mittente non riceve nessuna delle due note: dal giorno dopo la pagina scrive «Il mittente non l’ha ancora affidato a GOFO Italy.» Vedi anche [tracking che non si aggiorna](guide:tracking-not-updating).

**Consegna fallita.** Dopo `Consegna fallita, tipo:Destinatario assente` o `Consegna fallita, tipo:L'indirizzo è errato`, Peek mostra «Tentativo di consegna», e così un tentativo fallito con qualsiasi altro motivo dopo `tipo:`. Cosa succede dopo dipende da GOFO: leggi [consegna mancata](guide:missed-delivery) per sapere cosa controllare.

**In ritardo.** Secondo le norme europee sui consumatori, il negozio deve consegnarti l'ordine entro 30 giorni, salvo una data diversa concordata. Se non lo fa, sollecitalo e concedigli un'ulteriore proroga ragionevole; se scade anche quella, puoi recedere dal contratto ed essere rimborsato.

**`Consegnato`, ma il pacco non c'è.** Il negozio è responsabile della consegna del tuo ordine: spetta a lui contattare il corriere e dimostrare che il pacco è stato consegnato, e se non ci riesce deve inviarti un articolo identico o rimborsarti. Per cosa controllare prima intorno a casa, leggi [pacco consegnato ma non ricevuto](guide:delivered-not-received).

**Danneggiato.** Il negozio è responsabile dei danni dalla spedizione fino alla consegna, quindi, quando puoi, controlla il pacco in presenza del corriere. Se la scatola ha danni visibili, l'AGCOM dice che puoi rifiutarla oppure accettarla con riserva; puoi anche verificare il contenuto prima di ritirare il pacco, e l'esito finisce in un verbale che firmi. Altro in [pacco danneggiato](guide:damaged-parcel).

## Come fare reclamo per una consegna GOFO Italy

Comincia dal negozio che ha spedito il pacco, perché risponde lui della consegna. Per un reclamo contro il corriere, l'AGCOM, l'autorità per le comunicazioni che regola anche il settore postale, prevede un percorso per gli operatori postali, e i pacchi fino a 31,5 kg rientrano nei servizi postali:

1. Manda all'operatore un reclamo scritto, con il modulo del suo sito o uno richiesto via e-mail. Deve risponderti entro 45 giorni.
2. Se la risposta non ti soddisfa, o non arriva entro 45 giorni, chiedi all'operatore la conciliazione, con il modulo del suo sito o uno richiesto via e-mail. Puoi farti assistere da un'associazione dei consumatori o delegare una persona di fiducia, e la procedura si chiude entro 60 giorni.
3. Se non basta, hai 90 giorni per chiedere all'AGCOM la definizione della controversia con il Formulario CP. L'AGCOM decide entro 150 giorni, e la decisione vincola entrambe le parti.

L'AGCOM può imporre rimborsi o indennizzi, non risarcimenti dei danni: per quelli, e in qualsiasi momento, puoi rivolgerti al giudice ordinario. Se l'operatore non risponde al reclamo o alla richiesta di conciliazione, segnalalo sul Portale delle segnalazioni dell'AGCOM. Il Contact Center dell'AGCOM risponde dal lunedì al venerdì, dalle 10:00 alle 14:00, al numero verde 800.185060 da telefono fisso o allo 081.750750 da cellulare o dall'estero.

## Assistenza clienti GOFO Italy

La pagina di assistenza di GOFO Italy si trova sul suo sito italiano, gofo.com, e Peek la indica con «Chiedi aiuto a GOFO Italy» quando un pacco già in mano a GOFO resta quattro giorni senza nuove scansioni prima di partire per la consegna. La società, GOFO Italia s.r.l., ha sede legale in Via Juan Manuel Fangio 11, 20045 Lainate (MI). La [pagina dei contatti](https://www.gofo.com/it/contact-us) indica il telefono `+39 02 9994 9488`, dal lunedì al venerdì dalle 9:00 alle 18:00, e l'e-mail `cs@it.gofo.com`. Tieni a portata di mano il codice `GFIT` o `CIIT` e il numero d'ordine. L'AGCOM ricorda che ogni operatore postale deve offrire agli utenti canali di comunicazione gratuiti.

## Tracking GOFO Italy con Peek

[Peek](/) riconosce da solo i codici `GFIT` e `CIIT`. Puoi incollare anche un link della pagina di tracciamento italiana di GOFO (su gofo.com o gofoexpress.it, con `id=` e il codice).

Quando hai il pacco aperto, o il giorno della consegna con le notifiche attive, Peek controlla il tracciamento italiano di GOFO fino a ogni 10 minuti e fino a ogni 2 minuti quando il pacco è in consegna (il giorno stesso, dalle 6.00 ora locale e finché risponde il tracking di GOFO; quando rispondono solo i servizi di tracciamento, ogni ora, ogni 3 ore dopo un giorno senza novità e fino a ogni 15 minuti quel giorno); altrimenti ogni ora. Nel giorno della consegna, dopo qualche ora senza novità, Peek controlla meno spesso. Dopo due giorni senza novità, o dopo 12 ore se il pacco è ancora su «Etichetta creata» o «Preso in carico», Peek controlla solo una volta all'ora, e ogni 6 ore dopo sette giorni senza novità su «Etichetta creata». Quando le notifiche del pacco sono disattivate e nessuno ha aperto Peek o il link del pacco da un'ora, Peek lo controlla ogni 6 ore, anche quando è in consegna. Mostra lo stato, la cronologia con il luogo che GOFO indica per ogni scansione, l'ora di consegna e questi luoghi su una mappa, e può mandarti notifiche: «Ogni scansione», «Passaggi importanti» o «Solo la consegna». Se GOFO indica solo il codice di un deposito o il Paese, la scansione appare senza luogo. Gli orari di GOFO sono letti sull'ora italiana e mostrati nel tuo fuso orario: su peektracker.com e nelle app per iPhone e Android lo ricorda una riga sotto la cronologia («Orari nel tuo fuso orario: …»). Finché GOFO non elenca una prima scansione, Peek mostra «In attesa di GOFO Italy» e continua a chiedere. Se dopo due giorni GOFO non riconosce ancora il codice e nessun'altra fonte risponde per quel codice, Peek lo segnala e aggiunge che un pacco dall'estero può impiegare giorni a comparire. In un account Peek, il numero viene poi ricontrollato solo 3 e 7 giorni dopo l'aggiunta, e non più dopo 14 giorni, a meno che non si aggiorni il pacco manualmente o non se ne apra il link. Se GOFO ha già registrato la spedizione ma non l'ha ancora scansionata, conosce il codice: Peek continua a controllare e mostra «In attesa di GOFO Italy», senza chiederti di verificare il codice. Peek mostra la data di consegna prevista da GOFO finché il pacco non parte per la consegna o non viene consegnato, reso o lasciato in un punto di ritiro; non mostra il peso e lascia fuori le foto di consegna e gli avvisi di GOFO. Non può contattare GOFO o il negozio al posto tuo.

## Domande sul tracking GOFO

### Come tracciare un pacco GOFO e capire dov'è?

Incolla il codice `GFIT` o `CIIT` su gofo.com o nel campo qui sopra e guarda l'ultima riga: `Arrivato alla struttura di destinazione regionale GOFO` vuol dire che è alla struttura regionale della tua zona, `Preparazione alla consegna` che lo stanno preparando per il corriere, e `Il corriere è fuori per la consegna` che è con il corriere. Se vedi solo la riga di preparazione da parte del mittente, GOFO non ha ancora il pacco.

### GOFO Italy consegna il sabato?

Le fonti su GOFO Italy non dicono se consegna il sabato, né in quali orari. Controlla la data di consegna prevista, quando GOFO la indica, e lo stato `Il corriere è fuori per la consegna` nel tracciamento del tuo codice `GFIT` o `CIIT`.

### Cos'è GOFO Italia, ed è affidabile?

È la società italiana di GOFO: GOFO Italia s.r.l., con sede legale a Lainate, in provincia di Milano. L'AGCOM, l'autorità di regolamentazione del settore postale, riporta nella Determina n. 12/26/DSP del 2 settembre 2026 di averle contestato, il 17 giugno 2026, tre violazioni: aver svolto attività postale per servizi rientranti nel servizio universale senza la prescritta licenza individuale, senza aver predisposto la Carta dei servizi e senza aver attivato procedure di risoluzione delle controversie con l'utenza. Secondo la determina, la società ha ammesso gli addebiti sulla Carta dei servizi e sulle procedure per le controversie e, per queste due violazioni, ha pagato la sanzione in misura ridotta: per questa parte l'AGCOM ha archiviato il procedimento. La società si è invece opposta alla contestazione sull'inidoneità del suo titolo abilitativo, e su questo punto il procedimento, scrive l'AGCOM, «seguirà l'ordinario iter procedimentale».

### GOFO e CIRRO Parcel sono la stessa cosa?

In Italia, per il tracking, sì: l'elenco dei corrieri di Peek dà a GOFO Italy anche il nome CIRRO Parcel Italy. Un tracciamento che dice solo «Cirro» può indicare la rete italiana, francese o olandese di GOFO.

### Cosa faccio se il mio pacco GOFO è smarrito?

Contatta il negozio. Per le norme europee risponde della consegna finché il pacco non ti arriva: se non può dimostrarla, deve inviarti di nuovo l'articolo o rimborsarti. Se la colpa è del corriere, vale il percorso di reclamo AGCOM descritto sopra. Altro in [pacco smarrito](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., sede legale a Lainate, procedimento AGCOM del 2026 e sanzione pagata in misura ridotta (2 settembre 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – reclamo entro 45 giorni, conciliazione entro 60 e assistenza, Formulario CP entro 90, pacchi fino a 31,5 kg, pacchi danneggiati e verifica del contenuto, canali gratuiti, Contact Center
- [Your Europe: Spedizione e consegna](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_it.htm) – consegna entro 30 giorni, proroga, danni fino alla consegna
- [Your Europe: FAQ, spedizione e consegna](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_it.htm) – il negozio dimostra la consegna, controllo in presenza dello spedizioniere
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – forme dei codici, link, diciture italiane e categorie, scansioni di GOFO riportate da YunExpress, CIRRO Parcel Italy, cosa mostra e lascia fuori Peek
:::
