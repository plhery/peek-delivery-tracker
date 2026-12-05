---
title: Paack csomagkövetés: rendelésszám, irányítószám, idősávok
description: Kövesd nyomon Paack csomagodat rendelésszámmal és irányítószámmal: idősávok, státuszjelentések, PaackGo Pontok, Evri PK számok és egyesülés a Colis Privével.
slug: paack-csomagkovetes
published: 2026-12-04
updated: 2026-12-04
---

A Paack webáruházak számára működő utolsó mérföldes futárszolgálat. A Colis Privével együtt, amely 2027 januárjától fokozatosan átveszi a Paack márkanevet, Spanyolországban, Portugáliában, Franciaországban, Belgiumban és Luxemburgban van jelen. Kövesd a csomagodat, és ellenőrizd a várható kézbesítési napot és idősávot a rendelésszám (vagy a címkén lévő vonalkód) és a kézbesítési irányítószám megadásával a Paack követési oldalán, vagy illeszd be a számot a fenti mezőbe és válaszd a Paacket.

## Paack követési szám: hol találod meg

A Paack követési oldala a rendelésszámot vagy a csomag címkéjén lévő vonalkódszámot kéri a kézbesítési irányítószámmal együtt. A Paack számok többsége a webáruház saját rendelésszáma vagy címkevonalkódja, így nincs kötött formájuk: keresd a webáruház rendelési és szállítási üzeneteiben vagy a címkén. Nincs számod? Kérdezd a webáruházat, vagy nézd meg, [hogyan találod meg a követési számodat](guide:find-tracking-number).

Kötött forma híján egy rendelésszám hasonlíthat más futárszolgálat számára (kitalált példák):

| Rendelésszám | Mire hasonlít |
| --- | --- |
| `123456789AB` | Betűk és számjegyek: egyik konkrét futárszolgálatra sem jellemző. |
| `12345678` | 8 számjegy: a Mondial Relay, a [Colisweb](carrier:colisweb) és a Heppner formátuma is. |
| `123456789012` | 12 számjegy: a [FedEx](carrier:fedex), az MRW, a BRT és mások formátuma is. |

Ha a webáruház szerint a Paack kézbesíti a rendelésedet, a szám a Paacké, bármilyen legyen is az alakja.

A hibás szám vagy irányítószám az `Order not found. Incorrect order number or postal code.` üzenetet adja.

## Mit jelentenek a Paack követési státuszai

A Paack oldala négy lépésben foglalja össze az utat (rendelési adatok megérkeztek, a Paack elosztóközpontjában, kézbesítés alatt, kézbesítve), az előzmények pedig hozzáteszik a köztes lépéseket. A Peek minden lépést a saját szavaival jelenít meg:

| A Peekben | Mit jelent számodra |
| --- | --- |
| `Shipment information received` | A webáruház elküldte a Paacknek a rendelésed adatait. A csomag még nincs a Paacknél. |
| `Shipment collected` | A Paack első szkennelése a csomagról az elosztóközpontjában. |
| `In transit` | A csomag a Paacknél van; még nincs kiszállítás alatt. |
| `Courier assigned` | Futárt rendeltek a kézbesítéshez. Minden új kézbesítési kísérlet előtt újra megjelenik. |
| `Out for delivery` | A futárnál van, a megjelenített idősávban érkezik. |
| `Delivery attempt failed`, `Delivery issue` | Ezúttal nem sikerült a kézbesítés: a futár nem tudta átadni, vagy a PaackGo Point zárva volt, megtelt vagy visszautasította a csomagot. |
| `New delivery attempt scheduled` | A Paack újra próbálkozik az újonnan mutatott idősávban. Ha a Paack pontosan a sikertelen kísérlet pillanatában ütemezi be, az a lépés részének számít, és a Peek nem jeleníti meg külön. |
| `Ready for pickup` | A PaackGo Pointon vár rád; a Paack oldala megadja az átvétel utolsó napját. |
| `Delivered` | Kézbesítve, vagy átvéve a PaackGo Pointon. |
| `Returning to sender`, `Returned to sender` | Úton vissza a webáruházba, vagy már visszaérkezett: például nem vetted át időben, megtagadtad vagy kifizetetlen maradt a PaackGo Pointon. |
| `Shipment exception` | Probléma a csomaggal, például sérülés vagy elvesztés a PaackGo Pointon: lépj kapcsolatba a webáruházzal. |

## Paack kézbesítési idősávok és PaackGo Pointok

**Az idősáv.** A Paack oldala megmutatja a várható kézbesítési napot és idősávot a kézbesítési cím helyi ideje szerint. Sikertelen kísérlet után a kijelzett idősáv az új kísérleté.

**A PaackGo Pointok** a Paack átvételi pontjai. Amint a csomagod odaér, a Paack oldala megmutatja a pont nevét és címét, az átvétel utolsó napját, egy átvételi kódot és egy QR-kódot. Ha nem veszed át időben, visszamegy a webáruházba.

## Késő, nem kézbesített vagy sérült Paack csomag

A webáruháztól vásároltál, nem a Paacktől, így a visszatérítések, a visszaküldések és a lemondások a webáruházon keresztül intézhetők:

- **Késik vagy elakadt:** nézd meg, [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating), majd kérdezd a webáruházat.
- **Visszaküldve a webáruházba, vagy nincs követési szám:** kérdezd a webáruházat.
- **Elveszett vagy sérült:** lépj kapcsolatba a webáruházzal.
- **Kézbesítve, de nincs ott:** kérdezd meg a háztartásod tagjait és a szomszédokat, majd a webáruházat. Bővebben: [kézbesítve, de nem kaptad meg](guide:delivered-not-received).

## Paack csomag követése a Peekkel

A [Peek](/) azonnal Paackként azonosítja a `PK` + 18 számjegy formátumot — azt a számot, amely az Evri International számára a Paack által kézbesített csomagokon szerepel —, és irányítószám nélkül is követi ezeket. Szintén azonnal Paackként azonosítja az `5340` és 14 további számjegyből, illetve a `94501369` és 15 további számjegyből álló címkeszámokat, amelyek Paack csomagokon fordulnak elő. Egy SHEIN csomagszámnál — `C` vagy `E`, hatjegyű dátum (év, hónap, nap) és még 8 számjegy — a "Change" gomb a "Fits this number" alatt sorolja fel a Paacket. A Paack többi számának nincs saját alakja, és a Peek nem tudja megkérdezni a Paacktől, ismer-e egy számot. Bármely más betűket tartalmazó szám általában nem kap futárszolgálatot ("Peek looks it up when you track"); a csak számjegyekből álló kódokat viszont felajánlhatja egy másik, ilyen alakot használó futárnak. Koppints a "Change" gombra és válaszd a Paacket, vagy illessz be egy `tracking_number=` paraméterű Paack követési linket a mydeliveries.paack.app vagy a paack.co/shipments/tracking oldalról.

Ezután töltsd ki a "Delivery postcode" mezőt. Azért szerepel opcionálisként, mert a `PK` számhoz nem kell irányítószám, de a Paack a többi rendelést csak azzal együtt mutatja, és a linkben lévő irányítószámot nem használja. Az irányítószám nélküli `PK` számot az Evri Internationalön keresztül követi; irányítószámmal a Peek először a Paack saját oldalát kérdezi le, és az Evri Internationalhöz fordul vissza, ha a Paack nem találja a párost vagy nem válaszol. Ha korábban már megadtál irányítószámot, a Peek felajánlja a mező alatt ("Use …"), a csomag hozzáadásakor és a "Change carrier" menüben is. A Paack csak akkor válaszol, ha mindkettő stimmel, így egy hibás páros ismeretlen számnak tűnik. Az irányítószám eljut a Paackhez és szükség esetén a követőszolgáltatásokhoz. A Peek nagybetűssé alakítja a számot, és eltávolítja a szóközöket, pontokat és kötőjeleket: ha semmi nem jelenik meg, próbáld ki a Paack oldalát is pontosan a leírt számmal.

Látod a státuszt, az előzményeket, valamint a várható napot és idősávot a kézbesítési cím helyi idejében (Kanári-szigeteki idő a 35-tel vagy 38-cal kezdődő irányítószámoknál). Az előzmények időpontjai a te időzónádban jelennek meg: a peektracker.com oldalon és az iPhone- és Android-alkalmazásokban az előzmények alatti sor megnevezi a zónát ("Times are in your time zone: …"). PaackGo Point esetén a Peeknek meg kellene jelenítenie a pont nevét és címét (valódi csomagon még nem láttuk), de soha nem mutatja az átvételi kódot, a QR-kódot vagy a határidőt: ezekhez nyisd meg a Paack oldalát. A lépések a Peek saját szavaival jelennek meg; a PaackGo Pointon történő átvétel "Delivered" státuszként látszik. A Paack nem ad meg helyszínt a szkenneléseihez, és nem nevez meg más futárszolgálatot, így a Peek nem követ tovább mást. Egy `PK` számnál viszont az előzmények az Evri International követőjéből érkeznek, annak szövegezésével és helyszíneivel. A webáruház neve kimarad, a címed nem jelenik meg; a neved a "Recipient" alatt látszik a saját csomagoldaladon, megosztott linken soha. Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, az ellenőrzések akár 10 percenként futnak, illetve 2 percenként azon a napon, amikor a Paack kézbesítés alá szkenneli a csomagot, helyi idő szerint reggel 6:00-tól vagy — ha a Paack idősávot ad meg — annak kezdete előtt fél órával, amíg a Paack vagy az Evri saját követője válaszol (csak követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, és aznap legfeljebb 15 percenként); egyébként óránként. A Peek értesíthet minden szkennelésről, a fontos lépésekről vagy csak a kézbesítés napjáról. Két hírek nélküli nap után (12 óra, amíg a csomag még "Label created" vagy "Received by carrier" státuszt mutat) a Peek óránként ellenőriz, hét hírek nélküli nap után a "Label created" státusznál pedig 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van.

## Kérdések a Paack csomagkövetésről

### Hogyan ellenőrizhetem a Paack kézbesítési idősávomat?

Add meg a rendelésszámodat és a kézbesítési irányítószámodat a Paack követési oldalán (vagy add hozzá mindkettőt a Peekben): a Paack megjeleníti a várható kézbesítési napot és a helyi idősávot, és frissíti azt, amikor új kísérletet ütemez.

### Miért kér irányítószámot a Paack, és miért írja, hogy "Order not found"?

A Paack párként kezeli a rendelésszámot és a kézbesítési irányítószámot — ha bármelyik hibás vagy másik címhez tartozik, a Paack az `Order not found` üzenetet adja vissza. Irányítószám nélkül a Peekben csak a `PK` + 18 számjegyű (Evri International) számok követhetők.

### Mit jelent, amikor a Paack átütemez egy kézbesítést?

Sikertelen házhoz szállítási kísérlet (`Delivery attempt failed`) vagy zárt/megtelt PaackGo Point (`Delivery issue`) után a Paack új kézbesítési kísérletet tűz ki, és frissíti a várható idősávot a követési oldalán.

### Hogyan működik az átvétel PaackGo Pointon?

Amint a csomagod eléri a `Ready for pickup` státuszt, a Paack követési oldala megmutatja a PaackGo Point nevét és címét, az átvétel utolsó napját, egy átvételi kódot és egy QR-kódot. A határidő után otthagyott csomagok visszamennek a webáruházba.

### Mi a Paack, és hogyan kapcsolódik a Colis Privéhez?

A Paack e-kereskedelmi utolsó mérföldes futárszolgálat, amely 2026 nyarán egyesült a Colis Privével, hogy 2027 januárjától fokozatosan bevezetett egységes Paack márkanév alatt működjön Franciaországban, Belgiumban, Luxemburgban, Spanyolországban és Portugáliában. Addig a Colis Privé közlése szerint a kézbesítés és a követés a megszokott módon zajlik: kövesd a csomagodat a webáruház által megnevezett futárszolgálatnál.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 2026. október 16.: együtt 2026 nyara óta, egy márka 2027 januárjától, öt ország, kézbesítés és követés a megszokott módon
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – rendelésszám vagy címkevonalkód irányítószámmal, nem található üzenet, számformátumok, lépések és a Peek által tárolt szövegek, kézbesítési idősáv, PaackGo Pointok
:::
