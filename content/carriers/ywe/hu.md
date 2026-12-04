---
title: YWE (YanwenExpress) követés: számok, beolvasások, kapcsolat
description: Kövesd YWE (YanwenExpress) csomagodat az Egyesült Államokban: hogyan néz ki a YWE szám, mit jelent minden beolvasás a központtól az ajtóig, és kit kérdezz.
slug: ywe-csomagkovetes
published: 2026-12-04
updated: 2026-12-04
---

A YWE (YanwenExpress, a Yanwen Express LLC üzemeltetésében) egy utolsó mérföldes kézbesítő cég az Egyesült Államokban: webáruházak, kereskedők és piacterek számára visz csomagokat a csomópontjaitól az ajtódig. Számai a YWE előtagból és 14 számjegyből állnak: illeszd be a tiédet a fenti mezőbe, vagy a YWE saját nyomkövetőjébe a [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html) oldalon.

## YWE nyomkövetési szám: hogyan néz ki

A YWE számai YWE előtagból és 14 számjegyből állnak, összesen 17 karakterből. Kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `YWE48291057364911` | YWE és 14 számjegy: egy YWE szám. |
| `YWE4829105736491` | Csak 13 számjegy: nem a YWE felépítése. Ellenőrizd, nem hiányzik-e egy számjegy; ha egyetlen futárszolgálat sem válaszol rá, a peektracker.com oldala ezt írja: „This starts like a YWE tracking number but is one character short, so it may be mistyped.” |
| `YWLAX482910573649` | YW, három betű és 12 számjegy: [Yanwen](carrier:yanwen) szám, nem YWE. |

A szóközök és a kisbetűk nem számítanak, amikor beilleszted a számot a Peekbe.

**Hol találod.** Az áruház szállítási e-mailjében vagy a rendelési oldaladon. Ha nem találod, lásd: [hogyan találod meg a nyomkövetési számodat](guide:find-tracking-number).

**Nyomkövetési link.** A YWE nyomkövetőjére mutató, `?label=` résszel és egy számmal végződő link megnyitja azt a csomagot. A teljes linket is beillesztheted a Peekbe. A YWE nyomkövetője egyszerre legfeljebb 30 számot fogad el.

## A YWE nyomkövetési státuszainak magyarázata

A YWE nyomkövetője minden beolvasást dátummal és időponttal, GMT-eltéréssel, valamint várossal és állammal listáz, a legújabbal elöl. A beolvasások angol nyelvűek. Abban a sorrendben, ahogy egy csomag megkapja őket:

| A YWE ezt írja | Mit jelent ez számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Shipping Order Created.` | A feladó megrendelte a kézbesítést a YWE-nél. A csomag még nincs a YWE-nél. | „Label created” |
| `Container picked up by YWE,LAX01 Awaiting Item.` | A YWE felvette azt a konténert, amelyben a csomagod repült. Magát a csomagot még nem olvasták be. | „In transit” |
| `Container received` | A csomópont átvette a konténert. | „In transit” |
| `Parcel received by in LAX01.` | A csomag saját első beolvasása a YWE csomópontjában. A `Parcel received by NJC01.`, „in” nélkül, ugyanaz a beolvasás egy másik csomópontban. | „In transit” |
| `Parcel departed from Facility.` | Elhagyta a csomópontot. | „In transit” |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | Egy útközbeni csomópontban, a körzetedbe kézbesítő állomás előtt. | „In transit” |
| `Parcel received by local  Facility.` | A kézbesítő állomáson, annál a depónál, amely a körzetedbe kézbesít. | „In transit” |
| `Parcel is out for delivery.` | A kézbesítő körúton. | „Out for delivery” |
| `Parcel has been delivered.(Front door)` | Kézbesítve. A zárójel megmondja, hol hagyták a csomagot. | „Delivered” |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | A kézbesítés a szögletes zárójelben lévő ok miatt meghiúsult. A csomag visszamegy a YWE raktárába, nem a feladóhoz. | „Delivery attempted” |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Ugyanez failed megfogalmazással: vissza a YWE raktárába, ahonnan a csomag újra kimehet kézbesítésre. | „Delivery attempted” |
| `Return to sender` | A csomagot visszaküldik. Még nem ért vissza a feladóhoz. | „Needs attention” |
| `Returned to sender, shipment has been received in sender warehouse.` | Visszaért a feladóhoz. | „Returned to sender” |

**Kódok, okok és helyek.** A `LAX01` és `NJC01` csomópontkódok: más csomópontokban készült beolvasások a helyükön saját kódjukat viselik. Ugyanígy a `[Restricted Address]` egy ok a sikertelen kézbesítésre, a `(Front door)` pedig egy hely, ahol a csomagot hagyják: más beolvasások más okokat és helyeket adnak meg.

**Az Alert nem mindig jelent problémát.** A YWE nyomkövetője a legutóbbi beolvasás alapján Awaiting, Transit, Delivered, Alert és Returned csoportokba sorolja a csomagokat. A `Parcel received by local  Facility.` sort, vagyis a kézbesítő állomás átvételét az Alert alá teszi, pedig normális lépés. A Peek „In transit” állapotként mutatja.

**Egyéb megfogalmazások.** A táblázatban nem szereplő beolvasás úgy jelenik meg a Peekben, ahogy a YWE írta, és a Peek ahol tudja, a szavaiból kiolvassa a szakaszát.

**Időpontok.** Minden beolvasás a csomópontja GMT-eltérésével érkezik. A Peek így olvassa az időket, és mindet az eszközöd időzónájában mutatja; a peektracker.com oldalon, valamint az iPhone és Android alkalmazásokban az előzmény a „Times are in your time zone:” sorral és az időzóna nevével végződik.

## Ki kézbesíti a YWE csomagokat

**Egyesült Államok.** A YWE maga végzi az utolsó mérföldet azon keresztül, amit az oldala „Delivery Service Partner networks nationwide” néven említ: helyi kézbesítő csapatok, amelyek az USA egész területén csatlakoznak a hálózatához, hogy csomagokat kézbesítsenek vagy vegyenek fel számára. A Peek kódjában egy YWE előzmény a YWE csomópontjától, vagy a feladónál történő felvételtől, az ajtódig fut, és nem nevez meg másik futárszolgálatot.

A YWE azt mondja, 2024-ben Los Angelesben indult, és 2026 végére az Egyesült Államok nagy részét le akarja fedni.

**Kézbesítési kísérletek és átvétel.** A YWE nem tesz közzé szabályokat a kísérletek számáról, értesítőkről vagy átvételi pontokról. Sikertelen kísérlet után a beolvasása szerint a csomag visszamegy a YWE raktárába. Ha új kézbesítésről kérdeznél, írj e-mailt a YWE-nek (alább) a nyomkövetési számmal, a teljes címeddel és az esetleges kézbesítési utasításokkal. Lásd: [meghiúsult kézbesítés](guide:missed-delivery).

**Egyesült Királyság, Írország, Kanada és Ausztrália.** A YWE nem említ az Egyesült Államokon kívüli szolgáltatást. Ha másik országba szóló csomaghoz kaptál YWE számot, kérdezd meg az eladót, melyik futárszolgálat kézbesíti ott.

**YWE és Yanwen.** A [Yanwen](carrier:yanwen) külön futárszolgálat a Peekben saját számokkal és nyomkövetővel, a YWE oldala pedig nem mondja meg, kapcsolatban állnak-e. Amikor a Yanwen nyomkövetője a YanwenExpresst nevezi meg egy csomag terjesztőjeként és YWE számot ad hozzá, a Peek a „Delivery with YWE” sort mutatja, és a YWE nyomkövetőjét is lekérdezi. Amíg a YWE-nél csak a csomag előzetes bejelentése van saját beolvasás nélkül, addig az „Announced to YWE, not received yet” szöveget mutatja. Amint a YWE legalább olyan friss beolvasást mutat, mint a Yanwen legújabbja, a Peek a YWE nyomkövetőjén követi a csomagot, és megőrzi a Yanwen beolvasásait.

## Nem érkezik meg a YWE csomag vagy elakadt a követés

**`NOT_FOUND`.** A YWE nyomkövetője ezt mutatja olyan számnál, amelyhez nincs beolvasása, és felsorolja a lehetséges okokat: a csomagot még nem vették át vagy olvasták be, a szám hibás, vagy olyan régen adták fel, hogy a nyomkövetés már eltűnt. A Peek „Waiting for YWE” üzenetet mutat, és tovább ellenőrzi. Ellenőrizd a számot az eladó üzenete alapján: YWE és 14 számjegy. Ha néhány nap után sem érkezik semmi, kérdezd meg az eladót, feladta-e a csomagot.

**Elakadt a `Shipping Order Created.` állapotnál.** A YWE-nél a kézbesítés adatai vannak meg, nem a csomag. A YWE először akkor olvassa be a csomagot, amikor felveszi a feladótól, vagy amikor átveszi amerikai csomópontjában, ezért kérdezd meg az eladót, hol van most és mikor adták fel. Ha Kínából küldték, lásd: [csomag követése Kínából](guide:tracking-from-china).

**Elakadt a `Container picked up by YWE,LAX01 Awaiting Item.` állapotnál.** A konténer már a YWE-nél van, de a csomagodat még nem olvasták ki belőle.

**`Parcel delivery abnormal` vagy `Parcel delivery failed`.** A kézbesítés a szögletes zárójelben lévő ok miatt meghiúsult, és a csomag visszamegy a YWE raktárába. Írj e-mailt a YWE-nek a számmal, a teljes címeddel és az esetleges kézbesítési utasításokkal, és szólj az eladónak.

**`Return to sender`.** A csomag úton van visszafelé. Amint megjelenik a `Returned to sender, shipment has been received in sender warehouse.`, visszaért a feladóhoz. Kérj visszatérítést vagy új csomagot az eladótól. Lásd: [visszaküldve a feladónak](guide:returned-to-sender).

**Kézbesítve, de semmi sem érkezett.** A kézbesítési beolvasás zárójele, például `(Front door)`, megmondja, hol hagyták. Kézbesített csomagnál a YWE nyomkövetőjén van egy „view receipt” link: add meg a ZIP-kódodat a „Recipient's postal code” mezőben, hogy lásd a kézbesítési fotókat, ha vannak. Ezután írj e-mailt a YWE-nek, és szólj az eladónak. Lásd: [kézbesítve, de nem kaptam meg](guide:delivered-not-received).

**Elveszett.** A YWE fiókjai csak vállalkozásoknak szólnak, így a kézbesítést megrendelő cég a YWE ügyfele, nem te. Kérj visszatérítést vagy új csomagot az eladótól vagy a piactértől. A YWE oldala nem ad meg kárigény-folyamatot címzetteknek. Lásd: [elveszett csomagok](guide:lost-parcel), és bővebben: [miért áll le a nyomkövetés frissítése](guide:tracking-not-updating).

## YWE telefonszám és ügyfélszolgálat

A 2026. november 10-i állapot szerint a YWE angol nyelvű oldala az alábbiakat közli:

- **E-mail**: minden oldal láblécében lévő cím. Rákattintva látszik, mit kell küldeni: a kérdésedet, a nyomkövetési számot, az e-mail szövegében pedig a teljes címedet, az esetleges kézbesítési utasításokat, a telefonszámodat és e-mail-címedet, valamint azt, hogy mit kérsz.
- **Telefon**: nincs. A Customer support oldal a „Calling us for further enquiries” szöveget mutatja, de telefonszámot és nyitvatartási időt nem.
- **GYIK**: a Customer support oldalon, inkább kézbesítő partnereknek írva, mint csomagra váró címzetteknek.

A rendelésedről az eladót kérdezd. Magáról a kézbesítésről írj e-mailt a YWE-nek.

## YWE csomag követése a Peekkel

A [Peek](/) a formája alapján ismeri fel a YWE számot — YWE és 14 számjegy, amelyet a katalógusában egyetlen más futárszolgálat sem használ —, és ez alapján kérdezi le a YWE nyomkövetőjét. A YWE nyomkövetőjére mutató link is működik. Nincs szükség fiókra, irányítószámra vagy telefonszámra.

A Peek megjeleníti a státuszt, minden beolvasást várossal, állammal és országgal, valamint a kézbesítés időpontját. Az ismétlődő beolvasások kimaradnak. Ha egy kézbesítési beolvasás megnevezi, ki vette át a csomagot, a név számodra benne marad; a megosztott link a kézbesítést a név nélkül mutatja.

A YWE nyomkövetője szállítás közben várható kézbesítési dátumot, a sofőr pozícióját mutató térképet és kézbesítési fotókat is mutathat. A Peek ezeket kihagyja, valamint a beolvasási hely utcasorait is. Nem mutat várható kézbesítési dátumot.

A YWE nyomkövetője nem nevez meg más futárszolgálatot, így YWE számával hozzáadott csomagnál a Peek nem mutat „Delivery with” sort, és a kézbesítésig a YWE nyomkövetőjénél marad. Ha a YWE nyomkövetője nem érhető el, a Peek közben nyomkövető szolgáltatásokat kérdez.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőriz, és akár 2 percenként helyi idő szerint reggel 6:00-tól azon a napon, amikor a csomag kézbesítésre indul, amíg a YWE saját nyomkövetése válaszol (csak nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként és aznap akár 15 percenként); egyébként óránként. Két hír nélküli nap után (12 óra, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, és 6 óránként, miután hét nap telt el új hír nélkül „Label created” állapotban. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíteni tud minden beolvasásról, csak a fontos lépésekről (kézbesítés, felvétel, vám, sikertelen kísérletek és visszaküldések) vagy a „Delivery only” beállítással. Nem tud helyetted kapcsolatba lépni a YWE-vel vagy az eladóval.

## Kérdések a YWE követéséről

### Mi az a YWE (YanwenExpress)?

Egy utolsó mérföldes kézbesítő cég az Egyesült Államokban, a Yanwen Express LLC üzemeltetésében. Webáruházak, kereskedők és piacterek számára kézbesít csomagokat helyi kézbesítő csapatok hálózatán keresztül, és azt mondja, 2024-ben Los Angelesben indult.

### A YWE ugyanaz, mint a Yanwen?

A Peek két külön futárszolgálatként kezeli őket: a Yanwen saját számokkal és nyomkövetővel rendelkezik, a YWE oldala pedig nem mondja meg, kapcsolatban állnak-e. Amikor a Yanwen nyomkövetője a YanwenExpresst nevezi meg egy csomag terjesztőjeként és YWE számot ad hozzá, a Peek azt a számot a YWE nyomkövetőjén is követi.

### Hol tudok követni egy YWE csomagot?

A fenti mezőben, vagy a YWE nyomkövetőjén a yanwenexpress.com oldalon, amely egyszerre legfeljebb 30 számot fogad el. Használd a teljes számot: YWE és 14 számjegy.

### Mit jelent a „Container picked up by YWE”?

A YWE felvette azt a konténert, amelyben a csomagod repült. A vessző utáni kód, például a LAX01, a csomópontot nevezi meg. A csomag saját beolvasása, a `Parcel received by in LAX01.`, később érkezik. A Peek mindkettőnél „In transit” állapotot mutat.

### Kihez forduljak eltűnt YWE csomag esetén?

Először az eladóhoz: ő rendelte meg a kézbesítést a YWE-nél. A YWE e-mailben fogad kérdéseket a weboldala láblécében szereplő címen, a nyomkövetési számmal együtt. Telefonszámot nem tüntet fel.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – utolsó mérföldes kézbesítés az Egyesült Államokban Delivery Service Partner hálózatokon keresztül, 30 szám egyszerre, e-mail a láblécben és mit kell küldeni
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles 2024-ben, az Egyesült Államok nagy része 2026 végére
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – beolvasások GMT-eltéréssel, város és állam, Awaiting, Transit, Delivered, Alert és Returned kategóriák, NOT_FOUND és lehetséges okai, kézbesítési ablak, sofőr térképe, „view receipt” a címzett irányítószámával, 30 szám
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – telefonszám és nyitvatartás nincs feltüntetve, GYIK kézbesítő partnereknek
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – a hálózathoz csatlakozó kézbesítő csapatok az Egyesült Államokban
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, fiókok kizárólag vállalkozásoknak
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nevek, YWE szám formátuma, nyomkövető és linkje, beolvasási szövegek és szakaszaik, csomópontkódok, okok és helyek, Alert besorolás, GMT-eltérések, helyek és nevek, amelyeket a Peek megőriz vagy elhagy, mit hagy ki a Peek, nincs más futár a YWE előzményeiben, átadás a Yanwentől, amikor a YanwenExpresst nevezi meg
:::
