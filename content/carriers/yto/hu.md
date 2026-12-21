---
title: YTO Express csomagkövetés: YT számok, állapotok, kapcsolat
description: Kövesd a YTO Express (圆通) csomagot: hogyan néznek ki a YT és YTG számok, mit jelentenek a kínai szkennek, hol várnak a csomagok Kínában és kapcsolat.
slug: yto-express-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

A YTO Express (圆通速递, Yuantong) egy 2000-ben Sanghajban alapított kínai expresszfutár-vállalat, több mint 5000 kirendeltséggel Kína-szerte. Egy YTO-szám gyakran Kínán belüli csomaghoz tartozik: a Taobao, a Pinduoduo vagy a Douyin — a YTO által kiszolgált platformok — rendeléséhez, amely egy szállítmányozó raktára vagy egy ismerős címe felé tart. Kövesd a [YTO saját nyomkövetőjén](https://www.yto.net.cn/ytoExpress/waybill/search), amely csak kínai nyelven érhető el, vagy a fenti mezőben. A YTO külföldi szolgáltatását a YTO International végzi, amely saját nyomkövetőt működtet a [ytoglobal.com](https://www.ytoglobal.com/service) oldalon.

## YTO Express nyomkövetési szám: hogyan néz ki

A YTO fuvarlevélszámnak (`运单号`) nevezi. Kitalált számjegyekkel:

| Szám | Mi az |
| --- | --- |
| `YT2468135790246` | YT és 13 számjegy: YTO Express fuvarlevél. |
| `YTG246813579024` | YTG és 12 számjegy: YTO Global fuvarlevél. |
| `D24681357902` | D és 11 számjegy: YTO-formátum, de a [Colis Privé](carrier:colis-prive) számai is kinézhetnek így. |
| `G24681357902` | G és 11 számjegy: egy másik YTO-formátum, amelyen a Colis Privé számai is osztozhatnak. |
| `YT2612468135790246` | YT és 16 számjegy: nem YTO, hanem [YunExpress](carrier:yunexpress). |

A kisbetűk és a szóközök a Peekben nem számítanak. A YTO saját nyomkövetője egyszerre legfeljebb 10 számot fogad el, vesszővel, perjellel vagy szóközzel elválasztva.

**Hol találod meg.** Az eladó a rendelés szállítási adatai között adja meg, és rá van nyomtatva a csomagon lévő fuvarlevél-címkére is. Ha nem találod, nézd meg, [hogyan találod meg a nyomkövetési számodat](guide:find-tracking-number).

**Nyomkövetés a YTO oldalán.** A nyomkövető a YTO angol oldalán is kínai nyelvű marad: írd be a számot a mezőbe, majd nyomd meg a `查询` (keresés) gombot. A YTO adatvédelmi szabályzata szerint a fuvarlevél három-hat hónapig marad kereshető attól függően, hol adták fel; ezt követően a YTO törli a kereshető rendszerből.

## A YTO Express nyomkövetési állapotainak magyarázata

A YTO nyomkövetési adataiban minden szkenneléshez tartozik egy rövid kínai név, a kínai idő szerinti időpont (UTC+8), valamint a kirendeltség vagy állomás, amely rögzítette. A Peek ezeket a neveket angolul mutatja:

| A YTO szkenje | A Peekben | Mi történt |
| --- | --- | --- |
| `揽收扫描` | Picked up | Felvéve a feladótól. |
| `业务员收件` | Picked up | A YTO futára személyesen vette át a feladótól. |
| `装件入车扫描` | Loaded for transport | Járműre rakodva a következő megálló felé. |
| `下车扫描` | Unloaded at a sorting centre | Kirakodva egy elosztóközpontban vagy kirendeltségen. |
| `快件城市信息` | In transit | Városi helyzetfrissítés útközben. |
| `冬运会安检` | Security check | A csomag biztonsági ellenőrzése a YTO hálózatában egy téli sportesemény miatt; utána továbbhalad. |
| `派件扫描` | Out for delivery | Átadva a futárnak kézbesítésre. |
| `入柜\|入库` | In a parcel locker or pickup station | Csomagautomatába helyezve vagy átvevőponton bevételezve. |
| `小件员取出` | Taken out of the locker by the courier | A futár ismét kivette az automatából vagy az állomásról. |
| `PDA正常签收扫描` | Delivered | Aláírással átvéve (`签收`), a futár kézi készülékén rögzítve. |
| `退回件扫描` | Return to the sender started | Elindult vissza a feladóhoz. |

Ha a cím egy szállítmányozó raktára, a `PDA正常签收扫描` azt jelenti, hogy a raktár átvette a csomagodat. Onnantól a szállítmányozó saját száma veszi át a követést.

## YTO kézbesítés Kínában: futárok, állomások és átvétel

Egy YTO-futár viszi ki a csomagot (`派件扫描`), vagy egy automatába illetve átvevőállomásra kerül (`入柜|入库`), hogy ott vedd át. A YTO a 95161-et jelöli meg „Courier Outbound Hotline” számként: erről a számról hívnak a futárjai.

Az expresszfutár-vállalatokra vonatkozó, 2024. március 1. óta hatályos kínai szabályok szerint:

- A YTO-nak tájékoztatnia kell arról, hogy a csomagot személyesen összevetheted a fuvarlevéllel. Ha a csomagolás láthatóan sérült vagy a tartalom törékeny, belenézhetsz vagy megtagadhatod az átvételt.
- A vállalat a beleegyezésed nélkül nem igazolhatja helyetted az átvételt, és nem helyezheti a csomagot okosautomatába vagy expressz átvevőállomásra.

A csomag kézbesítés előtti visszaküldéséhez vagy új címre irányításához (`退回/更址`) a YTO többek között az alkalmazását és miniprogramját nevezi meg. Az adatvédelmi szabályzata szerint a kézbesítési cím vagy a telefonszám módosításához az ügyfélszolgálathoz kell fordulni.

## YTO International: külföldre küldött csomagok

A YTO International (圆通国际) története 2006-ig nyúlik vissza, és állítása szerint több mint 50 irodával rendelkezik 18 országban és régióban. A [ytoglobal.com/service](https://www.ytoglobal.com/service) oldalon elérhető nyomkövető angolul „Express Freight Tracking”, kínaiul 国际快递查询 néven fut, és legfeljebb 10, vesszővel vagy pontosvesszővel elválasztott számot fogad el.

A YTO oldalai nem nevezik meg, melyik fuvarozó kézbesít az országodban, csak „top-notch global logistics service providers” partnereket említenek. A magánszemélyeknek szóló International Standard Express szolgáltatásnál a YTO nemzetközi raktárától 7–12 munkanapot ad meg az Egyesült Királyságba, Kanadába és a legtöbb EU-tagállamba — köztük Írországba, Franciaországba, Németországba, Spanyolországba és Lengyelországba (Bulgáriába és Romániába 12–17 napot) —, 9–12 napot az Egyesült Államokba és 8–13 napot Ausztráliába, „for reference only”.

Ha nem vagy otthon, a GYIK szerint a „Redelivery Notification” alapján ingyenes újbóli kézbesítés kérhető; ha az is sikertelen, a YTO a feladótól kér utasítást. Kézbesítési időpont előzetes egyeztetéséhez a GYIK a 400 60 95554 szám hívását javasolja. A vámhatóság felbonthatja a csomagot, a vám pedig az országodtól függ: lásd [vámnál visszatartott csomagok](guide:customs). 2026. november 1. óta az EU-n kívülről online vásárolt árukra bármilyen érték mellett terméktípusonként 2 € uniós kezelési díj is vonatkozik, a legfeljebb 150 € értékű csomagokban fizetendő, terméktípusonként 3 € vámon felül.

## A YTO csomag nem érkezik meg, elveszett vagy visszaküldték

**Még nincsenek sorok.** Egy új fuvarlevél addig semmit nem mutat, amíg a YTO be nem szkenneli a csomagot. Ha üres marad, ellenőrizd a számot az eladónál. Egy régi fuvarlevél azért mutathat üreset, mert a YTO már törölte (három-hat hónap, lásd fent).

**Nincs frissítés.** A YTO feladókkal kötött szolgáltatási szerződése elveszettnek tekinti a csomagot, ha az első sor után 4 napig nem kap frissítést, vagy az esedékesség után 7 nappal sincs aláírva az átvétel. Kérdezd az eladót, aki feladta a csomagot és érdeklődni tud a YTO-nál. Továbbiak: [miért áll le a nyomkövetés frissítése](guide:tracking-not-updating) és [Kínából érkező csomagok követése](guide:tracking-from-china).

**Elveszett vagy sérült.** Webshopos rendelésnél az eladó fizette a szállítást: először őt kérdezd. Ugyanezen szerződés szerint a deklarált érték (`保价`) nélkül feladott, elveszett csomag kártérítése legfeljebb 300 jüan, dokumentumoknál 100 jüan; a biztosított csomagok a tényleges kárt kapják vissza legfeljebb a deklarált értékig. Panaszt telefonon lehet tenni annál a YTO-kirendeltségnél, amely átvette a csomagot, vagy a YTO ügyfélszolgálatán, emellett a YTO oldalán bejelentkezés után elérhető panasz- (`投诉反馈`) és biztosítási kárigény- (`保价理赔`) felület is. Ha a YTO panaszaidra adott válasza nem kielégítő vagy nem érkezik meg időben, a kínai szabályok lehetővé teszik a fellebbezést a postai felügyelethez, a State Post Bureau-hoz (`消费者申诉` az oldalán). Lásd még: [elveszett csomagok](guide:lost-parcel).

**Visszaküldve.** A `退回件扫描` után a csomag visszafelé tart, és a későbbi kézbesítési szkennek a feladóhoz való visszautat jelzik. Kérdezd az eladót; lásd [visszaküldve a feladónak](guide:returned-to-sender).

**Kézbesítve, de nincs ott.** A YTO szolgáltatási szerződése megengedi, hogy egy veled egy háztartásban élő vagy általad megnevezett személy írja alá a csomagot, illetve hogy a futár a cím közelében lévő okosautomatába vagy expressz állomásra tegye. Ellenőrizd ezeket és az épület recepcióját. Lásd [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

## YTO Express telefonszám és ügyfélszolgálat

A 2026. október 24-i állapot szerint a YTO ezeket a számokat adja meg:

- **95554**: „Service Hotline” (`服务热线`), a kínai YTO Express számára.
- **400 60 95554**: a YTO International „Service Hotline” száma külföldi küldeményekhez.
- **95161**: „Courier Outbound Hotline”, a vonal, amelyről a YTO futárjai hívnak.
- **021-69777888**: ezek mellett szerepel, megnevezés nélkül.

A YTO nem ad meg nyitvatartási időt vagy nyelveket hozzájuk. Az oldalán online ügyfélszolgálati gomb (`在线客服`) is található, a YTO Internationalnek pedig kapcsolatfelvételi űrlapja van. Maga a rendelés ügyében az eladót kérdezd.

## Kövesd a YTO Express csomagodat a Peekkel

A [Peek](/) azonnal felismeri a YTO Express-t a `YT` és 13 számjegy, illetve a `YTG` és 12 számjegy alapján. A `D` vagy `G` betűvel kezdődő 11 számjegyű szám a Colis Privére is illik, így a Peek nem tudja eldönteni, melyikről van szó. Illeszd be így is: a Peek több mint 5500 fuvarozót követ. Ha a YTO Express nem jelenik meg, koppints a „Change” gombra és válaszd ki a „Fits this number” alatt, vagy használd a „Change carrier” lehetőséget a csomagon. A Peek YTO-lekérdezése más alakú YTO-fuvarleveleket is kezel: ezekhez válaszd a YTO Express-t az „All carriers” alatt. A `mailNo=` vagy `waybillNo=` paramétert és a számot tartalmazó yto.net.cn hivatkozás szintén a YTO-t azonosítja.

A Peek a YTO saját kínai nyomkövetését olvassa, nem a YTO Internationalét. Megmutatja az állapotot, a YTO által visszaadott szkenneket az egyes szkenneket rögzítő kirendeltség vagy állomás településével (kínai nevével, ahol a Peek nem tudja elhelyezni), valamint a kézbesítés idejét, a kínai óra szerint olvasott és a készüléked időzónájában megjelenített időpontokkal; a peektracker.com oldalon, valamint az iPhone- és Android-alkalmazásban az előzmények a „Times are in your time zone:” sorral és az időzóna nevével zárulnak. A fenti táblázatban szereplő szkennek a Peek angol szövegével, a többiek a YTO kínai szövegével, az ismétlődő szkennek pedig egyszer jelennek meg. A `退回件扫描` után a Peek a visszaúton az „Out for delivery back to the sender” és az „In a parcel locker or station on its way back”, a feladó aláírásakor pedig a „Returned to the sender” szöveget mutatja.

A YTO nem ad várható kézbesítési dátumot. A Peek kihagyja a futárok nevét és telefonszámát, a címzett adatait és az átvételi címeket: ezek a YTO saját nyomkövetőjén láthatók. A YTO minden érvényes formátumú számra válaszol, így a szkennek hiánya önmagában nem bizonyít hibát: a Peek tovább ellenőriz. Ha egy YTO alá sorolt csomagnak két nappal később sincs nyoma a YTO-nál és semmi más nem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Peek-fiókban a Peek a számot ezután már csak a hozzáadás után 3 és 7 nappal ellenőrzi újra, 14 nap után pedig egyáltalán nem, hacsak valaki nem frissíti kézzel a csomagot, vagy nem nyitja meg a linkjét.

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, akár 10 percenként ellenőriz, illetve azon a napon, amikor a YTO kézbesítés alatt lévőnek szkenneli a csomagot, kínai idő szerint reggel 6 órától akár 2 percenként, amíg a YTO saját nyomkövetője válaszol (csak nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig legfeljebb 15 percenként); egyébként óránként. Két nap új szkennelés nélkül (12 óra, amíg „Received by carrier” állapotot mutat) óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést küldhet az „Every scan”, „Important steps” vagy „Delivery only” beállítással. Nem tud helyetted kapcsolatba lépni a YTO-val vagy az eladóval.

## Kérdések a YTO Express csomagkövetésről

### Megbízható a YTO Express?

Igen. A YTO Express-t 2000. május 28-án alapították Sanghajban. Két tőzsdén jegyzett társasága van, a YTO Express (részvénykód: 600233) és a YTO International (06123.HK), és saját közlése szerint 2024 végén 550 000 alkalmazottja volt.

### Mit jelent a 签收 a YTO nyomkövetésben?

Aláírva átvéve: a futár átadta a csomagot és rögzítette (`PDA正常签收扫描`). Átvehetted te, valaki, aki helyetted írt alá, vagy egy szállítmányozó raktára. Ha senki nem kapta meg, lásd [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

### Miért nem mutat nyomkövetést a YTO számom?

A YTO még nem szkennelte be a csomagot, a szám hibás, vagy a fuvarlevél régebbi annál, ameddig a YTO kereshetőként megőrzi: az adatvédelmi szabályzat szerint három-hat hónap. Ellenőrizd a számot az eladónál, vagy illeszd be a Peekbe, amely tovább ellenőriz, és ha a YTO két nappal később sem ismeri, arra kér, hogy ellenőrizd a számot, válassz másik fuvarozót vagy töröld a csomagot.

### Kézbesít a YTO Express Kínán kívül?

A YTO International igen, saját nyomkövetővel a ytoglobal.com oldalon. Az oldalai nem mondják meg, melyik fuvarozó kézbesít az országodban, és a szállítási időket „for reference only” jelzéssel adja meg: 7–13 munkanap az Egyesült Királyságba, a legtöbb EU-tagállamba, az USA-ba, Kanadába és Ausztráliába.

### Mi a YTO Express telefonszáma?

Kínában a 95554, a YTO International számára pedig a 400 60 95554. A YTO nem tesz közzé hozzájuk nyitvatartási időt. A 95161-es számról érkező hívások a YTO futárjaitól jönnek.

:::sources
- [YTO Express: A YTO-ról (angolul)](https://www.yto.net.cn/en/aboutYto/about) – 2000. május 28-án alapítva Sanghajban, tőzsdei társaságok, kirendeltségek, alkalmazottak
- [YTO Express: 我要查件 (fuvarlevél-követés)](https://www.yto.net.cn/ytoExpress/waybill/search) – csak kínai nyomkövető, legfeljebb 10 szám, panasz- és kárigényoldalak
- [YTO Express: Belföldi expressz szolgáltatások](https://www.yto.net.cn/en/domesticService) – kiszolgált platformok, visszaküldés vagy új cím kézbesítés előtt, 95554 és 95161
- [YTO Express: 国内快递 (belföldi szolgáltatások, kínaiul)](https://www.yto.net.cn/domesticService) – 退回/更址, 服务热线, 快递员外呼热线
- [YTO Express: 国内快递服务协议 (belföldi expressz szolgáltatási szerződés)](https://mec.yto.net.cn/h5/#/subPages/agreement/index?code=DESA) – mikor számít elveszettnek a csomag, kártérítés deklarált értékkel és anélkül, panaszok, ki írhatja alá
- [YTO Express: 圆通速递隐私政策 (adatvédelmi szabályzat)](https://mec.yto.net.cn/h5/#/subPages/agreement/index?code=PCPrivacyAgreement) – fuvarlevelek kereshetősége három-hat hónapig, címváltoztatás ügyfélszolgálaton keresztül
- [YTO Express: 寄快递 (csomagfeladás)](https://www.yto.net.cn/ytoExpress/subCreatePages/create) – deklarált érték nélküli küldemények kártérítése legfeljebb 300 jüan
- [YTO Express: Nemzetközi üzleti szolgáltatások](https://www.yto.net.cn/en/global/globalProduct) – YTO International vonal 4006095554, 021-69777888
- [YTO International: Vállalatbemutató](https://www.ytoglobal.com/about-us) – történet 2006 óta, irodák, partnerek
- [YTO International: Express Freight Tracking](https://www.ytoglobal.com/service) – nyomkövető angolul és kínaiul, legfeljebb 10 szám
- [YTO International: International Standard Express](https://www.ytoglobal.com/product/express-intl) – szolgáltatás magánszemélyeknek, tájékoztató szállítási idők, EU-tagállamok
- [YTO International: GYIK](https://www.ytoglobal.com/rich/question) – 400 60 95554 vonal, újrakézbesítés, kézbesítési időpont, ellenőrzésre felbontott csomagok
- [YTO International: Kapcsolat](https://www.ytoglobal.com/about-us/contact) – kapcsolatfelvételi űrlap
- [Európai Bizottság: EU vámreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € vám terméktípusonként 150 €-ig 2026. július 1. óta, 2 € uniós kezelési díj 2026. november 1. óta
- [Európai Bizottság: Útmutató a 3 € vámhoz és az uniós kezelési díjhoz (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € terméktípusonként értéktől függetlenül
- [Kínai Közlekedési Minisztérium: 快递市场管理办法 (expresszpiaci szabályzat)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – hatályos 2024. március 1. óta, ellenőrzés kézbesítéskor, automata vagy állomás tilalma beleegyezés nélkül, fellebbezés a postai hatóságokhoz
- [State Post Bureau of China: 国家邮政局主要职责 (fő feladatok)](https://www.spb.gov.cn/gjyzj/c100001/c100006/201306/2722edab189242549b320d06e0dbd382.shtml) – postai felügyelet az expresszpiaccal együtt
- [State Post Bureau of China: 中华人民共和国国家邮政局 (kezdőlap)](https://www.spb.gov.cn/) – fogyasztói panaszok szakasza (消费者申诉)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit mutat a Peek, számformátumok, YTO szkennevek, kínai óra, visszaút
:::
