---
title: InPost csomagkövetés: számok, státuszok és automata
description: Kövesd InPost csomagodat az Egyesült Királyságban, Lengyelországban, Olaszországban vagy Portugáliában: JD/JJD/8YDR, 24 jegyű számok, Yodel, 3–5 napos átvétel.
slug: inpost-csomagkovetes
published: 2026-10-11
updated: 2026-12-25
---

Kövesd InPost (vagy Yodel by InPost) csomagodat az Egyesült Királyságban, Lengyelországban, Olaszországban vagy Portugáliában úgy, hogy a nyomkövetési számodat (`JD`/`JJD` + 16 számjegy, `8YDR` + 9 számjegy, 24 számjegy vagy 8 számjegy) beilleszted a fenti mezőbe vagy a helyi InPost oldalára, például az [inpost.co.uk/tracking](https://inpost.co.uk/tracking) címre. A nyomkövetési számot a webáruháztól vagy eladótól kapod meg — az automata átvételi kódja (9 számjegy az Egyesült Királyságban, 6 jegyű PIN Portugáliában) csak akkor nyitja ki a rekeszt, amikor a csomag megérkezett (3 napod van az átvételre az Egyesült Királyságban és körülbelül 3 Olaszországban).

## InPost nyomkövetési szám: formátumok és hol találod meg

Az InPost Olaszország szerint a szám a webáruház rendelési e-mailjeiben és az InPost átvételi e-mailjeiben szerepel; az InPost Portugália azt tanácsolja, kérdezd meg a feladót. Nincs e-mail? Lásd: [hogyan találj nyomkövetési számot](guide:find-tracking-number).

| Szám (kitalált) | Mi ez |
| --- | --- |
| `JD0000000000000000` | JD és 16 számjegy: Egyesült Királyság. |
| `JJD0000000000000000` | JJD és 16 számjegy: Egyesült Királyság. |
| `8YDR000000000` | 8YDR és 9 számjegy: Egyesült Királyság. |
| `00XXX0000000A000` | Két számjegy, három betű, hét számjegy, `A` és három számjegy: Yodel címkeszám, Egyesült Királyság. |
| `012345678901234567890123` | 24 számjegy: Lengyelország és Olaszország. A [bpost](carrier:bpost) és a [Ciblex](carrier:ciblex) is ezt használja. |
| `12345678` | 8 számjegy, mint az inpost.pt nyomkövetési oldalán szereplő példa. A [Mondial Relay](carrier:mondial-relay) formátumára is illik. |

Az InPost UK szerint a számai általában JD-vel, JJD-vel vagy 8-cal kezdődnek. A JJD vagy JD és utána 18 számjegy DHL-szám. Az átvételi kód, a PIN, a QR-kód és a lengyel „kod nadania” (az Allegro Lokalnie szabályai szerint egy 9 jegyű kód, amelyet az InPost ad az eladónak, hogy címkenyomtatás nélkül adhasson fel csomagot) nem használható követésre. Ha a webáruház e-mailje másik szállítót nevez meg, [lehet, hogy a szám hozzá tartozik](guide:tracking-number-formats).

## Az InPost nyomkövetési szakaszai: mit jelent mindegyik frissítés

Az InPost UK 2024. júliusi blogbejegyzése sorrendben felsorolja weboldala címsorait; ezek azóta változhattak.

| Amit az InPost UK ír | Mit jelent neked |
| --- | --- |
| `Sit tight, your parcel’s loading` | A feladó becsomagolta; még nincs az InPostnál. |
| `We’re on it` | A feladó leadta, várja, hogy az InPost elvigye. |
| `It’s on the road` | Az InPost hálózatában van. Ismétlődhet. |
| `Not long now` | A helyi kézbesítési központodban. |
| `It’s getting close` | Az InPost ma megpróbálja kézbesíteni. |
| `Delivery day, yay!` | Az automatában vagy az üzletben: vedd át 3 napon belül. |
| `Tick tock...` | Egy nap maradt az átvételre. |
| `Uh oh` | Visszamegy a feladóhoz: nem vették át, vagy az InPost nem tudta eljuttatni az átvételi pontra. |
| `It's back` | Visszaért a feladóhoz. |

A `Delivery day, yay!` azt jelenti, hogy a csomag már vár rád, és elindult a 3 napod, nem azt, hogy futár tart feléd.

Angolul az InPost nyomkövetési szolgáltatása (amelyet a Peek olvas) más lépéseket `Sent through Parcel Locker/Parcel Point` (a feladó automatán vagy átvételi ponton adta fel), `Collected by the Courier` (az InPost futára vette fel, nem te), `Handed over for delivery` (kézbesítés alatt, az ajtódig vagy egy automatába), `Failed delivery attempt` (a futár nem tudta kézbesíteni) és `Acceptance refusal` (átvétel megtagadása) néven tüntet fel.

## Átvétel InPost automatából: kódok, határidők és sikertelen kézbesítések

**A kódod.** Az InPost UK e-mailben elküld egy 9 jegyű átvételi kódot, SMS-ben elküldi a webáruháznak megadott telefonszámra, és megjeleníti az InPost alkalmazásban. Az automatánál olvasd be a QR-kódot, vagy írd be a telefonszámodat az első 0 nélkül, majd a kódot. Olaszországban és Portugáliában az értesítés átvételi kódot vagy PIN-kódot és QR-kódot tartalmaz. Nincs kód? Az InPost UK alkalmazása a Tracking → Receiving alatt mutatja, és a Remote Opening nélküle is kinyitja a rekeszt; Olaszországban az alkalmazás „Apri a distanza” funkciója körülbelül 70 méteren belül működik az automatától.

| Hol | Átvételi idő |
| --- | --- |
| Brit automata vagy üzlet | 3 nap, emlékeztetővel 24 órával a vége előtt. Nincs hosszabbítás. |
| Lengyelország | Nézd meg az InPost Mobile alkalmazásban vagy az InPost lengyel oldalán. Az InPost fiókfeltételei szolgáltatásai között szerepeltetik a Paczkomat átvétel meghosszabbítását. |
| Olaszország | Általában körülbelül 3 nap; a dátum az InPost e-mailjében szerepel. Ritkán hosszabbítják. |
| Portugália | 5 naptári nap belföldi csomagoknál, bár az InPost oldalai 8-at is említenek. |

Ezután visszamegy a feladóhoz; az InPost Olaszország ezért nem számít fel díjat, az Egyesült Királyságban pedig minden visszatérítés a webáruháztól érkezik. Nem tudsz elmenni érte? Az InPost UK és Olaszország azt javasolja, oszd meg a kódodat valakivel, aki el tud.

**Tele vagy üzemen kívüli automata.** Az InPost UK közeli InPost Lockerbe vagy Shopba küldheti a csomagot, és megírja hová; az InPost Portugália e-mailt és SMS-t küld, hogy várd meg a pont újranyitását vagy válassz másikat, és ha nem válaszolsz, választhat egyet az otthonod közelében. Az InPost nyomkövetési szolgáltatása megjelenítheti a `Stored Parcel - Temporary Parcel Locker` sort: a csomag ugyanazzal a kóddal egy közeli automatában vár, és átkerül az általad választottba, ha ott nem veszed át időben (`The storage period has expired`).

**Brit házhoz szállítás** hétfőtől szombatig 7:00 és 21:00 óra között működik, 2 órás idősávval az alkalmazásban, amint a sofőr elindul. Ha egy jogosult csomagot inkább automatába irányítanál, koppints az InPost alkalmazásban a „Manage my parcel”, majd a „Deliver to Locker” lehetőségre. Lemaradtál róla? Először nézd meg a követésben, nem hagyták-e szomszédnál vagy a biztonságos helyeden; egyébként az InPost egy közeli InPost Lockerben hagyja, ha van ilyen, vagy a következő munkanapon újra megpróbálja.

**Pont megváltoztatása az Egyesült Királyságon kívül.** Lengyelországban az InPost fiókfeltételei az alkalmazás szolgáltatásai között említik a módosításokat és átirányításokat. Az InPost Portugália már nem tudja megváltoztatni a pontot, amint a csomag a hálózatában van, bár a követése vagy az InPost Iberia alkalmazás státusztól függően felkínálhatja. Az InPost Olaszország GYIK-ja az e-mailjeiben lévő linkre mutat a házhoz szállítás automatába vagy InPost Pointra irányításához, míg egy másik válasz ugyanott azt írja, hogy erre nincs mód.

## Az InPost követés nem frissül, a csomag késik vagy elveszett

**Egyesült Királyság.** A nemzetközi csomagoknak akár egy hétbe is telhet, mire elérik az InPostot, és addig a követés esetleg nem mozdul. 72 órája nincs frissítés azután, hogy az InPost megkapta? Fordulj a Customer Care csapatához. A visszatérítéseket az InPost szerint a kereskedő vagy a piactér intézi. Lásd: [miért áll le a csomagkövetés frissülése](guide:tracking-not-updating).

**Lengyelország.** A lengyel szabályozó, az UKE ezeket az általános szabályokat adja minden postai szolgáltatóra, és az InPost szerepel a postai szolgáltatók nyilvántartásában. A feladó tehet panaszt (reklamacja), és te is, amint a csomag megérkezik hozzád vagy a feladó átruházza rád az igényt. A feladástól számított 12 hónapon belül reklamálj, rejtett sérülés esetén pedig 7 napon belül; a látható sérülést a csomag átvételekor jelezd. A szolgáltató 30 napon belül válaszol, különben a panasz elfogadottnak minősül.

**Olaszország és Portugália.** Az InPost Olaszország elveszett vagy késő csomagokat telefonon kezel, sérült tartalommal pedig a webáruházhoz irányít; feltételei az olasz hírközlési hatóságot, az AGCOM-ot nevezik meg vitás ügyekre. Az InPost Portugália késési panaszt akkor fogad el, ha a csomag a feladási értesítéstől számítva 5 napnál hosszabb ideig tart, elveszési igényt pedig 30 nap után.

## InPost ügyfélszolgálat és telefonszám

A 2026. december 24-i adatok szerint:

- **Egyesült Királyság:** 0330 335 0950 a hálózatod helyi tarifájával, hétfőtől péntekig 7:00–22:00, hétvégén 8:00–20:00, vagy „Leave a message” az [InPost súgóoldalán](https://inpost.co.uk/yodel-help).
- **Lengyelország:** kapcsolatfelvételi űrlap, AI csevegőasszisztens az InPost Mobile alkalmazásban, +48 722 444 000 vagy +48 746 600 000, vagy levél az InPost sp. z o.o., ul. Pana Tadeusza 4, 30-727 Kraków címre.
- **Olaszország:** +39 0238582894, hétfőtől szombatig 8:00–20:00, vagy [inpost.it/contatti-e-assistenza](https://inpost.it/contatti-e-assistenza).
- **Spanyolország és Portugália:** Spanyolországban 900 900 137 (ingyenes, csak Spanyolországból) vagy bármely országból +34 938 16 62 34, hétfőtől péntekig 8:30–20:30, szombaton 9:00–13:00; Portugáliában 211 245 624, munkanapokon 9:00–18:00.

## InPost csomag követése a Peekkel

A [Peek](/) azonnal felismeri a `8YDR` számokat. A 24 számjegyű, `JJD`, `JD` és Yodel címkeszámoknál megkérdezi az InPostot, ismeri-e őket (24 számjegynél az Austrian Postot is, és először a bpostot, ha 3232-vel vagy 3299-cel kezdődnek; a Ciblexet csak akkor, ha egyikük sem ismeri a számot). Más formátumokat, a 8 számjegyet is beleértve, akkor sem olvas InPostként, ha kézzel választod ki az InPostot; olyankor csak általános nyomkövetési szolgáltatásokat kérdez le. Az inpost.pl nyomkövetési oldaláról származó linkek beilleszthetők, az inpost.co.uk linkje pedig csak akkor, ha `8YDR` számot tartalmaz; az inpost.it és az inpost.pt linkjeit nem olvassa, és maga a szám is elég.

Spanyolországban a Peek a [Mondial Relay](carrier:mondial-relay) bejegyzése alatt követi az InPostot (keress rá: „InPost Spain”), és olvassa az `FV` számokat (FV és 8 számjegy) az inpost.es oldalon. Egy 8, 10 vagy 12 számjegyű spanyol számhoz nyomd meg a „Change” gombot és válaszd a Mondial Relayt; a Peek ekkor a Mondial Relay francia oldalán keres, amelyről nem igazolt, hogy megtalálja az InPost Spain csomagjait.

Az inposteasy.com oldalon lévő InPost szolgáltatást olvassa; ha ez a szolgáltatás egy brit számot csak a létrehozásáról ismer, vagy egyáltalán nem ismer, a Peek az InPost UK saját nyomkövetőjét is megkérdezi az inpost.co.uk oldalon. Láthatod a státuszt, a legutóbbi 20 szkennelést az egyes városokkal vagy csomópontokkal és országokkal a térképen, a kézbesítési időt és a célországot; az InPost nem ad meg várható dátumot. Egy Paczkomatban vagy átvételi ponton várakozó 24 jegyű csomagnál a pont neve és címe megjelenik, amint az InPost lengyel követése megerősíti azokat, a kódod viszont soha. A Peek az angol megfogalmazásokat kéri az InPost szolgáltatásától, és egy olaszországi ponton várakozó csomag esetleg nem mutatja a „Ready for pickup” státuszt. Az időzóna nélküli szkennelések kimaradnak. A címzett telefonszámát a Peek nem tárolja; a címzett nevét és címét, valamint a kézbesítéskor aláíró nevét, ha az InPost megadja őket, csak te látod, azok nem, akikkel megosztod a linket.

A Peek nem követ tovább egy InPost csomagot másik szállítóhoz. Amíg nyitva van nálad a csomag, vagy a kézbesítés napján bekapcsolt értesítésekkel, akár 10 percenként ellenőriz, vagy 2 percenként (5 percenként, amikor böngészőben kell megnyitnia az InPost UK nyomkövetőjét) helyi idő szerint reggel 6 órától azon a napon, amikor az InPost kézbesítésre szkenneli a csomagot, amíg az InPost saját nyomkövetője válaszol (csak nyomkövetési szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként), és minden változásról értesíthet. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Amikor egy másik szállító veszi át a kézbesítést — ahogy az InPost teszi egyes külföldről érkező csomagoknál —, a Peek a kézbesítő szállító ütemét követi. Két hírmentes nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, hét hírmentes nap után pedig „Label created” állapotban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van.

## Kérdések az InPost csomagkövetésről

### Az InPost ugyanaz, mint a Yodel?

Igen az Egyesült Királyságban: az InPost UK 2025 áprilisában megvásárolta a Yodelt, és a Yodel by InPost csomagokat az InPost weboldalán és alkalmazásában lehet követni. Az InPost Lengyelországból indult (InPost sp. z o.o., Krakkó), míg az anyavállalat, az InPost S.A. Luxemburgban van bejegyezve.

### Hogyan néz ki egy InPost nyomkövetési szám?

Az Egyesült Királyságban az InPost számok általában `JD` vagy `JJD` (utána 16 számjegy), `8YDR` (plusz 9 számjegy) formátumúak, vagy Yodel címkeformátumot követnek. Lengyelországban és Olaszországban 24 számjegyűek, Portugáliában pedig 8 számjegyűek — ezek egyike sem az automata átvételi kódod vagy PIN-kódod.

### Hol találom az InPost automata átvételi kódomat vagy a 6 jegyű PIN-t?

Az InPost UK e-mailben és SMS-ben küld 9 jegyű átvételi kódot (az InPost alkalmazásban a Tracking → Receiving alatt is megtalálható, amely a Remote Opening funkciót is támogatja). Az InPost Portugália 6 jegyű PIN-kódot és QR-kódot küld e-mailben vagy SMS-ben; Olaszországban nézd meg az InPost átvételi e-mailjét (az alkalmazás „Apri a distanza” funkciója körülbelül 70 méteren belül nyitja a rekeszt), Lengyelországban pedig az InPost Mobile alkalmazást.

### Mennyi idő alatt kézbesít az InPost és meddig tárolja a csomagokat automatában?

Az InPost UK a feladóknak legfeljebb 3 munkanapos szállítást jelez automatába vagy üzletbe és 4 munkanapot házhoz. A brit automaták és üzletek a `Delivery day, yay!` megjelenése után 3 napig őrzik a csomagot (hosszabbítás nélkül), Olaszországban általában körülbelül 3 napig, Portugáliában pedig 5 naptári napig belföldi csomagoknál (egyes oldalak 8-at említenek), mielőtt visszamegy a feladóhoz.

### Hogyan érhetem el az InPost ügyfélszolgálatát?

Egyesült Királyság: `0330 335 0950` (H–P 7:00–22:00, hétvégén 8:00–20:00) vagy „Leave a message” az [inpost.co.uk/yodel-help](https://inpost.co.uk/yodel-help) oldalon. Lengyelország: `+48 722 444 000` / `+48 746 600 000` vagy InPost Mobile AI-chat. Olaszország: `+39 0238582894` (H–Szo 8:00–20:00) vagy [inpost.it/contatti-e-assistenza](https://inpost.it/contatti-e-assistenza). Portugália: `211 245 624` (munkanapokon 9:00–18:00). Az Egyesült Királyságban az InPost szerint a visszatérítéseket a kereskedő vagy a piactér intézi.

:::sources
- [InPost UK: Tracking a parcel page](https://inpost.co.uk/tracking) – 72 óra, nemzetközi csomagok, kódok, Tracking → Receiving, Remote Opening, szállítási idők (olvasva 2026. november 9.)
- [InPost UK: Yodel by InPost help](https://inpost.co.uk/yodel-help) – Yodel, számok, átvétel, teli automata, Deliver to Locker, kézbesítés, következő munkanap, visszatérítések, telefon (olvasva 2026. november 9.)
- [InPost UK: Track to the Future](https://inpost.co.uk/blog/tracking-explained) – weboldal frissítései és írásmódjuk (olvasva 2026. november 9.)
- [InPost: Who we are](https://inpost.eu/who-we-are) – Lengyelország, Luxemburg
- [InPost: Home](https://inpost.eu/) – országok
- [InPost: Regulamin Konta InPost](https://terms.inpost-group.com/pl/regulamin) – InPost Mobile, Paczkomat átvétel meghosszabbítása, módosítások és átirányítások, lengyel kapcsolatfelvételi űrlap, AI-chat, telefonok, cím, AGCOM (olvasva 2026. november 9.)
- [UKE: Rejestr operatorów pocztowych, InPost Sp. z o.o.](https://bip.uke.gov.pl/rop/rejestr-operatorow-pocztowych/?p=2&page=1&rejestr=B-00562) – nyilvántartott postai szolgáltató, Krakkó
- [UKE: Reklamacje usług pocztowych](https://cik.uke.gov.pl/uslugi-pocztowe/dochodzenie-roszczen/reklamacje/) – lengyel panaszok: ki nyújtja be, 12 hónap, 30 napos válasz, válasz hiányában elfogadva
- [UKE: Reklamacje i odszkodowania](https://cik.uke.gov.pl/uslugi-pocztowe/pytania-i-odpowiedzi/reklamacje-i-odszkodowania-faq/2.html) – látható sérülés kézbesítéskor, 7 nap rejtett sérülésre
- [Allegro: Regulamin Allegro, Załącznik 16A](https://policies.allegro.com/doc/f86a1a793dc4f5bc4b695b0ff0d54d974badab4169f5aaaddad89585c2c90690) – kod nadania az Allegro Lokalnie felületen
- [InPost Italia: Contatti e assistenza](https://inpost.it/contatti-e-assistenza) – szám, PIN, kódok, Apri a distanza, átirányítási link, telefon, problémák (olvasva 2026. november 9.)
- [InPost Italia: Giacenza](https://inpost.it/news-giacenza-come-funziona-con-inpost) – kb. 3 nap, ingyenes visszaküldés (olvasva 2026. november 9.)
- [InPost Italia: Pacco InPost, tempi di ritiro](https://inpost.it/news-ritiro-pacco-inpost-quanto-tempo-hai-disposizione-e-cosa-fare-se-il-termine-scade) – ritka hosszabbítások
- [InPost Portugal: Rastrear Encomenda](https://www.inpost.pt/seguimento-do-envio) – 8 karakter
- [InPost Portugal: Como recolher uma encomenda](https://www.inpost.pt/recebe-a-tua-encomenda/como-recolher) – PIN, igazolvány, 5 vagy 8 nap
- [InPost Portugal: Fala connosco](https://www.inpost.pt/fala-connosco) – feladó, 5 nap, üzemen kívüli pont, pont módosítása, kárigények, telefon és nyitvatartás (olvasva 2026. november 9.)
- [InPost Easy: Parcel form](https://inposteasy.com/en) – a Peek által olvasott szolgáltatás
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit mutat a Peek, 24 jegyű lengyel számok, InPost angol megfogalmazásai, ideiglenes automata, átadások
:::
