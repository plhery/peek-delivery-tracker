---
title: Yanwen tracking: numero, stati e chi consegna in Italia
description: Tracking Yanwen dalla Cina in Italia: codici BYS e YP, significato degli stati in inglese, codice Last Mile del corriere italiano, dogana UE e chi contattare.
slug: yanwen-tracking
published: 2026-10-11
updated: 2026-11-27
---

Yanwen è un'azienda di logistica cinese fondata a Pechino nel 1998 che spedisce ordini online dalla Cina e li affida a un corriere locale in Italia per la consegna finale. Inserisci il numero Yanwen (per esempio `BYS…` o `…YP`) o quello del corriere locale su [track.yw56.com.cn](https://track.yw56.com.cn/en/index) oppure incollalo nel box qui sopra. Sotto: traduzione degli stati in inglese (inclusi `Tendered for Delivery` e `Batch delivery to carrier`), come trovare il numero *Last Mile* in Italia e chi contattare se il pacco si ferma.

## Numero di tracciamento Yanwen: com'è fatto

Yanwen non pubblica numeri di esempio né pagine di aiuto per chi riceve. Queste sono le forme dei numeri Yanwen, con cifre inventate, e alcune che gli somigliano:

| Numero | Di chi è |
| --- | --- |
| `BYS123456789` | BYS e 9 cifre: Yanwen. |
| `UL000000005YP` | Due lettere, 9 cifre e YP: Yanwen. Spesso inizia con UL o UK. |
| `YWABC123456789012` | YW, tre lettere e 12 cifre: il numero dell'ultimo miglio di un pacco consegnato negli Stati Uniti. |
| `RR000000005CN` | Stessa forma postale, ma finisce con CN: è di [China Post](carrier:china-post), non di Yanwen. |
| `YT1234567890123456` | Non è Yanwen ma [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Non è Yanwen ma [Cainiao](carrier:cainiao), la rete logistica di AliExpress. |

Un numero postale di Yanwen finisce sempre con YP: con un'altra sigla finale è di un'altra posta. Sulla pagina dei risultati Yanwen mostra due numeri: «Tracking Number», il suo, e «Last Mile Tracking», quello del corriere che consegna in Italia. Se il negozio ti ha dato quel numero locale, il sito di Yanwen risponde anche a quello. Se non trovi nessun numero, chiedilo al negozio.

Il sito di Yanwen accetta fino a 100 numeri alla volta, ma la ricerca in autonomia copre solo le spedizioni dell'ultimo anno. I prodotti di China Post non li traccia.

## Yanwen tracking: cosa significano gli stati

Il sito di tracciamento di Yanwen esiste solo in inglese e in cinese, e le righe delle scansioni di Yanwen restano in inglese in tutte e due le versioni: una versione italiana non c'è. Ecco le righe che vedi più spesso, nell'ordine in cui le incontra un pacco diretto in Italia:

| Riga del tracking | Cosa vuol dire per te |
| --- | --- |
| `Order processed by shipper` | Il venditore ha prenotato la spedizione. Yanwen non ha ancora il pacco. |
| `Yanwen Pickup Scan` | Yanwen ha preso il pacco in Cina. |
| `Yanwen facility - Outbound` | Il pacco è uscito dal centro di smistamento di Yanwen. |
| `Tendered for Delivery` | Affidato al trasporto verso l'estero, pochi minuti dopo l'uscita dal centro di smistamento di Yanwen e prima della dogana di esportazione. Nonostante le parole, non è ancora la consegna. |
| `International shipment release - Export` | La dogana cinese ha chiuso l'esportazione. |
| `Port of departure - Departure` | Consegnato alla compagnia aerea e partito. |
| `Port of destination - Arrival` | Arrivato nel tuo Paese o lì vicino. |
| `International shipment release - Import` | La dogana di arrivo ha sbloccato il pacco. |
| `Batch delivery to carrier` | Passato al corriere locale: da qui seguono le sue scansioni. |
| `Received.` | Il corriere italiano l'ha ricevuto in un suo deposito. |
| `Shipment out for delivery.` | Il pacco è in consegna. |
| `<User not at home>` | Un tentativo di consegna non è riuscito: non eri in casa. |
| `Delivered.` | Consegnato, nelle parole del corriere italiano. |

`Order Submited.` (scritto così, con l'errore) e `Waybill Generated` valgono come la prima riga: esiste solo l'etichetta, e il pacco può essere ancora dal venditore. `Shipping Order Created.` è l'avviso d'ordine di un partner: Peek lascia lo stato che il pacco aveva già. `Pick up by local carrier at destination port` vuol dire lo stesso di `Batch delivery to carrier`. Poi arrivano le righe del corriere locale. Uno scrive in maiuscolo, senza il suo nome: `ARRIVE TRANSITHUB` (il suo centro di transito), `TASK ASSIGNED` (l'incarico di consegna) e `ORDER SORTED` (lo smistamento), tutte «In transito» su Peek. In Italia, `First parcel scan along Poste Italiane’s logistic network` è la prima scansione di Poste Italiane dopo il passaggio da Yanwen, non un nuovo ritiro («In transito»). La riga di DHL `The recipient has selected a Packstation as the new delivery address.` può comparire quando il pacco è ancora in Cina: registra solo che hai scelto una Packstation DHL come nuovo indirizzo di consegna, quindi Peek lascia lo stato che il pacco aveva già e non le associa nessun luogo.

Dopo il passaggio, le righe sono quelle del corriere locale. Nei pacchi arrivati in Italia erano in inglese, con davanti il deposito tra parentesi quadre larghe, per esempio «【Milan center】Received.» o «【dalla sede operativa di TORINO (TO)】Delivered.». Oltre a quelle della tabella si vedono `Arrived.`, `Shipment dispatched.`, `<wrong address>` (l'indirizzo non va bene) e `Back To DS.`, cioè il pacco è tornato al deposito di consegna dopo un tentativo fallito.

Alcuni pacchi passano a China Post dopo `Yanwen facility - Outbound`. Yanwen mostra allora le scansioni di China Post in cinese, spiegate nella pagina di [China Post](carrier:china-post); `中国邮政已收取邮件` è questo passaggio. `【…】退回，备注:安检退回` vuol dire che il controllo di sicurezza di un centro di smistamento ha respinto il pacco, e il centro risolve il problema prima di rispedirlo: non torna al venditore. Peek lo mostra come «Problema segnalato».

Sopra le scansioni Yanwen mette ogni pacco in una categoria. `Info_Received` è la fase dell'etichetta. `In_Transportation` copre tutto, dal volo alla dogana fino al corriere locale. `End_of_Tracking` vuol dire che Yanwen ha smesso di seguire il pacco: non dice dove si trova, e non è né una consegna né una perdita. `Not_Found`, con la riga `No information was found`, vuol dire che Yanwen non ha niente con quel numero. Nella riga di un pacco consegnato compaiono i giorni impiegati, per esempio «Delivered（7d）».

## Yanwen in Italia: corriere, tentativi e ritiro

Yanwen non consegna da sé in Europa: dice di lavorare «with local carriers», con corrieri locali, per l'ultimo miglio. Quando nomina il corriere, la pagina dei risultati mostra un riquadro con «Distributor», «Distributor Website» e «Contact Number». Nei pacchi verso l'Italia visti sul sito di Yanwen il riquadro era vuoto: il corriere non era nominato, ma aveva depositi a Milano, Roma e Torino. Il numero locale di quei pacchi aveva 13 cifre. In Australia, invece, Yanwen affida i pacchi in blocco a J&T Express Australia al porto di arrivo: le scansioni di J&T compaiono poi nella cronologia di Yanwen, e Peek mostra il ritiro di J&T come «In transito».

Tentativi, avvisi, giacenza e nuova consegna seguono le regole del corriere locale: Yanwen non ne pubblica nessuna. In un pacco consegnato in Italia si sono visti due `<User not at home>`, un `<wrong address>` e un `Back To DS.` prima della consegna, quindi il corriere riprova. La categoria `Available_For_Pick_Up` vuol dire che il pacco ti aspetta in un punto di ritiro; `Undelivered` che la consegna non è riuscita.

Nella pagina dei risultati, ogni scansione mostra il suo fuso orario GMT. Per il Ticino Yanwen non indica quale corriere consegni.

## Pacco Yanwen fermo, perso o tornato indietro

**Ancora nessun movimento.** Finché il pacco resta in `Info_Received`, il venditore ha creato l'etichetta ma forse non l'ha ancora consegnato a Yanwen. Chiedi al negozio quando l'ha spedito.

**Fermo per giorni.** Una volta passato al corriere locale, conta il suo tracking: guarda il numero «Last Mile Tracking». Perché il tracking si blocca, e quando preoccuparsi, lo spiega [perché il tracking non si aggiorna](guide:tracking-not-updating). Per i pacchi dalla Cina in generale, dogana compresa, c'è [tracciare un pacco dalla Cina](guide:tracking-from-china).

**Fermo in dogana.** Sulla linea di Yanwen per l'UE, secondo la sua scheda, tutte le imposte e i dazi sono a carico del mittente, cioè del venditore. Dal 1° luglio 2026 questi acquisti online pagano 3 € di dazio per voce fino a 150 €, e dal 1° novembre 2026 l'UE aggiunge una tassa di gestione di 2 € per voce, a qualunque valore. Le schede di Yanwen non dicono chi paga i 2 €. In Svizzera non valgono né l'uno né l'altra. Se ti chiedono di pagare, verifica con il negozio e leggi la [guida alla dogana](guide:customs).

**Consegnato ma non c'è.** La consegna l'ha fatta il corriere locale, quindi parti da lui e poi dal negozio. Se il sito del corriere dà il pacco per consegnato, Yanwen aiuta il negozio a cercarlo, ma non lo risarcisce. Vedi [pacco consegnato ma non ricevuto](guide:delivered-not-received).

**Perso, danneggiato o tornato indietro.** Yanwen non pubblica per chi riceve né una procedura di reclamo né scadenze né rimborsi. I suoi siti sono per i venditori, e il contratto con Yanwen ce l'ha il negozio o il marketplace: chiedi a loro un rimborso o un nuovo invio. Avvisali presto: il negozio può aprire una ricerca da 10 giorni dopo la spedizione, non più dopo 60. Se il pacco non si riesce a consegnare nel Paese di destinazione e il negozio non chiede una nuova consegna, di norma viene distrutto. `Exception` e `Returned` sono le categorie di Yanwen per questi casi.

**Spedizioni vecchie.** Dopo un anno le spedizioni escono dalla ricerca in autonomia; secondo un avviso di Yanwen, al telefono un operatore può ancora cercarle.

## Yanwen contatti: telefono ed e-mail

Yanwen indica questi canali:

- **Telefono**: 400-108-5656, dal lunedì al sabato, dalle 9:00 alle 18:00, secondo la pagina contatti in cinese. È un numero di servizio cinese: Yanwen non dice se si può chiamare dall'estero né in che lingue risponde.
- **E-mail**: marketing@yw56.com.cn, l'unico indirizzo sul sito in inglese. Yanwen non lo presenta come indirizzo di assistenza.
- **Altri canali**: una chat in basso a destra su yw56.com.cn, un portale clienti e un account WeChat, tutti in cinese e pensati per i venditori.

Yanwen non pubblica nessun contatto per l'Italia o la Svizzera. Per l'ordine è più rapido il negozio o il marketplace; per la consegna, il corriere e il numero indicati nel riquadro della pagina dei risultati, quando ci sono.

## Tracciare un pacco Yanwen con Peek

[Peek](/) riconosce subito i numeri BYS, quelli che finiscono con YP e i numeri YW degli Stati Uniti. Un numero YP con la cifra di controllo sbagliata non viene riconosciuto come Yanwen: scegli Yanwen con «Cambia». Un link di track.yw56.com.cn con `nums=` viene letto come Yanwen qualunque numero contenga, anche il numero di 13 cifre del corriere italiano, che digitato da solo Peek non collega a nessun corriere italiano.

Mostra lo stato, la cronologia con la città o la regione di ogni scansione su una mappa, l'ora della consegna, il Paese di destinazione e il corriere locale con il suo numero («Consegna con» quel corriere, oppure «Annunciato a …, non ancora ricevuto» finché Peek trova il pacco solo annunciato a lui, senza una sua scansione). Quando Yanwen nomina un corriere locale che Peek conosce e il numero gli corrisponde, Peek chiede a quel corriere e passa a lui quando mostra novità più recenti. Yanwen non dà una data di consegna prevista; Peek non mostra punti di ritiro e scarta riferimenti d'ordine, contatti e CAP.

Gli orari sono letti nel fuso GMT di Yanwen e mostrati nel fuso orario del tuo dispositivo, e le scansioni ripetute vengono tolte. `Delivered` e `Out for delivery` compaiono con parole italiane; le altre righe restano come sono scritte, compreso `Delivered.` del corriere italiano. Finché tieni aperto il pacco, o nel giorno di consegna con le notifiche attive, il tracking viene controllato fino a ogni 10 minuti e fino a ogni 2 quando il pacco è in consegna, ma solo in quel giorno, dalle 6 del mattino, ora locale, e finché risponde il tracking di Yanwen; altrimenti ogni ora. Tramite i soli servizi di tracciamento, ogni ora, ogni 3 ore dopo un giorno fermo e fino a ogni 15 minuti il giorno di consegna alle stesse condizioni. Se la consegna passa a un altro corriere, Peek segue il ritmo proprio di quel corriere. Puoi ricevere notifiche: per ogni scansione, solo per i passaggi importanti o «Solo la consegna». Dopo due giorni senza novità, o dopo 12 ore se il pacco è ancora su «Etichetta creata» o «Preso in carico», Peek controlla solo una volta all'ora, e ogni 6 ore dopo sette giorni senza novità su «Etichetta creata». Quando le notifiche del pacco sono disattivate e nessuno ha aperto Peek o il link del pacco da un'ora, Peek lo controlla ogni 6 ore, anche quando è in consegna. Peek non può contattare Yanwen o il negozio al posto tuo.

## Domande sul tracking Yanwen

### Yanwen che corriere è?

È un'azienda di logistica fondata a Pechino nel 1998 che gestisce le spedizioni internazionali dalla Cina per venditori online (fornitore raccomandato di AliExpress ed eBay dal 2015, secondo il proprio profilo). I suoi numeri iniziano con `BYS` o finiscono con `YP`; quelli che iniziano con `YW` sono dell'ultimo miglio negli Stati Uniti.

### Chi consegna i pacchi Yanwen in Italia (e Poste Italiane li consegna)?

Un corriere locale: Yanwen non consegna in proprio in Europa e nessuna sua pagina nomina Poste Italiane. Nei pacchi diretti in Italia visti su track.yw56.com.cn il riquadro «Distributor» era vuoto e le scansioni mostravano depositi a Milano, Roma e Torino; controlla il numero «Last Mile Tracking» o chiedi al venditore.

### Cosa significano «Tendered for Delivery» e «End_of_Tracking» su Yanwen?

`Tendered for Delivery` compare già in Cina prima della dogana d'esportazione: non significa che il pacco è in consegna a casa tua. `End_of_Tracking` vuol dire soltanto che Yanwen ha smesso di aggiornare quel numero, non che il pacco sia consegnato o perso.

### Quali sono i tempi di consegna di Yanwen verso l'Italia?

Yanwen non pubblica tempi di consegna per i destinatari: fa fede la stima indicata dal negozio o marketplace sull'ordine. A consegna avvenuta, il sito di Yanwen mostra il numero totale di giorni impiegati (per esempio `Delivered（7d）`).

### Yanwen ha un numero verde o un'assistenza in Italia?

No. L'unico telefono pubblicato è il numero cinese 400-108-5656 (lunedì–sabato 9:00–18:00), senza contatti dedicati per Italia o Svizzera. Per ritardi, smarrimenti o rimborsi contatta il negozio (che può aprire una ricerca tra 10 e 60 giorni dalla spedizione).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – sito di tracciamento, lingue, numeri, categorie, riquadro del corriere, scansioni in Italia, telefono
- [Yanwen: 燕文追踪 (tracking, in cinese)](https://track.yw56.com.cn/) – scansioni in inglese, prodotti China Post non tracciati
- [Yanwen: YANWEN EXPRESS, home page](https://www.yw56.com.cn/en/) – azienda, Pechino 1998, ultimo miglio con corrieri locali, telefono, e-mail
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress ed eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – telefono, e-mail
- [Yanwen: 联系我们 (contatti)](https://www.yw56.com.cn/webfile/联系我们/) – orari del telefono
- [Yanwen: 燕文TemuY2欧盟快线 (scheda della linea UE, in cinese)](https://www.yw56.com.cn/cn/wishDetail.html?productCode=1938&productName=燕文TemuY2欧盟快线-普货) – imposte e dazi a carico del mittente, ricerca da 10 a 60 giorni, consegnato per il corriere: aiuto senza risarcimento, distruzione senza nuova consegna
- [Commissione europea: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – dazio di 3 € per voce fino a 150 € dal 1° luglio 2026, tassa di gestione di 2 € dal 1° novembre 2026
- [Commissione europea: Customs Guidance on EUR 3 customs duty](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per voce come i 3 €, a qualunque valore
- [Yanwen: 关于官方快件查询入口及服务的通告 (canali ufficiali di tracciamento)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 numeri, limite di un anno, ricerca al telefono, chat, portale, WeChat
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – cosa legge e mostra Peek, scansioni di J&T Express Australia dopo il passaggio, avviso di DHL sulla Packstation, scansioni di un corriere in maiuscolo, prima scansione di Poste Italiane
:::
