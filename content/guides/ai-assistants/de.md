---
title: Pakete mit ChatGPT, Claude oder Gemini verfolgen
description: Verbinde Peek mit ChatGPT, Claude oder Gemini und frag, wo deine Pakete sind, oder lass die Sendungsnummern aus deinen Mails hinzufügen. Wer es kann und wie es geht.
slug: pakete-verfolgen-chatgpt-claude-gemini
picture: Pip, das Paket mit Gesicht, lehnt sich aus einem Chatfenster auf einem Laptop, in dem eine Frage zu den Paketen dieser Woche mit einer kurzen Liste beantwortet wird.
published: 2026-11-19
updated: 2026-12-25
---

Du kannst deine Pakete in Claude, ChatGPT oder Gemini verfolgen, wenn du sie mit [Peek](/) verbindest, einem kostenlosen Paket-Tracker: Der Assistent kann dir dann sagen, wo deine Pakete sind, und die Sendungsnummern hinzufügen, die du ihm gibst. Du brauchst ein Peek-Konto, und wer es nutzen kann, legt jeder Assistent selbst fest: Claude mit jedem Tarif, ChatGPT auf chatgpt.com und in seinen Apps (mit jedem Tarif, auch Free und Go, auch in den Apps für iPhone und Android), Gemini auf Englisch (in den USA für Erwachsene mit einem privaten Google-Konto, anderswo über seinen „Developer Mode“) und OpenClaw für alle, die es selbst betreiben.

## Können ChatGPT, Claude oder Gemini meine Pakete verfolgen?

Ja, sobald du sie mit Peek verbindest. Jeder Assistent legt eigene Bedingungen fest:

| Assistent | Wo es funktioniert | Wer Peek hinzufügen kann |
| --- | --- | --- |
| Claude | claude.ai und die Claude-Apps für Desktop, iPhone und Android | Jeder Tarif. Mit einem Team- oder Enterprise-Tarif fügt zuerst ein Inhaber Peek hinzu |
| ChatGPT | Auf chatgpt.com und in den ChatGPT-Apps | Jeder Tarif, auch Free und Go. In einem Workspace muss ein Admin Peek eventuell zuerst erlauben |
| Gemini | Verbunden auf gemini.google.com, danach auch in der Gemini-App | Auf Englisch. In den USA: ab 18, mit privatem Google-Konto und eingeschalteter Einstellung „History“. Anderswo: über den „Developer Mode“ von Gemini |
| OpenClaw | Auf dem Computer oder Server, auf dem du es betreibst, in den Chats seiner Agenten | Wer es betreibt, über ein Terminal dort |
| Ein anderer Assistent | Jeder, bei dem du einen benutzerdefinierten Konnektor oder MCP-Server hinzufügen kannst | Wer dort einen hinzufügen darf |

Auf Peeks Seite kann jedes Konto einen Assistenten verbinden (ein Gast nicht), und Peek ist kostenlos.

Home Assistant wird stattdessen über Peeks eigene Integration verbunden: siehe den Ratgeber [Pakete in Home Assistant verfolgen](guide:home-assistant).

## Wie füge ich Peek zu Claude, ChatGPT oder Gemini hinzu?

Du fügst Peek im Assistenten hinzu, aus seinem Verzeichnis oder mit der Peek-Adresse für Assistenten: `https://peektracker.com/mcp`. Die Schritte unten sind [Peeks eigene](https://peektracker.com/de/assistants); wenn du auf Peeks Website oder in den Apps angemeldet bist, stehen sie auch unter „Einstellungen“ → „Sendungen“ → „Assistenten“, mit der Schaltfläche „Adresse kopieren“.

### Claude

:::steps
- Öffne „Peek Parcel Tracker“ | Im [Konnektor-Verzeichnis von Claude](https://claude.ai/directory/peek-parcel-tracker) oder in Claude: Öffne „Customize › Connectors“, wähle „+“ und suche nach Peek.
- Wähle „Connect“ | Claude bittet dich dann, dich bei Peek anzumelden.
- Melde dich bei Peek an | Wähle aus, was Claude tun darf, und dann „Erlauben“.
- Schalte Peek in einem Chat ein | Wähle unten links „+“, dann „Connectors“, und schalte Peek ein.
:::

Mit einem Team- oder Enterprise-Tarif fügt zuerst ein Inhaber Peek hinzu: „Organization settings › Connectors“, „Browse connectors“, dann „Add to your team“.

Zeigt Claude „Peek Parcel Tracker“ nicht an, füge Peek als benutzerdefinierten Konnektor auf claude.ai oder in der Desktop-App hinzu (der Free-Tarif erlaubt einen):

:::steps
- Öffne „Customize › Connectors“ | Wähle „+ Add“, dann „Add custom connector“.
- Nenne ihn Peek | Füge `https://peektracker.com/mcp` ein und wähle „Continue“.
- Behalte die Anmeldeeinstellungen, die Claude findet | Wähle „Continue“, dann „Add“.
:::

### ChatGPT

:::steps
- Öffne „Peek Parcel Tracker“ | Im [Plugin-Verzeichnis von ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31) oder in ChatGPT: Öffne „Plugins“ in der Seitenleiste und suche nach Peek.
- Wähle „Install plugin“ | Dann „Connect“.
- Melde dich bei Peek an | Wähle aus, was ChatGPT tun darf, und dann „Erlauben“.
- Wähle Peek in einem Chat | Tippe in einem neuen Chat @ und wähle Peek.
:::

### Gemini

Laut Googles Hilfeseite musst du, um eine benutzerdefinierte App wie Peek zu verbinden, mindestens 18 Jahre alt sein und dich in den USA befinden, ein privates Google-Konto nutzen, kein Arbeits- oder Schulkonto, und die Einstellung „History“ eingeschaltet haben. Du verbindest sie auf gemini.google.com, danach funktioniert sie auch in der Gemini-App fürs Handy, nur auf Englisch. Einen kostenpflichtigen Tarif nennt Google nicht. Googles Seite und die von Peek sagen beide: Die Adresse von Peek kommt in Gemini unter „Settings“, dann „Connected Apps“, in den Bereich „Custom apps“.

Außerhalb der USA gibt es in Geminis „Settings“ kein „Connected Apps“. Dort fügst du Peek stattdessen über den „Developer Mode“ hinzu: Google hat ihn zum Testen von Apps wie Peek gemacht, und Peek funktioniert danach in deinen Chats und in der Gemini-App, wie in den USA.

:::steps
- Öffne „Developer Mode“ | In Geminis „Settings“ auf gemini.google.com oder unter gemini.google.com/devmode. Wähle „Create new“.
- Füge die Adresse von Peek ein | Füge `https://peektracker.com/mcp` ein und wähle „Next“. Setze das Häkchen, um die Risiken zu akzeptieren, und wähle dann „Connect“ und danach „Agree and continue“.
- Melde dich bei Peek an | Peek nennt es „Google“: Wähle aus, was es tun darf, und dann „Erlauben“.
- Wähle noch einmal „Connect“ | Gemini speichert Peek. Tippe dann in einem Chat @ und wähle Peek.
:::

### OpenClaw

OpenClaw ist ein Assistent, den du selbst betreibst, auf deinem eigenen Computer oder Server. Du fügst Peek über ein Terminal dort hinzu, und seine Agenten nutzen dann dein Peek-Konto in jedem Chat, egal mit wem sie schreiben.

:::steps
- Füge Peek hinzu | Führe `openclaw mcp set peek '{"url":"https://peektracker.com/mcp","transport":"streamable-http","auth":"oauth"}'` aus.
- Melde dich bei Peek an | Führe `openclaw mcp login peek` aus und öffne den Link, den der Befehl ausgibt. Peek nennt es „OpenClaw MCP“: Wähle aus, was es tun darf, und dann „Erlauben“.
- Frag deinen Agenten | Schreib ihm eine Nachricht zu deinen Paketen. Das Gateway musst du dafür nicht neu starten.
:::

Läuft dein Browser auf einem anderen Gerät, lädt die Seite nicht, die er nach der Anmeldung öffnet: Kopiere ihre vollständige Adresse und führe `openclaw mcp login peek --callback-url '<Adresse>'` aus.

Vor OpenClaw v2026.12.1 laufen `openclaw mcp set` und `openclaw mcp login` nicht, solange das Gateway läuft: Stoppe es zuerst mit `openclaw gateway stop` und starte es nach der Anmeldung mit `openclaw gateway start` wieder.

## Was kann ich den Assistenten fragen?

Frag in deinen eigenen Worten, zum Beispiel:

- „Sieh meine E-Mails durch und füge die Sendungsnummern hinzu, die du findest.“ Das klappt, wenn der Assistent deine Mails selbst lesen kann, zum Beispiel über seinen eigenen Gmail-Konnektor: Peek liest nie deine E-Mails.
- „Was kommt diese Woche an?“
- „Wo ist mein Paket von IKEA?“
- „Archiviere alles, was zugestellt wurde.“
- „Welches Paket wurde bei mir zuletzt zugestellt?“

Er kann auch die Pakete heraussuchen, die dich brauchen, etwa eines, das an einer Abholstelle wartet, oder eines, dessen Paketdienst die Postleitzahl der Lieferadresse braucht, und die, die heute erwartet werden, in deiner Zeitzone. Erlaubst du ihm, deine Pakete zu ändern, gib ihm die Postleitzahl, und Peek speichert sie für dieses Paket und schaut erneut nach; Peek schickt nie eine Postleitzahl zurück.

Um Pakete hinzuzufügen, gib ihm eine Sendungsnummer oder den Versandteil einer E-Mail: Peek verfolgt jede Sendungsnummer, die es darin findet, bis zu 20 auf einmal, und speichert nur die Nummern, den angegebenen Namen und die nötigen Links, nie den Text. Ein Link zur eigenen Tracking- oder Bestellseite eines Shops, etwa „Follow package“ von H&M oder der Link zur Bestellung in der Bestellbestätigung eines Shopify-Shops, fügt die Pakete hinzu, die diese Seite nennt, oder lässt Peek warten, bis der Shop verschickt. Auch ein aus der Amazon-App geteilter Tracking-Link fügt sein Paket hinzu. Eine Bestellnummer ist keine Sendungsnummer: [So unterscheidest du sie](guide:find-tracking-number).

### Amazon-Bestellungen

Amazons E-Mails enthalten meist keine Sendungsnummer. Der Assistent muss deshalb in einem Browser, in dem du bei Amazon angemeldet bist, Seiten öffnen und klicken können. Am zuverlässigsten ist dein eigener, auf einem Computer: Claude in Chrome oder ein Work-Chat in der ChatGPT-Desktop-App mit der Browser-Erweiterung von ChatGPT. Ein Assistent mit eigenem Browser in der Cloud, etwa ein Dot von ChatGPT, kann dich bitten, dich dort bei Amazon anzumelden; Amazon kann einen solchen Browser abweisen, und der Assistent ist angewiesen, dann aufzuhören, statt die Sperre zu umgehen. Aus einem Chat ohne Browser oder einem, in dem er deine offenen Tabs nur lesen kann, kommt er nicht an deine Bestellungen, und er ist angewiesen, das zu sagen, statt es zu versuchen, und dir zu sagen, wo du die Nummern selbst kopierst. Ein Assistent, der die Amazon-Seite aufrufen kann, auf der du angemeldet bist, wird angewiesen, „Meine Bestellungen“ zu öffnen, dann „Track package“, und den Paketdienst und die „Tracking ID“ zu schicken, nie die Bestellnummer. Er darf dort nur lesen: nie etwas kaufen, stornieren, zurückschicken oder ändern und sich nie für dich anmelden. Sonst such die Nummer selbst: [Unser Amazon-Ratgeber](guide:amazon-orders) zeigt, wo sie steht. Ein Paket, das Amazon selbst zustellt und für das es keine Sendungsnummer gibt, verfolgst du nur in deinem Amazon-Konto.

## Kann der Assistent meine Pakete löschen oder ändern?

Ein Paket löscht er samt seinem Verlauf dauerhaft nur, wenn du ihn darum bittest: Er ist angewiesen, dich vorher zu fragen und das Paket dabei zu nennen, und es stattdessen zu archivieren, wenn du es nur nicht mehr in deiner Liste haben willst. Eine noch nicht verschickte Bestellung, die keine Sendungsnummer hat, kann er aus deiner Liste entfernen. Den Rest bestimmst du: Wenn du ihn verbindest, zeigt Peeks Bildschirm (zum Beispiel „Claude mit Peek verbinden?“) deine E-Mail-Adresse und ein Kästchen für jede Berechtigung, um die der Assistent bittet:

| Berechtigung auf Peeks Bildschirm | Was der Assistent dann tun kann |
| --- | --- |
| „Deine Pakete sehen: wo jedes gerade ist, wann es erwartet wird, seinen Verlauf, deine Notiz und was Peek aus deinen E-Mails behalten hat“ | Deine Pakete, die noch nicht verschickten Bestellungen und die Shops, auf die Peek wartet, auflisten, eines mit seinen Scans, deiner Notiz und dem, was Peek aus deinen E-Mails behalten hat, öffnen und sehen, ob es geteilt ist und ob seine Mitteilungen eingeschaltet sind, den Paketdienst gleich nach Neuigkeiten fragen und Peek melden, wenn die Sendungsverfolgung auf der Website des Paketdienstes ein Paket anders zeigt |
| „Pakete aus den Sendungsnummern hinzufügen, die du ihm gibst“ | Pakete hinzufügen |
| „Name, Notiz, Shop, Paketdienst oder Mitteilungen deiner Pakete ändern, sie teilen, archivieren, wiederherstellen oder löschen und noch nicht verschickte Bestellungen entfernen“ | Ein Paket oder eine noch nicht verschickte Bestellung umbenennen, seine Notiz schreiben, Fotos oder PDFs daran anhängen oder entfernen und entfernen, was Peek aus einer E-Mail behalten hat, seinen Shop oder Paketdienst ändern, bei einer Bestellung den Bestelltag und den Stand ändern, seine Mitteilungen oder Peeks E-Mails aus- oder einschalten, es per Link teilen, es archivieren oder wiederherstellen, zwei Nummern desselben Pakets als ein Paket verfolgen oder getrennt lassen, nicht mehr auf einen Shop warten, ein Paket dauerhaft löschen und eine noch nicht verschickte Bestellung aus deiner Liste entfernen |

Nimm den Haken bei allem heraus, was du nicht willst; „Erlauben“ bleibt ausgegraut, bis mindestens ein Kästchen angehakt ist. Bittest du später um etwas, das du nicht erlaubt hast, wird der Assistent angewiesen, Peek mit dieser Berechtigung neu zu verbinden.

## Was sieht der Assistent, und wie trenne ich ihn?

Er bekommt, was du erlaubt hast: Namen, Absender, Paketdienste, Sendungsnummern, Status, erwartete Tage, Abholstellen und Scans deiner Pakete sowie deine Notiz zu einem Paket mit den Namen seiner Fotos und PDFs, nie die Dateien. Öffnet er ein Paket, bekommt er auch, was Peek aus deinen weitergeleiteten E-Mails dazu behalten hat: die Artikel, die Bestellnummer, den Abhol- oder Rücksendecode und die Tage, die für eine Rücksendung bleiben (siehe [Pakete aus deinen E-Mails verfolgen](guide:add-parcels-by-email)). Nie den Namen des Empfängers und nie die Postleitzahl oder Telefonziffern, die du angegeben hast: Ein Scan, der den Empfänger, die unterschreibende Person, einen Code oder eine Tür nennt, erreicht ihn nur als Status, etwa „Zugestellt“. Der Ort eines Scans bleibt, wie der Paketdienst ihn geschrieben hat, und kann so den Zustellort mit seiner Postleitzahl nennen. Danach gelten die Datenschutzbestimmungen seines Anbieters. In Peeks [Datenschutzhinweis](https://peektracker.com/privacy.html) steht, was Peek über jeden Assistenten speichert, den du verbindest. Meldet er Peek, dass die Sendungsverfolgung auf der Website des Paketdienstes ein Paket anders zeigt, liest Peeks Team die Meldung, um die Sendungsverfolgung zu korrigieren; Peek speichert sie mit der Sendungsnummer und dem, was Peek angezeigt hat, nicht mit deinem Konto.

Um einen Assistenten zu trennen, auf Peeks Website oder in der App:

:::steps
- Öffne „Einstellungen“ | Über den runden Knopf oben mit dem ersten Buchstaben deiner E-Mail-Adresse.
- Wähle „Assistenten“ | Unter „Sendungen“. Bei jedem Assistenten steht, was er darf und wann er zuletzt genutzt wurde.
- Wähle „Trennen“ | Neben dem Assistenten.
:::

Du kannst Peek auch in den Einstellungen des Assistenten entfernen. Eine Verbindung, die 60 Tage nicht genutzt wird, endet von selbst, und wenn du dein Peek-Konto löschst, werden auch seine verbundenen Assistenten gelöscht.

## Warum kann ich Peek nicht zu meinem Assistenten hinzufügen?

Meist liegt es am Tarif, am Land oder am Konto:

- **Dein Tarif oder dein Land.** Sieh in der Tabelle oben nach, und frag bei einem Team- oder Workspace-Tarif dessen Inhaber oder Admin.
- **Kein Peek-Konto.** Melde dich an, wenn der Assistent danach fragt, mit einem sechsstelligen Code, den Peek dir mailt, oder mit Google oder Apple, wo der Bildschirm das anbietet. Bei deiner ersten Anmeldung wird das Konto angelegt.
- **Peek bittet dich, dich erneut anzumelden.** Um einen Assistenten zu erlauben, braucht Peek eine frische Anmeldung, auch wenn du schon angemeldet bist: Melde dich an und wähle dann „Erlauben“.
- **„Dieser Link kann keinen Assistenten verbinden“.** Starte die Verbindung in deinem Assistenten noch einmal.

Weitere Fälle stehen unter „Wenn etwas nicht klappt“ auf [Peeks Seite zu Assistenten](https://peektracker.com/de/assistants), und auf Peeks [Hilfeseite](https://peektracker.com/support.html) steht, wie du Peek erreichst.

:::sources
- [Peek: Peek mit Claude, ChatGPT oder Gemini verbinden](https://peektracker.com/de/assistants) – wer es nutzen kann, die Schritte für jeden Assistenten, was du fragen kannst, was Peek teilt, Hilfe bei Problemen
- [Peek auf GitHub: Einrichtung der einzelnen Assistenten](https://github.com/plhery/peek-delivery-tracker/blob/main/src/assistants/setups.tsx) – Schritte und Menünamen, Anmeldung vor dem letzten Schritt
- [Peek auf GitHub: deutsche Texte](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/de.json) – Tarife und Orte, Berechtigungen, Hilfe bei Problemen
- [Peek auf GitHub: die Werkzeuge der Assistenten](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/assistants/tools.ts) – was ein Assistent auflisten, hinzufügen, bearbeiten und löschen kann, Amazon
- [ChatGPT: Meet dots (auf Englisch)](https://learn.chatgpt.com/docs/dots) – der eigene Browser eines Dots in der Cloud und seine Anmeldeanfrage
- [Peek auf GitHub: der Zustimmungsbildschirm](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/AssistantConsentScreen.tsx) – Kästchen, Erlauben, frische Anmeldung
- [Peek auf GitHub: Einstellungen, Assistenten](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/Assistants.tsx) – Adresse, verbundene Assistenten, Trennen
- [Peek: Datenschutzhinweis (auf Englisch)](https://peektracker.com/privacy.html) – was ein Assistent bekommt, was Peek speichert, 60 Tage, Löschen des Kontos
- [Peek auf GitHub: Nutzungsbedingungen (auf Englisch)](https://github.com/plhery/peek-delivery-tracker/blob/main/TERMS.md) – kostenlos, keine Gebühren, kein Abo
- [Peek: Hilfe (auf Englisch)](https://peektracker.com/support.html) – Anmeldung mit einem sechsstelligen Code
- [Claude-Hilfe: Erste Schritte mit benutzerdefinierten Connectoren mit Remote MCP](https://support.claude.com/de/articles/11175166-erste-schritte-mit-benutzerdefinierten-connectoren-mit-remote-mcp) – Schritte für einen benutzerdefinierten Konnektor, einer im Free-Tarif
- [Peek Parcel Tracker im Plugin-Verzeichnis von ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31) – der Eintrag, „Install plugin“
- [OpenAI-Hilfe: Plugins in ChatGPT (auf Englisch)](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt) – „Plugins“ in der Seitenleiste, im Web, am Desktop und auf dem Handy, „Install plugin“, @ zum Nutzen eines Plugins, Verfügbarkeit je nach Tarif, Workspace und Region
- [OpenAI-Hilfe: Connecting and managing app accounts in ChatGPT (auf Englisch)](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) – „Connect“, die Anmeldung, „Settings > Plugins“ zum Trennen
- [Gemini-Apps-Hilfe: Connect & manage custom apps for Gemini Apps (auf Englisch)](https://support.google.com/gemini/answer/17209137?hl=en&co=GENIE.Platform%3DDesktop) – wer eine benutzerdefinierte App verbinden kann, History eingeschaltet, Englisch, Verbinden im Web
- [Google for Developers: Test, debug, and evaluate in Gemini Apps Developer Mode (auf Englisch)](https://developers.google.com/connected-apps/mcp/dev-mode/usage) – Developer Mode öffnen, einen Server als benutzerdefinierte App hinzufügen, seine Dialoge und Schaltflächen
- [OpenClaw: Transports and OAuth (auf Englisch)](https://docs.openclaw.ai/cli/mcp/transports) – einen Server mit OAuth speichern, `openclaw mcp login` bei laufendem Gateway, `--callback-url`, eine gemeinsame Anmeldung
- [OpenClaw: Connect MCP servers (auf Englisch)](https://docs.openclaw.ai/tools/mcp) – Agenten nutzen die Tools eines gespeicherten Servers ab der nächsten Nachricht
- [OpenClaw auf GitHub: MCP-Befehle und das Gateway (auf Englisch)](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-state-owner.ts) – `mcp set` speichert über das laufende Gateway
- [OpenClaw auf GitHub: Anmeldung bei MCP-Servern (auf Englisch)](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-oauth.ts) – `mcp login` bei laufendem Gateway und `--callback-url`
:::
