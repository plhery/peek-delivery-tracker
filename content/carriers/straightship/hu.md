---
title: Straightship követés: STRTD számok, állapotok és kézbesítés
description: Straightship csomag követése Kanadában (STRTD, STRCA, STSH): mit jelent a ReadyForShipping és a „delivered before 9:00pm”, vám és ügyfélszolgálat.
slug: straightship-csomagkovetes
published: 2026-10-23
updated: 2026-11-27
---

Kövess egy Straightship csomagot Kanadában az `STRTD`, `STRCA` vagy `STSH` nyomkövetési számod beillesztésével a fenti mezőbe vagy a [straightship.com](https://www.straightship.com/new/) oldalon. A Brit Columbia-i Burnabyben működő, többek között a SHEIN-nel partneri kapcsolatban álló Straightship saját sofőrökkel kézbesít (állítása szerint több mint 85 kézbesítési központja Kanada lakosságának 95%-át lefedi); hagyd figyelmen kívül a lemaradó `ReadyForShipping` összefoglalót, és figyeld az előzmények legújabb sorát (minden időbélyeg UTC-ben van), vagy egy sikertelen kézbesítés után vedd fel a kapcsolatot a +1 (800) 452-3304 telefonszámon vagy a SS@straightship.com címen.

## Straightship nyomkövetési szám: hogyan néz ki

A Straightship nem tesz közzé számformátumot. A Peek által ismert számok így néznek ki, kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `STRTD482910573` | STRTD és 9 számjegy. |
| `STRTD4829105736491827` | STRTD és 16 számjegy (17 is előfordul). |
| `STRCA4829105736498` | STRCA és 13 számjegy. |
| `STSHYW48291057364` | STSH, két betű és 11 számjegy. |

A kisbetűk és szóközök nem számítanak a Peekben. A Straightship követője az ismeretlen számokra `No results found!` választ ad: ellenőrizd a számot a webáruház e-mailje alapján. Egyáltalán nem találod a számot? Nézd meg, [hogyan találhatod meg a nyomkövetési számodat](guide:find-tracking-number), SHEIN-rendelésnél pedig a [SHEIN-rendelések követését](guide:shein-orders).

## A Straightship követési állapotainak magyarázata

A Straightship követője angol nyelvű. Egy „Package Status” összefoglalót mutat egy előzménylista felett, amely minden leolvasás idejét, állapotát és városát tartalmazza. A sorok, amelyekkel a címzettek jellemzően találkoznak, nagyjából sorrendben:

| A Straightship ezt írja | Mit jelent számodra |
| --- | --- |
| `Package information is created in the system` | A webáruház elkészítette a címkét. A csomag még nincs a Straightshipnél: még az eladónál van, vagy úton van Ázsiából. |
| `Package Received with Origin Scan warehouse` | A Straightship első leolvasása Kanadában, a város és a tartomány megjelölésével. |
| `Package is received at a Straightship station` | Megérkezett a Straightship egyik depójába. Régebbi oldalakon `Arrived at Facility` szerepel. |
| `Package arrived at transit station` | Tranzitdepóban, úton a helyi depód felé. |
| `Package is in transit to a Straightship station` | Úton két depó között, a kézbesítő depó előtt. |
| `Loading` | Rakodás alatt a depóban a kézbesítési körút előtt. Másodpercek eltérésével kétszer is megjelenhet. |
| `Package will be delivered before 9:00pm` | Ma kézbesítés alatt. Ugyanazon a napon kézbesítés vagy kézbesítési kísérlet következik. |
| `Attempted Delivery` | A sofőr megpróbálta, de nem tudta kézbesíteni. |
| `Shipment delayed` | Késik. A Straightship nem ad okot a követőben. |
| `Delivered` | Kézbesítve, a város és a tartomány megjelölésével. |
| `Package is being returned to shipper` | Úton vissza az eladóhoz. |

Két sikertelen kísérletről szóló sor megmondja, mit tegyél. Az `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` azt jelenti, hogy a cím zárva volt; ugyanez a sor a `consignee closed` helyett az `unable to leave package at safe location` szöveggel azt jelenti, hogy a sofőr nem talált biztonságos helyet a csomag lerakásához. Mindkettő arra kér, hogy írj e-mailt a Straightshipnek a következő kézbesítés egyeztetéséhez.

Három dolog szokott zavart okozni:

- **Az összefoglaló késik.** A „Package Status” `ReadyForShipping` (vagy `Ready For Shipping`) állapotban maradhat, miközben a csomag depók között mozog. Olvasd az előzményeket: a legújabb sor számít. Későbbi értékek a `Shipped`, `Delivered` és `ReturnedToSender`.
- **Az „In progress” nem jelenti azt, hogy kézbesítés alatt van.** A `Delivery is in progress` és a `Your order is in Progress` elmaradt kézbesítés után jelenik meg, néha napokkal később és visszaküldés előtt. Írj a Straightshipnek, ha ezeket látod.
- **Az időpontok UTC-ben vannak.** A követő az előzmények alatt közli, hogy minden időpont Coordinated Universal Time szerint értendő. Egy kanadai esti leolvasás ezért a következő nap dátumát mutatja.

Egy visszaküldés alatt álló csomagot még mindig leolvashatnak egy depóban és újra kiküldhetik: a `Package is being returned to shipper` nem mindig az utolsó sor.

## Straightship kézbesítés Kanadában: ki hozza ki

A Straightship követője Kanadára vonatkozik: a fejlécén „Canada B2C Shipment Tracking” áll. A Straightship azt mondja, saját kézbesítési hálózata több mint 85 kézbesítési központtal Kanada lakosságának 95%-át fedi le, és a kiszállítási sor 21 óra előtti kézbesítést ígér. A kínai logisztikai vállalat, a [JS Express](carrier:js-express) számára is kézbesít: a JS Express követése mutatja a Straightship kanadai leolvasásait, és amikor a JS Express rekordjában `STRTD` vagy `STRCA` szám szerepel, a Peek a Straightshipet is lekérdezi.

Az USA-ból Kanadába behozott csomagoknál a Straightship többféle utolsó mérföldes fuvarozót kínál: saját hálózatát, a [Canada Postot](carrier:canada-post) vagy a [UPS-t](carrier:ups), továbbá az angol oldalán a [Purolatort](carrier:purolator), a kínai oldalán viszont a FedExet. Hogy melyik viszi ki, a küldeménytől függ. A Straightship szerint ez a szolgáltatás 6–10 napon belül kézbesít és 24 órán belül vámkezel. A követője csak a Straightship saját depóit mutatja, és nem nevez meg másik fuvarozót vagy második számot.

A Straightship nem tesz közzé szabályokat arra, hány kísérletet tesz, hagy-e értesítőt, vagy mennyi ideig tart egy kézbesítetlen csomagot a depóban. Amit közöl:

- **Sikertelen kísérlet után** írj a SS@straightship.com címre a nyomkövetési számoddal, ahogyan a követő sora kéri.
- **Cím vagy telefonszám módosításához** használd a kapcsolatfelvételi űrlapot, és válaszd az „Address and/or contact details update” opciót.
- **Kézbesítési igazolás**: a követő a legfrissebb állapotot és elérhetőség esetén kézbesítési fotót mutat („and POD image (Where available)”).

## Vám az Ázsiából érkező Straightship csomagnál

A Straightship elvégzi a vámkezelést a vele szállító vállalkozások helyett, kínai szolgáltatási oldala pedig azt írja, hogy Kanadában be tudja szedni az adókat (`DDU`). Ha fizetést kérnek tőled egy Straightship csomagért, előbb egyeztess az eladóval. A SHEIN közlése szerint minden Kanadába tartó rendelése megfizetett vámmal érkezik, számodra vámköltség nélkül. Más követők mutathatnak `Customs Released` sort az első kanadai leolvasás előtt; a Straightship saját követője nem. Az első leolvasás előtt az előzményekben megjelenhet a `Customs Held For Examination` is, amíg a vámhatóság vizsgálja a csomagot, vagy a `Customs Rejected`, ami nem mindig a vége: egy Peek által követett csomagnál a vámhatóság megvizsgálta, majd két nappal később átengedte. A Peek mindkét sort „At customs” állapotként mutatja; ha valamelyik napokig megmarad, kérdezd az eladót.

A fizetendő összeg az értéktől és az áru származási helyétől függ. Futárral Kínából vagy az USA-n és Mexikón kívüli bármely országból 20 CAD-ig nem kell fizetni semmit, efelett vám és adók terhelik. Az USA-ból vagy Mexikóból 40 CAD-ig nem kell fizetni, 150 CAD-ig csak adókat, efelett pedig vámot és adókat.

Futárral érkező csomagnál a Canada Border Services Agency (CBSA) engedélyezi, hogy a futár a nevedben elszámolja a vámot és az adókat. A CBSA szerint a futár felveszi veled a kapcsolatot a kézbesítés előtti fizetés megszervezéséhez és addig visszatartja a csomagot, amíg nem fizetsz, továbbá a futár vámkezelési díja különáll a vámtól és az adóktól, és nem a CBSA hatásköre. A CBSA soha nem keres telefonon, SMS-ben vagy e-mailben, hogy elkérje a Social Insurance Number azonosítódat vagy a kártyaszámodat: az ilyen üzenet csalás. A fizetendőkről, mentességekről és visszatérítésekről a [vámon visszatartott csomagok](guide:customs) útmutatóban olvashatsz.

## A Straightship csomag nem érkezik meg, elveszett vagy visszaküldték

**Ki intézkedik.** A Straightship ügyfelei a vele szállító eladók és platformok, és nem tesz közzé reklamációs utat címzetteknek. Visszatérítésért vagy új csomagért fordulj a bolthoz; SHEIN esetén lásd: [SHEIN-rendelések követése](guide:shein-orders).

**Elakadt Kanada előtt.** A `Package information is created in the system` további sorok nélkül azt jelenti, hogy a csomag még nem ért el a Straightshiphez Kanadába. Még úton lehet Ázsiából. Kérdezd az eladót, mikor adta fel; lásd: [Kínából érkező csomag követése](guide:tracking-from-china).

**Nincs frissítés Kanadában.** Ha egy depós leolvasás után napokig semmi sem mozdul, vagy a `Shipment delayed` jelenik meg, használd a Straightship kapcsolatfelvételi űrlapját a „Delivery Status Enquiry” opcióval. Bővebben: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating).

**Kézbesítettnek jelölték, de nincs ott.** Keress kézbesítési fotót a Straightship követőjében (nem mindig van), majd ellenőrizd a szomszédoknál, az épület postázójában és az ajtód körüli biztonságos helyeken. A SHEIN hozzáteszi, hogy ritka esetekben egy csomag akár 48 órával az érkezése előtt is kézbesítettként jelenhet meg. Ezután használd az űrlap „Delivered Order Not Received” opcióját, és szólj az eladónak; SHEIN-rendelésnél keresd a „Parcel Delivered, Not Received” gombot a Rendeléseim alatt, amely visszatérítési kérelmet indít. Lásd: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

**Visszaküldve.** A `Package is being returned to shipper` azt jelenti, hogy visszamegy az eladóhoz. Kérj visszatérítést vagy újraküldést az eladótól; lásd: [visszaküldve a feladónak](guide:returned-to-sender).

## Straightship telefonszám és ügyfélszolgálat

A 2026. november 14-i állapot szerint a Straightship az alábbiakat adja meg:

- **Telefon**: +1 (800) 452-3304, hétfőtől péntekig 08:00–21:00 és szombaton 08:00–16:00, Eastern time.
- **E-mail**: SS@straightship.com, a sikertelen kézbesítési sorokban megadott cím.
- **Kapcsolatfelvételi űrlap**: a [kapcsolati oldalán](https://www.straightship.com/new/contact.html), a nyomkövetési szám kötelező. A Straightship 2 munkanapot kér a válaszra.

Magával a rendeléssel, visszatérítéssel vagy visszaküldéssel kapcsolatban az eladót keresd.

## Straightship csomag követése a Peekkel

A [Peek](/) a fenti formátumú `STRTD` vagy `STRCA` szám alapján azonnal felismeri a Straightshipet, amelyet a katalógusában egyetlen más fuvarozó sem használ. `STSH` számból nem tudja azonnal, mivel néhány a Colis Privé számaira is illik: a Peek megkérdezi a Straightshipet, nála van-e a csomag, és ha igen, kiválasztja. Ha a Straightship nem jelenik meg, koppints a „Change” gombra, és válaszd ki a „Fits this number” alatt. Egy straightship.com követési linket (`/track-your-shipment/tracking-id/` és a szám) is beilleszthetsz. A Peek csak ezeket a formátumokat követi a Straightshipnél: ha a „Change” segítségével más számhoz választod a Straightshipet, a Peek azt jelzi, hogy a fuvarozó „doesn’t issue numbers like this one”. Más formátumú Straightship számhoz használd a Straightship saját követőjét.

A Peek a Straightship saját követőjét olvassa, és megmutatja az állapotot, az előzményeket az egyes leolvasások városával és tartományával, valamint a kézbesítés idejét. A követő időpontjait a követő jelzésének megfelelően UTC-ként olvassa, és az eszközöd időzónájában jeleníti meg; a peektracker.com oldalon, valamint az iPhone- és Android-alkalmazásokban az előzmények a „Times are in your time zone:” szöveggel és az időzóna nevével zárulnak. A `Package will be delivered before 9:00pm` kiszállítás alattiként, a kísérletről szóló sorok sikertelen kísérletként, a `Delivery is in progress` pedig úton lévőként szerepel. A Peek nem mutat várható kézbesítési dátumot, és elhagyja az ügyfélhivatkozást és a kézbesítési fotót: ezeket a Straightship követőjén nézd meg. Mivel a Straightship nem nevez meg másik fuvarozót, a Peek végig a Straightship számot követi.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőrzi, vagy 2 percenként Pacific time szerint reggel 6 órától azon a napon, amikor a Straightship kiszállításra szkenneli a csomagot, az esti kézbesítéseket is beleértve, amíg a Straightship saját követője válaszol (csak követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig legfeljebb 15 percenként); egyébként óránként. Két hír nélküli nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíteni tud az „Every scan”, „Important steps” vagy „Delivery only” beállítással. Nem tud helyetted kapcsolatba lépni a Straightshippel vagy az eladóval.

## Kérdések a Straightship követéséről

### Miért írja még mindig a Straightship, hogy ReadyForShipping?

A Straightship „Package Status” összefoglalója akkor is maradhat `ReadyForShipping` (vagy `Ready For Shipping`) állapotban, amikor a csomag már kanadai depókon halad át. Mindig az alatta lévő előzmények legújabb, időbélyeggel ellátott leolvasását olvasd (az idők UTC-ben vannak).

### Mit jelent a „Package will be delivered before 9:00pm”?

A csomagod ma kézbesítés alatt van egy Straightship-sofőrnél, és ugyanazon a napon kézbesítés vagy kézbesítési kísérlet következik. Sikertelen kísérlet (`consignee closed` vagy `unable to leave package at safe location`) után írj e-mailt a SS@straightship.com címre a nyomkövetési számoddal az újrakézbesítés egyeztetéséhez.

### Valódi cég a Straightship?

Igen. A Straightship Solutions Limited a Brit Columbia-i Burnabyben működik, több mint 85 kézbesítési központot sorol fel, amelyek Kanada lakosságának 95%-át lefedik, együttműködik a SHEIN-nel, a Canada Posttal, a FedExszel, a COSCO-val és a YTO-val, és ügyfélszolgálatot nyújt a +1 (800) 452-3304 számon (H–P 08:00–21:00, Szo 08:00–16:00 ET).

### Mennyi idő alatt kézbesít a Straightship?

A Straightship 6–10 napot ad meg (24 órán belüli vámkezeléssel) az USA–Kanada szolgáltatására, Ázsiából viszont nem közöl rögzített szállítási időt — kövesd a webáruház rendelési becslését, amíg meg nem jelenik a `Package will be delivered before 9:00pm`.

### Ki kézbesíti a Straightship csomagokat?

Kanada-szerte a Straightship saját sofőrjei, ahogyan a követője mutatja; az USA-ból Kanadába érkező küldeményeknél a Straightship a Canada Postot, a UPS-t és a Purolatort (vagy a kínai szolgáltatási oldalán a FedExet) is felsorolja utolsó mérföldes lehetőségként.

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Ázsiából Észak-Amerikába, saját flotta, követőmező, POD-fotó, partnerek, telefon, e-mail, nyitvatartás (megtekintve 2026. november 14-én)
- [Straightship: About](https://www.straightship.com/new/about.html) – háztól házig Ázsiából Észak-Amerikába
- [Straightship: Services](https://www.straightship.com/new/services.html) – saját hálózat Kanada lakosságának 95%-át lefedve; USA–Kanada szolgáltatás 6–10 nap alatt, vám 24 órán belül, utolsó mérföldes lehetőségek: saját hálózat, Canada Post, Purolator vagy UPS; vámkezelés
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – ugyanez az USA–Kanada szolgáltatás saját hálózattal, Canada Posttal, FedExszel vagy UPS-szel az utolsó mérföldön
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – több mint 85 kézbesítési központ, napi több mint 500 000 Amazon-csomag, Walmart és Costco (megtekintve 2026. november 14-én)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – kapcsolatfelvételi okok, kötelező nyomkövetési szám, 2 munkanap (megtekintve 2026. november 14-én)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – a futárok számolják el a vámot és az adókat, a vámkezelési díjak a CBSA hatáskörén kívül esnek
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – a futár kézbesítés előtt szervezi a fizetést és visszatartja a csomagot, nincs SIN- vagy kártyakérés
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – futárral: 20 CAD más országokból, 40 CAD és 150 CAD az USA-ból és Mexikóból
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – Kanadába szóló rendelések megfizetett vámmal kézbesítve
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – akár 48 órával korábban kézbesítettként jelölve, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit mutat a Peek, számformátumok, leolvasási szövegek, UTC-megjegyzés, összefoglaló értékek, `Customs Released` más követőkön, két nappal később feloldott vámvizsgálatok, átadás a JS Expresstől
:::
