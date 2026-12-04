---
title: China Post csomagkövetés: szám, státuszok és kézbesítés
description: Kövesd a CN végű China Post vagy EMS csomagodat: UPU S10 számtípusok (L, R, C, E, U), kínai státuszok fordítása, átadás a helyi postának és 11183/11185.
slug: china-post-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

Kövesd a `CN` végű China Post vagy EMS csomagodat (két betű, kilenc számjegy és `CN`, az UPU S10 nemzetközi postai formátum) az ems.com.cn oldalon vagy a fenti mezőben. Mivel az UPU küldeményenként egyetlen S10 számot engedélyez, a saját nemzeti postád — az USA-ban az USPS, az Egyesült Királyságban a Royal Mail vagy a Parcelforce, Írországban az An Post, Kanadában a Canada Post vagy Ausztráliában az Australia Post — ugyanezen a számon kézbesíti, miután a csomag elhagyta Kínát; hivatalos tudakozódáshoz a China Post megköveteli, hogy a feladó a helyi postahivatalához forduljon (China Post vonalak: 8610 11183 az EMS, 8610 11185 a Postal Business számára).

## China Post követési szám: hogyan néz ki

Egy China Post szám két betűből, kilenc számjegyből és `CN` végződésből áll: az Egyetemes Postaegyesület (UPU) által meghatározott nemzetközi postai formátumból. Az első betű megmondja, milyen küldeményről van szó. Kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `LT000000005CN` | L: követett kis csomag (levélposta). |
| `RR000000005CN` | R: ajánlott levélposta. |
| `CP000000005CN` | C: csomag. |
| `EA000000005CN` | E: EMS, a China Post gyorspostai szolgáltatása. |
| `UA000000005CN` | U: árut tartalmazó kis csomag, az UPU szavaival „without customer-oriented tracking”. Ne számíts szkennelésekre a te országodban. |
| `ZS12345678501` | ZS, ZC vagy ZA és 11 számjegy: ezekre is válaszol a China Post követése. |
| `LP12345678901234` | Nem China Post: [Cainiao](carrier:cainiao) (AliExpress) logisztikai azonosító. |
| `YT1234567890123456` | Nem China Post, hanem [YunExpress](carrier:yunexpress). |

A kilenc számjegy közül az utolsó ellenőrző számjegy, így egy elgépelt számjegy szinte mindig érvénytelenné teszi a számot. Az UPU küldeményenként csak egy ilyen számot engedélyez, ezért működik ugyanaz a szám a saját postád oldalán, amint a csomag megérkezik az országodba.

Egyes küldeményeknél a China Post követése kéri a küldeményen megadott kapcsolattartási telefonszám utolsó négy számjegyét.

## China Post követési státuszok jelentése

A China Post kínaiul írja a szkenneléseit. A helynevek szögletes zárójelben állnak, itt `【…】` formában jelölve: kínai elosztóhivatal, vagy külföldön az ország kínai neve, például `【英国】` az Egyesült Királyságnál vagy `【美国】` az USA-nál. Abban a sorrendben, ahogyan egy csomag találkozik velük:

| A China Post szövege | Mit jelent számodra |
| --- | --- |
| `已揽收` | Felvéve: a csomag a China Postnál van. |
| `邮件到达【…】` | Megérkezett egy China Post hivatalba vagy elosztóközpontba. |
| `邮件离开【…】，正在发往下一站` | Elhagyta azt a hivatalt a következő állomás felé. |
| `【…】退回，备注:安检退回` | Egy elosztóközpont a biztonsági ellenőrzésen visszafordította, és intézi továbbküldés előtt; nem megy vissza a feladóhoz. A Peek „Needs attention” jelzést mutat. |
| `送交出口海关` | Kínai kiviteli vám elé állítva. |
| `出口海关/留存待验` | A kiviteli vám ellenőrzésre visszatartja. |
| `出口海关/放行` | A kiviteli vám elengedte. |
| `【…】已出口直封` | Exportküldeménybe zárva Kína egyik nemzetközi kicserélő hivatalában. |
| `已交承运商运输` | Átadva szállításra egy fuvarozónak. |
| `航空公司接收`, `航空公司启运` | Egy légitársaság átvette, majd elindult vele. |
| `飞机进港` | A járat leszállt. |
| `到达寄达地处理中心` | Megérkezett az országod feldolgozóközpontjába. |
| `送交境外进口海关` | Az országod vámhatósága elé állítva. |
| `境外进口海关留存待验` | Az ottani vám ellenőrzésre visszatartja. |
| `寄达地海关允许进口` | A vám beengedte. |
| `离开【…】处理中心` | Elhagyta azt a központot. |
| `已到达【…】投递局` | Megérkezett a kézbesítő postahivatalodba. |
| `【…】安排投递`, `邮件正在派送中` | Kiszállítás alatt. |
| `已试投/投递失败` | A postád megkísérelte a kézbesítést, de sikertelen volt. |
| `【…】已妥投`, `已签收` | Kézbesítve. |
| `已退回` | Visszaküldve a feladónak. |

Az utolsó szkennelések az országod postájától származnak, amelyeket a China Post továbbít, néha csak a kézbesítés után. A saját postád követése ugyanazzal a számmal első kézből mutatja az utolsó szakaszt.

## Ki kézbesíti a China Post csomagokat a te országodban

A China Post kirepíti a csomagot; az országodban a nemzeti posta veszi át a vámon keresztül egészen az ajtódig:

- **Egyesült Államok**: [USPS](carrier:usps).
- **Egyesült Királyság**: [Royal Mail](carrier:royal-mail). Átviszi a csomagot a brit vámon, és szól, ha áfa vagy vám fizetendő. Az EMS számok (E betűvel kezdődők) ehelyett a [Parcelforce](carrier:parcelforce)-hoz, az Egyesült Királyság EMS-szolgáltatójához kerülnek.
- **Írország**: [An Post](carrier:an-post). 2026. november 1. óta az EU termékfajtánként 2 € kezelési díjat számít fel; ha az üzlet nem számította fel a pénztárnál, az An Post kéri el a vámmal és az esetleges áfával együtt kézbesítés előtt.
- **Kanada**: [Canada Post](carrier:canada-post). Keresd meg a számot a Track eszközében; ha semmi nem jelenik meg, a Canada Post azt kéri, hogy a feladó indítson vizsgálatot saját országa postájánál.
- **Ausztrália**: [Australia Post](carrier:australia-post). Közlése szerint a külföldről érkező küldemények követése a feladó országban használt szolgáltatástól függ, a vámkezelés pedig akár 15 napot is igénybe vehet.

A kézbesítési kísérletek, az értesítők és az, hogy meddig vár a csomag a postán, a saját postád szabályait követik; lásd a postád oldalát és a [sikertelen kézbesítés](guide:missed-delivery) útmutatót. Az [át nem vett csomag](guide:uncollected-parcel) visszamegy a feladóhoz. A külföldről érkező csomagok vámjairól, adóiról és kezelési díjairól a [vámon megakadt csomagok](guide:customs) oldal ír.

## A China Post követése nem frissül, elveszett vagy visszaküldték

**Még nincs szkennelés.** A China Post semmit nem mutat, amíg be nem szkennelte a csomagot; előtte az üzlet csak címkét készített. Kérdezd meg az üzletet, mikor adta át a csomagot. A Peek addig „Waiting for China Post” üzenetet mutat. Ha a China Post két nappal később sem mutat semmit a számhoz és semmi más nem válaszolt rá, a Peek ezt mutatja: „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.”

**Csend, miután elhagyta Kínát.** A repülés és a saját postád első szkennelése között napok telhetnek el hír nélkül. Ellenőrizd a saját postád követését ugyanazzal a számmal. Az U betűvel kezdődő szám lehet, hogy soha nem kap szkennelést az országodban. Bővebben: [miért áll le a csomagkövetés frissülése](guide:tracking-not-updating) és [csomagkövetés Kínából](guide:tracking-from-china).

**Kézbesítve, de nincs sehol.** A kézbesítést a saját postád végezte, így kezdj az ő követésükkel és kézbesítési igazolásukkal, majd fordulj az üzlethez. Lásd: [kézbesítve, de nem kaptad meg](guide:delivered-not-received).

**Elveszett vagy sérült.** A China Post közli, hogy „for formal inquiry of all international items, the sender shall go to local post office”. Az USPS, a Canada Post és az Australia Post is a feladóhoz küldi a címzetteket, aki a feladó ország postájánál érdeklődik. Szólj tehát az üzletnek vagy a piactérnek, és kérj visszatérítést vagy új csomagot; lásd: [elveszett csomagok](guide:lost-parcel).

**Visszaküldve.** Az `已退回` azt jelenti, hogy a csomag visszafelé tart a feladóhoz. Kérdezd meg az üzletet, mit fog tenni; lásd: [visszaküldve a feladónak](guide:returned-to-sender).

## China Post telefonszám és ügyfélszolgálat

A China Post angol nyelvű weboldalán 2026. november 10-én olvasott adatok szerint az alábbi vonalak érhetők el:

- **Logistics and EMS**: 8610 11183.
- **Postal Business**: 8610 11185.

A China Post nem közli, milyen nyelveken beszélnek rajtuk. Hivatalos tudakozódást a feladónak kell indítania, ezért az üzlet gyorsabb. Kézbesítés, újrakézbesítés vagy vám ügyében a saját postáddal vedd fel a kapcsolatot.

## China Post csomag követése a Peekkel

A [Peek](/) azonnal China Postként ismeri fel a két betű, kilenc számjegy és `CN` formátumot, ha az ellenőrző számjegy helyes, kivéve ha YY betűkkel kezdődik: azok a YYpost számai. Hibás ellenőrző számjeggyel a Peek nem veszi China Postnak, és ha China Postot választasz, azt írja, hogy a China Post „doesn’t issue numbers like this one”: ellenőrizd a számot az üzlet e-mailjében. A 11 számjegyű ZS, ZC vagy ZA szám is azonnal China Postként azonosítható. Bármilyen más számot is beilleszthetsz: a Peek több mint 4500 futárt követ. Ha rossz fuvarozóra esik, válaszd ki a China Postot a „Change” gombbal.

A Peek a China Post saját követését olvassa. Ha a China Post telefonszám-számjegyeket kér, a Peek ehelyett megpróbálja a nyilvános előnézetet az ems.com.cn oldalon; a Peek soha nem kéri el tőled ezeket. Ha az előnézet is elutasítja és egyetlen követési szolgáltatásnál sincs meg a csomag, a Peek jelzi, hogy további adat szükséges: keresd meg a számot a China Post oldalán a négy számjeggyel. A China Post a látogatóknak csak a három legfrissebb szkennelést adja meg, ezért a Peek hozzáadja a felvétel dátumát, amikor a China Post megadja, és teljesebb előzményt vesz át követési szolgáltatásoktól, ha valamelyiknek van.

Megjeleníti a státuszt, az előzményeket minden szkennelés hivatalával (kínaiul írt hivatal a városa neve szerint, vagy ahogyan szerepel, ahol a Peek nem tudja elhelyezni) és a célországot. A szkennelések angolul jelennek meg, ahol a Peek ismeri a China Post szövegét, egyébként kínaiul. A China Post saját szkennelései kínai idő szerintiek, még a te országodba érkezés is; a nemzeti postádtól átmásolt későbbi szkennelések általában megtartják annak a postának a helyi idejét. A Peek minden szkennelést az eszközöd időzónájában mutat; a peektracker.com oldalon, valamint az iPhone és Android alkalmazásokban az előzmények a „Times are in your time zone:” szöveggel és az időzóna nevével végződnek. A China Post nem ad meg várható kézbesítési dátumot, súlyt vagy átvételi pontot, a Peek pedig elhagyja a szolgáltatás nevét, az elérhetőségeket, a feladó és címzett adatait, a futárok nevét és telefonszámát, valamint a térképkoordinátákat.

`CN` végű számnál, amint a China Post megnevezi az országodat, a Peek ugyanezzel a számmal megkérdezi a nemzeti postádat is (USPS, Royal Mail, An Post, Canada Post vagy Australia Post; az Egyesült Királyságba menő EMS számoknál Parcelforce), és átvált rá, amint friss szkenneléseket mutat, megtartva a China Post előzményeit. Ha a China Post nem nevez meg országot, a Peek a tiédből indul ki: az iPhone és Android alkalmazásokban a telefonon beállított régióból; a peektracker.com oldalon abból az országból, ahonnan a csomagot hozzáadtad.

A Peek óránként ellenőrzi a China Postot, kiszállítás közben is, és a kézi frissítés ugyanennyit vár (csak követési szolgáltatásokon keresztül óránként, egy csendes nap után pedig 3 óránként); hét napnyi újdonság nélküli „Label created” állapot után 6 óránként ellenőriz. Amikor a saját postád veszi át a kézbesítést, a Peek a csomagot kézbesítő futár ütemét követi. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. A Peek „Every scan”, „Important steps” vagy „Delivery only” értesítéseket küldhet. Nem tud helyetted kapcsolatba lépni a China Posttal, a postáddal vagy az üzlettel.

## Kérdések a China Post csomagkövetésről

### Hol van a China Post csomagom?

Nézd meg a legutóbbi szkennelést: a szögletes zárójelben lévő kínai elosztóhivatal (`【…】`) azt jelenti, hogy még Kínában van; amint megjelenik az `到达寄达地处理中心`, megérkezett az országodba, és ugyanazt a `CN` számot követheted a saját nemzeti postád oldalán.

### Miért nem frissül a China Post csomagkövetésem?

A követés jellemzően szünetel a nemzetközi repülés vagy a behozatali vámkezelés alatt a China Post export-szkennelése és a saját nemzeti postád első szkennelése között. Ne feledd, hogy az `U` betűvel kezdődő számok (`UA…CN`) ügyfélközpontú követés nélküli UPU kiscsomagok, amelyek külföldön egyáltalán nem biztos, hogy kapnak szkennelést.

### Mennyi idő alatt kézbesít a China Post?

A kézbesítési idő a választott szolgáltatástól (EMS gyorsposta a hagyományos levélpostával vagy csomaggal szemben) és a célországtól függ, ezért kövesd az üzlet vagy a piactér rendelésénél mutatott becslést.

### Mit jelent az 已妥投 a China Post követésében?

Azt jelenti, hogy a csomagot kézbesítették (például `【英国】已妥投` = kézbesítve az Egyesült Királyságban). Mivel a végső kézbesítést a helyi nemzeti postád végezte, először az ő követésüket és kézbesítési igazolásukat ellenőrizd, ha semmi nem érkezett meg: lásd [kézbesítve, de nem kaptad meg](guide:delivered-not-received).

### Ki kézbesíti a China Post csomagokat az USA-ban, az Egyesült Királyságban, Írországban, Kanadában vagy Ausztráliában?

A saját nemzeti postád pontosan ugyanazzal a `CN` számmal: az USPS az USA-ban, a Royal Mail az Egyesült Királyságban (`E…CN` EMS küldeményeknél a Parcelforce), az An Post Írországban, a Canada Post Kanadában és az Australia Post Ausztráliában.

:::sources
- [China Post: Introduction to China Post Group](https://english.chinapost.com.cn/en/folder/1408/3969-1.htm) – állami tulajdonú nemzeti posta
- [China Post: EMS and Logistics](https://english.chinapost.com.cn/en/folder/1408/3923-1.htm) – EMS márka
- [China Post: Contact us](https://english.chinapost.com.cn/en/category/1408/3925-1.htm) – követési oldalak, hivatalos tudakozódás a feladó részéről
- [China Post: Home page (English)](https://english.chinapost.com.cn/) – Logistics and EMS és Postal Business számok
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – számformátum, szolgáltatási betűk, követés nélküli U sorozat, egy szám küldeményenként
- [GOV.UK: Tax and customs for goods sent from abroad: Overview](https://www.gov.uk/goods-sent-from-abroad) – a Royal Mail viszi át az árut a brit vámon, és szól, ha áfa vagy vám fizetendő
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – termékfajtánként 2 € 2026. november 1-től, a pénztárnál vagy kézbesítés előtt a postának fizetve
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – Kanadába érkező csomagok, feladó vizsgálata, határidők
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – a követés a feladó ország szolgáltatásától függ
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – akár 15 nap
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – külföldről érkező küldemények: tudakozódás a feladó postájánál
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – a China Post szkennelési szövegei, telefonszám-ellenőrzése, a nyilvános böngészős előnézet és mit mutat a Peek
:::
