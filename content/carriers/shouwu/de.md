---
title: Shouwu Sendungsverfolgung: SWECN…YQ, Status und Zustellung
description: Shouwu-International-Paket (守务国际) aus China verfolgen: wie die SWECN…YQ-Nummer aussieht, was die Status bedeuten und wer in Deutschland zustellt.
slug: shouwu-sendungsverfolgung
published: 2026-11-02
updated: 2026-11-20
---

Shouwu International (守务国际, auch SWE) ist ein Logistikunternehmen aus Shanghai. Es bringt Pakete chinesischer Onlinehändler nach Europa und in die USA, wo eine Post oder ein Paketdienst sie zustellt. Hat ein Shop deine Bestellung mit Shouwu verschickt, beginnt deine Sendungsnummer mit SWECN und endet auf YQ: Füg sie oben ins Feld ein oder gib sie in Shouwus Sendungsverfolgung auf [admin.shshouwu.com](https://admin.shshouwu.com/track.html) ein.

## Shouwu Sendungsnummer: so sieht sie aus

Shouwus Sendungsnummern bestehen aus SWECN, zwölf Ziffern und YQ, zusammen 19 Zeichen. Mit erfundenen Ziffern:

| Nummer | Was sie ist |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, zwölf Ziffern und YQ: eine Shouwu-Nummer. |
| `SWECN48291057364YQ` | Nur elf Ziffern: So sehen Shouwus Nummern nicht aus. Prüf, ob eine Ziffer fehlt. |
| `JSEAA4829105736YQ` | Endet auch auf YQ, beginnt aber mit JSE: eine Nummer von JS Express. |

Auch andere chinesische Spediteure lassen ihre Nummern auf YQ enden, mit eigenen Buchstaben davor und, in Peeks Katalog, meist zehn Ziffern. SWECN und zwölf Ziffern stehen für Shouwu. Leerzeichen, Bindestriche und Kleinbuchstaben stören Peek nicht.

**Wo du sie findest.** Steht sie weder in der Versandmail des Shops noch auf der Bestellseite, lies, [wo du die Sendungsnummer findest](guide:find-tracking-number).

**Vielleicht hast du die Nummer des Paketdiensts.** Shouwu lässt den Händler wählen, welche Nummer er weitergibt: Shouwus eigene, die das Paket von Anfang bis Ende begleitet, oder die des Paketdiensts, der in deinem Land zustellt. In Deutschland kann ein Shouwu-Paket also mit einer Nummer von DHL, Hermes oder DPD bei dir ankommen (mehr unten). Füg sie trotzdem ein: Peek verfolgt mehr als 5.500 Paketdienste.

**Ein Tracking-Link.** Mit „Copy Link“ kopiert Shouwus Sendungsverfolgung einen Link mit `?q=` und der Nummer. Er öffnet genau dieses Paket, und du kannst ihn komplett in Peek einfügen. Shouwus Seite nimmt bis zu 40 Nummern auf einmal, eine pro Zeile.

## Shouwu Sendungsverfolgung: was die Status bedeuten

Shouwus Sendungsverfolgung ist auf Englisch, unter einer chinesischen Überschrift. Sie zeigt zu jedem Paket einen Status und das Zielland, dann zu jedem Scan Uhrzeit und Text, aber keinen Ort.

| Shouwus Status | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `Not Found` | Shouwu hat unter dieser Nummer noch nichts: „We seem can't identify the number.“ | „Warten auf Shouwu International“ |
| `Preparing` | Laut Shouwu wurde das Paket seinem Lager in China übergeben oder wird dort gewogen und verschlossen. Der Status kann schon vor dem ersten Scan stehen. | „Etikett erstellt“, nach der Abholung durch den Versandpartner oder einem Lagerscan „Beim Paketdienst eingegangen“ |
| `In Transit` | Alles von der Übergabe an einen Transporteur über den Zoll bis zur Fahrt in deinem Land. | „Unterwegs“ oder die Phase des neuesten Scans, etwa „Beim Zoll“; „Etikett erstellt“, solange es nur die Bestelldaten und `Carrier received the shipment` gibt |
| `Undelivered` | Ein Zustellversuch ist gescheitert. | „Zustellversuch“ oder, wenn der neueste Scan das sagt, „Abholbereit“ bzw. „Zurück an Absender“ |
| `Delivered` | An den Empfänger zugestellt. | „Zugestellt“ |

Shouwu nennt seine Status „auto-judged by the system“, also automatisch vergeben, und „only for information reference use“, nur zur Orientierung. Mehr verraten die Scans:

| Shouwu schreibt | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Der Händler hat den Versand gebucht. Shouwu hat das Paket noch nicht. | „Etikett erstellt“ |
| `Carrier received the shipment` | Diese Zeile schreibt Shouwu zwei Stunden nach den Bestelldaten, Tage vor dem ersten Lagerscan: Noch hat niemand das Paket. | „Etikett erstellt“ |
| `Picked up by Shipping Partner` | Shouwus Versandpartner hat das Paket beim Händler abgeholt: der erste Scan nach den Bestelldaten. | „Beim Paketdienst eingegangen“ |
| `Arrival processing center` | Shouwus Lager in China hat das Paket angenommen. | „Beim Paketdienst eingegangen“ |
| `Package processing completed` | Das Lager ist damit fertig, der Flug steht noch aus. | „Beim Paketdienst eingegangen“ |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Nach der Ausfuhrabfertigung am Abflughafen angekommen; es wird gerade in ein Flugzeug verladen. | „Unterwegs“ |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | Am Flughafen Shanghai, dann aus China abgeflogen. | „Unterwegs“ |
| `The ship has already set sail` | Auf einer Seefrachtlinie: Das Schiff hat China nach der Ausfuhrabfertigung verlassen und ist noch nicht im Zielhafen. | „Unterwegs“ |
| `Arrived at airport of Destination` | In deinem Land gelandet. | „Unterwegs“ |
| `NOA received` | Der Agent vor Ort hat die Ankunftsmeldung der Fluggesellschaft bekommen; danach kommt der Zoll. | „Unterwegs“ |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Der Zoll in deinem Land fertigt es ab. | „Beim Zoll“ |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination` | Der Zoll in deinem Land hat es freigegeben. | „Unterwegs“ |
| `Scheduled For Delivery` | Shouwus Zeile nach der Verzollung, Tage vor dem Depot und der Tour des Paketdiensts: Die Zustellung ist geplant, läuft aber noch nicht. | „Unterwegs“ |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | An den Paketdienst übergeben, der bei dir zustellt: Zugestellt ist es damit noch nicht („deliverey“ schreibt Shouwu so). | „Unterwegs“ |
| `Your consignment has been picked up` | Der Paketdienst hat es nach dem Zoll in Shouwus Lager im Ausland abgeholt: nicht die Abholung beim Händler (die heißt `Picked up by Shipping Partner`, siehe oben) und keine durch dich. | „Unterwegs“ |
| `Picked up` | In den USA hat FedEx das Paket nach der Verzollung in Shouwus Lager abgeholt (die Zeile nennt Ort und Postleitzahl). Nicht die Abholung beim Händler, `Picked up by Shipping Partner`, und keine durch dich. | „Unterwegs“ |
| `Arrived at FedEx location`, `Departed FedEx location` | FedEx' eigene Scans an seinen Standorten in den USA, nachdem FedEx das Paket in Shouwus Lager abgeholt hat. | „Unterwegs“ |
| `The shipment has been processed in the parcel center of origin` | DHLs erster Scan in Deutschland, nach dem Zoll. | „Unterwegs“ |
| `The shipment has been processed in the destination parcel center` | DHL hat es im Paketzentrum sortiert, das deine Adresse beliefert, vor der Zustelltour. | „Unterwegs“ |
| `Mis routed` | Der Zusteller in Deutschland hat das Paket an den falschen Standort geleitet und schickt es weiter: Das verzögert es, hält es aber nicht auf. Die Zustelltour kann noch am selben Tag kommen. | „Unterwegs“ |
| `Germany, Die Sendung wurde im Briefzentrum bearbeitet.,运输途中` | Der Zusteller in Deutschland hat es in einem Briefzentrum bearbeitet; davor steht das Land, dahinter „unterwegs“ auf Chinesisch. | „Unterwegs“ |
| `Out for delivery` | Die Zustelltour des Paketdiensts vor Ort. | „In Zustellung“ |
| `The shipment could not be delivered. Please find more information here.` | Der Paketdienst konnte nicht zustellen; eine weitere Tour folgt. Den angekündigten Link gibt Shouwu nicht weiter. | „Zustellversuch“ |
| `The recipient is unknown` | DHLs Zustelltour in Deutschland: Unter der Adresse ist der Empfänger unbekannt, das Paket geht zurück. | „Zustellversuch“ |
| `Shipment will be returned to origin-Bad address` | DHL schickt das Paket zurück, weil die Adresse nicht zu finden war: Es ist auf dem Rückweg, noch nicht beim Absender. Frag den Shop. | „Problem gemeldet“ |
| `Delivered by post man`, `This parcel has been delivered` | Die Post oder der Paketdienst vor Ort hat es zugestellt. | „Zugestellt“, sobald auch Shouwus Status `Delivered` lautet |
| `Shipment sent directly from parcel center to business customer` | DHL hat es direkt ab Paketzentrum an eine Geschäftsadresse zugestellt. Hatte DHL das Paket zurückgeschickt, heißt dieselbe Zeile, dass die Rücksendung beim Absender angekommen ist. | „Zugestellt“, nach einer Rücksendung „Zurück an Absender“ |

Manche Verläufe zeigen andere englische Zeilen. Die wichtigsten:

| Shouwu schreibt | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `Shipment arrived at facility` | Der erste Scan beim Spediteur, der das Paket zum Flug bringt. | „Beim Paketdienst eingegangen“ |
| `Shipment arrived at a carrier facility` | Beim Transporteur angekommen, der den Flug übernimmt. | „Unterwegs“ |
| `Shipment started the customs clearance process at origin` | Die Ausfuhrabfertigung in China hat begonnen, ein Routineschritt vor dem Flug. Der Zoll hält das Paket nicht fest. | „Unterwegs“ |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Vom Umschlaglager zum Flughafen geschickt, wo die Ausfuhrabfertigung in China läuft: nicht der Zoll bei dir. | „Unterwegs“ |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Die Ausfuhranmeldung in China ist erledigt, die Ware freigegeben. Das Paket hängt nicht beim Zoll. | „Unterwegs“ |
| `Flight departure`, `Flight arrival` | Abflug und Landung. | „Unterwegs“ |
| `Shipment arrived in the destination country` | Im Zielland angekommen. | „Unterwegs“ |
| `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Der Zoll im Zielland hat es freigegeben. | „Unterwegs“ |
| `Abnormal delivery` | Die Zustelltour hat nicht geklappt. Den Grund nennt ein eigener Scan danach. | „Zustellversuch“ |
| `<Incorrect address.>` | So nennt der Paketdienst vor Ort den Grund, in spitzen Klammern: Die Adresse stimmt nicht. | „Zustellversuch“ |

Zeilen wie `Shipment departed from facility`, `Depart from the sorting center` oder `Shipment arrived at an air hub` sind Zwischenstationen: Peek zeigt „Unterwegs“.

**Wenn DPD zustellt.** Auf einer Linie, die [DPD](carrier:dpd-de) zustellt, geht Shouwus Verlauf mit DPDs Zeilen weiter, auf Englisch und jeweils mit Schlusspunkt: `In transit.`, dann `At parcel delivery centre.`, DPDs zustellendes Depot, vor der Tour und nach einer erfolglosen noch einmal („Unterwegs“), und `Out for delivery.` („In Zustellung“). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` ist eine Tour, die an einer falschen Adresse gescheitert ist: Das Paket geht zurück ins DPD-Depot, nicht an den Absender („Zustellversuch“).

Stellt in Italien iMile zu, übernimmt Shouwus Verlauf dessen Zeilen, mit dem Zentrum in 【】-Klammern (bei dir kann statt Milan center oder ROM 10 ein anderes stehen):

| Shouwu schreibt | Was es für dich heißt | Peek zeigt |
| --- | --- | --- |
| `【Milan center】Received.` | iMiles Zentrum hat das Paket angenommen. | „Unterwegs“ |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | An iMiles Zustellbasis weitergeschickt, dann dort angekommen. | „Unterwegs“ |
| `【ROM 10】Shipment out for delivery.` | iMiles Zustelltour. | „In Zustellung“ |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Der Fahrer hat dich nicht angetroffen, und das Paket ist zurück an der Zustellbasis. | „Zustellversuch“ |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Nach zwei erfolglosen Touren schickt die Basis es an iMiles Zentrum zurück. | „Unterwegs“ |
| `Back to Sender for reason: wrong recipient address or address related problem` | Nach den erfolglosen Touren schickt iMile das Paket zurück, hier wegen der Adresse (nach dem Doppelpunkt kann auch ein anderer Grund stehen): Es ist auf dem Rückweg, noch nicht beim Absender. Frag den Shop. | „Problem gemeldet“ |
| `【Milan Transit Center】Order Closed.` | iMile schließt den Zustellauftrag, ohne zugestellt zu haben; frag den Shop. | „Problem gemeldet“ |

**Zeilen auf Chinesisch.** Manche Pakete bekommen auch Zeilen, die Shouwu auf Chinesisch schreibt; Peek zeigt sie so, wie sie dastehen. `货物电子信息已经收到` (die elektronischen Warendaten sind eingegangen) kommt mit den Bestelldaten: „Etikett erstellt“. Danach, alle „Unterwegs“: `申报过港中` nach dem Code einer Charge (die Charge ist für den Landweg nach Hongkong angemeldet), `已到港，安排航班中` (am Abflugort angekommen, wartet auf einen Flug), `预计23号的航班` (der gebuchte Flug, hier am 23.; mit `二程` davor für die zweite Etappe), `航班已飞` (der Flug ist gestartet), `二程航班已飞` (der Flug der zweiten Etappe ist gestartet) und `已落地` (gelandet). `已落地，清关提货中` (gelandet, wird verzollt und bei der Fluggesellschaft abgeholt) zeigt Peek als „Beim Zoll“, `清关完成` (verzollt) und `已交仓扫描` (im Lager des zustellenden Paketdiensts eingescannt) wieder als „Unterwegs“.

**Uhrzeiten um Stunden verschoben.** Shouwus System speichert die Ortszeit jedes Scans, als wäre sie Pekinger Zeit (UTC+8), auch bei Scans im Ausland, und seine Sendungsverfolgung rechnet sie in deine Zeitzone um. Ein Scan um 10:00 Uhr in Deutschland, Österreich oder der Schweiz erscheint bei Shouwu deshalb um 3:00 Uhr (Winterzeit, MEZ, UTC+1) oder um 4:00 Uhr (Sommerzeit, MESZ, UTC+2), und ein Flug nach Mitteleuropa wirkt sieben Stunden kürzer, im Sommer sechs. Verlass dich auf die Reihenfolge der Zeilen. Peek bestimmt die Uhrzeit jedes Scans nach seinem Ort oder nach der Etappe, auf der das Paket gerade war, und zeigt sie in der Zeitzone deines Geräts; auf peektracker.com und in den Apps für iPhone und Android nennt eine Zeile unter dem Verlauf diese Zeitzone („Uhrzeiten in deiner Zeitzone: …“).

## Wer Shouwu-Pakete in Deutschland, Österreich und der Schweiz zustellt

Shouwu sagt, es arbeite direkt mit USPS, Royal Mail, La Poste, DHL, DPD und Hermes zusammen. Auf seinen chinesischen Linienseiten nennt es die Paketdienste je Land:

- **Deutschland.** Shouwu hat drei Linien nach ganz Deutschland. Die letzte Meile übernimmt laut diesen Seiten derzeit vor allem DHL bei der Standardlinie, Hermes bei der Economy-Linie und DPD bei der Linie für Waren mit Batterien. Welche Linie dein Paket nimmt, entscheidet der Händler beim Buchen. Mit der Nummer des Paketdiensts regelst du eine neue Zustellung oder die Abholung direkt bei ihm; wie das geht, steht auf den Seiten zu [DHL](carrier:dhl), [Hermes](carrier:hermes-de) und [DPD](carrier:dpd-de).
- **Österreich und die Schweiz.** Dafür führt Shouwu keine Linie und nennt keinen Paketdienst. Frag den Shop, wer zustellt.

Shouwus Sendungsverfolgung nennt weder Namen noch Nummer des Paketdiensts, außer was im Text eines Scans steht.

**Zustellung verpasst.** Zustellversuche, Benachrichtigungskarten und Abholstellen richten sich nach dem Paketdienst. Als mögliche Gründe für `Undelivered` nennt Shouwu: niemand angetroffen, Zustellung verschoben oder auf Wunsch später, Adresse nicht auffindbar, abgelegene Gegend. Dann rät Shouwus Sendungsverfolgung, beim Paketdienst eine neue Zustellung zu vereinbaren oder das Paket sofort abzuholen, bevor seine Frist abläuft, sonst könne es an den Absender zurückgehen („might be returned to the sender“). Reagier also schnell auf eine Benachrichtigung. Mehr unter [Paket verpasst](guide:missed-delivery) und [Paket nicht abgeholt](guide:uncollected-parcel).

## Shouwu Paket kommt nicht an oder Tracking hängt

**`Not Found`.** Shouwu nennt vier Gründe: Es hat das Paket noch nicht angenommen oder noch nicht gescannt, die Nummer ist falsch, oder das Paket wurde vor so langer Zeit verschickt, dass seine Daten weg sind. Die Bearbeitung dauere meist ein paar Tage. Peek zeigt „Warten auf Shouwu International“ und fragt weiter nach. Kennt Shouwu die Nummer auch zwei Tage später nicht und antwortet sonst niemand für sie, steht dort „Auch nach zwei Tagen kennt der Paketdienst diese Nummer nicht. Prüfe sie, wähle einen anderen Paketdienst oder lösche das Paket.“ Prüf die Nummer Zeichen für Zeichen; tut sich nach ein paar Tagen nichts, frag den Shop.

**Hängt bei `Preparing`, `Shipment information received` oder `Carrier received the shipment`.** Shouwu hat das Paket noch nicht oder hat es noch nicht aus seinem Lager losgeschickt. Frag den Shop, wann er es übergeben hat.

**Hängt beim Zoll.** Nach `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` oder `已落地，清关提货中` wartet es auf den Zoll in deinem Land. Seit dem 1. November 2026 kommt bei Onlinebestellungen aus China in der EU, also auch in Deutschland und Österreich, zu den 3 € Zoll je Warenart (bis 150 €) eine Bearbeitungsgebühr der EU hinzu: 2 € je Warenart, egal wie viel die Ware wert ist. Wer sie zahlt, sagen Shouwus Linienseiten nicht. Sollst du Einfuhrabgaben zahlen, lies [Paket beim Zoll](guide:customs).

**Nichts mehr nach `Delivery to local courier`.** Der Paketdienst hat das Paket, aber Shouwus Sendungsverfolgung nennt seine Nummer nicht. Frag den Shop nach der Nummer des Paketdiensts und füg sie in Peek ein. Mehr unter [Sendungsverfolgung aktualisiert sich nicht](guide:tracking-not-updating) und [Paket aus China verfolgen](guide:tracking-from-china).

**Zugestellt, aber nicht da.** Zeigt die Seite des Paketdiensts eine Zustellung, die nie ankam, hilft Shouwu laut seinen Linienbedingungen bei der Suche, zahlt aber nichts. Fang beim Paketdienst an, dann frag den Shop. Siehe [Paket zugestellt, aber nicht erhalten](guide:delivered-not-received).

**Verloren oder beschädigt.** Shouwus Kunde ist der Händler, und laut denselben Bedingungen muss er innerhalb von 30 Tagen nach dem Versand durch Shouwu reklamieren. Fehlt nach der Annahme in Shouwus Lager jeder Zustellscan, zahlt Shouwu den deklarierten Warenwert plus Versandkosten, höchstens 200 Yuan pro Sendung, und für Transportschäden nichts. Bitte also den Shop oder Marktplatz gleich um Erstattung oder ein neues Paket. Siehe [Paket verloren](guide:lost-parcel).

## Shouwu Kontakt und Kundenservice

Stand 30. Oktober 2026 ist Shouwus Website, www.sedel.com, auf Chinesisch und für Händler gemacht, die Sendungen buchen. Sie nennt Handynummern für die Zentrale in Shanghai und fünf Niederlassungen, einen QQ-Chat-Link und WeChat-QR-Codes. Eine E-Mail-Adresse, ein Kontaktformular, einen Kontakt auf Englisch oder etwas für Empfänger gibt es nicht. Die Sendungsverfolgung nennt gar keinen Kontakt.

Für deine Bestellung ist der Shop zuständig: Er hat das Paket bei Shouwu gebucht und reklamiert dort. Für die Zustellung selbst fragst du den Paketdienst in deinem Land.

## Shouwu Paket verfolgen mit Peek

[Peek](/) erkennt eine Shouwu-Nummer an ihrer Form: SWECN, zwölf Ziffern und YQ nutzt kein anderer Paketdienst in seinem Katalog. Mit dieser Nummer fragt Peek bei Shouwus Sendungsverfolgung nach. Ein Konto, eine Postleitzahl oder eine Telefonnummer brauchst du nicht.

Peek übernimmt die Phase des Pakets aus Shouwus Status, wie in den Tabellen oben, und zeigt das Zielland und jeden Scan mit seinem Ort, den Shouwus Seite weglässt. Orte mit einer Ziffer, etwa einer Postleitzahl, fallen dabei weg. Shouwu nennt keinen voraussichtlichen Liefertermin, also zeigt Peek auch keinen.

Shouwu nennt den Paketdienst nicht eigens, deshalb zeigt Peek keine Zeile „Zustellung durch“ und verfolgt das Paket nicht beim Paketdienst weiter. Hast du dessen Nummer, füg sie in Peek als eigenes Paket hinzu.

Solange du das Paket geöffnet hast oder am Zustelltag Mitteilungen eingeschaltet sind, schaut Peek bis zu alle 10 Minuten nach und bis zu alle 2 Minuten, sobald das Paket in Zustellung ist (am Tag der Zustelltour ab 6:00 Uhr Ortszeit und solange Shouwu selbst antwortet); sonst stündlich. Über Tracking-Dienste schaut Peek stündlich nach (nach einem Tag ohne Neuigkeiten alle 3 Stunden), am Zustelltag bis zu alle 15 Minuten, solange du das Paket geöffnet hast oder Mitteilungen aktiv sind. Kommt zwei Tage lang nichts Neues (solange das Paket noch „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ zeigt, schon nach 12 Stunden), schaut Peek nur noch stündlich nach, und bei „Etikett erstellt“ nach sieben Tagen ohne Neuigkeiten alle 6 Stunden. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist. Mitteilungen bekommst du für „Jeden Scan“, für „Wichtige Schritte“ (Zustellung, Abholung, Zoll, fehlgeschlagene Zustellversuche und Rücksendungen) oder für „Nur die Zustellung“. Shouwu oder den Shop kontaktieren kann Peek nicht für dich.

## Fragen zur Shouwu Sendungsverfolgung

### Was ist Shouwu International (守务国际)?

Ein Logistikunternehmen aus Shanghai, 上海守务国际物流有限公司, das Pakete für grenzüberschreitende Onlinehändler verschickt. Nach eigenen Angaben begann es 2018 als Luftfrachtspediteur und setzt seit 2019 auf E-Commerce-Linien nach Europa und in die USA.

### Wo kann ich ein Shouwu-Paket verfolgen?

Oben im Feld oder in Shouwus englischer Sendungsverfolgung auf admin.shshouwu.com. Gib die ganze SWECN…YQ-Nummer ein.

### Wer stellt Shouwu-Pakete in Deutschland zu?

Ein Paketdienst vor Ort, je nachdem, welche Linie der Händler gewählt hat: Shouwus Linienseiten nennen vor allem DHL, Hermes und DPD. Für Österreich und die Schweiz nennt Shouwu keinen, frag also den Shop.

### Wie lange braucht ein Shouwu-Paket nach Deutschland?

Shouwu gibt für alle drei Deutschland-Linien eine Richtzeit von 4 bis 7 Arbeitstagen an. Für Österreich und die Schweiz nennt es keine.

### Wen frage ich, wenn mein Shouwu-Paket nicht ankommt?

Den Shop, bei dem du bestellt hast: Er hat das Paket bei Shouwu gebucht und kann innerhalb von 30 Tagen nach dem Versand reklamieren. Für Empfänger veröffentlicht Shouwu keinen Kontakt.

:::sources
- [Shouwu International: 守务国际包裹追踪 (Sendungsverfolgung)](https://admin.shshouwu.com/track.html) – englische Sendungsverfolgung, 40 Nummern, Status und ihre Erklärungen, Scans ohne Ort, „Copy Link“, „Not Found“
- [Shouwu International: 首页 (Startseite)](http://www.sedel.com/) – Kontakte, QQ-Chat, Firmenname
- [Shouwu International: 关于我们 (Über uns)](http://www.sedel.com/about-us.html) – 2018 und 2019, direkte Partner
- [Shouwu International: 主营线路 (Hauptlinien)](http://www.sedel.com/main-route.html) – Linien nach Ländern, keine nach Österreich oder in die Schweiz
- [Shouwu International: 德国标快 (Deutschland, Standard)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – ganz Deutschland, vor allem DHL, Wahl der Nummer, 4 bis 7 Arbeitstage, Reklamationen
- [Shouwu International: 德国经济 (Deutschland, Economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – vor allem Hermes, 4 bis 7 Arbeitstage
- [Shouwu International: 德国带电 (Deutschland, mit Batterien)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – vor allem DPD, 4 bis 7 Arbeitstage
- [Europäische Kommission: EU Customs Reform (Englisch)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € Zoll seit 1. Juli 2026, Bearbeitungsgebühr von 2 € seit 1. November 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Nummernform, Sendungsverfolgung und Link, Status, Scantexte und ihre Phasen (seit 9. November auch Ausfuhrabfertigung, Verladung am Flughafen, Verzollung im Zielland und Übergabe an den Paketdienst, seit 14. November die Abholung beim Händler durch den Versandpartner, die Abholung durch FedEx in den USA und das Auslaufen des Schiffs aus China, seit 15. November FedEx' eigene Scans und DHLs Zustellung an Geschäftskunden), Zeilen von DHL, DPD und des Zustellers in Deutschland, iMiles Zeilen in Italien (auch die Rücksendung an den Absender), Uhrzeiten, Orte, was Peek zeigt
:::
