---
title: Stone3PL Sendungsverfolgung: Nummern, Status & Kontakt
description: Stone3PL Paket aus China verfolgen: Wie die S-Nummer aussieht, was jeder Status bedeutet, wer in deinem Land zustellt und wie du Stone3PL erreichst.
slug: stone3pl-sendungsverfolgung
published: 2026-11-22
updated: 2026-11-22
---

Stone3PL ist ein Logistikunternehmen mit Sitz in Shenzhen, China, und Teil der Stone Group. Das Unternehmen versendet Waren für Online-Händler und Geschäftskunden aus China in alle Welt und arbeitet dafür mit anderen Logistikpartnern zusammen. Hat ein Shop deine Bestellung über Stone3PL verschickt, prüfe die Nummer auf [der englischsprachigen Tracking-Seite von Stone3PL](https://stone3pl.com/?route=services/track) oder füge sie oben ins Feld ein. Die Nummer bekommst du vom Verkäufer mit den Versanddaten deiner Bestellung.

## Stone3PL Sendungsnummer: wie sie aussieht

Stone3PL veröffentlicht kein offizielles Nummernformat. Peek ordnet Stone3PL eine Form zu: den Buchstaben `S` gefolgt von 18 Ziffern. Beide Beispiele unten sind erfunden:

| Nummer (erfunden) | Was es ist |
| --- | --- |
| `S482917365428193642` | `S` und 18 Ziffern. Bei Nummern dieser Form fragt Peek bei Stone3PL nach. Die Form allein beweist noch nicht, dass das Paket bei Stone3PL liegt. |
| `S48291736542819364` | Nur 17 Ziffern: nicht das Format, das Peek mit Stone3PL verknüpft. Prüfe, ob eine Ziffer fehlt, oder füge sie trotzdem ein. |

In Peek spielen Kleinbuchstaben, Leerzeichen und Bindestriche keine Rolle. Der Tracker von Stone3PL nimmt bis zu 40 Nummern auf einmal an, eine pro Zeile; er behält nur Buchstaben, Ziffern und Bindestriche und wandelt Kleinbuchstaben in Großbuchstaben um.

**Wo sie steht.** In der Versandmail des Verkäufers oder auf deiner Bestellseite. Fehlt sie dort, siehe [Sendungsnummer finden](guide:find-tracking-number).

**Weitere Nummern.** Die Tracking-Seite von Stone3PL nennt die Unternehmen, deren Sendungen sie mitverfolgt, darunter DHL Express, UPS, USPS, China Post und China EMS (ePacket). Das Ergebnis kann außerdem den Zustelldienst in deinem Land samt dessen eigener Nummer nennen, die du auch direkt auf dessen Website verfolgen kannst.

## Stone3PL Tracking-Status erklärt

Die Tracking-Zeilen von Stone3PL sind auf Englisch, mit Datum und Uhrzeit, aber ohne Ortsangabe. Auf der Ergebnisseite stehen zuerst die Zeilen aus dem Zielland, darunter die vom Beginn der Reise. Diese Einträge kennt Peek:

| Stone3PL schreibt | Was das für dich bedeutet | Peek zeigt |
| --- | --- | --- |
| `Order Submited.` | Der Verkäufer hat den Auftrag an Stone3PL übermittelt. Stone3PL hat das Paket womöglich noch nicht. Die Schreibweise stammt von Stone3PL. | „Etikett erstellt“ |
| `Shipment information received` | Stone3PL liegen die Sendungsdaten vor. | „Etikett erstellt“ |
| `Processing information input` | Stone3PL erfasst die Daten des Pakets. | „Etikett erstellt“, nach `Pickup Scan` „Unterwegs“ |
| `Pickup Scan` | Das Paket wurde abgeholt und gescannt. Es ist jetzt unterwegs. | „Beim Paketdienst eingegangen“ |
| `facility - Outbound` | Das Paket hat ein Lager oder Sortierzentrum verlassen. | „Unterwegs“ |
| `Arrived at domestic terminal station` | An einem Terminal eingetroffen. Die Zeile nennt kein Land. | „Unterwegs“ |
| `Port of departure` | Am Abgangshafen oder -flughafen vor dem Abflug bzw. der Abfahrt. | „Unterwegs“ |
| `International shipment release - Export` | Vom Ausfuhrzoll freigegeben, es geht weiter. | „Unterwegs“ |
| `Port of departure - Departure` | Hat den Abgangshafen oder -flughafen verlassen. | „Unterwegs“ |
| `Port of destination - Arrival` | An einem Hafen oder Flughafen im Zielland angekommen. | „Unterwegs“ |
| `International shipment release - Import` | Vom Einfuhrzoll freigegeben, Weitertransport läuft. | „Unterwegs“ |
| `Pick up by local carrier at destination port` | Der Zustelldienst in deinem Land hat das Paket am Hafen oder Flughafen übernommen. Du musst nichts abholen. | „Unterwegs“ |
| `Batch delivery to carrier` | Stone3PL hat das Paket gesammelt mit anderen Sendungen an den Zustelldienst übergeben. | „Unterwegs“ |

Zeilen aus dem Zielland können andere Formulierungen nutzen. Peek erkennt gebräuchliche Begriffe wie Zustellung oder Zoll. Eine Zeile, die Peek nicht zuordnen kann, bleibt im Verlauf stehen, und der Status bleibt auf dem zuletzt verstandenen Schritt.

**Gesamtstatus.** Der Tracker von Stone3PL vergibt zudem einen übergeordneten Status. Bedeutet dieser abholbereit, zugestellt oder ein Problem, zeigt Peek „Abholbereit“, „Zugestellt“ oder „Handlungsbedarf“, selbst wenn noch keine einzelne Zeile dies nennt.

**Uhrzeiten.** Stone3PL liefert Uhrzeiten ohne Zeitzone. Peek datiert die Zeilen vom Beginn der Reise auf chinesische Zeit (UTC+8), die Zeilen aus dem Zielland und `International shipment release - Import` auf die Zeit dieses Landes (bei mehreren Zeitzonen auf eine davon), und rechnet sie in deine Geräte-Zeitzone um („Uhrzeiten in deiner Zeitzone:“).

## Wer Stone3PL-Pakete zustellt

Stone3PL gibt an, mit weltweit etablierten Logistikpartnern zusammenzuarbeiten, und betreibt Lager in den Regionen NORAM, APAC und EMEA (Nordamerika, Asien-Pazifik sowie Europa, Naher Osten und Afrika).

Auf den Seiten steht nicht, welcher Paketdienst in welchem Land zustellt: Schau auf der Ergebnisseite von Stone3PL nach dem Zustelldienst und seiner Nummer. Zustellversuche, Benachrichtigungskarten und Abholstellen richten sich nach den Regeln dieses Dienstes. Siehe [verpasste Zustellung](guide:missed-delivery).

**Zoll und Abgaben.** Stone3PL bietet Händlern DDP-Versand (Delivered Duty Paid) mit DDP-Zollabfertigung an. Nur der Verkäufer kann dir sagen, ob deine Bestellung so verschickt wurde.

**In der EU (etwa in Irland).** Online-Bestellungen von außerhalb der EU unterliegen seit dem 1. Juli 2026 einem Zoll von 3 € pro Artikel bei Sendungen bis 150 € Warenwert. Seit dem 1. November 2026 fällt zudem unabhängig vom Wert eine EU-Bearbeitungsgebühr von 2 € pro Artikel an. Ein Artikel umfasst Waren mit gleicher Zolltarifnummer, Beschreibung und, sofern erforderlich, Herkunft. Die Seiten von Stone3PL erklären nicht, wie diese Abgaben bezahlt werden. Im Vereinigten Königreich, in den USA, Kanada oder Australien gelten die jeweiligen Landesregeln: siehe [Paket beim Zoll](guide:customs).

## Stone3PL Paket aktualisiert sich nicht, verloren oder zurück

Stone3PL arbeitet für versendende Unternehmen und bietet keine Hilfeseiten für Empfänger. Wende dich bei Verspätung, Verlust, Beschädigung oder Rücksendung deshalb zuerst an den Verkäufer.

**Noch nichts sichtbar.** Peek prüft weiter. Es zeigt „Warten auf Stone3PL“, wenn du Stone3PL gewählt hast, und „Noch kein Sendungsverlauf“, wenn beim Hinzufügen kein Paketdienst benannt war. Nach zwei Tagen ohne Eintrag markiert Peek ein ohne Paketdienst hinzugefügtes Paket mit „Warten auf das erste Update des Paketdienstes“: Prüfe die Nummer beim Verkäufer. Hast du Stone3PL gewählt und kennt Stone3PL die Nummer nach zwei Tagen noch immer nicht, ohne dass eine andere Quelle antwortet, weist Peek darauf hin und ergänzt, dass es bei einem Paket aus dem Ausland Tage dauern kann, bis es auftaucht. In einem Peek-Konto wird die Nummer danach nur noch 3 und 7 Tage nach dem Hinzufügen erneut geprüft und nach 14 Tagen gar nicht mehr, es sei denn, das Paket wird manuell aktualisiert oder sein Link geöffnet.

**Nur `Order Submited.` oder `Shipment information received`.** Stone3PL hat die Auftragsdaten, das Paket aber möglicherweise noch nicht. Tut sich mehrere Tage nichts, frag den Verkäufer, ob es übergeben wurde.

**Seit Tagen kein Update.** Bleibt ein Paket auf „Etikett erstellt“, „Beim Paketdienst eingegangen“ oder „Unterwegs“ vier Tage ohne neue Zeile, zeigt Peek das Datum des letzten Scans („Keine Aktualisierung seit …“) und den Hinweis „Auf langen Flügen, beim Zoll oder übers Wochenende wird es oft still um ein Paket.“ samt dem Link „Hol dir Hilfe bei Stone3PL“ zur Kontaktseite. Siehe [warum die Sendungsverfolgung stoppt](guide:tracking-not-updating) und [Pakete aus China verfolgen](guide:tracking-from-china).

**„Handlungsbedarf“.** Stone3PL hat eine Störung vermerkt. Lies die neueste Zeile und frag den Verkäufer, wie es weitergeht.

**Zugestellt, aber nicht da.** Schau rund ums Haus und frag Nachbarn, dann informiere den Verkäufer. Siehe [Paket zugestellt, aber nicht erhalten](guide:delivered-not-received).

**Verloren, beschädigt oder zurückgesendet.** Die Website von Stone3PL enthält keine Angaben zu Reklamationen oder Rücksendungen für Empfänger; die Startseite bietet Händlern einen Rücksende- und Neuversand-Service an. Bitte den Verkäufer um Erstattung oder Ersatz. Siehe [Paket verloren](guide:lost-parcel), [beschädigte Pakete](guide:damaged-parcel) und [zurück an Absender](guide:returned-to-sender).

**Zahlungsaufforderung per Nachricht.** Bevor du eine Gebühr bezahlst, die per SMS oder E-Mail verlangt wird, lies [Betrugs-SMS zu Paketlieferungen](guide:delivery-scam-texts).

## Stone3PL Kontakt

Laut [Kontaktseite von Stone3PL](https://stone3pl.com/index.php?route=services/contact_us) für die Zentrale in Shenzhen („STONE3PL Marketing Dpt“):

- **E-Mail:** support@stone3pl.com. Auch die Datenschutzerklärung nennt diese Adresse.
- **Telefon:** 86-0755-81466633, eine Rufnummer in Shenzhen, China. Öffnungszeiten oder unterstützte Sprachen nennt Stone3PL nicht.
- **Adresse:** Ground Floor, Building C5, Xin'an Industry Co., No.2 Industrial Zone, Gushu 2nd Rd., Baoan, Shenzhen, Guangdong Province, China.

Bei Fragen zu deiner Bestellung wende dich zuerst an den Verkäufer: Er hat Stone3PL beauftragt, nicht du.

## Ein Stone3PL-Paket mit Peek verfolgen

[Peek](/) verfolgt Stone3PL-Pakete, kann eine Nummer aber nicht allein an ihrer Form eindeutig Stone3PL zuordnen. Fügst du eine Nummer aus `S` und 18 Ziffern ein, zeigt Peek „Tracking-Dienste werden geprüft…“, während es bei Stone3PL nachfragt. Kennt Stone3PL das Paket, erscheint „Stone3PL hat dieses Paket.“ und Peek verfolgt es dort weiter. Ein Link zum Stone3PL-Tracker mit einer Nummer hinter `nums=` benennt Stone3PL sofort („Erkannter Paketdienst“).

Jede andere Nummer kannst du ebenfalls einfügen: Peek verfolgt über 5500 Paketdienste. Passt eine Form nur schwach zu bestimmten Diensten, zeigt Peek „Tracking-Dienste werden geprüft…“, während es dort nachfragt; eine Nummer ohne bekannte Form wird nach dem Hinzufügen gesucht. Nennt Peek keinen Paketdienst, tippe auf „Ändern“ und wähle Stone3PL unter „Alle Paketdienste“, oder nutze „Paketdienst ändern“ bei einem bereits gespeicherten Paket.

Peek liest Gesamtstatus, jede Zeile samt Uhrzeit, Abgangs- und Zielland, Versandart sowie den Zustelldienst und dessen Nummer, sofern angegeben. Telefonnummern entfernt Peek. Einen voraussichtlichen Liefertermin, Gewicht, Scan-Orte oder einen Zustellnachweis liefert Stone3PL nicht.

Nennt Stone3PL den Zustelldienst samt Nummer, fragt Peek bei diesem nach. Bei einer internationalen Postnummer (zwei Buchstaben, neun Ziffern, zwei Buchstaben) ohne genannten Dienst fragt Peek die Post des Ziellands an — etwa [USPS](carrier:usps) in den USA, [Royal Mail](carrier:royal-mail) im Vereinigten Königreich, An Post in Irland, [Canada Post](carrier:canada-post) oder [Australia Post](carrier:australia-post). Bei einer anderen Nummer fragt Peek den einzigen Paketdienst an, zu dem diese Form eindeutig gehört, sofern es einen gibt. Sobald dieser Paketdienst einen mindestens so aktuellen Scan wie Stone3PL zeigt, folgt Peek dem Paket dort und behält Stone3PLs Verlauf bei. Ein von Stone3PL genannter Zustelldienst erscheint sogar schon vorher („Zustellung durch USPS“ zum Beispiel); liegt dort erst die Ankündigung ohne eigenen Scan vor, zeigt das Paket „Bei … angekündigt, noch nicht eingetroffen“. Ohne passenden Anschlussdienst bleibt Peek beim Tracking von Stone3PL.

Solange du das Paket in Peek geöffnet hast — oder am Zustelltag mit aktivierten Benachrichtigungen — prüft Peek direkt bei Stone3PL bis zu alle 10 Minuten, und ab 6:00 Uhr Zeit des Ziellands am Tag, an dem das Paket in Zustellung geht, bis zu alle 2 Minuten, solange Stone3PLs eigener Tracker antwortet (über Tracking-Dienste allein stündlich, nach einem Tag ohne Neuigkeiten alle 3 Stunden und an diesem Tag bis zu alle 15 Minuten); sonst, sowie nach zwei Tagen ohne Neuigkeiten (12 Stunden, solange das Paket auf „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ steht), prüft Peek stündlich; nach sieben Tagen ohne Neuigkeiten auf „Etikett erstellt“ alle 6 Stunden. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist. Übernimmt ein anderer Paketdienst die Zustellung, folgt Peek dem Abfragetakt dieses Zustelldienstes. Du kannst Benachrichtigungen für „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“ aktivieren. Stone3PL oder den Verkäufer kann Peek nicht für dich kontaktieren.

## Fragen zur Stone3PL Sendungsverfolgung

### Ist Stone3PL seriös?

Stone3PL gibt an, Teil der Stone Group mit Sitz in Shenzhen zu sein, über mehr als 10 Jahre Erfahrung und über 8.000 Vertragskunden zu verfügen, und veröffentlicht Adresse, Telefonnummer und E-Mail. Da das Unternehmen für Händler arbeitet, gehen Fragen zur Bestellung an den Shop.

### Wo kann ich ein Stone3PL-Paket verfolgen?

Auf [der Tracking-Seite von Stone3PL](https://stone3pl.com/?route=services/track) oder in Peek. Nennt das Ergebnis von Stone3PL den Zustelldienst in deinem Land, kannst du dessen Nummer auch direkt auf seiner Website verfolgen.

### Was bedeutet „Pick up by local carrier at destination port“?

Der Zustelldienst in deinem Land hat das Paket am Ankunftshafen oder -flughafen übernommen. Du musst es nicht selbst abholen.

### Wie lange dauert die Lieferung mit Stone3PL?

Stone3PL veröffentlicht keine Lieferzeiten. Richte dich nach der Schätzung des Verkäufers und frag dort nach, wenn das Paket verspätet ist.

### Wie erreiche ich Stone3PL?

Per E-Mail an support@stone3pl.com oder telefonisch unter 86-0755-81466633 (Rufnummer in Shenzhen, China). Bei Fragen zur Bestellung wende dich zuerst an den Verkäufer.

:::sources
- [Stone3PL: Home](https://stone3pl.com/) – E-Commerce-Logistik aus China in die Welt für Händler, DDP-Zollabfertigung und Delivered Duty Paid, Rücksende- und Neuversand-Service, Lager in NORAM, APAC und EMEA
- [Stone3PL: Logistics tracking](https://stone3pl.com/?route=services/track) – englischsprachiger Tracker, bis zu 40 Nummern je eine pro Zeile, Buchstaben, Ziffern und Bindestriche in Großbuchstaben, mitverfolgte Dienste
- [Stone3PL: About us](https://stone3pl.com/index.php?route=services/about_us) – Stone Group, Sitz Shenzhen, über 10 Jahre Erfahrung, über 8.000 Vertragskunden, globale Logistikpartner
- [Stone3PL: Contact us](https://stone3pl.com/index.php?route=services/contact_us) – Sitz Shenzhen, E-Mail, Telefon, Adresse
- [Stone3PL: Privacy Policy](https://stone3pl.com/index.php?route=services/privacy) – Support-E-Mail
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € Zoll pro Artikel bis 150 € seit 1. Juli 2026, 2 € EU-Bearbeitungsgebühr seit 1. November 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € pro Artikel unabhängig vom Wert, Definition eines Artikels
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Nummernform, Status-Wortlaute und Stufen, Gesamtstatus, chinesische Zeit, Zustelldienst und Übergabe
:::
