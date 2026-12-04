---
title: BRT nyomkövetés: számok, állapotok és kézbesítés
description: BRT-csomag követése Olaszországban vagy Olaszországból: hol találod a BRTcode vagy küldeményszámot, angol BRT-állapotok, sikertelen kézbesítés és kontakt.
slug: brt-nyomkovetes
published: 2026-10-10
updated: 2026-11-20
---

A BRT olasz expressz futárszolgálat, amely a DPD-hez hasonlóan a Geopost csoporthoz tartozik. A csomagot a BRT SMS-ében vagy e-mailjében található linkkel, a [brt.it](https://www.brt.it/en/) oldal „Where is my shipment?” mezőjében vagy a fenti mezőbe illesztve tudod követni. A BRT akkor küldi el ezt a számot — a BRTcode-ot —, amikor átveszi a csomagot, ha a feladó megadta az elérhetőségeidet.

## BRT nyomkövetési szám és hol találod meg

A BRTcode szerepel a BRT SMS-eiben és e-mailjeiben, a fuvarlevélen, valamint a sikertelen kézbesítési kísérlet után hagyott papír értesítőn. Nem kaptál üzenetet? Lásd: [hol találod meg még a nyomkövetési számot](guide:find-tracking-number).

A BRT saját oldalai eltérő hosszúságokat írnak, ezért a forma alapján igazodj:

| Forma (kitalált) | Mit jelent |
| --- | --- |
| `012345678912` | 12 számjegy: a fuvarlevélen szereplő küldeményszám. |
| `01234567891234` | 14 számjegy: BRTcode vagy küldeményszám. |
| `012345678912345` | 15 számjegy: csomagazonosító (parcel ID), amelyet a feladó helyez el a csomagon. |
| 19 számjegy | BRTcode a BRT nyomkövetési űrlapja szerint. |

A BRT 3 számjegyű biztonsági kódja, amely a kézbesítés módosítására szolgál, nem nyomkövetési szám.

Nem találtál semmit a brt.it oldalon? Lehet, hogy elírtad a számot, vagy a csomag még nem került be a BRT hálózatába. A BRT [Részletes keresése](https://vas.brt.it/vas/sped_numspe_par.htm) 12 hónapot fed le, csomagazonosítóknál pedig 2 hónapot.

Tizennégy számjegy illik a németországi, svájci és egyesült királyságbeli DPD-hez is, tizenkettő pedig a Mondial Relay, a [Colis Privé](carrier:colis-prive) és mások számaihoz, ezért ellenőrizd, melyik fuvarozót nevezi meg a bolt e-mailje vagy az SMS. Bővebben: [nyomkövetési számformátumok](guide:tracking-number-formats).

## Mit jelentenek a BRT nyomkövetési állapotai

A vas.brt.it nyomkövetési oldala olaszul nyílik meg, angol váltási lehetőséggel; alább az angol megfogalmazásai láthatók. A fejlécek olaszul maradnak: Data (dátum), Ora (idő), Filiale (megkereshető fióktelep), Evento (esemény). A myBRT, ahova a brt.it mezője vezet, eltérően fogalmazhatja meg őket.

| BRT állapot | Mit jelent ez neked |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | A BRT megkapta a feladó adatait, de a csomagot még nem: [„címke létrehozva” állapot](guide:tracking-statuses). |
| `COLLECTED` | A BRT átvette a feladótól. |
| `DEPARTED` | Elhagyott egy BRT fióktelepet vagy központot. |
| `ARRIVED AT DEPOT` | A Filiale oszlopban megnevezett fióktelepen van. |
| `FOR DELIVERY` | Kiszállítás alatt a futárnál. |
| `NOTICE OF ATTEMPTED DELIVERY` | Sikertelen kézbesítés: senki sem volt otthon, ezért a futár értesítőt hagyott. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Sikertelen kézbesítés: a címzett vagy a cím nem volt megtalálható. |
| `TURMOIL` | Nyilvános demonstráció jelenleg feltartóztatja. |
| `PATRONAL HOLIDAY` | A célhely védőszentjének ünnepe a napra feltartja, még mielőtt eléri a kézbesítő depót. Kézbesítést nem kísérelnek meg. |
| `DELIVERED` | Kézbesítve. |
| `ARRIVED AT BRT-fermopoint` | Rád vár egy BRT-fermopoint üzletben. |
| `COLLECTED AT BRT-fermopoint` | Átvették a fermopointon. |
| `ARRIVED AT BRT LOCKER` | Egy BRT automatában várakozik. |
| `COLLECTED AT BRT LOCKER` | Kivették az automatából. |
| `To collect at the parcel shop` | Külföldön: a kézbesítő fuvarozó az egyik csomagpontján hagyta. |
| `RETURNED TO SENDER` | Visszamegy a feladóhoz. |

Önmagában a `COLLECTED` a BRT felvételét jelenti a feladótól, nem a te átvételedet. Az `UNKNOWN/INCOMPLETE CONSIGNEE` állapotban a címzett (consignee) te vagy; a BRT az ismeretlen címzettet vagy hiányos címet a raktári várakoztatás okai között sorolja fel (alább). A `RETURNED TO SENDER` utáni `DELIVERED` azt jelenti, hogy a csomag visszaérkezett a feladóhoz.

## Nem kézbesített BRT-csomag: sikertelen kísérletek, fermopointok és automaták

Ha nem vagy otthon, a BRT e-mailben, SMS-ben vagy papíron hagy értesítőt, és az új kísérlet rendszerint a következő munkanapon történik. A BRT szolgáltatási chartája egy második kísérletet és annak sikertelensége esetén a fióktelep telefonhívását is hozzáteszi.

A BRT üzenetében lévő linkkel, vagy a myBRT alkalmazásban illetve a mybrt.it oldalon a BRTcode és az irányítószám vagy PIN megadásával választhatsz másik napot vagy idősávot, BRT-fermopointot vagy a fióktelepet, felszabadíthatsz egy várakoztatott csomagot, vagy módosíthatod a címet, ha a feladó engedélyezi.

**Várakoztatva („in giacenza”).** Okai közé tartozik a távollévő vagy ismeretlen címzett, a hibás vagy hiányos cím és a megtagadott áru; a nyomkövetési részletek megmutatják, melyik. Szabadítsd fel a BRT üzenetéből vagy a nyomkövetésből. A BRT utasítást kér a feladótól; írásos utasítás nélkül a charta szerint a csomag 10 nappal a feladó értesítése után visszamegy, hacsak a bolt szerződése nem szab meg más napokat. Amint a feladó megadta az utasításokat, a nyomkövetési részletek jelzik, hogy számolnak-e fel tárolási költséget a feladónak vagy neked; a BRT nem tesz közzé összeget.

**Fióktelepen** személyesen veheted át, vagy küldhetsz valakit a saját igazolványával, a tiéd másolatával és a BRT meghatalmazási űrlapjával.

A **BRT-fermopoint** üzletek (újságárusok, dohányboltok, papírboltok és mások, részben hétvégén is nyitva) üzenetet küldenek a csomag érkezésekor, és 10 napig őrzik.

A **BRT automaták** (üzletekben, bevásárlóközpontokban és benzinkutakon; a kültériek 24 órában nyitva) legfeljebb 20 kg-os egyes csomagokat fogadnak: olvasd be a BRT üzenetében lévő QR-kódot vagy üsd be a 8 számjegyű PIN-kódot. Hibás képernyő vagy üres rekesz esetén használd a BRT átvételi e-mailjének alján lévő űrlapot.

## Késő, elveszett vagy sérült BRT-csomag

A BRT tájékoztató jellegűnek nevezi a kézbesítési idejeit. Ha a nyomkövetés leáll, kérdezd meg a boltot, amely szerződésben áll a BRT-vel, vagy a nyomkövetésben megnevezett fióktelepet, vagy válaszd a „The delivery is delayed” opciót a BRT [Ügyfélszolgálat](https://services.brt.it/en/support) oldalán; lásd: [nem frissülő nyomkövetés](guide:tracking-not-updating).

Elvesztés vagy sérülés esetén, ha te fizetted a szállítási költséget, használd a BRT kárbejelentő űrlapját fotókkal; ha nem, értesítsd a feladót. Az ajtónál a látható sérülést konkrétan jegyezd fel a fuvarlevélre (a BRT szerint az általános megjegyzések semmit sem érnek), a rejtett sérülést pedig Olaszországon belüli csomagoknál az átvételtől számított 8 naptári napon belül írásban jelentsd.

A címzettek is tehetnek panaszt: csatold a BRT panaszűrlapját (a [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) oldalon lévő PDF-et) a services.brt.it/it/form-agcom űrlaphoz. A BRT 45 napon belül válaszol. Kielégítő válasz hiányában egyeztetés következik a conciliazioni@brt.it címen a Casa del Consumatore szervezettel, amelybe be kell lépned (évi 50 €, 50 €-ig terjedő vitáknál 25 €), majd a szabályozó hatóság, az AGCOM. Egy [kézbesítettként jelölt, de meg nem érkezett csomagnál](guide:delivered-not-received) először kérdezd meg a szomszédokat és a családot, majd használd a megfelelő bejelentést a BRT Ügyfélszolgálat oldalán; a panaszút ezután következik.

## BRT telefonszám és ügyfélszolgálat

A BRT csatornái címzettek számára a 2026. november 5-i állapot szerint:

- **Űrlapok** a BRT [Ügyfélszolgálat](https://services.brt.it/en/support) oldalán, amely felváltotta a Contact us oldalt: válaszd ki az esetedet (késés, sérülés, kézbesítve de nem érkezett meg stb.) a bejelentő űrlap eléréséhez. Telefonszámot nem mutat.
- **Ingyenes zöldszám** 800 278 708, hétfőtől péntekig 8:30 és 18:30 között, a BRT olasz szolgáltatási chartája szerint. A BRT nem jelzi, hogy külföldről működik-e.
- **E-mail** assistenzaclienti@brt.it, szintén a charta szerint, a keresztneveddel, vezetékneveddel, a felvételi és kézbesítési irányítószámokkal és a BRTcode-dal, különben a BRT nem válaszol.
- **Csevegés** a brt.it oldalon, vagy a **fiókteleped** a [fióktelep-kereső](https://services.brt.it/en/customer-service/search-for-a-branch) segítségével.

A BRT dokumentumain szereplő bolognai szám az irodája, nem az ügyfélszolgálat.

> A BRT 2026. április 16-án hamis, a nevét használó SMS-ekre és e-mailekre figyelmeztetett, például sikertelen kézbesítésekről. Ellenőrizd a feladót, és kétség esetén ne kattints linkekre és ne nyiss meg mellékleteket.

## BRT-csomagok követése a Peekkel

A [Peek](/) felismeri a BRT 12, 14 és 15 számjegyű számait, valamint az `EOB` kezdetű csomagazonosítóit. Egy `EOB` azonosítónál és a legtöbb 15 számjegyű számnál a BRT az egyetlen fuvarozó, amelyet megkérdez, az országodtól függetlenül; 12 számjegynél a BRT-t más, ezt a formát használó fuvarozókkal együtt kérdezi meg. 14 számjegynél rögtön megkérdezi a BRT-t a DPD hálózatai mellett, ha az országod Olaszország (az iPhone- és Android-alkalmazásban a telefonodra beállított régió; böngészőben az az ország, ahonnan a csomagot hozzáadod); máshol általában előbb a DPD hálózatait és más fuvarozókat kérdezi, és a BRT-t csak akkor, ha egyikük sem ismeri a számot. A vas.brt.it oldal `brtCode=` linkjei is működnek; a 19 számjegyű BRTcode-ok és a mybrt.it linkek nem.

A Peek a BRT angol állapotait mutatja, kivéve, hogy az automatás vagy fermopointos átvétel „Delivered” állapotként jelenik meg. Olaszra állított Peekkel a BRT olasz szövegeit látod, és a „Consegnata” szöveget kézbesítésnél; olyan szkenneléssel rendelkező csomag, amelyet a Peek csak angolul ismer, például egy automata szkennelése, angol marad. Minden szkennelés helyét térképre teszi, mutatja a tömeget, és értesíthet az állapot változásakor. Elhagyja a feladót, a címzettet, a kereskedői hivatkozást, a csomagok számát és a térfogatot. Átvételi pont részleteit nem mutat. A BRT nem ad várható napot, de 14 számjegyű számnál a Peek meg tudja mutatni a kézbesítési becslést a DPD nyomkövetéséből, amely a BRT számait is olvassa, vagy a Chronopostéból, ha a Chronopost hozta a csomagot Olaszországba. A becslés eltűnik, amint a napja elmúlik, vagy hamarabb, ha a BRT kézbesíti vagy visszaküldi a csomagot, átvételi ponton hagyja, sikertelen kézbesítési kísérletet tesz vagy problémát jelent. A BRT szkennelési időpontjai nem tartalmaznak időzónát: a Peek olasz idő szerint vagy külföldön az adott depó helyi ideje szerint olvassa őket, és a BRT saját előzményeit a BRT sorrendjében listázza.

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőriz, és legfeljebb 2 percenként azon a napon, amikor a csomag kiszállításra indul, helyi idő szerint reggel 6 órától vagy — ha a DPD vagy a Chronopost becslése idősávot ad — fél órával annak nyitása előttől, amíg a BRT vagy a DPD saját nyomkövetője válaszol (5 percenként, amikor a DPD nyomkövetéséhez böngésző kell; csak nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Két hír nélküli nap után (12 óra után, amíg a csomag még a „Label created” vagy a „Received by carrier” állapotot mutatja) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van.

## Gyakori kérdések a BRT nyomkövetésről

### Hol van a BRT-küldeményem?

A BRT legfrissebb nyomkövetési sora megmondja: az `ARRIVED AT DEPOT` megnevezi a fióktelepet, amelyiknél van, a `FOR DELIVERY` pedig azt jelenti, hogy a futárnál van. Még semmi? Lehet, hogy még nem ért el a BRT-hez.

### A BRT ugyanaz, mint a DPD?

Nem egészen: mindkettő a Geopost csoport márkája. Egy Olaszországot a DPD hálózatán elhagyó csomagnál a BRT nyomkövetési részlete a DPD nyomkövetésére mutat.

### Mennyi idő alatt kézbesít a BRT?

Általában 24–48 óra Olaszországon belül a BRT szerint, plusz 12–24 óra Calabria, Szicília, Szardínia és 800 km-nél távolabbi helyek esetén; 48–72 óra a legtöbb európai országba.

### Hol van a legközelebbi BRT csomagpont?

A BRT [fermopoint-keresője](https://www.brt.it/en/brt-fermopoint/) megtalálja a hozzád legközelebbi BRT-fermopoint üzleteket. 20 kg feletti csomagok nem küldhetők oda.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, kézbesítések, várakoztatások, idők, károk
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – hol szerepel a BRTcode
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?”
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – hosszúságok, keresési időszakok
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – várakoztatás, díjak, fióktelepek, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, fermopoint-kereső
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – üzletek, hétvégék, 10 nap
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR-kód, PIN, korlátok
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – meghatalmazottak
- [BRT: Support](https://services.brt.it/en/support) – bejelentő űrlapok, késések, kézbesítve de nem érkezett meg
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – kísérletek, várakoztatás, károk, elérhetőségek, 45 nap
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – panaszok, egyeztetés, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – címzettek is benyújthatják
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – tagsági díj
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – szerződéses tárolási napok
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – hamis üzenetek
- [DPD: Home](https://www.dpd.com/en/) – a Geopost márkái
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit olvas a Peek, a DPD és a Chronopost idősávjai
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – milyen gyakran ellenőriz a Peek: legfeljebb 10 percenként, amíg a csomag nyitva van vagy a kézbesítés napján bekapcsolt értesítésekkel, kiszállításkor 2 vagy 5 percenként, idősáv előtt fél órával, nyomkövető szolgáltatásokon keresztül óránként (kiszállításkor legfeljebb 15 percenként), egyébként óránként
:::
