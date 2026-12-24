---
title: 17FEIA csomagkövetés: FEI…YQ számok, státuszok és kézbesítés
description: Kövesd kínai 17FEIA (一起飞) csomagodat: 17 karakteres FEI…YQ formátum, "Awaiting carrie scan" és vámstátuszok, DPD/DHL/FedEx átadás és ügyfélszolgálat.
slug: 17feia-csomagkovetes
published: 2026-12-05
updated: 2026-12-25
---

Kövesd a 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) Kínából érkező csomagodat a 17 karakteres `FEI…YQ` szám (`FEI`, két betű, például `SZ`, tíz számjegy és `YQ`) beillesztésével a fenti mezőbe vagy a www.17feia.com oldalon. A 17FEIA sencseni vagy sanghaji raktáraiból indítja a csomagokat, elvégzi az importvámkezelést, majd átadja a kézbesítést egy helyi partnernek — amikor a nyilvántartása DPD Germany, DHL vagy FedEx partnert és partnerszámot nevez meg, a Peek automatikusan követi az átadást.

## 17FEIA követési szám: hogyan néz ki

A Peek a 17FEIA számait FEI, két betű, tíz számjegy és YQ alakban ismeri: összesen 17 karakter. Sencsenből induló küldeményeknél a FEI utáni két betű SZ. Az alábbi példák kitaláltak:

| Szám | Mi ez |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, két betű, tíz számjegy és YQ: egy 17FEIA-szám. A Peek pusztán a szám alapján megnevezi a 17FEIA-t. |
| `FEISZ482910573YQ` | Csak kilenc számjegy: nem a 17FEIA formátuma. Ellenőrizd, nem hiányzik-e egy számjegy. |
| `FEISZ4829105736AB` | A végén nem YQ, hanem két másik betű áll. A Peek pusztán a szám alapján nem nevezi meg a 17FEIA-t, de megkérdezi a 17FEIA követőjét, nála van-e a csomag. |
| `HHWKG4829105736YQ` | YQ, de elöl HHW: egy [HuaHan Logistics](carrier:huahan)-szám. |

A Peeknél a kisbetűk, szóközök és kötőjelek nem számítanak.

**Hol találod meg.** A szállítási e-mailben, a rendelési oldaladon vagy a csomagtovábbítód fiókjában, ha igénybe vettél ilyet. Különben lásd: [hogyan találd meg a követési számodat](guide:find-tracking-number). Később a 17FEIA nyilvántartása a kézbesítő fuvarozó saját számát is megadhatja a Peeknek.

## A 17FEIA követési státuszainak magyarázata

A 17FEIA nyilvántartása a legtöbb sorhoz egy rövid kínai címkét és egy szövegsort ad, a legújabbal elöl. A Peek az angol szöveget mutatja, a lépést pedig a címkéből olvassa ki. A 17FEIA saját sorai abban a sorrendben, ahogyan egy csomag általában találkozik velük:

| A 17FEIA ezt írja | Mit jelent ez neked | A Peek ezt mutatja |
| --- | --- | --- |
| `Item information received.` | A 17FEIA megkapta a csomag adatait, de magát a csomagot még nem. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Úton a 17FEIA raktára felé, ahol még nincs ott. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | A 17FEIA sencseni vagy sanghaji raktára megkapta a csomagot. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | A raktár arra vár, hogy a 17FEIA szállítást megrendelő ügyfele visszaigazolja a megrendelést. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | A megrendelés visszaigazolva. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | A csomag elhagyta a raktárt. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | A csomag exportvám-bejelentése folyik Kínában, ami rutinlépés a repülőút előtt. A vám nem tartja vissza, és nem a te országod vámhatósága. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | A járat elindult Kínából. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Közbenső megálló útközben, majd a következő járat. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Leszállt ott, ahol a csomag átesik az importvámkezelésen. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Egy vámügynök elvitte a küldeményt a raktárába vámkezelésre. Nem neked szóló kézbesítés. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Az importvám ellenőrzi. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Miután a járat leszállt a vámkezelési kikötőben, az importvám vizsgálja a küldeményt, és még nem engedte ki. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Az importvám átengedte. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Leadva a kézbesítő fuvarozó depójában. Annak a fuvarozónak az első szkennelése következik ("carrie" a követő saját írásmódja). | "In transit" |

**Két sor, amely semmin nem változtat.** A dátummal ellátott `Estimated departure date:` a repülés előtt beírt terv, nem szkennelés: a Peek kihagyja. A `Flight delayed.` (`航班延误`) a járat késését jelenti: a Peek megtartja az előző sor státuszát.

**A folyamatjelző sáv.** A 17FEIA követőoldala egy sávot is mutat a 仓库收货 (raktári átvétel) állapottól a 飞机起飞 (a gép felszállt) és 飞机落地 (a gép leszállt) lépéseken át a 成功签收 (átvéve) állapotig. A Peek nem másolja át a sávot, de a 成功签收 címkével ellátott sort "Delivered" státuszként mutatja.

**A kézbesítő fuvarozó sorai.** Az átadás után a 17FEIA követője továbbíthatja a kézbesítő fuvarozó szkenneléseit 运输途中 (úton) címkével, annak saját szavaival és helyszínével, például a DHL `The international shipment has been processed in the export parcel center` sorát. A Peek a szövegük alapján olvassa őket: egy átvétel "In transit" marad, míg a kézbesítésre kiadás vagy a kézbesítés továbblépteti a státuszt.

**Miért tűnnek összekeveredettnek az időpontok.** A kínai raktári lépések pekingi időben (UTC+8) szerepelnek, télen 8 órával London és 13 órával New York előtt. A kézbesítő fuvarozó szkennelései helyi időben vannak. A repülési és vámsorok nem neveznek meg helyet, és a 17FEIA által hozzájuk rendelt időzóna nem mindig a sajátjuk. A sorok sorrendjét kövesd.

## Ki kézbesíti a 17FEIA csomagokat

Az importvámkezelés után a 17FEIA átadja a csomagot egy fuvarozónak, amely elviszi hozzád. A [17feia.com](https://www.17feia.com/) oldalon a 17FEIA Európában leggyorsabban 7, az Egyesült Királyságban 6, az USA-ban 12 napos kézbesítést hirdet.

**Mit mutat a Peek kódja.** A Peek három nevet ismer, amelyet a 17FEIA a partnereinek ad: DPD-DE a [DPD Germany](carrier:dpd-de), DE-DHL a németországi [DHL](carrier:dhl) és FEDEX-GROUND a [FedEx](carrier:fedex) jelölésére. Öt célországot olvas ki a 17FEIA nyilvántartásából: Németországot, Franciaországot, Hollandiát, Lengyelországot és az Egyesült Államokat. A Peek kódjában szereplő egyik előzmény szerint a németországi DHL átvesz egy Franciaországba tartó csomagot, hogy átadja az ott kézbesítő cégnek.

**Sikertelen kézbesítés.** A kísérletek és az átvétel a kézbesítő fuvarozó szabályait követik: kérdezz rá nála a saját számával. Lásd: [sikertelen kézbesítés](guide:missed-delivery).

**Vám az EU-ban.** Az EU-n kívülről online vásárolt árukra 2026. július 1. óta tételenként €3 vám vonatkozik a legfeljebb €150 értékű csomagokra, 2026. november 1. óta pedig értéktől függetlenül tételenként €2 uniós kezelési díj. Egy tétel az azonos vámtarifaszámú, leírású és ahol szükséges, származású árukat jelenti. A Peek nem tudta ellenőrizni, hogyan számítják fel ezeket egy 17FEIA-csomagra: kérdezd meg az eladót vagy a csomagtovábbítódat, tartalmazta-e őket a fizetett ár. Máshol az országodtól függ, mit kell fizetned. Amíg az importvám vizsgálja a küldeményt és nem engedte ki, a 17FEIA nyilvántartásában a `Customs inspection in Progress, Release Pending.` sor látható. Lásd: [vámon lévő csomagok](guide:customs), és mielőtt SMS vagy e-mail nyomán fizetnél, olvasd el a [csaló kézbesítési SMS-ek](guide:delivery-scam-texts) oldalt.

## A 17FEIA csomag nem frissül, elveszett vagy visszaküldték

A 17FEIA annak dolgozik, aki megrendelte a szállítást: az eladónak vagy az általad használt csomagtovábbítónak. Késő, elveszett, sérült vagy visszaküldött csomag esetén először velük vedd fel a kapcsolatot.

**A szám nem található.** Ismeretlen számra a 17FEIA követője nem mutat előrehaladást. A csomagnál "Waiting for 17FEIA" jelenik meg, és a Peek tovább ellenőrzi. Ha a 17FEIA két nap múlva sem ismeri a számot, és semmi más sem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Ellenőrizd a számot a szállítási üzenet alapján: FEI, két betű, tíz számjegy, YQ.

**Elakadt a `The order has information pending customer confirmation.` soron.** Ha csomagtovábbítót használtál, nézd meg ott a fiókodat vagy az üzeneteidet. Különben kérdezd meg az eladót.

**Csend a repülés után.** A `Flight has departed.` után napokig nem biztos, hogy érkezik új sor. Négy nap új sor nélkül eltelte után a Peek az adott sor napjával jelöli meg a csomagot ("No tracking update since Mon 12 Oct"). Lásd: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating) és [Kínából érkező csomagok követése](guide:tracking-from-china).

**Kézbesítve, de nem érkezett meg semmi.** Nézz körül az otthonod környékén és kérdezd meg a szomszédokat, majd a kézbesítő fuvarozót és az eladót. Lásd: [kézbesített, de meg nem érkezett csomag](guide:delivered-not-received).

**Elveszett vagy visszaküldték.** Kérj visszatérítést vagy új csomagot az eladótól vagy a csomagtovábbítótól. Lásd: [elveszett csomagok](guide:lost-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

## 17FEIA kapcsolat és ügyfélszolgálat

A [17feia.com](https://www.17feia.com/) oldalon a 17FEIA (2026. december 23-án) ezeket adja meg: telefon `400-880-9976` (kínai ügyfélszolgálati szám), e-mail `info@17feia.com`, sanghaji iroda: `上海市闵行区中春路7001号明谷科技园G栋7层`. A rendeléseddel kapcsolatban az eladót vagy a szállítást megrendelő csomagtovábbítót kérdezd: ők a 17FEIA ügyfelei. A kézbesítésről a kézbesítő fuvarozót kérdezd.

## 17FEIA csomag követése a Peekkel

A [Peek](/) azonnal felismeri a 17FEIA-t egy FEI…YQ számról ("Detected carrier"): a Peek által követett egyetlen más fuvarozó sem használja ezt a formátumot. A 17FEIA követőoldalára mutató link is működik, amelyben a szám az `orderNumber=` után áll. Irányítószám és fiók sem kell.

Minden más számot, például a kézbesítő fuvarozóét, nyugodtan illessz be: a Peek több mint 5 500 fuvarozót követ. Amikor a forma több fuvarozóhoz is illik, de egyikhez sem biztosan, a Peek a "Checking tracking services…" feliratot mutatja, miközben körbekérdez; amikor egyikhez sem illik, a Peek a hozzáadás után keresi ki. Ha magad akarod beállítani a fuvarozót, koppints a "Change" gombra és keress rá a 17FEIA, Feia vagy 一起飞 névre, vagy használd a "Change carrier" lehetőséget egy már hozzáadott csomagnál. A Peek csak FEI, két betű, tíz számjegy és két betű felépítésű számokról kérdezi a 17FEIA-t: más szám esetén a sor szerint a 17FEIA "doesn’t issue numbers like this one".

A Peek megjeleníti a státuszt, minden sort a 17FEIA angolján a helyszínével együtt, ahol megadja, valamint a célországot. A raktári lépéseket pekingi időben, a kézbesítő fuvarozó szkenneléseit pedig azok helyének helyi idejében olvassa be, és az eszközöd időzónájában mutatja az időpontokat. A repülési és vámsorok nem neveznek meg helyet, így a Peek a körülöttük lévő sorok óráját veszi át: pekingi időt addig, amíg egy sor a járat megérkezését nem jelzi, azután a kézbesítő fuvarozó óráját, ha a 17FEIA továbbítja a szkenneléseit, egyébként a te országod óráját. Ezek az időpontok néhány órát eltérhetnek. A Peek elhagyja a folyamatjelző sávot, a feladási országot, az irányítószámokat és a súlyt. A 17FEIA nem ad meg várható kézbesítési dátumot, szolgáltatásnevet, feladói vagy címzetti adatokat és kézbesítési igazolást.

Amikor a 17FEIA DPD Germany, DHL vagy FedEx fuvarozót nevez meg annak formátumú számával, a csomagkártya ezt jelzi (például "Delivery with DPD Germany"), és a 17FEIA száma után feltünteti azt a számot. Amíg annak a fuvarozónak csak a csomag előzetes bejelentése van meg saját szkennelés nélkül, a kártya ehelyett az "Announced to …, not received yet" szöveget mutatja. Amint az a fuvarozó a 17FEIA legfrissebb szkennelésénél legalább olyan friss szkennelést mutat, a Peek ott követi tovább a csomagot, és megőrzi a 17FEIA előzményeit. Ha a 17FEIA követője nem elérhető, a Peek ehelyett követőszolgáltatásokat kérdez meg, és az ő előzményeiket mutatja, az ő szavaikkal.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként, a csomag kézbesítésre kiadásának napján helyi idő szerint reggel 6:00 órától pedig akár 2 percenként ellenőriz, amíg a 17FEIA saját követője válaszol (kizárólag követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Két hírek nélküli nap után (12 óra, amíg a csomag még "Label created" vagy "Received by carrier" állapotot mutat) a Peek óránként ellenőriz, hét hírek nélküli nap után pedig "Label created" állapotban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést küldhet az "Every scan", "Important steps" vagy "Delivery only" beállítással; az "Important steps" tartalmazza a vámkezelési kikötő vámját, de a kínai exportbejelentést nem. A Peek nem tud helyetted kapcsolatba lépni a 17FEIA-val, az eladóval vagy a csomagtovábbítóddal.

## Kérdések a 17FEIA csomagkövetésről

### Mi a 17FEIA (一起飞)?

A 17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) egy kínai határokon átnyúló logisztikai cég, amely sencseni vagy sanghaji raktáraiban fogadja a csomagokat, repülővel vagy kamionnal külföldre küldi őket, majd az importvámkezelés után átadja egy helyi fuvarozónak. Fuvarlevelei 17 karakteresek: `FEI`, két betű, tíz számjegy és `YQ`.

### Hol tudok követni egy FEI…YQ számot?

Illeszd be a teljes 17 karakteres `FEI…YQ` számot (vagy egy `orderNumber=` paramétert tartalmazó `17feia.com` linket) a fenti mezőbe a Peekben, amely azonnal felismeri a 17FEIA-t, vagy keresd ki közvetlenül a www.17feia.com oldalon.

### Mit jelent az "Arrived at delivery hub，Awaiting carrie scan." a 17FEIA követésében?

Az importvámkezelés lezárult, és a 17FEIA leadta a csomagot a helyi kézbesítő fuvarozó depójában ("carrie" a 17FEIA írásmódja), ahol annak első szkennelésére vár. Amint a helyi fuvarozó beszkenneli, a saját követője gyorsabban frissülhet, mint a 17FEIA-é.

### Ki kézbesíti a 17FEIA csomagokat a vám után?

Az a helyi fuvarozó, amelynek a 17FEIA az importvámkezelés után átadja a csomagot. A Peek kódja felismeri a DPD Germany (`DPD-DE`), a németországi DHL (`DE-DHL`) és a FedEx (`FEDEX-GROUND`) részére történő átadásokat, ha a 17FEIA nyilvántartása tartalmazza ezt a fuvarozót és számot; különben kérdezd meg az eladót vagy a csomagtovábbítót.

### Kihez forduljak, ha elakadt vagy eltűnt a 17FEIA csomagom?

Fordulj az eladóhoz vagy a szállítást megrendelő csomagtovábbítóhoz: ők a 17FEIA ügyfelei (a weboldalán a `400-880-9976` telefonszám és az `info@17feia.com` e-mail-cím szerepel). Miután egy helyi fuvarozó beszkennelte a csomagot, a kézbesítésről náluk érdeklődj.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tételenként €3 vám €150 értékig 2026. július 1. óta, €2 uniós kezelési díj 2026. november 1. óta
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – tételenként €2 értéktől függetlenül, mi számít tételnek
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nevek, számformátum és sencseni indulások, követő és link, címkék, sorok és lépések (a vámvizsgálatot is beleértve), folyamatjelző sáv, raktárak, órák, partnerek, célországok, mit olvas be a Peek, az átadás
:::
