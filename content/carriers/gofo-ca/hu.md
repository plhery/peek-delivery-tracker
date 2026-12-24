---
title: GOFO Canada csomagkövetés: GFCA-számok, státuszok, késések
description: Kövesd a GOFO-csomagod Kanadában: milyen a GFCA-szám, mit jelentenek a GOFO-beolvasások a Peekben, és mit tegyél késés, sikertelen kézbesítés vagy eltűnés esetén.
slug: gofo-canada-csomagkovetes
published: 2026-12-04
updated: 2026-12-24
---

A GOFO Canada a több országban hálózattal rendelkező GOFO csomagszállító kanadai hálózata, és ugyanazt a követési rendszert használja, mint a GOFO az Egyesült Államokban. A GOFO szerint kanadai hálózata Torontóban és Vancouverben működik, a lefedettség pedig tovább bővül. A számai `GFCA` előtaggal kezdődnek: kövess egyet a GOFO kanadai követési oldalán, a gofo.com-on, vagy illeszd be a fenti mezőbe. Még nincs számod? Lásd: [hogyan találod meg a követési számot](guide:find-tracking-number).

## GOFO Canada követési szám: hogyan néz ki

A Peek akkor sorol egy számot a GOFO Canada alá, ha ilyen alakú, nagy- vagy kisbetűvel, szóközökkel vagy azok nélkül:

| Alak (kitalált) | Mi ez |
| --- | --- |
| `GFCA48291736405829` | GFCA és utána 14 számjegy, a GOFO Canada fuvarlevélszáma. A közvetlenül a GFCA után begépelt O betűt a Peek nullának olvassa |

A GOFO minden csomagnak ad egy követési számot is, amely vagy megismétli a `GFCA` fuvarlevelet, vagy a bolt saját hivatkozása. A Peek kizárólag a `GFCA` fuvarlevelet követi, ezért ezt a számot kell beilleszteni.

**Hasonló kinézetű számok.** A GOFO többi hálózatának saját alakja van. A `GFUS` és 14 számjegy, a `GF` és 13, a `CR` és 12 vagy az `MGP` és 13 az egyesült államokbeli [GOFO Express](carrier:gofo) hálózathoz tartozik; a `GFFR` és `CIFR` számok a [GOFO France](carrier:gofo-fr) hálózathoz; a `GFIT` és `CIIT` számok a [GOFO Italy](carrier:gofo-it) hálózathoz; a `GFNL` és `GFES` számok pedig a GOFO holland és spanyol hálózatához. Egyikük sem GOFO Canada-szám. Több a formátumok megkülönböztetéséről: [követési számok formátumai](guide:tracking-number-formats).

## GOFO Canada követési státuszok magyarázata

A GOFO Canada a GOFO US beolvasási kódjait használja, és a Peek ugyanazzal a megfeleltetéssel olvassa őket. Egy kanadai csomag általában ezekkel a beolvasásokkal találkozik, sorrendben:

| GOFO beolvasás | Peek lépés | Mit jelent ez neked |
| --- | --- | --- |
| `Shipping Label Created` | Label created | A bolt elkészítette a címkét. A csomag még nincs a GOFO-nál. |
| `Arrived at GOFO Regional Hub` | In transit | Megérkezett a GOFO egyik regionális elosztójába. |
| `Loaded on Vehicle` | In transit | Felrakták a GOFO telephelyei közötti útra, egy kézbesítő állomás felé. |
| `Arrived at GOFO Delivery Station` | In transit | A csomagot kézbesítő GOFO-állomáson van. A GOFO szerint a kézbesítés jellemzően 1–2 naptári napon belül megtörténik. |
| `Out for Delivery` | Out for delivery | A futárnál van. |
| `Delivered` | Delivered | Kézbesítve. |

Mivel a kódok közösek, a GOFO egyesült államokbeli csomagjainál látható sor ugyanúgy jelenik meg, ha egy kanadai csomagnál bukkan fel. A `Delivery Exception, Business Closed` sikertelen kísérlet, amely „Delivery attempted” néven jelenik meg; a vessző utáni ok változó. A `Label Cancelled` azt jelenti, hogy a címkét a létrehozása után érvénytelenítették, és nem érkezik csomag ezen a számon; a Peek ezt „Needs attention” jelzéssel mutatja.

A GOFO néhány beolvasási sorhoz hozzáteszi az ügyfélszolgálati telefonszámát és e-mail-címét; a Peek ezt a sort kihagyja, akárcsak a GOFO saját követési oldala. A kézbesítési beolvasás úgy jelenik meg, ahogy a GOFO írja: `Delivered`, mindazzal együtt, amit a GOFO a vessző után tesz.

## Késő, sikertelen vagy eltűnt GOFO Canada csomag

**Nem mozdul.** Ha csak a `Shipping Label Created` látszik, a csomag még nincs a GOFO-nál: a boltnak még át kell adnia, és másnaptól a Peek azt írja: „The sender hasn’t handed it to GOFO Canada yet.” A Peek tovább kérdezi a GOFO-t, és ha négy nap telik el új beolvasás nélkül azt követően, hogy a csomag már a GOFO-nál van, még a kiszállítás előtt, a csomag Peek-oldala jelzi ezt. Továbbiak: [nem frissülő csomagkövetés](guide:tracking-not-updating).

**Sikertelen kézbesítés.** A meghiúsult próbálkozás „Delivery attempted” jelzéssel jelenik meg, a beolvasási sorban a GOFO indoklásával. A GOFO szerint a már kiszállításon lévő csomag jellemzően 24 órán belül új kísérletet kap; címprobléma esetén, például hiányzó lakásszám miatt, visszakerülhet a helyi raktárba a cím ellenőrzésének idejére. A folytatás a GOFO-n és a bolton múlik: nézd meg a [sikertelen kézbesítések](guide:missed-delivery) útmutatót, mit érdemes ellenőrizni. Ha egy SMS fizetést kér egy GOFO-csomag újrakézbesítéséért, kattintás előtt olvasd el a [csaló kézbesítési SMS-ekről](guide:delivery-scam-texts) szóló részt.

**Kézbesítve, de nem érkezett meg.** A Peek megmutatja, mikor olvasta be a GOFO kézbesítettként a csomagot, a kézbesítési sorhoz fűzött részletekkel együtt, de a GOFO kézbesítési fotóját nem. A GOFO saját követési oldala a gofo.com/ca/track címen mutatja a kézbesítési igazolást, a legtöbb esetben fotót arról, hol hagyták a csomagot; ehhez a rendelésnél megadott címzettnevet kéri. Először nézz körül az otthonod környékén: a postaládánál vagy a közös postaláda-résznél, és kérdezd meg a szomszédot, a lakótársakat vagy az épület portáját, biztonsági szolgálatát. Ha továbbra sincs meg, jelentsd a GOFO-nak (elérhetőségek alább), lehetőség szerint az otthonod vagy az épület külső fotójával, és keresd meg a boltot a rendelésszámmal és a `GFCA`-számmal. Lásd: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

**Késik vagy elveszett.** Kérdezd a boltot, amely feladta: nála van a rendelésed és a szállítási adatai, és a GOFO szerint a feladó tud megkeresést benyújtani a GOFO-hoz a nevedben. Az [elveszett csomagok](guide:lost-parcel) oldalon látod, mit érdemes kérdezni. Ha a csomag visszafelé tart a boltba, lásd: [visszaküldve a feladónak](guide:returned-to-sender): a GOFO szerint a visszaküldött csomag nem tartóztatható fel, ezért kérj cserét vagy új küldeményt a bolttól.

Temuról vagy Sheinről rendeltél? Lásd: [Temu-rendelések](guide:temu-orders) és [Shein-rendelések](guide:shein-orders). A behozatali terhekről lásd: [vám](guide:customs).

## GOFO Canada ügyfélszolgálat

Késő, hiányzó vagy sérült rendelésnél kezdd a feladó boltnál, és tartsd kéznél a `GFCA`-számot és a rendelésszámot. A GOFO saját kanadai oldalai a gofo.com-on találhatók.

Kézbesítési probléma vagy követési kérdés esetén a GOFO ezeket a csatornákat sorolja fel a [kanadai ügyfélszolgálati oldalán](https://www.gofo.com/ca/customer-service):

- **E-mail:** tracking@mail.gofo.com a nyomkövetéshez és complaints@mail.gofo.com a panaszokhoz; a GYIK-ben a GOFO a cs@mail.gofo.com címet is megadja
- **Telefon (címzettek ügyfélszolgálati vonala):** +1 (949) 688-6032, hétfőtől péntekig 9:00–21:00, szombaton és vasárnap 11:00–19:00 (a GOFO nem ad meg időzónát).
- **WhatsApp:** +1 (787) 469-5811, hétfőtől péntekig 9:00–21:00, szombaton és vasárnap 11:00–20:00, keleti idő szerint.
- **Online:** egy megkeresési űrlap, amely a fuvarlevélszámot kéri, valamint egy chat, mindkettő ugyanazon az oldalon.

## Kövess GOFO Canada csomagot a Peekkel

A [Peek](/) az alakja alapján ismeri fel a GOFO Canada számát: `GFCA` és 14 számjegy, nagy- vagy kisbetűvel, szóközökkel vagy anélkül. A gofo.com-ról származó GOFO Canada követési link is működik, amely tartalmazza a `searchID=` részt és a számot. A Peek csak a `GFCA` fuvarlevelet követi, a bolt hivatkozását nem.

A Peek a GOFO Canada saját követését olvassa: a státuszt, minden beolvasást az időpontjával és a GOFO által megadott várossal és tartománnyal, ezeket a helyeket térképen, a kézbesítés idejét és a célországot. A beolvasások úgy jelennek meg, ahogy a GOFO írja őket, az ügyfélszolgálati sor nélkül. A Peek megmutatja a GOFO várható kézbesítési dátumát, amíg a csomag nincs kézbesítés alatt, kézbesítve, visszaküldve vagy átvételi ponton, és elhagyja a kézbesítési fotókat, a koordinátákat és a súlyt.

Amíg nyitva tartod a csomagot a Peekben, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 30 percenként ellenőriz, akkor is, ha a csomag kézbesítés alatt van (kizárólag követőszolgáltatásokon keresztül óránként, egy csendes nap után pedig 3 óránként, amíg a csomag kézbesítés alá nem kerül). Egyébként óránként ellenőriz. Sikertelen ellenőrzés után egy órát vár, és a kézi frissítés is ugyanennyit vár. 12 óra elteltével, ha csak „Label created” vagy „Received by carrier” látszik, illetve két hír nélküli nap után óránként ellenőriz, hét nap után a „Label created” állapotnál pedig 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van.

Amikor a legutóbbi beolvasás négy napos, és a csomag még mindig „Label created”, „Received by carrier” vagy „In transit” állapotban van, a Peek megjelöli annak a beolvasásnak a napjával, például „No tracking update since Mon 12 Oct”. A csomag oldalán ilyenkor a „Parcels often go quiet on long flights, at customs or over a weekend.” üzenet jelenik meg, egy „Get help from GOFO Canada” linkkel a GOFO kanadai ügyfélszolgálati oldalára. Három hét új beolvasás nélkül a „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.” üzenet jelenik meg. Egy olyan csomag, amely csak a `Shipping Label Created` beolvasást mutatja, egyik megjegyzést sem kapja meg: a Peek azt írja, „The sender hasn’t handed it to GOFO Canada yet.”

A Peek az „Every scan”, az „Important steps” vagy a „Delivery only” beállítás szerint tud értesíteni. Nem tud újrakézbesítést rendelni, és nem tud kapcsolatba lépni a GOFO-val vagy a bolttal helyetted.

## Kérdések a GOFO Canada csomagkövetésről

### Megbízható a GOFO Canada?

A Corporations Canada aktív szövetségi társaságként tartja nyilván a GOFO EXPRESS CANADA INC. vállalatot 1807362-7 számon, bejegyzett székhellyel az ontariói Mississaugában. 2026 júliusában került a Canada Business Corporations Act hatálya alá, Ontarióból folytatva működését. A GOFO-nak az Egyesült Államokban, Franciaországban, Olaszországban, Hollandiában és Spanyolországban is vannak hálózatai, amelyeket a Peek külön követ.

### Mit jelent a „Loaded on Vehicle”?

A GOFO felrakta a csomagot két telephelye közötti útra, mielőtt elérné a hozzád kézbesítő állomást. A következő beolvasás általában az `Arrived at GOFO Delivery Station`, majd az `Out for Delivery`.

### Miért nem működik a GOFO követési számom?

Először ellenőrizd az alakját: a GOFO Canada száma `GFCA` és 14 számjegy. A `GFUS`, `GFFR` vagy `GFIT` szám a GOFO amerikai, francia vagy olasz hálózatához tartozik, amelyeket a Peek saját nevükön követ. Ha egy `GFCA`-szám továbbra sem talál semmit, vesd össze a bolt szállítási e-mailjével, majd kérdezd meg a boltot.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktív szövetségi társaság 1807362-7, 2026-07-08-án Ontarióból a CBCA alá átsorolva, bejegyzett székhely Mississauga
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – számformátum, linkek, a GOFO US-szel közös beolvasási szövegek és lépések, az ügyfélszolgálati sor, mit tart meg és mit hagy el a Peek, a GOFO US MGP-számai, a GOFO Canada súgólinkje
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-mail, címzettek ügyfélszolgálati vonala és nyitvatartása, WhatsApp, megkeresési űrlap és chat; kézbesítési igazolás, hol keressük, új kísérlet 24 órán belül, 1–2 nap a kézbesítő állomástól, késések és elveszés a feladón keresztül, a visszaküldött csomagok nem tartóztathatók fel
- [GOFO Canada](https://www.gofo.com/ca) – működik Torontóban és Vancouverben, a lefedettség tovább bővül
:::
