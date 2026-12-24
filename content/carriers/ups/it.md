---
title: UPS tracking: numero, stati del pacco e consegna
description: Tracking UPS e consegne in Italia: codice 1Z, cosa significano Exception e gli altri stati, UPS Access Point, dazi doganali e diritti per pacchi persi o tardi.
slug: ups-tracking
published: 2026-10-13
updated: 2026-12-25
---

Per seguire le consegne dei corrieri UPS (United Parcel Service), incolla il codice di tracciamento — di solito 18 caratteri che iniziano con `1Z` — o un link di `ups.com` nel box qui sopra, oppure controlla direttamente su `ups.com`. Qui trovi il significato degli stati come `Exception`, come funzionano gli UPS Access Point, i dazi doganali e i tuoi diritti in caso di ritardo o smarrimento.

## Numero di tracking UPS: dove si trova e com'è fatto

Il numero te lo dà il negozio che spedisce il pacco, di solito nell'e-mail di spedizione o nella pagina dell'ordine. Lo contiene anche un link di tracciamento di ups.com, dopo `tracknum=`. Non trovi niente? Leggi [dove si trova il codice tracking e come fare senza](guide:find-tracking-number).

| Numero (inventato) | Che cos'è |
| --- | --- |
| `1Z1234567812345674` | Il numero di collo UPS: `1Z` seguito da 16 lettere e cifre, 18 caratteri in tutto. L'ultima è una cifra di controllo, calcolata sui 15 caratteri che la precedono. |

## Stati del tracking UPS: cosa vuol dire «Exception»

La pagina di tracking di UPS in inglese mostra una barra di avanzamento (`Label Created`, `We Have Your Package`, `On the Way`, `Out for Delivery`, `Delivered`) e, sotto, le scansioni. Peek le legge in inglese e, sopra, mostra lo stato in italiano. Ecco le principali, più o meno nell'ordine in cui un pacco le incontra:

| UPS scrive | Peek mostra | Cosa vuol dire per te |
| --- | --- | --- |
| `Shipper created a label, UPS has not received the package yet.` | Etichetta creata | Il mittente ha creato l'etichetta. UPS non ha ancora il pacco. |
| `Drop-Off`, `Pickup Scan` | Preso in carico | UPS ha il pacco: il mittente l'ha lasciato in un UPS Access Point, oppure UPS è passato a ritirarlo. Conta qui anche la scansione d'origine di UPS, che riporta anch'essa `Arrived at Facility`. |
| `Arrived at Facility`, `Departed from Facility`, `Processing at UPS Facility` | In transito | Viaggia nella rete di UPS. `Export Scan` e `Import Scan` segnano il passaggio di una frontiera. |
| `Your package is prepared for clearance.` | In dogana | È in sdoganamento. |
| `Your package is pending release from a Government Agency. We'll notify the receiver or sender if information is needed.` | In dogana | Un ente pubblico lo trattiene, tra la scansione di esportazione e quella di importazione. Se servono informazioni, UPS avvisa te o il mittente. |
| `Your package has been released by a government agency.` | In transito | L'ente lo ha sbloccato. |
| `Duties or taxes are due on this package.` | In dogana | Devi pagare dazi o tasse prima che UPS consegni (vedi sotto). |
| `Loaded on Delivery Vehicle`, `Out For Delivery Today` | In consegna | Ce l'ha un autista. |
| `Delivery instructions have been provided by the receiver.` | Invariato | Il destinatario ha dato a UPS istruzioni per la consegna. È un avviso, non una scansione: Peek tiene lo stato di prima, per esempio «In consegna». |
| `The receiver was not available at the time of the final delivery attempt.` | Tentativo di consegna | Anche l'ultimo tentativo è andato a vuoto. |
| `Delivered to UPS Access Point™`, `UPS Access Point™ possession` | Pronto per il ritiro | Ti aspetta in un UPS Access Point. |
| `DELIVERED` | Consegnato | Consegnato, oppure ritirato da te in un Access Point. |
| `Return to Sender` | Restituito al mittente | Torna al mittente. |

`Exception` è lo stato generico di UPS e può voler dire anche solo un ritardo. Conta la scansione sotto: `We're sorry this package may experience a temporary delay.` è proprio un ritardo, mentre `The company or receiver name is incorrect. This will delay delivery.` vuol dire che la consegna aspetta i tuoi dati (Peek mostra «Da controllare»). Peek si basa sulla scansione più recente, non sullo stato generico.

## Consegna UPS mancata e UPS Access Point

Se il corriere non riesce a consegnare, la scansione dice che il destinatario non c'era o che l'attività era chiusa, e UPS riprova. Dopo l'ultimo tentativo, una scansione successiva dice come prosegue: UPS tiene il pacco, lo porta in un Access Point o lo rimanda al mittente. Approfondisci in [mancata consegna per destinatario assente](guide:missed-delivery).

UPS può anche portare il pacco in un UPS Access Point. Lì le scansioni diventano `Delivered to UPS Access Point™` e poi `UPS Access Point™ possession`, e Peek mostra nome e indirizzo del punto. Non aspettare troppo: quando un pacco non ritirato torna indietro, la scansione dice `The UPS Access Point™ location has prepared the package for return to UPS or pickup by UPS.` Se un Access Point chiude, UPS ritira i suoi pacchi e la scansione indica che la consegna in un altro Access Point è in sospeso. Vedi [pacco non ritirato](guide:uncollected-parcel).

## Dazi e dogana sui pacchi UPS

Un pacco che arriva da fuori UE, o dall'estero se abiti in Svizzera, può richiedere dazi o tasse prima della consegna. Il tracking mostra allora `Duties or taxes are due on this package.` e `Your package is being held until duties and taxes are paid. Awaiting customer action.` Peek mostra «In dogana» con l'avviso «Dazi o tasse da pagare».

Se la dogana ha bisogno del tuo codice fiscale, la scansione di UPS dice `Importer's consumer or business Identification number is required for clearance. Awaiting information from the customer.`: lo sdoganamento aspetta il numero identificativo dell'importatore, privato o azienda, e devi fornirlo tu, come destinatario. Peek mostra «In dogana» con l'avviso «La dogana ha bisogno del tuo codice fiscale».

- **Italia**: secondo Your Europe, in tutta l'UE agli ordini fino a 150 euro comprati online da paesi extra UE si applica un dazio di 3 euro per articolo merceologico (i prodotti con lo stesso codice merci e lo stesso paese di origine contano come uno), in aggiunta all'IVA e alle spese di consegna. A riscuoterlo è il venditore o il vettore. Dal 1° novembre 2026 sugli acquisti a distanza da paesi extra UE si paga anche la tassa di gestione dell'Unione (Union handling fee), di 2 euro per articolo merceologico, qualunque sia il valore.
- **Svizzera (Ticino)**: secondo l'UDSC, nel traffico postale e di corriere l'imposizione la fa il trasportatore (DHL, UPS, La Posta ecc.), e solo lui può aiutarti a cercare un invio. Per questo lavoro riscuote spese di imposizione, e anche per qualsiasi domanda devi rivolgerti a lui.

Altro in [pacco fermo in dogana](guide:customs).

## Pacco UPS in ritardo, smarrito o danneggiato

Se il tracking è fermo, leggi [tracking non si aggiorna](guide:tracking-not-updating).

Se hai comprato da un negozio, il tuo interlocutore è lui, anche se il pacco lo porta UPS. Secondo Your Europe, nell'UE il commerciante deve consegnare entro 30 giorni, salvo una data diversa concordata, ed è responsabile dei danni alla merce dalla spedizione alla consegna. Se il pacco non arriva, sollecita il venditore e concedigli un'ulteriore proroga ragionevole; se non consegna nemmeno entro quella, puoi recedere dal contratto ed essere rimborsato il prima possibile.

In Italia anche il corriere espresso è un servizio postale: l'AGCOM lo ha scritto in una delibera del 2018 che cita UPS tra gli operatori postali. L'Autorità decide le controversie tra utenti e fornitori di servizi postali per i pacchi fino a 31,5 kg e prevede una procedura gratuita in tre passi: un reclamo scritto all'operatore, che deve rispondere entro 45 giorni; se la risposta non ti soddisfa o non arriva, la conciliazione, che si chiude entro 60 giorni e in cui può assisterti un'associazione dei consumatori; infine, entro 90 giorni dalla conciliazione, la richiesta all'AGCOM di definire la controversia. Al giudice ordinario puoi rivolgerti in qualsiasi momento.

**Risulta `DELIVERED` ma il pacco non c'è?** Controlla su ups.com dove UPS l'ha lasciato, poi contatta il venditore. Approfondisci in [pacco consegnato ma non ricevuto](guide:delivered-not-received) e [pacco smarrito](guide:lost-parcel).

## Seguire un pacco UPS con Peek

[Peek](/) riconosce subito UPS da un numero `1Z` la cui ultima cifra supera il controllo di UPS. Se non lo supera, propone solo UPS, che lo rifiuta come sbagliato. Da UPS cerca i numeri `1Z`, quelli di 18 cifre che iniziano con `80` e quelli di 26 che iniziano con `9261`: se con «Cambia corriere» scegli UPS per un numero di un'altra forma, rispondono solo servizi di tracking. Puoi incollare i link di ups.com con un numero e qualsiasi link che contenga un numero `1Z`.

Per leggere i dati, il suo server apre la pagina di tracciamento di UPS in un browser: a pacco aperto o nel giorno di consegna con notifiche attive, fino a ogni 10 minuti e ogni 5 minuti dalle 6.00 ora locale nel giorno in cui UPS mette il pacco in consegna, finché risponde il tracking di UPS (tramite i soli servizi di tracking, ogni ora, ogni 3 ore dopo un giorno senza novità e fino a ogni 15 minuti quel giorno); altrimenti ogni ora. Nel giorno della consegna, dopo qualche ora senza novità, Peek controlla meno spesso, a meno che non sia indicata una fascia oraria. Dopo due giorni senza novità, o dopo 12 ore se il pacco è ancora su «Etichetta creata» o «Preso in carico», Peek controlla solo una volta all'ora, e ogni 6 ore dopo sette giorni senza novità su «Etichetta creata». Quando le notifiche del pacco sono disattivate e nessuno ha aperto Peek o il link del pacco da un'ora, Peek lo controlla ogni 6 ore, anche quando è in consegna. Se UPS rifiuta la richiesta, subentrano servizi di tracking; se riesce a leggere solo il testo della pagina, mostra lo stato e la cronologia arriva da quei servizi. Vedi lo stato, ogni scansione con luogo e ora esatta su una mappa, il giorno di consegna previsto (mai una fascia oraria), l'ora di consegna, il paese di destinazione e, finché il pacco aspetta, nome e indirizzo dell'Access Point. Le notifiche le scegli tu: ogni scansione, solo i passaggi importanti o «Solo la consegna». Non vedi la prova di consegna, il punto dove è stato lasciato né la foto. Peso e mittente UPS non li fornisce.

La maggior parte delle scansioni compare come la scrive UPS in inglese, ma le più comuni sono in italiano: `Shipper created a label, UPS has not received the package yet.` come «Etichetta di spedizione creata», `Arrived at Facility` come «Arrivato in una sede del corriere» (la scansione d'origine di UPS, con le stesse parole, come «Preso in carico dal corriere»), `Processing at UPS Facility` come «In lavorazione presso una sede del corriere» e `DELIVERED` come «Consegnato». Se negli Stati Uniti UPS affida un pacco Ground Saver al servizio postale americano e ne indica il numero, il pacco viene seguito su USPS appena USPS mostra progressi («Consegna con USPS»).

## Domande sul tracking UPS

### Come funzionano le consegne UPS se non sono in casa?

Se il corriere UPS non ti trova, la scansione segnala l'assenza e UPS riprova la consegna. Dopo l'ultimo tentativo una scansione successiva dice se il pacco viene tenuto da UPS, portato in un UPS Access Point (con nome e indirizzo visibili nel tracking) o rispedito al mittente.

### Perché il tracking UPS non funziona?

Controlla prima il numero: l'ultimo carattere di un numero `1Z` è una cifra di controllo, un solo carattere sbagliato di solito la fa saltare e UPS rifiuta il numero. Se vedi solo `Shipper created a label, UPS has not received the package yet.`, UPS non ha ancora il pacco: il tracking va avanti quando il mittente lo consegna o UPS lo ritira (`Drop-Off`, `Pickup Scan`). Oppure il numero è di un altro corriere: controlla quale nomina l'e-mail di spedizione.

### Dove trovo la prova di consegna UPS?

Sulla pagina di tracking di ups.com: UPS può indicare dove ha lasciato il pacco (per esempio `Left at: Front Door`) e offrire una prova di consegna. Peek non conserva né l'una né l'altra.

### Posso modificare la consegna UPS su Peek?

No: Peek legge soltanto il tracking di UPS. Le modifiche che fai con UPS compaiono nelle scansioni, per esempio `The package will be delivered to the UPS Access Point™ location requested by the receiver.`

### Un SMS di UPS è una truffa?

Può esserlo. La Polizia Postale ha segnalato una campagna di smishing contro chi compra online e sceglie note aziende di spedizione: dopo gli SMS veri del corriere, nella stessa chat arriva un messaggio falso che dice che il pacco è al centro di spedizione e invita a cliccare un link per le istruzioni di ritiro. Può seguire una telefonata da un numero falsificato, di un finto addetto alla consegna. Non dare dati personali o bancari tramite link ricevuti via SMS o e-mail: cerca il numero tu stesso su ups.com o in Peek, e se ti chiama un presunto corriere verifica contattando direttamente la società di spedizione. I veri dazi compaiono nel tracking come scansioni doganali. Altro in [truffa pacco via SMS](guide:delivery-scam-texts).

:::sources
- [Your Europe: Spedizione e consegna](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_it.htm) – 30 giorni, proroga, recesso e rimborso, responsabilità del commerciante, dazio di 3 euro per articolo
- [AGCOM: FAQ Contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – reclamo, 45 giorni, conciliazione in 60 giorni, definizione entro 90 giorni, pacchi fino a 31,5 kg, procedura gratuita
- [AGCOM: Delibera n. 572/18/CONS](https://www.agcom.it/sites/default/files/migration/delibera/Delibera%20572-18-CONS.pdf) – il corriere espresso è un servizio postale, UPS citato tra gli operatori postali
- [UDSC: Spese di imposizione e tracciabilità dei colli](https://www.bazg.admin.ch/it/costi-imposizione-e-tracciamento-pacchi) – imposizione fatta dal trasportatore (DHL, UPS, La Posta), ricerca dell'invio, spese di imposizione (Svizzera)
- [Commissione europea: EU Customs Reform (in inglese)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tassa di gestione dell'Unione di 2 euro dal 1° novembre 2026
- [Commissione europea: The temporary EUR 3 customs duty and the Union handling fee (in inglese)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 euro per articolo sugli acquisti a distanza, qualunque sia il valore
- [Polizia Postale: Nuova campagna di smishing «Il tuo pacco è stato consegnato al centro di spedizione»](https://www.commissariatodips.it/notizie/articolo/nuova-campagna-di-smishing-il-tuo-pacco-e-stato-consegnato-al-centro-di-spedizione/index.html) – SMS falso nella stessa chat del corriere, telefonata con spoofing, verificare con la società di spedizione
- [Universal Parcel Scraper: UPS](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ups) – forme del numero, cifra di controllo, scansioni di UPS (fermo e sblocco da parte di un ente pubblico, istruzioni di consegna del destinatario, richiesta del numero identificativo dell'importatore), cosa legge Peek da UPS
:::
