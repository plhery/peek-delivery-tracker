---
title: J&T Express Australia nyomkövetés: JTAU számok és állapotok
description: Kövesd J&T Express Australia csomagodat: milyen egy JTAU szám, mit jelent minden állapot, és mit tegyél késés, eltűnés vagy elmaradt kézbesítés esetén.
slug: jt-express-australia-csomagkovetes
published: 2026-12-04
updated: 2026-12-25
---

A J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) a Délkelet-Ázsiában és Kínában működő J&T Express csomagküldő csoport ausztrál ága. Ausztráliában kézbesít csomagokat e-kereskedelmi platformok, márkák és kereskedők számára, beleértve a külföldről érkező rendeléseket a vámkezelés után. Ha az üzlet a J&T-vel küldte a rendelésedet, a nyomkövetési szám `JTAU` előtaggal kezdődik: illeszd be a fenti mezőbe, vagy keresd le a [J&T saját nyomkövetőjén](https://www.jtexpress.au/tracking). A szám a rendelést feladó üzletnél található, a szállítási e-mailben vagy a rendelési oldaladon.

## J&T Express Australia nyomkövetési szám: hogyan néz ki

A J&T nyomkövetési számnak (tracking number) vagy fuvarlevélszámnak (waybill number) nevezi. Egy ausztrál J&T fuvarlevélszám `JTAU` előtagból és 12 számjegyből áll, összesen 16 karakter, és a Peek nem ismer hozzá más formátumot. Kitalált számjegyekkel:

| Szám (kitalált) | Mi ez |
| --- | --- |
| `JTAU482910573649` | `JTAU` és 12 számjegy: J&T Express Australia csomag. A Peek azonnal felismeri a J&T Express Australiát. |
| `JTAU48291057364` | Egy számjeggyel rövidebb. Nem a J&T Express Australia formátuma, és a Peek nem ismer fel futárszolgálatot: ellenőrizd, nem hiányzik-e egy számjegy. Ha egyetlen szolgáltató sem válaszol rá, a peektracker.com ezt írja ki: "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` és 12 számjegy: [J&T Express UK](carrier:j-and-t-uk), nem az ausztrál hálózat. |
| `JTDE482910573649` | `JTDE` és 12 számjegy: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` és 12 számjegy: [J&T Express Middle East](carrier:j-and-t-middle-east) Szaúd-Arábiában, az Egyesült Arab Emírségekben és Kuvaitban. |
| `JT4829105736491` | `JT` és 13 számjegy: a J&T délkelet-ázsiai és kínai hálózatai ([J&T Express China](carrier:j-and-t-cn)). |

A J&T más országokban működő hálózatainak saját nyomkövetőjük és saját számaik vannak: csak a `JTAU` tartozik az ausztrál hálózathoz. A szóközök, kötőjelek és kisbetűk a Peekben nem számítanak: a `jtau 4829 1057 3649` ugyanúgy működik, mint az első sor. A Peek katalógusa J&T Express (AU), J&T Express AU, J&T Australia és JT Express Australia néven is ismeri a futárszolgálatot.

**Hol találod meg.** Az üzlet szállítási e-mailjében, az üzlet vagy piactér rendelési oldalán, illetve a kézbesítésről szóló üzenetekben. A J&T a nevedet, címedet és elérhetőségeidet a feladótól vagy a piactértől kapja, ahol rendeltél, ezért ha nem találod a számot, kérdezd az üzletet, vagy nézd meg, [hogyan találod meg a nyomkövetési számot](guide:find-tracking-number).

**Keresés.** A J&T nyomkövetője `No tracking records yet` üzenetet ír ki az ismeretlen számokra. Ha a Peek továbbra is a "Waiting for J&T Express Australia" állapotot mutatja, ellenőrizd mind a 16 karaktert az üzlet e-mailje alapján, majd kérdezd meg az üzletet.

## J&T Express Australia nyomkövetési állapotok magyarázata

A J&T nyomkövetője minden beolvasáshoz időpontot és egy mondatot ad meg, depó vagy település nélkül. A Peek angolul kéri le a mondatokat. Ezek azok a sorok, amelyeket a Peek kódja valós J&T Express Australia csomagokon látott, a csomag útjának sorrendjében:

| J&T állapot | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | A külföldről érkezett csomag átment a vámon, és a J&T átvette a vámügynöktől. A J&T első beolvasása importcsomagnál. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | A J&T átvette a csomagot, és előkészíti szállításra. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Megérkezett egy J&T központba, készen áll a következő szakaszra. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Elindult egy J&T központból a következő állomás felé. | "In transit" |
| `Your parcel is out for delivery.` | Úton van hozzád kézbesítésre. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | A futár zárva találta az épületet, a J&T újra megpróbálja. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | A kézbesítés meghiúsult, mert a cím hibásnak tűnik, és a J&T javított címet kér. | "Delivery attempted" |
| `Your parcel has been delivered.` | Kézbesítve. | "Delivered" |

A `The parcel has been picked up from customs clearance.` úgy hangzik, mint egy vámfeltartóztatás, pedig az ellenkezőjét jelenti: a vámkezelés kész, és a csomag a J&T-nél van. További tudnivalók külföldi csomagokról a [vámkezelés](guide:customs) útmutatóban.

A táblázaton kívüli mondatokra a Peek minden futárszolgálatnál használt szabályai vonatkoznak; ha a Peek nem ismer fel egy mondatot, úgy jeleníti meg, ahogy a J&T írta, és az "In transit" állapotba sorolja, kivéve ha a csomag már kézbesítés alatt van vagy azon túl – ekkor a korábbi állapot marad.

A J&T nyomkövetőjén egyes mondatok a J&T ügyfélszolgálati telefonszámával vagy hívásra való felszólítással zárulnak. A Peek ezt elhagyja. Kihagyja a szögletes zárójelben lévő részeket, a telefonszámokat, valamint a futárok, sofőrök és feladók nevét is. Aki hozzáadta a csomagot, látja, ki írta alá, vette át vagy gyűjtötte be; a megosztott link név nélkül, "Delivered" állapotként mutatja a kézbesítést. Mivel a beolvasások nem neveznek meg helyszínt, sem a J&T nyomkövetője, sem a Peek nem tudja megmondani, melyik államban vagy depóban van a csomag.

## J&T Express Australia kézbesítés és kézbesítési igazolás

A J&T Ausztrália-szerte kézbesítési partnereket toboroz, vagyis olyan cégeket, amelyek az utolsó mérföldes kiszállítást és felvételt végzik. A Peek kódja mögötti valós csomagokon a J&T futárja viszi ki a csomagot, majd vagy kézbesíti, vagy jelzi a sikertelenség okát. A Peek kódja nem mutat átadást másik futárszolgálatnak: a J&T nyomkövetője az ajtódig követi a csomagot.

**Külföldi vonalakról érkező csomagok.** A tengerentúlról csomagokat szállító vonalak Ausztráliában átadhatják őket a J&T-nek. A kínai logisztikai cég, a [Yanwen](carrier:yanwen), az érkezési kikötőben tételekben adja át a csomagjait, és a Yanwen saját nyomkövetése ezután átveszi a J&T mondatait, részben a végükön lévő J&T ügyfélszolgálati telefonszámmal. Ha a rendelésed Yanwen-számmal érkezett, kövesd tovább azt a számot: a Peek a telefonszám nélkül mutatja a J&T beolvasásait a történetben, és a J&T felvételét "In transit" állapotként jelzi, mivel a csomag már régóta a Yanwennél volt.

**Kézbesítés alatt.** A `Your parcel is out for delivery.` azt jelenti, hogy a csomag kézbesítési körúton van. A J&T nyomkövetője nem ad meg kézbesítési idősávot vagy várható napot, ezért a Peek sem tud ilyet mutatni.

**Zárt épület.** A `The building was closed when we arrived. We'll try again.` azt jelenti, hogy a J&T máskor újra kihozza a csomagot. Ahol a Peek kódja ezt valós csomagon látta, közvetlenül a kézbesítésre indulás után jelent meg, majd a csomag ismét elindult a tranzitközpontból. Ha az épület napközben gyakran zárva van, kérdezd meg az üzlettől, megadhatsz-e másik kézbesítési címet.

**Címhiba.** A `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` üzenet után ellenőrizd a rendelésen szereplő címet. Ha hiányzik valami, például lakásszám vagy irányítószám, azonnal szólj az üzletnek: az üzlet az általad megadott címmel rendelte meg a szállítást. Lásd a [kézbesítési cím módosítása](guide:change-delivery-address) és a [meghiúsult kézbesítés](guide:missed-delivery) útmutatókat.

**Kísérletek, biztonságos helyek és átvételi pontok.** A J&T a weboldalán nem közli, hányszor próbálja meg a kézbesítést, hagy-e csomagot biztonságos helyen, vagy meddig őrzi a kézbesíthetetlen csomagot. A Peek kódja által ismert J&T Express Australia sorok egyike sem küld csomagot átvételi pontra vagy csomagautomatába. Kérdezd az üzletet, vagy nézd meg a kézbesítési üzeneteidet.

**Kézbesítési igazolás.** A J&T adatvédelmi tájékoztatója leírja, mi történik az ajtódnál:

- A sofőr minden kézbesítést vagy kézbesítési kísérletet rögzít a J&T alkalmazásában. A bejegyzés tartalmazhat fotókat a csomagról ott, ahol hagyták, a dátumot és időpontot, a sofőr eszközének helyadatait, szükség esetén aláírást és kézbesítési megjegyzéseket.
- A J&T arra utasítja a sofőröket, hogy fotózzák le a csomagot az átadás helyén, lehetőség szerint kihagyva a képből az embereket, a rendszámokat és az otthonok belsejét.
- A kézbesítési igazolást SMS-ben vagy más elektronikus értesítésben érkező linkként kapod meg. Bárki megnyithatja, akinek megvan a link, és nem szerepel rajta a sofőr neve.
- Ha nem szeretnéd, hogy fotó készüljön, a J&T szerint a dataprotection@jtexpress.au adatvédelmi elérhetőségen adj meg kézbesítési utasítást.

## A J&T csomag nem mozog, eltűnt vagy kézbesített, de nem érkezett meg

Az üzlet választotta a J&T-t, így online rendelésnél az üzlet az első kapcsolatod.

**Nincsenek új beolvasások.** Ha egy "Received by carrier" vagy "In transit" állapotú csomagnál négy napig nincs új sor, a Peek jelölést tesz rá a legutóbbi sor napjával ("No tracking update since Mon 12 Oct") és egy "Get help from J&T Express Australia" linket jelenít meg. Ha ezután sem mozdul, a nyomkövetési számmal keresd az üzletet vagy a J&T ügyfélszolgálatát (lent). Bővebben a [nem frissülő nyomkövetés](guide:tracking-not-updating) útmutatóban.

**Még nincs nyomkövetés.** A J&T nyomkövetője számára még ismeretlen szám "Waiting for J&T Express Australia" állapotban jelenik meg. Az üzletek gyakran azelőtt hozzák létre a számot, hogy átadnák a csomagot. Ha a J&T két nap múlva sem ismeri a számot, és más sem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Peek-fiókban a Peek a számot ezután már csak a hozzáadás után 3 és 7 nappal ellenőrzi újra, 14 nap után pedig egyáltalán nem, hacsak valaki nem frissíti kézzel a csomagot, vagy nem nyitja meg a linkjét. Ellenőrizd a számot az üzletnél, és kérdezd meg, valóban feladták-e a csomagot.

**Kézbesítve, de nincs ott.** Nyisd meg a kézbesítési igazolás linkjét a J&T SMS-ében, és nézd meg a fotón látható helyet, majd az ajtód környékét; kérdezd meg a háztartás tagjait és a szomszédokat is. Még mindig hiányzik? Szólj a nyomkövetési számmal az üzletnek és a J&T-nek: a J&T adatvédelmi tájékoztatója szerint ezeket a feljegyzéseket használja az eltűnt, sérült és rossz helyre kézbesített csomagok kivizsgálásához. Kérj az üzlettől visszatérítést vagy új csomagot. Lásd még a [kézbesített, de meg nem kapott csomag](guide:delivered-not-received) útmutatót.

**Elveszett vagy sérült.** A J&T oldala nem ír le kárigény-folyamatot címzettek számára. A kézbesítési igazolást az üzlet vagy a piactér is megkapja, ezért tőle kérj visszatérítést vagy cserét a nyomkövetési számmal. Lásd az [elveszett csomagok](guide:lost-parcel) és a [sérült csomagok](guide:damaged-parcel) útmutatókat.

## J&T Express Australia ügyfélszolgálat és elérhetőségek

A [J&T kapcsolati oldala](https://www.jtexpress.au/contact) alapján:

- **Telefon:** 13 18 18, nyitvatartás 08:00 és 20:00 között. Az oldal nem nevez meg napokat.
- **E-mail:** service@jtexpress.au.

Az oldal másik címe cégeknek szól (business@jtexpress.au). A J&T adatvédelmi tájékoztatója szerint a telefonközpont és az ügyfélszolgálati partnerek Malajziában és a Fülöp-szigeteken találhatók.

Online rendelésnél az üzletnek is szólj: az üzlet rendelte meg a szállítást a J&T-nél. Piactéri rendelésnél használd a rendelés oldalán lévő súgót. Megállt csomagnál a Peek "Get help from J&T Express Australia" linkje a J&T kapcsolati oldalát nyitja meg.

A J&T kézbesítés után SMS-ben küldhet linket a kézbesítési igazoláshoz, így egy J&T csomagról szóló SMS nem feltétlenül hamis. Ha viszont fizetést vagy személyes adatokat kér, ellenőrizd a [csaló kézbesítési SMS-ek](guide:delivery-scam-texts) útmutató alapján, mielőtt bármire koppintanál.

## J&T Express Australia csomagok követése a Peekkel

A [Peek](/) egy `JTAU` számból azonnal felismeri a J&T Express Australiát ("Detected carrier"), akár szóközökkel vagy nélkülük, kis- vagy nagybetűvel írod be, és pusztán a számmal kérdezi le a J&T saját nyomkövetőjét: irányítószám és fiók nélkül. Egy `?q=` paraméterrel és a számmal ellátott www.jtexpress.au/tracking link is működik; ha másféle szám szerepel benne, a Peek úgy olvassa be, mintha magában illesztetted volna be. Ha nem `JTAU` számod van, akkor is illeszd be: a Peek több mint 5 500 futárszolgálatot követ. Egy 13 számjegyű `JT` szám a J&T délkelet-ázsiai és kínai hálózataihoz illik: a Peek a J&T Express Chinát és nyomkövető szolgáltatásokat kérdez le ("Checking tracking services…"). Ha más formátumnál a "Change" segítségével kiválasztod a J&T Express Australiát, az nem segít: a Peek közli, hogy "doesn’t issue numbers like this one".

A Peek mutatja az állapotot, minden beolvasást pontos idővel és a kézbesítés idejét. A J&T minden beolvasáshoz pontos időpontot ad, ezért a Peek az eszközöd időzónájában jeleníti meg; a peektracker.com oldalon, valamint az iPhone és Android alkalmazásokban a történet a "Times are in your time zone:" szöveggel és az időzóna nevével zárul. A beolvasások a J&T angol nyelvű szövegével érkeznek. A J&T nem ad meg helyszínt, várható kézbesítési napot vagy súlyt, így a Peek nem jelenít meg térképet. A Peek a J&T kézbesítési igazolását sem mutatja: a fotóhoz nyisd meg a J&T SMS-ében kapott linket. A J&T nyomkövetője irodai elérhetőségeket is kiírhat; a Peek ezeket kihagyja. Nagyon hosszú történetnél a legújabb 100 beolvasást őrzi meg. A csomag oldalán lévő "Open the J&T Express Australia website" a J&T nyomkövetőjén nyitja meg a számodat.

Amíg a J&T be nem olvassa a csomagot, a Peek tovább kérdez, és a "Waiting for J&T Express Australia" állapotot mutatja (vagy két nap után ellenőrzésre kér, ha a J&T még mindig nem ismeri a számot). Ha a J&T nyomkövetője nem érhető el vagy nem ismeri a számot, a Peek nyomkövető szolgáltatásokat kérdez le, és az ő szövegükkel jeleníti meg a történetet.

Amíg a csomag meg van nyitva, vagy kézbesítési napon bekapcsolt értesítésekkel a Peek akár 10 percenként ellenőriz, és 2 percenként helyi idő szerint reggel 6:00-tól azon a napon, amikor a J&T kézbesítésre beolvassa, amíg a J&T válaszol (csupán nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Két csendes nap után ("Received by carrier" állapotban 12 óra után) óránként, hét nap "Label created" állapot után pedig 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítések: "Every scan", "Important steps" vagy "Delivery only". A Peek nem tudja felvenni a kapcsolatot a J&T-vel vagy az üzlettel, nem módosíthat címet, és nem kérhet új kézbesítést.

## Kérdések a J&T Express Australia nyomkövetéséről

### Megbízható a J&T Express Australia?

Igen. Az Australian Business Register nyilvántartása szerint a J&T EXPRESS AUSTRALIA PTY LTD ausztrál magántársaság 2026. június 4. óta aktív ABN-számmal (18 698 743 609) és új-dél-walesi fő telephellyel; adatvédelmi tájékoztatója Villawoodban (NSW) jegyzett székhelyet ad meg. A Hongkongban jegyzett (01519.HK), 2015-ben Indonéziában indult J&T Express csomagküldő csoporthoz tartozik. Nyomkövetési számai `JTAU` előtaggal kezdődnek, és a fenti állapottáblázat minden mondatát valós J&T Express Australia csomagokon olvasták le.

### Mit jelent a "picked up from customs clearance" a J&T nyomkövetésében?

A vámkezelés befejeződött. A csomag külföldről érkezett, átment a vámon, és a J&T átvette a vámügynöktől kézbesítésre. Ez a J&T első beolvasása importcsomagnál, és a Peek "Received by carrier" állapotként mutatja, nem vámfeltartóztatásként.

### Miért nem található a J&T nyomkövetési számom?

Ellenőrizd, hogy `JTAU` előtaggal kezdődik-e és 12 számjegy követi-e: a J&T más hálózatainak számai, például az egyesült királyságbeli `JTUK`, nem ausztrálok. Ha a szám helyes, lehet, hogy a csomag még nincs a J&T-nél: a nyomkövetője `No tracking records yet` szöveget ír ki, a Peek pedig a "Waiting for J&T Express Australia" állapotot mutatja. Ha a J&T két nap múlva sem ismeri a számot és más sem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Ha a J&T-nél több nap után sincs bejegyzés, kérdezd meg az üzletet.

### Hogyan érem el a J&T Express Australiát?

Hívd a 13 18 18 számot (nyitvatartás 08:00–20:00), vagy írj a service@jtexpress.au címre a kapcsolati oldal szerint. Online rendelésnél szólj az üzletnek is: az üzlet rendelte meg a szállítást.

### Készít fotót a J&T Express Australia kézbesítéskor?

Igen. Adatvédelmi tájékoztatója szerint a sofőrök lefényképezik a csomagot és a helyet, ahol hagyták, a kézbesítési igazolást pedig SMS-ben vagy más elektronikus értesítésben érkező linkként kapod meg.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – nyomkövető, tracking vagy waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – 13 18 18 telefonszám, nyitvatartás, ügyfélszolgálati és üzleti e-mail-cím; e-kereskedelmi platformok, márkák és kereskedők
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – kézbesítési partnerek Ausztrália-szerte az utolsó mérföldes kiszállításhoz és felvételhez
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express csoport, 01519.HK, Indonéziában alapítva 2015-ben, Délkelet-Ázsia és Kína
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – cégnév és székhely; címzettadatok feladóktól és piacterektől; kézbesítési igazolás, fotók és SMS-link; fotózás elutasításának menete és adatvédelmi kapcsolat; vizsgálatok; kézbesítési igazolás a feladóknak; ügyfélszolgálati partnerek Malajziában és a Fülöp-szigeteken
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – nevek, JTAU formátum, nyomkövetési linkek, valós csomagokon olvasott mondatok és fázisok, vámfelvétel, sikertelen kézbesítések, angol mondatok, pontos beolvasási idők, helyszín, várható nap, súly és kézbesítési igazolás hiánya, ügyfélszolgálati sorok, szögletes zárójeles szöveg, szerep utáni nevek és telefonszámok elhagyása, aláíró megtartása, irodai elérhetőségek, legújabb 100 beolvasás, súgóoldal
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – más J&T-hálózatok formátumai, nincs átadás másik futárszolgálatnak, nyomkövető szolgáltatások tartalékként, Yanwen tételes átadása a J&T-nek és az általa továbbított J&T beolvasások
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktív ABN 2026. június 4. óta, ausztrál magántársaság, fő telephely NSW-ben
:::
