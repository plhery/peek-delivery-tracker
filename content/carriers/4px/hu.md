---
title: 4PX csomagkövetés: számok, státuszok és kapcsolat
description: Kövesse 4PX csomagját Kínából: hogyan néz ki a 4PX-szám, mit jelentenek a státuszok, ki kézbesít az utolsó szakaszon és kihez forduljon elakadáskor.
slug: 4px-csomagkovetes
published: 2026-12-03
updated: 2026-12-03
---

A 4PX (递四方速递, 4PX Express Co., Ltd.) egy sencseni székhelyű kínai, határokon átnyúló logisztikai vállalat, amely webáruházak csomagjait szállítja külföldre, majd az utolsó szakasz kézbesítésére átadja őket az Ön országában működő fuvarozónak. A számot követheti a 4PX saját oldalán, a [track.4px.com](https://track.4px.com/) címen, vagy a fenti mezőben. A számot attól a webáruháztól vagy piactértől kapja meg, ahol vásárolt, a rendelés szállítási adatai között.

## 4PX nyomkövetési szám: hogyan néz ki

A 4PX nem tesz közzé példaszámot; az oldala 5 és 50 közötti betűt és számjegyet fogad el. Gyakori formátumok kitalált számjegyekkel:

| Szám | Kié |
| --- | --- |
| `4PX1234567890128CN` | 4PX, majd 13 számjegy, végül CN: a 4PX saját száma. |
| `LP1234567890123CN` | LP, 13 számjegy és CN: valószínűleg 4PX. |
| `LP12345678901234` | LP és 14 számjegy, CN nélkül: [Cainiao](carrier:cainiao), az AliExpress logisztikai azonosítója. |
| `RR000000005GB` | Országkódra végződő [postai küldeményszám](guide:tracking-number-formats): az adott ország postája, itt a Royal Mail. |
| `YT1234567890123456` | Nem 4PX, hanem [YunExpress](carrier:yunexpress). |

A Peek a kisbetűket és a szóközöket is elfogadja. A 4PX találati oldala két számot is mutathat: a „4PX Order No.” azonosítót és egy „Tracking No.” számot, amely az Ön országában kézbesítő fuvarozóhoz tartozik. Előfordul, hogy a webáruház ezt a helyi számot adja meg a 4PX száma helyett; a 4PX oldala ezek egy részére is ad eredményt.

## A 4PX nyomkövetési státuszok magyarázata

A 4PX beolvasási sorai általában angol nyelvűek, és az oldal le tudja fordítani őket egyszerűsített kínaira, vagy megmutatja az eredeti szöveget. A leggyakrabban megjelenő sorok abban a sorrendben, ahogyan egy csomag találkozik velük:

| A 4PX ezt írja | Mit jelent ez Önnek |
| --- | --- |
| `Parcel information received` | Az eladó létrehozta a küldeményt. A csomag még nincs a 4PX-nél. |
| `4px received shipment.` | A csomag megérkezett a 4PX raktárába. |
| `Shipment arrived at facility and measured.` | Lemérték egy 4PX létesítményben. |
| `Hand over to airline.` | Átadták a légitársaságnak a külföldi repülőúthoz. |
| `Arrival to the destination airport` | Megérkezett az Ön országának repülőterére. |
| `Customs clearance agent received the shipment in destnation country.` | Vámon van az Ön országában (az elírás a 4PX rendszeréből származik). |
| `Released from customs: customs cleared.` | A vámkezelés lezárult; a csomag továbbhalad. |
| `In transit, it's progressing through post network` | A helyi fuvarozónál van. |
| `Out for delivery` | A futárnál van, úton Önhöz. |
| `Delivery attempt unsuccessful` | A futár nem tudta kézbesíteni. |
| `Delivered, in/at mailbox` | Kézbesítve a postaládájába vagy postaládájához. |

A `Shipping information received`, `Waybill generated`, `Shipping label created` és `Advance notice - package information received.` ugyanazt jelenti, mint az első sor. A `Shipping label created, usps awaiting item` azt jelenti, hogy készült USPS-címke, de a USPS még nem olvasta be a csomagot; az „usps awaiting item” végződés későbbi sorok után is megjelenhet.

A beolvasások mellett a 4PX minden csomagot egyetlen összefoglaló címke alá sorol. A `receive forecast` az előzetes értesítés: a 4PX megkapta a megbízást, de a csomagot még nem. Az `In Transit` mindent lefed a raktártól az utolsó szakaszig. Az `Arrived for Pickup` azt jelenti, hogy a csomag átvételi ponton várakozik. Az `Exception` kiterjed az elérhetetlen címzettre, hibás címre, visszautasításra, sérülésre, elveszésre, határidőn belül át nem vett csomagra, késésre, sikertelen első kísérletre vagy vámproblémára. A `Suspected return` azt jelzi, hogy a kézbesítő fuvarozó visszaküldheti a csomagot. A `Trajectory stalled` 15 napnyi frissítés nélküli állapotot jelent, a `No Data Found` pedig azt, hogy a 4PX semmit nem talál ezen a számon: lehet elgépelés, vagy még nincs adat.

## 4PX kézbesítés, átvétel és sikertelen kézbesítés

A 4PX nem kézbesít személyesen az Ön ajtajáig. Az oldala szerint a csomagot „átadják a célország kézbesítő vállalatának”, például az Egyesült Királyságban a [Royal Mail](carrier:royal-mail), az Egyesült Államokban a [USPS](carrier:usps) részére. Amint ez megtörténik, a találati oldal „Terminal Service Provider” doboza megjeleníti az adott cég elérhetőségeit és weboldalát.

A kézbesítési kísérletek száma, az értesítők, az átütemezés és az őrzési idő annak a fuvarozónak a szabályait követi, nem a 4PX-ét: a 4PX ilyen szabályokat nem tesz közzé. Az `Arrived for Pickup` melletti megjegyzése arra kéri, hogy vegye át a csomagot „a lehető leghamarabb, nehogy a szolgáltató visszaküldje”. A `Delivery attempt unsuccessful` után használja a „Tracking No.” számot és a dobozban lévő elérhetőséget, hogy a helyi fuvarozótól új kézbesítést vagy átvételi információt kérjen.

## Nem frissülő, elveszett vagy visszaküldött 4PX csomag

**Még nincs követési adat.** A 4PX oldala ezt írja: „Jelenleg nincs nyoma a csomagjának. Kérjük, várjon türelemmel, vagy lépjen kapcsolatba az eladóval a kézbesítés állapotának lekérdezéséhez.” A `No Data Found` elgépelt számra is utalhat.

**Napok óta áll.** Ha 15 napig nincs új beolvasás, a 4PX a `Trajectory stalled` kategóriába sorolja a csomagot, és közli, hogy az elveszhetett vagy késhet, illetve a fuvarozó nem rögzítette a beolvasásait. Először ellenőrizze a helyi fuvarozó saját követését a „Tracking No.” számmal. További részletek a [miért áll meg a csomagkövetés](guide:tracking-not-updating) útmutatóban.

**Kézbesítve, de nincs meg.** A 4PX `Successful delivery` alatti megjegyzése arra kéri, hogy megerősítésért forduljon az ügyfélszolgálathoz. Kezdje a helyi fuvarozóval, amely a kézbesítést végezte: lásd a [kézbesítve, de nem érkezett meg](guide:delivered-not-received) oldalt.

**Visszaküldve vagy elveszett.** A 4PX nem tesz közzé reklamációs eljárást vagy határidőt címzettek számára, és oldalai a visszaküldést és a kárigényeket eladóknak szóló szolgáltatásként írják le. A 4PX-szel a webáruház vagy piactér áll szerződésben, ezért ott kérjen visszatérítést vagy új csomagot, a helyi fuvarozótól pedig érdeklődjön mindenről, ami a kézbesítéskor történt.

## 4PX ügyfélszolgálat és telefonszám

A 2026. október 11-i adatok szerint a 4PX nyomkövető oldala egyetlen közös elérhetőséget ad meg a Help, Contact Us alatt:

- **Telefon**: 0755-23508000, sencseni szám Kínában (+86 755 2350 8000 külföldről). Nyitvatartási idő és nyelvek nincsenek megadva.
- **E-mail**: track@4px.com.
- **Cím**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

A 4PX nem ad meg külön címzetti elérhetőséget az Egyesült Királysághoz, Írországhoz, az USA-hoz vagy más országokhoz. A rendeléssel kapcsolatos ügyekben a webáruház gyorsabb; a végső kézbesítéshez használja a „Terminal Service Provider” dobozban szereplő helyi fuvarozót.

## 4PX csomag követése a Peekkel

A [Peek](/) azonnal felismeri a `4PX…CN` formátumú számot. CN-re végződő LP-számnál az alkalmazás a „Checking tracking services…” feliratot, majd a 4PX visszaigazolásakor a „4PX has this parcel.” üzenetet mutatja; ha nem ismeri fel, válassza ki a fuvarozót a „Change” gombbal. A track.4px.com oldal `#/result/0/` részt és számot tartalmazó linkjét a Peek a benne lévő számtól függetlenül 4PX-ként olvassa, így a helyi „Tracking No.” esetében is működik. A több csomagból álló rendelések az univerzális nyomkövető szolgáltatásokhoz kerülnek.

A Peek angolul olvassa a 4PX rendszerét, és megmutatja a státuszt, az előzményeket minden beolvasás térképes helyével, a kézbesítés idejét, a célországot, valamint a helyi fuvarozót a számával együtt, ha ez a fuvarozó szerepel a Peek listáján (például a USPS). A csomag ekkor ott is követhető, amint frissebb előrelépést mutat. Az `Out for delivery`, a `Delivery attempt unsuccessful` és az a sor, amelyen csak `In transit` áll, a Peek saját megfogalmazásával jelenik meg, a többi sor pedig úgy, ahogy a 4PX írja. A 4PX nem ad meg várható kézbesítési dátumot vagy súlyt.

A beolvasási időpontokat a 4PX időzónái szerint olvassa (időzóna nélküli beolvasásnál az adott hely órája szerint), és az Ön készülékének időzónájában jeleníti meg. Amíg a csomag meg van nyitva, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőrzi az állapotot, a kiszállítás napján helyi idő szerint reggel 6:00-tól pedig akár 2 percenként, amíg a 4PX saját nyomkövetője válaszol; egyébként óránként. Nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, a kézbesítés napján pedig ugyanezzel a feltétellel akár 15 percenként ellenőriz. Amikor egy másik fuvarozó veszi át a kézbesítést, a Peek onnantól a kézbesítő fuvarozó ütemét követi. Kérhet értesítést minden beolvasásról, csak a fontos lépésekről vagy a „Delivery only” beállítással. Két napnyi változatlanság után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotú) a Peek óránként ellenőriz. Ha hét napja nincs újdonság, és a csomag még „Label created” állapotú, 6 óránként ellenőriz. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Nem tud kapcsolatba lépni Ön helyett a 4PX-szel vagy a webáruházzal.

## Kérdések a 4PX csomagkövetésről

### Hol van a 4PX székhelye?

Sencsenben, Kínában: a nyomkövető oldala a 4PX Express Co., Ltd. címet adja meg (BaoAn District, ShenZhen). A 4PX közlése szerint a vállalatot 2004-ben alapították.

### Megbízható a 4PX?

Igen, a 4PX elismert kínai logisztikai vállalat, amely saját globális nyomkövető oldalt üzemeltet, és a Cainiaóval közösen logisztikai parkot működtet Tungkuanban. Ha az oldala `No Data Found` üzenetet ír, a 4PX szerint a szám hibás lehet vagy még nem frissült: ellenőrizze, majd kérdezze meg a webáruházat.

### Mit jelent a „Parcel information received” egy 4PX csomagnál?

Az eladó létrehozta a küldeményt és elküldte az adatait, de a 4PX még nem kapta meg a csomagot. A következő lépés, például a `4px received shipment.`, akkor jelenik meg, amikor a csomag beérkezik a 4PX raktárába.

### Mennyi ideig tart a 4PX szállítás?

A 4PX nem tesz közzé kézbesítési időket címzettek számára, ezért a webáruház vagy piactér által a rendelésnél mutatott becslés a mérvadó. Ha 15 napig semmi nem történik, a 4PX elakadtként kezeli a csomagot.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – számszabályok, összefoglaló címkék, fordítás, Terminal Service Provider doboz
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – címkemagyarázatok, átadás a helyi fuvarozónak, nincs nyom üzenet
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-mail, cím
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamációk
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – vállalat és eladói szolgáltatások
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – visszaküldés eladói szolgáltatásként
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – alapítva 2004-ben
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – Cainiao és 4PX logisztikai park
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit mutat a Peek
:::
