---
title: YunExpress Sendungsverfolgung: Status, Zusteller, Kontakt
description: YunExpress Sendungsverfolgung auf Deutsch: YT-Nummer mit 16 Ziffern, „Delivered to local carrier“ und englische Status, Laufzeit nach DE/AT/CH, DHL und Kontakt.
slug: yunexpress-sendungsverfolgung
published: 2026-10-10
updated: 2026-11-27
---

Für die YunExpress Sendungsverfolgung (auch Yun Express) fügst du die Nummer mit `YT` und 16 Ziffern aus deiner Versand-E-Mail oder Bestellübersicht oben ins Feld ein – oder gibst sie auf [yuntrack.com](https://www.yuntrack.com/) ein (nur auf Englisch). Der Logistiker aus Shenzhen verschickt Bestellungen aus China für Händler etwa auf Amazon, Temu oder SHEIN und übergibt sie im Zielland an einen lokalen Paketdienst (einen festen Partner nennt YunExpress nicht; in den Verläufen tauchen DHL und DPD auf): „Delivered to local carrier“ heißt daher Übergabe an den Zusteller, nicht Zustellung an dich.

## YunExpress Trackingnummer: YT und 16 Ziffern

Yuntrack fragt nach „your YunExpress tracking number (starting with YT)“, also nach der Nummer mit YT am Anfang, und nennt keine Länge. Peek erkennt eine YunExpress-Nummer an YT und den 16 Ziffern dahinter. Mit erfundenen Ziffern:

| Nummer | Wem sie gehört |
| --- | --- |
| `YT1234567890123456` | YT und 16 Ziffern: YunExpress. |
| `YT1234567890123` | YT und 13 Ziffern: YTO Express, ein anderer Paketdienst. Verfolge sie dort. |
| `YT123456789012345` | YT und 15 Ziffern: keine YunExpress-Nummer. Prüf, ob eine Ziffer fehlt. |
| `LP12345678901234` | LP und 14 Ziffern: keine YunExpress-Nummer, wahrscheinlich [Cainiao](carrier:cainiao). |

Auch auf Amazon.de kann dein Paket mit YunExpress kommen: Laut YunExpress ist sein Angebot „FBM Ship+“ für Amazon-Händler, die selbst aus China versenden, unter anderem auf der deutschen Amazon-Seite gestartet. Hast du mit PayPal bezahlt und gibt der Händler das Tracking an PayPal weiter, siehst du den Status laut YunExpress auch in der PayPal-App, mit Push-Mitteilungen.

Übernimmt ein Paketdienst vor Ort, kann das Paket eine zweite Nummer bekommen: Yuntrack zeigt sie in der Spalte „Last Mile Tracking“ und auf der Detailseite unter „Additional Notes“. Meldet Yuntrack `Not Found`, prüf das YT und alle 16 Ziffern und lass dir die Nummer vom Shop bestätigen. Passt sie nicht, gehört sie vielleicht zu einem anderen Paketdienst: [So erkennst du ihn an der Nummer](guide:tracking-number-formats). Findest du gar keine Nummer, hilft dir [Sendungsnummer finden](guide:find-tracking-number).

## YunExpress Tracking auf Deutsch: was die Status bedeuten

Yuntrack gibt es nur auf Englisch, auch mit deutsch eingestelltem Browser, und eine Sprachauswahl fehlt. Jedes Paket steht unter einem von sechs Reitern: `Processing` (in Bearbeitung), `Transit` (unterwegs), `Delivered` (zugestellt), `Not Found` (nicht gefunden), `Alert` (Warnung) und `Returned` (zurückgeschickt). Darunter stehen die einzelnen Scans, ebenfalls auf Englisch. Die wichtigsten, ungefähr in der Reihenfolge, in der ein Paket sie erreicht:

| YunExpress schreibt | Was es für dich heißt |
| --- | --- |
| `Shipment information received` | Der Händler hat die Paketdaten übermittelt. YunExpress hat das Paket vielleicht noch nicht. |
| `Shipment picked up` | YunExpress hat das Paket beim Händler in China abgeholt. |
| `The country of origin commences customs declaration.` | Ausfuhranmeldung in China, noch nicht dein Zoll. |
| `International flight has departed`, `Departed from AIRPORT` | Der Flug Richtung Zielland ist gestartet. |
| `Start Customs Clearence` | Die Einfuhrverzollung beginnt (Schreibweise von YunExpress). |
| `Customs inspection - Import` | Der Zoll hat das Paket für eine Kontrolle ausgewählt. |
| `Clearance processing completed - Import` | Verzollt, es geht weiter. |
| `Delivered to local carrier` | An den Paketdienst vor Ort übergeben, nicht an dich. |
| `Item accepted` | Vom Paketdienst vor Ort übernommen: Er hat das Paket von YunExpress angenommen. Eine Übergabe, keine Zustellung an dich. |
| `Shipment in transit to DHL` | Unterwegs zu DHL, das die letzte Strecke übernimmt. |
| `Your parcel is out for delivery.` | Von J&T Express in Australien, bei einem Paket nach Australien: Der Fahrer bringt es heute. Manchmal folgt die Nummer des Kundendiensts von J&T. |
| `Item is out for delivery` | Vom selben Paketdienst wie `Item accepted`: Der Fahrer ist mit dem Paket unterwegs zu dir. |
| `Delivered by Mailbox` | In deinen Briefkasten gelegt. |
| `POD available` | Von DPD: der Nachweis zum Scan davor. Er folgt auf die Zustellung, aber auch auf einen gescheiterten Zustellversuch; ob das Paket da ist, sagt die Zeile davor. |

Am verwirrendsten ist `Delivered to local carrier`: „Delivered“ heißt hier nur, dass YunExpress das Paket an den Paketdienst im Zielland weitergegeben hat. Danach folgen dessen Zeilen, auch sie auf Englisch. Was die Status der Paketdienste vor Ort in ihrer eigenen Sendungsverfolgung bedeuten, steht unter [Sendungsstatus erklärt](guide:tracking-statuses). Steht schon früh `Sender goods issue` im Verlauf, stammt das von DPD: ein Datensatz, angelegt, während das Paket noch in China ist, und kein Problem mit deiner Ware. Übernimmt in Deutschland DHL das Paket, reicht YunExpress auch die Zeilen von DHL weiter: `The instruction data for this shipment have been provided by the sender to DHL electronically` ist nur der Datensatz bei DHL, in Peek „Etikett erstellt“; `Pick-up was successful.` die Abholung durch DHL nach der Übergabe. Dann folgen `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (zwischen Paketzentren, noch nicht die Zustelltour) und `The shipment has been processed in the destination parcel center`, das Paketzentrum in deiner Nähe, und `Movement / tour vehicle arrived`, das Fahrzeug an der Zustellbasis, bevor die Tour beladen wird, in Peek alle „Unterwegs“. `Not delivered-Consignee could not be reached` heißt: Die Tour hat niemanden angetroffen, in Peek „Zustellversuch“.

`Transit` heißt nur unterwegs; welcher Schritt zuletzt kam, zeigt die neueste Zeile. Was unter `Alert` fällt, erklärt YunExpress nicht: Lies die Zeile darunter und frag den Shop, wenn sich nichts mehr tut. Im Seitencode von Yuntrack steckt außerdem eine Fortschrittsleiste (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`). Der Schritt `Pickup` meint die Abholung beim Händler, keine Abholstelle für dich.

## YunExpress Zustellung in Deutschland, Österreich und der Schweiz

YunExpress fliegt die Pakete aus China ins Zielland, lässt sie im Zielland verzollen und übergibt sie dann einem Paketdienst vor Ort. Nach eigenen Angaben hat es 2015 eine eigene Linie nach Deutschland gestartet, 2018 eine nach Österreich und 2020 eine in die Schweiz. Einen Zustellpartner für diese Länder nennt es auf seinen Seiten nicht, nur allgemein „premium global carrier networks“. In YunExpress-Verläufen tauchen Zeilen von DHL in Deutschland auf, außerdem `Shipment in transit to DHL` und Zeilen von DPD; bei diesen beiden ist nicht festgehalten, um welches Land es geht. Wer dein Paket hat, zeigen die Zeilen nach `Delivered to local carrier` und die Spalte „Last Mile Tracking“. Wie die ganze Reise aus China abläuft, zeigt [Paket aus China verfolgen](guide:tracking-from-china).

Die Standardlinie Standard Express nimmt Packstation-Adressen an, wenn das Paket höchstens 60 × 30 × 30 cm misst (sonst sind bis 60 × 40 × 35 cm erlaubt). Eine der Standardlinien und die Sparlinie liefern laut YunExpress nicht auf vorgelagerte Inseln europäischer Länder. In der Schweiz stellt die Sparlinie laut YunExpress im ganzen Land zu.

Zustellversuche, Benachrichtigungskarten, Lagerfristen oder einen neuen Termin regelt YunExpress für Empfänger nirgends. Hast du die Zustellung verpasst, schau, welcher Paketdienst im Tracking steht, und frag dort nach, wie er dich benachrichtigt, wie lange er Pakete aufbewahrt und wo du sie abholen kannst.

**Abholstellen und Paketautomaten.** Für Europa bietet YunExpress Händlern zwei Linien zur Abholung an. Bei der einen sucht YunExpress die Abholstelle oder den Paketautomaten, der dem Käufer am nächsten liegt, im Umkreis von 3 km, und hält die Bestellung an, wenn es keinen passenden gibt; bei der anderen wählt der Käufer selbst. Laut einem undatierten Artikel liegt das Paket im Schnitt 6 bis 10 Kalendertage nach dem Eingang bei YunExpress zur Abholung bereit. Die Adresse der Abholstelle zeigt das Tracking an. Welche Paketshops oder Automaten das sind, sagt YunExpress nicht.

## YunExpress Paket nicht angekommen: was du tun kannst

Für ein hängendes, verspätetes, verlorenes oder beschädigtes Paket nennt YunExpress Empfängern keine Schritte, kein Formular und keine Frist. Sein Kunde ist der Händler, der den Vertrag unterschreibt, und damit liegt auch jeder Anspruch beim Händler. Schreib also dem Shop oder Marktplatz, mit Bestellnummer und YT-Nummer. Bewegt sich tagelang nichts, lies, warum [die Sendungsverfolgung sich nicht aktualisiert](guide:tracking-not-updating).

Hängt das Paket bei `Customs inspection - Import`, nennt YunExpress in seinem Blog für Händler typische Zusatzzeiten: einige Arbeitstage bis etwa eine Woche, wenn nur die Unterlagen geprüft werden, oft ein bis zwei Wochen für eine Durchleuchtung oder Beschau, manchmal mit Lager- oder Prüfgebühren, und Wochen bis über einen Monat, wenn eine Behörde die Ware genauer untersucht. Seit dem 1. Juli 2026 ist in der EU die Zollfreigrenze von 150 € für Online-Bestellungen von außerhalb der EU entfallen; bei bestimmten Sendungen erhebt der Zoll vorläufig pauschal 3 € je Ware, also je Position der Zollanmeldung, nicht je Stück. YunExpress hatte das am 18. Juni 2026 als „€3 per item“ angekündigt; wer den Zoll bei deiner Bestellung zahlt, sagt es nicht. Was in Deutschland, Österreich oder der Schweiz auf dich zukommen kann, steht unter [Paket beim Zoll](guide:customs).

Mit PayPal bezahlt? Bei Händlern, die es eingerichtet haben, gibt YunExpress das Tracking an PayPal weiter, und laut YunExpress dient es dort als Beleg bei Konflikten. Welche Regeln dann gelten, steht bei PayPal.

Als zugestellt markiert, aber nichts da? Die Tracking-Seite kann einen Zustellnachweis anbieten, für den sie nach dem Namen des Empfängers fragt. Frag dann beim Paketdienst vor Ort und beim Shop nach. Was sonst hilft, steht unter [Paket zugestellt, aber nicht erhalten](guide:delivered-not-received). `Returned` heißt, das Paket geht zurück. Rückgaberegeln für Empfänger veröffentlicht YunExpress nicht, frag also den Shop.

## YunExpress Kontakt: Telefonnummer und E-Mail

Stand Oktober 2026 nennt YunExpress für Empfänger in Deutschland, Österreich und der Schweiz weder Telefonnummer noch Formular noch Büro. Eine deutsche Website hat es nicht: yunexpress.com gibt es nur auf Englisch und Chinesisch, und yunexpress.de gehört nicht zu YunExpress. Veröffentlicht sind:

- **E-Mail:** info@yunexpress.com, als „Customer Service“ in der Fußzeile von yunexpress.com, 8:00 bis 23:00 Uhr ohne Angabe der Zeitzone. Ob Empfänger dort Antwort bekommen, steht nicht da; die Startseite verspricht Antworten auf Englisch und Chinesisch.
- **Telefon:** 400-8575-500 auf yunexpress.cn, eine Servicenummer in Festlandchina. Ob sie aus dem Ausland erreichbar ist, steht nirgends.
- **Regionale Kontakte:** nur für Länder in Asien und für Australien.

Das Feld „Feedback“ auf Yuntrack betrifft die Website, nicht dein Paket. Fang deshalb beim Shop an, der den Vertrag mit YunExpress hat. Nach der Übergabe ist der Paketdienst vor Ort dran, der im Tracking steht, etwa [DHL](carrier:dhl) oder DPD: Ihn erreichst du über seine eigenen Kanäle.

## YunExpress-Paket mit Peek verfolgen

[Peek](/) erkennt YT mit 16 Ziffern als YunExpress und nimmt auch Links von yuntrack.com an. Solange du das Paket geöffnet hast oder am Zustelltag Mitteilungen eingeschaltet sind, schaut Peek bis zu alle 10 Minuten nach, bis zu alle 5 Minuten, sobald das Paket in Zustellung ist (am Tag der Zustelltour ab 6:00 Uhr Ortszeit und solange YunExpress selbst antwortet); sonst stündlich. Über Tracking-Dienste schaut es stündlich nach (nach einem Tag ohne Neuigkeiten alle 3 Stunden), am Zustelltag bis zu alle 15 Minuten, solange du das Paket geöffnet hast oder Mitteilungen aktiv sind. Es zeigt jeden Scan auf einer Karte und schickt dir Mitteilungen, wenn sich der Status ändert. Kommt zwei Tage lang nichts Neues (solange das Paket noch „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ zeigt, schon nach 12 Stunden), schaut Peek nur noch stündlich nach, und bei „Etikett erstellt“ nach sieben Tagen ohne Neuigkeiten alle 6 Stunden. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist. Du siehst Status, Verlauf, den Ort jedes Scans und die Zustellzeit. Die Uhrzeiten liest Peek bei Scans in China nach chinesischer Zeit; bei der Flugankunft und den Zeilen, die auf `- Import` enden, wenn sie keinen Ort nennen, nach der Zeit des Ankunftsflughafens, den YunExpress angibt; bei den Scans von J&T Express in Australien nach der Zeit von Sydney, wenn das Paket nach Australien geht, egal in welchem Bundesstaat das Depot liegt; und bei den meisten übrigen nach der Zeit ihres Orts oder, fehlt er, nach den Scans davor oder danach. Angezeigt werden sie in der Zeitzone deines Geräts.

Nennt YunExpress die Nummer des Paketdiensts vor Ort in einer Form, die Peek kennt, verfolgt Peek das Paket dort weiter, allerdings nicht bei jedem Paket. Ein voraussichtliches Lieferdatum oder eine Abholstelle zeigt es bei YunExpress-Paketen nicht, die Bestellnummern des Händlers lässt es weg, und YunExpress kontaktieren oder etwas reklamieren kann es nicht für dich.

## Fragen zur YunExpress Sendungsverfolgung

### Was ist YunExpress und wie sieht die Trackingnummer aus?

YunExpress (Shenzhen Qianhai YunExpress Logistics Co., Ltd., nach eigenen Angaben 2014 in Shenzhen gegründet) verschickt Online-Bestellungen aus China in über 220 Länder und Regionen. Die Sendungsnummer besteht aus `YT` und 16 Ziffern (`YT` mit nur 13 Ziffern gehört zu YTO Express).

### Wie lange dauert der Versand mit YunExpress nach Deutschland, Österreich und in die Schweiz?

Laut YunExpress' Angaben für Händler dauert der Versand nach Deutschland 5 bis 8 Arbeitstage mit Standard Express und 6 bis 10 mit der Sparlinie, nach Österreich 6 bis 8 bzw. 6 bis 10 Arbeitstage, und in die Schweiz 6 bis 9 Arbeitstage mit der Sparlinie; Zollkontrollen verlängern die Laufzeit.

### Wer stellt YunExpress-Pakete in Deutschland zu (DHL oder DPD)?

YunExpress nennt auf seinen Seiten keinen festen Partner für DACH, doch in den Verläufen tauchen Zeilen von DHL in Deutschland (`Shipment in transit to DHL`) sowie von DPD auf, und Standard Express nimmt Packstation-Adressen bis 60 × 30 × 30 cm an. Welcher Dienst dein Paket übernommen hat, zeigen die Scans nach `Delivered to local carrier` und das Feld „Last Mile Tracking“ auf Yuntrack.

### Was bedeutet „Delivered to local carrier“ im YunExpress Tracking?

Es heißt nur, dass YunExpress das Paket nach der Einfuhrverzollung an den Paketdienst vor Ort übergeben hat – noch nicht, dass es bei dir zugestellt wurde. Danach folgen die Scans des lokalen Zustellers bis zur Zustellung.

### Wie erreiche ich YunExpress und wohin schicke ich eine Retoure?

Für Empfänger in Deutschland, Österreich und der Schweiz nennt YunExpress weder Telefonnummer noch Rücksendeadresse (yunexpress.de gehört nicht zu YunExpress, und wofür die Deutsche Post den Großempfänger YUN DE in Dreieich führt, sagt sie nicht: Schick nichts dorthin, solange der Shop es dir nicht sagt). Wende dich für Probleme, Erstattungen und Retouren immer zuerst an den Shop, und nach der Übergabe an den lokalen Zusteller.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – YT-Nummer, nur Englisch, Feedback
- [YunExpress: Code der Yuntrack-Ergebnisseite](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – Reiter, Last Mile Tracking, Not Found
- [YunExpress: Seitencode von Yuntrack](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – Alert, Fortschrittsleiste, Additional Notes, Zustellnachweis
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – Firma, E-Mail und Zeiten, Englisch und Chinesisch, Partnernetze
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, 220+ Länder, Linien nach Deutschland, Österreich und in die Schweiz, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – Händler als Vertragskunde
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – Marktplätze
- [YunExpress: 独家！FBM Ship+服务上线](https://www.yunexpress.com/newsroom/detail/4) – FBM Ship+ auf Amazon.de
- [YunExpress: 云途物流与PayPal打通轨迹信息对接](https://www.yunexpress.com/newsroom/detail/2) – PayPal-App, Konflikte
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – Laufzeiten nach Deutschland und Österreich, Packstation
- [YunExpress: 全球专线挂号（标快带电）](https://www.yunexpress.com/our-solutions/b2c/5) – keine vorgelagerten Inseln
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – Sparlinie, keine vorgelagerten Inseln, ganze Schweiz
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – Abhollinien in Europa
- [YunExpress: EU Customs Reform 2026 & YunExpress Service Updates](https://www.yunexpress.com/newsroom/detail/13) – vorläufiger EU-Zoll ab 1. Juli 2026
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – Dauer von Zollkontrollen
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – Servicenummer in Festlandchina
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionale Kontakte
- [Deutsche Post: Mitteilungsblatt, Kapitel 4, Großempfänger, Zugänge](https://www.deutschepost.de/dam/jcr:4c156648-2f5f-4784-ad71-3fcb5c9982eb/dp-ddp-mtb-ge-zugaenge-122025.pdf) – YUN DE in Dreieich
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – was Peek liest und zeigt, DHL- und DPD-Zeilen in YunExpress-Verläufen, Uhrzeiten der Scans
- [Zoll: Internetbestellungen](https://www.zoll.de/DE/Privatpersonen/Postsendungen-Internetbestellungen/Sendungen-aus-einem-Nicht-EU-Staat/Zoll-und-Steuern/Internetbestellungen/internetbestellungen_node.html) – Pauschalzoll von 3 € je Ware seit dem 1. Juli 2026
:::
