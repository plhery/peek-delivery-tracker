---
title: DPD Austria Sendungsverfolgung: Status, Pickup & Kontakt
description: DPD-Paket in Österreich verfolgen: 14-stellige Paketnummer und PIN, myDPD-Status, Pickup-Fristen, Zoll und Kontakt zu DPD Austria.
slug: dpd-austria-sendungsverfolgung
published: 2026-11-23
updated: 2026-12-25
---

DPD Austria ist ein privater Paketdienst mit Sitz in Leopoldsdorf. Innerhalb Österreichs liefert DPD in der Regel innerhalb eines Werktags, nachdem der Shop das Paket übergeben hat. Verfolge deine Sendung auf [myDPD](https://www.mydpd.at/), der Website und App von DPD Austria, mit der 14-stelligen Paketnummer aus der Versandmail des Shops, oder füge die Nummer oben ein.

## DPD-Austria-Paketnummer und PIN

Die Paketnummer von DPD hat 14 Ziffern. Du erhältst sie vom Shop oder per E-Mail von DPD, wenn der Shop deine E-Mail-Adresse weitergegeben hat; mit einem myDPD-Konto steht sie unter „Meine Pakete“. Die PIN (*Parcel Information Number*) steht auf der rot-weißen Benachrichtigungskarte, wenn DPD dich nicht antrifft. myDPD akzeptiert beides; Peek braucht die Paketnummer. Die Formate, die Peek erkennt:

| Nummer (erfunden) | Was es ist |
| --- | --- |
| `06204819273645` | 14 Ziffern, beginnend mit 0620 bis 0630, 0632 bis 0635, 0643 bis 0645 oder 0649: eine Paketnummer eines Depots von DPD Austria. |
| `01904819273645` | 14 Ziffern, beginnend mit 0101 bis 0199: Peek liest sie zuerst als Nummer von [DPD Germany](carrier:dpd-de). DPD Austria kann das Paket trotzdem zustellen (siehe unten). |

Steht auf dem Etikett nach den 14 Ziffern noch ein Buchstabe oder eine Ziffer, lass das letzte Zeichen weg. Nennt die Versandmail [Österreichische Post](carrier:austrian-post), GLS Austria oder einen anderen Paketdienst, gehört die Nummer zu diesem. Gar keine Nummer? Sieh nach unter [Sendungsnummer finden](guide:find-tracking-number).

## Was die Statusmeldungen von DPD Austria bedeuten

myDPD zeigt jeden Scan samt Depot auf Deutsch oder Englisch. In der Reihenfolge, in der ein Paket sie meist durchläuft:

| myDPD schreibt | Was das für dich bedeutet |
| --- | --- |
| `Auftragsdaten übermittelt` | Der Absender hat DPD die Paketdaten geschickt, aber das Paket noch nicht übergeben. In der englischen FAQ heißt das „Order data transmitted to DPD“. |
| `Paket unterwegs` | DPD hat das Paket: im ersten Depot abgeholt oder unterwegs in einem Hub gescannt. |
| `Im Paketzustellzentrum` | Im zustellenden Depot. Als Nächstes folgt die Auslieferung. |
| `Unfortunately, parcel was loaded incorrectly and will be delivered soon.` | Falsch verladen. Ein anderes Depot scannt es vor der Zustellung. |
| `In Zustellung` | Beim Fahrer auf dem Weg zu dir. |
| `Empfänger leider nicht angetroffen.`, `Unfortunately, consignee not present. Notification was left.` | Niemand war da. Der Fahrer hat eine Karte hinterlassen. |
| `Unfortunately, parcel was not delivered.` | Auf dieser Tour nicht zugestellt. Es geht zurück ins Depot für einen neuen Versuch. |
| `In Zustellung an Pickup Paketstation`, `In delivery to Pickup parcel shop` | Nach einem erfolglosen Versuch bringt der Fahrer es zu einer Pickup Paketstation oder einem Pickup Paketshop. |
| `Paket wurde in der Pickup Paketstation hinterlegt`, `Parcel was handed over to Pickup parcel shop`, `Takeover by Pickup parcel shop` | Wartet in einer Paketstation oder einem Paketshop auf dich. DPD sendet einen Abholcode per E-Mail oder SMS, bei einer Paketstation samt Adresse. |
| `Paket durch Empfänger abgeholt` | Aus dem Pickup-Standort abgeholt. |
| `Paket wurde erfolgreich abgestellt` | An dem per Abstellgenehmigung erlaubten Platz hinterlegt, etwa in der Garage. |
| `Parcel was not picked up` | Nicht rechtzeitig im Pickup-Shop abgeholt. Der Rückversand startet meist noch in derselben Minute. |
| `Parcel will be returned to the sender.` | Das Paket befindet sich auf dem Rückweg zum Absender. |
| `Parcel was picked up by driver from Pickup parcel shop` | Ein Fahrer hat es aus dem Pickup-Shop geholt: zu Beginn die Aufgabe durch den Absender, nach Ablauf der Lagerfrist der Rückweg zum Absender. |

## DPD-Zustellung in Österreich: Predict, Änderungen und Pickup

**Predict.** Gibt der Shop deine E-Mail-Adresse oder Handynummer an DPD weiter, informiert dich DPD vorab über die Lieferung. Am Zustelltag zeigt das Live-Tracking ein Zeitfenster und eine Karte, die alle 15 Minuten aktualisiert wird. Das Zeitfenster ist nicht garantiert, da Verkehr und Wetter es verschieben können. Bei Sendungen aus dem Ausland gilt die Schätzung des Shops.

**Zustellung ändern.** Registriere dich auf myDPD, um die Zustellung bis kurz vor Eintreffen mit Paketnummer oder PIN zu ändern: anderer Tag oder andere Adresse, Wunschnachbar, Pickup Paketshop oder Paketstation oder eine Abstellgenehmigung (etwa auf der Terrasse). Mit Konto kannst du auch einen bevorzugten Pickup-Standort oder eine dauerhafte Abstellgenehmigung für alle Pakete festlegen.

**Niemand zu Hause.** DPD darf das Paket jeder Person an deiner Wohn- oder Geschäftsadresse übergeben, die es entgegennimmt, ohne Ausweisprüfung. Nach einem ersten erfolglosen Versuch kann DPD es bei einem Nachbarn oder im nächsten Pickup Paketshop bzw. einer Paketstation abgeben und teilt dir Name und Adresse mit. Karte und myDPD zeigen den Standort. Mehr unter [verpasste Zustellung](guide:missed-delivery).

**Abholen.**
- Pickup Paketshop: 7 Kalendertage, mit Erinnerungen nach 3 und 5 Tagen. Zeige den Abholcode aus der DPD-E-Mail oder -SMS oder deinen Ausweis gegen Unterschrift. DPD kann den Code nicht erneut senden, und myDPD zeigt ihn nicht an. Es gelten die Öffnungszeiten des Geschäfts.
- Pickup Paketstation: 5 Kalendertage, mit Erinnerung nach 3 Tagen. Du brauchst den Code aus E-Mail oder SMS. Paketstationen sind rund um die Uhr zugänglich.

Danach geht das Paket an den Absender zurück: Bitte den Shop um erneuten Versand. Siehe [nicht abgeholte Pakete](guide:uncollected-parcel) und [Zurück an Absender](guide:returned-to-sender).

## DPD-Paket verspätet, verloren, beschädigt oder beim Zoll

Für eine Erstattung oder Ersatzlieferung wende dich an den Shop, denn er hat den Vertrag mit DPD.

**Kein Update.** Steht `Auftragsdaten übermittelt` über Tage hinweg, hat der Shop das Paket noch nicht übergeben: DPD verweist an den Absender. Bewegt sich das Live-Tracking am Zustelltag mehrere Stunden nicht, kontaktiere DPD mit deiner Paketnummer. Siehe [Tracking aktualisiert sich nicht](guide:tracking-not-updating).

**Zugestellt, aber nicht erhalten.** Prüfe wie von DPD empfohlen zuerst den genehmigten Abstellort und den auf der Karte genannten Nachbarn. Immer noch nichts? Nutze DPDs Empfängerformular („Where was my parcel delivered/handed over.“) und informiere den Shop. Mehr unter [zugestellt, aber nicht erhalten](guide:delivered-not-received).

**Verloren.** Ist das Paket unauffindbar, kontaktiere DPDs Kundenservice und den Shop. Siehe [verlorene Pakete](guide:lost-parcel).

**Beschädigt.** DPD prüft Schäden nur im Auftrag des Absenders – informiere also den Shop, der bei DPD reklamiert und dir je nach Bedingungen Erstattung oder Ersatz anbietet. Laut DPDs Geschäftsbedingungen müssen verdeckte Schäden spätestens binnen sechs Kalendertagen schriftlich und sichtbare Schäden sofort nach Zustellung gemeldet werden. Siehe [beschädigte Pakete](guide:damaged-parcel).

**Zoll.** Online-Bestellungen von außerhalb der EU unterliegen seit dem 1. Juli 2026 einem EU-Zoll von 3 € pro Artikel auf Sendungen bis 150 € und seit dem 1. November 2026 einer Unions-Bearbeitungsgebühr von 2 € pro Artikel unabhängig vom Wert. Ein Artikel umfasst Waren mit gleicher Zolltarifnummer, Beschreibung und gegebenenfalls Ursprung. Die Seiten von DPD Austria nennen nicht, ob oder wie DPD diese Abgaben weitergibt: Frag den Shop, ob sie im Kaufpreis enthalten waren. Siehe [Paket beim Zoll](guide:customs).

## DPD Austria Kontakt und Kundenservice

Peek kann DPD oder den Shop nicht für dich kontaktieren. Laut den Kontaktseiten von DPD Austria:

- **Telefon:** 05 03 73 420 (+43 5 03 73 420 aus dem Ausland), Servicehotline für Privatkunden, Montag bis Freitag 7:00 bis 18:00 Uhr (österreichische Zeit).
- **Online:** [Kontaktformular für Empfänger von DPD Austria](https://www.dpd.com/at/de/support/kontaktformular-empfaenger/) mit Paketnummer oder PIN, Name und E-Mail. DPD bittet darum, nur einen Kanal gleichzeitig zu nutzen, da mehrfache Anfragen die Bearbeitung verzögern.
- **Post:** DPD Direct Parcel Distribution Austria GmbH, Arbeitergasse 46, 2333 Leopoldsdorf.

> Gefälschte E-Mails und SMS im Namen von DPD sind im Umlauf. DPD rät: nicht zahlen, keine Anhänge öffnen, keine Login-Links anklicken und die Nachricht löschen. Bei finanziellem Schaden empfiehlt DPD eine Anzeige bei der Polizei. Siehe [Betrugs-SMS zu Paketen](guide:delivery-scam-texts).

## DPD-Austria-Paket mit Peek verfolgen

Füge die 14-stellige Paketnummer in [Peek](/) ein. Eine Postleitzahl ist nicht nötig.

Liegt die Nummer in einem der Depot-Bereiche von DPD Austria, fragt Peek unabhängig von deinem Standort unter den Ersten bei DPD Austria nach und meldet „DPD Austria hat dieses Paket.“, sobald myDPD es kennt und der letzte Scan in Österreich liegt. Listet DPD es noch nicht, erscheint „noch nicht gefunden · Peek prüft weiter“. Füge es trotzdem hinzu: Die Paketseite fragt „Weißt du, wer es liefert?“, mit DPD an erster Stelle, während Peek weiter sucht.

Andere 14-stellige Nummern zeigen nicht direkt auf DPD Austria: Sie passen zu mehreren DPD-Gesellschaften und anderen Diensten, sodass Peek die wahrscheinlichen abfragt. Hat DPD Austria dein Paket, tippe auf „Ändern“ und wähle DPD Austria (auch „DPD Österreich“ oder „DPD AT“), oder nutze bei einem bereits gespeicherten Paket „Paketdienst ändern“. Ein myDPD-Link (`?p=` oder `/meine-pakete?ipn=`) oder ein dpdgroup.com/at/-Link mit `parcelNumber=` ordnet das Paket sofort DPD Austria zu.

**Von einer anderen DPD-Gesellschaft.** Bei einem Paket von [DPD Netherlands](carrier:dpd-nl), DPD Belgium oder DPD Hungary fragt Peek nach dem Eintreffen in einem österreichischen Zustelldepot mit derselben Nummer bei DPD Austria nach und wechselt dorthin, sobald myDPD einen mindestens ebenso aktuellen Scan zeigt. Bis dahin nennt die Karte bereits DPD Austria als zustellenden Dienst. Ein Paket von [DPD Germany](carrier:dpd-de) bleibt unter DPD Germany: Sobald es in Österreich ist, liest Peek myDPD mit und zeigt dessen Scans, wenn sie ausführlicher sind.

**Was du siehst.** Den Status, den Verlauf im Wortlaut von myDPD mit Ort und Land jedes Depots sowie die Zustellzeit in österreichischer Zeit (Scans in Ländern mit anderer Zeitzone behalten ihre Ortszeit). Ein Paket im Pickup-Shop erscheint als „Abholbereit“. Peek lässt Namen, Adressen, Zeitfenster, Pickup-Standort, Empfängerunterschrift und Zustelloptionen weg und zeigt kein voraussichtliches Datum; myDPD liefert kein Gewicht. Den Pickup-Standort findest du in myDPD oder auf der Karte, den Code in DPDs E-Mail oder SMS.

Solange das Paket in Peek geöffnet ist, oder an seinem Zustelltag mit aktiven Benachrichtigungen, prüft Peek es bis zu alle 10 Minuten, und alle 2 Minuten ab 6:00 Uhr österreichischer Zeit an dem Tag, an dem DPD es in die Zustellung scannt, solange der eigene Tracker von DPD Austria antwortet (über Tracking-Dienste allein stündlich, nach einem Tag ohne Neuigkeiten alle 3 Stunden und an diesem Tag bis zu alle 15 Minuten); sonst stündlich. Am Zustelltag prüft Peek nach einigen Stunden ohne Neuigkeiten wieder seltener. Benachrichtigungen wählst du nach Bedarf: „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“. Nach zwei Tagen ohne Neuigkeiten (12 Stunden bei „Etikett erstellt“ oder „Beim Paketdienst eingegangen“) prüft Peek stündlich, und nach sieben Tagen ohne Neuigkeiten bei „Etikett erstellt“ alle 6 Stunden. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist. Bleibt das Paket vier Tage ohne neuen Eintrag bei „Etikett erstellt“, „Beim Paketdienst eingegangen“ oder „Unterwegs“, zeigt Peek „Keine Aktualisierung seit …“ mit dem Tag dieses Eintrags und einen Link „Hol dir Hilfe bei DPD Austria“. Zum Ändern der Zustellung nutze myDPD.

## Fragen zur DPD-Sendungsverfolgung in Österreich

### Wie lange liefert DPD innerhalb Österreichs?

Meist innerhalb eines Werktags ab dem Zeitpunkt, an dem DPD das Paket vom Shop übernimmt. Vorher kann myDPD `Auftragsdaten übermittelt` anzeigen.

### Wie lange lagert DPD mein Paket im Pickup Paketshop oder in der Paketstation?

7 Kalendertage im Pickup Paketshop und 5 Kalendertage in einer Pickup Paketstation. Danach geht es an den Absender zurück.

### Was ist die DPD-PIN?

Die *Parcel Information Number* auf der Karte, die DPD bei Abwesenheit hinterlässt. myDPD akzeptiert sie; in Peek brauchst du die 14-stellige Paketnummer.

### Was bedeutet Auftragsdaten übermittelt?

Der Shop hat DPD die Paketdaten geschickt, das Paket selbst aber noch nicht übergeben. Bleibt der Status tagelang unverändert, frag beim Shop nach.

### Wie lautet die Telefonnummer von DPD Austria?

05 03 73 420 für Privatkunden, Montag bis Freitag von 7:00 bis 18:00 Uhr (österreichische Zeit).

:::sources
- [DPD Austria: Receiving parcels](https://www.dpd.com/at/en/receiving-parcels/) – Predict, Live-Tracking, Änderungen, Abstellgenehmigung, Paketstationen
- [DPD Austria: myDPD](https://www.mydpd.at/) – Tracking-Website und App
- [DPD Austria: FAQ receiving parcels](https://www.dpd.com/at/en/support/faq/faq-receiving-parcels/) – Paketnummer, PIN, ein Werktag, Änderungen
- [DPD Austria: FAQ Pickup](https://www.dpd.com/at/en/support/faq/pickup/) – Lagerfristen, Abholcode, Ausweis
- [DPD Austria: General terms and conditions](https://www.dpd.com/at/en/gtc/) – Lagerung, Erinnerungen, Rücksendung
- [DPD Austria: General terms and conditions, national (PDF)](https://www.dpd.com/wp-content/uploads/sites/224/2022/01/AGB0447_AGBs_DPDA_national_en.pdf) – Nachbar oder Pickup nach erstem Versuch, Predict, Zeitfenster, Schadensmeldung
- [DPD Austria: What does the status "Order data transmitted to DPD" mean?](https://www.dpd.com/at/en/faq/was-bedeuter-der-status-auftragsdaten-an-dpd-uebermittelt/) – beim Absender nachfragen
- [DPD Austria: Status not changing in live tracking](https://www.dpd.com/at/en/faq/der-paketstatus-meines-pakets-hat-sich-schon-lange-nicht-mehr-veraendert-woran-kann-das-liegen/) – mehrere Stunden unverändert
- [DPD Austria: Parcel shown as delivered but not delivered](https://www.dpd.com/at/en/faq/ein-paket-das-mir-als-zugestellt-angezeigt-wird-ist-noch-nicht-geliefert-worden-woran-liegt-das/) – erste Prüfschritte
- [DPD Austria: My parcel can't be located](https://www.dpd.com/at/en/faq/mein-paket-ist-unauffindbar-was-soll-ich-tun/) – Kundenservice
- [DPD Austria: Parcel arrives damaged](https://www.dpd.com/at/en/faq/was-ist-zu-tun-wenn-ein-paket-beschadigt-beim-empfanger-ankommt/) – zuerst an den Absender
- [DPD Austria: Contact](https://www.dpd.com/at/en/support/contact/) – Telefonnummer, Servicezeiten
- [DPD Austria: Kontaktformular Empfänger](https://www.dpd.com/at/de/support/kontaktformular-empfaenger/) – ein Kanal zur Zeit
- [DPD Austria: Security](https://www.dpd.com/at/en/security/) – gefälschte E-Mails und SMS
- [DPD Austria: Legal notice](https://www.dpd.com/at/en/legal-notice/) – Gesellschaft, Adresse, Nummer aus dem Ausland
- [Europäische Kommission: EU-Zollreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € Zoll seit 1. Juli 2026, 2 € Gebühr seit 1. November 2026
- [Europäische Kommission: Leitfaden zu 3-€-Zoll und Unions-Bearbeitungsgebühr (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – Definition eines Artikels
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – was Peek liest, myDPD-Wortlaute, Depot-Bereiche, Übergaben
:::
