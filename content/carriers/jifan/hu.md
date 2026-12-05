---
title: Jifan csomagkövetés: JFGJ-számok, állapotok, pekingi idő
description: Kövesse a Kínából az USA-ba tartó Jifan (吉凡国际物流) csomagot: JFGJ…CN formátum, állapotok, UPS kézbesítés, pekingi időbélyegek és eladói segítség.
slug: jifan-csomagkovetes
published: 2026-12-05
updated: 2026-12-05
---

A Jifan — Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司, vagy 吉凡国际物流) — egy 2017-ben alapított sencseni logisztikai vállalat, amely légi és tengeri úton szállít csomagokat Kínából az Egyesült Államokba, ahol saját közlése szerint a 68 kg-ig terjedő csomagjait a UPS kézbesíti. Követési számai a `JFGJ` + kilenc számjegy + `CN` formátumot követik. Illessze be a sajátját a fenti mezőbe, vagy keressen rá nagybetűkkel a [Jifan nyomkövetőjében](https://www.szjf56.cn/index/tracknumber/track).

## Jifan követési szám: hogyan néz ki

A Jifan weboldala nem írja le a számait, de egyetlen rögzített alakjuk van. A JFGJ a cég kezdőbetűiből áll: 吉凡国际, Jifan Guoji, „Jifan International”. Az alábbi példák mind kitaláltak:

| Szám | Mi ez |
| --- | --- |
| `JFGJ482910573CN` | JFGJ, kilenc számjegy és CN: Jifan-szám. |
| `JFGJ48291057CN` | Csak nyolc számjegy: nem a Jifan formátuma, és a Peek nem nevezi meg a Jifant. Ellenőrizze, nem hiányzik-e egy számjegy. |
| `RR482910576CN` | Két betű, kilenc számjegy és CN: [China Post](carrier:china-post) szám, nem Jifan, az azonos CN végződés ellenére. |

A peektracker.com oldalon az egy számjeggyel rövidebb JFGJ…CN szám megjegyzést kap: "This starts like a Jifan tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." A Peekben a kisbetűk, szóközök és kötőjelek nem számítanak. A Jifan nyomkövetőjében nagybetűkkel, szóközök nélkül írja be a számot.

**Hol találja meg.** Az eladó feladási e-mailjében vagy a rendelési oldalán. Ha nem találja, lásd: [hogyan találja meg a követési számát](guide:find-tracking-number).

**A Jifan oldalán.** A nyomkövető, 快件跟踪 (csomagkövetés), egy 跟踪(Track) gombbal rendelkezik. Egyszerre legfeljebb 20 számot fogad el, és csak az elmúlt két hónap csomagjait találja meg.

## A Jifan nyomkövetési állapotainak magyarázata

A Jifan nyomkövetője kínai nyelvű, de a nyomkövetési sorok (轨迹) angolul jelennek meg, a legfrissebbel elöl, mindegyiknél a hozzá tartozó időponttal (时间). Fölöttük egy összefoglaló sor adja meg a célállomást (目的地), az állapotot (状态) és a legutóbbi sort. Két állapot, amellyel ott találkozhat:

| A nyomkövető ezt írja | Mit jelent ez az Ön számára |
| --- | --- |
| `运输途中` | Kínaiul „úton”. Olvassa el az alatta lévő sorokat, hogy lássa, hol jár valójában a csomag. |
| `查询不到` | Kínaiul „nem található”. A nyomkövetőben nincs ilyen számú csomag, és nem jelennek meg sorok. |

Ezután következnek a Jifan saját kínai lépései, a rendelési adatoktól a kirepülésig. Egyik sem ad meg helyszínt. Abban a sorrendben, ahogyan egy csomag általában áthalad rajtuk:

| A Jifan ezt írja | Mit jelent ez az Ön számára | A Peek ezt mutatja |
| --- | --- | --- |
| `Order information received` | Az eladó elküldte a Jifannak a csomag adatait. A csomag még nincs a Jifannál. | "Label created" |
| `Arrive at the cross border receiving point` | A csomag már a Jifannál van azon a kínai átvételi ponton, ahol a külföldre menő csomagokat fogadják. | "Received by carrier" |
| `Goods leave the operation center` | A csomag elhagyta a Jifan kínai üzemeltetési központját. | "In transit" |
| `Arrival at domestic internationality airport` | A kínai repülőtéren, a repülés előtt. Az `internationality` a nyomkövető saját írásmódja. | "In transit" |

A repülés után a sorok a Jifan egyesült államokbeli ügynökétől és a kézbesítő cégtől érkeznek: landolás, importvám, majd elosztóközpontok. Az USA-ban e sorok egy része várossal, állammal és ZIP-irányítószámmal kezdődik. A Jifan nyomkövetője ugyanazon a rendszeren fut, mint a [CTTYEX](carrier:cttyex) nyomkövetője, és ugyanúgy írja a sorait, így a CTTYEX oldala felsorolja a lehetséges megfogalmazásokat.

A Peek az importvámkezelésről szóló sort "At customs" állapotként értelmezi. A kézbesítő cég első sora az Ön régiójában "In transit" marad, nem új kezdet: a csomag már Kína óta a Jifannál van. A csomag kézbesítését jelző sor "Delivered" állapotként jelenik meg.

**Minden időpont pekingi idő szerinti.** A Jifan nyomkövetője időzóna nélkül írja ki az időpontokat. Mindegyik pekingi idő (UTC+8), még az Egyesült Államokból érkező soroknál is. Pekingben a dátum 16:00 UTC-kor vált. Így egy New Yorkban télen 11:00 után (nyáron dél után), vagy Los Angelesben télen 08:00 után (nyáron 09:00 után) készült beolvasás már a következő nap dátumát mutatja.

## Ki kézbesíti a Jifan-csomagokat

A Jifan weboldala négy útvonalat sorol fel, mindet az Egyesült Államokba:

- **US economy small parcel** (美国经济小包-轻小件) könnyű, lapos tárgyakhoz: 360 g alatt és 1,8 cm vastagság alatt, közvetlen teherszállító járatokon, a UPS kézbesíti az USA teljes területén, beleértve a tengerentúli szigeteket és a katonai címeket is. A Jifan szerint végig követhető. Körülbelül 10–12 naptári nap.
- **US air small parcel** (美国空运小包标快): 0–4,5 kg, közvetlen teherszállító járatokon, a UPS kézbesíti („UPS MI”, írja a Jifan) az USA teljes területén, beleértve a tengerentúli szigeteket és a katonai címeket is. A cég szerint körülbelül 8–10 naptári nap.
- **Matson sea parcels** (美森正班（限时达）海运大/小包): a legfeljebb 4,5 kg-os kis csomagokat ugyanúgy kézbesítik, mint a légi útvonalon. A nagyok, 4,5-től 68 kg-ig, a UPS Grounddal mennek, csak az USA szárazföldi részére. Körülbelül 20–25 naptári nap.
- **Oversize by sea** (美国海运超大件专线): darabonként 100–2 000 kg, Matson és COSCO hajókon, majd teherautóval az ajtóig, csak az USA szárazföldi részére. Körülbelül 25–40 naptári nap.

A gazdaságos csomagjainál, valamint a légi vagy tengeri úton küldött, legfeljebb 4,5 kg-os kis csomagjainál a Jifan azt írja, hogy egyetlen fuvarlevél fedi le a teljes utat (一单到底). Nyomkövetője nem nevezi meg a kézbesítő céget, és nem ad második számot. Ha az eladó UPS-számot is adott, azt a [UPS](carrier:ups) segítségével követheti.

A Jifan nem tesz közzé szabályokat a címzettek számára a kézbesítési kísérletekről, értesítőkről vagy átvételi pontokról: ezek a kézbesítő céghez tartoznak. Lásd: [sikertelen kézbesítés](guide:missed-delivery).

**Vám.** A Jifan oldala nem közöl semmit a címzettekkel a vámokról vagy adókról. Hogy mit kell esetleg fizetnie, az országától függ: lásd [vámon visszatartott csomagok](guide:customs).

## Nem frissülő, elveszett vagy visszaküldött Jifan-csomag

A Jifan ügyfelei azok a vállalkozások, amelyek csomagot adnak fel vele, nem Ön. Késő, elveszett, sérült vagy visszaküldött csomag esetén először az eladóval vagy a piactérrel vegye fel a kapcsolatot.

**`查询不到` (nem található).** Ellenőrizze a számot elírás szempontjából, írja be nagybetűkkel, és kérdezze meg az eladót, ha továbbra sem működik. A csomag a "Waiting for Jifan" állapotot mutatja, és a Peek tovább ellenőrzi. Ha a Jifan két nappal később sem ismeri a számot, és más sem válaszolt rá, a Peek ezt jeleníti meg: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Csak `Order information received`.** A Jifannál a rendelés adatai vannak meg, nem maga a csomag. Ha több napig nem érkezik új bejegyzés, kérdezze meg az eladót, átadták-e a csomagot.

**Csend a repülőtér után.** Az `Arrival at domestic internationality airport` után előfordulhat, hogy nincs új bejegyzés, amíg a csomag le nem száll vagy el nem éri az amerikai vámot. A tengeri csomagok hetekig utaznak, ezért náluk a hosszú szünetek természetesek. Ha egy úton lévő csomag négy napja nem kapott új sort, a Peek a legutóbbi sor napjával jelöli meg ("No tracking update since Mon 12 Oct"), és megjegyzi, hogy a csomagok gyakran elcsendesednek hosszú repülőutakon, a vámon vagy hétvégén; három hét hírek nélkül eltelt idő után azt tanácsolja, kérdezze meg az eladót. Lásd: [miért áll le a nyomkövetés frissítése](guide:tracking-not-updating) és [Kínából érkező csomagok követése](guide:tracking-from-china).

**A vámon.** A Jifan nyomkövetője nem mutat fizetendő vámot vagy díjat. Így nem tud megerősíteni olyan SMS-t vagy e-mailt, amely fizetést kér egy Jifan-csomagért. Mielőtt bármit kifizetne, olvassa el a [csaló kézbesítési SMS-ek](guide:delivery-scam-texts) útmutatót.

**Elveszett, sérült vagy visszaküldött.** A Jifan oldalán nincs tájékoztatás a címzetteknek a kárigényekről vagy a visszaküldésről. Ügyfeleinek, a feladóknak azt közli, hogy késés esetén kártérítést fizet, elveszett csomag esetén pedig visszatéríti a szállítási díjat és még egyszer ugyanennyit kifizet. Ez a Jifan és az eladó között zajlik: kérjen az eladótól visszatérítést vagy új csomagot. Lásd: [elveszett csomagok](guide:lost-parcel), [sérült csomagok](guide:damaged-parcel) és [visszaküldve a feladónak](guide:returned-to-sender).

**Kézbesítve, de nincs ott.** Nézzen körül az otthona környékén, kérdezze meg a szomszédokat, majd értesítse az eladót: lásd [kézbesítve, de nem kapta meg](guide:delivered-not-received).

## Jifan elérhetőség

A Jifan [kezdőlapján](https://www.szjf56.cn/), a 联系我们 (kapcsolat) részben:

- **Ügyfélszolgálati vonal**: 400-186-0001, érdeklődésekhez (咨询电话), kínai szolgáltatói szám. A Jifan nem ad meg nyitvatartási időt, és nem mondja meg, válaszolnak-e külföldről érkező hívásokra vagy angolul.
- **E-mail**: 925930140@qq.com, egy QQ Mail cím. A Jifan nem mondja meg, ki olvassa és milyen nyelven.
- **Iroda**: Nanwan, Longgang District, Shenzhen.

Az oldal csak kínai nyelvű, kapcsolatfelvételi űrlap, chat vagy címzetteknek szóló segítség nélkül. A rendelésével kapcsolatban először az eladóhoz forduljon.

## Jifan-csomag követése a Peekkel

A [Peek](/) azonnal felismeri a Jifant a JFGJ…CN számról ("Detected carrier"): egyetlen más, a Peek által követett futárszolgálat sem használja ezt az alakot. Működik a Jifan nyomkövetőjére mutató hivatkozás is, amelyben a `nos=` után JFGJ-szám áll; ha a link több számot tartalmaz, a Peek az elsőt veszi.

Bármilyen más számot adott az eladó, illessze be nyugodtan: a Peek több mint 5 500 futárszolgálatot követ. Ha a szám formája nem jelöl meg egyet sem, a Peek nyomkövető szolgáltatásokat kérdez meg hozzáadáskor vagy közvetlenül utána. Ha azok sem nevezik meg a futárt, koppintson a "Change" lehetőségre, és válassza ki az eladó által megnevezettet, vagy használja a "Change carrier" opciót egy már hozzáadott csomagnál. A Peek csak JFGJ-számokhoz olvassa a Jifan nyomkövetőjét: ha más számhoz választja a Jifant, a futár sora azt írja, hogy a Jifan "doesn’t issue numbers like this one".

A Peek a Jifan nyomkövetőjéből olvassa be a csomagot: az állapotát, minden sort a nyomkövető angol nyelvén, valamint a célországot. Ha egy egyesült államokbeli sor várossal és állammal kezdődik, a Peek ezeket állítja be a beolvasás helyeként, és elhagyja a ZIP-kódot. Minden időpontot pekingi időként olvas be, és az Ön készülékének időzónájában jeleníti meg; a peektracker.com oldalon, valamint az iPhone és Android alkalmazásokban az előzmények a "Times are in your time zone:" felirattal és az időzóna nevével zárulnak.

A Peek állapota a legújabb olyan sort követi, amelyet megért, és csak akkor az összefoglaló állapotot (`运输途中`), ha egyet sem ért meg. Az általa nem ismert sorokat a szavai alapján olvassa.

A Jifan nyomkövetője nem mutat kézbesítési dátumot, súlyt, szolgáltatásnevet, kézbesítő céget vagy második számot, így a Peeknek sincsenek ilyenei. Végig követi a JFGJ-számot a Jifan nyomkövetőjén.

Amíg a Jifan nyomkövetője válaszol, a Peek legfeljebb 10 percenként ellenőriz, amikor a csomag a képernyőn van, vagy bekapcsolt értesítésekkel, ha a kézbesítés ma várható. A képernyőn kívül, kikapcsolt értesítésekkel az ellenőrzések rendszerint óránként történnek. Ha csak nyomkövető szolgáltatás válaszol, a Peek óránként ellenőriz, 3 óránként, miután a legutóbbi beolvasás egynapos, és legfeljebb 15 percenként azon a napon, amikor a csomag kézbesítésre indul — csak amíg nyitva tartja vagy be vannak kapcsolva az értesítések. Magánál a futárnál végzett ellenőrzéseknél két hírek nélküli nap (12 óra, amíg a csomag még "Label created" vagy "Received by carrier" állapotot mutat) után a Peek óránként ellenőriz; a futáron és a nyomkövető szolgáltatáson keresztül egyaránt 6 óránként ellenőriz hét hírek nélküli nap után "Label created" állapotban. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíteni tudja Önt az "Every scan", az "Important steps" vagy a "Delivery only" beállítással. Ön helyett nem tud kapcsolatba lépni a Jifannal vagy az eladóval.

## Kérdések a Jifan csomagkövetésről

### Mi az a Jifan International Logistics (吉凡国际物流)?

A Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司) saját állítása szerint 2017-ben alapított sencseni vállalat. Vállalkozások számára szállít csomagokat Kínából az Egyesült Államokban lévő vásárlóknak légi és tengeri úton. Számai `JFGJ` betűkkel kezdődnek és `CN` betűkkel végződnek.

### Hogyan követhetek egy JFGJ…CN számot?

Illessze be a fenti mezőbe, vagy írja be nagybetűkkel, szóközök nélkül a Jifan nyomkövetőjébe, a [快件跟踪 oldalra a szjf56.cn webhelyen](https://www.szjf56.cn/index/tracknumber/track) (egyszerre legfeljebb 20 számot fogad el, és csak az elmúlt két hónap csomagjait találja meg).

### Ki kézbesíti a Jifan-csomagokat az USA-ban, és mennyi ideig tart?

A Jifan oldala szerint a UPS kézbesíti az amerikai légi, gazdaságos és Matson tengeri kis csomagokat (UPS Ground a 4,5–68 kg-os tengeri csomagokhoz; teherautó az ajtóig a 100–2 000 kg-os túlméretes rakományhoz). A megadott idők körülbelül 8–10 naptári nap az amerikai légi szállításhoz, 10–12 a gazdaságos kis csomagokhoz, 20–25 a Matson tengeri csomagokhoz és 25–40 a túlméretes rakományhoz — a saját rendelésénél az eladó becslését vegye alapul.

### Miért tűnnek a Jifan nyomkövetési időpontjai egy nappal előrébb lévőnek?

Nem hibásak: a Jifan nyomkövetője minden beolvasást pekingi idő (UTC+8) szerint ír ki, még az Egyesült Államokon belüli beolvasásoknál is. Peking télen 13 órával jár New York és 16 órával Los Angeles előtt, így egy New Yorkban 11:00 vagy Los Angelesben 08:00 utáni beolvasás a következő nap dátumát mutatja. A Peek minden időpontot az Ön készülékének időzónájában mutat.

### Mit jelent a 查询不到 a Jifan nyomkövetőjében?

Kínaiul annyit jelent, hogy „nem található”: a Jifan nyomkövetőjében egyetlen csomag sem egyezik azzal, amit beírt. Ellenőrizze, nincs-e elírás, írja be a számot nagybetűkkel, és kérdezze meg az eladót, ha továbbra sem sikerül. A két hónapnál régebbi csomagok már nem szerepelnek a nyomkövetőben.

:::sources
- [Jifan: 深圳市吉凡国际物流有限公司 (kezdőlap)](https://www.szjf56.cn/) – cégnév, 2017-es alapítás, csak USA-vonalak, súlyok és méretek, UPS és UPS Ground kézbesítés, Matson és COSCO, kiszolgált területek, naptári napok, egyetlen fuvarlevél, ügyfeleknek tett kártérítési ígéret, ügyfélszolgálati vonal, e-mail, irodai kerület
- [Jifan: 快件跟踪 (nyomkövetés)](https://www.szjf56.cn/index/tracknumber/track) – kínai nyelvű nyomkövető a 吉凡物流 rendszerével, Track gomb, eredményoszlopok, az elmúlt két hónap csomagjai, egyszerre 20 szám
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – JFGJ-szám alakja és kezdőbetűi, nyomkövetési link, a CTTYEX rendszere, összefoglaló állapotok és angol sorok, a Jifan kínai lépései, ügynöke és a kézbesítő cég külföldön, pekingi idő, városok, államok és ZIP-kódok, mit mutat és mit hagy ki a Peek
:::
