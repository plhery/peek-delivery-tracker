---
title: ePost Global csomagkövetés: EPG számok és ki kézbesít
description: Kövesd ePost Global (PPX Track / RRD) csomagodat: 10–15 jegyű EPG formátum, "Data Received" és "In transit to" átadások, EU-vám és helyi kézbesítők.
slug: epost-global-csomagkovetes
published: 2026-12-04
updated: 2026-12-25
---

Kövesd nyomon az ePost Global (más néven PPX Track, RR Donnelley vagy RRD International Logistics) csomagodat az `EPG` szám (`EPG` és 10–15 számjegy) beillesztésével a fenti mezőbe vagy az epgtrack.com oldalon. A Peek kódjában szereplő előzményekben az egyik amerikai feldolgozóközpontja beolvassa a csomagot, majd az ePost Global átadja egy helyi posta- vagy futárpartnernek, amely az `In transit to … tracking #: …` sorban szerepel — ha a Peek ismeri ezt a partnert, automatikusan tovább követi az átadást.

## ePost Global követési szám: hogyan néz ki

A Peek egyetlen alakot ismer az ePost Globalhoz: EPG és 10–15 számjegy. Kitalált számjegyekkel:

| Szám (kitalált) | Mi ez |
| --- | --- |
| `EPG482910573649182` | EPG és 15 számjegy: egy ePost Global szám. |
| `EPG4829105736` | EPG és 10 számjegy: szintén az ePost Globalé, a legrövidebb, amelyet a Peek elfogad. |
| `EPG482910573` | Csak kilenc számjegy: nem az ePost Global alakja. Három betű és kilenc számjegy illik a [Purolator](carrier:purolator)hoz és más futárszolgálatokhoz, köztük a TNT Australiához is, ezért a Peek megkérdezi a Purolatortól és a TNT Australiától, melyik ismeri a számot. Ha az ePost Globalt választod hozzá, a Peek közli, hogy "doesn’t issue numbers like this one". Ellenőrizd, nem hiányzik-e egy számjegy. |
| `EPG4829105736491827` | 16 számjegy, eggyel több a kelleténél: a Peek nem ismer fel futárszolgálatot. Ellenőrizd, nincs-e felesleges számjegy. |
| `LZ482910576US` | Két betű, kilenc számjegy és US: amerikai postai szám. A Peek az [USPS](carrier:usps)-t nevezi meg a legtöbb C, E, L vagy R betűvel kezdődő kódnál. Ha az ePost Global saját sorait is látni szeretnéd, add hozzá az EPG számot. |

A szóközök, kötőjelek és kisbetűk nem számítanak, amikor beillesztesz egy számot a Peekbe.

**Hol találod meg.** A webáruház szállítási e-mailjében vagy a rendelési oldaladon. Ha nem találod, nézd meg, [hogyan találod meg a követési számodat](guide:find-tracking-number) és a [követési számok formátumait](guide:tracking-number-formats).

## Az ePost Global követési státuszainak magyarázata

Az ePost Global követője minden sort időponttal, szöveggel és többnyire hellyel listáz. Saját sorai abban a sorrendben, ahogy egy csomag találkozik velük:

| Az ePost Global írja | Mit jelent számodra | A Peek mutatja |
| --- | --- | --- |
| `Data Received` | A webáruház elküldte az ePost Globalnak a csomag adatait. A csomag még nincs az ePost Globalnál. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Minden alkalommal egy perccel az adatok után kerül be: a címke része, nem annak jele, hogy a csomag mozog. | "Label created" |
| `Parcel Received and Processing` | Az ePost Global egyik feldolgozóközpontja megkapta a csomagot. A sor megadja a központ városát és államát. | "Received by carrier" |
| `Parcel Shipped` | A csomag elhagyta a feldolgozóközpontot. | "In transit" |
| `In transit to … tracking #: …` | A feladás után egy perccel átadva a továbbító partnernek. A sor megnevezi a partner szolgáltatását, és megadja a partner saját számát a csomaghoz. Szólhat így is: `In transit via …` vagy `tracking#:`. | "In transit" |
| `In transit` | Ugyanaz az átadás a szolgáltatás vagy a szám nélkül. | "In transit" |

**A partner sorai.** Az átadás után az ePost Global követője továbbítja a partner saját sorait. Amelyeket a Peek kódja ismer:

| Az átadás után | Mit jelent számodra | A Peek mutatja |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Az OSM Worldwide partner megkapta a csomag adatait. | nincs változás |
| `Arrived at OSM facility`, `Departed OSM facility` | Egy OSM Worldwide létesítménynél, majd úton kifelé. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Az OSM Worldwide saját kézbesítő partnere megkapta a csomagot. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Az [ECMS Express](carrier:ecms-express) partner megkapta a csomagot az exportraktárában. | "In transit" |
| `Customer Information Manifested` | A DAI Post, az új-zélandi partner megkapta a csomag adatait. | nincs változás |
| `Checked in at origin hub` | A DAI Post egyesült államokbeli csomópontján. | "In transit" |
| `Airline Delay` | A járat késik: késésről van szó, nem a csomaggal kapcsolatos problémáról. | "In transit" |
| `Collected from the airline for processing` | Levéve a repülőjáratról a célországban. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | A PostNL a Springen keresztül megkapta a csomagot és szállításra jegyezte. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | A PostNL a Springen keresztül légi szállítmányhoz csatolta. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | A La Poste értesítései olyan csomaghoz, amelyet a PostNL visz Franciaországba: még úton van oda. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | A GLS európai hálózata: a csomag elhagyta a csomópontját, majd megérkezett egy csomagközpontba az országodban. | "In transit" |
| `The parcel is expected to be delivered during the day.` | A GLS európai hálózata: a csomag ma kiszállítás alatt van a futárnál. | "Out for delivery" |
| `The parcel has been delivered.` | A GLS európai hálózata: kézbesítve. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Olyan csomagnál, amelyet a [Royal Mail](carrier:royal-mail) kézbesít, az egyesült királyságbeli partnere: úton az Egyesült Királyságba, depóban vám előtt és után, majd tovább a kézbesítő hivatalba. | "In transit" |
| `Arrived in customs` | Ugyanaz a partner: a brit vámon, ugyanabban a percben, amikor a depó beolvassa a csomagot. | "At customs" |
| `Ready for Collection` | Ugyanaz a partner: a csomag átvételi ponton vár rád. | "Ready for pickup" |

A partner átvétele a `Parcel Shipped` után szállítás közbeninek számít, nem új kezdetnek. A többi partnersort, például a kézbesítést, a Peek a szövegezése alapján olvassa ki az összes futárszolgálatra használt szabályokkal. Az ismeretlen sor úgy jelenik meg, ahogy írták, és "In transit" státusznak számít, hacsak a csomag már nincs kézbesítés alatt vagy azon túl: akkor a státusz változatlan marad.

## Ki kézbesíti az ePost Global csomagokat

Az ePost Global közlése szerint postai és utolsó mérföldes futárkapcsolatai hat kontinensre terjednek ki. A Peek kódjában szereplő előzményekben partnerei közé tartozik az OSM Worldwide, az új-zélandi DAI Post, az ECMS Express, a GLS európai hálózata, a brit Royal Mail és a [PostNL](carrier:postnl) a Springen keresztül, Franciaországban pedig a [La Poste](carrier:la-poste) veszi át a PostNL után. Ha az ePost Global nem nevez meg partnert, de postai számot ad (két betű, kilenc számjegy, két betű), a Peek a célország postáját kérdezi le, például az [USPS](carrier:usps), a [Royal Mail](carrier:royal-mail), az [An Post](carrier:an-post), a [Canada Post](carrier:canada-post) vagy az [Australia Post](carrier:australia-post) rendszerét: lásd alább.

**Kézbesítési kísérletek és átvétel.** A kísérletek száma és a sikertelen kézbesítés utáni tárolás helye a partner szabályait követi: kérdezd a partnert a saját számával. Lásd [sikertelen kézbesítés](guide:missed-delivery) és [át nem vett csomagok](guide:uncollected-parcel).

**Vám az EU-ban.** Az EU-n kívülről online vásárolt árukra 2026. július 1-je óta legfeljebb €150 értékű csomagoknál tételenként €3 vám, 2026. november 1-je óta pedig értéktől függetlenül tételenként €2 uniós kezelési díj vonatkozik. Egy tétel az azonos vámtarifaszámú, leírású és szükség esetén származású árukat jelenti. Az EU áfaövezetében importáfa is fizetendő, hacsak vásárláskor az IOSS rendszerben be nem szedték. Az ePost Global közlése szerint a DDP és a DDU küldeményekre egyaránt vonatkozik a vám és a díj: DDP esetén a feladó érkezés előtt megfizeti a költségeket, így átvételkor nem fizetsz semmit; DDU esetén kézbesítéskor fizeted meg őket. Németország már nem fogad DDU küldeményeket, és az ePost október 26-án kikapcsolta oda a DDU útválasztást. Máshol az országodtól függ, mit kell fizetned. Lásd [vámon tartott csomagok](guide:customs).

## Nem frissülő, elveszett vagy visszaküldött ePost Global csomag

**Még semmi.** Ha az ePost Global követőjében nincs frissítés a számhoz, a Peek "Waiting for ePost Global" üzenetet mutat és tovább ellenőriz. Ellenőrizd a számot: EPG és 10–15 számjegy. Ha két nap után az ePost Global még mindig nem ismeri a számot és egyetlen követőszolgáltatás sem találja, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Ha néhány nap múlva sem érkezik semmi, kérdezd meg a webáruházat, valóban feladták-e a csomagot.

**Semmi új az átadás után.** A csomag már a partnernél van, és annak saját követése előrébb járhat az ePost Globalénál. A Peek ott követi a csomagot, amikor tudja (lásd alább). Egyébként keresd meg a partner nevét és számát az átadási sorban.

**Napok óta nincs frissítés.** Négy új sor nélküli nap után a Peek a legutóbbi sor napjával jelöli a csomagot ("No tracking update since Mon 12 Oct"), megjegyzi, hogy hosszú repülőutak, vámkezelés vagy hétvége során a csomagok gyakran csendben maradnak (három új hír nélküli hét után inkább az eladó megkeresését javasolja), és hozzáad egy "Get help from ePost Global" linket — vagy a partner sajátját, amint olyan partnernél követi a csomagot, amelynek ismeri a súgóoldalát. A még "Label created" státuszban álló küldeménynél sem a megjegyzés, sem a link nem jelenik meg; a Peek helyette ezt írja: "The sender hasn’t handed it to ePost Global yet." Lásd [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating).

**Kézbesítve, de nem érkezett meg.** Kérdezd a partnert, majd a webáruházat. Lásd [kézbesítve, de nem kaptad meg](guide:delivered-not-received).

**Elveszett vagy visszaküldve.** Kérj visszatérítést vagy új csomagot a webáruháztól vagy a piactértől. Lásd [elveszett csomagok](guide:lost-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

## ePost Global ügyfélszolgálat és kapcsolat

Az epostglobalshipping.com oldalon az ePost Global egy ingyenes (+1 866-784-8444) és egy helyi (+1 310-784-8485) telefonszámot ad meg nyitvatartás és támogatási e-mail-cím nélkül. Online asszisztense, az ePost Assist az epostassist.epgtrack.com címen érhető el, támogatási oldalán pedig kapcsolatfelvételi űrlap található. Megállt csomagnál a Peek "Get help from ePost Global" linkként adja meg az ePost Global támogatási oldalát.

Webáruházas rendelésnél először a webáruházat kérdezd: ő rendelte meg a kézbesítést. Amint egy partnernél van a csomag, magáról a kézbesítésről a partnert kérdezd.

## ePost Global csomag követése a Peekkel

A [Peek](/) az EPG és 10–15 számjegy alapján azonnal azonosítja az ePost Globalt ("Detected carrier"), és kizárólag e szám alapján kérdezi le az ePost Global követőjét: nincs szükség irányítószámra vagy fiókra. Az ePost Global követőjéből vagy a PPX Trackről származó követési link is működik: a Peek kiemeli belőle a számot, több szám esetén az elsőt. Ha csak a partner száma van meg, illeszd be akkor is: a Peek több mint 5500 futárszolgálatot követ.

A Peek megjeleníti a státuszt, minden sort a helyszínnel együtt, a célországot, valamint a partnert és annak számát, ha az ePost Global megadja őket. Kihagyja a követő folyamatjelző sávját, az irányítószámokat és a légi fuvarlevélszámokat. Az ePost Global követője nem ad meg várható kézbesítési dátumot, súlyt vagy kézbesítési igazolást, ezért a Peek sem mutat ilyeneket. A csomag oldalán lévő "Open the ePost Global website" link megnyitja a számot az ePost Global követőjében.

A követő időzóna nélkül írja ki az időpontokat. A Peek a `Parcel Received and Processing` és a `Parcel Shipped` sorokat a központ államának órája szerint olvassa, amikor az egész állam egy időzónában van, a GLS sorait közép-európai idő, a Royal Mail sorait brit idő, a többi sort pedig a helyük vagy az adott útszakasz órája szerint. Minden időpont a saját eszközöd időzónájában jelenik meg; a peektracker.com oldalon és az iPhone- és Android-alkalmazásokban az előzmények végén a "Times are in your time zone:" felirat és a zóna neve látható.

Ha az ePost Global olyan partnert nevez meg, amelyet a Peek ismer, a csomagkártya jelzi ezt (például "Delivery with PostNL", vagy "Announced to PostNL, not received yet", amíg annak a partnernek még csak a bejelentés van meg saját szkennelés nélkül), és az EPG szám után kiírja a partner számát, ha az ePost Global ad ilyet. A Peek ezután azt a partnert is lekérdezi: a saját számával, vagy az EPG számmal, ha az ePost Global nem ad másikat. Megnevezett partner nélkül a Peek postai számnál a célország postáját kérdezi, mint fent, más számnál pedig azt az egy futárszolgálatot, amelyre az alakja mutat. A Peek csak olyan futárszolgálatokat kérdez le, amelyek saját követését olvassa. Amint ez a futárszolgálat legalább olyan friss szkennelést mutat, mint az ePost Global legújabb bejegyzése, a Peek ott követi tovább a csomagot, megtartva az ePost Global előzményeit. Egyébként a Peek az ePost Global követőjénél és a partner sorainak ottani másolatainál marad. Így van ez a GLS európai hálózata által kézbesített csomagnál is: az ePost Global nem közli, melyik nemzeti GLS-vállalat kézbesíti.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőriz, és akár 2 percenként helyi idő szerint reggel 6:00-tól azon a napon, amikor a csomag kiszállításra kerül, amíg az ePost Global saját követője válaszol (csak követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, és aznap legfeljebb 15 percenként); egyébként óránként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Ha másik futárszolgálat veszi át a kézbesítést, a Peek annak ütemét követi. Két hírek nélküli nap után (12 óra, amíg a csomag még "Label created" vagy "Received by carrier" státuszt mutat) a Peek óránként ellenőriz, hét hírek nélküli nap után a "Label created" státusznál pedig 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést küldhet "Every scan", "Important steps" vagy "Delivery only" beállítással. A Peek nem tud helyetted kapcsolatba lépni az ePost Globallal vagy a webáruházzal.

## Kérdések az ePost Global csomagkövetésről

### Mi az a PPX Track (RRD), és hogyan néz ki egy EPG szám?

A PPX Track (és az RR Donnelley / RRD International Logistics) olyan további nevek, amelyeket a Peek katalógusa az ePost Globalhoz rendel. Követési számai az `EPG` előtagból és 10–15 számjegyből állnak, és a Peek az epgtrack.com vagy a PPX Track követési linkjeit is elfogadja.

### Mit jelent az "In transit to" az ePost Global követésben?

Az `In transit to … tracking #: …` (vagy `In transit via …`) közvetlenül a `Parcel Shipped` után jelenik meg, és jelzi az átadást az ePost Global egyesült államokbeli feldolgozóközpontjából a csomagodat továbbító partnernek, a partner saját követési számával együtt.

### Miért ragadt meg az ePost Global követésem a "Data Received" állapotban?

A `Data Received` (és egy perccel később a `Shipment in Transit to the ePost Global Processing Center`) csak azt jelenti, hogy a webáruház elküldte a rendelési adatokat. Az ePost Global fizikailag csak a `Parcel Received and Processing` bejegyzéstől rendelkezik a csomaggal — kérdezd meg a webáruházat, mikor adta fel a küldeményt.

### Ki kézbesíti az ePost Global csomagokat az én országomban?

Az ePost Global átadási sorában megnevezett helyi partner: a Peek kódjában szereplő előzményekben partnerek az OSM Worldwide, a DAI Post (Új-Zéland), az ECMS Express, a GLS európai hálózata, a Royal Mail (Egyesült Királyság), a PostNL a Springen keresztül és a La Poste (Franciaország), valamint a célország nemzeti postái a nemzetközi postai számoknál.

### Hogyan léphetek kapcsolatba az ePost Globallal?

Először a webáruházat kérdezd: ő rendelte meg a kézbesítést. Az ePost Global két telefonszámot ad meg, +1 866-784-8444 és +1 310-784-8485, támogatási e-mail-címet viszont nem, megállt csomagnál pedig a Peek "Get help from ePost Global" linkje az ePost Global támogatási oldalát nyitja meg.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tételenként €3 vám €150-ig 2026. július 1-je óta, €2 uniós kezelési díj 2026. november 1-je óta
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – tételenként €2 értéktől függetlenül, mi számít egy tételnek
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – nevek, az EPG formátum, követési linkek, a követő, szövegezések és fázisok, partnerek sorai, időzónák, a partner és száma, célország, mi marad ki, súgóoldal
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – a Purolator és az USPS számformátumai, átadás a partnernek vagy az országod postájának
:::
