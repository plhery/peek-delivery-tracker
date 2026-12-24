---
title: Tracciare i pacchi con ChatGPT, Claude o Gemini
description: Collega Peek a ChatGPT, Claude o Gemini e chiedigli dove sono i tuoi pacchi, o fagli aggiungere i codici tracking delle tue e-mail. Chi può e come fare.
slug: tracciare-pacchi-chatgpt-claude-gemini
picture: Pip, il pacco con la faccia, si sporge da una finestra di chat su un portatile, dove a una domanda sui pacchi di questa settimana risponde una breve lista.
published: 2026-11-19
updated: 2026-12-25
---

Puoi tracciare i tuoi pacchi in Claude, ChatGPT o Gemini collegandoli a [Peek](/), un tracker di pacchi gratuito: l'assistente può poi dirti dove sono i tuoi pacchi e aggiungere i codici tracking che gli dai. Ti serve un account Peek, e ogni assistente decide chi può farlo: Claude con qualsiasi piano, ChatGPT su chatgpt.com e nelle sue app (con qualsiasi piano, anche Free e Go, app per iPhone e Android comprese), Gemini in inglese (negli Stati Uniti per i maggiorenni con un account Google personale, altrove tramite il suo «Developer Mode»), e OpenClaw per chi lo fa girare.

## ChatGPT, Claude o Gemini possono tracciare i miei pacchi?

Sì, una volta collegati a Peek. Ogni assistente fissa le sue condizioni:

| Assistente | Dove funziona | Chi può aggiungere Peek |
| --- | --- | --- |
| Claude | claude.ai e le app Claude per desktop, iPhone e Android | Qualsiasi piano. Con un piano Team o Enterprise, prima un proprietario aggiunge Peek |
| ChatGPT | Su chatgpt.com e nelle app ChatGPT | Qualsiasi piano, anche Free e Go. In uno spazio di lavoro, un amministratore potrebbe dover prima consentire Peek |
| Gemini | Si collega su gemini.google.com, poi funziona anche nell'app Gemini | In inglese. Negli Stati Uniti: almeno 18 anni, con un account Google personale e «History» attivo. Altrove: tramite il «Developer Mode» di Gemini |
| OpenClaw | Il computer o il server su cui lo fai girare, nelle chat dei suoi agenti | Chi lo fa girare, da un terminale su quella macchina |
| Un altro assistente | Qualsiasi assistente che permetta di aggiungere un connettore personalizzato o un server MCP | Chi può aggiungerne uno lì |

Dal lato di Peek, qualsiasi account può collegarne uno (un ospite no), e Peek è gratuito.

Home Assistant si collega invece con l'integrazione di Peek: vedi la guida [Tracciare i pacchi in Home Assistant](guide:home-assistant).

## Come aggiungo Peek a Claude, ChatGPT o Gemini?

Aggiungi Peek nell'assistente, dalla sua directory o con l'indirizzo di Peek per gli assistenti: `https://peektracker.com/mcp`. I passaggi qui sotto sono [quelli di Peek](https://peektracker.com/it/assistants); se hai effettuato l'accesso sul sito di Peek o nelle sue app, li trovi anche in «Impostazioni» → «Consegne» → «Assistenti», con il pulsante «Copia indirizzo».

### Claude

:::steps
- Apri «Peek Parcel Tracker» | Nella [directory dei connettori di Claude](https://claude.ai/directory/peek-parcel-tracker), oppure in Claude: apri «Customize › Connectors», seleziona «+» e cerca Peek.
- Seleziona «Connect» | Claude ti chiede poi di accedere a Peek.
- Accedi a Peek | Scegli cosa può fare Claude, poi seleziona «Consenti».
- Attiva Peek in una chat | Seleziona «+» in basso a sinistra, poi «Connectors», e attiva Peek.
:::

Con un piano Team o Enterprise, prima un proprietario aggiunge Peek: «Organization settings › Connectors», «Browse connectors», poi «Add to your team».

Se Claude non mostra «Peek Parcel Tracker», aggiungi Peek come connettore personalizzato su claude.ai o nell'app desktop (il piano Free ne consente uno):

:::steps
- Apri «Customize › Connectors» | Seleziona «+ Add», poi «Add custom connector».
- Chiamalo Peek | Incolla `https://peektracker.com/mcp` e seleziona «Continue».
- Mantieni le impostazioni di accesso che trova Claude | Seleziona «Continue», poi «Add».
:::

### ChatGPT

:::steps
- Apri «Peek Parcel Tracker» | Nella [directory dei plugin di ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31), oppure in ChatGPT: apri «Plugins» nella barra laterale e cerca Peek.
- Seleziona «Install plugin» | Poi «Connect».
- Accedi a Peek | Scegli cosa può fare ChatGPT, poi seleziona «Consenti».
- Scegli Peek in una chat | Scrivi @ in una nuova chat e scegli Peek.
:::

### Gemini

Secondo la pagina di aiuto di Google, per collegare un'app personalizzata come Peek devi avere almeno 18 anni e trovarti negli Stati Uniti, usare un account Google personale, non di lavoro o della scuola, e avere attivo «History». La colleghi su gemini.google.com e poi funziona anche nell'app Gemini per smartphone, solo in inglese. Google non nomina nessun piano a pagamento. La pagina di Google e quella di Peek dicono entrambe di aggiungere l'indirizzo di Peek nelle «Settings» di Gemini, poi in «Connected Apps», sotto «Custom apps».

Fuori dagli Stati Uniti, nelle «Settings» di Gemini non c'è «Connected Apps». Lì aggiungi Peek tramite il «Developer Mode»: Google l'ha creato per provare app come Peek, e poi Peek funziona nelle tue chat e nell'app Gemini, come negli Stati Uniti.

:::steps
- Apri «Developer Mode» | Nelle «Settings» di Gemini su gemini.google.com, oppure su gemini.google.com/devmode. Seleziona «Create new».
- Incolla l'indirizzo di Peek | Incolla `https://peektracker.com/mcp` e seleziona «Next». Spunta la casella per accettare i rischi, poi seleziona «Connect» e quindi «Agree and continue».
- Accedi a Peek | Peek lo chiama «Google»: scegli cosa può fare, poi seleziona «Consenti».
- Seleziona di nuovo «Connect» | Gemini salva Peek. Poi scrivi @ in una chat e scegli Peek.
:::

### OpenClaw

OpenClaw è un assistente che fai girare tu, sul tuo computer o server. Aggiungi Peek da un terminale su quella macchina, e poi i suoi agenti usano il tuo account Peek in ogni chat, con chiunque stiano parlando.

:::steps
- Aggiungi Peek | Esegui `openclaw mcp set peek '{"url":"https://peektracker.com/mcp","transport":"streamable-http","auth":"oauth"}'`.
- Accedi a Peek | Esegui `openclaw mcp login peek` e apri il link che mostra. Peek lo chiama «OpenClaw MCP»: scegli cosa può fare, poi seleziona «Consenti».
- Chiedi al tuo agente | Mandagli un messaggio sui tuoi pacchi. Non serve riavviare il Gateway.
:::

Se il browser è su un altro dispositivo, la pagina che apre dopo l'accesso non si carica: copia il suo indirizzo completo ed esegui `openclaw mcp login peek --callback-url '<indirizzo>'`.

Prima di OpenClaw v2026.12.1, `openclaw mcp set` e `openclaw mcp login` non partono finché il Gateway è attivo: fermalo prima con `openclaw gateway stop` e riavvialo con `openclaw gateway start` dopo l'accesso.

## Cosa posso chiedergli?

Chiedi con parole tue, per esempio:

- «Guarda tra le mie e-mail e aggiungi i codici tracking che trovi.» Funziona se l'assistente può leggere da sé la tua posta, per esempio con il suo connettore Gmail: Peek non legge mai la tua posta.
- «Cosa arriva questa settimana?»
- «Dov’è il mio pacco IKEA?»
- «Archivia tutto quello che è stato consegnato».
- «Qual è l'ultimo pacco che mi è stato consegnato?»

Può anche individuare i pacchi che hanno bisogno di te, come uno in attesa in un punto di ritiro o uno il cui corriere ha bisogno del codice postale di consegna, e quelli previsti per oggi, nel tuo fuso orario. Se gli permetti di modificare i tuoi pacchi, dagli il codice postale: Peek lo salva per quel pacco e controlla di nuovo; Peek non rimanda mai indietro un codice postale.

Per aggiungere pacchi, dagli un codice tracking o la parte dell'e-mail sulla spedizione: Peek segue ogni codice tracking che ci trova, fino a 20 alla volta, e conserva solo i codici, il nome indicato e i link che gli servono, mai il testo. Un link alla pagina di tracciamento o dell'ordine di un negozio, come «Follow package» di H&M o il link per vedere l'ordine nella conferma di un negozio Shopify, aggiunge i pacchi che quella pagina nomina, oppure fa aspettare Peek finché il negozio non spedisce. Anche un link di tracciamento condiviso dall'app Amazon aggiunge il suo pacco. Un numero d'ordine non è un codice tracking: [ecco come distinguerli](guide:find-tracking-number).

### Ordini Amazon

Le e-mail di Amazon di solito non contengono un codice tracking. Per questo l'assistente deve poter aprire pagine e cliccare in un browser in cui hai effettuato l'accesso ad Amazon. Il più affidabile è il tuo, su un computer: Claude in Chrome o una chat Work nell'app ChatGPT per desktop con la sua estensione per browser. Un assistente con un proprio browser nel cloud, come un dot di ChatGPT, può chiederti di accedere ad Amazon lì; Amazon può respingere quel browser, e l'assistente ha l'istruzione di fermarsi invece di aggirare il blocco. Da una chat senza browser, o da una in cui può solo leggere le tue schede aperte, non arriva ai tuoi ordini, e ha l'istruzione di dirtelo invece di provarci, e di dirti dove copiare i numeri da te. Un assistente che può navigare sul sito Amazon dove hai effettuato l'accesso riceve l'istruzione di aprire «I miei ordini», poi «Track package», e di inviare il corriere e il «Tracking ID», mai il numero d'ordine. Lì può solo leggere: mai comprare, annullare, restituire o modificare nulla, né accedere al posto tuo. Altrimenti trova il numero da te: [la nostra guida Amazon](guide:amazon-orders) ti mostra dove. Un pacco che Amazon consegna da sé, senza codice tracking, si segue solo nel tuo account Amazon.

## L'assistente può eliminare o modificare i miei pacchi?

Elimina definitivamente un pacco, con la sua cronologia, solo quando glielo chiedi: ha l'istruzione di chiedertelo prima, indicando di quale pacco si tratta, e di archiviarlo invece quando vuoi solo toglierlo dalla tua lista. Un ordine non ancora spedito, che non ha un numero di tracciamento, può toglierlo dalla tua lista. Il resto lo decidi tu: quando lo colleghi, la schermata di Peek («Collegare Claude a Peek?», per esempio) mostra il tuo indirizzo e-mail e una casella per ogni permesso che l'assistente chiede:

| Permesso sulla schermata di Peek | Cosa può fare poi l'assistente |
| --- | --- |
| «Vedere i tuoi pacchi: dove si trova ciascuno, quando è previsto, la sua cronologia, la tua nota e ciò che Peek ha tenuto delle tue e-mail» | Elencare i tuoi pacchi, gli ordini non ancora spediti e i negozi che Peek aspetta, aprirne uno con le sue scansioni, la tua nota, ciò che Peek ha tenuto delle tue e-mail, se è condiviso e se ha le notifiche attive, chiedere subito notizie al corriere, e segnalare a Peek quando il sito di tracciamento del corriere mostra un pacco in modo diverso |
| «Aggiungere pacchi dai numeri di tracciamento che gli dai» | Aggiungere pacchi |
| «Cambiare il nome, la nota, il negozio, il corriere o le notifiche dei tuoi pacchi, condividerli, archiviarli, ripristinarli o eliminarli, e togliere gli ordini non ancora spediti» | Rinominare un pacco o un ordine non ancora spedito, scriverne la nota, aggiungervi o togliervi foto e PDF e togliere ciò che Peek ha tenuto di un'e-mail, cambiarne il negozio o il corriere, cambiare la data e lo stato di un ordine, disattivare o riattivare le sue notifiche o le e-mail di Peek, condividerlo con un link, archiviarlo o ripristinarlo, seguire due numeri dello stesso pacco come uno solo o tenerli separati, smettere di aspettare un negozio, eliminare definitivamente un pacco, e togliere dalla tua lista un ordine non ancora spedito |

Togli la spunta a ciò che non vuoi; «Consenti» resta grigio finché non è spuntata almeno una casella. Se più tardi chiedi qualcosa che non hai permesso, all'assistente viene detto di collegare di nuovo Peek con quel permesso.

## Cosa vede l'assistente, e come lo scollego?

Riceve ciò che hai permesso: nomi, mittenti, corrieri, codici tracking, stati, giorni previsti, punti di ritiro e scansioni dei tuoi pacchi, e la tua nota su un pacco con i nomi delle sue foto e dei suoi PDF, mai i file. Quando apre un pacco, riceve anche ciò che Peek ha tenuto delle e-mail che hai inoltrato su quel pacco: gli articoli, il numero d'ordine, il codice di ritiro o di reso e i giorni rimasti per il reso (vedi [tracciare i pacchi dalle tue e-mail](guide:add-parcels-by-email)). Mai il nome del destinatario, né il codice postale o le cifre del telefono che hai indicato: una scansione che nomina il destinatario, chi ha firmato, un codice o una porta gli arriva solo come fase, per esempio «Consegnato». Il luogo di una scansione resta come l'ha scritto il corriere, quindi può indicare la località di consegna e il suo codice postale. Poi si applicano le regole sulla privacy del suo fornitore. L'[informativa sulla privacy](https://peektracker.com/privacy.html) di Peek spiega cosa conserva su ogni assistente che colleghi. Quando segnala a Peek che il sito di tracciamento del corriere mostra un pacco in modo diverso, il team di Peek legge la segnalazione per correggere il tracciamento; Peek la conserva con il codice tracking e ciò che Peek mostrava, non con il tuo account.

Per scollegare un assistente, sul sito di Peek o nell'app:

:::steps
- Apri «Impostazioni» | Dal pulsante rotondo in alto con la prima lettera del tuo indirizzo e-mail.
- Seleziona «Assistenti» | In «Consegne». Ogni assistente mostra cosa può fare e quando è stato usato l'ultima volta.
- Seleziona «Scollega» | Accanto all'assistente.
:::

Puoi anche rimuovere Peek nelle impostazioni dell'assistente. Un collegamento non usato per 60 giorni termina da solo, ed eliminare il tuo account Peek elimina anche gli assistenti collegati.

## Perché non riesco ad aggiungere Peek al mio assistente?

Di solito dipende dal piano, dal Paese o dall'account:

- **Il tuo piano o il tuo Paese.** Controlla la tabella qui sopra e, con un piano per team o per spazio di lavoro, chiedi al proprietario o all'amministratore.
- **Nessun account Peek.** Accedi quando l'assistente te lo chiede, con un codice di sei cifre che Peek ti manda per e-mail, oppure con Google o Apple se la schermata lo propone. Il primo accesso crea l'account.
- **Peek ti chiede di accedere di nuovo.** Per autorizzare un assistente serve un accesso recente, anche se hai già effettuato l'accesso: accedi, poi seleziona «Consenti».
- **«Questo link non può collegare un assistente».** Ricomincia il collegamento dal tuo assistente.

Altri casi sono in «Se qualcosa non va» sulla [pagina di Peek sugli assistenti](https://peektracker.com/it/assistants), e la [pagina di aiuto](https://peektracker.com/support.html) di Peek spiega come contattarlo.

:::sources
- [Peek: Collegare Peek a Claude, ChatGPT o Gemini](https://peektracker.com/it/assistants) – chi può, i passaggi per ogni assistente, cosa chiedergli, cosa condivide Peek, cosa fare se qualcosa non va
- [Peek su GitHub: la configurazione di ogni assistente](https://github.com/plhery/peek-delivery-tracker/blob/main/src/assistants/setups.tsx) – passaggi e nomi dei menu, accesso prima dell'ultimo passaggio
- [Peek su GitHub: testi in italiano](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/it.json) – piani e luoghi, permessi, cosa fare se qualcosa non va
- [Peek su GitHub: gli strumenti degli assistenti](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/assistants/tools.ts) – cosa può elencare, aggiungere, modificare ed eliminare un assistente, Amazon
- [ChatGPT: Meet dots (in inglese)](https://learn.chatgpt.com/docs/dots) – il browser di un dot nel cloud e la sua richiesta di accesso
- [Peek su GitHub: la schermata di consenso](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/AssistantConsentScreen.tsx) – caselle, Consenti, accesso recente
- [Peek su GitHub: Impostazioni, Assistenti](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/Assistants.tsx) – indirizzo, assistenti collegati, Scollega
- [Peek: informativa sulla privacy (in inglese)](https://peektracker.com/privacy.html) – cosa riceve un assistente, cosa conserva Peek, 60 giorni, eliminazione dell'account
- [Peek su GitHub: condizioni d'uso (in inglese)](https://github.com/plhery/peek-delivery-tracker/blob/main/TERMS.md) – gratuito, senza costi né abbonamento
- [Peek: aiuto (in inglese)](https://peektracker.com/support.html) – accesso con un codice di sei cifre
- [Assistenza Claude: Iniziare con i connettori personalizzati utilizzando MCP remoto](https://support.claude.com/it/articles/11175166-iniziare-con-i-connettori-personalizzati-utilizzando-mcp-remoto) – passaggi per il connettore personalizzato, uno solo con il piano Free
- [Peek Parcel Tracker nella directory dei plugin di ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31) – la scheda, «Install plugin»
- [Assistenza OpenAI: Plugins in ChatGPT (in inglese)](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt) – «Plugins» nella barra laterale, sul web, su desktop e sul telefono, «Install plugin», @ per usarne uno, disponibilità secondo piano, spazio di lavoro e area geografica
- [Assistenza OpenAI: Connecting and managing app accounts in ChatGPT (in inglese)](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) – «Connect», l'accesso, «Settings > Plugins» per scollegare
- [Guida di Gemini: Connect & manage custom apps for Gemini Apps (in inglese)](https://support.google.com/gemini/answer/17209137?hl=en&co=GENIE.Platform%3DDesktop) – chi può collegare un'app personalizzata, History attivo, inglese, collegamento sul web
- [Google for Developers: Test, debug, and evaluate in Gemini Apps Developer Mode (in inglese)](https://developers.google.com/connected-apps/mcp/dev-mode/usage) – aprire il Developer Mode, aggiungere un server come app personalizzata, le sue finestre e i suoi pulsanti
- [OpenClaw: Transports and OAuth (in inglese)](https://docs.openclaw.ai/cli/mcp/transports) – salvare un server con OAuth, `openclaw mcp login` con il Gateway attivo, `--callback-url`, un accesso condiviso
- [OpenClaw: Connect MCP servers (in inglese)](https://docs.openclaw.ai/tools/mcp) – gli agenti usano gli strumenti di un server salvato dal messaggio successivo
- [OpenClaw su GitHub: i comandi MCP e il Gateway (in inglese)](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-state-owner.ts) – `mcp set` salvato tramite il Gateway attivo
- [OpenClaw su GitHub: l'accesso ai server MCP (in inglese)](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-oauth.ts) – `mcp login` con il Gateway attivo, e `--callback-url`
:::
