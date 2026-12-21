---
title: GOFO Express csomagkövetés: státuszok, fotók és támogatás
description: Kövesd GOFO Express csomagodat az USA-ban: hogyan néz ki a szám, mit jelentenek a státuszok, sikertelen kézbesítés, fotók és ügyfélszolgálat.
slug: gofo-express-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

A GOFO Express egy amerikai csomagküldő szolgálat: felveszi a csomagokat a feladó raktárából, és csomópontjain keresztül eljuttatja a környékedet kiszolgáló kézbesítő állomásra. Illeszd be a számot a fenti mezőbe a csomagod követéséhez; a GOFO saját oldalán is van nyomkövető. A számot a rendelésedet feladó webáruház adja, általában a feladási e-mailben vagy a rendelési oldaladon. Nem találod ott? Lásd: [hogyan találd meg a követési számot](guide:find-tracking-number).

## GOFO követési szám: hogyan néz ki

A GOFO amerikai számai négy formátumban fordulnak elő. Azok, amelyeket a Peek a GOFO-hoz kapcsol, kitalált számjegyekkel:

| Formátum (kitalált) | Mi ez |
| --- | --- |
| `GFUS12345678901234` | GFUS és utána 14 számjegy: a GOFO amerikai fuvarlevélszáma. A közvetlenül a GFUS után begépelt O betűt a Peek nullaként olvassa |
| `GF1234567890123` | GF és utána 13 számjegy: egy régebbi sorozat, amelyet a GOFO továbbra is követ |
| `CR123456789012` | CR és utána 12 számjegy: egy másik régebbi sorozat |
| `MGP1234567890123` | MGP és utána 13 számjegy: egy követési szám, amely egyes csomagokon a GFUS fuvarlevél mellett szerepel |

Egyes csomagokon egyszerre szerepel GFUS fuvarlevélszám és CR követési szám, vagy MGP követési szám (MGP és 13 számjegy), és bármelyik ugyanazt a csomagot találja meg. Azokon a DHgate-csomagokon, amelyeket a GOFO a [DHLink](carrier:dhlink) számára kézbesít, a követési szám a DHLink saját száma (`FC` és 13 számjegy), és a GOFO nyomkövetője azzal is megtalálja a csomagot.

**Hasonló számok.** A GOFO más országokban is működtet hálózatokat, mindegyiket saját számokkal: a 14 számjegyű `GFCA` szám a [GOFO Canada](carrier:gofo-ca), a `GFFR` és `CIFR` számok a [GOFO France](carrier:gofo-fr), a `GFIT` és `CIIT` számok a [GOFO Italy](carrier:gofo-it), a `GFES` és `CIES` számok a GOFO Spain, a `GFNL` és `CINL` számok pedig a GOFO Netherlands hálózatához tartoznak. A Peek azonnal felismeri őket, és az adott ország hálózatában követi őket. A `YT` szám a [YunExpress](carrier:yunexpress) száma akkor is, ha a végső kézbesítést a GOFO végzi: a GOFO amerikai nyomkövetője elfogadja ugyanezt a számot, és a YunExpress nyomkövetése is mutatja a GOFO szkenneléseit.

## A GOFO követési státuszainak magyarázata

A GOFO szkennelései angol nyelvűek. Ezekkel találkozhat egy csomag nagyjából időrendben; nem minden csomag megy végig mindegyiken:

| A GOFO státusza | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Shipping Label Created` | A feladó elkészítette a címkét. A csomag még nincs a GOFO-nál. | „Label created“ |
| `Pick Up Start` | A GOFO elindult felvenni a csomagot a feladótól; még nincs nála. | „Label created“ |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | A GOFO még nem kapta meg a csomagot a feladó raktárából. | „Label created“ |
| `Pick Up Success` | A GOFO felvette a csomagot a feladótól. | „Received by carrier“ |
| `Arrived at GOFO Regional Origin Hub` | Megérkezett a GOFO első csomópontjára. | „Received by carrier“ |
| `Arrived at Sorting Center` | Megérkezett egy szortírozóközpontba a regionális csomópont előtt. | „In transit“ |
| `Arrived at GOFO Regional Hub` | Megérkezett egy csomópontra úton feléd. | „In transit“ |
| `Processing at GOFO Facility` | Szortírozás alatt a GOFO egyik létesítményében. | „In transit“ |
| `Departed GOFO Regional Hub` | Elhagyta azt a csomópontot. | „In transit“ |
| `Loaded on Vehicle` | Járműre rakodva a következő szakaszhoz. | „In transit“ |
| `In Transit to Next Facility` | Úton két GOFO létesítmény között. | „In transit“ |
| `Arrived at GOFO Delivery Station` | A környékedet kézbesítő helyi állomáson. A GOFO szerint a kézbesítés általában 1–2 naptári napon belül következik. | „In transit“ |
| `Departed GOFO Delivery Station` | Elhagyta az állomást. | „In transit“ |
| `Out for Delivery` | Ma kint van a futárnál. | „Out for delivery“ |
| `Delivered` | A futár kézbesítette a csomagot. | „Delivered“ |
| `Delivery Exception, Business Closed` | A futár nem tudta kézbesíteni, mert a cég zárva volt. | „Delivery attempted“ |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | A cím hibás vagy hiányos, néha egy sikertelen kézbesítés másnapján jegyzik fel: a csomag addig vár, amíg valaki pótolja a hiányzó adatokat. | „Needs attention“ |
| `Label Cancelled` | A címkét törölték: ezen a számon nem érkezik csomag. | „Needs attention“ |

A GOFO kézbesítési szkennelése a vessző után további részletet is tartalmazhat, a nyomkövetési oldal pedig becsült kézbesítési dátumot is mutat.

## GOFO kézbesítés: fotók és sikertelen kézbesítések

**Kézbesítési fotók.** Ha megadod a rendelésen szereplő címzett nevét, a GOFO nyomkövetési oldala megmutatja a kézbesítési igazolást, a legtöbb esetben egy fotóval arról a helyről, ahol a csomagot hagyták. A Peek elhagyja a fotókat.

**Sikertelen kézbesítés.** A `Delivery Exception` azt jelenti, hogy a futár próbálkozott, de nem tudott kézbesíteni. Az ok a vessző után következik és változó; a `Business Closed` az egyik ezek közül. A Peek ilyenkor „Delivery attempted“ státuszúnak mutatja a csomagot, és a „What GOFO Express says“ alatt idézi a GOFO sorát. A GOFO szerint általában 24 órán belül újra megpróbálja. Egy címprobléma, például hiányzó ajtószám — amelyet a GOFO nyomkövetése `Incorrect/Insufficient Address…` formában jelezhet (lásd a fenti táblázatot) — visszaküldheti a csomagot a helyi raktárba: jelezd a csomagot feladó boltnak. A GOFO-nál személyesen nem vehetsz át csomagot.

## Ha a GOFO csomag késik, nem érkezett meg vagy nem rendelted meg

**Nem mozog.** Ha csak a `Shipping Label Created`, a `Pick Up Start` vagy a `Pickup Exception…` látszik, a csomag még nincs a GOFO-nál: kérdezd meg a boltot, feladták-e már. Egy nap után a Peek jelzi, hogy a feladó még nem adta át a csomagot. Ha a kiszállítás előtt négy nap telik el új szkennelés nélkül, a Peek egy megjegyzést jelenít meg a „Get help from GOFO Express“ linkkel, amely a GOFO ügyfélszolgálati oldalára visz. Bővebben: [ha nem frissül a nyomkövetés](guide:tracking-not-updating).

**Jogaid késő rendelés esetén.** Az FTC Mail, Internet, or Telephone Order Merchandise Rule szabálya szerint az eladónak a megadott időn belül, vagy annak hiányában a rendeléstől számított 30 napon belül fel kell adnia a csomagot. Késés esetén az eladónak értesítenie kell téged, és választási lehetőséget kell adnia a késés elfogadása és a teljes visszatérítéssel járó lemondás között. Ha nem adja fel, teljes pénzvisszatérítéssel tartozik, nem csupán ajándékkártyával vagy bolti jóváírással. Az FTC első lépése: lépj kapcsolatba az eladóval.

**Kézbesítve, de nem kaptad meg.** Nézd meg a kézbesítési fotót a GOFO nyomkövetési oldalán, nézz körül a postaládádnál, és kérdezd meg a szomszédokat vagy az épület portását. Ezután jelentsd a GOFO-nak, szólj a boltnak, és lásd: [kézbesítve, de nem érkezett meg](guide:delivered-not-received). Ha soha nem kaptad meg a rendelést, és a cég nem téríti vissza a terhelést, az FTC azt javasolja, hogy vitasd a tranzakciót a kártyakibocsátódnál. Hitelkártya esetén a vitatást írásban kell benyújtani a terhelést tartalmazó első kimutatás kiküldésétől számított 60 napon belül.

**Neked küldött csomag, amit nem rendeltél meg.** Az amerikai jog szerint nem kell fizetned a nem rendelt áruért, és vissza sem kell küldened: az FTC szerint ingyenes ajándékként megtarthatod.

**Elveszett.** Lépj kapcsolatba a bolttal: a GOFO szerint a feladó tud vizsgálatot indítani a GOFO-nál a nevedben. Kérj a bolttól visszatérítést vagy új küldeményt is; bővebben: [elveszett csomag](guide:lost-parcel).

**Visszaküldve.** A GOFO visszaküldi a szállítás közben sérült csomagot, illetve a hibás, hiányos vagy nem kiszolgálható címre (például katonai címre) szóló csomagot. Ha már visszafelé tart, nem állítható meg: kérj a bolttól új szállítást. Bővebben: [visszaküldve a feladónak](guide:returned-to-sender).

## GOFO Express ügyfélszolgálat

Minden magával a rendeléssel kapcsolatos ügyben kezdd a feladó boltnál. A kézbesítéshez a GOFO ügyfélszolgálati oldala — amelyet a Peek „Get help from GOFO Express“ linkje nyit meg — 2026. november 4-én a következőket sorolta fel (az időpontok amerikai keleti idő, Eastern Time szerint értendők):

- **Telefon, címzetti forródrót:** +1 (949) 688-6032, hétfőtől péntekig 9 és 21 óra között, szombaton és vasárnap 11 és 19 óra között.
- **WhatsApp:** +1 (787) 469-5811, hétfőtől péntekig 9 és 21 óra között, szombaton és vasárnap 11 és 20 óra között.
- **E-mail:** cs@mail.gofo.com, vagy ugyanazon az oldalon a megkeresési űrlap és a chat. Az űrlap kéri a fuvarlevélszámot, így készítsd elő a GOFO számodat.

## GOFO Express csomagok követése a Peekkel

A [Peek](/) egy `GFUS` szám alapján azonnal felismeri a GOFO Expresst („Detected carrier“). Egy `GF`, `CR` vagy `MGP` szám esetén megkérdezi a GOFO-tól, hogy nála van-e a csomag, és akkor nevezi meg a GOFO Expresst, ha igen. A számban lévő szóközök nem számítanak. Amíg a GOFO nem ismeri a számot, a Peek tovább ellenőriz; a GOFO Express alá felvett csomag (egy `GFUS` szám, vagy amelyhez te választottad a GOFO-t) közben „Waiting for GOFO Express“ feliratot mutat. Ha a GOFO két nap elteltével sem ismeri egy ilyen csomag számát, és más sem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Peek-fiókban a Peek a számot ezután már csak a hozzáadás után 3 és 7 nappal ellenőrzi újra, 14 nap után pedig egyáltalán nem, hacsak valaki nem frissíti kézzel a csomagot, vagy nem nyitja meg a linkjét. Az AliExpress / Cainiao egyes AliExpress-csomagokat a GOFO `GFUS` száma alatt követ: amikor a GOFO két napja csak a címkét mutatja, a Peek a Cainiaót is megkérdezi a GOFO előtti szakaszról. A GOFO Expresst a „Change“ gombbal is kiválaszthatod, vagy beilleszthetsz egy `searchID=` paramétert és a számot tartalmazó amerikai GOFO nyomkövetési linket.

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 30 percenként olvassa a GOFO amerikai nyomkövetését, kiszállítás közben is; egyébként óránként. Sikertelen ellenőrzés után egy órát vár, és a kézi frissítés is ugyanennyit vár. Két újdonság nélküli nap után (12 óra után, amíg a csomag még „Label created“ vagy „Received by carrier“ állapotot mutat) a Peek óránként ellenőriz, hét napnyi hírmentesség után pedig „Label created“ állapotban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Megmutatja a státuszt, minden szkennelést a GOFO által megadott várossal és állammal, ezeket a helyeket térképen, minden szkennelés pontos idejét, a kézbesítés idejét és a célállomást. A Peek minden szkennelésből eltávolítja a GOFO ügyfélszolgálati sorát, és minden szkennelést úgy mutat, ahogy a GOFO írja, a kézbesítésnél a vessző utáni részlettel együtt. A Peek mutatja a GOFO által becsült kézbesítési napot addig, amíg a csomag ki nem kerül kiszállításra, kézbesítésre vagy visszaküldésre, a kézbesítési fotókat, koordinátákat és súlyt viszont elhagyja, így a fotókért nyisd meg a GOFO oldalát. A Peek tud értesíteni minden szkennelésről, csak a fontos lépésekről vagy csak a kézbesítés napjáról. Nem tud helyetted kapcsolatba lépni a GOFO-val vagy a bolttal.

## Gyakori kérdések a GOFO csomagkövetésről

### Megbízható a GOFO Express?

Igen. A GOFO Express egy amerikai csomagküldő szolgálat saját nyomkövetéssel, amely a feladó raktárától a GOFO csomópontjain át a kézbesítő állomásokig követi a csomagokat. A GOFO szerint amerikai hálózata több mint 12 000 irányítószámot (ZIP code) fed le, elérve a lakosság 75%-át. A GOFO Kanadában, Franciaországban, Olaszországban, Spanyolországban és Hollandiában is működtet hálózatokat, mindegyiket saját számokkal.

### Mit jelent a Shipping Label Created a GOFO-nál?

A feladó elkészítette a szállítási címkét, és a csomag még nincs a GOFO-nál. Ezután jön a `Pick Up Start`, amikor a GOFO elindul felvenni, majd a `Pick Up Success`, amint nála van.

### Miért nem működik a GOFO követési számom?

Ellenőrizd, hogy amerikai GOFO szám-e: GFUS, GF, CR vagy MGP. A `GFCA`, `GFFR`, `GFIT`, `GFES` és `GFNL` számok a GOFO más országokban működő hálózataihoz tartoznak, a `YT` számok pedig a YunExpresshez. A GOFO által kézbesített DHgate-csomag a GOFO nyomkövetőjén a DHLink `FC` számával is megkereshető. Ha a bolt csak most adta meg a számot, a GOFO talán még nem ismeri: a Peek tovább ellenőriz. Ha két nap után sem ismeri, és a csomag a GOFO Express alatt szerepel, a Peek megkér, hogy ellenőrizd, válassz másik futárt vagy töröld a csomagot. Ha `Label Cancelled` látható, ezen a számon nem érkezik semmi, így kérj helyes számot a bolttól.

### Miért van az AliExpress rendelésemnek GOFO száma?

Az AliExpress rendeléseket követő Cainiao egyes csomagokat a GOFO GFUS száma alatt követ, amikor az USA-ban a GOFO kézbesíti őket. GFUS szám esetén a Peek a GOFO-t kérdezi, és a Cainiaót is, amíg a GOFO csak a címkét mutatja. Bővebben: [AliExpress rendelések](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-mail és nyitvatartás, űrlap és chat, nincs személyes átvétel; GYIK: kézbesítési igazolás, újbóli kézbesítés, címproblémák, 1–2 nap az állomástól, a feladó vizsgálata, visszaküldések
- [GOFO: Home](https://www.gofo.com/us/) – több mint 12 000 ZIP-kód, a lakosság 75%-a
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – feladási határidők, késések és visszatérítések, kártyás vitatások, nem rendelt áruk
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – GOFO számformátumok és más országbeli hálózatok, GFUS, CR és MGP számok, a DHLink FC számai, YunExpress számok, a GOFO nyomkövetője és súgóoldala, szkennelési szövegek, jelentésük és amit a Peek mindegyiknél mutat, amit a GOFO oldala mutat és amit a Peek kiolvas, Cainiao
:::
