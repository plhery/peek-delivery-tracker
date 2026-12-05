---
title: WanbExpress követés: WNB…YQ számok, állapotok és kézbesítés
description: Kínából érkező WanbExpress (Wanb Express / WANB) csomag követése: WNB…YQ számok, leolvasások, helyi fuvarozók (iMile, InPost, Poste Italiane) és vám.
slug: wanbexpress-csomagkovetes
published: 2026-10-30
updated: 2026-11-27
---

A WanbExpress (Wanb Express, WanBang Express vagy WANB) egy kínai határokon átnyúló fuvarozó, amelynek leolvasásai Kínából kifelé, a repülőúton és a vámon át követik a csomagokat, mielőtt helyi fuvarozóknak, például az iMile-nak (Németország), az InPostnak (Egyesült Királyság) vagy a Poste Italianénak (Olaszország) átadná őket. Illeszd be a 17 karakteres `WNB…YQ` fuvarlevélszámodat a fenti mezőbe, vagy ellenőrizd a `tracking.wanbexpress.com` oldalon (reCAPTCHA-val védett), hogy lásd a leolvasásokat és a kézbesítő fuvarozó nyomkövetési számát.

## WanbExpress nyomkövetési szám: hogyan néz ki

A WanbExpress fuvarlevélszámai WNB, két betű, tíz számjegy és YQ karakterekből állnak, összesen 17 karakter. Kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, két betű, tíz számjegy és YQ: WanbExpress fuvarlevél. |
| `WNBKG482910573YQ` | Csak kilenc számjegy: nem a WanbExpress elrendezése. Ellenőrizd, nem hiányzik-e egy számjegy. |
| `JSEKG4829105736YQ` | Szintén YQ-ra végződik, de JSE-vel kezdődik: [JS Express](carrier:js-express) szám. |
| `JXCKG4829105736YQ` | Elöl JXC: [Juxi Express](carrier:juxi-express) szám. |

Több kínai szállítmányozó végződteti YQ-ra a fuvarleveleit, mindegyik saját kezdőbetűkkel: a WNB jelöli a WanbExpresst. A szóközök, kötőjelek és kisbetűk nem számítanak, amikor beilleszted a számot a Peekbe.

**Hol találod.** A webáruház a feladási e-mailjében vagy a rendelési oldaladon adja meg a számot. Ha nem találod, nézd meg, [hogyan találhatod meg a nyomkövetési számodat](guide:find-tracking-number).

**Követési link.** A WanbExpress követőjére mutató, `?trackingNumbers=` és egy számmal végződő link pontosan azt az egy csomagot nyitja meg. A WNB szám az egyenlőségjel utáni rész: másold onnan a Peekbe.

**Második szám.** A WanbExpress követője azt a számot is mutathatja, amelyet a kézbesítő fuvarozó használ a csomaghoz. Az a szám a másik fuvarozóhoz tartozik: keresd le annak követőjén, vagy illeszd be a Peekbe külön csomagként.

## A WanbExpress követési állapotainak magyarázata

A WanbExpress leolvasásai angol nyelvűek, mindegyiknél időponttal és néha hellyel. Itt szerepelnek abban a sorrendben, ahogyan a Peek kódja felsorolja őket:

| A WanbExpress ezt írja | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | A webáruház lefoglalta a csomagot és elküldte az adatokat. A csomag még nincs a WanbExpressnél. | „Label created” |
| `Parcel received at Shenzhen Sorting Centre.` | A kínai sencseni elosztóközpontnál van a csomag: magának a csomagnak az első leolvasása. | „Received by carrier” |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Szortírozva, majd úton kifelé ebből a központból. | „In transit” |
| `Customs declaration completed` | Elkészült a csomag vámnyilatkozata. A megfogalmazás nem mondja meg, melyik ország vámhatóságáról van szó, és még nem maga a vámkezelés: az a `Custom clearance completed`. | „In transit” |
| `Parcel departure in Transit Facility, Parcel Departure` | Elhagyott egy tranzitlétesítményt. | „In transit” |
| `Parcel is leaving Airport, Parcel Leaving Port` | Indul a célországba tartó repülőjárattal. | „In transit” |
| `Parcel arrives at Airport, Parcel Arrival` | Leszállt az országodban vagy annak közelében. Ezután jön a vám. | „In transit” |
| `Custom clearance completed` | A behozatali vám átengedte. | „In transit” |
| `Parcel received by in JFK01.` | A WanbExpress az utolsó szakaszra való átvételként rögzíti. A megfogalmazás elhagyja, ki vette át. | „In transit” |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Egy partner értesítése a saját szavaival, WanbExpress-kód nélkül továbbítva: a csomagot még nem adták át neki. | „Label created”, vagy későbbi szakasz, ha egy leolvasás már továbbléptette a csomagot |
| `In transit along Poste Italiane’s logistic network` | Úton hozzád a kézbesítő fuvarozó hálózatán, itt a [Poste Italiane](carrier:poste-italiane) hálózatán keresztül. | „In transit” |
| `Parcel is out for delivery.` | Kézbesítési körúton. | „Out for delivery” |
| `Consignee absent, Consignee could not be found.` | A kézbesítő partner körútja nem talált senkit. | „Delivery attempted” |
| `Placed in Parcelshop/Parcel locker` | A sikertelen körút után a partner egy csomagponton vagy csomagautomatában hagyta a csomagot, hogy átvehesd. | „Ready for pickup” |
| `Parcel has been delivered.(Front door)` | Kézbesítve. A `(Front door)` megmondja, hol hagyták. | „Delivered” |

**A kézbesítő fuvarozó leolvasásai.** A repülőút után a WanbExpress követője továbbítja a kézbesítő fuvarozó saját leolvasásait annak szavaival, többnyire WanbExpress-kód nélkül. Egy Németországba tartó csomagnál a WanbExpress előzményei az [iMile](carrier:imile) kézbesítését mutatják, ahol minden iMile-sor a központja vagy állomása 【zárójelben】 szereplő neve után áll:

| Az iMile ezt írja | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Received.` | Az iMile célországbeli központjánál van a csomag. | „In transit” |
| `Arrived.` | A kézbesítő állomáson, a környékedet kiszolgáló depóban. | „In transit” |
| `Dispatch task assigned to DA.` | Sofőrt (DA, delivery associate) rendeltek a körúthoz, ami akár órákkal az indulás előtt megtörténhet. | „In transit” |
| `Shipment out for delivery.` | Kézbesítési körúton. | „Out for delivery” |
| `<Route not completed>` | A körút véget ért, mielőtt a sofőr a csomaghoz ért volna: egyetlen ajtónál sem próbálkoztak, így ez késés, nem kézbesítési kísérlet. A csomag visszakerül a kézbesítő állomásra (DS). | „In transit” |
| `Back To DS.` | Újra a kézbesítő állomáson (DS). | „Delivery attempted” közvetlenül a körút után (`Shipment out for delivery.`); egy már jelzett kísérlet után semmin sem változtató értesítés; a `<Route not completed>` után „In transit” |
| `Scheduled to <2026-11-02> .` | A következő körútra lefoglalt nap, miután a csomag visszakerült az állomásra. | Megtartja korábbi állapotát |

Más partnerek mozgásai ugyanilyen módon érkeznek be. Az Egyesült Államokba tartó csomagoknál a `Parcel received by Transit Facility.` az utolsó mérföldes partner átvétele egy tranzitközpontban, az `In Processing at Transit Facility.` a szortírozása a csomag átvétele után, az `In Transit to Next Facility.` a kézbesítő központ felé történő mozgása, a `Parcel received by local Facility.` pedig az ottani átvétel a kézbesítési körút előtt. Az `It is currently in transit to the next facility` és a `The package is being transferred to the next facility` egy partner repülés utáni létesítmények közötti mozgásai, a `Shipment arrived to sorting centre / Shipment in the sorting centre` pedig a partner elosztóközpontjának átvétele a körút előtt. A Peek mind a hetet „In transit” állapotként mutatja. Egy Egyesült Királyságba tartó csomagnál az [InPost](carrier:inpost) sorai már azelőtt megjelenhetnek, hogy a WanbExpress elosztóközpontja leolvasta volna a csomagot: a `Your parcel is on its way to InPost. Please check back for updates`, amelyet a Peek „Label created” állapotként mutat, majd a `We have your parcel. Please check back for updates`, „Received by carrier”. A `We'll apply your My Account preferences to this parcel delivery` az InPost megjegyzése arról, hogy a címzett fiókbeállításai érvényesek, nem leolvasás: a Peek megtartja az előzményekben, de nem változtatja meg a szakaszt. Ugyanígy nem változtat a `Consignee Contacted` sem, amikor egy partner futárja felhív téged, ugyanabban a percben naplózva, mint egy olyan körút, amely senkit nem talált.

**Időpontok.** Minden leolvasás ideje az UTC-től való eltérésével érkezik. A Peek így olvassa őket, és mindegyiket az eszközöd időzónájában mutatja, a legújabbal elöl. A Kínából érkező csomagoknál előforduló szünetekről és átadásokról lásd: [Kínából érkező csomag követése](guide:tracking-from-china).

## Ki kézbesíti a WanbExpress csomagokat

A WanbExpress leolvasásai Kínából kifelé, a vámon át egy helyi fuvarozóig követik a csomagot, amely kézbesíti azt. A WanbExpress követője megnevezheti ezt a fuvarozót, megadhatja a csomaghoz tartozó számát és kézbesítési fotót is mutathat. A Peek elhagyja a kézbesítési fotót. Amikor meg tudja állapítani, kihez tartozik a kézbesítő fuvarozó száma, megjeleníti a „Delivery with …” feliratot és követi azt a fuvarozót; különben nézd meg a WanbExpress követőjét, vagy kérdezd az eladót.

**Mit mutat a Peek kódja.** Egy Németországba tartó csomagnál a WanbExpress előzményei az iMile kézbesítését mutatják, és egy WanbExpress-leolvasás megnevezi a Poste Italiane hálózatát. Egy Egyesült Királyságba tartó csomagnál az InPost sorai jelennek meg.

**Kézbesítési kísérletek és átvétel.** Bárki kézbesít is, az ő saját szabályai érvényesek: hány kísérletet tesz, hagy-e értesítőt, hol várakozik a sikertelenül kézbesített csomag és mennyi ideig. A Peek egyikhez sem talált WanbExpress-szabályokat. Amint ismered a fuvarozót és a számát, nézd meg annak saját követését, és kérdezd meg tőle az újrakézbesítés módját. Lásd: [elmulasztott kézbesítés](guide:missed-delivery).

## A WanbExpress csomag nem érkezik meg vagy elakadt a követés

**A szám nem található.** Ha a WanbExpress követője nem ismeri a számot, a Peek a „Waiting for WanbExpress” üzenetet mutatja és tovább ellenőriz. Ha a WanbExpress két nappal később sem ismeri a számot és más sem válaszolt rá, a Peek a következőt mutatja: „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.” Ellenőrizd a számot az eladó üzenete alapján karakterről karakterre: WNB, két betű, tíz számjegy, YQ. Ha néhány nap után sem történik semmi, kérdezd meg az eladót, valóban feladta-e a csomagot.

**Elakadt a `Shipping Order Created.` vagy a `Parcel Data Received` állapotnál.** A webáruház lefoglalta a küldeményt, de a WanbExpress még nem olvasta le a csomagot. Kérdezd meg a boltot, mikor adta át a csomagot.

**Elakadt a `Parcel arrives at Airport, Parcel Arrival` után.** A csomag valószínűleg behozatali vámkezelésre vár. Az EU-ba (például Németországba vagy Olaszországba) érkező, online vásárolt árukra 150 € értékig terméktípusonként 3 € vám, 2026. november 1. óta pedig értéktől függetlenül terméktípusonként 2 € uniós kezelési díj vonatkozik. Ha importdíjak fizetésére kérnek, lásd: [vámon visszatartott csomagok](guide:customs); ha sokáig ott áll, szólj az eladónak. Bővebben: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating).

**Semmi a `Custom clearance completed` után.** A csomag már a kézbesítő fuvarozónál van vagy hamarosan odaér, és az ő saját követése előrébb járhat, mint a WanbExpressé. Keresd meg a nevét és a számát a WanbExpress követőjén, vagy kérdezd meg az eladót, melyik fuvarozó kézbesít és milyen számon.

**Sikertelen kézbesítési kísérlet.** Egy olyan sor után, mint a közvetlenül a körút után érkező `Back To DS.`, a kézbesítő fuvarozó dönti el, mikor próbálja újra és hol várakozik a csomag. Őt kérdezd, ne a WanbExpresst.

**Kézbesítve, de semmi nem jött.** Keress kézbesítési fotót a WanbExpress követőjén, majd kérdezd a kézbesítő fuvarozót és az eladót. Bővebben: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

**Elveszett vagy visszaküldték.** A csomagot az eladó rendelte meg a WanbExpressnél, ezért visszatérítésért vagy új csomagért az eladóhoz vagy a piactérhez fordulj. Lásd: [elveszett csomagok](guide:lost-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

## WanbExpress telefonszám és ügyfélszolgálat

A Peek nem tudta ellenőrizni a WanbExpress weboldalát, így ez az oldal nem tartalmaz WanbExpress elérhetőségeket. A csomagot az eladó rendelte meg a WanbExpressnél, ezért a rendeléseddel kapcsolatban őt kérdezd, és a piacteret, ha az eladó nem válaszol. Magával a kézbesítéssel kapcsolatban a kézbesítő fuvarozót keresd.

## WanbExpress csomag követése a Peekkel

A [Peek](/) a formája alapján ismeri fel a WanbExpress-számot: WNB, két betű, tíz számjegy és YQ, amelyet a katalógusában egyetlen más fuvarozó sem használ, és kizárólag ezzel a számmal kérdezi le a WanbExpress követőjét. Fiók, irányítószám vagy telefonszám nem szükséges.

A WanbExpress követője nem válaszol, amíg a Google reCAPTCHA nem ellenőrzi, hogy ember kérdez, ezért a Peek böngészőből kéri le. Ha a követő így sem válaszol, a Peek követőszolgáltatásokhoz fordul és az ő előzményeiket mutatja, az ő szavaikkal. Ez az előzmény lemaradhat a WanbExpress sajátja mögött.

A WanbExpress követőjéből a Peek megmutatja az állapotot, minden leolvasást a helyével, valamint a WanbExpress rekordjában szereplő feladási és célországot. Ha ez a rekord úton lévőként, kiszállítás alattiként vagy kézbesítettként jelöli a csomagot, a Peek aszerint jár el, még ha a legutóbbi leolvasás szövege kevesebbet mond is. A Peek nem mutat várható kézbesítési dátumot.

A Peek elhagyja a kézbesítési fotókat és a címzett címét, amelyeket a WanbExpress követője megjeleníthet. Amikor a WanbExpress követője megadja a kézbesítő fuvarozó számát és a Peek felismeri, kié az, megjelenítheti a „Delivery with …” jelzést és követheti a csomagot annak a fuvarozónak a követésén; ellenkező esetben annak saját leolvasásaihoz add hozzá a számát is a Peekhez. A Peek több mint 5 500 fuvarozót követ.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, és a WanbExpress követője válaszol, a Peek legfeljebb 10 percenként ellenőrzi, és legfeljebb 2 percenként a WanbExpress órája szerinti reggel 6 órától azon a napon, amikor a csomag kiszállításra indul (5 percenként, amikor az ellenőrzés böngészőt nyit meg); egyébként óránként. Amíg ehelyett követőszolgáltatások válaszolnak, óránként ellenőriz, egy csendes nap után 3 óránként, azon a napon pedig legfeljebb 15 percenként, amíg nyitva tartod vagy be vannak kapcsolva az értesítések. Két hír nélküli nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíteni tud minden leolvasásról, csak a fontos lépésekről vagy „Delivery only” módban. Az „Important steps” (kézbesítés, átvétel, vám, sikertelen kísérletek és visszaküldések) lefedi a kézbesítési körutat, a sikertelen kísérletet és a kézbesítést, de a WanbExpress vámsorait nem, amelyeket a Peek „In transit” állapotnak számít. A Peek nem tud helyetted kapcsolatba lépni a WanbExpresszel vagy az eladóval.

## Kérdések a WanbExpress követéséről

### Mi az a WanbExpress (Wanb Express / WANB)?

Egy kínai határokon átnyúló fuvarozó, amelyet Wanb Express, WanBang Express vagy WANB néven is neveznek. A Peek kódjában a leolvasásai egy sencseni elosztóközpontban kezdődnek, lefedik a repülőutat és a vámot, majd a te országodban működő helyi fuvarozó leolvasásaival folytatódnak.

### Hol követhetek egy WanbExpress WNB…YQ csomagot?

Illeszd be a teljes 17 karakteres `WNB…YQ` számot (`WNB`, két betű, tíz számjegy, `YQ`) a fenti mezőbe vagy a tracking.wanbexpress.com oldalra, amely Google reCAPTCHA-t használ és meg tudja mutatni a kézbesítő fuvarozó nevét és számát is.

### Mit jelent a „Customs declaration completed” a WanbExpressnél?

Azt, hogy elkészült a csomagod vámnyilatkozata — ez még nem a behozatali vámkezelés, amely `Custom clearance completed` néven jelenik meg. A Peek mindkét sort „In transit” állapotként mutatja.

### Ki kézbesíti a WanbExpress csomagokat Németországban, az Egyesült Királyságban, Olaszországban vagy az USA-ban?

Egy helyi fuvarozó, amelyet a WanbExpress követője egy második nyomkövetési számmal együtt meg tud nevezni. A Peek kódja Németországban az iMile-t, az Egyesült Királyságban az InPost sorait, Olaszországban a Poste Italiane hálózatát, az USA-ban pedig helyi tranzit-/kézbesítő létesítményeket mutat; nézd meg a WanbExpress követőjét vagy kérdezd az eladót.

### Kit keressek elakadt vagy eltűnt WanbExpress csomag esetén?

Először az eladót vagy a piacteret keresd, mert a webáruház rendelte meg a szállítást a WanbExpressnél; az utolsó mérföldes kézbesítési gondokkal a helyi fuvarozóhoz fordulj, amint megvan a nyomkövetési száma.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nevek, WNB számforma, követő, reCAPTCHA-ellenőrzése és az egy csomagot megnyitó link, leolvasási szövegek és szakaszaik, az iMile továbbított leolvasásai egy Németországba tartó csomagnál és a következő körút sora, az amerikai utolsó mérföldes partner és más partnerek továbbított mozgásai, az InPost továbbított sorai egy Egyesült Királyságba tartó csomagnál és a semmit nem mozdító fiókbeállítási megjegyzése, a Poste Italiane hálózatát megnevező leolvasás, UTC-eltérésekkel ellátott idők, mit mutat a követő (kézbesítő fuvarozó, annak száma, kézbesítési fotók, címzett címe), mit tart meg és hagy el a Peek, valamint a követőszolgáltatások, amelyekhez fordul
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € vám terméktípusonként 150 €-ig 2026. július 1. óta, 2 € uniós kezelési díj 2026. november 1. óta
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € terméktípusonként, akárcsak a 3 € vám, értéktől függetlenül
:::
