---
title: Sendungsnummer: Welcher Paketdienst steckt dahinter?
description: Welcher Paketdienst steckt hinter deiner Sendungsnummer? Erkenne DHL, Hermes, DPD, GLS, UPS, Post oder Amazon an Anfang, Länge und Prüfziffer — oder prüf sie.
slug: sendungsnummer-welcher-paketdienst
picture: Drei Etiketten mit Sendungsnummern, in farbige Teile zerlegt, eine Lupe auf dem Ländercode CH, und Pip schaut neugierig zu.
published: 2026-10-09
updated: 2027-01-02
---

Füge deine Sendungsnummer unten ein: Peek erkennt an Anfang, Länge und Prüfziffer, welcher Paketdienst dein Paket hat, und mit „Dein Paket verfolgen“ siehst du den Status. Zeigt das Feld „Könnte sein“, teilen sich mehrere Anbieter das Format – dann entscheidet die Versandmail; fügst du eine Bestellnummer von Amazon, Shein oder Temu ein, zeigt Peek, wo die Sendungsnummer steht. Auf einen Blick: `1Z` plus 16 Zeichen ist UPS, `H` plus 16 bis 19 Ziffern ist Hermes, 18 Ziffern ab `98` oder `99` gehören zur [Schweizerischen Post](carrier:swiss-post), und 13 Zeichen aus zwei Buchstaben, neun Ziffern und einem Ländercode wie `DE`, `AT` oder `CH` stammen meist von einer nationalen Post. Reine Zahlenfolgen mit 10, 12, 14 oder 22 Stellen passen dagegen zu mehreren Paketdiensten.

:::checker
:::

## Wie erkenne ich den Paketdienst an der Sendungsnummer?

Vier Schritte, in dieser Reihenfolge:

:::steps
- Schau auf die Buchstaben | Sie verraten am meisten. `1Z` am Anfang heißt UPS, zwei Buchstaben am Ende meist eine Post.
- Zähl die Zeichen | Die Länge allein entscheidet selten, schließt aber Paketdienste aus. Leerzeichen und Punkte zählst du nicht mit: Sie stehen nur zum besseren Lesen da.
- Schau in die Versandmail | Die Versandbestätigung des Shops, per Mail oder SMS, nennt meist den Paketdienst oder verlinkt seine Sendungsverfolgung. Das ist verlässlicher als jedes Raten.
- Probier es aus | Gib die Nummer bei jedem Paketdienst ein, der infrage kommt. Der Paketdienst, der dazu Scans anzeigt, hat dein Paket.
:::

Die ersten beiden Schritte nimmt dir das Feld oben ab, und es liest auch [einen Link vom Paketdienst oder gleich die ganze Versandmail](guide:track-without-carrier). Verfolgst du das Paket, macht [Peek](/) den vierten: Es fragt die wahrscheinlichsten unter mehr als 5.500 Paketdiensten, höchstens fünf auf einmal. Sobald du die Nummer einfügst oder das Feld nach dem Tippen verlässt, steht in der Zeile des Paketdienstes „Tracking-Dienste werden geprüft…“. Es zählt nur die Antwort zu einem neueren Paket, denn Paketdienste vergeben alte Nummern irgendwann neu. Kennt nur ein Paketdienst die Nummer, siehst du seinen Namen und „hat dieses Paket“. Kennen sie mehrere, siehst du etwa „3 Paketdienste kennen diese Nummer“ und „wähle deinen“: Nimm den, den deine Versandmail nennt. Kennt sie noch keiner, liest du „noch nicht gefunden · Peek prüft weiter“. Wie solche Tracker eine Nummer zuordnen, erklärt [Paketverfolgung aller Anbieter](guide:universal-tracker).

## Wie sieht eine Sendungsnummer von DHL, Hermes, DPD oder UPS aus?

Das schreiben die Paketdienste selbst und der internationale Poststandard über die Nummern, die dir in Deutschland, Österreich und der Schweiz am häufigsten begegnen:

| Paketdienst | So sieht die Nummer aus |
| --- | --- |
| [DHL Paket](carrier:dhl) | 10 bis 39 Stellen, Ziffern und Buchstaben, je nach Produkt. DHL Päckchen innerhalb Deutschlands haben [seit dem 1. Januar 2027](https://www.deutschepost.de/de/a/aenderungen2027.html) eine Sendungsverfolgung, DHL Päckchen International nur mit dem Service „Versicherung“ |
| [DHL Express](carrier:dhl-express) | 10 Ziffern, nie Buchstaben, sagt DHL Express in den Niederlanden |
| Deutsche Post (Briefe) | kein Format veröffentlicht. Verfolgen lassen sich Einschreiben, Nachnahme, PRIO und Wert National, dazu als Basis-Sendungsverfolgung Briefe mit Matrixcode-Briefmarke, die du vorher in der Post & DHL App scannst |
| [Hermes](carrier:hermes-de) (Deutschland) | 14 bis 20 Zeichen, Buchstaben und Ziffern |
| DPD | 14 Zeichen, sagt [DPD Deutschland](carrier:dpd-de); 14 Stellen, sagt DPD Österreich |
| [DPD Schweiz](carrier:dpd-ch) | 14 Ziffern; auf DPDs Formularen für Versender steht „bitte mit 060 beginnen“. Peek nimmt die Nummer wie bei DPD Deutschland auch mit einem Prüfzeichen dahinter an, myDPD will nur die 14 Ziffern |
| GLS | Paketnummer oder Track-ID von der Benachrichtigungskarte. Eine Länge nennt GLS nicht |
| [GLS Deutschland](carrier:gls-de) | In Peeks Paketdienst-Daten 11 Ziffern, 12 Ziffern mit einer Prüfziffer am Ende oder 8 Zeichen aus Buchstaben und Ziffern, dazu die sechsstellige Track-ID von der Karte, wenn sie nur aus Buchstaben besteht |
| [GLS Schweiz](carrier:gls-ch) | kein Format veröffentlicht, auch nicht von der Schweizerischen Post, die GLS-Pakete dort zustellt. In Peeks Paketdienst-Daten dieselben Formen wie bei GLS Deutschland |
| [UPS](carrier:ups) | `1Z` plus 16 Buchstaben und Ziffern, 18 Zeichen insgesamt, etwa `1Z999AA10123456784`, ein Beispiel mit gültiger UPS-Prüfziffer |
| [J&T Express Germany](carrier:j-and-t-de) | in Peeks Paketdienst-Daten `JTDE` plus 12 Ziffern, 16 Zeichen insgesamt; Peek erkennt die Nummer sofort |
| [FedEx](carrier:fedex) | in Peeks Paketdienst-Daten 12 oder 15 Ziffern, jeweils mit einer Prüfziffer am Ende. 12 Ziffern passen auch zu DHL und GLS, 15 auch zu DPD |
| [Österreichische Post](carrier:austrian-post) | ihre Hilfe zeigt als Beispiele 22 Ziffern ab `10` und eine Postnummer aus Deutschland, mit `DE` am Ende. In Peeks Paketdienst-Daten gehört das Postformat aus zwei Buchstaben, neun Ziffern und `AT` sicher zur Österreichischen Post, 22 oder 24 Ziffern nur vielleicht |
| Schweizerische Post | 18 Ziffern ab `98` oder `99`, mit oder ohne Punkte und Leerzeichen: die Barcode-Nummer für Sendungen innerhalb der Schweiz, auf Paketen von Geschäftskunden gedruckt wie `99.34.123456.99999980`; oder das Postformat mit `CH` am Ende |
| [Quickpac](carrier:quickpac) | 18 Ziffern, sagt Quickpac, aber nicht, wie sie beginnen. In Peeks Paketdienst-Daten: ab `44` |
| [Planzer](carrier:planzer) | kein Format veröffentlicht. In Peeks Paketdienst-Daten 20 Ziffern ab `91346097`, eine geteilte Planzer-Sendung 13 Ziffern ab `99990` |
| Amazon | in Peeks Paketdienst-Daten `TBA`, `TBC` oder `TBM` plus 12 Ziffern oder ein Ländercode plus 10 Ziffern, mehr dazu weiter unten |
| [YunExpress](carrier:yunexpress) | `YT` + 16 Ziffern; `YT` + 13 Ziffern ist YTO Express |
| [4PX](carrier:4px) | `4PX` + 13 Ziffern + `CN`. Ein Beispiel veröffentlicht 4PX nicht, seine Tracking-Seite nimmt 5 bis 50 Buchstaben und Ziffern an. `LP` + 13 Ziffern + `CN` ist wahrscheinlich auch 4PX |
| [Yanwen](carrier:yanwen) | `BYS` + 9 Ziffern, oder zwei Buchstaben, 9 Ziffern und `YP`, oft ab `UL` oder `UK`. Ein Beispiel veröffentlicht Yanwen nicht. `YW`, drei Buchstaben und 12 Ziffern ist Yanwens eigener Zustelldienst in den USA |
| [Cainiao](carrier:cainiao) (AliExpress) | `DOFR` oder `CNFR` plus 13 Ziffern und `HD` sowie `CNG` oder `AP` plus 14 Ziffern sind Cainiao; `LP` plus 14 Ziffern ist wahrscheinlich Cainiao, aber nicht sicher. So steht es in Peeks Paketdienst-Daten, Cainiao selbst beschreibt diese Formen nicht |
| [China Post](carrier:china-post), EMS | das Postformat mit `CN` am Ende. Internationale EMS-Nummern beginnen mit `E` |

Bei Hermes merkst du sofort, wenn die Länge nicht stimmt. Die Sendungsverfolgung meldet dann `Sendungsnummer muss aus 14-20 Zeichen bestehen (Buchstaben, Zahlen).`

### Sendungsnummer beginnt mit JJD, 0034 oder H?

Auf seinen Hilfeseiten nennt DHL nur die Länge, kein Format. In den Paketdienst-Daten, die Peek nutzt, gehören aber zu DHL: Nummern ab `JJD` (folgen genau 16 Ziffern, ist eher InPost gemeint), wahrscheinlich auch `JD` plus 18 Ziffern, viele 18-stellige Nummern ab `34043` mit einer Prüfziffer am Ende und 20 Ziffern ab `00340433`, `00340434` oder `00340435`, dazu Postnummern ab `C`, `L` oder `R` mit `DE` am Ende, etwa `RR000000005DE`. `JD01` plus 16 Ziffern und `JJD0146` plus 14 Ziffern sind DHL Express, `JJD000090` plus 14 bis 16 Ziffern ist DHL eCommerce in den Niederlanden, `JJD000061`, `JJD000268`, `JJD000269` oder `JJD000368` plus 14 Ziffern DHL eCommerce Iberia (Spanien und Portugal). `H` plus 16 bis 19 Ziffern ist Hermes. Beginnt die Nummer mit `DE`, lies den Abschnitt zu Amazon.

## Wie viele Stellen hat eine Sendungsnummer?

Eine feste Länge gibt es nicht. Hier die Längen, die die Paketdienste selbst nennen. Die Überschneidungen zeigen, warum eine Nummer ohne Buchstaben zu mehreren passen kann:

| Länge | Wer sie nutzt |
| --- | --- |
| 10 Ziffern | DHL Express; bei DHL die kürzeste mögliche Länge |
| 12 Ziffern | in Peeks Paketdienst-Daten FedEx, DHL und GLS, jeweils mit Prüfziffer |
| 13 Zeichen | jede Post im Postformat, etwa `RR000000005CH` |
| 14 Stellen | DPD; auch bei Hermes möglich |
| 15 Ziffern | in Peeks Paketdienst-Daten FedEx; DPD, wenn hinter den 14 Ziffern eine Prüfziffer steht |
| 18 Ziffern | Schweizerische Post, ab `98` oder `99`; Quickpac; in Peeks Paketdienst-Daten DHL, ab `34043` |
| 20 Ziffern | DHL, in Peeks Paketdienst-Daten ab `00340433`, `00340434` oder `00340435` |
| 22 Ziffern | Österreichische Post, ab `10`; USPS bei Paketen aus den USA |
| 14 bis 20 Zeichen | Hermes |
| 10 bis 39 Stellen | DHL |

## Sendungsnummer beginnt mit TBA oder DE: Ist das Amazon?

Wenn die Länge stimmt, ja. In Peeks Paketdienst-Daten steht `TBA`, `TBC` oder `TBM` plus 12 Ziffern für [Amazon Logistics](carrier:amazon-logistics), Amazons eigenen Lieferdienst, oder für [Amazon Shipping](carrier:amazon-shipping), wenn Amazon das Paket für einen anderen Shop bringt. Dasselbe gilt für einen Ländercode wie `DE`, `AT` oder `CH` plus 10 Ziffern. In Amazons eigener Anleitung zur Sendungsverfolgung kommen diese Nummern nicht vor: Du wählst unter „Meine Bestellungen“ die Bestellung aus und klickst auf „Lieferung verfolgen“.

## Was bedeuten zwei Buchstaben, neun Ziffern und DE, AT oder CH am Ende?

Die nationalen Postunternehmen nutzen ein gemeinsames Format mit 13 Zeichen, festgelegt vom Weltpostverein (UPU) in seinem Standard S10. So ist es aufgebaut:

:::anatomy RR 00000000 5 CH
- RR | Art der Sendung: R für Einschreiben
- 00000000 | Seriennummer, acht Ziffern
- 5 | Prüfziffer, aus der Seriennummer berechnet
- CH | Land, das die Nummer vergeben hat: die Schweiz
:::

Bei Sendungen über die Grenze verrät der erste Buchstabe die Art der Sendung. Im Inland dürfen die Postunternehmen die Buchstaben anders belegen.

- `E`: EMS, der Expressdienst der Postunternehmen
- `C`: Paket
- `R`: Einschreiben
- `L`: Brief mit Sendungsverfolgung
- `V`: Wertbrief
- `U`: Ware im Brief, ohne Sendungsverfolgung für dich

Die letzten zwei Buchstaben verraten nicht immer, wo das Paket aufgegeben wurde. Laut UPU taugt der Ländercode nicht als verlässlicher Hinweis auf die Herkunft: Die Schweizerische Post nutzt `CH` auch für Sendungen, die sie aus ihren Niederlassungen im Ausland verschickt. Und hat ein Land mehrere Postunternehmen, verrät der Code allein nicht, welches die Nummer vergeben hat.

Die Prüfziffer fängt Tippfehler ab. So prüfst du eine Nummer:

1. Multipliziere die acht Ziffern der Seriennummer der Reihe nach mit 8, 6, 4, 2, 3, 5, 9 und 7 und addiere die Ergebnisse.
2. Teile die Summe durch 11 und zieh den Rest von 11 ab.
3. Aus 10 wird 0, aus 11 wird 5.

Bei `RR000000005CH` sind alle acht Ziffern der Seriennummer 0: Die Summe ist 0, geteilt durch 11 bleibt der Rest 0, und 11 − 0 = 11, also wird daraus 5. Fällt eine abgetippte Postnummer durch diesen Test, such nach einer falschen Ziffer oder einem Zahlendreher.

### Sendungsnummer beginnt mit LX, RT oder CY?

Hat sie 13 Zeichen, also zwei Buchstaben, neun Ziffern und zwei Buchstaben, ist es meist eine Postnummer. Der erste Buchstabe nennt die Art der Sendung: `L` einen Brief mit Sendungsverfolgung, `R` ein Einschreiben, `C` ein Paket. Den zweiten Buchstaben wählt die Post, die die Nummer vergibt, und das Ende nennt ihr Land: `DE` für Deutschland, `AT` für Österreich, `CH` für die Schweiz, `CN` für China. Eine längere Nummer mit denselben Anfangsbuchstaben hat dieses Format nicht: Dann nennt dir die Versandmail den Paketdienst.

> Beginnt die Postnummer einer Sendung aus dem Ausland mit `U` (`UA` bis `UZ`), ist sie nicht zum Mitverfolgen gedacht. Die UPU reserviert diesen Bereich für Waren im Brief, die für Kunden keine Sendungsverfolgung haben, und die belgische Post bpost schreibt klar: Wenn der Strichcode mit dem Buchstaben U beginnt, „kann die Sendung nicht verfolgt werden“. Rechne nicht damit, dass später doch noch Scans auftauchen.

## Bestellnummer oder Containernummer: Warum ist meine Nummer keine Sendungsnummer?

Die Bestellnummer stammt vom Shop, und DHL erinnert daran, dass sie keine Sendungsnummer ist. Hast du nur eine Bestellnummer oder einen Code von der Benachrichtigungskarte, lies nach, [wo du die Sendungsnummer findest](guide:find-tracking-number).

Drei Bestellnummern, die oft statt der Sendungsnummer eingefügt werden, erkennt das Feld oben und sagt dir, wo die Sendungsnummer steht: Amazon (`000-0000000-0000000`, drei, sieben und sieben Ziffern), Shein (`GSH` plus 12 Buchstaben oder Ziffern) und Temu (`PO-000-` plus 17 Ziffern). Bei Temu tippst du unter „Deine Bestellungen“ neben der Bestellung auf „Verfolgen“; mehr dazu unter [Temu-Sendungsverfolgung](guide:temu-orders).

Auch eine Containernummer ist keine Sendungsnummer: drei Buchstaben für den Eigentümer, ein `U`, sechs Ziffern und eine Prüfziffer, etwa `TEMU1234565` (erfunden). Sie bezeichnet einen Seecontainer, kein Paket, und kein Paketdienst verfolgt damit ein Paket. Im Register der Container-Eigentümercodes, das das Bureau International des Containers (BIC) führt, gehört `TEMU` dem Container-Vermieter Textainer, nicht dem Shop Temu. Fügst du eine solche Nummer hinzu und antwortet kein Paketdienst, schreibt Peek „Das sieht nach einer Containernummer aus. Die Sendungsnummer steht in der Versandmail oder bei der Bestellung.“ und bietet „Paketdienst wählen“ an.

## Warum ändert sich meine Sendungsnummer unterwegs?

Ein Paket, das eine Grenze überquert, wechselt oft den Paketdienst, und jeder kann sein eigenes Etikett aufkleben. Die UPU erlaubt der Post im Zielland, neben die ursprüngliche Nummer einen eigenen Strichcode zu setzen, solange er nicht das 13-stellige Postformat hat.

:::journey
- shop | Verkäufer | Druckt das Etikett und die erste Nummer
- plane | Langstrecke | Reist mit dieser ersten Nummer
- customs | Zoll | Kontrolle in deinem Land
- handover | Paketdienst vor Ort | Kann ein eigenes Etikett und eine neue Nummer aufkleben
- home | Deine Haustür | Die letzten Scans stehen vielleicht unter der neuen Nummer
:::

- **Postsendungen** sind der einfache Fall: Die UPU erlaubt nur eine S10-Nummer pro Sendung, deshalb funktioniert sie meist bei der Post im Absender- und im Empfängerland.
- **Eine zweite Nummer der Post im Zielland** zeigt der UPU-Standard als Beispiel: Eine Importsendung bekommt dort zusätzlich `98.00.802077.23271453`, mit Punkten wie bei der Schweizerischen Post, und die Post verknüpft beide Nummern.
- **AliExpress mit Economy-Versand:** Laut Cainiao endet die Sendungsverfolgung bei der Übergabe an den Paketdienst im Zielland, und der Verkäufer kann dir sagen, wie du diesen erreichst. Mehr dazu unter [Paket aus China verfolgen](guide:tracking-from-china).
- **Zoll:** Seit dem 1. November 2026 kommt bei Online-Bestellungen von außerhalb der EU eine Bearbeitungsgebühr von 2 € pro Warenart dazu, egal wie viel die Ware kostet. Laut DHL zahlst du sie nicht bei der Zustellung, sondern meist schon beim Kauf. In der Schweiz gilt sie nicht. Mehr dazu unter [Paket beim Zoll](guide:customs).

### Sendungsnummer ungültig oder nicht gefunden?

Findet die Sendungsverfolgung nichts, ist die Nummer nicht unbedingt falsch abgetippt. Meldet die DHL-Sendungsverfolgung `Die eingegebene Sendungsnummer ist ungültig`, nennt DHL außer einem Zahlendreher diese Gründe: Bei DHL Paket kann es bis zu 24 Stunden dauern, bis die Sendung erscheint. Es ist ein DHL Päckchen ohne Sendungsverfolgung, also ein DHL Päckchen International oder ein vor 2027 verschicktes. Es ist ein Paket aus dem Ausland, eine Express- oder eine Briefsendung, die du in einer anderen Sendungsverfolgung findest. Oder die Sendung wurde gar nicht mit DHL verschickt. Hat die Nummer für einen Paketdienst ein Zeichen zu wenig oder zu viel und antwortet keiner, sagt Peek das auf peektracker.com. Bei einer `1Z`-Nummer mit 17 Zeichen steht dort „Das beginnt wie eine Sendungsnummer von UPS, aber ein Zeichen fehlt. Vielleicht ist es ein Tippfehler: Vergleiche die Nummer mit deiner Versandnachricht.“ Ist die Nummer gültig, tut sich aber nichts, lies nach, [warum sich die Sendungsverfolgung nicht aktualisiert](guide:tracking-not-updating).

:::sources
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – das Postformat, seine Buchstaben, Prüfziffer und Ländercode, die zusätzliche Nummer der Zielpost
- [DHL: Hilfe bei Problemen mit Sendungsverfolgung](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/sendungsverfolgung/probleme-loesungen.html) – 10 bis 39 Stellen, keine Bestellnummer, Päckchen, Briefprodukte mit Sendungsverfolgung, Gründe für „ungültig“
- [DHL Express Niederlande: DHL Express or DHL eCommerce number](https://www.dhlexpress.nl/en/consumer/faq/express-account-zendingsnummer/my-shipment-number-dhl-express-or-dhl-ecommerce) – 10 Ziffern
- [Deutsche Post: Sendungsverfolgung für Briefe und Pakete](https://www.deutschepost.de/de/s/sendungsverfolgung.html) – Einschreiben, Basis-Sendungsverfolgung mit der Post & DHL App
- [Hermes: Sendungsverfolgung](https://www.myhermes.de/empfangen/sendungsverfolgung/) – 14 bis 20 Zeichen
- [DPD Deutschland: Wo finde ich meine Paketnummer?](https://www.dpd.com/de/de/faq/wo-finde-ich-meine-paketnummer/) – 14 Zeichen
- [DPD Österreich: Wo finde ich die Paketnummer?](https://www.dpd.com/at/de/faq/wo-finde-ich-die-paketnummer-2/) – 14 Stellen
- [DPD Schweiz: Haftung für Versender](https://www.dpd.com/ch/de/supportcenter/alles-ueber-haftung/haftung-versender/) – Paketnummer mit 060
- [GLS Österreich: Sendungsverfolgung](https://gls-group.com/AT/de/paket-verfolgen/) – Paketnummer und Track-ID auf der Benachrichtigungskarte
- [Universal Parcel Scraper: UPS](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ups) – 1Z-Nummern und ihre Prüfziffer
- [Österreichische Post: FAQ Privatkund\*innen](https://www.post.at/p/c/faq-privat) – Beispiele: 22 Ziffern ab 10 und eine Postnummer mit DE am Ende
- [Schweizerische Post: Anleitung Barcode für Geschäftskunden](https://www.post.ch/-/media/post/gk/dokumente/1864-anleitung-barcodes-gk.pdf?sc_lang=de) – 18 Ziffern ab 99, die Punkte im Klartext
- [Quickpac: FAQ (auf Englisch)](https://quickpac.ch/en/faq) – jedes Paket hat eine 18-stellige Nummer
- [USPS: Publication 199, Intelligent Mail package barcode](https://postalpro.usps.com/pub199) – 22 Ziffern
- [About Amazon Deutschland: Amazon-Lieferung: einfache Bestellung und Verfolgung](https://www.aboutamazon.de/news/amazon-prime-und-shopping/amazon-lieferoptionen-sendung-verfolgen) – Sendungsverfolgung unter „Meine Bestellungen“ mit „Lieferung verfolgen“
- [DHL: Fragen zur Einfuhrverzollung](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/themen/international/zoll/fragen-zu-einfuhrverzollung.html) – 2 € Bearbeitungsgebühr je Warenart ab 1. November 2026, nicht bei der Zustellung bezahlt
- [EU-Kommission: EU customs reform (auf Englisch)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € ab 1. November 2026
- [Universal Parcel Scraper: carrier catalog](https://github.com/plhery/universal-parcel-scraper/blob/main/data/catalog.json) – JJD, JD, 34043, 00340433 bis 00340435, Postnummern mit DE (DHL), JTDE + 12 Ziffern (J&T Express Germany), JD01 und JJD0146 (DHL Express), JJD000090 (DHL eCommerce Niederlande), JJD000061, JJD000268, JJD000269 und JJD000368 plus 14 Ziffern (DHL eCommerce Iberia), AT am Ende sowie 22 und 24 Ziffern (Österreichische Post), 12 und 15 Ziffern (FedEx), H, TBA und Ländercode plus 10 Ziffern in Peeks Paketdienst-Daten, dazu YT + 16 Ziffern (YunExpress), YT + 13 Ziffern (YTO Express), 44 (Quickpac), 91346097 und 99990 (Planzer), DOFR, CNFR, AP, LP und CNG (Cainiao), 4PX und LP + 13 Ziffern + CN (4PX), 98 und 99 (Schweizerische Post), BYS, YP und YW (Yanwen), die Formen von GLS Deutschland und GLS Schweiz sowie das Prüfzeichen hinter DPD-Nummern
- [YunExpress: YunTrack](https://www.yuntrack.com/) – Nummern ab YT
- [4PX: Global Order Tracking](https://track.4px.com/) – 5 bis 50 Buchstaben und Ziffern
- [Yanwen: YW Tracking (auf Englisch)](https://track.yw56.com.cn/en/index) – Yanwens Tracking-Seite, kein Beispiel veröffentlicht
- [Cainiao: Help centre](https://global.cainiao.com/helpDoc.htm) – beim Economy-Versand keine Sendungsverfolgung nach der Übergabe
- [bpost: Kann ich mein Paket online verfolgen?](https://www.bpost.be/de/faq/kann-ich-mein-paket-online-verfolgen) – Strichcodes mit U lassen sich nicht verfolgen
- [BIC: Container Identification Number (auf Englisch)](https://www.bic-code.org/identification-number/) – Eigentümercode, U für Frachtcontainer, sechsstellige Seriennummer und Prüfziffer
- [BIC: Registered BIC Code TEMU (auf Englisch)](https://www.bic-code.org/bic-codes/temu/) – Textainer Equipment Management
- [Textainer (auf Englisch)](https://www.textainer.com/) – Container-Vermietung
- [Peek: Routing (auf Englisch)](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – wie Peek den Paketdienst einer mehrdeutigen Nummer bestätigt: höchstens fünf auf einmal, nur neuere Pakete zählen, du wählst, wenn mehrere die Nummer kennen; Containernummer, auf die kein Paketdienst antwortet: wo die Sendungsnummer steht, Paketdienst wählen; Nummer mit einem Zeichen zu wenig oder zu viel: vielleicht ein Tippfehler
:::
