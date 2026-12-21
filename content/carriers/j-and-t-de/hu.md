---
title: J&T Express Germany csomagkövetés: JTDE számok és státuszok
description: Kövesd J&T Express csomagodat Németországban: hogyan néz ki a JTDE szám, mit jelentenek a követési sorok, és mit tegyél késés vagy eltűnés esetén.
slug: jt-express-germany-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

A J&T Express Germany (J&T Express Germany GmbH, Frankfurt am Main) a J&T Express csomagcsoport németországi hálózata, amely Németországban kézbesít csomagokat. Ha a webáruház a J&T-vel küldte a rendelésedet, a követési szám `JTDE` betűkkel kezdődik: illeszd be a fenti mezőbe, vagy keresd meg a [J&T saját nyomkövetőjén a jtexpress.de oldalon](https://www.jtexpress.de/tracking). A szám a feladó webáruháznál van, a feladási e-mailben vagy a rendelési oldaladon.

## J&T Express Germany követési szám: hogyan néz ki

A J&T gyakori kérdései szerint a követési számai JTDE betűkkel kezdődnek. A Peek egyetlen formátumot ismer hozzájuk: `JTDE`, utána 12 számjegy, összesen 16 karakter. Kitalált számjegyekkel:

| Szám (kitalált) | Mi ez |
| --- | --- |
| `JTDE000000000005` | `JTDE` és 12 számjegy: J&T Express Germany csomag. A Peek azonnal felismeri a J&T Express Germanyt. |
| `JTDE00000000000` | Egy számjeggyel rövidebb: nem a J&T Express Germany formátuma, a Peek nem ismer fel futárszolgálatot. Ellenőrizd, nem hiányzik-e egy számjegy. |

Ha a `JTDE` után egy számjeggyel kevesebb vagy több szerepel, és egyik futárszolgálat sem válaszol rá, a csomag oldala a peektracker.com webhelyen jelzi ezt („This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped.“ vagy „… but has one character too many, so it may be mistyped.“), és megkér, hogy vesd össze a feladási üzeneteddel.

**Hol találod meg.** A J&T szerint a feladó adja meg neked, és megtalálható a webáruház rendelési oldalán, a rendelés-visszaigazoló e-mailben, a feladási e-mailben vagy SMS-ben, a kézbesítést jelző vagy megerősítő e-mailekben, valamint a csomag címkéjén. Ha nem találod, a J&T a feladóhoz vagy a piactér ügyfélszolgálatához irányít. Lásd még: [hogyan találd meg a követési számot](guide:find-tracking-number).

A J&T nyomkövetője egy keresésben legfeljebb 10 számot fogad el, szóközökkel vagy vesszőkkel elválasztva.

**Hasonló számok.** A J&T más országokban működő hálózatai saját nyomkövetőt és számformátumot használnak: `JTUK` és 12 számjegy a [J&T Express UK](carrier:j-and-t-uk), `JTAU` és 12 számjegy a [J&T Express Australia](carrier:j-and-t-au), `JTE` és 12 számjegy a [J&T Express Middle East](carrier:j-and-t-middle-east), míg a `JT` és 13 számjegy Délkelet-Ázsiában és Kínában használatos ([J&T Express China](carrier:j-and-t-cn)). Csak a `JTDE` tartozik a német hálózathoz. Ha a J&T nyomkövetője `Keine Abfrageergebnisse` (angolul `No tracking records yet`) üzenetet ad, vagy a Peek továbbra is „Waiting for J&T Express Germany“ feliratot mutat, vesd össze a számot a webáruház e-mailjével, vagy kérdezd meg az eladót.

## A J&T Express Germany követési státuszainak magyarázata

A J&T nyomkövetője minden egyes szkennelést időpontként és egyetlen mondatként ad meg, helyszín nélkül. Németül nyílik meg; ha az oldal nyelvi menüjében angolra vagy kínaira váltasz, azon a nyelven tölti be újra a szkenneléseket. A Peek angolul kéri le a mondatokat, így a Peek az alábbi sorokat mutatja, abban a sorrendben, ahogyan a csomag halad rajtuk:

| A J&T státusza | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | A J&T felvette a csomagot a feladótól. | „Received by carrier“ |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Megérkezett egy J&T elosztóközpontba. | „In transit“ |
| `The shipment is dispatched from the transit center to the next destination` | Elindult az elosztóközpontból a következő állomásra. | „In transit“ |
| `Your package has been loaded and is on its way to you` | A kiszállító autóban van, úton feléd. | „Out for delivery“ |
| `Delivery failed because the address could not be found` | A futár nem találta meg a címedet. | „Delivery attempted“ |
| `Delivery failed, customer refused to accept` | A címzett megtagadta a csomag átvételét. | „Delivery attempted“ |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | A futár átvételi ponton hagyta a csomagot: a J&T e-mailben küldi az átvétel adatait. | „Ready for pickup“ |
| `Your package has been successfully delivered.` | Kézbesítve. A J&T hozzáteszi a módját is (lásd alább). | „Delivered“ |
| `Returns have begun` | Sikertelen kézbesítés után a csomag visszafelé tart a feladóhoz. | „Returned to sender“ |
| `The shipment has been returned` | A visszaküldés befejeződött. | „Returned to sender“ |

Az e táblázatban nem szereplő mondatokra a Peek minden futárszolgálatra érvényes szabályai vonatkoznak; amit a Peek nem ismer fel, azt úgy jeleníti meg, ahogyan a J&T írta, és „In transit“ státuszúnak tekinti, hacsak a csomag már nincs kiszállítás alatt vagy azon túl — olyankor az előző státusz marad meg.

A berakodás sora többször is megjelenhet: a J&T minden egyes kiszállítási körhöz egyszer írja ki. A kézbesítési sor 【】 zárójelek között megadott kézbesítési móddal folytatódik, és ügyfélszolgálati sorral zárul. A Peek elhagyja az ügyfélszolgálati sort, a kézbesítési módot pedig zárójelek nélkül csak akkor tartja meg, ha az alábbi hat valamelyike:

- `Left with neighbor`: szomszédnál hagyva;
- `Front Door Porch`: a bejárati ajtónál;
- `Front Desk Reception`: a recepción;
- `Garden Yard`: a kertben vagy udvaron;
- `Mailbox`: a postaládában;
- `Garage`: a garázsban.

Így egy szomszédnál hagyott csomagnál ez jelenik meg a Peekben: `Your package has been successfully delivered. The delivery type is Left with neighbor.`.

**Melyik szomszédnál?** A J&T nyomkövetőjén ennél a szkennelésnél látható a `Zustelldetails anzeigen` (`Click to view delivery details` az angol oldalon) hivatkozás. Kattints rá, és add meg a szállítási cím irányítószámát a szomszéd nevének és házszámának megtekintéséhez; öt hibás irányítószám után várnod kell az újabb próbálkozás előtt. A Peek csak a követési számmal kérdez le, ezért csak azt mutatja, hogy a csomag a szomszédnál maradt: nevet és címet nem. A J&T sorában szereplő neveket és telefonszámokat is elhagyja.

## J&T Express Germany kézbesítés: szomszédok, biztonságos helyek és fotók

A Peek kódjában szereplő csomagtörténetekben a J&T futárja berakodja a csomagot egy kiszállítási körre, majd kézbesíti, átvételi ponton hagyja, vagy jelzi a sikertelen kézbesítés okát. A Peek kódja nem mutat átadást másik futárszolgálatnak: a J&T nyomkövetője kézbesítésig követi a csomagot. Az ajtódnál megjelenő sofőr a J&T egyik franchise-partnerének is dolgozhat: a J&T weboldala szerint Németország-szerte keres partnereket, akiknek csapatai csomagokat kézbesítenek.

**Kiszállítás alatt.** A `Your package has been loaded and is on its way to you` azt jelenti, hogy a csomag kiszállítási körön van. Ezekben a történetekben ugyanazon a reggelen, órákkal a kézbesítés előtt jelenik meg. A J&T nyomkövetője nem ad meg időablakot vagy várható napot, így a Peek sem tud ilyet mutatni.

**Kézbesítési beállítások.** A csomagról szóló kézbesítési értesítő e-mail tartalmaz egy hivatkozást a J&T [kézbesítési beállítások oldalára](https://www.jtexpress.de/delivery-preference). Erősítsd meg az irányítószámodat, majd válassz a J&T által kínált módok közül: aláírással saját kézbe, szomszédnak (megadva a nevét, és hogy a szomszédban vagy ugyanazon az emeleten lakik-e) vagy a recepción, illetve aláírás nélkül a bejárati ajtónál, a kertben, a postaládában vagy a garázsban. A J&T szerint a sofőr követi a választásodat, ami csökkenti a második próbálkozásokat és a téves kézbesítéseket, és a megadott adatok csak az adott kézbesítéshez használhatók fel. Ha aláírás nélküli helyet választasz, az oldal figyelmeztet, hogy a csomag elhelyezésétől kezdve a kárveszély téged terhel. Ha a csomag állapota már nem enged választást, az oldal jelzi ezt.

**Kézbesítési fotó.** A J&T kézbesítési igazolásra vonatkozó adatvédelmi tájékoztatója szerint a futár lefényképezi a csomagot, amikor átadja neked vagy a megbeszélt helyen hagyja, és csak a csomagot, valamint a hely szükséges részét fogja be; a véletlenül képre kerülő személyeket automatikusan elhomályosítják. A J&T főszabály szerint a kézbesítés után hat hónappal törli a fotót, az ez idő alatt benyújtott panasz lezárásáig azonban megőrizheti, és megmutathatja a feladónak a panasz rendezéséhez.

**Átvétel megtagadása vagy nem található cím.** A `Delivery failed, customer refused to accept` után a futár a Peek kódjában szereplő történetekben másnap reggel újabb kiszállítási körre rakodta fel a csomagot. A `Delivery failed because the address could not be found` után ellenőrizd a rendelésen szereplő címet. Ha hiányzik valami, például az ajtószám vagy a kapucsengőn lévő név, azonnal szólj a webáruháznak, mert az általad megadott címre rendelte meg a szállítást. A J&T GYIK szintén azt kéri, hogy rögtön vedd fel a kapcsolatot a feladóval vagy a piactérrel: feladás után attól függ, módosítható-e a cím, hogy hol jár a csomag, és mit engednek a feladó szabályai. Sikertelen kézbesítést követhet a `Returns have begun`. Lásd: [szállítási cím módosítása](guide:change-delivery-address) és [sikertelen kézbesítés](guide:missed-delivery).

**Kézbesítési kísérletek és átvétel.** A J&T weboldala nem közöl kézbesítési kísérletszámot, őrzési időt vagy kiszállítási idősávot, és nem sorol fel csomagpontokat, automatákat vagy depókat, ahol átvehetnéd a csomagot. Egy, a Peek kódja által ismert J&T Express Germany sor ugyanakkor azt jelzi, hogy a csomagot átvételi pontra kézbesítették, a részletekkel pedig a J&T e-mailt küld. Kérdezd meg a webáruházat, vagy nézd meg a kézbesítési üzeneteidet.

## Ha a J&T Express csomag késik, eltűnt vagy visszafordult

A J&T-t a webáruház választotta, ezért online rendelésnél a webáruház az első kapcsolatod. A német jog szerint, ha fogyasztóként vállalkozástól vásárolsz, a szállítás közbeni elveszés vagy sérülés kockázatát az eladó viseli, kivéve, ha te magad bíztad meg a fuvarozót, és az eladó korábban nem nevezte meg azt neked.

**Nem frissül a követés.** A J&T nem tesz közzé szállítási időket a címzettek számára. Ha egy csomag „Received by carrier“ vagy „In transit“ állapotban négy napig nem kap új sort, a Peek megjelöli a legutóbbi sor napjával („No tracking update since Mon 12 Oct“), és megjeleníti a „Get help from J&T Express Germany“ hivatkozást. Ha ezután sem történik mozgás, kérdezd meg az eladót, vagy hívd a J&T ügyfélszolgálatát a számoddal. Bővebben: [ha nem frissül a nyomkövetés](guide:tracking-not-updating).

**Még nincs követési adat.** A J&T nyomkövetője számára még ismeretlen szám „Waiting for J&T Express Germany“ állapotban látszik. A boltok gyakran azelőtt hozzák létre a számot, hogy átadnák a csomagot. Ha a J&T két nap elteltével sem ismeri a számot, és más szolgáltatás sem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Peek-fiókban a Peek a számot ezután már csak a hozzáadás után 3 és 7 nappal ellenőrzi újra, 14 nap után pedig egyáltalán nem, hacsak valaki nem frissíti kézzel a csomagot, vagy nem nyitja meg a linkjét. Ellenőrizd a számot az eladónál, és kérdezz rá, valóban feladták-e a csomagot.

**Kézbesítve, de nem kaptad meg.** Olvasd el a kézbesítési sort a Peekben: ha helyszínt nevez meg, például `Mailbox` vagy `Garage`, nézz körül ott; ha `Left with neighbor` szerepel, kérdezd meg a szomszédaidat, vagy nézd meg a szomszéd adatait a J&T nyomkövetőjén (lásd feljebb). A J&T GYIK szintén azt kéri, ellenőrizd, nem vette-e át családtag, szomszéd vagy az épület személyzete. Továbbra sem találod? Jelentsd a J&T ügyfélszolgálatán, és kérj visszatérítést vagy új csomagot a webáruháztól a követési számod megadásával. Lásd még: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

**Elveszett, sérült vagy visszaküldött csomag.** Kérj visszatérítést vagy pótlást a webáruháztól a követési számoddal. A J&T GYIK nem ad meg reklamációs űrlapot, határidőt vagy kártérítést címzetteknek; a határidőket a német törvény szabja meg. A kereskedelmi törvénykönyv (HGB) 438. §-a alapján a látható sérülést legkésőbb kézbesítéskor kell jelezni (elég szólni a futárnak), a rejtett sérülést pedig a kézbesítéstől számított hét napon belül, írásos (szöveges) formában, például a J&T-nek küldött e-mailben; az időben elküldött üzenet elegendő a határidő betartásához. Ha elveszett vagy sérült csomag ügyében nem jutsz egyezségre a J&T-vel, a Bundesnetzagentur postai békéltető testületéhez (Schlichtungsstelle Post) fordulhatsz, amely díjmentes, címzetteket és feladókat egyaránt meghallgat, és online űrlapon kéri a kérelmet. A nagy webáruházak csomagjai azonban gyakran olyan külön feltételekkel utaznak, amelyek kizárják a békéltetést; ekkor is fordulhatsz a Bundesnetzagentur postai fogyasztóvédelmi szolgálatához (Verbraucherservice Post). Lásd: [elveszett csomagok](guide:lost-parcel), [sérült csomagok](guide:damaged-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

## J&T Express Germany ügyfélszolgálat és elérhetőség

A J&T Express Germany elérhetőségei a [kapcsolati oldalán](https://www.jtexpress.de/get-help) 2026. november 14-én olvasottak szerint:

- **Telefon:** +49 6931090650 (Németországból 069 31090650), hétfőtől péntekig 8:00 és 20:00 között, ünnepnapokon zárva.
- **E-mail:** de-jtservice@jtexpress.de.
- **Élő chat:** „Start Chat“ az angol nyelvű kapcsolati és GYIK oldalon 2026. november 3-án olvasva (november 14-én a német oldalakon „Chat starten“ szerepel).
- **Kézbesítési fotók és személyes adatok:** de-dpo@jtexpress.de (a kézbesítési igazolás adatvédelmi tájékoztatójából).
- **Iroda:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. A jogi nyilatkozat a bejegyzett székhelyet adja meg: Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Online rendelés esetén ettől még kezdd a webáruháznál, mert az rendelte meg a szállítást a J&T-től. Piactéri rendelésnél használd a rendelés oldalán lévő súgót. Megállt csomagnál a Peek „Get help from J&T Express Germany“ linkje a J&T kapcsolati oldalát nyitja meg.

## J&T Express Germany csomagok követése a Peekkel

A [Peek](/) a `JTDE` szám alapján azonnal felismeri a J&T Express Germanyt („Detected carrier“), szóközökkel vagy anélkül, kis- vagy nagybetűvel írva, és kizárólag a számmal kérdezi le a J&T saját nyomkövetőjét: nincs szükség irányítószámra vagy fiókra. Egy `?q=` paraméterrel és a számmal ellátott www.jtexpress.de/tracking link is működik; ha másféle szám szerepel benne, a Peek úgy olvassa be, mintha magát a számot illesztetted volna be. Ha nem `JTDE` számod van, akkor is illeszd be: a Peek több mint 5500 futárszolgálatot követ. Más formátumhoz nem segít, ha a „Change“ gombbal választod ki a J&T Express Germanyt: a Peek azt írja, hogy „doesn’t issue numbers like this one“.

A Peek megmutatja a státuszt, minden szkennelés pontos idejét és a kézbesítés idejét. A J&T minden szkennelést pontos időpontként ad meg, így a Peek a készüléked időzónájában jeleníti meg; a peektracker.com oldalon, valamint az iPhone és Android alkalmazásokban a történet utolsó sora meg is nevezi ezt („Times are in your time zone: …“). A szkennelések a J&T angolján érkeznek, még akkor is, ha a jtexpress.de oldalon németül olvasod őket. A J&T nem ad meg helyszínt, várható kézbesítési napot vagy súlyt, ezért a Peek nem mutat térképet. Nagyon hosszú történetnél a legutóbbi 100 szkennelést tartja meg. A csomag oldalán lévő „Open the J&T Express Germany website“ megnyitja a számodat a J&T nyomkövetőjén.

Amíg a J&T be nem szkenneli a csomagot, a Peek tovább kérdezi, és „Waiting for J&T Express Germany“ feliratot mutat (vagy ha a J&T két nap múlva sem ismeri a számot, ellenőrzésre kéri a felhasználót). A J&T Express Germany csomagjainál a Peek egyetlen nyomkövető szolgáltatást sem kérdez le: minden szkennelés a J&T saját nyomkövetőjéből származik. Ha egy már meglévő szkennelésekkel rendelkező csomagnál később a J&T nyomkövetője szkennelés nélkül válaszol, a Peek megtartja a korábban találtakat, és ha ez tartós marad, kiírja: „The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking.“

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőrzi a csomagot, és helyi idő szerint reggel 6 órától akár 2 percenként azon a napon, amikor a J&T kiszállításra szkenneli, amíg a J&T saját követője válaszol; egyébként óránként. Két új szkennelés nélküli nap után (12 óra után, amíg „Received by carrier“ látható) óránként ellenőriz, hét napnyi hírmentesség után pedig „Label created“ állapotban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést kérhetsz az „Every scan“, „Important steps“ vagy „Delivery only“ beállításokkal. A Peek nem tud helyetted kapcsolatba lépni a J&T-vel vagy a bolttal, nem tud címet módosítani, és nem tud új kézbesítést foglalni.

## Gyakori kérdések a J&T Express Germany csomagkövetésről

### Megbízható a J&T Express Germany?

Igen. A Frankfurt am Mainban bejegyzett J&T Express Germany GmbH a 2015-ben Indonéziában alapított és Hongkongban tőzsdére vitt J&T Express csomagcsoport német vállalata. A német postai felügyelet, a Bundesnetzagentur 2026. szeptember 1. óta szerepelteti a GmbH-t a postai szolgáltatók nyilvántartásában. A J&T Németország-szerte keres franchise-partnereket az utolsó kilométeres kézbesítéshez és begyűjtéshez. A fenti státusztáblázat minden mondatát élő J&T Express Germany csomagokról olvastuk le.

### Melyik szomszédnál van a J&T csomagom?

A J&T nyomkövetője megmondja: a kézbesítési szkennelés alatt kattints a `Zustelldetails anzeigen` (angolul `Click to view delivery details`) gombra, és add meg a szállítási irányítószámot, hogy lásd a szomszéd nevét és házszámát. A Peek csak annyit mutat, hogy `Left with neighbor`, név és cím nélkül.

### Vannak a J&T Expressnek csomagpontjai Németországban?

A J&T német weboldala egyet sem sorol fel, de egy, a Peek által ismert J&T Express Germany sor szerint a csomagot átvételi pontra kézbesítették, a részletekkel pedig a J&T e-mailt küld. A kézbesítési beállítások oldalán kérheted a kézbesítést saját kézbe, szomszédnak, recepcióra vagy a címeden lévő biztonságos helyre.

### Miért nem található a J&T követési számom?

Ellenőrizd, hogy `JTDE` betűkkel kezdődik-e és 12 számjegy követi-e: a J&T más hálózatainak számai, például az egyesült királyságbeli `JTUK`, nem németek. Ha a szám helyes, lehet, hogy a J&T még nem kapta meg a csomagot: a nyomkövetője `Keine Abfrageergebnisse` (`No tracking records yet`) üzenetet ad, a Peek pedig „Waiting for J&T Express Germany“ feliratot mutat. Ha a J&T két nap után sem ismeri a számot, és más sem válaszolt rá, a Peek megkér, hogy ellenőrizd, válassz másik futárszolgálatot vagy töröld a csomagot. Ha a J&T-nél több nap után sincs nyoma, kérdezd meg az eladót.

### Hogyan érhetem el a J&T Expresst Németországban?

Hívd a +49 6931090650 számot (hétfőtől péntekig 8:00 és 20:00 között), használd a jtexpress.de élő chatjét, vagy írj a de-jtservice@jtexpress.de címre. Online rendelésnél először a boltot kérdezd, mert az rendelte meg a szállítást.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – nyomkövető, legfeljebb 10 szám, nyelvek, szkennelések újratöltése, nincs-adat üzenet, szomszéd adatai irányítószám mögött, öt próbálkozás
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – JTDE számok és hol találhatók, kézbesítve de nem érkezett meg, hibás cím, élő chat; nincsenek szállítási idők, kísérletszámok vagy reklamációs szabályok
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – link az értesítő e-mailben, irányítószám-ellenőrzés, aláírásos és aláírás nélküli módok, kockázat a választott helyen, kevesebb második és téves kézbesítés, az adatok csak az adott kézbesítéshez
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefon, nyitvatartás, chat, e-mail, irodai cím
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt am Main
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – kézbesítési fotók, hat hónap, panaszok, adatvédelmi elérhetőség
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franchise-partnerek Németország-szerte utolsó kilométeres kézbesítéshez és begyűjtéshez
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – 2015-ben alapítva Indonéziában, hongkongi tőzsdei bevezetés
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – nevek, JTDE formátum, követési linkek, élő csomagokon olvasott mondatok és szakaszaik, kiszállítási körök, kézbesítési módok, elhagyott adatok, súgóoldal
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – angol mondatok, pontos szkennelési idők, nincs helyszín, várható nap vagy súly, nevek és telefonszámok elhagyva, legutóbbi 100 szkennelés
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – más J&T-hálózatok számformátumai, nincs átadás más futárnak, nyomkövető szolgáltatások lekérdezése nélkül
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – az eladó szállítási kárveszélye
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – sérülés bejelentése kézbesítéskor, rejtett sérülés hét napon belül, szöveges forma, az időben elküldés elég
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – postai szolgáltatók nyilvántartása: J&T Express Germany GmbH, 2026. szeptember 1-jétől
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – címzettek is beadhatnak kérelmet, online űrlap, díjmentes, nagy webáruházak külön feltételei, Verbraucherservice Post
:::
