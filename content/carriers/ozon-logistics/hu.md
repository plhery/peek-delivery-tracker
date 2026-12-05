---
title: Ozon csomagkövetés: rendelésszámok és státuszok magyarul
description: Kövesd az Ozon (Ozon Rocket) rendelésed: kötőjeles rendelésszámok, orosz kézbesítési és vámstátuszok fordítása, átvevőpontok és tracking.ozon.ru.
slug: ozon-logistics-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

Kövesd az Ozon (Ozon Rocket / Ozon Доставка) rendelésed Oroszországban, Fehéroroszországban vagy Kazahsztánban a rendelésszámod **kötőjelekkel együtt** történő beillesztésével (három számcsoport, például 8-4-1 vagy 10-4-1, illetve `PL-` kód) a fenti mezőben vagy a `tracking.ozon.ru` oldalon. A Peek fiók nélkül, közvetlenül olvassa az Ozon követését, angol státuszcímkéket mutat az Ozon orosz lépései mellett, az alábbi táblázatok pedig elmagyarázzák az Ozon kézbesítési, átvevőponti (`Заказ в пункте выдачи`) és vámlépéseit.

## Ozon csomagszám: hogyan néz ki

A Peek két formátumot ismer az Ozonhoz, és mindkettőt kötőjelekkel írják. A kötőjelek számítanak: nélkülük a számjegyek más futárszolgálatok kódjaira hasonlítanak. Kitalált számjegyekkel:

| Szám (kitalált) | Mi ez |
| --- | --- |
| `48291057-0362-1` | 8 számjegy, 4 számjegy és 1 számjegy kötőjelekkel összekötve. A Peek ebből a formából azonnal felismeri az Ozont. |
| `4829105736-2841-2` | Ugyanez az elején 10 számjeggyel. A Peek itt is az Ozont ismeri fel. |
| `4829105703621` | Az első szám kötőjelek nélkül, vagy kötőjelek helyett szóközökkel. A DPD France, az Ukrposhta és más fuvarozók is használnak 13 jegyű számokat, így a számjegyek önmagukban nem árulják el a Peeknek, hogy Ozonról van szó. Oroszországból, Fehéroroszországból vagy Kazahsztánból hozzáadva a Peek először az Ozontól kérdezi meg, ismeri-e a számot; máshonnan utolsóként kérdezi az Ozont, miután a többi fuvarozó és a követőszolgáltatások nem találták meg. Írd vissza a kötőjeleket, vagy válaszd ki az Ozont kézzel (alább). Ugyanez igaz a 15 számjegyre is, amely hosszúságot a FedEx és mások is használnak. |
| `PL-482910-57362` | `PL`, 6 számjegy, majd további betűk vagy számjegyek kötőjelekkel. A Peek az Ozont ismeri fel. |
| `PL-482910-5736` | A `PL` és pontosan 10 számjegy az Amazon számainak formája is. A Peek [Amazon](carrier:amazon-logistics) számnak veszi, és nem engedi az Ozont kiválasztani hozzá, így nem tudja az Ozonnál követni. |

A kisbetűk nem számítanak: a `pl-` ugyanúgy működik, mint a `PL-`. Nem találod a számod? Lásd: [hogyan találd meg a csomagszámod](guide:find-tracking-number) (angolul) és [csomagszám-formátumok](guide:tracking-number-formats) (angolul).

## Ozon követési státuszok magyarul

A Peek kódja felsorolja az Ozon követése által oroszul megjelenített lépéseket. A Peek ezt a követést olvassa, és ugyanazokkal az orosz szavakkal mutatja a lépéseket, kivéve a `Заказ в работе`, a `Заказ на пути к границе страны назначения` és a `Заказ прибывает на приграничный пункт` sorokat, amelyeket elhagy (lásd „Ozon rendelés követése a Peekkel”).

**Országon belül.** Nagyjából abban a sorrendben, ahogy a rendelés megkapja őket:

| Mit ír az Ozon | Mit jelent ez neked |
| --- | --- |
| `Передается в доставку` | Az eladó becsomagolta a rendelésed, és átadja kiszállításra. Lehet, hogy még nincs az Ozonnál. |
| `Заказ принят перевозчиком.` | A fuvarozó átvette a rendelést: úton van. |
| `Заказ отправили на сортировочный терминал`, `Заказ отправлен на сортировочный терминал.` | Elosztó központba továbbítva. |
| `Заказ покинул сортировочный терминал.` | Elhagyta az elosztó központot. |
| `Заказ ожидает отправки в город получателя.` | A városodba való továbbításra vár. |
| `Заказ везут в город получателя` | Úton van a városodba. |
| `Заказ везут` | Úton van. |
| `Заказ передали в курьерскую доставку` | Futárszolgálati kézbesítésre átadva. A futár ezután felhív időpont-egyeztetésre. |
| `Заказ в пункте выдачи` | Megérkezett az átvevőpontodra. Mehetsz átvenni. |
| `Заказ получен в пункте выдачи.` | Átvetted az átvevőponton vagy a postán: kézbesítve. |
| `Заказ успешно доставлен получателю.` | Kézbesítve. Az Ozon követése ezt írja, ha a rendelés nem átvevőpontra vagy postára ment, például ha futár vitte ki. |
| `Заказ отменён` | A rendelést törölték. |
| `Заказ в работе` | A rendelés folyamatban van. Az Ozon követése ezt helykitöltőként jeleníti meg, nem az út lépéseként. |

**Külföldről.** Egy másik országból feladott rendelés vámkezelési lépéseket is kap, nagyjából ebben a sorrendben:

| Mit ír az Ozon | Mit jelent ez neked |
| --- | --- |
| `Заказ везут на таможню в стране отправления` | Úton van a feladás országának vámhivatalába. |
| `Заказ привезли на таможню для экспортного таможенного оформления` | Export vámkezelés alatt abban az országban. |
| `Заказ покинул зону экспортного таможенного оформления` | Elhagyta az export vámkezelést. |
| `Заказ на пути к границе страны назначения` | Úton van az országod határa felé. |
| `Заказ прибывает на приграничный пункт` | Megérkezik a határátkelőhöz. |
| `Заказ привезли в страну назначения` | Megérkezett az országodba. |
| `Заказ передан на импортное таможенное оформление.` | Átadva az országod import vámhivatalának. |
| `Заказ проходит импортное таможенное оформление` | Import vámkezelés alatt áll. |
| `Заказ выпущен импортной таможней.` | Az import vámhivatal kiadta: újra úton van. |
| `Импортная таможня задержала заказ` | Az import vámhivatal további ellenőrzésre visszatartja a rendelést. |

## Hogyan kézbesít az Ozon: futár vagy átvevőpont

A lépések megmutatják, milyen módon érkezik a rendelésed.

**Házhoz.** A `Заказ передали в курьерскую доставку` után a futár hozza ki a rendelést, és előtte felhív, hogy időpontot egyeztessen. Az utolsó lépés a `Заказ успешно доставлен получателю.`

**Átvevőpontra.** Várd meg a `Заказ в пункте выдачи` jelzést, majd menj el érte. Miután átvetted, az Ozon követése a `Заказ получен в пункте выдачи.` sort mutatja. Ugyanezeket a szavakat használja akkor is, ha postán veszed át a rendelést.

A Peek nem tudta elolvasni az Ozon weboldalát, így ez az oldal nem ad meg szállítási időket, nyitvatartási időket, őrzési határidőket vagy kézbesítési kísérletekre vonatkozó szabályokat. Ezekről érdeklődj az Ozonnál. Lásd még: [át nem vett csomagok](guide:uncollected-parcel) (angolul) és [sikertelen kézbesítések](guide:missed-delivery) (angolul).

**Külföldről.** A fenti vámlépések mutatják, hol tart egy másik országból érkező rendelés. Ez az oldal nem közöl vámszabályokat vagy díjakat: a Peek nem tudta ellenőrizni őket hivatalos oldalon. Lásd: [vámon tartott csomagok](guide:customs) (angolul).

## Az Ozon rendelés nem érkezik meg vagy elakadt a követés

**Még semmi, vagy csak `Передается в доставку`.** Lehet, hogy az eladó még nem adta át a rendelést, vagy az Ozon követésében még nem szerepel a szám. A Peek tovább kérdezi. Ha kötőjelek nélkül adtad hozzá a számot, válaszd ki hozzá az Ozont a „Change carrier” gombbal.

**A Peek le van maradva az Ozon követése mögött.** Ha az Ozon követése nem válaszol a Peeknek, egy követőszolgáltatás ugrik be, amely lemaradhat az Ozontól. Aggódás előtt hasonlítsd össze a `tracking.ozon.ru` oldallal.

**Napok óta nincs új lépés.** Ha a legújabb lépés legalább négy napos, miközben a Peek „Label created”, „Received by carrier” vagy „In transit” állapotot mutat, a Peek jelzi annak a lépésnek a napját: „No tracking update since Mon 12 Oct”. További részletek: [miért áll le a csomagkövetés frissülése](guide:tracking-not-updating) (angolul).

**`Импортная таможня задержала заказ`.** A vám ellenőrzi a rendelést. Várd meg a `Заказ выпущен импортной таможней.` sort. Ha hosszú ideig nem változik semmi, kérdezd meg az Ozont.

**`Заказ отменён`.** A rendelést törölték, így nem fog megérkezni. A visszatérítésről kérdezd az Ozont vagy az üzletet, ahonnan vásároltál.

**Kézbesítve, de nem érkezett meg.** Ellenőrizd, hogy nem vette-e át valaki helyetted, majd vedd fel a kapcsolatot az Ozonnal. További részletek: [kézbesítve, de nem érkezett meg](guide:delivered-not-received) (angolul).

**Elveszett.** A rendelésed ügyében keresd az Ozont vagy az üzletet, ahonnan vásároltál. Lásd: [elveszett csomagok](guide:lost-parcel) (angolul).

## Ozon ügyfélszolgálat és elérhetőségek

A Peek nem tudta elolvasni az Ozon weboldalát, ezért ezen az oldalon nincs telefonszám vagy e-mail-cím: a Peek csak a fuvarozó saját oldalain olvasott elérhetőségeket közli. Az Ozon követése a `tracking.ozon.ru`.

Az Ozonon vásárolt rendelésről keresd az Ozont. Másik webáruházból származó rendelés esetén először annál az üzletnél érdeklődj: ő rendelte meg a szállítást.

## Ozon rendelés követése a Peekkel

A [Peek](/) pusztán a szám alapján követi az Ozon rendelést: nincs szükség fiókra, telefonszámra vagy kódra.

- **Kötőjelekkel.** A Peek azonnal megnevezi az Ozont („Detected carrier”), és az Ozon alá menti a csomagot.
- **Kötőjelek nélkül.** A Peek a puszta számjegyekből nem tudja megállapítani a fuvarozót. Illeszd be mégis: a Peek több mint 5500 fuvarozót követ. Miközben megkérdezi az ilyen alakú számokat használó fuvarozókat és a követőszolgáltatásokat, a „Checking tracking services…” szöveget mutatja. Oroszországból, Fehéroroszországból vagy Kazahsztánból hozzáadva az Ozon az első ezek közül; máshonnan a Peek utoljára kérdezi az Ozont, ha a többi fuvarozó és a követőszolgáltatások nem találták meg a számot. Ha a követőszolgáltatások dátumozott lépésekkel az Ozont nevezik meg, a Peek magától az Ozon alá helyezi a csomagot. Vagy nyomd meg a „Change” gombot és keress rá az Ozonra. Már hozzáadott csomagnál használd a „Change carrier” opciót.
- **Link.** Illessz be egy `tracking.ozon.ru` linket a számmal (`track=`), vagy egy `rocket.ozon.ru` követési linket (`SearchId=`), és a Peek az Ozonnál követi azt a számot.

**Honnan származnak a lépések.** A Peek az Ozon követését olvassa, és minden lépést az Ozon orosz szavaival mutat, mint a fenti táblázatokban, az időponttal és az Ozon várható szállítási dátumaival. A Peek megtartja az Ozon által az időponthoz adott időzónát, az időzóna nélküli időpontokat moszkvai időként olvassa, és a te eszközöd időzónájában jeleníti meg; a `peektracker.com` oldalon, valamint az iPhone és Android alkalmazásokban az előzmények a „Times are in your time zone:” sorral és az időzóna nevével zárulnak. Az Ozon nem ad meg helyszínt a lépésekhez, így nincs térkép. Amíg az Ozon követése nem ismeri a számot, a Peek „Waiting for Ozon” feliratot mutat, illetve „No tracking history yet” feliratot a fuvarozó nélkül hozzáadott számnál. Amikor az Ozon követése nem válaszol a Peeknek, a Peek sorban a ParcelsApp, Ship24 és 17TRACK követőszolgáltatásokat kérdezi, és az első csomagot ismerő szolgáltatás előzményeit jeleníti meg annak saját szavaival, ami lemaradhat a `tracking.ozon.ru` oldalhoz képest. A Peek saját Ozon-lekérdezése nem fogad `PL-` számot: erre a Peek „Check the tracking number” jelzést mutat, amíg egy követőszolgáltatás meg nem találja a csomagot.

**A csomag oldalán lévő link.** Az „Open the Ozon website” megnyitja a számot az Ozon követésén. Ha egy követőszolgáltatás ugrott be, a link azt nyitja meg, például „Open the ParcelsApp website”.

**Másik fuvarozó csomagja.** A Peek kötőjelek nélkül tárolja az Ozon számát. Amíg az Ozon követése nem mutatta meg a csomagot, egy üres válasz esetén a csomag első 30 napjában és a követőszolgáltatások előtt a Peek megkérdez néhány ugyanannyi jegyet használó fuvarozót is, például a 13 jegyűeknél az Ukrposhtát és a Delhiveryt, a 15 jegyűeknél a Hermes Germanyt és a BRT-t. Ha valamelyikük mozgást mutat a csomagnál, a Peek áthelyezi oda, és kiírja: „Swapped automatically from Ozon”.

**Másik fuvarozó kézbesít.** Ha egy követőszolgáltatás másik fuvarozót nevez meg a csomagodhoz annak számával, és a Peek olvassa annak a fuvarozónak a saját követését, a Peek tőle is kérdez. Amint az legalább olyan friss beolvasást mutat, mint a szolgáltatás legutóbbi bejegyzése, a Peek ott követi tovább a csomagot.

**Ellenőrzések és értesítések.** Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, és az Ozon követése válaszol, a Peek legfeljebb 10 percenként ellenőriz; egyébként, illetve két napnyi hírmentesség után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) óránként. Amíg egy követőszolgáltatás követi a csomagot, a Peek óránként ellenőrzi, azon a napon pedig, amikor kiszállítás alatt van, legfeljebb 15 percenként, ha nyitva tartod vagy be vannak kapcsolva az értesítések. Ha egy nap eltelik új lépés nélkül, 3 óránként ellenőriz. Mindkét esetben 6 óránként ellenőriz hét napnyi hírmentesség után „Label created” állapotban. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést kérhetsz az „Every scan”, „Important steps” vagy „Delivery only” beállítással. Átvevőponthoz válaszd az „Important steps” opciót: a „Delivery only” nem szól, amikor a rendelés átvehető. A Peek nem tud helyetted kapcsolatba lépni az Ozonnal vagy az eladóval.

## Gyakori kérdések az Ozon követésről

### Hogyan néz ki egy Ozon csomagszám?

A Peek két formát köt az Ozonhoz, mindkettőt kötőjelekkel: három számcsoport — 8 vagy 10 számjegy, majd 4, majd 1 —, például `48291057-0362-1`, valamint `PL-` kezdetű számok, például `PL-482910-57362`. Írd be a kötőjeleket: nélkülük a Peek nem látja, hogy a szám az Ozoné.

### Miért nem ismeri fel a Peek az Ozon számomat?

Valószínűleg kötőjelek nélkül vagy szóközökkel írtad be. Írd be újra `48291057-0362-1` alakban a saját számjegyeiddel, vagy nyomd meg a „Change” gombot és válaszd az Ozont.

### Mit jelent a „Заказ в пункте выдачи” az Ozon követésben?

A rendelésed megérkezett az átvevőpontodra és átvehető (válaszd az „Important steps” értesítéseket a Peekben, hogy azonnal értesülj róla). Miután átvetted, az Ozon a `Заказ получен в пункте выдачи.` sort mutatja.

### Követhetek egy Ozon rendelést angolul, illetve magyar magyarázattal?

Igen. Illeszd be a kötőjeles rendelésszámot a Peekbe, így az Ozon orosz beolvasási előzményei mellett angol fáziscímkéket („In transit”, „At customs”, „Ready for pickup”, „Delivered”) és várható kézbesítési dátumokat látsz, mindent az eszközöd időzónájára átszámítva; a fenti táblázatok magyarul is megmagyarázzák a lépéseket.

### Mit jelent az „Импортная таможня задержала заказ” és a „Заказ отменён”?

Az `Импортная таможня задержала заказ` azt jelenti, hogy a határon átnyúló rendelést az import vámhivatal további ellenőrzésre visszatartja — várd meg a `Заказ выпущен импортной таможней.` sort, vagy lépj kapcsolatba az Ozonnal, ha elakad. A `Заказ отменён` azt jelenti, hogy a rendelést törölték, így visszatérítésért keresd az Ozont vagy a webáruházat.

:::sources
- [Universal Parcel Scraper: Ozon](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ozon-logistics) – nevek, országok, a két számformátum és kötőjeleik, tracking.ozon.ru és rocket.ozon.ru linkek, mit olvas és mit hagy el a Peek a tracking.ozon.ru oldalról, az Ozon követésének orosz lépései és jelentésük, a futár telefonhívása, átvétel átvevőponton vagy postán
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 13 és 15 jegyű számokon osztozó fuvarozók, Amazon-számok, követőszolgáltatások sorrendje, a csomag első 30 napjában megkérdezett fuvarozók, követőszolgáltatás által megnevezett átadások
:::
