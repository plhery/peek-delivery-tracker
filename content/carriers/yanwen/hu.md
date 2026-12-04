---
title: Yanwen csomagkövetés: UL…YP szám és ki kézbesíti
description: Yanwen csomag követése (UL…YP, UK…YP, BYS vagy YW számok): mit jelentenek a státuszok, melyik helyi futár kézbesíti, szállítási idő és elérhetőség.
slug: yanwen-csomagkovetes
published: 2026-10-11
updated: 2026-11-27
---

Egy két betűből (gyakran `UL` vagy `UK`), 9 számjegyből és a végén `YP` jelölésből álló — vagy `BYS` plusz 9 számjegyből álló — nyomkövetési szám a Yanwenhez tartozik, egy 1998-ban Pekingben alapított kínai logisztikai vállalathoz, amely külföldre szállít online rendeléseket, majd az utolsó szakaszra átadja azokat egy helyi szállítónak. A csomagodat a Yanwen oldalán, a [track.yw56.com.cn](https://track.yw56.com.cn/en/index) címen vagy a fenti mezőben követheted; a számot a webáruház vagy a piactér adja meg a rendelésed szállítási adatai között.

## Yanwen nyomkövetési szám: hogyan néz ki

A Yanwen nem tesz közzé példaszámot és címzetteknek szóló súgóoldalt sem. A Yanwen csomagjain előforduló formátumok, kitalált számjegyekkel:

| Szám | Kié |
| --- | --- |
| `BYS123456789` | BYS és 9 számjegy: Yanwen. |
| `UL000000005YP` | Két betű, 9 számjegy, majd YP: Yanwen. Az UL és az UK gyakori kezdés. |
| `YWABC123456789012` | YW, három betű és 12 számjegy: az Egyesült Államokban kézbesített csomag utolsó szakaszos száma. |
| `RR000000005CN` | Ugyanez a postai jellegű forma CN végződéssel: [China Post](carrier:china-post), nem Yanwen. |
| `YT1234567890123456` | Nem Yanwen, hanem [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Nem Yanwen, hanem [Cainiao](carrier:cainiao), az AliExpress logisztikai azonosítója. |

Egy postai jellegű Yanwen-szám mindig YP-re végződik; minden más végződés más postához tartozik. A Yanwen találati oldala két számot mutat: a „Tracking Number” a Yanwen száma, a „Last Mile Tracking” pedig az országodban kézbesítő szállítóé. Ha a webáruház ezt a helyi számot adta meg, a Yanwen oldala arra is válaszol. Ha egyáltalán nem találsz számot, kérd el a webáruháztól.

A Yanwen oldala egyszerre legfeljebb 100 számot fogad, de az önkiszolgáló követés csak az elmúlt év fuvarleveleit fedi le. A China Post termékeit nem követi.

## A Yanwen nyomkövetési státuszainak magyarázata

A Yanwen nyomkövetési oldala csak angolul és kínaiul érhető el, és a Yanwen saját szkennelési sorai mindkét nyelven angolul jelennek meg. A leggyakrabban látott sorok abban a sorrendben, ahogy a csomag áthalad rajtuk:

| Amit a Yanwen ír | Mit jelent neked |
| --- | --- |
| `Order processed by shipper` | Az eladó lefoglalta a küldeményt. A csomag még nincs a Yanwennél. |
| `Yanwen Pickup Scan` | A csomag a Yanwennél van Kínában. |
| `Yanwen facility - Outbound` | Elhagyta a Yanwen elosztóközpontját. |
| `Tendered for Delivery` | Átadva a külföldi útra, percekkel a Yanwen elosztóközpont elhagyása után és az exportvám előtt. A szöveg ellenére nem kézbesítési kör. |
| `International shipment release - Export` | Az exportvám-kezelés Kínában befejeződött. |
| `Port of departure - Departure` | Átadva a légitársaságnak, és elindult repülővel. |
| `Port of destination - Arrival` | Megérkezett az országodba vagy annak közelébe. |
| `International shipment release - Import` | Az importvám kiadta a csomagot. |
| `Batch delivery to carrier` | Átadva a helyi szállítónak. Ezután az ő szkennelései következnek. |
| `Parcel is out for delivery.` | Úton van hozzád (a Yanwen saját amerikai szolgáltatása). |
| `<User not at home>` | Sikertelen kézbesítési kísérlet, a helyi szállítótól átvéve. |
| `Delivered.` | Kézbesítve, az egyik helyi szállító megfogalmazásában. |

Az `Order Submited.` és a `Waybill Generated` ugyanazt jelenti, mint az első sor: csak a címke létezik, és lehet, hogy a csomag még nem hagyta el az eladót. A `Shipping Order Created.` egy partner rendelési értesítése: a Peek megtartja a csomag addigi szakaszát. A `Pick up by local carrier at destination port` ugyanazt jelenti, mint a `Batch delivery to carrier`. Ezután a sorok a helyi szállító saját bejegyzései, néha ország-előtaggal vagy szögletes zárójelben lévő raktárnévvel: például a USPS `Out for Delivery` vagy `Delivered, In/At Mailbox` sorai. Egy helyi szállító sorai csupa nagybetűvel, név nélkül érkeznek: `ARRIVE TRANSITHUB` (a tranzitközpontja), `TASK ASSIGNED` (a kézbesítési feladata) és `ORDER SORTED` (a válogatása), a Peekben mind „In transit”. Olaszországban a `First parcel scan along Poste Italiane’s logistic network` a Poste Italiane első szkennelése a Yanwen átadása után, nem új felvétel („In transit”). A USPS `Shipping Label Created, USPS Awaiting Item` sora már akkor is megjelenhet, amikor a csomag még Kínában van: ez csak a USPS címkeregisztrációja, ezért a Peek megtartja a csomag addigi szakaszát, és nem mutat hozzá helyet. A DHL `The recipient has selected a Packstation as the new delivery address.` sora is beérkezhet, miközben a csomag még Kínában van: csak azt rögzíti, hogy DHL Packstationt választottál a kézbesítéshez, és a Peek ugyanígy kezeli.

Egyes csomagokat a `Yanwen facility - Outbound` után átadnak a China Postnak. A Yanwen ekkor kínaiul továbbítja a China Post szkenneléseit, amelyeket a [China Post](carrier:china-post) oldal magyaráz el; a `中国邮政已收取邮件` maga ez az átadás. A `【…】退回，备注:安检退回` azt jelenti, hogy egy elosztóközpont a biztonsági ellenőrzésen visszaküldte a csomagot, és továbbszállítás előtt kezeli: nem visszaküldés az eladónak. A Peek „Needs attention” jelzéssel mutatja.

A szkennelések fölött a Yanwen kategóriába sorolja a csomagokat. Az `Info_Received` a címkeszakasz. Az `In_Transportation` mindent lefed a repüléstől a vámig és a helyi szakaszig. Az `End_of_Tracking` azt jelenti, hogy a Yanwen leállította a csomag követését: nem mond semmit arról, hol van a csomag, és nem kézbesítés, nem is elveszés. A `Not_Found` a `No information was found` sorral azt jelenti, hogy a Yanwennél semmi nincs ezen a számon. A kézbesített csomag sora megmutatja, hány napot vett igénybe, például „Delivered（7d）”.

## Yanwen kézbesítés, átvétel és sikertelen kézbesítés

A Yanwen Európában nem maga kézbesít: saját megfogalmazása szerint „helyi szállítókkal működik együtt a csomagok utolsó szakaszos kézbesítéséhez”. Amikor megnevezi ezt a szállítót, a találati oldalon megjelenik egy megjegyzésmező a „Distributor”, „Distributor Website” és „Contact Number” adatokkal. Egyes csomagoknál ez a mező üres.

Az, hogy ki kézbesít, az országtól és a webáruház által választott szolgáltatástól függ. A Yanwen terméklistája például az Egyesült Királyságba szóló vonalakat említ a [Royal Mail](carrier:royal-mail), a Yodel, a Hermes és az [Evri](carrier:evri) közreműködésével. Az Egyesült Államokban a Yanwen oldalán követett csomagokat a [USPS](carrier:usps), a [UniUni](carrier:uniuni) vagy a YanwenExpress kézbesítette — egy amerikai utolsó szakaszos vállalat, amelynek oldala nem közli, hogy kapcsolódik-e a Yanwenhez (lásd [YWE](carrier:ywe)) —, Kanadában pedig az Emile vagy a UniUni. Ausztráliában a Yanwen az érkezési kikötőben kötegekben adja át a csomagokat a [J&T Express Australia](carrier:j-and-t-au) részére; a J&T szkennelései ezután megjelennek a Yanwen előzményeiben, és a Peek „In transit” státuszként mutatja a J&T felvételét.

A kézbesítési kísérletek, az értesítők, az újraidőzítés és a megőrzési idő a helyi szállító szabályai szerint működnek: a Yanwen ezekről nem tesz közzé semmit. Az `Available_For_Pick_Up` azt jelenti, hogy a csomag átvételi ponton vár; az `Undelivered` azt, hogy a kézbesítés sikertelen volt. Használd a „Last Mile Tracking” számot és a megjegyzésmezőben lévő elérhetőséget, hogy új kézbesítést kérj ettől a szállítótól.

A találati oldalon minden szkennelés mutatja a saját GMT-eltérését.

## Yanwen csomag nem frissül, elveszett vagy visszaküldve

**Még nincs követés.** Amíg a csomag `Info_Received` állapotban van, az eladó elkészítette a címkét, de lehet, hogy még nem adta át. Kérdezd meg a webáruházat, mikor adták fel.

**Napok óta áll.** Amint a csomag a helyi szállítónál van, nézd meg a helyi szállító saját nyomkövetését a „Last Mile Tracking” számmal. További részletek: [miért áll le a csomagkövetés frissülése](guide:tracking-not-updating).

**Kézbesítve, de nincs meg.** A kézbesítést a helyi szállító végezte, ezért nála kezdd, majd fordulj a webáruházhoz. Lásd: [kézbesített, de meg nem érkezett csomag](guide:delivered-not-received).

**Elveszett, sérült vagy visszaküldve.** A Yanwen nem tesz közzé kárigény-eljárást, határidőt vagy kártérítést a címzettek számára. Oldalai eladóknak szólnak, és a webáruház vagy piactér áll szerződésben a Yanwennel, ezért tőle kérj visszatérítést vagy új csomagot. Az `Exception` és a `Returned` a Yanwen kategóriái ezekre az esetekre.

**Régebbi csomagok.** A fuvarlevelek egy év után kikerülnek az önkiszolgáló követésből; a Yanwen közleménye szerint a forródrótján egy ügyintéző továbbra is meg tudja keresni őket.

## Yanwen telefonszám és ügyfélszolgálat

A Yanwen az alábbi csatornákat sorolja fel:

- **Forródrót**: 400-108-5656, hétfőtől szombatig 9:00 és 18:00 között, a kínai kapcsolati oldala szerint. A 400-as szám kínai szolgáltatási szám; a Yanwen nem közli, hogy külföldről hívható-e, és milyen nyelveken beszélnek rajta.
- **E-mail**: marketing@yw56.com.cn, az egyetlen cím az angol oldalán. A Yanwen nem nevezi ügyfélszolgálati címnek.
- **Egyéb csatornák**: online chat a yw56.com.cn jobb alsó sarkában, ügyfélportál és WeChat-fiók, mind kínai nyelven és eladóknak szánva.
- **Amerikai utolsó szakasz**: a YanwenExpress ügyfélszolgálati oldala nem tüntet fel telefonszámot vagy e-mail-címet.

A Yanwen egyetlen európai országhoz sem tesz közzé elérhetőséget. A rendelés ügyében a webáruház vagy piactér gyorsabb; magához a kézbesítéshez használd a megjegyzésmezőben szereplő szállítót és számot.

## Yanwen csomag követése a Peekkel

A [Peek](/) azonnal felismeri a BYS-számokat, a YP-számokat és az amerikai YW-számokat. A hibás ellenőrző számjegyű YP-számot nem ismeri fel Yanwenként: válaszd ki a Yanwent a „Change” gombbal. A track.yw56.com.cn oldalról származó, `nums=` paraméteres hivatkozást bármilyen számmal Yanwenként olvassa be, így a helyi számmal is működik.

Megmutatja a státuszt, az előzményeket minden szkennelés városával vagy régiójával a térképen, a szállítási időt, a célországot, valamint a helyi szállítót a számával („Delivery with” az adott szállító, vagy „Announced to …, not received yet”, amíg a szállítónál csak a csomag előzetes bejelentése van meg, saját szkennelés nélkül). Amikor a Yanwen megnevez egy helyi szállítót a Peek listájáról, és a szám illik hozzá, a Peek lekérdezi azt a szállítót, és átvált rá, amint az újabb előrehaladást mutat. A Yanwen nem ad várható kézbesítési dátumot; a Peek nem mutat átvételi pontot, és elhagyja a rendelési hivatkozásokat, elérhetőségeket és irányítószámokat.

A szkennelési időpontokat a Yanwen GMT-eltéréseivel olvassa be és az eszközöd időzónájában jeleníti meg, az ismétlődő szkenneléseket pedig eltávolítja. Egy éjfélre dátumozott, továbbított USPS `In Transit to Next Facility` lépés csak a napját mutatja, mivel a USPS ezeket a lépéseket csak napra dátumozza. A `Delivered` és az `Out for delivery` a Peek saját szavaival jelenik meg; a többi sor úgy, ahogy le van írva, a `Delivered.` sort is beleértve. Miközben meg van nyitva nálad a csomag, vagy a kézbesítés napján bekapcsolt értesítésekkel a Peek akár 10 percenként ellenőriz, és akár 2 percenként helyi idő szerint reggel 6 órától azon a napon, amikor a csomag kézbesítésre indul, amíg a Yanwen saját nyomkövetője válaszol; egyébként óránként. Nyomkövetési szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, és ugyanezzel a feltétellel akár 15 percenként a kézbesítés napján. Ha egy másik szállító veszi át a kézbesítést, a Peek annak a szállítónak a saját ütemét követi. Értesítést küldhet minden szkennelésről, csak a fontos lépésekről vagy „Delivery only” módban. Két hírmentes nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Nem tud helyetted kapcsolatba lépni a Yanwennel vagy a webáruházzal.

## Kérdések a Yanwen csomagkövetésről

### Mit jelent egy YP végződésű nyomkövetési szám (például UL…YP)?

A két betű (gyakran `UL` vagy `UK`), 9 számjegy és `YP` a Yanwen postai jellegű nyomkövetési formátuma — a `YP` a Yanwent jelöli, nem egy ország postáját. A Yanwen intézi a Kínából kifelé tartó utat, majd átadja a csomagot egy helyi szállítónak az országodban, amely egy második, utolsó szakaszos nyomkövetési számot is adhat hozzá.

### Hol van a Yanwen csomagom?

A legutóbbi szkennelés mutatja a szakaszát, és ha rögzítették, a várost vagy régiót is. Amint megjelenik a `Batch delivery to carrier`, az országod egyik helyi szállítójánál van a csomag: nézd meg a Yanwen találati oldalán vagy a Peekben ennek a szállítónak a nevét és az utolsó szakaszos nyomkövetési számot.

### Mit jelent a Yanwen facility - Outbound?

A csomag elhagyta a Yanwen kínai elosztóközpontját. Ezután következik az `Arrived at domestic terminal station`, az exportvám (`International shipment release - Export`) és a nemzetközi repülőút.

### Megbízható a Yanwen?

Igen. A Yanwen egy 1998-ban Pekingben alapított logisztikai vállalat, amely 2015-ben az AliExpress és az eBay ajánlott logisztikai szolgáltatója lett, és határon átnyúló csomagokat szállít úgy, hogy az utolsó szakaszt helyi szállítók végzik.

### Mennyi idő alatt kézbesít a Yanwen?

A Yanwen nem tesz közzé kézbesítési időket a címzettek számára, ezért a webáruház vagy piactér rendelésednél látható szállítási becslése alapján tájékozódj. Az önkiszolgáló követés az elmúlt év fuvarleveleit fedi le; a Kínából érkező csomagokról általában lásd: [Kínából érkező csomag követése](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – nyomkövetési oldal, nyelvek, eredményoszlopok, kategóriák, megjegyzésmező, forródrót
- [Yanwen: 燕文追踪 (nyomkövetés, kínai)](https://track.yw56.com.cn/) – angol nyelvű szkennelések, China Post értesítés
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – vállalat, 1998 Peking, utolsó szakasz helyi szállítókkal, forródrót, e-mail
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress és eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – forródrót, e-mail
- [Yanwen: 联系我们 (kapcsolat)](https://www.yw56.com.cn/webfile/联系我们/) – forródrót nyitvatartása, termékvonalak Royal Mail, Yodel, Hermes és Evri közreműködésével
- [Yanwen: 关于官方快件查询入口及服务的通告 (hivatalos nyomkövetési csatornák)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 szám, egyéves korlát, telefonos lekérdezés, chat, portál, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – utolsó szakaszos kézbesítés az Egyesült Államokban
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – nincs telefonszám vagy e-mail-cím
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit mutat a Peek, J&T Express Australia szkennelései a köteges átadás után, DHL Packstation értesítés, egy helyi szállító nagybetűs szkennelései, Poste Italiane első szkennelése
:::
