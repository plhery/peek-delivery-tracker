---
title: Tracciamento XLCourier: codici XLC, pacchi pesanti UK
description: Traccia un pacco ingombrante XLCourier (XL Courier UK): codici XLC e ZX, stati 100–1600, consegne 30–90 kg, firma POD e assistenza Birmingham.
slug: tracciamento-xlcourier
published: 2026-11-24
updated: 2026-12-25
---

XLCourier (*XL Courier Limited*, con sede a Birmingham) è un corriere britannico specializzato in consegne B2B ed e-commerce pesanti e voluminose — in particolare pacchi da 30 a 90 kg come mobili, elettrodomestici, bici elettriche, batterie ad alta capacità, attrezzi fitness e merci fragili o industriali. Con una propria flotta nel Nord-Est, Est e Sud dell’Inghilterra e distribuzione nazionale nel Regno Unito, XLCourier indica un tempo medio di 1–3 giorni lavorativi con GPS in tempo reale e prova di consegna elettronica (POD). Puoi controllare una spedizione su [Track Your Order di XLCourier](https://www.xlcourier.com/trackOrder), oppure incollare il codice nel campo qui sopra.

## Codici di tracciamento XLCourier: formati XLC e ZX

Trovi il codice nell’e-mail di spedizione del negozio, nell’avviso SMS o nella pagina dell’ordine. I codici XLCourier usano due prefissi:

| Formato (inventato) | Che cos’è |
| --- | --- |
| `XLC48291736405` | Lettera di vettura standard XLCourier UK: `XLC` seguito da 10 a 12 cifre (13–15 caratteri in totale). |
| `ZX48291736` | Codice alternativo XLCourier di 10 caratteri (`ZX` + 8 cifre), accettato dal portale XLCourier. |

Se la tua consegna voluminosa nel Regno Unito viaggia con un’altra rete dedicata — come [XDP](carrier:xdp), [Parcelforce](carrier:parcelforce) o [APC Overnight](carrier:apc-overnight) — consulta [formati dei numeri di tracciamento](guide:tracking-number-formats) per riconoscerne il prefisso.

## Cosa significano gli stati e i codici di XLCourier

Il tracker di XLCourier assegna a ogni scansione un codice numerico (`100`–`1600`), un titolo breve e una riga descrittiva (con il motivo in caso di consegna fallita):

| Codice e titolo XLCourier | Cosa significa per te | Peek mostra |
| --- | --- | --- |
| `100` (`Created`), `200` (`Scheduled`), `300` (`Out for Pickup`), `400` (`Pickup Failed`) | Dati trasmessi e ritiro prenotato o tentato; XLCourier non ha ancora ritirato il pacco fisico. | «Etichetta creata» |
| `500` (`Picked Up`) | Ritirato con successo dal venditore o dal magazzino. | «Preso in carico» |
| `600` (`Received`), `700` (`Pending Transit`), `800` (`In Transit`), `900` (`Scheduled`) | Arrivato al deposito locale o hub nazionale XLCourier, in attesa di trasferimento, partito dall’hub o programmato su una rotta di consegna. | «In transito» |
| `1000` (`Out for Delivery`) | Caricato su un veicolo XLCourier per la consegna di oggi. | «In consegna» |
| `1100` (`Delivery Failed`) | Tentativo di consegna non riuscito (con motivazione quando indicata). | «Tentativo di consegna» |
| `1200` (`Return Scheduled`), `1300` (`Returning`), `1400` (`Return Failed`), `1500` (`Returned`) | Reso programmato, in viaggio verso il mittente o già riconsegnato (`1500`). | In viaggio di ritorno al mittente; `1500`: «Restituito al mittente» |
| `1570` (`Destroyed`) | Pacco segnato come distrutto nel sistema del corriere; contatta subito il venditore. | «Da controllare» |
| `1600` (`Delivered`) | Consegnato al destinatario con firma elettronica POD. | «Consegnato» |

XLCourier usa lo stesso titolo `Scheduled` per il codice `200` (ritiro dal mittente programmato) e per il codice `900` (consegna a te programmata): la riga sotto il titolo li distingue.

## Come funziona la consegna ingombrante di XLCourier nel Regno Unito

Secondo [xlcourier.com](https://www.xlcourier.com/) e [About Us di XLCourier](https://www.xlcourier.com/aboutUs):

- **Articoli pesanti e specialistici:** progettato per carichi da 30–90 kg e fuori misura tra cui divani, mobili, elettrodomestici, e-bike, monopattini, power station portatili / batterie ad alta capacità, attrezzi da palestra, vetri/TV e attrezzature industriali, movimentati con carrelli elevatori e cinghie imbottite.
- **Tempi e notifiche:** XLCourier indica un tempo medio di consegna di **1–3 giorni lavorativi**, con supporto UK via live chat, WhatsApp, SMS ed e-mail e visibilità GPS dell’autista il giorno della consegna.
- **Prova di consegna elettronica (POD):** i corrieri raccolgono firma digitale del destinatario e foto POD multi-angolo alla consegna.

## Pacco XLCourier in ritardo, consegna fallita o danneggiato

Poiché il rivenditore britannico è il cliente contrattuale di XLCourier, avvisa sempre anche il venditore oltre a contattare XLCourier se una consegna pesante fallisce o arriva danneggiata.

- **Consegna fallita (`1100`):** controlla il motivo nella scansione (ad esempio limiti d’accesso, assenza o indirizzo incompleto) e contatta subito assistenza XLCourier e venditore prima che venga programmato il reso (`1200`).
- **Merce pesante o fragile danneggiata:** controlla l’imballo esterno prima di firmare il POD digitale; fotografa schiacciamenti o cartoni strappati e segnala subito i danni visibili al venditore e a XLCourier.
- **Pacco fermo o mancante:** consulta [perché il tracciamento non si aggiorna](guide:tracking-not-updating), [consegnato ma non ricevuto](guide:delivered-not-received), [pacco danneggiato](guide:damaged-parcel), [pacco smarrito](guide:lost-parcel) e [restituito al mittente](guide:returned-to-sender).

## Assistenza clienti e contatti XLCourier

Recapiti ufficiali pubblicati su [XLCourier Contact Us](https://www.xlcourier.com/contactUs):

- **E-mail assistenza UK:** `customerservice@xlcourier.com`.
- **Telefono UK:** `07476 947927`.
- **Assistenza Germania:** `decustomerservice@xlcourier.com`, `+49 177 5831818`.
- **Indirizzo:** XL Courier Limited, Unit 40, Holly Park Industrial Estate, Spitfire Road, Birmingham, B24 9PB, Regno Unito.
- **Altri canali:** live chat, WhatsApp, SMS ed e-mail indicati su [xlcourier.com](https://www.xlcourier.com/).

> Diffida di SMS non richiesti che domandano un pagamento online con carta per «riprogrammare» una consegna pesante nel Regno Unito. Controlla il codice `XLC` direttamente su [xlcourier.com/trackOrder](https://www.xlcourier.com/trackOrder) o scrivi a `customerservice@xlcourier.com`. Consulta [SMS truffa sulle consegne](guide:delivery-scam-texts).

## Traccia un pacco XLCourier con Peek

[Peek](/) riconosce automaticamente `XLC` + 10–12 cifre (`XLC48291736405`, cifre inventate) come XLCourier con alta affidabilità, e riconosce anche i link incollati `xlcourier.com/trackOrder?number=`. Per codici `ZX` + 8 cifre (`ZX48291736`), tocca «Cambia» mentre aggiungi il pacco oppure «Cambia corriere» nella scheda del pacco e seleziona XL Courier (lo trovi anche cercando «XLCourier» o «XLC»).

Peek legge direttamente il tracker di XLCourier e mostra la fase («Etichetta creata», «Preso in carico», «In transito», «In consegna», «Tentativo di consegna», «Da controllare», «Restituito al mittente», «Consegnato»), la riga di scansione con il motivo del passaggio fallito (senza telefoni né indirizzi e-mail) e il deposito o hub indicato nelle righe d’arrivo. I codici XLCourier (`100`–`1600`) determinano la fase; Peek non li visualizza. XLCourier fornisce gli orari senza fuso: Peek li associa al fuso orario del luogo (ora UK per un deposito britannico) e li mostra nell’ora del tuo dispositivo. Mentre il pacco è in viaggio, la tua mappa può far terminare il percorso nella località dell’indirizzo, cosa che i link condivisi non mostrano. Il tracker XLCourier non fornisce data prevista, peso, nome del servizio, ora di consegna separata né partner locale.

Mentre tieni il pacco aperto in Peek, oppure il giorno della consegna con le notifiche attive, Peek controlla fino a ogni 10 minuti; nel giorno in cui XLCourier mostra `1000` (`Out for Delivery`), ogni 2 minuti dalle 6:00 secondo l’ora locale dell’ultima scansione, finché il tracker XLCourier risponde. Altrimenti Peek controlla ogni ora. Nel giorno della consegna, dopo qualche ora senza novità, Peek controlla meno spesso. Dopo 12 ore con solo «Etichetta creata» o «Preso in carico», o dopo due giorni senza novità, controlla ogni ora, e ogni 6 ore dopo sette giorni su «Etichetta creata». Quando il tracciamento di XLCourier non risponde e Peek segue il pacco solo tramite servizi di tracciamento, controlla ogni ora, ogni 3 ore dopo una giornata senza movimenti e fino a ogni 15 minuti nel giorno in cui il pacco è in consegna, mentre lo tieni aperto o hai le notifiche attive. Quando le notifiche del pacco sono disattivate e nessuno ha aperto Peek o il link del pacco da un'ora, Peek lo controlla ogni 6 ore, anche quando è in consegna.

Quando la scansione più recente risale a quattro giorni prima e il pacco è ancora su «Etichetta creata», «Preso in carico» o «In transito», Peek lo segnala con la data di quella scansione, ad esempio «Nessun aggiornamento da lun 12 ott». Oltre «Etichetta creata», la pagina del pacco mostra anche «Spesso un pacco resta in silenzio durante un lungo volo, in dogana o nel fine settimana.», con il link «Chiedi aiuto a XL Courier» alla pagina contatti di XLCourier. Dopo tre settimane senza nuove scansioni mostra: «Niente di nuovo da più di tre settimane. Se il pacco non è ancora arrivato, contatta il venditore.»

Puoi scegliere le notifiche «Ogni scansione», «Passaggi importanti» o «Solo la consegna». Peek monitora solo gli aggiornamenti e non può prenotare fasce orarie, mostrare il GPS dell’autista né organizzare una riconsegna con XLCourier al posto tuo.

## Domande sul tracciamento XLCourier

### Che cos’è XLCourier nel Regno Unito?

XLCourier (*XL Courier Limited*, con sede a Birmingham) è un corriere britannico specializzato in pacchi pesanti e fuori misura (di solito 30–90 kg), come mobili, elettrodomestici, e-bike, batterie ad alta capacità e attrezzi fitness.

### Come si presenta un numero di tracciamento XLCourier?

La maggior parte dei codici XLCourier inizia con `XLC` seguito da 10 a 12 cifre (per esempio `XLC48291736405`, cifre inventate). Il tracker supporta anche codici `ZX` + 8 cifre (`ZX48291736`).

### Quanto impiega una consegna XLCourier?

Su [xlcourier.com](https://www.xlcourier.com/), XLCourier indica un tempo medio nel Regno Unito di **1–3 giorni lavorativi**, con prova di consegna elettronica (POD) e firma all’arrivo.

### Come contatto l’assistenza clienti XLCourier nel Regno Unito?

Scrivi a `customerservice@xlcourier.com` o chiama `07476 947927` indicando il codice `XLC`. XLCourier cita anche live chat, WhatsApp e SMS su [xlcourier.com](https://www.xlcourier.com/).

:::sources
- [XLCourier: Home](https://www.xlcourier.com/) – corriere UK per pacchi pesanti/voluminosi (30–90 kg), 1–3 giorni lavorativi medi, GPS live, firma POD e copertura UK
- [XLCourier: About Us](https://www.xlcourier.com/aboutUs) – flusso TMS/WMS, movimentazione dedicata, POD elettronico e profilo aziendale
- [XLCourier: Track Your Order](https://www.xlcourier.com/trackOrder) – portale pubblico di tracciamento
- [XLCourier: Contact Us](https://www.xlcourier.com/contactUs) – `customerservice@xlcourier.com`, `07476 947927`, contatti DE e sede a Birmingham (`Unit 40, Holly Park Industrial Estate, B24 9PB`) (URL di aiuto collegato da Peek)
- [Universal Parcel Scraper: xlcourier](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xlcourier) – formati `XLC` / `ZX`, regola link `trackOrder?number=`, codici evento `100`–`1600`, orario locale per scansione, parsing depositi e URL di aiuto
:::
