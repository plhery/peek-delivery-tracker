---
title: GOFO Italy követés: GFIT számok, állapotok és panaszok
description: Kövesse GOFO Italy (CIRRO Parcel Italy) csomagját: GFIT és CIIT számok, olasz állapotfordítások, sikertelen kézbesítések, EU 30 napos szabály és AGCOM.
slug: gofo-italy-csomagkovetes
published: 2026-12-03
updated: 2026-12-03
---

A GOFO Italy (CIRRO Parcel Italy néven is szerepel, üzemeltetője a GOFO Italia s.r.l.) a GOFO belföldi kézbesítési hálózata Olaszország-szerte. Kövesse `GFIT` vagy `CIIT` csomagját a GOFO Express olasz nyomkövetőjén a gofo.com oldalon, vagy illessze be a követési számot a fenti mezőbe. Ha még nincs száma, nézze meg, [hogyan találhatja meg a követési számot](guide:find-tracking-number).

## GOFO követési szám: hogyan néz ki

Ezek azok a formátumok, amelyeket a Peek a GOFO Italy alá sorol, kis- és nagybetűvel egyaránt:

| Formátum | Kitalált példa |
| --- | --- |
| GFIT és 13 számjegy | `GFIT4829105736284` |
| GFIT és 14 számjegy | `GFIT48291057362848` |
| CIIT és 13 számjegy | `CIIT4829105736284` |
| CIIT és 14 számjegy | `CIIT48291057362841` |

A GOFO többi hálózata ugyanezt a mintát követi a saját országkódjával a `GF` vagy `CI` után. A `GFFR` és `CIFR` számok a [GOFO France](carrier:gofo-fr), a `GFNL` a GOFO Netherlands, a `GFES` pedig a GOFO Spain hálózatához tartoznak. A `GFUS` 14 számjeggyel, a `GF` csak 13 számjeggyel vagy a `CR` 12 számjeggyel az Egyesült Államokban működő külön hálózathoz, a [GOFO Express](carrier:gofo) hálózatához tartozik, a `GFCA` 14 számjeggyel pedig a [GOFO Canada](carrier:gofo-ca) hálózatához. A `GFIT` előtaggal kezdődő, de 12 vagy 15 számjegyű számot a Peek nem sorolja a GOFO Italy alá: ellenőrizze, nincs-e benne elírás. További tudnivalók a formátumok megkülönböztetéséről: [követési számok formátumai](guide:tracking-number-formats).

## GOFO követési állapotok: mit jelentenek az olasz kifejezések

A Peek a GOFO olasz nyomkövetését olvassa, így a beolvasások az Ön nyelvétől függetlenül a GOFO olasz szavaival jelennek meg. A leggyakoribbak abban a sorrendben, ahogyan egy csomag találkozik velük:

| A GOFO szavai | Mit jelent ez Önnek |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | A feladó készíti elő a csomagot, és hamarosan átadja a GOFO-nak. |
| `Registrato presso il centro di trasferimento` | Beolvasva egy GOFO átrakóközpontban. |
| `Il pacco ha lasciato il centro di smistamento` | Elhagyott egy GOFO elosztóközpontot. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Megérkezett az Ön körzetéhez tartozó regionális GOFO létesítménybe. |
| `Preparazione alla consegna` | A depóban készítik elő a futár indulása előtt. |
| `Il corriere è fuori per la consegna` | A futárnál van kézbesítésre. |
| `Consegna fallita, tipo:Destinatario assente` | Nem kézbesítve: senki nem volt otthon. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Nem kézbesítve: a cím hibás. |
| `Il pacco è stato restituito al centro di smistamento` | Visszakerült a GOFO elosztóközpontjába egy sikertelen kézbesítés után. |
| `Consegnato` | Kézbesítve. |

Két sor gyakran megtévesztő. Amíg az első sort nem követi újabb beolvasás, a csomag még nincs a GOFO-nál, és a Peek „Label created” állapotként mutatja. Az `Il pacco è stato restituito al centro di smistamento` pedig nem jelenti azt, hogy a csomag már visszamegy a boltba: visszakerült a GOFO elosztóközpontjába, és a Peek „Needs attention” állapotként jeleníti meg. A kézbesítés minden nyelven önmagában `Consegnato` formában látszik: a GOFO saját kézbesítési sora többet is mondhat, beleértve a címzett adatait, amelyeket a Peek elhagy.

A GOFO követése tágabb kategóriákba is sorolja a csomagokat. Az `Avviso` a GOFO által jelzett probléma, amelyet a Peek „Needs attention” állapotként mutat; önmagában nem jelenti azt, hogy kézbesítést kíséreltek meg. A `Restituito` a feladóhoz visszaküldött csomagot jelöli, amely „Returned to sender” állapotként jelenik meg.

Ha a csomagját a [YunExpress](carrier:yunexpress) adta át a GOFO Italy számára, a YunExpress saját nyomkövetése angolul is továbbíthatja a GOFO beolvasásait: `Preparing for delivery` a depóban a futár indulása előtt, és `Package departed from sorting center` az olasz `Il pacco ha lasciato il centro di smistamento` mellett.

## Késő, sikertelen, elveszett vagy sérült GOFO csomag

**Nem mozdul.** A Peek továbbra is kérdezi a GOFO-t. Ha négy nap telik el új beolvasás nélkül, mielőtt a csomag kézbesítésre indulna, a Peek csomagoldala jelzi ezt, és hivatkozik a GOFO Italy súgóoldalára („Get help from GOFO Italy”). Ha csak a feladó előkészítési sora látható, az oldal a következő naptól ehelyett azt írja: „The sender hasn’t handed it to GOFO Italy yet.” Lásd még: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating).

**Sikertelen kézbesítés.** A `Consegna fallita, tipo:Destinatario assente` vagy a `Consegna fallita, tipo:L'indirizzo è errato` után a Peek a „Delivery attempted” állapotot mutatja, akárcsak bármely más, `tipo:` után szereplő okból meghiúsult kísérlet esetén. Hogy ezután mi történik, a GOFO-tól függ: a [sikertelen kézbesítések](guide:missed-delivery) oldalon láthatja, mit érdemes ellenőrizni.

**Késés.** Az EU fogyasztóvédelmi szabályai szerint a boltnak 30 napon belül kell szállítania, hacsak más határidőben nem állapodtak meg. Ha ezt nem teszi meg, adjon neki észszerű póthatáridőt; ha az is letelik, elállhat a rendeléstől és visszakaphatja a pénzét.

**`Consegnato` állapotú, de nincs ott.** A rendelés kézbesítéséért a bolt felel: a bolt feladata felvenni a kapcsolatot a fuvarozóval és bizonyítani, hogy a csomagot kézbesítették, és ha ezt nem tudja, újra elküldeni a terméket vagy visszatéríteni az árát. Hogy mit érdemes előbb a lakóhelye körül megnézni, lásd: [kézbesítettnek jelölve, de nem érkezett meg](guide:delivered-not-received).

**Sérült.** A feladástól a csomag átvételéig keletkezett minden kárért a bolt felel, ezért lehetőség szerint a futár jelenlétében ellenőrizze. Ha a doboz láthatóan sérült, az olasz postai felügyelet, az AGCOM tájékoztatása szerint megtagadhatja az átvételt vagy fenntartással veheti át. További részletek: [sérült csomagok](guide:damaged-parcel).

## Hogyan tehet panaszt egy GOFO Italy kézbesítés ellen

Kezdje a csomagot feladó boltnál, mivel a kézbesítésért az felel. Közvetlenül a fuvarozó elleni panaszhoz az AGCOM, Olaszország hírközlési hatósága egyetlen utat jelöl ki a postai szolgáltatók számára, és a legfeljebb 31,5 kg-os csomagok postainak számítanak:

1. Küldjön írásbeli panaszt a szolgáltatónak a weboldalán található űrlapon vagy egy e-mailben kért űrlapon. A szolgáltatónak 45 napon belül válaszolnia kell.
2. Ha a válasz nem kielégítő, vagy 45 napon belül nem érkezik válasz, kérjen békéltetést (conciliation) a szolgáltatótól. Ez 60 napon belül lezárul.
3. Ha ez sem jár eredménnyel, 90 napja van arra, hogy a Formulario CP űrlappal az AGCOM-tól kérje a vita elbírálását. Az AGCOM 150 napon belül dönt, és döntése mindkét félre kötelező.

Az AGCOM a szabályokban meghatározott visszatérítést vagy kártalanítást rendelhet el, kártérítést viszont nem; ehhez, illetve bármely szakaszban bírósághoz fordulhat helyette. Ha a szolgáltató nem válaszol a panaszára vagy a békéltetési kérelmére, jelentse az AGCOM Portale delle segnalazioni portálján. Az AGCOM ügyfélszolgálata hétfőtől péntekig 10:00 és 14:00 között érhető el a 800.185060 vezetékes számon, illetve mobilról vagy külföldről a 081.750750 számon.

## GOFO Italy ügyfélszolgálat

A GOFO Italy súgóoldala az olasz gofo.com oldalon található, és a Peek „Get help from GOFO Italy” néven hivatkozik rá, ha négy nap telik el új beolvasás nélkül azután, hogy a csomag már a GOFO-nál van, még a kézbesítés megkezdése előtt. A mögötte álló cég, a GOFO Italia s.r.l. székhelye: Via Juan Manuel Fangio 11, 20045 Lainate (MI). Tartsa kéznél a `GFIT` vagy `CIIT` számot és a rendelési számát.

## GOFO Italy csomag követése a Peekkel

A [Peek](/) önállóan felismeri a `GFIT` és `CIIT` számokat. A GOFO olasz nyomkövető oldalának linkjét is beillesztheti (a gofo.com vagy a gofoexpress.it oldalról, az `id=` paraméterrel és a számmal).

Amíg nyitva tartja a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel a Peek akár 10 percenként, azon a napon pedig, amikor a GOFO kézbesítés alatt lévőnek olvassa be a csomagot, helyi idő szerint 6:00-tól akár 2 percenként olvassa a GOFO olasz követését, amíg a GOFO saját követője válaszol (csak követési szolgáltatásokon keresztül óránként, egy hírmentes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Két napnyi hírmentesség után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Megmutatja az állapotot, az előzményeket a GOFO által az egyes beolvasásokhoz megadott hellyel, a kézbesítés idejét és ezeket a helyeket a térképen, és értesítheti minden beolvasásról, csak a fontos lépésekről vagy csak a kézbesítés napjáról. Ahol a GOFO csak depókódot vagy országot ad meg, a beolvasás nem mutat helyet. Amíg a GOFO nem közöl első beolvasást, a Peek a „Waiting for GOFO Italy” állapotot mutatja, és tovább kérdez ahelyett, hogy azonnal ismeretlennek minősítené a számot. Ha a GOFO két nap múlva sem ismeri a számot, és más forrás sem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Peek-fiókban a Peek a számot ezután már csak a hozzáadás után 3 és 7 nappal ellenőrzi újra, 14 nap után pedig egyáltalán nem, hacsak valaki nem frissíti kézzel a csomagot, vagy nem nyitja meg a linkjét. Ha a GOFO listázza a küldeményt, de még nem olvasta be, akkor ismeri a számot: a Peek tovább ellenőriz, és a „Waiting for GOFO Italy” feliratot mutatja anélkül, hogy a szám ellenőrzését kérné. A Peek addig mutatja a GOFO várható kézbesítési dátumát, amíg a csomag nem kerül kézbesítés alá, nincs kézbesítve, visszaküldve vagy átvételi ponton; súlyt nem mutat, és elhagyja a kézbesítési fotókat és a GOFO üzeneteit. A GOFO-val vagy a bolttal nem tud Ön helyett kapcsolatba lépni.

## Kérdések a GOFO követésről

### Hogyan követhetek egy GOFO Italy csomagot GFIT vagy CIIT számmal?

Illessze be `GFIT` vagy `CIIT` számát (13 vagy 14 számjegy) a fenti mezőbe, vagy írja be a gofo.com oldalon. A Peek megmutatja a kézbesítés szakaszát, miközben megtartja a GOFO olasz beolvasási sorait — például az `Il corriere è fuori per la consegna` azt jelenti, hogy a csomag a futárnál van.

### A GOFO Express Italy ugyanaz, mint a CIRRO Parcel Italy?

Igen, az olaszországi követés szempontjából: a Peek fuvarozólistája a GOFO Italy-t a CIRRO Parcel Italy alternatív név alatt is indexeli. Az olyan címke, amely csak a „Cirro” nevet említi, a GOFO francia vagy holland hálózatához is tartozhat.

### Mit jelent az „Il pacco è stato restituito al centro di smistamento”?

Azt jelenti, hogy a csomag egy sikertelen kézbesítési kísérlet (például `Destinatario assente`) után visszakerült a GOFO elosztóközpontjába, nem pedig azt, hogy máris visszaküldik a boltnak. A Peek „Needs attention” állapotúként jelöli, míg a `Restituito` jelentése visszaküldés a feladónak.

### Valódi cég a GOFO Italy?

A GOFO olasz társasága a GOFO Italia s.r.l., amelynek székhelye Lainatében (Milánó) van. A Determina n. 12/26/DSP határozatban (2026. szeptember 2.) az AGCOM postai hatóság három, 2026. június 17-én közölt vélelmezett jogsértést rögzített; a GOFO elismerte és csökkentett bírsággal rendezte a szolgáltatási chartára és a vitarendezési eljárásra vonatkozó vádakat, míg az engedéllyel kapcsolatos vádat vitatta.

### Mit tehetek, ha a GOFO Italy csomagom késik, megsérült vagy elveszett?

Kezdje a boltnál: az uniós szabályok szerint 30 napon belül kell szállítania, hacsak máshogy nem állapodtak meg, és bizonyítania kell a kézbesítést, ha egy `Consegnato` állapotúnak jelölt csomag sosem érkezett meg. Magával a fuvarozóval szemben (legfeljebb 31,5 kg-os csomagoknál) küldjön írásbeli panaszt (45 napos válaszidő), majd békéltetést (60 nap) és az AGCOM Formulario CP űrlapját (90 nap), vagy hívja az AGCOM-ot a 800.185060 / 081.750750 számon. További részletek: [elveszett csomagok](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., lainatei székhely, az AGCOM 2026-os eljárása és a csökkentett összegben befizetett bírság (2026. szeptember 2.)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – panasz 45 napon belül, békéltetés 60 napon belül, Formulario CP 90 napon belül, csomagok 31,5 kg-ig, sérült csomagok, ügyfélszolgálat
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – szállítás 30 napon belül, póthatáridő, kár az átvételig
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – a bolt bizonyítja a kézbesítést, a csomag ellenőrzése átvételkor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – számformátumok, linkek, olasz beolvasási szövegek és kategóriák, a YunExpress angol továbbításai, CIRRO Parcel Italy, mit mutat és mit hagy el a Peek
:::
