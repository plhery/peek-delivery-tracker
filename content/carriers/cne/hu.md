---
title: CNE Express csomagkövetés: 3A5V számok, státuszok, kontakt
description: Kövesd a Kínából érkező CNE Express (递一物流) csomagot: 3A5V… formátum, Arrived at destination és vám státuszok, helyi partnerek, szállítási idő és kapcsolat.
slug: cne-express-csomagkovetes
published: 2026-12-05
updated: 2026-12-25
---

Kövesd nyomon a Kínából érkező CNE Express (递一物流, CNE EXPRESS CO LTD, alapítva Sanghajban 2003-ban) csomagodat a `3A5V` + 9 számjegyű kód fenti mezőbe illesztésével vagy a [CNE angol nyelvű követőjén](https://www.cne.com/en/track). A CNE határokon átnyúló rendeléseket szállít az eBay, a Walmart, a TikTok, a Temu és a SHEIN eladói megbízásából, a végső kézbesítést pedig helyi partnereknek adja át, mint a USPS, a Royal Mail, a DHL, a La Poste, az Evri, a GLS vagy a DPD — ellenőrizd a `Last mile number` mezőt a `Shipment Information` alatt a CNE oldalán, vagy bízd a Peekre a felismert átadások automatikus követését.

## CNE Express nyomkövetési szám: hogyan néz ki

A CNE nem tesz közzé hivatalos számformátumot. A Peek által CNE-ként felismert forma, kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `3A5V482910573` | 3A5V és 9 számjegy: CNE Express nyomkövetési szám. |
| `3A5V48291057` | Csak 8 számjegy: nem a CNE formátuma. A Peek nem nevezi meg a CNE-t, és egyetlen futárszolgálat formátuma sem illik rá, ezért hozzáadás után nyomkövető szolgáltatásoknál keresi ki a számot. Ellenőrizd, nem hiányzik-e egy számjegy. |

A kisbetűk, a szóközök és a kötőjelek nem számítanak a Peekben. A CNE követője egyszerre több számot is elfogad, szóközökkel vagy vesszőkkel elválasztva.

**Hol találod meg.** Az eladó feladási e-mailjében vagy a rendelési oldaladon. Ha nem találod, lásd: [hogyan találod meg a nyomkövetési számot](guide:find-tracking-number), illetve a [Temu-rendelésekről](guide:temu-orders) és a [SHEIN-rendelésekről](guide:shein-orders) szóló útmutatókat.

**Egyéb számok.** A `Shipment Information` alatt a CNE követője az eladó `Order number` azonosítóját és egy `Last mile number` számot is mutathat: ez a kézbesítő futárszolgálat saját száma a csomagodhoz, annak weboldalával és telefonszámával.

**A CNE postai csomagjai.** A CNE a China Post saját szolgáltatásait is értékesíti, például az International E-packet és a China Post Packet küldeményeket. China Post formátumú számhoz lásd: [China Post](carrier:china-post).

## A CNE Express nyomkövetési státuszainak magyarázata

A CNE követője minden csomag sorai fölé egy összesítő státuszt tesz. Angolul, ahogy a CNE jelöli őket:

| CNE státusz | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Shipping` | Úton van. | a legújabb sor státusza |
| `Customs inspection` | A vámhivatal visszatartja (扣关 a CNE kínai oldalán). | "At customs" |
| `Delivered` | Kézbesítve. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Hibás cím, elveszett vagy megsemmisült csomag, illetve egyéb probléma. | "Needs attention" |
| `Returned` | Visszaküldve az eladónak. | "Returned to sender" |
| `Not delivered` | A CNE kínai oldalán 未发送, azaz „nincs feladva” szerepel: a csomag még nem indult el. | a legújabb sor státusza |

A `Time out` és az `Unknown` is megjelenhet: ezeknél a Peek az egyes sorok alapján dönt. Minden sor tartalmaz egy időpontot, a CNE szövegét és egy helyszínt. A leggyakrabban látott sorok, a csomag szokásos útjának sorrendjében:

| Mit ír a CNE | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Parcel Infomation Received` | Az eladó elküldte a csomag adatait a CNE-nek (az elírás a CNE-től származik). A csomag még nincs a CNE-nél. | "Label created" |
| `Picked Up by Courier` | A CNE felvette a csomagot az eladótól Kínában. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | A CNE létesítményében: beolvasva, szortírozva, felrakodva. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Elhagyott egy létesítményt. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | A kínai repülőtéren, majd átjutott a szárazföldi kínai exportvámon. Nem a te országod vámhivatala. | "In transit" |
| `Shipment Departed From Original Country` | A járat elindult Kínából. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Közbenső megálló útközben. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Leszállt a te országodban. A szortírozás és a vámkezelés még hátravan: még nincs a helyi kézbesítő depódban. | "In transit" |
| `The shipment is picked up by customs broker` | Egy vámügynök átvette a csomagot importvámkezelésre. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Átjutott az importvámon, majd elszállították a repülőtérről. | "In transit" |
| `Handled by local carrier` | A CNE átadta a csomagot az országodban kézbesítő futárszolgálatnak. Ezután következik annak saját átvételi szkennelése. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | A kézbesítő futárszolgálatnál vagy az azt megelőző szortírozóközpontban. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Szortírozva az országodban, majd továbbítva a kézbesítő szolgáltató helyi állomására a kiszállítási kör előtt. Ez a „transit” ez az utolsó szakasz, nem külföldi megálló. | "In transit" |
| `On Board with Courier` | A futár autójában: kiszállítás alatt. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | A futár nem talált senkit otthon. Újra megpróbálják kézbesíteni. | "Delivery attempted", vagy "Needs attention", amíg a CNE státusza `Exception` |
| `Sorting failed []` | Hiba történt a szortírozás során. Az üres szögletes zárójelek a CNE-től származnak. | "Needs attention" |
| `It was returned to customer's address by CNE` | A CNE visszaküldte az eladónak, aki az ügyfele. | "Returned to sender" |

Átadás után a kézbesítő futárszolgálat saját sorai is megjelennek a CNE előzményeiben, gyakran rövid címkeként és utána magyarázattal. A Peek a címkét olvassa, ismeretlen megfogalmazásoknál pedig azt a státuszt, amelyet a CNE ahhoz a sorhoz rendel. A CNE követője időzóna nélkül írja ki az időpontokat, és nem mindegyik azonos óra szerint szerepel (lásd az alábbi kérdéseket).

## Ki kézbesíti a CNE Express csomagokat

A CNE saját járatokat üzemeltet Európába, az Egyesült Államokba, Kanadába, Ausztráliába, Brazíliába és más országokba, külföldön pedig helyi partnereket választ a kézbesítéshez. Partneroldala a globális logisztikai partnerei között sorolja fel a USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD és POST Luxembourg szolgáltatókat.

A Peek a CNE utolsó kilométeres partnereihez rendelt kódok közül hármat olvas: a németországi DHL-t ([DHL Paket](carrier:dhl)), az Egyesült Királyságban a [Royal Mail](carrier:royal-mail)t és az USA-ban a [USPS](carrier:usps)-t. Ha a CNE megnevezi ezek egyikét és megadja annak saját számát a csomaghoz, a Peek csomagkártyája jelzi ezt (például "Delivery with USPS") és kiírja a számot. Amíg annak a futárszolgálatnak csak az előzetes bejelentésről van tudomása saját szkennelés nélkül, a kártya ehelyett azt írja: "Announced to …, not received yet". E szám nélkül a Peek nem nevez meg kézbesítő futárszolgálatot: az a saját számával követi a csomagot, nem a CNE-ével. Más kódok, például a US SPX, nem neveznek meg futárszolgálatot a Peekben.

A CNE nem tesz közzé szabályokat kézbesítési kísérletekről, értesítőkről vagy átvételi pontokról: ezek a kézbesítő szolgáltató szabályai. Lásd annak oldalát, például [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) vagy [POST Luxembourg](carrier:post-luxembourg), valamint az [elmulasztott kézbesítés](guide:missed-delivery) útmutatót.

**Vám az EU-ban.** Az EU-n kívülről online vásárolt árukra 2026. július 1. óta tételenként 3 € vám vonatkozik a legfeljebb 150 € értékű csomagoknál, 2026. november 1. óta pedig tételenként 2 € uniós kezelési díj, értéktől függetlenül. Egy tétel az azonos vámtarifaszámú, megnevezésű és – ahol szükséges – származású áru. Az EU áfaterületén import-áfa is fizetendő, hacsak vásárláskor IOSS-en keresztül be nem szedték. A CNE 2026. október 22-én értesítette eladóit, hogy EU-s útvonalain október 26-tól előre beszedi tőlük a 2 € díjat minden csomag minden vámtarifakódja után, a július óta ugyanúgy felszámított 3 € vám felett, és az eladó által megadott adatok alapján végzi a vámkezelést. A tájékoztató nem szól sem az áfáról, sem arról, hogy a kézbesítő futárszolgálat mit kérhet tőled. Máshol a fizetendő összeg az országodtól függ: lásd [vámnál tartott csomagok](guide:customs).

**Késések.** Az útvonalakat érintő késéseket, például külföldi sztrájkokat vagy rossz időjárást a CNE kínai nyelvű híroldalán (新闻公告) teszi közzé.

## CNE Express csomag nem frissül, elveszett vagy visszaküldték

A CNE ügyfelei a szállítást megrendelő eladók: késő, elveszett, sérült vagy visszaküldött csomag esetén először az eladóval vagy a piactérrel vedd fel a kapcsolatot.

**Még semmi hír.** Ha a CNE követője nem talál semmit, a CNE-nél még nincs bejegyzés a számról: a Peek a "Waiting for CNE Express" jelzést mutatja és tovább ellenőrzi. Ha a CNE két nap után sem ismeri a számot és egyetlen nyomkövető szolgáltatás sem találja, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. A `Not delivered` azt jelenti, hogy a csomagot még nem adták fel (未发送 a CNE kínai oldalán); ilyenkor a Peek a legújabb sor státuszát mutatja, például "Label created" jelzést a `Parcel Infomation Received` sorra. Ha pár nap után sincs változás, egyeztesd a számot az eladóval.

**Napok óta nincs frissítés.** Ha egy még úton lévő csomag négy napig nem kap új sort, a Peek megjelöli az utolsó sor napjával ("No tracking update since Mon 12 Oct"), és jelzi, hogy a csomagok hosszú repülőutakon, vámnál vagy hétvégén gyakran elcsendesednek; három hét hírzárlat után inkább az eladó megkeresését ajánlja. Amíg a Peek a CNE követőjén követi a csomagot, a megjegyzés tartalmaz egy "Get help from CNE Express" hivatkozást a CNE kapcsolat oldalára. Amíg a csomag még "Label created" állapotot mutat, sem a megjegyzés, sem a hivatkozás nem jelenik meg; a Peek ehelyett ezt írja: "The sender hasn’t handed it to CNE Express yet." Lásd: [miért áll le a nyomkövetés](guide:tracking-not-updating) és [Kínából érkező csomagok követése](guide:tracking-from-china).

**A vámnál.** A `Customs inspection` (扣关, a vám visszatartja) vagy `The shipment is picked up by customs broker` azt jelenti, hogy a csomag a vámnál van. A CNE az eladó nyilatkozata alapján vámkezel, ezért ha ott marad, először az eladót kérdezd.

**Elveszett, megsemmisült, hibás cím vagy visszaküldve.** `Lost`, `Destroyed` vagy `Invalid address` esetén azonnal jelezd az eladónak, és kérj visszatérítést vagy új csomagot: az eladó rendelte meg a CNE-t, és a CNE vele intézkedik. A `Returned` vagy `It was returned to customer's address by CNE` azt jelenti, hogy a csomag visszament az eladóhoz: kérd meg a boltot, hogy küldje el újra vagy térítse vissza az árát. Lásd: [elveszett csomagok](guide:lost-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

**Kézbesítve, de nincs meg.** A CNE követőjén a `View POD` jelzésű sor tartalmazza a kézbesítési igazolást, például egy fotót: megjelenítéséhez a CNE a címzett nevét vagy irányítószámát kéri. Nézd meg, hova tehették, kérdezd meg a szomszédokat, majd szólj az eladónak. Lásd: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

## CNE Express ügyfélszolgálat és elérhetőség

A CNE [kapcsolat oldalán](https://www.cne.com/en/about/contact):

- **Forródrót**: 400-021-5600, kínai ügyfélszolgálati szám, amelyet a CNE National Service Hotline néven nevez meg.
- **Sanghaji központi iroda**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Nyitvatartás**: 08:30 és 18:00 között, hétfőtől vasárnapig. A CNE nem ad meg időzónát; szortírozóközpontjai éjjel-nappal működnek.
- **Online űrlap**: az ugyanazon az oldalon lévő tanácsadási űrlap. Válaszd a `Complaint` típust, és add meg a telefonszámodat, e-mail-címedet, nevedet, nyomkövetési számodat és üzenetedet.

A CNE nem ad meg ügyfélszolgálati e-mail-címet; többi kínai irodája az eladókat szolgálja ki. A rendeléseddel kapcsolatban először az eladót kérdezd: ő szerződött a CNE-vel, nem te.

## CNE Express csomag követése a Peekkel

A [Peek](/) azonnal felismeri a CNE Express-t a 3A5V-s számról ("Detected carrier"). Egy `?no=` paraméterű cne.com nyomkövetési link a szám formátumától függetlenül a CNE Express alá sorolja a csomagot; ha a link több számot tartalmaz, a Peek az elsőt veszi át. Bármilyen más CNE-számot is bátran illessz be: a Peek több mint 5 500 futárszolgálatot követ. Ha a szám formája több szolgáltatóhoz is illik, a Peek a "Checking tracking services…" feliratot mutatja, miközben körbekérdez; ha egyikhez sem illik, hozzáadás után keresi meg a számot. Ha a Peek nem nevezi meg a CNE-t, koppints a "Change" lehetőségre, és válaszd a CNE Express-t az "All carriers" alatt (a CNE vagy 递一物流 keresés is megtalálja), vagy használd a "Change carrier" opciót egy már hozzáadott csomagnál.

A Peek a CNE saját követését olvassa: a státuszt, minden sort a helyszínnel együtt, a célországot és a kézbesítő szolgáltatót, amikor a CNE a fenti három egyikét annak számával megnevezi. Az `Arrived at destination` eseményt és a helyi futárszolgálatnak történő átadást jelző CNE-sort pekingi idő szerint olvassa, a többi sor óráját a helyszín vagy az útszakasz alapján állapítja meg, és minden időpontot a készüléked időzónájában jelenít meg. Az eladó rendelésszámát, a kézbesítő futárszolgálat weboldalát és telefonszámát, valamint a CNE kézbesítési igazolását nem veszi át. A CNE nem ad meg várható kézbesítési dátumot vagy súlyt.

Ha a CNE megnevezi a kézbesítő futárszolgálatot és megadja a számát, a Peek azt a szolgáltatót is lekérdezi: a fenti három egyikét, az országod postáját egy postai küldeményszám (két betű, kilenc számjegy, két betű) esetén, vagy azt az egyetlen futárszolgálatot, amelyre a szám formátuma mutat. Amint az a szolgáltató legalább olyan friss szkennelést mutat, mint a CNE legújabbja, a Peek ott követi tovább a csomagot, és megőrzi a CNE előzményeit.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőrzi, és a CNE kiszállításra való beolvasásának napján reggel 6:00-tól a legutóbbi beolvasás órája szerint (UTC szerint, ha a beolvasás nem ad meg időzónát) legfeljebb 2 percenként, amíg a CNE saját követője válaszol (kizárólag nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig legfeljebb 15 percenként); egyébként óránként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Ha másik futárszolgálat veszi át a kézbesítést, a Peek annak ütemét követi. Két hír nélküli nap után (12 óra után, amíg a csomag még "Label created" vagy "Received by carrier" státuszban áll) óránként ellenőriz, hét hír nélküli nap után pedig a "Label created" státuszban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíthet "Every scan", "Important steps" vagy "Delivery only" beállítással. Nem tud helyetted kapcsolatba lépni a CNE-vel vagy az eladóval.

## Kérdések a CNE Express csomagkövetésről

### Megbízható a CNE Express (递一物流)?

Igen. A 2003-ban alapított, sanghaji központú CNE EXPRESS CO LTD (递一国际物流有限公司) Csiahszingban és Tungkuanban üzemeltet szortírozóközpontokat, amelyek saját közlése szerint 2020 óta naponta több mint 2 millió küldeményt képesek feldolgozni, és az Amazon, az eBay, a Walmart, a TikTok, a Temu és a SHEIN eladói megbízásából szállít.

### Ki kézbesíti a CNE Express csomagokat, és hol található a végső nyomkövetési szám?

A CNE a végső kézbesítést helyi postai vagy futárpartnernek adja át — partneroldala a USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri és POST Luxembourg partnereket sorolja fel. Keresd a `Last mile number` mezőt a `Shipment Information` alatt a CNE követőjén (a Peek a német DHL, a Royal Mail, a USPS és az érvényes célországi postai átadásokat automatikusan követi).

### Mit jelent az "Arrived at destination" a CNE Express követésében?

A csomagod leszállt az országodban, még nem a helyi kézbesítő depódban — a helyi futárszolgálatnak való átadás előtt még szortírozás és importvámkezelés következik. A CNE ezt a szkennelést pekingi időben rögzíti, míg a helyi szolgáltatók helyi időt használhatnak, ezért az időbélyegek összekeveredve látszhatnak.

### Mennyi ideig tart a CNE Express szállítása?

A CNE szolgáltatási oldalai irányadóként 3–8 munkanapot adnak meg a CNE Priority Express (az USA-ba, az Egyesült Királyságba, Franciaországba és Németországba) és 5–20 munkanapot a CNE Standard Express esetében; a webáruház által mutatott szállítási becslést vedd alapul.

### Hogyan léphetek kapcsolatba a CNE Express-szel elakadt vagy eltűnt csomag miatt?

Először az eladót kérdezd, mivel a szerződés a CNE-vel az övé. A CNE közvetlen eléréséhez hívd a kínai forródrótot (`400-021-5600`) vagy a sanghaji irodát (`+86 21-5109 6677`, 08:30–18:00, hétfőtől vasárnapig, időzóna megadása nélkül), vagy küldd el a tanácsadási űrlapot a [cne.com/en/about/contact](https://www.cne.com/en/about/contact) oldalon a `Complaint` típus alatt.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – követő, státuszcímkék, sorok, Shipment Information, View POD
- [CNE: 运单追踪 (követés, kínai)](https://www.cne.com/track) – az angol címkék mögötti 未发送 és 扣关
- [CNE: Home](https://www.cne.com/en) – 2003, Sanghaj, külföldi helyi partnerek, célországok, platformok, forródrót
- [CNE: 首页 (kezdőlap, kínai)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – szortírozóközpontok, 2020 óta napi 2 millió feletti küldeménykapacitás, platformok
- [CNE: Partner](https://www.cne.com/en/about/partner) – globális logisztikai partnerek
- [CNE: Contact us](https://www.cne.com/en/about/contact) – forródrót, sanghaji iroda, nyitvatartás, tanácsadási űrlap
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – a CNE által értékesített China Post szolgáltatások
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3–8 munkanap, útvonalak
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5–20 munkanap
- [CNE: 新闻公告 (hírek és közlemények)](https://www.cne.com/news/notice) – célország szerinti késési értesítések
- [CNE: 关于欧盟国家2026年11月税改通知 (EU adóváltozási közlemény)](https://www.cne.com/news/article/rDe4ANa6KYOW) – október 26-tól előre beszedett 2 € az eladóktól a 3 € felett, csomagonként és vámtarifakódonként; vámkezelés az eladó nyilatkozata alapján
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € vám 2026. július 1. óta, 2 € uniós kezelési díj 2026. november 1. óta
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € tételenként értéktől függetlenül, a tétel meghatározása
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – számformátum és linkek, megfogalmazások és kódok (utolsó kilométeres szortírozás, helyi állomás és sikertelen kézbesítés), utolsó kilométeres partnerek, időzónák, átadás, mit olvas a Peek
:::
