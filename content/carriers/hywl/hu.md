---
title: HYWL csomagkövetés: Huiyi Logistics TRK-számok és skenek
description: Kövesse HYWL (Huiyi Logistics, 汇一物流) csomagját Kínából: hogyan néznek ki a TRK-számok, mit jelentenek az angol és kínai skenek és kihez forduljon.
slug: hywl-csomagkovetes
published: 2026-12-03
updated: 2026-12-03
---

A Huiyi Logistics (HYWL, 汇一物流) a 深圳市汇一物流有限公司, egy sencseni székhelyű kínai logisztikai vállalat, amely webáruházak csomagjait szállítja külföldre. Ha egy üzlet HYWL-lel küldte a rendelését, a száma TRK és tizenkét további karakter, vagy négy betű, két számjegy, egy D, négy számjegy és négy betű: illessze be a fenti mezőbe. A HYWL saját nyomkövetője a weboldalán található kínai nyelven, a lépések pedig angolul, kínaiul vagy mindkét nyelven jelennek meg. A HYWL nem nevezi meg az Ön országában kézbesítő vállalatot.

## HYWL nyomkövetési szám: hogyan néz ki

A HYWL számai kétféle formátumban fordulnak elő, mindkettő 15 karakter hosszú. Kitalált karakterekkel:

| Szám | Mi ez |
| --- | --- |
| `TRK000000000000` | TRK és tizenkét karakter, mindegyik számjegy vagy A–F közötti betű: a HYWL weboldalán példaként adott forma. |
| `AAAA00D0000AAAA` | Négy betű, két számjegy, D, négy számjegy és négy betű: a HYWL másik formátuma. |
| `TRK00000000000` | Csak tizenegy karakter a TRK után: nem a HYWL formátuma. Ellenőrizze, nem hiányzik-e egy karakter. |

A Peek katalógusában más fuvarozó nem használja egyik formátumot sem, de mindkettő csak gyenge egyezés, ezért a Peek előbb megkérdezi a HYWL nyomkövetőjét, mielőtt HYWL-számnak veszi (részletek lentebb). A szóközök, kötőjelek és kisbetűk a Peekben nem számítanak. A HYWL saját nyomkövetője pontosan a begépelt alakot olvassa, ezért ott nagybetűkkel írja be.

**Hol találja meg.** Az eladó megrendeli a szállítást a HYWL-nél, és elküldi a számot a feladási e-mailben vagy a rendelési oldalon. Ha nem találja, nézze meg, [hogyan találja meg a nyomkövetési számot](guide:find-tracking-number).

**Nyomkövetési link.** A HYWL nyomkövetőjére mutató, `?number=` vagy `?trackingNumber=` résszel és számmal végződő link azt az egy csomagot nyitja meg. Illessze be a teljes linket a Peekbe: kiolvassa a számot, és rögtön a Huiyi Logistics alá sorolja a csomagot.

## A HYWL nyomkövetési státuszok magyarázata

A HYWL nyilvántartása minden lépéshez egy státuszt és egy szöveget rendel. A nyomkövető felül mutatja a csomag státuszát, alatta pedig minden lépés időpontját, szövegét és helyét, a legrégebbitől kezdve. A státuszok:

| HYWL státusz | Mit jelent ez Önnek | A Peek ezt mutatja |
| --- | --- | --- |
| `Picked Up` | A csomag már a HYWL-nél van. | „Received by carrier” |
| `In Transit` | Minden a HYWL kínai felvételi pontjának elhagyásától az Ön országán belüli útig. | „In transit” |
| `Customs` | Vámlépés. A Peek kódjában szereplők azt jelzik, hogy a kínai kiviteli vámkezelés lezárult. | „In transit” ezeknél, „At customs” minden másnál |
| `Out for Delivery` | Kiszállítás alatt. | „Out for delivery” |
| `Delivered` | Kézbesítve. | „Delivered” |

A szövegek többet árulnak el. Abban a sorrendben, ahogyan egy csomag megkapja őket:

| A HYWL ezt írja | Mit jelent ez Önnek | A Peek ezt mutatja |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | A HYWL (SZHYWL) átvette a csomagot. Ez az első lépés, várossal és irodakóddal. | „Received by carrier” |
| `Departed Pickup Point`, `离开收寄点` | Elhagyta azt a pontot, ahol a HYWL átvette. | „In transit” |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Feldolgozóközpontban Kínában, majd annak elhagyása. | „In transit” |
| `邮件到达处理中心`, `邮件离开处理中心` | Megérkezett egy feldolgozóközpontba, majd elhagyta azt. | „In transit” |
| `Received by Carrier`, `承运商接收` | A HYWL vonalán közlekedő fuvarozó átvette a csomagot a HYWL-től. Nem új küldeményről van szó. | „In transit” |
| `Departure from`, `启运` | Elhagyta a zárójelben megnevezett helyet. | „In transit” |
| `In Transit`, `快件在该国内转运中, 干线中转` | Úton van. A kínai szöveg szerint Kínán belül, fővonalon halad. | „In transit” |
| `Customs Clearance Completed`, `出口清关完成` | A kínai kiviteli vámkezelés kész. Nem az Ön országának vámja. | „In transit” |
| `Departure from International Hub`, `Arrival at Transit Hub` | Elhagyott egy nemzetközi elosztót, majd elért egy tranzitközpontot útközben. | „In transit” |
| `Arrival at` | Megérkezett a célországba, amelynek kódja zárójelben szerepel. | „In transit” |
| `邮件在该国内转运中` | A célországon belül mozog. | „In transit” |
| `Arrival at Processing Center`, `Departure from Processing Center` | Feldolgozóközpontban az Ön országában, majd annak elhagyása, az Ön városával zárójelben. | „In transit” |
| `Dispatching`, `出门投递` | Kiszállítás alatt. | „Out for delivery” |
| `Delivered`, `已妥投` | Kézbesítve. | „Delivered” |

**Helyszínek.** A HYWL lépései az Ön országában a városát és irányítószámát adják meg, az első lépés pedig egy várost és irodakódot. A Peek minden lépésnél csak a várost adja meg helyként, a lépés szövege viszont megtartja az irányítószámot és a „signed by” vagy 签收人 utáni nevet, ahogy a HYWL írja. A megosztott link a kézbesítést „Delivered” felirattal mutatja, és kihagyja a többi lépést, amely az Ön városát és irányítószámát nevezi meg.

**Kétnyelvű lépések.** Amikor a HYWL egy lépést angolul, majd kínaiul is kiír ugyanazzal a hellyel (például `Dispatching`, majd `出门投递`), a Peek csak az angol részt tartja meg, a helyszínt pedig szögletes zárójelben mutatja.

**Időpontok.** A HYWL nyomkövetője időzóna nélkül írja ki az időpontokat. Azok a lépések, amelyeknek helyszíne kínaiul szerepel, vagy Sencsen, Kanton, Tungkuan, Hujcsou illetve Hongkong, pekingi idő szerint értendők: télen az ottani 20:00 Londonban déli 12 óra, New Yorkban pedig reggel 7 óra.

**Előre dátumozott lépések.** A HYWL nyomkövető oldala közli, hogy munkatársai belső háttérrendszerben hozzák létre a rendeléseket és kezelik azok követését. A nyilvántartás tartalmazhat a megtekintés pillanatánál későbbre dátumozott lépéseket, amelyeket a HYWL oldala ettől függetlenül megjelenít, olyan státusz alatt, amely szintén előrébb járhat. A Peek visszatart minden ilyen lépést a HYWL nyomkövetőjéről addig, amíg az ideje el nem múlik: a kínai lépéseket pekingi idő szerint, minden mást UTC-ként olvasva. A Peek a megtartott lépésekhez igazodik, nem a HYWL státuszához. Az előre dátumozott lépés még nem történt meg, még a `Delivered` sem.

## Ki kézbesíti a HYWL csomagokat

A HYWL weboldala szerint külföldi kézbesítést kínáló vonalakat üzemeltet, de nem nevez meg egyetlen kézbesítő céget sem, és a HYWL nyomkövetője sem ad meg sem céget, sem ahhoz tartozó számot. A Peek kódja sem nevez meg egyet sem egyik országhoz sem. Így a Peek nem tudja, ki kézbesíti a HYWL csomagokat az USA-ban, az Egyesült Királyságban, Írországban, Kanadában vagy Ausztráliában, és nem tudja átadni nekik a csomagot.

A HYWL saját lépései eljutnak a kézbesítésig: `Dispatching`, majd `Delivered`. A Peek nem talált HYWL kézbesítési időket, sem szabályokat a kézbesítési kísérletekre, értesítőkre, átvételi pontokra vagy őrzési időre: ezek a kézbesítő vállalat szabályai. Ha gond van a kézbesítéssel, kérdezze meg az eladótól, melyik cég kézbesíti a rendelését és mi a nyomkövetési száma, majd lásd a [sikertelen kézbesítés](guide:missed-delivery) útmutatót.

## Nem érkezik meg a HYWL csomag vagy elakadt a követés

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。”** A HYWL nyomkövetője ezt írja, ha nem találja a számot vagy nem tud válaszolni: „jelenleg nem kérhető le a nyomkövetés, ellenőrizze a szám helyességét vagy próbálja újra később”. Ellenőrizze a számot karakterről karakterre, nagybetűkkel. Ha néhány nap múlva sincs semmi, kérdezze meg az eladót, valóban feladták-e a csomagot.

**„已查到单号，暂无更多轨迹节点。”** „A szám megvan, egyelőre nincs több nyomkövetési lépés”: a rendelés létezik, de a HYWL még nem rögzített rá lépéseket. Kérdezze meg az eladótól, mikor adta át a csomagot.

**A HYWL nyomkövetője többet mutat, mint a Peek.** A Peek visszatartja a HYWL nyomkövetőjén szereplő, az ellenőrzés pillanatánál későbbre dátumozott lépéseket, így a HYWL oldala olyan lépéseket is mutathat, amelyeket a Peek nem. Ellenőrizze az időpontjukat: egy előre dátumozott lépés még nem történt meg. A webáruház szállítási becsléséből induljon ki, és annak letelte után keresse az eladót. Bővebben a [miért áll meg a csomagkövetés](guide:tracking-not-updating) és a [Kínából érkező csomag követése](guide:tracking-from-china) oldalakon.

**Semmi az `Arrival at` után.** A csomag megérkezett az Ön országába. Írországban és az EU többi részén az EU-n kívülről érkező online rendelésre €3 vám vonatkozik terméktípusonként €150 vagy annál alacsonyabb érték esetén (2026. július 1. óta), valamint 2026. november 1. óta €2 uniós kezelési díj terméktípusonként, értéktől függetlenül. A HYWL nem közli, ki fizeti ezeket. Ha importdíj befizetésére kérik, lásd a [vámon tartott csomagok](guide:customs) oldalt. Ha napokig áll, kérdezze meg az eladótól, melyik cég kézbesíti és milyen szám alatt.

**`Delivered`, de semmi nem érkezett.** Először ellenőrizze a lépés időpontját: ha még a jövőben van, a lépés nem történt meg. Ha már elmúlt, jelezze az eladónak, és kérdezze meg, melyik cég kézbesítette. Lásd a [kézbesítve, de nem érkezett meg](guide:delivered-not-received) útmutatót.

**Elveszett vagy visszaküldött.** A csomagot az eladó rendelte meg a HYWL-nél, így az eladótól vagy a piactértől kérhet visszatérítést vagy új csomagot. Lásd az [elveszett csomagok](guide:lost-parcel) és a [visszaküldve a feladónak](guide:returned-to-sender) oldalakat.

## HYWL telefonszám és ügyfélszolgálat

A 2026. október 30-i adatok szerint a HYWL weboldala kínai nyelvű, és szállítást rendelő eladóknak szól. Megad egy címet Sencsen Yantian kerületében, a telefonszám és az e-mail helyén pedig 待补充 („pótlandó”) szerepel.

Az eladó rendelte meg a szállítást a HYWL-nél, így a rendelésével kapcsolatban őt keresse, vagy a piacteret, ha az eladó nem válaszol.

## HYWL csomag követése a Peekkel

A [Peek](/) pusztán a forma alapján nem lehet biztos egy HYWL-számban. Ettől még illessze be: a Peek több mint 5 500 fuvarozót követ. Hozzáadáskor a Peek megkérdezi a HYWL nyomkövetőjét („Checking tracking services…”), és a „Huiyi Logistics has this parcel.” feliratot jeleníti meg, ha a rendszer ismeri a számot. Ellenkező esetben nyomja meg a „Change” gombot, és válassza a Huiyi Logistics opciót a „Fits this number” alatt (a HYWL vagy 汇一物流 beírása is megtalálja), vagy már hozzáadott csomagnál használja a „Change carrier” gombot.

Ha fuvarozó kiválasztása nélkül ad hozzá egy TRK-számot, és a HYWL még nem listázza, a Peek a „Probably Huiyi Logistics” és a „Waiting for Huiyi Logistics’s first scan” feliratokat mutatja, és tovább kérdez. Egy hét elteltével megkéri, hogy ellenőrizze a számot, vagy válasszon másik fuvarozót.

A Peek megmutatja a státuszt, minden lépést a helyével együtt, valamint a célországot, ha a HYWL nyilvántartása megadja. A kínai lépéseket pekingi idő szerint olvassa, a többiek óráját a helyből vagy az útszakaszból állapítja meg, és minden időpontot az Ön készülékének időzónájában jelenít meg, a legújabbal elöl; a peektracker.com oldalon, valamint az iPhone- és Android-alkalmazásokban az előzmények végén a „Times are in your time zone:” felirat és a zóna neve áll. Kihagyja a feladási országot. Amíg a csomag úton van, az Ön saját térképén az útvonal az Ön városánál érhet véget; a megosztott linkek ezt nem mutatják. A HYWL nem ad meg várható kézbesítési dátumot, súlyt, kézbesítő céget vagy annak számát, feladó- vagy címzettnevet, sem kézbesítési igazolást, ezért a Peek ezekből semmit nem jelenít meg.

Amikor a HYWL nyomkövetője nem elérhető, a Peek nyomkövető szolgáltatásokat kérdez helyette, és az általuk tárolt előzményeket mutatja, az ő megfogalmazásukkal. A másolataikban szerepelhetnek előre dátumozott lépések, de a Peek ellenőrzésénél több mint egy órával későbbre dátumozott lépés soha nem válik a csomag státuszává. Ezért ellenőrizze minden lépés időpontját.

A Peek a HYWL nyomkövetőjénél marad: ha az eladó megadja a kézbesítő cég számát, vegye fel külön csomagként. Amíg a csomag nyitva van, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőriz. `Dispatching` vagy `出门投递` esetén a csomag „Out for delivery” állapotot mutat, és ugyanezekkel a feltételekkel a Peek akár 2 percenként ellenőriz, de csak amíg a HYWL saját nyomkövetője válaszol, az adott lépés napján és helyi idő szerint reggel 6:00-tól; amíg nyomkövető szolgáltatások válaszolnak, óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként csak akkor, ha a csomag nyitva van vagy be vannak kapcsolva az értesítések. Egyébként, illetve két napnyi változatlanság után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotú) a Peek óránként ellenőriz. Ha hét napja nincs újdonság, és a csomag még „Label created” állapotú, 6 óránként ellenőriz. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítheti minden beolvasásról, csak a fontos lépésekről vagy csak a kézbesítésről: az „Important steps” a `Dispatching` és `Delivered` lépésekre vonatkozik, a HYWL kiviteli vámjára vagy válogatására nem. A Peek nem tud kapcsolatba lépni Ön helyett a HYWL-lel vagy az eladóval.

## Kérdések a HYWL csomagkövetésről

### Mi az a HYWL (汇一物流)?

A 深圳市汇一物流有限公司 (Huiyi Logistics), egy sencseni székhelyű kínai logisztikai vállalat. Saját közlése szerint 2013-ban alapították, és határokon átnyúló online eladók és kereskedelmi cégek csomagjait szállítja külföldre. Számai TRK-val kezdődnek, vagy számjegyek között D betűt tartalmaznak.

### Hol követhetem a HYWL csomagomat?

A fenti mezőben, vagy a HYWL kínai nyelvű nyomkövetőjén a szhywl.it.com oldalon: írja be a számot nagybetűkkel, és nyomja meg a 官网查询 gombot. A másik gomb, a 17TRACK 查询, ugyanazt a számot nyitja meg a 17TRACK nyomkövető szolgáltatásban.

### Mit jelent a 出门投递 és a 已妥投 a HYWL követésében?

A 出门投递 kiszállítás alatti állapotot jelent, a HYWL angol szövegében `Dispatching`. A 已妥投 jelentése kézbesítve: `Delivered`. Ellenőrizze a lépés idejét: a HYWL nyomkövetője előre dátumozott lépéseket is mutat, amelyek még nem történtek meg.

### Ki kézbesíti a HYWL csomagokat az én országomban?

A HYWL ezt nem közli, és nyomkövetője sem ad meg kézbesítő céget vagy számot; a Peek kódja sem nevez meg egyet sem. Kérdezze meg az eladótól, melyik cég kézbesíti a rendelését.

### Kihez forduljak eltűnt HYWL csomag esetén?

Az eladóhoz, akitől rendelt: ő rendelte meg a szállítást a HYWL-nél. A HYWL weboldala nem tüntet fel telefonszámot vagy e-mail-címet, csak a 待补充 („pótlandó”) feliratot.

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – cégnév, Sencsen, 2013, ügyfelek és szolgáltatások, külföldi kézbesítés, a nyomkövető két gombja, yantiani cím, telefon és e-mail „pótlandó”
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – nyilvános nyomkövető, háttérrendszerben kezelt rendelések és követés, üzenetek, tárolt időpontok megjelenítése, egy csomagot megnyitó link
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 vám terméktípusonként €150-ig 2026. július 1. óta, €2 kezelési díj 2026. november 1. óta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nevek, számformátumok és gyenge egyezésük, linkek, kódok, szövegek és szakaszok, kétnyelvű lépések angol fele, helyszínek és irányítószámok, pekingi óra, előre dátumozott lépések visszatartása, nincs kézbesítő cég, mit mutat és mit hagy ki a Peek
:::
