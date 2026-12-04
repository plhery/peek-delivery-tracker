---
title: iMile Sendungsverfolgung: Nummer, Status, Zustellung
description: iMile Sendungsverfolgung in Deutschland, Österreich und der Schweiz: wie die Nummer aussieht, was die Status heißen, wer zustellt und wie du iMile erreichst.
slug: imile-sendungsverfolgung
published: 2026-10-22
updated: 2026-11-17
---

iMile ist ein Zustelldienst für den Onlinehandel, 2017 in Dubai gegründet. Er bringt Pakete über Grenzen, auch aus China, und hat Gesellschaften in Deutschland (Düsseldorf) und Österreich (Wien). Verfolge die Nummer auf iMiles [Tracking-Seite](https://www.imile.com/en/track) oder oben im Feld. Die Nummer bekommst du vom Shop, in den Versanddaten deiner Bestellung.

## iMile Sendungsnummer: so sieht sie aus

iMile veröffentlicht keine Beispielnummer. Diese Formen tragen seine Pakete, mit erfundenen Ziffern:

| Nummer | Wem sie gehört |
| --- | --- |
| `IM06010000000000` | IM, 0601 und zehn Ziffern: iMile. |
| `IM00000000000000` | IM und 14 Ziffern: ebenfalls iMile. |
| `6010125000000` | 13 Ziffern, beginnend mit 6, die nächsten sechs wie ein Datum (Monat, Tag, Jahr): iMiles eigene Sendungsnummer. |
| `49000000000000` | 14 Ziffern, beginnend mit 49: auf iMile-Paketen in Italien gesehen. Auch DPD, BRT und Chronopost nutzen 14 Ziffern, die Form allein reicht also nicht, aber Peek fragt iMile als einen der ersten. |
| `3000000000000` | 13 Ziffern, beginnend mit 3: oft von iMile, aber auch FAN Courier und andere Paketdienste vergeben 13-stellige Nummern mit 3 vorne. Die Form allein reicht nicht: Peek fragt iMile zusammen mit ihnen. |
| `2000000000000` | Andere 13-stellige Nummern: keine von iMiles Formen. Solche Nummern nutzen Delhivery, Yunda und Korea Post. |
| `LP00000000000000` | Nicht iMile, sondern [Cainiao](carrier:cainiao), die Logistiknummer von AliExpress. |

Auf iMiles Tracking-Seite gibst du die Nummer unter „TYPE YOUR ORDER NUMBER“ ein, den Verlauf zeigt sie unter „ORDER STATUS“. Kennt iMile die Nummer nicht, bleibt das Feld leer, ohne Fehlermeldung. Findest du keine Nummer, hilft [Sendungsnummer finden](guide:find-tracking-number); sonst frag den Shop.

## iMile Sendungsstatus: was sie bedeuten

iMiles Scans sind auf Englisch, so wie Peek sie liest. In den Klammern 【】 steht ein iMile-Zentrum oder ein Flughafencode, bei deinem Paket also andere Orte. Die häufigsten Zeilen, in der Reihenfolge, in der sie kommen:

| iMile schreibt | Was das für dich heißt |
| --- | --- |
| `Order submitted, pending to receive.` | Der Händler hat die Sendung angelegt. iMile hat das Paket noch nicht. |
| `Your order has been picked up.` | iMile hat es beim Absender abgeholt. |
| `【IST】The flight has taken off.` | Es ist abgeflogen; der Code ist der Abflughafen. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Gelandet, es wartet auf den Zoll. |
| `Clearance Processing` | Der Zoll prüft es. |
| `【Milan center】Your order has been received.` | Im ersten iMile-Zentrum im Zielland angekommen. |
| `Your order has been shipped from 【Milan center】.` | Unterwegs zum nächsten Zentrum oder zum Zustellstützpunkt. |
| `Parcel is currently being processed.` | Im Stützpunkt, der in deiner Gegend zustellt. |
| `Our delivery associate is out for delivery.` | Heute in Zustellung. |
| `User not at home` | Der Zustellversuch ist gescheitert. Das ist der Grund, den der Fahrer einträgt. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Nach dem gescheiterten Versuch geht das Paket zurück in den Stützpunkt. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Nach dem gescheiterten Versuch hast du zugestimmt, das Paket selbst abzuholen. Es hat sich noch nicht bewegt. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Es liegt an der Abholstelle, die die Zeile nennt, unter der angegebenen Adresse: Hol es mit deinem Abholcode ab. „Delivered“ heißt hier: an diese Stelle, nicht an dich. Peek zeigt „Abholbereit“. |
| `【Contact Error】need to return.` | Der Fahrer hat dich nicht erreicht, die Rücksendung beginnt. |
| `Your order has been delivered successfully.` | Zugestellt. |
| `Order delivery failed, returning to sender.` | Es geht zurück an den Absender. |
| `【Milan Transit Center】Shipment returned to origin.` | Wieder beim Absender. |

Bei europäischen Paketen lautet die erste Zeile `Order Submited.`; der Tippfehler stammt von iMile, genau wie in `Your order has assigned delivery drvier.`, das den zugeteilten Fahrer meldet, bevor der Wagen losfährt. `Shipment is scheduled to` mit einem Datum in eckigen Klammern heißt: Ein Zustelltag ist eingeplant. Steht `Scheduled Delivery` zwischen einer Zustelltour und dem Ende des Zustellversuchs oder der nächsten Tour, wird die Zustellung neu geplant, aber ohne Tag: Das Paket bewegt sich nicht, und Peek behält den bisherigen Status.

Weitere Gründe, die der Fahrer eintragen kann, neben `User not at home`: `wrong address` (oder, mit iMiles Angabe in Klammern, `Wrong Address(Insufficient address details)`: In der Adresse fehlen Angaben), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, eine Zeile, die mit „failed to schedule due to“ beginnt und einen Grund in eckigen Klammern nennt, etwa „noanswer“ (der Fahrer konnte die Zustellung nicht mit dir vereinbaren), und `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Auch `Lost order` kann auf einer Zustelltour als Grund auftauchen. Für sich allein heißt das nicht, dass das Paket weg ist: Achte auf die nächsten Scans. Hängt es beim Zoll, hilft der [Zoll-Ratgeber](guide:customs).

## iMile Zustellung in Deutschland, Österreich und der Schweiz

**Wer zustellt.** iMile nennt für keines der drei Länder einen Partner. In Deutschland schreibt die Datenschutzerklärung der iMile Logistics Germany GmbH, dass sie Daten an „Subunternehmer für die Zustellung auf der letzten Meile, externe Lieferanten sowie Fahrer“ weitergibt. In Österreich gelten iMiles AGB für Leistungen der iMile Logistics Austria GmbH oder eines in ihrem Auftrag handelnden Dritten, und iMile darf Subunternehmer einsetzen. Die Schweiz steht nicht auf iMiles Liste der Bürostandorte; für sie nennt iMile weder Gesellschaft noch Kontakt noch Regeln. Auch iMiles Serviceseiten nennen kein deutschsprachiges Land: Der nationale Expressdienst deckt die Emirate, Saudi-Arabien, Mexiko, Brasilien und Malaysia ab, und der internationale Direktversand mit „Eigenes Letzte-Meile-Zustellteam“ nennt ab China kein europäisches Ziel.

**Österreich: Zustellversuch und Abholstelle.** iMiles AGB gelten nur für Paketdienste in Österreich, und dort regeln sie es genau:

- Scheitert die Zustellung, hinterlässt iMile eine schriftliche Benachrichtigung oder schickt dir eine Nachricht an deine E-Mail-Adresse, mit Datum des Versuchs und wo und wann du das Paket abholen kannst, oder mit Zeitpunkt eines zweiten Zustellversuchs.
- Andere Personen an der Adresse dürfen das Paket annehmen, wenn es nur so geht und weder du noch der Shop diese Möglichkeit ausgeschlossen hat. Ein Nachbar kann es bekommen, wenn sonst niemand da ist und du nicht widersprochen hast. Als „Persönlich“ gekennzeichnete Sendungen gibt es nur gegen Ausweis an dich.
- Nach einem gescheiterten Versuch kommt das Paket in eine Abholstelle. iMile bemüht sich um eine Abholstelle in zumutbarer Entfernung, an der das Paket an mindestens 5 Werktagen pro Woche bereitliegt, mit mindestens 20 Stunden Öffnungszeit pro Woche. Die Benachrichtigung nennt Adresse und Abholfrist; das Paket liegt mindestens 7 Werktage bereit. Bring die Benachrichtigung und einen Ausweis mit; wer für dich abholt, braucht eine Vollmacht.
- Holst du es nicht ab, gilt es als unzustellbar und geht zurück an den Absender.
- Mitteilungen gehen an die E-Mail-Adresse, die für dich angegeben wurde, sonst per Post.

**Deutschland und Schweiz.** Für diese beiden Länder veröffentlicht iMile keine solchen Regeln. Wie viele Versuche es gibt, ob du benachrichtigt wirst, wie lange ein Paket wartet und wo du es abholen kannst, sagt iMile nicht. Was passiert ist, zeigen die Scans: der Grund des Fahrers, die Rückkehr in den Stützpunkt, danach eine neue Tour, `【Contact Error】need to return.` oder, wenn du das Paket selbst abholst, eine Zeile mit der Abholstelle, an der es wartet (siehe oben). Mehr in [Zustellung verpasst](guide:missed-delivery).

**Adresse ändern.** iMiles allgemeine FAQ, vor allem für die Emirate geschrieben, sagen: Kontaktiere den Kundenservice, bevor die Sendung die letzte Zustellphase erreicht, oder nutze den Online-Bot. Siehe auch [Lieferadresse ändern](guide:change-delivery-address).

**Zustellnachweis.** Laut Datenschutzerklärung erfasst iMile „Unterschriften, PIN-Codes oder Fotografien des Zustellorts“. Auf der Tracking-Seite gibt es eine Ansicht des Zustellnachweises, bei der du bestätigen sollst, dass du berechtigt bist.

## iMile Paket hängt fest, verloren oder zurück

**Noch keine Daten.** Steht nur `Order submitted, pending to receive.` da, hat der Shop das Label erstellt, das Paket aber vielleicht noch nicht übergeben. Frag nach, wann es rausging.

**Seit Tagen nichts Neues.** Pakete aus China sind zwischen Flug, Zoll und erstem Zentrum oft länger still. Mehr dazu in [Pakete aus China](guide:tracking-from-china) und [Sendungsverfolgung aktualisiert sich nicht](guide:tracking-not-updating).

**Zoll und Gebühren.** Auf Online-Bestellungen von außerhalb der EU, etwa aus China, fallen seit 1. Juli 2026 bis 150 € Warenwert 3 € Zoll pro Warenart an, und seit 1. November 2026 erhebt die EU außerdem eine Bearbeitungsgebühr von 2 € pro Warenart, bei jedem Warenwert. In der Schweiz gilt beides nicht. Ob Steuer, Zoll und Gebühr schon im Preis waren, weiß der Shop; wie iMile offene Beträge einzieht, veröffentlicht iMile nicht. Was du wann zahlst, steht im [Zoll-Ratgeber](guide:customs).

**Zugestellt, aber nicht da.** Schau dir das Foto im Zustellnachweis auf iMiles Seite an, frag Nachbarn, dann schreib iMile und dem Shop. Mehr in [zugestellt, aber nicht erhalten](guide:delivered-not-received).

**Beschädigt.** In Österreich verlangen die AGB, offensichtliche Schäden unverzüglich nach der Zustellung zu melden, versteckte unverzüglich nach der Entdeckung, spätestens binnen 7 Werktagen.

**Verloren.** Eine Nachforschung kann in Österreich laut AGB der Absender binnen 3 Monaten nach der Einlieferung einleiten; auch die RTR, die österreichische Regulierungsbehörde, sagt: Nur der Absender, meist der Verkäufer, kann nachforschen lassen. Den Vertrag mit iMile hat der Shop, also fordere Erstattung oder Ersatz dort. Siehe [Paket verloren](guide:lost-parcel) und, nach `Order delivery failed, returning to sender.`, [zurück an Absender](guide:returned-to-sender).

**Beschwerde und Schlichtung.**

- **Österreich**: iMiles AGB (Punkt 13.2) sagen, auch der Empfänger könne einen Streitfall nach § 53 Postmarktgesetz der Regulierungsbehörde vorlegen. Die RTR, bei der die Schlichtungsstelle Post liegt, schreibt dagegen: Eine Schlichtung zu einer einzelnen Sendung kann nur der Versender beantragen; als Empfänger brauchst du dafür seine Vollmacht. Zustellprobleme kannst du der RTR mit ihrem Formular für Empfangsbeschwerden melden, eine Antwort zu deinem Einzelfall bekommst du darauf aber nicht.
- **Deutschland**: Die Schlichtungsstelle Post der Bundesnetzagentur nimmt auch Anträge von Empfängern an, wenn ein Paket verloren ging, gestohlen oder beschädigt wurde und du dich vorher vergeblich mit dem Postunternehmen einigen wolltest. Bei E-Commerce-Sendungen großer Onlinehändler gelten aber in der Regel Sonderbedingungen, und dann kommt keine Schlichtung in Betracht. Dann bleibt dir der Verbraucherservice Post der Bundesnetzagentur.

## iMile Kontakt und Kundenservice

Stand 22. Oktober 2026 nennt iMile diese Wege:

- **Deutschland**: E-Mail kundenservice.de@imile.me auf der Seite der Bürostandorte, im Impressum de@imile.me. Eine Telefonnummer gibt iMile für Deutschland nicht an.
- **Österreich**: Telefon +43 6641974808 und E-Mail customerservice-at@imile.me, im Impressum und auf der Seite der Bürostandorte.
- **Schweiz**: kein Kontakt.
- **iMile Chat**: Der Chat-Button unten rechts auf imile.com öffnet einen virtuellen Assistenten, der auch Deutsch spricht.
- **Kontaktformular**: für Fragen zur Sendung, verlangt aber auch Firmenname und Anzahl täglicher Bestellungen.

Bei Fragen zur Bestellung ist der Shop meist schneller: Er hat iMile beauftragt und kann dort nachhaken.

## iMile Paket mit Peek verfolgen

[Peek](/) erkennt `IM0601…`-Nummern sofort als iMile. Bei anderen IM-Nummern mit 14 Ziffern, bei 14-stelligen Nummern mit 49 vorne und bei 13-stelligen Nummern mit 6 oder 3 vorne, die auch andere Paketdienste nutzen, reicht die Form allein nicht: Füg sie trotzdem ein, Peek verfolgt mehr als 4.500 Paketdienste. Beim Hinzufügen fragt Peek die Paketdienste mit solchen Nummern, bei Nummern mit 49 vorne und bei datumsförmigen Nummern mit 6 vorne iMile als einen der ersten, und zeigt „iMile hat dieses Paket.“, wenn iMile sie kennt. Antwortet noch keiner oder landet sie beim falschen Dienst, wähl iMile mit „Ändern“. Links von iMiles Tracking-Seite (`/track?waybillNo=`) funktionieren auch.

Peek fragt iMile auf Englisch ab. Es zeigt den Status, den Verlauf mit dem Zentrum oder Ort jedes Scans auf einer Karte und das Zielland, mit Uhrzeiten, die es nach der Uhr dieses Landes liest und in der Zeitzone deines Geräts zeigt. Bringt Cainiao das Paket für iMile aus China, setzt Peek Cainiaos frühere Scans davor: Abholung, Sortierung, Export, Flug und Import.

Als voraussichtlichen Liefertag zeigt Peek den Tag aus der neuesten Zeile `Shipment is scheduled to`, bis ein Zustellversuch scheitert, ein Problem auftritt, das Paket an einer Abholstelle liegt, zugestellt oder zurückgeschickt wird oder ein Scan nach diesem Tag kommt. Peek zeigt keinen geplanten Flug, keinen Zustellnachweis, keine Unterschrift, keine Kontakte und keine Zahlungsdaten von iMile und entfernt die Telefonnummer des Fahrers und die Hotline von iMile aus den Scans. Status wie „In Zustellung“ oder „Zustellversuch“ sind Peeks eigene; die Zeilen im Verlauf bleiben so, wie iMile sie schreibt, bis auf vier, die Peek auf Deutsch zeigt: `Order submitted, pending to receive.` als „Sendungsdaten erhalten“, `Your order has assigned delivery drvier.` als „Ein Zusteller wurde zugewiesen“, `Our delivery associate is out for delivery.` als „In Zustellung“ und `Your order has been delivered successfully.` als „Zugestellt“. Solange du das Paket geöffnet hast oder am Zustelltag mit aktivierten Benachrichtigungen, prüft Peek bis zu alle 10 Minuten und bis zu alle 2 Minuten, sobald das Paket in Zustellung ist: an dem Tag, an dem iMile es in die Zustellung gibt, ab 6 Uhr Ortszeit und solange iMiles eigenes Tracking antwortet (über Tracking-Dienste allein stündlich, nach einem Tag ohne Neuigkeiten alle 3 Stunden und an diesem Tag bis zu alle 15 Minuten); sonst stündlich. Es benachrichtigt dich mit der Einstellung „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“. Kommt zwei Tage lang nichts Neues (solange das Paket noch „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ zeigt, schon nach 12 Stunden), schaut Peek nur noch stündlich nach, und nach sieben Tagen ohne Neuigkeiten auf „Etikett erstellt“ alle 6 Stunden. iMile oder den Shop kann Peek nicht für dich kontaktieren. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist.

## Fragen zur iMile Sendungsverfolgung

### Wo ist mein iMile-Paket?

Der letzte Scan zeigt, in welcher Phase es ist, und das Zentrum in den Klammern 【】, wo. Bei `Our delivery associate is out for delivery.` sollte es heute kommen; folgt danach ein Grund des Fahrers, ist der Versuch gescheitert.

### Wer liefert iMile-Pakete in Deutschland aus?

iMile sagt es nicht. Die Datenschutzerklärung der deutschen GmbH spricht von Subunternehmern für die letzte Meile und Fahrern, ohne Namen. Frag im Zweifel den Shop oder schreib an kundenservice.de@imile.me.

### Was bedeutet Order Submited bei iMile?

Der Händler hat die Sendung angelegt, iMile hat das Paket aber noch nicht. Der Tippfehler stammt von iMile. Sobald iMile abholt, folgt `Your order has been picked up.`

### Wie lange liegt ein iMile-Paket in Österreich zur Abholung?

Laut iMiles österreichischen AGB mindestens 7 Werktage, so lange, wie die Benachrichtigung angibt. Danach gilt es als unzustellbar und geht zurück an den Absender.

### Ist iMile seriös?

iMile ist ein echter Zustelldienst, 2017 in Dubai gegründet, mit eigener Tracking-Seite und eingetragenen Gesellschaften in Düsseldorf (Amtsgericht Düsseldorf) und Wien (Firmenbuch). Hängt dein Paket, schreib dem Kundenservice und dem Shop.

:::sources
- [iMile: Startseite (Deutschland)](https://www.imile.com/DE-de) – 2017 in Dubai gegründet
- [iMile: Impressum (Deutschland)](https://www.imile.com/DE-de/LegalNotice) – iMile Logistics Germany GmbH, Düsseldorf, Handelsregister, de@imile.me
- [iMile: Datenschutzerklärung (Deutschland)](https://www.imile.com/DE-de/PrivacyPolicy) – Subunternehmer für die letzte Meile, Zustellnachweis
- [iMile: Impressum (Österreich)](https://www.imile.com/AT-de/LegalNotice) – iMile Logistics Austria GmbH, Wien, Firmenbuch, Telefon, E-Mail
- [iMile: Allgemeine Geschäftsbedingungen (Österreich)](https://www.imile.com/AT-de/generalTerms) – Dritte und Subunternehmer, Benachrichtigung, Ersatzempfänger, Nachbar, Abholstelle, 7 Werktage, Unzustellbarkeit, Mitteilungen, Nachforschung, Schadensmeldung, Regulierungsbehörde
- [iMile: Bürostandorte](https://www.imile.com/DE-de/CustomerService/OfficeLocations) – Kontakte für Deutschland und Österreich, Länderliste ohne Schweiz
- [iMile: Nationaler Expresszustelldienst](https://www.imile.com/DE-de/logistics-solutions/domestic-express-delivery) – Länder des nationalen Dienstes
- [iMile: Internationaler Direktversand](https://www.imile.com/DE-de/logistics-solutions/international-dropship-delivery) – eigenes Zustellteam, Routen ab China
- [iMile: FAQs](https://www.imile.com/en/CustomerService/FAQ) – Adresse ändern, Online-Bot, nichts zu Zoll oder Abgaben
- [iMile: Track Your Shipment](https://www.imile.com/en/track) – Tracking-Seite, leeres Feld, Zustellnachweis-Ansicht
- [iMile: Kundensupport](https://www.imile.com/DE-de/CustomerService/CustomerSupport) – Kontaktformular und seine Felder
- [iMile: iMile Chat](https://help.imile.com/) – virtueller Assistent auf Deutsch
- [RTR: Probleme mit Postsendungen](https://www.rtr.at/TKP/was_wir_tun/post/konsumentenservice/faq/probleme_mit_postsendungen.de.html) – Nachforschung nur durch den Absender, Vollmacht, keine Antwort auf einzelne Beschwerden
- [RTR: Voraussetzungen für ein Schlichtungsverfahren](https://www.rtr.at/TKP/was_wir_tun/post/konsumentenservice/schlichtungsstelle/PKS_Schlichtung.de.html) – Schlichtung zu einer Sendung nur durch den Versender, Formular für Empfangsbeschwerden
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – Antrag auch durch Empfänger, Sonderbedingungen bei E-Commerce-Sendungen, Verbraucherservice Post
- [EU-Kommission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € Zoll pro Warenart bis 150 € ab 1. Juli 2026, 2 € Bearbeitungsgebühr ab 1. November 2026
- [EU-Kommission: Customs Guidance on EUR 3 customs duty](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € pro Position bei Online-Bestellungen, bei jedem Warenwert
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Nummernformen, Status, was Peek zeigt
:::
