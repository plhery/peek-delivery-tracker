---
title: Tracciamento PWB (Paiwanbang): numeri PWB…CN e stati
description: Traccia un pacco PWB (派万邦) da Shenzhen: com'è fatto il numero PWB…CN, cosa vogliono dire gli stati, chi consegna in Italia, dogana e uso di Peek.
slug: tracciamento-pwb
published: 2026-12-06
updated: 2026-12-25
---

PWB (深圳市派万邦科技物流有限公司, Shenzhen Paiwanbang Technology Logistics) è una società di logistica di Shenzhen, in Cina, che spedisce all'estero per chi vende online: spedizioni e-commerce transfrontaliere, spedizioni espresso internazionali, trasporto aereo e marittimo, servizi di magazzino in tutto il mondo e soluzioni per chi vende su Amazon. Il suo numero di tracciamento ha 14 caratteri, `PWB`, nove cifre e `CN`: incollalo nel riquadro qui sopra, oppure cercalo nella casella 包裹追踪 (tracciamento pacchi) del sito di PWB, pwbpost.com, che accetta più numeri, uno per riga. Peek legge direttamente il tracker di PWB, ti mostra le righe come le scrive PWB, in inglese, in cinese o in tutte e due le lingue, e converte gli orari di Pechino nel tuo fuso orario.

## Numero di tracciamento PWB: com'è fatto

Le lettere di vettura PWB hanno 14 caratteri: `PWB`, nove cifre e `CN`. Con cifre inventate:

:::anatomy PWB 482917360 CN
- PWB | Prefisso fisso dei numeri PWB
- 482917360 | Nove cifre: il numero della spedizione
- CN | Suffisso fisso
:::

| Numero o link (inventato) | Cos'è | Come lo riconosce Peek |
| --- | --- | --- |
| `PWB482917360CN` | `PWB`, nove cifre e `CN`: un numero PWB. | Subito, come PWB. |
| `http://www.pwbpost.com:8082/trackIndex.htm?documentCode=PWB482917360CN` | Un link al tracker di PWB (`trackIndex.htm` con `documentCode=`). | Ne prende il numero e lo assegna a PWB. |
| `PWB48291736CN` | Solo otto cifre tra `PWB` e `CN`. | Non ha il formato PWB: controlla se manca una cifra. |

Spazi, trattini e minuscole non contano quando incolli il numero in Peek.

**Dove trovarlo.** PWB lavora per i venditori (il sito offre agli speditori accesso e registrazione al suo sistema), quindi il numero te lo dà il negozio, nell'email di spedizione o nei dettagli dell'ordine. Se non lo trovi, leggi [come trovare il numero di tracciamento](guide:find-tracking-number) e [i formati dei numeri di tracciamento](guide:tracking-number-formats).

## Stati del tracciamento PWB spiegati

Il tracker di PWB scrive in inglese, in cinese o in tutte e due le lingue, a volte nella stessa riga. Le righe principali, nell'ordine abituale (i puntini stanno per una data):

| PWB scrive | Cosa significa per il tuo pacco | Peek mostra |
| --- | --- | --- |
| `货物电子信息已经收到` | I dati elettronici dell'ordine sono arrivati: PWB non ha ancora il pacco. | «Etichetta creata» |
| `Order information has been transmitted to DPD.` | PWB ha passato i dati dell'ordine a DPD, il suo partner per l'ultimo tratto all'estero. La riga non sposta il pacco e non riporta un numero DPD. | lo stato resta quello di prima |
| `Package received and scanned at warehouse到达收货点` | Prima scansione nel magazzino di PWB a Shenzhen. | «Preso in carico» |
| `Package departed from the warehouse`, `Customs export clearance completed` | Il pacco lascia il magazzino ed è sdoganato all'esportazione in Cina. | «In transito» |
| `预计配载航班…月…日,Expected flight on …` | Il pacco è previsto sul volo di quel giorno, che deve ancora partire. | «In transito» |
| `Package in transit to destination country`, `Package arrived at destination country` | Il volo è partito, poi è atterrato nel Paese di destinazione. | «In transito» |
| `目的港已提货 Delivery has been made at the destination port` | Ritirato presso la compagnia aerea all'aeroporto di arrivo, prima della dogana d'importazione: non è la consegna a te. | «In transito» |
| `Customs import clearance completed, awaiting pickup by local carrier` | Sdoganato all'importazione, aspetta il corriere locale. | «In transito» |
| `Package picked up by last-mile carrier` | Il corriere dell'ultimo tratto ha preso il pacco. | «In transito» |
| `In transito, La spedizione è in transito` | Riga del corriere che consegna in Italia, copiata da PWB: il pacco viaggia. | «In transito» |

**Orari.** PWB scrive gli orari senza fuso orario. Peek li legge in ora di Pechino, 7 ore avanti rispetto all'Italia in inverno e 6 in estate, e te li mostra nel tuo fuso orario.

## Chi consegna i pacchi PWB in Italia

PWB si occupa del magazzino a Shenzhen, della dogana in uscita e del volo; la consegna finale la fa un corriere locale. Il sito di PWB non dice quale corriere consegna in Italia. Nelle cronologie per l'Italia lette da Peek, il tracker di PWB copia la riga in italiano del corriere locale, `In transito, La spedizione è in transito`, senza nominarlo né darne il numero. La riga `Order information has been transmitted to DPD.` indica DPD come partner all'estero, ma PWB non pubblica per quali Paesi.

Peek non riceve da PWB un numero del corriere locale, quindi resta su PWB fino alla fine. Chiedi al venditore chi consegna e con quale numero: se te lo dà, aggiungilo a Peek come pacco a parte.

**Tentativi e ritiro.** Quanti tentativi fa il corriere, dove lascia l'avviso e per quanti giorni tiene il pacco in giacenza dipendono da chi consegna: quando lo sai, guarda le sue regole e la guida sulla [consegna mancata](guide:missed-delivery).

**Dogana.** Un pacco dalla Cina arriva da fuori dell'UE, e gli oneri sono tre voci distinte. Il **dazio doganale** di 3 € per articolo si applica dal 1° luglio 2026 agli ordini online fino a 150 €: un articolo è un gruppo di prodotti con lo stesso codice merci e lo stesso Paese d'origine, quindi per due magliette paghi 3 €, per una maglietta e un paio di pantaloni 6 €. Si aggiunge all'**IVA** e alle spese di consegna. Dal 1° novembre 2026 c'è anche la **tassa di gestione dell'Unione** (*Union Handling Fee*): 2 € per articolo, qualunque sia il valore, a sua volta soggetta a IVA. Secondo Your Europe il dazio lo riscuote il venditore o il vettore, e può essere già compreso in quello che hai pagato online. PWB non pubblica come vengono riscossi sui suoi pacchi: se li hai già pagati con l'ordine, te lo sa dire il negozio. Approfondisci in [pacco fermo in dogana](guide:customs).

**Richieste di pagamento.** Prima di pagare un importo chiesto via SMS o email per un pacco PWB, verifica chi lo chiede: leggi la guida sugli [SMS truffa](guide:delivery-scam-texts).

## Pacco PWB fermo, non trovato o in ritardo

**Non trovato.** Controlla le nove cifre tra `PWB` e `CN`. Finché i dati del venditore non arrivano a PWB, il suo tracker non ha nulla per quel numero: Peek mostra «In attesa di PWB» e continua a controllare. Se dopo due giorni PWB non lo conosce ancora e nessun servizio di tracciamento risponde, Peek mostra «Controlla il numero di tracciamento»: chiedi al venditore di confermartelo.

**Solo `货物电子信息已经收到`, con o senza la riga su DPD.** Il venditore ha registrato l'ordine ma PWB non ha ancora scansionato il pacco in magazzino. Dopo un giorno così, Peek scrive «Il mittente non l’ha ancora affidato a PWB.» Se passano diversi giorni, chiedi al negozio se l'ha spedito davvero.

**Fermo su `预计配载航班…` o dopo il volo.** L'attesa del volo, il viaggio e la dogana d'importazione possono lasciare il tracciamento fermo per diversi giorni. Leggi [perché il tracciamento non si aggiorna](guide:tracking-not-updating) e [tracciare un pacco dalla Cina](guide:tracking-from-china).

**Fermo dopo `Package picked up by last-mile carrier`.** Da qui il pacco si segue sul tracciamento del corriere locale. Chiedi al venditore chi consegna e con quale numero.

**Consegnato ma non ricevuto, smarrito, danneggiato o restituito.** Controlla cassetta, portineria e vicini, poi scrivi al negozio: ha prenotato lui la spedizione con PWB, quindi rimborso o nuovo invio chiedili al venditore. Vedi [consegnato ma non ricevuto](guide:delivered-not-received), [pacco smarrito](guide:lost-parcel), [pacco danneggiato](guide:damaged-parcel) e [pacco restituito al mittente](guide:returned-to-sender).

## Contatti e assistenza clienti PWB

PWB non indica un servizio clienti per i destinatari. Il sito, solo in cinese, mostra sotto 全国统一客服电话 (numero unico del servizio clienti) non un numero di telefono ma un indirizzo email qq.com, e non riporta un indirizzo postale né orari: così il 6 dicembre 2026. Per ritardi, rimborsi o pacchi smarriti rivolgiti al negozio da cui hai comprato: è lui il cliente di PWB.

## Tracciare un pacco PWB con Peek

Peek segue oltre 5.500 corrieri, PWB compreso: un numero `PWB…CN` o un link del tracker di PWB viene riconosciuto subito. Peek legge lo stato, ogni riga con il suo luogo e il Paese di destinazione, e lascia fuori colli, peso, riferimento del cliente, firma, prova di consegna e dati di pagamento. Se PWB registra il pacco con un altro numero di tracciamento, Peek lo mostra accanto a «PWB lo traccia con il numero». Non c'è una data di consegna prevista, perché PWB non la fornisce.

Mentre tieni aperto il pacco, o quando è «In consegna» e hai le notifiche attive, Peek controlla PWB fino a ogni 10 minuti (fino a ogni 2 minuti nel giorno in cui è in consegna, dalle 6:00 sull'orologio del corriere); altrimenti ogni ora, e ogni 6 ore dopo sette giorni senza novità su «Etichetta creata». Nel giorno della consegna, dopo qualche ora senza novità, Peek controlla meno spesso. Se risponde solo un servizio di tracciamento: ogni ora, ogni 3 ore dopo un giorno senza novità, fino a ogni 15 minuti quando è in consegna. Con le notifiche del pacco disattivate e nessuno che abbia aperto Peek o il link del pacco nell'ultima ora, ogni 6 ore, anche in consegna.

Se un pacco su «Etichetta creata», «Preso in carico» o «In transito» resta quattro giorni senza nuove scansioni, Peek mostra il giorno dell'ultima («Nessun aggiornamento da lun 12 ott») e la nota «Spesso un pacco resta in silenzio durante un lungo volo, in dogana o nel fine settimana.» Dopo più di tre settimane la nota diventa «Niente di nuovo da più di tre settimane. Se il pacco non è ancora arrivato, contatta il venditore.» Un pacco ancora su «Etichetta creata» non riceve queste note.

Puoi scegliere gli avvisi per «Ogni scansione», «Passaggi importanti» o «Solo la consegna». Peek segue solo il tracciamento: non può contattare PWB, il corriere locale o il venditore per te, né cambiare la consegna.

## Domande sul tracciamento PWB

### Cos'è PWB (Paiwanbang)?

È 深圳市派万邦科技物流有限公司 (Shenzhen Paiwanbang Technology Logistics), una società di logistica di Shenzhen per l'e-commerce transfrontaliero: spedizioni espresso internazionali, trasporto aereo e marittimo, servizi di magazzino e soluzioni per chi vende su Amazon. Secondo il suo sito collabora con DHL, UPS, FedEx, TNT e con i servizi postali internazionali per piccoli pacchi, e ha diverse linee dedicate.

### Chi consegna i pacchi PWB in Italia?

Un corriere locale che PWB non nomina: il suo tracker ne copia la riga in italiano `In transito, La spedizione è in transito`, ma senza il nome né un numero. Se ti servono, chiedili al venditore.

### Cosa significa `目的港已提货 Delivery has been made at the destination port`?

Che il carico è stato ritirato presso la compagnia aerea all'aeroporto di destinazione, prima della dogana d'importazione. Non è la consegna a casa tua: Peek mostra «In transito». Poi arrivano lo sdoganamento (`Customs import clearance completed, awaiting pickup by local carrier`) e il passaggio al corriere locale.

### Come contatto PWB per un pacco in ritardo o smarrito?

PWB non indica un servizio clienti per i destinatari: il sito, in cinese, mostra solo un indirizzo email qq.com e nessun numero di telefono. Scrivi al negozio da cui hai comprato.

:::sources
- [PWB: 深圳市派万邦科技物流有限公司 (home)](http://www.pwbpost.com/) – ragione sociale, casella 包裹追踪 per numeri d'ordine o di tracciamento uno per riga, accesso e registrazione per gli speditori, email qq.com sotto 全国统一客服电话
- [PWB: 公司介绍 (profilo aziendale)](http://www.pwbpost.com/about.html) – e-commerce transfrontaliero, espressi, trasporto aereo e marittimo, magazzini, soluzioni Amazon, collaborazione con DHL, UPS, FedEx, TNT e piccoli pacchi postali, linee dedicate
- [PWB: 联系我们 (contatti)](http://www.pwbpost.com/contact.html) – nessun numero di telefono, indirizzo o orario
- [PWB: 客服中心 (servizio clienti)](http://www.pwbpost.com/kfzx.html) – stesso contatto email, nessun telefono
- [Agenzia delle Dogane e dei Monopoli: Avviso Union Handling Fee (PDF)](https://www.adm.gov.it/portale/documents/20182/6262318/Avviso+e-commerce+-+le+novit%C3%A0+dal+1+novembre++2026+-+UNION+HANDLING+FEE+%28UHF%29.pdf/cfe7b95c-e4c6-3a05-3531-3c6b26d27a7e?version=1.1&t=1793003680444) – tassa di gestione dell'Unione di 2 € per articolo dal 1° novembre 2026, qualunque sia il valore, soggetta a IVA; dazio di 3 € in vigore dal 1° luglio 2026
- [Your Europe: Spedizione e consegna](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_it.htm) – dazio di 3 € per articolo sugli ordini fino a 150 €, oltre a IVA e spese di consegna, riscosso dal venditore o dal vettore; cos'è un articolo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formato `PWB…CN` e link, tracker Hualei di PWB, diciture e stati (riga su DPD, volo previsto, riga italiana del corriere locale), ora di Pechino, nessun numero del corriere locale, dati mostrati e scartati
:::
