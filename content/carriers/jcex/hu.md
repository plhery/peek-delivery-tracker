---
title: JCEX csomagkövetés: JCZ számok, állapotok és ki kézbesít
description: Kövesd a Kínából érkező JCEX csomagot: hogyan néz ki a JCZ fuvarlevélszám, mit jelent az egyes állapot, ki kézbesít az országodban és kihez fordulj.
slug: jcex-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

A JCEX (佳成国际, Jiacheng International Logistics) egy kínai, hangcsoui logisztikai vállalat, amely webáruházak csomagjait szállítja külföldre, és az utolsó szakaszra átadja őket az országod egyik fuvarozójának, például az Egyesült Államokban a [USPS](carrier:usps)-nek vagy Franciaországban a Colissimónak. Kövesd a számot a JCEX nyomkövetőjén, a [track.jcex.com](https://track.jcex.com/) oldalon, vagy a fenti mezőben. A webshop a rendelés szállítási adatai között adja meg.

## JCEX nyomkövetési szám: hogyan néz ki

A JCEX nem tesz közzé számformátumot. Fuvarlevélszámai JCZ-vel kezdődnek és DH-ra vagy IN-re végződnek. Kitalált számjegyekkel:

| Szám | Mi az |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 számjegy és DH (vagy IN, mint a `JCZ1234567890IN` esetén): JCEX fuvarlevél. |
| `JCZ123456789DH` | Csak 9 számjegy: elgépelt szám, nem JCEX-formátum. |

A kisbetűk és a szóközök a Peekben nem számítanak. A JCEX nyomkövetője egyszerre legfeljebb 100 számot fogad el, vesszővel elválasztva.

**Hol találod meg.** Egyik JCEX-oldal sem mondja meg, hogyan jut el hozzád a szám. Az eladó adja fel a csomagot, és a számot a feladási e-mailben vagy a rendelés oldalán adja meg. Ha nem találod, nézd meg, [hogyan találod meg a nyomkövetési számodat](guide:find-tracking-number).

**Egy második szám.** A JCEX nyomkövetője megjeleníthet egy második számot is, `跟踪单号` (nyomkövetési szám) néven a fuvarlevél mellett, amikor a JCEX kitölti. A Peek ezt nem olvassa: amikor a USPS vagy a Colissimo végzi a kézbesítést, az ő szkenjeik ehelyett a JCEX előzményeiben jelennek meg.

## A JCEX nyomkövetési állapotainak magyarázata

A JCEX nyomkövetője csak kínai nyelvű, de az egyes sorok szövege angol, kínai vagy mindkettő lehet egy UTC-eltolás, egy időpont és egy hely után. A leggyakrabban látott sorok, nagyjából abban a sorrendben, ahogy a csomag halad rajtuk, azzal együtt, amit a Peek mutat, amíg az adott sor a legfrissebb:

| A JCEX ezt írja | Mit jelent ez számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Shipment order info received` | Az eladó elküldte a megrendelést a JCEX-nek. A csomag még nincs a JCEX-nél. | „Label created” |
| `Arrive at the delivery point` | A JCEX kínai raktára átvette a csomagot. Nem a helyi átvevőpontodról van szó. | „In transit” |
| `Item outbound in sorting center` | Elhagyta a JCEX elosztóközpontját. | „In transit” |
| `Departed from origin facility to airport` | Úton a repülőtérre. | „In transit” |
| `Flight dispatched（航班已飞）` | A repülőgép elindult. | „In transit” |
| `Flight arrived（航班已落地）` | Megérkezett a célországba. | „In transit” |
| `Customs held（清关中）` | Importvám. A kínai rész jelentése „vámkezelés alatt”: nem feltétlenül jelent problémát. | „At customs” |
| `Clearance processing complete（清关完成）` | Átjutott a vámon. | „In transit” |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Teherautóra vár a kézbesítő fuvarozóhoz. | „In transit” |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Átadva a kézbesítő fuvarozó depójának, nem neked. | „In transit” |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | A kézbesítő fuvarozónál van a csomag. | „In transit” |
| `out for delivery` | Kézbesítés alatt. | „Out for delivery” |
| `Delivered` | Kézbesítve neked. | „Delivered” |

A `The order information has been sent` és a `货物电子信息已经收到` ugyanazt jelenti, mint az első sor, a `到达收货点(包裹已入库)` pedig azt, hogy a JCEX gyűjtőpontja bevételezte a csomagot. Az `under clearance` importvámkezelést, a `CUSTOMS CLEARANCE COMPLETE` pedig annak végét jelenti. Az `InTransit_Arrival` és az `InTransit_Departure` hongkongi központot jelez, a `turck transferring（卡车运输中）` (a JCEX helyesírásával) pedig kamionon szállított csomagot. Az átadás után a kézbesítő fuvarozó saját sorai jönnek: a USPS sorai angolul, mint `Departed USPS Regional Facility`, `In Transit to Next Facility` és `ARRIVAL AT POST OFFICE` (mind „In transit”), a Colissimo sorai franciául. A Colissimo `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` sora (a helyi kézbesítőüzemben, kiszállításra előkészítve) „Out for delivery” állapotként, a `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` pedig „Delivery attempted” állapotként jelenik meg. A `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` még csak a kézbesítő fuvarozó címkéje, mielőtt nála lenne a csomag: „Label created”.

A sorok felett a JCEX nyomkövetője összefoglaló címke alá sorolja a csomagokat, amelyet egy megjegyzés magyaráz: `收到信息` (felvételre vár), `运输中` (úton), `到达待取` (átvevőponton vár), `派送途中` (kézbesítés alatt), `投递失败` (sikertelen kézbesítési kísérlet), `可能异常` (lehetséges probléma), `运输过久` (hosszú ideje úton kézbesítés nélkül) vagy `查询不到` (nincs nyomkövetési találat).

Két dolog szokott zavart okozni. A JCEX a kézbesítő fuvarozó depójának való átadást kézbesítettként könyveli el, így az oldala `已签收` (aláírva átvéve) jelzéssel láthat el egy csomagot, miközben még annál a fuvarozónál van: olvasd a legfrissebb sorokat. Az `Arrive at the delivery point` pedig az elején, Kínában történik, nem a közeledben.

## Ki kézbesíti a JCEX csomagokat

A JCEX maga nem kézbesít az országodban. Oldalai szerint a kiscsomagokat (2 kg-ig, légi úton) a posta, a nehezebb expressz csomagokat pedig a posta vagy kereskedelmi futárszolgálat kézbesíti. A JCEX nyomkövetőjén látott előzményekben az Egyesült Államokban a USPS, Franciaországban pedig a [La Poste](carrier:la-poste) csomagszolgáltatása, a Colissimo kézbesített.

A JCEX nem tesz közzé szabályokat a kézbesítési kísérletekről, értesítőkről, átvevőpontokról vagy a megőrzési időről: ezek a kézbesítő fuvarozó szabályai, és az ő sorai a JCEX előzményeiben elmondják, mit tett. Egy francia előzményben a Colissimo azt írta, nem tudta kézbesíteni a csomagot, és a következő napon újra megpróbálja (vasárnapok és ünnepnapok kivételével). A Peek nem mutatja annak a fuvarozónak a saját számát, ezért kérd el az eladótól, ha át kell ütemezned a kézbesítést.

## A JCEX csomag nem érkezik meg vagy elakadt a követés

**Ki intézkedik.** A JCEX ügyfelei a vele szállíttató eladók. A JCEX nem tesz közzé kárigény-útvonalat a címzettek számára, így késő, elveszett, sérült vagy visszaküldött csomag esetén vedd fel a kapcsolatot az eladóval vagy a piactérrel, ahol vásároltál.

**Még nincs nyomkövetés.** A JCEX nyomkövetője sorok nélkül `查询不到` üzenetet mutat mind egy még be nem szkennelt új fuvarlevélnél, mind egy ismeretlen számnál; a Peek eközben „Waiting for JCEX” feliratot mutat. Ha a JCEX válasza felsorolja a fuvarlevelet, ez marad az első szkennelésig, a szám ellenőrzésére irányuló kérés nélkül. Ha a JCEX két nappal később sem ismeri a számot és semmi más nem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Peek-fiókban a Peek a számot ezután már csak a hozzáadás után 3 és 7 nappal ellenőrzi újra, 14 nap után pedig egyáltalán nem, hacsak valaki nem frissíti kézzel a csomagot, vagy nem nyitja meg a linkjét. Mindenesetre, ha semmi nem változik, ellenőrizd a számot az eladónál. Ha a `Shipment order info received` egy nappal később is az egyetlen sor, a Peek megjegyzi, hogy az eladó még nem adta át a csomagot a JCEX-nek: kérdezd meg az eladót, mikor adja át.

**Nincs frissítés.** A JCEX nem közli, mennyi idő után számít egy csomag `运输过久` állapotúnak. Ha semmi nem mozdul, kérdezd az eladót, aki feladta a csomagot és érdeklődni tud a JCEX-nél. Továbbiak: [miért áll le a nyomkövetés frissítése](guide:tracking-not-updating) és [Kínából érkező csomagok követése](guide:tracking-from-china); vámkezelési elakadásnál vagy importdíjaknál, amelyek az EU-ban immár terméktípusonként 2 € kezelési díjat is tartalmaznak (2026. november 1. óta esedékes), lásd [vámnál visszatartott csomagok](guide:customs).

**Kézbesítve, de nincs ott.** Ellenőrizd, hogy a kézbesítési sor a kézbesítő fuvarozótól származik-e, nem a JCEX átadásából. Ha igen, lásd [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

## JCEX telefonszám és ügyfélszolgálat

A 2026. október 21-i állapot szerint a JCEX egyetlen csatornakészletet ad meg, mind Kínában:

- **Ügyfélszolgálati vonal**: 400-887-1083, kínai hívószám, kínai idő szerint 9:00 és 18:00 között, hétfőtől péntekig. Hétvégén és ünnepnapokon zárva.
- **E-mail**: cs@jcex.com.cn, amelyet a webhely lábléce panaszbejelentő címnek nevez.
- **WeChat**: ügyfélszolgálati fiók, a webhely láblécében ugyanezzel a nyitvatartással feltüntetve.
- **Központi iroda**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Kína.

A kapcsolati oldal Kína-szerte eladókat kiszolgáló fiókokat is felsorol, külföldi címzettek számára viszont nincs elérhetőség. A rendelés ügyében az eladót kérdezd; a végső kézbesítés ügyében a kézbesítő fuvarozót.

## Kövesd a JCEX csomagot a Peekkel

A [Peek](/) azonnal felismeri a JCEX-t egy `JCZ…DH` vagy `JCZ…IN` számból, amelyen a katalógusában egyetlen más fuvarozó sem osztozik. Egy `?nums=` paramétert és a számot tartalmazó track.jcex.com link is beilleszthető. A Peek kizárólag a JCEX JCZ fuvarlevélszámait követi: rendelésszám esetén kérd el a fuvarlevélszámot az eladótól.

A Peek a JCEX saját nyomkövetését olvassa, és megmutatja az állapotot, az előzményeket az egyes szkennek helyszínével térképen, a kézbesítés idejét és a célországot. Megjeleníti a sor angol szövegét, ahol a JCEX-nek van ilyen, és a kézbesítő fuvarozó sorait úgy, ahogy az leírta őket — kivéve a pontos egyezéseket, például a `Delivered` sort, amelyek a Peek saját szavaival jelennek meg. Az `Arrive at the delivery point` és a depónak való átadás szállítás közben lévőnek számít, nem átvételre késznek vagy kézbesítettnek. Minden szkennelés ideje a JCEX által megadott óra szerint — kínai vagy a te országod ideje szerint — olvasódik be, és a saját időzónádban jelenik meg. A lekérdezésnél későbbre dátumozott sorok és az idővonal, amelyet a JCEX néha előre beír az átadásig, nem szkennek: a Peek kihagyja őket a szkennekből, és a JCEX által ismételt sort egyszer mutatja. A JCEX által előre beírt sor soha nem számít szkennelésnek: nem módosít állapotot vagy várható dátumot, és nem küld értesítést. Az előzmények ekkor a „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” sorral indulnak a csomag kézbesítéséig vagy visszaküldéséig, a „Show them” pedig szürkén listázza ezeket a sorokat, mindegyiket a „Predicted for” felirattal és a napjával, amíg az a nap még nem jött el, utána a „Written in advance for” felirattal. Ha közülük az egyik olyan kézbesítés, amelynek ideje eljött, és egyetlen szkennelés sem mondja, hogy a csomagot kézbesítették vagy visszaküldték, a Peek az állapot alá kiírja: „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.”

Mivel a JCEX nem nevez meg kézbesítő fuvarozót, és a Peek nem olvassa a második számot, a Peek a végéig a JCEX-számot követi ahelyett, hogy átváltana a USPS-re vagy a Colissimóra, amelyek szkenjei a JCEX előzményein keresztül érkeznek. A JCEX-nél nem mutat várható kézbesítési dátumot, szolgáltatást vagy kézbesítési igazolást.

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, akár 10 percenként ellenőriz, vagy helyi idő szerint reggel 6 órától 2 percenként azon a napon, amikor a csomag kiszállításra kerül, amíg a JCEX saját nyomkövetője válaszol (csak nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Értesíthet minden szkennelésről, csak a fontos lépésekről vagy „Delivery only” módban. Két nap hírek nélkül (12 óra, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Nem tud helyetted kapcsolatba lépni a JCEX-szel vagy az eladóval.

## Kérdések a JCEX csomagkövetésről

### Megbízható a JCEX?

Igen. A JCEX a 2000-ben a kínai Hangcsouban alapított Jiacheng International Logistics márkája, amelyben 2021 óta részesedéssel bír a sanghaji tőzsdén jegyzett Huamao Logistics. Saját közlése szerint kijelölt logisztikai szolgáltatója többek között az Alibaba.com, a Cainiao és a DHgate platformoknak.

### Mit jelent a „Arrive at the delivery point” a JCEX-nél?

Azt jelenti, hogy a JCEX kínai raktára átvette a csomagot. Az előzmények elején, a repülőút előtt jelenik meg, és semmi köze a közeledben lévő átvevőponthoz.

### Miért ír a JCEX kézbesítettet, ha nincs nálam a csomagom?

A JCEX a kézbesítő fuvarozó depójának való átadást kézbesítettként könyveli el: a `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` sor azt jelenti, hogy most már a helyi fuvarozónál van. Várd meg annak a fuvarozónak a saját sorait, amelyek a `Delivered` sorral zárulnak.

### Ki kézbesíti a JCEX csomagokat az Egyesült Államokban?

A JCEX nyomkövetőjén látott amerikai előzményekben a USPS kézbesített. Az ő sorai, mint az `ARRIVAL AT POST OFFICE` és az `out for delivery`, megjelennek a JCEX előzményeiben.

### Mennyi ideig tart a JCEX szállítás?

Kiscsomag-vonalán a JCEX az eladóknak 13–16 munkanapot ad meg az Egyesült Államokba, 8–11-et az Egyesült Királyságba és 9–13-at Európába. A webshop becslése a rendelésedhez az irányadó.

:::sources
- [JCEX: 全球轨迹查询平台 (nyomkövetés)](https://track.jcex.com/) – csak kínai nyomkövető, legfeljebb 100 szám, összefoglaló címkék és megjegyzések, szkennelési szövegek, látott kézbesítő fuvarozók, üres második szám, kézbesítettként könyvelt átadás
- [JCEX: 联系我们 (kapcsolat)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – vonal, e-mail, nyitvatartás, központi iroda, fiókok
- [JCEX: 佳成国际物流 (kezdőlap)](https://www.jcex.com/) – panasz e-mail, WeChat ügyfélszolgálat, nyitvatartás, Huamao-részesedés
- [JCEX: 佳成介绍 (rólunk)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – alapítva 2000, határon átnyúló e-kereskedelmi eladók, Huamao 2021
- [JCEX: Angol oldal](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, kiszolgált platformok, panasz e-mail
- [JCEX: 国际小包 (kiscsomagok)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – 2 kg-ig, légi úton, posta kézbesíti, szállítási idők
- [JCEX: 国际快递与快运 (expressz és árufuvarozás)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – posta vagy kereskedelmi futárok kézbesítik
- [Európai Bizottság: EU vámreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € uniós kezelési díj 2026. november 1-től
- [Európai Bizottság: Útmutató a 3 EUR vámhoz és az uniós kezelési díjhoz](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € távértékesített terméktípusonként, értéktől függetlenül
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit mutat a Peek, számformátum, raktári és átadási sorok, szkennelési szövegek, a USPS és a Colissimo továbbított sorai, előre írt sorok
:::
