---
title: Sendungsstatus: Bedeutung aller Meldungen erklärt
description: Sendungsstatus verstehen: Was „elektronisch angekündigt“, „in transit“, „in Zustellung“, „abholbereit“ und „zugestellt“ bei DHL, Hermes, DPD und Post heißen.
slug: sendungsstatus-bedeutung-aller-meldungen
picture: Eine kurvige Route mit abgehakten Stationen (Strichcode-Etikett, Depot, Flugzeug), ein Lieferwagen an der aktuellen Station, weiter vorn ein Haus und Pip, der eilig mitläuft.
published: 2026-10-09
updated: 2026-11-27
---

Ein Sendungsstatus zeigt den letzten Scan bei DHL, Hermes, DPD, Österreichischer oder Schweizerischer Post — meistens musst du nichts tun. „Elektronisch angekündigt“ heißt, der Paketdienst hat das Paket noch nicht; „in transit“ oder „unterwegs“, es steckt zwischen zwei Scans; „in Zustellung“, es liegt heute im Zustellfahrzeug. Handeln musst du nur nach einem verpassten Versuch, bei „abholbereit“, bei einer Zoll-Aufforderung oder wenn „zugestellt“ ohne Paket erscheint.

## Welche Stationen durchläuft ein Paket?

Jedes Paket kommt an denselben Stationen vorbei, ein Paket aus dem Ausland zusätzlich an drei weiteren.

:::journey
- label | Elektronisch angekündigt | Der Paketdienst hat die Daten, nicht das Paket.
- warehouse | Unterwegs | Übernommen, dann von Paketzentrum zu Paketzentrum, dazwischen Funkstille.
- plane | Ursprungsland verlassen | Nur aus dem Ausland. In der Luft scannt niemand.
- customs | Zoll | Nur aus dem Ausland. Manchmal sind Abgaben fällig.
- handover | Paketdienst vor Ort | Nur aus dem Ausland. Seine Scans siehst du manchmal nur auf seiner eigenen Website.
- truck | In Zustellung | Heute im Zustellfahrzeug.
- locker | Abholbereit | In einer Filiale, einem Paketshop oder einer Packstation.
- home | Zugestellt | Übergeben oder dort abgelegt, wo es als zugestellt gilt.
:::

## Was bedeuten die Statusmeldungen bei DHL, Hermes, DPD und der Post?

Dieselben Schritte, andere Worte:

| Schritt | DHL (Deutschland) | Österreichische Post | Schweizerische Post |
| --- | --- | --- | --- |
| Angekündigt | `Die Sendung wurde elektronisch angekündigt. …` | `Versender*in bereitet die Sendung für den Versand vor` | `Anmeldung der Sendung durch Versender (Dateneinlieferung)` |
| Übernommen | `Die Sendung wurde von DHL bearbeitet und wird für den Weitertransport …` | `Sendungsannahme durchgeführt` | `Zeitpunkt der Aufgabe Ihrer Sendung` |
| Unterwegs | `Die Sendung ist in der Region des Empfängers angekommen …` | `Sendung im Logistikzentrum in Bearbeitung` | `Sendung wurde sortiert und weitergeleitet` |
| In Zustellung | `Die Sendung wurde in das Zustellfahrzeug geladen.` | `Sendung in Zustellung` | `Verlad in Zustellfahrzeug` |
| Abholbereit | `Die Sendung liegt zur Abholung in einem ParcelShop/in der Postfiliale bereit.` | `Sendung abholbereit` | `Ankunft an der Abhol-/Zustellstelle` |
| Zugestellt | `Die Sendung wurde erfolgreich zugestellt.` | `Sendung wurde zugestellt` | `Zugestellt durch` |

In [Peek](/) heißen die Zeilen „Etikett erstellt“, „Beim Paketdienst eingegangen“, „Unterwegs“, „In Zustellung“, „Abholbereit“ und „Zugestellt“. Doch DHLs `Die Sendung wurde von DHL bearbeitet …` und `Ankunft an der Abhol-/Zustellstelle` der Schweizerischen Post zeigt Peek als „Unterwegs“.

Bei [Hermes](carrier:hermes-de) heißen die Schritte `Die Sendung wurde angekündigt`, `Die Sendung wurde von Hermes übernommen`, `Die Sendung wurde im Hermes Logistikzentrum sortiert`, `Die Sendung ist in der Zielregion angekommen` und `Die Sendung befindet sich in der Zustellung`.

## „Elektronisch angekündigt“: Hat der Paketdienst mein Paket schon?

Nein. Der Absender hat einen Versandaufkleber gedruckt und die Daten an den Paketdienst geschickt, mehr nicht. Bei [DHL](carrier:dhl) ist `Die Sendung wurde elektronisch angekündigt. Sobald die Sendung von uns bearbeitet wurde, erhalten Sie weitere Informationen.` meist der allererste Status, in Peek „Etikett erstellt“. Hermes hat bei `Die Sendung wurde angekündigt` „physisch noch kein Paket“ erhalten, und bei [DPD](carrier:dpd-de) heißt derselbe Schritt `Paketinfo an DPD übergeben`. Auf Englisch heißt dieser Schritt bei [FedEx](carrier:fedex) `Shipment information sent to FedEx`, bei [UPS](carrier:ups) `Shipper created a label, UPS has not received the package yet.`: Der Versender hat ein Etikett erstellt, UPS hat das Paket noch nicht. Noch früher zeigt DHL manchmal `Wir erwarten Ihre Sendungsdaten in Kürze.`: Bis der Absender die Daten schickt oder das Paket übergibt, können bis zu 24 Stunden vergehen.

Bei der [Österreichischen Post](carrier:austrian-post) steht die Ankündigung in der Regel nur wenige Werktage da. Ändert sie sich nicht, frag den Absender, nicht den Paketdienst: Das rät die Post selbst. Und hat Hermes das Paket übernommen, siehst du den neuen Status spätestens nach 5 Stunden.

## Was heißt „in transit“ bei einem Paket?

„In transit“ ist Englisch für unterwegs: Der Paketdienst hat dein Paket, irgendwo in seinem Netz. Das heißt aber nicht, dass es gerade fährt: `Die Sendung wurde von DHL bearbeitet …` heißt zum Beispiel, dass das Paket im Paketzentrum in der Region des Absenders eingegangen ist und für den Weitertransport vorbereitet wird.

Zwischen zwei Scans ist Funkstille normal:

- **DHL:** Ein solcher Status kann Stunden oder Tage unverändert bleiben. Die Sendung sei trotzdem „permanent in Bewegung“.
- **Hermes:** Der Status ändert sich nicht ständig, weil nicht alle Transportschritte aufgeführt sind.
- **Österreichische Post:** Bei `Sendung in Verteilung` durchläuft das Paket mehrere Stationen in Österreich. Die angezeigte Postleitzahl gehört zum aktuellen Logistikzentrum, nicht zu dir.

### Wie lange ist ein Paket unterwegs?

[DPD](carrier:dpd-de) braucht innerhalb Deutschlands in der Regel 1 bis 2 Werktage ab der Übergabe; bei Hermes kann es ab Versand bis zu 3 Werktage dauern. Der DPD-Status `Das Paket ist unterwegs` heißt, dass das Paket abgeholt oder im Paketshop abgegeben wurde und im Lkw zum ersten Depot fährt. Bleibt es länger still, als der Paketdienst angibt? Dann lies, [warum sich die Sendungsverfolgung nicht aktualisiert](guide:tracking-not-updating).

## Was bedeuten Flug-, Zoll- und Auslandsstatus in der Sendungsverfolgung?

- **Ursprungsland verlassen.** DHL bucht den Container mit deinem Paket auf ein Flugzeug, ein Schiff oder einen Zug und nennt dann den Transport, etwa `LH 400` für einen Lufthansa-Flug. Bei Paketen nach Deutschland heißt `Die Sendung befindet sich im Weitertransport zu DHL`, dass DHL das Paket noch nicht hat; bis zum nächsten Status können mehrere Tage vergehen. Die Prüfung bei `Die Sendung wird im Ursprungsland zusätzlich geprüft.` dauert mindestens 2 Werktage. Die Schweizerische Post meldet `Zustelldatum unbekannt`, wenn die Sendung aus dem Ausland kommt, ins Ausland geht oder nicht wie angekündigt eintraf. Und bei der Österreichischen Post heißt `Sendung in Verteilung` auf einem Paket aus dem Ausland: Es ist schon in Österreich.
- **Zoll.** Bei DHL beginnt die Verzollung mit `Der Zollabfertigungsprozess für den Import ins Zielland/Zielgebiet wurde begonnen.` und kann je nach Unterlagen einige Werktage dauern. Peek zeigt bei solchen Meldungen „Beim Zoll“, bei der Österreichischen Post etwa bei `Sendung im Zollanmeldungsprozess. Weitere Info folgt.` DHL bittet, beim deutschen Zoll nicht nach dem Status zu fragen: Das Paket ist meist gar nicht dort. Bei der [Schweizerischen Post](carrier:swiss-post) folgt auf `Im Postverzollungsprozess` der Status `Vom Schweizer Zoll freigegeben`, dann geht das Paket in die Inlandzustellung. Die Schweizerische Post nennt „drei bis vier Arbeitstage“, wenn alle Angaben vollständig und korrekt sind. Eine allgemeine Höchstdauer nennen die Paketdienste nicht. Handeln musst du nur auf Aufforderung, zum Beispiel bei `Die Sendung wurde dem Zoll übergeben. Ein Schreiben mit Ihren Zollinformationen ist auf dem Weg zu Ihnen.` Dann kommt ein Brief mit allem, was du brauchst, um das Paket beim Zollamt abzuholen. Ist er am dritten Werktag noch nicht da, melde dich bei DHL. Mehr dazu: [Paket beim Zoll](guide:customs).
- **Paketdienst vor Ort.** `Die Weiterleitung des Transportbehälters mit der Sendung ins Zielland/Zielgebiet ist erfolgt.` heißt bei DHL: Der Paketdienst im Zielland hat übernommen, und weitere Scans findest du auch in seiner Sendungsverfolgung. Bei Paketen nach Österreich meldet sich die Post nach `Sendung ins Zielland weitergeleitet` erst wieder, wenn eines ihrer Logistikzentren das Paket erfasst hat. Bei AliExpress, Temu oder Shein bestellt? Lies, wie du ein [Paket aus China verfolgst](guide:tracking-from-china). Was Cainiao und YunExpress mit ihren englischen Meldungen meinen, steht unter [Cainiao Sendungsverfolgung](carrier:cainiao) und [YunExpress Sendungsverfolgung](carrier:yunexpress).

## Heißt „in Zustellung“, dass das Paket heute kommt?

Meistens, ja (in Peek „In Zustellung“):

- **DHL:** Nach `Die Sendung wurde in das Zustellfahrzeug geladen.` kommt das Paket in der Regel noch am selben Tag. Eine voraussichtliche Uhrzeit nennt die Paketankündigung, wenn du bei DHL registriert bist. Davor kann `Die Sendung wird für die Verladung ins Zustellfahrzeug vorbereitet.` stehen: Das Paket wird in der Zustellbasis nach Zustellbezirken sortiert, und Peek zeigt noch „Unterwegs“.
- **Hermes:** Bei `Die Sendung befindet sich in der Zustellung` ist der Bote unterwegs, [Montag bis Samstag zwischen 8 und 20 Uhr](guide:delivery-times).
- **DPD:** Mit Predict siehst du am Zustelltag die genaue Lieferzeit.
- **Österreichische Post:** Bei `Sendung in Zustellung` kommt die Sendung voraussichtlich heute.
- **Schweizerische Post:** Bei `Verlad in Zustellfahrzeug` ist das Paket in Zustellung. Mit „Meine Sendungen“ bekommst du in immer mehr Gebieten der Schweiz am Liefertag Nachrichten und meist ein Zeitfenster von 40 bis 120 Minuten.

Zwei Stolperfallen: `Sendung in Verteilung` heißt bei der Österreichischen Post noch nicht heute, sondern im Laufe der nächsten Werktage. Und taucht bei DHL der Status mit dem Zustellfahrzeug mehrmals auf, konnte der Zusteller seine Tour nicht beenden, etwa wegen einer Straßensperrung oder eines Unfalls: Dann kann es 1 bis 2 Tage länger dauern.

[Peek](/) prüft bis zu alle 2 Minuten, sobald ein Paket in Zustellung ist, oder alle 5 Minuten, wenn die Abfrage einen Browser öffnen muss (am Tag der Zustelltour, solange du das Paket geöffnet hast oder Mitteilungen eingeschaltet sind, ab 6:00 Uhr Ortszeit oder, wenn der Paketdienst ein Zeitfenster nennt, ab einer halben Stunde vor dessen Beginn, und solange der Paketdienst selbst antwortet). Sonst prüft es bis zu alle 10 Minuten, solange du das Paket geöffnet hast oder an seinem Zustelltag mit eingeschalteten Mitteilungen, ansonsten stündlich. Über Tracking-Dienste wie 17TRACK prüft es stündlich, alle 3 Stunden, wenn seit einem Tag kein neuer Scan gekommen ist, und am Tag der Zustelltour bis zu alle 15 Minuten, solange du das Paket geöffnet hast oder Mitteilungen eingeschaltet sind. Einige Paketdienste setzen einen längeren Abstand (stündlich GLS in Deutschland, Österreich, der Schweiz, Frankreich, den Niederlanden, Polen, Tschechien, der Slowakei, Ungarn, Rumänien und Slowenien, DHL eCommerce in Polen, Royal Mail, China Post, Morning Global, Kuwait Post, PasarEX und Correos de Costa Rica; stündlich und alle 30 Minuten, sobald das Paket in Zustellung ist, Correios in Brasilien; alle 30 Minuten PostNL, USPS, GOFO in den USA, Cainiao, J&T Express in Brasilien und Onlog Express; alle 30 Minuten und alle 10 Minuten, sobald das Paket in Zustellung ist, Poste Italiane; alle 15 Minuten eine Amazon-Bestellung, der Peek über den geteilten Tracking-Link von Amazon folgt). Übernimmt ein anderer Paketdienst die Zustellung, richtet sich Peek nach dem Takt dessen, der das Paket zustellt. Seine Mitteilungen kannst du auf „Nur die Zustellung“ stellen.

## Zustellversuch verpasst, Karte im Briefkasten: Was jetzt?

Hier bist du gefragt: [Niemand konnte das Paket annehmen](guide:missed-delivery), auch kein Nachbar. Anders bei der DHL-Meldung `Leider war eine Zustellung Ihrer Sendung heute nicht möglich. Wir versuchen es am nächsten Werktag.`: Sie kommt selten vor, etwa nach einer abgebrochenen Tour, und du musst nichts tun; Peek zeigt dafür trotzdem „Zustellversuch“.

:::steps
- Benachrichtigung lesen | Karte, gelber Zettel, Abholungseinladung, SMS oder E-Mail: wo das Paket liegt und ab wann.
- Frist prüfen | Von 3 Tagen bis zum dritten Montag nach der Benachrichtigung, gezählt in Kalendertagen oder Werktagen.
- Umleiten oder neu zustellen lassen | Nur auf der Website oder in der App des Paketdienstes: Nachbar, Paketshop, zweite Zustellung.
- Mit Ausweis abholen | Lichtbildausweis und Benachrichtigung mitnehmen. Wer für dich abholt, braucht bei DHL deine unterschriebene Vollmacht, die Karte und den eigenen Ausweis.
:::

| Paketdienst | Nach dem verpassten Zustellversuch | So lange liegt es bereit |
| --- | --- | --- |
| DHL (DE) | Das Paket kommt in eine Postfiliale, einen Paketshop oder eine Packstation | 7 Werktage (Montag bis Samstag ohne Feiertage), ab dem Werktag nach dem Zustellversuch |
| Hermes (DE) | Drei Versuche an aufeinanderfolgenden Werktagen, dazu eine Benachrichtigungskarte oder E-Mail | 7 Werktage ab Einlieferung im PaketShop oder in der Packstation, keine Verlängerung |
| DPD (DE) | Ohne Abstell-Okay prüfst du mit der Paketinfokarte den Lieferort und leitest das Paket um, etwa zum Nachbarn oder in den Paketshop | 7 Kalendertage im Paketshop, 3 an der Paketstation |
| Österreichische Post | `Empfänger nicht angetroffen - brieflich benachrichtigt`, mit gelbem Zettel im Briefkasten | Ab dem Folgetag bis zum dritten darauffolgenden Montag; manche Versandhändler setzen 5 Werktage |
| Schweizerische Post | `Zur Abholung gemeldet (Abholungseinladung)` | In der Regel 7 Tage, 15 bei Sendungen aus dem Ausland; verlängern geht kostenlos und ohne Konto |

Ob der Code auf der Karte auch als Sendungsnummer taugt, steht unter [Sendungsnummer finden](guide:find-tracking-number).

> DHL fragt per SMS nie nach persönlichen Daten und fordert per SMS nie zur Zahlung auf. Eine SMS, die zur Zahlung auffordert und auf eine fremde Seite verlinkt, ist laut DHL [gefälscht](guide:delivery-scam-texts), auch wenn eine Sendungsnummer drinsteht. Neuen Termin oder Umleitung buchst du nur auf der Website oder in der App des Paketdienstes.

## „Zur Abholung bereit“: Wo liegt mein Paket?

In einer Filiale, einem Paketshop, einer Packstation oder, in Österreich, einer Poststation, [bis die Frist aus der Tabelle oben abläuft](guide:uncollected-parcel). Bei DHL heißt das, die Sendung liege in Packstation, Filiale oder ParcelShop zur Abholung bereit, in Peek „Abholbereit“. Steht dort noch `Die Sendung wird zur Abholung in die Filiale … gebracht.`, ist es erst auf dem Weg dorthin, und Peek zeigt „Unterwegs“. Bei der Österreichischen Post heißt das `Sendung abholbereit`: In der Post-Geschäftsstelle holst du es zu den Öffnungszeiten ab, aus der Poststation jederzeit mit dem Benachrichtigungscode. Bei `Sendung in Postempfangsbox abholbereit` kannst du es aus der Post Empfangsbox nehmen. Die Schweizerische Post zeigt mit `Ankunft an der Abhol-/Zustellstelle`, ab wann das Paket in der Filiale bereitliegt. Bei UPS lautet der Scan `Delivered to UPS Access Point™`.

Schau in die Sendungsverfolgung, bevor du losgehst. Bei DHL kann das Paket in Ausnahmefällen woanders landen als auf der Karte vermerkt. Der tatsächliche Ort steht in der Sendungsverfolgung. Stimmen beide überein, warst du vielleicht zu früh dran: Prüf die Uhrzeit auf der Karte. In der Schweiz lässt du dir das Paket mit einem Login bei „Meine Sendungen“ auch nochmals zustellen: kostenlos zum Deponieren oder an den Nachbarn, CHF 3.30 auf die Etage, CHF 7.00 am Samstag. Weiterleiten kostet CHF 8.00 von Montag bis Freitag.

## Heißt „zugestellt“, dass du das Paket hast?

Nicht immer. Es heißt, der Zusteller hat es als übergeben oder abgelegt gescannt:

- **An jemand anderen.** Bei DHL steht im Feld „Empfänger“, wer angenommen hat: Original-Empfänger, Familienangehörige, Mitarbeiter, Nachbar, sonstige Person oder Briefkasten. Den Namen zeigt dir die Sendungsverfolgung, wenn du die Detailangaben öffnest und deine Postleitzahl eingibst. Kennst du den Nachbarn nicht, warte zwei Tage, ob er sich meldet, dann wende dich an den DHL-Kundenservice.
- **An einem Ablageort.** Ein DHL-Ablageort muss auf deinem Grundstück liegen, wettergeschützt, für Dritte nicht einsehbar und für den Zusteller frei zugänglich sein. Bei UPS kann die Sendungsverfolgung zeigen, wo das Paket abgestellt wurde (etwa `Left at: Front Door`). Bei der Schweizerischen Post heißt `Zugestellt im Ablagefach/Briefkasten`, dass das Paket im Ablagefach (Milchkasten) liegt.

`Zugestellt am Schalter` meldet die Schweizerische Post, wenn du das Paket in einer Filiale oder PickPost-Stelle bekommen hast. Bei der Österreichischen Post steht `Sendung wurde zugestellt` auch auf Rücksendungen: Dann hat der Absender sein Paket zurück. Und bei [Planzer](carrier:planzer) und [Quickpac](carrier:quickpac) heißt das englische `Shipped` zugestellt, nicht verschickt. Nichts da? Schau im vollständigen Verlauf nach einem Namen oder Ort, dann lies [Paket zugestellt, aber nicht erhalten](guide:delivered-not-received).

## „Ausnahme“ oder „Verzögerung“: Ist mein Paket verloren?

Meistens nicht. `Exception` ist bei UPS der allgemeine Status und kann eine bloße Verspätung bedeuten: Entscheidend ist der Scan darunter.

Auch DHL und die Post sprechen meist von kurzen Verzögerungen. `Verzögerung wegen Fehlverteilung` heißt bei der Österreichischen Post: kleine Verspätung, du musst dich um nichts kümmern. Eine `Fehlleitung` bei der Schweizerischen Post, etwa wegen einer falschen Postleitzahl, hat „nicht zwingend eine Verspätung zur Folge“. Bei DHL kostet `Die Sendung wurde im Paketzentrum manuell nachbearbeitet.` (unleserliches oder abgelöstes Etikett, unvollständige Adresse, offene Verpackung) 1 bis 2 Tage, `Die Sendung wurde falsch vorsortiert …` bis zu 5 Tage. Peek zeigt dafür „Zustellversuch“, doch DHL leitet das Paket selbst an dich weiter. Taucht `Die Sendung ist in der Region des Empfängers angekommen …` mehrmals auf, wurde das Paket vermutlich ebenfalls von Hand nachbearbeitet: wieder 1 bis 2 Tage.

Genauer hinschauen solltest du, wenn es um die Adresse geht. `Leider war eine Zustellung der Sendung heute nicht möglich, da der Empfänger nicht ermittelt werden konnte.` heißt bei DHL: Die Adresse wird geprüft, in Peek steht „Zustellversuch“. Lässt sie sich nicht zuordnen, geht das Paket an den Absender zurück; dann wendest du dich für eine neue Zusendung und einen Adressabgleich an ihn.

## Paket geht zurück an Absender: Warum, und lässt es sich stoppen?

Die Paketdienste nennen diese Gründe: nicht rechtzeitig abgeholt, Adresse falsch oder unvollständig, Annahme verweigert, Zollpapiere fehlen oder Einfuhrabgaben nicht bezahlt. Die Schweizerische Post führt außerdem einen nicht angeschriebenen Briefkasten und einen abgelaufenen Nachsendeauftrag auf. Manche Meldungen sagen nicht deutlich, dass das Paket zurückgeht:

- **DHL** `Die Sendung wurde nicht abgeholt und wird zurückgesandt.`: Die 7 Werktage in Filiale, Paketshop oder Packstation sind vorbei, und peektracker.com zeigt „Rücksendung läuft“. `Der Empfänger hat die Sendung innerhalb der siebentägigen Lagerfrist nicht in der Filiale abgeholt.` heißt dasselbe, in Peek „Handlungsbedarf“.
- **Österreichische Post** `Rücksendung/Adressierungsfehler`: Das Paket ist schon auf dem Rückweg, und nur der Absender kann die Adresse ändern oder ergänzen.
- **Schweizerische Post** `Nicht erfolgreiche Zustellung`: Das Paket liegt je nach Fall noch einige Tage in der Filiale, dann geht es an den Absender zurück oder wird nachgesandt.

Rechne nicht damit, sie aufzuhalten. Bei internationalen Sendungen schreibt DHL: „Die Rücksendung kann aus betrieblichen sowie haftungstechnischen Gründen leider nicht gestoppt werden.“ Bitte den Händler, [das Paket neu zu schicken oder dir das Geld zu erstatten](guide:returned-to-sender).

:::sources
- [DHL: Bedeutung des Sendungsstatus](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/sendungsverfolgung/was-bedeutet-mein-sendungsstatus.html) – Status, 24 Stunden, Zustellfahrzeug, 7 Werktage, Vollmacht, Empfängerfeld, Ablageort, Verzögerungen, Verladung, Adressabgleich (gelesen am 19. November 2026)
- [DHL: Bedeutung des Sendungsstatus international](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/themen/international/sendungsverfolgung/was-bedeutet-mein-sendungsstatus.html) – Flug, Zoll, Zollamt, Paketdienst im Zielland, Rücksendung nicht stoppbar
- [DHL: Sicherheitshinweise](https://www.dhl.de/de/toolbar/footer/sicherheitshinweise.html) – keine Zahlungsaufforderung per SMS, gefälschte SMS
- [Hermes: Sendungsverfolgung, was bedeutet der Paketstatus?](https://blog.myhermes.de/hermesabc/sendungsverfolgung-was-bedeutet-der-paketstatus/) – Status, Zustellzeiten
- [Hermes: Wo ist meine Sendung?](https://www.myhermes.de/service/fragen/empfangen/wo-ist-meine-sendung.html) – 5 Stunden, 3 Werktage, nicht alle Transportschritte
- [Hermes: Wie oft versucht der Hermes Bote, meine Sendung zuzustellen?](https://www.myhermes.de/service/fragen/empfangen/zustellversuche.html) – drei Versuche, Benachrichtigungskarte
- [Hermes: Wie lange wird eine Sendung im PaketShop aufbewahrt?](https://www.myhermes.de/service/fragen/empfangen/aufbewahrung-im-paketshop.html) – 7 Werktage
- [DPD: Was bedeutet der Status „Das Paket ist unterwegs“?](https://www.dpd.com/de/de/faq/was-heisst-das-paket-ist-unterwegs/) – erster Transport zum Depot
- [DPD: Wie lange dauert der Versand in Deutschland?](https://www.dpd.com/de/de/faq/wie-lange-dauert-der-versand-in-deutschland/) – 1 bis 2 Werktage, Predict
- [DPD: Was passiert, wenn ich für eine Zustellung nicht zu Hause bin?](https://www.dpd.com/de/de/faq/was-passiert-wenn-ich-fuer-eine-zustellung-nicht-zu-hause-bin/) – Paketinfokarte, umleiten
- [DPD: Paket abholen](https://www.dpd.com/de/de/support/empfaenger/paket-abholen/) – 7 und 3 Kalendertage
- [Österreichische Post: Sendungsstatus](https://www.post.at/p/c/hilfe-sendungsstatus) – Status, Abholfrist, Poststation, Empfangsbox, Rücksendung
- [Schweizerische Post: Ereignisse „Sendungen verfolgen“](https://www.post.ch/de/empfangen/sendung-verfolgen/ereignisse-sendungen-verfolgen) – Status, Zoll, Fehlleitung, Rücksendegründe
- [Schweizerische Post: Meine Sendungen](https://mys.post.ch/my-consignments/) – Verlad in Zustellfahrzeug
- [Schweizerische Post: Abholungseinladung](https://www.post.ch/de/empfangen/abholungseinladung) – 7 und 15 Tage, Verlängerung, Preise
- [Schweizerische Post: Sendung verfolgen](https://www.post.ch/de/empfangen/sendung-verfolgen) – Meine Sendungen, Zeitfenster von 40 bis 120 Minuten
- [Schweizerische Post: FAQ Import, Zoll und MWST](https://www.post.ch/de/geschaeftsloesungen/export-import-und-verzollung/import/faq-import-zoll-und-mwst) – drei bis vier Arbeitstage bei vollständigen Angaben
- [Universal Parcel Scraper: DHL](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/dhl) – DHL-Meldungen, die Peek liest, und ihre Stufen
- [Universal Parcel Scraper: DPD](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/dpd-de) – Paketinfo an DPD übergeben
- [Universal Parcel Scraper: UPS](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ups) – UPS-Scans, die Peek liest: Etikett erstellt, Access Point, „Left at“, „Exception“
- [Universal Parcel Scraper: FedEx](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/fedex) – FedEx-Scans, die Peek liest: Sendungsdaten an FedEx übermittelt
- [Universal Parcel Scraper: Österreichische Post](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/austrian-post) – Scans der Post, die Peek liest: Versender\*in bereitet die Sendung für den Versand vor, Sendungsannahme durchgeführt, Sendung im Logistikzentrum in Bearbeitung, Sendung wurde zugestellt, Sendung in Postempfangsbox abholbereit, Sendung im Zollanmeldungsprozess
:::
