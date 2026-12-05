---
title: TopYou Sendungsverfolgung: TYZR-Nummer, Status, Zustellung
description: TopYou (通邮 / SZTY56) Sendungsverfolgung aus China: TYZR…YQ-Nummer, englische Scans, Zusteller in DE/AT/CH (iMile, DHL, DPD, Post) und wen du kontaktierst.
slug: topyou-sendungsverfolgung
published: 2026-10-30
updated: 2026-11-27
---

TopYou (通邮, Tongyou, 通邮集团 oder SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, nach eigenen Angaben 2016 in Shenzhen gegründet) ist ein chinesischer Spediteur mit internationalen Linien. Füg deine 17-stellige `TYZR…YQ`-Nummer oben ins Feld ein (oder in Großbuchstaben auf [track.szty56.com](https://track.szty56.com/)), um das Paket von China über Flug und Zoll bis zum Zusteller in Deutschland, Österreich oder der Schweiz (etwa iMile oder DHL in Deutschland, DPD in Österreich oder auf einer Post-Linie die Post) zu verfolgen.

## TopYou Sendungsnummer: so sieht sie aus

Eine TopYou-Nummer besteht aus TYZR, einem Buchstaben, zehn Ziffern und YQ, zusammen 17 Zeichen; bei manchen steht statt des R ein anderer Buchstabe. Mit erfundenen Ziffern:

| Nummer | Was sie ist |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, ein Buchstabe, zehn Ziffern, YQ: eine TopYou-Nummer. |
| `TYZRA000000017YQ` | Nur neun Ziffern: So sieht keine TopYou-Nummer aus. Prüf, ob eine Ziffer fehlt. |
| `JXCAB0000000017YQ` | Endet auch auf YQ, wie bei vielen chinesischen Spediteuren, beginnt aber mit JXC: eine Nummer von Juxi Express. |

Leerzeichen und Kleinbuchstaben stören Peek nicht. TopYous eigene Tracking-Seite, [track.szty56.com](https://track.szty56.com/), unterscheidet aber zwischen Groß- und Kleinschreibung, also tipp die Nummer dort in Großbuchstaben ein. Links von TopYous Seite liest Peek nicht, kopier also die Nummer. Steht die Nummer nicht in deiner Bestellung, lies [wo du die Sendungsnummer findest](guide:find-tracking-number).

**Eine zweite Nummer.** TopYous Datensatz kann auch die Nummer des Paketdiensts enthalten, der das Paket bei dir zustellt, und TopYous Tracking-Seite zeigt sie an. Unter dieser Nummer verfolgt der Zusteller das Paket.

## TopYou Sendungsverfolgung: was die Status bedeuten

TopYou schreibt seine Scans auf Englisch, und so zeigt sie auch Peek, bis auf fünf, die es auf Deutsch zeigt: `Carrier received the shipment` als „Beim Paketdienst eingegangen“, `Shipment arrived at a carrier facility` als „In einem Paketzentrum angekommen“, `Shipment started the customs clearance process at origin` als „Ausfuhrverzollung begonnen“, `The driver is out for delivery` als „In Zustellung“ und `Ready For Pickup` als „Abholbereit“. In der Reihenfolge, in der ein Paket sie bekommt:

| TopYou schreibt | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `Parcel Data Received` | Der Shop hat die Sendungsdaten übermittelt, aber TopYou hat das Paket noch nicht. | „Etikett erstellt“ |
| `Arrived at the first mile sorting center` | TopYous Lager in China hat das Paket: der erste Scan bei TopYou. | „Beim Paketdienst eingegangen“ |
| `Departed from the first mile sorting center` | Es hat dieses Lager verlassen. | „Unterwegs“ |
| `Arrived at airport of the original country` | Am Abflughafen in China, vor dem Flug. | „Unterwegs“ |
| `Departed from Airport to destination country` | Der Flug in dein Land ist gestartet. | „Unterwegs“ |
| `Arrived at destination airport` | In deinem Land gelandet. | „Unterwegs“ |
| `Departed from customs` | Der Zoll in deinem Land hat das Paket freigegeben. Auf TopYous Seite folgt noch ein „of“ ohne Land, das Peek weglässt. | „Unterwegs“ |

**Neuere Sendungsnummern.** Bei neueren Nummern formuliert TopYou die Schritte anders:

| TopYou schreibt | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou hat das Paket in China: sein erster Scan. | „Beim Paketdienst eingegangen“ |
| `Shipment arrived at a carrier facility` | Das Paket verlässt TopYous erstes Lager. Eine zweite Annahme ist das nicht. | „Unterwegs“ |
| `Shipment started the customs clearance process at origin` | Ausfuhrabfertigung in China, ein Routineschritt vor dem Flug. Der Zoll hält das Paket nicht fest, und mit deinem Zoll hat das noch nichts zu tun. | „Unterwegs“ |
| `Shipment arrived in the destination country` | Das Paket ist in deinem Land. | „Unterwegs“ |
| `Shipment started the customs clearance process at destination` | Die Einfuhrverzollung in deinem Land hat begonnen. | „Beim Zoll“ |
| `Shipment completed the customs clearance process at destination` | Der Zoll ist erledigt, das Paket ist auf dem Weg zum Paketdienst, der zustellt. | „Unterwegs“ |
| `Shipment is out for delivery` | Trotz der Worte noch nicht in Zustellung: In Frankreich und Italien ist das die Übergabe an GOFO in dessen erstem Sortierzentrum, Tage bevor GOFOs Fahrer losfährt. | „Unterwegs“ |

**Linien, die eine Post zustellt.** Stellt die Post in deinem Land die Pakete einer Linie zu, formuliert TopYou seine Scans bis zum Einfuhrzoll noch einmal anders:

| TopYou schreibt | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `Accepted by carrier` | TopYou hat das Paket in China: sein erster Scan. | „Beim Paketdienst eingegangen“ |
| `Inbound in sorting center` | Minuten später in TopYous erstem Lager erfasst. Unterwegs ist es noch nicht. | „Beim Paketdienst eingegangen“ |
| `Outbound in sorting center` | Es hat dieses Lager verlassen. TopYou hängt `, Lastmile Number:` und die Nummer an, unter der die Post das Paket zustellt. Peek streicht diesen Zusatz aus der Zeile. | „Unterwegs“ |
| `Received by line-haul`, `Hand over to airline` | Für den Transport übernommen, dann an die Fluggesellschaft übergeben. | „Unterwegs“ |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Ein Zwischenstopp auf dem Weg in dein Land. | „Unterwegs“ |
| `Airline arrived at destination country`, `Arrive at destination country` | Das Paket ist in deinem Land angekommen. | „Unterwegs“ |
| `Export clearance success` | Der Ausfuhrzoll in China hat es freigegeben. Es hängt nicht fest. | „Unterwegs“ |
| `Import clearance success` | Der Zoll in deinem Land hat es für die Post freigegeben. Danach kann die Post noch eigene Zollscans zeigen. | „Unterwegs“ |
| `Customs Clearance Completed Successfully` | Der Zoll in deinem Land hat es freigegeben, wenige Minuten nach der Übergabe an den Zusteller, der das Paket jetzt hat. | „Unterwegs“ |

**Danach.** TopYous Tracking-Seite kann die Scans des Zustellers weitergeben, bis zur Zustellung und in dessen eigenen Worten. In Frankreich und Italien sind das die Scans von GOFO, etwa `Arrived at sorting center`, `The package left sorting center` und `Package departed from sorting center` (das Paket ist in einem Sortierzentrum von GOFO oder verlässt es: „Unterwegs“), `Arrived at GOFO Regional Destination Facility` (das Paket ist in GOFOs Regionaldepot: „Unterwegs“) und `The driver is out for delivery` (GOFOs Fahrer bringt es: „In Zustellung“). Kommt zwei Tage lang kein neuer Scan, schreibt TopYou selbst `Parcel in transit` (in Peek „Unterwegs“): ein Hinweis von TopYou, kein neuer Scan und noch kein Zeichen, dass das Paket bei dir in Zustellung ist.

In Deutschland können es die Scans von iMile sein, jeweils iMiles Name für den Schritt, ein Komma und iMiles Satz: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (ein Zentrum von iMile hat das Paket weitergeschickt: „Unterwegs“), `Delivery, Your order has arrived at 【Dortmund01】` (es ist im Stützpunkt von iMile, von dem aus zugestellt wird: „Unterwegs“), `Delivery, Your order has assigned delivery drvier.` (ein Fahrer ist eingeteilt, aber noch nicht losgefahren; der Tippfehler stammt von iMile: „Unterwegs“) und `Delivery, Our delivery associate is out for delivery.` (iMiles Fahrer bringt es: „In Zustellung“). Ein `Delivery` am Anfang heißt also noch nicht, dass der Fahrer losgefahren ist. Eine Zeile von iMile, die nichts bewegt, etwa eine Inventur, lässt den Status, wie er war.

In Österreich gibt TopYou die Scans von DPD auf Englisch weiter: `In parcel delivery center` (im Zustelldepot von DPD: „Unterwegs“), `In delivery` (der Fahrer von DPD bringt es: „In Zustellung“), `Unfortunately, consignee not present. Notification was left.` (niemand war da, DPD hat eine Benachrichtigung hinterlassen: „Zustellversuch“), `Parcel was handed over to Pickup parcel shop` und `Takeover by Pickup parcel shop` (es liegt in einem DPD Pickup Paketshop für dich bereit: „Abholbereit“) und `Parcel was not picked up` (nicht rechtzeitig abgeholt, DPD schickt es an den Versender zurück: „Problem gemeldet“).

## Wer TopYou-Pakete in Deutschland, Österreich und der Schweiz zustellt

Nach dem Einfuhrzoll gibt TopYou das Paket an einen Paketdienst in deinem Land weiter. In Deutschland kann das [iMile](carrier:imile) sein, in Österreich [DPD Austria](carrier:dpd-at); TopYous Tracking-Seite gibt dann deren Scans weiter. Welcher Paketdienst es ist, verrät TopYous Datensatz nicht: Er kann dessen Nummer enthalten, aber nicht den Namen. Auf einer Linie, die eine Post zustellt, steht die Nummer der Post auch am Ende der Zeile `Outbound in sorting center`, nach `Lastmile Number:`. Auch der Name der TopYou-Linie hilft nicht, denn eine Linie kann wie ein anderer Paketdienst heißen: Ein Paket, das USPS zustellte, lief auf einer Linie namens „DHL Paket“. Frag also den Shop, wer deine Bestellung bringt und unter welcher Nummer.

Hat die Post in deinem Land das Paket, gilt Folgendes:

**Deutschland: Deutsche Post und [DHL Paket](carrier:dhl).** Eine Sendung aus dem Ausland muss laut DHL nicht die Deutsche Post oder DHL Paket bringen: Auch andere Firmen stellen in Deutschland zu. Ob DHL dein Paket hat, siehst du, wenn du die Nummer des Zustellers in die DHL-Sendungsverfolgung eingibst. Findet sie nichts, ist das Paket vielleicht noch nicht in DHLs Netz, oder eine andere Firma bringt es; dann kann DHL dir nichts dazu sagen. Ware von außerhalb der EU meldet die Deutsche Post beim Zoll an, und die Prüfung kann mehrere Tage dauern. In einer Filiale wartet ein Paket sieben Werktage, danach geht es zurück an den Absender.

**Österreich: [Österreichische Post](carrier:austrian-post).** Auf post.at fasst die Post den Stand des Pakets in einem Status zusammen; Peek zeigt stattdessen ihre einzelnen Scans. Steht dort „Sendung ins Zielland weitergeleitet“, aktualisiert sich der Status erst, wenn ein Logistikzentrum der Post das Paket erfasst hat. „Sendung in Verteilung“ heißt: Es ist in Österreich und kommt in den nächsten Werktagen. Auch nach TopYous `Import clearance success` kann die Post eigene Zollscans zeigen: `Sendung im Zollanmeldungsprozess. Weitere Info folgt.` (die Zollanmeldung läuft), `Lagereingang - Zollanmeldungshindernis` (das Paket lagert, weil der Zollanmeldung etwas im Weg steht; in der Sendungsverfolgung der Post wirst du um die fehlenden Unterlagen gebeten), `Sendung ist im Zollprozess verzögert. Grund: unplausibler Warenwert.` (eine Verzögerung beim Zoll; der Grund nach „Grund:“ wechselt) und `Zollanmeldungshindernis - Rückmeldung vom Empfänger eingelangt` (deine Antwort ist da; das Paket bleibt beim Zoll, bis es verzollt ist). Folgt Peek dem Paket bei der Post, zeigt es sie als „Beim Zoll“. Warst du nicht da, liegt ein gelber Zettel im Briefkasten, und die Abholfrist läuft ab dem nächsten Tag bis zum dritten darauffolgenden Montag, bei manchen Versandhändlern nur 5 Werktage.

**Schweiz: [Schweizerische Post](carrier:swiss-post).** Hat die Post dich verpasst, bekommst du eine Abholungseinladung, auf der die Abholstelle steht. Pakete aus dem Ausland liegen in der Regel 15 Tage bereit statt 7, und die Frist kannst du kostenlos und ohne Konto verlängern.

Wie Abholung, Ausweis und Fristen genau laufen, steht unter [Zustellung verpasst](guide:missed-delivery) und [nicht abgeholtes Paket](guide:uncollected-parcel).

## TopYou Paket kommt nicht an oder Tracking hängt

**Hängt beim Zoll.** Steht `Shipment started the customs clearance process at destination` da, oder zeigt Peek nach dem Flug „Beim Zoll“, wartet das Paket auf den Einfuhrzoll. Sollst du Abgaben zahlen (in der EU seit 1. November 2026 auch eine Bearbeitungsgebühr von 2 € pro Warenart), lies [Paket beim Zoll](guide:customs); bleibt es tagelang dort, sag dem Shop Bescheid. Mehr unter [Sendungsverfolgung aktualisiert sich nicht](guide:tracking-not-updating).

**Nichts mehr nach der Zollfreigabe.** Nach `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` oder `Import clearance success` sollte der Paketdienst vor Ort das Paket haben. Such auf TopYous Tracking-Seite nach seiner Nummer und gib sie in seine Sendungsverfolgung ein, oder frag den Shop, wer zustellt und unter welcher Nummer. Hintergrund unter [Paket aus China verfolgen](guide:tracking-from-china).

**Nicht gefunden oder noch keine Scans.** Eine Nummer, die TopYou nicht kennt, beantwortet die Tracking-Seite mit 查询不到 (nicht gefunden), und vor dem ersten Scan kann dort 暂无轨迹信息 (noch keine Sendungsdaten) stehen. Peek zeigt dann „Warten auf TopYou“ und fragt weiter nach. Kennt TopYou die Nummer auch zwei Tage später noch nicht und antwortet sonst niemand für sie, steht dort „Auch nach zwei Tagen kennt der Paketdienst diese Nummer nicht. Prüfe sie, wähle einen anderen Paketdienst oder lösche das Paket.“ An TopYous Antwort erkennt Peek, ob die Sendung schon erfasst, aber noch nicht gescannt ist. Ist sie das, kennt TopYou die Nummer: Peek fragt weiter nach und zeigt „Warten auf TopYou“, ohne dich zu bitten, die Nummer zu prüfen. Steht seit mehr als einem Tag nur `Parcel Data Received` da, weist Peek darauf hin, dass der Absender das Paket noch nicht an TopYou übergeben hat: Frag den Shop, wann er es verschickt. Vergleiche die Nummer Zeichen für Zeichen mit der Nachricht des Shops. Kommt nach ein paar Tagen nichts, frag den Shop, ob er das Paket wirklich verschickt hat.

**Zugestellt, aber nicht da.** Zugestellt hat der Paketdienst vor Ort, also fang bei ihm an und frag danach den Shop. Siehe [Paket zugestellt, aber nicht erhalten](guide:delivered-not-received).

**Verloren oder zurück.** Den Versand mit TopYou hat der Shop gebucht, also bittest du ihn oder den Marktplatz um Erstattung oder ein neues Paket. Auch die Österreichische Post sagt: Bei Sendungen aus dem Ausland kann nur der Versender eine Nachforschung einleiten, oder es geht über das Transportunternehmen im Ausland. Siehe [Paket verloren](guide:lost-parcel) und [Paket zurück an den Absender](guide:returned-to-sender).

## TopYou Kontakt: wen du fragst

Stand 16. November 2026 nennt TopYous Website, [szty56.com](https://www.szty56.com/), eine Telefonnummer in Shenzhen, +86 755 8181 9898, und Geschäftszeiten an Arbeitstagen von 9:00 bis 18:00 Uhr, ohne Zeitzone, aber keinen Service für Empfänger. Für deine Bestellung ist der Shop zuständig, der das Paket bei TopYou gebucht hat, und der Marktplatz, wenn der Shop nicht antwortet. Hat die Post in deinem Land das Paket, erreichst du sie so:

- **DHL (Deutschland):** 0228 4333112 für internationale Sendungen, Montag bis Freitag 8 bis 20 Uhr, Samstag 8 bis 18 Uhr, außer an bundeseinheitlichen Feiertagen. Halte die Sendungsnummer bereit, dazu deine Postnummer oder, ohne DHL-Konto, deine vollständige Adresse.
- **Österreichische Post:** Privatkundenhotline +43 800 010 100, Montag bis Freitag 7 bis 19 Uhr, Samstag 8 bis 13 Uhr. Schriftlich geht es rund um die Uhr über das Kontaktformular auf post.at.
- **Schweizerische Post:** +41 848 888 888, CHF 0.08 pro Minute vom Schweizer Festnetz, Montag bis Freitag 7.30 bis 18 Uhr, Samstag 8 bis 12 Uhr. Dazu gibt es einen Chat.

## TopYou Paket verfolgen mit Peek

[Peek](/) erkennt eine TopYou-Nummer an ihrer Form: TYZR, ein Buchstabe, zehn Ziffern und YQ. Kein anderer Paketdienst in Peeks Katalog nutzt sie. Steht statt des R ein anderer Buchstabe, ist die Form nur ein schwacher Hinweis: Peek zeigt „Tracking-Dienste werden geprüft…“ und fragt TopYou, ob es die Nummer kennt. Andere Nummern fragt Peek bei TopYou nicht ab. Hast du nur die Nummer des Zustellers, füg sie ein: Peek verfolgt mehr als 5.500 Paketdienste. Erkennt Peek den Paketdienst nicht an der Nummer, wähl ihn mit „Ändern“ aus.

Peek liest TopYous eigene Tracking-Seite und zeigt den Status, jeden Scan in den Worten von TopYou oder des Zustellers, dessen Scans TopYou weitergibt, das Zielland und das Gewicht aus TopYous Datensatz. Bei TopYous eigenen Scans lässt Peek einen Ort weg, der nur ein Land ist, damit der Scan am Flughafen in China nicht so aussieht, als wäre das Paket schon bei dir. Meldet TopYous Datensatz das Paket als zugestellt oder zurückgeschickt, zeigt Peek „Zugestellt“ oder „Zurück an Absender“, auch wenn die letzte Zeile anders lautet. TopYous eigene Scans laufen auf Pekinger Zeit. Bei den weitergegebenen Scans des Zustellers gibt TopYous Seite nicht immer die richtige Zeitzone an; Peek ermittelt ihre Uhrzeit und zeigt alle Scans in der Zeitzone deines Geräts. Einen voraussichtlichen Liefertermin gibt es nicht, weil TopYou keinen nennt.

Steht in TopYous Datensatz die Nummer des Zustellers, fragt Peek damit nach: Bei einer gültigen internationalen Postnummer (zwei Buchstaben, neun Ziffern, deren letzte als Prüfziffer stimmt, zwei Buchstaben) fragt es die Post des Ziellands, das TopYou nennt, also DHL in Deutschland, die Österreichische Post in Österreich und die Schweizerische Post in der Schweiz. Sonst fragt es den einen Paketdienst, zu dem die Form der Nummer sicher passt, sofern Peek dessen eigene Sendungsverfolgung liest. Zeigt dieser einen Scan, der mindestens so neu ist wie TopYous letzter, verfolgt Peek das Paket dort weiter, zeigt beide Nummern und behält TopYous Scans im Verlauf. Eine Nummer, die zu keinem Paketdienst sicher passt, etwa 20 Ziffern allein, probiert Peek nicht aus; dann bleibt es bei TopYous Tracking-Seite.

Peek schaut bis zu alle 10 Minuten nach. Wird es bei TopYou still, nur noch stündlich: nach 12 Stunden ohne neuen Scan, solange das Paket „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ ist, sonst nach zwei Tagen, und nach sieben Tagen ohne Neuigkeiten auf „Etikett erstellt“ alle 6 Stunden. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist. Ebenso, wenn du das Paket nicht geöffnet hast, außer am Zustelltag mit eingeschalteten Mitteilungen. Ist das Paket „In Zustellung“, schaut Peek bis zu alle 2 Minuten nach: am Tag der Zustelltour ab 6:00 Uhr Ortszeit und solange TopYou selbst antwortet. Über Tracking-Dienste schaut Peek stündlich nach (nach einem Tag ohne Neuigkeiten alle 3 Stunden), am Tag der Zustelltour bis zu alle 15 Minuten, solange du das Paket geöffnet hast oder Mitteilungen aktiv sind. Übernimmt ein anderer Paketdienst die Zustellung, richtet sich Peek nach dem Takt dessen, der das Paket zustellt. Mitteilungen kann Peek dir schicken: „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“. Mit „Wichtige Schritte“ meldet sich Peek beim Zoll in deinem Land (`Shipment started the customs clearance process at destination`), bei einem Scan, den Peek als „In Zustellung“ zeigt, etwa GOFOs `The driver is out for delivery` oder iMiles `Delivery, Our delivery associate is out for delivery.`, und bei der Zustellung, nicht aber bei der Ausfuhrabfertigung in China, beim Flug, bei der Zollfreigabe oder bei `Shipment is out for delivery`. TopYou, den Shop oder die Post kontaktieren kann Peek nicht für dich.

## Fragen zur TopYou Sendungsverfolgung

### Was ist TopYou (通邮 / SZTY56)?

深圳市通邮物流科技（集团）股份有限公司, kurz 通邮, 通邮集团, Tongyou oder SZTY56, ist ein Spediteur aus Shenzhen. Nach eigenen Angaben wurde er 2016 gegründet, hat Sortierzentren in Shenzhen, Guangzhou, Shanghai und weiteren Städten und wickelt über 800.000 Aufträge täglich ab.

### Wie sieht eine TopYou-Sendungsnummer aus und warum wird sie nicht gefunden?

TopYou-Nummern sind 17 Zeichen lang: `TYZR` (teils ein anderer Buchstabe statt R), ein Buchstabe, zehn Ziffern und `YQ`. TopYous eigene Seite track.szty56.com achtet auf Großbuchstaben und meldet 查询不到 bei unbekannter Nummer oder 暂无轨迹信息 vor dem ersten Scan.

### Welcher Paketdienst stellt TopYou-Pakete in Deutschland, Österreich und der Schweiz zu?

In Deutschland kann es [iMile](carrier:imile) sein (dessen Scans TopYou weitergibt) oder ein anderer Paketdienst wie DHL Paket, in Österreich [DPD Austria](carrier:dpd-at) (auch dessen Scans gibt TopYou weiter); auf einer Linie, die eine Post zustellt, ist es die Post des Ziellands, also die Österreichische oder die Schweizerische Post. Da TopYous Datensatz nur eine zweite Nummer, aber keinen Namen nennt, frag im Zweifel den Shop.

### Warum zeigt TopYou mein Land, obwohl das Paket noch in China ist?

Weil TopYou bei seinen eigenen Scans das Zielland als Ort angibt, auch am Abflughafen. Halte dich an den Text: `Arrived at airport of the original country` heißt, dass das Paket noch auf seinen Flug wartet.

### Wen kontaktiere ich, wenn mein TopYou-Paket nicht ankommt?

Zuerst den Shop oder Marktplatz, da dieser den Versand gebucht hat. TopYou nennt auf szty56.com eine Nummer in Shenzhen (+86 755 8181 9898, Arbeitstage 9:00–18:00 Uhr), aber keinen Empfänger-Support; liegt das Paket schon bei DHL (0228 4333112), Österreichischer Post (+43 800 010 100) oder Schweizerischer Post (+41 848 888 888), frag dort nach.

:::sources
- [DHL: Hilfe zu meiner Sendung aus dem Ausland (Import)](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/themen/international/import.html) – Zustellung nicht zwingend durch Deutsche Post oder DHL Paket, Prüfung in der Sendungsverfolgung, Zollanmeldung, mehrere Tage
- [DHL: Hilfe zur Lieferung an eine Filiale](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/empfangen/filiale-direkt.html) – sieben Werktage, Rücksendung
- [DHL: Kontaktkanal Telefon](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/themen/international/probleme-loesungen/kontaktkanal-telefon.html) – Telefonnummer für internationale Sendungen, Zeiten, Sendungsnummer, Postnummer oder Anschrift
- [Österreichische Post: Hilfe zu Ihrem Sendungsstatus](https://www.post.at/p/c/hilfe-sendungsstatus) – Status, gelber Zettel, Abholfrist, Nachforschung bei Sendungen aus dem Ausland
- [Österreichische Post: Kontaktieren Sie uns telefonisch](https://www.post.at/k/c/hotline) – Hotline, Zeiten, Kontaktformular
- [Die Post: Abholungseinladung](https://www.post.ch/de/empfangen/abholungseinladung) – Abholstelle, 15 Tage für Auslandsendungen, kostenlose Verlängerung ohne Konto
- [Die Post: Hilfe und Kontakt](https://www.post.ch/de/hilfe-und-kontakt) – Telefon, Preis, Zeiten, Chat
- [TopYou: 通邮集团 (Startseite, auf Chinesisch)](https://www.szty56.com/) – Telefonnummer, Geschäftszeiten
- [TopYou: 关于我们 (Über uns, auf Chinesisch)](https://www.szty56.com/view?path=about/about) – gegründet 2016, Niederlassungen, Aufträge pro Tag, Leistungen
- [TopYou: 轨迹查询 (Sendungsverfolgung)](https://track.szty56.com/) – TopYous Tracking-Seite
- [EU-Kommission: EU customs reform (auf Englisch)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € Bearbeitungsgebühr ab 1. November 2026
- [EU-Kommission: Customs Guidance on EUR 3 customs duty (PDF, auf Englisch)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € pro Warenart bei Online-Bestellungen, bei jedem Warenwert
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Firmenname und weitere Namen, TYZR-Form, Großbuchstaben auf TopYous Seite, kein Link, Scan-Texte und ihre Stufen, Zielland bei TopYous Scans, Pekinger Zeit und Uhrzeit der weitergegebenen Scans, weitergegebene Scans des Zustellers, iMile in Deutschland, zweite Nummer, Lastmile-Nummer auf einer Post-Linie und Linienname, Zollscans der Österreichischen Post, unbekannte Nummern und Nummern ohne Scans, was Peek zeigt und wie es übergibt
:::
