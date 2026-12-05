---
title: DHLink nyomkövetés: számok, állapotok és kézbesítés
description: DHgate-rendelés DHLink-csomagjának nyomon követése: elfogadott számok, angol állapotüzenetek, helyi kézbesítő az országodban és ügyfélszolgálat.
slug: dhlink-nyomkovetes
published: 2026-10-22
updated: 2026-11-28
---

A DHLink (驼飞侠) a DHgate (敦煌网) határokon átnyúló logisztikai platformja. A 2014-ben alapított szolgáltató a DHgate eladóinak és más ügyfeleknek a rendeléseit szállítja Kínából vagy külföldi raktáraiból, és az utolsó szakaszra átadja a csomagokat a célország egy futárszolgálatának. A számot a DHLink [nyomkövetési oldalán](https://www.dhlink.com/trackQuery?lang=en) vagy a fenti mezőben tudod követni. A számot a DHgate-rendelésednél találod, vagy elkérheted az eladótól.

## DHLink nyomkövetési szám: hogyan néz ki

A DHLink nem tesz közzé hivatalos számformátumot. A nyomkövetője egyszerre legfeljebb 40 számot fogad el, és felismeri a Global Tracking No., a Logistics Delivery No. és a DHLink átvételi szám (pickup number) mezőket. A DHLink csomagjain előforduló formátumok, kitalált számjegyekkel:

| Szám | Mit jelent |
| --- | --- |
| `FC0000000000000` | FC és 13 számjegy: a DHLink saját száma, a „DHLink No.” Egyes vonalakon ez egyben a nyomkövetési szám is. |
| `XZG000000000WL` | XZG, 9 számjegy, WL: egy vonalpartner száma, amelyet a DHLink nyomkövetési számként megtalál. |
| `YLUS0000000000` | YLUS és 10 számjegy: egy egyesült államokbeli vonal, amelyet a GOFO kézbesít. |
| `QH000000000000FS` | QH, 12 számjegy, FS: egy másik egyesült államokbeli vonal, amelyet a GOFO kézbesít. |
| `EYT0000000000HZ` | EYT, 10 számjegy, HZ: egy egyesült államokbeli vonal, amelyet a SwiftX kézbesít. |
| `CYS00000000000` | CYS és 11 számjegy: egy egyesült államokbeli vonal, amelyet a [UniUni](carrier:uniuni) kézbesít. |
| `JXCYI0000000000YQ` | JXC, majd YI, ZO, US vagy ZI, 10 számjegy, YQ: a [Juxi Express](carrier:juxi-express) fuvarleveleinek egyik formája, amelyre egyes egyesült államokbeli vonalakon lévő csomagoknál a DHLink nyomkövetője is válaszol. A Peek minden JXC számot Juxi Expressként ismer fel, és a DHLinket is megkérdezi róla. |
| `RR000000005CN` | Két betű, 9 számjegy és CN: [China Post](carrier:china-post) szám. Egyes DHLink-csomagok ilyen számmal utaznak a China Post hálózatában. |
| `GFUS00000000000000` | Nem a DHLink száma: egy [GOFO Express](carrier:gofo) szám, egyes egyesült államokbeli vonalak utolsó szakaszához. |

A találati oldalon a DHLink feltünteti a „DHLink No.” és a „Tracking No.” mezőt, valamint ha másik fuvarozó kézbesít, annak a „Last Leg No.” számát is. Ha a nyomkövetési szám eltér a DHLink-számtól, a nyomkövetési számot használd: csak a DHLink-szám alapján keresve az ilyen csomag esetleg nem jelenik meg. Ha a címben nincs benne a `lang=en`, az oldal kínaiul nyílik meg.

## DHLink nyomkövetési állapotok magyarázata

A találat megjeleníti az állapotot (`In transit`, `Delivered`), a feladási és a célország kódját, a vonal kódját, egy folyamatjelzőt az `Original Leaving`, `Destination Arrived`, `Pending delivery` és `Delivered` lépésekkel, valamint minden egyes szkennelést az időpontjával. A kézbesített csomagnál megjelenik a „Signed for - Signed for time” sor is. Mivel a sorok több adatforrásból érkeznek, ugyanaz a szkennelés gyakran többször is szerepel. A DHLink angol sorai abban a sorrendben, ahogyan egy csomag végighalad rajtuk:

| A DHLink ezt írja | Mit jelent ez neked |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Délkelet-Európába tartó vonalon: a Pactic, a magyarországi platform, amelyen ez a vonal áthalad, megkapta a csomag adatait. A DHLink raktári szkennelése előtt a Peek a „Label created” állapotot mutatja; amikor a sor a repülőút után újra megjelenik, a csomag „In transit” állapotban marad. |
| `Arrive at the collection warehouse` | A csomag megérkezett a DHLink kínai gyűjtőraktárába. |
| `The collection warehouse has completed sorting` | Ott elvégezték a válogatását. |
| `Package received & scanned at warehouse` | Bevételezték a DHLink raktárában. |
| `Parcel handed over to carrier,waiting for transportation` | A gyűjtőpont átvette, és elszállításra vár. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Elhagyta a raktárat. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Egyes vonalakon: a vonal kínai raktára zsákba rendezte a csomagot a repülőjáratra, beérkezett a járat légi főfuvarlevélszáma, és a csomag elhagyta a raktárat. A Peek az „In transit” állapotot mutatja. |
| `Customs export clearance completed`, `Package handed over to airline` | A kínai kiviteli vámkezelés lezárult, majd átadták egy légitársaságnak. |
| `Flight departure`, `The flight has taken off` | Elrepült Kínából. |
| `Shipment Departed From Original Country at …` | Ugyanez: elhagyta Kínát. |
| `Departed from airport of origin` | A járat elindult Kínából (a Peekben „In transit”). |
| `The flight has arrived and the board is being dismantled` | A gép leszállt; bontják a raklapokat. |
| `Dismantling the board` | Ugyanez: az érkezési repülőtéren bontják a raklapot (a Peekben „In transit”). |
| `Shipment has arriveved at destination Country at …` | Megérkezett a célországodba. Az elírás a DHLinktől származik. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | A repülőút után megérkezett egy európai partner központjába, amelyet a pontok helyén egy kód jelöl, majd továbbhalad a vonali szállításban. A délkelet-európai vonalon ezek a Pactic sorai, a magyarországi központjából (HU kód). A Peek az „In transit” állapotot mutatja. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | A behozatali vámkezelés lezárult; következőként az országod fuvarozója veszi át. |
| `UPS/USPS/Fedex` | Közeleg az átadás az egyesült államokbeli fuvarozónak. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Átadták az egyesült államokbeli fuvarozónak. Még nincs kézbesítve hozzád. |
| `Package picked up by last-mile carrier` | Az országod kézbesítő fuvarozója átvette. |
| `Scheduled for Delivery` | Kézbesítés alatt. |
| `Shipment has delivered at …` | Kézbesítve. |

Az egyesült államokbeli vonalak központi szkenneléseket is hozzáadnak, például `Arrived at Origin Hub` és `Departed Destination Hub`; az egyik vonalon a `Shipping Order Created.` a vonal megrendelése, egy órával azelőtt, hogy a raktára megkapja a csomagot (a Peekben „Label created”). Egy utolsó szakaszos fuvarozó telephelye kiírhatja a `Parcel received by ABC01.` sort, az ABC01 helyén saját kóddal, miután átvette a csomagot a DHLink raktárából, majd percekkel később a `Parcel departed from Facility.` sort, mindkettőt „In transit” állapotként. Az átadás után a kézbesítő fuvarozó sorai következnek, például a GOFO `Arrived at GOFO Delivery Station` vagy az USPS `No Access to Delivery Location` (sikertelen kézbesítési kísérlet) sora. A UniUni sorai a `Parcel received at UniUni sorting hub.`, a `Parcel processed.` (ugyanabban a központban, percekkel a kézbesítési kör előtt) és a `Parcel scanned and in transit.`, néha a központ városa és állama után, mindegyik „In transit” a Peekben. A China Post vonalain a China Post sorai is megjelennek, részben csak kínaiul: `中国邮政 已收取邮件` (a China Post átvette a küldeményt), `送交出口海关` (kiviteli vámkezelésre átadva), illetve `已妥投` egy országkód után (kézbesítve). Ismeretlen szám esetén az oldal a `There is no track for this waybill number` üzenetet írja ki.

## Ki kézbesíti a DHLink csomagjait

A DHLink webhelye eladóknak készült, és országonként nem nevez meg utolsó szakaszos partnereket. A nyomkövetője mutatja meg, ki kézbesít. Az egyesült államokbeli vonalakon az egyik szkennelés azt jelzi, hogy a csomag az „UPS/USPS/Fedex” valamelyikéhez került anélkül, hogy megnevezné, melyikhez; az utána következő sorok már annak a fuvarozónak a sorai, például az [USPS](carrier:usps) eseményei. Egyes egyesült államokbeli vonalak a [GOFO Express](carrier:gofo) vagy a SwiftX hálózatában végződnek, és az ő számuk jelenik meg a „Last Leg No.” mezőben (a GOFO saját nyomkövetője az általa kézbesített DHgate-csomagokat az FC és 13 számjegyű DHLink-szám alapján is megtalálja); Svájcban ez a szám a [DPD Switzerland](carrier:dpd-ch) száma is lehet. A China Post által szállított csomagok végig megtartják a CN-számukat: a [China Post](carrier:china-post) oldalán láthatod, ki kézbesíti őket az országodban.

Amint tudod, melyik fuvarozó kézbesít és mi a száma, a saját nyomkövetése adja a helyi részleteket, és az ő szabályai vonatkoznak a kézbesítési kísérletekre, az értesítőkre és az átvételre: lásd a [sikertelen kézbesítés](guide:missed-delivery) útmutatót. 2026. november 1. óta az EU az unión kívülről érkező online rendelésekre 2 eurós kezelési díjat számít fel terméktípusonként; ezt az eladó vagy a kézbesítő fuvarozó fizeti meg, és átháríthatja rád a fizetésnél vagy a kézbesítés előtt. A Kínából érkező áruk vámjairól és egyéb díjairól lásd a [vámon feltartóztatott csomagok](guide:customs) útmutatót.

## DHLink csomag nem frissül, elveszett vagy kézbesítettként jelzett, de hiányzik

**Nem található.** Ellenőrizd a számot a DHgate-rendelésednél, és a DHLink-szám helyett próbáld a nyomkövetési számot. Az utolsó szakaszos szám nem ad találatot a DHLink oldalán: azt annál a fuvarozónál ellenőrizd. Ha a „Change” gombbal a DHLinket választottad olyan számhoz, amelyet a DHLink nem ismer, a Peek a „Waiting for DHLink” üzenetet mutatja, és tovább ellenőrzi. Ha a DHLink két nappal később sem ismeri a számot, és más sem válaszolt rá, a Peek ezt írja ki: „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.”

**Elakadt a repülőút vagy a vám után.** Keress egy „Last Leg No.” számot, és ellenőrizd annál a fuvarozónál, amelynek a szkennelései frissebbek lehetnek a DHLinkénél. További részletek: [miért nem frissül a nyomkövetés](guide:tracking-not-updating) és [csomag nyomon követése Kínából](guide:tracking-from-china).

**Kézbesítve, de nincs ott, elveszett vagy késik.** A DHLink problémás csomagokra vonatkozó visszatérítési és kártérítési szabályai eladóknak szólnak: az eladó nyújt be igényt a DHLinknél, te pedig az eladóval vagy a DHgate-tel intézed az ügyet. A szabályok kizárják a vevő által okozott eseteket: a késedelmes kézbesítést, mert a csomagot nem vették át vagy nem írták alá, illetve a sikertelen vámkezelést, mert a vevő nem működött közre időben. Ezért vedd át a csomagot, válaszolj gyorsan a vámhatóság kéréseire, és szólj időben az eladónak: az eladó csak a küldemény feladásától számított 90 napon belül nyújthat be igényt. Lásd: [kézbesítve, de nem érkezett meg](guide:delivered-not-received) és [elveszett csomagok](guide:lost-parcel).

## DHLink elérhetőség és ügyfélszolgálat

A 2026. november 4-i állapot szerint a DHLink kapcsolatfelvételi oldalán egyetlen ügyfélszolgálati e-mail-cím szerepel, a dhlinkservice@dhlink.com, valamint egy platformos megkeresési űrlap. Az oldalon egy „AI 小飞” nevű csevegőasszisztens is található. A kapcsolatfelvételi oldal kínai nyelvű, és nem tüntet fel telefonszámot. A rendeléseddel kapcsolatban először az eladót keresd a DHgate-en keresztül; a saját országodban felmerülő kézbesítési gonddal a kézbesítő fuvarozót.

## DHLink csomag követése a Peekkel

A [Peek](/) a 10 számjegyű `YLUS` számot azonnal DHLinkként ismeri fel. Az FC, XZG, QH, EYT és CYS számok puszta alakjuk alapján csak gyenge egyezések: ettől függetlenül illeszd be őket — a Peek több mint 5 500 fuvarozót követ. Először a „Checking tracking services…” feliratot mutatja, majd a „DHLink has this parcel.” üzenetet, ha a DHLink ismeri a számot; ellenkező esetben válaszd ki a DHLinket a „Change” gombbal. A Peek a `JXC` számot (JXC, két betű, 10 számjegy és `YQ`) azonnal [Juxi Express](carrier:juxi-express) számként ismeri fel, és mivel a DHLink nyomkövetője válaszol egyes `JXCYI`, `JXCZO`, `JXCUS` és `JXCZI` csomagokra, a Peek minden `JXC` szám hozzáadása után a DHLinket is megkérdezi róla: ha a DHLink ismeri a számot, a Peek a DHLink alatt követi; különben Juxi Expressként követi. A China Post szám (két betű, 9 számjegy, CN) a China Posthoz kerül.

A Peek a DHLink nyomkövetőjét olvassa. Megjeleníti az állapotot, az előzményeket minden szkennelés helyével és a célországgal, és minden szkennelést egyszer sorol fel. A kínai szkenneléseket pekingi idő szerint, az USPS szkenneléseit az érintett amerikai állam ideje szerint, a Magyarországon áthaladó vonalon megjelenő Pactic-sorokat pedig budapesti idő szerint olvassa; a többi megőrzi a DHLink által megadott időt. A DHLink nem ad meg kézbesítési időt, tömeget vagy szolgáltatásnevet, a Peek pedig elhagyja az irányítószámokat és a rendelési hivatkozásokat. Az egyetlen kézbesítési becslése egy továbbított USPS „Out for Delivery, Expected Delivery …” szkennelés az adott amerikai állam ideje szerint olvasva: amíg ez a legfrissebb szkennelés, a Peek mutatja az aznapi idősávot, ha a szkennelés megad egyet; a csak legkésőbbi időpontot tartalmazó szkennelés nem ad hozzá becslést, mivel az „Out for delivery” már eleve a mai napot jelenti. Ha a „Last Leg No.” egy GOFO szám (GFUS és 14 számjegy), egy SwiftX szám (SWX és 18 számjegy) vagy egy DPD Switzerland szám (060-nal vagy 061-gyel kezdődő 14 számjegy), a Peek megmutatja azt a fuvarozót és a számát, lekérdezi, és átvált rá, amint az újabb előrelépést mutat. A többi utolsó szakaszos szám a DHLink előzményeiben marad.

Amíg a DHLink nyomkövetője válaszol, a Peek legfeljebb 10 percenként ellenőriz, amikor a csomag a képernyőn van, vagy bekapcsolt értesítésekkel, ha a kézbesítés ma várható. A fuvarozó órája szerint reggel 6 órától azon a napon, amikor a csomag kiszállításra indul, az ellenőrzések 2 percenként is futhatnak nyitott csomagnál vagy bekapcsolt értesítésekkel. Ha a fuvarozó kézbesítési idősávot ad meg, a gyakoribb ellenőrzések legkorábban az idősáv nyitása előtt fél órával indulnak. Egyébként az ellenőrzések óránként futnak. Amikor csak nyomkövető szolgáltatás válaszol, a Peek óránként ellenőriz, 3 óránként, amint a legutóbbi szkennelés egynapos, és legfeljebb 15 percenként a kiszállításra indulás napján, amíg nyitva tartod a csomagot vagy be vannak kapcsolva az értesítések. Amint a kézbesítő fuvarozónál követi a csomagot, a Peek annak a fuvarozónak a saját ütemében ellenőriz. Értesítést tud küldeni minden szkennelésnél, a fontos lépéseknél vagy csak a kézbesítés napján. Magánál a fuvarozónál végzett ellenőrzéseknél két hír nélküli nap után (12 óra után, amíg a csomag még a „Label created” vagy a „Received by carrier” állapotot mutatja) a Peek óránként ellenőriz, hét napnyi hírmentesség után pedig „Label created” állapotban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Nem tudja felvenni helyetted a kapcsolatot a DHLinkkel, a DHgate-tel vagy az eladóval.

## Gyakori kérdések a DHLink nyomkövetésről

### Mi az a DHLink?

A DHgate határokon átnyúló logisztikai platformja, amelyet a pekingi 驼飞侠科技（北京）有限公司 üzemeltet. 2014-ben alapították; Kínából és külföldi raktárakból szállít rendeléseket saját vonalain és partnerfuvarozókon keresztül.

### Ki kézbesíti a DHLink csomagomat?

Az országodban működő egyik fuvarozó. Az egyesült államokbeli vonalakon a DHLink a UPS, az USPS vagy a FedEx, illetve a GOFO, a SwiftX vagy a UniUni kezébe adja a csomagokat; Svájcban néha a DPD-nek. Keresd a „Last Leg No.” mezőt a DHLink találati oldalán.

### Mit jelent a „The goods have been delivered to UPS/USPS/Fedex”?

A DHLink átadta a csomagot az egyesült államokbeli fuvarozónak. Még nincs kézbesítve hozzád: ezután annak a fuvarozónak a szkennelései következnek.

:::sources
- [DHLink: Rólunk (关于我们)](https://www.dhlink.com/about/introduce) – 2014-ben alapítva, a DHgate határokon átnyúló logisztikai platformja, DHgate és más ügyfelek számára
- [DHLink: Kezdőlap (首页)](https://www.dhlink.com/) – közvetlen szállítás Kínából, külföldi raktárak, hivatkozás a DHgate rendeléskövetésére
- [DHLink: Nyomkövetés (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 szám, elfogadott számok, találati mezők, DHLink No., Tracking No., Last Leg No., folyamatjelző, „There is no track for this waybill number”
- [DHLink: Kapcsolat (联系我们)](https://www.dhlink.com/about/connect) – ügyfélszolgálati e-mail, megkeresési űrlap, csevegés
- [DHLink: Szolgáltatási megállapodás (服务协议)](https://www.dhlink.com/agreementPage/service) – üzemeltető 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (DHLink kártérítési szabályok)](https://seller.dhgate.com/help/c7502/516002.html) – kártérítés eladóknak, logisztikai típusok, kizárások vevő okozta késedelmes kézbesítés és sikertelen vámkezelés esetén, igények benyújtása a logisztikai rendeléstől számított 90 napon belül
- [Revenue: Uniós kezelési díj sajtóközlemény](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € terméktípusonként 2026. november 1-jétől, az EU-n kívül vásárolt árukra, az eladó vagy a kézbesítő cég fizeti, amely a fizetésnél vagy kézbesítés előtt átháríthatja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – számformátumok (YLUS azonnal felismerve; CYS egy UniUni egyesült államokbeli vonalon; JXC Juxi Expressként felismerve és a DHLink is megkérdezve), szkennelési szövegek (a Pactic adat-, központ- és vonali sorai; egy vonal zsákolási, légi fuvarlevél- és járatsorai; a UniUni központi és tranzitszkennelései; egy egyesült államokbeli vonal megrendelése; egy utolsó szakaszos telephely átvételi és indulási sora), utolsó szakaszos partnerek, a GOFO nyomkövetője elfogadja a DHLink FC számait, mit olvas és jelenít meg a Peek
:::
