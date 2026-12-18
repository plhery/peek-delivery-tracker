---
title: DHL eCommerce Iberia Sendungsverfolgung: Status & Paketshops
description: DHL eCommerce Iberia (Spanien & Portugal) verfolgen: Nummernformate, Statusbedeutungen, ServicePoints, Übergabe an CTT Express und Hilfe bei Lieferproblemen.
slug: dhl-ecommerce-iberia-sendungsverfolgung
published: 2026-11-22
updated: 2026-11-27
---

DHL eCommerce Iberia (früher DHL Parcel Iberia) ist das Paketnetz von DHL für Spanien und Portugal ; im Rahmen des Gemeinschaftsunternehmens mit CTT übernimmt [CTT Express](carrier:ctt-express) in Spanien Zustellungen an Verbraucher. Füge deine Sendungsnummer oder deinen DHL-Tracking-Link oben ein, um alle Status, ServicePoint-Abholungen und Übergaben direkt zu verfolgen.

## DHL-eCommerce-Sendungsnummer: Fundort und Format

Keine Nummer? Frag beim Shop nach oder lies [wo du deine Sendungsnummer findest](guide:find-tracking-number).

Die Formate, die Peeks Katalog kennt (Beispiele erfunden):

| Format | Beispiel | Zu wem es passen kann |
| --- | --- | --- |
| 10 Ziffern | `4829173649` | DHL eCommerce Iberia, aber auch [DHL Express](carrier:dhl-express), [Mondial Relay](carrier:mondial-relay), Relais Colis und GLS Spanien |
| Zwei Buchstaben (nicht `AD` oder `QR`), 7 Ziffern, dann `0` | `KL48291730` | DHL eCommerce Iberia, aber auch [GLS Italy](carrier:gls-it) und [TNT Italy](carrier:tnt-it) |
| `JJD000061`, `JJD000268`, `JJD000269` oder `JJD000368` plus 14 Ziffern | `JJD00006148291736482917` | DHL eCommerce Iberia |

Nennt die Versandmail des Shops bei einer 10-stelligen Nummer [Mondial Relay](carrier:mondial-relay) oder GLS Spanien, verfolge sie dort. Zwei Buchstaben, neun Ziffern und `ES` gehören zu [Correos](carrier:correos-spain).

## Bedeutung der DHL-eCommerce-Sendungsstatus

Peek ruft bei DHL die englischen Texte ab, doch einzelne Scans kommen weiterhin auf Spanisch, etwa `Llegada a`, `Tránsito en`, `Salida de` und `Entregado`. Die üblichen Status in typischer Reihenfolge:

| DHL meldet | Bedeutung für dich |
| --- | --- |
| `Shipment data received` | Der Absender hat das Paket angemeldet. DHL hat es noch nicht. |
| `Picked up` | DHL hat das Paket beim Absender abgeholt; der Ort folgt. |
| `Shipment received at DHL Depot` | Das Paket ist in einem DHL-Depot eingetroffen. |
| `Arrived at` | Unterwegs zwischen Depots; der Ort folgt. `In transit in` und `Departed from` funktionieren genauso. |
| `Out for delivery` | Heute im Zustellfahrzeug. |
| `The delivery could not be made due to consignee absent` | Niemand angetroffen. Weiteres im nächsten Abschnitt. |
| `Delivered to DHL ServicePoint, ready for collection by the recipient` | Abholbereit in einem DHL ServicePoint. |
| `Parcel picked up by recipient` | Im ServicePoint abgeholt. |
| `Delivered` | An der Adresse zugestellt. |
| `Shipment being returned to sender` | Rücksendung an den Absender läuft. |

Einige Einträge verdienen Erklärung:

- `Delivered, POD pending`: als zugestellt markiert, Zustellnachweis steht noch aus. Das kann verfrüht erscheinen; eine spätere Zustellrunde oder ein erfolgloser Versuch kann noch folgen.
- `Shipment with incidence If you are the sender, please contact DHL Parcel, if you are the recipient please contact the sender`: Bei der Sendung gab es eine Störung. Wie die Meldung sagt, sollen sich Empfänger an den Absender wenden — kontaktiere den Shop.
- `The expected delivery date might be postponed one working day` und `Not delivered today: delivery expected for the next working day` sind kurze Verzögerungen, kein Verlust.

## Verpasste Zustellung und ServicePoints

**Niemand zu Hause.** Ein fehlgeschlagener Versuch erscheint als `The delivery could not be made due to consignee absent`, oder `Receiver closed: delivery not possible`, wenn die Adresse geschlossen war. Spätere Scans wie `New delivery date requested` oder `Delivery agreed with recipient` bedeuten, dass ein neuer Liefertermin angefragt oder vereinbart wurde. Steht dagegen `Incorrect address details: delivery not possible`, reichten die Adressdaten nicht für die Zustellung: Peek zeigt „Handlungsbedarf“, und du oder der Absender müssen die Adresse klären, bevor es weitergeht.

**ServicePoints.** `Parcel will be delivered to a DHL ServicePoint` und `Parcel is on it's way to our DHL ServicePoint` bedeuten, dass das Paket zu einem DHL-ServicePoint-Shop unterwegs ist. Sobald es dort bereitliegt, zeigt Peek eine „Abholstelle“-Karte mit Name, Adresse, Wegbeschreibung und Kopier-Button. Öffnungszeiten erhält Peek nicht — prüfe sie samt Lagerfrist direkt bei DHL.

## Paket verspätet, verloren oder beschädigt

**Kein Update.** Siehe [warum die Sendungsverfolgung stoppt](guide:tracking-not-updating).

**Verloren oder beschädigt.** Wende dich zuerst an den Shop: Schon DHLs eigener Scan `Shipment with incidence` verweist Empfänger an den Absender. In der EU weist Your Europe darauf hin, dass der Händler bis zur Übergabe für Schäden haftet. Ohne vereinbartes Datum muss er binnen 30 Tagen liefern; geschieht das nicht, mahne mit angemessener Nachfrist an und tritt danach gegen Rückerstattung zurück. Siehe [verlorene Pakete](guide:lost-parcel) und [beschädigte Pakete](guide:damaged-parcel).

**Zoll.** Für Sendungen von außerhalb der EU siehe den [Zoll-Ratgeber](guide:customs).

**CTT Express.** DHL eCommerce und CTT haben am 12. Mai 2026 ein Gemeinschaftsunternehmen vereinbart: In Portugal geht das Geschäft von DHL eCommerce an CTT Expresso über, und in Spanien übernimmt [CTT Express](carrier:ctt-express) Zustellungen an Verbraucher, während DHL Geschäftskundenzustellungen behält. Manche Pakete tragen eine CTT-Express-Nummer: Verfolge sie mit [CTT Express](carrier:ctt-express).

> Verdächtige SMS oder E-Mail zu einem DHL-Paket? Lies [wie du gefälschte Paketnachrichten erkennst](guide:delivery-scam-texts).

## Kontakt zu DHL eCommerce

Kontaktdaten findest du auf der DHL-Website des jeweiligen Ziellands (Spanien oder Portugal). Bei Verlust oder Beschädigung sprich zuerst mit dem Shop.

## DHL-eCommerce-Iberia-Pakete mit Peek verfolgen

[Peek](/) verfolgt über 5.500 Paketdienste. Bei zwei Buchstaben, 7 Ziffern und `0` (außer `AD…`- und `QR…`-Nummern, die Peek sofort [Allegro One](carrier:allegro-one) bzw. Qwintry zuordnet) fragt es DHL eCommerce Iberia, [GLS Italy](carrier:gls-it) und [TNT Italy](carrier:tnt-it) an, bei manchen Buchstabenpaaren zusätzlich weitere Paketdienste; kennt nur DHL eCommerce Iberia die Nummer, nennt Peek sie, und kennt auch ein anderer Paketdienst sie, wählst du deinen, doch [DHL eCommerce](carrier:dhl-ecommerce) hat Vorrang bei einer `GM`-Nummer, die es kennt. Bei 10 Ziffern fragt es DHL eCommerce Iberia, [Packeta](carrier:packeta) und BOX NOW an, dazu DHL Freight (aus Portugal oder ohne bekanntes Land erst, wenn die anderen die Nummer nicht kennen), und bei gültiger Prüfziffer zuerst DHL Express (samt ACS Courier und [Geniki Taxydromiki](carrier:geniki-taxydromiki), deren Nummern dieselbe Prüfung bestehen); kennt auch DHL Express die Nummer, hat DHL Express Vorrang. Melden sich mehrere Marken oder keine, wähle über „Paketdienst ändern“. Eine `JJD`-Nummer im Format oben erkennt Peek sofort als DHL eCommerce Iberia („Erkannter Paketdienst“). Andere DHL-Nummern (12 oder 22 Ziffern, andere `JJD`-Codes, Sendungsnummern der Post) funktionieren erst nach manueller Auswahl von „DHL eCommerce Iberia“. Eine Postleitzahl ist nicht erforderlich.

Sendungslinks der Trackingseite von DHL eCommerce Iberia kannst du ebenfalls einfügen, auf Spanisch, Portugiesisch oder Englisch (`/LiveTracking/ModificarEnvio/`, `ModificarMeuEnvio` oder `ModifyMyShipment`). Sie erkennen sofort DHL eCommerce Iberia unabhängig vom Nummernformat; eine angehängte Postleitzahl wird ignoriert.

Die Scans von DHL enthalten keine Zeitzone: Peek liest sie nach der Ortszeit des Scan-Orts (Madrider Zeit in Spanien, auf den Kanarischen Inseln aber kanarische Zeit; Lissabonner Zeit in Portugal) und zeigt sie in deiner Zeitzone („Uhrzeiten in deiner Zeitzone:“ gefolgt von ihrem Namen). Peek zeigt Status, Gewicht, die Abholstelle ServicePoint während der Lagerung und nach Abholung; nennt DHLs Antwort eine CTT-Express-Nummer, fragt Peek auch [CTT Express](carrier:ctt-express) und folgt ihm, sobald es einen Scan liefert, der nicht älter ist als der letzte von DHL. Texte bleiben in DHLs Englisch außer `Delivered` und `Out for delivery`, die Peek übersetzt. Ein erwartetes Lieferdatum oder eine separate Zustellzeit gibt es für DHL eCommerce Iberia nicht.

Solange das Paket in Peek geöffnet ist — oder am Liefertag bei aktiven Benachrichtigungen — fragt Peek DHL eCommerce Iberia direkt bis zu alle 10 Minuten ab, und bis zu alle 2 Minuten ab 6:00 Uhr in der Ortszeit des letzten Scans am Tag, an dem DHL „In Zustellung“ meldet, solange der Tracker antwortet; sonst sowie nach zwei ruhigen Tagen (12 Stunden, solange „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ gilt) stündlich; nach sieben Tagen ohne Neuigkeiten bei „Etikett erstellt“ alle 6 Stunden. Für Benachrichtigungen wählst du „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“. Nach vier Tagen ohne Scan auf „Etikett erstellt“, „Beim Paketdienst eingegangen“ oder „Unterwegs“ zeigt Peek das Datum des letzten Scans („Keine Aktualisierung seit …“) samt „Auf langen Flügen, beim Zoll oder übers Wochenende wird es oft still um ein Paket.“ und dem Link „Hol dir Hilfe bei DHL eCommerce Iberia“ zur Kontaktseite. Peek kann weder DHL noch den Shop für dich kontaktieren.

## Häufige Fragen zu DHL eCommerce Iberia

### Ist DHL eCommerce Iberia dasselbe wie DHL Express?

Nein. DHL Express nutzt ein eigenes Tracking (MyDHL+) und wird in Peek als eigener Paketdienst geführt. Teilen sich beide eine 10-stellige Nummer mit gültiger Prüfziffer, fragt Peek zuerst DHL Express an und übernimmt DHL Express, sobald es die Sendung kennt.

### Warum findet das DHL-eCommerce-Tracking meine Nummer nicht?

10-stellige Nummern werden auch von [DHL Express](carrier:dhl-express), [Mondial Relay](carrier:mondial-relay), Relais Colis und GLS Spanien genutzt — prüfe deshalb in der Versandmail des Shops den genauen Paketdienst. Außerdem verschwinden ältere Sendungen irgendwann aus dem DHL-Tracking.

### Liefert CTT Express Pakete von DHL eCommerce in Spanien und Portugal aus?

Teilweise ja. Durch das am 12. Mai 2026 vereinbarte Gemeinschaftsunternehmen zwischen DHL eCommerce und CTT geht DHL eCommerce in Portugal zu CTT Expresso über, und in Spanien übernimmt [CTT Express](carrier:ctt-express) Verbraucherzustellungen. Nennt DHL eine CTT-Express-Nummer, fragt Peek auch CTT Express und folgt ihm, sobald es einen Scan liefert, der nicht älter ist als der letzte von DHL.

### Was bedeutet „Delivered, POD pending“ oder „Shipment with incidence“?

`Delivered, POD pending` heißt als zugestellt markiert, während der Zustellnachweis noch aussteht — manchmal folgt danach noch eine Zustellrunde oder ein erfolgloser Versuch. `Shipment with incidence` meldet eine Störung und weist Empfänger direkt an, den Absender (Shop) zu kontaktieren.

### Wie erfahre ich, in welchem DHL ServicePoint mein Paket liegt?

Sobald DHL `Delivered to DHL ServicePoint, ready for collection by the recipient` meldet, zeigt Peek Name, Adresse und Wegbeschreibung der Abholstelle an. Öffnungszeiten und genaue Lagerfrist prüfst du über den DHL-Link direkt bei DHL.

:::sources
- [CTT: CTT e DHL Ecommerce selam parceria estratégica](https://www.ctt.pt/grupo-ctt/media/noticias/ctt-e-dhl-ecommerce-selam-parceria-estrategica-para-criar-rede-de-distribuicao-de-encomendas-mais-completa-da-peninsula-iberica) – Gemeinschaftsunternehmen am 12. Mai 2026 unterzeichnet, DHL eCommerce Portugal zu CTT Expresso, CTT Express für Verbraucher in Spanien, DHL für Geschäftskunden
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – Händlerhaftung bis zur Übergabe, 30 Tage, Nachfrist, Erstattung
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – von Peek gelesene Felder, Statusformulierungen und Phasen, ServicePoint, Sendungslinks, früherer Name DHL Parcel Iberia, CTT-Express-Übergabe und Abfrageintervall
:::
