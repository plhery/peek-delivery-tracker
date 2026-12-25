---
title: Tracking iMile: codici, stati e consegna in Italia
description: Tracking iMile in Italia: com'è fatto il codice, cosa vogliono dire gli stati, quanti tentativi fa, come fare reclamo e il numero del servizio clienti.
slug: imile-tracking
published: 2026-10-22
updated: 2026-12-26
---

iMile è una società di consegne per l'e-commerce, fondata a Dubai nel 2017. Porta pacchi da un paese all'altro, anche dalla Cina, e in Italia consegna con iMile Italy S.r.l., che ha sede a San Giuliano Milanese. Segui il codice sulla [pagina di tracciamento di iMile](https://www.imile.com/en/track) o nel riquadro qui sopra. Il codice te lo dà il negozio: lo trovi nei dati di spedizione dell'ordine.

## Codice di tracking iMile: com'è fatto

iMile non pubblica esempi di codice. Questi sono i formati che si vedono sui suoi pacchi, con cifre inventate:

| Codice | Di chi è |
| --- | --- |
| `IM06010000000000` | IM, 0601 e dieci cifre: iMile. |
| `IM00000000000000` | IM e 14 cifre: anche questo è iMile. |
| `6010125000000` | 13 cifre che iniziano con 6, e le sei successive hanno la forma di una data (mese, giorno, anno): il numero di spedizione di iMile. |
| `49000000000000` | 14 cifre che iniziano con 49: un formato che si trova sui pacchi iMile in Italia. Anche DPD, BRT e Chronopost usano 14 cifre, quindi il formato da solo non basta, ma Peek chiede anche a iMile. |
| `3000000000000` | 13 cifre che iniziano con 3: spesso di iMile, ma anche FAN Courier e altri corrieri usano codici di 13 cifre che iniziano con 3. Il formato da solo non basta: Peek chiede a iMile insieme a loro. |
| `2000000000000` | Altri codici di 13 cifre: non corrispondono a nessun formato di iMile. Li usano Delhivery, Yunda e Korea Post. |
| `LP00000000000000` | Non è iMile ma [Cainiao](carrier:cainiao), il riferimento logistico di AliExpress. |

Sulla pagina di tracciamento di iMile scrivi il codice sotto «TYPE YOUR ORDER NUMBER»; la cronologia compare sotto «ORDER STATUS». Se iMile non conosce il codice, il riquadro resta vuoto, senza messaggi di errore. Se il codice non lo trovi, leggi [dove trovare il codice di tracking](guide:find-tracking-number) e poi chiedilo al negozio.

## Stati del tracking iMile: cosa vogliono dire

Se usi Peek in italiano, trovi in italiano le scansioni più comuni (qui seguite dall'inglese di iMile); le altre restano in inglese. Tra le parentesi 【】 c'è il nome di un centro iMile o il codice di un aeroporto: sul tuo pacco vedrai altri luoghi. Le righe più comuni, nell'ordine in cui arrivano:

| iMile scrive | Cosa vuol dire per te |
| --- | --- |
| `Ordine inviato, in attesa di ricezione.` (`Order submitted, pending to receive.`) | Il venditore ha creato la spedizione. iMile non ha ancora il pacco. |
| `Il tuo ordine è stato ritirato.` (`Your order has been picked up.`) | iMile l'ha ritirato dal mittente. |
| `Il volo è decollato.` (`【IST】The flight has taken off.`) | È partito in aereo; il codice è l'aeroporto di partenza. |
| `Volo arrivato - In attesa di sdoganamento.` (`【RUH】Flight Arrived - Waiting for customs clearance.`) | È atterrato e aspetta la dogana. |
| `In dogana` (`Clearance Processing`) | La dogana lo sta controllando. |
| `Il tuo ordine è stato ricevuto presso …` (`【Milan center】Your order has been received.`) | È arrivato al primo centro iMile nel paese di destinazione (nell'esempio, Milano). |
| `Il tuo ordine è stato spedito da …` (`Your order has been shipped from 【Milan center】.`) | È partito verso il centro successivo o la sede che consegna. |
| `Parcel is currently being processed.` | È nella sede che consegna nella tua zona. |
| `Il nostro addetto alle consegne è fuori per la consegna e ti raggiungerà a breve.` (`Our delivery associate is out for delivery.`) | È in consegna oggi. |
| `Utente non a casa` (`User not at home`) | Il tentativo non è riuscito: è il motivo indicato dal corriere. |
| `Tentativo di consegna terminato, restituire al magazzino della società logistica locale.` (`Delivery attempt finished,return to Local logistics company warehouse.`) | Dopo il tentativo fallito, il pacco torna in sede. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Dopo il tentativo fallito hai scelto di ritirare tu il pacco. Non si è ancora mosso. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Ti aspetta nel punto di ritiro indicato nella riga, all'indirizzo che riporta: ritiralo con il tuo codice. «Delivered» vuol dire consegnato a quel punto, non a te; Peek mostra «Pronto per il ritiro». |
| `【Contact Error】need to return.` | Il corriere non è riuscito a contattarti e parte il reso. |
| `Il tuo ordine è stato consegnato con successo.` (`Your order has been delivered successfully.`) | Consegnato. |
| `Consegna del pacco non riuscita; verrà reso al mittente.` (`Order delivery failed, returning to sender.`) | Sta tornando al mittente. |
| `Spedizione restituita all'origine.` (`【Milan Transit Center】Shipment returned to origin.`) | È di nuovo nelle mani del mittente. |

Sui pacchi europei la prima riga in inglese è `Order Submited.`: l'errore di battitura è di iMile, come in `Your order has assigned delivery drvier.`, cioè il corriere è assegnato ma il furgone non è ancora partito. `La spedizione è prevista per il giorno` (`Shipment is scheduled to`) seguito da una data tra parentesi quadre vuol dire che è stato fissato un giorno di consegna. `Scheduled Delivery`, tra un giro di consegna e la fine del tentativo o il giro successivo, riprogramma la consegna senza indicare il giorno: il pacco non si muove e Peek lascia lo stato com'era.

Altri motivi che il corriere può indicare, oltre a `Utente non a casa`: `wrong address`, indirizzo sbagliato (o, con il dettaglio di iMile tra parentesi, `Wrong Address(Insufficient address details)`: nell'indirizzo mancano dei dati), `switch off` (telefono spento), `Customer Wants to Change Location` (il cliente vuole un altro luogo), `Giro non ultimato` (`Route not completed`), `Traffico, Sciopero, Maltempo` (`Traffic, Strike, Bad weather`), una riga che inizia con «failed to schedule due to» e indica un motivo tra parentesi quadre, come «noanswer» (il corriere non è riuscito a concordare la consegna con te), e `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` (negozio o edificio chiuso, riproveranno). Anche `Lost order` («ordine smarrito») può comparire come motivo durante un giro di consegna: da solo non vuol dire che il pacco sia perso, guarda le scansioni successive. Per i pacchi fermi in dogana c'è la [guida alla dogana](guide:customs).

## Consegna iMile in Italia: tentativi, giacenza e ritiro

**Chi consegna.** Secondo la sua Carta dei servizi, iMile Italy opera «sull'intero territorio nazionale attraverso una rete operativa composta da hub logistici, magazzini e partner operativi». La sua informativa sulla privacy parla di «subappaltatori per la consegna dell'ultimo miglio» e di «corrieri professionisti». Nessuno dei due documenti fa nomi. Nelle cronologie lette da Peek, anche spedizionieri cinesi come [Techlink](carrier:techlink) e [Shouwu](carrier:shouwu) affidano a iMile la consegna in Italia: se il negozio ti ha dato il loro codice, il loro tracking riporta le righe di iMile, con i centri tra 【】.

**Tentativi.** La Carta prevede «di norma, fino a due tentativi di consegna, ove le circostanze operative lo consentano». Tra i casi che iMile gestisce elenca indirizzo incompleto, destinatario assente, consegna rifiutata e luogo di consegna non accessibile.

**Tempi.** Per il 2026 iMile si dà come obiettivo il primo tentativo entro 2 giorni lavorativi dalla presa in carico per almeno il 99% dei pacchi nell'Italia continentale, ed entro 3 giorni lavorativi per almeno il 96% in Sicilia, Sardegna e altre aree indicate da iMile. Sono obiettivi: la Carta dice che i tempi di consegna sono indicativi e non sono una garanzia.

**Giacenza e ritiro.** iMile «non dispone di sportelli, punti vendita o altri locali aperti al pubblico», e la sede legale non è un punto di assistenza. La Carta non parla di punti di ritiro né di quanti giorni resta in giacenza un pacco non consegnato: dice solo che le spedizioni non consegnabili si gestiscono secondo le sue procedure operative. Il resto lo raccontano le scansioni: il motivo del corriere, il ritorno in sede e poi un nuovo giro, `【Contact Error】need to return.` oppure, se hai scelto di ritirarlo tu, una riga con il punto di ritiro dove ti aspetta (vedi sopra). Vedi anche [consegna fallita](guide:missed-delivery).

**Avvisi e prova di consegna.** iMile manda notifiche via e-mail sullo stato della consegna «ove previste dal servizio» e raccoglie la prova di consegna «ove prevista»: firme, codici PIN o foto del luogo di consegna, secondo l'informativa sulla privacy. Sulla pagina di tracciamento puoi aprire la prova di consegna, confermando di essere la persona autorizzata.

**Niente pagamenti alla consegna.** La Carta dice che iMile non fa contrassegno e «non richiede ai destinatari alcun pagamento al momento della consegna». Tienilo a mente se ti arriva un SMS che chiede soldi per un pacco iMile: leggi la guida sugli [SMS truffa](guide:delivery-scam-texts).

**Imballo danneggiato.** Se l'imballo è chiaramente rovinato o manomesso, puoi rifiutare il pacco o accettarlo con riserva, indicando il problema. Poi fai reclamo quanto prima, con il numero di spedizione, una descrizione e, se le hai, le foto dell'imballo e del contenuto.

**Resi.** Se vuoi restituire l'acquisto, la Carta ti manda dal venditore: iMile trasporta i resi solo se l'ha concordato con il negozio.

## Pacco iMile fermo, smarrito o restituito

**Nessun tracking.** Finché c'è solo `Ordine inviato, in attesa di ricezione.`, il negozio ha creato l'etichetta ma forse non ha ancora consegnato il pacco. Chiedigli quando l'ha spedito.

**Fermo da giorni.** I pacchi dalla Cina restano spesso senza novità tra il volo, la dogana e il primo centro in Italia. Lo spieghiamo in [pacchi dalla Cina](guide:tracking-from-china) e in [tracking che non si aggiorna](guide:tracking-not-updating).

**Dogana e oneri.** Sugli acquisti online spediti da fuori UE, come dalla Cina, dal 1° novembre 2026 l'UE applica una tassa di gestione di 2 € per tipo di prodotto, qualunque sia il valore, oltre al dazio (3 € per tipo di prodotto sui pacchi fino a 150 €). iMile non dice come si pagano dazio, IVA e tassa sui suoi pacchi: se erano già compresi nel prezzo, lo sa il negozio. Cosa si paga e quando, nella [guida alla dogana](guide:customs).

**Consegnato ma non ce l'hai.** Guarda la prova di consegna sulla pagina di iMile, controlla cassetta, portineria e vicini, poi scrivi a iMile e al negozio. Altri consigli in [pacco consegnato ma non ricevuto](guide:delivered-not-received).

**Reclamo.** La Carta vale anche per chi riceve il pacco. Puoi fare reclamo per ritardo, mancata consegna, smarrimento, danni, consegna sbagliata, problemi di tracciamento o comportamento del corriere, per e-mail, con il modulo online o al telefono (contatti qui sotto). Indica il codice di spedizione. iMile risponde per iscritto entro 45 giorni dal reclamo completo.

**Conciliazione e AGCOM.** Se la risposta non ti soddisfa o non arriva entro 45 giorni, puoi chiedere la conciliazione: è gratuita, si fa con il modulo scaricabile dalla pagina Conciliazione di iMile e di norma si chiude entro 60 giorni. Se non porta a un accordo, puoi rivolgerti all'AGCOM entro 90 giorni dalla fine della conciliazione.

**Rimborso.** Il contratto di trasporto è tra iMile e il negozio, quindi il rimborso o un nuovo invio chiedili al venditore. Vedi [pacco smarrito](guide:lost-parcel) e, dopo `Consegna del pacco non riuscita; verrà reso al mittente.`, [pacco restituito al mittente](guide:returned-to-sender).

## iMile Italia: contatti e numero di telefono

Come li indicava iMile il 22 ottobre 2026:

- **Servizio Clienti**: 02 8126 0882 (dall'estero +39 02 8126 0882), dal lunedì al venerdì, dalle 9:00 alle 18:00, esclusi i festivi italiani. iMile non indica il costo della chiamata.
- **E-mail**: servizioclienti.it@imile.me.
- **Modulo online**: www.imile.com/IT-it/CustomerService/CustomerSupport. Chiede anche nome dell'azienda e numero di ordini giornalieri come campi obbligatori.
- **PEC per i reclami**: imileitaly@registerpec.it.
- **Chat iMile**: il pulsante in basso a destra su imile.com apre un assistente virtuale che risponde anche in italiano.

La Carta dice che iMile aiuta gli utenti fragili ad accedere alle informazioni e a presentare reclami, dove serve e dove è possibile. Per l'ordine in sé, il negozio di solito è più rapido.

## Tracking iMile con Peek

[Peek](/) riconosce subito i codici `IM0601…` come iMile. Per gli altri codici IM di 14 cifre, per quelli di 14 cifre che iniziano con 49 e per quelli di 13 cifre che iniziano con 6 o con 3, che usano anche altri corrieri, il formato da solo non basta: incollali lo stesso, Peek segue più di 5.500 corrieri. Quando lo aggiungi, Peek chiede ai corrieri che usano codici così, compreso iMile per quelli che iniziano con 49 e per quelli che iniziano con 6 e hanno la forma di una data, e mostra «iMile ha questo pacco.» quando iMile lo conosce. Se nessuno risponde ancora o esce il corriere sbagliato, scegli iMile con «Cambia». Funzionano anche i link della pagina di tracciamento di imile.com (`/track?waybillNo=`).

Peek mostra lo stato, la cronologia con il centro o la città di ogni scansione su una mappa e il paese di destinazione, con gli orari letti come ora locale di quel paese e mostrati nel fuso orario del tuo dispositivo. Se il pacco lascia la Cina con Cainiao per conto di iMile, Peek aggiunge in testa le scansioni precedenti di Cainiao: ritiro, smistamento, esportazione, volo e importazione.

Peek mostra come data prevista il giorno fissato dall'ultima riga `La spedizione è prevista per il giorno`, fino a un tentativo fallito, un problema, l'arrivo in un punto di ritiro, la consegna, un reso o una scansione successiva a quel giorno. Finché risponde il tracking di iMile, Peek controlla il pacco ogni ora, e fino a ogni 10 minuti mentre lo hai aperto o nel giorno di consegna con notifiche attive; il giorno in cui il pacco va in consegna, dalle 6.00 ora locale, quei 10 minuti diventano 2. Quando rispondono solo i servizi di tracciamento, controlla ogni ora, ogni 3 ore dopo un giorno senza novità e fino a ogni 15 minuti il giorno in cui il pacco va in consegna. Può avvisarti con «Ogni scansione», «Passaggi importanti» o «Solo la consegna». Dopo due giorni senza novità, o dopo 12 ore se il pacco è ancora su «Etichetta creata» o «Preso in carico», Peek controlla solo una volta all'ora, e ogni 6 ore dopo sette giorni senza novità su «Etichetta creata». Quando le notifiche del pacco sono disattivate e nessuno ha aperto Peek o il link del pacco da un'ora, Peek lo controlla ogni 6 ore, anche quando è in consegna. Non può contattare iMile o il negozio al posto tuo.

## Domande sul tracking iMile

### Dov'è il mio pacco iMile?

L'ultima scansione dice a che punto è, e il centro tra parentesi 【】 dove si trova. Con `Il nostro addetto alle consegne è fuori per la consegna e ti raggiungerà a breve.` dovrebbe arrivare oggi; se dopo compare un motivo del corriere, il tentativo non è riuscito.

### Chi consegna i pacchi iMile in Italia?

iMile Italy S.r.l., con una rete di hub, magazzini e partner operativi in tutta Italia. Le sue pagine non dicono quali partner, né se a suonare sarà un corriere iMile o un subappaltatore.

### Quanti tentativi di consegna fa iMile?

Di norma fino a due, se le circostanze lo permettono, secondo la Carta dei servizi. Dopo un tentativo fallito il pacco torna in sede; con `【Contact Error】need to return.` parte il reso.

### Come faccio un reclamo a iMile?

Scrivi a servizioclienti.it@imile.me, usa il modulo online o chiama lo 02 8126 0882, indicando il codice di spedizione. iMile risponde entro 45 giorni; poi puoi chiedere la conciliazione gratuita e, se non basta, rivolgerti all'AGCOM.

### iMile è affidabile?

È una società di consegne vera, nata a Dubai nel 2017, con una società italiana iscritta al Registro delle Imprese di Milano Monza Brianza Lodi e una Carta dei servizi adottata secondo le regole dell'AGCOM.

:::sources
- [iMile: Home page (Italia)](https://www.imile.com/IT-it) – fondata a Dubai nel 2017
- [iMile: Carta del servizio](https://www.imile.com/IT-it/service-charter) – rete con partner operativi, fino a due tentativi, obiettivi 2026, imballo danneggiato, notifiche, POD, nessun contrassegno, resi, reclami, 45 giorni, conciliazione, AGCOM, utenti fragili, sportelli, contatti e orari
- [iMile: Informativa sulla privacy (Italia)](https://www.imile.com/IT-it/PrivacyPolicy) – subappaltatori dell'ultimo miglio, prova di consegna
- [iMile: Nota legale (Italia)](https://www.imile.com/IT-it/LegalNotice) – iMile Italy S.r.l., sede legale senza servizio pacchi, Registro delle Imprese, PEC
- [iMile: Panoramica del processo](https://www.imile.com/IT-it/dispute-resolution/resolutionprocess) – fasi del reclamo, 45, 60 e 90 giorni
- [iMile: Conciliazione](https://www.imile.com/IT-it/dispute-resolution/conciliation) – modulo di domanda
- [iMile: Vai ad AGCOM](https://www.imile.com/IT-it/dispute-resolution/agcom) – ricorso all'AGCOM entro 90 giorni
- [iMile: Sedi degli uffici](https://www.imile.com/IT-it/CustomerService/OfficeLocations) – telefono ed e-mail per l'Italia
- [iMile: Assistenza clienti](https://www.imile.com/IT-it/CustomerService/CustomerSupport) – modulo online e i suoi campi
- [iMile: Track Your Shipment](https://www.imile.com/en/track) – pagina di tracciamento, riquadro vuoto, vista della prova di consegna
- [iMile: iMile Chat](https://help.imile.com/) – assistente virtuale in italiano
- [Commissione europea: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tassa di gestione di 2 € dal 1° novembre 2026, dazio di 3 € per voce fino a 150 €
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formati dei codici, stati, cosa mostra Peek, righe di iMile nei tracking di Techlink e Shouwu
:::
