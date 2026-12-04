---
title: Lingdong Sendungsverfolgung: SZLD-Nummer, Status und Zoll
description: Lingdong-International-Paket (领东国际) aus Shenzhen verfolgen: wie die SZLD-Nummer aussieht, was die Status bedeuten, wo das Tracking endet und was beim Zoll anfällt.
slug: lingdong-sendungsverfolgung
published: 2026-11-03
updated: 2026-11-21
---

Lingdong International (领东国际, mit vollem Namen 深圳市领东国际货运代理有限公司) ist ein Spediteur aus Shenzhen in China, der Bestellungen von Onlinehändlern ins Ausland verschickt. Seine Sendungsnummern beginnen mit SZLD: Füg deine oben ins Feld ein oder gib sie auf Lingdongs Website lingdong56.com bei 快件查询 (Sendungsabfrage) ein; das öffnet Lingdongs Tracking-Seite. Die Nummer bekommst du vom Shop, der Lingdong gebucht hat.

## Lingdong Sendungsnummer: so sieht sie aus

Ein Nummernformat veröffentlicht Lingdong nicht. Die Frachtbriefnummern, die Peek Lingdong zuordnet, bestehen aus SZLD und zehn Ziffern. Mit erfundenen Ziffern:

| Nummer | Was sie ist |
| --- | --- |
| `SZLD4829105736` | SZLD und zehn Ziffern: eine Frachtbriefnummer von Lingdong International. |
| `SZLD482910573` | Nur neun Ziffern: So sehen Lingdong-Nummern nicht aus. Prüf, ob eine Ziffer fehlt. |
| `LX482910576CN` | Zwei Buchstaben, neun Ziffern und CN: eine Nummer der [China Post](carrier:china-post), keine von Lingdong. |

Leerzeichen und Kleinbuchstaben stören Peek beim Einfügen nicht.

**Wo du sie findest.** Lingdongs Kunden sind Verkäufer in China. Für sie gibt es auf der Website ein Kundenkonto, einen Preisrechner und eine Anleitung zum Buchen; außer dem Abfragefeld richtet sich nichts an Empfänger. Der Shop bucht das Paket und gibt dir die Nummer weiter, meist mit den Versanddaten deiner Bestellung. Findest du sie nicht, lies, [wo du deine Sendungsnummer findest](guide:find-tracking-number).

**Andere Nummern.** Lingdongs Tracking-Seite findet ein Paket auch über die Referenz, die der Shop selbst vergeben hat, und zeigt sie als 参考号 (Referenznummer). Außerdem verkauft Lingdong Versand mit [China Post](carrier:china-post), PostNL, [UPS](carrier:ups), [DHL Express](carrier:dhl-express) und [FedEx](carrier:fedex). Hat deine Nummer das Format eines dieser Unternehmen, gehört sie zu ihm: Siehe [welcher Paketdienst hinter einer Sendungsnummer steckt](guide:tracking-number-formats).

## Lingdong Sendungsverfolgung: was die Status bedeuten

Eine Liste seiner Status veröffentlicht Lingdong nicht. Seine Zeilen schreibt es auf Englisch, auf Chinesisch oder in beiden Sprachen; von zweisprachigen Zeilen zeigt Peek die englische Hälfte. Hier stehen sie in der Reihenfolge, in der ein Paket sie bekommt, jeweils mit dem Status, den Peek zeigt, solange die Zeile die neueste ist:

| Lingdong schreibt | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `货物电子信息已经收到` | Chinesisch für: elektronische Sendungsdaten erhalten. Der Shop hat den Auftrag angelegt, aber Lingdong hat das Paket noch nicht. | „Etikett erstellt“ |
| `Shipping Label Created` | Das Etikett für den Auftrag, einige Stunden vor dem ersten Scan in Lingdongs Lager erstellt. | „Etikett erstellt“ |
| `Shipment arrived at facility` | Das Paket ist in Lingdongs Lager in Shenzhen angekommen: der erste Scan, bei dem Lingdong es wirklich hat. | „Beim Paketdienst eingegangen“ |
| `Shipment departed from facility` | Es hat dieses Lager auf dem Weg ins Ausland verlassen. | „Unterwegs“ |
| `预计…航班/Flight scheduled for …`, `预计…号航班【Expect flight ….】`, `预计…航班/Scheduled flight on …` | Für einen Flug gebucht. Statt der Punkte steht dort der Tag des Flugs, in der ersten Form als Monat.Tag (10.28 ist der 28. Oktober), in der zweiten nur der Tag im Monat. | „Unterwegs“ |
| `送往航司途中【On the way to the airline company】` | Auf dem Weg zur Fluggesellschaft. | „Unterwegs“ |
| `航班已起飞【The flight has taken off.】`, `航班已启运/Package in transit to destination country` | Der Flug ist gestartet. | „Unterwegs“ |
| `航班抵达【Flight arrival】`, `航班已落地，拆板中/Package arrived at destination country` | Der Flug ist gelandet; die zweite Zeile meldet außerdem, dass die Frachtpaletten entladen werden. | „Unterwegs“ |
| `拆板作业中，等待取货通知【Under destuffing, waiting for pickup instructions.】` | Nach der Landung werden die Frachtpaletten entladen, und die Ladung wartet darauf, zur Verzollung abgeholt zu werden. Abholen musst du nichts. | „Unterwegs“ |
| `货物在清关【Customs clearance in progress】` | Beim Einfuhrzoll, nach der Landung. | „Beim Zoll“ |
| `已完成国内报关手续【Domestic customs clearance procedures have been completed.】`, `货物已清关完成/Import customs clearance complete`, `货物已完成清关【The goods have completed customs clearance】` | Der Einfuhrzoll hat das Paket freigegeben, nach der Landung und vor der Zustellung. *Domestic* (inländisch) meint hier das Einfuhrland, nicht China. | „Unterwegs“ |
| `货物已交服务商【The shipment has been transferred to the logistics partner.】`, `包裹交接给本地物流商处理/Received by local delivery company` | Nach der Verzollung hat Lingdong das Paket dem Unternehmen übergeben, das es zustellt. | „Unterwegs“ |

`货物电子信息已经收到` ist kein Scan deines Pakets. Lingdongs Tracking-System schreibt diese Zeile selbst für einen Auftrag, der noch keinen Scan hat, und datiert sie auf den Zeitpunkt, an dem der Auftrag angelegt wurde.

Keine von Lingdongs eigenen Zeilen meldet eine Zustellung: Lingdongs letzte eigene Zeile ist die Übergabe nach der Verzollung. In Italien kann Lingdongs Tracking-Seite danach noch die Scans der Poste Italiane zeigen: `First parcel scan along Poste Italiane’s logistic network`, `In transit along Poste Italiane’s logistic network` und `In transito, la spedizione è in transito`, bis zu `In consegna` („In Zustellung“) und `Consegnata, la spedizione è stata consegnata` („Zugestellt“). In den USA kann sie `Arrived at GOFO Regional Hub` von GOFO zeigen: Das Paket ist im Regionallager von GOFO angekommen („Unterwegs“). Zugestellt wird das Paket von einem anderen Unternehmen, und dessen Sendungsverfolgung zeigt den Rest.

## Wer Lingdong-Pakete in Deutschland, Österreich und der Schweiz zustellt

Auf seiner Website zählt Lingdong auf, was es Verkäufern anbietet: Kleinpaketlinien (专线小包) in die USA, nach Großbritannien, in die EU, nach Australien, Mexiko, Kanada und Japan; ePacket (E邮宝) und große Pakete der China Post; PostNL (荷兰邮政), die niederländische Post; Linien für leichte, sperrige Ware; und Expressversand mit UPS, DHL und FedEx, für die es als Agent arbeitet. Dazu kommen Luftfracht sowie Einzelversand und Lagerhaltung für Onlinehändler.

Welches Unternehmen auf welcher Linie zustellt, sagt Lingdong nicht, auch nicht für Deutschland, Österreich oder die Schweiz. Zu den Paketen der China Post schreibt Lingdong nur, dass sie mehr als 200 Länder und Gebiete erreichen, per Luftpost, auf dem Landweg oder kombiniert, und auf der ganzen Strecke verfolgt werden können.

Lieferzeiten veröffentlicht Lingdong nicht, ebenso wenig Regeln zu Zustellversuchen, Benachrichtigungskarten, Abholstellen oder dazu, wie lange ein Paket dort liegen bleibt. Sobald ein Paketdienst in deinem Land das Paket hat, gelten seine Regeln: Frag den Shop, welcher das ist und unter welcher Nummer du das Paket dort verfolgst.

**Zoll in Deutschland und Österreich.** Laut EU-Kommission fällt seit dem 1. Juli 2026 auf Online-Bestellungen von außerhalb der EU bis 150 € ein befristeter Zoll von 3 € je Warenkategorie an. Seit dem 1. November 2026 kommt eine Bearbeitungsgebühr der EU (Union handling fee) von 2 € je Warenkategorie dazu, egal wie viel die Ware wert ist. An der Mehrwertsteuer auf Sendungen bis 150 € ändert der neue Zoll nichts: Nutzt der Shop das EU-Verfahren IOSS, zahlst du sie schon mit der Bestellung, und bei der Einfuhr fällt keine Einfuhrumsatzsteuer an. Ob der Shop Zoll und Gebühr bei deiner Bestellung schon bezahlt hat, sagt Lingdong nicht.

**Zoll in der Schweiz.** Die Schweiz gehört nicht zur EU, dort gelten eigene Regeln. Nach Angaben des Bundesamts für Zoll und Grenzsicherheit (BAZG) werden auf Sendungen aus dem Ausland grundsätzlich Zoll und Mehrwertsteuer fällig. Was das Transportunternehmen, etwa die Post, selbst verlangt, zahlst du in der Regel zusammen mit Zoll und Steuern; wie viel das ist, erfährst du bei ihm.

Mehr dazu in [Paket beim Zoll](guide:customs).

## Lingdong-Paket kommt nicht an oder Tracking hängt

**Hängt bei `Shipment departed from facility`.** Das Paket hat Lingdongs Lager in Shenzhen verlassen. Danach können Zeilen zum Flug und zum Zoll kommen, aber keine von Lingdongs eigenen Zeilen meldet die Zustellung. Lingdongs Verlauf kann also stillstehen, während das Paket weiterreist. Frag den Shop, welcher Paketdienst es in deinem Land zustellt und unter welcher Nummer: Dessen Sendungsverfolgung zeigt den Rest. Mehr unter [Sendungsverfolgung aktualisiert sich nicht](guide:tracking-not-updating) und [Paket aus China verfolgen](guide:tracking-from-china).

**Hängt nach der Übergabe.** Mit `货物已交服务商【The shipment has been transferred to the logistics partner.】` endet Lingdongs Teil. Vier Tage nach der neuesten Zeile markiert Peek das Paket mit dem Tag dieser Zeile („Keine Aktualisierung seit Mo 12. Okt“), auch wenn der Zusteller es längst weiterbringt. Zeigt Lingdongs Tracking-Seite bei deinem Paket eine 渠道转单号 (Transfernummer des Versandkanals), ist das die Nummer des Zustellers: Füg sie in Peek als eigenes Paket hinzu. Wenn nicht, frag den Shop danach.

**Nur `货物电子信息已经收到`.** Der Shop hat das Paket gebucht, aber in Lingdongs Lager ist es noch nicht angekommen. Kommt mehrere Tage nichts nach, frag den Shop, ob er es wirklich verschickt hat.

**Nichts gefunden.** Kennt Lingdongs Tracking-Seite eine Nummer nicht, zeigt sie nur die Nummer und lässt alle anderen Felder leer. Für Peek heißt diese Antwort, dass die Nummer nicht gefunden wurde: Peek zeigt „Warten auf Lingdong International“ und zwei Tage später „Sendungsnummer prüfen“. Vergleich die Nummer Zeichen für Zeichen mit der Nachricht des Shops.

**Verloren, beschädigt oder zurück.** Ein Verfahren für Reklamationen von Empfängern veröffentlicht Lingdong nicht: Seine Seite mit Beförderungsbedingungen (运输条款) ist leer. Auf der Website gibt es zwar einen Chat-Button für Problempakete, Entschädigungsforderungen und Beschwerden, aber den Vertrag mit Lingdong hat der Shop. Bitte also ihn oder den Marktplatz um Erstattung oder ein neues Paket. Siehe [Paket verloren](guide:lost-parcel) und [Paket zurück an den Absender](guide:returned-to-sender).

## Lingdong Kontakt und Kundenservice

Auf lingdong56.com, nur auf Chinesisch, stehen:

- **Telefon:** zwei chinesische Handynummern, oben auf der Website und auf der Kontaktseite (联系我们). Servicezeiten oder Sprachen nennt Lingdong nicht.
- **QQ:** Die Chat-Buttons der Website für Preisangebote, Großaufträge sowie Problempakete, Entschädigungsforderungen und Beschwerden öffnen alle einen Chat in QQ, einer chinesischen Messaging-App.
- **Adresse:** 深圳市宝安区福海街道展城社区福园二路10号濠和智创B栋625, im Bezirk Bao'an in Shenzhen.

Eine E-Mail-Adresse oder ein Büro außerhalb Chinas nennt Lingdong nicht. Zu allem, was deine Bestellung betrifft, fragst du den Shop.

## Lingdong-Paket verfolgen mit Peek

[Peek](/) erkennt eine SZLD-Nummer sofort als Lingdong International: Kein anderer Paketdienst in Peeks Katalog nutzt diese Form. Einen Link zu Lingdongs Tracking-Seite mit `documentCode=` und der Nummer kannst du ebenfalls einfügen.

Hast du vom Shop nur seine Referenz, füg sie trotzdem ein. Zu welchem der mehr als 4.500 Paketdienste, die Peek verfolgt, eine Referenz gehört, sieht Peek ihr nicht an: Tipp auf „Ändern“ und wähl Lingdong International (auch über 领东国际 zu finden), oder nimm „Paketdienst ändern“ bei einem Paket, das du schon gespeichert hast. Führt Lingdong das Paket unter einer anderen Nummer, zeigt Peek sie mit der Beschriftung „Lingdong International führt die Sendung unter“. Bindestriche entfernt Peek allerdings: Eine Referenz mit Bindestrichen suchst du auf Lingdongs eigener Tracking-Seite.

Peek liest Lingdongs Tracking-Seite und zeigt den Status, jeden Scan mit seinem Ort und, wenn Lingdongs Datensatz es nennt, das Zielland. Von zweisprachigen Zeilen (Chinesisch, dann Englisch) zeigt Peek die englische Hälfte; die nur chinesische Zeile `货物电子信息已经收到` und die italienischen Scans der Poste Italiane stehen so da, wie sie geschrieben sind. Lingdongs Uhrzeiten nennen keine Zeitzone. Peek liest sie in Pekinger Zeit (UTC+8), `Shipping Label Created` und die Scans von GOFO aber in US-Zeit, und zeigt sie in der Zeitzone deines Geräts: Ein Scan um 17:00 Uhr in China erscheint in Deutschland, Österreich und der Schweiz um 10:00 Uhr (MEZ), während der Sommerzeit um 11:00 Uhr (MESZ).

Ist eine Zeile auf einen späteren Zeitpunkt datiert als Peeks Abfrage, zählt Peek sie erst bei einer Abfrage nach diesem Zeitpunkt zu den Scans. Zurück hält Peek außerdem Zeilen, die mehr als zwölf Stunden vor ihrer eigenen Uhrzeit geschrieben wurden, Zeilen, die in derselben Sekunde wie eine solche Zeile mehr als sechs Stunden vor ihrer Uhrzeit geschrieben wurden, und Zeilen aus der Funktion 轨迹定制 (etwa: individueller Sendungsverlauf) des Tracking-Systems, die ein Paket schon ins Ausland setzen kann, bevor es am Flughafen ist: Das alles sind Vorhersagen, keine Scans. Dann beginnt der Verlauf bis zur Zustellung oder Rücksendung mit „Die Seite von Lingdong International listet die ganze Route im Voraus auf, samt Zustellung. Diese Schritte sind keine echten Scans.“, und „Anzeigen“ listet diese Zeilen ausgegraut auf, jede mit „Vorhergesagt für“ und ihrem Tag, solange er bevorsteht, „Im Voraus eingetragen für“, sobald er vorbei ist. Als Scan zählt eine solche Zeile nie: Sie ändert keinen Status und löst keine Benachrichtigung aus. Ist darunter eine Zustellung, deren Zeit gekommen ist, und meldet kein Scan das Paket als zugestellt oder zurückgeschickt, ergänzt Peek unter dem Status: „Die Seite von Lingdong International zeigt eine im Voraus eingetragene Zustellung, keinen echten Scan. Ist nichts angekommen, frag beim Verkäufer nach.“ Den Namen des Empfängers, den die Tracking-Seite zeigt, lässt Peek weg. Einen voraussichtlichen Liefertermin zeigt Peek nicht, weil Lingdong keinen nennt.

Nennt Lingdongs Datensatz keinen Zusteller, an den Peek das Paket übergeben kann, endet der Verlauf in Peek dort, wo Lingdongs endet. Als Zusteller mit Namen erkennt Peek in diesem Datensatz nur die [Schweizerische Post](carrier:swiss-post): wenn er sie als Linie nennt, eine ihrer Nummern enthält und kein Zielland außerhalb der Schweiz und Liechtensteins angibt. Dann zeigt Peek „Zustellung durch“ mit ihrem Namen und ihrer Nummer. Solange Peek das Paket bei der Post nur angekündigt findet, noch ohne eigenen Scan, zeigt es stattdessen „Bei Swiss Post angekündigt, noch nicht eingetroffen“. Sobald sie einen Scan zeigt, der mindestens so neu ist wie Lingdongs neuester, verfolgt Peek das Paket bei ihr weiter und behält Lingdongs Scans. Ob Lingdong Pakete in die Schweiz so verschickt, sagt Lingdong nicht. Gibt dir der Shop die Nummer des Zustellers in deinem Land, füg sie als eigenes Paket hinzu.

Solange du das Paket geöffnet hast oder am Zustelltag mit eingeschalteten Mitteilungen, schaut Peek bis zu alle 10 Minuten nach, bis zu alle 2 Minuten, sobald das Paket „In Zustellung“ ist (am Tag der Zustelltour ab 6:00 Uhr Ortszeit oder, wenn der Paketdienst ein Zeitfenster nennt, ab einer halben Stunde vor dessen Beginn, und solange Lingdong oder die Schweizerische Post selbst antwortet; über Tracking-Dienste allein stündlich, nach einem Tag ohne Neuigkeiten alle 3 Stunden und an diesem Tag bis zu alle 15 Minuten), sonst stündlich. Zu diesem Status führen von den Zeilen auf Lingdongs Tracking-Seite `In consegna` der Poste Italiane und `OUT FOR DELIVERY` eines zustellenden Unternehmens. Kommt zwei Tage lang kein neuer Scan (solange das Paket „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ zeigt, schon nach 12 Stunden), schaut Peek nur noch stündlich nach, und nach sieben Tagen ohne Neuigkeiten bei „Etikett erstellt“ alle 6 Stunden. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist. Für Mitteilungen wählst du „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“. Von Lingdongs eigenen Zeilen meldet „Wichtige Schritte“ nur `货物在清关【Customs clearance in progress】` und `Arrived at customs clearance warehouse`, alle anderen bekommst du nur mit „Jeden Scan“; in Italien melden „Wichtige Schritte“ und „Nur die Zustellung“ auch `In consegna` und `Consegnata, la spedizione è stata consegnata` der Poste Italiane. Lingdong oder den Shop kann Peek nicht für dich kontaktieren.

## Fragen zur Lingdong Sendungsverfolgung

### Was ist Lingdong International?

Ein Spediteur aus Shenzhen, der Pakete von Onlinehändlern in China ins Ausland verschickt. Die Firma heißt 深圳市领东国际货运代理有限公司 (Shenzhen Lingdong International Freight Forwarding Co., Ltd.), kurz 领东国际. Ihre Sendungsnummern beginnen mit SZLD; du verfolgst sie im Feld 快件查询 auf lingdong56.com oder in Peek.

### Warum hängt meine Lingdong-Sendung bei „Shipment departed from facility“?

Die Zeile heißt, dass das Paket Lingdongs Lager in Shenzhen verlassen hat, und Lingdongs Verlauf kann dort stehen bleiben, während das Paket weiterreist. Danach können Zeilen zum Flug und zum Zoll kommen, aber keine von Lingdongs eigenen Zeilen meldet die Zustellung: Die übernimmt in deinem Land ein anderes Unternehmen. Frag den Shop, welches es ist und unter welcher Nummer du das Paket dort verfolgst.

### Wie lange braucht ein Lingdong-Paket aus China?

Lieferzeiten veröffentlicht Lingdong nicht. Richte dich nach der Lieferzeit, die der Shop für deine Bestellung genannt hat.

### Muss ich für ein Lingdong-Paket Zoll zahlen?

In Deutschland und Österreich gelten die EU-Regeln: 3 € Zoll je Warenkategorie bei Sendungen bis 150 € und seit dem 1. November 2026 dazu 2 € Bearbeitungsgebühr je Warenkategorie, egal wie viel die Ware wert ist. In der Schweiz werden laut BAZG grundsätzlich Zoll und Mehrwertsteuer fällig, dazu in der Regel die Kosten des Transportunternehmens. Ob der Shop schon etwas davon bezahlt hat, sagt Lingdong nicht.

### Wen frage ich, wenn mein Lingdong-Paket nicht ankommt?

Den Shop, bei dem du bestellt hast: Er hat das Paket bei Lingdong gebucht und hat den Vertrag. Lingdong nennt nur zwei chinesische Handynummern und einen QQ-Chat, nichts für Empfänger.

:::sources
- [Lingdong: 深圳市领东国际货运代理有限公司 (Startseite)](http://www.lingdong56.com/) – Abfragefeld 快件查询 und die Tracking-Seite, die es öffnet, Angebote für Verkäufer, Einzelversand und Lagerhaltung, Telefonnummern, QQ-Chat-Buttons, Adresse
- [Lingdong: 公司介绍 (Firmenvorstellung)](http://www.lingdong56.com/gsjs.html) – Spedition, Kleinpakete, Expressversand, Luftfracht
- [Lingdong: 主营业务 (Hauptgeschäft)](http://www.lingdong56.com/zyyw.html) – Linien nach Ländern, ePacket, PostNL, große Pakete der China Post, Linien für sperrige Ware, mehr als 200 Länder und Transportwege der China Post
- [Lingdong: 快递业务 (Expressversand)](http://www.lingdong56.com/kdyw.html) – Agent für UPS, DHL und FedEx
- [Lingdong: 联系我们 (Kontakt)](http://www.lingdong56.com/lxwm.html) – Adresse, Telefonnummern
- [Lingdong: 运输条款 (Beförderungsbedingungen)](http://www.lingdong56.com/ystk.html) – die Seite enthält keine Bedingungen
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SZLD-Nummernform, Referenzen und Links, Wortlaute der Zeilen und ihre Status, Transfernummer (渠道转单号), Pekinger Zeit, Antwort bei unbekannter Nummer, was Peek zeigt, zurückhält und weglässt, Übergabe an die Schweizerische Post
- [Europäische Kommission: EU Customs Reform (Englisch)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – befristeter Zoll von 3 € auf Sendungen bis 150 € seit 1. Juli 2026, 2 € Union handling fee seit 1. November 2026
- [Europäische Kommission: The temporary EUR 3 customs duty and the Union handling fee (Englisch)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – je Warenkategorie, Bearbeitungsgebühr von 2 € unabhängig vom Warenwert, Mehrwertsteuer bis 150 € unverändert, IOSS
- [BAZG: Interneteinkauf, Post- und Kuriersendungen: Allgemeine Informationen zur Einfuhr in die Schweiz](https://www.bazg.admin.ch/de/interneteinkauf-postsendungen-informationen-einfuhr) – Zoll und Mehrwertsteuer grundsätzlich fällig, Kosten des Transportunternehmens in der Regel beim Empfänger, dort nachfragen
:::
