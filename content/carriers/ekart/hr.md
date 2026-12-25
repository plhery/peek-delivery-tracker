---
title: Ekart praćenje pošiljke: ID brojevi, statusi i RTO
description: Pratite Ekart Logistics paket u Indiji: format 14-znakovnog ID-a, što znače InscannedAtDH, undelivered_attempted i RTO, te kome se obratiti.
slug: ekart-pracenje-posiljke
published: 2026-12-05
updated: 2026-12-26
---

Pratite Ekart (eKart Logistics) paket u Indiji tako da zalijepite njegov 14-znakovni ID za praćenje (tri slova, `C`, `P` ili `R` i deset znamenki — poput `FMPP…`) u gornje polje ili na ekartlogistics.in. Uzmite ID za praćenje (ne broj narudžbe trgovine) iz poruke prodavatelja o slanju. Ako praćenje pokazuje `InscannedAtDH`, vaš je paket u dostavnom centru prije izlaska na dostavu; `ShipmentRtoConfirmed` ili `Marked RTO` znači povrat prodavatelju — najprije se javite trgovini ili platformi, jer Ekart ne navodi telefonski broj za primatelje.

## ID za praćenje Ekart: kako izgleda

Peekov kod prepoznaje Ekartove ID-ove za praćenje kao tri slova, zatim `C`, `P` ili `R`, zatim deset znamenki: ukupno 14 znakova. S izmišljenim znamenkama:

| ID za praćenje (izmišljen) | Što je to |
| --- | --- |
| `FMPP4829105736` | Jedna od skupina slova koje Peek povezuje s Ekartom (navedene dolje), zatim `C`, `P` ili `R` i deset znamenki. Peek prepoznaje Ekart samo po obliku. |
| `ABCP4829105736` | Druga slova na početku, isti raspored. Može biti Ekartov, ali Peek to ne može znati samo iz oblika, pa pita Ekart (vidi dolje). |

Skupine slova koje Peek povezuje s Ekartom su `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` i `TEL`. Razmaci i mala slova nisu važni kad zalijepite ID u Peek. Dvije iznimke: ID koji počinje s `PB` u ovom rasporedu čita se kao [Parcelforce](carrier:parcelforce), britanski kurir, a onaj koji počinje s `HRBC` ne nudi se kao Ekart jer odgovara obliku AliExpressa. Ako je vaš paket iz indijske trgovine, pritisnite "Change" i odaberite Ekart.

Koristite ID za praćenje, a ne broj narudžbe trgovine. Ne možete ga pronaći? Potražite Ekartovu poveznicu za praćenje u poruci trgovine ili pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## Objašnjenje statusa praćenja Ekart

Ekartovo praćenje navodi svako skeniranje s datumom, vremenom i gradom. Neki su redci na običnom engleskom, poput `Shipment Created`. Drugi su kod praćen crticom i nazivom čvorišta, poput `InscannedAtDH` i potom čvorišta. Redci koje Peekov kod poznaje iz Ekartova praćenja, otprilike redoslijedom kojim ih paket prima:

| Ekart navodi | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Prodavatelj je naručio Ekart. Ekart još nema paket. | "Label created" |
| `OutForPickupEvent` | Ekartova vožnja za preuzimanje na putu je prema prodavatelju. Paket je još kod prodavatelja. | "Label created" |
| `NotPickedEvent` | Preuzimanje nije uspjelo: paket je još kod prodavatelja. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart je preuzeo paket od prodavatelja. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` i sljedeće čvorište | Kreće se Ekartovom mrežom, između čvorišta. | "In transit" |
| `Expected` | Čvorište prema kojem putuje obaviješteno je da paket dolazi. | "In transit" |
| `Received`, `Received at` i čvorište | Stigao u Ekartovo čvorište. | "In transit" |
| `InscannedAtFacility` | Skeniran pri ulazu u Ekartov objekt. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | U dostavnom čvorištu (DH) za vaše područje: slijedi dostava. | "In transit" |
| `Out For Delivery` | Danas na ruti dostave. | "Out for delivery" |
| `Delivered` | Dostavljen vama. Nakon retka RTO: vraćen prodavatelju (dolje). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Dostava je pokušana i nije uspjela. U istom trenutku pokraj čvorišta može se pojaviti `undelivered_update`. | "Delivery attempted" |
| `undelivered_unattempted` | Ruta dostave završila je bez pokušaja. | "Delivery attempted" |
| `Unsuccessful` i razlog, poput `Unsuccessful Unable to attempt delivery due to operational issues` ili `Unsuccessful Undelivered. (Rescheduled to: …)` | Dnevna ruta dostave završila je bez isporuke, opisano riječima. Datum nakon `Rescheduled to:` dan je sljedećeg pokušaja. Redak `Unsuccessful` o preuzimanju ne tumači se tako. | "Delivery attempted" |
| `PickupCancel` | Preuzimanje je otkazano prije nego što je paket ušao u Ekartovu mrežu. | "Needs attention" |
| `ShipmentRtoConfirmed` | Povrat prodavatelju (RTO) je potvrđen: paket ide natrag. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Riječima, nakon ruta bez isporuke: paket je označen za povrat prodavatelju s razlogom nakon dvotočke. Kasniji redci prikazuju povratak. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Na putu natrag prema prodavatelju. | "Return in progress" |

**RTO.** Peek tumači `ShipmentRtoConfirmed`, redak `Marked RTO` ili svaki redak čiji kod počinje s `Rto` ili `Return` kao početak povrata prodavatelju: taj i svaki kasniji redak odnose se na povratak. `InscannedAtDH` tada znači čvorište prodavatelja, a ne vaše, dok kasniji `Delivered` znači da je paket stigao prodavatelju: Peek ga prikazuje kao "Returned to sender", a ne "Delivered". Više u [što znače statusi praćenja](guide:tracking-statuses).

## Kako Ekart dostavlja u Indiji

Peekov kod poznaje Ekart samo u Indiji. Redci iznad prate rutu: preuzimanje od prodavatelja, Ekartova čvorišta, dostavni centar u vašoj blizini i zatim rutu dostave. Peek ne predaje Ekartove pakete nijednom drugom dostavljaču.

Prema Ekartovim čestim pitanjima za prodavatelje, rok dostave ovisi o poštanskom broju (pincode) na kojem se paket preuzima od prodavatelja, a nakon neuspjele dostave Ekart pokušava još tri puta. Prodavatelj može na zahtjev kupca promijeniti termin dostave sve dok paket nije označen kao RTO. Ako želite drugi dan, pitajte trgovinu koja je angažirala Ekart. Pogledajte [propuštena dostava](guide:missed-delivery).

## Ekart praćenje se ne ažurira, RTO ili nedostavljeno

**Zapelo na `Shipment Created` ili `Pickup Requested`.** Prodavatelj je naručio Ekart, ali još nije predao paket. `NotPickedEvent` znači neuspjelo preuzimanje. Pitajte prodavatelja kada će biti poslan.

**Danima bez novog skeniranja.** Kad naručeni, preuzeti ili paket u tranzitu četiri dana nema novo skeniranje, Peek ga označava danom tog skeniranja: "No tracking update since Mon 12 Oct". Pitajte trgovinu što ga zadržava. Pogledajte [zašto praćenje prestaje s ažuriranjem](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` ili `Unsuccessful`.** Dostava se nije dogodila; `Rescheduled to:` navodi dan kad Ekart planira pokušati ponovno. Sljedeći redci praćenja pokazuju ide li paket opet van ili se vraća. Provjerite ima li trgovina vašu točnu adresu i telefonski broj.

**`ShipmentRtoConfirmed` ili `Marked RTO: ORDER_REJECT`.** Paket se vraća prodavatelju. Kad Ekartovo praćenje pokaže `Delivered` ondje, Peek prikazuje "Returned to sender". Zatražite od trgovine povrat novca ili ponovno slanje: pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

**`PickupCancel`.** Preuzimanje od prodavatelja je otkazano pa paket nikad nije ušao u Ekartovu mrežu. Pitajte prodavatelja stiže li vaša narudžba i dalje.

**Dostavljeno, ali ništa nije stiglo.** Provjerite s ukućanima, susjedima i zaštitarom ili recepcijom zgrade, pa javite trgovini. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** Pitajte prodavatelja ili platformu na kojoj ste kupili: oni su angažirali Ekart. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [oštećeni paketi](guide:damaged-parcel).

## Korisnička služba i kontakt Ekart

Ekartova web-stranica ne navodi telefonski broj ni e-poštu za primatelje; njezina stranica s čestim pitanjima upućuje prodavatelje na zahtjev na portalu na koji se odgovara u roku od 24 sata. Za narudžbu se najprije obratite trgovini ili platformi na kojoj ste kupili: oni su angažirali Ekart, a povrat novca ili novi paket dolaze od njih.

Prije nego što platite išta što traži SMS o paketu, pročitajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts).

## Pratite Ekart paket pomoću Peeka

Zalijepite ID za praćenje u [Peek](/). S jednom od gore navedenih skupina slova, nakon kojih slijedi `C`, `P` ili `R`, Peek odmah navodi Ekart ("Detected carrier"); "Change" odabire drugog dostavljača. S drugim slovima na početku Peek prikazuje "Checking tracking services…" i pita Ekartovo praćenje ima li taj ID: čim prikaže skeniranje, Peek javlja "Ekart has this parcel." i prati ga ondje. Ako Ekartovo praćenje još nema ništa za njega, Peek pita servise za praćenje; želite li svejedno Ekartove vlastite retke, pritisnite "Change", gdje se Ekart nalazi pod "Fits this number", i odaberite ga.

Lijepljenje Ekartove poveznice za praćenje (ekartlogistics.com, zatim shipmenttrack i ID) također radi: Peek iz nje preuzima ID i navodi Ekart bez obzira na slova. Ako je prodavatelj umjesto toga poslao poveznicu shiprocket.co, možete zalijepiti nju: Peek tada prati paket na stranici za praćenje [Shiprocket](carrier:shiprocket), a ne na Ekartovoj. Ručni odabir Ekarta za bilo što osim četiri slova i deset znamenki prikazuje "doesn’t issue numbers like this one".

Uvršten pod Ekart, paket prikazuje "Waiting for Ekart" do prvog Ekartova skeniranja. Dva dana nakon što Ekart prvi put javi da ne poznaje broj, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Paket dodan bez dostavljača prikazuje "No tracking history yet". Peek čita Ekartovo vlastito praćenje bez računa ili broja telefona: svaki redak Ekartovim riječima, uključujući kodove, s točnim vremenom i gradom koji Ekart daje, najnovije prvo i bez ponavljanja. Vremena se prikazuju u vremenskoj zoni vašeg uređaja; na peektracker.com te u aplikacijama za iPhone i Android povijest završava natpisom "Times are in your time zone:" i njezinim nazivom. Prikazuje Ekartov očekivani datum dostave dok je paket na putu k vama i uklanja ga kad je dostavljen ili se vraća.

Dok držite paket otvorenim, ili na dan dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, ili svake 2 minute od 6:00 po indijskom vremenu na dan kad Ekart skenira paket za dostavu, dok Ekartovo vlastito praćenje odgovara (samo putem servisa za praćenje svaki sat, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana dok ga držite otvorenim ili su obavijesti uključene); inače svaki sat. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Nakon dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier") provjerava svaki sat, a svakih 6 sati nakon sedam dana bez novosti na "Label created". Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Obavijesti: "Every scan", "Important steps" ili "Delivery only". Peek ne može kontaktirati Ekart ni trgovinu umjesto vas.

## Pitanja o Ekart praćenju

### Kako mogu pratiti svoj paket Ekart Logistics?

Zalijepite 14-znakovni ID za praćenje iz e-pošte ili SMS-a o slanju trgovine u gornje polje u Peeku ili ga unesite na ekartlogistics.in (ili zalijepite poveznicu `ekartlogistics.com/shipmenttrack/…` izravno u Peek). Koristite ID za praćenje, a ne broj narudžbe trgovine.

### Kako izgleda Ekart ID za praćenje?

Ekart ID za praćenje ima 14 znakova: tri slova, zatim `C`, `P` ili `R`, zatim deset znamenki — na primjer `FMPP4829105736` (izmišljen). Peek automatski prepoznaje 17 uobičajenih prefiksa (uključujući `FMP`, `DEL`, `MYN`, `MYS`, `SHO` i `SRT`) i provjerava Ekartovo praćenje za druge četveroslovne prefikse.

### Što znači InscannedAtDH u Ekart praćenju?

`InscannedAtDH` (i `PrimaryDHInscan`) znači da je paket skeniran u Ekartovu dostavnom čvorištu (DH). Na putu k vama to je lokalno čvorište prije `Out For Delivery`; nakon skeniranja RTO to je čvorište prodavatelja.

### Što znače undelivered_attempted i RTO u Ekart praćenju?

`undelivered_attempted` ili `Unsuccessful` znači da je ruta dostave završila bez isporuke (datum nakon `Rescheduled to:` pokazuje sljedeći pokušaj). `ShipmentRtoConfirmed` ili `Marked RTO: ORDER_REJECT` pokreće Return to Origin (RTO): paket se vraća prodavatelju, a kasniji sken `Delivered` znači da ga je prodavatelj primio natrag.

### Koji je broj korisničke službe Ekarta za nestali ili zakasnjeli paket?

Ekartova web-stranica ne objavljuje broj telefona ni e-poštu korisničke službe za primatelje (njezina česta pitanja pokrivaju zahtjeve na portalu za prodavatelje s odgovorom u 24 sata). Obratite se trgovini ili platformi na kojoj ste naručili zbog kašnjenja, povrata novca kod RTO-a ili zamjene.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – tri ponovna pokušaja dostave, promjena termina prije RTO-a, podrška za prodavatelje putem zahtjeva na portalu, s odgovorom u roku od 24 sata
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – nazivi, oblici ID-ova za praćenje i kako ih Peek prepoznaje, poveznice za praćenje, Ekartovo praćenje, tekstovi i kodovi skeniranja sa statusima, RTO, očekivani datum dostave
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprocketove poveznice za praćenje
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici PB za Parcelforce i HRBC za AliExpress, dostavljači koje prepoznavanje ispituje, predaje
:::
