---
title: iMile csomagkövetés: számok, státuszok és kézbesítés
description: Kövesd iMile csomagodat: hogyan néznek ki az iMile számok, mit jelentenek az angol szkennelések, ki kézbesít nálad és hogyan éred el az iMile-t.
slug: imile-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

Az iMile egy 2017-ben Dubaiban alapított e-kereskedelmi kézbesítő vállalat. Határokon át szállít csomagokat, többek között Kínából, vámkezeli őket, és egyes országokban saját futárokkal végzi az utolsó mérföldes kézbesítést. Kövesd a számot az iMile saját oldalán, az [imile.com/track](https://www.imile.com/en/track) címen, vagy a fenti mezőben. A szám az üzlettől érkezik, a rendelésed szállítási adatai között.

## iMile követési szám: hogyan néz ki

Az iMile nem közöl példaszámot. Az iMile csomagokon szereplő formátumok, kitalált számjegyekkel:

| Szám | Kihez tartozik |
| --- | --- |
| `IM06010000000000` | IM, 0601 és tíz számjegy: iMile. |
| `IM00000000000000` | IM és 14 számjegy: szintén iMile. |
| `6010125000000` | 6-ossal kezdődő 13 számjegy, ahol a következő hat dátumformátumú (hónap, nap, év): az iMile saját fuvarlevélszáma. |
| `49000000000000` | 49-cel kezdődő 14 számjegy: Olaszországban látható iMile csomagokon. A DPD, a BRT és a Chronopost is 14 számjegyet használ, így a forma önmagában nem elég, de a Peek az elsők között kérdezi meg az iMile-t. |
| `3000000000000` | 3-assal kezdődő 13 számjegy: gyakran iMile, de a FAN Courier és más futárok is 3-assal kezdik a 13 számjegyű számaikat. A forma önmagában nem elég: a Peek velük együtt kérdezi az iMile-t. |
| `2000000000000` | Más 13 számjegyű számok: nem az iMile formátumai. A Delhivery, a Yunda és a Korea Post használ 13 számjegyet. |
| `LP00000000000000` | Nem iMile, hanem [Cainiao](carrier:cainiao), az AliExpress logisztikai azonosítója. |

Az iMile követési oldalán írd be a „TYPE YOUR ORDER NUMBER” alá; az előzmények az „ORDER STATUS” alatt jelennek meg. Egy az iMile számára ismeretlen szám üresen hagyja azt a mezőt, hibaüzenet nélkül. Ha nem találsz semmilyen számot, nézd meg, [hol találod meg a követési számot](guide:find-tracking-number), majd kérdezd az üzletet.

## iMile követési státuszok jelentése

Az alábbi iMile szkennelések az iMile angol megfogalmazásában szerepelnek, ahogyan a Peek olvassa őket. A 【】 zárójelek közötti nevek központok vagy repülőtérkódok, így nálad más helyek jelennek meg. A sorok, amelyeket a címzettek látnak, a csomag útjának sorrendjében:

| Az iMile szövege | Mit jelent számodra |
| --- | --- |
| `Order submitted, pending to receive.` | Az eladó megrendelte a szállítást. A csomag még nincs az iMile-nál. |
| `Your order has been picked up.` | Az iMile felvette a feladótól. |
| `【IST】The flight has taken off.` | Elrepült; a kód az indulási repülőtér. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Leszállt az országodban vagy közelében, vámkezelésre vár. |
| `Clearance Processing` | A vám ellenőrzi a csomagot. |
| `【Milan center】Your order has been received.` | Az iMile első központjában a célországban. |
| `Your order has been shipped from 【Milan center】.` | Úton a következő központba vagy kézbesítő állomásra. |
| `Parcel is currently being processed.` | A körzetedbe kézbesítő állomáson van. |
| `Our delivery associate is out for delivery.` | Ma a futárautón van. |
| `User not at home` | A kísérlet nem sikerült: ez a sofőr indoka. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Sikertelen kísérlet után a csomag visszakerült az állomásra. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Sikertelen kísérlet után megállapodtál abban, hogy magad veszed át a csomagot. Még nem mozdult tovább. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | A sorban megnevezett átvételi ponton, a megadott címen vár: vedd át az átvételi kódoddal. A „Delivered” arra a pontra vonatkozik, nem rád; a Peek „Ready for pickup” státuszt mutat. |
| `【Contact Error】need to return.` | A sofőr nem tudott elérni, és elindul a visszaküldés. |
| `Your order has been delivered successfully.` | Kézbesítve. |
| `Order delivery failed, returning to sender.` | Visszafelé tart a feladóhoz. |
| `【Milan Transit Center】Shipment returned to origin.` | Visszaadva a feladónak. |

Az `Order Submited.` ugyanazt jelenti, mint az első sor egy európai csomagnál; az elírás az iMile-é, akárcsak a `Your order has assigned delivery drvier.` sorban, amely még az autó indulása előtt kijelöli a sofőrt. A `Shipment is scheduled to` egy szögletes zárójelben lévő dátummal kézbesítési napot foglal. A `Scheduled Delivery`, amely egy kézbesítési kör és a kísérlet vége vagy a következő kör között jelenik meg, dátum nélkül foglalja újra a kézbesítést: semmi nem mozdul, ezért a Peek megtartja a korábbi státuszt.

A sofőr további okai sikertelen kísérletnél a `User not at home` mellett: `wrong address` (vagy az iMile zárójeles részletezésével `Wrong Address(Insufficient address details)`: a címből hiányoznak adatok), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, egy „failed to schedule due to” kezdetű sor szögletes zárójeles okkal, például „noanswer” (a sofőr nem tudta egyeztetni veled a kézbesítést), valamint `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` A `Lost order` is megjelenhet sofőri okként egy kézbesítési körön. Önmagában nem jelenti, hogy a csomag eltűnt: figyeld a következő szkenneléseket. Vámos megállásokhoz lásd: [vám és importköltségek](guide:customs).

## iMile kézbesítés az Egyesült Királyságban, az USA-ban, Írországban, Kanadában és Ausztráliában

Az iMile International Dropship Delivery szolgáltatása „Self-owned last-mile delivery team” csapatot sorol fel. Kínából induló útvonalai az Egyesült Arab Emírségekbe, Szaúd-Arábiába, Mexikóba, Ománba, Kuvaitba, Katarba, Bahreinbe, Libanonba, Ausztráliába, Jordániába, Dél-Afrikába és Malajziába vezetnek. Az ezen az oldalon tárgyalt országok közül csak Ausztrália szerepel ezen a listán.

**Ausztrália.** Az iMile rendelkezik ausztrál oldallal és céggel, az iMile Delivery & Logistic Pty Ltd-vel, South Granville-ben, Új-Dél-Walesben. Saját közlése szerint a The Nile ausztrál webáruház rendeléseit kézbesíti a nagyobb ausztrál városokban. Elérhetőségei alább találhatók.

**Egyesült Királyság.** Az iMile rendelkezik brit oldallal és londoni székhelyű céggel, az iMile Logistics Co., Ltd.-vel. Nem közöl brit telefonszámot, e-mail-címet, kézbesítési szabályokat vagy partnerfutárt.

**USA, Kanada és Írország.** A három közül egyik sem szerepel az iMile irodáinak listáján, és az iMile oldalai nem mondják meg, ki kézbesíti ott a csomagjait. Kérdezd az üzletet, melyik futár kézbesít, és figyeld tovább az iMile követési oldalát.

**Sikertelen kísérletek és átvétel.** Az iMile ezekre az országokra nem tesz közzé szabályt a kísérletek számáról, az értesítőkről vagy a csomag megőrzési idejéről. A saját szkennelései elmondják, mi történt: a sofőr indoka, majd a csomag visszatérése az állomásra, majd újabb kör, `【Contact Error】need to return.`, vagy ha átvételben egyeztél meg, az átvételi pontot megnevező sor (lásd fent). Az iMile a szolgáltatásai között említi a PUDO-kat (átvételi és feladási pontokat), de ezekben az országokban nem nevez meg egyet sem. Általános GYIK-je, amely főként az EAE-re íródott, a következőket mondja:

- ügyfélszolgálati vonala elfogad „rescheduling requests” kéréseket;
- a cím módosításához vedd fel a kapcsolatot az ügyfélszolgálattal „before the shipment reaches the final delivery stage”, vagy használd az iMile Online Botot;
- a kézbesítési igazolása „A photo of the delivered parcel at the drop-off location” és „A digital signature from the recipient (If applicable)”.

Az iMile követési oldalán található egy kézbesítési igazolás nézet, amely megerősítést kér, hogy te vagy a jogosult felhasználó. Az iMile saját oldalán egyes kiszállítási szkennelések hozzáadják a sofőr telefonszámát vagy az iMile ügyfélszolgálati vonalát. Bővebben: [sikertelen kézbesítés](guide:missed-delivery).

## Az iMile csomag nem frissül, elveszett vagy visszaküldték

**Még nincs követés.** Amíg az egyetlen sor az `Order submitted, pending to receive.`, az eladó megrendelte a szállítást, de lehet, hogy még nem adta át a csomagot. Kérdezd meg az üzletet, mikor adták fel.

**Napok óta mozdulatlan.** A Kínából érkező csomagok gyakran elcsendesednek a repülés, a vám és az országod első központja között. Bővebben: [csomagkövetés Kínából](guide:tracking-from-china) és [miért áll le a csomagkövetés frissülése](guide:tracking-not-updating).

**Vám és díjak.** Írországban, akárcsak az egész EU-ban, az EU-n kívülről — például Kínából — küldött online rendelésekre 150 € értékig termékfajtánként 3 € vám vonatkozik (2026. július 1. óta), 2026. november 1. óta pedig értéktől függetlenül termékfajtánként 2 € uniós kezelési díj. Az iMile nem közli, hogyan fizetik meg csomagjainál a vámot, az áfát és a díjat: az üzlet tudja, benne voltak-e az árban. Mit és mikor fizetsz: [vám és importköltségek](guide:customs).

**A követési link nem működik.** Az iMile GYIK azt javasolja, hogy frissítsd az oldalt vagy nyisd meg másik böngészőben, töröld a sütiket, majd vedd fel a kapcsolatot az ügyfélszolgálattal a rendelési számoddal egy új linkért.

**Kézbesítve, de nincs ott.** Keresd a kézbesítési igazolás fotóját az iMile oldalán, nézz körül az ajtónál és a szomszédoknál, majd lépj kapcsolatba az iMile-lal és az üzlettel. Lásd: [kézbesítve, de nem kaptad meg](guide:delivered-not-received).

**Elveszett, sérült vagy visszaküldött.** Az iMile nem tesz közzé kárigény-eljárást a címzettek számára ezekben az országokban. Az iMile-lal az üzlet kötött szerződést, ezért tőle kérj visszatérítést vagy új csomagot. Lásd: [elveszett csomag](guide:lost-parcel), és az `Order delivery failed, returning to sender.` után: [visszaküldve a feladónak](guide:returned-to-sender).

## iMile telefonszám és ügyfélszolgálat

A 2026. október 22-én olvasott adatok szerint az iMile ezeket a csatornákat sorolja fel:

- **iMile Chat**: az imile.com jobb alsó sarkában lévő chat gomb egy virtuális asszisztenst nyit meg, amely angolul, arabul, spanyolul, olaszul, portugálul, magyarul vagy németül válaszol.
- **Ausztrália**: forródrót +61 272 557 988, e-mail customerservice-aus@imile.me, és +61 423796724 kizárólag WhatsApp-üzenetekhez.
- **Egyesült Királyság**: nincs telefonszám vagy e-mail. A brit jogi tájékoztató csak a céget és a székhelyét nevezi meg.
- **USA, Kanada, Írország**: nincs közzétett elérhetőség.
- **Customer Support űrlap**: az imile.com oldalon, „a query or need assistance regarding your shipment” esetére, bár cégnevet és napi rendelésszámot is kér.

Maga a rendelés ügyében az üzlet gyorsabb. Ő foglalta az iMile-t, és ügyet tud nyitni náluk.

## iMile csomag követése a Peekkel

A [Peek](/) azonnal iMile-ként ismeri fel az `IM0601…` számokat. Más 14 számjegyű IM számoknál, 49-cel kezdődő 14 számjegyű számoknál és 6-ossal vagy 3-assal kezdődő 13 számjegyű számoknál, amelyeket más futárok is használnak, a forma önmagában nem elég: illeszd be nyugodtan, a Peek több mint 4500 futárt követ. Amikor hozzáadsz egyet, a Peek megkérdezi azokat a futárokat, amelyek számai így néznek ki — a 49-cel kezdődő és a 6-ossal kezdődő dátumformátumú számoknál az elsők között az iMile-t —, és „iMile has this parcel.” üzenetet mutat, ha az iMile ismeri. Ha még egyik sem válaszol vagy rossz futár jelenik meg, válaszd ki az iMile-t a „Change” gombbal. Az imile.com követési oldaláról származó linkek (`/track?waybillNo=`) iMile-ként olvasódnak be.

A Peek angolul olvassa az iMile követőjét. Megjeleníti a státuszt, az előzményeket minden szkennelés központjával vagy városával a térképen, valamint a célországot, a szkennelési időket az adott ország órája szerint olvasva és az eszközöd időzónájában mutatva. Olyan csomagnál, amelyet a Cainiao visz ki Kínából az iMile számára, a Peek a Cainiao korábbi szkenneléseit (felvétel, válogatás, export, repülés, import) az iMile előzményei elé teszi.

A Peek a legutóbbi `Shipment is scheduled to` sor által foglalt napot mutatja várható kézbesítésként egészen egy sikertelen kísérletig, problémáig, átvételi pontra érkezésig, kézbesítésig, visszaküldésig vagy az adott nap utáni szkennelésig. Kihagyja az iMile tervezett járatát, a kézbesítési igazolást, az aláíró nevét, az elérhetőségeket és a fizetési adatokat, és eltávolítja a szkennelésekből a sofőr telefonját és az iMile forródrótját. Az „Out for delivery” és „Delivery attempted” jelzések a Peek sajátjai; a szkennelési sorok úgy jelennek meg, ahogy az iMile írta őket. Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőriz, és helyi idő szerint reggel 6 órától legfeljebb 2 percenként azon a napon, amikor az iMile kiszállításra szkenneli a csomagot, amíg az iMile saját követője válaszol (csak követési szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Két hírek nélküli nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” státuszban van) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíthet „Every scan”, „Important steps” vagy „Delivery only” beállítással. Nem tud helyetted kapcsolatba lépni az iMile-lal vagy az üzlettel.

## Kérdések az iMile csomagkövetésről

### Hol van az iMile csomagom?

A legújabb szkennelés megadja a szakaszát, a 【】 zárójelek közötti központ vagy repülőtér pedig azt, hogy hol van. Az `Our delivery associate is out for delivery.` azt jelenti, hogy ma kellene megérkeznie; egy sofőri indok utána azt jelenti, hogy a kísérlet sikertelen volt.

### Ki kézbesíti az iMile csomagokat az USA-ban vagy az Egyesült Királyságban?

Az iMile oldalai nem mondják meg. Az USA-ban nem sorol fel irodát vagy elérhetőséget, a brit oldala pedig csak egy cégcímet ad meg. Kérdezd az üzletet, melyik futár kézbesít, és figyeld az iMile követését a kézbesítési szkennelésekhez.

### Mit jelent az Order Submited az iMile-nál?

Az eladó létrehozta a kézbesítési megbízást, de a csomag még nincs az iMile-nál. Az elírás az iMile-é. Amint az iMile felveszi, a `Your order has been picked up.` következik.

### Megbízható az iMile?

Igen. Az iMile 2017-ben Dubaiban alapított kézbesítő vállalat, saját követési oldallal és többek között Ausztráliában, az Egyesült Királyságban, Németországban és Olaszországban működő cégekkel. Ausztráliában saját közlése szerint a The Nile webáruház számára kézbesít.

:::sources
- [iMile: Home page](https://www.imile.com/en) – 2017-ben Dubaiban alapítva, határon átnyúló kézbesítés és vám, PUDO-k, The Nile Ausztráliában
- [iMile: Track Your Shipment](https://www.imile.com/en/track) – követési oldal, „ORDER STATUS”, üres eredmény, kézbesítési igazolás nézet
- [iMile: FAQs](https://www.imile.com/en/CustomerService/FAQ) – követés, forródrót átütemezéshez, címváltoztatás, Online Bot, kézbesítési igazolás, nem működő link
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – saját utolsó mérföldes csapat, útvonalak Kínából
- [iMile: Office Locations](https://www.imile.com/en/CustomerService/OfficeLocations) – felsorolt országok, német és olasz cégek, ausztrál forródrót, e-mail és WhatsApp, nincs brit elérhetőség
- [iMile: Legal Notice (Australia)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, telefon, e-mail
- [iMile: Legal Notice (United Kingdom)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., csak bejegyzett cím
- [iMile: Customer Support](https://www.imile.com/en/CustomerService/CustomerSupport) – kapcsolatfelvételi űrlap és mezői
- [iMile: iMile Chat](https://help.imile.com/) – virtuális asszisztens és nyelvei
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € vám termékfajtánként 150 €-ig 2026. július 1. óta, 2 € uniós kezelési díj 2026. november 1. óta
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – termékfajtánként 2 € a 3 €-hoz hasonlóan, értéktől függetlenül
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – számformátumok, státuszszövegek, mit mutat a Peek
:::
