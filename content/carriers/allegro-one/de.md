---
title: Allegro One Sendungsverfolgung: One Box, Punkt & Kurier
description: Allegro-One-Paket verfolgen: wie die Sendungsnummer aussieht, was die Status bedeuten, Abholung an One Box und One Punkt, Fristen, Reklamation und Kontakt.
slug: allegro-one-sendungsverfolgung
published: 2026-11-21
updated: 2026-12-25
---

Allegro One ist das eigene Zustellnetz des polnischen Marktplatzes Allegro (Allegro sp. z o.o. mit Sitz in Poznań): Paketautomaten Allegro One Box, Abholstellen Allegro One Punkt und Haustürzustellung Allegro One Kurier, gebündelt in Allegro Delivery innerhalb Polens. Du verfolgst dein Paket auf allegro.pl oder in der Allegro-App unter *Moje przesyłki* (Meine Sendungen), auf der Tracking-Seite von Allegro Delivery oder indem du die Nummer oben einfügst. Sie steht in den Kaufdetails, in der App und in der Versandmail von Allegro.

## Wo du deine Allegro-One-Sendungsnummer findest

Allegro zeigt Paketdienst, Nummer und Status an drei Stellen:

- ***Moje przesyłki*** auf allegro.pl oder in der App, von der Versandvorbereitung bis zur Übergabe.
- ***Moje zakupy*** (Meine Käufe), in den Bestelldetails.
- **In der E-Mail**, sobald der Verkäufer die Nummer hinterlegt.

Diese Formate kann Peek bei Allegro One verfolgen (erfundene Zeichen):

| Format (erfunden) | Was es ist |
| --- | --- |
| `A0K4829105` | Allegro One: `A0` und 8 Buchstaben oder Ziffern (10 Zeichen). |
| `AD0K4829105736491` | Allegro Delivery: `AD0` und 14 Ziffern oder Konsonanten (17 Zeichen), ebenfalls Allegro One zugeordnet. |
| `ADK4829105` | Früheres Allegro-Delivery-Format, noch auf manchen Rücksendungen: `AD` und 8 Buchstaben oder Ziffern. |
| `ALE482910573649` | Älteres Allegro-One-Format: `ALE` und 12 Ziffern. |

`AD` mit 12 Ziffern bezeichnet einen Kurier-Abholauftrag beim Verkäufer, kein Paket. Noch keine Nummer sichtbar? Der Verkäufer trägt sie nach, sofern Allegro sie nicht automatisch von einem angebundenen Paketdienst erhält. Mehr unter [Sendungsnummer finden](guide:find-tracking-number).

In Allegro Delivery befördern auch Partner die Sendungen: DPD beliefert Allegro One Punkt; DPD, DHL und ORLEN Paczka beliefern Allegro One Box, ergänzt um Allegro DPD, Allegro DHL und Allegro ORLEN Paczka. Alle tragen eine Allegro-Nummer und werden bei Allegro mit denselben Statusmeldungen verfolgt. Versendet ein Verkäufer außerhalb von Allegro Delivery über seinen eigenen Vertrag mit [InPost](carrier:inpost), DPD Polska, ORLEN Paczka, DHL oder Poczta Polska, trägt das Paket deren Nummer und wird dort verfolgt. Nicht angebundene Dienste verfolgst du direkt beim jeweiligen Anbieter.

## Allegro One Statusmeldungen erklärt

Allegros Tracking liefert Scans auf Polnisch oder Englisch. Auf Deutsch liest Peek die englischen Meldungen:

| Allegro One meldet | Bedeutung für dich | Stufe in Peek |
| --- | --- | --- |
| `Parcel has been prepared by the sender` | Etikett erstellt; Allegro One hat das Paket noch nicht. | „Etikett erstellt“ |
| `Parcel has been dispatched` | Paket aufgegeben (`Parcel has been dispatched at point` im Punkt, `Parcel has been picked up by the courier` beim Kurier). | „Beim Paketdienst eingegangen“ |
| `Parcel has been accepted at the sorting center` | Im Sortierzentrum (`Dispatched from sorting center` beim Weitertransport). | „Unterwegs“ |
| `Parcel has been dispatched to its destination point` | Unterwegs zum Automaten, Punkt oder Zustelldepot deiner Region. | „Unterwegs“ |
| `Parcel has been released for delivery` | Auf Zustelltour, auch vor der Einlage in eine One Box. | „In Zustellung“ |
| `No space in the parcel locker` | Automat voll: Fehlversuch, der Kurier nimmt das Paket wieder mit. | „Zustellversuch“ |
| `Notice` | Niemand angetroffen; Benachrichtigung (*Awizo*) hinterlassen. | „Zustellversuch“ |
| `Parcel is awaiting pick-up` | Abholbereit in der One Box oder im One Punkt. | „Abholbereit“ |
| `Parcel is awaiting pick-up — pick-up deadline is about to expire` | Abholfrist läuft bald ab (`Time for pick-up has been extended` bei Verlängerung). | „Abholbereit“ |
| `Time for parcel pick-up has expired` | Nicht rechtzeitig abgeholt; Rücksendung an den Verkäufer. | „Handlungsbedarf“ |
| `Parcel has been returned to the sender` | Geht an den Verkäufer zurück; trotz des Wortlauts ist es dort noch nicht angekommen. | Auf dem Rückweg zum Absender |
| `Parcel has been delivered` | Zugestellt oder von dir an One Box bzw. One Punkt abgeholt. | „Zugestellt“ |

Einen separaten Abhol-Status gibt es nicht: Auch nach deiner Abholung am Automaten steht dort `Parcel has been delivered`. `Parcel may be delivered with delay` und `Parcel delivery time has been arranged with the recipient` sind bloße Hinweise („Unterwegs“), `Parcel has been redirected to a different point` bestätigt deine eigene Umleitung, und selbst nach `No parcel` oder `Parcel has been lost` können spätere Scans das Paket wiederfinden.

## Zustellung in Polen: One Box, One Punkt und One Kurier

Allegro Delivery liefert ausschließlich innerhalb Polens für über Allegro gekaufte Waren.

**Laufzeiten und Maße.** Beim Kurierdienst *Next Day* (*Dostawa jutro*) stellt Allegro am nächsten Werktag oder Samstag, der kein Feiertag ist, nach Versand zu (garantiert binnen 3 Werktagen). Ausgewählte Verkäufer bieten in derselben Stadt wie ihr Lager *Same Day* (*Dostawa Dzisiaj*) an eine One Box mit Abholung am selben Tag zwischen 16:00 und 22:00 Uhr an (garantiert 2 Werktage). Für One Box und One Punkt gelten bis zu 20 kg (real oder Volumengewicht) und 64 × 41 × 38 cm (DPD-Pickup-Automat: 59 × 41 × 38 cm); für One Kurier 31,5 kg, 120 cm längste Seite und 220 cm Summe der drei Seiten.

**Abholung.** Bei Ankunft im Automaten oder Punkt informiert dich Allegro oder der Partner per E-Mail, SMS oder App-Mitteilung über Ort und Frist. An der **One Box** nutzt du den Abholcode (allein oder mit Telefonnummer), den QR-Code aus SMS/E-Mail oder die Allegro-App. Im **One Punkt** nennst du Paketnummer und Abholcode (bei technischen Störungen deinen Ausweis).

**Lagerfristen.** Laut Allegro-Hilfe wartet das Paket in der One Box 2 Kalendertage (48 Stunden) und im One Punkt 2 Werktage (laut Bedingungen 48 Stunden ohne Sonntage und gesetzliche Feiertage in Abholstellen; 3 Werktage bei ORLEN Paczka, 2 Werktage bei DHL und DPD). Ausgewählte Automaten und Punkte erlauben eine Verlängerung. Danach geht das Paket zurück an den Verkäufer. Siehe [Paket nicht abgeholt](guide:uncollected-parcel).

**Voller Automat.** Allegro darf auf einen Ersatzautomaten im Umkreis von 3 km Luftlinie (6 km auf dem Land) ausweichen: Dort liegt das Paket bis zu 24 Stunden, bevor es für 48 Stunden in den gewählten Automaten umgelagert wird.

**One Kurier, Umleitung und Nachnahme.** One Kurier liefert in ausgewählten Städten bis an die Tür. Passt die Größe, kannst du ein Kurierpaket (außer Nachnahme) einmalig bis zum Zustellbeginn in der App oder auf allegro.pl an einen teilnehmenden Automaten oder Punkt derselben Niederlassung umleiten (+1 Werktag). Ist niemand da (*Awizo*, `Notice`), holst du es binnen 48 Stunden am genannten Ort ab oder buchst eine kostenpflichtige Zweitzustellung. Nachnahme (*Pobranie*, +4,99 PLN, maximal 6.000 PLN) zahlst du bar, per BLIK oder mit Karte (VISA, MasterCard, Maestro), vorbehaltlich technischer Beschränkung auf Bargeld. Siehe [Paket verpasst](guide:missed-delivery).

## Paket verspätet, verloren oder beschädigt

**Keine Updates.** Prüfe *Moje przesyłki*; fehlt die Nummer, frag den Verkäufer und lies [Sendungsverfolgung aktualisiert sich nicht](guide:tracking-not-updating).

**Verkäufer hilft nicht.** Seit 28. Oktober 2026 meldest du ab einer Stunde bis zwei Jahre nach Zahlung ein *problem z zakupem* in den Allegro-Nachrichten (auf Allegro Lokalnie und bei *Magazyn Allegro* weiterhin eine *Dyskusja*). Der Verkäufer hat 24 Stunden für die erste Antwort (ohne Wochenenden und Feiertage) und 7 Tage bei Verspätung, Verlust oder fehlendem Artikel. Über *Pomoc Allegro* schaltest du Allegro ein; bleibt der Fall nach 7 Tagen offen, schlägt Allegro den Käuferschutz *Allegro Ochrona Kupujących* vor.

**Zugestellt, aber nicht erhalten.** Frag Haushalt, Nachbarn oder Empfang und lies [zugestellt, aber nicht erhalten](guide:delivered-not-received).

**Reklamation.** Allegro nimmt Zustellreklamationen als Betreiber von Allegro Delivery elektronisch (über das Konto oder nach Bestätigung der Paketdaten) sowie nach polnischem Postrecht entgegen. Nach 30 Tagen ohne Zustellung oder Abholbenachrichtigung gilt das Paket als verloren. Empfänger dürfen reklamieren, wenn das Paket zugestellt wurde oder der Absender den Anspruch abtritt. Bei äußeren Schäden bei der Annahme ein Schadensprotokoll (*Protokół szkody*) aufnehmen lassen oder den Schaden schriftlich festhalten; verdeckte Schäden binnen 7 Tagen nach Annahme melden, sonst bis 12 Monate ab Versand. Antwort meist in 7 Tagen, spätestens in 30 Tagen (14 Tage Einspruchsfrist; Schlichtung beim UKE-Präsidenten). Siehe [Paket verloren](guide:lost-parcel) und [Paket beschädigt](guide:damaged-parcel).

## Allegro One Kontakt

Den Kundenservice für Allegro Delivery führt Allegro:

- **Reklamation:** direkt bei Allegro, wie oben beschrieben.
- **One Box öffnet nicht:** technische Hotline laut Nummer am Automaten anrufen.
- **Verspätung:** *problem z zakupem* beim Verkäufer öffnen und bei Bedarf *Pomoc Allegro* nutzen.

## Allegro One mit Peek verfolgen

[Peek](/) erkennt Allegro One sofort bei `A0` oder `AD` plus 8 Zeichen und beim 17-stelligen `AD0`-Format (sowie allegro.pl-Links mit `?numer=`), ohne Postleitzahl oder Konto. Für `ALE` mit 12 Ziffern tippst du auf „Ändern“ (bzw. „Paketdienst ändern“) und wählst Allegro One unter „Alle Paketdienste“; bei fremden Formen (wie `AD` + 12 Ziffern) zeigt Peek „vergibt keine Nummern wie diese“.

Peek liest auf Deutsch die englischen Meldungen von Allegro und rechnet jeden UTC-Zeitstempel in deine Zeitzone um; auf peektracker.com sowie in der iPhone- und Android-App endet der Verlauf mit „Uhrzeiten in deiner Zeitzone:“ und dem Zonennamen. Orte, Automatenname, Lieferprognose, Gewicht, Absender oder Partner liefert Allegro nicht, daher bleibt die Karte leer. Ohne Verlauf zeigt Peek „Warten auf Allegro One“ und weist nach zwei Tagen ohne Antwort darauf hin, dass die Nummer unbekannt ist und es bei einem Paket aus dem Ausland Tage dauern kann, bis es auftaucht. In einem Peek-Konto wird die Nummer danach nur noch 3 und 7 Tage nach dem Hinzufügen erneut geprüft und nach 14 Tagen gar nicht mehr, es sei denn, das Paket wird manuell aktualisiert oder sein Link geöffnet.

Solange du das Paket geöffnet hast oder am Liefertag Mitteilungen aktiv sind, prüft Peek bis zu alle 10 Minuten und am Zustelltag ab 6:00 Uhr Warschauer Zeit bis zu alle 2 Minuten, solange Allegro direkt antwortet; sonst sowie nach zwei Tagen Ruhe (12 Std. bei „Etikett erstellt“ oder „Beim Paketdienst eingegangen“) stündlich, und bei „Etikett erstellt“ nach sieben Tagen ohne Neuigkeiten alle 6 Stunden. Am Zustelltag prüft Peek nach einigen Stunden ohne Neuigkeiten wieder seltener. Über Tracking-Dienste prüft Peek stündlich (alle 3 Std. nach einem ruhigen Tag) und am Zustelltag bis zu alle 15 Minuten bei geöffnetem Paket oder aktiven Mitteilungen. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist. Mitteilungen gibt es für „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“.

## Fragen zur Allegro One Sendungsverfolgung

### Was ist eine Allegro One Box?

Der Paketautomat von Allegro in Polen, neben One Punkt und One Kurier Teil von Allegro One. Im Rahmen von Allegro Delivery stellen dort Allegro One, DPD, DHL und ORLEN Paczka zu.

### Wie lange wartet ein Paket in der Allegro One Box?

2 Kalendertage (48 Stunden), an ausgewählten Automaten verlängerbar; im One Punkt 2 Werktage. Danach geht es zurück an den Verkäufer.

### Was kostet die Lieferung mit Allegro One?

Den Preis bestimmt der Verkäufer im Angebot (auch 0 PLN). Mit Allegro Smart! zu den aktuellen Bedingungen ist der Versand ab 49,90 PLN Bestellwert bei einem Verkäufer kostenlos.

### Welche Höchstmaße gelten für die Allegro One Box?

Bis 20 kg und 64 × 41 × 38 cm für One Box und One Punkt; bis 31,5 kg, 120 cm Länge und 220 cm Gesamtmaß bei One Kurier.

:::sources
- [Allegro: The Allegro Delivery program — information for sellers](https://help.allegro.com/en/sell/a/the-allegro-delivery-program-information-for-sellers-MR7exl1wYS4) – Optionen, Partner, Same Day (16:00–22:00), Maße, Nachnahme, Lagerfristen, Reklamationen und Automaten-Hotline
- [Allegro: Program dostaw Allegro Delivery – informacje dla sprzedających](https://help.allegro.com/pl/sell/a/program-dostaw-allegro-delivery-informacje-dla-sprzedajacych-9gzevkzEGs1) – polnische Programmübersicht und 0-PLN-Versand
- [Allegro: How to correctly dispatch parcels with orders](https://help.allegro.com/en/sell/a/how-to-correctly-dispatch-parcels-with-orders-a-guide-for-sellers-GRv326wwXF1) – Anzeige für Käufer, automatische Nummern und nicht integrierte Dienste
- [Allegro: Regulamin Allegro](https://policies.allegro.com/doc/f86a1a793dc4f5bc4b695b0ff0d54d974badab4169f5aaaddad89585c2c90690) – Versandmail mit Paketdienst und Sendungsnummer
- [Allegro: Regulamin usługi Allegro Delivery](https://policies.allegro.com/doc/e5cf7a904b3b08d908db62830a8bdac17b22cf354baf748e7853adff00fea84c) – Allegro sp. z o.o., Zustellgebiet Polen, Next Day / Same Day, Abholung, Ersatzautomat, Umleitung, Awizo, Schadensprotokoll, Verlust nach 30 Tagen, Reklamation und UKE
- [Allegro: How to solve problems with purchases in the Messages tab](https://help.allegro.com/en/sell/a/how-to-solve-problems-with-purchases-in-the-messages-tab-in-the-sales-center-or-in-the-message-center-Bv0zrVqDVIX) – Kaufprobleme seit 28. Oktober 2026, Fristen 24 Std. / 7 Tage und Käuferschutz
- [Allegro: Jak rozwiązywać problemy z zakupem w zakładce Wiadomości](https://help.allegro.com/pl/sell/a/jak-rozwiazywac-problemy-z-zakupem-w-zakladce-wiadomosci-w-sales-center-lub-w-centrum-wiadomosci-x5ZVrvzXPuP) – Schaltfläche Pomoc Allegro
- [Allegro: We changed the Allegro Smart! Terms & Conditions for buyers](https://help.allegro.com/en/sell/a/we-changed-the-allegro-smart-terms-conditions-for-buyers-wwkzRYxRdio) – Gratisversand ab 49,90 PLN bei einem Verkäufer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Nummernformen, Statusmeldungen und Anzeige in Peek
:::
