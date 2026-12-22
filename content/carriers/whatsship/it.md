---
title: Tracking WhatsShip: codici WS…DL, stati e assistenza
description: Traccia un pacco WhatsShip verso l'Italia: formato WS…DL di 21 caratteri, significato degli stati, dogana UE, correzione indirizzo e contatti.
slug: tracking-whatsship
published: 2026-12-22
updated: 2026-12-22
---

WhatsShip (*WhatsShip Logistics Inc.*) è una piattaforma di logistica transfrontaliera, trasporto aereo e magazzinaggio che collega negozi online e centri di distribuzione a vettori partner in oltre 200 paesi, pubblicando il tracciamento su [whatsship.com](https://www.whatsship.com/) tramite 57track.com. Incolla il tuo codice `WS…DL` di 21 caratteri qui sopra per interrogare direttamente il feed pubblico di WhatsShip con [Peek](/). Non hai ancora il numero? Vedi [come trovare il numero di tracciamento](guide:find-tracking-number).

## Come si presenta un numero WhatsShip

Il riferimento pubblico di WhatsShip ha 21 caratteri: `WS`, diciassette cifre e `DL` finale. Il codice va inserito per intero: senza il suffisso `DL` o con una cifra mancante non corrisponde più al formato WhatsShip. Esempi inventati:

| Formato | Esempio inventato | Che cos'è |
| --- | --- | --- |
| `WS` + 17 cifre + `DL` | `WS48291736051428391DL` | Riferimento WhatsShip di 21 caratteri; Peek riconosce subito WhatsShip. |
| `WS` + 16 cifre + `DL` | `WS4829173605142839DL` | Solo 16 cifre (20 caratteri): lunghezza errata, verifica l'e-mail di spedizione per una cifra mancante. |

Spazi e trattini vengono ignorati. Il sito WhatsShip non include il codice nell'URL della pagina di tracciamento, quindi incolla direttamente il codice `WS…DL` dall'e-mail di conferma o dalla pagina ordine del negozio online (su `whatsship.com` figurano integrazioni con Shopify, [YunExpress](carrier:yunexpress), [GOFO](carrier:gofo) e [UniUni](carrier:uniuni)). Vedi anche [formati dei numeri di tracciamento](guide:tracking-number-formats).

## Cosa significano gli stati WhatsShip

Il feed di WhatsShip combina codici di nodo propri (`ORDER_CREATION`, `MAIN_LINE_DEPART`, `CUSTOMS_PROCESSING`, `DELIVERED`) con descrizioni ritrasmesse da partner come YunExpress (anche senza codice o sotto `OTHER`):

| Codice o dicitura WhatsShip | Significato | Fase in Peek |
| --- | --- | --- |
| `ORDER_CREATION` / `Shipment information received` / `Sender goods issue` | Spedizione registrata elettronicamente dal negozio o magazzino; in attesa di ritiro fisico. | «Etichetta creata» |
| `FIRST_MILE_ARRIVE` / `Quick pick-up` | Preso in carico all'origine (se un partner ha già mosso il pacco prima, un successivo `FIRST_MILE_ARRIVE` diventa «In transito»). | «Preso in carico» |
| `FIRST_MILE_DEPART` / `ARRIVE_ORIN_CUSTOMS` / `EXPORT_CUSTOMS_COMPLETE` / `TRANSIT_IN` / `TRANSIT_OUT` | Lavorazione, esportazione e smistamento verso il volo internazionale. | «In transito» |
| `MAIN_LINE_DEPART` / `MAIN_LINE_ARRIVE` / `PICKUP_CARGO_TERMINAL` / `INBOUND_CCA` | Volo internazionale, atterraggio nel paese di destinazione o ritiro al terminal merci. | «In transito» |
| `CUSTOMS_PROCESSING` | Sdoganamento all'importazione nel paese di destinazione. | «In dogana» |
| `CUSTOMS_COMPLETE` / `READY_FOR_OUTBOUND` / `IN_TRANSIT` / `TRANSITHUB_ARRIVE` (`Delivered to local carrier`) | Sdoganato e in viaggio sulla rete locale o affidato al corriere locale (non ancora consegnato a te). | «In transito» |
| `DELIVERY_ATTEMPT` (`Out for delivery`) | Affidato al corriere locale per la consegna odierna. | «In consegna» |
| `DELIVERY_ATTEMPT` (`Delivery attempt failed`) | Tentativo di consegna fallito. | «Tentativo di consegna» |
| `DELIVERED` (`Delivered`) | Consegna completata. | «Consegnato» |

**Orari e campi.** Peek converte le scansioni con fuso orario nel tuo fuso e data quelle senza fuso dal luogo indicato (o dal paese di destinazione dopo l'atterraggio, oppure dalla Cina prima del volo), mostrandole nel tuo fuso orario. Rimuove i testi di assistenza accodati da terzi e legge la nazione di destinazione; il feed non fornisce data di consegna prevista né peso.

## Servizi WhatsShip, correzione indirizzo e dogana UE

Secondo [www.whatsship.com](https://www.whatsship.com/):

- **Cross-border Express e Priority Air Freight:** WhatsShip offre linee dirette verso oltre 200 paesi (220+ nella sezione iniziale), un servizio **Priority Air Freight** pubblicizzato in **3–5 giorni lavorativi** a livello mondiale e magazzini esteri di fulfillment.
- **Partner dichiarati:** Il sito elenca integrazioni con **Shopify**, **[YunExpress](carrier:yunexpress)**, **[GOFO](carrier:gofo)** e **[UniUni](carrier:uniuni)** e rimanda a 57track.com per i dettagli completi del tracciamento.
- **Dynamic Address Correction:** Quando attivata dal venditore, invia al destinatario un'e-mail per correggere l'indirizzo mentre il pacco è in viaggio, riducendo resi e ritardi.
- **Dogana e IVA in Italia (UE):** Sugli acquisti online extra UE si aggiungono all'IVA un dazio temporaneo di **3 € per «articolo merceologico»** fino a 150 € (dal 1° luglio 2026 fino al 1° luglio 2028, qualunque sia il regime IVA, IOSS incluso) e la commissione UE di gestione di **2 € per articolo**, qualunque sia il valore (dal 1° novembre 2026). Secondo *Your Europe*, «articolo merceologico» raggruppa prodotti con stesso codice merci e stesso paese d'origine (due magliette = 3 €; maglietta e pantaloni = 6 €), riscosso dal venditore o dal vettore. Vedi [pacchi fermi in dogana](guide:customs).

## Pacco WhatsShip fermo, smarrito o con indirizzo errato

- **Non trovato o pause:** Controlla tutti i 21 caratteri (`WS`, 17 cifre, `DL`). Pause di giorni dopo `MAIN_LINE_DEPART`, `CUSTOMS_PROCESSING` o `TRANSITHUB_ARRIVE` sono frequenti durante voli, controlli doganali e passaggio al corriere locale; vedi [perché il tracciamento non si aggiorna](guide:tracking-not-updating).
- **Indirizzo errato:** Controlla posta in arrivo e spam per un'eventuale e-mail *Dynamic Address Correction*; altrimenti avvisa subito il negozio online affinché aggiorni l'indirizzo tramite il magazzino.
- **Ritardo, smarrimento, danni o consegnato ma non ricevuto:** Contatta prima il negozio o la piattaforma (WhatsShip opera per commercianti e magazzini, anche con recupero automatico della prova di consegna per le contestazioni). Secondo *Your Europe*, nell'UE il venditore deve consegnare entro **30 giorni** dall'ordine (salvo accordo diverso); in ritardo, sollecitalo concedendo una proroga ragionevole e poi puoi recedere con rimborso il prima possibile (senza proroga se rifiuta o se la data concordata era essenziale e comunicata prima). Il venditore risponde dei danni fino alla consegna e deve provare la consegna se il pacco manca; per beni acquistati da professionisti vale la garanzia legale gratuita di almeno **2 anni** dalla consegna (riparazione/sostituzione gratuita o riduzione/rimborso; nel primo anno non devi provare che il difetto preesistesse; sull'usato può scendere su accordo, mai sotto 1 anno; esclusi gli acquisti da privati). Vedi [consegnato ma non ricevuto](guide:delivered-not-received), [pacco smarrito](guide:lost-parcel), [pacco danneggiato](guide:damaged-parcel), [restituito al mittente](guide:returned-to-sender) e [truffe via SMS di consegna](guide:delivery-scam-texts).

## Contattare WhatsShip

Dati letti su [www.whatsship.com](https://www.whatsship.com/) il 22 dicembre 2026:

- **Primo contatto per chi acquista:** Rivolgiti prima al negozio online o marketplace.
- **E-mail:** `tracking@57track.com` (indirizzo del servizio 57track.com dietro al tracciamento WhatsShip; unico contatto nel piè di pagina, nessun numero di telefono).
- **Sito ufficiale:** [www.whatsship.com](https://www.whatsship.com/) (gestito da **WhatsShip Logistics Inc.**; dettagli completi su 57track.com).

## Tracciare WhatsShip con Peek

Incolla il codice `WS…DL` (`WS48291736051428391DL`, inventato) in [Peek](/): Peek riconosce **WhatsShip** subito dalla forma del codice. Puoi anche sceglierlo manualmente da «Cambia» (o «Cambia corriere» su un pacco già aggiunto, cercando `WhatsShip` o `Whats Ship`).

Peek interroga direttamente WhatsShip e mostra fase, fino a 100 scansioni deduplicate (dalla più recente), città/regione/paese quando presenti, paese di destinazione e orario di consegna; esclude codici partner, foto POD, peso e data prevista. Tocca «Apri il sito WhatsShip» per aprire `whatsship.com/#tracking` (incolla lì il codice). Puoi scegliere notifiche per ogni scansione, passaggi importanti o sola consegna. Peek monitora solo il tracciamento e non può modificare l'indirizzo né contattare il venditore al posto tuo.

## Domande frequenti su WhatsShip

### Come si presenta un codice di tracciamento WhatsShip?

I riferimenti pubblici WhatsShip hanno 21 caratteri: `WS`, 17 cifre e `DL` finale (per esempio `WS48291736051428391DL`, inventato). Vanno inseriti tutti e 21 i caratteri, suffisso `DL` compreso.

### `Delivered to local carrier` significa che il pacco è stato consegnato a me?

No. `TRANSITHUB_ARRIVE` indica la consegna al corriere locale nel paese di destinazione, non alla tua porta. Peek lo lascia in «In transito» finché non arriva `Delivered`.

### Perché compaiono 57track.com, YunExpress, GOFO o UniUni?

WhatsShip usa 57track.com per servire i dettagli del tracciamento pubblico ed elenca Shopify, YunExpress, GOFO e UniUni tra i propri partner strategici e le integrazioni su `whatsship.com`.

### Come correggo un indirizzo sbagliato su un pacco WhatsShip?

Cerca nella posta (anche spam) un'e-mail del flusso *Dynamic Address Correction* se attivato dal venditore; in caso contrario contatta subito il negozio online per l'aggiornamento dal magazzino.

:::sources
- [WhatsShip: Global Logistics Solutions](https://www.whatsship.com/) – WhatsShip Logistics Inc., Priority Air Freight 3–5 giorni, Dynamic Address Correction, POD, 57track.com, `tracking@57track.com`, partner Shopify/YunExpress/GOFO/UniUni
- [Commissione europea: Riforma doganale UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – dazio 3 € (≤ 150 €, dal 1° luglio 2026 fino al 1° luglio 2028) e commissione 2 € (dal 1° novembre 2026)
- [Commissione europea: Guidance on the EUR 3 customs duty and the Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per articolo a ogni valore; 3 € anche con IOSS
- [Your Europe: Spedizione e consegna](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_it.htm) – 30 giorni, proroga, eccezioni, danni, 3 € per «articolo merceologico»
- [Your Europe: FAQ Spedizione e consegna](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_it.htm) – prova di consegna a carico del venditore
- [Your Europe: Garanzie nell'UE](https://europa.eu/youreurope/citizens/consumers/shopping/guarantees/index_it.htm) – garanzia 2 anni dalla consegna, rimedi, primo anno, usato
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – riconoscimento `^WS\d{17}DL$`, mappe stati, `FIRST_MILE_ARRIVE`, fusi/orologi locali, campi mostrati o esclusi
:::
