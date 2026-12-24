---
title: Tracking Omniva: codici, stati e armadietti automatici
description: Traccia un pacco Omniva in Estonia, Lettonia o Lituania: formato del codice, significato degli stati, giacenza nei locker, dogana e contatti.
slug: tracking-omniva
published: 2026-11-23
updated: 2026-12-25
---

Omniva è il servizio postale dell'Estonia (l'azienda si chiama ancora Eesti Post) e la rete di consegna dietro i locker automatici in Estonia, Lettonia e Lituania. Traccia un pacco con il suo codice di spedizione su minu.omniva.ee, nell'app Omniva o incollando il codice nel riquadro in alto. Il codice arriva nell'email di spedizione del negozio oppure nell'SMS o nell'email inviata da Omniva.

## Codice di tracciamento Omniva: come si presenta

Omniva lo chiama «shipment tracking code» o «shipment code (tracking number)». La sua guida inglese sui resi mostra l'esempio `CEXXXXXXXXEE`. Ecco i formati che incontri abitualmente (tutte le cifre sono inventate):

| Codice | Che cos'è |
| --- | --- |
| `JJEE48291736405829173` | Un pacco Omniva: `JJEE` e 17 cifre, 21 caratteri in tutto. |
| `JJEEMKP48291736405` | Un altro formato Omniva: `JJEE`, tre lettere e 11 cifre. |
| `CE482917367EE` | Due lettere, nove cifre e `EE`: una spedizione affidata a Omniva nel formato postale internazionale. Anche i pacchi consegnati nei locker di Lettonia e Lituania hanno codici che terminano in `EE`. |
| `RR739402812CN` | Un pacco dall'estero conserva il codice del mittente; questo termina con `CN`, spedito dalla Cina. |

Il codice di apertura a sei cifre contenuto nell'SMS di consegna apre lo sportello del locker e non è un codice di tracciamento; lo stesso vale per il codice di reso a sei cifre.

Un codice che termina in `LV` appartiene a Latvijas Pasts, uno in `LT` a [Lietuvos paštas](carrier:lietuvos-pastas) e i codici `JJFI` a [Posti](carrier:posti) in Finlandia. Altri formati: [formati dei codici di tracciamento](guide:tracking-number-formats).

## Stati di tracciamento Omniva spiegati

Le pagine di tracciamento Omniva funzionano in inglese, estone, lettone, lituano e russo, e l'app Omniva riporta i passaggi in inglese. «Track & trace details» apre la cronologia completa. I passaggi abituali, grosso modo in ordine:

| Messaggio di Omniva | Che cosa significa per te |
| --- | --- |
| `Shipment registered. Shipment has not been handed over to Omniva` | Il mittente ha registrato la spedizione. Omniva non l'ha ancora ricevuta. |
| `Sender has placed the shipment in the parcel machine` | Il mittente ha depositato il pacco in un locker automatico. |
| `The courier has picked up the shipment` | Un corriere Omniva ha ritirato il pacco dal mittente. |
| `Shipment has been posted by the sender or collected by the postal service` | Un pacco dall'estero è stato spedito nel paese di origine. |
| `Shipment held in customs` | È in attesa di sdoganamento. |
| `Shipment has arrived at a postal facility for further processing` | Nella rete Omniva, presso il terminal o la linea di smistamento indicata accanto. |
| `The shipment has been handed over to the courier` | In consegna. |
| `Shipment is ready for collection from the parcel machine` | Ti aspetta nel locker indicato. Usa il codice a sei cifre. |
| `A notification of shipment arrival has been sent` | Omniva ti ha inviato un SMS, un'email o una notifica nell'app. Il pacco non si è mosso. |
| `Delivery attempt made` | Il corriere ha tentato la consegna senza riuscirci. |
| `Shipment delivered` | Consegnato o ritirato; viene indicato il locker o l'ufficio postale. |
| `Shipment is being returned to the sender` | Sta tornando al mittente. |

Due diciture traggono spesso in inganno: `Delivery attempt made` indica un tentativo fallito, e `Shipment delivered` dopo un reso significa che il pacco è rientrato dal mittente.

## Locker Omniva, corrieri e consegne mancate

**Avvisi.** Omniva avvisa via SMS, email o notifica nell'app. Nell'app Omniva gli avvisi SMS sono disattivati per impostazione predefinita; attivali da Profile, Notification preferences.

**Al locker.** Digita il codice di apertura a sei cifre al locker indicato nel messaggio. Chiunque possieda il codice può ritirare al posto tuo. Non serve un documento d'identità a meno che il mittente non abbia aggiunto il controllo identità.

**Giacenza.** I locker tengono il pacco per 4 giorni in tutti e tre i paesi, e Omniva invia un promemoria prima della scadenza. Nel servizio online puoi estendere la giacenza fino a 4 giorni per volta, a pagamento, aggiungendo al massimo 12 giorni in totale. La giacenza presso un ufficio postale estone può essere prorogata una volta, fino a un mese. Se non viene ritirato in tempo, il pacco torna al mittente a sue spese.

**Corriere.** Ricevi un SMS con la data di consegna e il corriere telefona prima di arrivare (in Lettonia e Lituania per concordare giorno e fascia oraria). I corrieri consegnano a domicilio fino a 30 kg in Estonia e Lettonia e fino a 25 kg in Lituania. Se l'orario non ti va bene, chiedi al corriere un altro giorno o un locker vicino.

**Consegna con corriere mancata.** I pacchi fino alla taglia L vanno in un locker vicino per 4 giorni. In Estonia un pacco fino alla taglia XL può restare 7 giorni in un ufficio postale, mentre un pacco XXL resta 7 giorni al centro di distribuzione. In Lettonia i pacchi più grandi attendono 4 giorni al centro di distribuzione; in Lituania tornano al mittente.

**Reindirizzamento.** Gratuito finché il pacco non raggiunge il centro di smistamento, tramite il link nell'email di Omniva o il servizio online; oltre quel punto, o per passare alla consegna con corriere, è prevista una tariffa. Un pacco può essere reindirizzato anche se il locker era pieno.

## Pacco Omniva in ritardo, danneggiato o fermo in dogana

**Non consegnato o senza aggiornamenti.** Verifica prima che i tempi di consegna di Omniva (sotto) siano trascorsi. In tal caso Omniva chiede al destinatario di contattare il mittente, che compila il modulo «Request parcel delivery status». Vedi [perché il tracking smette di aggiornarsi](guide:tracking-not-updating).

**Scomparto vuoto o posto sbagliato.** Contatta l'assistenza clienti privati di Omniva del tuo paese.

**Danneggiato.** In Estonia il destinatario può inviare il modulo per spedizione danneggiata o smarrita entro 6 mesi dalla consegna, anche se di norma viene rimborsato solo il mittente. In Lettonia e Lituania le pagine di aiuto invitano il destinatario a rivolgersi al mittente (in Lituania con foto del pacco e dell'imballaggio) affinché apra il reclamo, ma le condizioni lettoni di Omniva consentono anche al destinatario di presentare reclamo scritto entro 6 mesi dalla consegna.

**Dogana (Estonia).** Dal 1° luglio 2021 ogni pacco proveniente da fuori UE va dichiarato, qualunque sia il valore, entro 30 giorni. Puoi autorizzare Omniva o presentare la dichiarazione da solo all'Agenzia delle imposte e delle dogane. Vedi [pacchi fermi in dogana](guide:customs).

> Messaggi truffa a nome di Omniva chiedono una piccola spesa di consegna o dogana tramite un link falso. Omniva non invia mai SMS da numeri esteri e scrive email solo da omniva.ee, omniva.lv, omniva.lt o omniva.eu. Controlla sempre il tuo pacco su minu.omniva.ee.

## Assistenza clienti e numero di telefono Omniva

Recapiti pubblicati sulle pagine di contatto per clienti privati di Omniva (ora locale di Estonia, Lettonia e Lituania):

| Paese | Telefono | Email | Orari |
| --- | --- | --- | --- |
| Estonia | +372 661 6616 | info@omniva.ee | Lun–ven 8:00–19:00, sab 9:00–15:00 |
| Lettonia | +371 27042424 | info@omniva.lv | Lun–ven 8:00–18:00, sab 9:00–15:00 |
| Lituania | +370 700 55077 | info@omniva.lt | Lun–ven 8:00–18:00, sab 9:00–15:00 |

Ogni sito offre anche moduli per richiesta di stato, pacco danneggiato o smarrito e reindirizzamento. In Lituania il costo della chiamata dipende dalla tariffa applicata da Telia. Omniva non indica una chat dal vivo.

## Tracciare Omniva con Peek

[Peek](/) individua subito come Omniva un codice `JJEE` di entrambi i formati sopra. Funzionano per qualsiasi codice anche i link di minu.omniva.ee, mana.omniva.lv e mano.omniva.lt (`/track/` e codice) e quelli di omniva.ee o omniva.lt con `barcode=`. Non occorre alcun codice postale.

Un numero in formato postale che finisce in `EE`, inizia con C, R, E o L (esclusi CR, CV e RO) e ha una cifra di controllo valida appartiene per forma a Omniva, quindi Peek lo riconosce all'istante. Con altre lettere iniziali Peek interroga insieme Omniva e Chronopost e assegna il pacco a chi lo riconosce. Se nessuno lo conosce ancora, compare «Non ancora trovato presso … Peek continuerà a controllare dopo l’aggiunta.» e Peek continua a controllare, meno spesso col passare dei giorni. Un codice riconosciuto come Omniva non ancora presente nei suoi sistemi mostra «In attesa di Omniva»; se dopo due giorni Omniva ancora non lo conosce e nessun'altra fonte ha risposto, Peek lo segnala e aggiunge che un pacco dall'estero può impiegare giorni a comparire. In un account Peek, il numero viene poi ricontrollato solo 3 e 7 giorni dopo l'aggiunta, e non più dopo 14 giorni, a meno che non si aggiorni il pacco manualmente o non se ne apra il link. Un numero con cifra di controllo errata non indica alcun corriere e Omniva lo rifiuta anche se scelto a mano: verifica eventuali errori di battitura. Un codice postale estero si segue con Omniva dopo «Cambia» o da un link Omniva. Quando le poste mittenti indicano l'Estonia come destinazione, o non indicano un paese e ti trovi in Estonia, Peek interroga anche Omniva e passa a seguirlo lì non appena Omniva mostra una scansione almeno recente quanto l'ultima delle poste mittenti; per Lettonia o Lituania interroga invece Latvijas Pasts o Lietuvos paštas. Un codice postale `EE` spedito all'estero da Omniva può passare allo stesso modo alle poste di destinazione.

Peek mostra gli stati in inglese di Omniva, la sede Omniva di ogni scansione su una mappa, il paese di destinazione, l'ora di consegna e il locker o ufficio postale dove il pacco attende. Omette i motivi di mancata consegna e non mostra data prevista o peso. Finché hai il pacco aperto in Peek, o il giorno della consegna con le notifiche attive, Peek interroga direttamente Omniva fino a ogni 10 minuti, e dalle 6:00 ora estone nel giorno in cui Omniva lo scansiona in consegna, fino a ogni 2 minuti, finché il tracker di Omniva risponde (tramite i soli servizi di tracciamento, ogni ora, ogni 3 ore dopo un giorno senza novità e fino a ogni 15 minuti quel giorno). Altrimenti, e dopo due giorni senza novità (12 ore mentre il pacco mostra ancora «Etichetta creata» o «Preso in carico»), Peek controlla ogni ora; dopo sette giorni senza novità in «Etichetta creata», ogni 6 ore. Nel giorno della consegna, dopo qualche ora senza novità, Peek controlla meno spesso. Quando le notifiche del pacco sono disattivate e nessuno ha aperto Peek o il link del pacco da un'ora, Peek lo controlla ogni 6 ore, anche quando è in consegna. Dopo quattro giorni senza scansioni su un pacco in «Etichetta creata», «Preso in carico» o «In transito», Peek mostra «Nessun aggiornamento da …», la nota «Spesso un pacco resta in silenzio durante un lungo volo, in dogana o nel fine settimana.» e il link «Chiedi aiuto a Omniva». Per le notifiche puoi scegliere «Ogni scansione», «Passaggi importanti» o «Solo la consegna». I pacchi più vecchi possono conservare solo la consegna. Peek non può contattare Omniva né il mittente al posto tuo.

## Domande sul tracking Omniva

### Quanto tempo impiega Omniva per consegnare?

Omniva indica da 1 a 2 giorni lavorativi all'interno dello stesso paese baltico e da 2 a 3 giorni lavorativi tra un paese e l'altro, dalla consegna a Omniva. Le pagine estone e lituana precisano che i corrieri consegnano il giorno seguente ed entro 3 giorni dalla consegna; quella lettone cita solo i 3 giorni.

### Posso tracciare un pacco Omniva con il numero di telefono?

Le pagine di Omniva descrivono il tracciamento solo tramite codice di spedizione. Un account e-service su minu.omniva.ee raccoglie però i tuoi pacchi in arrivo in un unico posto.

### Che cosa significa «Delivery attempt made» su Omniva?

Il corriere ha provato a consegnare ma non ci è riuscito; è solo la formula inglese a sembrare un esito positivo.

### Posso tracciare un pacco internazionale diretto in Estonia con Omniva?

Sì, se il paese mittente lo ha inserito nella banca dati internazionale; prima che arrivi in Estonia usa il sito delle poste del paese di partenza.

:::sources
- [Omniva Estonia: Track and receive parcels](https://www.omniva.ee/en/track-and-receive-parcels/) – codice di spedizione, codice sportello, opzioni di ritiro, SMS e telefonata del corriere
- [Omniva Latvia: Track and receive](https://www.omniva.lv/en/track-and-receive-parcels/) – ritiro in Lettonia, corriere, 30 kg
- [Omniva Lithuania: Track and receive](https://www.omniva.lt/en/track-and-receive-parcels/) – ritiro in Lituania, corriere, 25 kg
- [Omniva: How to track your parcel?](https://www.omniva.ee/help/how-to-track-your-parcel-ee) – codice via SMS o email, riepilogo e dettagli, pacchi dall'estero
- [Omniva: Parcel delivery timeframes](https://www.omniva.ee/help/omniva-parcel-delivery-timeframes-ee) – tempi di consegna, corriere giorno successivo
- [Omniva Latvia: Omniva sūtījumu piegādes termiņi](https://www.omniva.lv/palidziba/omniva-sutijumu-piegades-termini) – corriere entro 3 giorni (lettone)
- [Omniva Lithuania: OMNIVA siuntų pristatymo terminai](https://www.omniva.lt/pagalba/omniva-siuntu-pristatymo-terminai-lt) – corriere giorno lavorativo successivo (lituano)
- [Omniva: How long items are stored by Omniva?](https://www.omniva.ee/help/how-long-items-are-stored-by-omniva-ee) – tempi di giacenza per paese, resi
- [Omniva Latvia: Cik ilgi Omniva uzglabā sūtījumus?](https://www.omniva.lv/palidziba/cik-ilgi-omniva-uzglaba-sutijumus) – promemoria in Lettonia (lettone)
- [Omniva: Extend parcel storage time](https://www.omniva.ee/help/extend-parcel-storage-time-ee) – proroga fino a 4 giorni per volta, massimo 12 giorni extra
- [Omniva: Will I get notified about a delivery?](https://www.omniva.ee/help/will-i-get-notified-about-a-delivery-ee) – avvisi, chiamate del corriere
- [Omniva: Issue with the delivery SMS or email notification](https://www.omniva.ee/help/i-have-an-issue-with-the-delivery-smsemail-notification) – impostazioni notifiche dell'app
- [Omniva: When courier parcels are delivered?](https://www.omniva.ee/help/when-courier-parcels-are-delivered-ee) – orari del corriere
- [Omniva: Will the courier deliver parcels to my door?](https://www.omniva.ee/help/will-the-courier-deliver-parcels-to-my-door-ee) – limiti di peso
- [Omniva: Not at the address when the courier delivers](https://www.omniva.ee/help/what-happens-if-im-not-at-the-delivery-address-when-the-courier-delivers-the-parcel-ee) – opzioni dopo consegna mancata
- [Omniva: Can someone else pick up my parcel?](https://www.omniva.ee/help/can-someone-else-pick-up-my-parcel-ee) – ritiro da parte di terzi
- [Omniva: Do I need to show ID?](https://www.omniva.ee/help/do-i-need-to-show-id-when-receiving-items-via-omniva-ee) – regole documento d'identità
- [Omniva: Redirect a parcel or letter](https://www.omniva.ee/help/redirect-a-parcel-or-letter-ee) – regole e costi di reindirizzamento
- [Omniva: My parcel hasn't been delivered](https://www.omniva.ee/help/my-parcel-hasn%E2%80%99t-been-delivered-ee) – chi interviene per un ritardo
- [Omniva: My parcel is damaged](https://www.omniva.ee/help/my-parcel-is-damaged-ee) – modulo danni, 6 mesi
- [Omniva Latvia: Sūtījumu pakalpojumu standarta noteikumi privātajiem klientiem](https://www.omniva.lv/wp-content/uploads/sites/6/2026/06/LV_Omniva-Standard-Terms-and-Conditions-of-Parcel-Services-for-Private-Customers_2026_07_22.pdf) – reclamo del mittente o destinatario entro 6 mesi (lettone)
- [Omniva: The parcel machine locker is empty](https://www.omniva.ee/help/the-parcel-machine-locker-is-empty-or-a-shipment-is-missing) – contattare il supporto
- [Omniva: How to return a parcel?](https://www.omniva.ee/help/manage-shipments-general/return-a-parcel-containing-items-purchased-in-estonia-latvia-or-lithuania-ee) – esempio CEXXXXXXXXEE, codice di reso
- [Omniva Estonia: Customs: receiving](https://www.omniva.ee/en/customs-receiving/) – dichiarazione entro 30 giorni
- [Omniva: Which shipments require a customs declaration](https://www.omniva.ee/help/which-shipments-require-a-customs-declaration) – tutti i pacchi extra-UE dal 1° luglio 2021
- [Omniva Estonia: Contacts for private customers](https://www.omniva.ee/en/contacts-for-private-customers/) – telefono, email, orari, moduli, Eesti Post
- [Omniva Latvia: Contacts for private customers](https://www.omniva.lv/en/contacts-for-private-customers/) – telefono, email, orari
- [Omniva Lithuania: Contacts for private customers](https://www.omniva.lt/en/contacts-for-private-customers/) – telefono, email, orari, tariffa Telia
- [Omniva: How to distinguish scams from genuine parcel notifications](https://www.omniva.ee/en/frauds/) – segnali di truffa, numeri, domini email
- [Omniva Estonia: Home](https://www.omniva.ee/en/) – avviso truffe, e-service
- [Omniva: Tracker interface strings](https://minu.omniva.ee/locales/common/common_en.json) – lingue del tracker
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – che cosa legge Peek
:::
