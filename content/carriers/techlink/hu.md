---
title: Techlink csomagkövetés: ZHPHD számok, státuszok és segítség
description: Techlink (智禾) csomag követése Kínából: így néz ki a ZHPHD szám, mit jelentenek a beolvasások, ki kézbesít és mit tegyél, ha megáll a követés.
slug: techlink-csomagkovetes
published: 2026-12-01
updated: 2026-12-01
---

A Techlink (智禾国际物流, Zhihe International Logistics) egy sencseni logisztikai vállalat, amely online eladók számára szállít csomagokat Kínából Európába és Amerikába. Számai ZHPHD betűkkel kezdődnek és ML-re végződnek: írd be a sajátodat a Techlink követőoldalán, a www.techlinksz.cn/trajectory címen, vagy a fenti mezőbe. A számot a rendelésedet feladó webshop adja meg a szállítási adatokkal együtt.

## Techlink csomagszám: így néz ki

A Techlink nem tesz közzé számformátumot. Fuvarlevelei 19 karakteresek: ZHPHD, hat számjegy amely dátumként olvasható (év, hónap, nap), még hat számjegy és ML. Kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, egy dátum, hat számjegy, ML: Techlink-fuvarlevél. |
| `ZHPHD261301000000ML` | A 13. hónap nem dátum: nem a Techlink formátuma. Ellenőrizd, nincs-e elírás. |
| `RR482910576CN` | Két betű, kilenc számjegy és CN: [China Post](carrier:china-post) szám, nem a Techlinké. |

A kisbetűk és a szóközök nem számítanak, amikor beilleszted a számot a Peekbe. Ha más formátumú számod van, lásd: [csomagkövetési számok formátumai](guide:tracking-number-formats).

**Hol találod meg.** A Techlink ügyfelei eladók. Kezdőlapja szerint az Európába és Amerikába tartó kiscsomag-vonalai az Amazon, a Walmart és a „TK” eladóit, valamint független webáruházakat szolgálnak ki. Az AliExpresst, a Temut és a Sheint nem említi. Az eladó rendeli meg a szállítást és továbbítja a számot, általában a feladási e-mailben vagy a rendelési oldaladon. Ha nem találod, nézd meg, [hogyan találod meg a csomagkövetési számodat](guide:find-tracking-number).

## A Techlink követési státuszainak magyarázata

A Techlink követőoldala egyszerre legfeljebb 40 számot fogad, soronként egyet vagy vesszővel elválasztva. Az oldal kínai nyelven marad akkor is, ha a menüt angolra váltod. Minden számnál megmutatja a legutóbbi beolvasást, a beolvasások számát (`条轨迹`, „beolvasások”), valamint az indulási és célországot kínaiul. Kattints a sorára vagy a `展开全部` („összes kibontása”) gombra, hogy minden beolvasást láss időponttal és hellyel.

Minden szám előtt egy színes jel foglalja össze a legutóbbi beolvasást: ▤ a Techlink raktárában, ➤ úton vagy kiszállítás alatt, zöld ✓ kézbesítve, piros ! valamilyen probléma, például sikertelen kézbesítés, és ? nincs találat.

A Techlink nem tesz közzé listát a beolvasásairól. Mindegyiket angolul és kínaiul rögzíti időponttal, és legtöbbször országgal együtt. A követőjében eddig látott sorok:

| A Techlink ezt írja | Mit jelent ez neked |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Az eladó elküldte a rendelés adatait a Techlinknek. A csomag még nincs a Techlinknél. |
| `Parcel has been received and processed at original facility` (仓库入库) | A csomagot bevételezték a Techlink kínai raktárában. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Becsomagolták a külföldi vonalra, és hamarosan elhagyja Kínát. |
| `Departed from the original facility` | Elhagyta a Techlink kínai raktárát. |
| `Export customs declaration completed` | A szárazföldi Kína exportvám-nyilatkozata, amelyet a raktárból való indulás után rögzítettek. A csomag nincs megakadva a vámon. |
| `Parcel is in transit to origin airport` | Úton Kínán belül, a raktárból az indulási repülőtérre. |
| `Depart from the original airport` | A repülőjárat elindult a kínai repülőtérről. |
| `Arrive at the destination airport` | A járat leszállt a célországban. Ezután az importvámkezelés következik. |
| `Shipment Received at Facility` | A repülés után megérkezett a célország egyik központjába. |
| `Your shipment has arrived at sorting center` | A repülés után a célország egy elosztóközpontjában van. |
| `Your shipment has been processed at sorting center and ready for shipping` | Ez az elosztóközpont szétválogatta a következő szakaszra. |
| `Your shipment has departed from the transit origin` | Elhagyta ezt az elosztóközpontot a következő szakasz felé. |
| `In transit, it is currently in transit to the next facility` | Úton van két telephely között a célországban. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Ausztráliába tartó csomagnál: a repülés után a J&T Express Australia átvette a Techlinktől. Ezt követheti a J&T ügyfélszolgálati száma. |
| `The parcel is dispatched from the transit center to the next destination` | A J&T Express Australia beolvasása: elhagyta a tranzitközpontot a következő szakasz felé. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | A J&T Express Australia beolvasása: elosztóközpontban van, és előkészítik a következő szakaszra. |

A Peekben a csomag státusza az első sor után „Label created”, a második után „Received by carrier”, a többi bármelyike után pedig „In transit”.

Ismeretlen szám esetén az oldal a `查询不到轨迹` („nem található követés”), `未知 → 未知` (ismeretlen országok) és `暂无最新轨迹` („még nincs legutóbbi beolvasás”) feliratokat mutatja.

## Ki kézbesíti a Techlink csomagjait

A Techlink nem árulja el. Kezdőlapja háztól házig vonalakat ír le: légi áruszállítás Kínából, vámkezelés egy 2023-ban alapított saját külföldi cégen keresztül, és kézbesítés saját szerződéses fiókokon át a célország fuvarozóinál. Ezek közül a fuvarozók közül egyet sem nevez meg a webhelyén, és a követése sem ad meg fuvarozónevet. Olaszországban azonban a Peek által olvasott történetek az [iMile](carrier:imile) felé továbbított csomagokat mutatnak: a Techlink követése továbbítja az iMile sorait, amelyek a központ zárójelbe tett nevével kezdődnek, például `【Milan center】Parcel shipped to【VEN 07】.` Ausztráliában a repülés után a [J&T Express Australia](carrier:j-and-t-au) veszi át a csomagokat a Techlinktől: beolvasásai a Techlink történetében a `The parcel has been successfully picked up and is being prepared for transportation.` sortól jelennek meg (lásd a fenti táblázatot). Az Egyesült Államokban a Techlink továbbítja a [YWE](carrier:ywe) beolvasásait, amely ott egyes csomagokat kézbesít, például a `Parcel departed from Facility.` és a `Parcel received by local Facility.` (a kézbesítő állomása) sorokat, egészen a `Parcel is out for delivery.` sorhoz vagy sikertelen kézbesítéshez.

A követő adatai tartalmazhatják a kézbesítő fuvarozó saját számát, de a fuvarozó neve nélkül, és a Techlink oldalán nincs is mező ehhez. Miután megtudod, melyik fuvarozó kézbesít, a további eseményeket az ő követése mutatja, és az ő szabályai vonatkoznak a kézbesítési kísérletekre, az értesítőkre, az átvételi pontokra és az őrzési időre. A Techlink ezek közül egyet sem tesz közzé.

A Techlink háztól házig expressz szolgáltatása megfizetett vámmal (DDP) vagy ki nem fizetett vámmal (DDU) kérhető. Az, hogy az eladó melyiket foglalta le, meghatározza, hárulhatnak-e rád importterhek: lásd [vámon megakadt csomagok](guide:customs).

## Nem érkezik meg a Techlink csomag vagy elakadt a követés

**Csak `Parcel electronic information received`.** Az eladó megrendelte a szállítást, de a csomag még nem érkezett be a Techlink raktárába. Ha több napig nem jön újabb bejegyzés, kérdezd meg az eladót, feladta-e.

**Elakadt az `Arrive at the destination airport` után.** A repülőjárat leszállt az országodban. Ezután az importvámkezelés és a helyi futárszolgálatnak történő átadás következik, ami több napig is beolvasás nélkül telhet el. E sor után a Techlink követője eddig csak a célországon belüli lépéseket mutatta: egy központot, egy elosztóközpontot és a továbbutazást onnan — a fenti táblázatban a `Shipment Received at Facility` sorral kezdődő öt sort —, valamint egyes csomagoknál a kézbesítő fuvarozó saját beolvasásait annak szavaival, egészen a `Parcel is out for delivery.` sorhoz, a kézbesítéshez vagy sikertelen kézbesítéshez. Ha továbbra sincs mozgás, kérdezd meg az eladótól, melyik fuvarozó kézbesít az országodban, és kérd el a számát. Bővebben: [miért nem frissül a csomagkövetés](guide:tracking-not-updating) és [csomagkövetés Kínából](guide:tracking-from-china).

**Nincs találat.** Egyeztesd a számot az eladóval: a ZHPHD szám pontosan 19 karakter hosszú. Az is lehet, hogy az eladó csak most rendelte meg a szállítást, ezért még nem látszik semmi.

**Elveszett, megsérült vagy kézbesítve, de nincs ott.** A Techlink nem tesz közzé reklamációs folyamatot címzettek számára. A Techlinkkel az eladó áll szerződésben, ezért az eladótól vagy a piactértől kérj visszatérítést vagy új csomagot. Lásd: [elveszett csomagok](guide:lost-parcel) és [kézbesítve, de nem kaptam meg](guide:delivered-not-received); Amazon-rendelésnél: [Amazon-rendelések követése](guide:amazon-orders).

## Techlink telefonszám és ügyfélszolgálat

A Techlink webhelye, a www.techlinksz.cn, nem ad meg telefonszámot, e-mail-címet vagy irodacímet. A 联系我们 (kapcsolatfelvétel) link sehova sem vezet, és az oldalon nincs chat vagy kapcsolatfelvételi űrlap.

Minden, a rendeléseddel kapcsolatos ügyben az eladót kérdezd. Ha az országodban adódik kézbesítési probléma, a helyi fuvarozóhoz fordulj, amint tudod, melyik az.

## Techlink csomag követése a Peekkel

A [Peek](/) egy ZHPHD szám alapján azonnal felismeri a Techlinket: a katalógusában egyetlen más fuvarozó sem használ ilyen formátumot. Techlink-linket nem lehet beilleszteni, mert a követőoldala nem teszi bele a számot a webcímbe.

A Peek a Techlink saját követőjét olvassa — ugyanazt, amelyet a követőoldala is használ —, és megmutatja a státuszt, minden beolvasást az országával együtt, valamint a célországot. A Techlink angol sorai úgy jelennek meg, ahogyan a cég írja őket. A saját kínai beolvasásait és minden olyan külföldi beolvasást, amely szögletes zárójelbe tett központnévvel (`【…】`) kezdődik, kínai idő szerint olvassa; az Ausztráliába tartó csomag J&T Express Australia beolvasásait sydney-i idő szerint, függetlenül attól, melyik államban van a raktár; minden más beolvasást pedig az adott ország órája szerint. A Peek mindegyiket a készüléked időzónájában mutatja. A Techlink nem ad meg várható kézbesítési dátumot, súlyt vagy szolgáltatásnevet, így a Peek sem jelenít meg ilyet.

Ha a Techlink bejegyzése tartalmazza a kézbesítő fuvarozó számát, a Peek megvizsgálja a formátumát. Egy nemzetközi postai küldeményszám (két betű, kilenc számjegy, két betű) a célország postájára mutat; egy olyan szám, amelyet a Peek katalógusában csak egyetlen fuvarozó használ, arra a fuvarozóra mutat. Amikor a Peek olvassa az adott fuvarozó saját követését, lekérdezi azt, és amint legalább olyan friss előrehaladást mutat, mint a Techlink, átvált rá. A csomag megőrzi a ZHPHD számát, és mellette megmutatja a másikat is. Egyébként a Peek a Techlink követőjén marad, amelynek eddig látott sorai az `Arrive at the destination airport` pontnál vagy néhány lépéssel később a célországban érnek véget: számíts rá, hogy a történet ott véget ér.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként, azon a napon pedig, amikor kiszállításra indul, helyi idő szerint reggel 6 órától akár 2 percenként ellenőriz, amíg a Techlink saját követője válaszol (csak követési szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Két hír nélküli nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” státuszt mutat) a Peek óránként ellenőriz, ha pedig hét napja nincs újdonság, és a csomag még „Label created” állapotú, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítéshez válaszd az „Every scan”, „Important steps” vagy „Delivery only” beállítást. A Techlinkkel vagy az eladóval nem tud helyetted kapcsolatba lépni.

## Gyakori kérdések a Techlink követéséről

### Mi az a Techlink?

A Techlink a 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), egy olyan vállalat, amely online eladók számára szállít csomagokat Kínából, Európába és Amerikába tartó kiscsomag-vonalakkal. Webhelye a www.techlinksz.cn.

### Mi az a ZHPHD csomagkövetési szám?

Egy Techlink-fuvarlevél: ZHPHD, hat dátumként olvasható számjegy, még hat számjegy és ML. Kövesd a Techlink követőoldalán vagy a Peekben, amely azonnal felismeri.

### Ki kézbesíti a Techlink csomagjait?

Egy fuvarozó az országodban, amelyet a Techlink nem nevez meg; Olaszországban a követése az iMile beolvasásait továbbította, az Egyesült Államokban a YWE-ét, Ausztráliában pedig a J&T Express Australiáét, amely a repülés után veszi át a csomagokat. A követője név nélkül tartalmazhatja ennek a fuvarozónak a számát, ezért kérdezd meg az eladót, melyik fuvarozó az, vagy hagyd, hogy a Peek kövesse a számot, ha a formátuma elárulja a fuvarozót.

### Miért állt meg a Techlink csomagkövetésem?

A Techlink követőjében eddig látott beolvasások a repülőjárat leszállásakor érnek véget az országodban (`Arrive at the destination airport`), vagy néhány lépéssel később egy ottani központban, elosztóközpontban, illetve két telephely között úton (`In transit, it is currently in transit to the next facility`); egyes csomagoknál a Techlink a kézbesítő fuvarozó beolvasásait is továbbítja egészen a `Parcel is out for delivery.` sorhoz, a kézbesítéshez vagy sikertelen kézbesítéshez. Az átadás utáni események a helyi fuvarozó követésében láthatók, ezért kérd el az eladótól a fuvarozó nevét és a számát, és lépj kapcsolatba az eladóval, ha késik a csomag.

:::sources
- [Techlink: 智禾官网 (kezdőlap)](http://www.techlinksz.cn/) – cégnév, kiscsomag-vonalak Európába és Amerikába, Amazon, Walmart, TK és független webáruházak, DDU és DDP háztól házig, külföldi vámkezelés és a 2023-as cég, kézbesítési fiókok a célországban, cél nélküli kapcsolat link
- [Techlink: 轨迹跟踪 (követés)](http://www.techlinksz.cn/trajectory) – legfeljebb 40 szám, kínai oldal, országok, státuszjelek, válasz ismeretlen számra
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD számformátum, angol és kínai beolvasási szövegek, iMile sorai Olaszországban, a J&T Express Australia átvétele Ausztráliában, a YWE beolvasásai az Egyesült Államokban, a követő válaszai és a kézbesítő fuvarozó száma, mit mutat a Peek
:::
