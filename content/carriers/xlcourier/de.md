---
title: XLCourier Sendungsverfolgung: XLC-Codes & UK-Sperrgut
description: XLCourier-Sperrgutpaket (XL Courier UK) verfolgen: XLC- & ZX-Nummern, Statuscodes 100–1600, 30–90 kg Laufzeit, POD-Unterschrift & Hilfe.
slug: xlcourier-sendungsverfolgung
published: 2026-11-24
updated: 2026-12-25
---

XLCourier (*XL Courier Limited* mit Sitz in Birmingham) ist ein britischer Kurierdienst für schwere, sperrige und übergroße B2B- und E-Commerce-Sendungen – insbesondere Pakete von 30 bis 90 kg wie Möbel, Haushaltsgeräte, E-Bikes, Hochleistungsakkus, Fitnessgeräte sowie empfindliche oder industrielle Güter. Mit eigener Flotte im Nordosten, Osten und Süden Englands sowie landesweiter UK-Distribution nennt XLCourier eine durchschnittliche Laufzeit von 1 bis 3 Werktagen samt Live-GPS-Tracking und elektronischem Zustellnachweis (POD). Prüfe eine Sendung auf [Track Your Order von XLCourier](https://www.xlcourier.com/trackOrder) oder füge deine Sendungsnummer oben ein.

## XLCourier-Sendungsnummern: XLC- und ZX-Formate

Deine Nummer steht in der Versandmail des Händlers, einer SMS oder der Bestellübersicht. XLCourier-Codes nutzen zwei Präfixe:

| Format (erfunden) | Was es ist |
| --- | --- |
| `XLC48291736405` | Standard-Frachtbrief von XLCourier UK: `XLC` gefolgt von 10 bis 12 Ziffern (13 bis 15 Zeichen insgesamt). |
| `ZX48291736` | Alternativer 10-stelliger XLCourier-Code (`ZX` + 8 Ziffern), unterstützt vom XLCourier-Portal. |

Läuft deine sperrige UK-Lieferung über ein anderes Großpaket-Netz – etwa [XDP](carrier:xdp), [Parcelforce](carrier:parcelforce) oder [APC Overnight](carrier:apc-overnight) – findest du die passenden Präfixe unter [Sendungsnummern-Formate](guide:tracking-number-formats).

## Was XLCourier-Sendungsstatus und -Codes bedeuten

Der XLCourier-Tracker versieht jeden Scan mit einem numerischen Ereigniscode (`100` bis `1600`), einem Kurztitel und einer Beschreibung (inklusive Begründung bei fehlgeschlagenem Zustellversuch):

| XLCourier-Code & Titel | Was das für dich bedeutet | Peek zeigt |
| --- | --- | --- |
| `100` (`Created`), `200` (`Scheduled`), `300` (`Out for Pickup`), `400` (`Pickup Failed`) | Paketdaten übermittelt und Abholung gebucht oder versucht; XLCourier hat das physische Paket noch nicht abgeholt. | „Etikett erstellt“ |
| `500` (`Picked Up`) | Erfolgreich beim Verkäufer oder Lager abgeholt. | „Beim Paketdienst eingegangen“ |
| `600` (`Received`), `700` (`Pending Transit`), `800` (`In Transit`), `900` (`Scheduled`) | Im örtlichen Depot oder zentralen UK-Hub eingegangen, bereit zum Weitertransport, vom Hub abgefahren oder für eine Zustelltour eingeplant. | „Unterwegs“ |
| `1000` (`Out for Delivery`) | Heute auf einem XLCourier-Fahrzeug zur Zustellung geladen. | „In Zustellung“ |
| `1100` (`Delivery Failed`) | Zustellversuch gescheitert (mit Grund, sofern angegeben). | „Zustellversuch“ |
| `1200` (`Return Scheduled`), `1300` (`Returning`), `1400` (`Return Failed`), `1500` (`Returned`) | Zur Rücksendung eingeplant, auf dem Rückweg zum Absender oder wieder bei ihm (`1500`). | Auf dem Rückweg zum Absender; `1500`: „Zurück an Absender“ |
| `1570` (`Destroyed`) | Im System als vernichtet markiert; kontaktiere umgehend den Verkäufer. | „Handlungsbedarf“ |
| `1600` (`Delivered`) | Mit elektronischer POD-Unterschrift beim Empfänger zugestellt. | „Zugestellt“ |

XLCourier verwendet denselben Titel `Scheduled` für Code `200` (Abholung beim Absender geplant) und Code `900` (Zustellung an dich geplant): die Zeile darunter unterscheidet beide Fälle.

## So läuft der UK-Sperrgutversand mit XLCourier ab

Laut [xlcourier.com](https://www.xlcourier.com/) und [About Us von XLCourier](https://www.xlcourier.com/aboutUs):

- **Schwere und Spezialgüter:** ausgelegt auf 30–90 kg und Übergröße, darunter Sofas, Schränke, Großgeräte, E-Bikes, Scooter, tragbare Powerstations / große Batterien, Fitnessgeräte, Glas-/TV-Displays und Industriegüter – gehandhabt mit Gabelstaplern und gepolsterten Gurten.
- **Laufzeit und Benachrichtigungen:** XLCourier nennt im Schnitt **1 bis 3 Werktage**, britischen Kundenservice über Live-Chat, WhatsApp, SMS und E-Mail sowie Live-GPS-Ansicht des Fahrers am Zustelltag.
- **Elektronischer Zustellnachweis (POD):** Fahrer erfassen bei Übergabe eine digitale Empfängerunterschrift sowie POD-Fotos aus mehreren Blickwinkeln.

## XLCourier-Paket verspätet, nicht zugestellt oder beschädigt

Da der britische Händler oder Verkäufer Vertragspartner von XLCourier ist, melde dich bei fehlgeschlagener oder beschädigter Sperrgutlieferung immer zusätzlich zu XLCourier beim Verkäufer.

- **Fehlgeschlagene Zustellung (`1100`):** Prüfe den Scan-Grund (z. B. Zufahrtsbeschränkung, niemand angetroffen oder unvollständige Adresse) und kontaktiere sofort den XLCourier-Kundenservice sowie den Verkäufer, bevor eine Rücksendung (`1200`) angesetzt wird.
- **Schwere oder zerbrechliche Ware beschädigt:** Prüfe die Außenverpackung vor der digitalen POD-Unterschrift, fotografiere Druckstellen oder aufgerissene Kartons und melde sichtbare Schäden sofort Verkäufer und XLCourier.
- **Stillstand oder Verlust:** Siehe [Warum sich die Sendungsverfolgung nicht aktualisiert](guide:tracking-not-updating), [Zugestellt, aber nicht erhalten](guide:delivered-not-received), [Beschädigtes Paket](guide:damaged-parcel), [Verlorenes Paket](guide:lost-parcel) und [Zurück an Absender](guide:returned-to-sender).

## Kundenservice und Kontakte von XLCourier

Offizielle Kontakte auf [XLCourier Contact Us](https://www.xlcourier.com/contactUs):

- **UK-Kundenservice E-Mail:** `customerservice@xlcourier.com`.
- **UK-Telefon:** `07476 947927`.
- **Kundenservice Deutschland:** `decustomerservice@xlcourier.com`, `+49 177 5831818`.
- **Anschrift:** XL Courier Limited, Unit 40, Holly Park Industrial Estate, Spitfire Road, Birmingham, B24 9PB, Vereinigtes Königreich.
- **Weitere Kanäle:** Live-Chat, WhatsApp, SMS und E-Mail laut [xlcourier.com](https://www.xlcourier.com/).

> Vorsicht vor unverlangten SMS, die eine Online-Kartenzahlung zum „Umterminieren“ einer UK-Schwerpaketlieferung fordern. Prüfe deine `XLC`-Nummer direkt auf [xlcourier.com/trackOrder](https://www.xlcourier.com/trackOrder) oder per E-Mail an `customerservice@xlcourier.com`. Siehe [Betrügerische Paket-SMS](guide:delivery-scam-texts).

## XLCourier-Paket mit Peek verfolgen

[Peek](/) erkennt `XLC` + 10 bis 12 Ziffern (`XLC48291736405`, Ziffern erfunden) automatisch mit hoher Sicherheit als XLCourier sowie eingefügte Links `xlcourier.com/trackOrder?number=`. Bei `ZX` + 8 Ziffern (`ZX48291736`) tippe beim Hinzufügen auf „Ändern“ oder in der Paketansicht auf „Paketdienst ändern“ und wähle XL Courier (auch die Suche nach „XLCourier“ oder „XLC“ findet ihn).

Peek liest den XLCourier-Tracker direkt aus und zeigt die Phase („Etikett erstellt“, „Beim Paketdienst eingegangen“, „Unterwegs“, „In Zustellung“, „Zustellversuch“, „Handlungsbedarf“, „Zurück an Absender“, „Zugestellt“), den Scan-Text samt Begründung bei fehlgeschlagenem Besuch (Telefonnummern und E-Mail-Adressen entfernt) sowie das in einer Ankunftszeile genannte Depot oder Hub. Die XLCourier-Codes (`100` bis `1600`) bestimmen die Phase; Peek zeigt sie nicht an. XLCourier nennt jede Scan-Zeit ohne Zeitzone: Peek ordnet sie der Zeitzone ihres Orts zu (britische Zeit für ein UK-Depot) und zeigt sie in der Uhrzeit deines Geräts. Solange das Paket unterwegs ist, kann deine eigene Karte die Route im Ort der Adresse beenden – geteilte Links zeigen das nicht. Voraussichtliches Lieferdatum, Gewicht, Dienstname, separate Zustellzeit oder lokale Partner nennt der XLCourier-Tracker nicht.

Solange du das Paket in Peek geöffnet hast oder am Zustelltag mit aktivierten Benachrichtigungen, prüft Peek bis zu alle 10 Minuten; an dem Tag, an dem XLCourier `1000` (`Out for Delivery`) meldet, alle 2 Minuten ab 6 Uhr nach der Ortszeit des neuesten Scans, solange der XLCourier-Tracker antwortet. Sonst prüft Peek stündlich. Am Zustelltag prüft Peek nach einigen Stunden ohne Neuigkeiten wieder seltener. Nach 12 Stunden mit nur „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ oder nach zwei Tagen ohne Neuigkeiten prüft es stündlich, und nach sieben Tagen auf „Etikett erstellt“ alle 6 Stunden. Antwortet der XLCourier-Tracker nicht und verfolgt Peek das Paket allein über Tracking-Dienste, prüft es stündlich, nach einem stillen Tag alle 3 Stunden und an dem Tag, an dem das Paket in Zustellung ist, bis zu alle 15 Minuten, solange du die Sendung geöffnet hast oder Benachrichtigungen aktiv sind. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist.

Ist der neueste Scan vier Tage alt und das Paket steht noch auf „Etikett erstellt“, „Beim Paketdienst eingegangen“ oder „Unterwegs“, markiert Peek es mit dem Datum dieses Scans, etwa „Keine Aktualisierung seit Mo 12. Okt“. Über „Etikett erstellt“ hinaus steht auf der Paketseite auch „Auf langen Flügen, beim Zoll oder übers Wochenende wird es oft still um ein Paket.“, mit dem Link „Hol dir Hilfe bei XL Courier“ zur Kontaktseite von XLCourier. Nach drei Wochen ohne neuen Scan heißt es: „Seit über drei Wochen nichts Neues. Ist das Paket noch nicht angekommen, frag beim Verkäufer nach.“

Als Benachrichtigungsstufe kannst du „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“ wählen. Peek überwacht nur Sendungsstatus und kann weder ein Zeitfenster buchen noch Live-GPS-Karten öffnen oder eine Neuzustellung bei XLCourier veranlassen.

## Fragen zur XLCourier-Sendungsverfolgung

### Was ist XLCourier im Vereinigten Königreich?

XLCourier (*XL Courier Limited* in Birmingham) ist ein britischer Spezialkurier für schwere und sperrige Sendungen (typisch 30–90 kg) wie Möbel, Haushaltsgeräte, E-Bikes, Hochleistungsbatterien und Fitnessgeräte.

### Wie sieht eine XLCourier-Sendungsnummer aus?

Die meisten XLCourier-Nummern beginnen mit `XLC` gefolgt von 10 bis 12 Ziffern (z. B. `XLC48291736405`, Ziffern erfunden). Der Tracker akzeptiert außerdem `ZX` + 8 Ziffern (`ZX48291736`).

### Wie lange dauert eine Lieferung mit XLCourier?

Auf [xlcourier.com](https://www.xlcourier.com/) nennt XLCourier eine durchschnittliche britische Laufzeit von **1 bis 3 Werktagen**, mit elektronischem Zustellnachweis (POD) und Unterschrift bei Übergabe.

### Wie erreiche ich den XLCourier-Kundenservice in Großbritannien?

Schreib an `customerservice@xlcourier.com` oder ruf `07476 947927` mit deiner `XLC`-Nummer an. Außerdem nennt XLCourier auf [xlcourier.com](https://www.xlcourier.com/) Live-Chat, WhatsApp und SMS.

:::sources
- [XLCourier: Home](https://www.xlcourier.com/) – britischer Schwer-/Sperrgutkurier (30–90 kg), 1–3 Werktage Durchschnittslaufzeit, Live-GPS, POD-Unterschrift und UK-Abdeckung
- [XLCourier: About Us](https://www.xlcourier.com/aboutUs) – TMS-/WMS-Ablauf, Spezialhandling, elektronischer POD und Unternehmensprofil
- [XLCourier: Track Your Order](https://www.xlcourier.com/trackOrder) – öffentliches Tracking-Portal
- [XLCourier: Contact Us](https://www.xlcourier.com/contactUs) – `customerservice@xlcourier.com`, `07476 947927`, DE-Kontakte und Hauptsitz Birmingham (`Unit 40, Holly Park Industrial Estate, B24 9PB`) (Hilfe-URL in Peek)
- [Universal Parcel Scraper: xlcourier](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xlcourier) – `XLC`-/`ZX`-Formate, Linkregel `trackOrder?number=`, Ereigniscodes `100`–`1600`, Ortszeit je Scan, Depot-Erkennung und Hilfe-URL
:::
