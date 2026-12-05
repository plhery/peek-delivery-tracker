---
title: R+L Carriers csomagkövetés: PRO-számok, státuszok, igények
description: Kövesd az R+L Carriers teherfuvarját PRO-számmal: formátum és ellenőrző számjegy, Shipment Delayed és Not Found, 800-543-5589 és kárigények.
slug: rl-carriers-csomagkovetes
published: 2026-12-04
updated: 2026-12-04
---

Kövesd az R+L Carriers (R&L Carriers) amerikai teherszállítmányát a PRO-számával: kilenc számjegy, vagy két betű és hét számjegy, ellenőrző számjeggyel a végén (néha kötőjellel vagy kezdő `I` betűvel írva). Illeszd be a PRO-t a fenti mezőbe, vagy adj meg akár 25 PRO-számot vagy felvételi azonosítót a szállítmánykövető oldalon az rlcarriers.com-on. Ha a rakományod késik, eltűnt vagy megsérült, kezdd a szállítást megrendelő boltnál vagy feladónál, vagy hívd az R+L Carriers számát: 800-543-5589.

## R+L Carriers követési szám: a PRO-szám

Az R+L követője a PRO-száma alapján keresi ki a szállítmányt. A Peek ezeket az alakokat ismeri hozzá. Kitalált számjegyekkel:

| Szám (kitalált) | Mi ez |
| --- | --- |
| `48291057-3` | Kilenc számjegy, az utolsó egy ellenőrző számjegy, itt kötőjel után írva. |
| `482910573` | Ugyanez a PRO kötőjel nélkül. |
| `RL482910-5` | Két betű és hét számjegy, az utolsó ellenőrző számjegy. Kötőjel nélkül is írható. |
| `I482910573` | PRO úgy, ahogy az R+L követője írja, elöl egy `I` betűvel. Az `I` nem része a számnak: a Peek vele és nélküle is elfogadja a PRO-t. |

Az R+L követője ellenőrzi az utolsó számjegyet, így egy elgépelt számjegy kiszűrhető (lásd alább). A Peek eltávolítja a szóközöket és a kötőjeleket, mielőtt megkérdezi az R+L-t. A katalógusa R&L Carriers, R and L Carriers és RL Carriers néven is ismeri az R+L Carrierst.

**Hol találod meg.** A bolt szállítási e-mailjében vagy a rendelési oldaladon; vállalkozások közötti teherfuvarnál kérdezd a feladó céget. Lásd: [hogyan találod meg a követési számod](guide:find-tracking-number).

**Más szállítók ugyanezzel az alakkal.** Önmagában kilenc számjegy illik a [TNT](carrier:tnt), a TForce Freight és az XPO rendszeréhez is, egy `I` és utána kilenc számjegy pedig az [Australia Post](carrier:australia-post) rendszeréhez. Ha az e-mailed valamelyiküket nevezi meg, ott kövesd. Továbbiak: [követési számok formátumai](guide:tracking-number-formats).

## Mit jelentenek az R+L Carriers követési státuszai

Az R+L követője az előzmények fölött összefoglalja a szállítmányt, majd minden sort dátummal és időponttal sorol fel. A terminálokat város és állam szerint nevezi meg. A sorai nem hordoznak kódot: a Peek a szövegüket olvassa. Abban a sorrendben, ahogy egy szállítmány találkozik velük, ahol a pontok várost és államot vagy terminált jelölnek:

| Az R+L ezt írja | Mit jelent ez neked | A Peek ezt mutatja |
| --- | --- | --- |
| `Picked Up in …` | Az R+L felvette a rakományt a feladónál, a feladó városában. A Peek a teljes szöveget mutatja, de a várost nem veszi a sor helyeként. | „Received by carrier” |
| `Arrived at origin terminal` | Megérkezett a feladó oldali R+L terminálba. | „In transit” |
| `Departed … in route to …` | Elindult az egyik terminálból a következőbe vagy a célterminálba. | „In transit” |
| `Arrived at …` | Megérkezett egy útba eső, városával megnevezett terminálba. | „In transit” |
| `Arrived at destination terminal` | A te oldaladon lévő terminálban van, az utolsó állomáson kézbesítés előtt. | „In transit” |
| `Shipment Delayed` | Valami feltartóztatta. Az R+L összefoglalója ekkor későnek nevezi a szállítmányt, és megtart egy várható kézbesítési napot. | „In transit” |
| `Delivered` | Kézbesítve. | „Delivered” |

**Az összefoglaló.** A sorok fölött az R+L követője úton lévőnek, későnek vagy kézbesítettnek nevezi a szállítmányt. Ha ez az összefoglaló előrébb jár a soroknál, a Peek az összefoglalóhoz igazodik: egy kézbesítettként összefoglalt szállítmány „Delivered” státuszt mutat akkor is, ha a legutóbbi sor nem ezt mondja. Ha a követőnek van összefoglalója, de még nincsenek sorai, a Peek csak a státuszt mutatja.

A Peek kódja nem ismer olyan R+L megfogalmazást, amely kiszállításra, sikertelen kézbesítésre, problémára vagy visszaküldésre utalna. A többi sor a Peek minden szállítóra használt szabályait követi. Egy olyan sor, amelyet egyik sem értelmez, változatlanul megjelenik, és a rakomány mozgásáról szóló hírnek számít („In transit”); kézbesítés után nem változtat semmin. Továbbiak: [követési státuszok magyarázata](guide:tracking-statuses).

## Hogyan kézbesít az R+L Carriers

Amíg a rakomány mozog, az R+L követője megad egy várható kézbesítési napot, és a Peek ezt mutatja a szállítmány kézbesítéséig. Az R+L követője nem nevez meg más szállítót a kézbesítéshez, és a Peek kódja senkinek sem adja át a szállítmányt.

Ez az oldal nem ad kézbesítési időpontokat, időpont-egyeztetési szabályokat, kísérletszámot vagy termináli átvételi szabályokat. Kérdezd a szállítást megrendelő boltot vagy céget arról, hogyan és mikor jut el az ajtódig: az R+L-nél lévő megbízás az övék.

## Nem található, késő, sérült vagy elveszett R+L Carriers szállítmány

**Nem található.** Egy számára ismeretlen PRO-ra az R+L követője a `No records found for Number:` szöveggel és utána az elöl `I` betűvel ellátott PRO-val válaszol. A Peek ekkor az R+L Carriers alá sorolt PRO-nál a „Waiting for R+L Carriers” feliratot mutatja, és később újra rákérdez. Ellenőrizz minden számjegyet a bolt e-mailje alapján. Ha a szám helyes, kérdezd meg a feladót, felvette-e az R+L a rakományt.

**Egy számjegy hibás.** Egy olyan PRO-ra, amelynek az ellenőrző számjegye nem stimmel, az R+L követője a PRO-val és utána a `Pro number failed check digit validation.` üzenettel válaszol. A Peek ekkor a „Check the tracking number” feliratot mutatja. Vesd össze a számot számjegyről számjegyre a bolt e-mailjével vagy a fuvarokmányokkal.

**Késik vagy nem frissül.** A `Shipment Delayed` után a Peek „In transit” állapotban tartja a szállítmányt az R+L várható napjával. Négy új sor nélküli nap után a „Received by carrier” vagy „In transit” állapotú szállítmány megjelölést kap a legutóbbi sorának napjával („No tracking update since Mon 12 Oct”). Kérdezd a boltot vagy a feladót. Lásd: [nem frissülő csomagkövetés](guide:tracking-not-updating).

**Sérült, hiányos vagy elveszett.** Először a boltnak vagy a feladónak szólj: ők rendelték meg a fuvart. Az amerikai államok között teherfuvarozó cég által szállított rakományokra a szövetségi törvény ezeket a szabályokat szabja meg:

- A fuvarozó felel a rakomány tényleges elveszéséért vagy sérüléséért azzal szemben, akit az átvételi elismervény vagy a fuvarlevél (bill of lading) kártérítésre jogosít. Felelőssége korlátozható a feladó által megadott vagy a fuvarozóval írásban egyeztetett értékre.
- A fuvarozó nem adhat 9 hónapnál kevesebbet a kárigény benyújtására, sem 2 évnél kevesebbet perindításra attól a naptól számítva, amikor írásban elutasítja az igény bármely részét. A tényleges határidőt a fuvarlevél vagy a szerződés rögzíti.
- A kárigény ezen határidőkön belül a fuvarozóhoz benyújtott írásos kérelem, amely azonosítja a szállítmányt, felelőssé teszi a fuvarozót, és meghatározott vagy meghatározható pénzösszeget kér. A kézbesítési elismervényre írt sérülési vagy hiánymegjegyzés önmagában nem számít kárigénynek.
- Ha a fuvarozó kéri, az igényhez mellékelni kell a fuvarlevelet, a fuvardíj igazolását és a számlát. Egy soha meg nem érkezett teljes darab vagy szállítmány esetén, ha a fuvarozó másként nem tudja megerősíteni az elveszést, hitelesített írásos nyilatkozatot kap a címzettől (consignee) arról, hogy a rakomány más forrásból sem érkezett meg.
- A fuvarozó 30 napon belül írásban visszaigazolja a kárigényt. 120 napon belül fizet, elutasítja vagy határozott írásos ajánlatot tesz; ha erre nem képes, akkor és utána 60 naponta írásban tájékoztat az igény állásáról.

Ha a követés `Delivered` státuszt mutat és semmi sem érkezett, lásd: [kézbesítve, de nem érkezett meg](guide:delivered-not-received). Továbbiak: [sérült csomagok](guide:damaged-parcel) és [elveszett csomagok](guide:lost-parcel).

## R+L Carriers ügyfélszolgálat és elérhetőség

Az R+L Carriers weboldalán 2026. november 17-én olvasottak szerint:

- **Telefon:** 800-543-5589, az R+L által oldalai tetején megadott szám.
- **R+L Cares:** űrlap az R+L oldalán függőben lévő problémához, kérdéshez vagy visszajelzéshez; az R+L szerint közvetlenül a felső vezetéshez kerül.
- **Kárigények:** az R+L oldala a Cargo Claims oldalra mutat, ahol a rakomány-kárigény benyújtásának útmutatója található.

Az R+L annak szállítja a rakományt, aki megrendelte, ezért először hozzájuk fordulj: online rendelésnél a bolthoz, cégek közötti fuvarnál a feladó vállalkozáshoz. A megbízás náluk van, és ők tudják intézni az R+L-lel.

## Kövess R+L Carriers szállítmányt a Peekkel

Egy kilencjegyű PRO alakja nem árulja el a Peeknek, hogy az R+L-é: kilenc számjegy más szállítókhoz is illik. Illeszd be ettől még: a Peek több mint 5 500 szállítót követ. Két betű és hét számjegy esetén a Peek azonnal megkérdezi az R+L-t, és az „R+L Carriers has this parcel.” szöveget mutatja, ha az R+L ismeri a PRO-t. Az ellenőrző számjegy előtt kötőjellel beírt kilenc számjegyhez a Peek felveszi az R+L-t a megfelelő szállítók közé, és a TNT, a TForce Freight és az XPO mellett megkérdezi. A Peek a szám hozzáadásakor elhagyja a kötőjelet, kötőjel nélküli kilenc számjegynél pedig a TNT-t, a TForce Freightet és az XPO-t kérdezi meg, ha a szám átmegy az ellenőrzésükön, de az R+L-t nem: nyomd meg a „Change” gombot, és keress rá név szerint az R+L Carriersre. Már hozzáadott szállítmánynál használd a „Change carrier” opciót. Ha ezután egy követőszolgáltatás mozgást mutat és megnevezi az R+L Carrierst, a Peek az R+L alá sorolja a szállítmányt, és a későbbi ellenőrzésekkor az R+L követőjét kérdezi.

Az elöl álló `I` betűvel a szám az R+L Carriershez és az Australia Posthoz illik: a Peek az R+L-t kérdezi meg, az Australia Postot nem, és az R+L alá sorolja a szállítmányt, ha az R+L ismeri a PRO-t. Az R+L szállítmánykövető oldalára mutató, a PRO-t tartalmazó link (`pro=`) is működik: a Peek azonnal megnevezi az R+L-t („Detected carrier”).

A Peek kizárólag a PRO alapján kérdezi az R+L követőjét: nincs szükség fiókra vagy irányítószámra. Megmutatja a státuszt, minden sort (a terminál városával és államával, amikor a sor megnevezi őket), a várható kézbesítési napot és a súlyt a saját mértékegységedben (az R+L fontban adja meg). Megmutatja neked a címzett nevét és, amíg a szállítmány úton van, a címzett városát a térképen (a megosztott link mindkettőt kihagyja). Kihagyja a darabszámot, a hivatkozásokat, a feladót, a címzett címének többi részét, a fuvarlevélszámot és a dokumentumokat. Az R+L követője nem ad kézbesítési igazolást a Peeknek. Az „Open the R+L Carriers website” a szállítmány oldalán megnyitja a PRO-t az R+L követőjében.

Ha az R+L követője nem érhető el vagy nem tudja kiolvasni a szállítmányt, a Peek [követőszolgáltatásokat](guide:universal-tracker) kérdez, és azok előzményeit jeleníti meg a saját szavaikkal.

Az R+L sorai dátumot és időpontot tartalmaznak, időzónát nem. A Peek mindegyiket a terminál városának órája szerint olvassa, egyébként a terminál államáé (a fő időzóna, ha egy államban több is van), egyébként az előtte vagy utána lévő soré, egyébként a keleti idő (Eastern time) szerint, és minden időpontot a készüléked időzónájában mutat.

A Peek legfeljebb 10 percenként ellenőriz, amíg nyitva tartod a szállítmányt, vagy a kézbesítés napján bekapcsolt értesítésekkel, amíg az R+L saját követése válaszol (kizárólag követőszolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként és a kézbesítés napján legfeljebb 15 percenként); egyébként, illetve ha egy szállítmánynak két napja nincs új sora (12 óra elteltével, amíg még „Label created” vagy „Received by carrier” státuszt mutat), óránként ellenőriz, és 6 óránként hét hír nélküli nap után a „Label created” állapotnál. Ha a szállítmány értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a szállítmány linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a szállítmány már kézbesítés alatt van. Tud értesíteni az „Every scan”, az „Important steps” vagy a „Delivery only” beállítás szerint. A Peek nem tud kapcsolatba lépni helyetted az R+L-lel, a bolttal vagy a feladóval, nem tud kézbesítést rendelni, és nem tud kárigényt benyújtani.

## Kérdések az R+L Carriers csomagkövetésről

### Mi az az R+L Carriers PRO-szám és hol találom meg?

A PRO-szám az R+L Carriers teherfuvar-követési száma: kilenc számjegy, vagy két betű és hét számjegy, ahol az utolsó számjegy ellenőrző számjegy (néha kötőjel után vagy az R+L követőjében kezdő `I` betűvel mutatva). A bolt szállítási e-mailjéből vagy a fuvart megrendelő cégtől kapod meg.

### Miért írja az R+L Carriers, hogy „No records found for Number” vagy hogy hibás az ellenőrző számjegy?

A `Pro number failed check digit validation.` azt jelenti, hogy legalább egy számjegyet elgépeltél: hasonlíts össze minden számjegyet a szállítási e-maillel. A `No records found for Number:` azt jelenti, hogy az R+L követőjében még nincs bejegyzés — ellenőrizd, hogy az e-mail az R+L Carrierst nevezi-e meg, és kérdezd meg a feladótól, felvette-e az R+L a rakományt.

### Mit jelent a „Shipment Delayed” az R+L Carriers követésében?

Valami feltartóztatta a rakományt útközben, és a sor nem ad okot. Az R+L összefoglalója későnek jelöli a szállítmányt egy várható kézbesítési nap megtartása mellett, a Peek pedig „In transit” állapotban tartja — kérj frissítést a bolttól vagy a feladótól.

### Mi az R+L Carriers ügyfélszolgálatának telefonszáma?

Hívd a 800-543-5589 számot (az R+L Carriers weboldalának tetején szerepel), vagy küldd be az R+L Cares űrlapot az rlcarriers.com oldalon megoldatlan ügyekhez. Online rendelésnél először a bolthoz vagy a feladóhoz fordulj, mert a fuvar megbízása náluk van.

### Mennyi időm van kárigényt benyújtani az R+L Carriershez?

Államközi amerikai teherfuvarnál a szövetségi törvény (49 U.S.C. 14706 és 49 CFR Part 370) nem engedi meg a fuvarozónak, hogy 9 hónapnál kevesebbet adjon írásos kárigény benyújtására, vagy 2 évnél kevesebbet perindításra azt követően, hogy annak bármely részét írásban elutasítja, a tényleges határidőt pedig a fuvarlevél vagy a szerződés szabja meg; a fuvarozóknak 30 napon belül vissza kell igazolniuk az igényt, és 120 napon belül el kell bírálniuk vagy frissíteniük kell. Kezdd a fuvart megrendelő féllel, és nézd meg az R+L Cargo Claims oldalát.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – nevek, PRO-alakok és az elöl álló `I`, követési linkek, a követő megfogalmazásai és lépései, az összefoglaló, nem található és ellenőrző számjegy válaszok, várható kézbesítési nap, súly, órák, mit hagy ki a Peek
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – az alakokat megosztó szállítók, nincs átadás, követőszolgáltatások tartalékként
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO-szám vagy felvételi kérelem azonosítója, legfeljebb 25 szám, egyéb hivatkozások MyRLC-vel (olvasva: 2026. november 17.)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – űrlap problémákhoz, kérdésekhez és visszajelzéshez, az R+L felső vezetésének küldve; 800-543-5589 az oldal tetején; a Cargo Claims link a rakomány-kárigény benyújtásának útmutatójához (olvasva: 2026. november 17.)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – felelősség a fuvarlevél alapján jogosult személlyel szemben, korlátozott érték, 9 hónap az igényre és 2 év a perre
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – mit tartalmaz egy kárigény, megjegyzések kézbesítési elismervényeken, alátámasztó iratok, 30, 120 és 60 nap
:::
