---
title: Tracciamento JCEX: codici JCZ, stati e chi consegna
description: Traccia un pacco JCEX dalla Cina: com’è fatto il codice JCZ, cosa significano gli stati, chi consegna nel tuo paese e chi contattare in caso di blocco.
slug: tracciamento-jcex
published: 2026-11-28
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) è una società logistica di Hangzhou, in Cina, che spedisce pacchi all’estero per venditori online e li affida a un corriere del tuo paese per l’ultimo tratto, come [USPS](carrier:usps) negli Stati Uniti o Colissimo in Francia. Traccia il codice sul sito di JCEX, [track.jcex.com](https://track.jcex.com/), oppure nel riquadro qui sopra. Te lo fornisce il negozio nei dettagli di spedizione dell’ordine.

## Numero di tracciamento JCEX: com’è fatto

JCEX non pubblica alcun formato per i suoi codici. Le sue lettere di vettura iniziano con JCZ e terminano con DH o IN. Con cifre inventate:

| Codice | Che cos’è |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 cifre e DH (o IN, come `JCZ1234567890IN`): una lettera di vettura JCEX. |
| `JCZ123456789DH` | Solo 9 cifre: codice digitato male, non corrisponde al formato JCEX. |

In Peek lettere minuscole e spazi non contano. Il sito di JCEX accetta fino a 100 codici alla volta, separati da virgole.

**Dove trovarlo.** Nessuna pagina JCEX spiega come ricevi il codice. È il venditore a prenotare la spedizione e a comunicarti il numero nell’e-mail di spedizione o nella pagina dell’ordine. Se non riesci a trovarlo, vedi [come trovare il numero di tracciamento](guide:find-tracking-number).

**Un secondo codice.** Il sito di JCEX può mostrare un secondo codice, `跟踪单号` (numero di tracciamento), accanto alla lettera di vettura quando JCEX lo compila. Peek non lo legge: quando la consegna è affidata a USPS o Colissimo, nella cronologia di JCEX compaiono invece direttamente le loro scansioni.

## Stati del tracciamento JCEX: cosa significano

Il sito di tracciamento JCEX è solo in cinese, ma il testo di ogni riga può essere in inglese, in cinese o in entrambe le lingue, dopo un fuso UTC, un orario e una località. Ecco le righe che si incontrano più spesso, nell’ordine abituale, con lo stato mostrato da Peek quando ciascuna è la più recente:

| JCEX scrive | Cosa significa per te | In Peek |
| --- | --- | --- |
| `Shipment order info received` | Il venditore ha inviato l’ordine a JCEX. JCEX non ha ancora il pacco. | «Etichetta creata» |
| `Arrive at the delivery point` | Il magazzino di JCEX in Cina ha ricevuto il pacco. Non è un punto di consegna vicino a te. | «In transito» |
| `Item outbound in sorting center` | Ha lasciato il centro di smistamento di JCEX. | «In transito» |
| `Departed from origin facility to airport` | È diretto all’aeroporto. | «In transito» |
| `Flight dispatched（航班已飞）` | Il volo è partito. | «In transito» |
| `Flight arrived（航班已落地）` | È atterrato nel paese di destinazione. | «In transito» |
| `Customs held（清关中）` | Dogana d’importazione. La parte in cinese significa «sdoganamento in corso»: non indica necessariamente un problema. | «In dogana» |
| `Clearance processing complete（清关完成）` | Ha superato la dogana. | «In transito» |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | In attesa del camion verso il corriere incaricato della consegna. | «In transito» |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Consegnato al deposito del corriere locale, non a te. | «In transito» |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Il corriere incaricato della consegna ha il pacco. | «In transito» |
| `out for delivery` | In consegna. | «In consegna» |
| `Delivered` | Consegnato a te. | «Consegnato» |

`The order information has been sent` e `货物电子信息已经收到` significano la stessa cosa della prima riga, mentre `到达收货点(包裹已入库)` indica che un punto di raccolta JCEX ha registrato l’ingresso del pacco. `under clearance` corrisponde alla dogana d’importazione e `CUSTOMS CLEARANCE COMPLETE` alla sua conclusione. `InTransit_Arrival` e `InTransit_Departure` segnalano un hub a Hong Kong, e `turck transferring（卡车运输中）` (refuso di JCEX) un pacco su camion. Dopo il passaggio di mano compaiono le righe del corriere che consegna: quelle di USPS in inglese, come `Departed USPS Regional Facility`, `In Transit to Next Facility` e `ARRIVAL AT POST OFFICE` (tutte «In transito»), oppure quelle di Colissimo in francese. Di Colissimo, `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (presso il centro di distribuzione locale, in preparazione per il giro di consegne) appare come «In consegna», e `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` come «Tentativo di consegna». `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` è soltanto l’etichetta del corriere locale, prima che riceva il pacco: «Etichetta creata».

Sopra l’elenco delle righe, il sito di JCEX classifica ogni pacco con un’etichetta riepilogativa spiegata in una nota: `收到信息` (in attesa di ritiro), `运输中` (in transito), `到达待取` (in attesa presso un punto di consegna), `派送途中` (in consegna), `投递失败` (tentativo di consegna fallito), `可能异常` (possibile problema), `运输过久` (in transito da molto tempo senza consegna) oppure `查询不到` (nessun tracciamento trovato).

Due dettagli confondono spesso chi aspetta un pacco. JCEX registra come consegnato il passaggio al deposito del corriere locale, quindi la sua pagina può etichettare il pacco `已签收` (firmato/consegnato) mentre è ancora in mano a quel corriere: leggi sempre le righe più recenti. Inoltre `Arrive at the delivery point` compare all’inizio, in Cina, non vicino a casa tua.

## Chi consegna i pacchi JCEX

JCEX non consegna direttamente nel tuo paese. Le sue pagine indicano che i piccoli pacchi (fino a 2 kg, via aerea) sono consegnati dalle poste, mentre i pacchi espressi più pesanti dalle poste o da un corriere commerciale. Nelle cronologie lette sul sito di JCEX, USPS ha effettuato la consegna negli Stati Uniti e Colissimo, il servizio pacchi di [La Poste](carrier:la-poste), in Francia.

JCEX non pubblica regole su tentativi di consegna, avvisi di giacenza, punti di ritiro o giorni di custodia: valgono quelle del corriere che consegna, e le sue righe nella cronologia di JCEX indicano cos’ha fatto. In una cronologia francese, Colissimo ha segnalato di non aver potuto consegnare il pacco e che lo avrebbe rimesso in consegna il giorno successivo (domenica e festivi esclusi). Peek non mostra il codice proprio di quel corriere, quindi chiedilo al venditore se hai bisogno di riprogrammare una consegna.

## Pacco JCEX in ritardo o tracciamento fermo

**Chi può intervenire.** I clienti di JCEX sono i venditori che spediscono con essa. JCEX non pubblica alcuna procedura di reclamo per i destinatari: per un pacco in ritardo, smarrito, danneggiato o restituito rivolgiti al venditore o al marketplace su cui hai acquistato.

**Nessun tracciamento ancora.** Il sito di JCEX mostra `查询不到` senza righe sia per una lettera di vettura nuova non ancora scansionata sia per un codice che non conosce; nel frattempo Peek mostra «In attesa di JCEX». Se la risposta di JCEX elenca la lettera di vettura, questo stato resta fino alla prima scansione, senza chiedere di verificare il codice. Se dopo due giorni JCEX non conosce ancora il numero e nessun altro ha risposto per esso, Peek mostra «Dopo due giorni il corriere non riconosce ancora questo numero. Controllalo, scegli un altro corriere o elimina il pacco.» e da quel momento controlla una volta al giorno, e una volta a settimana trascorsa una settimana da quando lo hai aggiunto. In ogni caso, se non cambia nulla, verifica il codice con il venditore. Se il giorno dopo `Shipment order info received` è ancora l’unica riga, Peek segnala che il venditore non ha ancora affidato il pacco a JCEX: chiedi al venditore quando lo farà.

**Nessun aggiornamento.** JCEX non indica dopo quanto tempo un pacco venga considerato `运输过久`. Se non si muove nulla, chiedi al venditore, che ha prenotato la spedizione e può contattare JCEX. Approfondisci in [perché il tracciamento non si aggiorna](guide:tracking-not-updating) e [tracciare pacchi dalla Cina](guide:tracking-from-china); per fermi in dogana o costi d’importazione, che nell’UE ora includono una commissione di gestione di 2 € per categoria di prodotto (in vigore dal 1° novembre 2026), vedi [pacco fermo in dogana](guide:customs).

**Consegnato ma non ricevuto.** Verifica che la riga di consegna provenga dal corriere locale, non dal passaggio di mano di JCEX. Se è così, vedi [consegnato ma non ricevuto](guide:delivered-not-received).

## Numero di telefono e assistenza clienti JCEX

Al 21 ottobre 2026, JCEX elenca un unico insieme di canali, tutti in Cina:

- **Linea telefonica:** 400-887-1083, numero di assistenza cinese, dalle 9:00 alle 18:00 ora cinese, dal lunedì al venerdì. Chiuso nei fine settimana e nei giorni festivi.
- **E-mail:** cs@jcex.com.cn, indicata nel piè di pagina del sito come indirizzo per i reclami.
- **WeChat:** un account di assistenza clienti, indicato nel piè di pagina del sito con gli stessi orari.
- **Sede centrale:** Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Cina.

La pagina dei contatti elenca anche filiali in tutta la Cina rivolte ai venditori, ma nessun recapito per i destinatari all’estero. Per l’ordine chiedi al venditore; per la consegna finale, al corriere che consegna.

## Seguire un pacco JCEX con Peek

[Peek](/) identifica subito JCEX da un numero `JCZ…DH` o `JCZ…IN`, formato che nessun altro corriere del suo catalogo condivide. Puoi incollare anche un link di track.jcex.com contenente `?nums=` e il codice. Peek traccia soltanto le lettere di vettura JCZ di JCEX: se hai un numero d’ordine, chiedi la lettera di vettura al venditore.

Peek legge il tracciamento diretto di JCEX e mostra lo stato, la cronologia con il luogo di ogni scansione su una mappa, l’ora di consegna e il paese di destinazione. Mostra il testo inglese della riga quando JCEX lo fornisce e le righe del corriere locale così come le ha scritte, tranne corrispondenze esatte come `Delivered`, che appaiono nelle parole di Peek. `Arrive at the delivery point` e il passaggio al deposito contano come «In transito», non come pronto per il ritiro o consegnato. L’orario di ogni scansione viene letto nel fuso orario fornito da JCEX, quello della Cina o del tuo paese, e mostrato nel tuo fuso orario. Le righe datate dopo la consultazione e la sequenza che JCEX a volte scrive in anticipo fino al passaggio di mano non sono scansioni: Peek le esclude dalle scansioni e mostra una sola volta le righe ripetute da JCEX. Una riga scritta in anticipo da JCEX non vale mai come scansione: non cambia stato né data prevista e non invia notifiche. La cronologia si apre quindi con «Il sito di JCEX mostra in anticipo tutto il percorso, consegna compresa. Quei passaggi non sono scansioni reali.» finché il pacco non è consegnato o restituito, e «Mostrali» elenca quelle righe, in grigio, ciascuna con «Previsto per» e il relativo giorno finché quel giorno non è arrivato, «Scritto in anticipo per» una volta passato. Se una di queste è una consegna la cui ora è arrivata e nessuna scansione dice che il pacco è stato consegnato o restituito, Peek aggiunge sotto lo stato: «Il sito di JCEX mostra una consegna scritta in anticipo, non una scansione reale. Se non è arrivato nulla, contatta il venditore.»

Poiché JCEX non nomina il corriere finale e Peek non legge il secondo codice, Peek segue il numero JCEX fino alla fine anziché passare a USPS o Colissimo, le cui scansioni arrivano comunque nella cronologia di JCEX. Per JCEX non vengono mostrati data di consegna prevista, servizio né prova di consegna.

A pacco aperto o nel giorno di consegna con notifiche attive, controlla fino a ogni 10 minuti, oppure ogni 2 minuti dalle 6:00 ora locale nel giorno in cui il pacco è in consegna, finché risponde il sito di JCEX (solo tramite servizi di tracciamento, ogni ora, ogni 3 ore dopo un giorno senza novità e fino a ogni 15 minuti quel giorno); altrimenti ogni ora. Può avvisarti a ogni scansione, solo per i passaggi importanti oppure «Solo la consegna». Dopo due giorni senza novità (12 ore mentre il pacco resta su «Etichetta creata» o «Preso in carico»), Peek controlla ogni ora, e ogni 6 ore dopo sette giorni senza novità su «Etichetta creata». Quando le notifiche del pacco sono disattivate e nessuno ha aperto Peek o il link del pacco da un'ora, Peek lo controlla ogni 6 ore, anche quando è in consegna. Non può contattare JCEX o il venditore al posto tuo.

## Domande frequenti sul tracciamento JCEX

### JCEX è affidabile?

Sì. JCEX è il marchio di Jiacheng International Logistics, fondata nel 2000 a Hangzhou, in Cina, in cui Huamao Logistics, società quotata a Shanghai, detiene una partecipazione dal 2021. Dichiara di essere un operatore logistico designato per piattaforme come Alibaba.com, Cainiao e DHgate.

### Cosa significa «Arrive at the delivery point» su JCEX?

Significa che il magazzino di JCEX in Cina ha ricevuto il pacco. Compare vicino all’inizio della cronologia, prima del volo, e non ha nulla a che vedere con un punto di consegna vicino a te.

### Perché JCEX dice consegnato se non ho ricevuto il pacco?

JCEX registra come consegnato il passaggio al deposito del corriere incaricato della consegna: la riga `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` significa che ora ce l’ha il corriere locale. Attendi le righe proprie di quel corriere, fino a `Delivered`.

### Chi consegna i pacchi JCEX negli Stati Uniti?

Nelle cronologie verso gli Stati Uniti lette sul sito di JCEX ha consegnato USPS. Le sue righe, come `ARRIVAL AT POST OFFICE` e `out for delivery`, compaiono nella cronologia di JCEX.

### Quanto tempo impiega JCEX per la consegna?

Sulla sua linea per piccoli pacchi, JCEX indica ai venditori 13–16 giorni lavorativi verso gli Stati Uniti, 8–11 verso il Regno Unito e 9–13 verso l’Europa. Fa comunque fede la stima del negozio per il tuo ordine.

:::sources
- [JCEX: 全球轨迹查询平台 (tracking)](https://track.jcex.com/) – tracciamento solo in cinese, fino a 100 codici, etichette riepilogative e note, diciture delle scansioni, corrieri locali osservati, secondo codice vuoto, passaggio al deposito registrato come consegnato
- [JCEX: 联系我们 (contact)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – linea telefonica, e-mail, orari, sede centrale, filiali
- [JCEX: 佳成国际物流 (home page)](https://www.jcex.com/) – e-mail reclami, assistenza clienti WeChat, orari, partecipazione di Huamao
- [JCEX: 佳成介绍 (about)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – fondata nel 2000, venditori e-commerce transfrontalieri, Huamao 2021
- [JCEX: English site](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, piattaforme servite, e-mail reclami
- [JCEX: 国际小包 (small parcels)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – fino a 2 kg, via aerea, consegnati dalle poste, tempi di consegna
- [JCEX: 国际快递与快运 (express and freight)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – consegnati dalle poste o da corrieri commerciali
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – commissione UE di gestione di 2 € dal 1° novembre 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per categoria di prodotto venduto a distanza, qualunque sia il valore
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – cosa mostra Peek, formato del codice, righe di magazzino e passaggio di mano, diciture delle scansioni, righe inoltrate di USPS e Colissimo, righe scritte in anticipo
:::
