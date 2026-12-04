---
title: HuaHan Logistics csomagkövetés: HHW…YQ számok, kézbesítés
description: Kövesd HuaHan Logistics (华翰物流) csomagodat Kínából: hogyan néz ki egy HHW…YQ szám, mit jelentenek a szkennelések és ki kézbesíti az országodban.
slug: huahan-csomagkovetes
published: 2026-11-02
updated: 2026-11-21
---

A HuaHan Logistics (华翰物流, más néven HuaHan Express vagy 华翰速递) egy kínai szállító, amely repülővel viszi ki a csomagokat Kínából, majd a célországban átadja azokat egy helyi szállítónak, amely elvégzi a kézbesítést. Ha egy webáruház HuaHannal küldte a rendelésedet, keress HHW kezdetű és YQ végződésű számot, és illeszd be a fenti mezőbe. A HuaHan saját nyomkövetője a hh-exp.cn weboldalon található, és meg tudja nevezni a közeledben kézbesítő szállítót annak saját számával együtt.

## HuaHan nyomkövetési szám: hogyan néz ki

A Peek a HuaHan fuvarleveleit HHW, két betű, tíz számjegy és YQ formátumként ismeri, összesen 17 karakterként. Kitalált számjegyekkel:

| Szám | Mi ez |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, két betű, tíz számjegy és YQ: egy HuaHan fuvarlevél. |
| `HHWCN482910573YQ` | Csak kilenc számjegy: nem a HuaHan elrendezése. Ellenőrizd, nem hiányzik-e egy számjegy. |
| `WNBAA4829105736YQ` | Szintén YQ-ra végződik, de WNB-vel kezdődik: egy [WanbExpress](carrier:wanbexpress) szám. |
| `JXCAA4829105736YQ` | JXC az elején: egy [Juxi Express](carrier:juxi-express) szám. |

Sok kínai szállítmányozó végzi YQ-ra a fuvarleveleit, mindegyik saját kezdőbetűkkel: a HHW jelzi a HuaHant, és a Peek katalógusában egyetlen másik szállító sem használja. A szóközök, kötőjelek és kisbetűk nem számítanak, amikor a számot beilleszted a Peekbe.

**Hol találod meg.** A webáruház a szállítási e-mailjében vagy a rendelési oldaladon adja meg a számot. Ha nem találod, nézd meg: [hogyan találd meg a nyomkövetési számodat](guide:find-tracking-number).

**Egy második szám.** A HuaHan nyomkövetője a helyi szállító saját csomagszámát is megmutathatja. A HuaHan néha egy aláhúzás utáni utótagot tesz hozzá, amely a szállító számában nincs benne: hagyd el, amikor a számot annak a szállítónak az oldalán keresed.

## A HuaHan nyomkövetési státuszainak magyarázata

A HuaHan nyomkövetője minden szkennelést időponttal, szöveggel és hellyel sorol fel, a legfrissebbel elöl. Saját szkennelései angol nyelvűek, némelyiknél elöl kínai szöveggel. Íme abban a sorrendben, ahogy a Peek kódja felsorolja őket:

| Amit a HuaHan ír | Mit jelent neked | A Peek ezt mutatja |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | A webáruház elküldte a HuaHannak a csomag adatait. A csomag még nincs a HuaHannál. | „Label created” |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | A HuaHan kínai központjánál van a csomag: a Peek kódjában lévő előzményekben Sencsenben. | „Received by carrier” |
| `快件操作完成 Shipment departed from facility` | Feldolgozva, és úton kifelé ebből a központból. | „In transit” |
| `Transfer to Origin airport` | Úton a repülőtérre. | „In transit” |
| `Export customs clearance completed` | A kifelé irányuló exportvámkezelés kész. Nem a te országod vámja. | „In transit” |
| `Departed from airport of Origin` | A repülőgép elindult. | „In transit” |
| `Import Customs clearance started` | A célország vámhatóságánál van. | „At customs” |
| `Arrived at destination airport` | A repülőgép leszállt a célországban. | „In transit” |
| `Import Customs clearance completed` | Az importvám átengedte. | „In transit” |
| `Has been given to local carrier` | A HuaHan átadta a kézbesítő szállítónak. Ezután annak a szállítónak a saját sorai következnek. | „In transit” |

**A helyi szállító sorai.** Az átadás után a HuaHan nyomkövetője továbbítja a helyi szállító szkenneléseit. A Peek a lépés HuaHan-kódja alapján (ahol van) vagy a megfogalmazásukból olvassa őket. Megfogalmazások, amelyekkel a Peek kódja találkozott és annak a szállítónak tulajdonít:

| Az átadás után | Mit jelent neked | A Peek ezt mutatja |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | A helyi szállítónál van a csomag. | „In transit” |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | A helyi szállító raktárában vagy elosztóközpontjában van, vagy még mindig ott tartózkodik. | „In transit” |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | A helyi szállító magyarországi központjában, majd úton a központjai között. | „In transit” |
| `In Transit, Picked Up` (utána a DPD német `Einrollung` sora), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | A DPD kézbesítő depójában: ottani érkezési szkennelés, nem tőled való felvétel, majd szkennelés minden egyes napról, amíg a csomag ott vár. | „In transit” |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Kézbesítési körúton van. | „Out for delivery” |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Kézbesítési körúton van, a romániai és bulgáriai futárcég, a [Sameday](carrier:sameday) szavaival. | „Out for delivery” |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | A DPD megpróbálta kézbesíteni, de nem tudta. A hosszabb sornál a csomag átvételi pontra kerül tovább. | „Delivery attempted” |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | A kísérlet után a DPD átvételi ponton helyezte el a csomagot, hogy átvehesd. | „Ready for pickup” |
| `The parcel has been successfully delivered.` | Kézbesítve. | „Delivered” |

A HuaHan a helyi szállító kézbesítés alatti, átvételi pontos és kézbesítési szkenneléseit saját kódjai alá sorolja, és a Peek „Out for delivery”, „Ready for pickup” vagy „Delivered” állapotként jeleníti meg őket, hacsak a szöveg nem másik lépést nevez meg: a HuaHan a USPS elosztóközpontból való indulását is a kézbesítés alatti kódja alá teszi.

**Két sor, amely megtéveszti az embereket.** A `We will pick up your parcel from the sender soon.` már az eleje közelében megjelenhet, mielőtt a HuaHan egyáltalán megkapná a csomagot Kínában: ez a helyi szállító értesítése arról, hogy értesítették a csomagról, nem tőled való felvétel. A Peek „Label created” állapotot mutat. A `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` annak a szállítónak a megjegyzése egy általad kért átirányításról, szintén akkor írva, amikor a csomag még Kínában van. Semmit sem mozdít meg, és a Peek nem ad neki önálló státuszt.

**Adatok, nem szkennelések.** A `The instruction data for this shipment have been provided by the sender to DHL electronically.`, néha pont nélkül a végén, a DHL nyilvántartása a csomag utolsó szakaszához tartozó adatokról, továbbítva azelőtt, hogy a csomag Kínában a HuaHannál lenne, vagy miután elhagyta azt. A `货物电子信息已经收到` (az áru elektronikus adatai megérkeztek) kínaiul a rendelés adatai, és érkezhet azután is, hogy a csomag már a HuaHannál van. Egyik sem mozgás: a Peek „Label created” állapotot mutat, vagy megtartja a csomag korábbi státuszát.

**Egy szkennelés, két sor.** A HuaHan nyomkövetője ugyanabban az időpontban kétszer is felsorolhatja a helyi szállító egyik szkennelését: annak a szállítónak a szavaival és helyszínével, valamint helyszín nélkül a HuaHan általános szavaival, például `Delivered, Parcel was delivered successfully`. A Peek a helyszínnel ellátott sort tartja meg.

**Postával.** A HuaHan a China Poston keresztül is feladhat csomagot. Nyomkövetője ekkor kínaiul továbbítja a China Post szkenneléseit a hivatallal 【】 között, később pedig a célország postájának szkenneléseit, ahogyan a China Post lemásolja őket. A Peek kínaiul jeleníti meg őket, ahogy a HuaHan továbbadja:

| A HuaHan továbbítja | Mit jelent neked | A Peek ezt mutatja |
| --- | --- | --- |
| `中国邮政已收取邮件` | A China Post átvette a csomagot a HuaHantól: innentől postával megy. | „In transit” |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Válogatva, megérkezve vagy elindulva egy 【】 között megnevezett kínai China Post hivatalból. | „In transit” |
| `送交出口海关` | Átadva a kínai exportvámnak. Nem a te országod vámja. | „At customs” |
| `出口海关/放行` | Az exportvám kiadta. | „In transit” |
| `已交承运商运输` | Átadva a légitársaságnak, amely külföldre repíti. | „In transit” |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Megérkezett a célországba, a postája feldolgozóközpontjába vagy egy útközbeni tranzithivatalba. | „In transit” |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Visszatartva az országod importvámján; a zárójel szerint határ- vagy biztonsági hatóságoknak való bemutatásra vár. | „At customs” |
| `境外进口互换局留存`, `送交境外进口海关` | A célország postájának kicserélő hivatalában tartva, majd átadva az importvámnak. | „At customs” |
| `寄达地海关允许进口（无需缴税）` | Az importvám vámfizetés nélkül beengedte. | „In transit” |
| `离开【…】处理中心`, `已到达【…】投递局` | Elhagyta a 【】 között megnevezett ország feldolgozóközpontját, majd megérkezett a kézbesítő hivatalba. | „In transit” |

**A Landmark Globalon keresztül.** Egyes csomagoknál a HuaHan nyomkövetője angolul továbbítja a [Landmark Global](carrier:landmark-global) sorait. Az első kettő még azelőtt érkezik, hogy a HuaHannál lenne a csomag Kínában; a többi a Landmark Global [bpost](carrier:bpost) hálózatnak való átadását követi, amely kézbesít:

| A HuaHan továbbítja | Mit jelent neked | A Peek ezt mutatja |
| --- | --- | --- |
| `Shipment Data Uploaded` | A Landmark Global bejegyzése a feladó adatairól. Nem mozgás. | „Label created” |
| `Processed` | A Landmark Global feldolgozása ugyanabban a percben, mint az a bejegyzés. Nem a csomag átvétele: értesítés, és a Peek megtartja az előtte lévő szakaszt. | Az előtte lévő szakasz |
| `Incoming scan at facility` | Egy depónál van a csomag a bpost hálózatának való átadás után. | „In transit” |
| `Outgoing scan at facility` | Elhagyta azt a depót. A kézbesítési körút még napokra lehet. | „In transit” |
| `Out for delivery (On the way)` | Kézbesítési körúton van. | „Out for delivery” |
| `Delivery attempt (Delivery not possible)` | Kézbesítési körút, amely nem kézbesítette. | „Delivery attempted” |

A HuaHan az `Outgoing scan at facility` sort a kézbesítés alatti kódja alá sorolja, de a szöveg depóból való indulást nevez meg, ezért a Peek „In transit” állapotot mutat.

## Ki kézbesíti a HuaHan csomagokat

A `Has been given to local carrier` után a célország egyik szállítója kézbesíti a csomagot, és a HuaHan nyomkövetője meg tudja nevezni és meg tudja adni a számát.

**Mit mutat a Peek kódja.** Egy HuaHan-előzményben a Sameday kézbesít: kézbesítés alatti sora a SAMEDAY alkalmazásra mutat. A Peek kódja [USPS](carrier:usps)-számokat is vár a HuaHantól: amikor a HuaHan a USPS hosszú címke-vonalkódját adja meg, a Peek megtartja belőle a USPS saját nyomkövetési számát. Egyes csomagok utolsó szakaszára a [DHL](carrier:dhl) van lefoglalva: a fent idézett adatsor az ő feladói adatnyilvántartása. Némelyiket a DPD kézbesíti: depószkennelései, például `In Transit, Scanned By DPD At parcel delivery centre.`, a fenti táblázatban láthatók. Mások utolsó szakaszához a [CTT Express](carrier:ctt-express) van bejelentve: a HuaHan nyomkövetője továbbítja a `Pendiente de recepción en CTT Express` („átvételre vár a CTT Expressnél”) értesítését percekkel a HuaHan kínai érkezési szkennelése után, madridi idő szerint, és a Peek „Label created” állapotot mutat. Mások a [Landmark Globalon](carrier:landmark-global) keresztül haladnak: a HuaHan nyomkövetője továbbítja a sorait a feladó adatainak nyilvántartásától a kézbesítési körútig, és a Landmark Global átadása után a bpost hálózata kézbesít (lásd fent: „A Landmark Globalon keresztül”). Ezeken túl a kód egyetlen szállítót sem köt országhoz: a Peek arra támaszkodik, amelyet a HuaHan a csomagodhoz megnevez.

**Kézbesítési kísérletek és átvétel.** A kísérletek, értesítők, valamint az, hol és meddig vár egy elmaradt kézbesítés, a helyi szállító szabályait követik: a saját számával kérd azt a szállítót a kézbesítés újraidőzítéséhez. Lásd: [sikertelen kézbesítés](guide:missed-delivery) és [át nem vett csomagok](guide:uncollected-parcel).

**Vám az EU-ban.** Az EU-n kívülről online vásárolt árukra €150 értékig árutételenként €3 vám vonatkozik 2026. július 1. óta, valamint értéktől függetlenül árutételenként €2 uniós kezelési díj 2026. november 1. óta. Árutételnek számítanak az azonos vámtarifaszámú, leírású és ahol szükséges, származású áruk. A Peek nem tudta ellenőrizni, hogy a HuaHan ezeket előre felszámítja-e az eladónak: kérdezd meg a webáruházat, tartalmazta-e őket az árad. Máshol a fizetendő összeg az országodtól függ. Lásd: [vámon tartott csomagok](guide:customs).

## A HuaHan csomag nem érkezik meg vagy elakadt a követés

**A szám nem található.** Amikor a HuaHannál nincs adat a számról, a nyomkövetője 没有找到记录 („nem található rekord”) választ ad, a Peek pedig „Waiting for HuaHan Logistics” feliratot mutat és tovább ellenőriz. Ha a HuaHan két nappal később sem ismeri a számot, és semmi más nem válaszolt rá, a Peek ezt mutatja: „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.”. Ellenőrizd a számot az eladó üzenete alapján karakterről karakterre: HHW, két betű, tíz számjegy, YQ. Ha néhány nap után sem jelenik meg semmi, kérdezd meg az eladót, valóban feladták-e a csomagot.

**Elakadt a `Shipment information received` állapotnál.** A webáruház lefoglalta a szállítást, de a HuaHan még nem szkennelte be a csomagot. Kérdezd meg a webáruházat, mikor adta át a csomagot.

**Elakadt az `Import Customs clearance started` állapotnál.** Az országod vámhatóságánál van a csomag. Ha importdíjak megfizetésére kérnek, lásd: [vámon tartott csomagok](guide:customs); ha sokáig ott marad, szólj az eladónak.

**Semmi a `Has been given to local carrier` után.** A helyi szállítónál van a csomag, és a saját követése megelőzheti a HuaHanét. Keresd meg a nevét és a számát a HuaHan nyomkövetőjén vagy a Peek csomagkártyáján, ha a Peek ismeri azt a szállítót, vagy kérdezd meg az eladót, melyik szállító kézbesít.

**Napok óta nincs frissítés.** Amikor egy még úton lévő csomagnál négy napja nincs új szkennelés, a Peek megjelöli a legutóbbi szkennelés napjával („No tracking update since Mon 12 Oct”), és megjegyzi, hogy a csomagok gyakran elcsendesednek hosszú repülőutakon, a vámon vagy hétvégén; három hírmentes hét után azt tanácsolja, kérdezd meg inkább az eladót. Lásd: [miért áll le a csomagkövetés frissülése](guide:tracking-not-updating) és [Kínából érkező csomagok követése](guide:tracking-from-china).

**Kézbesítve, de semmi sem érkezett.** Nézd meg, hol hagyták, és kérdezd meg a szomszédokat, majd a helyi szállítót és az eladót. Lásd: [kézbesített, de meg nem érkezett csomag](guide:delivered-not-received).

**Elveszett vagy visszaküldve.** A csomagot az eladó foglalta le a HuaHannál, ezért az eladótól vagy a piactértől kérj visszatérítést vagy új csomagot. Lásd: [elveszett csomagok](guide:lost-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

## HuaHan telefonszám és ügyfélszolgálat

Weboldalán ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) a HuaHan egy **kínai** forródrótot ad meg, `400-015-6080`, közzétett nyitvatartási idő nélkül, valamint sencseni központját; címzetteknek szóló ügyfélszolgálati e-mailt nem ad meg. A csomagot az eladó foglalta le a HuaHannál, így a rendelésedről őt kérdezd, ha pedig nem válaszol, a piacteret. Magáról a kézbesítésről a helyi szállítót kérdezd.

## HuaHan csomag követése a Peekkel

A [Peek](/) a HHW…YQ szám alapján azonnal felismeri a HuaHan Logisticsot („Detected carrier”), és kizárólag ezzel a teljes számmal kérdezi le a HuaHan nyomkövetőjét: nincs szükség fiókra, irányítószámra vagy telefonszámra. Rendelésszám esetén kérd el az eladótól a HHW…YQ fuvarlevelet. Ha csak a helyi szállító száma van meg, illeszd be inkább azt: a Peek több mint 4500 szállítót követ.

A Peek megjeleníti a státuszt, minden szkennelést a helyszínével, valamint a célországot a HuaHan adatai alapján. A HuaHan nyomkövetője időzóna nélkül írja ki az időpontokat. A Peek a HuaHan saját szkenneléseit a helyük vagy az adott szakasz órája szerint olvassa: Kínában pekingi idő szerint. A `Has been given to local carrier` utáni helyi szállítói szkenneléseket az országod órája szerint olvassa, ha egy időzónája van. Minden időpont az eszközöd időzónájában jelenik meg. A HuaHan nem ad meg várható kézbesítési dátumot vagy súlyt, így a Peek egyiket sem mutatja.

Amikor a HuaHan egy Peek által ismert helyi szállítót nevez meg annak megfelelő számformátummal, a csomagkártya jelzi ezt (például „Delivery with USPS”, vagy „Announced to USPS, not received yet”, amíg annak a szállítónak csak a csomag előzetes bejelentése van meg saját szkennelés nélkül), és feltünteti annak a szállítónak a számát a HuaHané után. A Peek ezután azt a szállítót is lekérdezi. Ha a HuaHan postai azonosítószámot ad meg (két betű, kilenc számjegy, két betű) és nem nevez meg a Peek által ismert szállítót, a Peek a célország postáját kérdezi; más számnál azt az egy szállítót, amelyre a formája mutat. Amint az a szállító legalább olyan friss szkennelést mutat, mint a HuaHan legújabbja, a Peek ott követi a csomagot és megtartja a HuaHan előzményeit. Ha a HuaHan nem ad számot a helyi szállítóhoz, a Peek marad a HuaHan nyomkövetőjénél, amely továbbra is továbbítja annak a szállítónak a szkenneléseit.

Amikor a HuaHan nyomkövetője nem érhető el, a Peek helyette nyomkövetési szolgáltatásokat kérdez le, és az ő adataikat mutatja az ő szavaikkal.

Amíg meg van nyitva nálad a csomag, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőriz, és akár 2 percenként helyi idő szerint reggel 6 órától azon a napon, amikor a csomag kézbesítésre indul (5 percenként, amikor az ellenőrzés böngészőt nyit), amíg a HuaHan saját nyomkövetője válaszol; egyébként óránként. Nyomkövetési szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, és ugyanezzel a feltétellel akár 15 percenként a kézbesítés napján. Ha másik szállító veszi át a kézbesítést, a Peek annak a szállítónak a saját ütemét követi. Két hírmentes nap után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, hét napnyi hírmentesség után pedig „Label created” állapotban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítést küldhet „Every scan”, „Important steps” vagy „Delivery only” módban. Az „Important steps” lefedi az `Import Customs clearance started` lépést, a China Post vámszkenneléseit, amelyeket a HuaHan kínaiul továbbít egy postával küldött csomagnál (például `送交出口海关` és `送交境外进口海关`), a kézbesítési körutat, az átvételi pontot és a kézbesítést, de nem a repülőutakat vagy a HuaHan saját exportvám-szkenneléseit: a repülőtér felé tartó exportvámkezelés, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, rutin lépés a repülés előtt, és a Peek „In transit” állapotként mutatja. A Peek nem tud helyetted kapcsolatba lépni a HuaHannal vagy az eladóval.

## Kérdések a HuaHan csomagkövetésről

### Mi az a HuaHan Logistics (华翰物流)?

Egy kínai szállító, más néven HuaHan Express vagy 华翰速递, amely külföldre szállít csomagokat. A Peek kódjában tárolt előzményekben a szkennelései a sencseni központjából indulnak, követik a repülőutat és a vámot, és a célországban kézbesítő helyi szállító szkenneléseivel zárulnak.

### Hol tudok követni egy HuaHan csomagot?

A fenti mezőben vagy a HuaHan saját nyomkövetőjén a hh-exp.cn oldalon. Az a nyomkövető előbb egy ellenőrzést kér: sorrendben kattintást vagy egy egyszerű összeadást. Használd a teljes HHW…YQ számot.

### Mit jelent a „Has been given to local carrier” a HuaHan követésben?

Az importvám átengedte a csomagot, és a HuaHan átadta az országodban kézbesítő szállítónak. Annak a szállítónak a szkennelései következnek a HuaHan előzményeiben.

### Ki kézbesíti a HuaHan csomagokat az országomban?

Egy helyi szállító, amelyet a HuaHan nyomkövetője meg tud nevezni a csomaghoz tartozó számával. A Peek kódja egyik előzményben a Samedayt és a DPD depószkenneléseit mutatja, olvassa a USPS-számokat, tartalmazza a DHL adatait és a CTT Express értesítését egyes csomagok utolsó szakaszához, másoknál pedig a Landmark Global sorait olvassa, ahol az átadás után a bpost hálózata kézbesít: nézd meg a HuaHan nyomkövetőjét vagy kérdezd meg az eladót.

### Kihez forduljak elveszett HuaHan csomag esetén?

Az eladóhoz, akitől rendeltél: ő foglalta le a csomagot a HuaHannál. A HuaHan saját forródrótja Kínában van (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 vám árutételenként €150-ig 2026. július 1. óta, €2 uniós kezelési díj 2026. november 1. óta
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 árutételenként értéktől függetlenül, mi számít árutételnek
- [HuaHan Express: 联系我们 (kapcsolat, kínaiul)](https://www.hh-exp.com/lxwm) – sencseni központ és a hivatalos forródrót 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nevek, HHW számforma, a nyomkövető és összeadásos ellenőrzése, szkennelési szövegek, kódok és szakaszaik, a helyi szállító továbbított szkennelései és duplikált sorai, Sameday megfogalmazása, DPD depószkennelései, kísérletei és átvételi pontja, CTT Express értesítése, China Post és a célország postájának kínai szkennelései a postai vonalon és szakaszaik, Landmark Global továbbított sorai, átadás a bpost hálózatának és szakaszaik, helyi szállító neve és száma aláhúzásos utótaggal és USPS vonalkódok, órák, célország, nincs kézbesítési dátum vagy súly, átadás
:::
