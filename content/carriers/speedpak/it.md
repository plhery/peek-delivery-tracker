---
title: SpeedPAK tracking: pacchi eBay, stati e chi consegna
description: Tracking SpeedPAK per i pacchi eBay: com'è fatto il numero di 28 caratteri, cosa vogliono dire gli stati in inglese e a chi chiedere se il pacco si ferma.
slug: speedpak-tracking
published: 2026-10-11
updated: 2026-12-25
---

SpeedPAK è il servizio di spedizione di eBay per gli ordini dall'estero, gestito con la società di logistica Orange Connex e pensato per i pacchi che partono dalla Cina. Il numero ha 28 caratteri e comincia con ES, EE o EX: inseriscilo sulla pagina di tracciamento di Orange Connex, [orangeconnex.com/tracking](https://www.orangeconnex.com/tracking), oppure incollalo nel box qui sopra. Su eBay lo trovi come link accanto all'oggetto, in «Cronologia acquisti».

## Numero di tracking SpeedPAK: com'è fatto

Tutti i numeri SpeedPAK letti sul tracking di Orange Connex avevano 28 lettere e cifre e cominciavano con ES, EE o EX. Ecco due esempi inventati e un numero che non è SpeedPAK:

| Numero | Che cos'è |
| --- | --- |
| `ES0000000000000000000000000N` | ES e 13 cifre, poi 13 lettere o cifre: SpeedPAK. |
| `EE1234567890123456789012345X` | EE e 13 cifre, poi 13 lettere o cifre: anche questo è SpeedPAK. |
| `EE123456789CN` | Due lettere, nove cifre, due lettere: un numero postale internazionale, non SpeedPAK. |

Le pagine di eBay per i venditori parlano anche di numeri SpeedPAK che cominciano con EX o EM. Peek traccia come SpeedPAK un numero EX di 28 caratteri: nei numeri letti finora, [DHL Express](carrier:dhl-express) ha portato il pacco per tutto il tragitto. I numeri EM non li traccia presso SpeedPAK, ma incollali lo stesso: Peek chiede a servizi di tracking.

**Dove trovarlo.** In «Cronologia acquisti» eBay mostra «il codice della spedizione dell'oggetto sotto forma di link accanto all'oggetto». Se hai comprato senza account, apri l'e-mail «Ordine confermato», poi «Vedi i dettagli dell'ordine» e «Mostra i dettagli della spedizione». Se il numero non c'è, eBay ti dice di contattare il venditore e chiedergli di caricarlo. Gli altri posti dove cercarlo sono in [dove si trova il codice tracking](guide:find-tracking-number).

**Un secondo numero, più avanti.** Quando il pacco arriva nel tuo Paese, la cronologia di SpeedPAK spesso nomina il corriere che lo consegna e ne riporta il numero. Quel numero si segue sul sito di quel corriere.

## Tracciamento SpeedPAK: cosa significano gli stati

Il tracking di Orange Connex è solo in inglese o in cinese: non esiste una versione italiana. Se la pagina si apre in cinese, cambia lingua con il selettore della pagina. Le righe principali, nell'ordine in cui le incontra un pacco:

| SpeedPAK scrive | Cosa vuol dire per te |
| --- | --- |
| `Shipment Data Received` | Il venditore ha creato l'etichetta. SpeedPAK ha i dati, non ancora il pacco. |
| `Package Received` | Ritirato dal venditore. |
| `Arrived at Regional Distribution Center` | In un centro di smistamento, di solito ancora in Cina. |
| `Export Customs Declaration Completed` | Sdoganato per lasciare il Paese di partenza. |
| `Departed from Origin Country` | Il volo è partito. |
| `Arrived at Destination Hub` | Atterrato nel tuo Paese, prima della dogana. |
| `Import Customs Clearance Completed` | Ha superato la dogana del tuo Paese. |
| `Destination DC arrival` | In un deposito di consegna nel tuo Paese. |
| `Out for delivery` | In consegna oggi. |
| `Delivered` | Consegnato. |

Alcune righe cambiano da un pacco all'altro: `Arrived at destination country` e `The consignment has arrived in the country of destination` vogliono dire lo stesso di `Arrived at Destination Hub`. `Shipment Picked Up (A-SCAN)` segna il ritiro: è la prima scansione fisica del pacco.

Una riga come `LM Carrier: [carrier] , LM tracking No.: [number]` è il passaggio di consegne: LM sta per «last mile», l'ultimo tratto, e la riga nomina il corriere che porta il pacco fino a te, con il suo numero. Dopo, la cronologia riprende le scansioni di quel corriere con le sue parole, per esempio `The item is received by PostNL`. Sulla linea internazionale di PostNL seguono i passaggi della posta del Paese di destinazione, in inglese: `Item is cleared by customs` (la dogana l'ha sdoganato) e `Arrival at Delivery Post Office` (all'ufficio postale che lo consegna), su Peek entrambe «In transito», poi, dopo una mancata consegna, `The item is being held, addressee being notified`: l'invio ti aspetta in quell'ufficio e ti avvisano di ritirarlo («Pronto per il ritiro»). Qualche riga resta in cinese anche nella versione inglese: `货物运输中` vuol dire solo «merce in transito». `Delivered. (Recipient's front door)` dice dove è stato lasciato il pacco, qui davanti alla porta.

Il tracking può restare fermo per qualche giorno su `Arrived at Destination Hub` o su una riga della dogana, prima che il corriere locale lo scansioni. Cosa succede al confine lo spiega [pacco fermo in dogana](guide:customs).

## SpeedPAK: chi consegna in Italia

SpeedPAK non consegna direttamente: la sua cronologia nomina il corriere che prende il pacco nel Paese di arrivo. Nelle cronologie lette per questa pagina, i pacchi diretti in Svizzera e in Portogallo li ha presi PostNL (scritto «NL Post»); negli Stati Uniti USPS, UniUni e DHL eCommerce.

Nessuna pagina di eBay o di Orange Connex dice quale corriere consegna i pacchi SpeedPAK in Italia. Non tirare a indovinare: aspetta la riga `LM Carrier` o chiedi al venditore.

SpeedPAK e Orange Connex non pubblicano regole per chi riceve su tentativi di consegna, avvisi, punti di ritiro, locker o giorni di giacenza. Valgono quelle del corriere che consegna: quando hai il suo nome e il suo numero, guarda il suo sito per spostare la consegna o sapere dove ti aspetta il pacco.

Alcuni pacchi SpeedPAK sono tracciati solo per una parte del viaggio. Orange Connex dice che con il servizio Economy è disponibile un tracking «a metà strada» («half way tracking information»), e per la sua fascia europea più ampia eBay indica un tracking «From pickup to destination country only», cioè dal ritiro fino al Paese di destinazione. In quei casi la cronologia può fermarsi all'atterraggio.

**Tempi di consegna.** La tabella di eBay per i venditori indica da 8 a 12 giorni verso 17 Paesi europei, tra cui Italia e Svizzera, con tracking dall'inizio alla fine, e da 10 a 15 giorni per la fascia europea più ampia, che comprende anch'essa l'Italia. Orange Connex dà al servizio Standard da 8 a 12 giorni lavorativi. Sono tempi indicativi, non una data per il tuo ordine.

## Tracking SpeedPAK fermo o pacco non arrivato

**Nessun aggiornamento.** Orange Connex chiede a chi compra di contattare il venditore per verificare che abbia spedito, e di scrivergli se non c'è movimento da più di cinque giorni. Vedi anche [perché il tracking non si aggiorna](guide:tracking-not-updating). Le scadenze di eBay sono in [tracciare un ordine eBay](guide:ebay-orders).

**In ritardo o perso.** eBay.it: «Dalla data di consegna prevista, hai 30 giorni di tempo per informare il venditore di non aver ricevuto l'oggetto.» Il venditore ha poi 3 giorni lavorativi per aggiornarti sulla consegna; se non risponde o non risolve, puoi chiedere a eBay di intervenire, al massimo 21 giorni lavorativi dopo la segnalazione; eBay di solito risponde entro 48 ore.

**Il numero non funziona.** Se Orange Connex risponde `No record found. Please confirm that you have typed correct tracking No. and try again.`, il numero non è registrato o è scritto male: ricontrollalo, poi chiedi al venditore.

La pagina dei reclami di Orange Connex è per i venditori, non per chi riceve: reclami e rimborsi passano dal venditore e da eBay.

## SpeedPAK contatti: servizio clienti per l'Italia

Al 12 ottobre 2026 né eBay né Orange Connex indicano un contatto SpeedPAK per chi riceve in Italia o in Svizzera. Orange Connex stessa chiede a chi compra di scrivere al venditore, tramite eBay o la piattaforma su cui ha ordinato.

Il servizio clienti di Orange Connex, come lo elenca il suo sito in inglese:

- **Telefono**: 400 126 0008 (Cina continentale), 852 30183458 (Hong Kong).
- **Orari**: da lunedì a sabato, dalle 9:00 alle 18:00; chiuso la domenica e nei giorni festivi.
- **E-mail**: CS@orangeconnex.com.

eBay riporta la stessa e-mail con gli orari nel fuso della Cina, su una pagina per i venditori. Quando compare il corriere che consegna, è il suo servizio clienti che può intervenire su una consegna mancata.

## Tracciare un pacco SpeedPAK con Peek

[Peek](/) riconosce subito un numero ES, EE o EX di 28 caratteri, perché nessun altro corriere usa quella forma. Puoi incollare anche i link di orangeconnex.com o orangeconnex.cn con il numero dentro. Mostra lo stato, la cronologia con città e Paese di ogni scansione, il Paese di destinazione, l'ora della consegna e il corriere che consegna con il suo numero. SpeedPAK non dà una data di consegna prevista né un punto di ritiro, quindi Peek non può mostrarli.

Quando SpeedPAK nomina il corriere che consegna, Peek può chiedere anche a lui e passare alle sue scansioni appena mostra progressi più recenti. Il pacco resta sotto il numero che hai aggiunto, la sua pagina dice «Consegna con» e il nome del corriere, ed elenca il numero di quel corriere con un link al suo tracking. Finché Peek trova il pacco solo annunciato a quel corriere, senza una sua scansione, la pagina dice invece «Annunciato a …, non ancora ricevuto». Dipende da cosa pubblica SpeedPAK, quindi non succede per ogni pacco.

Finché tieni aperto il pacco o, nel giorno di consegna, hai le notifiche attive, Peek controlla fino a ogni 10 minuti (fino a ogni 2 quando il pacco è in consegna: il giorno stesso, dalle 6.00 ora locale e finché risponde il tracking di SpeedPAK; tramite i soli servizi di tracciamento: ogni ora, ogni 3 ore dopo una giornata senza novità e fino a ogni 15 minuti il giorno della consegna a pacco aperto o con notifiche attive), altrimenti ogni ora. Nel giorno della consegna, dopo qualche ora senza novità, Peek controlla meno spesso. Mette ogni scansione su una mappa e può mandarti notifiche: per ogni scansione, solo per i passaggi importanti o «Solo la consegna». Se la consegna passa a un altro corriere, Peek segue il ritmo di quello che consegna il pacco. Dopo due giorni senza novità, o dopo 12 ore se il pacco è ancora su «Etichetta creata» o «Preso in carico», Peek controlla solo una volta all'ora, e ogni 6 ore dopo sette giorni su «Etichetta creata», a meno che non sia atteso quel giorno. Quando le notifiche del pacco sono disattivate e nessuno ha aperto Peek o il link del pacco da un'ora, Peek lo controlla ogni 6 ore, anche quando è in consegna. Non può contattare SpeedPAK o il venditore, né aprire una richiesta al posto tuo.

## Domande sul tracking SpeedPAK

### SpeedPAK che corriere è?

Non è un corriere che consegna, ma un servizio di spedizione di eBay gestito da Orange Connex, pensato per i pacchi dalla Cina. Nel tuo Paese il pacco lo porta un corriere locale, che la riga `LM Carrier` nomina quando SpeedPAK lo pubblica.

### SpeedPAK è DHL o FedEx?

Nessuno dei due, in generale: eBay nomina [DHL](carrier:dhl-express) e [FedEx](carrier:fedex) solo per SpeedPAK da altri Paesi di partenza, come gli Emirati Arabi Uniti e la Malesia (per la Bulgaria solo DHL). Per un pacco dalla Cina il corriere locale lo scopri dalla riga `LM Carrier`.

### Poste Italiane consegna i pacchi SpeedPAK?

Nessuna pagina ufficiale lo dice. Il corriere che consegna il tuo pacco compare nella riga `LM Carrier` del tracking, quando SpeedPAK lo pubblica.

### Perché il tracking SpeedPAK è in cinese?

La pagina di Orange Connex esiste solo in inglese e in cinese. Un link con il tuo numero può aprirsi in cinese, a seconda della lingua del browser e della tua ultima visita; se apri direttamente orangeconnex.com/tracking, parte in inglese. Cambia lingua sulla pagina; qualche riga resta comunque in cinese.

:::sources
- [Orange Connex: Tracking For SpeedPAK](https://www.orangeconnex.com/tracking) – FAQ, livelli di servizio, tracking Economy, lingue, contatti e orari, diciture degli stati, corrieri dell'ultimo tratto, messaggio di numero non trovato
- [eBay.it: Controllare lo stato della spedizione dell'oggetto](https://www.ebay.it/help/buying/shipping-delivery/tracciare-oggetto?id=4027) – Cronologia acquisti, ordini senza account, numero mancante
- [eBay.it: Ottieni aiuto per un oggetto che non è arrivato](https://www.ebay.it/help/buying/returns-items-not-received-refunds-buyers/ottieni-aiuto-per-un-oggetto-che-non-arrivato?id=4042) – 30 giorni, 3 giorni lavorativi, intervento di eBay
- [Orange Connex Logistics DE: Tracking](https://globalshipping.orangeconnex.de/tracking) – contattare il venditore, cinque giorni senza movimento, ritardi nel trasferimento locale
- [Orange Connex Logistics DE: Hilfecenter](https://globalshipping.orangeconnex.de/helpPage) – chi compra chiede al venditore
- [Orange Connex: Claims](https://help.orangeconnex.com/helpCentre/claims.html) – i reclami sono per i venditori
- [eBay: SpeedPAK shipping services](https://export.ebay.com/sea-en/speedpak/speedpak-shipping-services/) – servizio dalla Cina, tempi, elenchi dei Paesi, contatto come lo riporta eBay
- [eBay: eBay SpeedPAK](https://export.ebay.com/en/services-tools/ebay-speedpak/) – accordo con Orange Connex, numeri EX, EM ed EE, partenze via DHL e FedEx
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – cosa legge e mostra Peek, numeri EX con DHL Express
:::
