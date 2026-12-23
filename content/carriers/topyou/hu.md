---
title: TopYou csomagkövetés: TYZR számok, státuszok és kézbesítés
description: Kövesd a TopYou (通邮 / SZTY56) csomagodat Kínából: TYZR…YQ számok, státuszok jelentése, kézbesítő futárok (USPS, GOFO, iMile, DPD) és sencseni elérhetőség.
slug: topyou-csomagkovetes
published: 2026-11-29
updated: 2026-12-24
---

A TopYou (通邮, Tongyou, 通邮集团 vagy SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, amely saját közlése szerint 2016-ban alakult Sencsenben) Kínából nemzetközi vonalakat üzemeltető, határon átnyúló szállítmányozó. Illeszd be a 17 karakteres `TYZR…YQ` fuvarlevélszámodat a fenti mezőbe (vagy nagybetűkkel a `track.szty56.com` oldalon), hogy kövesd Sencsentől az exporton, repülésen, vámon és az utolsó mérföldes átadáson át — például az USPS-nél az USA-ban, a GOFO-nál Franciaországban és Olaszországban, az iMile-nál Németországban vagy a DPD-nél Ausztriában.

## TopYou követési szám: hogyan néz ki

A TopYou fuvarlevelei TYZR, egy betű, tíz számjegy és YQ elemekből állnak, összesen 17 karakterből; némelyikben az R helyén más betű szerepel. Kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, egy betű, tíz számjegy és YQ: TopYou fuvarlevél. |
| `TYZRA000000017YQ` | Csak kilenc számjegy: nem a TopYou formátuma. Ellenőrizd, nem hiányzik-e egy számjegy. |
| `JXCAB0000000017YQ` | Szintén YQ-ra végződik, mint más kínai szállítmányozók fuvarlevelei, de JXC-vel kezdődik: [Juxi Express](carrier:juxi-express) szám. |

A szóközök és a kisbetűk nem számítanak, amikor a számot a Peekbe illeszted. A TopYou saját követője, a [track.szty56.com](https://track.szty56.com/), megkülönbözteti a kis- és nagybetűket, ezért oda nagybetűkkel írd be a számot. Ha nem találod a rendelésed adatai között, nézd meg, [hogyan találod meg a követési számot](guide:find-tracking-number).

**Második szám.** A TopYou nyilvántartása a kézbesítő futár saját számát is tartalmazhatja, amelyet a TopYou követője megjelenít.

**A számot másold, ne linket.** A Peek nem olvas linkeket a TopYou követőjéről: magát a számot illeszd be.

## TopYou követési státuszok jelentése

A TopYou angolul írja a szkenneléseit. A csomag útjának sorrendjében:

| A TopYou szövege | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Parcel Data Received` | Az üzlet elküldte a csomag adatait a TopYou-nak, de a csomag még nincs a TopYou-nál. | „Label created” |
| `Arrived at the first mile sorting center` | A csomag a TopYou kínai raktárában van: az első szkennelés a TopYou kezében. | „Received by carrier” |
| `Departed from the first mile sorting center` | Elhagyta azt a raktárt. | „In transit” |
| `Arrived at airport of the original country` | Az indulási repülőtéren van, a repülés előtt. | „In transit” |
| `Departed from Airport to destination country` | A járat elindult az országod felé. | „In transit” |
| `Arrived at destination airport` | Megérkezett az országodba. | „In transit” |
| `Departed from customs of` | Az országod vámhatósága kiadta. A TopYou üresen hagyja az országot az „of” után, a Peek pedig elhagyja az „of” szót. | „In transit” |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | Az USA-ban: a repülés után az USPS átvette a csomagot a TopYou-tól. Nem új küldemény. | „In transit” |

**Újabb fuvarlevelek.** A TopYou az újabb fuvarlevelein eltérően fogalmaz meg néhány azonos lépést:

| A TopYou szövege | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Carrier received the shipment` | A csomag a TopYou-nál van Kínában: az első szkennelés. | „Received by carrier” |
| `Shipment arrived at a carrier facility` | Továbbhalad a TopYou első raktárából. A csomagot nem veszik fel újra. | „In transit” |
| `Shipment started the customs clearance process at origin` | Kínai kiviteli vámkezelés, rutin lépés a repülés előtt. A vám nem tartja vissza, és nem a te országod behozatali vámja. | „In transit” |
| `Shipment arrived in the destination country` | Megérkezett az országodba. | „In transit” |
| `Shipment started the customs clearance process at destination` | Az országod behozatali vámhatóságánál van. | „At customs” |
| `Shipment completed the customs clearance process at destination` | Vámkezelve, úton a kézbesítő futárhoz. | „In transit” |
| `Shipment is out for delivery` | Még nincs kiszállításon, bármit is mond a szöveg: Franciaországban és Olaszországban a GOFO első elosztóközpontjának történő átadást jelöli, napokkal azelőtt, hogy a GOFO sofőrje elindulna. | „In transit” |

**Posta által kézbesített vonalak.** Azokon a vonalakon, amelyeket az országod postája kézbesít, a TopYou egészen az országod vámjáig egy újabb módon fogalmazza a szkenneléseit:

| A TopYou szövege | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Accepted by carrier` | A csomag a TopYou-nál van Kínában: az első szkennelés. | „Received by carrier” |
| `Inbound in sorting center` | Percekkel később beérkeztetve a TopYou első raktárában. Még nem mozdult tovább. | „Received by carrier” |
| `Outbound in sorting center` | Elhagyta azt a raktárt. A TopYou hozzáteszi a `, Lastmile Number:` részt és a posta számát; a Peek elhagyja ezt a sorvéget. | „In transit” |
| `Received by line-haul`, `Hand over to airline` | Átvéve szállításra, majd átadva a légitársaságnak. | „In transit” |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Köztes megálló az országod felé. | „In transit” |
| `Airline arrived at destination country`, `Arrive at destination country` | Megérkezett az országodba. | „In transit” |
| `Export clearance success` | A kínai kiviteli vám átengedte. Nincs visszatartva. | „In transit” |
| `Import clearance success` | Az országod vámja átengedte a posta számára. A posta ettől még mutathat saját vámszkenneléseket. | „In transit” |
| `Customs Clearance Completed Successfully` | Az országod vámja átengedte, percekkel a kézbesítő futárnak történt átadás után, amelynél most a csomag van. | „In transit” |

**A kézbesítő futár szkennelései.** Az átadás után a TopYou követője folytathatja a kézbesítő futár saját szkenneléseivel: az USA-ba tartó csomagnál az USPS-ével, Franciaországban és Olaszországban a GOFO-éval, például `Arrived at sorting center`, `The package left sorting center` és `Package departed from sorting center` (a GOFO egyik elosztóközpontjában vagy annak elhagyásakor: „In transit”), `Arrived at GOFO Regional Destination Facility` (a GOFO regionális depójában: „In transit”) és `The driver is out for delivery` (a GOFO sofőrje hozza: „Out for delivery”).

Németországban az iMile szkennelései az iMile lépésneveként, vesszővel és az iMile mondatával érkeznek: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (továbbküldve egy iMile központból: „In transit”), `Delivery, Your order has arrived at 【Dortmund01】` (a kézbesítést végző iMile állomáson: „In transit”), `Delivery, Your order has assigned delivery drvier.` (a sofőrt kijelölték, de még nem indult el; az elírás az iMile-é: „In transit”) és `Delivery, Our delivery associate is out for delivery.` (az iMile sofőrje hozza: „Out for delivery”). A `Delivery` szóval kezdődő sor tehát nem jelenti, hogy a sofőr elindult. Egy olyan iMile-sor, amely nem mozdít semmit, például egy leltár, változatlanul hagyja a státuszt. A `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.` kezdetű átvételi értesítés azt jelenti, hogy a csomag ott vár rád, hogy az átvételi kódoddal átvedd: „Ready for pickup”.

Ausztriában a DPD szkennelései a DPD angol szövegeivel jelennek meg: `In parcel delivery center` (a DPD kézbesítő depójában: „In transit”), `In delivery` (a DPD sofőrje hozza: „Out for delivery”), `Unfortunately, consignee not present. Notification was left.` (senki nem volt ott, a DPD értesítőt hagyott: „Delivery attempted”), `Parcel was handed over to Pickup parcel shop` és `Takeover by Pickup parcel shop` (egy DPD Pickup csomagponton vár rád: „Ready for pickup”), valamint `Parcel was not picked up` (nem vetted át időben, így a DPD visszaküldi a feladónak: „Needs attention”).

Ha két nap telik el új szkennelés nélkül, a TopYou maga írja ki a `Parcel in transit` sort („In transit”): ez a TopYou értesítése, nem új szkennelés, és még nem jele annak, hogy a futár már viszi hozzád a csomagot.

## Ki kézbesíti a TopYou csomagokat

**Egyesült Államok.** A repülés után az USPS veszi át a csomagot a TopYou vonalától, és a TopYou követője folytathatja a szkenneléseivel. A TopYou rekordban szereplő második szám ekkor az, amellyel az [USPS](carrier:usps) követi.

**Franciaország és Olaszország.** A GOFO kézbesíthet: [GOFO France](carrier:gofo-fr) vagy [GOFO Italy](carrier:gofo-it). A TopYou követője az átadást `Shipment is out for delivery` sorral mutatja, majd a GOFO szkenneléseivel.

**Németország.** Az [iMile](carrier:imile) kézbesíthet, és a TopYou követője ezután az iMile szkenneléseivel folytatja.

**Ausztria.** A [DPD Austria](carrier:dpd-at) kézbesíthet, és a TopYou követője ezután a DPD szkenneléseivel folytatja.

**Máshol.** A TopYou nyilvántartása megadhatja a kézbesítő futár számát, de a nevét nem, és a TopYou vonal neve sem árulja el, amelyen a csomag utazik: egy vonal viselheti másik futár nevét is. Posta által kézbesített vonalon a posta száma az `Outbound in sorting center` sor végét is lezárja a `Lastmile Number:` után. Kérdezd tehát az eladót, melyik cég kézbesíti a rendelésedet.

## A TopYou csomag nem érkezik meg vagy elakadt a követés

**Elakadt a `Shipment started the customs clearance process at destination` státuszon.** A csomag az országod vámhatóságánál van. Ha importköltségeket kérnek tőled — amelyek az EU-ban immár termékfajtánként 2 € kezelési díjat is tartalmaznak (2026. november 1. óta) —, lásd [vámon megakadt csomagok](guide:customs); ha napokig ott marad, szólj az eladónak. További részletek: [miért áll le a csomagkövetés frissülése](guide:tracking-not-updating).

**Semmi a `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` vagy `Import clearance success` után.** A csomagnak már a kézbesítő futárnál kell lennie. Keresd a számát a TopYou követőjében, vagy kérdezd meg az eladót, melyik futár kézbesít és milyen számon. Háttér: [csomagkövetés Kínából](guide:tracking-from-china).

**Nem található vagy még nincs szkennelés.** A TopYou követője ismeretlen számra 查询不到 (nem található) választ ad, az első szkennelés előtt pedig 暂无轨迹信息 (még nincs követési adat) választ adhat. A Peek ekkor „Waiting for TopYou” üzenetet mutat, és tovább ellenőriz; ha a TopYou két nappal később sem ismeri a számot és más sem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. A Peek a TopYou válaszából felismeri, ha a TopYou nyilvántartja a küldeményt, de még nem szkennelte. A TopYou ekkor ismeri a számot: a Peek tovább ellenőriz, és „Waiting for TopYou” státuszt mutat a szám ellenőrzésére való felszólítás nélkül. Ha a TopYou egy napja vagy hosszabb ideje csak `Parcel Data Received` sort mutat, a Peek azt írja: „The sender hasn’t handed it to TopYou yet.” Kérdezd meg az üzletet, mikor adja fel. Ellenőrizd a számot karakterről karakterre az eladó üzenete alapján; ha pár nap múlva sem érkezik semmi, kérdezd meg az eladót, tényleg feladták-e a csomagot.

**Kézbesítve, de nem érkezett meg semmi.** USA-ba érkező, USPS által kézbesített csomagnál: kérdezz rá a postahivatalodban, majd szólj az eladónak. Bővebben: [kézbesítve, de nem kaptad meg](guide:delivered-not-received).

**Elveszett vagy visszaküldték.** A csomagot az eladó rendelte meg a TopYou-nál, így visszatérítést vagy új csomagot az eladótól vagy a piactértől kérj. Lásd: [elveszett csomagok](guide:lost-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

## TopYou telefonszám és ügyfélszolgálat

A 2026. december 23-i állapot szerint a TopYou weboldala, a [szty56.com](https://www.szty56.com/), egy sencseni telefonszámot ad meg, +86 755 8181 9898 (Kínán belül 0755-81819898), egy tájékoztató vonalat, +86 180 2584 4454, és az `2543370662@qq.com` e-mail-címet, munkanapokon 9:00 és 18:00 közötti nyitvatartással, időzóna nélkül. Címzettek számára nem nevez meg ügyfélszolgálatot: ügyfelei a vele szállító üzletek. A csomagot az eladó foglalta a TopYou-nál, így a rendelésed ügyében tőle kérdezz, vagy a piactértől, ha az eladó nem válaszol.

## TopYou csomag követése a Peekkel

A [Peek](/) a formájáról felismeri a TopYou számot: TYZR, egy betű, tíz számjegy és YQ, amelyet a katalógusában egyetlen más futár sem használ. Ha az R helyén másik betű áll, az alakzat csak gyenge egyezés: a Peek „Checking tracking services…” feliratot mutat, és megkérdezi a TopYou követőjét, ismeri-e a számot. A Peek csak e két alakzat számait kérdezi meg a TopYou követőjétől. Ha csak a kézbesítő futár száma van meg, azt illeszd be helyette: a Peek több mint 5500 futárt követ.

A Peek a TopYou saját követőjét olvassa, és megjeleníti a státuszt, minden szkennelést a TopYou vagy az általa továbbított futár szavaival, a célországot és a TopYou nyilvántartásában szereplő súlyt. Az olyan helynév, amely csak egy ország, kimarad a TopYou saját szkenneléseiből, így a kínai repülőtéri szkennelés nem tűnik úgy, mintha a te országodban történt volna. Ha a TopYou rekord kézbesítettnek vagy visszaküldöttnek jelöli a csomagot, a Peek „Delivered” vagy „Returned to sender” státuszt mutat akkor is, ha az utolsó szkennelés szövege nem ezt mondja. A TopYou saját szkennelései pekingi idő szerintiek. A továbbított kézbesítői szkenneléseknél a TopYou követője nem mindig adja meg a helyes időzónát, ezért a Peek kikövetkezteti az idejüket; mindet az eszközöd időzónájában mutatja. Várható kézbesítési dátum nincs: a TopYou nem ad meg ilyet.

Ha a TopYou rekord tartalmazza a kézbesítő futár számát, a Peek kipróbálja az országod postájánál, ha az érvényes nemzetközi postai küldeményszám (két betű, kilenc számjegy helyes ellenőrző számmal, két betű), egyébként pedig annál az egy futárnál, amelyhez a formátum biztosan tartozik, feltéve, hogy a Peek olvassa annak a futárnak a saját követőjét. Amint az a futár legalább olyan friss szkennelést mutat, mint a TopYou legutóbbija, a Peek ott követi a csomagot, és mindkét számot mutatja, megtartva a TopYou szkenneléseit az előzményekben. Az olyan számot, amelyet a Peek nem tud egyetlen futárhoz kötni — például a puszta 20 számjegyet, amelyet az USPS és mások is használnak —, nem próbálja meg: a Peek marad a TopYou követőjénél, amely a kézbesítő futár szkenneléseit is mutathatja.

A Peek legfeljebb 10 percenként ellenőriz, amíg nyitva van nálad a csomag, vagy a kézbesítés napján bekapcsolt értesítésekkel (egyébként óránként), és óránként, miután a TopYou elcsendesedett: 12 óra után új szkennelés nélkül, amíg a csomag még „Label created” vagy „Received by carrier” státuszban van, illetve két nap után bármely más lépésnél, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Amint a csomag kiszállítás alatt van, legfeljebb 2 percenként ellenőriz: azon a napon helyi idő szerint reggel 6 órától, amíg a TopYou saját követője válaszol. Követési szolgáltatásokon keresztül óránként ellenőriz, csendes nap után 3 óránként, a kiszállításra indulás napján pedig legfeljebb 15 percenként, amíg nyitva van a csomag vagy be vannak kapcsolva az értesítések. Amikor egy másik futár átveszi a kézbesítést, a Peek a kézbesítő futár ütemét követi. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíthet minden szkennelésről, csak a fontos lépésekről vagy „Delivery only” módban. Az „Important steps” (kézbesítés, átvétel, vám, sikertelen kézbesítési kísérletek és visszaküldések) riaszt az országod vámjáról (`Shipment started the customs clearance process at destination`), a GOFO `The driver is out for delivery` és az iMile `Delivery, Our delivery associate is out for delivery.` soráról, valamint a kézbesítésről, de nem a kínai kiviteli vámról, a repülésről, a vámkiadásról vagy a `Shipment is out for delivery` sorról. A Peek nem tud helyetted kapcsolatba lépni a TopYou-val vagy az eladóval.

## Kérdések a TopYou csomagkövetésről

### Mi az a TopYou (通邮 / SZTY56)?

A 深圳市通邮物流科技（集团）股份有限公司, más néven 通邮集团, Tongyou vagy SZTY56, egy határon átnyúló szállítmányozó a kínai Sencsenben. Saját közlése szerint 2016-ban alakult, kirendeltségekkel és elosztóközpontokkal rendelkezik Sencsenben, Kantonban, Sanghajban és más kínai városokban, és naponta több mint 800 000 rendelést kezel.

### Hogyan néz ki egy TopYou követési szám, és miért nem található?

A TopYou fuvarlevelei 17 karakteresek: `TYZR` (vagy `TYZ` és egy másik betű), egy betű, tíz számjegy és `YQ`. A TopYou követője a track.szty56.com oldalon megkülönbözteti a kis- és nagybetűket, és ismeretlen számnál 查询不到, az első szkennelés előtt pedig 暂无轨迹信息 választ ad.

### Miért mutatja a TopYou az országomat, mielőtt a csomagom elhagyná Kínát?

Mert a TopYou követője a saját szkennelései mellé írja a célországot, már az indulási repülőtéren is. A szövegre hagyatkozz: az `Arrived at airport of the original country` azt jelenti, hogy a csomag még a járatára vár.

### Ki kézbesíti a TopYou csomagokat az USA-ban, Európában és máshol?

Az Egyesült Államokban a repülés után az USPS veszi át. Franciaországban és Olaszországban a GOFO lehet, Németországban az iMile, Ausztriában pedig a DPD. Máshol a TopYou nyilvántartása mutathat egy második követési számot a futár megnevezése nélkül: kérdezd meg az eladót, melyik cég kézbesít.

### Hogyan lépjek kapcsolatba a TopYou-val késedelmes vagy eltűnt csomag miatt?

Először az eladót vagy a piacteret kérdezd, mivel a szállítást az üzlet rendelte meg a TopYou-nál. A TopYou weboldala, a szty56.com, egy sencseni telefonszámot ad meg (+86 755 8181 9898, munkanapokon 9:00–18:00), de címzetti ügyfélszolgálatot nem.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefonszám, nyitvatartás
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – 2016-os alapítás, kirendeltségek, napi rendelésszám, szolgáltatások
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – a TopYou követője
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € uniós kezelési díj 2026. november 1-től
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – távértékesítésben eladott termékfajtánként 2 €, értéktől függetlenül
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – cégnév és más nevek, TYZR számformátum, nagybetűk a TopYou követőjén, a Peek által olvasott linkek hiánya, szkennelési szövegek és szakaszaik, célország a TopYou saját szkennelései mellett, pekingi idő és a továbbított szkennelések időzónái, az USPS átvétele az USA-ban, GOFO Franciaországban és Olaszországban, iMile Németországban és DPD Ausztriában, a kézbesítő futár továbbított szkennelései és átvételi pont értesítése, a második szám, a Lastmile szám postai vonalon és a vonal neve, ismeretlen számok és szkennelés nélküli számok, a csomag adatai mielőtt a TopYou megkapná, mit mutat a Peek és hogyan adja át a csomagot
:::
