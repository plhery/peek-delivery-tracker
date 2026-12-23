---
title: Huaya Express csomagkövetés: HYYT-számok és hol állnak meg
description: Kövess Huaya Express (华亚运通) csomagot Kantonból: HYYT…GZ formátum, a beolvasások jelentése, miért állnak le a frissítések az átadásnál és kihez fordulj.
slug: huaya-express-csomagkovetes
published: 2026-12-01
updated: 2026-12-24
---

A Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) egy kantoni (Guangzhou) szállítmányozó, amely online rendeléseket küld Kínából külföldre. A Huaya nem tesz közzé számformátumot; a Peek által ismert fuvarlevelek `HYYT`, tizenkét számjegy és `GZ` alakúak: illeszd be a sajátodat a fenti mezőbe, vagy kövesd a 物流跟踪 (logisztikai követés) linket a hyytgz.com felső menüjében. A Huaya követése az `It has been handed over to the service provider.` sornál vagy a helyi futár néhány beolvasása után ér véget (az USA-ban olykor egészen a `Delivered` állapotig), és soha nem nevezi meg ezt a futárt vagy a számát, kivéve egy németországi DHL-vonalat és egy Mexikóba tartó vonalat, ahol a DHL és a J&T Express beolvasásait másolja, valamint egy svéd vonalat, amely az Early Bird nevét említi.

## Huaya Express csomagkövetési szám: hogyan néz ki

A Huaya nem tesz közzé számformátumot. A Peek által ismert felépítés HYYT, tizenkét számjegy és GZ. Példaszámok, mind kitaláltak:

| Szám | Mi ez |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, tizenkét számjegy, GZ: egy Huaya Express fuvarlevél alakja. |
| `HYYT00000000017GZ` | Tizenegy számjegy: egy kimaradt a másoláskor. Másold ki újra az eladó üzenetéből. |
| `RR482910576CN` | CN-re végződő postai követési szám: a [China Post](carrier:china-post) követi, nem a Huaya. |

A Peek szóközökkel vagy azok nélkül, nagy- és kisbetűvel is beolvassa a számot.

**A szám megszerzése.** A Huaya webáruházaknak dolgozik: főoldala Shopify-boltokat, a Vovát, a DHgate-et (敦煌) és Facebook-eladókat említ. A szám tehát attól a bolttól érkezik, ahonnan rendeltél; ha még nem kaptad meg, lásd: [hogyan találd meg a csomagkövetési számod](guide:find-tracking-number). A Huaya követője a bolt rendelési hivatkozását is elfogadja, pontosan úgy beírva, ahogy a bolt megadta, kötőjelekkel együtt.

**Követési link IP-címmel.** A Huaya követője nem a hyytgz.com címen fut, hanem egy numerikus címen, egyszerű HTTP-n keresztül. Illessz be egy rá mutató linket a `trackIndex.htm`, `documentCode=` részekkel és a számoddal közvetlenül a Peekbe. Az oldal láblécében lévő 物流跟踪 link ehelyett a 17TRACK követőszolgáltatást nyitja meg.

## A Huaya Express követési státuszok magyarázata

A Huaya követőjének kínai és angol változata van. A Peek által ismert beolvasási sorok angolul érkeznek, kivéve a raktári átvételt és néhány későbbi, repülőtérrel, repülőjárattal, vámmal és átadással kapcsolatos sort, amelyek kínaiul jöhetnek, valamint egy svédországi sort, amely svédül. Abban a sorrendben, ahogyan egy csomag megkapja őket:

| A Huaya szövege | Mit jelent számodra |
| --- | --- |
| `Shipping Label Created` | Létezik annak a futárnak a címkéje, amely az országodban kézbesít: csak rendelési adatok, a csomag még nincs a Huayánál. |
| `Shipment not yet received or processed` | Szintén a kézbesítő futár sora, még azelőtt továbbítva, hogy a csomag elérné a Huaya gyűjtőpontját: annál a futárnál is csak a rendelési adatok vannak, és a Huayánál sincs még ott a csomag. |
| `Package received & scanned at warehouse`, `到达收货点` | A csomag a Huaya kantoni raktárában van: az első beolvasás a kezében. A kínai sor azt jelzi, hogy megérkezett az átvételi pontra. |
| `Package departed from the warehouse` | Elhagyta ezt a raktárt. |
| `Customs export clearance completed` | A kontinentális Kína elvégezte a kiviteli vámkezelést. Az országod behozatali ellenőrzése később következik. |
| `Package handed over to airline` | Átadva a légitársaságnak a nemzetközi szakaszra. |
| `Shipment Announced` | A Huaya értesítette a futárt, amely az országodban kézbesíti. Az a futár még nem vette át. |
| `Package in transit to destination country` | Úton van az országod felé. |
| `Package arrived at destination country` | Megérkezett az országodba. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Az országod vámhivatala átengedte; a helyi futárnak még fel kell vennie. |
| `It has been handed over to the service provider.` | A helyi futár felvette. A Huaya sem ezt a futárt, sem a számát nem nevezi meg, és a Peek által ezután ismert sorok egy amerikai futár beolvasásai: `Arrived at Origin Hub` az első központjában a chicagói O'Hare repülőtérnél, majd `Departed Origin Hub`, `Arrived at Destination Hub` (a hozzád legközelebbi központja), `Departed Destination Hub`, `Arrived At Warehouse`, a kézbesítési kör előtti raktára, `Out for Delivery`, maga a kör („Out for delivery” a Peekben), és `Delivered`, a városodban („Delivered” a Peekben). |
| `Din leverans ?r bokad med Early Bird.` | Svédül „A kézbesítésed az Early Birdhez van lefoglalva”: Svédországban az [Early Bird](carrier:early-bird) kézbesíti a csomagot. A Huaya követője az `är` szó `ä` betűjét `?` karakterként írja. |

A Huaya időpontjai időzóna nélkül érkeznek: pekingi idő szerintiek, kivéve az általa másolt DHL-beolvasásokat és az amerikai futár egy amerikai városban végzett beolvasásait, amelyek a beolvasás helyének idejét őrzik meg, valamint a Mexikóba tartó vonalon másolt J&T Express-beolvasásokat, amelyek mexikóvárosi idő szerintiek. Ha a követő nem talál semmit egy számhoz, a 参考号 (hivatkozási szám) oszlopa megismétli a számot, a sor többi része pedig üres marad.

## Ki kézbesíti a Huaya Express csomagokat

A Huaya követési naplója nem nevez meg kézbesítő céget és második számot sem, eltekintve a DHL-től a Németországon át haladó vonalon másolt DHL-beolvasásokban, a J&T Expresstől a Mexikóba tartó vonalon másolt beolvasásokban, valamint az Early Birdtől a svéd sorban. A weboldala sem dönti el a kérdést: az eladóknak szóló oldalai ellentmondanak önmaguknak. Az egyesült királyságbeli vonal oldala a USPS-szel végződik, az ausztráliai vonal oldala pedig az USA-ba repítteti a csomagot a USPS számára. A csomagodat az a futár kézbesíti, amelyet az eladó megnevez, ezért kérdezd meg az eladótól a futár nevét és követési számát. A behozatali díjakkal a [vámon visszatartott csomagok](guide:customs) oldal foglalkozik.

## Nem érkezik meg a Huaya Express csomag vagy elakadt a követés

**Utolsó sor: `It has been handed over to the service provider.`** Előfordulhat, hogy a Huaya követője ezután már nem ad hozzá semmit: az eddig látott későbbi sorok egy amerikai futár beolvasásai az `Arrived at Origin Hub` lépéstől egészen a `Delivered` állapotig. A csomag innentől a helyi futár saját számán utazik: kérdezd meg az eladótól a futárt és azt a számot, majd ott kövesd. Háttérinformációk: [Kínából érkező csomag követése](guide:tracking-from-china).

**Várakozás a behozatali vámsor után.** A vámkezelés kész, és a csomag arra vár, hogy a helyi futár felvegye. Ha több nap telik el az átadási sor nélkül, szólj az eladónak. Lásd: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating).

**Nincs találat.** A Peek az ismeretlen számra adott fenti Huaya-választ úgy értelmezi, mintha a Huaya már nyilvántartaná a küldeményt, csak beolvasás még nincs hozzá: a Peek tovább ellenőrzi és a „Waiting for Huaya Express” állapotot mutatja anélkül, hogy a szám ellenőrzésére kérne. Ezért magad ellenőrizd a beírt kódot az eladó üzenete alapján: HYYT, tizenkét számjegy, GZ. Ha helyes, és a Huayánál még mindig nincs semmi, kérd meg az eladót, hogy erősítse meg, valóban a Huayánál adta-e fel a csomagot.

**Késik, elveszett vagy visszaküldték.** A Huaya reklamációs feltételei a nála feladó boltoknak szólnak, nem neked. Kérj az eladótól új csomagot vagy visszatérítést, és ha az eladó nem válaszol többé, indíts vitát azon a piactéren, ahol vásároltál. Lásd: [elveszett csomagok](guide:lost-parcel), [visszaküldve a feladónak](guide:returned-to-sender) és [kézbesített, de nem érkezett meg](guide:delivered-not-received).

## Huaya Express telefonszám és ügyfélszolgálat

Amit a hyytgz.com felsorol, mind kínaiul:

- **Telefon**: 18039073131, amelyet az oldal a vállalati ügyfélszolgálati forródrótnak nevez (公司服务热线), továbbá 19927659392, a kapcsolati oldalon pedig 15659593733 (WeChaten is). Ezek kínai mobilszámok: a kontinentális Kínán kívülről híva tedd elé a +86 előhívót. Nyitvatartási idő vagy nyelv nincs megadva.
- **E-mail**: 2065332407@qq.com, céges e-mailként (公司邮箱) feltüntetett QQ Mail cím.
- **Űrlap**: a 投诉建议 (panaszok és javaslatok) oldal a nevedet, mobilszámodat, e-mail-címedet és üzenetedet kéri.
- **Helyszín**: Kanton Baiyun kerülete (广州市白云区), ahogy az oldalainak lábléce megadja.

A 关于我们 (rólunk) és a 服务网点 (fiókok) oldalak egy címsoron kívül semmit nem tartalmaznak, és egyetlen oldal sem címzetteknek készült. A rendeléseddel kapcsolatos minden kérdéssel a boltnál kezdj.

## Huaya Express csomag követése Peekkel

Illessz be egy HYYT…GZ számot, vagy egy Huaya követőre mutató linket a számmal a `documentCode=` után, és a [Peek](/) azonnal a Huaya Express alá sorolja: a Peek katalógusában ez a felépítés kizárólag a Huayához tartozik. Egy bolt rendelési hivatkozása nem néz ki jellegzetesen, de a Peek több mint 5500 futárt követ: írd be a hivatkozást, majd válaszd a Huaya Expresst a „Change” alatt (a 华亚运通 vagy a GZHY keresés is előhozza). Már hozzáadott csomagnál használd a „Change carrier” opciót. A Peek ezután azt a számot is megmutatja, amelyen a Huaya a rendelést követi. A Peek viszont elhagyja a kötőjeleket, ezért kötőjeles hivatkozást a Huaya saját követőjén keress meg.

A Peek a Huaya saját követőjéből kapja a frissítéseket: minden sort a Huaya saját szavaival, a helyszínnel, ha szerepel benne, valamint a célországgal. A címkesor és a `Shipment not yet received or processed` „Label created” állapotként látszik, a raktári beolvasás „Received by carrier”, a fenti későbbi sorok „In transit”, az amerikai futár `Out for Delivery` és `Delivered` sorai pedig „Out for delivery” és „Delivered” állapotként. Az időpontokat pekingi időből váltja át az eszközöd időzónájára (a DHL másolt beolvasásait és az amerikai futár amerikai városban készült beolvasásait a beolvasás helyének idejéből, a J&T Express másolt beolvasásait mexikóvárosi időből); a peektracker.com oldalon és az iPhone és Android alkalmazásokban az előzmények a „Times are in your time zone:” szöveggel és az időzóna nevével végződnek. Ha a Huaya követője olyan sort mutat, amelynek az ideje Pekingben még nem jött el, a Peek addig kihagyja a beolvasások közül. A Peek visszatart egy olyan sort is, amelyről a napló azt mutatja, hogy több mint tizenkét órával a rajta lévő időpont előtt írták, vagy több mint hat órával előtte ugyanabban a másodpercben egy ilyen sorral: ez előrejelzés, nem beolvasás. Az előzmények ekkor az „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” üzenettel nyílnak meg, amíg a csomagot nem kézbesítik vagy nem küldik vissza, a „Show them” pedig szürkítve listázza ezeket a sorokat, mindegyiket a „Predicted for” felirattal és a nappal, amíg az a nap még nem jött el, utána a „Written in advance for” felirattal; soha nem számítanak beolvasásnak, nem változtatják meg a státuszt és nem küldenek értesítést. Ha közülük az egyik olyan kézbesítés, amelynek ideje eljött, és egyetlen beolvasás sem mondja, hogy a csomagot kézbesítették vagy visszaküldték, a Peek a státusz alá kiírja: „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.” A Huaya nem ad meg kézbesítési dátumot, így a Peek sem mutat.

A Huaya naplója nem ad a Peeknek követhető kézbesítő céget vagy számot, ezért a Peek a Huaya követőjénél marad, amelynek előzményei az átadási sornál vagy utána egy amerikai futár beolvasásaival érnek véget, olykor a kézbesítésig; csak egy Németországon át haladó DHL-vonalon vagy egy Mexikóba tartó vonalon folytatódik a Huaya által másolt DHL vagy J&T Express beolvasásokkal. A folytatás követéséhez add hozzá az eladótól kapott helyi futárszámot második csomagként.

A Peek mindkét vámsort úton lévőnek számítja, mert vámkezelést jelentenek és nem visszatartást, a kínai `航班落地，清关中` (leszállt, vámkezelés folyamatban) sort viszont „At customs” állapotnak. Így a Huaya saját sorai közül az „Important steps” (kézbesítés, átvétel, vám, sikertelen kísérletek és visszaküldések) csak erre az egyre figyelmeztet, a „Delivery only” pedig csendben marad. A DHL és a J&T Express másolt beolvasásai, valamint az amerikai futár beolvasásai úgy küldenek értesítést, mint bármely más futáré: a kiszállítási körről és a kézbesítésről a „Delivery only” alatt is.

## Kérdések a Huaya Express csomagkövetésről

### Mi az a Huaya Express (华亚运通)?

Ez a 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), egy kantoni szállítmányozó, amely Shopify-boltoknak, a Vovának, a DHgate-nek és Facebook-eladóknak szállít. Oldala szerint főként a China Postot, saját vámfizetett amerikai és európai vonalait, érzékeny árukhoz való vonalakat és a négy nagy expresszfutárt használja.

### Hogyan néz ki egy Huaya Express csomagkövetési szám?

A Huaya nem tesz közzé számformátumot; a Peek által ismert fuvarlevelek 18 karakteresek: `HYYT`, tizenkét számjegy és `GZ`. Illeszd be a fenti mezőbe a Peekben (amely azonnal felismeri a Huaya Expresst), vagy nyisd meg a Huaya követőjét a hyytgz.com felső menüjének 物流跟踪 linkjén keresztül.

### Miért állt meg a Huaya követésem az „It has been handed over to the service provider.” sornál?

A Huaya szakasza véget ér, amint az országod helyi futára felveszi a csomagot a behozatali vámkezelés után. A Huaya sem ezt a futárt, sem a számát nem nevezi meg, még akkor sem, ha egy amerikai futár beolvasásait továbbítja (olykor egészen a `Delivered` állapotig); csak egy németországi DHL-vonal és egy Mexikóba tartó vonal, amelyeknek DHL- és J&T Express-beolvasásait másolja, valamint az Early Bird nevét említő svéd vonal árulja el, ki kézbesít. Kérdezd meg az eladótól a futárt és a számát.

### Kihez forduljak eltűnt vagy késő Huaya Express csomag esetén?

Fordulj ahhoz a bolthoz vagy piactérhez, ahol vásároltál: a Huaya reklamációs feltételei feladóknak szólnak, és a hyytgz.com csak kínai mobilszámokat (`18039073131`, `19927659392`, `15659593733`), egy QQ Mail címet (`2065332407@qq.com`) és egy panaszűrlapot sorol fel, mind kínaiul, címzetteknek szóló oldal nélkül.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (főoldal)](http://hyytgz.com/) – cégnév és logó, kiszolgált boltok, fő szolgáltatások, a 物流跟踪 linkek (kínai és angol követő, 17TRACK), forródrót, céges e-mail, Baiyun cím
- [Huaya Express: 欧洲双清包税小包 (európai és egyesült királyságbeli vonalak)](http://hyytgz.com/ywfw.php?id=21) – egyesült királyságbeli vonalak amerikai szöveggel, amelyek USPS-szel végződnek; reklamációs feltételek feladóknak
- [Huaya Express: 澳大利亚专线小包 (ausztráliai vonal)](http://hyytgz.com/ywfw.php?id=27) – ausztráliai vonal az USA-ba repítve a USPS számára; reklamációs feltételek feladóknak
- [Huaya Express: 投诉建议 (panaszok és javaslatok)](http://hyytgz.com/message.php) – az űrlap mezői
- [Huaya Express: 关于我们 (rólunk)](http://hyytgz.com/about.php) – nincs tartalom
- [Huaya Express: 服务网点 (fiókok)](http://hyytgz.com/outlets.php) – nincs tartalom
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – angol cégnév, követő címe és linkek, HYYT alak, beolvasási szövegek és jelentések (az amerikai futáréi egészen a `Delivered` állapotig, a kézbesítő futár sora a gyűjtőpont előtt), pekingi óra (helyi óra a DHL másolt beolvasásainál és az amerikai futár amerikai városban végzett beolvasásainál, mexikóvárosi idő a J&T Express másolt beolvasásainál), ellenőrzés utáni időre dátumozott sorok, válasz ismeretlen számra, keresés hivatkozás alapján, nincs megnevezve kézbesítő futár, mit jelenít meg a Peek
:::
