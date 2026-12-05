---
title: SpeedX csomagkövetés: státuszok, kézbesítés és kapcsolat
description: Kövesd SpeedX csomagodat az USA-ban: hogyan néz ki egy SPX követési szám, mit jelentenek a SpeedX státuszok, kézbesítési kísérletek, fotók és ügyfélszolgálat.
slug: speedx-csomagkovetes
published: 2026-12-04
updated: 2026-12-04
---

A SpeedX (Speed Xpress Inc., New Hyde Park, New York) utolsó mérföldes kézbesítő vállalat, amely online rendeléseket visz házhoz az Egyesült Államokban. Kövess egy csomagot a [tracking.speedx.io](https://tracking.speedx.io/) oldalon, vagy illeszd be a számát a fenti mezőbe. A szám abból a webáruházból származik, ahol rendeltél: a SpeedX a webáruház számára készíti el a címkét, így a webáruháznál hamarabb megvan a szám, mint hogy a csomag a SpeedX-hez kerülne.

## SpeedX követési szám: formátum és hol találod meg

A SpeedX szerint minden száma az `SPX` előtaggal kezdődik. A gyakorlatban ez SPX, három betű, majd 12 vagy 18 számjegy. A formák kitalált karakterekkel:

| Forma (kitalált) | Mi ez |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 betű és 12 számjegy (18 karakter) |
| `SPXLGA482910573649182736` | SPX, 3 betű és 18 számjegy (24 karakter) |

A Peek figyelmen kívül hagyja a kisbetűket és a szóközöket.

**Hol található.** Keresd a webáruház szállítási e-mailjében vagy a rendelési oldaladon. Ha nem találod, a SpeedX szerint kérdezd a kereskedőt; a [követési szám megtalálása](guide:find-tracking-number) további helyeket sorol fel. A SpeedX SMS-frissítéseket is tud küldeni, amikor a csomag kiszállítás alatt van — ezekre a weboldalán iratkozhatsz fel.

**Hasonló kinézetű számok.** Az `SPX` kizárólag számjegyekkel egyik formához sem illik. Ugyanígy nem illik az `SPXPH` számjegyekkel: az a Fülöp-szigeteki SPX Express, egy másik cég. Ha egy `SPX…` számban egy számjeggyel több vagy kevesebb van, vesd össze a webáruház e-mailjével. A SpeedX számai soha nem fedik egymást az [UniUni](carrier:uniuni), a [GOFO](carrier:gofo) vagy az [USPS](carrier:usps) számaival. Ha egy szám továbbra sem található, a SpeedX azt javasolja, ellenőrizd a kereskedővel: lehet, hogy a csomagod egy másik utolsó mérföldes cégnél van.

## Mit jelentenek a SpeedX követési státuszai

A SpeedX követési oldala csak angolul érhető el. Ezekkel a sorokkal találkozik általában egy csomag, sorrendben.

| A SpeedX státusza | Mit jelent számodra | A Peek mutatja |
| --- | --- | --- |
| `Shipping Label Created` | A webáruház létrehozta a címkét. A csomag még nincs a SpeedX-nél. | "Label created" |
| `Pickup Requested` | A webáruház megrendelte a SpeedX-től a csomag felvételét. A csomag még nincs a SpeedX-nél. | "Label created" |
| `Parcel Picked Up` | A SpeedX sofőrje felvette a csomagot a webáruháztól. | "Received by carrier" |
| `Processing at Origin Facility` | A csomag a SpeedX-nél van, és az első létesítményben válogatják. | "In transit" |
| `In transit to destination facility` | Úton a SpeedX létesítményei között. | "In transit" |
| `Processing at Transit Facility` | Válogatás alatt egy útközbeni létesítményben. | "In transit" |
| `Arrival at Destination Facility` | Megérkezett a területedet kiszolgáló létesítménybe. | "In transit" |
| `Processing at Designated Facility` | Ott válogatták szét egy sofőr útvonalához. | "In transit" |
| `Out for Delivery` | A sofőrnél van, és ma úton van hozzád. | "Out for delivery" |
| `Attempted Delivery: No access` | A sofőr nem jutott el az ajtódig: kapu, társasház, építkezés vagy rossz idő miatt. | "Delivery attempted" |
| `Delivered` | Kézbesítve. Az oldal hozzáteszi, hol hagyták, például a postázóban, plusz egy fotót. | "Delivered" |
| `Waiting for collection from Parcelshop` | A körút után a csomagot egy csomagponton (parcelshop) hagyták, ahol rád vár átvételre. | "Ready for pickup" |
| `Self picked up from Parcelshop` | A csomagot átvették a csomagpontról. | "Delivered" |
| `Parcel Void` | A SpeedX problémát jelzett a csomaggal. Kérdezd a webáruházat. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | A csomag nem volt megtalálható a válogató létesítményben. Kérdezd a webáruházat. | "Needs attention" |
| `Parcel Disposal` | A SpeedX problémát jelentett, és nem magyarázza meg. Kérdezd a webáruházat, mi következik. | "Needs attention" |

Amíg a követés csak a `Shipping Label Created` sort mutatja, a SpeedX nem kapta meg a csomagot: még a webáruháznál vagy annak raktárában van.

Egy kísérletnek más okai is lehetnek, például `Attempted Delivery:Building Closed/Weekend/Holiday` zárva lévő vállalkozásnál; a Peek ezt is "Delivery attempted" státuszként mutatja. A kísérlet alatt a SpeedX megjegyzést fűz hozzá a folytatásról: a `The package is undeliverable and schedule to redelivery` azt jelenti, hogy újra kiszállítják, a `The package is undeliverable and return to facility` pedig azt, hogy visszaviszik a létesítménybe. A Peek a megjegyzést a szöveg után jeleníti meg.

Amikor a legutóbbi esemény probléma (`Parcel Void`, `Parcel Disposal`, nem talált csomag), a SpeedX olyan kategóriába sorolja, mint a `Last Mile Intercept` vagy a `Last Mile Undelivered`. A SpeedX ezeket nyilvánosan nem magyarázza meg: kérdezd a webáruházat.

## SpeedX kézbesítés, kézbesítési kísérlet és átvétel

**Csomagok külföldről.** A SpeedX az Egyesült Államokon kívülről feladott rendeléseket is kézbesít. Határon átnyúló szolgáltatása nagy amerikai repülőtéri csomópontokon át tudja venni őket, és saját vámügynökségével elintézi az amerikai vámkezelést, mielőtt betáplálná őket kézbesítő hálózatába. A vámokról és arról, ki fizeti őket, lásd [vámon tartott csomagok](guide:customs).

**Hétvégék.** A SpeedX teljes szolgáltatási területén kézbesít szombatonként helyi idő szerint 8:00 és 20:00 között, egyes területeken pedig vasárnap is ugyanebben az időben. Nem kínál kézbesítési idősávokat, és nem küld üzenetet, amikor a sofőr a közelben van.

**Aláírás és fotó.** A legtöbb SpeedX csomaghoz nem kell aláírás; korhatáros termékeknél, például alkoholnál 21 éves vagy idősebb felnőtt aláírására lehet szükség. Ha senki sincs otthon, a sofőr otthagyja a csomagot és fotót készít. A fotó megtekintéséhez kövesd a csomagot a speedx.io oldalon, és add meg a kézbesítési ZIP-kódodat.

**Utasítások és cím.** A SpeedX a Miles nevű chatbotján keresztül fogad kézbesítési utasításokat (kapukódok, hová tegyék a csomagot, nyitvatartási idő, telefonszám) a követési számoddal. A sofőr is megkapja ezeket. A sofőrrel közvetlenül nem tudsz beszélni. A SpeedX módosítani tudja az utcát és a házszámot vagy a lakásszámot, ha időben értesül róla; másik város, állam vagy ZIP-kód esetén fordulj a kereskedőhöz.

**Sikertelen kézbesítés.** Ha kísérletet rögzítettek, és úgy gondolod, nem lett volna szabad megtörténnie, ellenőrizd a címet a webáruház oldalán, majd küldj javításokat vagy utasításokat a chaten keresztül. A SpeedX szerint a csomagot ezután 1–2 munkanapon belül újra megpróbálják kézbesíteni. A SpeedX nem teszi közzé, hány kísérletet tesz, és mennyi ideig őriz egy csomagot.

**Átvétel.** A SpeedX szerint nem vehetsz át csomagot a létesítményeiből: ki kell kézbesítenie. Egyes csomagok ennek ellenére a körút után csomagponton (parcelshop) kötnek ki: ilyenkor az előzményekben a `Waiting for collection from Parcelshop` szerepel, és ott veszed át a csomagot.

## Nem mozduló, nem kézbesített vagy elveszett SpeedX csomag

**Nem mozdul.** A SpeedX azt kéri, vedd fel a kapcsolatot a kereskedővel, ha a státusz három munkanapon át nem változott. Bővebben: [nem frissülő csomagkövetés](guide:tracking-not-updating).

**Kézbesítve, de nincs ott.** Maga a SpeedX is elmondja, hogy egy csomagot néha előbb jelölnek kézbesítettnek, mint hogy ténylegesen megérkezne, vagy váratlan helyen hagyják az ingatlan körül. Ellenőrizd a kézbesítési fotót, majd az első és hátsó tornácot, a postázót vagy postaládát, a garázst, a ház oldalát és a védett helyeket, és kérdezz meg másokat a háztartásban vagy az épületben. Szólj a SpeedX-nek a Mileson keresztül, majd lépj kapcsolatba a kereskedővel a következő lépésekért. Lásd még: [kézbesítve, de nem kaptad meg](guide:delivered-not-received).

**Elveszett, sérült vagy hibás cím.** A SpeedX nem fogad el reklamációt a címzettektől. Reklamációért, visszatérítésért vagy pótlásért fordulj a kereskedőhöz a rendelésszámoddal, a követési számoddal és az esetleges üzenetekkel; sérülés esetén a kereskedő fotókat kérhet. A SpeedX erre nem tesz közzé határidőt.

**Visszaküldések.** Kézbesítés után a visszaküldés azon a webáruházon keresztül történik, ahonnan vásároltál; a SpeedX nem gyűjt be csomagokat a címedről. Ha még nincs kézbesítve, megkérheted a Milest a kézbesítés leállítására, és a SpeedX vissza tudja küldeni a csomagot a kereskedőnek.

## SpeedX ügyfélszolgálati szám és chat

A SpeedX csatornái amerikai címzetteknek a [támogatási oldalán](https://speedx.io/customer-service-and-support/) felsoroltak szerint:

- **Chat:** Miles, a SpeedX chatbotja, minden nap 8:00 és 20:00 ET között. Nyisd meg a követést, add meg a számodat, és a chat megjelenik a képernyő alsó sarkában.
- **Telefon:** 1-949-667-6769, hétfőtől péntekig 9:00 és 21:00 EST között, hétvégén 11:00 és 20:00 EST között. Ugyanez az oldal azt is írja, hogy a SpeedX-nek nincs telefonszáma és a Milesra mutat, ezért számíts arra, hogy a chatre irányítanak.
- **E-mail:** speedxops@speedx.io.

## SpeedX csomagok követése a Peekkel

A [Peek](/) azonnal SpeedX-ként azonosítja mindkét formátumú SPX számot, vagy a számot tartalmazó tracking.speedx.io linket.

A SpeedX saját követési oldalát olvassa, és megjeleníti a státuszt, valamint minden szkennelést a városával együtt a térképen, a SpeedX által rögzített időpontban, továbbá a kézbesítés idejét és — ha a SpeedX oldala megad ilyet — a becsült kézbesítési napot. Kihagyja a kézbesítési fotót, ezért a fotóért nézd meg a SpeedX oldalát. Amíg a csomag úton van, a saját térképeden az útvonal a városodnál érhet véget; a megosztott linkek ezt nem mutatják. Amikor a SpeedX megjegyzést ad hozzá arról, hol hagyták a csomagot, a kézbesítési sor változatlanul megtartja azt; megosztott linken csak "Delivered" jelenik meg. A többi sor úgy látszik, ahogy a SpeedX írja, beleértve az `Out for Delivery` sort is. Nincs továbbadás másik futárszolgálatnak, amelyet követni kellene.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőriz, illetve akár 2 percenként helyi idő szerint reggel 6:00-tól azon a napon, amikor a SpeedX kiszállítás alá szkenneli a csomagot, amíg a SpeedX saját követője válaszol (csak követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, és aznap legfeljebb 15 percenként); egyébként óránként. Értesíteni tud, ha változik a státusz. Két hírek nélküli nap után (12 óra, amíg a csomag még "Label created" vagy "Received by carrier" státuszt mutat) a Peek óránként ellenőriz, hét hírek nélküli nap után a "Label created" státusznál pedig 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Négy új szkennelés nélküli nap után, miközben a csomag "Label created", "Received by carrier" vagy "In transit" státuszt mutat, a Peek jelzi, hogy elcsendesedett, és linket ad a SpeedX támogatási oldalára ("Get help from SpeedX"). Amíg a csomag még mindig "Label created" státuszt mutat, ez a jelzés nem jelenik meg; a Peek ehelyett ezt írja: "The sender hasn’t handed it to SpeedX yet." Ha a SpeedX oldala nem válaszol, más követőforrások ritkán tartanak SpeedX csomagokat, így addig lehet, hogy nem jelenik meg semmi új.

## Kérdések a SpeedX csomagkövetésről

### Megbízható a SpeedX csomagkövetés?

Igen. A SpeedX a Speed Xpress Inc. márkája, egy 2022-ben New Yorkban alapított utolsó mérföldes kézbesítő vállalaté, amely webáruházak számára szállít szerte az Egyesült Államokban. Az értékelők többek között Temu csomagokat említenek.

### Átvehetem magam a SpeedX csomagomat?

A SpeedX-től nem: nem engedélyezi az átvételt a létesítményeiből, így ki kell kézbesítenie a csomagot. Ha azonban a követés a `Waiting for collection from Parcelshop` sort mutatja, a csomagot a körút után csomagponton hagyták, és ott veheted át.

### Mennyi idő alatt kézbesít a SpeedX?

A SpeedX nem tesz közzé kézbesítési időt a címzettek számára. A feladóknak másnapi és kétnapos kézbesítést értékesít, és minden becsült dátum a webáruháztól érkezik, amelyről a SpeedX azt mondja, nem biztos, hogy a tényleges dátum lesz.

### Miért nem működik a SpeedX követési számom?

A SpeedX követési oldala szerint előfordulhat, hogy a feladó még nem küldte el a csomag adatait, vagy a szám hibás. A SpeedX azt javasolja, ellenőrizd a számot a kereskedővel, mert a csomag egy másik kézbesítő cégnél is lehet.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – SPX előtag, szószedet, SMS, hétvégék, aláírás, fotók, utasítások, címváltoztatások, nincs átvétel, késések, idő előtt kézbesítettnek jelölt csomagok, reklamációk, visszaküldések, telefon, e-mail, chatbot nyitvatartása
- [SpeedX: Tracking](https://tracking.speedx.io/) – státuszszövegek, megjegyzések, kategóriák, ismeretlen szám üzenete, csak angolul
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – utolsó mérföldes szolgáltató, a SpeedX által készített címkék, amerikai ZIP-kód lefedettség, másnapi és kétnapos szolgáltatások, kézbesítést igazoló fotók
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – külföldről érkező csomagok amerikai repülőtéri csomópontokon, vámügynökség, válogatás a SpeedX hálózatába
- [SpeedX: About Us](https://speedx.io/about-us/) – 2022-ben alapítva New Yorkban, amerikai városok
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., New Hyde Park-i cím
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – Temu csomagokat említő értékelők
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit olvas a Peek a SpeedX-től, mit mutat az egyes státuszokhoz, és mely számokat ismeri fel
:::
