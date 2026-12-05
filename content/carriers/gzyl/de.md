---
title: GZYL Sendungsverfolgung: YL…YQ-Nummer, Status und Zustellung
description: GZYL Sendungsverfolgung (广州云链): YL…YQ-Nummer aus Guangzhou, englische Status, warum „Delivered“ ein fester Plan sein kann und wer in DE/AT/CH zustellt.
slug: gzyl-sendungsverfolgung
published: 2026-11-02
updated: 2026-11-27
---

GZYL (广州云链, Guangzhou Yunlian — 广州云链货运代理有限公司) ist ein Spediteur aus Guangzhou in China, dessen Sendungsnummern aus `YL`, zehn Ziffern und `YQ` bestehen. Füg deine 14-stellige `YL…YQ`-Nummer oben ins Feld ein (GZYLs chinesische Website yunlianhouyun.com leitet auf eine Tracking-Seite unter einer IP-Adresse weiter). Lies den Verlauf mit Vorsicht: GZYL schreibt viele Schritte im Voraus, sodass selbst `Delivered` ein fester Zeitplan statt eines echten Scans sein kann.

## GZYL Sendungsnummer: so sieht sie aus

Die Frachtbriefnummern von GZYL bestehen aus YL, zehn Ziffern und YQ, zusammen 14 Zeichen. Mit erfundenen Ziffern:

| Nummer | Was sie ist |
| --- | --- |
| `YL0000000000YQ` | YL, zehn Ziffern und YQ: So sehen die Nummern von GZYL aus. Peek fragt dazu bei GZYLs Tracking-Seite nach. |
| `YL7380000000YQ` | YL738, sieben Ziffern und YQ: An dieser Form erkennt Peek GZYL sofort. |
| `YL000000000YQ` | Nur neun Ziffern: So sehen die Nummern von GZYL nicht aus. Prüf, ob eine Ziffer fehlt. |
| `GZXH0000000000YQ` | GZXH, zehn Ziffern und YQ: Xinghe Freight (星和货运), ein anderer Spediteur. Seine Sendungsverfolgung läuft über GZYLs Tracking-Seite, mit GZYLs Wortlaut. |
| `JXCAA0000000000YQ` | Endet auch auf YQ, wie die Nummern vieler chinesischer Spediteure, beginnt aber mit JXC: eine Nummer von Juxi Express. |

Leerzeichen und Kleinbuchstaben stören Peek beim Einfügen nicht.

**Wo du sie findest.** Der Shop bucht den Versand bei GZYL und gibt dir die Nummer weiter. Findest du sie nicht, lies, [wo du die Sendungsnummer findest](guide:find-tracking-number).

## GZYL Sendungsverfolgung: was die Status bedeuten

GZYL schreibt seine eigenen Schritte auf Englisch, samt Tippfehlern. In der Reihenfolge, in der ein Paket sie bekommt:

| GZYL schreibt | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `Order information received` | Der Shop hat GZYL die Daten der Bestellung geschickt. Das Paket hat GZYL noch nicht. | „Etikett erstellt“ |
| `Arrive at the cross border receiving point` | GZYL hat das Paket: der erste Scan in seinen Händen. | „Beim Paketdienst eingegangen“ |
| `Goods leave the operation center` | Das Paket hat das Umschlagzentrum von GZYL verlassen. | „Unterwegs“ |
| `Arrive at the international airport` | Am Flughafen, wo es auf seinen Flug wartet. | „Unterwegs“ |
| `Departing from the airport` | Der Flug ist gestartet. | „Unterwegs“ |
| `Item arrives at destination airport` | In deinem Land gelandet. | „Unterwegs“ |
| `local carrier Agent Import customs clearance` | Ein Dienstleister in deinem Land verzollt das Paket für die Einfuhr. | „Beim Zoll“ |
| `The import customs keep it for inspection` | Der Zoll in deinem Land kontrolliert das Paket. | „Beim Zoll“ |
| `Customs clearance completed` | Verzollt und wieder unterwegs. | „Unterwegs“ |
| `Internationaliy Package received at processing center` | Ein Bearbeitungszentrum in deinem Land hat das verzollte Paket übernommen. Eine neue Annahme ist das nicht. | „Unterwegs“ |
| `Leave the email processing center` | Das Paket hat dieses Bearbeitungszentrum verlassen. | „Unterwegs“ |
| `Arrival sorting, distribution center` | In einem Verteilzentrum in deinem Land. Den Ort schreibt GZYL hinter den Wortlaut. | „Unterwegs“ |
| `Leaving the sorting center` | Verlässt ein Sortierzentrum, mit dessen Ort. | „Unterwegs“ |
| `Package is on the way` | Weiter unterwegs in deinem Land, mit einem Ort. Dass es in der Zustellung ist, heißt das nicht. | „Unterwegs“ |
| `Delivered` | Die Zustellung, mit dem Ort. Das kann ein Plan sein und kein Scan: siehe unten. | „Zugestellt“, mit einem Hinweis auf den festen Zeitplan, sofern Peek den Schritt nicht zurückhält (siehe unten) |

**Über die USA.** Ein Paket kann auch `Los Angeles Processing Center has received it` zeigen, mit einer Stadt in Klammern dahinter: Ein Bearbeitungszentrum in den USA hat es auf dem Weg in sein Zielland übernommen. Peek zeigt „Unterwegs“.

**Eine Zeile auf Chinesisch.** Bei einer Bestellung ohne Scans schreibt die Plattform, auf der die Tracking-Seite von GZYL läuft, von selbst `货物电子信息已经收到` (die elektronischen Warendaten sind eingegangen). Der Shop hat die Bestellung angelegt, aber niemand hat das Paket gescannt. Peek zeigt die Zeile auf Chinesisch, unter „Etikett erstellt“.

**Über China Post.** Ein Paket kann auch `广州处理中心已收寄` zeigen, mit der Stadt in Klammern dahinter: die Annahme durch China Post in ihrem Bearbeitungszentrum in Guangzhou, die GZYL auf Chinesisch weitergibt. Bei Nummern von Xinghe Freight ist `香港处理中心已收寄` dieselbe Annahme im Bearbeitungszentrum in Hongkong. Peek zeigt beide Zeilen auf Chinesisch, unter „Beim Paketdienst eingegangen“.

**Uhrzeiten.** Alle Zeiten auf GZYLs Tracking-Seite stehen in Pekinger Zeit (UTC+8), auch bei Schritten in deinem Land, ohne Angabe der Zeitzone. Steht dort 20:00 Uhr, ist es in Deutschland, Österreich und der Schweiz 13:00 Uhr (MEZ), während der Sommerzeit 14:00 Uhr (MESZ).

**Schritte im Voraus.** GZYL schreibt einen großen Teil des Verlaufs vorab, von der Annahme bis zum letzten Schritt in deinem Land. Ein so geschriebener Schritt steht schon lange vor der Uhrzeit, die er zeigt, im Datensatz, und die Tracking-Seite blendet ihn ein, sobald diese Uhrzeit erreicht ist. Er ist ein Plan, kein Scan deines Pakets. Meiteshun, ein Spediteur auf derselben Tracking-Plattform, macht das auch. Am Ende von GZYLs Plan steht dann ein `Delivered`, das die Plattform an dem Tag, den es zeigt, in einem abendlichen Durchlauf einträgt: datiert auf den Tag nach dem letzten Schritt des Plans, zu Pekinger Bürozeiten, egal in welchem Land du wohnst. Tracking-Dienste, die den Datensatz von GZYL übernehmen, können diese Schritte ebenfalls zeigen. Ein `Delivered` bei GZYL oder bei einem Tracking-Dienst beweist also nicht, dass dein Paket angekommen ist.

## Wer GZYL-Pakete zustellt

Wer GZYL-Pakete in Deutschland, Österreich oder der Schweiz zustellt, sagen die Schritte von GZYL nicht: Sie nennen in deinem Land keine Firma. Übergeben kann Peek ein GZYL-Paket nur an die [Schweizerische Post](carrier:swiss-post), und nur wenn der Datensatz von GZYL sie als Linie nennt, eine Nummer der Schweizerischen Post enthält und kein Zielland außerhalb der Schweiz und Liechtensteins angibt. Das Paket zeigt dann „Zustellung durch Swiss Post“ und diese Nummer. Solange Peek das Paket bei der Post nur angekündigt findet, noch ohne eigenen Scan, zeigt es stattdessen „Bei Swiss Post angekündigt, noch nicht eingetroffen“. Sobald die Schweizerische Post einen Scan zeigt, der mindestens so neu ist wie der neueste von GZYL, verfolgt Peek das Paket dort weiter und behält die Schritte von GZYL im Verlauf.

Lieferzeiten von GZYL hat Peek nicht gefunden, ebenso wenig Regeln zu Zustellversuchen, Abholstellen oder dazu, wie lange ein Paket zur Abholung bereitliegt: Das regelt der Paketdienst, der zustellt. Schau auf GZYLs Tracking-Seite in die Spalte 渠道转单号 (Weiterleitungsnummer) und in 跟踪号码 (Sendungsnummer), wenn dort etwas anderes steht als deine YL…YQ-Nummer: Beides kann die Nummer des Paketdienstes sein, der zustellt, und die kannst du in Peek als eigenes Paket hinzufügen. Steht dort nichts, frag den Shop, wer deine Bestellung bringt und unter welcher Nummer. Bringt sie die Schweizerische Post, steht auf Peeks [Seite zur Post](carrier:swiss-post), was nach einer Abholungseinladung zu tun ist.

## GZYL Paket kommt nicht an oder Tracking hängt

**Nur `Order information received` oder `货物电子信息已经收到`.** Der Shop hat die Bestellung angelegt, aber GZYL hat das Paket nicht gescannt. Tut sich nach ein paar Tagen nichts, frag den Shop, ob er es wirklich verschickt hat.

**Hängt beim Zoll.** Sollst du Einfuhrabgaben zahlen, lies [Paket beim Zoll](guide:customs). In Deutschland und Österreich kommt seit dem 1. November 2026 eine Abfertigungspauschale der EU von 2 € je Warenkategorie dazu, egal wie viel die Ware wert ist. Sind die Abgaben nicht schon im Preis des Shops enthalten, legt sie in Deutschland laut Zoll in der Regel der Paketdienst aus, und du zahlst sie bei der Zustellung. Bleibt das Paket tagelang dort, sag dem Shop Bescheid.

**Die Tracking-Seite oder ein Tracking-Dienst ist weiter als Peek.** Die zusätzlichen Schritte können vorab geschriebene sein, samt dem `Delivered` am Ende von GZYLs Plan, und die hält Peek zurück (mehr unten): ein Plan von GZYL, keine Scans. Als Scan zählt ein vorab geschriebener Schritt nie: Er ändert weder Status noch Liefertermin und löst keine Benachrichtigung aus. Hält Peek solche Schritte zurück, beginnt der Sendungsverlauf mit einer Zeile, bis das Paket zugestellt oder an den Absender zurückgegangen ist: „Die Seite von GZYL listet die ganze Route im Voraus auf, samt Zustellung. Diese Schritte sind keine echten Scans.“ Mit „Anzeigen“ dahinter siehst du diese Schritte, ausgegraut, die neuesten zuerst, jeden mit dem Tag, den GZYL ihm gibt („Vorhergesagt für Mo 12. Okt“, solange der Tag bevorsteht, „Im Voraus eingetragen für Mo 12. Okt“, sobald er vorbei ist). Ist darunter eine Zustellung, deren Zeit gekommen ist, und meldet kein Scan das Paket als zugestellt oder zurückgeschickt, ergänzt Peek unter dem Status: „Die Seite von GZYL zeigt eine im Voraus eingetragene Zustellung, keinen echten Scan. Ist nichts angekommen, frag beim Verkäufer nach.“ Halte dich an die Lieferzeit, die der Shop genannt hat, und frag dort nach, wenn sie verstrichen ist. Mehr unter [Sendungsverfolgung aktualisiert sich nicht](guide:tracking-not-updating) und [Paket aus China verfolgen](guide:tracking-from-china).

**`Delivered`, aber nichts angekommen.** Der Schritt kann zum Plan von GZYL gehören und ist dann kein Scan. Stellt nicht die Schweizerische Post das Paket zu, schreibt Peek das unter „Zugestellt“ dazu: „GZYL aktualisiert nach festem Zeitplan, ohne Unterschrift. Ist nichts angekommen, frag beim Verkäufer nach.“ Sag dem Shop, dass das Paket nicht da ist, und frag, welcher Paketdienst es zustellt und unter welcher Nummer. Siehe [Paket zugestellt, aber nicht erhalten](guide:delivered-not-received).

**Nichts gefunden.** Kennt GZYLs Tracking-Seite eine Nummer nicht, zeigt sie ein einziges Ergebnis mit deiner Nummer unter 参考号 (Referenz), alle anderen Felder leer. Für Peek heißt diese Antwort, dass die Nummer nicht gefunden wurde: Peek zeigt „Warten auf GZYL“ und zwei Tage später „Sendungsnummer prüfen“. Vergleich die Nummer mit der Nachricht des Shops.

**Verloren oder zurück.** Den Versand bei GZYL hat der Shop gebucht, also bittest du ihn oder den Marktplatz um Erstattung oder ein neues Paket. Siehe [Paket verloren](guide:lost-parcel) und [Paket zurück an den Absender](guide:returned-to-sender).

## GZYL Kontakt und Kundenservice

Stand 4. November 2026 nennt die Kontaktseite (联系我们) von GZYLs chinesischer Website eine 24-Stunden-Hotline, ein WeChat-Konto und ein QQ-Konto für den Kundendienst, aber nichts für Empfänger: Diese Kanäle sind für GZYLs Kunden, die Shops. Der Shop hat den Versand gebucht und ist für deine Bestellung zuständig, und wenn er nicht antwortet, der Marktplatz.

## GZYL Paket verfolgen mit Peek

Beginnt die Nummer mit YL738, gefolgt von sieben Ziffern und YQ, erkennt [Peek](/) GZYL sofort an der Form („Erkannter Paketdienst“). Bei anderen Nummern aus YL, zehn Ziffern und YQ ist die Form nur ein schwacher Hinweis. Füg sie trotzdem ein: Peek verfolgt mehr als 5.500 Paketdienste. Beim Hinzufügen fragt Peek bei der Tracking-Seite von GZYL nach („Tracking-Dienste werden geprüft…“) und zeigt „GZYL hat dieses Paket.“, wenn sie zur Nummer ein Ergebnis liefert, selbst das leere für eine Nummer, die sie nicht kennt. Sonst tipp auf „Ändern“ und wähl GZYL unter „Passt zu dieser Nummer“ (auch über 广州云链 findest du GZYL), oder nimm „Paketdienst ändern“ bei einem Paket, das du schon hinzugefügt hast. Eine Referenz des Shops funktioniert auch, aber nur, wenn du GZYL selbst wählst: Tipp auf „Ändern“ (oder „Paketdienst ändern“) und such nach GZYL. Peek zeigt dann die eigene Nummer der Bestellung mit der Beschriftung „GZYL führt die Sendung unter“. Peek entfernt allerdings Bindestriche, deshalb findet es eine Referenz mit Bindestrichen nicht: Frag den Shop nach der YL…YQ-Nummer.

Peek liest die eigene Tracking-Seite von GZYL und zeigt den Status, jeden Schritt mit seinem Ort und, wenn der Datensatz es nennt, das Zielland. Die Schritte zeigt Peek so, wie GZYL sie schreibt, auf Englisch und die chinesischen Zeilen unübersetzt; nur `Order information received` und `Delivered` stehen im Verlauf auf Deutsch, als „Sendungsdaten erhalten“ und „Zugestellt“. Die Uhrzeiten liest Peek in Pekinger Zeit und zeigt sie in der Zeitzone deines Geräts; auf peektracker.com und in den Apps für iPhone und Android endet der Verlauf mit „Uhrzeiten in deiner Zeitzone:“ und dem Namen der Zone. Namen, Adresse, Postleitzahlen, Gewicht, Gebühren, Unterschrift und Zustellnachweis, die der Datensatz enthalten kann, lässt Peek weg. Einen voraussichtlichen Liefertermin zeigt es nicht, weil GZYL keinen nennt.

Peek hält jeden Schritt zurück, der mehr als zwölf Stunden vor seiner eigenen Uhrzeit geschrieben wurde, jeden, der in derselben Sekunde geschrieben wurde wie ein Schritt mehr als eine halbe Stunde vor dessen eigener Uhrzeit (außer der Registrierung des Auftrags), und jeden, dessen Uhrzeit nach dem Moment der Abfrage liegt, gemessen in Pekinger Zeit. Hat eine Bestellung vorab geschriebene Schritte, hält Peek auch `Delivered` zurück, selbst eines, das erst an seinem eigenen Tag geschrieben wurde. Hat die Datenschnittstelle der Tracking-Seite keine Schritte zu einer Nummer, liest Peek stattdessen die Tracking-Seite selbst; dort steht nicht, wann ein Schritt geschrieben wurde, deshalb hält Peek dort jedes `Delivered` zurück. Peek richtet sich nach den Schritten, die es behält, nicht nach dem Gesamtstatus des Datensatzes. Hält Peek alle Schritte einer Bestellung zurück, hat sie in Peek noch keinen Sendungsverlauf. Peek zeigt dann „Warten auf GZYL“, ohne dich zu bitten, die Nummer zu prüfen: Vorab geschriebene Schritte bedeuten für Peek, dass GZYL die Bestellung hat, wie bei einer Sendung, die GZYL schon erfasst, aber noch nicht gescannt hat. Peek fragt GZYLs Tracking-Seite weiter ab. Kopien der Schritte, die Peek als Plan von GZYL zurückhält, `Delivered` eingeschlossen, lässt Peek auch bei Tracking-Diensten weg, selbst wenn es andere Schritte der Bestellung behält. Ist GZYLs Tracking-Seite aber nicht erreichbar, fragt Peek Tracking-Dienste, und deren Kopien können vorab geschriebene Schritte enthalten.

Ohne Übergabe an die Schweizerische Post bleibt Peek bei GZYL: Gibt dir der Shop die Nummer des Paketdiensts, der zustellt, füg sie als eigenes Paket hinzu.

Solange du das Paket geöffnet hast oder am Zustelltag mit aktivierten Benachrichtigungen, schaut Peek bis zu alle 10 Minuten nach und an dem Tag, an dem ein Paket „In Zustellung“ zeigt, bis zu alle 2 Minuten (ab 6:00 Uhr Ortszeit oder, wenn der Paketdienst ein Zeitfenster nennt, ab einer halben Stunde vor dessen Beginn), solange der eigene Tracker von GZYL oder der Schweizerischen Post antwortet – auch wenn keiner der Peek bekannten GZYL-Schritte diesen Status auslöst; sonst stündlich. Über Tracking-Dienste prüft Peek stündlich, nach einem Tag ohne Neuigkeiten alle 3 Stunden und am Zustelltag unter derselben Bedingung bis zu alle 15 Minuten. Sobald die Schweizerische Post das Paket übernommen hat, folgt Peek deren Takt. Kommt zwei Tage lang nichts Neues (solange das Paket noch „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ zeigt, schon nach 12 Stunden), schaut Peek nur noch stündlich nach, und nach sieben Tagen ohne Neuigkeiten auf „Etikett erstellt“ alle 6 Stunden. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist. Als Benachrichtigung wählst du „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“: „Wichtige Schritte“ umfasst die beiden Zollschritte von GZYL und die Zustellung, nicht die Flüge oder die Sortierung. GZYL oder den Shop kontaktieren kann Peek nicht für dich.

## Fragen zur GZYL Sendungsverfolgung

### Was ist GZYL (广州云链 / Guangzhou Yunlian)?

广州云链货运代理有限公司 (Guangzhou Yunlian), ein Spediteur aus Guangzhou in China. Seine Frachtbriefnummern bestehen aus `YL`, zehn Ziffern und `YQ`.

### Ist jede YL…YQ-Nummer eine GZYL-Nummer?

Nicht mit Sicherheit. `YL`, zehn Ziffern und `YQ` ist die Form von GZYL, und kein anderer Paketdienst in Peeks Katalog nutzt sie. Eine Nummer mit `YL738` ordnet Peek sofort GZYL zu; bei jeder anderen fragt es bei GZYLs Tracking-Seite nach. Mit neun oder elf Ziffern stimmt das Format nicht.

### Warum meldet GZYL „Delivered“, obwohl mein Paket nicht da ist?

Vielleicht, weil GZYL einen großen Teil des Verlaufs im Voraus schreibt und ihn mit einem `Delivered` nach festem Zeitplan enden lässt: Ein solcher Schritt ist ein Plan, kein Scan, und beweist keine Zustellung. Peek hält solche vorab geschriebenen Schritte zurück; sag dem Shop, dass nichts angekommen ist, und frag nach dem lokalen Zusteller.

### Wer stellt GZYL-Pakete in Deutschland, Österreich und der Schweiz zu?

Die Schritte von GZYL nennen keine Zustellfirma. Schau auf GZYLs Seite in die Spalte 渠道转单号 (Weiterleitungsnummer) und in 跟踪号码 (Sendungsnummer), wenn dort etwas anderes steht als deine YL…YQ-Nummer: Beides kann die Nummer des Paketdienstes sein, der zustellt, und die kannst du in Peek als eigenes Paket hinzufügen. Steht dort nichts, frag den Shop, welcher Paketdienst ausliefert und unter welcher Nummer. Nur in der Schweiz und in Liechtenstein kann Peek das Paket automatisch an die [Schweizerische Post](carrier:swiss-post) übergeben, wenn der Datensatz sie samt Nummer nennt.

### Wen kontaktiere ich bei einem verspäteten oder verlorenen GZYL-Paket?

Immer zuerst den Shop oder Marktplatz, bei dem du bestellt hast. GZYLs Kontaktseite auf yunlianhouyun.com nennt eine chinesische 24-Stunden-Hotline sowie WeChat und QQ für Händler, aber keinen Kundenservice für Empfänger.

:::sources
- [广州云链货运代理有限公司 (GZYL): Startseite (auf Chinesisch)](http://yunlianhouyun.com/) – Firmenname, Website auf Chinesisch, Paketsuche (小包查询) auf GZYLs Tracking-Seite
- [广州云链货运代理有限公司 (GZYL): 联系我们 (Kontakt, auf Chinesisch)](http://yunlianhouyun.com/contact.html) – Hotline, WeChat und QQ für den Kundendienst
- [Zoll: Internetbestellungen](https://www.zoll.de/DE/Privatpersonen/Postsendungen-Internetbestellungen/Sendungen-aus-einem-Nicht-EU-Staat/Zoll-und-Steuern/Internetbestellungen/internetbestellungen_node.html) – Abfertigungspauschale von 2 € je Warenkategorie seit 1. November 2026, Paketdienst legt die Abgaben aus, Zahlung bei der Zustellung, Preis im Shop prüfen
- [EU-Kommission: EU Customs Reform (auf Englisch)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – Abfertigungspauschale der EU von 2 € seit 1. November 2026, in der ganzen EU
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Firmen- und andere Namen, Tracking-Seite unter einer IP-Adresse, YL…YQ-Formen, YL738 sicher erkannt, die übrigen schwach zugeordnet, Xinghe Freight auf GZYLs Tracking-Seite und seine Annahme in Hongkong, Suche nach Nummer oder Referenz mit Bindestrichen, Wortlaute der Schritte und ihre Phasen, die chinesische Zeile der Plattform, Orte hinter dem Wortlaut, Pekinger Zeit, im Voraus geschriebener Verlauf, Antwort bei unbekannter Nummer, Tracking-Seite statt Datenschnittstelle, Übergaberegel der Schweizerischen Post, was Peek zeigt, zurückhält und weglässt
:::
