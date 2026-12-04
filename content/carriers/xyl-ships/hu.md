---
title: XYL-Ships nyomkövetés: NUDE és XLWL számok, státuszok
description: Kövess nyomon egy Kínából érkező XYL-Ships (FXYL) csomagot: NUDE és XLWL számformátumok, szállítási és kézbesítési státuszok, szünetek és kihez fordulj.
slug: xyl-ships-tracking
published: 2026-11-28
updated: 2026-11-29
---

Az XYL-Ships (XYL-ships International Logistics, FXYL néven is szerepel) egy kínai határokon átnyúló logisztikai szolgáltató, amely a Kínai Polgári Légiközlekedési Hatóság (CAAC) és az IATA által elismert légi fuvarozási értékesítési ügynökségi jogosultsággal rendelkezik. A kereskedelmi légi, tengeri, vasúti és közúti teherszállítás mellett egyedi e-kereskedelmi kiscsomagokat szállít Kínából nemzetközi célállomásokra, és a végső kézbesítéshez átadja őket helyi postai vagy futárpartnereknek. A csomagot a [xylships.com](https://xylships.com/) „Track Order” menüpontjában keresheted meg, vagy illeszd be a nyomkövetési számot a fenti mezőbe.

## XYL-Ships nyomkövetési számok: NUDE és XLWL formátumok

A nyomkövetési számot az online áruház feladási e-mailjében vagy a rendelési előzmények oldalán találod. Az XYL-Ships kiscsomagjai jellemzően 16 vagy 17 karakteres alfanumerikus kódot viselnek, amely `NUDE`, `XLWL` vagy `FXLP` betűkkel kezdődik, és `EX`, `EXP` vagy `DH` végződéssel zárul:

| Formátum (kitalált) | Mi ez |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 számjegy és `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 számjegy és `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 számjegy és `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 számjegy és `DH`. |

Mivel ezek a kódok az XYL-Ships saját formátumai, nem ütköznek a nemzeti postai vonalkódokkal. Ha az üzlet ehelyett S10 nemzetközi postai azonosítót (két betű, kilenc számjegy és két országkód-betű, például `CN`) vagy egy másik futárcég kódját adta meg, nézd meg a [nyomkövetési számformátumok (angol nyelven)](guide:tracking-number-formats) útmutatót, hogy melyik fuvarozóhoz tartozik.

## Mit jelentenek az XYL-Ships nyomkövetési státuszai

Az XYL-Ships angol nyelven teszi közzé nyomkövetési mérföldköveit, végigkövetve a csomagot a kínai feladási szortírozástól a fővonali szállításig és a célország helyi elosztó partneréig:

| Az XYL-Ships üzenete | Mit jelent számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Shipment inbound in sorting center` | Az XYL-Ships átvette és beolvasta a csomagot a feladási elosztóközpontjában. | „In transit” |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Áthalad a feladási raktárakon a fővonali átadás előtt. | „In transit” |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Átadva a nemzetközi fővonali fuvarozónak, elhagyta Kínát, és megérkezett a célország fogadóközpontjába. | „In transit” |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | A csomagot szállító járat felszállt, majd leszállt, még a vámkezelés előtt. | „In transit” |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | A célország határvámhivatalánál; folyamatban van az importvámkezelés. | „At customs” |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | A vámhatóság visszatartja vagy vizsgálja a csomagot, és még nem engedte ki (az első sor minden nap megismétlődik, amíg a csomag visszatartva marad). | „At customs” |
| `Customs clearance delayed: … in duties pending payment` | A vámhatóság addig tartja vissza a csomagot, amíg a sorban megnevezett vámterheket (összeg és pénznem) ki nem fizetik. | „At customs” |
| `Arriving at the local sorting warehouse` | A célország szortírozó raktárában, az importvámkezelés után. | „In transit” |
| `Released and the package is being transferred`, `Package is being transferred locally` | Beléptetve a célországba, és belföldi továbbítás alatt áll. | „In transit” |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Átadva a helyi kézbesítő partner feldolgozó részlegének, majd továbbítva annak tranzitközpontja felé. | „In transit” |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Szortírozva a regionális tranzitközpontban, majd a célvárosba szállítva a helyi átadáshoz. | „In transit” |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | A helyi kézbesítő futár megkapta a csomagot, de a kiszállítási kör még nem indult el. | „In transit” |
| `Parcel currently being delivered` | Ma kiszállítás alatt van a helyi futárnál. | „Out for delivery” |
| `Delivered` | Kézbesítettként rögzítve a célállomáson. | „Delivered” |

Figyelj két könnyen félreérthető sorra az út vége felé. Az `Arriving at the destination city, about to distribute to the post office` azt jelenti, hogy a csomagot átadják a helyi postai vagy partnerhálózatnak, nem pedig azt, hogy már bemehetsz érte a postahivatalba. Hasonlóképpen a `The courier has received this parcel for delivery and will set a delivery time shortly` még mindig „In transit” státuszban marad, mert a kézbesítési kör nem kezdődött el — várd meg a `Parcel currently being delivered` bejegyzést az aznapi érkezéshez.

## Hogyan működik az XYL-Ships határokon átnyúló szállítása

A [xylships.com](https://xylships.com/) oldalon az XYL-Ships kereskedelmi légi áruszállítást (beleértve a belföldi 6 órás és 12 órás prémium légi fuvarozást és az FBA háztól házig gyűjtőszállítást), tengeri konténeres gyűjtőszállítást, vasúti és közúti fuvarozást, valamint határokon átnyúló egyedi e-kereskedelmi kiscsomag-kezelést mutat be — egy egyedi kiscsomagos ügyfélesetre hivatkozva 20 napon belüli 99%-os teljesítéssel.

**Helyi utolsó mérföldes kézbesítés.** Ahogy az XYL-Ships saját nyomkövetési sorai is mutatják, amint a csomag megérkezik a célországba, egy helyi szállítmányozó partnernek vagy postának adják át végső kézbesítésre.

**Kézbesítési szabályok és hiányzó adatok.** A xylships.com nem tesz közzé címzettekre vonatkozó kézbesítési kísérletszámot, csomagautomata-szabályokat, tárolási határidőket, szállítási garanciákat vagy kártérítési határidőket. Miután a csomag belép az országodba, a tényleges kézbesítési eljárások (szomszédnál hagyás, biztonságos helyre tétel vagy értesítővel történő őrzési napok) attól a helyi postától vagy futárpartnertől függenek, amely a kézbesítést végzi.

**Importvámok és vámkezelés.** Mivel az XYL-Ships küldeményei Kínából indulnak, az EU-ba, az Egyesült Királyságba, az USA-ba vagy más térségekbe érkező csomagokra az adott ország import-áfája és vámszabályai vonatkoznak. Az EU-ba érkező küldeményeknél vedd figyelembe, hogy a legfeljebb €150 értékű csomagokra terméktípusonként €3 vám vonatkozik, továbbá értéktől függetlenül terméktípusonként €2 uniós kezelési díj. A [vámnál megállított csomagok (angol nyelven)](guide:customs) oldal bemutatja, hogyan befolyásolja a célország vámvizsgálata a kézbesítést.

## Az XYL-Ships csomag elakadt, nem frissül vagy nem érkezett meg

Ha olyan webáruházból vásároltál, amely az XYL-Ships segítségével szállít, a késések, visszatérítések vagy csereküldemények ügyében az eladó a szerződéses partnered és elsődleges kapcsolattartód.

**Hosszú csend szállítás közben.** Többnapos szünetek gyakoriak a `Departed from origin transportation center` és az `Arrived at destination transportation center` között, amíg a csomagok járatra, vámkezelésre és a célország átvételi szkennelésére várnak. Lásd: [miért nem frissül a nyomkövetés (angol nyelven)](guide:tracking-not-updating).

**Nincs helyi nyomkövetési szám a Peekben.** A Peek a `NUDE` vagy `XLWL` számod alatt követi a csomagot a helyi partneren keresztül, és nem mutat külön helyi azonosítót. Ha sikertelen a kézbesítés, és szükséged van a helyi partner nevére vagy számára, kérdezd meg az eladót.

**`Delivered` jelzésű, de sehol sincs.** Először ellenőrizd a postaládát, a bejáratot, az épület portáját és a szomszédokat. Ha továbbra sincs meg, azonnal jelezd az eladónak, és kérj kézbesítési igazolást. Lásd: [kézbesítve, de nem kaptam meg (angol nyelven)](guide:delivered-not-received).

**Sérült, elveszett vagy visszaküldött.** Őrizd meg a sérült csomagolásról készült fotókat, és azonnal lépj kapcsolatba az üzlettel, vagy indíts fizetési/piactéri vevővédelmi vitát a rendelési határidő lejárta előtt. Lásd: [sérült csomag (angol nyelven)](guide:damaged-parcel), [elveszett csomag (angol nyelven)](guide:lost-parcel) és [visszaküldve a feladónak (angol nyelven)](guide:returned-to-sender).

## Kapcsolatfelvétel az XYL-Ships-szel (és miért kérdezd előbb az eladót)

A xylships.com vállalati szállítmányozási weboldal, minimális lakossági ügyfélszolgálati adatokkal:

- **E-mail:** fzxyl9527@163.com (az egyetlen elérhetőség a [xylships.com](https://xylships.com/) láblécében).
- **Telefon, postacím és reklamációs portál:** a xylships.com nem közöl ilyet.

Mivel az XYL-Ships üzleti feladókkal dolgozik, nem egyéni lakossági címzettekkel, elveszett csomagok, címhibák vagy visszatérítések ügyében először a webáruházhoz vagy piactérhez fordulj — a kereskedő közvetlenül hozzáfér a fuvarozói fiókjához és a vevővédelmi eljárásokhoz.

> Gyanakodva kezeld azokat a váratlan SMS- vagy e-mail-felszólításokat, amelyek fizetési linkre kattintást kérnek egy XYL-Ships csomag „feloldásához” vagy „átütemezéséhez”. Minden valós vámfizetést közvetlenül az országod postájánál vagy vámhatóságánál ellenőrizz, soha ne ellenőrizetlen szöveges üzeneten keresztül. Lásd: [csaló kézbesítési SMS-ek (angol nyelven)](guide:delivery-scam-texts).

## XYL-Ships csomag nyomon követése a Peekkel

A [Peek](/) automatikusan, nagy biztonsággal felismeri XYL-Ships küldeményként a `NUDE` (`NUDE` + 10 számjegy + `EX`), `XLWL` (`XLWL` + 10 számjegy + `EX` vagy `EXP`) és `FXLP` (`FXLP` + 10 számjegy + `DH`) nyomkövetési számokat. Mivel az XYL-Ships nem használ fuvarozóspecifikus nyomkövetési URL-eket a Peekben, a link helyett magát a nyomkövetési számot illeszd be; ha valaha kézzel kell kiválasztanod a fuvarozót, hozzáadáskor koppints a „Change”, a csomag képernyőjén pedig a „Change carrier” gombra, és válaszd az XYL-Ships lehetőséget (az „FXYL” keresés is megtalálja).

A Peek közvetlenül olvassa az XYL-Ships JSON nyomkövetési adatait, és megjeleníti a szakaszt („In transit”, „At customs”, „Out for delivery” vagy „Delivered”), az XYL-Ships angol nyelvű szkennelési leírásait, a szkennelés helyét, ha az adatfolyam tartalmazza, valamint a pontos időzóna-eltolással ellátott időbélyegeket (az eszközöd időzónájában megjelenítve). A Peek elhagyja a feladó címét és a belső ügyfél-hivatkozásokat. Nem mutat várható dátumot, súlyt, helyi fuvarozói számot vagy kézbesítési fotót. Amíg a csomag úton van, a saját térképeden az útvonal a címzett településén végződhet; a megosztott linkek ezt nem mutatják.

Amíg nyitva tartod a csomagot a Peekben, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőrzi; azon a napon, amikor az XYL-Ships a `Parcel currently being delivered` sort mutatja, az XYL-Ships legújabb szkennelésének órája szerinti reggel 6 órától 2 percenként, amíg az XYL-Ships saját követője válaszol. Egyébként a Peek óránként ellenőriz. 12 óra csak „Label created” vagy „Received by carrier” állapot, illetve két hír nélküli nap után óránként ellenőriz, függetlenül attól, hogyan követed, hét napnyi „Label created” állapot után pedig 6 óránként. Ha az XYL-Ships követője nem válaszol, és a Peek kizárólag nyomkövető szolgáltatásokon keresztül követi a csomagot, óránként, egy eseménytelen nap után 3 óránként, a kiszállítás napján pedig legfeljebb 15 percenként ellenőriz, amíg nyitva tartod vagy be vannak kapcsolva az értesítések. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van.

Ha a legújabb szkennelés négy napos, és a csomag még mindig „Label created”, „Received by carrier” vagy „In transit” állapotban van, a Peek megjelöli annak a szkennelésnek a napjával, például „No tracking update since Mon 12 Oct”. A csomag oldala ekkor ezt írja: „Parcels often go quiet on long flights, at customs or over a weekend.” Három hét új szkennelés nélkül ez jelenik meg: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.” Ha a csomag még mindig „Label created” állapotban van, egyik üzenet sem jelenik meg; a Peek ehelyett ezt írja: „The sender hasn’t handed it to XYL-Ships yet.”

Értesítési beállításként választhatod az „Every scan”, az „Important steps” vagy a „Delivery only” opciót. A Peek kizárólag a nyomkövetést figyeli, és nem tudja megnevezni a helyi fuvarozót vagy helyetted felvenni a kapcsolatot az XYL-Ships-szel.

## Kérdések az XYL-Ships nyomkövetésről

### Mi az XYL-Ships (FXYL)?

Az XYL-Ships International Logistics egy kínai szállítmányozó és határokon átnyúló e-kereskedelmi küldeménykezelő, CAAC és IATA légi ügynökségi jogosultságokkal. A kereskedők kiscsomagok Kínából való kiszállítására használják, mielőtt azokat a célország helyi fuvarozóinak átadnák.

### Mit jelentenek a `NUDE...EX` és `XLWL...EX` nyomkövetési számok?

Mindkét előtag XYL-Ships nyomkövetési formátum: `NUDE` vagy `XLWL`, amelyet 10 számjegy és `EX` (egyes `XLWL` csomagoknál `EXP`) követ. Illeszd be a teljes kódot a Peekbe vagy a [xylships.com](https://xylships.com/) Track Order mezőjébe.

### Miért írja az XYL-Ships nyomkövetés, hogy `about to distribute to the post office`?

Ez azt jelenti, hogy a csomag megérkezett a célvárosodba, és átadják a helyi postai vagy kézbesítő partnernek az utolsó mérföldes kiszállításhoz. Várd meg a `Parcel currently being delivered` bejegyzést, mielőtt aznapi kézbesítésre számítasz.

### Ki kézbesíti az XYL-Ships csomagokat az én országomban?

Az XYL-Ships a célországi átvétel után egy helyi szállítmányozó partnernek vagy postának adja át a csomagokat, és nyomkövetési sorai nem nevezik meg ezt a helyi fuvarozót; a Peek sem mutat második nyomkövetési számot. Ha sikertelen a kézbesítés, kérdezd meg az eladótól a helyi fuvarozó adatait.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – CAAC és IATA légi fuvarozási értékesítési ügynökségi jogosultságok, légi/tengeri/vasúti/közúti és határokon átnyúló egyedi kiscsomag-szolgáltatások, Track Order felület és fzxyl9527@163.com kapcsolati e-mail
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – `NUDE`, `XLWL` és `FXLP` formátumfelismerés, FXYL álnév, JSON követő integráció, élő angol státuszleképezés, elhagyott mezők és frissítési gyakoriság
:::
