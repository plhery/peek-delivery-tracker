---
title: ECMS Express csomagkövetés: számok, státuszok és kézbesítés
description: ECMS Express (易客满) csomag követése: a 16 karakteres számok formátuma, mit jelentenek a beolvasások, ki kézbesít és elérhetőségek.
slug: ecms-express-csomagkovetes
published: 2026-12-01
updated: 2026-12-25
---

Az ECMS Express (易客满, más néven ECMS Global) nemzetközi expressz fuvarozó, amely webáruházak számára szállít csomagokat. Ha egy webshop az ECMS-sel küldte el a rendelésed, a számod 16 karakterből áll és EC, ES, AP vagy AX betűkkel kezdődik: illeszd be a fenti mezőbe. Az ECMS elszállítja a csomagot külföldre és átviszi a vámon, majd egy helyi futárszolgálat kézbesíti.

## ECMS Express csomagszám: így néz ki

Az ECMS számai 16 karakteresek: EC, ES, AP vagy AX, utána három–öt betű, a többi pedig számjegy. Kitalált karakterekkel:

| Szám | Mi ez |
| --- | --- |
| `ECLAX48291057364` | EC, három betű és tizenegy számjegy: ECMS-szám. |
| `ECSZXA4829105736` | EC, négy betű és tíz számjegy: szintén ECMS. |
| `ECSZXAB482910573` | EC, öt betű és kilenc számjegy: szintén ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Ugyanezek a formátumok ES, AP vagy AX kezdettel. |
| `ECLAX4829105736` | Csak 15 karakter: nem az ECMS formátuma. Ellenőrizd, nem hiányzik-e egy számjegy. |

A Peek katalógusában egyetlen más fuvarozó sem használja ezeket a formátumokat. A szóközök és a kisbetűk nem számítanak a Peekben.

**Hol találod meg.** Az ECMS a csomag címkéjén lévő fuvarlevélre nyomtatja a számot, a webshop pedig továbbítja a feladási e-mailben vagy a rendelési oldaladon. Ha nem találod, nézd meg, [hogyan találod meg a csomagkövetési számot](guide:find-tracking-number).

**Követési hivatkozás.** Egy `?number=` részre és egy számra végződő ECMS-követési link beírja a számot és megnyitja a képes ellenőrzést. Más ECMS-linkek az `orderNumber=` vagy `trackingno=` rész után tartalmazzák a számot. Bármelyiket beillesztheted a Peekbe: megtalálja az ECMS-számot a linkben.

## Az ECMS Express követési státuszainak magyarázata

Az ECMS követőoldala először egy képes ellenőrzés („Security verification”) megoldását kéri. Ezután a csomagot nyolc megnevezés egyikével foglalja össze a Shipment Information Received és a Delivered vagy Exception között, és dátummal, időponttal és hellyel felsorolja a beolvasásokat, a legfrissebbel az élen. A Peek minden beolvasást az ECMS bejegyzésének szavaival jelenít meg. Abban a sorrendben, ahogyan egy csomag megkapja őket:

| Az ECMS ezt írja | Mit jelent ez neked | A Peek ezt mutatja |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | A webshop elküldte a csomag adatait az ECMS-nek. Maga a csomag még nincs az ECMS-nél. | „Label created” |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | Az ECMS megkapta a vámkezeléshez szükséges iratokat, vagy ellenőrizte a címzett személyazonosságát. Ez még mindig nem a csomag fizikai beolvasása. | „Label created” |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Az út elején lévő ECMS-raktár megkapta a csomagot: ez az első valódi beolvasás. | „Received by carrier” |
| `Parcel has arrived at export distribution warehouse` | Az ECMS export elosztóraktárában, ugyanazon a napon, mint az első beolvasás. | „In transit” |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Elhagyta ezt a raktárt. | „In transit” |
| `Flight departure`, `Flight arrival` | A repülőjárat elindult, majd leszállt. | „In transit” |
| `Arriving notification received from terminal` | A repülőtér áruterminálja jelzi, hogy a járat rakománya megérkezett. | „In transit” |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Az ECMS raktára az érkezési repülőtéren: a csomag az importvám előtt érkezik be, és a vámkezelés végeztével távozik. | „In transit” |
| `Shipment started customs clearance process.` | A célország vámhatósága megkezdte a vámkezelést. | „At customs” |
| `Shipment completed customs clearance process.` | Az importvám átengedte a csomagot. | „In transit” |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | A célországban lévő telephelyen, ahol lemérik és a helyi futárszolgálatra vár. | „In transit” |
| `Shipment is tendering to third party carrier for final delivery.` | Az ECMS átadja a csomagot a kézbesítést végző helyi futárszolgálatnak. Innentől megjelenhet annak saját száma is. | „In transit” |
| `Return to origin` | Probléma a célállomási telephelyen, nem feltétlenül visszaküldés: a Peek kódjában szereplő történetben a helyi futárszolgálat másnap átvette a csomagot, és a kézbesítés folytatódott. | „Needs attention” |
| `Local carrier has accepted package for final delivery` | A helyi futárszolgálat átvette a csomagot. | „In transit” |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Úton a helyi futárszolgálat hálózatában, az ECMS továbbítása szerint. A második sor későbbi napokon is visszatérhet. | „In transit” |
| `Shipment is out for delivery.` | Kiszállítás alatt. | „Out for delivery” |
| `Available for pickup` | A helyi futárszolgálatnál átvehető a csomag. | „Ready for pickup” |
| `Shipment delivered to customer` | Kézbesítve. | „Delivered” |

**Kínaiul.** Egyes csomagtörténetek kínaiul adják meg ezeket a lépéseket, és a Peek ugyanazt a szakaszt rendeli hozzájuk, mint angol párjaikhoz: `发货预报已收到，正在等待货物到达我们的始发站仓库` (adatok megérkeztek, csomagra várva), `干线航班起飞` és `干线航班已到达` (járat felszállt, leszállt), `货物已进入清关流程` (vám alatt), `货物已清关放行` (vámkezelve), `货物已到达目的站仓库` (célraktárban) és `货物出库前往配送中心安排最终派送` (úton a helyi futárszolgálathoz).

**Időpontok.** Az ECMS saját beolvasásai a rögzítő állomás óráját és UTC-eltolását kapják, a Peek pedig így olvassa őket. A helyi futárszolgálat ECMS által továbbított beolvasásai nulla eltolást viselnek: a Peek UTC-ként értelmezi őket, hacsak az adott adatfolyam egy beolvasása nem esne több mint tíz perccel azutánra, hogy az ECMS rögzítette; ilyenkor a Peek a helyszín alapján datált helyi időként olvassa az adatfolyam időpontjait. A pontosan éjfélre bélyegzett repülőjárat-sor (`Flight departure`, `Flight arrival`) csak a járat napját adja meg, és a Peekben időpont nélkül, csak az adott napként látszik. Lásd még: [csomagkövetés Kínából](guide:tracking-from-china).

## Ki kézbesíti az ECMS Express csomagjait

Az utolsó szakaszra az ECMS azt mondja, hogy „megbízható helyi fuvarozókkal” működik együtt. Követőoldala megnevezheti ezt a fuvarozót a „Last Mile Delivery” dobozban „LM Provider” alatt, a saját számával az „LM Tracking No.” mezőben és egy „Track with …” linkkel. A Peek kódjában szereplő történetekben a helyi fuvarozó az Egyesült Államokban a [SpeedX](carrier:speedx), amelynek beolvasásait az ECMS `Parcel in transit during last mile delivery` sorral továbbítja.

**Mennyi ideig tart.** Az ECMS szerint ez a feladási helytől, a célállomástól és a szolgáltatástól függ. Az Egyesült Államokból a szolgáltatási oldala 3–6 munkanapot ad meg az Egyesült Királyságba, 3–11-et Kanadába, 3–8-at Ausztráliába és 4–8-at az Európai Unióba.

**A kézbesítési kísérletek és az átvétel** a helyi futárszolgálat szabályait követik, ezért náluk érdeklődj: az ECMS címzettek számára nem tesz közzé ilyet. Lásd: [sikertelen kézbesítés](guide:missed-delivery).

## Nem érkezik meg az ECMS Express csomag vagy elakadt a követés

**„We could not find a shipment for this tracking number.”** Az ECMS követője nem ismeri a számot: elírás történt, vagy a webshop még nem küldte el az adatokat az ECMS-nek. A Peek „Waiting for ECMS Express” üzenetet mutat, és tovább ellenőriz. Ellenőrizd a számot; ha néhány nap múlva sem jelenik meg semmi, kérdezd meg az eladót, valóban feladták-e a csomagot. Ha az ECMS két nap után sem ismeri a számot, és egyetlen követőszolgáltatás sem találja meg, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik.

**Elakadt a `Virtual Manifest has been received` ponton.** Az ECMS megkapta az adatokat, magát a csomagot még nem. Kérdezd meg a webshoptól, mikor adta át a csomagot.

**Elakadt a vámon.** A `Shipment started customs clearance process.` után a csomag az országod vámhatóságára vár. Az ECMS GYIK-ja szerint DDU vagy DAP küldeményeknél a címzettnek vámot és adót kellhet fizetnie kézbesítés előtt; DDP küldeményeknél ezeket általában a feladó előre rendezi. Az ECMS brit ügyfélszolgálati oldala szerint az ECMS addig nem kézbesít, amíg a vámot és az adót ki nem fizették, és ha 30 napon belül nem érkezik meg a fizetés, megkezdi a csomag visszaküldését. Ha fizetésre kérnek, lásd: [vámon megakadt csomagok](guide:customs).

**Semmi a `Shipment is tendering to third party carrier for final delivery.` után.** A helyi futárszolgálatnál van a csomag, vagy hamarosan hozzá kerül, és a saját követése előrébb járhat az ECMS-énél. Keresd meg a nevét és a számát az ECMS „Last Mile Delivery” dobozában, és ha a Peek még nem ott követi a csomagot, add hozzá ezt a számot is a Peekhez. Bővebben: [miért nem frissül a csomagkövetés](guide:tracking-not-updating).

**Kézbesítve, de nem érkezett meg semmi.** Kérdezd meg a helyi futárszolgálattól, hol hagyta a csomagot, majd jelezd az eladónak. Lásd: [kézbesítve, de nem kaptam meg](guide:delivered-not-received).

**Elveszett, megsérült vagy rossz termék érkezett.** Az ECMS GYIK-ja csere vagy visszatérítés ügyében a kereskedőhöz vagy az eladóhoz irányít. Az ECMS felé csak a feladó nyújthat be kárigényt, írásban a csomag ECMS általi átvételétől számított 30 napon belül, ezért gyorsan értesítsd a webshopot. Lásd: [elveszett csomagok](guide:lost-parcel).

**Visszaküldve.** Az ECMS okai között szerepelnek a tiltott vagy korlátozott áruk, hibás vagy hiányos szállítási adatok, vámproblémák, meg nem fizetett vámok és adók, valamint ha a címzett nem tudja teljesíteni a vámkezelési lépéseket. Önmagában a `Return to origin` sor nem bizonyíték visszaküldésre: ha néhány napon belül nem érkeznek a helyi futárszolgálat beolvasásai, kérdezd meg az eladót. Lásd: [visszaküldve a feladónak](guide:returned-to-sender).

**Rendelés lemondása vagy módosítása.** Az ECMS erre nem képes: csak a fuvarozó. Kérd az eladótól.

## ECMS Express telefonszám és ügyfélszolgálat

Az ECMS Contact Us oldala az alábbi számokat sorolja fel az angol nyelvű országokhoz, a nyitvatartási idők időzónájának megadása nélkül. Kanadának és Írországnak nincs saját bejegyzése.

- **Egyesült Államok**: +1 626 956 5388, customerserviceus@ecmsglobal.com, hétfőtől péntekig, 09:00–18:00.
- **Egyesült Királyság**: 01753 528888, cs.uk@ecmsglobal.com, hétfőtől péntekig, 08:30–17:00.
- **Ausztrália**: +61 2 8317 6262, cs.au@ecmsglobal.com, hétfőtől péntekig 11:00–20:00, szombaton 11:00–15:00.
- **Üzenetküldő űrlap**: „Shipment Support” megkereséstípus, mezővel a követési szám számára. Minden régiónak van e-mail-címe is.

## ECMS Express csomag követése a Peekkel

A [Peek](/) a formátuma alapján felismeri az ECMS-számot, és lekérdezi vele az ECMS követőjét. Nincs szükség fiókra, irányítószámra vagy telefonszámra.

Az ECMS képes ellenőrzése egyjegyű számok összeadása vagy kivonása. A Peek maga olvassa le, és ha ez nem sikerül, egy új képpel még egyszer megpróbálja. Ha az ECMS továbbra sem válaszol, a Peek közben követőszolgáltatásokat kérdez le, és az ő általuk tárolt történetet mutatja a saját szavaikkal.

A Peek megjeleníti a státuszt, minden beolvasást város, régió és ország megadásával, valamint a célországot, a legfrissebbel elöl, minden időpontot a készüléked időzónájában; a peektracker.com oldalon, illetve az iPhone- és Android-alkalmazásokban a történet a „Times are in your time zone:” sorral és az időzóna nevével zárul. Kihagyja az ECMS-bejegyzésből a webshop hivatkozási számát és az esetleges fizetési linkeket, és nem mutat súlyt vagy várható kézbesítési dátumot.

Ha az ECMS bejegyzése egy Peek által ismert helyi futárszolgálatot nevez meg, a Peek a „Delivery with” szöveggel jelzi ezt a fuvarozót, a számával együtt, amikor az ECMS beolvasásai megadnak egyet. Amíg annál a fuvarozónál csak a csomag előzetes bejelentése látszik saját beolvasás nélkül, ehelyett az „Announced to …, not received yet” jelenik meg. Ha a Peek olvassa annak a fuvarozónak a saját követőjét, azt is lekérdezi, és amint ott az ECMS legutóbbijánál legalább olyan friss beolvasás jelenik meg, a Peek ott követi tovább a csomagot, megőrizve az ECMS beolvasásait. Egyébként add hozzá az „LM Tracking No.” számot külön csomagként: a Peek több mint 5500 fuvarozót követ.

Amíg nyitva van a csomag, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként, azon a napon pedig, amikor a csomag kiszállításra indul, helyi idő szerint reggel 6 órától akár 2 percenként ellenőriz, amíg az ECMS saját követője válaszol; egyébként óránként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Kizárólag követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, és a kiszállításra indulás napján akár 15 percenként, amíg nyitva tartod vagy be vannak kapcsolva az értesítések. Amint a Peek a helyi futárszolgálatnál követi a csomagot, annak ütemét veszi át. Két hír nélküli nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” státuszt mutat) a Peek óránként ellenőriz, ha pedig hét napja nincs újdonság, és a csomag még „Label created” állapotú, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést küldhet „Every scan”, „Important steps” vagy „Delivery only” beállítással. Az „Important steps” az ECMS vámkezelési lépésére, a `Return to origin` sorra, a kézbesítési körútra, az `Available for pickup` sorra és a kézbesítésre terjed ki, a repülőjáratokra és raktári beolvasásokra nem. A Peek nem tud helyetted kapcsolatba lépni az ECMS-sel vagy az eladóval.

## Gyakori kérdések az ECMS Express követéséről

### Mi az ECMS Express (易客满)?

2013-ban alapított nemzetközi expressz- és logisztikai vállalat, saját fiókirodákkal a kínai szárazföldön, Hongkongban, Szingapúrban, az USA-ban, az Egyesült Királyságban, Európában, Dél-Koreában és Japánban. Kínai webhelye a 天津易客满国际物流有限公司 cégnevet adja meg.

### Hol követhetek egy ECMS Express csomagot?

A fenti mezőben, vagy az ecmsglobal.com „Track Your Shipment” oldalán, miután túljutottál a képes ellenőrzésen.

### Ki kézbesíti az ECMS Express csomagjait az országomban?

Egy helyi futárszolgálat, amellyel az ECMS együttműködik, és amelyet az ECMS követője az „LM Provider” alatt nevezhet meg. A Peek kódjában szereplő történetekben ez az USA-ban a SpeedX; más országok esetén nézd meg ezt a dobozt, vagy kérdezd meg az eladót.

### Mit jelent a „Shipment is tendering to third party carrier for final delivery”?

Az ECMS átadja a csomagodat a kézbesítést végző helyi futárszolgálatnak, amelynek száma ezután az ECMS követőjében az „LM Tracking No.” alatt jelenhet meg. A Peek „In transit” státuszt mutat.

### Kihez forduljak eltűnt ECMS Express csomag esetén?

Először az eladóhoz: az ECMS GYIK-ja visszatérítés és csere ügyében a kereskedőhöz irányítja a címzetteket, és kárigényt csak a feladó nyújthat be az ECMS felé. Magával a kézbesítéssel kapcsolatban a helyi futárszolgálatot kérdezd; az ECMS az USA-ban, az Egyesült Királyságban és Ausztráliában tüntet fel telefonszámokat.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – expressz szolgáltatás webáruházaknak
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – 2013-ban alapítva
- [易客满: 关于我们 (rólunk)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, saját fiókirodák, cégnév
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – helyi fuvarozók az utolsó szakaszra, szállítási idők az Egyesült Államokból
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – képes ellenőrzés, összefoglaló szavak, beolvasások, „Last Mile Delivery” doboz, nem található üzenet, link
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – fuvarlevél, vámok és adók, visszaküldések, lemondás, elveszett csomagok, a feladó kárigénye 30 napon belül
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionális telefonszámok és nyitvatartás, üzenetküldő űrlap
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – kézbesítés csak a vám és az adó befizetése után, visszaküldés 30 nap nemfizetés után
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nevek, számformátumok, linkek, képes ellenőrzés és újrapróbálás, angol és kínai beolvasási szövegek és szakaszaik, időpontok, helyek, a helyi futárszolgálat és száma, mit hagy ki a Peek, követőszolgáltatások
:::
