---
title: Shouwu csomagkövetés: SWECN…YQ számok, státuszok és átadás
description: Kövesd a Shouwu International (守务国际) csomagodat Kínából: SWECN…YQ számformátum, státuszok jelentése, helyi kézbesítő az EU-ban, UK-ben és USA-ban.
slug: shouwu-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

A Shouwu International (守务国际, más néven SWE) egy sanghaji logisztikai vállalat, amely kínai online eladók csomagjait szállítja Európába és az Egyesült Államokba, ahol helyi posta vagy futárszolgálat kézbesíti azokat. Ha egy webáruház a Shouwunál adta fel a rendelésed, a szám `SWECN` betűkkel kezdődik és `YQ`-ra végződik: illeszd be a fenti mezőbe vagy a Shouwu saját követőjébe az [admin.shshouwu.com](https://admin.shshouwu.com/track.html) oldalon. A számot a webáruház adja meg a rendelés szállítási adatai között.

## Shouwu csomagszám: hogyan néz ki

A Shouwu fuvarlevelei `SWECN`, tizenkét számjegy és `YQ`, összesen 19 karakter. Kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `SWECN482910573649YQ` | `SWECN`, tizenkét számjegy és `YQ`: Shouwu fuvarlevél. |
| `SWECN48291057364YQ` | Csak tizenegy számjegy: nem a Shouwu formája. Ellenőrizd, hiányzik-e egy számjegy. |
| `JSEAA4829105736YQ` | Szintén `YQ`-ra végződik, de `JSE`-vel kezdődik: [JS Express](carrier:js-express) szám. |

Más kínai szállítmányozók fuvarlevelei is `YQ`-ra végződnek saját kezdőbetűkkel, és a Peek katalógusában többnyire tíz számjeggyel. Az `SWECN` és a tizenkét számjegy a Shouwut jelöli. A szóközök, kötőjelek és kisbetűk nem számítanak a Peekben.

**Hol találod meg.** Ha nincs a webáruház szállítási e-mailjében vagy a rendelési oldaladon, lásd: [hogyan találd meg a csomagszámod](guide:find-tracking-number) (angolul).

**Előfordulhat, hogy a futár számát kapod meg helyette.** A Shouwu hagyja, hogy az eladó válassza ki, melyik számot adja tovább: a Shouwu saját számát, amely elejétől a végéig követi a csomagot, vagy a te országodban kézbesítő futárszolgálat számát. Így egy Shouwu csomag az Egyesült Királyságban [Royal Mail](carrier:royal-mail), Yodel vagy [Evri](carrier:evri), az Egyesült Államokban pedig [USPS](carrier:usps) számmal is érkezhet hozzád. Illeszd be azt is nyugodtan: a Peek több mint 5500 fuvarozót követ.

**Követési link.** A Shouwu „Copy Link” gombja `?q=` paraméterrel és a számmal ad linket a követőjére. Ez megnyitja az adott csomagot, és az egész linket beillesztheted a Peekbe. A Shouwu követője egyszerre legfeljebb 40 számot kezel, soronként egyet.

## Shouwu követési státuszok magyarázata

A Shouwu követője kínai címsor alatt angolul jelenik meg. Minden csomaghoz ad egy státuszt és a célországot, majd az egyes beolvasások időpontját és szövegét, a helyszín nélkül.

| A Shouwu státusza | Mit jelent ez neked | Mit mutat a Peek |
| --- | --- | --- |
| `Not Found` | A Shouwunak még nincs adata erről a számról: „We seem can't identify the number.” | „Waiting for Shouwu International” |
| `Preparing` | A Shouwu magyarázata szerint a kínai raktárának átadott, illetve ott mért és lezárt csomag. Már az első beolvasás előtt megjelenhet. | „Label created”, majd „Received by carrier” a partner felvétele vagy raktári beolvasás után |
| `In Transit` | Bármi a fuvarozónak való átadástól a vámon át a te országodon belüli szállításig. | „In transit”, vagy a legújabb beolvasás szakasza, például „At customs”; „Label created”, amíg csak a rendelési adatok és a `Carrier received the shipment` szerepel |
| `Undelivered` | Egy kézbesítési kísérlet sikertelen volt. | „Delivery attempted”, vagy „Ready for pickup” illetve „Returned to sender”, ha a legújabb beolvasás ezt mondja |
| `Delivered` | Kézbesítve a címzettnek. | „Delivered” |

A Shouwu a státuszait úgy nevezi, hogy „auto-judged by the system” (a rendszer automatikusan ítéli meg) és „only for information reference use” (csak tájékoztató jellegű). A beolvasások többet mondanak:

| Mit ír a Shouwu | Mit jelent ez neked | Mit mutat a Peek |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Az eladó lefoglalta a szállítást. A Shouwunál még nincs a csomag. | „Label created” |
| `Carrier received the shipment` | A Shouwu két órával a rendelési adatok után, napokkal az első raktári beolvasás előtt írja be: még senkinél sincs a csomag. | „Label created” |
| `Picked up by Shipping Partner` | A Shouwu szállítási partnere átvette a csomagot az eladótól: az első beolvasás a rendelési adatok után. | „Received by carrier” |
| `Arrival processing center` | A Shouwu kínai raktára átvette a csomagot. | „Received by carrier” |
| `Package processing completed` | A raktár végzett vele a repülőút előtt. | „Received by carrier” |
| `Shipment started the customs clearance process at origin` | Megkezdődött a kínai exportvámkezelés, rutinlépés a repülés előtt. A vám nem tartja vissza a csomagot. | „In transit” |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Az átrakodó raktárból a repülőtérre küldve, ahol zajlik a kínai exportvámkezelés: nem a te országod vámja. | „In transit” |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Kína elengedte exportra; nincs feltartóztatás. | „In transit” |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Az indulási repülőtéren az exportvámkezelés után, repülőre rakodás alatt. | „In transit” |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | A sanghaji repülőtéren, majd kirepült Kínából. | „In transit” |
| `The ship has already set sail` | Tengeri vonalon: a hajó kifutott Kínából az exportvámkezelés után, mielőtt a külföldi kikötőbe érne. | „In transit” |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Megérkezett a te országodba. | „In transit” |
| `NOA received` | Az országodban lévő ügynök megkapta a légitársaság érkezési értesítését; a vám következik. | „In transit” |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Az országod vámhivatala végzi a vámkezelést. | „At customs” |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Az országod vámhivatala átengedte. | „In transit” |
| `Scheduled For Delivery` | A Shouwu sora az importvámkezelés után, napokkal a futár depója és kiszállítási köre előtt: a kézbesítés tervezve van, még nem zajlik. | „In transit” |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Átadva a te országodban kézbesítő futárszolgálatnak, nem neked kézbesítve (a „deliverey” a Shouwu elírása). | „In transit” |
| `Your consignment has been picked up` | A futár felvette a csomagot a Shouwu külföldi depójából a vám után: nem az eladótól való felvétel (az a `Picked up by Shipping Partner` az elején), és nem a te átvételed. | „In transit” |
| `Picked up` | Az Egyesült Államokban a FedEx felvette a csomagot a Shouwu depójából az importvámkezelés után (a sor megadja a várost és az irányítószámot). Nem az eladótól való felvétel (`Picked up by Shipping Partner`) és nem a te átvételed. | „In transit” |
| `Arrived at FedEx location`, `Departed FedEx location` | A FedEx saját beolvasásai az amerikai létesítményeiben, miután átvette a csomagot a Shouwu depójából. | „In transit” |
| `The shipment has been processed in the destination parcel center` | A DHL feldolgozta a címedet kiszolgáló csomagközpontban a kézbesítési kör előtt. | „In transit” |
| `Mis routed` | A Németországban kézbesítő futár rossz létesítménybe küldte a csomagot és továbbirányítja: késedelem, nem megállás. A kézbesítési kör még aznap elindulhat. | „In transit” |
| `Out for delivery` | A helyi futár kézbesítési körén. | „Out for delivery” |
| `Abnormal delivery` | A kör nem sikerült. A futár indoka külön beolvasásként, hegyes zárójelekben következik, például `<Incorrect address.>`. | „Delivery attempted” |
| `The recipient is unknown` | A DHL németországi köre nem talált ilyen címzettet a címen; a csomag visszamegy. | „Delivery attempted” |
| `Shipment will be returned to origin-Bad address` | A DHL visszaküldi a csomagot, mert nem találta a címet: úton van vissza, még nincs a feladónál. Kérdezd az eladót. | „Needs attention” |
| `Delivered by post man`, `This parcel has been delivered` | A helyi posta vagy futár kézbesítette. | „Delivered”, amint a Shouwu státusza `Delivered` lesz |
| `Shipment sent directly from parcel center to business customer` | A DHL a csomagközpontból közvetlenül üzleti címre kézbesítette. Ha a DHL visszaküldte a csomagot, ugyanez a sor azt jelenti, hogy a visszáru megérkezett a feladóhoz. | „Delivered”, vagy „Returned to sender” visszaküldés után |

Amikor Olaszországban az iMile kézbesít, a Shouwu előzményei az iMile sorait közvetítik a központ nevével `【】` zárójelekben (a tiédben más központ is állhat a `Milan center` vagy `ROM 10` helyett):

| Mit ír a Shouwu | Mit jelent ez neked | Mit mutat a Peek |
| --- | --- | --- |
| `【Milan center】Received.` | Az iMile központja megkapta a csomagot. | „In transit” |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Továbbítva az iMile kézbesítő állomására, majd megérkezett oda. | „In transit” |
| `【ROM 10】Shipment out for delivery.` | Az iMile kézbesítési köre. | „Out for delivery” |
| `<User not at home>`, `【ROM 10】 Back To DS.` | A futár nem talált otthon, a csomag visszakerült a kézbesítő állomásra. | „Delivery attempted” |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Két sikertelen kör után az állomás visszaküldi az iMile központjába. | „In transit” |
| `Back to Sender for reason: wrong recipient address or address related problem` | A sikertelen körök után az iMile visszaküldi a csomagot, itt a cím miatt (a kettőspont után más ok is állhat): úton van vissza, még nincs a feladónál. Kérdezd az eladót. | „Needs attention” |
| `【Milan Transit Center】Order Closed.` | Az iMile kézbesítés nélkül lezárja a szállítási megbízást; kérdezd az eladót. | „Needs attention” |

**Amikor a DPD kézbesít.** Olyan vonalon, ahol a [DPD](carrier:dpd-de) kézbesít, a Shouwu előzményei a DPD szavaival folytatódnak, mindegyik végén ponttal: `In transit.`, majd `At parcel delivery centre.` — a DPD kézbesítő depója a kör előtt és egy sikertelen kör után ismét („In transit”) — és `Out for delivery.` („Out for delivery”). Az `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` hibás cím miatt sikertelen kör: a csomag a DPD depójába tér vissza, nem a feladóhoz („Delivery attempted”).

**Kínai nyelvű sorok.** Egyes csomagok kínai nyelvű sorokat is kapnak a Shouwutól, amelyeket a Peek változatlanul mutat. A `货物电子信息已经收到` (az áru elektronikus adatai megérkeztek) a rendelési adatokkal jön: „Label created”. Ezután mind „In transit”: `申报过港中` egy tételkód után (a tételt bejelentették a hongkongi közúti átkeléshez), `已到港，安排航班中` (az indulási kikötőben vagy reptéren, járatra vár), `预计23号的航班` (a lefoglalt járat, itt 23-ára; elöl `二程`-gel a második szakaszra), `航班已飞` és `二程航班已飞` (a járat vagy a második szakasz járata elindult) és `已落地` (leszállt). Az `已落地，清关提货中` (leszállt, vámkezelés és légitársaságtól való felvétel folyamatban) „At customs”; a `清关完成` (vámkezelve) és a `已交仓扫描` (beolvasva a kézbesítő futár depójában) ismét „In transit”.

**Órákkal elcsúszott időpontok.** A Shouwu rendszere minden beolvasás helyi idejét úgy rögzíti, mintha pekingi idő lenne — a külföldi beolvasásokat is —, a követője pedig ezt jeleníti meg a te időzónádban. Így egy brit vagy amerikai beolvasás órákkal korábbinak látszik, a repülés pedig órákkal rövidebbnek. A sorok sorrendjére figyelj. A Peek a helyszín vagy a csomag aktuális szakasza alapján határozza meg az egyes beolvasások óráját, és a te eszközöd időzónájában jeleníti meg őket; a `peektracker.com` oldalon és az iPhone és Android alkalmazásokban az előzmények a „Times are in your time zone:” sorral és az időzóna nevével végződnek.

## Ki kézbesíti a Shouwu csomagokat

A Shouwu azt közli, hogy közvetlenül együttműködik a USPS, Royal Mail, La Poste, DHL, DPD és Hermes szolgáltatókkal. Kínai nyelvű vonaloldalai országonként nevezik meg a futárokat:

- **Egyesült Királyság.** A brit vonalak az egész Egyesült Királyságot lefedik. Utolsó mérföldes futárjaik a Royal Mail, a Yodel és az Evri (ott `ERVI`-ként írva); az akkumulátoros termékek vonala főként a Royal Maillel megy.
- **Egyesült Államok.** Az amerikai vonalak az egész országot lefedik, főként a USPS kézbesít; a Peek által olvasott előzményekben a [FedEx](carrier:fedex) is kézbesít ott.
- **Európai Unió.** A Shouwunak vannak vonalai Németországba is — a vonaltól függően főként [DHL](carrier:dhl), [Hermes](carrier:hermes-de) vagy [DPD](carrier:dpd-de) kézbesíti —, Franciaországba (főként [Colissimo](carrier:la-poste)), Hollandiába (főként DHL), Svédországba (főként [Early Bird](carrier:early-bird)) és Olaszországba (gazdaságos vonal, 10–12 munkanap, UniUni és [Poste Italiane](carrier:poste-italiane); a Peek által olvasott előzményekben az [iMile](carrier:imile) is kézbesít ott a fenti sorokkal). Itt is előfordulhat, hogy az eladó a futár számát adja meg.
- **Írország, Kanada és Ausztrália.** A Shouwu nem sorol fel rájuk vonalat és nem nevez meg futárt. Kérdezd az eladót, ki kézbesít.

A Shouwu követője nem adja meg a futár nevét vagy számát azon túl, ami esetleg egy beolvasás szövegéből kiderül.

**Sikertelen kézbesítések.** A próbálkozások, értesítők és átvevőpontok a futár szabályait követik. Az `Undelivered` alatt a Shouwu követője arra kér, hogy vedd fel a kapcsolatot a fuvarozóval új kézbesítésért, vagy vedd át azonnal a csomagot a fuvarozó határideje előtt, különben „might be returned to the sender” (visszaküldhetik a feladónak). A Shouwu kínai nyelvű brit és amerikai vonalfeltételei szerint a kézbesíthetetlen csomagot nem küldik vissza Kínába, és alapértelmezés szerint megsemmisítik. Bárhogy is legyen, gyorsan reagálj az értesítőre. Lásd: [sikertelen kézbesítés](guide:missed-delivery) (angolul) és [át nem vett csomagok](guide:uncollected-parcel) (angolul).

## A Shouwu csomag nem érkezik meg vagy elakadt a követés

**`Not Found`.** A Shouwu négy okot ad: még nem vette át a csomagot, még nem olvasta be, rossz a szám, vagy a csomagot olyan régen adták fel, hogy a követése már eltűnt. Közlése szerint a feldolgozás általában néhány napot vesz igénybe. A Peek „Waiting for Shouwu International” feliratot mutat és tovább ellenőriz. Ha két nappal később a Shouwu még mindig nem ismeri a számot és semmi más nem válaszolt rá, a Peek ezt írja: „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.” Ellenőrizd a számot karakterről karakterre; ha néhány nap múlva sem jelenik meg semmi, kérdezd az eladót.

**Elakadt a `Preparing`, `Shipment information received` vagy `Carrier received the shipment` lépésnél.** A Shouwunál még nincs a csomag, vagy még nem indította el a raktárából. Kérdezd az eladót, mikor adta át.

**Elakadt a vámon.** A `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` vagy `已落地，清关提货中` után az országod vámhivatalára vár. Az uniós vonalakon az EU-n kívülről online vásárolt árukra immár terméktípusonként €3 vám vonatkozik legfeljebb €150 értékű csomagoknál (2026. július 1. óta), valamint értéktől függetlenül terméktípusonként €2 uniós kezelési díj (2026. november 1. óta); a Shouwu vonaloldalai nem mondják meg, ki fizeti ezeket. Ha importdíjakat kérnek tőled, lásd: [vámon tartott csomagok](guide:customs) (angolul).

**Semmi a `Delivery to local courier` után.** A futárnál van, de a Shouwu követője nem adja meg a futár számát. Kérd el a futár számát az eladótól, és illeszd be a Peekbe. További részletek: [miért áll le a csomagkövetés frissülése](guide:tracking-not-updating) (angolul) és [csomag követése Kínából](guide:tracking-from-china) (angolul).

**Kézbesítve, de nem érkezett meg.** A Shouwu vonalfeltételei szerint ha a futár oldala olyan kézbesítést mutat, amelyet nem kaptál meg, a Shouwu segít kivizsgálni, de nem fizet semmit. Ezért először a futárt kérdezd, aztán az eladót. Az Egyesült Államokban a USPS a feladástól számított 7 nap után elfogad Missing Mail keresést a feladótól vagy a címzettől. Lásd: [kézbesítve, de nem érkezett meg](guide:delivered-not-received) (angolul).

**Elveszett vagy sérült.** A Shouwu ügyfele az eladó, és a Shouwu vonalfeltételei szerint a feladástól számított 30 napon belül kell reklamálnia. Olyan csomagnál, amelyről a Shouwu raktári bevételezése után nincs kézbesítési beolvasás, a Shouwu a bejelentett értéket plusz a szállítási díjat fizeti, küldeményenként legfeljebb 200 jüant, szállítási kárra pedig semmit. Ezért kérj visszatérítést vagy új csomagot a webáruháztól vagy piactértől, és ne várj. Lásd: [elveszett csomagok](guide:lost-parcel) (angolul).

## Shouwu telefonszám és ügyfélszolgálat

Ahogy 2026. október 30-án olvastuk, a Shouwu weboldala, a `www.sedel.com`, kínai nyelvű, és szállítást foglaló eladóknak szól. Mobilszámokat sorol fel sanghaji központjához és öt fiókjához, valamint QQ csevegőlinket és WeChat kódokat. Nincs e-mail-cím, nincs kapcsolatfelvételi űrlap, nincs angol nyelvű elérhetőség és semmi a címzetteknek. A követőoldal egyáltalán nem ad meg elérhetőséget.

A rendelésedről az eladót kérdezd: ő rendelte meg a szállítást a Shouwunál és ő nyújthat be reklamációt. Magáról a kézbesítésről az országodban lévő futárszolgálatot kérdezd.

## Shouwu csomag követése a Peekkel

A [Peek](/) a formája alapján felismeri a Shouwu számot: `SWECN`, tizenkét számjegy és `YQ`, amelyet a katalógusában egyetlen más fuvarozó sem használ, és lekérdezi vele a Shouwu követőjét. Fiók, irányítószám vagy telefonszám nem szükséges.

A Peek a csomag szakaszát a Shouwu státuszából veszi a fenti táblázatok szerint, és megjeleníti a célországot, valamint minden beolvasást a helyszínével, amit a Shouwu oldala elhagy. A számjegyet tartalmazó helyszínek, például irányítószámok kimaradnak. A Shouwu nem ad meg kézbesítési becslést, ezért a Peek nem mutat várható kézbesítési dátumot.

Mivel nincs megnevezve futár, a Peek nem mutat „Delivery with” sort, és nem adja át a csomagot a futárnak akkor sem, ha az előzmények az iMile sorait közvetítik. Ha megvan a futár száma, add hozzá a Peekhez külön csomagként.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként, azon a napon pedig, amikor a csomag kiszállításra indul, helyi idő szerint reggel 6 órától legfeljebb 2 percenként ellenőriz, amíg a Shouwu saját követője válaszol; egyébként óránként. Követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, a kézbesítés napján pedig legfeljebb 15 percenként ugyanezzel a feltétellel. Két hír nélküli nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíthet minden beolvasásról, csak a fontos lépésekről (kézbesítés, átvétel, vám, sikertelen kísérletek és visszaküldések) vagy „Delivery only” módban. Nem tud helyetted kapcsolatba lépni a Shouwuval vagy az eladóval.

## Gyakori kérdések a Shouwu követésről

### Mi az a Shouwu International (守务国际)?

Egy sanghaji logisztikai vállalat, `上海守务国际物流有限公司`, amely határokon átnyúló online eladók csomagjait szállítja. Közlése szerint 2018-ban légi szállítmányozóként indult, majd 2019-ben fordult az Európába és az USA-ba szóló e-kereskedelmi vonalak felé.

### Hol tudok nyomon követni egy Shouwu csomagot?

A fenti mezőben, vagy a Shouwu angol követőjében az `admin.shshouwu.com` címen. Használd a teljes `SWECN…YQ` számot.

### Ki kézbesíti a Shouwu csomagokat az Egyesült Királyságban és az Egyesült Államokban?

Helyi posta vagy futár: a Shouwu vonaloldalai a Royal Mailt, a Yodelt és az Evrit nevezik meg az Egyesült Királyságban, és főként a USPS-t az Egyesült Államokban. Írországra, Kanadára és Ausztráliára nem nevez meg senkit, ezért kérdezd az eladót.

### Mennyi idő alatt kézbesít a Shouwu?

Az eladó által választott vonaltól függ. A Shouwu irányadó ideje 5–8 munkanap a brit normál vonalon, 10–12 a brit gazdaságoson, 6–8 az amerikai normálon és 8–12 az amerikai gazdaságoson. Az EU-ban 4–7 munkanap Németországba és Franciaországba, 4–8 Hollandiába és Svédországba, valamint 10–12 Olaszországba.

### Kit keressek egy eltűnt Shouwu csomag miatt?

Az eladót, akitől rendeltél: ő rendelte meg a szállítást a Shouwunál, és a feladástól számított 30 napon belül reklamálhat. A Shouwu nem tesz közzé elérhetőséget címzettek számára.

:::sources
- [Shouwu International: 守务国际包裹追踪 (csomagkövetés)](https://admin.shshouwu.com/track.html) – angol követő, 40 szám, státuszok és magyarázatuk, helyszín nélküli beolvasások, „Copy Link”, „Not Found”
- [Shouwu International: 首页 (főoldal)](http://www.sedel.com/) – elérhetőségi lista, QQ csevegés, cégnév
- [Shouwu International: 关于我们 (rólunk)](http://www.sedel.com/about-us.html) – 2018 és 2019, közvetlen partnerek
- [Shouwu International: 主营线路 (fő vonalak)](http://www.sedel.com/main-route.html) – vonalak országonként
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, számválasztás, 5–8 munkanap, nincs visszaküldés Kínába, reklamációk
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10–12 munkanap
- [Shouwu International: 英国带电 (UK, akkumulátoros)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – főként Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – főként USPS, 6–8 munkanap, nincs visszaküldés Kínába, reklamációk
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8–12 munkanap
- [Shouwu International: 德国标快 (Németország standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – főként DHL, számválasztás, 4–7 munkanap, reklamációk
- [Shouwu International: 德国经济 (Németország economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – főként Hermes, 4–7 munkanap
- [Shouwu International: 德国带电 (Németország, akkumulátoros)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – főként DPD, 4–7 munkanap
- [Shouwu International: 法国标快 (Franciaország standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – főként Colissimo, 4–7 munkanap
- [Shouwu International: 荷兰标快 (Hollandia standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – főként DHL, 4–8 munkanap
- [Shouwu International: 瑞典经济 (Svédország economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – főként EarlyBird, 4–8 munkanap
- [Shouwu International: 意大利经济 (Olaszország economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni és Poste Italiane, számválasztás, 10–12 munkanap
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 vám 2026. július 1-től, €2 kezelési díj 2026. november 1-től
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – feladók vagy címzettek, 7 naptól
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – számformátum, követő és link, státuszok, beolvasási szövegek és szakaszok (export és célországi vámkezelés, reptéri rakodás és átadás november 9. óta, partneri felvétel az eladótól, FedEx felvétele az amerikai depóból és Kínából induló hajó november 14. óta, FedEx saját beolvasásai és DHL üzleti kézbesítése november 15. óta), Olaszországban közvetített iMile sorok (visszaküldéssel együtt), DPD sorai, órák, helyszínek, mit mutat a Peek
:::
