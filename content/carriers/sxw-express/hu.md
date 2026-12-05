---
title: SXW Express csomagkövetés: SXW számok, szkennek, kézbesítés
description: Kövesd a sencseni SXW Express (Shengxingwang) csomagot: SXW számok, az SXW saját nyomkövetője, mit jelentenek a lépések és kihez fordulj.
slug: sxw-express-csomagkovetes
published: 2026-11-29
updated: 2026-11-29
---

Az SXW Express a Peek elnevezése a Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司) sencseni kínai logisztikai cégre, amely vállalkozások és webáruházak áruit szállítja külföldre. Ha egy kínai webshop az SXW-vel küldte a rendelésedet, keress egy SXW-vel kezdődő és tizenkét számjegyből álló számot — ezt a formát ismeri a Peek az SXW-éként —, és illeszd be a fenti mezőbe. Magad is megnézheted az SXW saját nyomkövetőjén, amely az sxwexpress.cn oldal „Express Tracking” mezőjéből nyílik meg. A Peek ugyanezt a nyomkövetőt olvassa helyetted.

## SXW Express nyomkövetési szám: hogyan néz ki

Az SXW oldala nem ad meg számformátumot. A Peek által SXW Express-ként ismert alakzat az SXW és tizenkét számjegy, összesen 15 karakter. Kitalált számjegyekkel:

| Szám | Mi az |
| --- | --- |
| `SXW000000000017` | SXW és tizenkét számjegy: az SXW Express formátuma. A Peek azonnal SXW Express-ként azonosítja. |
| `SXW00000000017` | Csak tizenegy számjegy: nem az SXW formátuma. Ellenőrizd, nem maradt-e ki egy számjegy. |
| `GFUS00000000000017` | GFUS és tizennégy számjegy: egy [GOFO Express](carrier:gofo)-szám. Az SXW nyilvántartása megadhat egyet az USA-ba tartó csomagnál (lásd alább). |

A szóközök, kötőjelek és kisbetűk nem számítanak, amikor beilleszted a számot a Peekbe.

**Hol találod meg.** Az eladó megrendeli a szállítást az SXW-nél és továbbítja a számot. Ha nem találod, nézd meg, [hogyan találod meg a nyomkövetési számodat](guide:find-tracking-number).

**Ellenőrzés az SXW oldalán.** Az sxwexpress.cn kezdőlapján az „Express Tracking” fülön található egy „Enter your tracking number here!” feliratú mező és egy „Track” gomb. Az eredmény új lapon nyílik meg az SXW kínai nyelvű nyomkövetőjén. Ennek a nyomkövetőnek angol oldala is van. A mező mellett egy 17TRACK logó a 17TRACK-re, egy különálló nyomkövető szolgáltatásra mutat: az nem az SXW nyomkövetője.

## Az SXW Express nyomkövetési állapotainak magyarázata

Az SXW nyomkövetőjén a legtöbb lépés angol nyelvű; három kínai, ezeket a Peek angolul mutatja. Íme a főbbek:

| Az SXW nyomkövetője ezt írja | Mit jelent ez számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Parcel Data Received` | Az eladó elküldte a csomag adatait. A csomag még nincs senkinél. | „Label created” |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Azt jelenti, hogy az elektronikus áruinformáció beérkezett: ugyanez az SXW nyomkövető rendszere által írva. | „Label created” |
| `到达收货点` → `Arrived at the receiving point` | Azt jelenti, hogy a csomag megérkezett az átvételi pontra: az SXW-nél van. Ez az első szkennelés a kezükben. | „Received by carrier” |
| `Parcel picked up` | A csomagot felvették: az első szkennelés az azt szállító vonalon. | „Received by carrier” |
| `货物离开操作中心` → `Goods leave the operation center` | Azt jelenti, hogy az áru elhagyta a műveleti központot: az SXW saját központját. | „In transit” |
| `Parcel received at Shenzhen Sorting Centre.` | Egy sencseni elosztóközpontban van a csomag. | „In transit” |
| `Parcel processed at Shenzhen Sorting Centre.` | Ott feldolgozva. | „In transit” |
| `Parcel departure in Shenzhen Sorting Centre.` | Kifelé tart abból az elosztóközpontból. | „In transit” |
| `Parcel departure in Transit Facility, Parcel Departure` | A csomag elhagyott egy tranzitlétesítményt és úton van. | „In transit” |
| `Customs declaration completed` | A kínai kiviteli vámáru-nyilatkozat kész, a repülőút előtt. Ez kínai vám, nem a te országodé, és a csomag nincs feltartóztatva. | „In transit” |
| `Parcel is leaving Airport, Parcel Leaving Port` | A járat elhagyja a kínai repülőteret a kiviteli nyilatkozat után. | „In transit” |

**Kínai és angol sorok.** A kínai sorok az SXW saját rendszeréből jönnek, a legtöbb angol pedig a csomagot szállító vonaltól. Ezért két sor mondhat majdnem ugyanazt: a `货物电子信息已经收到` és a `Parcel Data Received` egyaránt azt jelenti, hogy az adatok beérkeztek, a `到达收货点` és a `Parcel picked up` pedig azt, hogy a csomag már valakinél van.

**Egyéb sorok.** Az SXW nyomkövetője megjeleníthet olyan sorokat is, amelyek nincsenek ebben a táblázatban. A Peek lehetőség szerint a szavai alapján értelmezi az ilyen sort, és úgy mutatja meg, ahogy az SXW nyomkövetője írta.

**Időpontok.** A Peek a kínai időpontokat pekingi időként olvassa és a készüléked időzónájában jeleníti meg; az első olyan sortól kezdve, amelynek a helye másik ország kódjára végződik, annak az országnak a helyi idejét tartja meg. Télen egy pekingi 20:00-s lépés Párizsban vagy Berlinben 13:00, Londonban 12:00, New Yorkban 7:00. A Peek ellenőrzési pillanatánál pekingi idő szerint későbbre dátumozott lépés megvárja, amíg eljön az ideje.

## Ki kézbesíti az SXW Express csomagokat

Az SXW oldala szerint „DDU/DDP door-to-door delivery” és „local last-mile delivery” szolgáltatást kínál, hálózata pedig Európát, Amerikát, Délkelet-Ázsiát, a Közel-Keletet és Afrikát fedi le. Terméklistáján szerepelnek hongkongi UPS-vonalak, egy „ARAMEX Special Line”, egy „Middle East and Europe small package” és egy „US Express Mail Small Packet”. Azt nem közli, melyik cég kézbesíti a csomagot a te országodban.

**Mit mutat a Peek kódja.** Egy USA-ba tartó csomagnál az SXW nyilvántartása megadhat egy [GOFO Express](carrier:gofo)-számot (GFUS és tizennégy számjegy) az SXW saját száma mellett. Amikor megteszi, a Peek a GOFO Express-t nevezi meg kézbesítő cégként („Delivery with GOFO Express”), és megjeleníti a számát meg egy linket a GOFO nyomkövetőjére. Az egyetlen kivétel az a bejegyzés, amelynek szállítási csatornája másik céget, például UPS-t nevez meg: akkor a Peek nem nevez meg kézbesítő céget. Amíg a GOFO listázza a csomagot, de még nem szkennelte be, a sor szövege: „Announced to GOFO Express, not received yet”. Amint a GOFO saját nyomkövetője legalább olyan friss szkennelést mutat, mint az SXW legutóbbi lépése vagy frissebbet, a Peek ott követi tovább a csomagot. Amikor a bejegyzés szállítási csatornája érvényes Swiss Post számmal a [Swiss Post](carrier:swiss-post) nevet adja meg egy Svájcba vagy Liechtensteinbe tartó csomagnál, a Peek ugyanígy átadja a követést a Swiss Postnak.

**Kézbesítési kísérletek és átvétel.** Ezek a kézbesítő cég szabályait követik, az SXW oldala pedig nem közöl ilyeneket. Kérdezd meg az eladót, melyik cég kézbesít, és kérd el a nyomkövetési számát, valamint lásd [sikertelen kézbesítés](guide:missed-delivery).

**Vámdíjak az EU-ban.** 2026. július 1. óta az EU-n kívülről online vásárolt árukra a legfeljebb 150 € értékű csomagokban terméktípusonként 3 € vámot kell fizetni. 2026. november 1. óta értéktől függetlenül terméktípusonként 2 € uniós kezelési díj is fizetendő. Egy tétel itt a csomagban lévő azon árukat jelenti, amelyek azonos vámtarifaszámmal és leírással — valamint ahol kötelező, azonos származással — rendelkeznek, darabszámtól függetlenül. Arról, hogy mit és hogyan fizetsz az Egyesült Királyságban, Írországban, az Egyesült Államokban, Kanadában és Ausztráliában, lásd [vámnál visszatartott csomagok](guide:customs).

## Az SXW Express csomag nem érkezik meg vagy elakadt a követés

**Csak `Parcel Data Received` vagy `货物电子信息已经收到`.** Az eladó létrehozta a küldeményt, de még senki nem szkennelte be a csomagot. Ha néhány nap múlva sem követi semmi, kérdezd meg az eladót, valóban feladta-e.

**„Waiting for SXW Express”.** A Peeknek még nincs lépése a számodhoz: az SXW nyomkövetője nem ismeri, nincs hozzá lépése vagy csak előre beírt lépéseket tárol, és a Peek által megkérdezett nyomkövető szolgáltatásoknál sincs semmi. A Peek tovább ellenőriz. Amikor az SXW még szkennelés nélkül listázza a küldeményt, vagy csak előre írt lépéseket tárol, a Peek továbbra is „Waiting for SXW Express” feliratot mutat. Amikor sem az SXW nyomkövetője, sem a nyomkövető szolgáltatások nem ismerik a számot, a Peek először „Waiting for SXW Express”, két nap után pedig „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.” feliratot mutat. Vesd össze a számot az eladó üzenetével: SXW és tizenkét számjegy.

**`Customs declaration completed`.** Ez a kínai kiviteli vámáru-nyilatkozat a repülőút előtt, nem a te országod vámhatósága. A csomag nincs feltartóztatva, ezért a Peek „In transit” állapotot mutat. Ha később importdíj fizetésére kérnek, lásd [vámnál visszatartott csomagok](guide:customs).

**Napok óta nincs új lépés.** Ha a Peek GOFO Express számot mutat, nézd meg a GOFO nyomkövetőjét. Egyébként igazodj a webshop becsült kézbesítési idejéhez, és kérdezd az eladót, ha az lejárt. Továbbiak: [miért áll le a nyomkövetés frissítése](guide:tracking-not-updating) és [Kínából érkező csomag követése](guide:tracking-from-china).

**Kézbesítve, de semmi nem érkezett.** Kérdezd a kézbesítő céget és az eladót. Továbbiak: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

**Elveszett vagy visszaküldték.** A csomagot az eladó adta fel az SXW-nél, ezért az eladótól vagy a piactértől kérj visszatérítést vagy új csomagot. Lásd [elveszett csomagok](guide:lost-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

## SXW Express telefonszám és ügyfélszolgálat

Az SXW webhelye, az sxwexpress.cn nem közöl telefonszámot, e-mail-címet vagy postacímet. A „Contact US” oldalán csak egy cím szerepel, semmi más, az „Online Support” panelje pedig üres. Az oldal tagi bejelentkezése SXW-fiókokhoz való: csomagkövetéshez nincs szükséged fiókra.

Az SXW ügyfele az eladó, ezért a rendelésed ügyében először az eladót kérdezd, majd a piacteret, ha az eladó nem válaszol. Egy USA-ban a GOFO Express által kézbesített csomagnál magáról a kézbesítésről a GOFO-t kérdezd.

## Kövesd az SXW Express csomagot a Peekkel

A [Peek](/) azonnal SXW Express-ként azonosít minden SXW-ből és tizenkét számjegyből álló számot, „Detected carrier” jelzéssel. A Peek katalógusában egyetlen más fuvarozó sem használja ezt az alakzatot. Ha az eladó más alakú számot adott, illeszd be akkor is: a Peek több mint 5500 fuvarozót követ. Egy szám kézi SXW alá sorolásához nyomd meg a „Change” gombot és keress az SXW Express névre (a Shengxingwang vagy a 胜兴旺 beírása is megtalálja), vagy használd a „Change carrier” opciót egy már hozzáadott csomagon.

A Peek az SXW saját nyomkövetőjét kérdezi meg — azt, amelyet az sxwexpress.cn mezője nyit meg — fiók, irányítószám vagy telefonszám nélkül. Megmutatja az állapotot, az egyes lépéseket a helyükkel, amikor a nyomkövető megadja azt, valamint a célországot. Kihagyja a neveket, címet, irányítószámokat, súlyt, darabszámot, ügyfél-hivatkozást, fizetési adatokat, aláírást és kézbesítési igazolást, amelyeket a nyilvántartás tartalmazhat. Az SXW nyomkövetője nem ad kézbesítési dátumot, így a Peek sem mutat ilyet.

A Peek visszatart minden, az ellenőrzés pillanatánál későbbre dátumozott lépést, továbbá minden olyan lépést, amelyet több mint 12 órával a rajta szereplő időpont előtt írtak be, vagy több mint 6 órával előtte egy ilyen lépéssel azonos másodpercben: az előre beírt lépések tervek, nem szkennelések. Az előzmények ekkor az „SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” sorral nyílnak meg a csomag kézbesítéséig vagy visszaküldéséig, a „Show them” pedig szürkén listázza ezeket a lépéseket, mindegyiket a „Predicted for” felirattal és a napjával, amíg az a nap még nem jött el, utána a „Written in advance for” felirattal. Ha közülük az egyik olyan kézbesítés, amelynek ideje eljött, és egyetlen szkennelés sem mondja, hogy a csomagot kézbesítették vagy visszaküldték, a Peek az állapot alá kiírja: „SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.” Ilyen lépés soha nem számít szkennelésnek: nem változtat állapotot és nem küld értesítést. Amikor az SXW nyomkövetője nem ismeri a számodat vagy nem érhető el, a Peek inkább nyomkövető szolgáltatásokat kérdez, és az ő másolatukat mutatja a lépésekről a saját szavaikkal.

A fenti GOFO Express és Swiss Post átadásokat leszámítva a Peek az SXW nyomkövetőjénél marad. Ha az eladó megadja a kézbesítő cég számát, add hozzá a Peekhez külön csomagként.

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel a Peek akár 10 percenként ellenőriz, a kiszállítás napján pedig helyi idő szerint 6:00-tól akár 2 percenként, amíg az SXW Express saját követője válaszol (csak követési szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként, illetve két napnyi hírmentesség után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) óránként, hét napnyi újdonság nélküli „Label created” állapot után pedig 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíthet minden szkennelésről, csak a fontos lépésekről vagy csak a kézbesítésről. Az „Important steps” lefedi a vámot, a problémákat, a kiszállítási kört, a sikertelen kézbesítéseket, az átvételt, a kézbesítést és a visszaküldéseket, így a fenti táblázat egyetlen lépése sem vált ki ilyen értesítést, beleértve a `Customs declaration completed` lépést is. A „Delivery only” a kiszállítási kört és a kézbesítést fedi le. A Peek nem tud helyetted kapcsolatba lépni az SXW Express-szel vagy az eladóval.

## Kérdések az SXW Express csomagkövetésről

### Mi az SXW Express?

A Peek elnevezése a Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司) vállalatra az sxwexpress.cn oldalon. Webhelye egyablakos határon átnyúló sencseni logisztikai szolgáltatóként írja le: tengeri és légi árufuvarozás, vasút Európába, nemzetközi expressz és háztól házig kézbesítés exportőrök és webáruházak számára.

### Hol követhetem magam az SXW Express csomagomat?

Az sxwexpress.cn kezdőlapjának „Express Tracking” mezőjében: írd be a számot és nyomd meg a „Track” gombot. Az SXW nyomkövetője kínaiul nyílik meg, és angol oldala is van. A mező melletti 17TRACK logó egy külön nyomkövető szolgáltatáshoz vezet.

### Mit jelent a „Customs declaration completed” az SXW nyomkövetésben?

Azt, hogy a kínai kiviteli vámáru-nyilatkozat a repülőút előtt elkészült. A Peek „In transit” állapotként mutatja: ez kínai vám, nem a te országodé, és a csomag nincs feltartóztatva.

### Ki kézbesíti az SXW Express csomagokat az országomban?

Az SXW oldala nem közli. Egy USA-ba tartó csomagnál az SXW nyilvántartása megadhat egy GOFO Express számot: a Peek ekkor megnevezi a GOFO-t, és ott követi tovább a csomagot, miután a GOFO beszkennelte. Egyébként kérdezd meg az eladót, melyik cég kézbesít, és kérd el a nyomkövetési számát.

### Kihez forduljak eltűnt SXW Express csomag esetén?

Az eladóhoz, akitől rendeltél: ő adta fel a csomagot az SXW-nél. Az SXW webhelye nem közöl telefonszámot vagy e-mail-címet. Ha az eladó nem válaszol, indíts vitát a piactéren.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (kezdőlap)](http://www.sxwexpress.cn/) – cégnév, új lapon az SXW nyomkövetőjét megnyitó „Express Tracking” mező, mellette 17TRACK logó link, tagi bejelentkezés, termékek, rövid cégleírás a „DDU/DDP door-to-door delivery” kifejezéssel
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – sencseni székhely, határon átnyúló logisztika, tengeri, légi, vasúti és expressz szállítás, DDP/DDU kézbesítés és „local last-mile delivery”, hálózat Európában, Amerikában, Délkelet-Ázsiában, a Közel-Keleten és Afrikában
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – terméklista: hongkongi UPS-vonalak, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – telefonszám, e-mail és cím nélküli kapcsolat oldal, üres „Online Support” panel
- [SXW Express: 会员登录 (tagi bejelentkezés)](http://www.sxwexpress.cn:8082/) – cégnév kínaiul az SXW nyomkövető rendszerében
- [SXW Express: trace (nyomkövető, angol oldal)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – az SXW angol nyelvű nyomkövetője; a kínai oldal a kezdőlap mezőjéből nyílik meg
- [Európai Bizottság: EU vámreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € vám terméktípusonként 150 €-ig terjedő csomagokra 2026. július 1. óta, 2 € uniós kezelési díj 2026. november 1. óta
- [Európai Bizottság: Útmutató a 3 € vámhoz és az uniós kezelési díjhoz (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – kezelési díj tételenként értéktől függetlenül, mi számít tételnek
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nevek, SXW számformátum, a Peek az SXW saját nyomkövetőjét olvassa, lépések szövegezése és szakaszai, pekingi óra, előre dátumozott vagy írt lépések visszatartása, nyomkövető szolgáltatások tartalékként, GOFO Express szám és átadás ha a csatorna nem nevez meg más fuvarozót, mit mutat és mit hagy ki a Peek
:::
