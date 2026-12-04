---
title: YunExpress csomagkövetés: YT számok, állapotok, kézbesítés
description: YunExpress (YT / YT2) csomag követése a yuntrack.com oldalon: melyik fuvarozó használ YT számot, állapotok, ki kézbesít és szállítási idők.
slug: yunexpress-csomagkovetes
published: 2026-10-10
updated: 2026-11-27
---

A YunExpress (Yun Express néven is írják) az a sencseni logisztikai fuvarozó, amely a `YT` betűkkel — köztük a `YT2` és `YT22` kezdetűekkel — kezdődő, majd 16 számjeggyel (összesen 18 karakterrel) folytatódó nyomkövetési számok mögött áll, és amelyet az Amazon, a Temu, a SHEIN és az AliExpress eladói használnak. A `YT` küldeményeket a [yuntrack.com](https://www.yuntrack.com/) oldalon, a YunExpress saját követőplatformján követheted, vagy beillesztheted a számot a fenti mezőbe. A YunExpress nem említ SMS-eket vagy e-maileket a címzetteknek, ezért nézd meg a webáruház feladási e-mailjét vagy a rendelési oldaladat.

## YunExpress nyomkövetési szám: YT és 16 számjegy

A Yuntrack „your YunExpress tracking number (starting with YT)” adatot kér, és nem ad meg hosszt. Kitalált példák, [más fuvarozók hasonló formátumaival](guide:tracking-number-formats):

| Szám | Ahogyan a Peek olvassa |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT és 16 számjegy). |
| `YT1234567890123` | [YTO Express](carrier:yto), egy másik fuvarozó (YT és 13 számjegy). |
| `YT123456789012345` | Nem YunExpress (YT és 15 számjegy): ellenőrizd, nem hiányzik-e egy számjegy. |
| `LP12345678901234` | AliExpress logisztikai hivatkozás (LP és 14 számjegy), lásd [Cainiao](carrier:cainiao). |

YT2 vagy YT22 a kezdete? Ez is YunExpress-szám: YT, majd 16 számjegy, bármivel is kezdődnek. A YunExpress nem közli, mit jelentenek a számjegyek, ezért inkább számold meg őket, mintsem bármit kiolvass belőlük.

Nem találod a webáruház üzeneteiben? Nézd meg, [hogyan találhatod meg a nyomkövetési számodat](guide:find-tracking-number).

A Yuntrack keresésenként legfeljebb 100 számot fogad el, vesszővel, szóközzel vagy sortöréssel elválasztva. Amint egy helyi fuvarozó átveszi a csomagot, annak részletes oldalán az „Additional Notes” részben megjelenhet a helyi fuvarozó saját száma is. A YunExpress nem ad meg időt arra, mikor jelenik meg egy új szám; ha a yuntrack `Not Found` választ ad, ellenőrizd a YT előtagot és mind a 16 számjegyet, majd kérj megerősítést a webáruháztól.

## Mit jelentenek a YunExpress követési állapotai

A Yuntrack kizárólag angol nyelven érhető el. Minden csomagot egy fül alá sorol (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` vagy `Returned`), és felsorolja a leolvasásait. A leggyakoribbak nagyjából sorrendben:

| A YunExpress ezt írja | Mit jelent számodra |
| --- | --- |
| `Shipment information received` | Az eladó elküldte az adatokat; lehet, hogy a csomag még nincs a YunExpressnél. |
| `Shipment picked up` | A YunExpress felvette az eladótól. |
| `The country of origin commences customs declaration.` | Kiviteli vámkezelés a feladási országban, nem nálad. |
| `International flight has departed`, `Departed from AIRPORT` | A nemzetközi repülőjáraton van. |
| `Start Customs Clearence` | Elindult a behozatali vámkezelés (a YunExpress írásmódjával). |
| `Customs inspection - Import` | Vámellenőrzésre kiválasztva. |
| `Clearance processing completed - Import` | Átesett a vámkezelésen. |
| `Delivered to local carrier` | Átadva a kézbesítő fuvarozónak, nem neked. |
| `Item accepted` | Ettől a fuvarozótól továbbított sor: átvette a csomagot a YunExpresstől. Átadás, nem kézbesítés számodra. |
| `Arrived at GOFO Regional Destination Facility` | Megérkezett a GOFO-hoz, a leolvasásban megnevezett utolsó mérföldes fuvarozóhoz. |
| `The driver is out for delivery` | Kézbesítés alatt van a futárnál. |
| `Your parcel is out for delivery.` | A J&T Express Australia által továbbított sor Ausztráliába tartó csomagnál: kézbesítés alatt a futárnál. A végén szerepelhet a J&T ügyfélszolgálati száma. |
| `Item is out for delivery` | Az `Item accepted` fuvarozójától továbbítva: kézbesítés alatt a futárnál. |
| `Delivered by Mailbox` | A postaládádban van. |

A `Transit` azt jelenti, hogy úton van; a legutóbbi leolvasás adja meg a lépést. A YunExpress nem magyarázza meg az `Alert` fület, amelyet a problémás csomagokhoz használ: olvasd el az alatta lévő sort, és ha semmi sem változik, kérdezd meg a webáruházat.

A `Delivered to local carrier` után a helyi fuvarozó saját sorai következnek, szintén angolul ([mit jelentenek](guide:tracking-statuses)). A DPD `Sender goods issue` sora olyan adatbejegyzés, amelyet még akkor rögzítenek, amikor a csomag Kínában van, nem az áruval kapcsolatos hiba. Ha Németországban a DHL veszi át, a YunExpress továbbítja a sorait: a `The instruction data for this shipment have been provided by the sender to DHL electronically` a DHL adatbejegyzése, a Peekben „Label created”; a `Pick-up was successful.` a DHL átvétel utáni begyűjtése, nem az első felvétel. Ezután jön a `The shipment has been processed in the parcel center of origin`, a `Loaded to movement / tour vehicle` (csomagközpontok között, nem a kézbesítő körút) és a `The shipment has been processed in the destination parcel center` (a hozzád közeli központban), valamint a `Movement / tour vehicle arrived` a kézbesítő depónál, a körút felrakodása előtt: mind „In transit” a Peekben. A `Not delivered-Consignee could not be reached` olyan kézbesítési kísérlet, amikor senkit nem találtak: „Delivery attempted”. A Yuntrack oldalkódjában egy folyamatjelző sor is van (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); itt a `Pickup` az eladótól való felvétel, nem átvételi pont. Egyes csomagoknál a yuntrack `Estimated delivery time` adatot is mutat.

## Ki kézbesíti a YunExpress csomagokat az Egyesült Királyságban és az USA-ban

A YunExpress repülővel szállítja ki a csomagokat Kínából, elvégezteti a vámkezelést, majd átadja őket egy helyi fuvarozónak — ez [a Kínából érkező csomagok szokásos útvonala](guide:tracking-from-china). A `Delivered to local carrier` utáni sorok néha megnevezik azt a fuvarozót, amelynél a csomagod van.

**Egyesült Királyság és Írország.** A YunExpress 2016-ban elindított egy külön brit vonalat, de az oldalai nem neveznek meg kézbesítő partnert sem az Egyesült Királyságban, sem Írországban, és nem adnak meg ottani irodát vagy telefonszámot a címzetteknek: a kézbesítés ügyében a követésben megnevezett fuvarozót keresd. Egyik vonala az egész Egyesült Királyságba szállít, beleértve a belföldi szigeteket is, de nem szállít olyan külső szigetekre, mint Jersey és Guernsey. Az oldalai semmit sem mondanak a brit vásárlóknak az áfáról vagy a vámról; lásd [mit kellhet fizetned](guide:customs).

**USA.** A YunExpress kínai oldala az eladóknak a CIRRO-E-COMMERCE utolsó mérföldes szolgáltatást kínálja anélkül, hogy megmondaná, mely csomagokat szállítja vele. 2020-ban a YunExpress elindított egy „US Standard Postal Service” vonalat is, de nem közli, hogy egy adott amerikai csomagot melyik helyi fuvarozó kézbesít. Egyes amerikai előzményekben a [GOFO](carrier:gofo) látható kézbesítőként: a leolvasásaikat a bennük megnevezett utolsó mérföldes fuvarozótól, a GOFO-tól továbbítják, és a GOFO saját követése ugyanazzal a YT számmal ismeri ezeket a csomagokat.

A YunExpress semmit sem közöl a címzettekkel a kézbesítési kísérletekről, értesítőkről, őrzési időkről vagy az átütemezésről; ezekhez nézd meg a követésben megnevezett helyi fuvarozót.

Egy dátum nélküli kínai nyelvű YunExpress-cikk európai átvételi pontos vonalakat ír le: a YunExpress 3 km-en belül kiválasztja a legközelebbi átvételi pontot vagy automatát, vagy te választhatsz. Átlagosan 6–10 naptári napot ad meg a felvételtől az átvételi pontig, és azt írja, hogy a követés mutatja az átvételi pont címét.

## A YunExpress követés nem frissül, késik vagy elveszett a csomag

A YunExpress nem ad a címzetteknek lépéseket, reklamációs űrlapot vagy határidőt elakadt, késő, elveszett vagy sérült csomag esetére. Az ügyfele a szerződést aláíró fióktulajdonos, így minden kárigényt az eladó vagy a webáruház nyújthat be: vedd fel a kapcsolatot a bolttal vagy a piactérrel a rendelési és YT számoddal. A leolvasások közötti hosszú szünetekről lásd: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating).

Elakadt a `Customs inspection - Import` állapotnál? A YunExpress eladóknak szóló blogja szerint a kiválasztás önmagában nem jelent hosszú visszatartást; az ellenőrzés szintje dönt. Az okmányellenőrzés általában néhány munkanapot, legfeljebb körülbelül egy hetet ad hozzá; a szkennelés vagy fizikai vizsgálat gyakran egy-két hetet, néha raktározási vagy vizsgálati díjjal; a hatósági felülvizsgálat pedig heteket, akár egy hónapnál is többet. Hogy mi terhelhet téged, az a [vámon visszatartott csomag](guide:customs) útmutatóban található.

Kézbesítettnek jelölték, de nincs ott? A követési oldal kínálhat kézbesítési igazolást; ezután kérdezd meg a helyi fuvarozót és a boltot, és nézd meg, [mit ellenőrizz még](guide:delivered-not-received). A `Returned` azt jelenti, hogy visszaküldik; a YunExpress nem tesz közzé visszaküldési szabályokat a címzetteknek, ezért kérdezd a webáruházat.

## YunExpress ügyfélszolgálat és elérhetőség

2026 októberében a YunExpress nem sorolt fel telefonszámot, űrlapot vagy irodát a címzetteknek az Egyesült Királyságban, Írországban vagy az USA-ban. A következők szerepeltek nála:

- **E-mail:** info@yunexpress.com, „Customer Service” megjelöléssel a yunexpress.com láblécében, 8:00 és 23:00 között, időzóna megadása nélkül. Nem írja, hogy címzetteket is kiszolgál; a főoldala „Human experts with rapid responses (EN/CN)” szöveget kínál.
- **Telefon:** 400-8575-500 a yunexpress.cn oldalon, szárazföldi kínai szám; nem közli, hogy külföldről is működik-e.
- **Regionális elérhetőségek:** csak Ázsiához és Ausztráliához.

A Yuntrack Feedback mezője magáról a weboldalról szól. Kezdd a webáruházzal, amely a szerződést kötötte, majd a követésben megnevezett helyi fuvarozóval. Ha az USA-ban ez a GOFO, az ügyfélszolgálata az amerikai oldalán, a gofo.com címen található.

## YunExpress csomag követése a Peekkel

A [Peek](/) felismeri a YT-t és 16 számjegyet YunExpressként, és elfogadja a yuntrack.com linkeket. Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, legfeljebb 10 percenként ellenőrzi (helyi idő szerint reggel 6 órától 5 percenként azon a napon, amikor a csomagot kézbesítésre szkennelik, amíg a YunExpress saját követője válaszol); egyébként óránként. Követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, a kézbesítés napján pedig ugyanezzel a feltétellel legfeljebb 15 percenként. Minden leolvasást térképre tesz, és értesíthet, ha változik az állapot. Két hír nélküli nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Megmutatja az állapotot, az előzményeket, minden leolvasás helyét és a kézbesítés idejét. A kínai leolvasásokat kínai idő szerint olvassa; a repülőgép leszállását és az `- Import` végű sorokat, amikor nem neveznek meg várost, a YunExpress által megadott érkezési repülőtér ideje szerint; a J&T Express Australia leolvasásait egy Ausztráliába tartó csomagnál sydney-i idő szerint, bármelyik államban is van a depó; a legtöbb többit pedig a helyük ideje szerint, vagy ha nem neveznek meg helyet, az előtte vagy utána lévő leolvasások szerint. Minden időpontot az eszközöd időzónájában mutat.

Ha a YunExpress megnevezi a helyi fuvarozót és annak számát, a Peek követni tudja a csomagot ennél a fuvarozónál is, bár nem minden csomagnál. YunExpress csomagokhoz nem mutat várható kézbesítési dátumot vagy átvételi pontot, elhagyja a rendelési hivatkozásokat, és nem tudja helyetted felvenni a kapcsolatot a YunExpresszel vagy kárigényt benyújtani.

## Kérdések a YunExpress követéséről

### Melyik fuvarozó használ YT és YT2 nyomkövetési számokat?

A YunExpress, amikor a `YT` után 16 számjegy áll (összesen 18 karakter), beleértve a `YT2` vagy `YT22` kezdetű számokat is. A YunExpress oldala és a yuntrack is „starting with YT” számot kér. A `YT` és 13 számjegy a [YTO Express](carrier:yto), egy másik kínai fuvarozó száma. Kövesd a YunExpress-számot a yuntrack.com oldalon, vagy illeszd be a fenti mezőbe; amint a helyi fuvarozó átveszi, a követés az ő számát is mutathatja.

### Mi a yuntrack.com, és milyen iparágban működik?

A `yuntrack.com` a YunExpress saját Track & Trace platformja. A YunExpress egy 2014-ben Sencsenben alapított, határokon átnyúló csomaglogisztikai és szállítási fuvarozó. A YunExpress „Tracking” néven linkel rá a yunexpress.com oldalról, és a yunexpress.com követőmezője is ott nyitja meg az eredményeidet. Angol nyelvű, keresésenként legfeljebb 100 YT számot fogad el, és nem igényel fiókot.

### Valódi cég a YunExpress?

Igen, valódi logisztikai vállalat: Shenzhen Qianhai YunExpress Logistics Co., Ltd., 2014-ben alapítva Sencsenben. Saját beszámolója szerint 2017-ben az Amazon ajánlott logisztikai partnere, 2025 áprilisában pedig az AliExpress hivatalos partnere lett.

### Hol található a YunExpress?

A kínai Sencsen Longgang kerületében. Nem sorol fel irodát a címzettek számára az Egyesült Királyságban, Írországban vagy az USA-ban; a 2024-es adatvédelmi szabályzata a szárazföldi Kínán kívüli adatkezelőként a Hongkong YunExpress Logistics Limited társaságot nevezi meg.

### Mennyi idő alatt kézbesít a YunExpress?

A YunExpress eladóknak szóló saját becslései szerint a Standard Express 3–5 munkanap alatt ér az Egyesült Királyságba, 5–8 nap alatt az USA-ba, 8–10 nap alatt Kanadába és 4–7 nap alatt Ausztráliába. A 2024-ben indított, az Egyesült Királyságot és az USA-t lefedő Priority Express ugyancsak 3–5 napot ad meg az Egyesült Királyságba — a távoli irányítószámok kivételével — és 5–8 napot az USA-ba. Egy másik vonal kínai nyelvű termékoldala 5–8 munkanapot ad meg az Egyesült Királyságba, 6–10 napot Írországba és 8–15 napot az USA-ba. Általában nem látszik, melyik vonalat választotta az eladó, és a vámellenőrzések tovább növelik az időt.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – a YunExpress követőoldala, YT számok, csak angolul, Feedback
- [YunExpress: Yuntrack page code](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – „starting with YT”, elválasztók, fülek, Alert, folyamatjelző sor, Additional Notes, kézbesítési igazolás, becsült kézbesítési idő
- [YunExpress: Yuntrack results page code](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – fülek, Not Found, Last Mile Tracking, keresésenként 100 szám, fiók nélkül
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – vállalat, cím, e-mail, nyitvatartás, „starting with YT”, követőmező és „Tracking” link a yuntrack oldalra
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, brit vonal 2016, amerikai postai vonal 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – szerződő fél mint ügyfél, hongkongi vállalat
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – piacterek
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standard szállítási idők
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – brit és amerikai vonalak, idők, távoli irányítószámok
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – másik vonal idejei, brit lefedettség Jersey és Guernsey nélkül
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – átvételi pontos vonalak
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – AliExpress-partner
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – vámellenőrzések
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – kis csomagok, kínai telefonszám, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionális elérhetőségek
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit olvas és mutat a Peek, a GOFO leolvasásai a YunExpress előzményeiben, leolvasási órák
:::
