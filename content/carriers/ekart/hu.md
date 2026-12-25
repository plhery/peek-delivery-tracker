---
title: Ekart csomagkövetés: azonosítók, státuszok és RTO
description: Kövesd az Ekart Logistics csomagodat Indiában: 14 karakteres azonosító formátum, InscannedAtDH, undelivered_attempted és RTO jelentése, kapcsolat.
slug: ekart-csomagkovetes
published: 2026-12-05
updated: 2026-12-26
---

Kövesd nyomon az Ekart (eKart Logistics) csomagodat Indiában a 14 karakteres nyomkövetési azonosító (három betű, `C`, `P` vagy `R`, majd tíz számjegy — például `FMPP…`) a fenti mezőbe illesztésével vagy az ekartlogistics.in oldalon. Használd az eladó feladási üzenetében lévő nyomkövetési azonosítót (nem az áruház rendelésszámát). Ha a követés `InscannedAtDH` státuszt mutat, a csomagod a kézbesítési központban van a kiszállítás előtt; a `ShipmentRtoConfirmed` vagy `Marked RTO` visszaküldést jelent az eladónak — először az áruházzal vagy piactérrel vedd fel a kapcsolatot, mivel az Ekart nem közöl telefonszámot címzetteknek.

## Ekart nyomkövetési azonosító: hogyan néz ki

A Peek kódja az Ekart nyomkövetési azonosítóit három betű, majd `C`, `P` vagy `R`, majd tíz számjegy alakban ismeri fel: összesen 14 karakter. Kitalált számjegyekkel:

| Nyomkövetési azonosító (kitalált) | Mi ez |
| --- | --- |
| `FMPP4829105736` | A Peek által az Ekarthez társított betűcsoportok egyike (alább felsorolva), majd `C`, `P` vagy `R` és tíz számjegy. A Peek pusztán az alak alapján megnevezi az Ekartot. |
| `ABCP4829105736` | Más betűk az elején, azonos szerkezet. Lehet Ekart-azonosító, de a Peek pusztán az alakból nem tudja eldönteni, ezért megkérdezi az Ekartot (lásd alább). |

A Peek által az Ekarthez kötött betűcsoportok: `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` és `TEL`. A szóközök és kisbetűk nem számítanak, amikor beilleszted az azonosítót a Peekbe. Két kivétel van: ebben a szerkezetben a `PB` kezdetű azonosítót a brit [Parcelforce](carrier:parcelforce) futárszolgálat kódjaként olvassa, a `HRBC` kezdetűt pedig nem ajánlja fel Ekartként, mert AliExpress-formátumra illik. Ha a csomagod indiai üzletből érkezett, nyomd meg a "Change" opciót és válaszd az Ekartot.

A nyomkövetési azonosítót használd, ne az áruház rendelésszámát. Nem találod? Keress egy Ekart nyomkövetési linket a bolt üzenetében, vagy lásd: [hogyan találod meg a nyomkövetési számot](guide:find-tracking-number).

## Az Ekart nyomkövetési státuszainak magyarázata

Az Ekart követője minden szkenneléshez dátumot, időpontot és várost sorol fel. Egyes sorok egyszerű angolsággal íródnak, például `Shipment Created`. Mások egy kódból, kötőjelből és a központ nevéből állnak, például `InscannedAtDH`, majd a központ. A Peek kódja által ismert Ekart-sorok, nagyjából a csomag szokásos útjának sorrendjében:

| Mit ír az Ekart | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Az eladó megrendelte az Ekartot. A csomag még nincs az Ekartnál. | "Label created" |
| `OutForPickupEvent` | Az Ekart felvételi járata úton van az eladóhoz. A csomag még az eladónál van. | "Label created" |
| `NotPickedEvent` | A felvétel meghiúsult: a csomag még az eladónál van. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Az Ekart felvette a csomagot az eladótól. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` és a következő központ | Az Ekart hálózatán belül halad a központok között. | "In transit" |
| `Expected` | A célközpont értesítést kapott arról, hogy a csomag úton van hozzá. | "In transit" |
| `Received`, `Received at` és a központ | Megérkezett egy Ekart központba. | "In transit" |
| `InscannedAtFacility` | Beolvasva egy Ekart létesítményben. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | A területedet kiszolgáló kézbesítési központban (DH): ezután következik a kézbesítés. | "In transit" |
| `Out For Delivery` | Ma kiszállítási körön van. | "Out for delivery" |
| `Delivered` | Kézbesítve neked. RTO-sor után: visszakézbesítve az eladónak (alább). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Kézbesítési kísérlet történt, de sikertelenül. Ugyanabban a pillanatban a központ mellett megjelenhet `undelivered_update` is. | "Delivery attempted" |
| `undelivered_unattempted` | A kiszállítási kör kézbesítési kísérlet nélkül zárult. | "Delivery attempted" |
| `Unsuccessful` és egy ok, például `Unsuccessful Unable to attempt delivery due to operational issues` vagy `Unsuccessful Undelivered. (Rescheduled to: …)` | A napi kiszállítási kör kézbesítés nélkül ért véget, szavakkal leírva. A `Rescheduled to:` utáni dátum a következő kísérlet napja. A felvételre vonatkozó `Unsuccessful` sort nem így értelmezi. | "Delivery attempted" |
| `PickupCancel` | A felvételt még azelőtt törölték, hogy a csomag az Ekart hálózatába került volna. | "Needs attention" |
| `ShipmentRtoConfirmed` | A visszaküldés az eladónak (RTO) megerősítve: a csomag megy vissza. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Szavakkal, sikertelen kiszállítási körök után: a csomag visszaküldésre van jelölve az eladónak, a kettőspont után az okkal. A későbbi sorok a visszautat mutatják. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Úton vissza az eladóhoz. | "Return in progress" |

**RTO.** A Peek a `ShipmentRtoConfirmed` sort, bármely `Marked RTO` sort, illetve minden `Rto` vagy `Return` kezdetű kódú sort az eladóhoz történő visszaküldés kezdeteként értelmez: az a sor és minden későbbi a visszautat jelzi. Az `InscannedAtDH` ilyenkor az eladó központját jelenti, nem a tiédet, egy későbbi `Delivered` pedig azt, hogy a csomag visszaért az eladóhoz: a Peek ilyenkor "Returned to sender" jelzést mutat, nem "Delivered"-et. Bővebben: [mit jelentenek a nyomkövetési státuszok](guide:tracking-statuses).

## Hogyan kézbesít az Ekart Indiában

A Peek kódja az Ekartot csak Indiában ismeri. A fenti sorok mutatják az útvonalat: felvétel az eladótól, az Ekart központjai, a közeledben lévő kézbesítési központ, majd a kiszállítási kör. A Peek nem ad át Ekart csomagokat más futárszolgálatnak.

Az Ekart eladóknak szóló GYIK-je szerint a kézbesítési idő attól az irányítószámtól (pincode) függ, ahol a csomagot az eladótól átveszik, és sikertelen kézbesítés után az Ekart még háromszor próbálkozik. Az eladó a vevő kérésére átütemezheti a kézbesítést, amíg a csomag nem kapott RTO-jelölést. Ha másik napot szeretnél, kérdezd a boltot, amely az Ekartot megrendelte. Lásd: [elmulasztott kézbesítés](guide:missed-delivery).

## Az Ekart követés nem frissül, RTO vagy nem kézbesítve

**Elakadt a `Shipment Created` vagy `Pickup Requested` állapotnál.** Az eladó megrendelte az Ekartot, de még nem adta át a csomagot. A `NotPickedEvent` sikertelen felvételt jelent. Kérdezd az eladót, mikor adja fel.

**Napok óta nincs új szkennelés.** Ha egy megrendelt, felvett vagy úton lévő csomagnál négy napig nincs új szkennelés, a Peek megjelöli annak a szkennelésnek a napjával: "No tracking update since Mon 12 Oct". Kérdezd meg a boltot, mi tartja fel. Lásd: [miért áll le a nyomkövetés](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` vagy `Unsuccessful`.** A kézbesítés nem történt meg; a `Rescheduled to:` megadja azt a napot, amikor az Ekart újra próbálkozik. A követő következő sorai mutatják, hogy a csomag újra kimegy-e vagy visszafordul. Győződj meg róla, hogy a boltnál helyes a címed és a telefonszámod.

**`ShipmentRtoConfirmed` vagy `Marked RTO: ORDER_REJECT`.** A csomag visszamegy az eladóhoz. Amint az Ekart követője ott `Delivered` állapotúnak mutatja, a Peek "Returned to sender" feliratot jelenít meg. Kérj a bolttól visszatérítést vagy újraküldést: lásd [visszaküldve a feladónak](guide:returned-to-sender).

**`PickupCancel`.** A felvételt az eladónál törölték, így a csomag sosem került be az Ekart hálózatába. Kérdezd meg az eladót, hogy úton van-e még a rendelésed.

**Kézbesítve, de semmi nem érkezett.** Kérdezd meg a háztartás tagjait, a szomszédokat és az épület biztonsági szolgálatát vagy recepcióját, majd jelezd a boltnak. Lásd: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

**Elveszett vagy megsérült.** Kérdezd meg az eladót vagy a piacteret, ahol vásároltál: ő rendelte meg az Ekartot. Lásd: [elveszett csomagok](guide:lost-parcel) és [sérült csomagok](guide:damaged-parcel).

## Ekart ügyfélszolgálat és elérhetőség

Az Ekart weboldala nem közöl telefonszámot vagy e-mail-címet a címzettek számára; a GYIK az eladókat a portálon nyitható jegyhez irányítja, amelyre 24 órán belül válaszolnak. Rendeléssel kapcsolatban először az áruházat vagy piacteret keresd, ahol vásároltál: ő rendelte meg az Ekartot, és a visszatérítés vagy cserecsomag tőle érkezik.

Mielőtt bármit fizetnél egy csomagos SMS kérésére, olvasd el a [csomagszállítási csaló SMS-ek](guide:delivery-scam-texts) útmutatót.

## Ekart csomag követése a Peekkel

Illeszd be a nyomkövetési azonosítót a [Peek](/) felületére. A fenti betűcsoportok egyikével, majd `C`, `P` vagy `R` karakterrel a Peek azonnal megnevezi az Ekartot ("Detected carrier"); a "Change" választással más futárszolgálatot jelölhetsz ki. Más kezdőbetűknél a Peek a "Checking tracking services…" szöveget mutatja, és megkérdezi az Ekart követőjét, hogy nála van-e az azonosító: amint megjelenik rajta egy szkennelés, a Peek azt írja: "Ekart has this parcel.", és ott követi tovább. Ha az Ekart követőjében még nincs hozzá adat, a Peek nyomkövető szolgáltatásokat kérdez meg; ha ennek ellenére az Ekart saját sorait szeretnéd, válaszd a "Change" opciót, ahol az Ekart a "Fits this number" alatt található, és jelöld ki.

Az Ekart nyomkövetési linkjének (ekartlogistics.com, majd shipmenttrack és az azonosító) beillesztése is működik: a Peek kiemeli belőle az azonosítót, és betűktől függetlenül az Ekartot választja. Ha az eladó ehelyett shiprocket.co nyomkövetési linket küldött, beillesztheted azt is: a Peek akkor a [Shiprocket](carrier:shiprocket) követőoldalán követi a csomagot, nem az Ekartén. Ha az Ekartot kézzel választod ki bármi máshoz, mint négy betű és tíz számjegy, a "doesn’t issue numbers like this one" üzenet jelenik meg.

Az Ekart alá sorolt csomag "Waiting for Ekart" feliratot mutat az Ekart első szkenneléséig. Két nappal azután, hogy az Ekart először jelzi, hogy nem ismeri a számot, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. A futárszolgálat nélkül hozzáadott csomag a "No tracking history yet" szöveget mutatja. A Peek fiók és telefonszám nélkül olvassa az Ekart saját követőjét: minden sort az Ekart szavaival és kódjaival, pontos idővel és az Ekart által megadott várossal, a legújabbal elöl és ismétlések nélkül. Az idők a készüléked időzónájában jelennek meg; a peektracker.com oldalon, valamint az iPhone- és Android-alkalmazásban az előzmények a "Times are in your time zone:" felirattal és a zóna nevével zárulnak. Mutatja az Ekart várható kézbesítési dátumát, amíg a csomag úton van hozzád, majd eltávolítja, amint kézbesítették vagy visszafordul.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőrzi, vagy 2 percenként indiai idő szerint reggel 6:00-tól azon a napon, amikor az Ekart kiszállításra beolvassa a csomagot, amíg az Ekart saját követője válaszol (kizárólag nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, és azon a napon legfeljebb 15 percenként, amíg nyitva tartod vagy be vannak kapcsolva az értesítések); egyébként óránként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Két hír nélküli nap után (12 óra után, amíg a csomag még "Label created" vagy "Received by carrier" státuszban van) óránként ellenőriz, hét hír nélküli nap után pedig a "Label created" státuszban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítések: "Every scan", "Important steps" vagy "Delivery only". A Peek nem tud helyetted kapcsolatba lépni az Ekarttal vagy a bolttal.

## Kérdések az Ekart csomagkövetésről

### Hogyan követhetem nyomon az Ekart Logistics csomagomat?

Illeszd be a 14 karakteres nyomkövetési azonosítót a bolt feladási e-mailjéből vagy SMS-éből a Peek fenti mezőjébe, vagy írd be az ekartlogistics.in oldalon (esetleg illessz be egy `ekartlogistics.com/shipmenttrack/…` linket közvetlenül a Peekbe). Használd a nyomkövetési azonosítót, ne az áruház rendelésszámát.

### Hogyan néz ki egy Ekart nyomkövetési azonosító?

Az Ekart nyomkövetési azonosító 14 karakterből áll: három betű, majd `C`, `P` vagy `R`, majd tíz számjegy — például `FMPP4829105736` (kitalált). A Peek 17 gyakori előtagot (köztük `FMP`, `DEL`, `MYN`, `MYS`, `SHO` és `SRT`) automatikusan felismer, a többi négybetűs előtagot pedig az Ekart követőjén ellenőrzi.

### Mit jelent az InscannedAtDH az Ekart követésében?

Az `InscannedAtDH` (és a `PrimaryDHInscan`) azt jelenti, hogy a csomagot beolvasták egy Ekart kézbesítési központban (DH). Hozzád vezető úton ez a helyi központ az `Out For Delivery` előtt; RTO szkennelés után pedig az eladó központja.

### Mit jelent az undelivered_attempted és az RTO az Ekart követésében?

Az `undelivered_attempted` vagy `Unsuccessful` azt jelenti, hogy a kiszállítási kör kézbesítés nélkül ért véget (a `Rescheduled to:` dátum mutatja a következő próbálkozást). A `ShipmentRtoConfirmed` vagy `Marked RTO: ORDER_REJECT` elindítja a Return to Origin (RTO) visszaküldést: a csomag visszamegy az eladóhoz, és egy későbbi `Delivered` szkennelés azt jelenti, hogy az eladó visszakapta.

### Mi az Ekart ügyfélszolgálati száma eltűnt vagy késő csomag esetén?

Az Ekart weboldala nem tesz közzé ügyfélszolgálati telefonszámot vagy e-mail-címet címzettek számára (a GYIK a 24 órán belül megválaszolt eladói portáljegyeket fedi le). Késés, RTO-visszatérítés vagy csere ügyében keresd a boltot vagy piacteret, ahonnan rendeltél.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – három újabb kézbesítési kísérlet, átütemezés az RTO előtt, eladói támogatás a portálon nyitott jeggyel, 24 órán belüli válasz
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – nevek, nyomkövetési azonosító formák és felismerésük a Peekben, nyomkövetési linkek, az Ekart követője, szkennelési szövegek és kódok fázisokkal, RTO, várható kézbesítési dátum
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprocket nyomkövetési linkek
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – a Parcelforce PB és az AliExpress HRBC formája, a felismeréskor lekérdezett futárszolgálatok, átadások
:::
