---
title: Tracciamento SHENGAO: numeri SA…GJ, stati e consegna
description: Traccia un pacco SHENGAO (盛傲) da Shenzhen: com'è fatto il numero SA…GJ, cosa vogliono dire gli stati, chi consegna in Italia, dogana e uso di Peek.
slug: tracciamento-shengao
published: 2026-12-06
updated: 2026-12-06
---

SHENGAO (深圳市盛傲国际物流有限公司, Shenzhen Shengao International Logistics) è uno spedizioniere di Shenzhen, in Cina, che porta all'estero le merci per conto dei suoi clienti: esportazione via aerea e via mare, sdoganamento, transito e magazzino, più linee dedicate ai piccoli pacchi dei venditori online. Il suo numero di tracciamento ha 14 caratteri, `SA`, dieci cifre e `GJ`: incollalo nel riquadro qui sopra, oppure cercalo nella casella 快递查询 (ricerca spedizioni) del sito di SHENGAO, shengaoguojiwuliu.com. Peek legge direttamente il tracker di SHENGAO, mostra in inglese le righe cinesi che conosce e converte gli orari di Pechino nel tuo fuso orario.

## Numero di tracciamento SHENGAO: com'è fatto

Le lettere di vettura SHENGAO hanno 14 caratteri: `SA`, dieci cifre e `GJ`. Con cifre inventate:

:::anatomy SA 4829173605 GJ
- SA | Prefisso fisso delle lettere di vettura SHENGAO
- 4829173605 | Dieci cifre: il numero della spedizione
- GJ | Suffisso fisso
:::

| Numero o link (inventato) | Cos'è | Come lo riconosce Peek |
| --- | --- | --- |
| `SA4829173605GJ` | `SA`, dieci cifre e `GJ`: un numero SHENGAO. | Subito, come SHENGAO. |
| `http://www.shengaoguojiwuliu.com/trackIndex.htm?documentCode=SA4829173605GJ` | Un link al tracker di SHENGAO (`trackIndex.htm` o `en/trackIndex.htm`, con `documentCode=`). | Ne prende il numero e lo assegna a SHENGAO. |
| `SA482917360GJ` | Solo nove cifre tra `SA` e `GJ`. | Non ha il formato SHENGAO: controlla se manca una cifra. |

Spazi, trattini e minuscole non contano quando incolli il numero in Peek.

**Dove trovarlo.** SHENGAO lavora per i venditori (il sito offre agli speditori accesso, registrazione e calcolo dei prezzi), quindi il numero te lo dà il negozio, nell'email di spedizione o nei dettagli dell'ordine. Se non lo trovi, leggi [come trovare il numero di tracciamento](guide:find-tracking-number) e [i formati dei numeri di tracciamento](guide:tracking-number-formats).

## Stati del tracciamento SHENGAO spiegati

Il tracker di SHENGAO mescola righe in cinese, in inglese e bilingui. Le principali, nell'ordine abituale (i puntini stanno per una data):

| SHENGAO scrive | Cosa significa per il tuo pacco | Peek mostra |
| --- | --- | --- |
| `货物电子信息已经收到` (in Peek `The electronic cargo information has been received`) | I dati dell'ordine sono arrivati: SHENGAO non ha ancora il pacco. Se ricompare più avanti, non è un passo indietro. | «Etichetta creata» |
| `到达收货点` (in Peek `Arrived at the receiving point`) | Prima scansione nel magazzino di SHENGAO in Cina. | «Preso in carico» |
| `Parcel processed at Shenzhen Sorting Centre.`, `货物离开操作中心` (`Goods leave the operation center`) | Smistamento a Shenzhen e partenza dal centro operativo di SHENGAO. | «In transito» |
| `Customs declaration completed`, `Domestic customs clearance completed` | Dichiarazione e sdoganamento all'esportazione in Cina, prima del volo: il pacco non è fermo. | «In transito» |
| `Expected flight date is …`, `Estimated departure is …` | Il volo è prenotato o stimato: una previsione, non un movimento. | lo stato della scansione precedente |
| `Cargo handed over to the airline`, `The flight has taken off`, `Parcel is leaving Airport, Parcel Leaving Port` | Consegnato alla compagnia aerea e decollato. | «In transito» |
| `Arrived at Destinated Airport` (scritto così), `Parcel arrives at Airport, Parcel Arrival` | Atterrato nel Paese di destinazione: deve ancora passare la dogana d'importazione. | «In transito» |
| `Arrived at customs clearance warehouse`, `货物在目的地港清关中: The cargo is currently under customs clearance at the destination port` | Nel magazzino doganale del Paese di destinazione, sdoganamento all'importazione in corso. | «In dogana» |
| `Customs clearance completed`, `Custom clearance completed` | Sdoganato: il pacco riparte. | «In transito» |
| `Delivery to final service provider` | Affidato al corriere che consegna nel tuo Paese. | «In transito» |
| `Shipment Received in Depot`, `Shipment Data Processed` | Nel deposito del corriere finale. | «In transito» |
| `Out for Delivery` | Sul furgone per la consegna. | «In consegna» |
| `Delivered` | Consegnato. | «Consegnato» |

**Orari.** SHENGAO registra ogni riga in ora di Pechino, anche quelle copiate dal corriere finale: sul suo sito l'ora di una scansione fatta in Italia è avanti di 7 ore in inverno (6 in estate). Peek te le mostra nel tuo fuso orario.

## Chi consegna i pacchi SHENGAO in Italia

SHENGAO si occupa dell'accettazione nel magazzino di Shenzhen, della dogana in uscita e del volo; la consegna finale la fa un corriere locale. Per l'Italia, nelle cronologie lette da Peek, il tracker di SHENGAO riporta le scansioni di [iMile](carrier:imile), con la fase di iMile in inglese davanti alla frase, per esempio `In Transit, Your order has arrived at 【…】` (tra 【】 c'è il centro iMile). Peek legge queste righe con le regole di iMile. Peek non prende da SHENGAO un numero iMile e resta su SHENGAO fino alla consegna: se il venditore ti dà il codice iMile, aggiungilo come pacco a parte.

**Tentativi e ritiro.** Secondo la sua Carta dei servizi, iMile Italy fa «di norma, fino a due tentativi di consegna, ove le circostanze operative lo consentano» e «non dispone di sportelli, punti vendita o altri locali aperti al pubblico per l’acquisto o la gestione dei servizi». La Carta non indica punti di ritiro né quanti giorni resta in giacenza un pacco non consegnato. Vedi anche [consegna mancata](guide:missed-delivery).

**Niente pagamenti alla consegna.** iMile «non richiede ai destinatari alcun pagamento al momento della consegna delle spedizioni». Se ti arriva un SMS che chiede soldi per un pacco SHENGAO o iMile, leggi la guida sugli [SMS truffa](guide:delivery-scam-texts).

**Dogana.** Un pacco dalla Cina arriva da fuori dell'UE, e gli oneri sono tre voci distinte. Il **dazio doganale** di 3 € per articolo si applica dal 1° luglio 2026 agli ordini online fino a 150 €: un articolo è un gruppo di prodotti con lo stesso codice merci e lo stesso Paese d'origine, quindi per due magliette paghi 3 €, per una maglietta e un paio di pantaloni 6 €. Si aggiunge all'**IVA** e alle spese di consegna. Dal 1° novembre 2026 c'è anche la **tassa di gestione dell'Unione** (*Union Handling Fee*): 2 € per articolo, qualunque sia il valore, a sua volta soggetta a IVA. Secondo Your Europe il dazio lo riscuote il venditore o il vettore, e può essere già compreso in quello che hai pagato online. SHENGAO non pubblica come vengono riscossi sui suoi pacchi: se li hai già pagati con l'ordine, te lo sa dire il negozio. Approfondisci in [pacco fermo in dogana](guide:customs).

## Pacco SHENGAO fermo, non trovato o in ritardo

**Non trovato.** Controlla le dieci cifre tra `SA` e `GJ`. Finché i dati del venditore non arrivano a SHENGAO, il suo tracker non ha nulla per quel numero: Peek mostra «In attesa di SHENGAO» e continua a controllare. Se dopo due giorni SHENGAO non lo conosce ancora e nessun servizio di tracciamento risponde, Peek mostra «Controlla il numero di tracciamento»: chiedi al venditore di confermartelo.

**Solo `货物电子信息已经收到`.** Il venditore ha registrato l'ordine ma SHENGAO non ha ancora scansionato il pacco. Dopo un giorno così, Peek scrive «Il mittente non l’ha ancora affidato a SHENGAO.» Se passano diversi giorni, chiedi al negozio se l'ha spedito davvero.

**Fermo dopo il volo o su una previsione di volo.** Dopo `Expected flight date is …`, tra l'attesa del volo, gli scali e la dogana d'importazione possono passare diversi giorni senza nuove righe. Leggi [perché il tracciamento non si aggiorna](guide:tracking-not-updating) e [tracciare un pacco dalla Cina](guide:tracking-from-china).

**In dogana.** Con `Arrived at customs clearance warehouse` il pacco aspetta lo sdoganamento. Se ti chiedono di pagare qualcosa, vedi [pacco fermo in dogana](guide:customs); se resta fermo per giorni, avvisa il venditore.

**Consegnato ma non ricevuto, smarrito, danneggiato o restituito.** Controlla cassetta, portineria e vicini, poi scrivi al negozio: ha prenotato lui la spedizione con SHENGAO, quindi rimborso o nuovo invio chiedili al venditore. Per un problema di consegna in Italia puoi fare reclamo anche a iMile: la Carta vale per i destinatari e promette una risposta scritta entro 45 giorni dal ricevimento del reclamo completo. Vedi [consegnato ma non ricevuto](guide:delivered-not-received), [pacco smarrito](guide:lost-parcel), [pacco danneggiato](guide:damaged-parcel) e [pacco restituito al mittente](guide:returned-to-sender).

## Contatti e assistenza clienti SHENGAO

SHENGAO non indica un servizio clienti per i destinatari. Il sito, solo in cinese, riporta soltanto un numero di cellulare accanto a 在线咨询 (consulenza online), senza orari; la pagina 联系我们 (contatti) è vuota e non c'è un indirizzo email. Per ritardi, rimborsi o pacchi smarriti rivolgiti al negozio da cui hai comprato.

Per la consegna in Italia, i contatti di iMile come li riporta la sua Carta dei servizi il 6 dicembre 2026:

- **Servizio Clienti**: +39 02 8126 0882, dal lunedì al venerdì, dalle 9:00 alle 18:00, esclusi i giorni festivi italiani.
- **Email**: servizioclienti.it@imile.me.
- **Modulo online**: www.imile.com/IT-it/CustomerService/CustomerSupport.

## Tracciare un pacco SHENGAO con Peek

Peek segue oltre 5.500 corrieri, SHENGAO compreso: un numero `SA…GJ` o un link del tracker di SHENGAO viene riconosciuto subito. Peek legge lo stato, ogni riga con il suo luogo e il Paese di destinazione, e lascia fuori colli, peso, riferimento del cliente, nomi, indirizzo, codici postali, firma, prova di consegna e dati di pagamento. Non c'è una data di consegna prevista, perché SHENGAO non la fornisce.

Mentre tieni aperto il pacco, o quando è «In consegna» e hai le notifiche attive, Peek controlla SHENGAO fino a ogni 10 minuti (fino a ogni 2 minuti nel giorno in cui è in consegna, dalle 6:00 sull'orologio del corriere); altrimenti ogni ora, e ogni 6 ore dopo sette giorni senza novità su «Etichetta creata». Se risponde solo un servizio di tracciamento: ogni ora, ogni 3 ore dopo un giorno senza novità, fino a ogni 15 minuti quando è in consegna. Con le notifiche del pacco disattivate e nessuno che abbia aperto Peek o il link del pacco nell'ultima ora, ogni 6 ore, anche in consegna.

Se un pacco su «Etichetta creata», «Preso in carico» o «In transito» resta quattro giorni senza nuove scansioni, Peek mostra il giorno dell'ultima («Nessun aggiornamento da lun 12 ott») e la nota «Spesso un pacco resta in silenzio durante un lungo volo, in dogana o nel fine settimana.» Dopo più di tre settimane la nota diventa «Niente di nuovo da più di tre settimane. Se il pacco non è ancora arrivato, contatta il venditore.» Un pacco ancora su «Etichetta creata» non riceve queste note.

Puoi scegliere gli avvisi per «Ogni scansione», «Passaggi importanti» o «Solo la consegna». Peek segue solo il tracciamento: non può contattare SHENGAO, iMile o il venditore per te, né cambiare la consegna.

## Domande sul tracciamento SHENGAO

### Cos'è SHENGAO (盛傲)?

È 深圳市盛傲国际物流有限公司 (Shenzhen Shengao International Logistics), uno spedizioniere di Shenzhen che, per conto dei clienti, esporta merci via aerea e via mare, le sdogana e gestisce transito e magazzino. Per i venditori online offre piccoli pacchi internazionali, espressi e linee dedicate, tra cui linee verso gli Stati Uniti e il servizio ETK (国际E特快).

### Chi consegna i pacchi SHENGAO in Italia?

Un corriere locale: nelle cronologie lette da Peek, per l'Italia il tracker di SHENGAO riporta le scansioni di iMile. Peek non riceve da SHENGAO il numero iMile: se ti serve, chiedilo al venditore.

### Cosa significa `Arrived at customs clearance warehouse`?

Che il pacco è nel magazzino doganale del Paese di destinazione e aspetta lo sdoganamento all'importazione: Peek lo mostra come «In dogana». Di solito segue `Customs clearance completed`, e il pacco riparte verso il corriere finale.

### Come contatto SHENGAO per un pacco in ritardo o smarrito?

SHENGAO non indica un servizio clienti per i destinatari: il sito, in cinese, mostra solo un numero di cellulare per la consulenza online. Scrivi al negozio da cui hai comprato; per la consegna in Italia puoi rivolgerti anche a iMile.

:::sources
- [SHENGAO: 深圳市盛傲国际物流有限公司 (home)](http://www.shengaoguojiwuliu.com/) – ragione sociale, casella 快递查询, accesso e registrazione per gli speditori, linee di piccoli pacchi (Stati Uniti, ETK), numero di cellulare per la consulenza online
- [SHENGAO: 公司介绍 (profilo aziendale)](http://www.shengaoguojiwuliu.com/about.html) – esportazione via aerea e via mare, sdoganamento, transito e magazzino per conto dei clienti
- [SHENGAO: 产品展示 (prodotti)](http://www.shengaoguojiwuliu.com/products/default.html) – linee di piccoli pacchi, espressi e linee dedicate
- [SHENGAO: 联系我们 (contatti)](http://www.shengaoguojiwuliu.com/contact.html) – pagina senza contatti
- [iMile: Carta dei servizi](https://www.imile.com/IT-it/service-charter) – fino a due tentativi, nessuno sportello, nessun pagamento alla consegna, imballo danneggiato, reclami e risposta entro 45 giorni, contatti e orari del Servizio Clienti
- [Agenzia delle Dogane e dei Monopoli: Avviso Union Handling Fee (PDF)](https://www.adm.gov.it/portale/documents/20182/6262318/Avviso+e-commerce+-+le+novit%C3%A0+dal+1+novembre++2026+-+UNION+HANDLING+FEE+%28UHF%29.pdf/cfe7b95c-e4c6-3a05-3531-3c6b26d27a7e?version=1.1&t=1793003680444) – tassa di gestione dell'Unione di 2 € per articolo dal 1° novembre 2026, qualunque sia il valore, soggetta a IVA; dazio di 3 € in vigore dal 1° luglio 2026
- [Your Europe: Spedizione e consegna](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_it.htm) – dazio di 3 € per articolo sugli ordini fino a 150 €, oltre a IVA e spese di consegna, riscosso dal venditore o dal vettore; cos'è un articolo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formato `SA…GJ` e link, tracker Hualei di SHENGAO, diciture e stati, traduzione inglese delle righe cinesi, ora di Pechino, righe di iMile per l'Italia, dati mostrati e scartati
:::
