---
title: JD Logistics csomagkövetés: számok, státuszok és kontakt
description: Kövess JD Logistics (京东物流) csomagot: a JD és VG számok formátuma, a JD lépések jelentése, ki kézbesít az USA-ban és hogyan érd el a JD-t.
slug: jd-logistics-csomagkovetes
published: 2026-12-01
updated: 2026-12-01
---

A JD Logistics (京东物流, Jingdong Logistics) a JD.com logisztikai üzletága, amely önállóan is jegyzett a hongkongi tőzsdén. Külföldön a JoyLogistics és a JoyExpress márkanevek alatt működik: eladók készleteit szállítja az Egyesült Államokban, az Egyesült Királyságban, Ausztráliában és más országokban lévő raktáraiból, valamint Kínából továbbít csomagokat online kereskedők számára. Csomagot a [JD nemzetközi követőoldalán](https://www.jingdonglogistics.com/Tracking) követhetsz angolul, vagy illeszd be a számot a fenti mezőbe. A számot a rendelésedet feladó webáruház adja meg.

## JD Logistics csomagkövetési szám: hogyan néz ki

A formátumok, amelyeket a Peek JD Logisticsként ismer fel, valamint egy, amely nem az, kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `JD4829105736491` | JD és 13 számjegy: JD Logistics fuvarlevél. |
| `JDA482910573649` | JD, egy betű és 12 számjegy: szintén JD Logistics. |
| `JDAP48291057364` | JD, két betű és 11 számjegy: szintén JD Logistics. |
| `VG48291057364` | VG és 11 számjegy: szintén JD Logistics, de a La Poste számai is lehetnek ilyen formájúak, ezért a Peek nem nevezi meg azonnal a JD-t (alább). |
| `JD482910573649182736` | JD és 18 számjegy: nem JD Logistics. A [DHL Paket](carrier:dhl) használja ezt a formátumot. |

A kisbetűk, a szóközök és a kötőjelek nem számítanak a Peekben. A JD nemzetközi követőoldala egyszerre legfeljebb 100 számot fogad szóközökkel elválasztva: nyomd meg az Enter vagy a „Track” gombot.

**Hol találod.** A JD-t megrendelő bolt adja meg a szállítási e-mailjében vagy a rendelési oldaladon. Ha nem találod, lásd: [hogyan találd meg a csomagkövetési számod](guide:find-tracking-number).

**Csomag Kínán belül.** A Kínán belül úton lévő csomagot, például egy szállítmányozó raktárába tartót, a JD kínai oldalán, a [jdl.com](https://www.jdl.com/orderSearch) címen követheted. Írd be a fuvarlevél- vagy csomagszámot a `运单查询` (fuvarlevél-keresés) mezőbe, és kattints a `立即查询` (keresés most) gombra. Több számot is elfogad vesszővel, szóközzel vagy sortöréssel elválasztva.

## A JD Logistics követési státuszok magyarázata

A JD nemzetközi követése minden lépést angolul ad meg, az esemény helyével együtt. Ezek azok a lépések, amelyeket a Peek a JD saját szavaival látott, abban a sorrendben, ahogyan egy külföldi JD-raktárból induló csomag áthalad rajtuk:

| JD szövege | A Peek státusza | Mit jelent számodra |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier” | A rendelésedet összekészítették egy JD-raktárban, ahol már ott volt az eladó árukészlete. |
| `Weighed at Warehouse.` | „Received by carrier” | Lemérték ugyanabban a raktárban indulás előtt. |
| `Departed from Warehouse.` | „In transit” | Elhagyta a JD raktárát. |
| `Handed over to Carrier` | „In transit” | A JD átadta annak a futárnak, amely a közeledben kézbesíti. |
| `Shipping Label Created` | nincs változás | Annak a futárnak a címkéje, amelyet a JD továbbított. A csomag státusza változatlan marad. |
| `Arrived at GOFO Regional Hub` | „In transit” | Az USA-ban: a GOFO Express, amely a JD előzményei szerint ott kézbesít, beolvasta az elosztóközpontjában. |

**Kínából érkező csomag** más lépéseken halad át, ebben a sorrendben. Először `Shipment Picked up` (felvéve a bolttól), majd `Arrived at Warehouse`, `Weighed at Warehouse` és `Consolidation Completed` a JD kínai raktárában, ahol az indulásig tartják: mindegyik „Received by carrier”. A konszolidáció azt jelenti, hogy más csomagokkal együtt becsomagolták a repülőútra, nem azt, hogy kézbesítették. Ezután mind „In transit”: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (kiviteli vámkezelés kész), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (a JD írásmódja: a vámügynökség vette át a vámkezelt csomagot, nem te) és `Handover to local carrier`. Az USA-ban a GOFO lépései következnek a JD kódjai alatt: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (bepakolva egy GOFO-központban) és `Arrived at GOFO Delivery Station` („In transit”), majd `Out for Delivery` („Out for delivery”).

**A helyi futár száma.** A JD követőoldalán a Kínából induló csomag `Departed from Warehouse.` sora a „Tracking no” szöveggel és azzal a számmal végződik, amelyet a közeledben kézbesítő futár adott a csomagnak (az USA-ban egy GFUS kezdetű GOFO-szám). A Peek kihagyja ezt a számot a sorból, de lekérdezi vele az adott futár követőjét, ha a szám formátuma beazonosítja a futárt, ahogy a GFUS és 14 számjegy a GOFO-t. Amint a GOFO legalább olyan friss beolvasást mutat, mint a JD legújabbja, a Peek ott követi a csomagot, megőrzi a JD lépéseit az előzményekben, és a csomagnál a „Delivery with GOFO Express” jelenik meg. Ha a Peek nem tudja egy futárhoz kötni a számot, keresd meg a helyi futár oldalán.

A Peek a JD többi lépését az alapján a kód alapján olvassa ki, amelyet a JD mindegyikhez rendel: rendelés létrehozva („Label created”); vámkezelés megkezdődött („At customs”); vámkezelés befejeződött, kirakodás vagy berakodás szortírozóközpontban, kirakodás a célállomáson, valamint külföldi szortírozóközpontba továbbított vagy oda megérkezett csomag („In transit”); a JD futára úton van hozzád („Out for delivery”); aláírással átvéve („Delivered”). Minden sor megőrzi a JD saját szavait. A JD kiszállítási sora megnevezi a futárt és megadja a telefonszámát: a Peek mindkettőt kihagyja.

**Sorok a JD kínai követőjéből.** Kínán belüli csomagnál a sorok kínai nyelvűek. Köztük: `京东快件已取件` (felvéve a feladótól), `已到达【…】` (megérkezett a szögletes zárójelben megnevezett helyre: szortírozóközpontba vagy a futár köre előtti kézbesítőállomásra), `正在派送中` (kiszállítás alatt) és `已送达` (kézbesítve).

## JD Logistics kézbesítés az USA-ban, az Egyesült Királyságban, Kanadában és Ausztráliában

**Csomagok Kínából.** A JD Cross-Border Parcels szolgáltatása Kínából feladó online eladóknak az Egyesült Államokat, az Egyesült Királyságot, Ausztráliát, Kanadát, Mexikót és Oroszországot sorolja fel. Az eladók standard, expressz vagy gazdaságos szállítást választanak. A JD repülővel kiviszi a csomagokat, majd helyi partnereknek adja át az utolsó szakaszra, ami a JD szerint átlagosan 3–6 munkanapot vesz igénybe. Ezeket a partnereket nem nevezi meg. Az USA-ban a JD előzményei alapján a [GOFO Express](carrier:gofo) kézbesít, és a GOFO lépései megjelennek a JD saját követésében.

**Csomagok egy hozzád közeli JD-raktárból.** A JD külföldön is üzemeltet raktárakat: többek között az USA-ban (New Jersey, Los Angeles és Atlanta), Angliában és Sydney-ben. Az ott készletet tartó eladó a saját országodon belülről küldheti el a rendelésedet: ilyenkor az előzményekben a `Picking Completed.` és a `Weighed at Warehouse.` jelenik meg először. A Kínából induló csomag ezzel szemben a `Shipment Picked up` lépéssel kezdődik.

A JD oldalai nem mondják meg, hány kézbesítési kísérletet tesz a helyi futár, vagy hol várakozik egy sikertelenül kézbesített csomag: ez az országodban kézbesítő futártól függ. Lásd: [sikertelen kézbesítés](guide:missed-delivery).

**Vám.** A Kínából érkező csomag átmegy az országod vámhivatalán. A JD Kínából induló nemzetközi expressz szabályzata szerint a vámkezelés során vámok és adók merülhetnek fel, amelyeket a feladó vagy a címzett fizet meg, és a szállítási díj nem tartalmazza őket. Kérdezd meg a boltot, hogy a te árad tartalmazta-e. Bővebben: [vámon visszatartott csomagok](guide:customs).

## Nem frissülő, elveszett vagy visszaküldött JD Logistics csomag

**Még semmi.** Ha a JD követője semmit nem talál a szám alatt, egyeztesd az eladóval. A Peek a „Waiting for JD Logistics” állapotot mutatja, és tovább ellenőrzi.

**Napok óta nincs frissítés.** Amikor egy „Label created”, „Received by carrier” vagy „In transit” állapotú csomag 4 napja nem kapott új beolvasást, a Peek megjegyzi, hogy a csomagok hosszú repülőutakon, a vámon vagy hétvégén gyakran elhallgatnak (három hét beolvasás nélkül elteltével inkább az eladó megkeresését javasolja), és hozzáad egy „Get help from JD Logistics” linket a JD kapcsolat oldalához (amint a GOFO átvette, a „Get help from GOFO Express” linket és a GOFO ügyfélszolgálati oldalát). Ha a csomag még mindig „Label created” állapotban van, egyik üzenet sem jelenik meg; a Peek ehelyett ezt írja: „The sender hasn’t handed it to JD Logistics yet.” Bővebben: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating) és [Kínából érkező csomagok követése](guide:tracking-from-china).

**Késik vagy elveszett.** Az eladó rendelte meg a JD-t, ezért először az eladót kérdezd. Kínából induló nemzetközi expressz szolgáltatásánál a JD szabályzata a fuvarlevélen szereplő becsült szállítási időt csak tájékoztató jellegűnek nevezi: késés esetén a JD nem téríti vissza a szállítási díjat és nem fizet kártérítést. Lásd: [elveszett csomagok](guide:lost-parcel).

**Visszaküldve.** A JD Kínából induló nemzetközi expressz szabályzata nem kínál visszaküldési szolgáltatást, amint a csomag elhagyta a kontinentális Kínát. Rendelés visszaküldéséhez kérdezd meg a boltot a teendőkről. Lásd: [visszaküldve a feladónak](guide:returned-to-sender).

**Kézbesítve, de nincs ott.** Kérdezd meg a boltot, ellenőrizd a szomszédoknál és az épület recepcióján, és lásd: [kézbesített, de nem érkezett meg](guide:delivered-not-received).

## JD Logistics ügyfélszolgálat és elérhetőség

A JD nemzetközi [Contact Us oldala](https://www.jingdonglogistics.com/contact) országonként adja meg az ügyfélszolgálatot és a nyitvatartást:

- **Egyesült Államok**: org.cs.us1@jd.com, hétfőtől péntekig, 8:00 és 17:00 között.
- **Egyesült Királyság**: org.cs.eu1@jd.com, hétfőtől péntekig, 9:00 és 18:00 között, ugyanaz az ügyfélszolgálat, mint Németország, Hollandia és Franciaország esetében.
- **Ausztrália**: +61 (02) 87239755 és org.cs.intl1@jd.com, hétfőtől péntekig, 9:00 és 18:00 között.

A JD nem ad meg időzónát ezekhez az órákhoz, munkaszüneti napokon zárva tart, és nem sorol fel elérhetőséget Kanadához vagy Írországhoz. Kínában a JD forródrótja a 950616, amely a JD angol nyelvű International Express oldalán 0086 950616 formában szerepel; a [jdl.com Contact Us oldalán](https://www.jdl.com/en/contactUs) van egy „Online Consultation” gomb is. Magával a rendeléssel kapcsolatban a boltot kérdezd: az eladó rendelte meg a JD-t, nem te.

## JD Logistics csomag követése Peekkel

A [Peek](/) a fenti táblázatban szereplő JD… formátumok alapján azonnal felismeri a JD Logisticsot. Egy VG-szám a La Poste formátumára is illik: a Peek ellenőrzi a La Posténál és más követőszolgáltatásoknál, és ha nem találják, koppints a „Change” gombra, és válaszd a JD Logisticsot. Egy `waybillCodes=` paraméterű jingdonglogistics.com követési link bármilyen számmal a JD Logistics alá sorolja a csomagot; egy jdl.com linkből a Peek csak akkor veszi ki a számot, ha annak valamelyik JD… formája van. Ha a JD-számod máshogy néz ki, akkor is illeszd be: a Peek több mint 5500 futárt követ. Ezután koppints a „Change” gombra, és válaszd a JD Logisticsot az „All carriers” alatt (a Jingdong vagy a 京东物流 keresés is megtalálja), vagy használd a „Change carrier” opciót egy már hozzáadott csomagon.

A Peek a JD nemzetközi követését olvassa ki: a státuszt, minden lépést a JD szavaival, várossal és országgal együtt (angolul, még akkor is, ha a JD kínaiul írja az országot), valamint a kézbesítési időt. Az időpontokat a beolvasást végző hely órája szerint olvassa be, és az eszközöd időzónájában jeleníti meg; a peektracker.com oldalon, valamint az iPhone és Android alkalmazásokban az előzmények alatti sor megnevezi ezt az időzónát. A Peek nem mutat várható kézbesítési dátumot JD-csomagoknál. Kihagyja a címzett adatait és a JD követésében esetlegesen szereplő kézbesítési fotókat, a futár nevét és telefonszámát, valamint a helyi futár számát az indulási sor végéről.

A Kínán belüli csomagok JD-számainál (JD és 0-val kezdődő 13 számjegy; JDJ, JDK, JDV vagy JDX és 12 számjegy; JDVA, JDVB, JDVC vagy JDAZ és 11) a Peek a nemzetközi helyett a JD kínai követőjét nyitja meg a jdl.com oldalon. JDW és 12 számjegy, vagy JDAP és 11 esetén csak a nemzetközi követőt olvassa; más JD-számoknál előbb a nemzetközit, majd a kínait, ha az elsőben nincs semmi. A Peek a kínai sorokat kínaiul mutatja, a futár neve, telefonszáma és az átvevő neve nélkül. A JD kínai követője gyakran kér olyan ellenőrzést, amelyen a Peek nem tud átjutni: ilyenkor a Peek az adott számnál legalább 6 órára, akár egy napra békén hagyja, ezért ha egy Kínán belüli csomag semmit nem mutat a Peekben, nézd meg a jdl.com oldalon. A JD üres válasza nem bizonyítja, hogy hibás a szám: a Peek tovább ellenőrzi.

Amíg meg van nyitva a csomag, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőriz, és legfeljebb 2 percenként (5 percenként, amikor a JD kínai követőjét kell megnyitnia) helyi idő szerint 6:00-tól azon a napon, amikor a JD kiszállítás alatt állóként olvassa be a csomagot, amíg a JD saját követője válaszol; máskor óránként. Csak követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, a kiszállítás napján pedig legfeljebb 15 percenként, amíg meg van nyitva vagy be vannak kapcsolva az értesítések. Amikor másik futár veszi át a kézbesítést, a Peek a csomagot kézbesítő futár ütemét követi. Két hírek nélküli nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, hét napnyi hírmentesség után pedig „Label created” állapotban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést küldhet az „Every scan”, az „Important steps” vagy a „Delivery only” beállítással. Nem tud helyetted kapcsolatba lépni a JD-vel vagy a bolttal.

## Kérdések a JD Logistics csomagkövetésről

### Megbízható a JD Logistics?

Igen. A JD.com 2007-ben kezdte kiépíteni országos logisztikai hálózatát, 2017-ben önálló üzleti csoportként hozta létre a JD Logisticsot, és 2021 májusában vezette be a hongkongi tőzsdére (részvénykód: 2618). Közlése szerint 2026. június 30-án több mint 1600 saját raktára volt, plusz 2000 harmadik felek által működtetett raktár, 26 piacon.

### Hogyan követhetek egy JD Logistics csomagot?

A jingdonglogistics.com/Tracking oldalon, vagy Kínán belüli csomagnál a jdl.com oldalon. Vagy illeszd be a számot a fenti mezőbe.

### Ki kézbesíti a JD Logistics csomagokat az USA-ban?

A JD nem nevezi meg helyi partnereit. Az USA-ban a JD előzményei szerint a GOFO Express kézbesít: a `Handed over to Carrier` vagy `Handover to local carrier` után olyan lépések következnek a JD saját követésében, mint az `Arrived at GOFO Regional Hub` és az `Arrived at GOFO Delivery Station`. Amikor a JD indulási sora megadja a GOFO GFUS-számát, a Peek a GOFO követőjén is követi a csomagot, amint a GOFO beolvasta.

### Miért nem frissül a JD Logistics csomagkövetésem?

A JD-nél még nincs adat a szám alatt, a csomag repülőn vagy a vámon van, vagy a helyi futár még nem küldött jelentést. 4 beolvasás nélküli nap után kérdezd az eladót vagy az országodhoz tartozó JD ügyfélszolgálatot. Kínán belüli csomagnál nézd meg a jdl.com oldalt.

### Hogyan léphetek kapcsolatba a JD Logisticsszal?

A jingdonglogistics.com Contact Us oldalán keresztül, amely megadja az ügyfélszolgálatot és a nyitvatartást az USA-hoz, az Egyesült Királysághoz, Ausztráliához és más országokhoz, Kanadához és Írországhoz viszont nem. Kínában a jdl.com Contact Us oldalán keresztül. A rendeléseddel kapcsolatban először a boltot kérdezd.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – angol követő, legfeljebb 100 szám szóközzel elválasztva, Enter vagy „Track”
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – a JD.com logisztikai üzletága, HKEX 2618, JoyLogistics és JoyExpress, raktárak és piacok 2026. június 30-án
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – ügyfélszolgálati e-mail-címek, ausztráliai szám, nyitvatartás és zárva tartási napok országonként, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – kiszolgált országok, szállítási opciók, repülőjáratok, helyi kézbesítő partnerek, 3–6 munkanap
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – amerikai raktárak
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – angliai raktár
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – sydney-i raktárak
- [JDL: 运单查询 (fuvarlevél-keresés)](https://www.jdl.com/orderSearch) – kínai követő, fuvarlevél- vagy csomagszám, több szám
- [JDL: 服务细则 (szolgáltatási szabályzat)](https://www.jdl.com/serviceDetails) – nemzetközi expressz: vámok és adók, a becsült idő csak tájékoztató, nincs visszaküldés külföldre távozás után
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – expressz Kínából külföldi címzetteknek, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – 950616 forródrót, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, hongkongi tőzsdei bevezetés 2021 májusában
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – számformátumok és linkek, a JD lépésszövegei és kódjai, GOFO a JD előzményeiben, mit olvas be és mit hagy ki a Peek, a JD kínai követője és mely számok nyitják meg, átadás a GOFO-nak
:::
