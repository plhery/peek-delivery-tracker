---
title: Econt követés: küldeményszám, állapotok és irodák
description: Kövesse Econt csomagját Bulgáriában: hol találja a küldeményszámot, mit jelentenek az Econt angol állapotai, irodák, Econtomat, kárigény és kapcsolat.
slug: econt-csomagkovetes
published: 2026-12-03
updated: 2026-12-25
---

Az Econt Express 1993-ban alapított bolgár futárszolgálat, amely házhoz, saját irodáiba és Econtomat csomagautomatákba kézbesít. Kövesse csomagját a „Track a shipment” felületen az [econt.com](https://www.econt.com/en/services/track-shipment) oldalon, az Econt e-mailjében vagy SMS-ében lévő linken, vagy a küldeményszám fenti mezőbe illesztésével. A szám az Econt értesítéséből vagy a bolt szállítási e-mailjéből származik.

## Econt követési szám: hol találja meg

Az Econt küldeményszámnak (shipment number) vagy fuvarlevélszámnak (waybill number) nevezi. Az Econt e-mailjei és SMS-ei tartalmaznak egy linket, amely megnyitja a követést; az SMS a feladó által fizetett opció, így nem minden csomaghoz érkezik. Nincs üzenet? Kérdezze meg a boltot, vagy nézze meg, [hol máshol találhatja meg a követési számot](guide:find-tracking-number).

Az Econt nem tesz közzé rögzített formátumot, de az XML integrációs kézikönyvében szereplő mintafuvarlevélszámok 13 számjegyűek, és a Peek is 13 számjegyűként olvassa az Econt küldeményszámait, például a kitalált `1048291057364` számot.

Tizenhárom számjegy más fuvarozókra is illik — köztük a [DPD France](carrier:dpd-fr), az ukrajnai [Ukrposhta](carrier:ukrposhta) és a romániai [FAN Courier](carrier:fan-courier) —, ezért ellenőrizze, melyik fuvarozót nevezi meg a bolt e-mailje vagy az SMS.

## Mit jelentenek az Econt követési állapotai

Az econt.com bolgárul nyílik meg, angolra válthatóan. Íme az Econt angol beolvasási címkéi úgy, ahogyan a Peek olvassa őket, abban a sorrendben, ahogyan a csomag találkozik velük.

| Az Econt állapota | Mit jelent ez Önnek |
| --- | --- |
| `Awaiting delivery to Econt` | A feladó [elkészítette a címkét](guide:tracking-statuses), de még nem adta át a csomagot. |
| `Submitted to courier` | A lista elején: egy futár felvette a feladónál. Később: kézbesítés alatt áll. |
| `Arrival at an office` | Megérkezett a mellette megnevezett Econt irodába vagy logisztikai központba, esetleg az Ön átvételi irodájába. |
| `Received by line-haul` | Fővonali szállítás alatt van központok között; a helyszín a várostól városig tartó útvonalat mutatja. |
| `Change delivery terms` | Valaki módosította a kézbesítést, például az irodát. A csomag nem mozdult. |
| `Shipment forwarding` | Továbbítják egy másik helyszínre. |
| `Failed delivery` | A futár nem tudta kézbesíteni, és visszavitte egy irodába. |
| `Delivered` | Kézbesítve Önnek vagy átvéve. |
| `Delivery return` | Visszafelé tart a feladóhoz. |
| `Shipment destruction` | A csomag megsemmisítés alatt áll; a Peek „Needs attention” állapotot mutat. Kérdezze meg a boltot vagy az Econtot. |
| `Return receipt: Delivered` | Az aláírt tértivevény megérkezett a feladóhoz; a csomagjáról nem mond semmi újat. |

A `Submitted to courier` a megtévesztő sor: ugyanazok a szavak jelentik a felvételt az elején és a kiszállítást a végén, ezért nézze meg, mi előzte meg. A `Failed delivery` zárójelben megad egy okot. A `Change delivery terms` sor megnevezi, mi változott.

A bolgár oldalon az összegzés `В офис` feliratot mutat, amikor a csomag egy irodában várakozik (átvételre kész, amint az Econt megnevezi a tároló irodát), és `Доставена` feliratot, amikor kézbesítették. Az `Information` egy lépés nélküli megjegyzés.

## Econt kézbesítés, irodák és Econtomatok

**Házhoz** városon belül az Econt a következő munkanapon 18:00-ig kézbesít a címre; máshol a saját menetrendje szerint. E-mail vagy SMS jelzi, hol van a csomag, és melyik irodánál vagy futárnál található. A feladó kézbesítési idősávot, díj ellenében pedig szombati kézbesítést is rendelhet.

**Irodában** a következő munkanapra feladott csomag korán reggel, az iroda nyitásakor már ott van. Az Econt napi tárolási díjat számít fel, amint egy csomag több mint hét napig várakozik.

**Econtomatnál**, amely 0–24 órában nyitva tart: válassza a „Receive a shipment” opciót, olvassa be a QR-kódot vagy adja meg a két PIN-kódot, fizessen kártyával az Econt alkalmazásban, ha van esedékes összeg, majd vegye ki a csomagot a kinyíló rekeszből. Az Econtomatok legfeljebb 61 x 44 x 37 cm méretű csomagokat fogadnak.

**A kézbesítés módosítása.** Az Econt tájékoztatása szerint bármikor módosíthatja a címzettet, a kézbesítés helyét és idejét: telefonon, az e-mailes értesítésen keresztül vagy az e-Econt profiljában. A lehetőségek között szerepel másik iroda, cím, város vagy nap, illetve szomszédnál hagyás.

**Az áru ellenőrzése.** Az Econt árlistáján három ingyenes opció szerepel, amelyet a feladó hozzáadhat Önnek: Review, Review and Test, valamint Review, Test and Select.

## Késő, elveszett vagy sérült Econt csomag

Az Econt a következő munkanapot adja meg Econt irodával rendelkező településekre, legfeljebb három munkanapot iroda nélküli helyekre, és egy-két munkanapot Econtomatból, attól függően, mikor adták fel a csomagot. Napok óta nincs mozgás? Lásd: [nem frissülő csomagkövetés](guide:tracking-not-updating), majd kérdezze meg az Econtot vagy a boltot.

**Sérült, hiányzó vagy elveszett.** Nyújtson be kárigényt az Econt ügyfélszolgálati oldalán az „I want to file a claim” lehetőségen keresztül, és szóljon a boltnak.

## Az Econt telefonszáma és ügyfélszolgálata

Az Econt csatornái az [ügyfélszolgálati oldalán](https://www.econt.com/en/client-center):

- **Bulgáriából vagy Görögországból:** 0 7001 7300, helyi hívás díjáért vagy a díjcsomagja szerint.
- **Más országokból:** +359 88 565 43 21, a díjcsomagja szerinti díjazással.
- **Chat** az „Ask Ena” asszisztenssel.
- **Irodák** és nyitvatartási idejük ugyanazon az oldalon az irodakeresőben.

## Econt csomag követése a Peekkel

A [Peek](/) a 13 számjegy alapján nem tudja azonosítani az Econt csomagját: más fuvarozóknak — például az Ukrposhtának — ajánlja fel őket, és akkor kérdezi meg velük együtt az Econtot, ha a weboldalon Bulgáriából adja hozzá a számot, vagy olyan telefonon használja az alkalmazást, amelynek a régiója Bulgária. Bárhonnan máshonnan a Peek utolsóként kérdezi az Econtot, miután a többi fuvarozó és a követési szolgáltatások nem találták meg a számot. Ha ezen az oldalon a mezőbe írja be a számot, a Peek elsőként az Econtot kérdezi meg, bárhol is van. Ha egyik sem ismeri, a „not found yet · Peek keeps checking” üzenet jelenik meg: válassza az „Econt” opciót a „Change” gombbal. Vagy illesszen be egy econt.com linket `/services/track-shipment/`, `/tracking/` vagy `/tracking/?num=` résszel és a számmal, amely azonnal megnevezi az Econtot.

Ezt követően megjeleníti a saját állapotát — amelyet az Econt összegzéséből határoz meg, ha az egyértelműsít egyet —, az előzményeket az egyes irodai beolvasások irodájával a térképen (az Econt által bolgárul megnevezett iroda a városaként látszik, ahol a Peek el tudja helyezni), valamint a kézbesítés idejét. Amíg a csomag várakozik, megmutatja a tároló Econt iroda nevét. A Peek nem mutat várható kézbesítési napot vagy súlyt az Econt csomagjainál. A csomagok száma, valamint a feladói és rendelési hivatkozások kimaradnak; a címzett neve annak látszik, aki a csomagot hozzáadta, „Recipient” felirattal, a megosztott csomaglink pedig elrejti.

A beolvasások megtartják a fenti angol címkéket; az Econt által névvel igazolt kézbesítés a csomagot hozzáadónak `Delivered: <name>` formában, név nélkül vagy megosztott linken pedig a Peek saját szavaival jelenik meg; a `Return receipt: …` sorok nem változtatnak semmin. Az időpontokat szófiai időként értelmezi. Amíg nyitva tartja a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel akár 10 percenként ellenőriz, vagy 2 percenként szófiai idő szerint 6:00-tól azon a napon, amikor az Econt kézbesítés alatt lévőnek olvassa be a csomagot, amíg az Econt saját követője válaszol (csak követési szolgáltatásokon keresztül óránként, egy hírmentes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Értesítheti Önt minden beolvasásról, a fontos lépésekről vagy csak a kézbesítés napjáról. Két napnyi hírmentesség után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van.

## Kérdések az Econt követésről

### Megnézhetem az Econt követést angolul?

A Peekben igen: az Econt beolvasásait a fenti táblázat angol címkéivel mutatja. Az econt.com oldalnak is van angol verziója a „Track a shipment” felülettel.

### Mennyi ideig tart az Econt kézbesítése?

Bulgáriában a következő munkanap, ahol a településen van Econt iroda, legfeljebb három munkanap, ahol nincs, és egy-két munkanap Econtomatból, attól függően, mikor adták fel, közli az Econt.

### Hogyan követhetek egy Econt csomagot a fuvarlevélszáma alapján?

Illessze be a számot a fenti mezőbe, és válassza az „Econt” opciót a „Change” gombbal: a Peek pusztán a számjegyekből nem tudja felismerni az Econtot. Vagy írja be a „Track a shipment” felületen az econt.com oldalon.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – „Track a shipment” az angol oldalon
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bolgár oldal és címkék
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – alapítva 1993, Bulgária
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefonszámok és hívásdíj, Ask Ena, irodák, „I want to file a claim”
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – következő munkanap, kézbesítési idők, idősávok, szombat, tárolási díj, módosítások, értesítések, ellenőrzési opciók
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 0–24, méretek, átvétel módja
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – követési link az értesítésekben
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – szomszéd, továbbítás, irodaválasztás
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13 számjegyű mintafuvarlevélszámok
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit olvas a Peek
:::
