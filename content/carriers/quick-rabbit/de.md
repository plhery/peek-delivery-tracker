---
title: Quick Rabbit Sendungsverfolgung: PKG-Code, Status, Citibox
description: Verfolge ein Quick-Rabbit-Paket in Spanien: PKG-Code, Bedeutung der spanischen Statusmeldungen, Citibox-Paketkästen, Lieferänderung und Kontakt.
slug: quick-rabbit-sendungsverfolgung
published: 2026-11-23
updated: 2026-12-25
---

Quick Rabbit ist ein spanischer Lieferdienst für Online-Shops und Einzelhändler mit Sitz in Madrid. Er liefert in ganz Spanien an deine Haustür, an Abholstellen und in Citibox-Paketkästen. Verfolge ein Paket mit seinem `PKG`-Code auf der [Trackingseite von Quick Rabbit](https://web.quickrabbit.es/es/tracking) oder füge ihn oben in das Feld ein. Laut Quick Rabbit steht der Code in deiner Bestätigungs-E-Mail oder auf dem Versandbeleg.

## Quick-Rabbit-Sendungsnummer: der PKG-Code

Quick Rabbit bezeichnet ihn als Trackingcode (`código de seguimiento`). Er erscheint in zwei Formaten, und das Tracking akzeptiert zusätzlich die Referenz des Absenders (erfundene Ziffern):

| Nummer | Was sie bedeutet |
| --- | --- |
| `PKG48220260715482917365` | `PKG`, drei Ziffern, ein achtstelliges Datum (Jahr, Monat, Tag) und neun weitere Ziffern: der reguläre Quick-Rabbit-Code. |
| `PKG482260715ES4829173640582K` | `PKG`, neun Ziffern, `ES`, 13 Ziffern und ein Buchstabe: eine längere Variante. |
| `WT4829173640582917` | `WT` und 16 Ziffern: eine Absenderreferenz, die auf der Quick-Rabbit-Seite als `Referencia` erscheint. |

Kennt der Tracker einen Code nicht, meldet er `Paquete no encontrado` („Paket nicht gefunden“): Vergleiche ihn mit der E-Mail des Shops. Gar keinen Code erhalten? Frage beim Shop nach oder lies [wie du eine Sendungsnummer findest](guide:find-tracking-number).

## Was die Sendungsstatus von Quick Rabbit bedeuten

Die Trackingseite von Quick Rabbit öffnet auf Spanisch (Englisch und Chinesisch sind ebenfalls verfügbar). Hier stehen die spanischen Meldungen zusammen mit dem englischen Wortlaut und dem Status in Peek, ungefähr in der Reihenfolge des Paketverlaufs:

| Meldung bei Quick Rabbit | In Peek: Zeile, Status | Was das für dich bedeutet |
| --- | --- | --- |
| `Documentado`, `Creado` | `Documented`, `Created`: Etikett erstellt | Der Shop hat das Paket angemeldet. Quick Rabbit hat es noch nicht übernommen. |
| `Ingresó a Centro de Clasificación`, `Salió de Centro de Clasificación` | `Entered Sorting Center`, `Left Sorting Center`: Unterwegs | Im Sortierzentrum von Quick Rabbit eingetroffen und wieder abgefahren. |
| `Tránsito a almacén local`, `Recibido en Almacén`, `En Almacén Local` | `Transit to local warehouse`, `Received at Warehouse`, `Local Warehouse`: Unterwegs | Auf dem Weg zum lokalen Lager für dein Zustellgebiet, danach dort eingetroffen. |
| `Listo para Asignación de Ruta` | `Ready for Route Assignment`: Unterwegs | Im Auslieferungsbereich bereit für die Zuteilung auf die Tour eines Fahrers. |
| `Repartidor Tiene el Paquete`, `En Reparto` | `Driver Has Package`, `In Delivery`: In Zustellung | Ein Kurier hat das Paket geladen und ist auf seiner Tour. |
| `Entregado al Destinatario`, `Entregado a Vecino`, `Entregado al Portero`, `Entregado en Buzón`, `Entregado en Recepción`, `Entregado a Compañero de Piso` | `Delivered to Recipient`, `Delivered to Neighbor` usw.: Zugestellt | An dich, einen Nachbarn, den Hausmeister, im Briefkasten, am Empfang oder an einen Mitbewohner übergeben. |
| `Entrega Citibox Iniciada` | `Citibox Delivery Initiated`: In Zustellung | Der Kurier bringt das Paket zu einem Citibox-Paketkasten. |
| `Depositado en Citibox` | `Deposited in Citibox`: Abholbereit | Das Paket liegt im Fach und wartet auf dich. |
| `Retirado de Citibox` | `Retrieved from Citibox`: Zugestellt | Du hast es herausgenommen. |
| `Almacenamiento Citibox Expirado` | `Citibox Storage Expired`: Handlungsbedarf | Die Lagerzeit im Paketkasten ist abgelaufen. |
| `En Camino a Punto de Recogida`, dann `En Punto de Recogida` oder `Listo para Recoger` | `En Route to Pickup Store` (Unterwegs), dann `At Pickup Store` oder `Ready for Pickup`: Abholbereit | Auf dem Weg zu einer Abholstelle, anschließend dort zur Abholung bereit. |
| `Destinatario Ausente`, `Primera Ausencia`, `Segunda Ausencia`, `Tiempo Insuficiente`, `Fuera de Horario` | `Recipient Absent`, `First Absence`, `Second Absence`, `Insufficient Time`, `Outside Delivery Hours`: Zustellversuch | Niemand war da, oder dem Fahrer fehlte die Zeit beziehungsweise er kam außerhalb der Lieferzeiten. |
| `Dirección Incorrecta`, `Dirección Incompleta`, `Destinatario Desconocido` | `Incorrect Address`, `Incomplete Address`, `Unknown Recipient`: Zustellversuch | Der Kurier konnte an dieser Adresse nicht zustellen: korrigiere sie (siehe unten). |
| `Entrega Rechazada` | `Delivery Rejected`: Zustellversuch | Die Annahme wurde an der Tür verweigert. |
| `Potencialmente perdido` | `Under investigation`: Handlungsbedarf | Quick Rabbit prüft, wo das Paket ist. Es kann weiterhin unterwegs sein. |
| `Paquete perdido`, `No localizado` | `Lost Package`, `Not located`: Handlungsbedarf | Verloren oder nicht am erwarteten Ort auffindbar. |
| `Incidencia logística` | `Logistics incident`: Handlungsbedarf | Ein Lieferproblem. Der Hinweis von Quick Rabbit lautet „Puede solicitar el reembolso“ (du kannst eine Erstattung anfragen), während das Team den Fall prüft. |
| `Preparado para Devolución`, `Devolución tras intentos estándar`, `Devuelto al Remitente` | `Prepared for Return`, `Return after standard attempts`: Auf dem Rückweg zum Absender; `Returned to Sender`: Zurück an Absender | Auf dem Rückweg zum Shop, etwa nach den regulären Versuchen, und schließlich dort wieder eingetroffen. |

Einige Zeilen vermerken lediglich einen Vorgang: `Cliente Solicitó Cambio de Dirección` (du hast eine Adressänderung angefragt), `No Se Pudo Contactar al Cliente` (Quick Rabbit konnte dich nicht erreichen), `Almacén - Esperando Gestión de Cliente` (im Lager zurückgehalten, bis der Kundenservice einen Vorfall klärt). `Primer Intento de Entrega desde Almacén` besagt nur, dass ein Versuch eingeplant wurde, nicht wie er ausging. Peek listet diese Einträge auf, ohne den Status des Pakets zu ändern.

## Quick-Rabbit-Zustellung: Kuriere, Citibox und Abholstellen

Quick Rabbit gibt an, alle 50 Provinzen Spaniens abzudecken; auf seiner Serviceseite bietet das Unternehmen Shops SMS- und E-Mail-Benachrichtigungen sowie einen weiteren Versuch nach einer fehlgeschlagenen Zustellung an. Zustellung verpasst? Siehe [verpasste Zustellungen](guide:missed-delivery).

**Citibox-Paketkästen und Abholstellen.** Statt an der Tür kann der Fahrer das Paket in einem Citibox-Paketkasten ablegen oder an eine Abholstelle bringen. Auf den Seiten von Quick Rabbit stehen weder der Code zum Öffnen des Fachs noch eine Liste der Abholstellen oder die Lagerdauer. `Retirado de Citibox por Repartidor` („Vom Kurier aus Citibox entnommen“) bedeutet, dass der Fahrer das Paket wieder aus dem Fach geholt hat. Mehr dazu in [Paketstationen](guide:parcel-lockers) und [nicht abgeholte Pakete](guide:uncollected-parcel).

## Quick-Rabbit-Lieferung ändern: Adresse, Telefonnummer oder Datum

Solange das Paket unterwegs ist, zeigt die Quick-Rabbit-Trackingseite das Feld `Actualizar datos de entrega` („Lieferdaten aktualisieren“). Gib deine E-Mail-Adresse ein, und Quick Rabbit schickt dir einen sicheren Link. Dort kannst du die Telefonnummer oder die Adresse (nur innerhalb derselben Stadt) ändern oder einen Wunschtermin wählen. Änderungen greifen „in den nächsten Stunden“. Jeder Link erlaubt nur eine begrenzte Zahl an Änderungen und läuft nach einiger Zeit ab.

Warte nicht zu lange. Sobald „mehr als 5 Tage seit dem Eingang vergangen sind“, wie Quick Rabbit formuliert, meldet der Link „Ya no es posible realizar cambios en este paquete“ (Änderungen sind für dieses Paket nicht mehr möglich) und das Paket „comenzará el proceso de devolución a origen“ — es startet die Rücksendung an den Absender. Mehr dazu unter [Lieferadresse ändern](guide:change-delivery-address).

## Quick-Rabbit-Paket verspätet, verloren oder zugestellt, aber nicht erhalten

Bei jedem Problem mit einem Paket verweist die Kontaktseite von Quick Rabbit auf das Reklamationsverfahren auf der Trackingseite.

**Zugestellt, aber nicht da.** Lies zuerst die Zustellzeile: Möglicherweise hat ein Nachbar oder der Hausmeister das Paket entgegengenommen. Immer noch nichts? Tippe auf der Trackingseite eines zugestellten Pakets auf `Click aquí` unter „¿Quieres informar sobre un problema?“ („Möchtest du ein Problem melden?“). Bestätige die bei der Bestellung verwendete E-Mail-Adresse, und Quick Rabbit schickt dir weitere Anweisungen. Das Reklamationsformular fragt nach dem Vorfall, kann Fotos anfordern und lässt dich wählen, ob du eine Antwort per E-Mail, Telefon oder SMS möchtest. Mehr in [zugestellt, aber nicht erhalten](guide:delivered-not-received).

**Steckt fest, verloren oder beschädigt.** Bewegt sich tagelang nichts, schau in [Sendungsverfolgung aktualisiert sich nicht](guide:tracking-not-updating). Bei einem als verloren, beschädigt oder gestohlen markierten Paket wechselt das Hilfefeld der Trackingseite zu `Soporte Urgente` (dringender Support) mit Link zur Kontaktseite von Quick Rabbit. Nach EU-Recht haftet der Shop bis zur Übergabe an dich für deine Bestellung — bitte ihn daher ebenfalls um Erstattung oder Ersatz: siehe [verlorene Pakete](guide:lost-parcel), [beschädigte Pakete](guide:damaged-parcel) und [zurück an Absender](guide:returned-to-sender).

## Kontakt zu Quick Rabbit

- **E-Mail:** info@quickrabbit.es, der Hauptkanal. Bei einem dringenden Vorfall schreib „URGENT“ in den Betreff.
- **Telefon:** +34 686 343 261.
- **Zeiten:** Montag bis Freitag 9:00 bis 18:00 Uhr, Samstag und Sonntag geschlossen (Madrider Zeit; laut FAQ gelten diese Zeiten für das Vertriebsteam).
- **Adresse:** Avenida de Aragón, 404, acceso 19, módulo 1-2, nave 1, 28022 Madrid.

Das Formular auf der Kontaktseite richtet sich an Geschäftskunden, die ein Angebot anfordern.

## Ein Quick-Rabbit-Paket mit Peek verfolgen

[Peek](/) erkennt eine Quick-Rabbit-Nummer an ihrer Form: `PKG`, drei Ziffern, das achtstellige Datum und neun Ziffern oder der längere Code `PKG…ES…`, groß oder klein geschrieben und auch mit Leerzeichen. Eine 16-stellige `WT`-Referenz reicht allein nicht aus: Peek fragt Quick Rabbit an und zeigt „Quick Rabbit hat dieses Paket.“, sobald der Dienst sie kennt; andernfalls fragt Peek auch Tracking-Dienste an und prüft nach dem Hinzufügen weiter. Hast du eine Referenz in einem anderen Format, füge sie trotzdem ein (Peek unterstützt mehr als 5.500 Paketdienste), tippe auf „Ändern“ und wähle Quick Rabbit. Bei einer Referenz zeigt Peek anschließend den `PKG`-Code unter „Quick Rabbit führt die Sendung unter“. Ein Quick-Rabbit-Trackinglink mit `ref=` funktioniert ebenfalls.

Peek liest direkt den Tracker von Quick Rabbit aus: Status, Verlauf in den oben gezeigten englischen Zeilen und Zustellzeit, ausgewertet in Madrider Zeit und angezeigt in der Zeitzone deines Geräts. Da Quick Rabbit keine Ortsnamen angibt, gibt es keine Karte. Peek lässt das voraussichtliche Lieferdatum, die Zielstadt, die Absenderreferenz und die Koordinaten des Kuriers weg, die direkt vor deiner Tür liegen können. Es gibt keinen Zustellnachweis, keinen Namen des Empfängers und keinen Fachcode, und Peek gibt das Paket nicht an Citibox weiter: Die Paketkasten-Schritte stammen direkt aus Quick Rabbits eigenen Zeilen.

Solange du das Paket in Peek geöffnet hast oder am Zustelltag Benachrichtigungen aktiviert sind, prüft Peek den Status bis zu alle 10 Minuten und ab 6 Uhr morgens Madrider Zeit bis zu alle 2 Minuten an dem Tag, an dem Quick Rabbit das Paket als in Zustellung scannt, solange das Tracking von Quick Rabbit antwortet (über Tracking-Dienste allein stündlich, nach einem Tag ohne Neuigkeiten alle 3 Stunden und an diesem Tag bis zu alle 15 Minuten), sonst stündlich. Am Zustelltag prüft Peek nach einigen Stunden ohne Neuigkeiten wieder seltener. Nach zwei Tagen ohne Neuigkeiten (nach 12 Stunden, solange das Paket noch „Etikett erstellt“ oder „Beim Paketdienst eingegangen“ zeigt) prüft Peek stündlich, und nach sieben Tagen ohne Neuigkeiten bei „Etikett erstellt“ alle 6 Stunden. Sind die Benachrichtigungen für das Paket aus und hat seit einer Stunde niemand Peek oder den Link zum Paket geöffnet, prüft Peek es alle 6 Stunden, auch wenn es in Zustellung ist.

Bleibt ein Paket vier Tage lang ohne neues Update auf „Etikett erstellt“, „Beim Paketdienst eingegangen“ oder „Unterwegs“, zeigt Peek „Seit vier Tagen keine Aktualisierung“ (oder „Keine Aktualisierung seit …“) an, und über „Etikett erstellt“ hinaus samt dem Hinweis „Auf langen Flügen, beim Zoll oder übers Wochenende wird es oft still um ein Paket.“ und dem Link „Hol dir Hilfe bei Quick Rabbit“.

Peek kann dich über „Jeden Scan“, „Wichtige Schritte“ oder „Nur die Zustellung“ benachrichtigen. Es kann keine Lieferung ändern, keine Reklamation einreichen und weder Quick Rabbit noch den Shop für dich kontaktieren.

## Fragen zur Sendungsverfolgung von Quick Rabbit

### Ist Quick Rabbit seriös?

Ja. Es ist ein spanisches Logistikunternehmen, das nach eigenen Angaben über mehr als 5 Jahre Erfahrung in der Auslieferung für Online-Shops und Einzelhändler in ganz Spanien verfügt und unter seinen Partnern AliExpress, Amazon, [Cainiao](carrier:cainiao), DHL, [Paack](carrier:paack), [CTT Express](carrier:ctt-express), [MRW](carrier:mrw) und Celeritas nennt.

### Wie ändere ich meine Lieferadresse bei Quick Rabbit?

Klicke auf der Trackingseite auf `Actualizar datos de entrega` und gib deine E-Mail-Adresse ein. Über den Link änderst du die Adresse innerhalb derselben Stadt, die Telefonnummer oder das Lieferdatum. Sobald laut Quick Rabbit mehr als 5 Tage seit dem Eingang des Pakets vergangen sind, sind keine Änderungen mehr möglich und es geht zurück an den Absender.

### Was bedeutet „Potencialmente perdido“?

„Möglicherweise verloren“: Quick Rabbit prüft, wo sich das Paket befindet, und weist darauf hin, dass es noch unterwegs oder in Zustellung sein kann. Peek zeigt `Under investigation`. Folgt darauf `Paquete perdido` („Lost Package“), bitte den Shop um eine Erstattung oder Ersatzlieferung.

### Wie erreiche ich Quick Rabbit?

Per E-Mail an info@quickrabbit.es, bei einem dringenden Vorfall mit „URGENT“ im Betreff, oder telefonisch unter +34 686 343 261, Montag bis Freitag 9:00 bis 18:00 Uhr (Madrider Zeit). Bei einem Problem mit einem Paket nutze die Reklamation auf der Trackingseite, wie es die Kontaktseite vorgibt.

:::sources
- [Quick Rabbit: Seguimiento de Paquetes](https://web.quickrabbit.es/es/tracking) – Trackingcode und Fundort, Nicht-gefunden-Meldung, Referenz, Status, Lieferänderung, Reklamationen, dringender Support
- [Quick Rabbit: Package Tracking](https://web.quickrabbit.es/en/tracking) – Tracking auf Englisch
- [Quick Rabbit: Contacto](https://web.quickrabbit.es/es/contact) – Reklamationen über das Tracking, E-Mail, Telefon, dringende Vorfälle, Öffnungszeiten (laut FAQ die des Vertriebsteams), Adresse
- [Quick Rabbit: Contact](https://web.quickrabbit.es/en/contact) – dieselbe Seite auf Englisch
- [Quick Rabbit: E-commerce & retail logistics in Spain](https://web.quickrabbit.es/en) – 50 Provinzen, Reklamationen über die Trackingseite
- [Quick Rabbit: About Us](https://web.quickrabbit.es/en/about) – mehr als 5 Jahre, Partner
- [Quick Rabbit: Our Services](https://web.quickrabbit.es/en/services) – SMS- und E-Mail-Benachrichtigungen, weiterer Zustellversuch
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – Haftung des Shops bis zum Erhalt der Ware, Erstattung
- [Universal Parcel Scraper: Quick Rabbit](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/quick-rabbit) – Nummernformate, Suche nach Absenderreferenz, Status und Phasen, was Peek übernimmt
:::
