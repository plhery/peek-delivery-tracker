---
title: GlobalPost csomagkövetés: GP számok és ki kézbesít
description: Kövesd GlobalPost (GP…US/GB vagy SDC) csomagodat: miért áll meg az Economy a vám után, helyi partnerek, szállítási idők, elveszett csomagok és támogatás.
slug: globalpost-csomagkovetes
published: 2026-12-05
updated: 2026-12-05
---

Kövesd GlobalPost csomagodat (az Auctane része, amelyet a ShipStation és a Stamps.com eladói használnak) a `GP` szám (`GP`, négy szolgáltatási betű, tíz számjegy és `US` vagy `GB` — vagy egy régebbi `SDC` + 15 jegyű címke) beillesztésével a fenti mezőbe vagy a goglobalpost.com/tracking oldalon. A GlobalPost a feladási központjaiban dolgozza fel a csomagokat, és a végső kézbesítést helyi postának vagy futárnak adja át (a követőben a "Final Mile Tracking By" alatt látható); a GlobalPost Economy szolgáltatásnál a követés rendszerint az importvámkezelés után véget ér. Ha egy csomag a feladástól számított 30 napon belül nem érkezett meg, először az eladóval vedd fel a kapcsolatot.

## GlobalPost követési szám: hogyan néz ki

A Peek a GlobalPost jelenlegi számait az alakjuk alapján ismeri fel: GP, négy betű a szolgáltatáshoz, tíz számjegy, majd US vagy GB annak az országnak a jelölésére, ahonnan a csomagot feladták. Kitalált betűkkel és számjegyekkel:

| Szám (kitalált) | Mi ez |
| --- | --- |
| `GPECON4829105736US` | GP, négy betű, tíz számjegy és US: az Egyesült Államokból feladott GlobalPost-csomag. |
| `GPSTND4829105736GB` | Ugyanez GB végződéssel: az Egyesült Királyságból feladva. |
| `SDC482910573649182` | SDC és 15 számjegy: egy régebbi GlobalPost-címke. A Peek pusztán a szám alapján nem nevez meg fuvarozót: válaszd a GlobalPostot a "Change" gombbal. |
| `GPECON482910573US` | Csak kilenc számjegy: a Peek nem ismer fel fuvarozót. Ellenőrizd, nem hiányzik-e egy számjegy. |
| `LZ482910576US` | Amerikai postai küldeményszám, nem a GlobalPost formátuma: a Peek az [USPS](carrier:usps)-t nevezi meg. Ha a GlobalPostot választod hozzá, a Peek azt írja, "doesn’t issue numbers like this one". |

A Peek figyelmen kívül hagyja a szóközöket, kötőjeleket és kisbetűket.

**Hol találod meg.** Az eladó szállítási e-mailjében vagy a rendelési oldaladon. Ha nem találod, lásd: [hogyan találd meg a követési számodat](guide:find-tracking-number) és [követési számok formátumai](guide:tracking-number-formats).

**Egy második szám.** A "Final Mile Tracking By" alatt a GlobalPost követője megadhatja a kézbesítő cég saját számát a csomaghoz, és azzal a számmal is megnyithatja a csomagot.

## A GlobalPost követési státuszainak magyarázata

A GlobalPost követője a legújabb szkennelésektől visszafelé listázza az eseményeket, mindegyiket időponttal, szöveggel és többnyire hellyel, és a partnerei szkenneléseit saját szavaival adja vissza. Abban a sorrendben, ahogyan egy csomag találkozik velük:

| A GlobalPost ezt írja | Mit jelent ez neked | A Peek ezt mutatja |
| --- | --- | --- |
| `Label Created` | Az eladó létrehozta a címkét. Még semmi nem mozdult. | "Label created" |
| `Data Received` | A GlobalPost megkapta a csomag adatait az eladótól, de magát a csomagot még nem. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Egy partner beszkennelte: az USPS a GlobalPost felé vezető úton, vagy a te országod postája. | "In transit" |
| `Arrived at GlobalPost Facility` | A GlobalPost egyik feladási központja megkapta a csomagot. Az oda vezető úton készült USPS-szkennelések előbb is érkezhetnek. | "Received by carrier", vagy egy korábbi, úton készült szkennelés után "In transit" |
| `Departed GlobalPost Facility` | Elhagyta azt a központot. | "In transit" |
| `Departed from Origin Country` | Elhagyta az Egyesült Államokat vagy az Egyesült Királyságot. | "In transit" |
| `In Transit`, `In-Transit` | Úton van. | "In transit" |
| `Arrived in Destination Country` | Megérkezett az országodba. | "In transit" |
| `In Customs` | A te országod vámhatóságánál van. | "At customs" |
| `Cleared Customs` | A vám továbbengedte. | "In transit" |
| `Out for Delivery` | A mai kézbesítési körön van. | "Out for delivery" |
| `Attempted Delivery` | A kézbesítő cég megkísérelte a kézbesítést; senki nem tudta átvenni. | "Delivery attempted" |
| `Exception, No Action Required` | Kézbesítési probléma az országodban, amely miatt nincs teendőd. | "Needs attention" |
| `Delayed, No Action Required` | Késik; a te részedről nincs semmi teendő. | "Needs attention" |
| `Delivered` | Kézbesítve. | "Delivered" |

Egy sor végződhet a GlobalPost megjegyzésével, miszerint a követési frissítések időbe telhetnek: az előtte álló szöveg maga a státusz. Minden más sort a Peek a szövege alapján olvas a minden fuvarozóra használt szabályokkal; az ismeretlen sor úgy jelenik meg, ahogyan leírták.

**Visszaküldések.** A GlobalPost követője a visszaküldést is kézbesítésként jeleníti meg: a visszaküldött csomag szintén `Delivered` státusszal zárul a feladó településén. Ha az a település másik országban van, mint a tied, a Peek a "Returned to sender" állapotot mutatja.

## Ki kézbesíti a GlobalPost csomagokat az országodban

Az Economy és Standard csomagokat a GlobalPost postai fuvarozónak, például az USPS-nek adja át a külföldi útra. Az oldalai nem neveznek meg országonkénti kézbesítő partnert, de a követője megteheti, a partner számával együtt.

**Amit a követés mutat, az eladó által választott szolgáltatástól függ:**

| Szolgáltatás | Követés | Vámok és adók | A GlobalPost által az eladónak megadott idő |
| --- | --- | --- | --- |
| Economy | az országodba, amíg átjut a vámon | te fizeted | 10–14 munkanap |
| Standard | az ajtódig | te fizeted | 6–10 munkanap |
| Plus, Plus – Duties & Taxes Included | az ajtódig | az eladó fizeti | 5–8 munkanap |
| Flat Rate (korábban Go) | az ajtódig | az eladó árában | 6–10 munkanap |

Az Egyesült Államokból a Plus több mint 30 országba ér el, köztük az Egyesült Királyságba, Írországba, Kanadába és Ausztráliába; a Flat Rate Kanadát, Ausztráliát, Új-Zélandot, Hongkongot és Mexikót fedi le. Nem vagy biztos benne, melyik? Kérdezd meg az eladót.

**Sikertelen kézbesítés és átvétel.** Az országodban kézbesítő cég végzi a kísérleteket és őrzi a meghiúsult csomagot: kérdezz rá nála a számával. Lásd: [sikertelen kézbesítés](guide:missed-delivery), [át nem vett csomagok](guide:uncollected-parcel) és a posták oldalai: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Vám.** Az Economy és Standard szolgáltatásoknál a vámokat és adókat neked kell megfizetned ("Delivered Duties Unpaid"). Írországban és az EU többi részében az EU-n kívülről online vásárolt árukra 2026. július 1. óta terméktípusonként €3 vám vonatkozik a legfeljebb €150 értékű csomagokra, 2026. november 1. óta pedig értéktől függetlenül terméktípusonként €2 uniós kezelési díj. Az EU áfaterületén importáfa is fizetendő, hacsak nem szedték be vásárláskor az IOSS-en keresztül. Észak-Írország az áruk vámja és áfája szempontjából uniós területnek számít az Európai Bizottság szerint. A GlobalPost szolgáltatási oldalai nem írják le, hogyan szedik be a €2 díjat: kérdezd meg az eladót, tartalmazta-e az árad. Máshol lásd: [vámon lévő csomagok](guide:customs).

## A GlobalPost csomag nem frissül, elveszett vagy visszaküldték

**Még semmi.** Amíg a GlobalPost követőjében nincs sor a számhoz, a Peek a "Waiting for GlobalPost" állapotot mutatja és tovább ellenőrzi. Ha a GlobalPost két nap után sem ismeri a számot, és egyetlen követőszolgáltatás sem találja, a Peek ezt írja: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Csak `Label Created` mellett előfordulhat, hogy a csomag még nem ért el a GlobalPosthoz. Ha néhány nap után sem érkezik semmi, kérdezd meg az eladót, feladták-e.

**Napok óta nincs frissítés.** A GlobalPost szerint a nemzetközi küldeményeknél a frissítések időbe telhetnek, és az időjárás, az ünnepnapok, a sztrájkok és a vám késleltetheti őket. Az Economy esetében a követés véget ér az országod vámja után. Ha egy még úton lévő csomag négy napig nem kap új szkennelést, a Peek megjelöli a legutóbbi szkennelés napjával ("No tracking update since Mon 12 Oct") és egy megjegyzéssel, hogy a csomagok gyakran csendben maradnak hosszú repülőutakon, a vámon vagy hétvégén; három hét újdonság nélkül eltelte után a megjegyzés azt tanácsolja, hogy inkább az eladót kérdezd. A megjegyzés a GlobalPost ügyfélszolgálati oldalára mutat ("Get help from GlobalPost"), vagy a kézbesítő cég súgóoldalára, amint a Peek ott követi a csomagot és ismeri azt az oldalt. Amíg a csomag még "Label created" állapotot mutat, sem a megjegyzés, sem a link nem jelenik meg; a Peek ehelyett ezt írja: "The sender hasn’t handed it to GlobalPost yet." Lásd: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating).

**30 nap után sincs meg.** A GlobalPost arra kér, hogy vedd fel a kapcsolatot az eladóval, ha a csomag a feladás dátumától számított 30 napon belül nem érkezett meg: az eladó utánajárhat, és a feladástól számított 90 napon belül kárigényt nyújthat be a GlobalPostnál. Egy kárigény elbírálása legfeljebb három hetet vesz igénybe. Lásd: [elveszett csomagok](guide:lost-parcel).

**Kézbesítve, de nem érkezett meg semmi.** Kérdezd a követésben megnevezett kézbesítő céget, majd az eladót. Lásd: [kézbesített, de meg nem érkezett csomag](guide:delivered-not-received).

**Kézbesíthetetlen vagy visszaküldték.** A GlobalPost a szokásos okokat sorolja fel: hibás vagy hiányos cím, kifizetetlen vám vagy adó, elszalasztott vámértesítések, tiltott tételek vagy olyan csomag, amelyet nem lehet vámkezelni az országba. Ekkor a célország postája intézi: a legtöbb esetben visszamegy az eladóhoz, vagy a helyi postán várakozik. A GlobalPost nem tud dátumot adni a visszaküldésre, és nem kap hozzá új követési számot a postától. Feltételei kizárják a kézbesíthetetlen csomagokat a kárigényekből, ezért kérdezd meg az eladót visszatérítésről vagy új csomagról. Lásd: [visszaküldve a feladónak](guide:returned-to-sender).

## GlobalPost ügyfélszolgálat és kapcsolat

A GlobalPost ügyfélszolgálata az info@goglobalpost.com címen és a (888) 899-1255 számon válaszol hétfőtől péntekig 6:00 és 18:00 között (Pacific time). A [kapcsolati űrlapja](https://www.goglobalpost.com/contact-support/) címzetteket is fogad: válaszd a "Recipient" lehetőséget és add meg a követési számot. A GlobalPost szerint az ügyfélszolgálati csapata ugyanazt az információt látja, mint a követőoldal.

Meg nem érkezett csomag esetén a GlobalPost először az eladóhoz küld: az eladó rendelte meg a kézbesítést, és ő nyújt be bármilyen kárigényt. A Kínából China Posttal küldött csomag nem GlobalPost-küldemény, mondja a GlobalPost: kérdezd a feladót.

## GlobalPost csomag követése a Peekkel

A [Peek](/) azonnal felismeri a GlobalPostot egy GP szám alapján ("Detected carrier"), és egyedül azzal a számmal kérdezi a GlobalPost követőjét: irányítószám és fiók sem kell. A GlobalPost követőjéből származó link is működik. Egy régebbi SDC szám esetén válaszd a GlobalPostot a "Change" gombbal. Ha csak a kézbesítő cég száma van meg, illeszd be nyugodtan: a Peek több mint 4 500 fuvarozót követ.

A Peek megmutatja a státuszt, minden szkennelést a helyével, a célországot, valamint a kézbesítő céget és annak számát, amikor a GlobalPost megadja őket. Kihagyja a folyamatjelző sávot, a feladó és a te településedet, valamint az irányítószámokat. A GlobalPost nem ad meg várható kézbesítési dátumot, súlyt vagy kézbesítési igazolást, ezért a Peek sem mutat ilyet. Az "Open the GlobalPost website" megnyitja a számot a GlobalPost követőjében.

A GlobalPost időpontjai nem tartalmaznak időzónát: a Peek minden szkennelést a helye vagy a csomag aktuális szakasza szerinti órában olvas be, és az eszközöd időzónájában jeleníti meg; a peektracker.com oldalon és az iPhone- és Android-alkalmazásokban az előzmények a "Times are in your time zone:" felirattal és az időzóna nevével zárulnak.

Amikor a GlobalPost megnevez egy olyan kézbesítő céget, amelyet a Peek azon a néven ismer, a csomagkártya a "Delivery with" felirattal jelzi azt a céget, és a GP szám után felsorolja annak számát, a Peek pedig azt a céget is megkérdezi. Amíg annak a cégnek csak a csomag előzetes bejelentése van meg saját szkennelés nélkül, a kártya ehelyett az "Announced to …, not received yet" szöveget mutatja. Ha van szám, de nincs a Peek által ismert cég, a Peek az országod postáját kérdezi meg egy postai küldeményszám esetében, vagy azt az egy fuvarozót, amelyre a szám alakja mutat. Amint annak a cégnek van legalább olyan friss szkennelése, mint a GlobalPost legfrissebbje, a Peek ott követi tovább a csomagot és megőrzi a GlobalPost előzményeit.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként, a csomag kézbesítésre kiadásának napján helyi idő szerint reggel 6:00 órától pedig akár 2 percenként (5 percenként, ha a GlobalPost követőjét böngészőben kell megnyitnia) ellenőriz, amíg a GlobalPost saját követője válaszol (kizárólag követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként, illetve két hírek nélküli nap után (12 óra, amíg a csomag még "Label created" vagy "Received by carrier" állapotot mutat) óránként ellenőriz, hét hírek nélküli nap után pedig "Label created" állapotban 6 óránként. Amikor a Peek a kézbesítő cégnél követi a csomagot, annak a cégnek a tempóját követi. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést küldhet az "Every scan", "Important steps" vagy "Delivery only" beállítással. A Peek nem tud helyetted kapcsolatba lépni a GlobalPosttal vagy az eladóval.

## Kérdések a GlobalPost csomagkövetésről

### Megbízható a GlobalPost, és hogyan néz ki egy GP követési szám?

Igen: a GlobalPost az Auctane része, több mint 220 országba szállít olyan platformokon keresztül, mint a ShipStation és a Stamps.com, és elmondása szerint több mint 60 millió küldeményt kézbesített. A jelenlegi számok 18 karakteresek — `GP`, négy betű a szolgáltatáshoz, tíz számjegy és `US` vagy `GB` — míg a régebbi címkék `SDC` előtaggal és 15 számjeggyel kezdődnek.

### Miért állt meg a GlobalPost Economy követésem a vám után?

A GlobalPost Economy szolgáltatásnál a követés véget ér, amint a csomag megérkezik az országodba és átjut a vámon, így a csomag további frissítések nélkül is megérkezhet. A Standard, Plus és Flat Rate ajtótól ajtóig követést ad; nézd meg a "Final Mile Tracking By" részt a GlobalPost követőjében egy esetleges helyi fuvarozói számért.

### Ki kézbesíti a GlobalPost csomagokat az országomban?

A célországod egyik helyi postai vagy kereskedelmi fuvarozója. A GlobalPost követője megmutathatja a fuvarozót és annak saját követési számát a "Final Mile Tracking By" alatt, és a Peek azt a fuvarozót is megkérdezi, ha ismeri, vagy az országod postáját egy postai küldeményszám esetében.

### Mennyi ideig tart a GlobalPost szállítása?

A GlobalPost 5–6 napot említ közeli országokba és legfeljebb 20 napot távolabb; eladóknak 10–14 munkanapot ad meg az Economy, 6–10 munkanapot a Standard és Flat Rate, valamint 5–8 munkanapot a Plus (vámok és adók benne) esetén attól számítva, hogy a feladási központ feldolgozza a csomagot.

### Hogyan léphetek kapcsolatba a GlobalPosttal vagy jelenthetek eltűnt csomagot?

Írj az `info@goglobalpost.com` címre, hívd a `(888) 899-1255` számot (hétfőtől péntekig 6:00–18:00 Pacific time), vagy használd a "Recipient" opciót a [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/) oldalon. Ha a csomagod a feladástól számított 30 napon belül nem érkezett meg, a GlobalPost azt kéri a címzettektől, hogy először az eladóval vegyék fel a kapcsolatot, mivel 90 napon belül az eladó nyújt be kárigényt.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, hogyan működik, követés, késések, szállítási idők, visszaküldések, kárigények, nincs kárigény kézbesíthetetlen csomagokra
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – szolgáltatások összehasonlítása: követés, vámok, tranzitidők
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-mail, telefon, nyitvatartás, űrlap, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – országok, kézbesített küldemények
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – a követő
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – feladási központok, szállítási idő mint becslés
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – terméktípusonként €3 vám €150-ig, €2 uniós kezelési díj, dátumok
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – terméktípusonként €2 értéktől függetlenül
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – számformátumok, megfogalmazások, kézbesítő partner, visszaküldések, órák
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS-számformátum, átadás a kézbesítő cégnek
:::
