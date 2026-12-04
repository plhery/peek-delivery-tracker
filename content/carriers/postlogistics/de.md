---
title: PostLogistics (Swiss Post Cargo) Sendungsverfolgung & Hilfe
description: PostLogistics / Swiss Post Cargo Sendung verfolgen: 8-3 Sendungsnummern, Statuscodes, Swiss-Express Innight & Tag, Aufstellservice und Kontakte in der Schweiz.
slug: postlogistics-sendungsverfolgung
published: 2026-11-28
updated: 2026-11-28
---

Verfolge eine Sendung von **PostLogistics** – heute **Swiss Post Cargo** (`Swiss Post Cargo CH AG`, Teil der [Schweizerischen Post](carrier:swiss-post)) – in der Schweiz, in Liechtenstein und Europa, indem du die 11-stellige Sendungsnummer (`XXXXXXXX-XXX` oder ohne Bindestrich) oder deinen `tracking.postlogistics.ch`-Link oben einfügst. Mit Sitz in Dintikon übernimmt Swiss Post Cargo Stückguttransporte für Geschäftskunden, die Nacht- und Tageskuriere **Swiss-Express «Innight»** und **«Tag»** sowie den **Aufstellservice** für Möbel, Haushaltsgeräte und Elektronik bis an den Verwendungsort. Du kannst direkt im Portal [apv.swisspost-cargo.com/public/trackandtrace/](https://apv.swisspost-cargo.com/public/trackandtrace/) nachsehen oder die Sendung automatisch mit Peek verfolgen.

## PostLogistics / Swiss Post Cargo Sendungsnummer: So sieht sie aus

Die Sendungsverfolgung von Swiss Post Cargo (`Smart APV Tool`) deckt Aufstellservice, Stückgut und Expresslieferungen ab und nutzt 11-stellige Barcodes oder Referenznummern (häufig acht Ziffern, Bindestrich, drei Ziffern). Mit erfundenen Ziffern:

| Eingabe | Bedeutung |
| --- | --- |
| `48291736-051` | Acht Ziffern, Bindestrich, drei Ziffern (11 Ziffern gesamt): Standardformat von PostLogistics / Swiss Post Cargo. Peek erkennt PostLogistics sofort. |
| `48291736051` | Kompakte 11-stellige Nummer ohne Bindestrich: Da reine 11-stellige Nummern zu mehreren Paketdiensten passen, fragt Peek PostLogistics (mit und ohne Bindestrich) neben weiteren Diensten ab – oder tippe auf „Ändern“ und wähle PostLogistics unter „Passt zu dieser Nummer“. |
| `https://tracking.postlogistics.ch/public/trackandtrace/48291736-051` | Älterer `tracking.postlogistics.ch`-Link: Peek wählt PostLogistics sofort aus und liest die Sendungsnummer automatisch aus. |
| `48291736-05` | Nur 10 Ziffern: zu kurz für eine 11-stellige Sendungsnummer. Prüfe Versandbestätigung oder Versandbeleg auf eine fehlende Ziffer. |

**Private Briefe und Pakete.** Laut den FAQ von Swiss Post Cargo werden Sendungsnummern regulärer Privatbriefe und -pakete dort nicht angezeigt – gibst du in Peek eine reguläre Post-Sendungsnummer ein, leitet Peek sie automatisch an die [Schweizerische Post](carrier:swiss-post) weiter.

**Wo du die Nummer findest.** Auf dem Versandbeleg, in der Versandbestätigung oder im Kundenportal. Siehe [Sendungsnummer finden](guide:find-tracking-number) und [Sendungsnummern-Formate](guide:tracking-number-formats).

## PostLogistics Statuscodes einfach erklärt

Peek fragt die öffentliche Schnittstelle von Swiss Post Cargo (`eosapi.swisspost-cargo.com`) direkt auf Englisch ab und ordnet jeden dreibuchstabigen Statuscode einer einheitlichen Phase zu:

| PostLogistics zeigt | Was das für dich bedeutet | Peek zeigt |
| --- | --- | --- |
| `Data entry POST` (`NTF`) | Sendungsdaten elektronisch an Swiss Post Cargo gemeldet; physische Ware noch nicht im Lager gescannt. | „Etikett erstellt“ |
| `Received warehouse POST` (`RFS`) | Sendung physisch im Logistikzentrum von Swiss Post Cargo eingegangen. | „Beim Paketdienst eingegangen“ |
| `Loaded for Delivery` (`SCA`) | Auf das Zustellfahrzeug für die Auslieferung verladen. | „In Zustellung“ |
| `DELIVERED SCANNED` (`POD`) / `SIGNATURE` (`SIG`) / `DEL` / `DLV` | Zugestellt und quittiert bzw. bei Übergabe gescannt (Unterschrifts- oder Fotoanhänge speichert Peek nie). | „Zugestellt“ |

**Foto-Einträge (`IMG`) und Zeiten.** Meldet das Portal einen `IMAGE`-Eintrag (`IMG`) zum exakt selben Zeitpunkt wie einen echten Scan, blendet Peek das Duplikat aus. Zeitstempel enthalten den expliziten Schweizer Zeitversatz (`Europe/Zurich`); zudem übernimmt Peek das geplante bzw. voraussichtliche Lieferdatum (`DriveAndArrive`, nur das Datum) sowie nach der Zustellung den Zustellzeitpunkt.

## Services: Swiss-Express, Stückgut und Aufstellservice

Laut [Startseite](https://www.swisspost-cargo.com/ch-de), [Häufigen Fragen](https://www.swisspost-cargo.com/ch-de/hilfe-und-kontakt/faq), [Stückgut](https://www.swisspost-cargo.com/ch-de/transport/stueckgut), [Swiss-Express «Innight»](https://www.swisspost-cargo.com/ch-en/transport/swiss-express-innight), [Swiss-Express «Tag»](https://www.swisspost-cargo.com/ch-en/transport/swiss-express-day) und [Aufstellservice](https://www.swisspost-cargo.com/ch-en/transport/installation-service) von Swiss Post Cargo:

- **Swiss-Express «Innight» (bis 7 Uhr):** Abholung Montag bis Freitag in der Schweiz, Liechtenstein, Deutschland, Österreich, Belgien, Frankreich, Italien, Luxemburg und den Niederlanden (inkl. Verzollung) mit kontaktloser Nachtzustellung Dienstag bis Samstag **vor 7 Uhr** an den vereinbarten Ablageort (rund 8.000 anonymisierte Schlüssel/Badges; max. 300 cm Länge, 400 cm Gurtmass, 250 kg pro Einheit / 400 kg pro Sendung).
- **Swiss-Express «Tag» (nächster Werktag):** Abholung abends Montag bis Freitag in Europa, Zustellung gegen Unterschrift am nächsten Werktag **bis 17 Uhr** in der ganzen Schweiz und Liechtenstein (auf Wunsch **bis 12 Uhr** im Mittelland; max. 62,5 kg pro Einheit, 300 cm Länge, 400 cm Gurtmass, Gefahrgut nach 1.000-Punkte-Regel).
- **Aufstellservice (ehemals PostLogistics):** Lieferung von Möbeln, Haushaltsgeräten (Kühlschränke, Waschmaschinen) und Elektronik **Montag bis Samstag** in der ganzen Schweiz und Liechtenstein bis direkt an den Verwendungsort (Wohnzimmer, Schlafzimmer, Keller), telefonische Vorankündigung ca. **30 Minuten vor Ankunft**, optional inklusive Auspacken, Montage, Funktionsprüfung sowie Entsorgung von Verpackung und Altgeräten.
- **Stückgut & Verzollung:** Tägliche Sammelgut-Abholung und -Auslieferung in der Schweiz und Europa (u. a. Deutschland, Frankreich, Italien, Benelux, Spanien, Portugal, Schweden; ISO 9001 / ISO 14001) mit integrierter Verzollung – siehe auch [Paket hängt beim Zoll](guide:customs).

## Lieferung verspätet, Termin ändern oder Problem melden

- **SMS von `CHPostCargo` ist echt.** In den FAQ bestätigt Swiss Post Cargo ausdrücklich, dass SMS mit Absender **`CHPostCargo`** von Swiss Post Cargo stammen, wenn ein Lieferzeitfenster bestätigt werden muss.
- **Liefertermin anpassen.** Melde dich möglichst frühzeitig über das Kontaktformular oder beim zuständigen Kundenservice, um eine Terminänderung zu prüfen.
- **Keine Updates oder als zugestellt gemeldet.** Nach der Datenmeldung (`NTF`) kann es bis zum Lagereingang (`RFS`) etwas dauern. Bei angeblich zugestellten Sendungen prüfe zuerst die Zustellinformationen und den angegebenen Ablageort (als Privatkundin oder Privatkunde frag auch im Haushalt oder in der Nachbarschaft nach) und wende dich dann als Geschäftskunde an den zuständigen Kundenservice von Swiss Post Cargo, als Privatkunde an den Kundendienst der Schweizerischen Post. Siehe [Sendungsverfolgung aktualisiert nicht](guide:tracking-not-updating), [Zugestellt aber nicht erhalten](guide:delivered-not-received), [Paket beschädigt](guide:damaged-parcel) und [Paket verloren](guide:lost-parcel).

## Kontakt und Telefonnummern von PostLogistics / Swiss Post Cargo

Swiss Post Cargo verfügt über **keine zentrale Hotline**. Laut [Hilfe und Kontakt](https://www.swisspost-cargo.com/ch-de/hilfe-und-kontakt) (Stand 28. November 2026) gelten je nach Service eigene Ansprechstellen (Montag bis Freitag, ausser Privatkunden-Hotline):

- **Aufstellservice:** `+41 (0) 58 386 74 74` (09:00–12:00 / 14:00–17:00 Uhr), `aufstellservice@post.ch`.
- **Swiss-Express Innight:** `swissexpress.innight@post.ch` (08:00–12:00 / 13:00–18:00 Uhr).
- **Swiss-Express Tag:** `swissexpress.tag@post.ch` (07:00–12:00 / 13:00–18:00 Uhr).
- **Zollabfertigung:** `+41 (0) 58 341 31 41` (06:00–20:00 Uhr), `zoll.plin@post.ch`.
- **Stückgut (nur Geschäftskunden):** `Kundenmanagement.cargo@post.ch` (07:00–12:00 / 13:00–17:00 Uhr).
- **Retouren-Management:** `returnservices@post.ch` (09:00–12:00 / 14:00–17:00 Uhr).
- **Internationale Spedition:** Pratteln `+41 (0) 61 467 15 03` (`sales.pratteln@swisspost-cargo.com`); Intermodal Chiasso `+41 (0) 91 683 67 87` (`info.chiasso@swisspost-cargo.com`), jeweils 08:00–12:00 / 13:00–17:00 Uhr.
- **Privatkunden (Briefe & Pakete, Schweizerische Post):** `+41 848 888 888` (Mo.–Fr. 07:30–18:00 Uhr, Sa. 08:00–12:00 Uhr).
- **Tracking & Anschrift:** [apv.swisspost-cargo.com/public/trackandtrace/](https://apv.swisspost-cargo.com/public/trackandtrace/) und [swisspost-cargo.com/ch-de/hilfe-und-kontakt](https://www.swisspost-cargo.com/ch-de/hilfe-und-kontakt) (Swiss Post Cargo CH AG, Lagerstrasse 12, CH-5606 Dintikon).

## PostLogistics Sendung mit Peek verfolgen

- **Sendungsnummer mit Bindestrich (`XXXXXXXX-XXX`) oder Link:** Füge deine Nummer (z. B. erfunden `48291736-051`) oder einen `tracking.postlogistics.ch/public/trackandtrace/…`-Link in [Peek](/) ein. Peek zeigt sofort „Erkannter Paketdienst“ für PostLogistics und fragt Swiss Post Cargo direkt ab.
- **Kompakte 11-stellige Nummer (`48291736051`, erfunden):** Füge sie in Peek ein; Peek zeigt „Tracking-Dienste werden geprüft…“ und fragt PostLogistics automatisch (mit und ohne Bindestrich) neben weiteren passenden Diensten ab – oder tippe auf „Ändern“ und wähle PostLogistics unter „Passt zu dieser Nummer“ (bzw. später „Paketdienst ändern“).

Peek fragt Swiss Post Cargo direkt ab und zeigt die Phase („Etikett erstellt“, „Beim Paketdienst eingegangen“, „Unterwegs“, „In Zustellung“, „Zugestellt“), den vollständigen Sendungsverlauf mit Orten und exakten Zeitstempeln sowie das geplante bzw. voraussichtliche Lieferdatum und nach der Zustellung den Zustellzeitpunkt; doppelte `IMG`-Fotoeinträge werden ausgeblendet und Unterschriftsbilder nie gespeichert. Tippe auf „Website von PostLogistics öffnen“, um die Sendung direkt auf `apv.swisspost-cargo.com` zu öffnen, oder auf „Hol dir Hilfe bei PostLogistics“ für Hilfe und Kontakt.

Solange noch keine Scans vorliegen, zeigt Peek „Warten auf PostLogistics“ und fragt weiter nach; nach zwei Tagen ohne Treffer erscheint „Sendungsnummer prüfen“. Peek prüft bis zu alle 10 Minuten, solange du die Sendung geöffnet hast oder am Zustelltag mit aktivierten Benachrichtigungen (alle 2 Minuten, solange sie heute in Zustellung ist, ab 06:00 Uhr nach Uhrzeit des Paketdienstes, solange der eigene Tracker von Swiss Post Cargo antwortet), ansonsten stündlich. Nach zwei Tagen ohne Neuigkeiten (12 Stunden, solange die Sendung noch „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ zeigt) prüft Peek stündlich, und nach sieben Tagen ohne Neuigkeiten bei „Etikett erstellt“ alle 6 Stunden. Über Tracking-Dienste allein prüft Peek stündlich, nach einem Tag ohne Neuigkeiten alle 3 Stunden und am Liefertag bis zu alle 15 Minuten. Sind die Benachrichtigungen für die Sendung aus und hat seit einer Stunde niemand Peek oder den Link zur Sendung geöffnet, prüft Peek sie alle 6 Stunden, auch wenn sie in Zustellung ist. Bleibt eine Sendung auf „Etikett erstellt“, „Beim Paketdienst eingegangen“ oder „Unterwegs“ vier Tage ohne neuen Scan, zeigt Peek das letzte Datum – etwa „Keine Aktualisierung seit Mo., 12. Okt.“ – sowie „Auf langen Flügen, beim Zoll oder übers Wochenende wird es oft still um ein Paket.“ Nach über drei Wochen ohne Neuigkeiten erscheint „Seit über drei Wochen nichts Neues. Ist das Paket noch nicht angekommen, frag beim Verkäufer nach.“ Eine Sendung, die noch auf „Etikett erstellt“ steht, bekommt keinen der beiden Hinweise: Peek schreibt „Der Absender hat es noch nicht an PostLogistics übergeben.“

Für Benachrichtigungen wählst du „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“. Peek zeigt ausschließlich den Sendungsstatus und kann keine Lieferzeitfenster ändern oder Montageleistungen buchen.

## Fragen zur PostLogistics Sendungsverfolgung

### Ist PostLogistics dasselbe wie Swiss Post Cargo?

Ja – **PostLogistics** tritt heute unter dem Namen **Swiss Post Cargo** (`Swiss Post Cargo CH AG`, Teil der Schweizerischen Post) auf. Die Sendungsverfolgung ist von `postlogistics.ch` auf [apv.swisspost-cargo.com/public/trackandtrace/](https://apv.swisspost-cargo.com/public/trackandtrace/) umgezogen.

### Welche Sendungen lassen sich bei PostLogistics / Swiss Post Cargo verfolgen?

Die Sendungsverfolgung gilt für den **Aufstellservice**, **Stückgut** und **Swiss-Express** («Innight» und «Tag»). Reguläre private Briefe und Pakete werden bei der [Schweizerischen Post](carrier:swiss-post) verfolgt.

### Ist eine SMS von `CHPostCargo` zur Terminbestätigung echt?

Ja – Swiss Post Cargo bestätigt in den offiziellen FAQ, dass SMS von **`CHPostCargo`** echt sind und versendet werden, wenn ein Lieferzeitfenster bestätigt werden muss.

### Liefert der Swiss Post Cargo Aufstellservice auch samstags?

Ja – der **Aufstellservice** liefert **Montag bis Samstag** in der gesamten Schweiz und im Fürstentum Liechtenstein bis an den gewünschten Verwendungsort und kündigt sich rund 30 Minuten vor Ankunft an.

### Wie erreiche ich PostLogistics / Swiss Post Cargo?

Es gibt keine zentrale Telefonnummer; alle Fachbereiche stehen unter [swisspost-cargo.com/ch-de/hilfe-und-kontakt](https://www.swisspost-cargo.com/ch-de/hilfe-und-kontakt) – etwa Aufstellservice `+41 (0) 58 386 74 74` (`aufstellservice@post.ch`), Zollabfertigung `+41 (0) 58 341 31 41`, oder die Privatkunden-Hotline der Schweizerischen Post unter `+41 848 888 888`.

:::sources
- [Swiss Post Cargo: Startseite & Sendungsverfolgung (DE / EN)](https://www.swisspost-cargo.com/ch-de) – Swiss Post Cargo Holding AG / Swiss Post Cargo CH AG (Lagerstrasse 12, CH-5606 Dintikon), `apv.swisspost-cargo.com/public/trackandtrace/`
- [Swiss Post Cargo: Häufige Fragen (DE / EN)](https://www.swisspost-cargo.com/ch-de/hilfe-und-kontakt/faq) – Sendungsverfolgung für Aufstellservice, Stückgut & Express, keine zentrale Hotline, echte `CHPostCargo`-SMS, Terminänderung, Vorgehen bei als zugestellt gemeldeten Sendungen für Geschäfts- und Privatkunden, Privatpakete bei Schweizerischer Post
- [Swiss Post Cargo: Stückgut, Swiss-Express «Innight»/«Tag» & Aufstellservice](https://www.swisspost-cargo.com/ch-de/transport/stueckgut) – ehemals PostLogistics, Innight bis 7 Uhr Di.–Sa. (250/400 kg, ~8.000 Schlüssel), Tag bis 17/12 Uhr (62,5 kg, 1.000-Punkte-Regel), Aufstellservice Mo.–Sa. mit 30-Min.-Avis
- [Swiss Post Cargo: Hilfe und Kontakt (DE / EN)](https://www.swisspost-cargo.com/ch-de/hilfe-und-kontakt) – direkte Nummern, Zeiten und E-Mails für Aufstellservice, Innight, Tag, Zoll, Retouren, Stückgut, Spedition Pratteln/Chiasso und Post-Privatkunden `+41 848 888 888`
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^\d{8}-\d{3}$` (hoch) & `^\d{11}$` (kompakt), Link-Regel `tracking.postlogistics.ch/public/trackandtrace/`, Direktadapter `eosapi.swisspost-cargo.com`, `Type 3`-Weiterleitung an Swiss Post, Codes `NTF`/`RFS`/`SCA`/`DEL`/`DLV`/`POD`/`SIG`/`IMG` und `DriveAndArrive`-Lieferdatum
:::
