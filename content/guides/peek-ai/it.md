---
title: Quando arriva il mio pacco? La stima di consegna di Peek IA
description: Peek IA è la stima di Peek su quando arriverà il tuo pacco, accanto alla data del corriere. Quando compare, quanto è affidabile e come disattivarla.
slug: quando-arriva-il-mio-pacco
picture: Pip, il pacco con la faccia, sbircia un telefono dove la scheda di un pacco mostra, sotto la data del corriere, una piccola scintilla e «Peek IA entro le 16:00».
published: 2026-11-24
updated: 2026-12-25
---

Quando [Peek](/) ha un indizio forte su quando arriverà il tuo pacco, Peek IA lo dice accanto alla data del corriere, o al suo posto quando il corriere non ne dà una: «probabilmente entro le 16:00», «probabilmente oggi o domani», «forse prima» o «oggi è improbabile». Un «✦ ?» dopo la data del corriere vuol dire che Peek IA ne dubita: «forse più tardi». È una stima di Peek, mai una promessa del corriere, e la maggior parte dei pacchi non ne mostra nessuna.

È attiva di default, con o senza account: su peektracker.com, nell'app per iPhone, iPad e Mac e nell'[app per Android](guide:android-app), da Google Play, da F-Droid, dal repository F-Droid di Peek o da GitHub.

:::steps
- Guarda la tua lista | Sotto la data del corriere sulla scheda di un pacco, o accanto allo stato in «Prossimo»: «✦ Peek IA» e qualche parola, come «entro le 16:00».
- Apri il pacco | Una piccola scheda dice per esempio «✦ Peek IA probabilmente entro le 16:00», con una riga che spiega perché.
- Tocca (i) | Il pulsante (i) («Info su Peek IA») apre il pannello «Peek IA»: la stima, con sotto quello che dice il corriere stesso, come «DPD dice oggi».
- Leggi i dettagli | Spesso i giorni o gli orari probabili, colorati in base alla loro probabilità; poi «Perché», «Affidabilità» e l'interruttore «Mostra Peek IA».
:::

Il widget «Pacchi» su [iPhone](guide:iphone-app) e Android la mostra dove c'è spazio, con un «?» dopo una data di cui Peek IA dubita, e gli [assistenti collegati](guide:ai-assistants) la ricevono come stima di Peek IA, non del corriere. Le [notifiche](guide:parcel-notifications), le e-mail di consegna, i passaporti degli amici e l'anteprima di un link condiviso non la includono. La [demo di Peek](https://peektracker.com/demo) ha pacchi di esempio con una stima.

## Quando mi arriva il pacco? Cosa può dirti Peek IA

Peek IA dà una stima solo quando c'è uno dei cinque indizi qui sotto, ciascuno dei quali ci ha preso almeno 7 volte su 10 sui pacchi che Peek ha seguito. Il suo dubbio sulla data di un corriere, «forse più tardi», richiede meno ed è spiegato più sotto.

| L'indizio | Peek IA dice | La sua riga di spiegazione, per esempio |
| --- | --- | --- |
| In consegna, nessun orario dal corriere | «probabilmente entro le 16:00» | «In consegna dalle 09:12. DPD non indica un orario.» |
| Il corriere dice oggi; nel pomeriggio non è ancora in consegna | «oggi è improbabile» | «DPD dice oggi, ma il pacco non è ancora in consegna.» |
| La data del corriere era ieri; scansionato nelle ultime 24 ore | «probabilmente oggi o domani» | «La data di DPD era ieri, ma il pacco è di nuovo in movimento.» |
| La data del corriere è tra qualche giorno; i pacchi simili di solito arrivano prima | «forse prima» | «DPD dice ven 27 nov. È in anticipo.» |
| Nessuna data dal corriere | «probabilmente entro gio 26 nov», «probabilmente entro la fine della settimana prossima, più probabile gio 3 dic» e altre | «UPS non indica una data. È arrivato in dogana ieri.» |

DPD e UPS stanno per il tuo corriere. Su una scheda, «oggi è improbabile» si accorcia in «non oggi», o in «improbabile» accanto a una data del corriere che è oggi. Gli orari seguono la tua impostazione a 12 o 24 ore.

Ogni stima sparisce quando scade, anche da una pagina lasciata aperta: «oggi è improbabile» a mezzanotte, «probabilmente entro le 16:00» alle 16:00, «forse prima» alla data del corriere, «forse più tardi» una volta superata quella data, e un giorno quando è passato.

### Perché il mio pacco non mostra nessuna stima?

Di solito perché Peek non ha un indizio forte. Peek IA tace anche:

- quando il pacco è consegnato, archiviato, in un punto di ritiro o in restituzione al mittente, o dopo un tentativo di consegna (vedi [mancata consegna](guide:missed-delivery));
- prima della sua prima vera scansione: un'etichetta da sola non basta per una stima, solo per un dubbio sulla data del corriere («forse più tardi»);
- quando il corriere mette la consegna tra i suoi passaggi previsti, o indica per oggi un orario o una fascia non ancora passati;
- se Peek non ha controllato il pacco di recente (da 36 ore, o da qualche ora se è in consegna o previsto per oggi);
- quando la data del corriere è passata da più di un giorno (vedi [quando preoccuparsi](guide:tracking-not-updating));
- per «forse prima» e le stime senza data del corriere, 45 giorni dopo la prima scansione, o 30 giorni dopo la più recente.

## La data di consegna del corriere è affidabile? «Forse prima», «forse più tardi» e «oggi è improbabile»

Non sempre, e Peek IA lo dice in tre casi: «forse prima» quando i pacchi con scansioni simili a quelle del tuo di solito arrivano prima della data del corriere, «forse più tardi» quando spesso sono arrivati dopo, e «oggi è improbabile» quando il corriere dice oggi ma nel pomeriggio il pacco non è ancora in consegna.

«Forse più tardi» è un dubbio, non una stima: la data del corriere resta, con un piccolo «✦ ?» dopo di essa sulla scheda, in «Prossimo» e nella pagina del pacco, e Peek IA non indica nessun giorno suo. Compare quando i pacchi come il tuo sono arrivati dopo la data del corriere almeno una volta su due, in due casi:

- il corriere ha l'etichetta ma non ha ancora scansionato il pacco: «DPD non ha ancora scansionato il pacco. In questa fase, i pacchi sono arrivati dopo la data del corriere 6 volte su 10.»;
- la data è il prossimo giorno di consegna del corriere e il pacco sembra in ritardo: «DPD dice ven 27 nov. I pacchi con scansioni simili a quelle di questo pacco sono arrivati dopo la data del corriere 5 volte su 10.»

«Forse prima» può indicare il giorno più probabile («forse prima, più probabile domani») o il primo giorno probabile («forse prima, da gio 26 nov») e non compare mai quando il corriere dà un intervallo di giorni.

## Pacco in consegna ma non ancora arrivato: arriva ancora oggi?

Peek IA potrebbe dirtelo. «Probabilmente entro le 16:00» vuol dire che, tra i pacchi di quel corriere seguiti da Peek che a quest'ora del giorno erano ancora in consegna, la maggior parte è arrivata entro le 16:00; compare solo se il corriere non indica un orario, e l'ora può spostarsi più avanti nel corso della giornata. Sotto «Perché», il pannello dice per esempio «La maggior parte dei pacchi DPD seguiti da Peek è arrivata entro le 16:00 del giorno in cui è partita in consegna. Questo è in consegna dalle 09:12.» Tardi nella giornata, «oggi è improbabile» vuol dire che ne arrivano pochi così tardi: «Ancora in consegna a quest’ora. Con DPD, pochi arrivano così tardi.» Per alcuni corrieri non dice nulla mentre il pacco è in consegna, perché Peek non si fida delle loro scansioni «In consegna».

Gli orari abituali di ogni corriere, e perché un furgone può essere ancora in giro alle 20, sono in [a che ora consegna il corriere](guide:delivery-times); cosa significa lo stato, in [stati della spedizione](guide:tracking-statuses).

## Il corriere non dà una data di consegna: quanto ci vorrà?

Peek IA può dare un giorno o un periodo, quello di cui il suo modello è abbastanza sicuro: «probabilmente entro gio 26 nov», «probabilmente oggi o domani» (solo quando il corriere consegna in entrambi i giorni) o «probabilmente entro la fine della settimana prossima» (entro la domenica di quella settimana). Salta i giorni in cui i corrieri sono chiusi: le festività nazionali dei 19 paesi dove vanno più spesso i pacchi di Peek, e quelle proprie di un corriere, come i bank holiday in cui Royal Mail è chiusa. Le festività regionali contano ancora come giorni di consegna.

Per i tempi abituali dalla Cina, vedi [tracciare un pacco dalla Cina](guide:tracking-from-china).

## Come prevede Peek IA i tempi di consegna, e quanto è affidabile?

Peek IA è un modello addestrato più tabelle di regole sul server di Peek, e mostra solo i tipi di stima che ci hanno preso almeno 7 volte su 10.

Il modello, un classificatore gradient boosting fatto di alberi decisionali, dà la probabilità che un pacco sia arrivato entro ciascuno dei prossimi giorni di consegna del corriere. Legge le scansioni e dove sono avvenute, il corriere, la sua data e i suoi prossimi giorni di consegna, il servizio, il peso, il fuso orario e il paese di destinazione (dichiarato, o quello da cui il pacco è stato cercato), e se il pacco è stato cercato senza account. Le tabelle di regole contengono l'orario di consegna abituale di ogni corriere e quante volte ogni tipo di stima si è avverato. «Probabilmente oggi o domani» dopo una data del corriere mancata aspetta anche una prova di Peek stesso: compare solo quando Peek ha seguito 30 pacchi di questo tipo nell'ultimo anno e la stima si è avverata per almeno 7 su 10 degli ultimi 30, e torna a tacere se la quota scende.

Il server calcola la stima ogni volta che invia i dati del pacco al tuo telefono o al tuo browser, senza chiamare alcun servizio esterno; questi si limitano a mostrarla. Il modello usato da peektracker.com resta sul server di Peek, e il codice che lo addestra è privato; il [codice open source di Peek](guide:developers) contiene un modello pubblico, aggiornato meno spesso. Non è un chatbot.

«Affidabilità» dice «Ci prende 7 volte su 10 con pacchi come questo.», o «Ci prende 7 volte su 10 a quest’ora.» per «oggi è improbabile». Il numero è 7, 8 o 9: Peek IA non mostra nulla sotto 7 su 10, non dichiara mai più di 9 e arrotonda per difetto. Il giorno più probabile ha un numero a parte, come in «Il giorno più probabile è quello giusto 5 volte su 10.» «Forse più tardi» è l'eccezione e compare già da 5 volte su 10: la sua «Affidabilità» dice quanto spesso la data del corriere non è stata rispettata, come in «I pacchi come questo sono arrivati dopo la data del corriere 6 volte su 10.»

## Come si disattiva Peek IA?

Disattiva «Peek IA» in «Preferenze» nelle «Impostazioni» di Peek, oppure tocca (i) sulla scheda Peek IA di un pacco e disattiva «Mostra Peek IA».

:::steps
- Apri le Impostazioni | Sul sito, il pulsante dell'account (la tua iniziale), o senza account il pulsante a ingranaggio «Impostazioni». Nelle app, il pulsante Account in alto in «Consegne»; su Mac, la finestra «Impostazioni» di Peek, scheda «Generali».
- Trova Peek IA | «Peek IA» è in «Preferenze», con il suggerimento «Quando Peek ha un indizio forte, ti dice quando pensa che arriverà il pacco.»
- Disattiva l'opzione | Peek IA sparisce dalle schede, da «Prossimo», dalle pagine dei pacchi e dai widget su quel dispositivo.
:::

Con un account, la scelta ti segue sugli altri dispositivi, e gli assistenti collegati smettono di ricevere la stima. Senza account, resta in quel browser o su quel dispositivo; [Usare Peek senza account](guide:account-or-guest) mette a confronto le due cose.

:::sources
- [Peek: Peek IA sul server](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/peekAi.ts) – i cinque indizi, 7 volte su 10, il dubbio sulla data del corriere da 5 volte su 10, 36 ore, quando non dice nulla, gli ultimi 30 casi, le festività
- [Peek: le parole di Peek IA](https://github.com/plhery/peek-delivery-tracker/blob/main/src/lib/peekAi.ts) – le parole su schede e pagine, quando scade ogni stima, «Affidabilità»
- [Peek: la scheda e il pannello di Peek IA](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/PeekAi.tsx) – la scheda, il pannello della (i), «Mostra Peek IA»
- [Peek: il modello](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/peekAiModel.ts) – alberi decisionali, cosa legge, 45 e 30 giorni
- [Peek: architettura (in inglese)](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ARCHITECTURE.md) – come funziona Peek IA, dove non compare, la scelta dell'account
- [Peek: testi in italiano](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/it.json) – tutte le etichette di Peek citate qui
- [Peek: preferenze del sito](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/Preferences.tsx) – l'interruttore «Peek IA», che segue l'account
- [Peek: impostazioni per iPhone, iPad e Mac](https://github.com/plhery/peek-delivery-tracker/blob/main/ios/PeekDeliveryTracker/SettingsViews.swift) – «Peek IA» in «Preferenze», «Generali» su Mac
- [Peek: impostazioni Android](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/kotlin/com/plhery/peekdeliverytracker/ui/settings/SettingsSheet.kt) – «Peek IA» in «Preferenze»
- [Peek: gli strumenti degli assistenti](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/assistants/tools.ts) – la stima nella lista dei pacchi di un assistente
- [App Store: Peek](https://apps.apple.com/app/id6823615370) – Peek IA nelle note di versione dell'app
- [Peek: note di versione Android (in inglese)](https://github.com/plhery/peek-delivery-tracker/blob/main/fastlane/metadata/android/en-US/changelogs/21.txt) – Peek IA nell'app per Android
- [Peek: Peek per Android](https://peektracker.com/android) – l'app su Google Play, F-Droid e GitHub
- [Peek: demo](https://peektracker.com/demo) – pacchi di esempio con una stima
:::
